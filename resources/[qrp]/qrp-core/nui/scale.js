(function () {
  var bias = 1;
  var painted = 0;

  function clampBias(value) {
    var number = Number(value);
    if (!isFinite(number)) return 1;
    return Math.round(Math.min(1.5, Math.max(0.75, number)) * 100) / 100;
  }

  function fit() {
    var w = window.innerWidth || 1920;
    var h = window.innerHeight || 1080;
    var raw = Math.min(w / 1920, h / 1080);
    if (!isFinite(raw) || raw <= 0) return 1;
    var next = raw <= 1 ? raw : 1 + (raw - 1) * 0.5;
    return Math.round(Math.min(1.5, Math.max(0.5, next)) * 1000) / 1000;
  }

  function apply() {
    var w = window.innerWidth || 1920;
    var h = window.innerHeight || 1080;
    var scale = Math.round(fit() * bias * 1000) / 1000;
    var root = document.documentElement;
    root.style.setProperty("--qrp-zoom", String(scale));
    root.style.setProperty("--qrp-w", Math.round(w / scale) + "px");
    root.style.setProperty("--qrp-h", Math.round(h / scale) + "px");
    if (Math.abs(scale - painted) < 0.001) return;
    painted = scale;
    root.style.zoom = Math.abs(scale - 1) < 0.001 ? "" : String(scale);
  }

  apply();
  function ready() {
    if (typeof GetParentResourceName !== "function") return;
    fetch("https://" + GetParentResourceName() + "/ui-ready", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || data.type !== "qrp:scale") return;
    var next = clampBias(data.bias);
    if (next === bias) return;
    bias = next;
    apply();
  });
  window.addEventListener("resize", apply);
})();
