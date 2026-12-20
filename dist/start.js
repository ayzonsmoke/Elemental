"use strict";
let restoring = false,
  offlineReady = false;
if (has(layers, pref.layer)) layer = pref.layer;
aqa = pref.aqa ?? true;
filters = pref.filters || {};
listMode = !!pref.listMode;
applyLook();
$("#theme").onclick = () => {
  palette = dark ? "light" : "midnight";
  applyLook();
};
$("#settings").innerHTML = icon("filter", 20);
$("#settings").onclick = settings;
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (has(labs, d.lab)) {
    labTab = d.lab;
    labElement = byZ(d.atom) || (page === "lab" ? labElement : active);
    molecular = false;
    go("lab");
  }
  if (d.export) exportDiagram($(d.export), d.name, b.textContent.toLowerCase());
});
document.addEventListener("keydown", (ev) => {
  if (
    ev.ctrlKey ||
    ev.metaKey ||
    ev.altKey ||
    ev.repeat ||
    modal.open ||
    ev.target.matches("input,textarea,select") ||
    page !== "table"
  )
    return;
  if (
    ev.key.toLowerCase() === "f" ||
    (ev.key === "Escape" && document.body.classList.contains("zen"))
  )
    zen();
  if (ev.key === " " && !ev.target.closest("button")) {
    ev.preventDefault();
    toggleSpin();
  }
});
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && document.body.classList.contains("zen"))
    zen();
});
function openRoute() {
  restoring = true;
  const [route, u = "", v = "", w = ""] = location.hash.slice(1).split("/"),
    a = bySymbol(u),
    b = bySymbol(v);
  if (route === "compare" && a && b) pair = [a, b];
  if (route === "lab" && has(labs, u)) {
    labTab = u;
    if (b) labElement = b;
    if (u === "orbitals" && Number.isInteger(+w) && orbitalNames[+w])
      modelType = +w;
    if (u === "lattice" && Number.isInteger(+w) && latticeNames[+w])
      crystal = +w;
  }
  if (route === "trends" && (u === "custom" || has(courses, u))) {
    topic = u;
    metric =
      has(props, v) && (u === "custom" || has(courses[u][2], v)) ? v : "ie";
    const set = [...new Set(w.split(",").map(bySymbol).filter(Boolean))].slice(
      0,
      6,
    );
    if (set.length) graphSet = set;
  }
  go(has(nav, route) ? route : "table");
  if (route === "element" && a) {
    active = a;
    preview(a);
    detail(
      a,
      a.iso.includes(+v) ? +v : undefined,
      Number.isInteger(+w) && +w >= -4 && +w <= Math.min(8, a.z) ? +w : 0,
    );
  }
  restoring = false;
}
window.addEventListener("hashchange", openRoute);
openRoute();
modal.addEventListener("close", () => {
  if (location.hash.startsWith("#element/")) updateAddress();
});
window.addEventListener("beforeinstallprompt", (ev) => {
  ev.preventDefault();
  installRequest = ev;
});
if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http") &&
  !location.pathname.includes("/dist/")
) {
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      offlineReady = true;
      if ($("#offlineStatus"))
        $("#offlineStatus").textContent = offlineMessage();
    })
    .catch(() => {});
}
