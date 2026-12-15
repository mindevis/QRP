"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-commands/src/module.ts
  var qrpCommands;
  var init_module = __esm({
    "resources/[qrp]/qrp-commands/src/module.ts"() {
      "use strict";
      qrpCommands = {
        id: "qrp-commands",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-commands/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-commands/src/server.ts"() {
      init_module();
      var fx = globalThis;
      function words(value) {
        const text = Array.isArray(value) ? value.map(String).join(" ") : value && typeof value === "object" ? Object.values(value).map(String).join(" ") : typeof value === "string" ? value : "";
        return text.replace(/^\/?tp\b/i, " ").replace(/,/g, " ").trim().split(/\s+/).filter(Boolean);
      }
      function coords(value) {
        const parts = words(value);
        if (parts.length < 3) return null;
        const x = Number(parts[0]);
        const y = Number(parts[1]);
        const z = Number(parts[2]);
        if (![x, y, z].every((item) => Number.isFinite(item) && Math.abs(item) < 2e4)) return null;
        return { x, y, z };
      }
      function allowed(player) {
        const fn = fx.exports["qrp-core"]?.isAdmin;
        if (typeof fn !== "function") return false;
        try {
          const value = fn(player);
          return value === true || value === 1;
        } catch {
          return false;
        }
      }
      function teleport(player, value) {
        if (!Number.isInteger(player) || player <= 0 || !allowed(player)) return;
        const spot = coords(value);
        if (!spot) return;
        emitNet("qrp-commands:tp", player, spot);
      }
      function playerSource() {
        const value = globalThis.source;
        const player = Number(value);
        return Number.isInteger(player) && player > 0 ? player : 0;
      }
      onNet("qrp-commands:ask", (payload) => {
        teleport(playerSource(), payload);
      });
      RegisterCommand("tp", (source, args, raw) => {
        teleport(Number(source), words(args).length >= 3 ? args : raw);
      }, false);
      if (typeof fx.exports === "function") {
        fx.exports("canDisable", () => false);
        fx.exports("isEnabled", () => true);
        fx.exports("setEnabled", () => false);
        fx.exports("getState", () => ({
          id: qrpCommands.id,
          disableable: qrpCommands.disableable,
          enabled: true
        }));
      }
    }
  });
  require_server();
})();
