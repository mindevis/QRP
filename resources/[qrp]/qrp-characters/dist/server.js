"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-characters/src/module.ts
  var qrpCharacters;
  var init_module = __esm({
    "resources/[qrp]/qrp-characters/src/module.ts"() {
      "use strict";
      qrpCharacters = {
        id: "qrp-characters",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-characters/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-characters/src/server.ts"() {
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
      function reply(player, payload) {
        emitNet("qrp-characters:result", player, payload);
      }
      onNet("qrp-characters:list", () => {
        const player = playerSource();
        void askCore("getLogin", player).then((login) => reply(player, login)).catch(() => reply(player, null));
      });
      onNet("qrp-characters:create", (look) => {
        const player = playerSource();
        void askCore("createCharacter", player, look).then((character) => reply(player, character)).catch(() => reply(player, null));
      });
      onNet("qrp-characters:play", (id) => {
        const player = playerSource();
        void askCore("chooseCharacter", player, id).then((character) => reply(player, character)).catch(() => reply(player, null));
      });
      onNet("qrp-characters:leave", () => {
        const player = playerSource();
        if (player) DropPlayer(String(player), "\u0412\u044B \u0432\u044B\u0448\u043B\u0438 \u0438\u0437 qRP");
      });
      onNet("qrp-characters:real", (payload) => {
        const player = playerSource();
        if (!player) return;
        const row = payload && typeof payload === "object" ? payload : { sex: payload };
        const prompt = typeof row.prompt === "string" ? row.prompt.trim().slice(0, 240) : "";
        void askCore("askAiSex", player, row.sex === 1 ? 1 : 0, prompt).then((face) => reply(player, face ?? { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" })).catch(() => reply(player, { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" }));
      });
      onNet("qrp-characters:enabled-hairs", () => {
        const player = playerSource();
        void askCore("enabledHairs").then((rows) => reply(player, rows)).catch(() => reply(player, []));
      });
      onNet("qrp-characters:editor-room", () => {
        const player = playerSource();
        void askCore("editorRoom").then((spot) => reply(player, spot)).catch(() => reply(player, { id: "michael" }));
      });
      function allowed(value) {
        return value === true || value === 1;
      }
      onNet("qrp-characters:revise", () => {
        const player = playerSource();
        void Promise.all([askCore("reviseCharacter", player), askCore("isAdmin", player)]).then(([character, admin]) => {
          if (!character || typeof character !== "object") {
            reply(player, null);
            return;
          }
          reply(player, { ...character, sexOpen: allowed(admin) });
        }).catch(() => reply(player, null));
      });
      onNet("qrp-characters:update", (payload) => {
        const player = playerSource();
        const row = payload && typeof payload === "object" ? payload : {};
        const look = row.look && typeof row.look === "object" ? { ...row.look, name: row.name, surname: row.surname } : row.look;
        void (async () => {
          if (look && typeof look === "object" && !allowed(await askCore("isAdmin", player).catch(() => false))) {
            const login = await askCore("getLogin", player).catch(() => null);
            const characters = login && typeof login === "object" ? login.characters : null;
            const found = Array.isArray(characters) ? characters.find((item) => item && typeof item === "object" && Number(item.id) === Number(row.id)) : null;
            const saved = found && typeof found === "object" ? found.look : null;
            if (saved?.sex === 0 || saved?.sex === 1) look.sex = saved.sex;
          }
          return askCore("updateCharacter", player, row.id, look);
        })().then((character) => reply(player, character)).catch(() => reply(player, null));
      });
      onNet("qrp-characters:hair-sync", (counts) => {
        void askCore("syncHairCatalog", counts).catch(() => void 0);
      });
      fx.exports("canDisable", () => false);
      fx.exports("isEnabled", () => true);
      fx.exports("setEnabled", () => false);
      fx.exports("getState", () => ({
        id: qrpCharacters.id,
        disableable: qrpCharacters.disableable,
        enabled: true
      }));
    }
  });
  require_server();
})();
