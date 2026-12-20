function detail(e, a, charge = 0) {
  remember(e);
  let [structure, reason] = elemental(e);
  let first =
    a ||
    (e.ar.startsWith("[") ? Number(e.ar.slice(1, -1)) : 0) ||
    e.iso.reduce((best, n) =>
      Math.abs(n - parseFloat(e.ar.replace("[", ""))) <
      Math.abs(best - parseFloat(e.ar.replace("[", "")))
        ? n
        : best,
    );
  const ex = {
    Cr: "Chromium has a half-filled 3d subshell and a single 4s electron. Remove 4s first when forming positive ions.",
    Cu: "Copper has a filled 3d subshell and a single 4s electron. Cu²⁺ is [Ar] 3d⁹.",
    Mg: "The first two electrons come from 3s. The third comes from an inner shell, so the third ionisation energy jumps.",
    Al: "The outer 3p electron is higher in energy than Mg’s 3s electrons. It is easier to remove.",
    S: "A pair of electrons shares a 3p orbital. Repulsion within the pair helps explain why sulfur’s first ionisation energy is lower than phosphorus’s.",
    H: "Hydrogen is a non-metal. Its single 1s electron places it above Group 1 in this layout.",
    He: "The 1s shell is full. Helium is in the s block even though it is a noble gas.",
    Zn: "Zn²⁺ has a full 3d subshell. Zinc is in the d block but does not meet the AQA definition of a transition metal.",
    Sc: "Sc³⁺ has no 3d electrons. Scandium is in the d block but is not classed as a transition metal at A-level.",
  };
  show(
    e.name,
    `<div class="detailhero" style="--t:${colour(e)}"><div class="diagram">${atom(e, "detail")}</div><div><div class="name"><b id="species">${e.s}</b>${e.name}</div><div class="family">${dot(colour(e))}${families[e.family]}</div><button class="btn" data-compare="${e.z}">${icon("compare")}Compare ${e.s}</button></div></div>
 <div class="summary">${row("Atomic number", e.z)}${row(e.ar.startsWith("[") ? "Isotope mass number" : "Relative atomic mass", e.ar)}
 ${row("Period", e.period)}${row("Group", e.group ? (e.aqa != null && e.group !== e.aqa ? "AQA " + e.aqa + " · " : "") + "IUPAC " + e.group : families[e.family])}
 ${row("Block", e.block)}${row("State at 20 °C", e.state)}</div>
 <section><h3 id="configTitle">Electron configuration</h3><div id="electronic"></div>${row(
   "Common oxidation states",
   e.ox
     ? e.ox
         .split(", ")
         .map((n) => (+n > 0 ? "+" + n : n))
         .join(", ")
     : "—",
 )}
 ${ex[e.s] ? `<p>${ex[e.s]}</p>` : ""}${e.z >= 99 ? "<p>Some configurations and physical properties of very heavy elements are predictions.</p>" : ""}</section>
 <section><h3>Pure ${e.name.toLowerCase()} · ${structure}</h3><p>${reason}</p></section>
 <section id="isotopePanel"><h3>Isotopes &amp; ions</h3><div class="pickers"><label>Mass number (A)${dropdown(
   "isotope",
   "Mass number",
   e.iso.map((n) => [n, e.s + "-" + n]),
   first,
 )}</label><label>Ion charge${dropdown(
   "charge",
   "Ion charge",
   Array.from({ length: Math.min(8, e.z) + 5 }, (_, i) => [
     i - 4,
     i === 4 ? "0 · Neutral" : (i > 4 ? "+" : "") + (i - 4),
   ]),
   charge,
 )}</label></div>
 <div id="nucleons" aria-live="polite"></div><p>Mass number counts protons and neutrons. A charge changes only the number of electrons. Some charge choices are for counting practice only.</p></section>
 <section><details><summary>Physical data</summary>${Object.keys(props)
   .map((k) =>
     row(props[k], e[k] == null ? "—" : format(e, k) + " " + units[k]),
   )
   .join("")}
 ${inSet(e, "C As") ? "<p>At atmospheric pressure this element sublimes.</p>" : ""}
 <p><a href="https://periodic-table.rsc.org/element/${e.z}/${e.name.toLowerCase()}" target="_blank" rel="noopener noreferrer">Royal Society of Chemistry · ${e.name}</a></p><p class="hint">Electron affinity is the energy released on electron gain. Carbon density is for diamond. A dash indicates missing or inapplicable data.</p></details></section>`,
  );
  function counts() {
    const m = +$("#isotope").value,
      q = +$("#charge").value;

    const ion = ionState(e, q);
    $("#species").innerHTML =
      `<span class="nuclide"><span>${m}</span><span>${e.z}</span></span>${e.s}${chargeLabel(q)}`;
    $("#species").setAttribute(
      "aria-label",
      `${e.name} ${m}, atomic number ${e.z}, charge ${q}`,
    );
    $(".diagram").innerHTML = ion
      ? atom({ ...e, name: e.s + chargeLabel(q), shells: ion.shells }, "detail")
      : `<div class="countOnly">${e.z - q}<small>electrons</small></div>`;
    $("#configTitle").textContent = q
      ? e.s + chargeLabel(q) + " electron configuration"
      : "Neutral electron configuration";
    $("#electronic").innerHTML = ion
      ? `<p class="config">${ion.full ? config(ion.full) : "No electrons"}</p>${row("Shells", ion.shells.join(", ") || "None")}${q ? row("Neutral " + e.s, config(e.conf)) : ""}${q > 0 && e.z >= 21 && e.z <= 30 ? "<p>Remove electrons from 4s before 3d when forming this ion.</p>" : ""}`
      : "<p>Only particle counts are shown for this charge. A stable ion with this charge may not exist.</p>";
    renderBoxes(e, ion, q);
    $("#nucleons").innerHTML = `<div class="chips">${[
      ["Protons", e.z],
      ["Neutrons", m - e.z],
      ["Electrons", e.z - q],
    ]
      .map(([l, n]) => `<div><b>${n}</b>${l}</div>`)
      .join("")}</div>
 <p>Neutrons = ${m} − ${e.z} = ${m - e.z}. Electrons = ${e.z} ${q < 0 ? "+" : "−"} ${Math.abs(q)} = ${e.z - q}.</p>`;
  }
  enhanceCard(e);
  $("#isotope").onchange = $("#charge").onchange = counts;
  counts();
}
function guide(sources = false) {
  const data = `<section id="refs"><h3>Data &amp; sources</h3>
 <p>Independent revision tool for AQA 7405. Check your exam insert for the values to use in calculations.</p>
 <p><a href="https://store.aqa.org.uk/resources/chemistry/AQA-7405-SDB.PDF" target="_blank" rel="noopener">AQA data booklet</a> · The supplied reference sets the main-group labels and rounded masses through Rg. Brackets indicate one isotope’s mass number. The last seven elements extend it to <a href="https://iupac.org/what-we-do/periodic-table-of-elements/" target="_blank" rel="noopener">IUPAC’s 118 elements</a>.</p>
 <p><a href="https://periodic-table.rsc.org/" target="_blank" rel="noopener">Royal Society of Chemistry</a> · Pauling electronegativities, ground-state configurations, selected oxidation states and physical data. Radii are in pm. The temperature tool uses approximate phase boundaries at 1 atm. Density depends on conditions and allotrope. The ionisation graph shows up to eight successive values rounded to the nearest kJ mol⁻¹. A dash means unavailable. Values for very heavy elements can be theoretical.</p>
 <p><a href="https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?all=all" target="_blank" rel="noopener">NIST isotopic compositions</a> · ${elements.reduce((n, e) => n + e.iso.length, 0)} selected mass numbers, including bracketed examples. The isotope lab includes 84 representative natural compositions. Abundances vary with sample origin. The index omits many short-lived nuclides.</p>
 <p>AQA <a href="https://www.aqa.org.uk/subjects/chemistry/a-level/chemistry-7405/specification/subject-content/physical-chemistry" target="_blank" rel="noopener">physical chemistry</a> and <a href="https://www.aqa.org.uk/subjects/chemistry/a-level/chemistry-7405/specification/subject-content/inorganic-chemistry" target="_blank" rel="noopener">inorganic chemistry</a> · Sections 3.1.1, 3.1.3 and 3.2.1–3.2.3. Further reading on <a href="https://www.chemguide.co.uk/atoms/bonding/electroneg.html" target="_blank" rel="noopener">electronegativity and polarisation</a>.</p></section>`;
  show(
    sources ? "Reference notes" : "Using Elemental",
    (sources
      ? ""
      : `<section><h3>Find an element</h3><p>Press / to search. Try Fe3+, ³⁷Cl⁻ or 25Mg2+ to open the ion counter. Enter Mg + Cl to compare a pair, or a supported formula such as MgCl₂ or H2O. Formula searches use capital letters for element symbols. Type Mg, magnesium, 12 or 24.3. An integer checks the atomic number first, then isotope matches. Select Mass no. to isolate isotopes, or type Mg-25 directly. Press Enter to pin the first result.</p>
 <p>Each tile shows atomic number at top left and relative mass at top right. Change the colour menu to replace mass with another property. The table preview shows a neutral atom. In Details, selecting a supported charge updates the diagram and configuration together. It is schematic.</p></section>
 <section><h3>Focus on a family</h3><p>Choose any group, period or legend label. Choose it again to clear it. Filters combine. In AQA mode, (3)–(12) denote IUPAC d-block columns. Group 7 is the halogens, Group 0 the noble gases. Use Filters to switch numbering.</p>
 <p>Hydrogen sits above Group 1 but is not an alkali metal. La and Ac are included in the Group 3 column filter. Family colours are a classroom convention. The transition block includes Sc and Zn, which do not form common ions with partially filled d subshells.</p></section>
 <section><h3>Compare bonding</h3><p>Open a tile and choose Compare. Pick the other element by name or symbol. A larger electronegativity difference usually means a more polar bond. You also need the formula and structure to judge the bonding and overall polarity.</p></section><section><h3>Try a guided investigation</h3><p>Choose Period 3, then Graph selection. Open the aluminium bar and compare its electron configuration with magnesium. In Lab, select Ionisation and switch between electrons 2 and 3 for magnesium. Notice the change in shell.</p><p>In Isotopes &amp; spectra, choose Cl and switch from Cl⁺ to Cl₂⁺. Repeat for Br. In Practice, use Mark by mark to check a written explanation.</p></section>`) +
      data,
  );
}
function picker(i) {
  show(
    "Choose " + (i ? "second" : "first") + " element",
    `<input class="textinput" id="pick" autocomplete="off" placeholder="Name, symbol or atomic number" aria-label="Search elements"><div class="choices"></div>`,
  );
  function change() {
    let q = $("#pick").value.trim(),
      entries = q ? [...new Set(lookup(q).map((r) => r.e))] : elements;
    $(".choices").innerHTML =
      entries
        .map(
          (e) =>
            `<button data-pick="${e.z}"><b style="color:${colour(e)}">${e.s}</b>${e.name}<small>${e.z}</small></button>`,
        )
        .join("") || "<p>No match. Try Mg or 12.</p>";
  }
  $("#pick").oninput = change;
  change();
  $("#pick").focus();
  $(".choices").onclick = (ev) => {
    const z = ev.target.closest("button")?.dataset.pick;
    if (z) {
      pair[i] = byZ(z);
      modal.close();
      compare();
    }
  };
  $("#pick").onkeydown = (ev) => {
    if (ev.key === "Enter") $(".choices button")?.click();
  };
}
const heading = (title, sub) =>
  `<div class="studytitle"><h1>${title}</h1><p>${sub}</p></div>`;
function compare() {
  let [a, b] = pair,
    d = a.en != null && b.en != null ? Math.abs(a.en - b.en).toFixed(2) : null,
    [kind, formula, why] = predict(a, b);
  let larger = a.en > b.en ? a : b;
  main.innerHTML = `<div class="study">${heading("Compare elements", "Choose two elements to compare their properties and investigate bonding.")}
 <div class="pair">${pair.map((e, i) => `<button class="choice" data-side="${i}" style="--t:${colour(e)}"><b>${e.s}</b><span>${e.name}<small>${families[e.family]}</small></span>${icon("down", 23)}</button>`).join("")}<button class="square" id="swap" aria-label="Swap elements">${icon("swap")}</button></div>
 <div class="presets"><span>Try a pair</span>${["Na Cl", "Mg O", "Ag F", "Al Cl", "Al F", "H F", "C O", "Cu Zn"].map((p) => `<button data-pair="${p}">${p.replace(" ", " + ")}</button>`).join("")}</div>
 <div class="two"><article><h2>Electronegativity</h2>
 ${pair.map((e) => `<div class="meter" style="--t:${colour(e)}"><b>${e.s}</b><div><i style="width:${e.en * 25}%"></i></div><b>${format(e, "en")}</b></div>`).join("")}
 <p class="math">${d ? `Δχ = |${format(a, "en")} − ${format(b, "en")}| = <b>${d}</b>` : "Difference unavailable"}</p>
 <p>${!d ? "A Pauling value is missing. A dash does not mean zero." : +d === 0 ? "Both Pauling values are equal." : `${larger.name} attracts a shared pair of electrons more strongly.${isMetal(a) && isMetal(b) ? " In a metal, electrons are delocalised." : ""}`}</p>
 </article><article class="bond"><div class="eyebrow">${a === b ? "Pure element" : formula ? "Example · " + formula : "Bonding guide"}</div><h2>${kind}</h2><p>${why}</p>${a === b ? "" : '<p class="hint">A pair alone does not guarantee a reaction or a unique product.</p>'}</article></div>
 <div class="two singles" ${a === b ? "hidden" : ""}>${pair.map((e) => `<article><h3 style="color:${colour(e)}">Pure ${e.name.toLowerCase()} · ${elemental(e)[0]}</h3><p>${elemental(e)[1]}</p><button class="btn" data-detail="${e.z}">${e.name} details</button></article>`).join("")}</div>
 <article class="comparedata"><h2>Side by side</h2>${[["Element", (e) => e.s], ["Atomic number", (e) => e.z], ["Mass on table", (e) => e.ar], ["Configuration", (e) => config(e.conf)], ["State at 20 °C", (e) => e.state], ...Object.keys(props).map((k) => [props[k] + " (" + units[k] + ")", (e) => format(e, k)])].map(([l, f]) => `<div><b>${f(a)}</b><span>${l}</span><b>${f(b)}</b></div>`).join("")}</article></div>`;
  addBondTools(a, b, kind, formula);
  updateAddress();
  $$(".choice").forEach((b, i) => (b.onclick = () => picker(i)));
  $("#swap").onclick = () => {
    pair.reverse();
    compare();
  };
  $$("[data-pair]").forEach(
    (btn) =>
      (btn.onclick = () => {
        pair = btn.dataset.pair.split(" ").map(bySymbol);
        compare();
      }),
  );
}
