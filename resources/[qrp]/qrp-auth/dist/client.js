"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-auth/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-auth/src/client.ts"() {
      var waiting = /* @__PURE__ */ new Map();
      function pushScale(value) {
        try {
          SendLoadingScreenMessage(JSON.stringify({ type: "qrp:scale", bias: value }));
        } catch {
          return;
        }
      }
      function storedBias() {
        const read = globalThis.exports?.["qrp-core"]?.uiBias;
        return typeof read === "function" ? read() : 1;
      }
      on("qrp:ui-bias", (value) => {
        pushScale(value);
      });
      on("onClientResourceStart", (resourceName) => {
        if (resourceName !== GetCurrentResourceName()) return;
        pushScale(storedBias());
      });
      RegisterNuiCallback("ui-ready", (_data, respond) => {
        pushScale(storedBias());
        respond({ ok: true });
      });
      onNet("qrp-auth:loginResult", (payload) => {
        const done = waiting.get("login");
        waiting.delete("login");
        done?.(payload);
      });
      RegisterNuiCallback("login", (_data, respond) => {
        const timer = setTimeout(() => {
          waiting.delete("login");
          respond({ ok: false });
        }, 8e3);
        waiting.set("login", (payload) => {
          clearTimeout(timer);
          respond(payload);
          if (payload && typeof payload === "object" && payload.ok === true) {
            ShutdownLoadingScreenNui();
            emit("qrp-auth:entered");
          }
        });
        emitNet("qrp-auth:login");
      });
      RegisterNuiCallback("leave", (_data, respond) => {
        emitNet("qrp-auth:leave");
        respond({ ok: true });
      });
    }
  });
  require_client();
})();
