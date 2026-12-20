"use strict";
const shapes = {
  "H₂O": ["Water", "O", "H", 2, 2, 104.5, "Bent", 1, true],
  "CO₂": ["Carbon dioxide", "C", "O", 2, 0, 180, "Linear", 2, false],
  "NH₃": ["Ammonia", "N", "H", 3, 1, 107, "Trigonal pyramidal", 1, true],
  "CH₄": ["Methane", "C", "H", 4, 0, 109.5, "Tetrahedral", 1, false],
  "CCl₄": [
    "Tetrachloromethane",
    "C",
    "Cl",
    4,
    0,
    109.5,
    "Tetrahedral",
    1,
    false,
  ],
  "SiCl₄": [
    "Silicon tetrachloride",
    "Si",
    "Cl",
    4,
    0,
    109.5,
    "Tetrahedral",
    1,
    false,
  ],
  "BF₃": [
    "Boron trifluoride",
    "B",
    "F",
    3,
    0,
    120,
    "Trigonal planar",
    1,
    false,
  ],
  HCl: ["Hydrogen chloride", "H", "Cl", 1, 0, 0, "Linear", 1, true],
  HF: ["Hydrogen fluoride", "H", "F", 1, 0, 0, "Linear", 1, true],
  "H₂": ["Hydrogen", "H", "H", 1, 0, 0, "Linear", 1, false],
  "N₂": ["Nitrogen", "N", "N", 1, 1, 0, "Linear", 3, false],
  "O₂": ["Oxygen", "O", "O", 1, 2, 0, "Linear", 2, false],
  "Cl₂": ["Chlorine", "Cl", "Cl", 1, 3, 0, "Linear", 1, false],
};
const crossMark = (x, y, c) =>
  line(x - 3, y - 3, x + 3, y + 3, c) + line(x - 3, y + 3, x + 3, y - 3, c);
const turn = (a, body, x, y) =>
  `<g transform="translate(${x} ${y}) rotate(${a})">${body}</g>`;
function shapeDiagram(f, dots) {
  const [, a, b, n, lp, angle, shape, order, net] = shapes[f],
    A = bySymbol(a),
    B = bySymbol(b);
  const x = n === 1 ? 146 : 224,
    y =
      n === 1 || angle === 180
        ? 133
        : n === 4
          ? 117
          : n === 3 && !lp
            ? 155
            : 101,
    base = n === 4 ? 270 : 90;
  const angles =
    n === 1
      ? [0]
      : [
          base - angle / 2,
          base + angle / 2,
          ...(n === 4 ? [70, 110] : n === 3 ? [lp ? 90 : 270] : []),
        ];
  const pairDots = (x, y, dir, c) =>
    turn(dir, ball(31, 5, 3.5, c) + ball(31, -5, 3.5, c), x, y);
  const tone = (e) =>
    "var(--c" +
    ({ H: 5, C: 3, O: 0, N: 2, F: 4, Cl: 6, B: 1, Si: 8 }[e.s] ?? e.family) +
    ")";
  const label = (x, y, e) =>
    ball(x, y, 22, tone(e)) + svgText(x, y + 1, e.s, 20, "var(--bg)", 750);
  let body = "",
    faces = label(x, y, A);
  for (const d of (n === 1
    ? [180, 90, 270]
    : lp === 2
      ? [235, 305]
      : [270]
  ).slice(0, lp))
    faces += pairDots(x, y, d, tone(A));
  angles.forEach((a, i) => {
    let len = n === 1 ? 156 : n === 3 && !lp ? 100 : 110,
      r = (a * Math.PI) / 180,
      u = x + len * Math.cos(r),
      v = y + len * Math.sin(r),
      inner = "";
    for (let j = 0; j < order; j++) {
      let off = 11 * (j - (order - 1) / 2);
      if (dots)
        inner +=
          ball(len / 2 - 6, off, 3.6, tone(A)) +
          crossMark(len / 2 + 6, off, tone(B));
      else if ((i === 2 && lp) || i === 3)
        inner += `<path d="M16 0 L95 -10 L95 10 Z" fill="currentColor"/>`;
      else if (i === 2 && n === 4)
        for (let k = 3; k <= 11; k++)
          inner += line(k * 8, -k * 0.83, k * 8, k * 0.83);
      else inner += line(0, off, len, off);
    }
    if (!dots && A !== B) {
      const t = A.en > B.en;
      inner += vector(
        t ? len - 27 : 27,
        i === 0 || (i === 2 && n === 4) ? -18 : 18,
        t ? 27 : len - 27,
        i === 0 || (i === 2 && n === 4) ? -18 : 18,
        "var(--c1)",
        true,
      );
    }
    body += turn(a, inner, x, y);
    faces += label(u, v, B);
    const pairs = { H: 0, O: 2, N: 1, Cl: 3, F: 3 }[b] || 0;
    if (dots)
      for (let k = 0; k < pairs; k++)
        faces += turn(
          a + (k - (pairs - 1) / 2) * 86,
          crossMark(31, -5, tone(B)) + crossMark(31, 5, tone(B)),
          u,
          v,
        );
  });
  if (n > 1 && !dots) {
    const rad = 42,
      aa = (angle * Math.PI) / 360,
      w = rad * Math.sin(aa),
      h = rad * Math.cos(aa),
      mult = n === 4 ? -1 : 1;
    body +=
      `<path d="M${x - w} ${y + mult * h} A42 42 0 0 ${n === 4 ? 1 : 0} ${x + w} ${y + mult * h}" stroke="var(--brand)" stroke-width="2" fill="none"/>` +
      (lp === 1
        ? `<rect x="${x - 24}" y="${y + 49}" width="48" height="21" rx="4" fill="var(--panel)"/>`
        : "") +
      svgText(x, y + mult * 60, angle + "°", 16, "var(--brand)", 700);
  }
  if (!dots && net)
    body +=
      n === 1
        ? vector(157, 72, 288, 72, "var(--brand)", true) +
          svgText(224, 52, "Net dipole")
        : vector(387, 190, 387, 66, "var(--brand)", true) +
          svgText(387, 211, "Net dipole", 13);
  return chart(
    448,
    292,
    f + " " + shape,
    body +
      faces +
      svgText(
        224,
        275,
        dots
          ? "• " + A.s + " electrons     × " + B.s + " electrons"
          : shape +
              "  ·  " +
              (n > 1 ? n + " bonding regions · " + lp + " LP  ·  " : "") +
              (net ? "Polar" : "Non-polar"),
        15,
      ),
  );
}
function saltData(a, b, f) {
  const [m, x] = isMetal(a) ? [a, b] : [b, a],
    p = { Na: 1, Li: 1, K: 1, Rb: 1, Cs: 1, Mg: 2, Ca: 2, Ba: 2, Sr: 2, Al: 3 }[
      m.s
    ],
    q = { Cl: 1, F: 1, Br: 1, I: 1, H: 1, N: 3, O: 2, S: 2 }[x.s];
  if (!p || !q || (m.s === "Al" && x.s !== "F" && x.s !== "O")) return;
  let g = p === q ? p : 1,
    u = q / g,
    v = p / g;
  if (f !== m.s + sub(u) + x.s + sub(v)) return;
  return { m, x, p, q, u, v };
}
function transfer({ m, x, p, q, u, v }, frac) {
  let body = "",
    moving = "";
  const py = (i, n) => 150 + 102 * (i - (n - 1) / 2);
  for (const [e, n, t, left] of [
    [m, u, p, true],
    [x, v, q, false],
  ])
    for (let i = 0; i < n; i++) {
      let xx = left ? 94 : 354,
        y = py(i, n),
        count = left ? 0 : (e.s === "H" ? 2 : 8) - t;
      body +=
        ball(xx, y, 21, colour(e)) + svgText(xx, y, e.s, 19, "var(--bg)", 700);
      if (frac === 1)
        body +=
          svgText(xx + 52, y - 31, superNum(t) + (left ? "⁺" : "⁻"), 22) +
          `<path d="M${xx - 32} ${y - 38} h-9 v76 h9 m64 0 h9 v-76 h-9" fill="none" stroke="currentColor" stroke-width="2"/>`;
      for (let j = 0; j < count; j++)
        body += turn(
          [0, 90, 270, 0, 270, 90, 180][j],
          ball(30, j < 3 || j === 6 ? -6 : 6, 3.5, colour(e)),
          xx,
          y,
        );
    }
  for (let j = 0; j < p * u; j++) {
    let from = py(Math.floor(j / p), u) + ((j % p) - (p - 1) / 2) * 13,
      to = py(Math.floor(j / q), v),
      dx = 324;
    if (q === 3 && j % q === 2) {
      dx = 348;
      to += 30;
    } else to += j % q === 0 ? -6 : 6;
    moving += crossMark(
      124 + (dx - 124) * frac,
      from + (to - from) * frac,
      colour(m),
    );
  }
  return chart(
    448,
    300,
    "Outer electrons in the ionic model",
    body +
      moving +
      svgText(224, 30, p * u + " e⁻", 18, "var(--brand)", 700) +
      vector(174, 50, 274, 50, "var(--brand)"),
  );
}
const commonNames = {
  "SiO₂": "Silicon dioxide",
  "AlBr₃": "Aluminium bromide",
  "AlI₃": "Aluminium iodide",
  NaH: "Sodium hydride",
  "PCl₃": "Phosphorus trichloride",
  "SO₂": "Sulfur dioxide",
  "XeF₂": "Xenon difluoride",
  AgF: "Silver fluoride",
  AgCl: "Silver chloride",
  AgBr: "Silver bromide",
  AgI: "Silver iodide",
  "AlCl₃": "Aluminium chloride",
  "Al₂Cl₆": "Dialuminium hexachloride",
  ZnO: "Zinc oxide",
  "BeCl₂": "Beryllium chloride",
  "BeF₂": "Beryllium fluoride",
  "P₄O₁₀": "Tetraphosphorus decoxide",
  "FeCl₂ / FeCl₃": "Iron(II) / iron(III) chloride",
  "FeO / Fe₂O₃": "Iron(II) / iron(III) oxide",
  "Cu₂O / CuO": "Copper(I) / copper(II) oxide",
};
function addBondTools(a, b, kind, f) {
  if (a === b && shapes[a.s + "₂"]) f = a.s + "₂";
  const salt = saltData(a, b, f),
    shape = shapes[f],
    title =
      shape?.[0] ||
      commonNames[f] ||
      (salt
        ? salt.m.name +
          " " +
          {
            O: "oxide",
            N: "nitride",
            H: "hydride",
            Cl: "chloride",
            F: "fluoride",
            Br: "bromide",
            I: "iodide",
            S: "sulfide",
          }[salt.x.s]
        : "");
  $(".pair").insertAdjacentHTML(
    "beforebegin",
    `<div class="rail"><button id="build" class="btn">Build a compound</button><button class="btn" id="multi">Compare up to six</button><button id="sharePair" class="btn">${icon("share", 15)} Copy link</button></div><div id="tray" hidden><p>Drag a symbol to either slot, or tap two symbols in order.</p><div class="quick">${"Na Mg Al H C N O F Cl Si S Ca Fe Ag"
      .split(" ")
      .map((s) => `<button draggable="true" data-drop="${s}">${s}</button>`)
      .join("")}</div><div id="slots" class="pair"></div></div>`,
  );
  $("#sharePair").onclick = (ev) =>
    share("compare/" + a.s + "/" + b.s, ev.currentTarget);
  $("#multi").onclick = () => {
    graphSet = [...new Set(pair)];
    metric = "en";
    topic = "custom";
    go("trends");
  };
  $("#build").onclick = () => ($("#tray").hidden = !$("#tray").hidden);
  const slots = [null, null];
  function fillSlot(i, s) {
    if (!bySymbol(s)) return;
    slots[i] = bySymbol(s);
    if (slots.every(Boolean)) {
      pair = slots;
      compare();
      return;
    }
    drawSlots();
  }
  function drawSlots() {
    $("#slots").innerHTML = slots
      .map(
        (e, i) =>
          `<button class="slot" data-slot="${i}">${e?.name || "Drop element " + (i + 1)}</button>`,
      )
      .join("");
    $$(".slot").forEach((el, i) => {
      el.ondragover = (ev) => ev.preventDefault();
      el.ondrop = (ev) => {
        ev.preventDefault();
        fillSlot(i, ev.dataTransfer.getData("text/plain"));
      };
      el.onclick = () => {
        slots[i] = null;
        drawSlots();
      };
    });
  }
  drawSlots();
  $$("[data-drop]").forEach((el) => {
    el.ondragstart = (ev) =>
      ev.dataTransfer.setData("text/plain", el.dataset.drop);
    el.onclick = () => fillSlot(slots[0] ? 1 : 0, el.dataset.drop);
  });
  $(".presets").insertAdjacentHTML(
    "beforeend",
    ["H O", "N H", "C H", "B F", "N N"]
      .map((s) => `<button data-pair="${s}">${s.replace(" ", " + ")}</button>`)
      .join(""),
  );
  if (title) $(".bond .eyebrow").textContent = title + " · " + f;
  $(".singles").insertAdjacentHTML(
    "beforebegin",
    `<div class="two visuals"><article><h3>${shape ? "Molecular shape · " + f : salt ? "Electron transfer · " + f : "Structure explorer"}</h3>
 ${shape ? `<div id="drawing">${shapeDiagram(f, false)}</div><button class="btn" id="dots">Show dot and cross</button><p>${shape[7] * shape[3]} BP · ${shape[4]} LP on ${shape[1]}. ${shape[7] > 1 ? "Multiple bonds count as one region each. " : ""}BP = bonding pairs. LP = lone pairs. The net arrow appears when dipoles do not cancel. ${f === "O₂" ? "This Lewis model omits the two unpaired electrons described by molecular orbital theory." : ""}</p>` : salt ? `<div id="drawing">${transfer(salt, 0)}</div><div class="rail"><button class="btn" id="transfer">Transfer electrons</button><input aria-label="Transfer progress" id="step" type="range" value="0"></div><p>Outer electrons only. Crosses come from ${salt.m.s}. The resulting ions form a lattice. This is electron bookkeeping, not a reaction pathway.</p>` : `<p>${kind}. Explore representative structures below. A dedicated electron diagram is unavailable for this selection.</p><div class="quick"><button data-lab="lattice">3D lattices</button><button data-pair="H O">Water</button><button data-pair="Mg Cl">MgCl₂</button></div>`}
 ${shape || salt ? exportBar("#drawing svg", f) : ""}</article>
 <article><h3>Polarising a shared pair</h3><div id="densityArt"></div><label class="rangeLabel">Relative pull <input type="range" id="pull" min="-4" max="4" step="0.01" value="${a.en != null && b.en != null ? b.en - a.en : 0}"></label><p>Move the slider towards the stronger attractor. This simplified covalent model illustrates polarity only. A difference in electronegativity cannot establish the bond type on its own.</p><button class="btn" data-lab="forces">Intermolecular forces</button></article></div>`,
  );
  if (shape) {
    let dots = false;
    $("#dots").onclick = (ev) => {
      dots = !dots;
      $("#drawing").innerHTML = shapeDiagram(f, dots);
      ev.target.textContent = dots ? "Show dipoles" : "Show dot and cross";
    };
  }
  if (salt) {
    let frame;
    const input = $("#step"),
      render = () => {
        $("#drawing").innerHTML = transfer(salt, input.value / 100);
        $("#transfer").textContent =
          input.value == 100 ? "Reset" : "Transfer electrons";
      };
    input.oninput = () => {
      cancelAnimationFrame(frame);
      render();
    };
    $("#transfer").onclick = () => {
      cancelAnimationFrame(frame);
      if (input.value == 100 || reduced()) {
        input.value = input.value == 100 ? 0 : 100;
        return render();
      }
      let start = performance.now() - input.value * 12;
      function tick(t) {
        if (!input.isConnected) return;
        input.value = Math.min(100, (t - start) / 12);
        render();
        if (input.value < 100) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    };
  }
  $("#pull").oninput = () => {
    let d = +$("#pull").value;
    $("#densityArt").innerHTML = chart(
      448,
      255,
      "Illustrative shared pair",
      `<defs><radialGradient id="cloud"><stop stop-color="var(--brand)" stop-opacity=".7"/><stop offset="1" stop-color="var(--brand)" stop-opacity="0"/></radialGradient></defs><ellipse cx="${224 + 20 * d}" cy="130" rx="145" ry="82" fill="url(#cloud)"/>` +
        ball(224 + 20 * d, 124, 4, "currentColor") +
        ball(224 + 20 * d, 136, 4, "currentColor") +
        svgText(105, 130, "A", 24) +
        svgText(343, 130, "B", 24) +
        (d
          ? vector(
              d > 0 ? 110 : 338,
              48,
              d > 0 ? 338 : 110,
              48,
              "var(--c1)",
              true,
            ) +
            svgText(105, 93, d > 0 ? "δ+" : "δ−") +
            svgText(343, 93, d < 0 ? "δ+" : "δ−")
          : "") +
        svgText(224, 226, "Model Δχ = " + Math.abs(d).toFixed(2)),
    );
  };
  $("#pull").oninput();
}
