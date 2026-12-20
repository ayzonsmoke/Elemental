const byZ = (z) => elements[Number(z) - 1],
  bySymbol = (s) => elements.find((e) => e.s.toLowerCase() === s.toLowerCase());
const families = [
  "Alkali metals",
  "Alkaline earth metals",
  "Transition block",
  "Other metals",
  "Metalloids",
  "Other non-metals",
  "Halogens",
  "Noble gases",
  "Lanthanides",
  "Actinides",
];
const inSet = (e, s) => s.split(" ").includes(e.s);
function family(e) {
  if (e.z >= 57 && e.z <= 71) return 8;
  if (e.z >= 89 && e.z <= 103) return 9;
  if (inSet(e, "H C N O P S Se")) return 5;
  if (inSet(e, "B Si Ge As Sb Te")) return 4;
  return { 1: 0, 2: 1, 17: 6, 18: 7 }[e.group] ?? (e.block === "d" ? 2 : 3);
}
const isMetal = (e) => [0, 1, 2, 3, 8, 9].includes(e.family);
for (const e of elements) {
  e.family = family(e);
  e.aqa =
    e.z === 1
      ? null
      : e.group === 18
        ? 0
        : e.group >= 13
          ? e.group - 10
          : e.group <= 2
            ? e.group
            : null;
  e.full = e.conf.replace(/\[(\w+)\]/, (_, s) => bySymbol(s).full);
  e.shells = [];
  for (const [, n, num] of e.full.matchAll(/(\d)[spdf](\d+)/g))
    e.shells[n - 1] = (e.shells[n - 1] || 0) + Number(num);
}
const aliases = {
  aluminum: "Al",
  sulphur: "S",
  cesium: "Cs",
  wolfram: "W",
  deuterium: "H-2",
  tritium: "H-3",
  d: "H-2",
  t: "H-3",
};
// Representative monatomic ions. Only show a diagram when the electronic
// arrangement is supported. Other charges remain usable for particle counting.
const charges = {
  H: [1, -1],
  Li: [1],
  Be: [2],
  N: [-3],
  O: [-2],
  F: [-1],
  Na: [1],
  Mg: [2],
  Al: [3],
  P: [-3],
  S: [-2],
  Cl: [-1],
  K: [1],
  Ca: [2],
  Sc: [3],
  Ti: [2, 3, 4],
  V: [2, 3, 4, 5],
  Cr: [2, 3],
  Mn: [2, 3, 4],
  Fe: [2, 3],
  Co: [2, 3],
  Ni: [2],
  Cu: [1, 2],
  Zn: [2],
  Ga: [3],
  Se: [-2],
  Br: [-1],
  Rb: [1],
  Sr: [2],
  Ag: [1],
  Cd: [2],
  I: [-1],
  Cs: [1],
  Ba: [2],
};
function ionState(e, q) {
  if (q === 0) return { full: e.full, shells: e.shells };
  if (!(q > 0 && q <= e.z && e.z <= 20) && !charges[e.s]?.includes(q))
    return null;
  let full;
  if (e.z >= 21 && e.z <= 30) {
    const d = e.z - q - 18;
    full = bySymbol("Ar").full + (d ? " 3d" + d : "");
  } else if (e.s === "Ag" || e.s === "Cd") full = bySymbol("Kr").full + " 4d10";
  else if (e.s === "Ga") full = bySymbol("Ar").full + " 3d10";
  else full = byZ(e.z - q)?.full || "";
  const shells = [];
  for (const [, n, num] of full.matchAll(/(\d)[spdf](\d+)/g))
    shells[n - 1] = (shells[n - 1] || 0) + Number(num);
  return { full, shells };
}
function chargeLabel(q) {
  return q ? superNum(Math.abs(q)) + (q > 0 ? "⁺" : "⁻") : "";
}
function readIon(q) {
  // Preserve the boundary between a mass number and a superscript charge.
  let v = q.trim().replace(/[−–]/g, "-").replace(/\s/g, "");
  const writtenZ = v.match(/[₀₁₂₃₄₅₆₇₈₉]+/);
  if (writtenZ) v = v.replace(writtenZ[0], "");
  v = v
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(?=[⁺⁻]$)/, (m) => "^" + m)
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c))
    .replace("⁺", "+")
    .replace("⁻", "-");
  const sign = v.match(/(\^?)([1-8]?)([+-])$/);
  if (!sign && !writtenZ) return;
  let charge = 0;
  if (sign) {
    // "Cl-37-" has a mass suffix and an implicit charge of -1.
    const suffix = /[a-z]-\d+[+-]$/i.test(v);
    charge = (sign[3] === "+" ? 1 : -1) * (suffix ? 1 : Number(sign[2] || 1));
    v = v.slice(0, suffix ? -1 : -sign[0].length);
  }
  const match = v.match(/^(\d+)?([a-z]+)(?:-(\d+))?$/i);
  if (!match || (match[1] && match[3])) return;
  const e =
    bySymbol(match[2]) ||
    elements.find((el) => el.name.toLowerCase() === match[2].toLowerCase());
  if (!e || charge > e.z || charge < -4) return;
  if (writtenZ && Number(writtenZ[0].normalize("NFKC")) !== e.z) return;
  let a = match[1] || match[3];
  if (a && !e.iso.includes(+a)) return;
  return {
    e,
    kind: charge ? "Ion" : "Isotope",
    charge,
    a: a ? Number(a) : undefined,
  };
}
// Match a formula only if the comparison actually describes it. Keep element
// case significant in formulae so CO and Co are distinct.
function readPair(query) {
  const q = query
    .trim()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c));
  let parts = q.split(/\s*(?:\+|,|\/|\bvs\.?)\s*/i);
  if (parts.length === 2 && parts.every(Boolean)) {
    const pair = parts.map(
      (v) =>
        bySymbol(v) ||
        elements.find((e) => e.name.toLowerCase() === v.toLowerCase()),
    );
    if (pair.every(Boolean)) return pair;
  }
  const m = q.match(/^([A-Z][a-z]?)\d*([A-Z][a-z]?)\d*$/);
  if (!m) return;
  const a = bySymbol(m[1]),
    b = bySymbol(m[2]);
  if (!a || !b || a === b) return;
  const [, formula] = predict(a, b);
  if (formula.normalize("NFKC").split(" / ").includes(q)) return [a, b];
}
function lookup(query, mode = "auto") {
  if (mode === "auto") {
    const ion = readIon(query);
    if (ion) return [ion];
  }
  let q = query
    .toLowerCase()
    .trim()
    .replace(/[–−]/g, "-")
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c));
  q = Object.hasOwn(aliases, q) ? aliases[q].toLowerCase() : q;
  if (!q) return [];
  let prefix =
    q.match(/^(z|a|mass|atomic)\s*[=:]?\s*(\d+\.?\d*)$/) ||
    q.match(/^(a[rᵣ])\s*[=:]\s*(\d+\.?\d*)$/) ||
    q.match(/^(a[rᵣ])\s+(\d+\.\d+)$/);
  if (prefix) {
    mode = ["z", "atomic"].includes(prefix[1])
      ? "z"
      : prefix[1].length === 2
        ? "ar"
        : "a";
    q = prefix[2];
  }
  const results = [];
  const item = (e, kind, a) => results.push({ e, kind, a });
  const name = (e) => [e.s.toLowerCase(), e.name.toLowerCase()];
  let iso = q.match(/^([a-z]+)[ -]?(\d+)$/);
  const leading = q.match(/^(\d+)[ -]?([a-z]+)$/);
  if (leading) iso = [q, leading[2], leading[1]];
  if (iso) {
    const [, word, n] = iso;
    for (let e of elements)
      if (name(e).includes(word) && e.iso.includes(+n)) item(e, "Isotope", +n);
  } else if (/^\d+\.?\d*$/.test(q)) {
    let n = Number(q);
    if (((mode === "auto" && !q.includes(".")) || mode === "z") && byZ(n))
      item(byZ(n), "Atomic number");
    if (mode === "a" || (mode === "auto" && !q.includes(".")))
      for (let e of elements) if (e.iso.includes(n)) item(e, "Mass number", n);
    if (mode === "ar" || mode === "auto")
      for (let e of elements)
        if (+e.ar === n && !results.some((r) => r.e === e))
          item(e, "Relative mass");
  } else if (mode === "auto" && /^[a-z]+$/.test(q)) {
    for (let e of elements) if (name(e).includes(q)) item(e, "Element");
    for (let e of elements)
      if (!name(e).includes(q) && name(e).some((x) => x.startsWith(q)))
        item(e, "Element");
  }
  return results;
}
function elemental(e) {
  const molecular = {
    H: "H₂",
    N: "N₂",
    O: "O₂",
    F: "F₂",
    Cl: "Cl₂",
    Br: "Br₂",
    I: "I₂",
    P: "P₄ (white phosphorus)",
    S: "S₈",
  };
  if (e.z >= 99 || e.s === "At" || e.s === "Fr")
    return [
      "Limited evidence",
      "Bulk properties are difficult to measure. Avoid assigning a definite structure from the group alone.",
    ];
  if (e.family === 7)
    return [
      "Monatomic",
      "Separate atoms have London dispersion forces between them. There are no covalent bonds between atoms in the gas.",
    ];
  if (molecular[e.s])
    return [
      "Simple molecular",
      molecular[e.s] +
        " has non-polar covalent bonds within each molecule. London forces act between molecules. Melting overcomes these forces.",
    ];
  if (e.s === "C")
    return [
      "Giant covalent",
      "In diamond each C bonds to four others. In graphite each C bonds to three, leaving one electron per atom delocalised within its layer. Molecular forms also exist.",
    ];
  if (inSet(e, "B Si Ge"))
    return [
      "Giant covalent",
      "A continuous 3D network of strong covalent bonds requires a lot of energy to break.",
    ];
  if (inSet(e, "As Sb Se Te"))
    return [
      "Extended structure",
      "Covalent bonds form layers or chains in common solid forms. Structure and metallic character depend on the allotrope.",
    ];
  return [
    "Metallic",
    "Strong electrostatic attraction holds positive metal ions and delocalised electrons together. Mobile electrons carry charge." +
      (e.s === "Hg" ? " Mercury is liquid at room temperature." : ""),
  ];
}
const examples = {};
function example(pair, kind, formula, why) {
  examples[pair.split(" ").sort().join(" ")] = [kind, formula, why];
}
const ionic = "Ionic",
  polar = "Polar covalent",
  network = "Giant covalent";
example(
  "Ag F",
  ionic,
  "AgF",
  "In solid silver(I) fluoride, Ag⁺ and F⁻ form a giant ionic lattice. A fixed electronegativity cut-off can miss ionic salts.",
);
example(
  "Al Cl",
  "Structure depends on phase",
  "AlCl₃",
  "Solid anhydrous AlCl₃ has a layered lattice with considerable covalent character. Small Al³⁺ strongly polarises Cl⁻. Just above sublimation, the vapour contains Al₂Cl₆ molecules with two bridging chlorines. Each bridge involves a lone pair donated to Al.",
);
example(
  "Al F",
  ionic,
  "AlF₃",
  "Small F⁻ ions are harder to polarise than Cl⁻. Solid aluminium fluoride is a giant lattice of Al³⁺ and F⁻.",
);
example(
  "Be Cl",
  polar,
  "BeCl₂",
  "Small Be²⁺ has high charge density and strongly polarises Cl⁻. The solid contains covalently linked chains.",
);
example(
  "Be F",
  network,
  "BeF₂",
  "Solid beryllium fluoride can form a network of linked BeF₄ tetrahedra. The bonds are highly polar.",
);
example(
  "H F",
  polar,
  "HF",
  "Fluorine attracts the shared pair strongly. Separate HF molecules form hydrogen bonds with one another. The H–F bond itself is covalent.",
);
example(
  "H O",
  polar,
  "H₂O",
  "Each O–H electron pair is drawn towards O. The bent shape means the dipoles do not cancel. Hydrogen bonds form between water molecules.",
);
example(
  "H N",
  polar,
  "NH₃",
  "The three N–H bond dipoles do not cancel in pyramidal ammonia. Nitrogen’s lone pair can form a coordinate bond with H⁺ to give NH₄⁺.",
);
example(
  "H Cl",
  polar,
  "HCl",
  "In hydrogen chloride gas, Cl attracts the shared pair more strongly. In water, HCl reacts to form H₃O⁺ and Cl⁻.",
);
example(
  "H C",
  "Weakly polar covalent",
  "CH₄",
  "C–H bonds are often treated as non-polar. The tetrahedral arrangement cancels the four bond dipoles.",
);
example(
  "C O",
  polar,
  "CO₂",
  "Each C=O bond is polar. The two bond dipoles point in opposite directions in linear CO₂, so the molecule is non-polar. CO also exists.",
);
example(
  "C Cl",
  polar,
  "CCl₄",
  "The four identical polar bonds are arranged tetrahedrally. Their dipoles cancel, so the molecule is non-polar.",
);
example(
  "B F",
  polar,
  "BF₃",
  "Trigonal planar BF₃ has three polar bonds. Their dipoles cancel. Electron-deficient boron can accept a lone pair.",
);
example(
  "Si O",
  network,
  "SiO₂",
  "Each Si is bonded to four O atoms. Each O bridges two Si atoms. Strong polar covalent bonds extend throughout the lattice.",
);
example(
  "Si Cl",
  polar,
  "SiCl₄",
  "Four Si–Cl dipoles cancel in this tetrahedral molecule. Unlike SiO₂, it consists of discrete molecules.",
);
example(
  "P Cl",
  polar,
  "PCl₃",
  "PCl₃ is pyramidal and polar. PCl₅ also exists, with molecular species in the gas and [PCl₄]⁺ and [PCl₆]⁻ in the solid.",
);
example(
  "P O",
  polar,
  "P₄O₁₀",
  "The molecular form contains polar P–O bonds. P₄O₆ is another oxide, with phosphorus in a lower oxidation state.",
);
example(
  "S O",
  polar,
  "SO₂",
  "SO₂ is bent and has a net dipole. In trigonal planar SO₃ gas the dipoles cancel.",
);
example(
  "Xe F",
  polar,
  "XeF₂",
  "Xenon forms fluorides under suitable conditions. XeF₂ is linear and its two bond dipoles cancel.",
);
example(
  "Fe Cl",
  "Depends on oxidation state",
  "FeCl₂ / FeCl₃",
  "FeCl₂ is commonly modelled as ionic. The higher charge density of Fe³⁺ gives anhydrous FeCl₃ more covalent character.",
);
example(
  "Fe O",
  "Mostly ionic",
  "FeO / Fe₂O₃",
  "Iron can form Fe²⁺ or Fe³⁺. Two Fe³⁺ balance three O²⁻ in Fe₂O₃. The formula depends on oxidation state.",
);
example(
  "Cu O",
  "Mostly ionic",
  "Cu₂O / CuO",
  "Copper(I) oxide contains Cu⁺ and copper(II) oxide contains Cu²⁺ in the ionic model. Each formula balances the charge of O²⁻.",
);
example(
  "Zn O",
  "Mixed ionic and covalent",
  "ZnO",
  "A useful ionic model uses Zn²⁺ and O²⁻. Polarisation gives the solid significant covalent character.",
);
example(
  "Na H",
  ionic,
  "NaH",
  "Hydrogen gains one electron to form hydride, H⁻. The lattice contains Na⁺ and H⁻.",
);
example(
  "Al O",
  "Mostly ionic",
  "Al₂O₃",
  "Two Al³⁺ balance three O²⁻ in the lattice. The high charge density of Al³⁺ also causes considerable polarisation.",
);
example(
  "Al Br",
  polar,
  "AlBr₃",
  "Bromide is easily polarised by the small, highly charged aluminium ion. Anhydrous aluminium bromide forms covalent Al₂Br₆ dimers.",
);
example(
  "Al I",
  polar,
  "AlI₃",
  "Large iodide ions are easily polarised. Anhydrous aluminium iodide has strong covalent character and can form Al₂I₆ dimers.",
);
example(
  "Ag Cl",
  "Mostly ionic",
  "AgCl",
  "Ag⁺ and Cl⁻ form a giant lattice with some covalent character. Adding silver nitrate to a solution of chloride ions acidified with dilute nitric acid gives a white precipitate.",
);
example(
  "Ag Br",
  "Mostly ionic",
  "AgBr",
  "Solid AgBr is modelled as a lattice of Ag⁺ and Br⁻. Bromide ions give a cream precipitate with acidified silver nitrate.",
);
example(
  "Ag I",
  "Ionic with covalent character",
  "AgI",
  "The ionic model uses Ag⁺ and I⁻. The large iodide ion is easily polarised. Iodide ions give a yellow precipitate with acidified silver nitrate.",
);
example(
  "Na S",
  ionic,
  "Na₂S",
  "Two Na⁺ ions balance the charge on one S²⁻ ion. Electrostatic attraction between oppositely charged ions holds the lattice together.",
);
const sub = (n) => (n === 1 ? "" : "₀₁₂₃₄₅₆₇₈₉"[n]),
  superNum = (n) => (n === 1 ? "" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[n]);
function predict(a, b) {
  const pair = [a.s, b.s].sort().join(" ");
  if (a === b) {
    let [k, t] = elemental(a);
    return [k, a.name, t];
  }
  if (examples[pair]) return examples[pair];
  if ([a, b].some((e) => e.z >= 99 || e.s === "At" || e.s === "Fr"))
    return [
      "Insufficient evidence",
      "",
      "Group position alone is unreliable for this pair. No specific compound is assumed.",
    ];
  if ([a, b].some((e) => e.family === 7))
    return [
      "No usual compound",
      "",
      "A filled outer shell makes most noble gases very unreactive. Some heavier ones, especially xenon, form compounds under special conditions.",
    ];
  if (isMetal(a) && isMetal(b))
    return [
      "Metallic model",
      "",
      "If these metals form a simple alloy, positive metal ions are attracted to delocalised electrons. Some pairs form ordered intermetallics or separate phases.",
    ];
  if (!isMetal(a) && !isMetal(b)) {
    let d = a.en != null && b.en != null ? Math.abs(a.en - b.en) : null;
    return [
      d === null
        ? "Covalent model"
        : d < 0.005
          ? "Non-polar covalent"
          : d < 0.4
            ? "Weakly polar covalent"
            : polar,
      "",
      "If a simple bond forms, the atoms share a pair of electrons." +
        (d
          ? " The more electronegative atom attracts the shared pair more strongly."
          : "") +
        " A pair of elements cannot establish the formula or molecular shape.",
    ];
  }
  const [m, x] = isMetal(a) ? [a, b] : [b, a];
  const p = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Mg: 2, Ca: 2, Sr: 2, Ba: 2 }[
    m.s
  ];
  const n = { F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2, H: 1, N: 3 }[x.s];
  if (p && n && !(n === 3 && p === 1 && m.s !== "Li")) {
    let g = p === n ? p : 1,
      u = n / g,
      v = p / g;
    const pos = m.s + superNum(p) + "⁺",
      neg = x.s + superNum(n) + "⁻";
    return [
      ionic,
      m.s + sub(u) + x.s + sub(v),
      `Each ${m.s} loses ${p === 1 ? "one electron" : "two electrons"} to form ${pos}. Each ${x.s} gains ${n} electron${n === 1 ? "" : "s"} to form ${neg}. The ${u}∶${v} ratio balances charge. Oppositely charged ions attract throughout the giant lattice.` +
        (x.s === "O" && p === 1
          ? " This is the simple oxide model. Peroxides and superoxides are also possible."
          : ""),
    ];
  }
  if (
    m.s === "Be" ||
    m.s === "Al" ||
    m.block === "d" ||
    x.family === 4 ||
    inSet(x, "C H N P")
  )
    return [
      "Compound needed",
      "",
      "Check the oxidation state, formula and structure. Small, highly charged cations can distort anions, increasing covalent character. Electronegativity alone cannot settle this example.",
    ];
  return [
    "Ionic model possible",
    "",
    "For a simple salt, positive metal ions attract negative non-metal ions in a giant lattice. The actual structure depends on the specific compound and conditions.",
  ];
}
