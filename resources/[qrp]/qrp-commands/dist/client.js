"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-commands/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-commands/src/client.ts"() {
      function move(x, y, z) {
        const ped = PlayerPedId();
        RequestCollisionAtCoord(x, y, z);
        SetPedCoordsKeepVehicle(ped, x, y, z);
      }
      onNet("qrp-commands:tp", (payload) => {
        if (!payload || typeof payload !== "object") return;
        const spot = payload;
        const x = Number(spot.x);
        const y = Number(spot.y);
        const z = Number(spot.z);
        if (![x, y, z].every(Number.isFinite)) return;
        move(x, y, z);
        setTimeout(() => move(x, y, z), 500);
      });
      RegisterCommand("tp", (_source, args, raw) => {
        const text = typeof raw === "string" && raw.trim() ? raw : args;
        emitNet("qrp-commands:ask", text);
      }, false);
    }
  });
  require_client();
})();
