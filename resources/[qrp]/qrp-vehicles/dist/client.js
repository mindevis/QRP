"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-vehicles/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-vehicles/src/client.ts"() {
      function wait(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }
      async function settle(netId, primary, secondary) {
        let vehicle = 0;
        for (let attempt = 0; attempt < 30; attempt += 1) {
          vehicle = NetworkGetEntityFromNetworkId(netId);
          if (vehicle && DoesEntityExist(vehicle)) break;
          await wait(50);
          vehicle = 0;
        }
        if (!vehicle) return;
        SetVehicleOnGroundProperly(vehicle);
        SetVehicleColours(vehicle, primary, secondary);
        SetVehicleDirtLevel(vehicle, 0);
        SetPedIntoVehicle(PlayerPedId(), vehicle, -1);
        SetVehicleEngineOn(vehicle, true, true, false);
      }
      onNet("qrp-vehicles:ready", (payload) => {
        if (!payload || typeof payload !== "object") return;
        const row = payload;
        const netId = Number(row.netId);
        const primary = Number(row.primary);
        const secondary = Number(row.secondary);
        if (!Number.isInteger(netId) || netId <= 0 || !Number.isInteger(primary) || !Number.isInteger(secondary)) return;
        void settle(netId, primary, secondary);
      });
    }
  });
  require_client();
})();
