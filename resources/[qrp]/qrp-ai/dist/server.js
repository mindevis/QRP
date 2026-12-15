"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-characters/src/face.ts
  function clamp(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }
  function field(row, keys) {
    return keys.map((key) => row[key]).find((value) => value != null);
  }
  function parentId(value, ids, names, fallback) {
    if (typeof value === "string") {
      const text = value.trim().toLowerCase();
      const named = names.findIndex((name) => text.includes(name.toLowerCase()));
      if (named >= 0) return ids[named];
    }
    const number = Number(value);
    if (ids.includes(number)) return number;
    if (Number.isInteger(number) && number >= 0 && number < ids.length) return ids[number];
    return fallback;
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
    const male = readFace(row.male ?? row.\u043C\u0443\u0436\u0447\u0438\u043D\u0430 ?? list[0]);
    const female = readFace(row.female ?? row.\u0436\u0435\u043D\u0449\u0438\u043D\u0430 ?? list[1]);
    if (!male && !female) return null;
    return { male: male ?? shiftFace(female), female: female ?? shiftFace(male) };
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

  // resources/[qrp]/qrp-ai/src/module.ts
  var qrpAi;
  var init_module = __esm({
    "resources/[qrp]/qrp-ai/src/module.ts"() {
      "use strict";
      qrpAi = {
        id: "qrp-ai",
        disableable: false,
        enabled: true
      };
    }
  });

  // resources/[qrp]/qrp-ai/src/server.ts
  var require_server = __commonJS({
    "resources/[qrp]/qrp-ai/src/server.ts"() {
      init_face();
      init_module();
      var pendingHttp = /* @__PURE__ */ new Map();
      on("__cfx_internal:httpResponse", (token, status, body) => {
        const done = pendingHttp.get(String(token));
        if (!done) return;
        pendingHttp.delete(String(token));
        done(Number(status) || 0, typeof body === "string" ? body.slice(0, 1e6) : "");
      });
      function requestHttp(url, method, data, token, wait = 8e3) {
        const send = globalThis.PerformHttpRequestInternalEx;
        if (typeof send !== "function") return Promise.resolve({ status: 0, body: "" });
        const headers = {};
        if (token) headers.Authorization = `Bearer ${token}`;
        if (method !== "GET") headers["Content-Type"] = "application/json";
        let id = -1;
        try {
          id = Number(send({ url, method, data, headers, followLocation: true }));
        } catch {
          return Promise.resolve({ status: 0, body: "" });
        }
        if (!Number.isInteger(id) || id < 0) return Promise.resolve({ status: 0, body: "" });
        return new Promise((resolve) => {
          const key = String(id);
          const timer = setTimeout(() => {
            pendingHttp.delete(key);
            resolve({ status: 0, body: "" });
          }, wait);
          pendingHttp.set(key, (status, body) => {
            clearTimeout(timer);
            resolve({ status, body });
          });
        });
      }
      var fx = globalThis;
      var subjects = {
        hair: "\u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0438",
        brow: "\u0431\u0440\u043E\u0432\u0435\u0439",
        beard: "\u0431\u043E\u0440\u043E\u0434\u044B",
        freckles: "\u0432\u0435\u0441\u043D\u0443\u0448\u0435\u043A"
      };
      function originOf(base) {
        const match = /^(https?:\/\/[^/]+)/i.exec(base);
        return match?.[1] ?? "";
      }
      function v1(base, path) {
        const root = base.replace(/\/+$/, "");
        return `${root.endsWith("/v1") ? root : `${root}/v1`}${path}`;
      }
      function readJson(body) {
        try {
          return JSON.parse(body);
        } catch {
          return null;
        }
      }
      function modelIds(body) {
        const parsed = readJson(body);
        const row = parsed && typeof parsed === "object" ? parsed : {};
        const lists = [row.data, row.models].filter(Array.isArray);
        const ids = lists.flat().flatMap((item) => {
          if (typeof item === "string") return item.trim() && item.length <= 120 && !/\s/.test(item) ? [item.trim()] : [];
          if (!item || typeof item !== "object") return [];
          const id = item.id ?? item.name;
          return typeof id === "string" && id.trim() && id.length <= 120 && !/\s/.test(id) ? [id.trim()] : [];
        });
        return [...new Set(ids)].slice(0, 80);
      }
      function messageText(value) {
        if (typeof value === "string") return value;
        if (!Array.isArray(value)) return "";
        return value.map((part) => {
          if (typeof part === "string") return part;
          if (part && typeof part === "object" && typeof part.text === "string") return part.text;
          return "";
        }).join(" ");
      }
      function replyText(body) {
        const parsed = readJson(body);
        if (!parsed || typeof parsed !== "object") return "";
        const row = parsed;
        const choice = Array.isArray(row.choices) ? row.choices[0] : null;
        const message = choice && typeof choice === "object" ? choice.message : row.message;
        if (!message || typeof message !== "object") return "";
        const record = message;
        return messageText(record.content).trim() || messageText(record.reasoning_content);
      }
      function chatBody(model, temperature, maxTokens, content) {
        return JSON.stringify({
          model,
          temperature,
          max_tokens: maxTokens,
          chat_template_kwargs: { enable_thinking: false },
          messages: [{ role: "user", content }]
        });
      }
      function cleanName(value) {
        const line = value.replace(/[*_`#]/g, " ").split("\n").map((item) => item.trim()).find(Boolean) ?? "";
        const name = line.replace(/^["«]+|["».!]+$/g, "").replace(/\s+/g, " ").trim();
        if (name.length < 2 || name.length > 40) return "";
        if (name.split(" ").length > 6) return "";
        if (/https?:/i.test(name)) return "";
        return name.charAt(0).toLocaleUpperCase("ru") + name.slice(1);
      }
      var givenNames = /* @__PURE__ */ new Set(["\u0438\u0432\u0430\u043D", "\u043F\u0451\u0442\u0440", "\u043F\u0435\u0442\u0440", "\u0441\u0435\u0440\u0433\u0435\u0439", "\u0430\u043D\u0434\u0440\u0435\u0439", "\u0430\u043B\u0435\u043A\u0441\u0435\u0439", "\u0434\u043C\u0438\u0442\u0440\u0438\u0439", "\u043D\u0438\u043A\u043E\u043B\u0430\u0439", "\u043C\u0438\u0445\u0430\u0438\u043B", "\u043C\u0430\u043A\u0441\u0438\u043C", "\u0430\u0440\u0442\u0451\u043C", "\u0430\u0440\u0442\u0435\u043C", "\u0430\u043D\u043D\u0430", "\u043C\u0430\u0440\u0438\u044F", "\u043E\u043B\u044C\u0433\u0430", "\u0435\u043B\u0435\u043D\u0430", "\u043D\u0430\u0442\u0430\u043B\u044C\u044F", "\u0435\u043A\u0430\u0442\u0435\u0440\u0438\u043D\u0430", "\u0441\u0430\u0448\u0430", "\u0436\u0435\u043D\u044F"]);
      var hairJunk = /* @__PURE__ */ new Set(["\u043A\u0430\u0441\u043A\u0430", "\u0448\u0430\u043F\u043A\u0430", "\u0448\u043B\u0435\u043C", "\u043A\u0435\u043F\u043A\u0430", "\u043C\u0430\u0441\u043A\u0430", "\u043B\u0438\u0446\u043E", "\u0433\u043E\u043B\u043E\u0432\u0430", "\u043F\u0430\u0440\u0435\u043D\u044C", "\u0434\u0435\u0432\u0443\u0448\u043A\u0430", "\u043C\u0443\u0436\u0447\u0438\u043D\u0430", "\u0436\u0435\u043D\u0449\u0438\u043D\u0430", "\u0447\u0435\u043B\u043E\u0432\u0435\u043A", "\u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436", "\u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0430", "\u043F\u0440\u0438\u0447\u0435\u0441\u043A\u0430", "\u0441\u0442\u0440\u0438\u0436\u043A\u0430", "\u0432\u043E\u043B\u043E\u0441\u044B", "\u043C\u043E\u043A\u0440\u044B\u0439", "\u043A\u043E\u0440\u043E\u0442\u043A\u0438\u0439", "\u0434\u043B\u0438\u043D\u043D\u044B\u0439"]);
      function avoidLine(taken) {
        const names = Array.isArray(taken) ? taken.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []).slice(0, 80) : [];
        return names.length ? ` \u042D\u0442\u0438 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u0443\u0436\u0435 \u0435\u0441\u0442\u044C, \u043D\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u044F\u0439 \u0438\u0445: ${names.join(", ")}.` : "";
      }
      function readSlot(value) {
        if (!value || typeof value !== "object") return null;
        const row = value;
        const drawable = Number(row.drawable);
        if (!Number.isInteger(drawable) || drawable < 0) return null;
        return {
          sex: row.sex === 1 ? 1 : 0,
          drawable,
          title: typeof row.title === "string" ? row.title : "",
          detail: typeof row.detail === "string" ? row.detail : ""
        };
      }
      function promptFor(kind, taken, reject = "", detail = "") {
        const job = {
          hair: "\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438 \u0438\u043C\u044F \u044D\u0442\u043E\u0439 \u0440\u0430\u0437\u043D\u043E\u0432\u0438\u0434\u043D\u043E\u0441\u0442\u0438 \u0438\u043B\u0438 \u0443\u0442\u043E\u0447\u043D\u0438 \u0435\u0433\u043E \u043D\u0430 \u043E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430, \u0435\u0441\u043B\u0438 \u0444\u043E\u0440\u043C\u0430 \u043D\u0430 \u0441\u043D\u0438\u043C\u043A\u0435 \u0442\u043E\u0447\u043D\u0435\u0435. \u041D\u0435\u043B\u044C\u0437\u044F \u0438\u043C\u044F \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430, \u043F\u0440\u0435\u0434\u043C\u0435\u0442 \u0438 \u043E\u0431\u0440\u044B\u0432\u043E\u043A \u0432\u0440\u043E\u0434\u0435 \xAB\u043C\u043E\u043A\u0440\u044B\u0439\xBB.",
          brow: "\u041D\u0430\u0437\u043E\u0432\u0438 \u0444\u043E\u0440\u043C\u0443 \u0431\u0440\u043E\u0432\u0435\u0439 \u044D\u0442\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430: \u0434\u0443\u0433\u0430, \u0442\u043E\u043B\u0449\u0438\u043D\u0430, \u0434\u043B\u0438\u043D\u0430. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430. \u0420\u0430\u0437\u043D\u044B\u0435 \u0438\u043D\u0434\u0435\u043A\u0441\u044B \u043D\u0430\u0437\u044B\u0432\u0430\u0439 \u043F\u043E-\u0440\u0430\u0437\u043D\u043E\u043C\u0443: \u0422\u043E\u043D\u043A\u0438\u0435 \u0434\u0443\u0433\u0438, \u041F\u0440\u044F\u043C\u044B\u0435, \u0413\u0443\u0441\u0442\u044B\u0435, \u0414\u043E\u043C\u0438\u043A\u043E\u043C.",
          beard: "\u041D\u0430\u0437\u043E\u0432\u0438 \u0444\u043E\u0440\u043C\u0443 \u0431\u043E\u0440\u043E\u0434\u044B \u044D\u0442\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430. \u0420\u0430\u0437\u043D\u044B\u0435 \u0438\u043D\u0434\u0435\u043A\u0441\u044B \u043D\u0430\u0437\u044B\u0432\u0430\u0439 \u043F\u043E-\u0440\u0430\u0437\u043D\u043E\u043C\u0443: \u0429\u0435\u0442\u0438\u043D\u0430, \u042D\u0441\u043F\u0430\u043D\u044C\u043E\u043B\u043A\u0430, \u0411\u0430\u043A\u0435\u043D\u0431\u0430\u0440\u0434\u044B, \u041A\u0440\u0443\u0433\u043B\u0430\u044F.",
          freckles: "\u041D\u0430\u0437\u043E\u0432\u0438 \u0440\u0438\u0441\u0443\u043D\u043E\u043A \u0432\u0435\u0441\u043D\u0443\u0448\u0435\u043A \u044D\u0442\u043E\u0433\u043E \u0438\u043D\u0434\u0435\u043A\u0441\u0430. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430. \u0420\u0430\u0437\u043D\u044B\u0435 \u0438\u043D\u0434\u0435\u043A\u0441\u044B \u043D\u0430\u0437\u044B\u0432\u0430\u0439 \u043F\u043E-\u0440\u0430\u0437\u043D\u043E\u043C\u0443: \u041F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0446\u0430, \u0429\u0451\u043A\u0438, \u0420\u043E\u0441\u0441\u044B\u043F\u044C."
        };
        const again = reject ? ` \u041E\u0442\u0432\u0435\u0442 \xAB${reject}\xBB \u043D\u0435 \u043F\u043E\u0434\u0445\u043E\u0434\u0438\u0442: \u044D\u0442\u043E \u043D\u0435 \u0438\u043C\u044F \u043E\u0442\u043A\u0440\u044B\u0442\u043E\u0433\u043E \u043D\u043E\u043C\u0435\u0440\u0430.` : "";
        return `${detail} ${job[kind] ?? job.hair}${again} \u041F\u0435\u0440\u0432\u0430\u044F \u0431\u0443\u043A\u0432\u0430 \u0437\u0430\u0433\u043B\u0430\u0432\u043D\u0430\u044F. \u041E\u0442\u0432\u0435\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435\u043C.${avoidLine(taken)}`;
      }
      function nameFits(kind, name, slot) {
        const fold = name.trim().toLocaleLowerCase("ru");
        if (!/[а-яё]/i.test(fold) || givenNames.has(fold) || /^\d+$/.test(fold)) return false;
        if (kind === "hair" && (hairJunk.has(fold) || !fold.includes(" ") && /(?:ый|ий|ой)$/i.test(fold))) return false;
        if (kind === "hair" && fold === "\u0451\u0436\u0438\u043A" && !(slot?.sex === 0 && slot.drawable === 1)) return false;
        if (kind === "hair" && fold === "\u043B\u044B\u0441\u044B\u0439" && slot?.drawable !== 0) return false;
        return true;
      }
      function modelError(status) {
        if (status === 401 || status === 403) return "\u0422\u043E\u043A\u0435\u043D \u043D\u0435 \u043F\u043E\u0434\u043E\u0448\u0451\u043B";
        if (status === 0) return "\u0410\u0434\u0440\u0435\u0441 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B";
        return "\u041F\u043E \u044D\u0442\u043E\u043C\u0443 \u0430\u0434\u0440\u0435\u0441\u0443 \u043D\u0435\u0442 \u0441\u043F\u0438\u0441\u043A\u0430 \u043C\u043E\u0434\u0435\u043B\u0435\u0439";
      }
      async function listModels(base, token) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        if (!address || !secret) return { models: [], error: "\u041D\u0443\u0436\u043D\u044B \u0430\u0434\u0440\u0435\u0441 \u0438 \u0442\u043E\u043A\u0435\u043D" };
        const openai = await requestHttp(v1(address, "/models"), "GET", "", secret);
        const fromOpenAi = modelIds(openai.body);
        if (fromOpenAi.length) return { models: fromOpenAi, error: "" };
        if (openai.status === 401 || openai.status === 403) return { models: [], error: modelError(openai.status) };
        const origin = originOf(address);
        if (!origin) return { models: [], error: modelError(openai.status) };
        const ollama = await requestHttp(`${origin}/api/tags`, "GET", "", secret);
        const local = modelIds(ollama.body);
        if (local.length) return { models: local, error: "" };
        return { models: [], error: modelError(openai.status || ollama.status) };
      }
      async function readName(address, secret, chosen, picture, part, taken, reject, detail) {
        const text = promptFor(part, taken, reject, detail);
        const body = chatBody(chosen, 0.2, 40, [
          { type: "text", text },
          { type: "image_url", image_url: { url: picture } }
        ]);
        const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret);
        const named = cleanName(replyText(openai.body));
        if (named) return named;
        const origin = originOf(address);
        if (!origin) return "";
        const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
        const local = JSON.stringify({
          model: chosen,
          stream: false,
          messages: [{ role: "user", content: text, images: [raw] }]
        });
        const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret);
        return cleanName(replyText(ollama.body));
      }
      function ideaList(text, part, taken, slot) {
        const clean = text.replace(/```(?:json)?/gi, "");
        const start = clean.indexOf("[");
        const end = clean.lastIndexOf("]");
        const parsed = start >= 0 && end > start ? readJson(clean.slice(start, end + 1)) : null;
        const rows = Array.isArray(parsed) ? parsed : clean.split(/[\n,]/);
        const names = [];
        const seen = new Set(taken);
        for (const item of rows) {
          const name = cleanName(typeof item === "string" ? item.replace(/^[\s\d.]+/, "") : "");
          if (!name || !nameFits(part, name, slot)) continue;
          const fold = name.trim().toLocaleLowerCase("ru");
          if (seen.has(fold)) continue;
          seen.add(fold);
          names.push(name);
          if (names.length >= 5) break;
        }
        return names;
      }
      function ideasPrompt(kind, taken, detail) {
        const job = {
          hair: "\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u0440\u0438\u0434\u0443\u043C\u0430\u0439 \u043F\u044F\u0442\u044C \u0440\u0430\u0437\u043D\u044B\u0445 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0439 \u044D\u0442\u043E\u0439 \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0438. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430, \u043D\u0435 \u0438\u043C\u044F \u0447\u0435\u043B\u043E\u0432\u0435\u043A\u0430 \u0438 \u043D\u0435 \u043F\u0440\u0435\u0434\u043C\u0435\u0442.",
          brow: "\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u0440\u0438\u0434\u0443\u043C\u0430\u0439 \u043F\u044F\u0442\u044C \u0440\u0430\u0437\u043D\u044B\u0445 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0439 \u044D\u0442\u043E\u0439 \u0444\u043E\u0440\u043C\u044B \u0431\u0440\u043E\u0432\u0435\u0439. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430.",
          beard: "\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u0440\u0438\u0434\u0443\u043C\u0430\u0439 \u043F\u044F\u0442\u044C \u0440\u0430\u0437\u043D\u044B\u0445 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0439 \u044D\u0442\u043E\u0439 \u0431\u043E\u0440\u043E\u0434\u044B. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430.",
          freckles: "\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u0440\u0438\u0434\u0443\u043C\u0430\u0439 \u043F\u044F\u0442\u044C \u0440\u0430\u0437\u043D\u044B\u0445 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0439 \u044D\u0442\u043E\u0433\u043E \u0440\u0438\u0441\u0443\u043D\u043A\u0430 \u0432\u0435\u0441\u043D\u0443\u0448\u0435\u043A. \u041E\u0434\u043D\u043E\u2013\u0442\u0440\u0438 \u0441\u043B\u043E\u0432\u0430."
        };
        return `${detail} ${job[kind] ?? job.hair} \u042D\u0442\u0438\u0445 \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0439 \u0435\u0449\u0451 \u043D\u0435\u0442. \u041F\u0435\u0440\u0432\u0430\u044F \u0431\u0443\u043A\u0432\u0430 \u0437\u0430\u0433\u043B\u0430\u0432\u043D\u0430\u044F. \u041E\u0442\u0432\u0435\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E JSON-\u043C\u0430\u0441\u0441\u0438\u0432\u043E\u043C \u0438\u0437 \u043F\u044F\u0442\u0438 \u0441\u0442\u0440\u043E\u043A.${avoidLine(taken)}`;
      }
      async function suggestNames(base, token, model, image, kind, taken, slot) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        const chosen = typeof model === "string" ? model : "";
        const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
        const part = typeof kind === "string" && subjects[kind] ? kind : "";
        if (!address || !secret || !chosen || !picture || !part) return [];
        const hint = readSlot(slot);
        const used = new Set(Array.isArray(taken) ? taken.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim().toLocaleLowerCase("ru")] : []) : []);
        const text = ideasPrompt(part, taken, hint?.detail ?? "");
        const body = chatBody(chosen, 0.7, 180, [
          { type: "text", text },
          { type: "image_url", image_url: { url: picture } }
        ]);
        const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret);
        let names = ideaList(replyText(openai.body), part, used, hint);
        if (names.length >= 3) return names;
        const origin = originOf(address);
        if (!origin) return names;
        const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
        const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: text, images: [raw] }] });
        const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret);
        const more = ideaList(replyText(ollama.body), part, /* @__PURE__ */ new Set([...used, ...names.map((item) => item.toLocaleLowerCase("ru"))]), hint);
        return [...names, ...more].slice(0, 5);
      }
      async function nameLook(base, token, model, image, kind, taken, slot) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        const chosen = typeof model === "string" ? model : "";
        const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
        const part = typeof kind === "string" && subjects[kind] ? kind : "";
        if (!address || !secret || !chosen || !picture || !part) return "";
        const hint = readSlot(slot);
        const detail = hint?.detail ?? "";
        const first = await readName(address, secret, chosen, picture, part, taken, "", detail);
        if (nameFits(part, first, hint)) return first;
        const second = await readName(address, secret, chosen, picture, part, taken, first || "\u043F\u0443\u0441\u0442\u043E", detail);
        if (nameFits(part, second, hint)) return second;
        return hint?.title && nameFits(part, hint.title, hint) ? hint.title : "";
      }
      function facePrompt() {
        return '\u041F\u043E \u0444\u043E\u0442\u043E \u043F\u043E\u0434\u0431\u0435\u0440\u0438 \u0431\u043E\u043B\u0435\u0435 \u0440\u0435\u0430\u043B\u0438\u0441\u0442\u0438\u0447\u043D\u044B\u0435 \u043B\u0438\u0446\u0430 \u043C\u0443\u0436\u0447\u0438\u043D\u044B \u0438 \u0436\u0435\u043D\u0449\u0438\u043D\u044B \u0432 GTA V. \u041D\u0435 \u043C\u0435\u043D\u044F\u0439 \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0443, \u0431\u0440\u043E\u0432\u0438 \u0438 \u0431\u043E\u0440\u043E\u0434\u0443. \u041E\u0442\u0432\u0435\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E JSON. father \u2014 \u0447\u0438\u0441\u043B\u043E 0-20, 42, 43 \u0438\u043B\u0438 44. mother \u2014 \u0447\u0438\u0441\u043B\u043E 21-41 \u0438\u043B\u0438 45. shape \u0438 eye \u2014 \u0447\u0438\u0441\u043B\u0430, features \u2014 \u0440\u043E\u0432\u043D\u043E 20 \u0447\u0438\u0441\u0435\u043B \u043E\u0442 -40 \u0434\u043E 40. \u041F\u0440\u0438\u043C\u0435\u0440: {"male":{"father":4,"mother":24,"shape":46,"eye":3,"features":[6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1]},"female":{"father":8,"mother":33,"shape":62,"eye":6,"features":[-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3]}}';
      }
      function facePayload(text) {
        const clean = text.replace(/```(?:json)?/gi, "").replace(/,(\s*[}\]])/g, "$1");
        const start = clean.indexOf("{");
        const end = clean.lastIndexOf("}");
        if (start < 0 || end <= start) return null;
        const parsed = readJson(clean.slice(start, end + 1));
        return parsed && typeof parsed === "object" ? parsed : null;
      }
      function packFace(text) {
        const pair = readFacePair(facePayload(text));
        return pair ? JSON.stringify(pair) : "";
      }
      async function shapeLook(base, token, model, image) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        const chosen = typeof model === "string" ? model : "";
        const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
        if (!address || !secret || !chosen || !picture) return "";
        const prompt = facePrompt();
        const body = chatBody(chosen, 0.4, 1200, [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: picture } }
        ]);
        const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 2e4);
        const openText = replyText(openai.body) || openai.body;
        const packed = packFace(openText);
        if (packed) return packed;
        const origin = originOf(address);
        if (!origin) {
          console.log(`[qrp-ai] \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D\u0430: ${openText.slice(0, 400)}`);
          return "";
        }
        const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
        const local = JSON.stringify({
          model: chosen,
          stream: false,
          messages: [{ role: "user", content: prompt, images: [raw] }]
        });
        const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 2e4);
        const localText = replyText(ollama.body) || ollama.body;
        const again = packFace(localText);
        if (!again) console.log(`[qrp-ai] \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u0440\u0430\u0437\u043E\u0431\u0440\u0430\u043D\u0430: ${(openText || localText).slice(0, 400)}`);
        return again;
      }
      function sexPrompt(female, wish = "") {
        const who = female ? "\u0436\u0435\u043D\u0449\u0438\u043D\u044B" : "\u043C\u0443\u0436\u0447\u0438\u043D\u044B";
        const note = wish.trim().slice(0, 240);
        const ask = note ? ` \u0423\u0447\u0442\u0438 \u043F\u043E\u0436\u0435\u043B\u0430\u043D\u0438\u0435, \u043D\u0435 \u043C\u0435\u043D\u044F\u044F \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0443, \u0431\u0440\u043E\u0432\u0438 \u0438 \u0431\u043E\u0440\u043E\u0434\u0443: ${note}.` : "";
        return `\u0421\u043E\u0431\u0435\u0440\u0438 \u0431\u043E\u043B\u0435\u0435 \u0440\u0435\u0430\u043B\u0438\u0441\u0442\u0438\u0447\u043D\u043E\u0435 \u043B\u0438\u0446\u043E ${who} \u0434\u043B\u044F GTA V freemode. \u041D\u0435 \u0432\u044B\u0431\u0438\u0440\u0430\u0439 \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0443, \u0431\u0440\u043E\u0432\u0438 \u0438 \u0431\u043E\u0440\u043E\u0434\u0443.${ask} \u041E\u0442\u0432\u0435\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E JSON. father \u2014 \u0447\u0438\u0441\u043B\u043E 0-20, 42, 43 \u0438\u043B\u0438 44. mother \u2014 \u0447\u0438\u0441\u043B\u043E 21-41 \u0438\u043B\u0438 45. shape \u2014 \u0441\u0445\u043E\u0436\u0435\u0441\u0442\u044C 0..100, eye \u2014 \u0446\u0432\u0435\u0442 \u0433\u043B\u0430\u0437 0..31, features \u2014 \u0440\u043E\u0432\u043D\u043E 20 \u0447\u0438\u0441\u0435\u043B \u043E\u0442 -40 \u0434\u043E 40. \u041F\u0440\u0438\u043C\u0435\u0440: {"father":${female ? 8 : 4},"mother":${female ? 33 : 24},"shape":${female ? 62 : 46},"eye":${female ? 6 : 3},"features":[${female ? "-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3" : "6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1"}]}`;
      }
      function packSex(text, female) {
        const parsed = facePayload(text);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "";
        const row = parsed;
        const face = readFace(female ? row.female : row.male) ?? readFace(parsed) ?? readFace(female ? row.male : row.female);
        return face ? JSON.stringify(face) : "";
      }
      async function shapeSex(base, token, model, sex, wish) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        const chosen = typeof model === "string" ? model : "";
        const female = sex === 1 || sex === "1";
        const note = typeof wish === "string" ? wish : "";
        if (!address || !secret || !chosen) return "";
        const prompt = sexPrompt(female, note);
        const body = chatBody(chosen, 0.5, 700, prompt);
        const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 2e4);
        const openText = replyText(openai.body) || openai.body;
        const packed = packSex(openText, female);
        if (packed) return packed;
        const origin = originOf(address);
        if (!origin) return "";
        const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: prompt }] });
        const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 2e4);
        return packSex(replyText(ollama.body) || ollama.body, female);
      }
      async function shapePair(base, token, model) {
        const address = typeof base === "string" ? base : "";
        const secret = typeof token === "string" ? token : "";
        const chosen = typeof model === "string" ? model : "";
        if (!address || !secret || !chosen) return "";
        const prompt = '\u0421\u043E\u0431\u0435\u0440\u0438 \u0431\u043E\u043B\u0435\u0435 \u0440\u0435\u0430\u043B\u0438\u0441\u0442\u0438\u0447\u043D\u044B\u0435 \u043B\u0438\u0446\u0430 \u043C\u0443\u0436\u0447\u0438\u043D\u044B \u0438 \u0436\u0435\u043D\u0449\u0438\u043D\u044B \u0434\u043B\u044F GTA V freemode. \u041D\u0435 \u0432\u044B\u0431\u0438\u0440\u0430\u0439 \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0443, \u0431\u0440\u043E\u0432\u0438 \u0438 \u0431\u043E\u0440\u043E\u0434\u0443. \u041E\u0442\u0432\u0435\u0442\u044C \u0442\u043E\u043B\u044C\u043A\u043E JSON \u0441 \u043A\u043B\u044E\u0447\u0430\u043C\u0438 male \u0438 female. \u0412 \u043A\u0430\u0436\u0434\u043E\u043C: father \u2014 \u0447\u0438\u0441\u043B\u043E 0-20, 42, 43 \u0438\u043B\u0438 44; mother \u2014 \u0447\u0438\u0441\u043B\u043E 21-41 \u0438\u043B\u0438 45; shape \u2014 \u0441\u0445\u043E\u0436\u0435\u0441\u0442\u044C 0..100; eye \u2014 \u0446\u0432\u0435\u0442 \u0433\u043B\u0430\u0437 0..31; features \u2014 \u0440\u043E\u0432\u043D\u043E 20 \u0447\u0438\u0441\u0435\u043B \u043E\u0442 -40 \u0434\u043E 40. \u041F\u0440\u0438\u043C\u0435\u0440: {"male":{"father":4,"mother":24,"shape":46,"eye":3,"features":[6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1]},"female":{"father":8,"mother":33,"shape":62,"eye":6,"features":[-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3]}}';
        const body = chatBody(chosen, 0.5, 900, prompt);
        const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 2e4);
        const openText = replyText(openai.body) || openai.body;
        const packed = packFace(openText);
        if (packed) return packed;
        const origin = originOf(address);
        if (!origin) return "";
        const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: prompt }] });
        const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 2e4);
        return packFace(replyText(ollama.body) || ollama.body);
      }
      if (typeof fx.exports === "function") {
        fx.exports("canDisable", () => false);
        fx.exports("isEnabled", () => true);
        fx.exports("setEnabled", () => false);
        fx.exports("getState", () => ({
          id: qrpAi.id,
          disableable: qrpAi.disableable,
          enabled: true
        }));
        fx.exports("listModels", (base, token) => listModels(base, token));
        fx.exports("nameLook", (base, token, model, image, kind, taken, slot) => nameLook(base, token, model, image, kind, taken, slot));
        fx.exports("suggestNames", (base, token, model, image, kind, taken, slot) => suggestNames(base, token, model, image, kind, taken, slot));
        fx.exports("shapeLook", (base, token, model, image) => shapeLook(base, token, model, image));
        fx.exports("shapeSex", (base, token, model, sex, wish) => shapeSex(base, token, model, sex, wish));
        fx.exports("shapePair", (base, token, model) => shapePair(base, token, model));
      }
    }
  });
  require_server();
})();
