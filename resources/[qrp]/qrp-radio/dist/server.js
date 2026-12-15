"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-radio/src/module.ts
  var qrpRadio;
  var init_module = __esm({
    "resources/[qrp]/qrp-radio/src/module.ts"() {
      "use strict";
      qrpRadio = {
        id: "qrp-radio",
        disableable: true,
        enabled: false,
        station: "qRP FM",
        volume: 0.45,
        tracks: [
          {
            id: "sunflower",
            title: "Post Malone \u2014 Sunflower (Spider-Man: Into The Spider-Verse)",
            file: "assets/qrp-fm.mp3"
          }
        ]
      };
    }
  });

  // resources/[qrp]/qrp-radio/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-radio/src/server.ts"() {
      init_module();
      var fx = globalThis;
      var enabled = qrpRadio.enabled;
      var volume = qrpRadio.volume;
      fx.exports("canDisable", () => qrpRadio.disableable);
      fx.exports("isEnabled", () => enabled);
      fx.exports("setEnabled", (value) => {
        enabled = Boolean(value);
        return enabled;
      });
      fx.exports("setVolume", (value) => {
        const number = Number(value);
        if (!Number.isFinite(number)) return volume;
        volume = Math.min(1, Math.max(0, Math.round(number * 20) / 20));
        return volume;
      });
      fx.exports("getState", () => ({
        id: qrpRadio.id,
        disableable: qrpRadio.disableable,
        enabled,
        station: qrpRadio.station,
        volume,
        tracks: qrpRadio.tracks.map((track) => ({ ...track }))
      }));
    }
  });
  require_server();
})();
