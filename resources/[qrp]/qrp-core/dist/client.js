"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-core/src/ui-scale.ts
  function clampBias(value) {
    if (value === null || value === void 0 || value === "") return 1;
    const number = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(number)) return 1;
    const clamped = Math.min(uiBiasSpan.max, Math.max(uiBiasSpan.min, number));
    return Math.round(clamped * 100) / 100;
  }
  function readScreen(width, height) {
    const w = Math.round(Number(width));
    const h = Math.round(Number(height));
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 640 || h < 480 || w > 7680 || h > 4320) {
      return { width: 0, height: 0 };
    }
    return { width: w, height: h };
  }
  var uiBiasSpan;
  var init_ui_scale = __esm({
    "resources/[qrp]/qrp-core/src/ui-scale.ts"() {
      "use strict";
      uiBiasSpan = { min: 0.75, max: 1.5 };
    }
  });

  // resources/[qrp]/qrp-core/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-core/src/client.ts"() {
      init_ui_scale();
      var key = "qrp_ui_bias";
      var fx = globalThis;
      var bias = clampBias(typeof GetResourceKvpString === "function" ? GetResourceKvpString(key) : 1);
      function screen() {
        let width = 0;
        let height = 0;
        try {
          const value = GetActualScreenResolution();
          if (Array.isArray(value)) {
            width = Number(value[0]) || 0;
            height = Number(value[1]) || 0;
          }
        } catch {
          width = 0;
          height = 0;
        }
        return readScreen(width, height);
      }
      function publish(next) {
        const saved = clampBias(next);
        if (saved === bias) return;
        bias = saved;
        if (typeof SetResourceKvp === "function") SetResourceKvp(key, String(bias));
        emit("qrp:ui-bias", bias);
      }
      function sync() {
        emitNet("qrp-core:ui-sync", screen());
      }
      if (typeof fx.exports === "function") {
        fx.exports("uiBias", () => bias);
      }
      onNet("qrp-core:ui", (payload) => {
        const row = payload && typeof payload === "object" ? payload : {};
        publish(clampBias(row.bias));
      });
      on("onClientResourceStart", (resourceName) => {
        if (resourceName !== GetCurrentResourceName()) return;
        sync();
      });
      on("qrp-auth:entered", () => {
        sync();
      });
    }
  });
  require_client();
})();
