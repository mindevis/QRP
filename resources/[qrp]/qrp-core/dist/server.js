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

  // resources/[qrp]/qrp-ai/src/module.ts
  var qrpAi;
  var init_module2 = __esm({
    "resources/[qrp]/qrp-ai/src/module.ts"() {
      "use strict";
      qrpAi = {
        id: "qrp-ai",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-commands/src/module.ts
  var qrpCommands;
  var init_module3 = __esm({
    "resources/[qrp]/qrp-commands/src/module.ts"() {
      "use strict";
      qrpCommands = {
        id: "qrp-commands",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-auth/src/auth/module.ts
  var qrpAuthSession;
  var init_module4 = __esm({
    "resources/[qrp]/qrp-auth/src/auth/module.ts"() {
      "use strict";
      qrpAuthSession = {
        id: "auth",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-auth/src/loading/module.ts
  var qrpAuthLoading;
  var init_module5 = __esm({
    "resources/[qrp]/qrp-auth/src/loading/module.ts"() {
      "use strict";
      qrpAuthLoading = {
        id: "loading",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-auth/src/module.ts
  var qrpAuth;
  var init_module6 = __esm({
    "resources/[qrp]/qrp-auth/src/module.ts"() {
      "use strict";
      init_module4();
      init_module5();
      qrpAuth = {
        id: "qrp-auth",
        disableable: false,
        enabled: true,
        modules: {
          loading: qrpAuthLoading,
          auth: qrpAuthSession
        }
      };
    }
  });

  // resources/[qrp]/qrp-characters/src/module.ts
  var qrpCharacters;
  var init_module7 = __esm({
    "resources/[qrp]/qrp-characters/src/module.ts"() {
      "use strict";
      qrpCharacters = {
        id: "qrp-characters",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-interiors/src/module.ts
  var qrpInteriors;
  var init_module8 = __esm({
    "resources/[qrp]/qrp-interiors/src/module.ts"() {
      "use strict";
      qrpInteriors = {
        id: "qrp-interiors",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-items/src/module.ts
  var qrpItems;
  var init_module9 = __esm({
    "resources/[qrp]/qrp-items/src/module.ts"() {
      "use strict";
      qrpItems = {
        id: "qrp-items",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-menu/src/module.ts
  var qrpMenu;
  var init_module10 = __esm({
    "resources/[qrp]/qrp-menu/src/module.ts"() {
      "use strict";
      qrpMenu = {
        id: "qrp-menu",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-vehicles/src/module.ts
  var qrpVehicles;
  var init_module11 = __esm({
    "resources/[qrp]/qrp-vehicles/src/module.ts"() {
      "use strict";
      qrpVehicles = {
        id: "qrp-vehicles",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-characters/src/editor-pose.ts
  function axis(value, limit) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return Math.min(limit, Math.max(-limit, Math.round(number * 100) / 100));
  }
  function record(value) {
    if (typeof value === "string") {
      try {
        const parsed = JSON.parse(value);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    }
    return value && typeof value === "object" ? value : {};
  }
  function readEditorPose(value) {
    const row = record(value);
    return {
      x: axis(row.x, 5),
      y: axis(row.y, 5),
      z: axis(row.z, 5),
      h: axis(row.h, 180),
      roomX: axis(row.roomX, 5),
      roomY: axis(row.roomY, 5),
      roomZ: axis(row.roomZ, 5)
    };
  }
  var init_editor_pose = __esm({
    "resources/[qrp]/qrp-characters/src/editor-pose.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-characters/src/face.ts
  function clamp(value, min, max, fallback2) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback2;
    return Math.min(max, Math.max(min, Math.round(number)));
  }
  function field(row, keys) {
    return keys.map((key) => row[key]).find((value) => value != null);
  }
  function parentId(value, ids, names, fallback2) {
    if (typeof value === "string") {
      const text2 = value.trim().toLowerCase();
      const named = names.findIndex((name) => text2.includes(name.toLowerCase()));
      if (named >= 0) return ids[named];
    }
    const number = Number(value);
    if (ids.includes(number)) return number;
    if (Number.isInteger(number) && number >= 0 && number < ids.length) return ids[number];
    return fallback2;
  }
  function featureList(value) {
    const source = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[^\d.-]+/).filter((item) => item && item !== "-" && item !== ".") : [];
    return Array.from({ length: 20 }, (_, index) => clamp(source[index], -100, 100, 0));
  }
  function readFace(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const row = value;
    const father = field(row, ["father", "dad", "\u043E\u0442\u0435\u0446"]);
    const mother = field(row, ["mother", "mom", "\u043C\u0430\u0442\u044C"]);
    const shape = field(row, ["shape", "mix", "similarity", "\u0441\u0445\u043E\u0436\u0435\u0441\u0442\u044C"]);
    const eye = field(row, ["eye", "eyeColor", "eyes", "\u0433\u043B\u0430\u0437\u0430"]);
    const traits = field(row, ["features", "face", "traits", "\u0447\u0435\u0440\u0442\u044B"]);
    if (father == null && mother == null && shape == null && eye == null && traits == null) return null;
    return {
      father: parentId(father, fatherIds, fathers, 0),
      mother: parentId(mother, motherIds, mothers, 21),
      shape: clamp(shape, 0, 100, 50),
      eye: clamp(eye, 0, 31, 0),
      features: featureList(traits)
    };
  }
  function shiftFace(face) {
    return {
      father: face.father,
      mother: face.mother,
      shape: clamp(face.shape + 12, 0, 100, face.shape),
      eye: (face.eye + 4) % 32,
      features: face.features.map((value, index) => clamp(value + (index % 2 === 0 ? 6 : -6), -100, 100, 0))
    };
  }
  function readFacePair(value) {
    const row = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const list = Array.isArray(value) ? value : [];
    const male2 = readFace(row.male ?? row.\u043C\u0443\u0436\u0447\u0438\u043D\u0430 ?? list[0]);
    const female2 = readFace(row.female ?? row.\u0436\u0435\u043D\u0449\u0438\u043D\u0430 ?? list[1]);
    if (!male2 && !female2) return null;
    return { male: male2 ?? shiftFace(female2), female: female2 ?? shiftFace(male2) };
  }
  var fathers, mothers, fatherIds, motherIds;
  var init_face = __esm({
    "resources/[qrp]/qrp-characters/src/face.ts"() {
      "use strict";
      fathers = ["\u0411\u0435\u043D\u0434\u0436\u0430\u043C\u0438\u043D", "\u0414\u044D\u043D\u0438\u0435\u043B", "\u0414\u0436\u043E\u0448\u0443\u0430", "\u041D\u043E\u0439", "\u0410\u043D\u0434\u0440\u0435", "\u0414\u0436\u043E\u0430\u043D", "\u0410\u043B\u0435\u043A\u0441", "\u0418\u0441\u0430\u0430\u043A", "\u042D\u0432\u0430\u043D", "\u0418\u0442\u043E\u043D", "\u0412\u0438\u043D\u0441\u0435\u043D\u0442", "\u0410\u043D\u0436\u0435\u043B", "\u0414\u0438\u0435\u0433\u043E", "\u0410\u0434\u0440\u0438\u0430\u043D", "\u0413\u0430\u0431\u0440\u0438\u0435\u043B\u044C", "\u041C\u0430\u0439\u043A\u043B", "\u0421\u0430\u043D\u0442\u044C\u044F\u0433\u043E", "\u041A\u0435\u0432\u0438\u043D", "\u041B\u0443\u0438\u0441", "\u0421\u0430\u043C\u044E\u044D\u043B\u044C", "\u042D\u043D\u0442\u043E\u043D\u0438", "\u041A\u043B\u043E\u0434", "\u041D\u0438\u043A\u043E", "\u0414\u0436\u043E\u043D"];
      mothers = ["\u0425\u0430\u043D\u043D\u0430", "\u041E\u0431\u0440\u0438", "\u0416\u0430\u0441\u043C\u0438\u043D", "\u0416\u0438\u0437\u0435\u043B\u044C", "\u0410\u043C\u0435\u043B\u0438\u044F", "\u0418\u0437\u0430\u0431\u0435\u043B\u043B\u0430", "\u0417\u043E\u0438", "\u0410\u0432\u0430", "\u041A\u0430\u043C\u0438\u043B\u043B\u0430", "\u0412\u0430\u0439\u043E\u043B\u0435\u0442", "\u0421\u043E\u0444\u0438\u044F", "\u042D\u0432\u0435\u043B\u0438\u043D", "\u041D\u0438\u043A\u043E\u043B\u044C", "\u042D\u0448\u043B\u0438", "\u0413\u0440\u0435\u0439\u0441", "\u0411\u0440\u0438\u0430\u043D\u043D\u0430", "\u041D\u0430\u0442\u0430\u043B\u0438", "\u041E\u043B\u0438\u0432\u0438\u044F", "\u042D\u043B\u0438\u0437\u0430\u0431\u0435\u0442", "\u0428\u0430\u0440\u043B\u043E\u0442\u0442\u0430", "\u042D\u043C\u043C\u0430", "\u041C\u0438\u0441\u0442\u0438"];
      fatherIds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 42, 43, 44];
      motherIds = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 45];
    }
  });

  // resources/[qrp]/qrp-core/src/ai.ts
  async function callDatabase(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function callAi(method, ...args) {
    if (GetResourceState("qrp-ai") !== "started") return null;
    const fn = fx.exports["qrp-ai"]?.[method];
    return typeof fn === "function" ? fn(...args) : null;
  }
  function textSetting(value) {
    return typeof value === "string" ? value : "";
  }
  function apiBase(value) {
    if (typeof value !== "string") return "";
    const text2 = value.trim().slice(0, 300);
    if (!/^https?:\/\/[^\s]+$/i.test(text2)) return "";
    if (/[\u0000-\u001f]/.test(text2)) return "";
    try {
      const url = new URL(text2);
      if (url.username || url.password) return "";
      if (url.protocol !== "http:" && url.protocol !== "https:") return "";
      return `${url.origin}${url.pathname}`.replace(/\/+$/, "");
    } catch {
      return "";
    }
  }
  function apiToken(value) {
    if (typeof value !== "string") return "";
    const text2 = value.trim();
    if (text2.length < 8 || text2.length > 512) return "";
    if (/[\s\u0000-\u001f]/.test(text2)) return "";
    return text2;
  }
  function apiModel(value) {
    if (typeof value !== "string") return "";
    const text2 = value.trim();
    if (!text2 || text2.length > 120 || /[\s\u0000-\u001f]/.test(text2)) return "";
    return text2;
  }
  async function savedToken() {
    return apiToken(await callDatabase("readSetting", tokenKey));
  }
  async function aiView() {
    let base = "";
    let token = "";
    let model = "";
    try {
      [base, token, model] = await Promise.all([
        callDatabase("readSetting", baseKey),
        callDatabase("readSetting", tokenKey),
        callDatabase("readSetting", modelKey)
      ]);
    } catch {
      base = "";
      token = "";
      model = "";
    }
    const address = apiBase(textSetting(base)) || (typeof base === "string" ? base.slice(0, 300) : "");
    const secret = textSetting(token);
    const chosen = apiModel(textSetting(model));
    const hasToken = secret.length >= 8;
    return {
      base: address,
      hasToken,
      model: chosen,
      ready: Boolean(address && hasToken && chosen)
    };
  }
  async function remember(base, token) {
    await callDatabase("writeSetting", baseKey, base);
    await callDatabase("writeSetting", tokenKey, token);
  }
  async function loadAiModels(player, payload) {
    if (!adminAllowed(player)) return { ok: false, error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" };
    const row = payload && typeof payload === "object" ? payload : {};
    const base = apiBase(row.base);
    if (!base) return { ok: false, error: "\u041D\u0443\u0436\u0435\u043D \u0430\u0434\u0440\u0435\u0441 http \u0438\u043B\u0438 https" };
    const token = apiToken(row.token) || await savedToken();
    if (!token) return { ok: false, error: "\u041D\u0443\u0436\u0435\u043D \u0442\u043E\u043A\u0435\u043D" };
    try {
      await remember(base, token);
      const listed = await Promise.resolve(callAi("listModels", base, token));
      const row2 = listed && typeof listed === "object" && !Array.isArray(listed) ? listed : {};
      const models = Array.isArray(listed) ? listed.filter((item) => typeof item === "string") : Array.isArray(row2.models) ? row2.models.filter((item) => typeof item === "string") : [];
      if (!models.length) return { ok: false, error: typeof row2.error === "string" && row2.error ? row2.error : "\u0421\u0435\u0440\u0432\u0435\u0440 \u043D\u0435 \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u043C\u043E\u0434\u0435\u043B\u0438" };
      return { ok: true, models };
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("not connected")) return { ok: false, error: "\u0411\u0430\u0437\u0430 \u0435\u0449\u0451 \u043D\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0430" };
      return { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438" };
    }
  }
  async function chooseAiModel(player, value) {
    if (!adminAllowed(player)) return false;
    const model = apiModel(value);
    if (!model) return false;
    try {
      await callDatabase("writeSetting", modelKey, model);
      return true;
    } catch {
      return false;
    }
  }
  async function askAiNames(player, image, kind, taken, slot) {
    if (!adminAllowed(player)) return [];
    const view = await aiView();
    if (!view.ready) return [];
    const token = await savedToken();
    if (!token) return [];
    try {
      const named = await Promise.resolve(callAi("suggestNames", view.base, token, view.model, image, kind, taken, slot ?? null));
      return Array.isArray(named) ? named.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []).slice(0, 5) : [];
    } catch {
      return [];
    }
  }
  async function askAiName(player, image, kind, taken, slot) {
    if (!adminAllowed(player)) return "";
    const view = await aiView();
    if (!view.ready) return "";
    const token = await savedToken();
    if (!token) return "";
    try {
      const named = await Promise.resolve(callAi("nameLook", view.base, token, view.model, image, kind, taken, slot ?? null));
      return typeof named === "string" ? named : "";
    } catch {
      return "";
    }
  }
  async function askAiFace(player, _image) {
    if (!adminAllowed(player)) return { ok: false, error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" };
    const view = await aiView();
    if (!view.ready) return { ok: false, error: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043C\u043E\u0434\u0435\u043B\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \u0418\u0418." };
    const token = await savedToken();
    if (!token) return { ok: false, error: "\u041D\u0443\u0436\u0435\u043D \u0442\u043E\u043A\u0435\u043D" };
    try {
      const shaped = await Promise.resolve(callAi("shapePair", view.base, token, view.model));
      let parsed = shaped;
      if (typeof shaped === "string") {
        try {
          parsed = shaped ? JSON.parse(shaped) : null;
        } catch {
          parsed = null;
        }
      }
      const pair = readFacePair(parsed);
      if (!pair) return { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u043F\u0440\u0438\u0441\u043B\u0430\u043B\u0430 \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C" };
      return { ok: true, male: pair.male, female: pair.female };
    } catch {
      return { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" };
    }
  }
  async function askAiSex(player, sex, wish) {
    if (!Number.isInteger(player) || player <= 0) return { ok: false, error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" };
    const view = await aiView();
    if (!view.ready) return { ok: false, error: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043C\u043E\u0434\u0435\u043B\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \u0418\u0418." };
    const token = await savedToken();
    if (!token) return { ok: false, error: "\u041D\u0443\u0436\u0435\u043D \u0442\u043E\u043A\u0435\u043D" };
    try {
      const prompt = typeof wish === "string" ? wish.trim().slice(0, 240) : "";
      const shaped = await Promise.resolve(callAi("shapeSex", view.base, token, view.model, sex === 1 ? 1 : 0, prompt));
      let parsed = shaped;
      if (typeof shaped === "string") {
        try {
          parsed = shaped ? JSON.parse(shaped) : null;
        } catch {
          parsed = null;
        }
      }
      const face = readFace(parsed);
      if (!face) return { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u043F\u0440\u0438\u0441\u043B\u0430\u043B\u0430 \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C" };
      return { ok: true, face };
    } catch {
      return { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" };
    }
  }
  var fx, baseKey, tokenKey, modelKey;
  var init_ai = __esm({
    "resources/[qrp]/qrp-core/src/ai.ts"() {
      "use strict";
      init_face();
      init_admin();
      fx = globalThis;
      baseKey = "qrp-ai-base";
      tokenKey = "qrp-ai-token";
      modelKey = "qrp-ai-model";
    }
  });

  // resources/[qrp]/qrp-core/src/identity.ts
  function tail(value) {
    if (!value) return "";
    const cut = value.indexOf(":");
    return (cut >= 0 ? value.slice(cut + 1) : value).trim();
  }
  function readIdentity(player) {
    if (!Number.isInteger(player) || player <= 0) return null;
    let license = "";
    let fivemId = "";
    const links = [];
    try {
      license = tail(GetPlayerIdentifierByType(player, "license")).replace(/[^A-Za-z0-9]/g, "").slice(0, 80);
      fivemId = tail(GetPlayerIdentifierByType(player, "fivem")).replace(/\D/g, "").slice(0, 20);
      if (GetPlayerIdentifierByType(player, "discord")) links.push("discord");
      if (GetPlayerIdentifierByType(player, "steam")) links.push("steam");
    } catch {
      return null;
    }
    if (!/^[A-Za-z0-9]{16,80}$/.test(license)) return null;
    const rawName = GetPlayerName(player) || "";
    const name = rawName.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 64) || "player";
    return { license, name, fivemId, links };
  }
  var init_identity = __esm({
    "resources/[qrp]/qrp-core/src/identity.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-core/src/gateway.ts
  function whole(value) {
    const number = typeof value === "number" ? value : Number(value);
    return Number.isInteger(number) ? number : null;
  }
  function resourceState(resource) {
    if (GetResourceState(resource) !== "started") return { enabled: false };
    try {
      const read = fx2.exports[resource]?.getState;
      const value = typeof read === "function" ? read() : null;
      if (!value || typeof value !== "object") return { enabled: false };
      return value;
    } catch {
      return { enabled: false };
    }
  }
  async function callDatabase2(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx2.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function blank(player, ok) {
    const identity = readIdentity(player);
    return {
      name: identity?.name ?? "",
      id: identity?.fivemId ?? "",
      links: identity?.links ?? [],
      account: false,
      characters: [],
      ok
    };
  }
  async function charactersOf(license) {
    const rows = await callDatabase2("listCharacters", license);
    if (!Array.isArray(rows)) return [];
    return rows.flatMap((row) => {
      const character = characterRow(row);
      return character ? [character] : [];
    });
  }
  function loadingPayload() {
    return {
      radio: resourceState("qrp-radio"),
      news: resourceState("qrp-news")
    };
  }
  function forgetPlayer(player) {
    active.delete(player);
  }
  async function createPlayerCharacter(player, look) {
    const identity = readIdentity(player);
    if (!identity) return null;
    return characterRow(await callDatabase2("createCharacter", identity.license, look));
  }
  async function choosePlayerCharacter(player, id) {
    const identity = readIdentity(player);
    const key = whole(id);
    if (!identity || key === null || key <= 0) return null;
    const found = (await charactersOf(identity.license)).find((row) => row.id === key);
    if (!found) return null;
    active.set(player, found);
    return found;
  }
  function activeCharacter(player) {
    return active.get(player) ?? null;
  }
  function playingCount() {
    return active.size;
  }
  async function updatePlayerCharacter(player, id, look) {
    const identity = readIdentity(player);
    const key = whole(id);
    if (!identity || key === null || key <= 0) return null;
    const row = characterRow(await callDatabase2("updateCharacter", identity.license, key, look));
    if (!row) return null;
    if (active.get(player)?.id === row.id) active.set(player, row);
    return row;
  }
  async function revisePlayerCharacter(player) {
    const identity = readIdentity(player);
    if (!identity) return null;
    const rows = await charactersOf(identity.license);
    const current = active.get(player);
    const found = current ? rows.find((row) => row.id === current.id) ?? current : rows[0];
    if (!found) return null;
    return { characterId: found.id, given: found.name, family: found.surname, name: identity.name, id: identity.fivemId, look: found.look };
  }
  async function loginPayload(player, save) {
    const identity = readIdentity(player);
    if (!identity) return blank(player, false);
    try {
      const found = await callDatabase2("findAccount", identity.license);
      const exists = Boolean(found && typeof found === "object" && found.found === true);
      if (!exists && save) {
        const saved2 = await callDatabase2("saveAccount", {
          license: identity.license,
          name: identity.name,
          fivemId: identity.fivemId
        });
        if (!saved2 || typeof saved2 !== "object" || saved2.found !== true) return blank(player, false);
      }
      const account = exists || save;
      return {
        name: identity.name,
        id: identity.fivemId,
        links: identity.links,
        account,
        characters: account ? await charactersOf(identity.license) : [],
        ok: account || !save
      };
    } catch {
      return blank(player, false);
    }
  }
  var fx2, active, characterRow;
  var init_gateway = __esm({
    "resources/[qrp]/qrp-core/src/gateway.ts"() {
      "use strict";
      init_identity();
      fx2 = globalThis;
      active = /* @__PURE__ */ new Map();
      characterRow = (value) => {
        if (!value || typeof value !== "object") return null;
        const row = value;
        const id = whole(row.id);
        const level = whole(row.level);
        const cash = whole(row.cash);
        const bank = whole(row.bank);
        if (id === null || id <= 0 || level === null || cash === null || bank === null) return null;
        if (typeof row.name !== "string" || typeof row.surname !== "string") return null;
        return {
          id,
          name: row.name.slice(0, 40),
          surname: row.surname.slice(0, 40),
          level,
          cash,
          bank,
          look: row.look && typeof row.look === "object" ? row.look : null
        };
      };
    }
  });

  // resources/[qrp]/qrp-core/src/admin.ts
  function adminAllowed(player) {
    if (!Number.isInteger(player) || player <= 0) return false;
    try {
      const id = String(player);
      return IsPlayerAceAllowed(id, "qrp.admin") || IsPlayerAceAllowed(id, "command");
    } catch {
      return false;
    }
  }
  async function callDatabase3(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx3.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function moduleState(resource) {
    if (GetResourceState(resource) !== "started") return null;
    try {
      const read = fx3.exports[resource]?.getState;
      const value = typeof read === "function" ? read() : null;
      return value && typeof value === "object" ? value : null;
    } catch {
      return null;
    }
  }
  function text(value, max) {
    return typeof value === "string" ? value.slice(0, max) : "";
  }
  function newsView(state) {
    const sources = Array.isArray(state?.sources) ? state.sources : [];
    const page = sources.find((item) => item && typeof item === "object" && item.kind === "github-pages");
    return { enabled: state?.enabled === true, url: text(page?.url, 300) };
  }
  function radioView(state) {
    const tracks = Array.isArray(state?.tracks) ? state.tracks.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      const title = text(row.title, 120);
      return title ? [{ title, file: text(row.file, 180) }] : [];
    }) : [];
    const volume = Number(state?.volume);
    return {
      enabled: state?.enabled === true,
      station: text(state?.station, 40) || "qRP FM",
      volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.45,
      tracks
    };
  }
  async function adminPayload(player) {
    if (!adminAllowed(player)) return null;
    const identity = readIdentity(player);
    let counts = null;
    let slots = 3;
    try {
      const rows = await callDatabase3("counts");
      if (rows && typeof rows === "object") counts = rows;
      const current = Number(await callDatabase3("characterSlots"));
      if (Number.isInteger(current) && current >= 1 && current <= 3) slots = current;
    } catch {
      counts = null;
    }
    const [registered, editor, bald] = await Promise.all([registeredIds(), editorId(), baldShots()]);
    return {
      ok: true,
      self: { name: identity?.name ?? "" },
      core: { online: GetNumPlayerIndices(), playing: playingCount() },
      database: {
        connected: counts !== null,
        accounts: Number(counts?.accounts) || 0,
        characters: Number(counts?.characters) || 0
      },
      slots,
      news: newsView(moduleState("qrp-news")),
      radio: radioView(moduleState("qrp-radio")),
      items: { registered, catalog: itemRows() },
      vehicles: { added: await addedVehicles(), catalog: vehicleRows(), colors: colorRows(), issued: await issuedRows() },
      interiors: { editor, rooms: roomRows() },
      ai: await aiView(),
      bald
    };
  }
  async function baldShots() {
    try {
      const shots = await callDatabase3("readBaldImages");
      const row = shots && typeof shots === "object" ? shots : {};
      return {
        male: typeof row.male === "string" ? row.male : "",
        female: typeof row.female === "string" ? row.female : ""
      };
    } catch {
      return { male: "", female: "" };
    }
  }
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function databaseReady() {
    if (GetResourceState("qrp-database") !== "started") return false;
    const ready = fx3.exports["qrp-database"]?.isReady;
    if (typeof ready !== "function") return false;
    const value = ready();
    return value === true || value === 1;
  }
  async function readSaved(key) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      if (databaseReady()) {
        try {
          const value = await callDatabase3("readSetting", key);
          if (typeof value === "string") return value;
        } catch {
        }
      }
      await wait(250);
    }
    return "";
  }
  function applyEnabled(resource, enabled) {
    if (GetResourceState(resource) !== "started") return;
    const fn = fx3.exports[resource]?.setEnabled;
    if (typeof fn === "function") fn(enabled);
  }
  function applyVolume(volume) {
    if (GetResourceState("qrp-radio") !== "started") return;
    const fn = fx3.exports["qrp-radio"]?.setVolume;
    if (typeof fn === "function") fn(volume);
  }
  async function restoreModuleSettings() {
    const [news, radio, volume] = await Promise.all([readSaved(newsKey), readSaved(radioKey), readSaved(volumeKey)]);
    applyEnabled("qrp-news", news === "true");
    applyEnabled("qrp-radio", radio === "true");
    const level = Number(volume);
    if (volume && Number.isFinite(level)) applyVolume(Math.min(1, Math.max(0, level)));
  }
  async function setAdminSwitch(player, moduleId, enabled) {
    if (!adminAllowed(player) || typeof moduleId !== "string" || !switches.has(moduleId)) return null;
    if (GetResourceState(moduleId) !== "started") return null;
    const on2 = enabled === true;
    const key = moduleId === "qrp-news" ? newsKey : radioKey;
    try {
      const saved2 = await callDatabase3("writeSetting", key, on2 ? "true" : "false");
      if (saved2 !== (on2 ? "true" : "false")) return null;
    } catch {
      return null;
    }
    applyEnabled(moduleId, on2);
    return { id: moduleId, enabled: on2 };
  }
  async function setAdminVolume(player, value) {
    if (!adminAllowed(player) || GetResourceState("qrp-radio") !== "started") return null;
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    const volume = Math.min(1, Math.max(0, Math.round(number * 20) / 20));
    try {
      const saved2 = await callDatabase3("writeSetting", volumeKey, String(volume));
      if (saved2 !== String(volume)) return null;
    } catch {
      return null;
    }
    applyVolume(volume);
    return volume;
  }
  async function setAdminSlots(player, value) {
    if (!adminAllowed(player)) return null;
    try {
      const slots = Number(await callDatabase3("setCharacterSlots", value));
      return Number.isInteger(slots) ? slots : null;
    } catch {
      return null;
    }
  }
  function callModule(resource, method, ...args) {
    if (GetResourceState(resource) !== "started") return null;
    const fn = fx3.exports[resource]?.[method];
    return typeof fn === "function" ? fn(...args) : null;
  }
  function itemRows() {
    const catalog = callModule("qrp-items", "getCatalog");
    if (!Array.isArray(catalog)) return [];
    return catalog.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      const id = Number(row.id);
      if (!Number.isInteger(id) || id <= 0 || typeof row.name !== "string") return [];
      return [{ id, name: row.name.slice(0, 80), type: typeof row.type === "string" ? row.type.slice(0, 40) : "" }];
    });
  }
  function roomRows() {
    const rooms = callModule("qrp-interiors", "listRooms");
    if (!Array.isArray(rooms)) return [];
    return rooms.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      if (typeof row.id !== "string" || typeof row.name !== "string") return [];
      return [{
        id: row.id.slice(0, 48),
        name: row.name.slice(0, 80),
        tab: typeof row.tab === "string" && row.tab ? row.tab.slice(0, 40) : "\u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435",
        place: typeof row.place === "string" ? row.place.slice(0, 80) : "",
        open: row.open !== false,
        image: typeof row.image === "string" ? row.image.slice(0, 80) : ""
      }];
    });
  }
  async function registeredIds() {
    try {
      const rows = await callDatabase3("listServerItems");
      return Array.isArray(rows) ? rows.flatMap((id) => Number.isInteger(Number(id)) ? [Number(id)] : []) : [];
    } catch {
      return [];
    }
  }
  async function editorId() {
    try {
      const value = await callDatabase3("readSetting", "editor-room");
      return typeof value === "string" && value ? value : "michael";
    } catch {
      return "michael";
    }
  }
  async function setAdminItem(player, id, add) {
    if (!adminAllowed(player) || callModule("qrp-items", "hasItem", id) !== true) return null;
    try {
      return await callDatabase3(add ? "addServerItem" : "removeServerItem", id);
    } catch {
      return null;
    }
  }
  async function addedVehicles() {
    try {
      const rows = await callDatabase3("listServerVehicles");
      return Array.isArray(rows) ? rows.flatMap((model) => typeof model === "string" ? [model] : []) : [];
    } catch {
      return [];
    }
  }
  function vehicleRows() {
    const catalog = callModule("qrp-vehicles", "getCatalog");
    if (!Array.isArray(catalog)) return [];
    return catalog.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      if (typeof row.model !== "string" || typeof row.name !== "string") return [];
      return [{
        model: row.model.slice(0, 32),
        name: row.name.slice(0, 48),
        kind: typeof row.kind === "string" ? row.kind.slice(0, 40) : ""
      }];
    });
  }
  function colorRows() {
    const colors = callModule("qrp-vehicles", "getColors");
    if (!Array.isArray(colors)) return [];
    return colors.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      const id = Number(row.id);
      if (!Number.isInteger(id) || typeof row.hex !== "string") return [];
      return [{ id, hex: row.hex.slice(0, 7) }];
    });
  }
  function yes(value) {
    return value === true || value === 1;
  }
  async function setAdminVehicle(player, model, add) {
    if (!adminAllowed(player) || !yes(callModule("qrp-vehicles", "knownVehicle", model))) return null;
    try {
      return await callDatabase3(add ? "addServerVehicle" : "removeServerVehicle", model);
    } catch {
      return null;
    }
  }
  async function spawnAdminVehicle(player, model, primary, secondary) {
    if (!adminAllowed(player) || !yes(callModule("qrp-vehicles", "knownVehicle", model))) return null;
    if (!yes(callModule("qrp-vehicles", "knownColor", primary)) || !yes(callModule("qrp-vehicles", "knownColor", secondary))) return null;
    const name = typeof model === "string" ? model.toLowerCase() : "";
    const added = await addedVehicles();
    if (!added.includes(name)) return null;
    return { model: name, primary: Number(primary), secondary: Number(secondary) };
  }
  async function issuedRows() {
    try {
      const rows = await callDatabase3("listIssuedVehicles");
      if (!Array.isArray(rows)) return [];
      const names = new Map(vehicleRows().map((row) => [row.model, row.name]));
      return rows.flatMap((item) => {
        if (!item || typeof item !== "object") return [];
        const row = item;
        const id = Number(row.id);
        const model = typeof row.model === "string" ? row.model : "";
        const body = Number(row.body);
        const extra = Number(row.extra);
        const netId = Number(row.netId) || 0;
        if (!Number.isInteger(id) || id <= 0 || !model) return [];
        return [{
          id,
          model,
          name: names.get(model) || model,
          body,
          extra,
          here: yes(callModule("qrp-vehicles", "parkedHere", netId, id))
        }];
      });
    } catch {
      return [];
    }
  }
  async function noteIssuedVehicle(player, model, primary, secondary, netId) {
    if (!adminAllowed(player)) return null;
    try {
      return await callDatabase3("issueVehicle", model, primary, secondary, netId);
    } catch {
      return null;
    }
  }
  async function takeIssuedVehicle(player, id) {
    if (!adminAllowed(player)) return null;
    try {
      const row = await callDatabase3("readIssuedVehicle", id);
      if (!row || typeof row !== "object") return null;
      const issued = row;
      callModule("qrp-vehicles", "takeIssued", Number(issued.netId) || 0, Number(issued.id) || 0);
      return await callDatabase3("revokeIssuedVehicle", issued.id);
    } catch {
      return null;
    }
  }
  async function setEditorRoom(player, id) {
    if (!adminAllowed(player) || callModule("qrp-interiors", "knownRoom", id) !== true) return null;
    try {
      return await callDatabase3("writeSetting", "editor-room", id);
    } catch {
      return null;
    }
  }
  function teleportSpot(player, id) {
    if (!adminAllowed(player)) return null;
    return callModule("qrp-interiors", "teleportSpot", id);
  }
  async function storedEditorPose() {
    try {
      return readEditorPose(await callDatabase3("readSetting", "editor-pose"));
    } catch {
      return readEditorPose(null);
    }
  }
  async function saveEditorPose(player, payload) {
    if (!adminAllowed(player)) return { ok: false };
    const pose = readEditorPose(payload);
    try {
      const saved2 = await callDatabase3("writeSetting", "editor-pose", JSON.stringify(pose));
      if (typeof saved2 !== "string" || !saved2) return { ok: false };
      return { ok: true, pose: readEditorPose(saved2) };
    } catch {
      return { ok: false };
    }
  }
  async function editorRoom() {
    const id = await editorId();
    const spot = callModule("qrp-interiors", "editorSpot", id);
    if (!spot || typeof spot !== "object") return null;
    return { ...spot, pose: await storedEditorPose() };
  }
  var fx3, switches, newsKey, radioKey, volumeKey;
  var init_admin = __esm({
    "resources/[qrp]/qrp-core/src/admin.ts"() {
      "use strict";
      init_editor_pose();
      init_ai();
      init_gateway();
      init_identity();
      fx3 = globalThis;
      switches = /* @__PURE__ */ new Set(["qrp-news", "qrp-radio"]);
      newsKey = "qrp-news-enabled";
      radioKey = "qrp-radio-enabled";
      volumeKey = "qrp-radio-volume";
    }
  });

  // resources/[qrp]/qrp-characters/src/hair-names.ts
  function hiddenHair(sex, drawable) {
    if (sex === 1) return false;
    if (drawable === 23) return true;
    return drawable >= 37 && drawable <= 71;
  }
  function hairName(sex, drawable) {
    const list = sex === 1 ? female : male;
    return list[drawable] ?? `\u041F\u0440\u0438\u0447\u0451\u0441\u043A\u0430 ${drawable}`;
  }
  function featureName(kind, sex, drawable) {
    if (kind === "hair") return hairName(sex, drawable);
    const title = titles[kind] ?? "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C";
    return `${title} ${drawable + 1}`;
  }
  function gtaSlot(kind, sex, drawable) {
    const model = sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01";
    const title = featureName(kind, sex, drawable);
    if (kind === "hair") {
      const list = (sex === 1 ? female : male).map((name, index) => `${index} ${name}`).join(", ");
      const detail2 = `GTA V, \u043C\u043E\u0434\u0435\u043B\u044C ${model}. \u041F\u0440\u0438\u0447\u0451\u0441\u043A\u0430 \u2014 \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442 2 (Hair), drawable ${drawable}. \u041D\u043E\u043C\u0435\u0440\u0430 \u044D\u0442\u043E\u0433\u043E \u043F\u043E\u043B\u0430: ${list}. \u0421\u0435\u0439\u0447\u0430\u0441 \u043E\u0442\u043A\u0440\u044B\u0442 \u043D\u043E\u043C\u0435\u0440 ${drawable}, \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u0435\u0433\u043E \u0438\u043C\u044F \xAB${title}\xBB. \u042D\u0442\u043E \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u0430\u044F \u0441\u0442\u0440\u0438\u0436\u043A\u0430. \u0401\u0436\u0438\u043A \u2014 \u0442\u043E\u043B\u044C\u043A\u043E \u043C\u0443\u0436\u0441\u043A\u043E\u0439 \u043D\u043E\u043C\u0435\u0440 1. \u041D\u0430\u0437\u043E\u0432\u0438 \u043E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 \u043D\u043E\u043C\u0435\u0440, \u043D\u0435 \u0441\u043E\u0441\u0435\u0434\u043D\u0438\u0439.`;
      return { sex, drawable, title, detail: detail2 };
    }
    const overlay = kind === "brow" ? "2 (Eyebrows, \u0431\u0440\u043E\u0432\u0438)" : kind === "beard" ? "1 (Facial hair, \u0431\u043E\u0440\u043E\u0434\u0430)" : "9 (Moles/Freckles, \u0440\u043E\u0434\u0438\u043D\u043A\u0438 \u0438 \u0432\u0435\u0441\u043D\u0443\u0448\u043A\u0438)";
    const detail = `GTA V, \u043C\u043E\u0434\u0435\u043B\u044C ${model}. Head overlay ${overlay}, index ${drawable}. \u0412 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u0443 \u044D\u0442\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430 \u0438\u043C\u044F \xAB${title}\xBB. \u041D\u0430 \u0444\u043E\u0442\u043E \u0438\u043C\u0435\u043D\u043D\u043E \u044D\u0442\u043E\u0442 \u0438\u043D\u0434\u0435\u043A\u0441, \u043D\u0435 \u0441\u043E\u0441\u0435\u0434\u043D\u0438\u0439.`;
    return { sex, drawable, title, detail };
  }
  var male, female, titles, namedHairCount;
  var init_hair_names = __esm({
    "resources/[qrp]/qrp-characters/src/hair-names.ts"() {
      "use strict";
      male = [
        "\u041B\u044B\u0441\u044B\u0439",
        "\u0401\u0436\u0438\u043A",
        "\u0418\u0440\u043E\u043A\u0435\u0437",
        "\u0425\u0438\u043F\u0441\u0442\u0435\u0440",
        "\u041F\u0440\u043E\u0431\u043E\u0440",
        "\u041A\u043E\u0440\u043E\u0442\u043A\u0430\u044F",
        "\u0411\u0430\u0439\u043A\u0435\u0440",
        "\u0425\u0432\u043E\u0441\u0442",
        "\u041A\u043E\u0441\u0438\u0447\u043A\u0438",
        "\u0417\u0430\u043B\u0438\u0437\u0430\u043D\u043D\u044B\u0435",
        "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0435 \u043D\u0430\u0437\u0430\u0434",
        "\u0422\u043E\u0440\u0447\u043A\u043E\u043C",
        "\u0426\u0435\u0437\u0430\u0440\u044C",
        "\u0420\u0432\u0430\u043D\u044B\u0435",
        "\u0414\u0440\u0435\u0434\u044B",
        "\u0414\u043B\u0438\u043D\u043D\u044B\u0435",
        "\u041A\u0443\u0434\u0440\u0438",
        "\u0421\u0451\u0440\u0444\u0435\u0440",
        "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u043F\u0440\u043E\u0431\u043E\u0440",
        "\u0412\u044B\u0441\u043E\u043A\u0438\u0435 \u0432\u0438\u0441\u043A\u0438",
        "\u0414\u043B\u0438\u043D\u043D\u044B\u0435 \u0437\u0430\u043B\u0438\u0437\u0430\u043D\u043D\u044B\u0435",
        "\u041C\u043E\u043B\u043E\u0434\u0451\u0436\u043D\u044B\u0435",
        "\u041C\u0430\u043B\u043B\u0435\u0442",
        "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u043A\u043E\u0441\u0438\u0447\u043A\u0438",
        "\u041F\u0430\u043B\u044C\u043C\u043E\u0432\u044B\u0435 \u043A\u043E\u0441\u0438\u0447\u043A\u0438",
        "\u041C\u043E\u043B\u043D\u0438\u044F",
        "\u0412\u0437\u0431\u0438\u0442\u044B\u0435 \u043A\u043E\u0441\u0438\u0447\u043A\u0438",
        "\u0417\u0438\u0433\u0437\u0430\u0433",
        "\u0423\u043B\u0438\u0442\u043A\u0430",
        "\u0425\u0430\u0439\u0442\u043E\u043F",
        "\u041D\u0430\u0437\u0430\u0434",
        "\u0410\u043D\u0434\u0435\u0440\u043A\u0430\u0442 \u043D\u0430\u0437\u0430\u0434",
        "\u0410\u043D\u0434\u0435\u0440\u043A\u0430\u0442 \u0432\u0431\u043E\u043A",
        "\u0418\u0440\u043E\u043A\u0435\u0437 \u0448\u0438\u043F\u0430\u043C\u0438",
        "\u041C\u043E\u0434",
        "\u0421\u043B\u043E\u0451\u043D\u044B\u0439 \u043C\u043E\u0434"
      ];
      female = [
        "\u041B\u044B\u0441\u044B\u0439",
        "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0435",
        "\u041A\u0430\u0440\u0435 \u0441\u043B\u043E\u044F\u043C\u0438",
        "\u0425\u0432\u043E\u0441\u0442\u0438\u043A\u0438",
        "\u0425\u0432\u043E\u0441\u0442",
        "\u041A\u043E\u0441\u0430-\u0438\u0440\u043E\u043A\u0435\u0437",
        "\u041A\u043E\u0441\u044B",
        "\u041A\u0430\u0440\u0435",
        "\u0418\u0440\u043E\u043A\u0435\u0437",
        "\u0424\u0440\u0430\u043D\u0446\u0443\u0437\u0441\u043A\u0438\u0439 \u043F\u0443\u0447\u043E\u043A",
        "\u0414\u043B\u0438\u043D\u043D\u043E\u0435 \u043A\u0430\u0440\u0435",
        "\u0421\u0432\u043E\u0431\u043E\u0434\u043D\u044B\u0439 \u0445\u0432\u043E\u0441\u0442",
        "\u041F\u0438\u043A\u0441\u0438",
        "\u0427\u0451\u043B\u043A\u0430",
        "\u041F\u0443\u0447\u043E\u043A",
        "\u0412\u043E\u043B\u043D\u0438\u0441\u0442\u043E\u0435 \u043A\u0430\u0440\u0435",
        "\u041F\u0438\u043D-\u0430\u043F",
        "\u041A\u043E\u0441\u044B \u0441\u0432\u0435\u0440\u0445\u0443",
        "\u041F\u0440\u044F\u043C\u044B\u0435",
        "\u0414\u043B\u0438\u043D\u043D\u044B\u0435 \u043F\u0440\u044F\u043C\u044B\u0435",
        "\u0414\u043B\u0438\u043D\u043D\u044B\u0435 \u043A\u0443\u0434\u0440\u0438",
        "\u041E\u0431\u044A\u0451\u043C\u043D\u044B\u0435",
        "\u0413\u043B\u0430\u0434\u043A\u0438\u0435",
        "\u0410\u0441\u0438\u043C\u043C\u0435\u0442\u0440\u0438\u044F",
        "\u041A\u0443\u0434\u0440\u044F\u0432\u044B\u0439 \u0431\u043E\u0431",
        "\u0414\u0432\u0430 \u043F\u0443\u0447\u043A\u0430",
        "\u041A\u043E\u0441\u0430 \u043D\u0430\u0431\u043E\u043A",
        "\u041C\u043E\u043A\u0440\u044B\u0435",
        "\u0420\u0435\u0442\u0440\u043E",
        "\u041F\u044B\u0448\u043D\u044B\u0435",
        "\u041A\u043E\u0440\u043E\u0442\u043A\u0438\u0439 \u0431\u043E\u0431",
        "\u0414\u043B\u0438\u043D\u043D\u044B\u0439 \u0445\u0432\u043E\u0441\u0442",
        "\u0420\u0430\u0441\u043F\u0443\u0449\u0435\u043D\u043D\u044B\u0435",
        "\u0412\u043E\u043B\u043D\u044B",
        "\u0417\u0430\u043B\u0438\u0437",
        "\u041A\u0430\u0440\u0435 \u0441 \u0447\u0451\u043B\u043A\u043E\u0439",
        "\u041F\u0443\u0447\u043E\u043A \u0432\u044B\u0441\u043E\u043A\u0438\u0439",
        "\u041B\u043E\u043A\u043E\u043D\u044B"
      ];
      titles = { brow: "\u0411\u0440\u043E\u0432\u0438", beard: "\u0411\u043E\u0440\u043E\u0434\u0430", freckles: "\u0412\u0435\u0441\u043D\u0443\u0448\u043A\u0438" };
      namedHairCount = { male: male.length, female: female.length };
    }
  });

  // resources/[qrp]/qrp-core/src/hairs.ts
  async function callDatabase4(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx4.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function countOf(value) {
    const count = Number(value);
    return Number.isInteger(count) ? Math.min(200, Math.max(0, count)) : 0;
  }
  function kindOf(value) {
    return typeof value === "string" && parts.includes(value) ? value : "hair";
  }
  async function cards() {
    try {
      const rows = await callDatabase4("listServerHairMeta");
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }
  async function oneHair(kind, sex, drawable) {
    try {
      const row = await callDatabase4("readServerHair", kind, sex, drawable);
      return row && typeof row === "object" ? row : null;
    } catch {
      return null;
    }
  }
  function catalogRows(counts) {
    const row = counts && typeof counts === "object" ? counts : {};
    const plan = [
      ["hair", countOf(row.hairMale), countOf(row.hairFemale)],
      ["brow", countOf(row.browMale), countOf(row.browFemale)],
      ["beard", countOf(row.beardMale), countOf(row.beardFemale)],
      ["freckles", countOf(row.frecklesMale), countOf(row.frecklesFemale)]
    ];
    const list = [];
    for (const [kind, male2, female2] of plan) {
      for (const sex of [0, 1]) {
        const count = sex === 1 ? female2 : male2;
        for (let drawable = 0; drawable < count; drawable += 1) {
          if (kind === "hair" && hiddenHair(sex, drawable)) continue;
          list.push({ kind, sex, drawable, name: featureName(kind, sex, drawable) });
        }
      }
    }
    return list;
  }
  function baselineHairCounts() {
    return {
      hairMale: namedHairCount.male,
      hairFemale: namedHairCount.female,
      browMale: 34,
      browFemale: 34,
      beardMale: 29,
      beardFemale: 0,
      frecklesMale: 0,
      frecklesFemale: 0
    };
  }
  async function syncHairCatalog(counts) {
    const list = catalogRows(counts);
    if (!list.length) return 0;
    try {
      return Number(await callDatabase4("saveHairCatalog", list)) || 0;
    } catch {
      return 0;
    }
  }
  async function rememberAiNames(rows) {
    try {
      if (await callDatabase4("readSetting", backfillKey) === "1") return;
      for (const row of rows) {
        if (row.ai || !row.raw) continue;
        const builtin = featureName(row.kind, row.sex, row.drawable);
        if (row.name === builtin && row.raw === row.name) continue;
        await callDatabase4("saveHairName", row.kind, row.sex, row.drawable, row.name, true);
        row.ai = true;
      }
      await callDatabase4("writeSetting", backfillKey, "1");
    } catch {
      return;
    }
  }
  async function hairBook(player, counts) {
    if (!adminAllowed(player)) return null;
    await syncHairCatalog(counts);
    const row = counts && typeof counts === "object" ? counts : {};
    const rows = await cards();
    await rememberAiNames(rows);
    const book = [];
    const plan = [
      ["hair", countOf(row.hairMale), countOf(row.hairFemale)],
      ["brow", countOf(row.browMale), countOf(row.browFemale)],
      ["beard", countOf(row.beardMale), countOf(row.beardFemale)],
      ["freckles", countOf(row.frecklesMale), countOf(row.frecklesFemale)]
    ];
    for (const [kind, male2, female2] of plan) {
      for (const sex of [0, 1]) {
        const count = sex === 1 ? female2 : male2;
        for (let drawable = 0; drawable < count; drawable += 1) {
          if (kind === "hair" && hiddenHair(sex, drawable)) continue;
          const saved2 = rows.find((item) => item.kind === kind && item.sex === sex && item.drawable === drawable);
          book.push({
            kind,
            sex,
            drawable,
            name: saved2?.name || featureName(kind, sex, drawable),
            ai: saved2?.ai === true && Boolean(saved2.name),
            added: kind === "hair" && drawable === 0 ? false : saved2?.added === true,
            enabled: kind === "hair" && drawable === 0 ? false : saved2?.enabled === true,
            image: "",
            shot: saved2?.shot === true
          });
        }
      }
    }
    return { rows: book };
  }
  async function saveHairShot(player, kind, sex, drawable, image) {
    if (!adminAllowed(player)) return null;
    try {
      return await callDatabase4("saveHairImage", kindOf(kind), sex, drawable, image);
    } catch {
      return null;
    }
  }
  async function saveHairUse(player, kind, sex, drawable, added, enabled) {
    if (!adminAllowed(player)) return null;
    try {
      const part = kindOf(kind);
      if (part === "hair" && Number(drawable) === 0) return await callDatabase4("saveHairFlags", part, sex, 0, false, false);
      return await callDatabase4("saveHairFlags", part, sex, drawable, added, enabled);
    } catch {
      return null;
    }
  }
  function foldName(value) {
    return value.trim().toLocaleLowerCase("ru");
  }
  function numberCode(drawable, blocked) {
    let code = drawable;
    while (blocked.has(String(code))) code += 1;
    return String(code);
  }
  async function nameHair(player, payload) {
    if (!adminAllowed(player)) return { ok: false, error: "\u041D\u0435\u0442 \u0434\u043E\u0441\u0442\u0443\u043F\u0430" };
    const row = payload && typeof payload === "object" ? payload : {};
    if (typeof row.kind !== "string" || !parts.includes(row.kind)) return { ok: false, error: "\u041D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D \u0441\u0442\u0438\u043B\u044C" };
    const kind = row.kind;
    const sex = row.sex === 1 ? 1 : 0;
    const drawable = Number(row.drawable);
    if (!Number.isInteger(drawable)) return { ok: false, error: "\u041D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D \u0441\u0442\u0438\u043B\u044C" };
    if (row.style === "edit") {
      if (typeof row.name !== "string" || !row.name.trim()) return { ok: false, error: "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435" };
      try {
        const written = await callDatabase4("saveHairName", kind, sex, drawable, row.name, false);
        return written ?? { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
      } catch {
        return { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
      }
    }
    if (row.style === "ideas") {
      const saved3 = await oneHair(kind, sex, drawable);
      if (!saved3?.image.startsWith("data:image/")) return { ok: false, error: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0441\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u0441\u043D\u0438\u043C\u043E\u043A" };
      const book2 = await cards();
      const taken = book2.flatMap((item) => item.name.trim() ? [item.name.trim()] : []);
      const names = await askAiNames(player, saved3.image, kind, taken, gtaSlot(kind, sex, drawable));
      const used = new Set(taken.map((item) => foldName(item)));
      const fresh = names.filter((item) => !used.has(foldName(item)));
      return fresh.length ? { ok: true, names: fresh } : { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u044B" };
    }
    if (row.style === "pick") {
      if (typeof row.name !== "string" || !row.name.trim()) return { ok: false, error: "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435" };
      const book2 = await cards();
      const wanted2 = foldName(row.name);
      if (book2.some((item) => !(item.kind === kind && item.sex === sex && item.drawable === drawable) && foldName(item.name) === wanted2)) {
        return { ok: false, error: "\u0422\u0430\u043A\u043E\u0435 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0443\u0436\u0435 \u0435\u0441\u0442\u044C" };
      }
      try {
        const written = await callDatabase4("saveHairName", kind, sex, drawable, row.name, true);
        return written ?? { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
      } catch {
        return { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
      }
    }
    if (row.style !== "ai") return { ok: false, error: "\u041D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D \u0441\u0442\u0438\u043B\u044C" };
    const saved2 = await oneHair(kind, sex, drawable);
    if (!saved2?.image.startsWith("data:image/")) return { ok: false, error: "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0441\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u0441\u043D\u0438\u043C\u043E\u043A" };
    const named = await askAiName(player, saved2.image, kind, [], gtaSlot(kind, sex, drawable));
    if (!named) return { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" };
    const book = await cards();
    const wanted = foldName(named);
    const holders = book.filter((item) => item.kind === kind && !(item.sex === sex && item.drawable === drawable) && foldName(item.name) === wanted);
    const blocked = new Set(book.flatMap((item) => {
      if (!item.name || holders.includes(item)) return [];
      return [foldName(item.name)];
    }));
    blocked.add(wanted);
    const moved = [];
    try {
      for (const holder of holders) {
        const code = numberCode(holder.drawable, blocked);
        blocked.add(code);
        const shifted = await callDatabase4("saveHairName", holder.kind, holder.sex, holder.drawable, code, false);
        if (!shifted || typeof shifted !== "object") continue;
        const row2 = shifted;
        moved.push({ kind: row2.kind, sex: row2.sex, drawable: row2.drawable, name: row2.name, ai: false });
      }
      const written = await callDatabase4("saveHairName", kind, sex, drawable, named, true);
      if (!written || typeof written !== "object") return { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
      return { ...written, moved };
    } catch {
      return { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C" };
    }
  }
  function axis2(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    return Math.min(5, Math.max(-5, Math.round(number * 100) / 100));
  }
  function facing(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return null;
    let next = Math.round(number) % 360;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    return next;
  }
  function spotName(value) {
    if (typeof value !== "string") return "";
    const text2 = value.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ");
    return text2.length > 0 && text2.length <= 24 ? text2 : "";
  }
  function spotId(value) {
    return typeof value === "string" && /^[a-z0-9]{6,16}$/.test(value) ? value : "";
  }
  function readSpot(value) {
    if (!value || typeof value !== "object") return null;
    const row = value;
    const x = axis2(row.x);
    const y = axis2(row.y);
    const z = axis2(row.z);
    const h = facing(row.h);
    const roomX = axis2(row.roomX);
    const roomY = axis2(row.roomY);
    const roomZ = axis2(row.roomZ);
    const name = spotName(row.name);
    const id = spotId(row.id) || `s${Date.now().toString(36)}`;
    if (x === null || y === null || z === null || h === null || roomX === null || roomY === null || roomZ === null || !name || !spotId(id)) return null;
    return { id, name, x, y, z, h, roomX, roomY, roomZ };
  }
  async function loadSpots() {
    try {
      const raw = await callDatabase4("readSetting", spotKey);
      const parsed = typeof raw === "string" && raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.flatMap((item) => {
        const spot = readSpot(item);
        return spot ? [spot] : [];
      }).slice(0, 12);
    } catch {
      return [];
    }
  }
  async function boothSpots(player, payload) {
    if (!adminAllowed(player)) return { spots: [] };
    const current = await loadSpots();
    const row = payload && typeof payload === "object" ? payload : {};
    if (row.op !== "save" && row.op !== "drop") return { spots: current };
    const name = spotName(row.name);
    const incoming = row.spot && typeof row.spot === "object" ? { ...row.spot, name } : null;
    let next = current;
    if (row.op === "save") {
      const spot = readSpot(incoming);
      if (!spot) return { spots: current };
      const same = current.find((item) => item.name === spot.name);
      const saved2 = same ? { ...spot, id: same.id } : spot;
      next = same ? current.map((item) => item.id === same.id ? saved2 : item) : [...current, saved2].slice(0, 12);
      if (!same && current.length >= 12) return { spots: current };
    } else {
      const id = spotId(row.id);
      if (!id) return { spots: current };
      next = current.filter((item) => item.id !== id);
    }
    try {
      await callDatabase4("writeSetting", spotKey, JSON.stringify(next));
    } catch {
      return { spots: current };
    }
    return { spots: next };
  }
  async function nextHairShot(player, kind, sex, after) {
    if (!adminAllowed(player)) return null;
    try {
      return await callDatabase4("nextHairImage", kind, sex, after);
    } catch {
      return null;
    }
  }
  async function enabledHairs() {
    try {
      const rows = await callDatabase4("listEnabledHairImages");
      return Array.isArray(rows) ? rows : [];
    } catch {
      return [];
    }
  }
  var fx4, parts, backfillKey, spotKey;
  var init_hairs = __esm({
    "resources/[qrp]/qrp-core/src/hairs.ts"() {
      "use strict";
      init_hair_names();
      init_admin();
      init_ai();
      fx4 = globalThis;
      parts = ["hair", "brow", "beard", "freckles"];
      backfillKey = "hair-ai-backfill";
      spotKey = "qrp-booth-spots";
    }
  });

  // resources/[qrp]/qrp-core/src/sync.ts
  async function callDatabase5(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx5.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function wait2(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function publishCatalogs() {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      if (GetResourceState("qrp-database") === "started" && GetResourceState("qrp-items") === "started") {
        const ready = fx5.exports["qrp-database"]?.isReady;
        if (typeof ready === "function" && ready() === true) {
          await syncItemCatalog();
          await syncHairCatalog(baselineHairCounts());
          return;
        }
      }
      await wait2(500);
    }
  }
  async function syncItemCatalog() {
    if (GetResourceState("qrp-items") !== "started") return 0;
    const read = fx5.exports["qrp-items"]?.getCatalog;
    const catalog = typeof read === "function" ? read() : null;
    if (!Array.isArray(catalog) || !catalog.length) return 0;
    try {
      return Number(await callDatabase5("saveItemCatalog", catalog)) || 0;
    } catch {
      return 0;
    }
  }
  var fx5;
  var init_sync = __esm({
    "resources/[qrp]/qrp-core/src/sync.ts"() {
      "use strict";
      init_hairs();
      fx5 = globalThis;
    }
  });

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

  // resources/[qrp]/qrp-core/src/ui.ts
  function playerSource() {
    const value = globalThis.source;
    const player = Number(value);
    return Number.isInteger(player) && player > 0 ? player : 0;
  }
  async function callDatabase6(method, ...args) {
    if (GetResourceState("qrp-database") !== "started") return null;
    const fn = fx6.exports["qrp-database"]?.[method];
    if (typeof fn !== "function") return null;
    return fn(...args);
  }
  function saved(value) {
    if (!value || typeof value !== "object") return fallback;
    const row = value;
    const size = readScreen(row.width, row.height);
    return {
      bias: clampBias(row.bias),
      width: size.width,
      height: size.height,
      found: row.found === true
    };
  }
  async function preference(player) {
    const identity = readIdentity(player);
    if (!identity) return fallback;
    try {
      return saved(await callDatabase6("readUi", identity.license));
    } catch {
      return fallback;
    }
  }
  function tell(player, bias) {
    emitNet("qrp-core:ui", player, { bias });
  }
  async function rememberUi(player, payload) {
    const identity = readIdentity(player);
    const row = payload && typeof payload === "object" ? payload : {};
    if (!identity) return fallback;
    try {
      const next = saved(await callDatabase6("syncUi", identity.license, row.width, row.height));
      if (next.found) tell(player, next.bias);
      return next;
    } catch {
      return fallback;
    }
  }
  async function pushUi(player, payload) {
    const identity = readIdentity(player);
    const row = payload && typeof payload === "object" ? payload : {};
    if (!identity) return { ...fallback, ok: false };
    try {
      const next = saved(await callDatabase6("writeUiBias", identity.license, row.bias, row.width, row.height));
      if (!next.found) return { ...next, ok: false };
      tell(player, next.bias);
      return { ...next, ok: true };
    } catch {
      return { ...fallback, ok: false };
    }
  }
  async function menuView(player) {
    const ui = await preference(player);
    const character = activeCharacter(player);
    return {
      ok: true,
      admin: adminAllowed(player) === true,
      bias: ui.bias,
      width: ui.width,
      height: ui.height,
      online: playingCount(),
      character: character ? {
        name: character.name,
        surname: character.surname,
        level: character.level,
        cash: character.cash,
        bank: character.bank
      } : null
    };
  }
  function registerUi() {
    onNet("qrp-core:ui-sync", (payload) => {
      const player = playerSource();
      if (!player) return;
      void rememberUi(player, payload);
    });
  }
  var fx6, fallback;
  var init_ui = __esm({
    "resources/[qrp]/qrp-core/src/ui.ts"() {
      "use strict";
      init_admin();
      init_gateway();
      init_identity();
      init_ui_scale();
      fx6 = globalThis;
      fallback = { bias: 1, width: 0, height: 0, found: false };
    }
  });

  // resources/[qrp]/qrp-core/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-core/src/server.ts"() {
      init_module();
      init_module2();
      init_module3();
      init_module6();
      init_module7();
      init_module8();
      init_module9();
      init_module10();
      init_module11();
      init_admin();
      init_ai();
      init_hairs();
      init_sync();
      init_gateway();
      init_ui();
      var fx7 = globalThis;
      function playerSource2() {
        const value = globalThis.source;
        const player = Number(value);
        return Number.isInteger(player) && player > 0 ? player : 0;
      }
      if (typeof fx7.exports === "function") {
        fx7.exports("getLoading", () => loadingPayload());
        fx7.exports("getLogin", (player) => loginPayload(Number(player), false));
        fx7.exports("saveLogin", (player) => loginPayload(Number(player), true));
        fx7.exports("createCharacter", (player, look) => createPlayerCharacter(Number(player), look));
        fx7.exports("chooseCharacter", (player, id) => choosePlayerCharacter(Number(player), id));
        fx7.exports("getCharacter", (player) => activeCharacter(Number(player)));
        fx7.exports("updateCharacter", (player, id, look) => updatePlayerCharacter(Number(player), id, look));
        fx7.exports("reviseCharacter", (player) => revisePlayerCharacter(Number(player)));
        fx7.exports("getAdmin", (player) => adminPayload(Number(player)));
        fx7.exports("setAdminSwitch", (player, moduleId, enabled) => setAdminSwitch(Number(player), moduleId, enabled));
        fx7.exports("setAdminVolume", (player, value) => setAdminVolume(Number(player), value));
        fx7.exports("setAdminSlots", (player, value) => setAdminSlots(Number(player), value));
        fx7.exports("setAdminItem", (player, id, add) => setAdminItem(Number(player), id, add === true));
        fx7.exports("setAdminVehicle", (player, model, add) => setAdminVehicle(Number(player), model, add === true));
        fx7.exports("spawnAdminVehicle", (player, model, primary, secondary) => spawnAdminVehicle(Number(player), model, primary, secondary));
        fx7.exports("noteIssuedVehicle", (player, model, primary, secondary, netId) => noteIssuedVehicle(Number(player), model, primary, secondary, netId));
        fx7.exports("takeIssuedVehicle", (player, id) => takeIssuedVehicle(Number(player), id));
        fx7.exports("setEditorRoom", (player, id) => setEditorRoom(Number(player), id));
        fx7.exports("teleportSpot", (player, id) => teleportSpot(Number(player), id));
        fx7.exports("editorRoom", () => editorRoom());
        fx7.exports("saveEditorPose", (player, payload) => saveEditorPose(Number(player), payload));
        fx7.exports("hairBook", (player, counts) => hairBook(Number(player), counts));
        fx7.exports("nextHairShot", (player, kind, sex, after) => nextHairShot(Number(player), kind, sex, after));
        fx7.exports("saveHairShot", (player, kind, sex, drawable, image) => saveHairShot(Number(player), kind, sex, drawable, image));
        fx7.exports("saveHairUse", (player, kind, sex, drawable, added, enabled) => saveHairUse(Number(player), kind, sex, drawable, added, enabled));
        fx7.exports("enabledHairs", () => enabledHairs());
        fx7.exports("loadAiModels", (player, payload) => loadAiModels(Number(player), payload));
        fx7.exports("chooseAiModel", (player, model) => chooseAiModel(Number(player), model));
        fx7.exports("nameHair", (player, payload) => nameHair(Number(player), payload));
        fx7.exports("boothSpots", (player, payload) => boothSpots(Number(player), payload));
        fx7.exports("askAiFace", (player, image) => askAiFace(Number(player), image));
        fx7.exports("askAiSex", (player, sex, wish) => askAiSex(Number(player), sex, wish));
        fx7.exports("isAdmin", (player) => adminAllowed(Number(player)));
        fx7.exports("menuView", (player) => menuView(Number(player)));
        fx7.exports("setUiBias", (player, payload) => pushUi(Number(player), payload));
        fx7.exports("syncHairCatalog", (counts) => syncHairCatalog(counts));
      }
      registerUi();
      void publishCatalogs().then(() => restoreModuleSettings());
      on("onResourceStart", (resourceName) => {
        if (resourceName !== "qrp-news" && resourceName !== "qrp-radio" && resourceName !== "qrp-database") return;
        void restoreModuleSettings();
      });
      on("playerDropped", () => {
        forgetPlayer(playerSource2());
      });
      on("onResourceStop", (resourceName) => {
        const watched = resourceName === qrpAuth.id || resourceName === qrpCharacters.id || resourceName === qrpAdmin.id || resourceName === qrpMenu.id || resourceName === qrpItems.id || resourceName === qrpInteriors.id || resourceName === qrpAi.id || resourceName === qrpCommands.id || resourceName === qrpVehicles.id;
        const name = watched ? resourceName : "";
        if (!name || name === qrpAuth.id && qrpAuth.disableable) return;
        setTimeout(() => {
          if (GetResourceState(name) !== "started") StartResource(name);
        }, 200);
      });
    }
  });
  require_server();
})();
