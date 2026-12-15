"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-admin/src/module.ts
  var qrpAdmin;
  var init_module = __esm({
    "resources/[qrp]/qrp-admin/src/module.ts"() {
      "use strict";
      qrpAdmin = {
        id: "qrp-admin",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-admin/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-admin/src/server.ts"() {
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
      async function askVehicles(method, ...args) {
        const fn = fx.exports["qrp-vehicles"]?.[method];
        if (typeof fn !== "function") throw new Error("qrp-vehicles is not ready");
        return fn(...args);
      }
      function reply(player, payload) {
        emitNet("qrp-admin:result", player, payload);
      }
      async function refresh(player) {
        reply(player, await askCore("getAdmin", player));
      }
      onNet("qrp-admin:open", () => {
        const player = playerSource();
        if (!player) return;
        void askCore("getAdmin", player).then((panel) => {
          if (panel) emitNet("qrp-admin:panel", player, panel);
        }).catch(() => void 0);
      });
      onNet("qrp-admin:news", (enabled) => {
        const player = playerSource();
        if (!player) return;
        void askCore("setAdminSwitch", player, "qrp-news", enabled === true).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:radio", (enabled) => {
        const player = playerSource();
        if (!player) return;
        void askCore("setAdminSwitch", player, "qrp-radio", enabled === true).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:volume", (value) => {
        const player = playerSource();
        if (!player) return;
        void askCore("setAdminVolume", player, value).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:slots", (value) => {
        const player = playerSource();
        if (!player) return;
        void askCore("setAdminSlots", player, value).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:vehicle", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        void askCore("setAdminVehicle", player, row.model, row.add === true).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:vehicle-spawn", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        void askCore("spawnAdminVehicle", player, row.model, row.primary, row.secondary).then(async (spot) => {
          if (!spot || typeof spot !== "object") {
            reply(player, { ok: false });
            return;
          }
          const ride = spot;
          const made = await askVehicles("spawnFor", player, ride.model, ride.primary, ride.secondary);
          const spawned = made && typeof made === "object" ? made : null;
          const netId = Number(spawned?.netId);
          if (!spawned || !Number.isInteger(netId) || netId < 0) {
            reply(player, { ok: false });
            return;
          }
          const replaced = Number(spawned.replaced);
          if (Number.isInteger(replaced) && replaced > 0) await askCore("takeIssuedVehicle", player, replaced);
          const id = await askCore("noteIssuedVehicle", player, ride.model, ride.primary, ride.secondary, netId);
          if (!id) {
            await askVehicles("takeIssued", netId, 0);
            reply(player, { ok: false });
            return;
          }
          await askVehicles("markIssued", netId, id);
          await refresh(player);
        }).catch(() => reply(player, { ok: false }));
      });
      onNet("qrp-admin:vehicle-take", (payload) => {
        const player = playerSource();
        if (!player) return;
        const id = payload && typeof payload === "object" ? payload.id : 0;
        void askCore("takeIssuedVehicle", player, id).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:item", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        void askCore("setAdminItem", player, row.id, row.add === true).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:interior", (id) => {
        const player = playerSource();
        if (!player) return;
        void askCore("setEditorRoom", player, id).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:editor-pose", (payload) => {
        const player = playerSource();
        if (!player) return;
        const op = payload && typeof payload === "object" ? payload.op : "";
        if (op === "save") {
          void askCore("saveEditorPose", player, payload).then((row) => reply(player, row ?? { ok: false })).catch(() => reply(player, { ok: false }));
          return;
        }
        void askCore("editorRoom").then((spot) => reply(player, spot)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:hairs", (counts) => {
        const player = playerSource();
        if (!player) return;
        void askCore("hairBook", player, counts).then((book) => reply(player, book ?? { rows: [] })).catch(() => reply(player, { rows: [] }));
      });
      var shotStreams = /* @__PURE__ */ new Map();
      function sendShot(player, shot) {
        const image = shot && typeof shot === "object" ? shot.image : "";
        if (typeof image === "string" && image.length > 6e4) TriggerLatentClientEvent("qrp-admin:shot", player, 4e5, shot);
        else emitNet("qrp-admin:shot", player, shot);
      }
      onNet("qrp-admin:hair-shots", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        const kind = typeof row.kind === "string" ? row.kind : "";
        const sex = row.sex === 1 ? 1 : 0;
        const token = (shotStreams.get(player) ?? 0) + 1;
        shotStreams.set(player, token);
        reply(player, { ok: true });
        const pull = (after) => {
          if (shotStreams.get(player) !== token) return;
          void askCore("nextHairShot", player, kind, sex, after).then((shot) => {
            if (shotStreams.get(player) !== token || !shot || typeof shot !== "object") return;
            const drawable = Number(shot.drawable);
            if (!Number.isInteger(drawable)) return;
            sendShot(player, shot);
            setTimeout(() => pull(drawable), 20);
          }).catch(() => void 0);
        };
        setTimeout(() => pull(-1), 20);
      });
      on("playerDropped", () => {
        const player = playerSource();
        if (player) shotStreams.delete(player);
      });
      onNet("qrp-admin:hair-real", (payload) => {
        const player = playerSource();
        if (!player) return;
        const image = payload && typeof payload === "object" ? payload.image : "";
        void askCore("askAiFace", player, image).then((saved) => reply(player, saved ?? { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" })).catch(() => reply(player, { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" }));
      });
      onNet("qrp-admin:hair-image", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        void askCore("saveHairShot", player, row.kind, row.sex, row.drawable, row.image).then((saved) => reply(player, saved)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:hair-use", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : {};
        void askCore("saveHairUse", player, row.kind, row.sex, row.drawable, row.added === true, row.enabled === true).then((saved) => reply(player, saved)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:ai-models", (payload) => {
        const player = playerSource();
        if (!player) return;
        void askCore("loadAiModels", player, payload).then((result) => reply(player, result ?? { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438" })).catch(() => reply(player, { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438" }));
      });
      onNet("qrp-admin:ai-model", (model) => {
        const player = playerSource();
        if (!player) return;
        void askCore("chooseAiModel", player, model).then(() => refresh(player)).catch(() => reply(player, null));
      });
      onNet("qrp-admin:hair-spots", (payload) => {
        const player = playerSource();
        if (!player) return;
        void askCore("boothSpots", player, payload).then((spots) => reply(player, spots ?? { spots: [] })).catch(() => reply(player, { spots: [] }));
      });
      onNet("qrp-admin:hair-name", (payload) => {
        const player = playerSource();
        if (!player) return;
        void askCore("nameHair", player, payload).then((saved) => reply(player, saved ?? { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" })).catch(() => reply(player, { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" }));
      });
      onNet("qrp-admin:teleport", (id) => {
        const player = playerSource();
        if (!player) return;
        void Promise.resolve(askCore("teleportSpot", player, id)).then((spot) => {
          if (spot) emitNet("qrp-interiors:go", player, spot);
        }).catch(() => void 0);
      });
      fx.exports("canDisable", () => false);
      fx.exports("isEnabled", () => true);
      fx.exports("setEnabled", () => false);
      fx.exports("getState", () => ({
        id: qrpAdmin.id,
        disableable: qrpAdmin.disableable,
        enabled: true
      }));
    }
  });
  require_server();
})();
