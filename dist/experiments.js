"use strict";
const labs = {
  orbitals: "3D orbitals",
  lattice: "Lattices",
  energy: "Ionisation",
  spectra: "Isotopes & spectra",
  oxidation: "Oxidation",
  forces: "Forces",
  reactions: "Reactions",
};
let labTab = "orbitals",
  labElement = active,
  graphSet = "Na Mg Al Si P S".split(" ").map(bySymbol),
  molecular = false;
const oxidation = {
  H: [
    ["+1", "H₂O"],
    ["−1", "NaH"],
  ],
  Li: [["+1", "LiCl"]],
  B: [["+3", "BF₃"]],
  C: [
    ["−4", "CH₄"],
    ["+2", "CO"],
    ["+4", "CO₂"],
  ],
  N: [
    ["−3", "NH₃"],
    ["+2", "NO"],
    ["+4", "NO₂"],
    ["+5", "HNO₃"],
  ],
  O: [
    ["−2", "H₂O"],
    ["−1", "H₂O₂"],
    ["+2", "OF₂"],
  ],
  F: [["−1", "HF"]],
  Na: [["+1", "NaCl"]],
  Mg: [["+2", "MgO"]],
  Al: [["+3", "AlCl₃"]],
  Si: [["+4", "SiO₂"]],
  P: [
    ["+3", "PCl₃"],
    ["+5", "PCl₅"],
  ],
  S: [
    ["−2", "H₂S"],
    ["+4", "SO₂"],
    ["+6", "H₂SO₄"],
  ],
  Cl: [
    ["−1", "NaCl"],
    ["+1", "NaClO"],
    ["+5", "KClO₃"],
    ["+7", "HClO₄"],
  ],
  K: [["+1", "KBr"]],
  Ca: [["+2", "CaCO₃"]],
  Ti: [
    ["+3", "TiCl₃"],
    ["+4", "TiO₂"],
  ],
  V: [
    ["+2", "VCl₂"],
    ["+3", "V₂O₃"],
    ["+4", "VO₂"],
    ["+5", "V₂O₅"],
  ],
  Cr: [
    ["+2", "CrCl₂"],
    ["+3", "Cr₂O₃"],
    ["+6", "Cr₂O₇²⁻"],
  ],
  Mn: [
    ["+2", "MnCl₂"],
    ["+4", "MnO₂"],
    ["+7", "MnO₄⁻"],
  ],
  Fe: [
    ["+2", "FeO"],
    ["+3", "Fe₂O₃"],
  ],
  Co: [
    ["+2", "CoCl₂"],
    ["+3", "CoF₃"],
  ],
  Ni: [["+2", "NiO"]],
  Cu: [
    ["+1", "Cu₂O"],
    ["+2", "CuO"],
  ],
  Zn: [["+2", "ZnO"]],
  Br: [
    ["−1", "KBr"],
    ["+5", "KBrO₃"],
  ],
  Ag: [["+1", "AgCl"]],
  I: [
    ["−1", "KI"],
    ["+5", "KIO₃"],
  ],
  Ba: [["+2", "BaSO₄"]],
  Pb: [
    ["+2", "PbO"],
    ["+4", "PbO₂"],
  ],
};
function lab() {
  if (stopLive) stopLive();
  const e = labElement,
    t = labTab;
  main.innerHTML = `<div class="study lab">${heading("Chemistry lab", "Rotate a structure, interpret an experiment or investigate an AQA reaction.")}<div class="quick tabs">${Object.entries(
    labs,
  )
    .map(
      ([id, name]) =>
        `<button data-lab="${id}" aria-pressed="${id === t}">${name}</button>`,
    )
    .join(
      "",
    )}</div><div class="rail">${["orbitals", "energy", "spectra", "oxidation"].includes(t) ? dropdown("labEl", "Choose element", elOptions(elements), e.z) : ""}${
    t === "spectra"
      ? "Mg Cl Br"
          .split(" ")
          .map(
            (s) =>
              `<button class="tag" data-lab="spectra" data-atom="${bySymbol(s).z}">${s}</button>`,
          )
          .join("")
      : ""
  }<button class="btn copy" id="labLink">${icon("share", 15)} Copy link</button></div><div id="work"></div></div>`;
  if ($("#labEl"))
    $("#labEl").onchange = (ev) => {
      labElement = byZ(ev.target.value);
      molecular = false;
      lab();
    };
  $("#labLink").onclick = (ev) =>
    share(
      "lab/" +
        labTab +
        "/" +
        e.s +
        (labTab === "lattice"
          ? "/" + crystal
          : labTab === "orbitals"
            ? "/" + modelType
            : ""),
      ev.currentTarget,
    );
  ({
    orbitals: () => modelLab(false),
    lattice: () => modelLab(true),
    energy: ionGraph,
    spectra: isotopeLab,
    oxidation: oxLab,
    forces: forcesLab,
    reactions: reactionLab,
  })[t](e);
  updateAddress();
}
function ionGraph(e) {
  let data = e.energies || [];
  const outer = e.shells.at(-1),
    jump =
      (e.block === "p" || e.block === "s") && outer < data.length ? outer : -1;
  if (!data.length) {
    $("#work").innerHTML =
      `<article>No successive values available for ${e.name}. <button data-lab="energy" data-atom="12" class="btn">Try magnesium</button></article>`;
    return;
  }
  const high = Math.max(...data),
    x = (i) => (data.length === 1 ? 295 : 76 + (i * 460) / (data.length - 1)),
    y = (v) => 262 - (212 * v) / high;
  let lines = range(5)
    .map(
      (i) =>
        line(
          70,
          y((i * high) / 5),
          548,
          y((i * high) / 5),
          "var(--border)",
          1,
        ) + svgText(34, y((i * high) / 5), Math.round((i * high) / 5), 13),
    )
    .join("");
  data.forEach((v, i) => {
    if (i)
      lines += line(
        x(i - 1),
        y(data[i - 1]),
        x(i),
        y(v),
        i === jump ? "var(--c1)" : "var(--brand)",
        3,
      );
    lines += `<g role="button" aria-label="Ionisation ${i + 1}" tabindex="0" data-energy="${i}">${ball(x(i), y(v), 18, "transparent") + ball(x(i), y(v), 7, i === jump ? "var(--c1)" : "var(--brand)") + svgText(x(i), 283, i + 1)}</g>`;
  });
  $("#work").innerHTML =
    `<div class="sceneGrid"><article><h2>${e.name} · Successive ionisations</h2><p>Energy / kJ mol⁻¹</p><div id="plot">${chart(580, 330, "Successive ionisation energies", lines + svgText(304, 314, "Electron removed"))}</div>${exportBar("#plot svg", e.s + "-energies")}</article><article><div class="eyebrow">Select an electron</div><div id="explain" aria-live="polite"></div><div class="quick">${data.map((_, i) => `<button data-energy="${i}">${i + 1}</button>`).join("")}</div><p>${jump > 0 ? "The highlighted jump occurs after " + outer + " outer-shell electron" + (outer === 1 ? "" : "s") + "." : "Only the available steps are shown, up to eight. A shell boundary may lie beyond this graph."}</p><button class="btn" data-detail="${e.z}">See orbital boxes</button></article></div>`;
  function focus(i) {
    $("#explain").innerHTML =
      `<h2>${Math.round(data[i]).toLocaleString("en-GB")} kJ mol⁻¹</h2><p>${e.s}${chargeLabel(i)}(g) → ${e.s}${chargeLabel(i + 1)}(g) + e⁻</p><p>${i === jump ? "The next electron is in an inner shell. It is closer to the nucleus and less shielded, so attraction is much stronger." : i ? "Removing an electron from a more positive ion generally requires more energy." : "The first ionisation energy is the energy required to remove one electron from each atom in one mole of gaseous atoms, forming one mole of gaseous 1+ ions."}</p>${i ? row("Increase factor", (data[i] / data[i - 1]).toFixed(2) + "×") : ""}`;
    const before = ionState(e, i),
      after = ionState(e, i + 1);
    if (before && after)
      $("#explain").insertAdjacentHTML(
        "beforeend",
        "<details open><summary>Watch the orbitals change</summary><p>Before removal</p>" +
          orbitalBoxes(before.full) +
          "<p>After removal</p>" +
          (after.full ? orbitalBoxes(after.full) : "<p>No electrons</p>") +
          "</details>",
      );
    $$("[data-energy]").forEach((el) =>
      el.setAttribute("aria-pressed", +el.dataset.energy === i),
    );
  }
  $$("[data-energy]").forEach((el) => {
    el.onclick = () => focus(+el.dataset.energy);
    el.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        el.onclick();
      }
    };
  });
  focus(Math.max(0, jump));
}
function isotopeLab(e) {
  let data = (natural[e.z] || []).map(([, m, p]) => [m, p]);
  if (!data.length) data = [[parseFloat(e.ar.replace("[", "")), 100]];
  if (!inSet(e, "H N O F Cl Br I")) molecular = false;
  $("#work").innerHTML =
    `<div class="sceneGrid"><article><h2>Relative atomic mass · ${e.s}</h2><p>${natural[e.z] ? "Start with representative NIST values or edit the sample." : "No abundance set here. Enter your own sample. The starting mass is illustrative."}</p><div id="samples"></div><div class="rail"><button class="btn" id="addIso">Add row</button><button class="btn" id="restoreIso">Reset</button></div><div id="mean" aria-live="polite"></div></article><article><h2>Mass spectrum</h2><div class="quick"><button id="single">${e.s}⁺</button>${inSet(e, "H N O F Cl Br I") ? `<button id="double">${e.s}₂⁺</button>` : ""}</div><div id="spectrum"></div><p class="hint">Singly charged ions. Intensities relative to the tallest peak, assuming equal detection. Rounded mass numbers, no fragmentation or background.</p></article></div>`;
  function rows() {
    $("#samples").innerHTML =
      `<div class="sample"><b>Isotopic mass</b><b>Abundance %</b></div>` +
      data
        .map(
          ([m, p], i) =>
            `<div class="sample"><input type="number" aria-label="Isotope ${i + 1} mass" step="any" value="${m}"><input type="number" aria-label="Isotope ${i + 1} percentage" step="any" value="${p}"><button aria-label="Remove isotope ${i + 1}" class="square" ${data.length === 1 ? "disabled" : ""}>×</button></div>`,
        )
        .join("");
    $$("#samples input").forEach(
      (el, j) =>
        (el.oninput = () => {
          data[Math.floor(j / 2)][j % 2] = el.value;
          calc();
        }),
    );
    $$("#samples button").forEach(
      (el, i) =>
        (el.onclick = () => {
          data.splice(i, 1);
          rows();
        }),
    );
    $("#addIso").disabled = data.length >= 16;
    calc();
  }
  function calc() {
    $("#single").setAttribute("aria-pressed", !molecular);
    $("#double")?.setAttribute("aria-pressed", molecular);
    let total = data.reduce((s, [m, p]) => s + Number(p), 0),
      sum = data.reduce((s, [m, p]) => s + m * p, 0);
    if (
      data.some(
        ([m, p]) => !(m >= 0.5 && m <= 350 && p !== "" && p >= 0 && p <= 100),
      ) ||
      Math.abs(total - 100) > 0.02
    ) {
      $("#mean").textContent =
        "Use masses from 0.5 to 350 and percentages totalling 100%. Current total " +
        Number(total.toFixed(4)) +
        "%.";
      $("#spectrum").innerHTML = "";
      return;
    }
    $("#mean").innerHTML =
      `<p>1. Multiply each mass by its percentage.</p><p class="note">${data.map(([m, p]) => "(" + Number(m) + " × " + Number(p) + ")").join(" + ")}</p><p>2. Divide by the total percentage.</p><h3>Aᵣ = ${+sum.toFixed(5)} ÷ ${+total.toFixed(5)} ≈ ${(sum / total).toFixed(4)}</h3>`;
    let peaks = {};
    for (const [m, p] of data)
      for (const [n, q] of molecular ? data : [[0, 100]]) {
        if (p * q === 0) continue;
        const a = Math.round(m) + Math.round(n);
        peaks[a] =
          (peaks[a] || 0) + (p * q * 100) / (total * (molecular ? total : 100));
      }
    const keys = Object.keys(peaks).map(Number),
      max = Math.max(...Object.values(peaks)),
      x = (k) => 44 + (330 * (k - keys[0] + 1)) / (keys.at(-1) - keys[0] + 2);
    $("#spectrum").innerHTML =
      chart(
        402,
        266,
        "Relative intensity by mass to charge ratio",
        line(36, 25, 36, 216) +
          line(36, 216, 390, 216) +
          svgText(85, 11, "Relative intensity / %", 13) +
          svgText(18, 34, "100", 13) +
          svgText(210, 254, "m/z", 15) +
          keys
            .map(
              (k) =>
                line(
                  x(k),
                  215,
                  x(k),
                  216 - (182 * peaks[k]) / max,
                  "var(--brand)",
                  Math.min(7, 170 / (keys.at(-1) - keys[0] + 2)),
                ) + (keys.length <= 9 ? svgText(x(k), 232, k, 13) : ""),
            )
            .join(""),
      ) +
      exportBar("#spectrum svg", e.s + "-spectrum") +
      `<div class="peakList">${keys.map((k) => row("m/z " + k, +((peaks[k] * 100) / max).toPrecision(4) + "%")).join("")}</div>` +
      (molecular
        ? "<p>For two isotopes with fractions p and q, random pairing gives p² ∶ 2pq ∶ q². The mixed pair can occur in either order.</p>"
        : "");
  }
  $("#single").onclick = () => {
    molecular = false;
    calc();
  };
  if ($("#double"))
    $("#double").onclick = () => {
      molecular = true;
      calc();
    };
  $("#addIso").onclick = () => {
    data.push([Math.round(+data.at(-1)[0]) + 1, 0]);
    rows();
  };
  $("#restoreIso").onclick = () => isotopeLab(e);
  rows();
}
function oxLab(e) {
  $("#work").innerHTML =
    `<div class="two"><article><h2>${e.name}</h2>${row("Free element", "0")}${row("Selected common states", e.ox || "—")}${(oxidation[e.s] || []).map(([n, f]) => row(f, e.s + "  " + n)).join("")}<p>A positive change in oxidation number means oxidation. A negative change means reduction.</p></article><article><div class="eyebrow">Work it out</div><h2>What is Cr in Cr₂O₇²⁻?</h2><p>Oxygen has oxidation number −2 here. The seven oxygens contribute −14.</p><details><summary>Show calculation</summary><p>2x − 14 = −2<br>2x = 12<br>x = +6 per chromium atom.</p></details><div class="quick">${["Cr", "Mn", "V", "Fe", "Cl", "O"].map((s) => `<button data-lab="oxidation" data-atom="${bySymbol(s).z}">${s}</button>`).join("")}</div></article></div>`;
}
function forcesLab() {
  const fs = [
    [
      "London dispersion",
      "Ar",
      "Ar",
      "An instantaneous dipole induces a dipole in a neighbour. All atoms and molecules experience London forces. More polarisable electron clouds usually give stronger attractions.",
    ],
    [
      "Permanent dipoles",
      "H",
      "Cl",
      "The δ− end of one polar molecule attracts the δ+ end of a neighbour. London forces also act.",
    ],
    [
      "Hydrogen bonding",
      "H",
      "F",
      "A lone pair on F attracts δ+ hydrogen covalently bonded to another F. Hydrogen bonding can also involve N or O. The dashed attraction is between molecules.",
    ],
  ];
  $("#work").innerHTML = `<div class="forceGrid">${fs
    .map(([name, a, b, desc], i) => {
      let art = line(
        136,
        96,
        220,
        96,
        "var(--brand)",
        2,
        'stroke-dasharray="5 6"',
      );
      for (const x of [0, 186]) {
        if (i) art += line(46 + x, 96, 124 + x, 96, "currentColor", 4);
        else
          art +=
            `<ellipse cx="${x + 91}" cy="96" rx="65" ry="43" fill="var(--c2)" opacity=".16"/>` +
            svgText(x + 80, 96, a, 19);
        for (const j of [0, 1]) {
          let u = 40 + x + 78 * j;
          if (i)
            art +=
              ball(u, 96, 24, j ? "var(--c2)" : "var(--c1)") +
              svgText(u, 96, j ? b : a, 18, "var(--bg)", 700);
          art += svgText(u, 41, j ? "δ−" : "δ+", 18);
        }
        if (i === 2)
          art +=
            ball(x + 147, 91, 3, "currentColor") +
            ball(x + 147, 101, 3, "currentColor");
      }
      return `<article><h3>${name}</h3>${chart(344, 165, name, art)}<p>${desc}</p></article>`;
    })
    .join(
      "",
    )}</div><article><h3>Predict the strongest type present</h3><div class="quick">${["CH₄", "HCl", "H₂O"].map((s, i) => `<button data-force="${i}">${s}</button>`).join("")}</div><p id="forcePrompt">Choose a molecule to check your prediction.</p></article>`;
  $$("[data-force]").forEach(
    (b) =>
      (b.onclick = () =>
        ($("#forcePrompt").textContent =
          fs[b.dataset.force][0] +
          " · " +
          [
            "Methane is symmetrical and non-polar.",
            "HCl is polar and lacks H bonded directly to N, O or F.",
            "Each water molecule has polar O–H bonds and two lone pairs on oxygen.",
          ][b.dataset.force])),
  );
}

function reactionLab() {
  const series = {
    "Group 2": [
      [
        "Magnesium + steam",
        "Mg(s) + H₂O(g) → MgO(s) + H₂(g)",
        "White magnesium oxide forms. The reaction with cold water is much slower and forms a hydroxide.",
      ],
      [
        "Calcium + water",
        "Ca(s) + 2H₂O(l) → Ca(OH)₂ + H₂(g)",
        "Effervescence and a cloudy white mixture. Down the group, greater distance and shielding make electron loss easier.",
      ],
      [
        "Barium ions + sulfate",
        "Ba²⁺(aq) + SO₄²⁻(aq) → BaSO₄(s)",
        "A white precipitate forms. Sulfate solubility decreases down Group 2, while hydroxide solubility generally increases.",
      ],
    ],
    Halogens: [
      [
        "Chlorine + bromide",
        "Cl₂ + 2Br⁻ → 2Cl⁻ + Br₂",
        "Orange bromine forms. Chlorine gains electrons and oxidises bromide ions.",
      ],
      [
        "Bromine + iodide",
        "Br₂ + 2I⁻ → 2Br⁻ + I₂",
        "Iodine forms, appearing brown in aqueous iodide solution. The oxidising power of the halogens decreases down the group.",
      ],
      [
        "Iodine + chloride",
        "No displacement",
        "Iodine is too weak an oxidising agent to oxidise chloride ions under these conditions.",
      ],
      [
        "Chlorine + cold dilute alkali",
        "Cl₂ + 2OH⁻ → Cl⁻ + ClO⁻ + H₂O",
        "Disproportionation. Chlorine changes from 0 to both −1 and +1.",
      ],
    ],
    "Period 3 oxides": [
      [
        "Sodium oxide",
        "Na₂O + H₂O → 2NaOH",
        "Basic oxide. A strongly alkaline solution forms.",
      ],
      [
        "Magnesium oxide",
        "MgO + H₂O → Mg(OH)₂",
        "Basic oxide. The sparingly soluble hydroxide gives a weakly alkaline suspension.",
      ],
      [
        "Aluminium oxide",
        "Al₂O₃ + 6H⁺ → 2Al³⁺ + 3H₂O",
        "Amphoteric. It also reacts with hot concentrated alkali. Al₂O₃ + 2OH⁻ + 3H₂O → 2[Al(OH)₄]⁻. No reaction with water.",
      ],
      [
        "Silicon dioxide",
        "SiO₂ + 2NaOH → Na₂SiO₃ + H₂O",
        "Acidic giant covalent oxide. It reacts with hot concentrated alkali but does not react with water.",
      ],
      [
        "Phosphorus(V) oxide",
        "P₄O₁₀ + 6H₂O → 4H₃PO₄",
        "Acidic molecular oxide. Excess water gives phosphoric acid.",
      ],
      [
        "Sulfur dioxide",
        "SO₂ + H₂O ⇌ H₂SO₃",
        "Acidic solution. H₂SO₃ is shorthand for dissolved, hydrated sulfur dioxide.",
      ],
      [
        "Sulfur trioxide",
        "SO₃ + H₂O → H₂SO₄",
        "Acidic molecular oxide. Sulfuric acid forms.",
      ],
    ],
  };
  $("#work").innerHTML =
    `<article><h2>Predict the products</h2><p>Pick a reaction, write a balanced equation and reveal the explanation.</p><div class="quick">${Object.keys(
      series,
    )
      .map((s) => `<button data-series="${s}">${s}</button>`)
      .join("")}</div><div id="reactions"></div></article>`;
  $$("[data-series]").forEach(
    (btn) =>
      (btn.onclick = () => {
        $$("[data-series]").forEach((b) =>
          b.setAttribute("aria-pressed", b === btn),
        );
        $("#reactions").innerHTML = series[btn.dataset.series]
          .map(
            ([name, eq, note]) =>
              `<details class="fold"><summary>${name}</summary><h3>${eq}</h3><p>${note}</p></details>`,
          )
          .join("");
      }),
  );
  $("[data-series]").click();
}

function plotSelection(list) {
  const key = has(props, layer) ? layer : "ie";
  const course = Object.keys(courses).find(
    (k) =>
      courses[k][2][key] && courses[k][1] === list.map((e) => e.s).join(" "),
  );
  function startGraph(es) {
    metric = key;
    topic = course || "custom";
    if (!course) graphSet = es;
    go("trends");
  }
  if (course || list.length <= 6) return startGraph(list);
  show(
    "Choose up to six",
    `<p class="hint">Your selection has ${list.length} elements. Choose the ones you want on the same axes.</p><div class="quick" id="subset">${list.map((e, i) => `<button data-subset="${e.z}" aria-pressed="${i < 6}">${e.s}</button>`).join("")}</div><div class="rail"><button class="btn" id="none">Clear</button><button class="btn primary" id="graphNow">Plot 6 elements</button></div>`,
  );
  const selected = () => $$("[data-subset][aria-pressed=true]");
  function sync() {
    const n = selected().length;
    $("#graphNow").disabled = !n;
    $("#graphNow").textContent =
      "Plot " + n + " element" + (n === 1 ? "" : "s");
    $$("[data-subset]").forEach(
      (b) => (b.disabled = n >= 6 && b.getAttribute("aria-pressed") !== "true"),
    );
  }
  $$("[data-subset]").forEach(
    (b) =>
      (b.onclick = () => {
        b.setAttribute(
          "aria-pressed",
          b.getAttribute("aria-pressed") !== "true",
        );
        sync();
      }),
  );
  $("#none").onclick = () => {
    selected().forEach((b) => b.setAttribute("aria-pressed", false));
    sync();
  };
  $("#graphNow").onclick = () =>
    startGraph(selected().map((b) => byZ(b.dataset.subset)));
  sync();
}
function trendLink() {
  return (
    "trends/" +
    topic +
    "/" +
    metric +
    (topic === "custom" ? "/" + graphSet.map((e) => e.s).join(",") : "")
  );
}
function enhanceTrends(list) {
  $(".study .controls").insertAdjacentHTML(
    "afterend",
    `<div class="rail"><button class="btn" id="custom">Build custom graph</button><button class="btn" id="linkGraph">${icon("share", 15)} Copy graph link</button></div>`,
  );
  $("#custom").onclick = () => {
    graphSet = list.slice(0, 6);
    topic = "custom";
    trends();
  };
  $("#linkGraph").onclick = (ev) => share(trendLink(), ev.currentTarget);
  $$(".bars button").forEach(
    (b, i) =>
      (b.onclick = () => {
        const e = list[i],
          prev = list[i - 1];
        let note = courses[topic][2][metric];
        setTimeout(() => {
          if (!modal.open) return;
          const summary =
            e[metric] == null
              ? "Value unavailable"
              : format(e, metric) +
                " " +
                units[metric] +
                (prev?.[metric] != null
                  ? " · " +
                    (e[metric] > prev[metric]
                      ? "Higher than "
                      : e[metric] < prev[metric]
                        ? "Lower than "
                        : "Equal to ") +
                    prev.s
                  : "");
          $(".modalhead").insertAdjacentHTML(
            "afterend",
            `<article class="point"><h3>${props[metric]} · ${summary}</h3><p>${note}</p></article>`,
          );
        });
      }),
  );
  $(".graph").insertAdjacentHTML(
    "beforeend",
    '<div id="chartSave" hidden>' +
      comparisonPlot(list) +
      "</div>" +
      exportBar("#chartSave svg", topic + "-" + metric),
  );
}
function comparisonPlot(list) {
  const values = list.map((e) => e[metric]).filter((v) => v != null),
    min = Math.min(...values, 0),
    max = Math.max(...values, 0),
    scale = (v) => 235 - (176 * (v - min)) / (max - min || 1),
    w = 720 / list.length,
    base = scale(0);
  return chart(
    760,
    300,
    props[metric],
    svgText(380, 17, props[metric] + " · " + units[metric], 17) +
      line(14, base, 746, base, "var(--muted)", 1) +
      list
        .map((e, i) => {
          const x = 20 + w * (i + 0.5),
            v = e[metric],
            y = v == null ? base : scale(v);
          return `<g data-detail="${e.z}" role="button" tabindex="0" aria-label="${e.name} ${format(e, metric)}"><rect x="${x - w * 0.42}" y="32" width="${w * 0.84}" height="255" fill="transparent"/><rect x="${x - 29}" y="${Math.min(y, base)}" width="58" height="${Math.abs(y - base)}" rx="6" fill="${colour(e)}"/>${svgText(x, y + (v < 0 ? 15 : -15), format(e, metric), 16) + svgText(x, 278, e.s, 19, "currentColor", 700)}</g>`;
        })
        .join(""),
  );
}
function customChart() {
  const list = graphSet,
    max = Math.max(1, ...list.map((e) => e.radius || 0));
  main.innerHTML = `<div class="study">${heading("Compare up to six", "Choose a property and add elements. A dash indicates missing data.")}<div class="rail">${dropdown("topic", "Series", [...Object.entries(courses).map(([k, c]) => [k, c[0]]), ["custom", "Custom graph"]], topic)}${dropdown("metric", "Property", Object.entries(props), metric)}<button class="btn" id="copyGraph">Copy graph link</button></div><article><div class="rail">${list.length < 6 ? dropdown("addGraph", "Add element", [["", "+ Add element"], ...elOptions(elements.filter((e) => !list.includes(e)))], "") : ""}${list.map((e) => `<button class="tag" aria-label="Remove ${e.name}" data-cut="${e.z}" ${list.length === 1 ? "disabled" : ""}>${e.s} ×</button>`).join("")}</div><div id="plot">${comparisonPlot(list)}</div>${exportBar("#plot svg", "Elemental-" + metric)}</article>
 <article><h2>Covalent radii to scale</h2><div id="radii">${chart(
   760,
   180,
   "Scaled covalent radii",
   list
     .map((e, i) => {
       let x = (760 * (i + 0.5)) / list.length;
       return (
         ball(x, 73, (56 * (e.radius || 0)) / max, colour(e)) +
         svgText(x, 155, e.s + " · " + format(e, "radius") + " pm", 16)
       );
     })
     .join(""),
 )}</div>${exportBar("#radii svg", "Radii")}</article><article class="tableScroll"><table>${[["Element", (e) => e.s], ["Protons", (e) => e.z], ["Relative mass / [A]", (e) => e.ar], ["Configuration", (e) => config(e.conf)], ...Object.keys(props).map((k) => [props[k] + " · " + units[k], (e) => format(e, k)])].map(([n, get]) => `<tr><th>${n}</th>${list.map((e) => `<td>${get(e)}</td>`).join("")}</tr>`).join("")}</table></article></div>`;
  $("#copyGraph").onclick = (ev) => share(trendLink(), ev.currentTarget);
  $("#metric").onchange = (ev) => {
    metric = ev.target.value;
    trends();
  };
  $("#topic").onchange = (ev) => {
    topic = ev.target.value;
    if (!courses[topic][2][metric]) metric = "ie";
    trends();
  };
  if ($("#addGraph"))
    $("#addGraph").onchange = (ev) => {
      if (ev.target.value) graphSet.push(byZ(ev.target.value));
      trends();
    };
  $$("[data-cut]").forEach(
    (el) =>
      (el.onclick = () => {
        graphSet = list.filter((e) => e.z != el.dataset.cut);
        trends();
      }),
  );
  $$("g[data-detail]").forEach((el) => {
    el.onclick = () => detail(byZ(el.dataset.detail));
    el.onkeydown = (ev) => {
      if (ev.key === "Enter") el.onclick();
    };
  });
  updateAddress();
}
