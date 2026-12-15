"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-menu/src/module.ts
  var qrpMenu;
  var init_module = __esm({
    "resources/[qrp]/qrp-menu/src/module.ts"() {
      "use strict";
      qrpMenu = {
        id: "qrp-menu",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-menu/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-menu/src/server.ts"() {
      init_module();
      var fx = globalThis;
      function playerSource() {
        const value = globalThis.source;
        const player = Number(value);
        return Number.isInteger(player) && player > 0 ? player : 0;
      }
      async function askCore(method, ...args) {
        const fn = fx.exports["qrp-core"]?.[method];
        if (typeof fn !== "function") throw new Error("qrp-core is not ready");
        return fn(...args);
      }
      onNet("qrp-menu:open", () => {
        const player = playerSource();
        void askCore("menuView", player).then((view) => emitNet("qrp-menu:result", player, view)).catch(() => emitNet("qrp-menu:result", player, null));
      });
      onNet("qrp-menu:bias", (payload) => {
        const player = playerSource();
        void askCore("setUiBias", player, payload).then((view) => emitNet("qrp-menu:result", player, view)).catch(() => emitNet("qrp-menu:result", player, { ok: false }));
      });
      fx.exports("canDisable", () => false);
      fx.exports("isEnabled", () => true);
      fx.exports("setEnabled", () => false);
      fx.exports("getState", () => ({
        id: qrpMenu.id,
        disableable: qrpMenu.disableable,
        enabled: true
      }));
    }
  });
  require_server();
})();
