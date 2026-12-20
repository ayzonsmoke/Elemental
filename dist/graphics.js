function cssVar(name) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue("--" + name)
    .trim();
}
const svgText = (x, y, v, size = 16, fill = "currentColor", weight = 500) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="middle" dominant-baseline="middle">${esc(v)}</text>`;
const line = (x, y, u, v, stroke = "currentColor", width = 2, more = "") =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${more}/>`;
const ball = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const vector = (x, y, u, v, c = "currentColor", cross = false) => {
  let a = Math.atan2(v - y, u - x),
    cos = Math.cos(a),
    sin = Math.sin(a);
  return (
    line(x, y, u, v, c, 2.4) +
    line(u, v, u - 9 * cos + 4 * sin, v - 9 * sin - 4 * cos, c, 2.4) +
    line(u, v, u - 9 * cos - 4 * sin, v - 9 * sin + 4 * cos, c, 2.4) +
    (cross
      ? line(x - 5 * sin, y + 5 * cos, x + 5 * sin, y - 5 * cos, c, 2)
      : "")
  );
};
const chart = (w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" class="art" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="Segoe UI, sans-serif">${body}</svg>`;
function exportDiagram(node, title, format) {
  if (!node) return;
  if (node.tagName === "CANVAS") {
    if (format === "png")
      return node.toBlob((b) => download(title + ".png", b));
    const img = node.toDataURL();
    return download(
      title + ".svg",
      new Blob(
        [
          chart(
            node.width,
            node.height,
            title,
            `<image href="${img}" width="100%" height="100%"/>`,
          ),
        ],
        { type: "image/svg+xml" },
      ),
    );
  }
  const copy = node.cloneNode(true),
    box = node.viewBox.baseVal;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("color", getComputedStyle(node).color);
  copy.setAttribute("width", box.width * 2);
  copy.setAttribute("height", box.height * 2);
  copy.insertAdjacentHTML(
    "afterbegin",
    `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" fill="${cssVar("panel")}"/>`,
  );
  const xml = new XMLSerializer()
    .serializeToString(copy)
    .replace(/var\(--([\w-]+)\)/g, (_, k) => cssVar(k));
  const blob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
  if (format === "svg") return download(title + ".svg", blob);
  let image = new Image(),
    url = URL.createObjectURL(blob);
  image.onload = () => {
    let c = document.createElement("canvas");
    c.width = 1800;
    c.height = Math.ceil((1800 * box.height) / box.width);
    c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    c.toBlob((b) => download(title + ".png", b));
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    notifyUser("PNG export failed. Try SVG.");
  };
  image.src = url;
}
const exportBar = (selector, name) =>
  `<div class="export"><span>Save diagram</span>${["PNG", "SVG"].map((f) => `<button data-export="${selector}" data-name="${name}">${f}</button>`).join("")}</div>`;
const orbitalNames = [
  "s",
  "pₓ",
  "pᵧ",
  "pᶻ",
  "dₓᵧ",
  "dₓ𝓏",
  "dᵧ𝓏",
  "dₓ²₋ᵧ²",
  "dᶻ²",
];
const latticeNames = ["Sodium chloride", "Metallic copper", "Diamond"];
let modelType = 1,
  crystal = 0;
function modelLab(isLattice) {
  const names = isLattice ? latticeNames : orbitalNames,
    idx = isLattice ? crystal : modelType;
  const note = isLattice
    ? [
        "Alternating Na⁺ and Cl⁻ ions form a giant lattice. Each interior ion has six nearest neighbours of opposite charge. Lines mark nearest neighbours. This is a small fragment.",
        "Copper atoms pack in a face-centred cubic arrangement. Delocalised electrons move throughout the structure. Lines show near neighbours, not localised electron pairs.",
        "Each interior carbon atom makes four covalent bonds in tetrahedral directions, at about 109.5°. The model ends at the surface of a cut-out crystal.",
      ][idx]
    : idx === 0
      ? "An s orbital has spherical symmetry. One orbital can hold two electrons with opposite spin."
      : idx <= 3
        ? "Each p orbital has two lobes separated by a nodal plane through the nucleus. Three p orbitals together hold up to six electrons."
        : "A d subshell contains five orbitals and holds up to ten electrons. The d z² orbital has two lobes and an equatorial ring.";
  $("#work").innerHTML =
    `<div class="sceneGrid"><article class="stage">${dropdown(
      "modelType",
      "Choose model",
      names.map((n, i) => [i, n]),
      idx,
    )}
 <canvas id="model" width="1140" height="840" tabindex="0" aria-label="${names[idx]} 3D model. Drag or use arrow keys to rotate."></canvas>
 <div class="actions"><button class="btn" id="rotate">Rotate</button><button class="btn" id="restore">Reset</button><label>Zoom <input id="zoom" aria-label="Zoom" type="range" min="60" max="190" value="100"></label></div>
 ${exportBar("#model", "Elemental-3D")}</article><article><div class="eyebrow">${isLattice ? "Crystal structure" : "Orbital shape"}</div><h2>${names[idx]}</h2><p>${note}</p><div class="keys">${isLattice ? (idx === 0 ? dot("#82b9ff") + " Na⁺ " + dot("#55dbaa") + " Cl⁻" : idx === 1 ? dot("#faad75") + " Copper cores " + dot("#b9d9ff") + " Electrons" : dot("#aec6f8") + " Carbon") : dot("#54ecc7") + " Positive phase " + (idx ? dot("#aa91ff") + " Negative phase" : "")}</div>
 <p class="hint">Drag to rotate. ${isLattice ? "Sizes are schematic. The surface atoms have missing neighbours." : "The point cloud samples angular density with an illustrative radial envelope. Colours indicate wavefunction sign, not charge. Radial nodes are omitted."}</p>
 ${isLattice ? '<button data-go="compare" class="btn">Compare bonding</button>' : `<h3>${labElement.name}</h3>${orbitalBoxes(labElement.full)}<button data-detail="${labElement.z}" class="btn">Build an ion</button>`}</article></div>`;
  $("#modelType").onchange = (ev) => {
    if (isLattice) crystal = +ev.target.value;
    else modelType = +ev.target.value;
    lab();
  };
  const c = $("#model"),
    ctx = c.getContext("2d"),
    sin = Math.sin,
    cos = Math.cos;
  let yaw = -0.55,
    pitch = 0.34,
    zoom = 1,
    spinning = false,
    grab = null,
    frame = 0,
    prev = 0,
    seed = 279;
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const points = [],
    edges = [];
  if (!isLattice) {
    // Rejection sampling on the unit sphere, weighted by |Y_lm|².
    while (points.length < 13500) {
      let z = 2 * rnd() - 1,
        t = 2 * Math.PI * rnd(),
        f = Math.sqrt(1 - z * z),
        x = cos(t) * f,
        y = sin(t) * f;
      let a = [
        1,
        x,
        y,
        z,
        2 * x * y,
        2 * x * z,
        2 * y * z,
        x * x - y * y,
        (3 * z * z - 1) / 2,
      ][idx];
      if (rnd() > a * a) continue;
      const r = (rnd() + rnd() + rnd() + rnd()) * 0.32 * (idx === 0 ? 0.79 : 1);
      points.push([x * r, y * r, z * r, a > 0 ? 0 : 1]);
    }
  } else {
    const m = idx === 2 ? 8 : idx === 1 ? 4 : 3;
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= m; j++)
        for (let k = 0; k <= m; k++) {
          const parity = (i + j + k) % 2;
          if (idx === 1 && parity) continue;
          if (
            idx === 2 &&
            !(
              (i % 2 === 0 &&
                j % 2 === 0 &&
                k % 2 === 0 &&
                (i + j + k) % 4 === 0) ||
              (i % 2 === 1 &&
                j % 2 === 1 &&
                k % 2 === 1 &&
                (i + j + k) % 4 === 3)
            )
          )
            continue;
          points.push([
            (i / m - 0.5) * 1.48,
            (j / m - 0.5) * 1.48,
            (k / m - 0.5) * 1.48,
            idx === 0 ? parity : idx + 1,
          ]);
        }
    for (let i = 0; i < points.length; i++)
      for (let j = 0; j < i; j++) {
        const a = points[i],
          b = points[j];
        if (
          Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) <
          (1.48 * Math.sqrt(idx + 1)) / m + 0.001
        )
          edges.push([i, j]);
      }
    if (idx === 1)
      for (let i = 0; i < 65; i++)
        points.push([
          (rnd() - 0.5) * 1.65,
          (rnd() - 0.5) * 1.65,
          (rnd() - 0.5) * 1.65,
          4,
        ]);
  }
  function draw() {
    let sy = sin(yaw),
      cy = cos(yaw),
      sp = sin(pitch),
      cp = cos(pitch);
    function project([x, y, z, k]) {
      const u = x * cy + z * sy,
        v = z * cy - x * sy,
        w = v * cp + y * sp,
        s = (300 * zoom) / (1 - w * 0.1);
      return [570 + u * s, 420 - (y * cp - v * sp) * s, w, k, s];
    }
    ctx.fillStyle = "#0c1422";
    ctx.fillRect(0, 0, 1140, 840);
    for (let x = 20; x < 1140; x += 40)
      for (let y = 20; y < 840; y += 40) {
        ctx.fillStyle = "#223041";
        ctx.fillRect(x, y, 2, 2);
      }
    const projected = points.map(project);
    if (!isLattice) {
      ctx.strokeStyle = "#536583";
      ctx.fillStyle = "#c5d4ea";
      ctx.lineWidth = 1.8;
      ctx.font = "26px Segoe UI";
      for (let i = 0; i < 3; i++) {
        const v = [0, 0, 0];
        v[i] = 1.14;
        const a = project(v),
          b = project(v.map((x) => -x));
        ctx.beginPath();
        ctx.moveTo(...b.slice(0, 2));
        ctx.lineTo(...a.slice(0, 2));
        ctx.stroke();
        ctx.fillText("xyz"[i], a[0] + 6, a[1] - 4);
      }
      ctx.globalCompositeOperation = "lighter";
      for (const [x, y, z, k] of projected) {
        ctx.globalAlpha = Math.max(0.08, 0.28 + z * 0.16);
        ctx.fillStyle = k ? "#9564ed" : "#25d0a4";
        ctx.beginPath();
        ctx.arc(x, y, 2.4 * zoom, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(570, 420, 6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = idx === 2 ? "#98abc9" : "#6479948c";
      ctx.lineWidth = idx === 2 ? 8 : 3;
      for (const [i, j] of edges) {
        ctx.beginPath();
        ctx.moveTo(projected[i][0], projected[i][1]);
        ctx.lineTo(projected[j][0], projected[j][1]);
        ctx.stroke();
      }
      for (const [x, y, z, k, s] of projected.sort((a, b) => a[2] - b[2])) {
        const r = s * [0.107, 0.16, 0.159, 0.057, 0.024][k];
        const g = ctx.createRadialGradient(
          x - 0.31 * r,
          y - 0.4 * r,
          r * 0.04,
          x,
          y,
          r,
        );
        g.addColorStop(0, "white");
        g.addColorStop(
          0.38,
          ["#82b9ff", "#55dbaa", "#faad75", "#aec6f8", "#b9d9ff"][k],
        );
        g.addColorStop(
          1,
          ["#174888", "#095949", "#994629", "#435288", "#608fea"][k],
        );
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const render = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  function tick(t) {
    frame = 0;
    if (!c.isConnected) return;
    if (spinning && !quiet) {
      yaw += Math.min(t - prev, 50) * 0.00043;
      render();
    } else pause();
    prev = t;
    draw();
  }
  function pause() {
    spinning = false;
    $("#rotate").textContent = "Rotate";
  }
  $("#rotate").onclick = () => {
    if (quiet) {
      notifyUser("Turn off reduced motion in Settings to auto-rotate.");
      return;
    }
    spinning = !spinning;
    $("#rotate").textContent = spinning ? "Pause" : "Rotate";
    render();
  };
  $("#restore").onclick = () => {
    pause();
    yaw = -0.55;
    pitch = 0.34;
    zoom = 1;
    $("#zoom").value = 100;
    render();
  };
  $("#zoom").oninput = (ev) => {
    zoom = ev.target.value / 100;
    render();
  };
  c.onpointerdown = (ev) => {
    pause();
    grab = [ev.clientX, ev.clientY];
    c.setPointerCapture(ev.pointerId);
  };
  c.onlostpointercapture =
    c.onpointercancel =
    c.onpointerup =
      () => (grab = null);
  c.onpointermove = (ev) => {
    if (!grab) return;
    yaw += (ev.clientX - grab[0]) * 0.011;
    pitch += (ev.clientY - grab[1]) * 0.011;
    grab = [ev.clientX, ev.clientY];
    render();
  };
  c.onkeydown = (ev) => {
    if (!ev.key.startsWith("Arrow")) return;
    ev.preventDefault();
    yaw += (ev.key === "ArrowRight") * 0.12 - (ev.key === "ArrowLeft") * 0.12;
    pitch += (ev.key === "ArrowDown") * 0.12 - (ev.key === "ArrowUp") * 0.12;
    render();
  };
  stopLive = () => {
    cancelAnimationFrame(frame);
    stopLive = null;
  };
  draw();
}
