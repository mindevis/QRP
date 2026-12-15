"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-interiors/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-interiors/src/client.ts"() {
      var apartmentIpls = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];
      function place(payload) {
        if (!payload || typeof payload !== "object") return;
        const spot = payload;
        const x = Number(spot.x);
        const y = Number(spot.y);
        const z = Number(spot.z);
        if (![x, y, z].every(Number.isFinite)) return;
        const ipl = typeof spot.ipl === "string" ? spot.ipl : "";
        if (ipl) {
          for (const name of apartmentIpls) {
            if (name !== ipl) RemoveIpl(name);
          }
          RequestIpl(ipl);
        }
        RequestCollisionAtCoord(x, y, z);
        const ped = PlayerPedId();
        SetEntityCoordsNoOffset(ped, x, y, z, false, false, false);
        SetEntityHeading(ped, Number(spot.h) || 0);
      }
      onNet("qrp-interiors:go", place);
    }
  });
  require_client();
})();
