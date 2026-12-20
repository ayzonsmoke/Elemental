"use strict";
const $ = (q) => document.querySelector(q),
  $$ = (q) => [...document.querySelectorAll(q)],
  main = $("main"),
  modal = $("#modal");
const paths = {
  lab: "M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8",
  pin: "m12 2 3.1 6.4 7 .9-5.1 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5.1-5 7-.9Z",
  full: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  share: "M10 14l4-4m-6 1-3 3a4 4 0 0 0 5 6l4-4m-4-8 4-4a4 4 0 0 1 6 5l-4 4",
  play: "M7 4l13 8-13 8Z",
  pause: "M8 5v14M16 5v14",
  library: "M4 3v18M9 3v18M14 4l6 16",
  table: "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z",
  compare: "M3 6h7v14H3zM14 4h7v14h-7z",
  trends: "M3 4v16h18M6 15l5-6 4 3 6-8",
  quiz: "M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7",
  guide: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  moon: "M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  close: "M6 6l12 12M18 6 6 18",
  down: "M6 9l6 6 6-6",
  filter:
    "M3 7h5m4 0h9M3 17h10m4 0h4M8 7a2 2 0 1 1 4 0 2 2 0 1 1-4 0m5 10a2 2 0 1 1 4 0 2 2 0 1 1-4 0",
  layers: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  swap: "M3 8h17l-4-4m5 12H4l4 4",
  more: "M5 12h14M12 5v14",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5M12 8v.1",
  reset: "M3 10a9 9 0 1 1 2 8M3 4v6h6",
};
const icon = (id, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[id]}"/></svg>`;
const range = (n) => Array.from({ length: n }, (_, i) => i + 1);
const options = (list, value) =>
  list
    .map(
      ([v, label]) =>
        `<option value="${v}" ${String(v) === String(value) ? "selected" : ""}>${label}</option>`,
    )
    .join("");
const dropdown = (id, label, list, value, ico = "") =>
  `<div class="select">${ico ? icon(ico) : ""}<select id="${id}" aria-label="${label}">${options(list, value)}</select>${icon("down", 16)}</div>`;
const props = {
  en: "Electronegativity",
  ie: "First ionisation energy",
  radius: "Covalent radius",
  mp: "Melting point",
  bp: "Boiling point",
  density: "Density",
  nb: "Non-bonded radius",
  aff: "Electron affinity",
};
const units = {
  en: "Pauling scale",
  ie: "kJ mol⁻¹",
  radius: "pm",
  mp: "°C",
  bp: "°C",
  density: "g cm⁻³",
  nb: "pm",
  aff: "kJ mol⁻¹",
};
const format = (e, k) =>
  e[k] == null
    ? "—"
    : k === "en"
      ? e[k].toFixed(2)
      : k === "ie"
        ? Math.round(e[k])
        : k === "density"
          ? +e[k].toPrecision(4)
          : +e[k].toFixed(1);
const tileValue = (e, k) => {
  const v = format(e, k);
  return k === "density" && e[k] != null && e[k] < 0.01
    ? e[k].toExponential(0)
    : v;
};
const config = (s) => s.replace(/([spdf])(\d+)/g, "$1<sup>$2</sup>");
const row = (label, value) =>
  `<div class="row"><span>${label}</span><b>${value}</b></div>`;
const colour = (e) => "var(--c" + e.family + ")";
const dot = (c) => `<i class="dot" style="--dot:${c}"></i>`;
let page = "table",
  active = byZ(12),
  pair = [active, byZ(17)],
  filters = {},
  layer = "family",
  aqa = true,
  listMode = false;
let dark = true;
try {
  dark = localStorage.getItem("elemental.theme") !== "light";
} catch {}
function theme() {
  document.documentElement.dataset.mode = dark ? "dark" : "light";
  $("#theme").innerHTML = icon(dark ? "sun" : "moon", 21);
  $("#theme").title = dark ? "Use light mode" : "Use dark mode";
  $("#theme").setAttribute("aria-label", $("#theme").title);
  try {
    localStorage.setItem("elemental.theme", dark ? "dark" : "light");
  } catch {}
}
theme();
$("#theme").onclick = () => {
  dark = !dark;
  theme();
};
$("#guide").innerHTML = icon("guide", 19) + "<span>Guide</span>";
$("#guide").setAttribute("aria-label", "Guide and sources");
$("#guide").onclick = () => guide();
const nav = {
  table: "Table",
  compare: "Compare",
  lab: "Lab",
  trends: "Trends",
  quiz: "Practice",
};
function go(p) {
  if (modal.open) modal.close();
  if (typeof stopLive === "function") stopLive();
  page = p;
  document.body.classList.remove("zen", "exam");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  window.onresize = null;
  $("nav").innerHTML = Object.entries(nav)
    .map(
      ([k, v]) =>
        `<button data-go="${k}" ${page === k ? 'aria-current="page"' : ""}>${icon(k)}${v}</button>`,
    )
    .join("");
  main.innerHTML = "";
  ({ table, compare, lab, trends, quiz })[page]();
  updateAddress();
  window.scrollTo(0, 0);
}
function show(title, body, cls = "") {
  modal.className = cls;
  modal.innerHTML = `<div class="modalhead"><h2 id="modalTitle">${title}</h2><button class="square" aria-label="Close" id="close">${icon("close", 22)}</button></div>${body}`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#close").onclick = () => modal.close();
}
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
function atom(e, id) {
  // CSS rotates each shell around the SVG viewport centre. Keep every
  // coordinate in that same unshifted space, even for a single electron.
  const centre = 100;
  let rings = "",
    n = e.shells.length;
  for (let i = 0; i < n; i++) {
    let r = n === 1 ? 72 : 32 + (55 * i) / (n - 1);
    rings += `<circle cx="${centre}" cy="${centre}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".52" stroke-width="1.15"/>`;
    rings +=
      '<g class="orbit" style="--duration:' +
      (16 + i * 9) +
      "s;animation-direction:" +
      (i % 2 ? "reverse" : "normal") +
      '">';
    for (let j = 0; j < e.shells[i]; j++) {
      let a =
          (j * Math.PI * 2) / e.shells[i] +
          [0.7, 0.21, -0.85, 0.5, 1.1, 0.7, 2][i],
        x = centre + r * Math.cos(a),
        y = centre + r * Math.sin(a),
        rad = n > 4 ? 2.7 : 4.2;
      rings += `<circle cx="${x}" cy="${y}" r="${rad * 2.6}" fill="url(#${id}halo)"/><circle cx="${x}" cy="${y}" r="${rad}" fill="currentColor"/><circle cx="${x - 1}" cy="${y - 1}" r="${rad * 0.39}" fill="white" opacity=".86"/>`;
    }
    rings += "</g>";
  }
  return `<svg class="atom" viewBox="0 0 ${centre * 2} ${centre * 2}" role="img" aria-label="${e.name} electrons per shell, ${e.shells.join(", ") || "none"}">
 <defs><radialGradient id="${id}halo"><stop stop-color="currentColor" stop-opacity=".58"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}core" cx=".33" cy=".26" r=".77"><stop stop-color="#fffbe9"/><stop offset=".46" stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".55"/></radialGradient></defs>
 <circle cx="${centre}" cy="${centre}" r="55" fill="url(#${id}halo)" opacity=".5"/>${rings}<circle cx="${centre}" cy="${centre}" r="${n > 4 ? 12 : 17}" fill="url(#${id}core)"/></svg>`;
}
function preview(e) {
  if (!$("#focus") || $("#focus").dataset.z == e.z) return;
  const f = $("#focus");
  f.dataset.z = e.z;
  if (!reduced() && f.animate && f.dataset.ready)
    f.animate(
      [
        { opacity: 0.83, transform: "translateY(3px)" },
        { opacity: 1, transform: "translateY(0px)" },
      ],
      { duration: 190 },
    );
  f.dataset.ready = 1;
  f.style.setProperty("--t", colour(e));
  f.innerHTML = `${atom(e, "focus")}<div class="identity"><div class="name"><b>${e.s}</b><strong>${e.name}</strong></div>
 <div class="family">${dot(colour(e))}${families[e.family]}</div>
 <div class="actions"><button class="btn" data-detail="${e.z}">Details</button><button class="btn" data-compare="${e.z}">${icon("compare", 15)}Compare</button></div></div>
 <div class="facts">${row("Atomic number", e.z)}${row(e.ar.startsWith("[") ? "Isotope mass no." : "Relative mass", e.ar)}${row("Electronegativity", format(e, "en"))}${row("Configuration", config(e.conf))}</div>`;
}
const layers = {
  family: "Element family",
  temperature: "Temperature",
  block: "Electron block",
  state: "Physical state",
  ...props,
};
const buckets = {
  block: ["s", "p", "d", "f"],
  state: ["Solid", "Liquid", "Gas", "Uncertain"],
  family: families,
};
const bounds = {};
for (let k of Object.keys(props)) {
  const values = elements.map((e) => e[k]).filter((v) => v !== null);
  bounds[k] = [Math.min(...values), Math.max(...values)];
}
function paint(e) {
  if (layer === "temperature") return phaseColour(e);
  if (buckets[layer])
    return (
      "var(--c" +
      (layer === "family"
        ? e.family
        : [2, 5, 1, 7][buckets[layer].indexOf(e[layer])]) +
      ")"
    );
  if (e[layer] === null) return "var(--muted)";
  let [a, b] = bounds[layer],
    t = (e[layer] - a) / (b - a);
  return `color-mix(in oklab,var(--c2),var(--c0) ${t * 100}%)`;
}
function legend() {
  if (layer === "temperature") return temperatureLegend();
  $("#legend").innerHTML = buckets[layer]
    ? buckets[layer]
        .map((v, i) => {
          let val = layer === "family" ? i : v;
          return `<button data-key="${layer}" data-val="${val}" aria-pressed="${filters[layer] == val}">${dot("var(--c" + (layer === "family" ? i : [2, 5, 1, 7][i]) + ")")}${v}${layer === "block" ? " block" : ""}</button>`;
        })
        .join("")
    : `<span>${props[layer]} · ${units[layer]}</span><span>${+bounds[layer][0].toFixed(2)}</span><i class="spectrum"></i>${+bounds[layer][1].toFixed(2)}<span>— Unavailable</span>`;
}
const labelGroup = (n) =>
  aqa && n >= 13
    ? n === 18
      ? "0"
      : n - 10
    : aqa && n >= 3
      ? "(" + n + ")"
      : n;
function table() {
  main.innerHTML = `<div class="toolbar"><div class="title"><h1>Periodic table</h1><span class="badge">AQA A-level</span></div>
 <div class="controls"><div class="finder">${icon("search", 20)}<input id="find" type="text" aria-label="Find an element" placeholder="Name, symbol, number or mass" autocomplete="off" spellcheck="false"><button aria-label="Clear search" id="clear" hidden>${icon("close")}</button><kbd>/</kbd><div id="matches" hidden></div></div>
 ${dropdown("layer", "Colour table by", Object.entries(layers), layer, "layers")}<button class="btn" id="filters">${icon("filter")}Filters<span></span></button></div></div>
 <div id="extraTools"></div><div id="applied" aria-live="polite"></div><div id="mobilePreview"></div>
 <div class="viewSwitch"><button id="toggleList" aria-pressed="${listMode}">${icon("table", 15)} ${listMode ? "Show table" : "List view"}</button><span>${listMode ? "Choose an element for details" : "Swipe to explore groups"}</span></div>
 <div id="results" hidden></div>
 <div class="scroll"><div class="grid">
 ${range(18)
   .map(
     (g) =>
       `<button class="axis g" style="grid-column:${g + 1};grid-row:${g === 1 || g === 18 ? 1 : g === 2 || g >= 13 ? 2 : 4}" data-key="group" data-val="${g}" title="IUPAC group ${g}${aqa && g >= 13 ? " · AQA group " + labelGroup(g) : ""}" aria-label="Group ${labelGroup(g)}">${labelGroup(g)}</button>`,
   )
   .join("")}
 ${range(7)
   .map(
     (p) =>
       `<button class="axis p" style="grid-column:1;grid-row:${p + 1}" data-key="period" data-val="${p}" title="Period ${p}" aria-label="Period ${p}">${p}</button>`,
   )
   .join("")}
 ${[8, 9].map((f, i) => `<button class="series s${i}" data-key="family" data-val="${f}" style="--t:var(--c${f});grid-column:4;grid-row:${7 + i}"><small>${i ? "89–103" : "57–71"}</small>${i ? "Ac–Lr" : "La–Lu"}</button><button class="serial" style="--t:var(--c${f});grid-column:2/5;grid-row:${10 + i}" data-key="family" data-val="${f}">${families[f]}<span></span></button>`).join("")}
 ${elements.map((e) => `<button class="tile" data-z="${e.z}" aria-label="${e.z} ${e.name}, ${e.s}" style="grid-column:${e.family >= 8 ? e.z - (e.family === 8 ? 57 : 89) + 5 : e.group + 1};grid-row:${e.family >= 8 ? e.family + 2 : e.period + 1};--t:${paint(e)}"><small>${e.z}</small><b>${e.s}</b><span class="elname">${e.name}</span><span class="mass">${props[layer] ? tileValue(e, layer) : e.ar}</span></button>`).join("")}
 <div id="focus"></div></div></div>
 <div id="legend"></div><div id="shelf"></div><footer><button id="scheme">${icon("swap", 16)}${aqa ? "AQA" : "IUPAC"} groups</button><span>Choose a group or period number to isolate it</span><button id="sources">${icon("info", 16)}Data &amp; sources</button></footer>`;
  tableTools();
  const mq = matchMedia("(max-width: 900px)");
  function move() {
    if ($("#focus"))
      (mq.matches ? $("#mobilePreview") : $(".grid")).append($("#focus"));
  }
  move();
  window.onresize = move;
  $("#toggleList").onclick = () => {
    listMode = !listMode;
    $("#toggleList").innerHTML =
      icon("table", 15) + (listMode ? "Show table" : "List view");
    $("#toggleList").setAttribute("aria-pressed", listMode);
    $(".viewSwitch span").textContent = listMode
      ? "Choose an element for details"
      : "Swipe to explore groups";
    update();
  };
  $("#scheme").onclick = () => {
    aqa = !aqa;
    table();
  };
  $("#sources").onclick = () => guide(true);
  $("#filters").onclick = filterDialog;
  $("#layer").onchange = (e) => {
    layer = e.target.value;
    paintLayer();
  };
  $(".grid").onpointerover = (ev) => {
    let z = ev.target.closest(".tile")?.dataset.z;
    if (
      z &&
      ev.pointerType === "mouse" &&
      !$("#find").value &&
      matchesFilter(byZ(z))
    )
      preview(byZ(z));
  };
  $(".grid").onpointerleave = () => {
    if (!$("#find").value) preview(active);
  };
  $(".grid").onfocusin = (ev) => {
    if (
      ev.target.dataset.z &&
      ev.target.matches(".tile") &&
      matchesFilter(byZ(ev.target.dataset.z))
    )
      preview(byZ(ev.target.dataset.z));
  };
  $("#find").oninput = search;
  $("#find").onfocus = search;
  $("#clear").onclick = () => {
    clearSearch();
    $("#find").focus();
  };
  $("#find").onkeydown = (ev) => {
    if (ev.key === "Enter" && hits.length) {
      ev.preventDefault();
      choose(hitIndex);
    }
    if (["ArrowDown", "ArrowUp"].includes(ev.key) && hits.length) {
      ev.preventDefault();
      hitIndex =
        (hitIndex + (ev.key === "ArrowDown" ? 1 : -1) + hits.length) %
        hits.length;
      markHit();
    }
    if (ev.key === "Escape") {
      ev.stopPropagation();
      clearSearch();
      $("#find").blur();
    }
  };
  hits = [];
  hitIndex = 0;
  mode = "auto";
  legend();
  update();
}
function matchesFilter(e) {
  return Object.entries(filters).every(([k, v]) => e[k] == v);
}
function update() {
  savePrefs();
  const searching = !!$("#find").value.trim();
  const subset = elements.filter(matchesFilter);
  if (subset.length && !subset.includes(active) && !searching)
    active = subset[0];
  $$(".tile").forEach((tile) => {
    const e = byZ(tile.dataset.z);
    const match = searching
      ? hits.some((r) => r.e === e || r.other === e)
      : matchesFilter(e);
    tile.setAttribute(
      "aria-pressed",
      match && e === (searching ? hits[hitIndex]?.e : active),
    );
    tile.classList.toggle("dim", !match);
    tile.classList.toggle(
      "picked",
      match && e === (searching ? hits[hitIndex]?.e : active),
    );
  });
  $$("[data-key]").forEach((b) =>
    b.setAttribute("aria-pressed", filters[b.dataset.key] == b.dataset.val),
  );
  const count = Object.keys(filters).length;
  $("#filters span").textContent = count || "";
  $("#applied").innerHTML = count
    ? Object.entries(filters)
        .map(
          ([k, v]) =>
            `<button class="tag" data-remove="${k}">${filterName(k, v)} ${icon("close", 15)}</button>`,
        )
        .join("") +
      `<span>${subset.length} element${subset.length === 1 ? "" : "s"}${searching ? " · search overrides filters" : ""}</span><button id="reset">Clear all</button>`
    : "";

  const noSelection = searching ? !hits.length : !subset.length;
  const card = $("#focus");
  if (noSelection) {
    card.dataset.z = "";
    card.innerHTML = `<div class="empty"><strong>${searching ? "No matching elements" : "No elements match these filters"}</strong><button class="btn" id="emptyReset">${searching ? "Clear search" : "Reset filters"}</button></div>`;
    $("#emptyReset").onclick = () => {
      if (!searching) filters = {};
      clearSearch();
    };
  } else preview(hits[hitIndex]?.e || active);
  const displayed = searching
    ? [...new Set(hits.flatMap((h) => [h.e, h.other]).filter(Boolean))]
    : subset;
  $(".scroll").hidden = listMode;
  $("#results").hidden = !listMode;
  if (count && !searching)
    $("#applied").insertAdjacentHTML(
      "beforeend",
      `<button class="btn mini" id="isolate">${listMode ? "Back to table" : "Isolate results"}</button>`,
    );
  if (listMode) {
    const key = props[layer] ? layer : "en",
      heat = layer === "temperature";
    $("#results").innerHTML =
      `<div class="listHead"><span>Element</span><span>Mass</span><span>${heat ? "State" : props[key]}<small>${heat ? temperature + " °C" : units[key]}</small></span></div>` +
      displayed
        .map(
          (e) =>
            `<button class="resultRow ${e === (hits[hitIndex]?.e || active) ? "chosen" : ""}" style="--t:${colour(e)}" data-list="${e.z}"><span><small>${e.z}</small><b>${e.s}</b>${e.name}</span><span>${e.ar}</span><span>${heat ? phase(e) : format(e, key)}</span></button>`,
        )
        .join("");
  }

  if (count && !searching && subset.length) {
    reveal(active);
    $("#applied").insertAdjacentHTML(
      "beforeend",
      '<button id="plotSelection" class="tag">Graph selection</button>',
    );
    $("#plotSelection").onclick = () => plotSelection(subset);
  }
}
function filterName(k, v) {
  return {
    group: "Group " + labelGroup(+v),
    period: "Period " + v,
    block: v + " block",
    state: v,
    family: families[v],
  }[k];
}
function filterDialog() {
  const data = {
    group: range(18),
    period: range(7),
    block: buckets.block,
    family: families.map((_, i) => i),
    state: buckets.state,
  };
  show(
    "Filter elements",
    `<form id="filterForm">${Object.entries(data)
      .map(
        ([k, vs]) =>
          `<label>${k[0].toUpperCase() + k.slice(1)}${dropdown("sel" + k, k, [["", "All"], ...vs.map((v) => [v, filterName(k, v) + (k === "group" && aqa && v >= 13 ? " · IUPAC " + v : "")])], filters[k] ?? "")}</label>`,
      )
      .join("")}
 <label>Group numbers${dropdown(
   "numbering",
   "Group numbering",
   [
     ["aqa", "AQA · 1–7 and 0"],
     ["iupac", "IUPAC · 1–18"],
   ],
   aqa ? "aqa" : "iupac",
 )}</label>
 <div class="actions"><button type="button" id="wipe" class="btn">Clear all</button><button class="btn primary">Apply filters</button></div></form>`,
  );
  $("#numbering").onchange = (ev) => {
    const old = aqa;
    aqa = ev.target.value === "aqa";
    $("#selgroup").innerHTML = options(
      [
        ["", "All"],
        ...range(18).map((v) => [
          v,
          filterName("group", v) + (aqa && v >= 13 ? " · IUPAC " + v : ""),
        ]),
      ],
      $("#selgroup").value,
    );
    aqa = old;
  };
  $("#wipe").onclick = () =>
    Object.keys(data).forEach((k) => ($("#sel" + k).value = ""));
  $("#filterForm").onsubmit = (ev) => {
    ev.preventDefault();
    filters = {};
    for (let k of Object.keys(data))
      if ($("#sel" + k).value) filters[k] = $("#sel" + k).value;
    aqa = $("#numbering").value === "aqa";
    modal.close();
    table();
  };
}
let hits = [],
  mode = "auto",
  hitIndex = 0;
function clearSearch() {
  hits = [];
  hitIndex = 0;
  mode = "auto";
  $("#find").value = "";
  $("#clear").hidden = true;
  $("kbd").hidden = false;
  $("#matches").hidden = true;
  update();
}
function search() {
  const q = $("#find").value.trim();
  const combined = mode === "auto" ? readPair(q) : null;
  hits = combined
    ? [{ e: combined[0], other: combined[1], kind: "Compare" }]
    : lookup(q, mode);
  hitIndex = 0;
  $("#clear").hidden = !q;
  $("kbd").hidden = !!q;
  $("#matches").hidden = false;
  $("#matches").innerHTML =
    `<div class="modes">${[
      ["auto", "All"],
      ["z", "Atomic no."],
      ["a", "Mass no."],
      ["ar", "Relative mass"],
    ]
      .map(
        ([k, v]) =>
          `<button data-mode="${k}" aria-pressed="${mode === k}">${v}</button>`,
      )
      .join("")}</div>` +
    (!q
      ? `<p>Try <button data-sample="Mg">Mg</button>, <button data-sample="24.3">24.3</button> or <button data-sample="40">40</button>. Try <button data-sample="Fe3+">Fe³⁺</button> for an ion or <button data-sample="MgCl2">MgCl₂</button> to compare.</p>`
      : hits.length
        ? `<div class="resultlist">${hits
            .map(({ e, kind, a, charge, other }, i) =>
              other
                ? `<button data-hit="${i}">${icon("compare")} ${e.s} + ${other.s}<small>Compare bonding</small></button>`
                : `<button data-hit="${i}"><b style="color:${colour(e)}">${e.s}${chargeLabel(charge)}</b>${e.name}${a ? "-" + a : ""}<small>${charge ? e.z - charge + " electrons" : kind + " " + (a ?? (kind === "Relative mass" ? e.ar : e.z))}</small></button>`,
            )
            .join("")}</div>` +
          (hits.some((h) => h.a)
            ? "<p>Mass number = protons + neutrons. Selected isotopes only.</p>"
            : "")
        : "<p>No match in this index. Try a symbol, 12, 24.3 or Mg-24 under All.</p>");
  markHit();
}
function markHit() {
  $$("[data-hit]").forEach((b, i) => {
    b.classList.toggle("current", i === hitIndex);
    if (i === hitIndex) b.scrollIntoView({ block: "nearest" });
  });
  update();
  if (hits.length) reveal(hits[hitIndex].e);
}
function reveal(e) {
  if (listMode) return;
  const area = $(".scroll"),
    tile = $('[data-z="' + e.z + '"].tile');
  if (!tile) return;
  const r = tile.getBoundingClientRect(),
    outer = area.getBoundingClientRect();
  if (r.left < outer.left + 30 || r.right > outer.right)
    area.scrollLeft += r.left - outer.left - area.clientWidth / 2 + r.width / 2;
}
function choose(i) {
  let { e, a, charge, other } = hits[i];
  if (other) {
    pair = [e, other];
    return go("compare");
  }
  active = e;
  filters = {};
  clearSearch();
  $("#find").blur();
  reveal(e);
  if (a || charge) detail(e, a, charge);
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if ($("#matches") && !ev.target.closest(".finder"))
    $("#matches").hidden = true;
  if (!b) return;
  const d = b.dataset;
  if (d.go) return go(d.go);
  if (d.detail) return detail(byZ(d.detail));
  if (d.compare) {
    let e = byZ(d.compare);
    pair = [e, pair[1] === e ? (e.s === "Cl" ? byZ(12) : byZ(17)) : pair[1]];
    return go("compare");
  }
  if (b.id === "isolate") return $("#toggleList").click();
  if (b.matches(".tile") || d.list) {
    active = byZ(d.z || d.list);
    const current = hits.find((h) => h.e === active);
    if (!matchesFilter(active)) filters = {};
    clearSearch();
    return detail(active, current?.a, current?.charge);
  }
  if (d.key) {
    if (filters[d.key] == d.val) delete filters[d.key];
    else filters[d.key] = d.val;
    clearSearch();
    return;
  }
  if (d.remove || b.id === "reset") {
    if (d.remove) delete filters[d.remove];
    else filters = {};
    clearSearch();
    return;
  }
  if (d.mode) {
    mode = d.mode;
    $("#find").focus();
    search();
    return;
  }
  if (d.sample) {
    mode = "auto";
    $("#find").value = d.sample;
    $("#find").focus();
    search();
    return;
  }
  if (d.hit !== undefined) choose(+d.hit);
});
document.addEventListener("keydown", (ev) => {
  if (
    modal.open ||
    ev.target.matches("input,select,textarea") ||
    page !== "table"
  )
    return;
  if (ev.key === "/") {
    ev.preventDefault();
    $("#find").focus();
  }
  if (ev.key === "Escape") clearSearch();
  if (
    ev.target.matches(".tile") &&
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(ev.key)
  ) {
    ev.preventDefault();
    const t = ev.target,
      vertical = ev.key === "ArrowUp" || ev.key === "ArrowDown",
      step = ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 1;
    let cursor = vertical ? +t.style.gridRow : +t.style.gridColumn;
    while (cursor >= 1 && cursor <= 19) {
      cursor += step;
      const next = $$(".tile").find((el) =>
        vertical
          ? el.style.gridColumn === t.style.gridColumn &&
            +el.style.gridRow === cursor
          : el.style.gridRow === t.style.gridRow &&
            +el.style.gridColumn === cursor,
      );
      if (next) {
        next.focus();
        reveal(byZ(next.dataset.z));
        break;
      }
    }
  }
});
