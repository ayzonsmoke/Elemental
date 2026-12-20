"use strict";
const readLocal = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem("el2." + key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const saveLocal = (key, v) => {
  try {
    localStorage.setItem("el2." + key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
};
const pref = readLocal("preferences", {}),
  systemMotion = matchMedia("(prefers-reduced-motion:reduce)");
let palette = pref.palette || (dark ? "midnight" : "light"),
  speed = pref.speed ?? 1,
  lastSpeed = speed || pref.lastSpeed || 1,
  quiet = pref.quiet ?? systemMotion.matches,
  temperature = pref.temperature ?? 20;
let saved = readLocal("saved", []),
  recent = readLocal("recent", []),
  notes = readLocal("notes", {}),
  stopLive = null,
  installRequest = null;
const reduced = () => quiet || !speed;
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const esc = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const elOptions = (es) => es.map((e) => [e.z, e.s + " · " + e.name]);
function savePrefs() {
  saveLocal("preferences", {
    palette,
    speed,
    lastSpeed,
    quiet,
    temperature,
    layer,
    filters,
    aqa,
    listMode,
  });
}
function applyLook() {
  dark = !["light", "pastel"].includes(palette);
  theme();
  const root = document.documentElement;
  root.dataset.palette = palette;
  root.dataset.motion = quiet ? "reduce" : "full";
  root.dataset.paused = !speed || quiet ? "yes" : "no";
  // Pausing must freeze the current angle, including at slow and fast speeds.
  // If the rate changes, keep the same fraction of each revolution.
  const oldRate = lastSpeed;
  if (speed) lastSpeed = speed;
  const moving =
    oldRate === lastSpeed
      ? []
      : $$(".orbit").flatMap((g) =>
          g.getAnimations().map((a) => [a, a.currentTime]),
        );
  root.style.setProperty("--rate", lastSpeed);
  for (const [animation, time] of moving) {
    if (time != null) animation.currentTime = (time * oldRate) / lastSpeed;
  }
  savePrefs();
}
let toastTimer;
function notifyUser(msg) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.role = "status";
    document.body.append(t);
  }
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2500);
}
function settings() {
  show(
    "Display & preferences",
    `<div class="stack"><h3>Colour theme</h3><div class="swatches">${["midnight", "graphite", "light", "pastel", "contrast"].map((v, i) => `<button data-palette="${v}" aria-pressed="${v === palette}"><i style="background:${["#101a29", "#33343b", "#f6f9fe", "#efe7ff", "#000"][i]};border-color:${["#71e3c1", "#efb866", "#3168af", "#9872c7", "#ff0"][i]}"></i>${i === 4 ? "High contrast" : v}</button>`).join("")}</div>
 <label class="row">Reduce motion <input type="checkbox" id="quiet" ${quiet ? "checked" : ""}></label>
 <label class="row">Electron animation ${dropdown(
   "speed",
   "Electron animation",
   [
     [0, "Paused"],
     [0.5, "Slow"],
     [1, "Normal"],
     [2, "Fast"],
   ],
   speed,
 )}</label>
 <p class="hint">Shell paths are a counting aid. Real electrons occupy orbitals. Reduced motion pauses automatic animations.</p>
 <h3>Install & use offline</h3><p id="offlineStatus">${offlineMessage()}</p>${installRequest ? '<button id="install" class="btn primary">Install Elemental</button>' : ""}
 <p class="hint">On iPad, open in Safari, tap Share and select Add to Home Screen. Open once online and wait for “Ready offline” before disconnecting.</p>
 <h3>Keyboard shortcuts</h3><p class="hint">/ search · arrows move between tiles · Enter opens an element · F full screen · Space pauses shells on the table · Esc closes panels.</p><button id="backup" class="btn">Download my notes and progress</button><p class="hint">Preferences, revision results and notes stay in this browser. Clearing site data removes them.</p></div>`,
  );
  $$("button[data-palette]").forEach(
    (b) =>
      (b.onclick = () => {
        palette = b.dataset.palette;
        applyLook();
        $$("button[data-palette]").forEach((x) =>
          x.setAttribute("aria-pressed", x === b),
        );
      }),
  );
  $("#quiet").onchange = (ev) => {
    quiet = ev.target.checked;
    applyLook();
    refreshSpin();
  };
  $("#speed").onchange = (ev) => {
    speed = +ev.target.value;
    if (speed) {
      quiet = false;
      $("#quiet").checked = false;
    }
    applyLook();
    refreshSpin();
  };
  if ($("#install"))
    $("#install").onclick = async () => {
      await installRequest.prompt();
      installRequest = null;
      settings();
    };
  $("#backup").onclick = () =>
    download(
      "Elemental-notes.json",
      new Blob([JSON.stringify({ notes, saved, recent, mastery }, null, 2)], {
        type: "application/json",
      }),
    );
}
function offlineMessage() {
  if (location.protocol === "file:")
    return "This local copy runs offline. Install the hosted app from GitHub Pages to use an app icon.";
  return offlineReady
    ? "Ready offline on this device."
    : "Offline copy not confirmed yet. Check your connection and browser storage.";
}
function download(name, blob) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
function updateAddress() {
  if (restoring || !location.protocol.startsWith("http")) return;
  let route = page;
  if (page === "compare") route += "/" + pair.map((e) => e.s).join("/");
  if (page === "lab")
    route +=
      "/" +
      labTab +
      "/" +
      labElement.s +
      (labTab === "lattice"
        ? "/" + crystal
        : labTab === "orbitals"
          ? "/" + modelType
          : "");
  if (page === "trends")
    route +=
      "/" +
      topic +
      "/" +
      metric +
      (topic === "custom" ? "/" + graphSet.map((e) => e.s).join(",") : "");
  try {
    history.replaceState(null, "", "#" + route);
  } catch {}
}
async function share(route, btn) {
  const url = "https://ayzonsmoke.github.io/Elemental/#" + route;
  try {
    await navigator.clipboard.writeText(url);
    const old = btn.innerHTML;
    btn.textContent = "Copied";
    setTimeout(() => (btn.innerHTML = old), 1600);
  } catch {
    let inp = document.createElement("input");
    inp.className = "textinput";
    inp.readOnly = true;
    inp.value = url;
    btn.after(inp);
    inp.select();
  }
}
function remember(e) {
  recent = [e.z, ...recent.filter((z) => z !== e.z)].slice(0, 8);
  saveLocal("recent", recent);
  shelf();
}
function shelf() {
  if (!$("#shelf")) return;
  $("#shelf").innerHTML =
    `<div class="quick"><button data-lab="orbitals">3D orbitals</button><button data-lab="spectra">Mass spectra</button><button data-lab="reactions">Reactions</button><button id="marks">${icon("pin", 15)} Saved ${saved.length || ""}</button>${recent.length ? "<span>Recent</span>" : ""}${recent
      .slice(0, 6)
      .map(
        (z) =>
          `<button data-detail="${z}" style="color:${colour(byZ(z))}">${byZ(z).s}</button>`,
      )
      .join("")}</div>`;
  $("#marks").onclick = () =>
    show(
      "Saved elements & notes",
      `<div class="stack">${[...new Set([...saved, ...Object.keys(notes).map(Number)])].map((z) => `<button class="btn" data-detail="${z}">${saved.includes(z) ? "★ " : ""}${byZ(z).name}</button>${notes[z] ? `<p class="note">${esc(notes[z])}</p>` : ""}`).join("") || "<p>Open an element and choose Save, or add a note to keep it here.</p>"}</div>`,
    );
}
function tableTools() {
  $("#extraTools").innerHTML = `<div class="tableActions">
 <button id="examBtn">${icon("guide", 16)} Exam table</button><button data-lab="orbitals">${icon("lab", 16)} 3D lab</button>
 <button id="tempBtn">Temperature</button><span></span>
 <button id="spin" title="Pause or resume electron motion">${icon(reduced() ? "play" : "pause", 15)} Shells</button><button id="zen">${icon("full", 16)} Full screen</button></div><div id="overlay"></div>`;
  $("#spin").onclick = toggleSpin;
  $("#tempBtn").onclick = () => {
    layer = layer === "temperature" ? "family" : "temperature";
    $("#layer").value = layer;
    paintLayer();
  };
  $("#zen").onclick = zen;
  $("#examBtn").onclick = exam;
  shelf();
  overlay();
  if (layer === "temperature") setTemp();
}
function refreshSpin() {
  if ($("#spin"))
    $("#spin").innerHTML = icon(reduced() ? "play" : "pause", 15) + " Shells";
}
function toggleSpin() {
  if (reduced()) {
    quiet = false;
    speed = speed || lastSpeed;
  } else speed = 0;
  applyLook();
  refreshSpin();
}
function zen() {
  const on = document.body.classList.toggle("zen");
  if (on) document.documentElement.requestFullscreen?.().catch(() => {});
  else if (document.fullscreenElement)
    document.exitFullscreen().catch(() => {});
  $("#zen").innerHTML =
    icon("full", 16) + (on ? " Exit full screen" : " Full screen");
}
function phase(e) {
  const t = temperature;
  if (e.z >= 99 || inSet(e, "At Fr")) return "Unknown";
  if (e.s === "C" || e.s === "As") {
    const sub = e.s === "C" ? 3825 : 616;
    return t === sub ? "Changing" : t < sub ? "Solid" : "Gas";
  }
  if (e.s === "He")
    return t === e.bp ? "Changing" : t < e.bp ? "Liquid" : "Gas";
  if (e.mp === t || e.bp === t) return "Changing";
  if (e.bp != null && t > e.bp) return "Gas";
  if (e.mp != null && t < e.mp) return "Solid";
  return e.mp != null && e.bp != null ? "Liquid" : "Unknown";
}
const phases = { Solid: 2, Liquid: 5, Gas: 1, Changing: 7, Unknown: 3 };
const phaseColour = (e) => "var(--c" + phases[phase(e)] + ")";
function temperatureLegend() {
  $("#legend").innerHTML = Object.entries(phases)
    .map(
      ([s, k]) =>
        `<span>${dot("var(--c" + k + ")")} ${s} · ${elements.filter((e) => phase(e) === s).length}</span>`,
    )
    .join("");
}
function setTemp() {
  if (!$("#heat")) return;
  $("#shiftTemp").value = temperature;
  $("#kelvin").textContent = (temperature + 273.15).toFixed(2) + " K";
  $$(".tile").forEach((t) => {
    let e = byZ(t.dataset.z);
    t.style.setProperty("--t", phaseColour(e));
    t.title = e.name + " · " + phase(e);
    t.setAttribute("aria-label", e.name + " · " + phase(e));
  });
  temperatureLegend();
  if (listMode) update();
  else savePrefs();
}
function overlay() {
  $("#tempBtn").setAttribute("aria-pressed", layer === "temperature");
  const tendencies = {
    en: ["↗", "Increases towards fluorine. Noble gases often lack a value."],
    ie: [
      "↗",
      "Generally increases up and right. Inspect Mg to Al and P to S for exceptions.",
    ],
    radius: [
      "↙",
      "Usually increases down and left. Covalent radii depend on bonding.",
    ],
    nb: [
      "↙",
      "Often increases down a group. Non-bonded radii follow a less regular pattern.",
    ],
  };
  $("#overlay").innerHTML =
    layer === "temperature"
      ? `<div class="heat"><label><input id="shiftTemp" aria-label="Exact Celsius temperature" type="number" min="-273" max="6000" step="any"> °C</label><input id="heat" aria-label="Temperature in degrees Celsius" type="range" min="-273" max="6000" step="1" value="${temperature}"><span id="kelvin"></span><button class="tag" id="room">20 °C</button><small>1 atm · Simplified phase model. Pink marks a transition. Some values are estimates.</small></div>`
      : tendencies[layer]
        ? `<div class="direction"><b>${tendencies[layer][0]}</b>${tendencies[layer][1]}<button id="seeGraph">See graphs</button></div>`
        : "";
  if ($("#seeGraph"))
    $("#seeGraph").onclick = () => {
      const list = elements.filter(matchesFilter);
      if (list.length && list.length < 118) return plotSelection(list);
      metric = layer;
      topic = layer === "nb" ? "custom" : "p3";
      go("trends");
    };
  if ($("#heat")) {
    $("#shiftTemp").onchange = (ev) => {
      if (ev.target.value !== "")
        temperature = Math.max(-273, Math.min(6000, +ev.target.value));
      $("#heat").value = temperature;
      setTemp();
    };
    $("#heat").oninput = (ev) => {
      temperature = +ev.target.value;
      setTemp();
    };
    $("#room").onclick = () => {
      temperature = 20;
      $("#heat").value = 20;
      setTemp();
    };
  }
}
function paintLayer() {
  overlay();
  $$(".tile").forEach((t) => {
    const e = byZ(t.dataset.z);
    t.style.setProperty("--t", paint(e));
    const val = props[layer] ? tileValue(e, layer) : e.ar;
    t.querySelector(".mass").textContent = val;
    t.title =
      e.name +
      " · " +
      (props[layer] ? props[layer] + " " + val + " " + units[layer] : e.ar);
    t.setAttribute("aria-label", e.z + " " + e.name + ", " + e.s);
  });
  if (layer === "temperature") setTemp();
  else legend();
  update();
}
function exam() {
  const was = aqa;
  aqa = true;
  const sheet = elements.filter((e) => e.z <= 111);
  const position = (e) =>
    e.s === "H"
      ? [8, 1]
      : e.group
        ? [e.group, e.period]
        : [e.z - (e.period === 6 ? 58 : 90) + 5, e.period === 6 ? 8 : 9];
  show(
    "Exam table",
    `<p class="hint">AQA-style reference using the supplied layout and rounded values through Rg. Brackets show an isotope’s mass number.</p><div class="paperScroll"><div class="paper">
 ${range(18)
   .map(
     (g) =>
       `<strong style="grid-area:1/${g}">${g <= 2 || g >= 13 ? labelGroup(g) : ""}<small>(${g})</small></strong>`,
   )
   .join("")}
 <div class="examKey">Relative atomic mass<br><b>Symbol</b><br>Name<br>Proton number</div>
 ${sheet
   .map((e) => {
     const [x, y] = position(e);
     return `<div class="cell" style="grid-area:${y + 1}/${x}"><span>${e.ar}</span><b>${e.s}</b><small>${e.name}</small><span>${e.z}</span></div>`;
   })
   .join("")}
 <div style="grid-area:9/1/10/5">58–71 · Lanthanides</div><div style="grid-area:10/1/11/5">90–103 · Actinides</div></div></div><div class="actions"><button class="btn" id="print">Print table</button><button class="btn" data-go="quiz">Practise recall</button></div>`,
    "examPanel",
  );
  aqa = was;
  $("#print").onclick = () => window.print();
}
function orbitalBoxes(full) {
  return `<div class="boxes">${[...full.matchAll(/(\d[spdf])(\d+)/g)]
    .map(([, name, n]) => {
      const count = { s: 1, p: 3, d: 5, f: 7 }[name[1]];
      return `<div class="subshell"><b>${name}</b><div>${range(count)
        .map(
          (i) =>
            `<span>${i <= n ? "↑" : ""}${i + count <= n ? "↓" : ""}</span>`,
        )
        .join("")}</div></div>`;
    })
    .join("")}</div>`;
}
function renderBoxes(e, ion, q) {
  if (ion?.full)
    $("#electronic").insertAdjacentHTML(
      "beforeend",
      `<details class="orbitalFold" ${e.z <= 36 ? "open" : ""}><summary>Orbital boxes</summary>${orbitalBoxes(ion.full)}<p class="hint">Hund’s rule fills equal-energy orbitals singly with parallel spins before pairing. Each box holds at most two electrons of opposite spin.</p></details>`,
    );
  $("#addElectron").disabled = q <= -4;
  $("#removeElectron").disabled = q >= Math.min(e.z, 8);
  $("#ionLabel").textContent = e.s + chargeLabel(q) + " · " + (e.z - q) + " e⁻";
}
function enhanceCard(e) {
  modal.classList.add("elementCard");
  $(".modalhead h2").insertAdjacentHTML(
    "afterend",
    `<div class="actions"><button id="save" class="btn">${saved.includes(e.z) ? "★ Saved" : "☆ Save"}</button><button class="square" id="copyElement" aria-label="Copy element link">${icon("share")}</button></div>`,
  );
  $("#save").onclick = () => {
    saved = saved.includes(e.z)
      ? saved.filter((z) => z !== e.z)
      : [e.z, ...saved];
    saveLocal("saved", saved);
    $("#save").textContent = saved.includes(e.z) ? "★ Saved" : "☆ Save";
    shelf();
  };
  $("#copyElement").onclick = (ev) =>
    share(
      "element/" + e.s + "/" + $("#isotope").value + "/" + $("#charge").value,
      ev.currentTarget,
    );
  $(".detailhero").insertAdjacentHTML(
    "afterend",
    `<div class="cardNav"><button data-detail="${e.z === 1 ? 118 : e.z - 1}">‹ ${byZ(e.z === 1 ? 118 : e.z - 1).s}</button><button data-lab="orbitals" data-atom="${e.z}">Orbitals</button><button data-lab="energy" data-atom="${e.z}">Ionisation</button><button data-lab="spectra" data-atom="${e.z}">Isotopes</button><button data-detail="${e.z === 118 ? 1 : e.z + 1}">${byZ(e.z === 118 ? 1 : e.z + 1).s} ›</button></div>`,
  );

  $(".cardNav").after($("#isotopePanel"));
  $("#isotopePanel .pickers").insertAdjacentHTML(
    "beforebegin",
    `<div class="chargeBar"><button id="addElectron" class="btn">+ Electron</button><b id="ionLabel"></b><button class="btn" id="removeElectron">− Electron</button></div>`,
  );
  for (const [id, d] of [
    ["addElectron", -1],
    ["removeElectron", 1],
  ])
    $("#" + id).onclick = () => {
      const sel = $("#charge");
      sel.value = +sel.value + d;
      sel.onchange();
    };
  const states = oxidation[e.s];
  $("#electronic").parentElement.insertAdjacentHTML(
    "afterend",
    `<details class="fold"><summary>My notes & diagram export</summary><textarea aria-label="Notes for ${e.name}" maxlength="5000" placeholder="What should you remember about ${e.name}?"></textarea><small id="noteStatus">Saved on this device</small><div class="actions"><button class="btn" id="exportAtom">Save PNG</button><button class="btn" id="saveVector">Save SVG</button><button class="btn" id="widen">Expand card</button></div></details>`,
  );
  const note = $("dialog textarea");
  note.value = notes[e.z] || "";
  note.oninput = () => {
    if (note.value.trim()) notes[e.z] = note.value;
    else delete notes[e.z];
    $("#noteStatus").textContent = saveLocal("notes", notes)
      ? "Saved on this device"
      : "Storage unavailable";
    shelf();
  };
  $("#saveVector").onclick = $("#exportAtom").onclick = (ev) => {
    const svg = $(".diagram svg");
    if (!svg) {
      $("#noteStatus").textContent = "No shell diagram for this charge";
      return;
    }
    exportDiagram(
      svg,
      e.s + "-" + $("#isotope").value + "-" + $("#charge").value,
      ev.target.id === "saveVector" ? "svg" : "png",
    );
  };
  $("#widen").onclick = (ev) => {
    modal.classList.toggle("expanded");
    ev.currentTarget.textContent = modal.classList.contains("expanded")
      ? "Compact card"
      : "Expand card";
  };
  $("#electronic").parentElement.insertAdjacentHTML(
    "beforeend",
    `<details class="fold"><summary>Oxidation states in compounds</summary>${states ? states.map(([n, x]) => row(n, x)).join("") : "<p>There are no worked compounds for this element yet.</p>"}<p class="hint">In its uncombined form ${e.s} has oxidation state 0. In a compound the oxidation states sum to the overall charge.</p><button data-lab="oxidation" data-atom="${e.z}" class="btn">Explore oxidation states</button></details>`,
  );
}
