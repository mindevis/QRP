"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-admin/nui/src/ai-view.ts
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function field(label, control) {
    const wrap = el("label", "qrp-field");
    wrap.append(el("span", "", label), control);
    return wrap;
  }
  function readAi(value) {
    const row2 = value && typeof value === "object" ? value : {};
    const base = typeof row2.base === "string" ? row2.base : "";
    const model = typeof row2.model === "string" ? row2.model : "";
    const hasToken = row2.hasToken === true;
    return { base, hasToken, model, ready: row2.ready === true && Boolean(base && hasToken && model) };
  }
  function aiForm(view, post, apply) {
    const form = document.createElement("form");
    form.className = "qrp-admin__stack";
    form.autocomplete = "off";
    form.addEventListener("submit", (event) => event.preventDefault());
    const address = document.createElement("input");
    address.type = "url";
    address.name = "qrp-ai-base";
    address.placeholder = "https://api.openai.com/v1";
    address.value = draftBase || view.base;
    address.autocomplete = "off";
    const token = document.createElement("input");
    token.type = "password";
    token.name = "qrp-ai-token";
    token.placeholder = view.hasToken ? "\u0422\u043E\u043A\u0435\u043D \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D" : "\u0422\u043E\u043A\u0435\u043D";
    token.value = draftToken;
    token.autocomplete = "off";
    address.addEventListener("input", () => {
      draftBase = address.value;
    });
    token.addEventListener("input", () => {
      draftToken = token.value;
    });
    const load = el("button", "qrp-admin__enter", "\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C \u043C\u043E\u0434\u0435\u043B\u0438");
    load.type = "submit";
    form.addEventListener("submit", () => {
      draftBase = address.value;
      if (token.value) draftToken = token.value;
      note = "\u0417\u0430\u0433\u0440\u0443\u0436\u0430\u044E \u043C\u043E\u0434\u0435\u043B\u0438\u2026";
      load.disabled = true;
      void post("ai-models", { base: address.value, token: token.value }).then((result) => {
        const row2 = result && typeof result === "object" ? result : {};
        if (row2.ok === true) {
          models = Array.isArray(row2.models) ? row2.models.filter((item) => typeof item === "string") : [];
          view.base = draftBase.trim();
          view.hasToken = true;
          draftToken = "";
          note = models.length ? "" : "\u0421\u0435\u0440\u0432\u0435\u0440 \u043D\u0435 \u043F\u0440\u0438\u0441\u043B\u0430\u043B \u043C\u043E\u0434\u0435\u043B\u0438";
        } else {
          models = [];
          note = typeof row2.error === "string" ? row2.error : "\u041C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438";
        }
        apply(result);
      });
    });
    form.append(field("\u0410\u0434\u0440\u0435\u0441", address), field("\u0422\u043E\u043A\u0435\u043D", token), load);
    if (note) form.append(el("p", "qrp-admin__note", note));
    if (view.model) form.append(el("p", "qrp-admin__note", `\u0412\u044B\u0431\u0440\u0430\u043D\u0430 \u043C\u043E\u0434\u0435\u043B\u044C ${view.model}`));
    if (models.length) {
      const list = el("div", "qrp-admin__models");
      for (const model of models) {
        const button = el("button", `qrp-admin__mark${model === view.model ? " is-on" : ""}`, model);
        button.type = "button";
        button.addEventListener("click", () => {
          void post("ai-model", { model }).then(apply);
        });
        list.append(button);
      }
      form.append(list);
    }
    return form;
  }
  var models, note, draftBase, draftToken;
  var init_ai_view = __esm({
    "resources/[qrp]/qrp-admin/nui/src/ai-view.ts"() {
      "use strict";
      models = [];
      note = "";
      draftBase = "";
      draftToken = "";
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
    const row2 = record(value);
    return {
      x: axis(row2.x, 5),
      y: axis(row2.y, 5),
      z: axis(row2.z, 5),
      h: axis(row2.h, 180),
      roomX: axis(row2.roomX, 5),
      roomY: axis(row2.roomY, 5),
      roomZ: axis(row2.roomZ, 5)
    };
  }
  var init_editor_pose = __esm({
    "resources/[qrp]/qrp-characters/src/editor-pose.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/editor-stand.ts
  function el2(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function send(post) {
    void post("editor-aim", readEditorPose(pose));
  }
  function field2(post, key, title, step) {
    const box = el2("div", "qrp-admin__aim-field");
    const input = document.createElement("input");
    input.type = "number";
    input.step = String(step);
    input.value = String(pose[key]);
    const write = (value) => {
      pose = readEditorPose({ ...pose, [key]: value });
      input.value = String(pose[key]);
      send(post);
    };
    const button = (text, delta) => {
      const node = el2("button", "qrp-admin__mark", text);
      node.type = "button";
      node.addEventListener("click", () => write(pose[key] + delta));
      return node;
    };
    input.addEventListener("change", () => write(Number(input.value)));
    box.append(el2("span", "", title), button("\u2212", -step), input, button("+", step));
    return box;
  }
  async function loadEditorStand(post) {
    const row2 = await post("editor-pose", { op: "open" });
    if (!row2 || typeof row2 !== "object" || !("x" in row2)) return false;
    pose = readEditorPose(row2.pose);
    return true;
  }
  function editorStandForm(post, back) {
    const bar = el2("div", "qrp-admin__aim");
    const ped = el2("div", "qrp-admin__aim-row");
    ped.append(
      el2("span", "qrp-admin__aim-field", "\u041F\u0435\u0434"),
      field2(post, "x", "X", 0.05),
      field2(post, "y", "Y", 0.05),
      field2(post, "z", "Z", 0.05),
      field2(post, "h", "\u041F\u043E\u0432\u043E\u0440\u043E\u0442", 5)
    );
    const room = el2("div", "qrp-admin__aim-row");
    room.append(
      el2("span", "qrp-admin__aim-field", "\u0418\u043D\u0442\u0435\u0440\u044C\u0435\u0440"),
      field2(post, "roomX", "X", 0.05),
      field2(post, "roomY", "Y", 0.05),
      field2(post, "roomZ", "Z", 0.05)
    );
    const actions = el2("div", "qrp-admin__aim-row");
    const save = el2("button", "qrp-admin__enter", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C");
    save.type = "button";
    const leave = el2("button", "qrp-admin__mark", "\u041D\u0430\u0437\u0430\u0434");
    leave.type = "button";
    const note2 = el2("p", "qrp-admin__note", "\u041E\u0434\u043D\u043E \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435. \u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u0438 \u0431\u0435\u0440\u0451\u0442 \u0435\u0433\u043E \u043F\u043E\u0441\u043B\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F.");
    save.addEventListener("click", () => {
      save.disabled = true;
      void post("editor-pose", { op: "save", ...readEditorPose(pose) }).then((row2) => {
        save.disabled = false;
        const ok = Boolean(row2 && typeof row2 === "object" && row2.ok === true);
        note2.textContent = ok ? "\u0421\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u043E. \u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u0438 \u0431\u0435\u0440\u0451\u0442 \u044D\u0442\u043E \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435." : "\u041D\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u043B\u043E\u0441\u044C.";
      });
    });
    leave.addEventListener("click", back);
    actions.append(save, leave);
    bar.append(ped, room, actions, note2);
    return bar;
  }
  var pose;
  var init_editor_stand = __esm({
    "resources/[qrp]/qrp-admin/nui/src/editor-stand.ts"() {
      "use strict";
      init_editor_pose();
      pose = readEditorPose(null);
    }
  });

  // resources/[qrp]/qrp-characters/src/face.ts
  function clamp(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }
  function field3(row2, keys) {
    return keys.map((key) => row2[key]).find((value) => value != null);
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
    const row2 = value;
    const father = field3(row2, ["father", "dad", "\u043E\u0442\u0435\u0446"]);
    const mother = field3(row2, ["mother", "mom", "\u043C\u0430\u0442\u044C"]);
    const shape = field3(row2, ["shape", "mix", "similarity", "\u0441\u0445\u043E\u0436\u0435\u0441\u0442\u044C"]);
    const eye = field3(row2, ["eye", "eyeColor", "eyes", "\u0433\u043B\u0430\u0437\u0430"]);
    const traits = field3(row2, ["features", "face", "traits", "\u0447\u0435\u0440\u0442\u044B"]);
    if (father == null && mother == null && shape == null && eye == null && traits == null) return null;
    return {
      father: parentId(father, fatherIds, fathers, 0),
      mother: parentId(mother, motherIds, mothers, 21),
      shape: clamp(shape, 0, 100, 50),
      eye: clamp(eye, 0, 31, 0),
      features: featureList(traits)
    };
  }
  var fathers, mothers, fatherIds, motherIds, features;
  var init_face = __esm({
    "resources/[qrp]/qrp-characters/src/face.ts"() {
      "use strict";
      fathers = ["\u0411\u0435\u043D\u0434\u0436\u0430\u043C\u0438\u043D", "\u0414\u044D\u043D\u0438\u0435\u043B", "\u0414\u0436\u043E\u0448\u0443\u0430", "\u041D\u043E\u0439", "\u0410\u043D\u0434\u0440\u0435", "\u0414\u0436\u043E\u0430\u043D", "\u0410\u043B\u0435\u043A\u0441", "\u0418\u0441\u0430\u0430\u043A", "\u042D\u0432\u0430\u043D", "\u0418\u0442\u043E\u043D", "\u0412\u0438\u043D\u0441\u0435\u043D\u0442", "\u0410\u043D\u0436\u0435\u043B", "\u0414\u0438\u0435\u0433\u043E", "\u0410\u0434\u0440\u0438\u0430\u043D", "\u0413\u0430\u0431\u0440\u0438\u0435\u043B\u044C", "\u041C\u0430\u0439\u043A\u043B", "\u0421\u0430\u043D\u0442\u044C\u044F\u0433\u043E", "\u041A\u0435\u0432\u0438\u043D", "\u041B\u0443\u0438\u0441", "\u0421\u0430\u043C\u044E\u044D\u043B\u044C", "\u042D\u043D\u0442\u043E\u043D\u0438", "\u041A\u043B\u043E\u0434", "\u041D\u0438\u043A\u043E", "\u0414\u0436\u043E\u043D"];
      mothers = ["\u0425\u0430\u043D\u043D\u0430", "\u041E\u0431\u0440\u0438", "\u0416\u0430\u0441\u043C\u0438\u043D", "\u0416\u0438\u0437\u0435\u043B\u044C", "\u0410\u043C\u0435\u043B\u0438\u044F", "\u0418\u0437\u0430\u0431\u0435\u043B\u043B\u0430", "\u0417\u043E\u0438", "\u0410\u0432\u0430", "\u041A\u0430\u043C\u0438\u043B\u043B\u0430", "\u0412\u0430\u0439\u043E\u043B\u0435\u0442", "\u0421\u043E\u0444\u0438\u044F", "\u042D\u0432\u0435\u043B\u0438\u043D", "\u041D\u0438\u043A\u043E\u043B\u044C", "\u042D\u0448\u043B\u0438", "\u0413\u0440\u0435\u0439\u0441", "\u0411\u0440\u0438\u0430\u043D\u043D\u0430", "\u041D\u0430\u0442\u0430\u043B\u0438", "\u041E\u043B\u0438\u0432\u0438\u044F", "\u042D\u043B\u0438\u0437\u0430\u0431\u0435\u0442", "\u0428\u0430\u0440\u043B\u043E\u0442\u0442\u0430", "\u042D\u043C\u043C\u0430", "\u041C\u0438\u0441\u0442\u0438"];
      fatherIds = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 42, 43, 44];
      motherIds = [21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 45];
      features = ["\u0428\u0438\u0440\u0438\u043D\u0430 \u043D\u043E\u0441\u0430", "\u0412\u044B\u0441\u043E\u0442\u0430 \u043D\u043E\u0441\u0430", "\u0414\u043B\u0438\u043D\u0430 \u043A\u043E\u043D\u0447\u0438\u043A\u0430 \u043D\u043E\u0441\u0430", "\u041F\u0440\u043E\u0444\u0438\u043B\u044C \u043D\u043E\u0441\u0430", "\u0412\u044B\u0441\u043E\u0442\u0430 \u043A\u043E\u043D\u0447\u0438\u043A\u0430 \u043D\u043E\u0441\u0430", "\u0418\u0441\u043A\u0440\u0435\u0432\u043B\u0435\u043D\u0438\u0435 \u043F\u0435\u0440\u0435\u043D\u043E\u0441\u0438\u0446\u044B", "\u0412\u044B\u0441\u043E\u0442\u0430 \u0431\u0440\u043E\u0432\u0435\u0439", "\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u0431\u0440\u043E\u0432\u0435\u0439", "\u0412\u044B\u0441\u043E\u0442\u0430 \u0441\u043A\u0443\u043B", "\u0428\u0438\u0440\u0438\u043D\u0430 \u0441\u043A\u0443\u043B", "\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u0449\u0435\u043A", "\u0420\u0430\u0437\u043C\u0435\u0440 \u0433\u043B\u0430\u0437", "\u0422\u043E\u043B\u0449\u0438\u043D\u0430 \u0433\u0443\u0431", "\u0428\u0438\u0440\u0438\u043D\u0430 \u0447\u0435\u043B\u044E\u0441\u0442\u0438", "\u0424\u043E\u0440\u043C\u0430 \u0447\u0435\u043B\u044E\u0441\u0442\u0438", "\u0412\u044B\u0441\u043E\u0442\u0430 \u043F\u043E\u0434\u0431\u043E\u0440\u043E\u0434\u043A\u0430", "\u0413\u043B\u0443\u0431\u0438\u043D\u0430 \u043F\u043E\u0434\u0431\u043E\u0440\u043E\u0434\u043A\u0430", "\u0428\u0438\u0440\u0438\u043D\u0430 \u043F\u043E\u0434\u0431\u043E\u0440\u043E\u0434\u043A\u0430", "\u0424\u043E\u0440\u043C\u0430 \u043F\u043E\u0434\u0431\u043E\u0440\u043E\u0434\u043A\u0430", "\u041E\u0431\u0445\u0432\u0430\u0442 \u0448\u0435\u0438"];
    }
  });

  // resources/[qrp]/qrp-characters/src/world.ts
  function aim(x, y, z, camX, camY) {
    const heading = Math.atan2(-(camX - x), camY - y) * 180 / Math.PI;
    return { x, y, z, h: heading, camX, camY, camZ: z + 0.42 };
  }
  var closet;
  var init_world = __esm({
    "resources/[qrp]/qrp-characters/src/world.ts"() {
      "use strict";
      init_editor_pose();
      closet = aim(-808.2, 175.6, 76.75, -807.5, 175.6);
    }
  });

  // resources/[qrp]/qrp-characters/src/look.ts
  function agingFromAge(age) {
    if (age < 28) return { aging: 0, opacity: 0 };
    if (age < 36) return { aging: 1, opacity: 100 };
    if (age < 44) return { aging: 3, opacity: 100 };
    if (age < 52) return { aging: 6, opacity: 100 };
    if (age < 60) return { aging: 7, opacity: 100 };
    if (age < 68) return { aging: 9, opacity: 100 };
    return { aging: 12, opacity: 100 };
  }
  var freckleCount, agingCount, makeupCount, blushCount, lipstickCount, blemishCount, complexionCount, sunCount, chestCount;
  var init_look = __esm({
    "resources/[qrp]/qrp-characters/src/look.ts"() {
      "use strict";
      init_world();
      freckleCount = 18;
      agingCount = 15;
      makeupCount = 74;
      blushCount = 7;
      lipstickCount = 10;
      blemishCount = 24;
      complexionCount = 12;
      sunCount = 11;
      chestCount = 17;
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/data.ts
  var colors, faceSlices, faceSubs, facePads, pages;
  var init_data = __esm({
    "resources/[qrp]/qrp-characters/nui/src/data.ts"() {
      "use strict";
      init_face();
      colors = ["rgb(32, 31, 28)", "rgb(50, 42, 37)", "rgb(79, 58, 47)", "rgb(96, 52, 33)", "rgb(130, 63, 35)", "rgb(137, 59, 30)", "rgb(157, 82, 47)", "rgb(167, 103, 65)", "rgb(170, 113, 74)", "rgb(177, 126, 85)", "rgb(187, 139, 92)", "rgb(200, 160, 105)", "rgb(208, 171, 116)", "rgb(203, 155, 88)", "rgb(228, 186, 116)", "rgb(233, 195, 132)", "rgb(196, 146, 94)", "rgb(169, 93, 61)", "rgb(152, 56, 38)", "rgb(122, 18, 16)", "rgb(147, 21, 17)", "rgb(171, 29, 21)", "rgb(199, 51, 28)", "rgb(213, 65, 29)", "rgb(193, 87, 51)", "rgb(219, 88, 38)", "rgb(155, 129, 111)", "rgb(181, 155, 134)", "rgb(214, 191, 171)", "rgb(233, 212, 194)", "rgb(103, 69, 85)", "rgb(145, 90, 115)", "rgb(156, 62, 92)", "rgb(249, 71, 207)", "rgb(253, 71, 146)", "rgb(252, 167, 179)", "rgb(19, 165, 150)", "rgb(9, 131, 144)", "rgb(9, 75, 117)", "rgb(105, 174, 98)", "rgb(48, 140, 93)", "rgb(27, 93, 80)", "rgb(167, 180, 42)", "rgb(158, 188, 20)", "rgb(100, 175, 34)", "rgb(238, 196, 90)", "rgb(246, 199, 13)", "rgb(244, 162, 14)", "rgb(252, 141, 22)", "rgb(254, 131, 32)", "rgb(254, 116, 32)", "rgb(248, 89, 34)", "rgb(243, 49, 15)", "rgb(210, 12, 15)", "rgb(129, 10, 14)", "rgb(42, 27, 21)", "rgb(63, 36, 29)", "rgb(85, 46, 31)", "rgb(64, 34, 25)", "rgb(68, 36, 26)", "rgb(50, 33, 26)", "rgb(8, 10, 14)", "rgb(196, 162, 118)", "rgb(226, 189, 144)"];
      faceSlices = [[0, 6], [6, 8], [8, 11], [11, 12], [12, 13], [13, 15], [15, 19], [19, 20]];
      faceSubs = [["nose", "\u041D\u043E\u0441"], ["brow", "\u0411\u0440\u043E\u0432\u0438"], ["cheeks", "\u0421\u043A\u0443\u043B\u044B"], ["eye", "\u0413\u043B\u0430\u0437\u0430"], ["lips", "\u0413\u0443\u0431\u044B"], ["jaw", "\u0427\u0435\u043B\u044E\u0441\u0442\u044C"], ["chin", "\u041F\u043E\u0434\u0431\u043E\u0440\u043E\u0434\u043E\u043A"], ["neck", "\u0428\u0435\u044F"]];
      facePads = [
        { x: 0, y: 1, xLow: "\u0423\u0436\u0435", xHigh: "\u0428\u0438\u0440\u0435", yLow: "\u041D\u0438\u0436\u0435", yHigh: "\u0412\u044B\u0448\u0435" },
        { x: 7, y: 6, xLow: "\u041F\u043B\u043E\u0441\u043A\u0438\u0435", xHigh: "\u0412\u044B\u043F\u0443\u043A\u043B\u044B\u0435", yLow: "\u041D\u0438\u0436\u0435", yHigh: "\u0412\u044B\u0448\u0435" },
        { x: 9, y: 8, xLow: "\u0423\u0436\u0435", xHigh: "\u0428\u0438\u0440\u0435", yLow: "\u041D\u0438\u0436\u0435", yHigh: "\u0412\u044B\u0448\u0435" },
        null,
        null,
        { x: 13, y: 14, xLow: "\u0423\u0436\u0435", xHigh: "\u0428\u0438\u0440\u0435", yLow: "\u041A\u043E\u0440\u043E\u0447\u0435", yHigh: "\u0414\u043B\u0438\u043D\u043D\u0435\u0435" },
        { x: 17, y: 15, xLow: "\u0423\u0436\u0435", xHigh: "\u0428\u0438\u0440\u0435", yLow: "\u041D\u0438\u0436\u0435", yHigh: "\u0412\u044B\u0448\u0435" },
        null
      ];
      pages = [["parents", "\u0420\u043E\u0434\u0438\u0442\u0435\u043B\u0438"], ["dnk", "\u041B\u0438\u0446\u043E"], ["face", "\u0412\u043E\u043B\u043E\u0441\u044B"], ["body", "\u0422\u0435\u043B\u043E"], ["clothe", "\u041E\u0434\u0435\u0436\u0434\u0430"]];
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/draft.ts
  function fresh() {
    return {
      sex: 0,
      father: 0,
      mother: 0,
      shape: 50,
      skin: 50,
      age: 18,
      weight: 75,
      name: "",
      surname: "",
      page: 0,
      sub: 0,
      item: 0,
      hair: 0,
      hairColor: 0,
      hairColor2: 0,
      brow: 0,
      browColor: 0,
      browOpacity: 100,
      beard: 0,
      beardColor: 0,
      beardOpacity: 100,
      makeup: 0,
      makeupColor: 0,
      makeupOpacity: 100,
      blush: 0,
      blushColor: 0,
      blushOpacity: 0,
      lipstick: 0,
      lipstickColor: 0,
      lipstickOpacity: 0,
      eyeColor: 0,
      freckles: 0,
      frecklesOpacity: 0,
      blemishes: 0,
      blemishesOpacity: 0,
      complexion: 0,
      complexionOpacity: 0,
      sun: 0,
      sunOpacity: 0,
      chest: 0,
      chestColor: 0,
      chestOpacity: 0,
      aging: 0,
      agingOpacity: 0,
      top: 0,
      pants: 0,
      shoes: 0,
      features: Array.from({ length: 20 }, () => 0)
    };
  }
  function seedDraft(state, look) {
    const span = (value, min, max, fallback) => {
      const number = Number(value);
      if (!Number.isFinite(number)) return fallback;
      return Math.min(max, Math.max(min, Math.round(number)));
    };
    if (look.sex === 0 || look.sex === 1) state.sex = look.sex;
    const father = fatherIds.indexOf(Number(look.father));
    const mother = motherIds.indexOf(Number(look.mother));
    if (father >= 0) state.father = father;
    if (mother >= 0) state.mother = mother;
    state.shape = span(look.shape, 0, 100, state.shape);
    state.skin = span(look.skin, 0, 100, state.shape);
    state.age = span(look.age, 18, 80, state.age);
    state.weight = span(look.weight, 45, 150, state.weight);
    state.hair = span(look.hair, 0, 200, 0);
    state.hairColor = span(look.hairColor, 0, 63, state.hairColor);
    state.hairColor2 = span(look.hairColor2, 0, 63, state.hairColor2);
    state.brow = span(look.brow, 0, 33, state.brow);
    state.browColor = span(look.browColor, 0, 63, state.browColor);
    state.browOpacity = span(look.browOpacity, 0, 100, state.browOpacity);
    state.beard = span(look.beard, 0, 73, state.beard);
    state.beardColor = span(look.beardColor, 0, 63, state.beardColor);
    state.beardOpacity = span(look.beardOpacity, 0, 100, state.beardOpacity);
    const kept = state.sex === 1;
    state.makeup = span(look.makeup, 0, makeupCount - 1, kept ? state.beard : 0);
    state.makeupColor = span(look.makeupColor, 0, 63, kept ? state.beardColor : 0);
    state.makeupOpacity = span(look.makeupOpacity, 0, 100, kept ? state.beardOpacity : 0);
    state.blush = span(look.blush, 0, blushCount - 1, 0);
    state.blushColor = span(look.blushColor, 0, 63, 0);
    state.blushOpacity = span(look.blushOpacity, 0, 100, 0);
    state.lipstick = span(look.lipstick, 0, lipstickCount - 1, 0);
    state.lipstickColor = span(look.lipstickColor, 0, 63, 0);
    state.lipstickOpacity = span(look.lipstickOpacity, 0, 100, 0);
    state.eyeColor = span(look.eyeColor, 0, 31, state.eyeColor);
    state.freckles = span(look.freckles, 0, freckleCount - 1, state.freckles);
    state.frecklesOpacity = span(look.frecklesOpacity, 0, 100, state.frecklesOpacity);
    state.blemishes = span(look.blemishes, 0, blemishCount - 1, 0);
    state.blemishesOpacity = span(look.blemishesOpacity, 0, 100, 0);
    state.complexion = span(look.complexion, 0, complexionCount - 1, 0);
    state.complexionOpacity = span(look.complexionOpacity, 0, 100, 0);
    state.sun = span(look.sun, 0, sunCount - 1, 0);
    state.sunOpacity = span(look.sunOpacity, 0, 100, 0);
    state.chest = span(look.chest, 0, chestCount - 1, 0);
    state.chestColor = span(look.chestColor, 0, 63, 0);
    state.chestOpacity = span(look.chestOpacity, 0, 100, 0);
    const preset = agingFromAge(state.age);
    state.aging = span(look.aging, 0, agingCount - 1, preset.aging);
    state.agingOpacity = span(look.agingOpacity, 0, 100, preset.opacity);
    if (Array.isArray(look.features)) state.features = state.features.map((value, index) => span(look.features?.[index], -100, 100, value));
  }
  function draftLook(state) {
    return {
      sex: state.sex,
      father: fatherIds[state.father] ?? 0,
      mother: motherIds[state.mother] ?? 21,
      shape: state.shape,
      skin: state.skin,
      age: state.age,
      weight: state.weight,
      hair: state.hair,
      hairColor: state.hairColor,
      hairColor2: state.hairColor2,
      brow: state.brow,
      browColor: state.browColor,
      browOpacity: state.browOpacity,
      beard: state.beard,
      beardColor: state.beardColor,
      beardOpacity: state.beardOpacity,
      makeup: state.makeup,
      makeupColor: state.makeupColor,
      makeupOpacity: state.makeupOpacity,
      blush: state.blush,
      blushColor: state.blushColor,
      blushOpacity: state.blushOpacity,
      lipstick: state.lipstick,
      lipstickColor: state.lipstickColor,
      lipstickOpacity: state.lipstickOpacity,
      eyeColor: state.eyeColor,
      freckles: state.freckles,
      frecklesOpacity: state.frecklesOpacity,
      blemishes: state.blemishes,
      blemishesOpacity: state.blemishesOpacity,
      complexion: state.complexion,
      complexionOpacity: state.complexionOpacity,
      sun: state.sun,
      sunOpacity: state.sunOpacity,
      chest: state.chest,
      chestColor: state.chestColor,
      chestOpacity: state.chestOpacity,
      aging: state.aging,
      agingOpacity: state.agingOpacity,
      top: state.top,
      pants: state.pants,
      shoes: state.shoes,
      features: state.features.slice()
    };
  }
  var init_draft = __esm({
    "resources/[qrp]/qrp-characters/nui/src/draft.ts"() {
      "use strict";
      init_look();
      init_data();
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/dom.ts
  function el3(tag, className = "", text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  var init_dom = __esm({
    "resources/[qrp]/qrp-characters/nui/src/dom.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/dock.ts
  function mountDock(parent, hooks) {
    const dock = el3("div", "qrp-editor__dock");
    const sheet = el3("form", "qrp-editor__sheet");
    sheet.hidden = true;
    sheet.addEventListener("submit", (event) => event.preventDefault());
    const title = el3("p", "qrp-editor__sheet-title", "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u0441 AI");
    const field4 = document.createElement("textarea");
    field4.className = "qrp-editor__sheet-text";
    field4.maxLength = 400;
    field4.rows = 5;
    const actions = el3("div", "qrp-editor__sheet-actions");
    const reset = el3("button", "qrp-editor__sheet-reset", "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C");
    const apply = el3("button", "qrp-editor__sheet-apply", "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C");
    reset.type = "button";
    apply.type = "button";
    actions.append(reset, apply);
    const note2 = el3("p", "qrp-editor__sheet-note");
    note2.hidden = true;
    sheet.append(title, field4, note2, actions);
    const bar = el3("div", "qrp-editor__make");
    const back = el3("button", "qrp-editor__ico");
    back.type = "button";
    back.setAttribute("aria-label", "\u041D\u0430\u0437\u0430\u0434");
    back.innerHTML = backIcon;
    const create = el3("button", "qrp-editor__create", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C");
    create.type = "button";
    const random = el3("button", "qrp-editor__ico");
    random.type = "button";
    random.setAttribute("aria-label", "\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u043E");
    random.innerHTML = randomIcon;
    const ai = el3("button", "qrp-editor__ico");
    ai.type = "button";
    ai.setAttribute("aria-label", "AI");
    ai.innerHTML = aiIcon;
    const bring = el3("button", "qrp-editor__ico");
    bring.type = "button";
    bring.setAttribute("aria-label", "\u0418\u043C\u043F\u043E\u0440\u0442 \u043F\u0440\u0435\u0441\u0435\u0442\u0430");
    bring.innerHTML = importIcon;
    bar.append(back, create, random, ai, bring);
    dock.append(sheet, bar);
    parent.append(dock);
    let mode = "";
    const drafts = { ai: "", preset: "" };
    function show(next) {
      if (mode === next && !sheet.hidden) {
        mode = "";
        sheet.hidden = true;
        ai.setAttribute("aria-pressed", "false");
        bring.setAttribute("aria-pressed", "false");
        return;
      }
      if (mode === "ai" || mode === "preset") drafts[mode] = field4.value;
      mode = next;
      title.textContent = next === "ai" ? "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u0441 AI" : "\u0418\u043C\u043F\u043E\u0440\u0442 \u043F\u0440\u0435\u0441\u0435\u0442\u0430";
      field4.placeholder = next === "ai" ? "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430" : "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0440\u0435\u0441\u0435\u0442";
      field4.value = drafts[next];
      note2.hidden = true;
      sheet.hidden = false;
      ai.setAttribute("aria-pressed", String(next === "ai"));
      bring.setAttribute("aria-pressed", String(next === "preset"));
      field4.focus();
    }
    back.addEventListener("click", () => hooks.onBack());
    create.addEventListener("click", () => hooks.onCreate(create));
    random.addEventListener("click", () => hooks.onRandom());
    ai.addEventListener("click", () => show("ai"));
    bring.addEventListener("click", () => show("preset"));
    reset.addEventListener("click", () => {
      field4.value = "";
      if (mode === "ai" || mode === "preset") drafts[mode] = "";
      note2.hidden = true;
    });
    apply.addEventListener("click", () => {
      const text = field4.value.trim();
      if (mode === "ai") {
        if (!text) {
          note2.textContent = "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430";
          note2.hidden = false;
          return;
        }
        drafts.ai = field4.value;
        note2.hidden = true;
        apply.disabled = true;
        void hooks.onPrompt(text).then((error2) => {
          apply.disabled = false;
          if (error2) {
            note2.textContent = error2;
            note2.hidden = false;
            return;
          }
          sheet.hidden = true;
          mode = "";
          ai.setAttribute("aria-pressed", "false");
        });
        return;
      }
      const error = hooks.onPreset(text);
      if (error) {
        note2.textContent = error;
        note2.hidden = false;
        return;
      }
      drafts.preset = "";
      field4.value = "";
      note2.hidden = true;
      sheet.hidden = true;
      mode = "";
      bring.setAttribute("aria-pressed", "false");
    });
    dock.addEventListener("click", (event) => event.stopPropagation());
  }
  var backIcon, randomIcon, aiIcon, importIcon;
  var init_dock = __esm({
    "resources/[qrp]/qrp-characters/nui/src/dock.ts"() {
      "use strict";
      init_dom();
      backIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 5.3 8.0 12l6.7 6.7 1.4-1.4L10.8 12l5.3-5.3z"/></svg>`;
      randomIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 7h3.2l1.6 2.2L10.4 7H14l-2.2 3L14 13h-3.6l-1.6-2.2L7.2 13H4l2.2-3L4 7zm9.2 0H20v2h-4.2l1.5-2zm1.6 6H20v2h-3.6l-1.6-2zM7 16.2 4.8 19H8l1.4-1.8L7 16.2z"/></svg>`;
      aiIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2 13.4 8 18.2 9.4 13.4 10.8 12 15.6 10.6 10.8 5.8 9.4 10.6 8 12 3.2zm6.2 9.2.7 2.2 2.2.7-2.2.7-.7 2.2-.7-2.2-2.2-.7 2.2-.7.7-2.2zM6.4 14.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z"/></svg>`;
      importIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3v9.2l2.8-2.8 1.4 1.4L12 15.9 7.8 10.8l1.4-1.4 2.8 2.8V3h0zM5 18h14v2H5v-2z"/></svg>`;
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/face-pad.ts
  function axis2(value) {
    return Math.min(100, Math.max(-100, Math.round(value)));
  }
  function mountFacePad(features2, pad, onChange) {
    const wrap = el3("div", "qrp-ed__pad");
    wrap.append(
      el3("span", "qrp-ed__pad-y is-high", pad.yHigh),
      el3("span", "qrp-ed__pad-x is-low", pad.xLow)
    );
    const field4 = el3("div", "qrp-ed__pad-field");
    field4.tabIndex = 0;
    field4.setAttribute("role", "application");
    field4.setAttribute("aria-label", `${pad.xLow} ${pad.xHigh}, ${pad.yLow} ${pad.yHigh}`);
    const dot = el3("span", "qrp-ed__pad-dot");
    field4.append(dot);
    const place = () => {
      dot.style.left = `${(features2[pad.x] + 100) / 200 * 100}%`;
      dot.style.top = `${(100 - features2[pad.y]) / 200 * 100}%`;
    };
    const setFromPoint = (clientX, clientY) => {
      const box = field4.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return;
      features2[pad.x] = axis2((clientX - box.left) / box.width * 200 - 100);
      features2[pad.y] = axis2(100 - (clientY - box.top) / box.height * 200);
      place();
      onChange();
    };
    field4.addEventListener("pointerdown", (event) => {
      field4.setPointerCapture(event.pointerId);
      setFromPoint(event.clientX, event.clientY);
    });
    field4.addEventListener("pointermove", (event) => {
      if (!field4.hasPointerCapture(event.pointerId)) return;
      setFromPoint(event.clientX, event.clientY);
    });
    field4.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 5;
      if (event.key === "ArrowLeft") features2[pad.x] = axis2(features2[pad.x] - step);
      else if (event.key === "ArrowRight") features2[pad.x] = axis2(features2[pad.x] + step);
      else if (event.key === "ArrowUp") features2[pad.y] = axis2(features2[pad.y] + step);
      else if (event.key === "ArrowDown") features2[pad.y] = axis2(features2[pad.y] - step);
      else return;
      event.preventDefault();
      place();
      onChange();
    });
    place();
    wrap.append(field4, el3("span", "qrp-ed__pad-x is-high", pad.xHigh), el3("span", "qrp-ed__pad-y is-low", pad.yLow));
    return wrap;
  }
  var init_face_pad = __esm({
    "resources/[qrp]/qrp-characters/nui/src/face-pad.ts"() {
      "use strict";
      init_dom();
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/identity.ts
  function splitFivemName(full) {
    const clean = full.trim().replace(/\s+/g, " ");
    const gap = clean.indexOf(" ");
    if (gap <= 0) return { name: clean.slice(0, 40), surname: "" };
    return { name: clean.slice(0, gap).slice(0, 40), surname: clean.slice(gap + 1).slice(0, 40) };
  }
  function personCard(state) {
    const who = el3("div", "qrp-editor__who");
    const names = el3("div", "qrp-editor__names");
    const field4 = (label, key) => {
      const box = el3("label", "qrp-editor__field");
      const input = document.createElement("input");
      input.maxLength = 40;
      input.value = state[key];
      input.autocomplete = "off";
      input.setAttribute("aria-label", label);
      input.addEventListener("input", () => {
        state[key] = input.value;
      });
      box.append(el3("span", "", label), input);
      return box;
    };
    const stat = (label, key) => {
      const box = el3("div", "qrp-editor__stat");
      const down = el3("button", "", "\u2212");
      const up = el3("button", "", "+");
      down.type = "button";
      up.type = "button";
      down.dataset.stat = key;
      up.dataset.stat = key;
      down.dataset.dir = "-1";
      up.dataset.dir = "1";
      down.setAttribute("aria-label", `${label}, \u043C\u0435\u043D\u044C\u0448\u0435`);
      up.setAttribute("aria-label", `${label}, \u0431\u043E\u043B\u044C\u0448\u0435`);
      box.append(el3("span", "", label), down, el3("b", "", ""), up);
      return box;
    };
    const stats = el3("div", "qrp-editor__stats");
    stats.append(stat("\u0412\u043E\u0437\u0440\u0430\u0441\u0442", "age"), stat("\u0412\u0435\u0441", "weight"));
    names.append(field4("\u0418\u043C\u044F", "name"), field4("\u0424\u0430\u043C\u0438\u043B\u0438\u044F", "surname"));
    who.append(names, stats);
    return who;
  }
  var init_identity = __esm({
    "resources/[qrp]/qrp-characters/nui/src/identity.ts"() {
      "use strict";
      init_dom();
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/editor.ts
  function rememberHairIcon(sex2, drawable, image) {
    const person = sex2 === 1 ? 1 : 0;
    hairIcons = hairIcons.filter((row2) => row2.sex !== person || row2.drawable !== drawable);
    if (image.startsWith("data:image/")) hairIcons.push({ sex: person, drawable, image });
  }
  function icon(src, label, attrs, pressed = false) {
    const node = el3("button");
    node.type = "button";
    node.setAttribute("aria-label", label);
    node.setAttribute("aria-pressed", String(pressed));
    for (const [key, value] of Object.entries(attrs)) node.dataset[key] = value;
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    node.append(img);
    return node;
  }
  function mountEditor(root, identity, hooks, initial, sexOpen = true, lookOnly = false) {
    const state = fresh();
    const preset = identity.given != null ? { name: identity.given, surname: identity.family ?? "" } : splitFivemName(identity.name);
    state.name = preset.name;
    state.surname = preset.surname;
    if (initial) seedDraft(state, initial);
    let token = 0;
    const frame = el3("div", "qrp-enter is-editor");
    const editor = el3("div", `qrp-editor${lookOnly ? " is-booth" : ""}`);
    const aside = el3("aside", "qrp-editor__data");
    if (lookOnly) frame.style.pointerEvents = "none";
    const sex2 = el3("div", "qrp-editor__sex");
    sex2.setAttribute("role", "group");
    sex2.append(
      icon(`${asset}/female.svg`, "\u041C\u0443\u0436\u0441\u043A\u043E\u0439", { sex: "0" }, true),
      icon(`${asset}/male.svg`, "\u0416\u0435\u043D\u0441\u043A\u0438\u0439", { sex: "1" }, false)
    );
    const sexRow = el3("div", "qrp-editor__sexrow");
    sexRow.append(sex2, el3("p", "qrp-editor__hint", sexOpen ? "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u043E\u043B\n\u0432\u0430\u0448\u0435\u0433\u043E \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430" : "\u041F\u043E\u043B \u0432\u044B\u0431\u0440\u0430\u043D \u043F\u0440\u0438 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0438"));
    if (!sexOpen) for (const button of sex2.querySelectorAll("button")) button.disabled = true;
    if (!lookOnly) aside.append(sexRow, personCard(state));
    const tools = el3("div", "qrp-editor__tools");
    const fault2 = el3("p", "qrp-editor__fault");
    fault2.hidden = true;
    fault2.textContent = "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C";
    tools.append(fault2);
    const rail = el3("nav", "qrp-editor__rail");
    rail.setAttribute("aria-label", "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0430");
    const pick2 = el3("div", "qrp-editor__pick");
    const box = el3("div", "qrp-editor__box");
    box.append(rail, pick2);
    const custom = el3("div", "qrp-editor__custom");
    custom.append(tools, box);
    editor.append(...lookOnly ? [custom] : [aside, custom]);
    frame.append(editor);
    root.append(frame);
    const look = () => draftLook(state);
    function push() {
      const mark = ++token;
      void hooks.onLook(look()).then((applied) => {
        if (!applied || mark !== token) return;
      });
    }
    function hairList() {
      const extras = hairIcons.filter((row2) => row2.sex === state.sex && row2.drawable > 0).map((row2) => row2.drawable);
      return [0, ...extras];
    }
    function hairSrc(drawable) {
      const custom2 = hairIcons.find((row2) => row2.sex === state.sex && row2.drawable === drawable && row2.image);
      if (custom2) return custom2.image;
      const folder = state.sex === 1 ? "female" : "male";
      const mark = state.sex === 1 ? "f" : "m";
      return `${asset}/hairs/${folder}/${mark}${drawable}.jpg`;
    }
    function step(label, key, prefix) {
      const row2 = el3("div", "qrp-ed__step");
      const down = el3("button", "", "\u2212");
      down.type = "button";
      down.dataset.step = key;
      down.dataset.dir = "-1";
      const up = el3("button", "", "+");
      up.type = "button";
      up.dataset.step = key;
      up.dataset.dir = "1";
      const value = el3("span", "", `${prefix} ${state[key]}`);
      value.dataset.value = key;
      value.dataset.prefix = prefix;
      row2.append(down, value, up);
      const named = el3("div", "qrp-ed__line");
      named.append(el3("p", "", label), row2);
      return named;
    }
    function markRange(input) {
      const min = Number(input.min);
      const max = Number(input.max);
      const span = max - min;
      const portion = span === 0 ? 0 : (Number(input.value) - min) / span * 100;
      input.style.setProperty("--p", `${portion}%`);
    }
    function range(key, value, min, max) {
      const input = document.createElement("input");
      input.type = "range";
      input.min = String(min);
      input.max = String(max);
      input.value = String(value);
      input.dataset.key = key;
      markRange(input);
      return input;
    }
    function swatches2(key) {
      const wrap = el3("div", "qrp-ed__swatches");
      colors.forEach((color, index) => {
        const node = el3("button");
        node.type = "button";
        node.dataset.swatch = key;
        node.dataset.i = String(index);
        node.style.background = color;
        node.setAttribute("aria-pressed", String(index === state[key]));
        node.setAttribute("aria-label", String(index));
        wrap.append(node);
      });
      return wrap;
    }
    function pair(left, leftKey, right = "", rightKey) {
      const wrap = el3("div", right && rightKey ? "qrp-ed__pair" : "qrp-ed__colors");
      const first = el3("div");
      first.append(el3("p", "", left), swatches2(leftKey));
      wrap.append(first);
      if (right && rightKey) {
        const second = el3("div");
        second.append(el3("p", "", right), swatches2(rightKey));
        wrap.append(second);
      }
      return wrap;
    }
    function iconGrid(folder, count, key) {
      const grid = el3("div", "qrp-ed__grid");
      for (let index = 0; index < count; index += 1) {
        const node = icon(`${asset}/${folder}/${index}.png`, String(index), { icon: key, i: String(index) }, state[key] === index);
        node.classList.add("qrp-ed__shot");
        grid.append(node);
      }
      return grid;
    }
    function paint(keep) {
      const previous = pick2.querySelector(".qrp-ed__scroll");
      const top = previous instanceof HTMLElement ? previous.scrollTop : 0;
      rail.replaceChildren();
      pages.forEach(([name, label], index) => {
        rail.append(icon(`${asset}/${name}.svg`, label, { page: String(index) }, state.page === index));
      });
      for (const node of sex2.querySelectorAll("button")) node.setAttribute("aria-pressed", String(node.dataset.sex === String(state.sex)));
      const ageNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(1) b");
      const weightNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(2) b");
      if (ageNode) ageNode.textContent = String(state.age);
      if (weightNode) weightNode.textContent = `${state.weight} \u043A\u0433`;
      pick2.replaceChildren(pageBody());
      const scroll = pick2.querySelector(".qrp-ed__scroll");
      if (keep && scroll instanceof HTMLElement) scroll.scrollTop = top;
    }
    function clothes() {
      return el3("div", "qrp-ed__scroll");
    }
    function pageBody() {
      if (state.page === 0) return parents();
      if (state.page === 1) return face();
      if (state.page === 2) return hair();
      if (state.page === 3) return body();
      return clothes();
    }
    function parents() {
      const split = el3("div", "qrp-ed__split");
      const side = el3("div", "qrp-ed__side is-ends");
      const mixes = el3("div", "qrp-ed__mixes");
      const mix = (title, label, key) => {
        const slide = el3("div", "qrp-ed__vslide");
        const track = el3("div", "qrp-ed__vtrack");
        const input = range(key, state[key], 0, 100);
        input.setAttribute("aria-label", label);
        track.append(input);
        slide.append(el3("span", "", title), track);
        return slide;
      };
      mixes.append(mix("\u0421\u0445\u043E\u0436\u0435\u0441\u0442\u044C", "\u041D\u0430 \u043A\u043E\u0433\u043E \u043F\u043E\u0445\u043E\u0436", "shape"), mix("\u041A\u043E\u0436\u0430", "\u0427\u0435\u0439 \u0446\u0432\u0435\u0442 \u043A\u043E\u0436\u0438", "skin"));
      side.append(icon(`${asset}/man.svg`, "\u041E\u0442\u0435\u0446", { item: "0" }, state.item === 0), icon(`${asset}/woman.svg`, "\u041C\u0430\u0442\u044C", { item: "1" }, state.item === 1));
      const names = state.item === 1 ? mothers : fathers;
      const kind3 = state.item === 1 ? "female" : "male";
      const selected = state.item === 1 ? state.mother : state.father;
      const grid = el3("div", "qrp-ed__grid");
      names.forEach((name, index) => {
        const node = icon(`${asset}/parents/${kind3}_${index}.png`, name, { parent: String(index) }, index === selected);
        node.classList.add("qrp-ed__shot");
        grid.append(node);
      });
      const scroll = el3("div", "qrp-ed__scroll");
      scroll.append(grid);
      const column = el3("div", "qrp-ed__heritage");
      column.append(scroll, mixes);
      split.append(side, column);
      return split;
    }
    function face() {
      const split = sidePage(faceSubs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
      const [from, to] = faceSlices[state.sub] ?? [0, 6];
      const pad = facePads[state.sub] ?? null;
      const scroll = el3("div", "qrp-ed__scroll");
      if (pad) scroll.append(mountFacePad(state.features, pad, push));
      for (let index = from; index < to; index += 1) {
        if (pad && (index === pad.x || index === pad.y)) continue;
        const line = el3("label", "qrp-ed__slide");
        const value = el3("b", "", String(state.features[index] ?? 0));
        value.dataset.feature = String(index);
        line.append(el3("span", "", features[index] ?? ""), value, range(`feature-${index}`, state.features[index] ?? 0, -100, 100));
        scroll.append(line);
      }
      if (faceSubs[state.sub]?.[0] === "eye") scroll.append(step("\u0426\u0432\u0435\u0442 \u0433\u043B\u0430\u0437", "eyeColor", "\u0426\u0432\u0435\u0442"));
      split.append(scroll);
      return split;
    }
    function sidePage(buttons) {
      const split = el3("div", "qrp-ed__split");
      const side = el3("div", "qrp-ed__side");
      side.append(...buttons);
      split.append(side);
      return split;
    }
    function hair() {
      const female2 = state.sex === 1;
      const subs = female2 ? [["hair", "\u0412\u043E\u043B\u043E\u0441\u044B"], ["brow", "\u0411\u0440\u043E\u0432\u0438"], ["eye", "\u0413\u043B\u0430\u0437\u0430"], ["blush", "\u0420\u0443\u043C\u044F\u043D\u0430"], ["make-up", "\u041F\u043E\u043C\u0430\u0434\u0430"]] : [["hair", "\u0412\u043E\u043B\u043E\u0441\u044B"], ["brow", "\u0411\u0440\u043E\u0432\u0438"], ["beard", "\u0411\u043E\u0440\u043E\u0434\u0430"]];
      const split = sidePage(subs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
      const scroll = el3("div", "qrp-ed__scroll");
      const tone = (label, style, opacity, color) => {
        scroll.append(step(label, style, label), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", opacity, state[opacity]), pair("\u0426\u0432\u0435\u0442", color));
      };
      if (state.sub === 0) {
        const grid = el3("div", "qrp-ed__grid");
        hairList().forEach((id) => {
          const node = icon(hairSrc(id), id === 0 ? "\u041B\u044B\u0441\u044B\u0439" : String(id), { hair: String(id) }, state.hair === id);
          node.classList.add("qrp-ed__shot");
          grid.append(node);
        });
        scroll.append(grid, pair("\u041E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0446\u0432\u0435\u0442", "hairColor", "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0446\u0432\u0435\u0442", "hairColor2"));
      } else if (state.sub === 1) {
        scroll.append(iconGrid("brows", 34, "brow"), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "browOpacity", state.browOpacity), pair("\u0426\u0432\u0435\u0442 \u0431\u0440\u043E\u0432\u0435\u0439", "browColor"));
      } else if (!female2) {
        scroll.append(iconGrid("beards", 29, "beard"), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "beardOpacity", state.beardOpacity), pair("\u0426\u0432\u0435\u0442 \u0431\u043E\u0440\u043E\u0434\u044B", "beardColor"));
      } else if (state.sub === 2) tone("\u0413\u043B\u0430\u0437\u0430", "makeup", "makeupOpacity", "makeupColor");
      else if (state.sub === 3) tone("\u0420\u0443\u043C\u044F\u043D\u0430", "blush", "blushOpacity", "blushColor");
      else tone("\u041F\u043E\u043C\u0430\u0434\u0430", "lipstick", "lipstickOpacity", "lipstickColor");
      split.append(scroll);
      return split;
    }
    function rangeLine(label, key, value) {
      const line = el3("label", "qrp-ed__slide");
      line.append(el3("span", "", label), el3("b", "", String(value)), range(key, value, 0, 100));
      return line;
    }
    function body() {
      const scroll = el3("div", "qrp-ed__scroll");
      const rows = [
        ["\u041F\u0440\u044B\u0449\u0438", "blemishes", "blemishesOpacity", "\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C"],
        ["\u0426\u0432\u0435\u0442 \u043B\u0438\u0446\u0430", "complexion", "complexionOpacity", "\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C"],
        ["\u0417\u0430\u0433\u0430\u0440", "sun", "sunOpacity", "\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C"],
        ["\u0412\u0435\u0441\u043D\u0443\u0448\u043A\u0438", "freckles", "frecklesOpacity", "\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C"],
        ["\u0421\u0442\u0430\u0440\u0435\u043D\u0438\u0435", "aging", "agingOpacity", "\u041F\u0440\u043E\u0437\u0440\u0430\u0447\u043D\u043E\u0441\u0442\u044C \u0441\u0442\u0430\u0440\u0435\u043D\u0438\u044F"]
      ];
      for (const [label, style, opacity, fade] of rows) scroll.append(step(label, style, label), rangeLine(fade, opacity, state[opacity]));
      scroll.append(step("\u0412\u043E\u043B\u043E\u0441\u044B \u043D\u0430 \u0433\u0440\u0443\u0434\u0438", "chest", "\u0412\u043E\u043B\u043E\u0441\u044B \u043D\u0430 \u0433\u0440\u0443\u0434\u0438"), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "chestOpacity", state.chestOpacity), pair("\u0426\u0432\u0435\u0442", "chestColor"));
      return scroll;
    }
    function roll(key, dir) {
      const max = styleMax[key];
      state[key] = (state[key] + dir + max) % max;
    }
    editor.addEventListener("input", (event) => {
      const node = event.target;
      if (!(node instanceof HTMLInputElement) || !node.dataset.key) return;
      const key = node.dataset.key;
      const value = Number(node.value);
      if (node.type === "range") markRange(node);
      if (key.startsWith("feature-")) {
        const index = Number(key.slice(8));
        state.features[index] = value;
        const badge = node.parentElement?.querySelector("b");
        if (badge) badge.textContent = String(value);
      } else if (key === "shape" || key === "skin" || key.endsWith("Opacity")) {
        state[key] = value;
        const badge = node.parentElement?.querySelector("b");
        if (badge) badge.textContent = String(value);
      }
      push();
    });
    editor.addEventListener("click", (event) => {
      const node = event.target.closest("button");
      if (!node || node.disabled) return;
      if (node.dataset.stat === "age" || node.dataset.stat === "weight") {
        const dir = Number(node.dataset.dir) || 0;
        if (node.dataset.stat === "age") {
          state.age = Math.min(80, Math.max(18, state.age + dir));
          const preset2 = agingFromAge(state.age);
          state.aging = preset2.aging;
          state.agingOpacity = preset2.opacity;
        } else state.weight = Math.min(150, Math.max(45, state.weight + dir));
        paint(true);
        push();
        return;
      }
      const keep = node.dataset.page == null && node.dataset.sub == null && node.dataset.sex == null && node.dataset.item == null && node.dataset.act !== "random";
      if (node.dataset.page) state.page = Number(node.dataset.page);
      if (node.dataset.sub) state.sub = Number(node.dataset.sub);
      if (node.dataset.sex) {
        state.sex = Number(node.dataset.sex);
        if (!hairList().includes(state.hair)) state.hair = 0;
        if (state.sex === 0 && state.sub > 2) state.sub = 2;
      }
      if (node.dataset.item) state.item = Number(node.dataset.item);
      if (node.dataset.parent) {
        if (state.item === 1) state.mother = Number(node.dataset.parent);
        else state.father = Number(node.dataset.parent);
      }
      if (node.dataset.hair) state.hair = Number(node.dataset.hair);
      if (node.dataset.cloth) {
        const index = Number(node.dataset.i);
        const group = Number(node.dataset.cloth);
        if (group === 0) state.top = index;
        else if (group === 1) state.pants = index;
        else state.shoes = index;
      }
      const iconKey = node.dataset.icon;
      if (iconKey === "brow" || iconKey === "beard") state[iconKey] = Number(node.dataset.i);
      const swatch = node.dataset.swatch;
      if (swatch && !(swatch in styleMax) && (swatch.endsWith("Color") || swatch === "hairColor2")) state[swatch] = Number(node.dataset.i);
      const stepKey = node.dataset.step;
      if (stepKey && stepKey in styleMax) roll(stepKey, Number(node.dataset.dir));
      if (node.dataset.page) state.sub = 0;
      paint(keep);
      push();
    });
    function shuffle() {
      state.father = Math.floor(Math.random() * fathers.length);
      state.mother = Math.floor(Math.random() * mothers.length);
      state.shape = Math.floor(Math.random() * 101);
      state.skin = Math.floor(Math.random() * 101);
      state.hair = 0;
      state.hairColor = Math.floor(Math.random() * colors.length);
      state.hairColor2 = Math.floor(Math.random() * colors.length);
      state.brow = Math.floor(Math.random() * 34);
      if (state.sex === 1) {
        state.makeup = Math.floor(Math.random() * makeupCount);
        state.blush = Math.floor(Math.random() * blushCount);
        state.lipstick = Math.floor(Math.random() * lipstickCount);
        state.makeupColor = Math.floor(Math.random() * colors.length);
        state.blushColor = Math.floor(Math.random() * colors.length);
        state.lipstickColor = Math.floor(Math.random() * colors.length);
        state.makeupOpacity = 100;
        state.blushOpacity = 100;
        state.lipstickOpacity = 100;
      } else state.beard = Math.floor(Math.random() * 22);
      state.features = state.features.map(() => Math.floor(Math.random() * 201) - 100);
      paint(true);
      push();
    }
    function create(button) {
      const name = state.name.trim().replace(/\s+/g, " ");
      const surname = state.surname.trim().replace(/\s+/g, " ");
      state.name = name;
      state.surname = surname;
      if (!name) {
        fault2.textContent = "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0438\u043C\u044F";
        fault2.hidden = false;
        return;
      }
      button.disabled = true;
      fault2.hidden = true;
      void hooks.onDone({ ...look(), name, surname }).then((ok) => {
        if (ok || !button.isConnected) return;
        button.disabled = false;
        fault2.textContent = "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C";
        fault2.hidden = false;
      });
    }
    function wearPrompt(text) {
      return hooks.onReal(state.sex, text).then((value) => {
        const row2 = value && typeof value === "object" ? value : {};
        const face2 = row2.ok === true ? readFace(row2.face) : null;
        if (!face2) return typeof row2.error === "string" && row2.error ? row2.error : "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C";
        const father = fatherIds.indexOf(face2.father);
        const mother = motherIds.indexOf(face2.mother);
        if (father >= 0) state.father = father;
        if (mother >= 0) state.mother = mother;
        state.shape = face2.shape;
        state.skin = face2.shape;
        state.eyeColor = face2.eye;
        state.features = face2.features.slice();
        paint(true);
        push();
        return "";
      });
    }
    function wearPreset(text) {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        return "\u041F\u0440\u0435\u0441\u0435\u0442 \u043D\u0435 \u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F";
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "\u041F\u0440\u0435\u0441\u0435\u0442 \u043D\u0435 \u0447\u0438\u0442\u0430\u0435\u0442\u0441\u044F";
      const row2 = parsed;
      seedDraft(state, row2);
      if (typeof row2.name === "string") state.name = row2.name.trim().slice(0, 40);
      if (typeof row2.surname === "string") state.surname = row2.surname.trim().slice(0, 40);
      if (!hairList().includes(state.hair)) state.hair = 0;
      const given = aside.querySelector("[aria-label='\u0418\u043C\u044F']");
      const family = aside.querySelector("[aria-label='\u0424\u0430\u043C\u0438\u043B\u0438\u044F']");
      if (given) given.value = state.name;
      if (family) family.value = state.surname;
      paint(true);
      push();
      return "";
    }
    if (!lookOnly) mountDock(editor, { onBack: () => hooks.onBack(), onCreate: create, onRandom: shuffle, onPrompt: wearPrompt, onPreset: wearPreset });
    else {
      const node = editor;
      node.setBoothSex = (value) => {
        const next = value === 1 ? 1 : 0;
        if (state.sex === next) return;
        state.sex = next;
        if (!hairList().includes(state.hair)) state.hair = 0;
        if (state.sex === 0 && state.sub > 2) state.sub = 2;
        paint(true);
        push();
      };
    }
    paint(false);
    push();
  }
  var here, asset, styleMax, hairIcons;
  var init_editor = __esm({
    "resources/[qrp]/qrp-characters/nui/src/editor.ts"() {
      "use strict";
      init_face();
      init_look();
      init_data();
      init_draft();
      init_dock();
      init_dom();
      init_face_pad();
      init_identity();
      here = window.GetParentResourceName?.() ?? "";
      asset = here === "qrp-admin" ? "nui://qrp-characters/nui/assets" : "assets";
      styleMax = { eyeColor: 32, freckles: freckleCount, aging: agingCount, beard: 22, makeup: makeupCount, blush: blushCount, lipstick: lipstickCount, blemishes: blemishCount, complexion: complexionCount, sun: sunCount, chest: chestCount };
      hairIcons = [];
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/look-mount.ts
  function mountLook(root, sex2, onLook) {
    mountEditor(root, { name: "", id: "" }, {
      onBack: () => void 0,
      onDone: async () => true,
      onLook: async (look) => {
        onLook(look);
        return look;
      },
      onReal: async () => ({ ok: false })
    }, { sex: sex2 === 1 ? 1 : 0 }, false, true);
    return root.querySelector(".qrp-editor");
  }
  var init_look_mount = __esm({
    "resources/[qrp]/qrp-characters/nui/src/look-mount.ts"() {
      "use strict";
      init_editor();
    }
  });

  // resources/[qrp]/qrp-characters/src/hair-names.ts
  function hiddenHair(sex2, drawable) {
    if (sex2 === 1) return false;
    if (drawable === 23) return true;
    return drawable >= 37 && drawable <= 71;
  }
  var male, female, namedHairCount;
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
      namedHairCount = { male: male.length, female: female.length };
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/capture.ts
  function shader(gl, type, source) {
    const node = gl.createShader(type);
    if (!node) return null;
    gl.shaderSource(node, source);
    gl.compileShader(node);
    return node;
  }
  function gameTexture(gl) {
    const texture = gl.createTexture();
    if (!texture) return null;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }
  function nextFrame() {
    return new Promise((resolve) => requestAnimationFrame(() => resolve(void 0)));
  }
  function darkCrop(pixels, width, x, y, side) {
    let sum = 0;
    let count = 0;
    const step = Math.max(1, Math.floor(side / 20));
    for (let py = y; py < y + side; py += step) {
      for (let px = x; px < x + side; px += step) {
        const index = (py * width + px) * 4;
        sum += pixels[index] + pixels[index + 1] + pixels[index + 2];
        count += 1;
      }
    }
    return count > 0 && sum / count < 18;
  }
  async function captureFrame(rect) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { preserveDrawingBuffer: true, antialias: false });
    if (!gl) return "";
    const width = Math.max(1, Math.round(window.innerWidth));
    const height = Math.max(1, Math.round(window.innerHeight));
    canvas.width = width;
    canvas.height = height;
    const program = gl.createProgram();
    const vs = shader(gl, gl.VERTEX_SHADER, vertex);
    const fs = shader(gl, gl.FRAGMENT_SHADER, fragment);
    if (!program || !vs || !fs) return "";
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);
    const texture = gameTexture(gl);
    if (!texture) return "";
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1,
      -1,
      0,
      0,
      1,
      -1,
      1,
      0,
      -1,
      1,
      0,
      1,
      1,
      1,
      1,
      1
    ]), gl.STATIC_DRAW);
    const stride = 16;
    const position = gl.getAttribLocation(program, "a_position");
    const texcoord = gl.getAttribLocation(program, "a_texcoord");
    gl.enableVertexAttribArray(position);
    gl.enableVertexAttribArray(texcoord);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, stride, 0);
    gl.vertexAttribPointer(texcoord, 2, gl.FLOAT, false, stride, 8);
    gl.viewport(0, 0, width, height);
    const side = Math.max(1, Math.round(Math.min(rect.width, rect.height)));
    const x = Math.max(0, Math.round(rect.left + (rect.width - side) / 2));
    const y = Math.max(0, Math.round(rect.top + (rect.height - side) / 2));
    const read = () => {
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (darkCrop(pixels, width, x, y, side)) return "";
      const shot2 = document.createElement("canvas");
      shot2.width = 400;
      shot2.height = 400;
      const context = shot2.getContext("2d");
      if (!context) return "";
      const source = document.createElement("canvas");
      source.width = width;
      source.height = height;
      const bitmap = source.getContext("2d");
      if (!bitmap) return "";
      const image2 = bitmap.createImageData(width, height);
      image2.data.set(pixels);
      bitmap.putImageData(image2, 0, 0);
      context.drawImage(source, x, y, side, side, 0, 0, 400, 400);
      return shot2.toDataURL("image/jpeg", 0.82);
    };
    let image = read();
    for (let attempt = 0; !image && attempt < 2; attempt += 1) {
      await nextFrame();
      image = read();
    }
    return image;
  }
  var vertex, fragment;
  var init_capture = __esm({
    "resources/[qrp]/qrp-admin/nui/src/capture.ts"() {
      "use strict";
      vertex = `
attribute vec2 a_position;
attribute vec2 a_texcoord;
varying vec2 v_texcoord;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
  v_texcoord = a_texcoord;
}`;
      fragment = `
precision mediump float;
varying vec2 v_texcoord;
uniform sampler2D u_texture;
void main() {
  gl_FragColor = texture2D(u_texture, vec2(v_texcoord.x, 1.0 - v_texcoord.y));
}`;
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/hair-icons.ts
  function editorIcon(file) {
    const host = window;
    const base = typeof host.GetParentResourceName === "function" ? "nui://qrp-characters/nui/assets" : "/qrp/qrp-characters/nui/assets";
    return `<img src="${base}/${file}.svg" alt="">`;
  }
  function markIcon(button, glyph, label) {
    button.type = "button";
    button.className = "qrp-admin__mark qrp-admin__icon";
    button.setAttribute("aria-label", label);
    button.innerHTML = glyphs[glyph] ?? "";
  }
  function iconTab(on) {
    return `qrp-admin__mark qrp-admin__icon${on ? " is-on" : ""}`;
  }
  var svg, stroke, glyphs;
  var init_hair_icons = __esm({
    "resources/[qrp]/qrp-admin/nui/src/hair-icons.ts"() {
      "use strict";
      svg = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
      stroke = `fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;
      glyphs = {
        back: svg(`<path ${stroke} d="M15 5 8 12l7 7"/>`),
        hair: editorIcon("hair"),
        brow: editorIcon("brow"),
        beard: editorIcon("beard"),
        freckles: editorIcon("body"),
        male: svg(`<circle cx="9.6" cy="14.6" r="5.2" ${stroke}/><path ${stroke} d="m13.4 10.8 6-6M19.4 4.8h-4.6M19.4 4.8v4.6"/>`),
        female: svg(`<circle cx="12" cy="8.2" r="5.2" ${stroke}/><path ${stroke} d="M12 13.4V21M8.6 17.2h6.8"/>`),
        save: svg(`<path ${stroke} d="M6 4h9l3 3v13H6z"/><path ${stroke} d="M8 4v5h7M8 20v-6h8v6"/>`),
        drop: svg(`<path ${stroke} d="M5 7h14M9 7V5h6v2M8 7l1 13h6l1-13"/>`),
        ask: svg(`<path ${stroke} d="M12 3.2 13.5 8.4 18.8 10 13.5 11.6 12 16.8 10.5 11.6 5.2 10 10.5 8.4z"/>`)
      };
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/hairs-view.ts
  function meters(value) {
    if (!Number.isFinite(value)) return 0;
    return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
  }
  function turn(value) {
    let next = Math.round(value) % 360;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    return next;
  }
  function readSpot(value) {
    if (!value || typeof value !== "object") return null;
    const row2 = value;
    const id = typeof row2.id === "string" ? row2.id : "";
    const name = typeof row2.name === "string" ? row2.name : "";
    if (!/^[a-z0-9]{6,16}$/.test(id) || !name) return null;
    return {
      id,
      name,
      x: meters(Number(row2.x)),
      y: meters(Number(row2.y)),
      z: meters(Number(row2.z)),
      h: turn(Number(row2.h)),
      roomX: meters(Number(row2.roomX)),
      roomY: meters(Number(row2.roomY)),
      roomZ: meters(Number(row2.roomZ))
    };
  }
  function readSpots(value) {
    const rows = value && typeof value === "object" ? value.spots : null;
    const list = Array.isArray(rows) ? rows.flatMap((item) => {
      const spot = readSpot(item);
      return spot ? [spot] : [];
    }) : [];
    list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    return list;
  }
  function aiBadge() {
    const mark = el4("span", "qrp-admin__ai", "AI");
    mark.setAttribute("aria-label", "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043E\u0442 AI");
    return mark;
  }
  function el4(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function readRow(value) {
    if (!value || typeof value !== "object") return null;
    const row2 = value;
    const drawable = Number(row2.drawable);
    const part = kinds.some((item) => item[0] === row2.kind) ? String(row2.kind) : "";
    if (!part || !Number.isInteger(drawable) || drawable < 0 || typeof row2.name !== "string") return null;
    return {
      kind: part,
      sex: row2.sex === 1 ? 1 : 0,
      drawable,
      name: row2.name,
      ai: row2.ai === true,
      added: row2.added === true,
      enabled: row2.enabled === true,
      image: typeof row2.image === "string" ? row2.image : "",
      shot: row2.shot === true
    };
  }
  function readHairBook(value) {
    const rows = value && typeof value === "object" ? value.rows : null;
    return Array.isArray(rows) ? rows.flatMap((item) => {
      const row2 = readRow(item);
      if (!row2 || row2.kind === "hair" && hiddenHair(row2.sex, row2.drawable)) return [];
      return [row2];
    }) : [];
  }
  function hairsForm(post, back, ready, onIcon, start = "hair") {
    if (!session) {
      session = kinds.some((item) => item[0] === start) ? start : "hair";
      kind = session;
      picked = 0;
    }
    const wrap = el4("div", "qrp-admin__stack qrp-admin__hair-form");
    const backButton = el4("button");
    markIcon(backButton, "back", "\u041D\u0430\u0437\u0430\u0434");
    const kindButtons = kinds.map(([id, label]) => {
      const button = el4("button");
      markIcon(button, id, label);
      button.dataset.kind = id;
      return button;
    });
    const male2 = el4("button");
    const female2 = el4("button");
    markIcon(male2, "male", "\u041C\u0443\u0436\u0441\u043A\u0438\u0435");
    markIcon(female2, "female", "\u0416\u0435\u043D\u0441\u043A\u0438\u0435");
    const tools = el4("div", "qrp-admin__tools");
    const sexTools = el4("div", "qrp-admin__tools");
    tools.append(backButton, ...kindButtons);
    sexTools.append(male2, female2);
    const body = el4("div", "qrp-admin__hair");
    wrap.append(tools, sexTools, body);
    const field4 = (label, value, apply) => {
      const box = el4("label", "qrp-admin__aim-field", label);
      const input = document.createElement("input");
      input.type = "number";
      input.step = "0.01";
      input.min = "-5";
      input.max = "5";
      input.value = value.toFixed(2);
      input.addEventListener("change", () => {
        const next = meters(Number(input.value));
        input.value = next.toFixed(2);
        apply(next);
      });
      box.append(input);
      return box;
    };
    const forgetPick = () => {
      chosen = "";
      const pick2 = aimNode?.querySelector("select");
      if (pick2 instanceof HTMLSelectElement) pick2.value = "";
    };
    const wearSpot = (spot) => {
      chosen = spot.id;
      aimX = spot.x;
      aimY = spot.y;
      aimH = spot.h;
      pedZ = spot.z;
      roomX = spot.roomX;
      roomY = spot.roomY;
      roomZ = spot.roomZ;
      void post("hair-spot", spot);
    };
    const aimPad = () => {
      const pad = el4("div", "qrp-admin__aim");
      const picks = el4("div", "qrp-admin__aim-pick");
      const select = document.createElement("select");
      select.className = "qrp-admin__aim-select";
      const blank = document.createElement("option");
      blank.value = "";
      blank.textContent = spots.length ? "\u041F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435" : "\u041D\u0435\u0442 \u0441\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u044B\u0445";
      select.append(blank);
      for (const spot of spots) {
        const option = document.createElement("option");
        option.value = spot.id;
        option.textContent = spot.name;
        select.append(option);
      }
      select.value = spots.some((spot) => spot.id === chosen) ? chosen : "";
      select.addEventListener("change", () => {
        const spot = spots.find((item) => item.id === select.value);
        if (!spot) {
          chosen = "";
          return;
        }
        wearSpot(spot);
        paint();
      });
      const name = document.createElement("input");
      name.type = "text";
      name.maxLength = 24;
      name.placeholder = "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435";
      name.value = draft;
      name.addEventListener("input", () => {
        draft = name.value;
      });
      const save = el4("button");
      markIcon(save, "save", "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C");
      save.addEventListener("click", () => {
        const title = draft.trim().replace(/\s+/g, " ");
        if (!title) return;
        const spot = { x: aimX, y: aimY, z: pedZ, h: aimH, roomX, roomY, roomZ };
        void post("hair-spots", { op: "save", name: title, spot }).then((value) => {
          spots = readSpots(value);
          const made = spots.find((item) => item.name === title);
          if (made) {
            chosen = made.id;
            draft = "";
          }
          paint();
        });
      });
      const drop = el4("button");
      markIcon(drop, "drop", "\u0423\u0434\u0430\u043B\u0438\u0442\u044C");
      drop.disabled = !spots.some((spot) => spot.id === chosen);
      drop.addEventListener("click", () => {
        if (!chosen) return;
        void post("hair-spots", { op: "drop", id: chosen }).then((value) => {
          spots = readSpots(value);
          chosen = "";
          paint();
        });
      });
      picks.append(select, name, save, drop);
      const freeze = el4("button", `qrp-admin__mark${held ? " is-on" : ""}`, held ? "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u043D" : "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C");
      freeze.type = "button";
      freeze.addEventListener("click", () => {
        held = !held;
        freeze.classList.toggle("is-on", held);
        freeze.textContent = held ? "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u043D" : "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u043E\u0432\u0430\u0442\u044C";
        void post("hair-aim", { action: "hold" });
      });
      const interior = el4("div", "qrp-admin__aim-row");
      interior.append(
        field4("X", roomX, (next) => {
          forgetPick();
          roomX = next;
          void post("hair-aim", { action: "room-x", value: next });
        }),
        field4("Y", roomY, (next) => {
          forgetPick();
          roomY = next;
          void post("hair-aim", { action: "room-y", value: next });
        }),
        field4("Z", roomZ, (next) => {
          forgetPick();
          roomZ = next;
          void post("hair-aim", { action: "room-z", value: next });
        })
      );
      const character = el4("div", "qrp-admin__aim-row");
      character.append(field4("\u0412\u044B\u0441\u043E\u0442\u0430", pedZ, (next) => {
        forgetPick();
        pedZ = next;
        void post("hair-aim", { action: "ped-z", value: next });
      }));
      const characterMoves = el4("div", "qrp-admin__aim-row");
      const cameraMoves = el4("div", "qrp-admin__aim-row");
      const group = (title, ...rows) => {
        const box = el4("section", "qrp-admin__aim-group");
        box.append(el4("h3", "", title), ...rows);
        return box;
      };
      for (const [label, action, title] of moves) {
        const button = el4("button", "qrp-admin__mark", label);
        button.type = "button";
        button.title = title;
        button.setAttribute("aria-label", title);
        let timer = 0;
        const send2 = () => {
          if (action === "up") pedZ = meters(pedZ + 0.02);
          if (action === "down") pedZ = meters(pedZ - 0.02);
          if (action === "left") aimX = meters(aimX - 0.02);
          if (action === "right") aimX = meters(aimX + 0.02);
          if (action === "near") aimY = meters(aimY - 0.02);
          if (action === "far") aimY = meters(aimY + 0.02);
          if (action === "turn-left") aimH = turn(aimH - 5);
          if (action === "turn-right") aimH = turn(aimH + 5);
          if (action !== "hold") forgetPick();
          const height = character.querySelector("input");
          if (height && (action === "up" || action === "down")) height.value = pedZ.toFixed(2);
          void post("hair-aim", { action });
        };
        const stop = () => {
          window.clearInterval(timer);
          timer = 0;
        };
        button.addEventListener("pointerdown", (event) => {
          event.preventDefault();
          send2();
          stop();
          timer = window.setInterval(send2, 90);
        });
        button.addEventListener("pointerup", stop);
        button.addEventListener("pointerleave", stop);
        button.addEventListener("pointercancel", stop);
        (action === "near" || action === "far" ? cameraMoves : characterMoves).append(button);
      }
      pad.append(freeze, group("\u041F\u0440\u0435\u0441\u0435\u0442\u044B", picks), group("\u0418\u043D\u0442\u0435\u0440\u044C\u0435\u0440", interior), group("\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436", character, characterMoves), group("\u041A\u0430\u043C\u0435\u0440\u0430", cameraMoves));
      return pad;
    };
    const shown = () => book.filter((row2) => row2.kind === kind && row2.sex === sex);
    const current = () => shown().find((row2) => row2.drawable === picked) ?? shown()[0] ?? null;
    const show = (row2) => {
      const key = `${row2.kind}:${row2.sex}:${row2.drawable}`;
      if (ideaFor !== key) {
        ideas = [];
        ideaPick = "";
        ideaFor = "";
      }
      picked = row2.drawable;
      fault = "";
      void post("hair-show", { kind: row2.kind, sex: row2.sex, drawable: row2.drawable });
      paint();
    };
    const applyRow = (value) => {
      const next = readRow(value);
      if (!next) {
        fault = value && typeof value === "object" && typeof value.error === "string" ? value.error : "";
        asking = false;
        paint();
        return;
      }
      fault = "";
      const moved = Array.isArray(value.moved) ? value.moved.flatMap((item) => {
        const row2 = readRow(item);
        return row2 ? [row2] : [];
      }) : [];
      book = book.map((item) => {
        const shift = moved.find((row2) => row2.kind === item.kind && row2.sex === item.sex && row2.drawable === item.drawable);
        if (shift) return { ...item, name: shift.name, ai: false };
        if (item.kind !== next.kind || item.sex !== next.sex || item.drawable !== next.drawable) return item;
        const stock = next.kind === "hair" && next.drawable === 0;
        return { ...item, ...next, name: next.name || item.name, image: next.image || item.image, added: stock ? false : next.added, enabled: stock ? false : next.enabled };
      });
      if (next.kind === "hair" && next.drawable === 0) onIcon?.(next.sex, next.image);
      asking = false;
      paint();
    };
    const paint = () => {
      const previous = body.querySelector(".qrp-admin__goods");
      const kept = previous?.dataset.list === `${kind}:${sex}` ? previous.scrollTop : 0;
      for (const button of kindButtons) button.className = iconTab(button.dataset.kind === kind);
      male2.className = iconTab(sex === 0);
      female2.className = iconTab(sex === 1);
      body.replaceChildren();
      const list = el4("div", "qrp-admin__goods");
      list.dataset.list = `${kind}:${sex}`;
      const rows = shown();
      if (!rows.length) list.append(el4("p", "qrp-admin__empty", "\u0414\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u043F\u043E\u043B\u0430 \u043D\u0435\u0442 \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u043E\u0432."));
      const active = current();
      for (const row2 of rows) {
        const node = el4("button", `qrp-admin__good${active && active.drawable === row2.drawable ? " is-on" : ""}`);
        node.type = "button";
        node.dataset.drawable = String(row2.drawable);
        if (row2.image) {
          const image = document.createElement("img");
          image.alt = "";
          image.src = row2.image;
          node.append(image);
        } else node.append(el4("span", "qrp-admin__blank", "\u0431\u0435\u0437 \u0441\u043D\u0438\u043C\u043A\u0430"));
        const text = el4("div");
        const heading = el4("strong", "");
        heading.append(document.createTextNode(row2.name));
        if (row2.ai) heading.append(aiBadge());
        text.append(heading, el4("span", "", row2.added ? row2.enabled ? "\u041D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435, \u0432\u043E \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u0438" : "\u041D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435" : "\u0422\u043E\u043B\u044C\u043A\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u0435"));
        node.append(text);
        node.addEventListener("click", () => show(row2));
        list.append(node);
      }
      const stage = el4("div", "qrp-admin__stage");
      const glass = el4("div", "qrp-admin__booth-frame");
      const bar = el4("div", "qrp-admin__tools");
      if (active) {
        const shot2 = el4("button", "qrp-admin__cam", "");
        shot2.type = "button";
        shot2.setAttribute("aria-label", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435");
        shot2.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 7l1.2-2h3.6L15 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3zm3 2.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6zm0 1.6a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z"/></svg>`;
        shot2.addEventListener("click", () => {
          void captureFrame(glass.getBoundingClientRect()).then((image) => {
            if (!image) {
              fault = "\u0421\u043D\u0438\u043C\u043E\u043A \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0441\u044F, \u043D\u0430\u0436\u043C\u0438\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.";
              paint();
              return;
            }
            book = book.map((item) => item.kind === active.kind && item.sex === active.sex && item.drawable === active.drawable ? { ...item, image, shot: true } : item);
            if (active.kind === "hair") {
              rememberHairIcon(active.sex, active.drawable, image);
              lookHost?.querySelectorAll(`[data-hair="${active.drawable}"] img`).forEach((node) => {
                node.src = image;
              });
              if (active.drawable === 0) onIcon?.(active.sex, image);
            }
            paint();
            void post("hair-image", { kind: active.kind, sex: active.sex, drawable: active.drawable, image }).then(applyRow);
          });
        });
        const stock = active.kind === "hair" && active.drawable === 0;
        const title = document.createElement("input");
        title.className = "qrp-admin__name";
        title.maxLength = 40;
        title.value = active.name;
        title.setAttribute("aria-label", "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435");
        title.addEventListener("keydown", (event) => {
          if (event.key === "Enter") title.blur();
        });
        title.addEventListener("change", () => {
          const next = title.value.trim();
          if (!next || next === active.name) {
            title.value = active.name;
            return;
          }
          ideas = [];
          ideaPick = "";
          void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "edit", name: next }).then(applyRow);
        });
        const nameRow = el4("div", "qrp-admin__name-row");
        nameRow.append(title);
        if (active.ai) nameRow.append(aiBadge());
        const ask = el4("button");
        markIcon(ask, "ask", "\u0421\u043F\u0440\u043E\u0441\u0438\u0442\u044C AI");
        ask.disabled = asking || !ready() || !active.image;
        ask.addEventListener("click", () => {
          asking = true;
          fault = "";
          ideas = [];
          ideaPick = "";
          ideaFor = `${active.kind}:${active.sex}:${active.drawable}`;
          paint();
          void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "ideas" }).then((value) => {
            asking = false;
            const row2 = value && typeof value === "object" ? value : {};
            const names = Array.isArray(row2.names) ? row2.names.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []) : [];
            const used = new Set(book.map((item) => item.name.trim().toLocaleLowerCase("ru")).filter(Boolean));
            ideas = names.filter((item) => !used.has(item.toLocaleLowerCase("ru")));
            ideaPick = ideas[0] ?? "";
            if (!ideas.length) fault = typeof row2.error === "string" && row2.error ? row2.error : "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u044F \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u044B";
            paint();
          });
        });
        nameRow.append(ask);
        const imageRow = el4("div", "qrp-admin__name-row");
        imageRow.append(shot2);
        if (active.image) {
          const drop = el4("button");
          markIcon(drop, "drop", "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0441\u043D\u0438\u043C\u043E\u043A");
          drop.addEventListener("click", () => {
            ideas = [];
            ideaPick = "";
            void post("hair-image", { kind: active.kind, sex: active.sex, drawable: active.drawable, image: "" }).then(applyRow);
          });
          imageRow.append(drop);
        }
        const headed = (label, row2) => {
          const section = el4("section", "qrp-admin__stage-group");
          section.append(el4("h3", "", label), row2);
          return section;
        };
        if (ideaFor === `${active.kind}:${active.sex}:${active.drawable}` && ideas.length) {
          const sheet = el4("div", "qrp-admin__ideas");
          sheet.append(el4("h3", "", "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u044F"));
          for (const name of ideas) {
            const choice = el4("button", `qrp-admin__idea${name === ideaPick ? " is-on" : ""}`, name);
            choice.type = "button";
            choice.addEventListener("click", () => {
              ideaPick = name;
              paint();
            });
            sheet.append(choice);
          }
          const addName = el4("button", "qrp-admin__enter", "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C");
          addName.type = "button";
          addName.disabled = !ideaPick;
          addName.addEventListener("click", () => {
            const name = ideaPick;
            ideas = [];
            ideaPick = "";
            void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "pick", name }).then(applyRow);
          });
          sheet.append(addName);
          bar.append(sheet);
        }
        bar.append(headed("\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435", nameRow), headed("\u0418\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u0435", imageRow));
        if (!stock) {
          const useRow = el4("div", "qrp-admin__name-row");
          const add = el4("button", "qrp-admin__mark", active.added ? "\u0423\u0434\u0430\u043B\u0438\u0442\u044C" : "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C");
          add.type = "button";
          add.addEventListener("click", () => {
            void post("hair-use", { kind: active.kind, sex: active.sex, drawable: active.drawable, added: !active.added, enabled: false }).then(applyRow);
          });
          const use = el4("button", `qrp-admin__mark${active.enabled ? " is-on" : ""}`, active.enabled ? "\u0412\u043E \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u0438" : "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C");
          use.type = "button";
          use.disabled = !active.added;
          use.addEventListener("click", () => {
            void post("hair-use", { kind: active.kind, sex: active.sex, drawable: active.drawable, added: true, enabled: !active.enabled }).then(applyRow);
          });
          useRow.append(add, use);
          bar.append(useRow);
        }
      }
      stage.append(glass, bar);
      if (active) {
        const stock = active.kind === "hair" && active.drawable === 0;
        aimNode = aimPad();
        stage.append(el4("p", "qrp-admin__note", stock ? "\u041B\u044B\u0441\u044B\u0439 \u0443\u0436\u0435 \u0435\u0441\u0442\u044C \u0432\u043E \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u0438. \u0421\u043D\u0438\u043C\u043E\u043A \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0431\u043D\u043E\u0432\u043B\u044F\u0435\u0442 \u0438\u043A\u043E\u043D\u043A\u0443." : "\u0417\u0430\u0444\u0438\u043A\u0441\u0438\u0440\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0443, \u0441\u0434\u0432\u0438\u043D\u044C\u0442\u0435 \u0432\u044B\u0441\u043E\u0442\u0443 \u0438 \u0438\u043D\u0442\u0435\u0440\u044C\u0435\u0440 \u0438 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0433\u043E\u043B\u043E\u0432\u0443 \u0432 \u043A\u0432\u0430\u0434\u0440\u0430\u0442."));
      } else aimNode = null;
      if (lookHost) {
        for (const node of lookHost.querySelectorAll(".qrp-admin__aim")) {
          if (node.parentElement === lookHost) node.remove();
        }
        if (aimNode) lookHost.append(aimNode);
      }
      if (active?.image && !ready()) stage.append(el4("p", "qrp-admin__note", "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043C\u043E\u0434\u0435\u043B\u044C \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \u0418\u0418."));
      if (fault) stage.append(el4("p", "qrp-admin__note", fault));
      body.append(list, stage);
      if (kept) list.scrollTop = kept;
    };
    const takeShot = (value) => {
      if (!value || typeof value !== "object") return;
      const row2 = value;
      const drawable = Number(row2.drawable);
      const image = typeof row2.image === "string" ? row2.image : "";
      const part = kinds.some((item) => item[0] === row2.kind) ? String(row2.kind) : "";
      if (!part || !Number.isInteger(drawable) || !image.startsWith("data:image/")) return;
      const person = row2.sex === 1 ? 1 : 0;
      let changed = false;
      book = book.map((item) => {
        if (item.kind !== part || item.sex !== person || item.drawable !== drawable || item.image === image) return item;
        changed = true;
        return { ...item, image };
      });
      if (!changed || part !== kind || person !== sex) return;
      const node = wrap.querySelector(`.qrp-admin__goods [data-drawable="${drawable}"]`);
      if (!node) return;
      let imageNode = node.querySelector("img");
      if (!imageNode) {
        node.querySelector(".qrp-admin__blank")?.remove();
        imageNode = document.createElement("img");
        imageNode.alt = "";
        node.prepend(imageNode);
      }
      imageNode.src = image;
    };
    if (shotListener) window.removeEventListener("message", shotListener);
    shotListener = (event) => {
      const data = event.data;
      if (data?.type === "hair-shot") takeShot(data.shot);
    };
    window.addEventListener("message", shotListener);
    const loadShots = () => {
      const key = `${kind}:${sex}`;
      const missing = book.some((item) => item.kind === kind && item.sex === sex && item.shot && !item.image);
      if (!missing || shotsFor === key) return;
      shotsFor = key;
      void post("hair-shots", { kind, sex });
    };
    backButton.addEventListener("click", () => {
      session = "";
      lookGen += 1;
      lookHost?.remove();
      lookHost = null;
      lookNode = null;
      if (shotListener) window.removeEventListener("message", shotListener);
      shotListener = null;
      shotsFor = "";
      void post("hair-stop");
      back();
    });
    for (const button of kindButtons) {
      button.addEventListener("click", () => {
        kind = button.dataset.kind || "hair";
        picked = 0;
        const row2 = current();
        if (row2) show(row2);
        else paint();
        loadShots();
      });
    }
    const openLook = () => {
      const gen = lookGen;
      if (!lookHost || !lookNode) {
        lookHost = document.createElement("div");
        lookHost.className = "qrp-booth-side";
        lookNode = mountLook(lookHost, sex, (look) => {
          void post("hair-look", {
            sex: look.sex,
            face: { father: look.father, mother: look.mother, shape: look.shape, eye: look.eyeColor, features: look.features }
          });
        });
      } else lookNode.setBoothSex?.(sex);
      if (aimNode && lookHost && aimNode.parentElement !== lookHost) lookHost.append(aimNode);
      const host = lookHost;
      queueMicrotask(() => {
        if (gen !== lookGen || !host) return;
        const app = document.getElementById("app");
        if (!app || host.isConnected) return;
        app.append(host);
      });
    };
    male2.addEventListener("click", () => {
      sex = 0;
      picked = 0;
      const row2 = current();
      if (row2) show(row2);
      else paint();
      openLook();
      loadShots();
    });
    female2.addEventListener("click", () => {
      sex = 1;
      picked = 0;
      const row2 = current();
      if (row2) show(row2);
      else paint();
      openLook();
      loadShots();
    });
    void post("hairs").then((value) => {
      book = readHairBook(value);
      shotsFor = "";
      const row2 = current();
      if (row2) show(row2);
      else paint();
      loadShots();
      return post("hair-spots", { op: "list" });
    }).then((value) => {
      spots = readSpots(value);
      if (spots[0]) wearSpot(spots[0]);
      else chosen = "";
      paint();
    });
    paint();
    openLook();
    return wrap;
  }
  var kinds, kind, session, sex, picked, book, asking, ideas, ideaPick, ideaFor, fault, lookNode, lookHost, lookGen, aimNode, held, pedZ, roomX, roomY, roomZ, aimX, aimY, aimH, chosen, draft, spots, shotsFor, shotListener, moves;
  var init_hairs_view = __esm({
    "resources/[qrp]/qrp-admin/nui/src/hairs-view.ts"() {
      "use strict";
      init_editor();
      init_look_mount();
      init_hair_names();
      init_capture();
      init_hair_icons();
      kinds = [
        ["hair", "\u041F\u0440\u0438\u0447\u0451\u0441\u043A\u0438"],
        ["brow", "\u0411\u0440\u043E\u0432\u0438"],
        ["beard", "\u0411\u043E\u0440\u043E\u0434\u044B"],
        ["freckles", "\u0412\u0435\u0441\u043D\u0443\u0448\u043A\u0438"]
      ];
      kind = "hair";
      session = "";
      sex = 0;
      picked = 0;
      book = [];
      asking = false;
      ideas = [];
      ideaPick = "";
      ideaFor = "";
      fault = "";
      lookNode = null;
      lookHost = null;
      lookGen = 0;
      aimNode = null;
      held = false;
      pedZ = 0;
      roomX = 0;
      roomY = 0;
      roomZ = 0;
      aimX = 0;
      aimY = 0;
      aimH = 0;
      chosen = "";
      draft = "";
      spots = [];
      shotsFor = "";
      shotListener = null;
      moves = [
        ["\u21BA", "turn-left", "\u041F\u043E\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0432\u043B\u0435\u0432\u043E"],
        ["\u21BB", "turn-right", "\u041F\u043E\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0432\u043F\u0440\u0430\u0432\u043E"],
        ["\u2190", "left", "\u041B\u0435\u0432\u0435\u0435"],
        ["\u2192", "right", "\u041F\u0440\u0430\u0432\u0435\u0435"],
        ["\u2191", "up", "\u0412\u044B\u0448\u0435"],
        ["\u2193", "down", "\u041D\u0438\u0436\u0435"],
        ["\u0411\u043B\u0438\u0436\u0435", "near", "\u0411\u043B\u0438\u0436\u0435"],
        ["\u0414\u0430\u043B\u044C\u0448\u0435", "far", "\u0414\u0430\u043B\u044C\u0448\u0435"]
      ];
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/interiors-view.ts
  function el5(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function placeholder() {
    return el5("div", "qrp-admin__placeholder", "\u041D\u0435\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F");
  }
  function readRooms(value) {
    const row2 = value && typeof value === "object" ? value : {};
    const rooms = Array.isArray(row2.rooms) ? row2.rooms.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const room = item;
      if (typeof room.id !== "string" || typeof room.name !== "string") return [];
      return [{
        id: room.id,
        name: room.name,
        tab: typeof room.tab === "string" && room.tab ? room.tab : "\u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435",
        place: typeof room.place === "string" ? room.place : "",
        open: room.open !== false,
        image: typeof room.image === "string" ? room.image : ""
      }];
    }) : [];
    const editor = typeof row2.editor === "string" && rooms.some((room) => room.id === row2.editor) ? row2.editor : rooms[0]?.id ?? "michael";
    return { editor, rooms };
  }
  function interiorsForm(state, post, apply, backToCharacters) {
    const wrap = el5("div", "qrp-admin__stack");
    const tools = el5("div", "qrp-admin__tools");
    if (pick) {
      const back = el5("button", "qrp-admin__mark", "\u041D\u0430\u0437\u0430\u0434");
      back.type = "button";
      back.addEventListener("click", () => {
        pick = false;
        backToCharacters();
      });
      tools.append(back);
    }
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0438\u043B\u0438 \u0440\u0430\u0439\u043E\u043D";
    search.value = query;
    tools.append(search);
    const tabRow = el5("div", "qrp-admin__tabs");
    for (const name of tabs) {
      const button = el5("button", `qrp-admin__mark${name === tab ? " is-on" : ""}`, name);
      button.type = "button";
      button.addEventListener("click", () => {
        tab = name;
        paint();
      });
      tabRow.append(button);
    }
    const grid = el5("div", "qrp-admin__rooms");
    wrap.append(tools, tabRow, grid);
    const paint = () => {
      for (const button of tabRow.querySelectorAll("button")) {
        button.className = `qrp-admin__mark${button.textContent === tab ? " is-on" : ""}`;
      }
      const needle = query.trim().toLowerCase();
      const shown = state.rooms.filter((room) => {
        if (room.tab !== tab) return false;
        if (!needle) return true;
        return room.name.toLowerCase().includes(needle) || room.place.toLowerCase().includes(needle);
      });
      grid.replaceChildren();
      if (!shown.length) {
        grid.append(el5("p", "qrp-admin__empty", "\u0412 \u044D\u0442\u043E\u0439 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435\u0442."));
        return;
      }
      for (const room of shown) {
        const card = el5("article", `qrp-admin__room${room.id === state.editor ? " is-picked" : ""}`);
        const picture = room.image ? document.createElement("img") : placeholder();
        if (picture instanceof HTMLImageElement) {
          picture.src = `nui://qrp-interiors/nui/assets/${room.image}`;
          picture.alt = room.name;
        }
        const actions = el5("div", "qrp-admin__room-actions");
        if (pick) {
          const choose = el5("button", "qrp-admin__enter", "\u0412\u044B\u0431\u0440\u0430\u0442\u044C");
          choose.type = "button";
          choose.addEventListener("click", () => {
            pick = false;
            void post("interior", { id: room.id }).then((value) => {
              backToCharacters();
              apply(value);
            });
          });
          actions.append(choose);
        }
        const jump = el5("button", pick ? "qrp-admin__mark" : "qrp-admin__enter", "\u0412 \u0438\u043D\u0442\u0435\u0440\u044C\u0435\u0440");
        jump.type = "button";
        jump.addEventListener("click", () => {
          void post("teleport", { id: room.id });
        });
        actions.append(jump);
        card.append(picture, el5("strong", "", room.name), el5("span", "", room.place || room.tab), actions);
        grid.append(card);
      }
    };
    search.addEventListener("input", () => {
      query = search.value;
      paint();
    });
    paint();
    return wrap;
  }
  var tabs, pick, tab, query;
  var init_interiors_view = __esm({
    "resources/[qrp]/qrp-admin/nui/src/interiors-view.ts"() {
      "use strict";
      tabs = ["\u0414\u043E\u043C\u0430", "\u041A\u0432\u0430\u0440\u0442\u0438\u0440\u044B", "\u041C\u0430\u0433\u0430\u0437\u0438\u043D\u044B", "\u0421\u043B\u0443\u0436\u0431\u044B", "\u041E\u0442\u0434\u044B\u0445", "\u041E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u0435"];
      pick = false;
      tab = "\u0414\u043E\u043C\u0430";
      query = "";
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/items-view.ts
  function el6(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function readItems(value) {
    const row2 = value && typeof value === "object" ? value : {};
    const registered = Array.isArray(row2.registered) ? row2.registered.flatMap((id) => {
      const number = Number(id);
      return Number.isInteger(number) && number > 0 ? [number] : [];
    }) : [];
    const catalog = Array.isArray(row2.catalog) ? row2.catalog.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const entry = item;
      const id = Number(entry.id);
      if (!Number.isInteger(id) || id <= 0 || typeof entry.name !== "string") return [];
      return [{ id, name: entry.name, type: typeof entry.type === "string" ? entry.type : "" }];
    }) : [];
    return { registered, catalog };
  }
  function row(item, action) {
    const node = el6("div", "qrp-admin__good");
    const image = document.createElement("img");
    image.alt = "";
    image.src = `nui://qrp-items/nui/icons/Item_${item.id}.png`;
    image.addEventListener("error", () => image.remove(), { once: true });
    const text = el6("div");
    text.append(el6("strong", "", item.name), el6("span", "", `${item.type} \xB7 ${item.id}`));
    node.append(image, text, action);
    return node;
  }
  function itemsForm(state, post, apply, repaint) {
    const known = new Set(state.registered);
    const byId = new Map(state.catalog.map((item) => [item.id, item]));
    if (!catalogOpen) {
      const open = el6("button", "qrp-admin__enter", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433");
      open.type = "button";
      open.addEventListener("click", () => {
        catalogOpen = true;
        repaint();
      });
      const list2 = el6("div", "qrp-admin__goods");
      const picked3 = state.registered.map((id) => byId.get(id)).filter((item) => Boolean(item));
      if (!picked3.length) list2.append(el6("p", "qrp-admin__empty", "\u041D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435 \u043D\u0435\u0442 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u0445 \u043F\u0440\u0435\u0434\u043C\u0435\u0442\u043E\u0432."));
      for (const item of picked3) {
        const remove = el6("button", "qrp-admin__mark", "\u0423\u0434\u0430\u043B\u0438\u0442\u044C");
        remove.type = "button";
        remove.addEventListener("click", () => {
          void post("item", { id: item.id, add: false }).then(apply);
        });
        list2.append(row(item, remove));
      }
      const wrap2 = el6("div", "qrp-admin__stack");
      wrap2.append(open, list2);
      return wrap2;
    }
    const back = el6("button", "qrp-admin__mark", "\u041D\u0430\u0437\u0430\u0434");
    back.type = "button";
    back.addEventListener("click", () => {
      catalogOpen = false;
      repaint();
    });
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0438\u043B\u0438 \u043D\u043E\u043C\u0435\u0440";
    search.value = query2;
    const tools = el6("div", "qrp-admin__tools");
    tools.append(back, search);
    const list = el6("div", "qrp-admin__goods");
    const fill = () => {
      const needle = query2.trim().toLowerCase();
      list.replaceChildren();
      const shown = state.catalog.filter((item) => {
        if (!needle) return true;
        return item.name.toLowerCase().includes(needle) || item.type.toLowerCase().includes(needle) || String(item.id).includes(needle);
      });
      if (!shown.length) {
        list.append(el6("p", "qrp-admin__empty", "\u0412 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E."));
        return;
      }
      for (const item of shown) {
        const on = known.has(item.id);
        const button = el6("button", `qrp-admin__mark${on ? " is-on" : ""}`, on ? "\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D" : "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C");
        button.type = "button";
        button.disabled = on;
        if (!on) button.addEventListener("click", () => {
          void post("item", { id: item.id, add: true }).then(apply);
        });
        list.append(row(item, button));
      }
    };
    search.addEventListener("input", () => {
      query2 = search.value;
      fill();
    });
    fill();
    const wrap = el6("div", "qrp-admin__stack");
    wrap.append(tools, list);
    return wrap;
  }
  var catalogOpen, query2;
  var init_items_view = __esm({
    "resources/[qrp]/qrp-admin/nui/src/items-view.ts"() {
      "use strict";
      catalogOpen = false;
      query2 = "";
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/vehicles-view.ts
  function el7(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function readVehicles(value) {
    const row2 = value && typeof value === "object" ? value : {};
    const added = Array.isArray(row2.added) ? row2.added.flatMap((model) => {
      const name = typeof model === "string" ? model.toLowerCase() : "";
      return /^[a-z0-9_]{2,32}$/.test(name) ? [name] : [];
    }) : [];
    const catalog = Array.isArray(row2.catalog) ? row2.catalog.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const entry = item;
      const model = typeof entry.model === "string" ? entry.model.toLowerCase() : "";
      if (!/^[a-z0-9_]{2,32}$/.test(model) || typeof entry.name !== "string") return [];
      return [{ model, name: entry.name, kind: typeof entry.kind === "string" ? entry.kind : "" }];
    }) : [];
    const colors2 = Array.isArray(row2.colors) ? row2.colors.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const entry = item;
      const id = Number(entry.id);
      if (!Number.isInteger(id) || id < 0 || id > 159 || typeof entry.hex !== "string") return [];
      return [{ id, hex: entry.hex }];
    }) : [];
    const issued = Array.isArray(row2.issued) ? row2.issued.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const entry = item;
      const id = Number(entry.id);
      const model = typeof entry.model === "string" ? entry.model.toLowerCase() : "";
      const body = Number(entry.body);
      const extra = Number(entry.extra);
      if (!Number.isInteger(id) || id <= 0 || !/^[a-z0-9_]{2,32}$/.test(model)) return [];
      if (!Number.isInteger(body) || body < 0 || body > 159 || !Number.isInteger(extra) || extra < 0 || extra > 159) return [];
      return [{ id, model, name: typeof entry.name === "string" ? entry.name : model, body, extra, here: entry.here === true || entry.here === 1 }];
    }) : [];
    return { added, catalog, colors: colors2, issued };
  }
  function shot(model, large = false) {
    const frame = el7("div", large ? "qrp-admin__shot" : "qrp-admin__thumb");
    const image = document.createElement("img");
    image.alt = "";
    image.src = `nui://qrp-vehicles/nui/vehicles/${model}.webp`;
    image.addEventListener("error", () => image.remove());
    frame.append(image);
    return frame;
  }
  function swatches(colors2, current, choose) {
    const box = el7("div", "qrp-admin__swatches");
    for (const color of colors2) {
      const button = el7("button", `qrp-admin__swatch${color.id === current ? " is-on" : ""}`);
      button.type = "button";
      button.style.background = color.hex;
      button.title = String(color.id);
      button.addEventListener("click", () => choose(color.id));
      box.append(button);
    }
    return box;
  }
  function vehiclesForm(state, post, apply) {
    const added = new Set(state.added);
    const kinds2 = state.catalog.reduce((list2, row2) => {
      if (row2.kind && !list2.includes(row2.kind)) list2.push(row2.kind);
      return list2;
    }, []);
    if (!kinds2.includes(kind2)) kind2 = kinds2[0] || "";
    const wrap = el7("div", "qrp-admin__stack");
    if (!state.catalog.length) {
      wrap.append(el7("p", "qrp-admin__empty", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u043C\u0430\u0448\u0438\u043D \u0435\u0449\u0451 \u043D\u0435 \u0437\u0430\u0433\u0440\u0443\u0436\u0435\u043D."));
      return wrap;
    }
    const issued = el7("div", "qrp-admin__issued");
    issued.append(el7("h2", "", "\u0412\u044B\u0434\u0430\u043D\u043D\u044B\u0435"));
    if (!state.issued.length) issued.append(el7("p", "qrp-admin__empty", "\u041F\u043E\u043A\u0430 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u0432\u044B\u0434\u0430\u043D\u043E."));
    for (const row2 of state.issued) {
      const line = el7("div", "qrp-admin__grant");
      const text = el7("div");
      const body = state.colors.find((color) => color.id === row2.body);
      const extra = state.colors.find((color) => color.id === row2.extra);
      const paint = el7("span", "qrp-admin__grant-paint");
      if (body) {
        const dot = el7("i");
        dot.style.background = body.hex;
        paint.append(dot);
      }
      if (extra) {
        const dot = el7("i");
        dot.style.background = extra.hex;
        paint.append(dot);
      }
      text.append(el7("strong", "", row2.name), el7("span", "", row2.here ? "\u0412 \u043C\u0438\u0440\u0435" : "\u0423\u0436\u0435 \u043D\u0435\u0442"), paint);
      const take = el7("button", "qrp-admin__mark", "\u0418\u0437\u044A\u044F\u0442\u044C");
      take.type = "button";
      take.addEventListener("click", () => {
        void post("vehicle-take", { id: row2.id }).then(apply);
      });
      line.append(shot(row2.model), text, take);
      issued.append(line);
    }
    const tabs2 = el7("div", "qrp-admin__tools");
    const search = document.createElement("input");
    search.type = "search";
    search.placeholder = "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0438\u043B\u0438 \u043C\u043E\u0434\u0435\u043B\u044C";
    search.value = query3;
    const list = el7("div", "qrp-admin__goods");
    const detail = el7("div", "qrp-admin__detail");
    const board = el7("div", "qrp-admin__rides");
    board.append(list, detail);
    const paintDetail = (row2) => {
      detail.replaceChildren();
      if (!row2) {
        detail.append(el7("p", "qrp-admin__empty", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043C\u0430\u0448\u0438\u043D\u0443 \u0432 \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0435."));
        return;
      }
      picked2 = row2.model;
      const onServer = added.has(row2.model);
      detail.append(shot(row2.model, true), el7("strong", "", row2.name), el7("span", "qrp-admin__note", `${row2.kind} \xB7 ${row2.model}`));
      const use = el7("button", "qrp-admin__mark", onServer ? "\u0423\u0434\u0430\u043B\u0438\u0442\u044C" : "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C");
      use.type = "button";
      use.addEventListener("click", () => {
        void post("vehicle", { model: row2.model, add: !onServer }).then(apply);
      });
      detail.append(use);
      if (!onServer) {
        detail.append(el7("p", "qrp-admin__note", "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435 \u043C\u0430\u0448\u0438\u043D\u0443 \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440, \u043F\u043E\u0442\u043E\u043C \u0435\u0451 \u043C\u043E\u0436\u043D\u043E \u0437\u0430\u0441\u043F\u0430\u0432\u043D\u0438\u0442\u044C \u0441\u0435\u0431\u0435."));
        return;
      }
      const body = el7("div", "qrp-admin__stack");
      body.append(el7("span", "qrp-admin__note", "\u041A\u0443\u0437\u043E\u0432"));
      body.append(swatches(state.colors, primary, (id) => {
        primary = id;
        paintDetail(row2);
      }));
      const extra = el7("div", "qrp-admin__stack");
      extra.append(el7("span", "qrp-admin__note", "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439"));
      extra.append(swatches(state.colors, secondary, (id) => {
        secondary = id;
        paintDetail(row2);
      }));
      const spawn = el7("button", "qrp-admin__enter", "\u0421\u0435\u0431\u0435");
      spawn.type = "button";
      spawn.addEventListener("click", () => {
        void post("vehicle-spawn", { model: row2.model, primary, secondary }).then(apply);
      });
      detail.append(body, extra, spawn);
    };
    const paintList = () => {
      const needle = query3.trim().toLowerCase();
      list.replaceChildren();
      const shown = state.catalog.filter((row2) => {
        if (row2.kind !== kind2) return false;
        if (!needle) return true;
        return row2.name.toLowerCase().includes(needle) || row2.model.includes(needle);
      });
      if (!shown.length) list.append(el7("p", "qrp-admin__empty", "\u0412 \u044D\u0442\u043E\u043C \u043A\u043B\u0430\u0441\u0441\u0435 \u043D\u0438\u0447\u0435\u0433\u043E \u043D\u0435 \u043D\u0430\u0448\u043B\u043E\u0441\u044C."));
      const current = shown.find((row2) => row2.model === picked2) ?? shown[0];
      for (const row2 of shown) {
        const button = el7("button", `qrp-admin__ride${current && current.model === row2.model ? " is-on" : ""}`);
        button.type = "button";
        button.append(shot(row2.model));
        const text = el7("div");
        text.append(el7("strong", "", row2.name), el7("span", "", added.has(row2.model) ? "\u041D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440\u0435" : row2.model));
        button.append(text);
        button.addEventListener("click", () => {
          picked2 = row2.model;
          paintList();
        });
        list.append(button);
      }
      paintDetail(current);
    };
    for (const name of kinds2) {
      const button = el7("button", `qrp-admin__mark${name === kind2 ? " is-on" : ""}`, name);
      button.type = "button";
      button.addEventListener("click", () => {
        kind2 = name;
        for (const tab2 of tabs2.querySelectorAll("button")) tab2.classList.toggle("is-on", tab2.textContent === name);
        paintList();
      });
      tabs2.append(button);
    }
    search.addEventListener("input", () => {
      query3 = search.value;
      paintList();
    });
    const find = el7("div", "qrp-admin__tools");
    find.append(search);
    wrap.append(issued, tabs2, find, board);
    paintList();
    return wrap;
  }
  var kind2, query3, picked2, primary, secondary;
  var init_vehicles_view = __esm({
    "resources/[qrp]/qrp-admin/nui/src/vehicles-view.ts"() {
      "use strict";
      kind2 = "";
      query3 = "";
      picked2 = "";
      primary = 111;
      secondary = 0;
    }
  });

  // resources/[qrp]/qrp-admin/nui/src/app.ts
  var require_app = __commonJS({
    "resources/[qrp]/qrp-admin/nui/src/app.ts"() {
      init_ai_view();
      init_editor_stand();
      init_hairs_view();
      init_interiors_view();
      init_items_view();
      init_vehicles_view();
      var hair = "nui://qrp-characters/nui/assets/hairs";
      var modules = [
        { id: "core", name: "\u042F\u0434\u0440\u043E", summary: "\u0415\u0434\u0438\u043D\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u043C\u043E\u0434\u0443\u043B\u044C, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u0433\u043E\u0432\u043E\u0440\u0438\u0442 \u0441 \u0431\u0430\u0437\u043E\u0439 \u0438 \u043E\u0442\u0434\u0430\u0451\u0442 \u0434\u0430\u043D\u043D\u044B\u0435 \u043E\u0441\u0442\u0430\u043B\u044C\u043D\u044B\u043C.", locked: true },
        { id: "database", name: "\u0411\u0430\u0437\u0430 \u0434\u0430\u043D\u043D\u044B\u0445", summary: "PostgreSQL. \u0425\u0440\u0430\u043D\u0438\u0442 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B \u0438 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0435\u0439.", locked: true },
        { id: "auth", name: "\u0412\u0445\u043E\u0434", summary: "\u042D\u043A\u0440\u0430\u043D \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0438 \u0438 \u0432\u0445\u043E\u0434 \u043F\u043E \u0438\u043C\u0435\u043D\u0438 FiveM.", locked: true },
        { id: "characters", name: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0438", summary: "\u0412\u044B\u0431\u043E\u0440, \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0435 \u0438 \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C. \u0418\u043C\u044F \u0431\u0435\u0440\u0451\u0442\u0441\u044F \u0438\u0437 FiveM.", locked: true },
        { id: "items", name: "\u041F\u0440\u0435\u0434\u043C\u0435\u0442\u044B", summary: "\u041F\u0440\u0435\u0434\u043C\u0435\u0442\u044B, \u043A\u043E\u0442\u043E\u0440\u044B\u0435 \u0430\u0434\u043C\u0438\u043D\u0438\u0441\u0442\u0440\u0430\u0442\u043E\u0440 \u0434\u043E\u0431\u0430\u0432\u0438\u043B \u043D\u0430 \u0441\u0435\u0440\u0432\u0435\u0440.", locked: true },
        { id: "vehicles", name: "\u041C\u0430\u0448\u0438\u043D\u044B", summary: "\u0412\u0441\u0435 \u043C\u0430\u0448\u0438\u043D\u044B \u0438\u0433\u0440\u044B, \u043F\u043E \u043A\u043B\u0430\u0441\u0441\u0430\u043C. \u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u043D\u0443\u044E \u043C\u043E\u0436\u043D\u043E \u0437\u0430\u0441\u043F\u0430\u0432\u043D\u0438\u0442\u044C \u0441\u0435\u0431\u0435 \u0441 \u0440\u0430\u0441\u0446\u0432\u0435\u0442\u043A\u043E\u0439.", locked: true },
        { id: "interiors", name: "\u0418\u043D\u0442\u0435\u0440\u044C\u0435\u0440\u044B", summary: "\u0412\u0441\u0435 \u0438\u043D\u0442\u0435\u0440\u044C\u0435\u0440\u044B \u0438\u0433\u0440\u044B, \u043F\u043E \u0432\u043A\u043B\u0430\u0434\u043A\u0430\u043C. \u0421\u043D\u0438\u043C\u043A\u0430 \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \u043D\u0435\u0442.", locked: true },
        { id: "ai", name: "\u0418\u0418", summary: "\u0410\u0434\u0440\u0435\u0441, \u0442\u043E\u043A\u0435\u043D \u0438 \u043C\u043E\u0434\u0435\u043B\u044C. \u041F\u043E \u0441\u043D\u0438\u043C\u043A\u0443 \u043D\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u043F\u0440\u0438\u0447\u0451\u0441\u043A\u0443, \u0431\u0440\u043E\u0432\u0438, \u0431\u043E\u0440\u043E\u0434\u0443 \u0438\u043B\u0438 \u0432\u0435\u0441\u043D\u0443\u0448\u043A\u0438.", locked: true },
        { id: "news", name: "\u041D\u043E\u0432\u043E\u0441\u0442\u0438", summary: "\u041D\u043E\u0432\u043E\u0441\u0442\u0438 \u043D\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0435 \u0438 \u043D\u0430 \u0432\u0445\u043E\u0434\u0435. \u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u044B.", locked: false },
        { id: "radio", name: "\u0420\u0430\u0434\u0438\u043E", summary: "\u0420\u0430\u0434\u0438\u043E qRP FM \u043D\u0430 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0435. \u041F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D\u043E.", locked: false }
      ];
      var app = document.querySelector("#app");
      if (!app) throw new Error("qrp-admin nui is missing its root");
      var root = app;
      var panel = null;
      var selected = "core";
      var catalogKind = "";
      var editorStand = false;
      function el8(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
      }
      function whole(value, min, max, fallback) {
        const number = Number(value);
        if (!Number.isFinite(number)) return fallback;
        return Math.min(max, Math.max(min, Math.round(number)));
      }
      function readPanel(value) {
        if (!value || typeof value !== "object" || value.ok !== true) return null;
        const row2 = value;
        const core = row2.core;
        const database = row2.database;
        const news = row2.news;
        const radio = row2.radio;
        if (!core || !database || !news || !radio) return null;
        const tracks = Array.isArray(radio.tracks) ? radio.tracks.flatMap((item2) => {
          if (!item2 || typeof item2 !== "object") return [];
          const track = item2;
          return typeof track.title === "string" ? [{ title: track.title, file: typeof track.file === "string" ? track.file : "" }] : [];
        }) : [];
        return {
          ok: true,
          core: { online: whole(core.online, 0, 2048, 0), playing: whole(core.playing, 0, 2048, 0) },
          database: {
            connected: database.connected === true,
            accounts: whole(database.accounts, 0, 1e6, 0),
            characters: whole(database.characters, 0, 1e6, 0)
          },
          slots: whole(row2.slots, 1, 3, 3),
          news: { enabled: news.enabled === true, url: typeof news.url === "string" ? news.url : "" },
          radio: {
            enabled: radio.enabled === true,
            station: typeof radio.station === "string" && radio.station ? radio.station : "qRP FM",
            volume: Math.min(1, Math.max(0, Number(radio.volume) || 0)),
            tracks
          },
          items: readItems(row2.items),
          vehicles: readVehicles(row2.vehicles),
          interiors: readRooms(row2.interiors),
          ai: readAi(row2.ai),
          bald: readBald(row2.bald)
        };
      }
      function readBald(value) {
        const row2 = value && typeof value === "object" ? value : {};
        const shot2 = (image) => typeof image === "string" && image.startsWith("data:image/") ? image : "";
        return { male: shot2(row2.male), female: shot2(row2.female) };
      }
      async function post(name, body) {
        const host = window;
        const target = host.GetParentResourceName?.() || "qrp-admin";
        try {
          const response = await fetch(`https://${target}/${name}`, {
            method: "POST",
            headers: { "Content-Type": "application/json; charset=UTF-8" },
            body: JSON.stringify(body ?? {})
          });
          if (!response.ok) return null;
          return await response.json();
        } catch {
          return null;
        }
      }
      function stat(value, label) {
        const node = el8("div", "qrp-admin__stat");
        node.append(el8("b", "", value), el8("span", "", label));
        return node;
      }
      function item(name, detail) {
        const row2 = el8("li");
        row2.append(document.createTextNode(name), el8("span", "", detail));
        return row2;
      }
      function card(title, body) {
        const node = el8("section", "qrp-admin__card");
        node.append(el8("h2", "", title), body);
        return node;
      }
      function field4(label, control) {
        const wrap = el8("label", "qrp-field");
        wrap.append(el8("span", "", label), control);
        return wrap;
      }
      function statusOf(id) {
        if (!panel) return "";
        if (id === "ai") return panel.ai.ready ? "\u043C\u043E\u0434\u0435\u043B\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u0430" : "\u043C\u043E\u0434\u0435\u043B\u044C \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D\u0430";
        if (id === "news") return panel.news.enabled ? "\u0432\u043A\u043B\u044E\u0447\u0451\u043D" : "\u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D";
        if (id === "radio") return panel.radio.enabled ? "\u0432\u043A\u043B\u044E\u0447\u0451\u043D" : "\u0432\u044B\u043A\u043B\u044E\u0447\u0435\u043D";
        return "\u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0451\u043D";
      }
      function settings() {
        const form = el8("div", "qrp-admin__form");
        if (!panel) return form;
        const view = panel;
        if (selected === "core") {
          const stats = el8("div", "qrp-admin__stats");
          stats.append(stat(String(view.core.online), "\u0418\u0433\u0440\u043E\u043A\u043E\u0432 \u0432 \u0441\u0435\u0442\u0438"), stat(String(view.core.playing), "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0435\u0439 \u0432 \u0438\u0433\u0440\u0435"), stat("3", "\u041C\u043E\u0434\u0443\u043B\u044F \u0447\u0435\u0440\u0435\u0437 \u044F\u0434\u0440\u043E"));
          const flow = el8("ul", "qrp-admin__list");
          flow.append(item("\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430", "\u0440\u0430\u0434\u0438\u043E \u0438 \u043D\u043E\u0432\u043E\u0441\u0442\u0438"), item("\u0412\u0445\u043E\u0434", "\u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u0438 \u0441\u043F\u0438\u0441\u043E\u043A \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0435\u0439"), item("\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0438", "\u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0435 \u0438 \u0432\u044B\u0431\u043E\u0440"));
          form.append(stats, card("\u0427\u0442\u043E \u043F\u0440\u043E\u0445\u043E\u0434\u0438\u0442 \u0447\u0435\u0440\u0435\u0437 \u044F\u0434\u0440\u043E", flow));
        }
        if (selected === "database") {
          const stats = el8("div", "qrp-admin__stats");
          stats.append(stat(view.database.connected ? "\u0435\u0441\u0442\u044C" : "\u043D\u0435\u0442", "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435"), stat(String(view.database.accounts), "\u0410\u043A\u043A\u0430\u0443\u043D\u0442\u043E\u0432"), stat(String(view.database.characters), "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0435\u0439"));
          const tables = el8("ul", "qrp-admin__list");
          tables.append(item("\u0410\u043A\u043A\u0430\u0443\u043D\u0442\u044B", "\u0438\u043C\u044F FiveM \u0438 id"), item("\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0438", "\u0438\u043C\u044F, \u0444\u0430\u043C\u0438\u043B\u0438\u044F, \u0443\u0440\u043E\u0432\u0435\u043D\u044C, \u0434\u0435\u043D\u044C\u0433\u0438, \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C"));
          form.append(stats, card("\u0422\u0430\u0431\u043B\u0438\u0446\u044B", tables));
        }
        if (selected === "auth") {
          const list = el8("ul", "qrp-admin__list");
          list.append(item("\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430", "\u0432\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430"), item("\u0412\u0445\u043E\u0434", "\u0438\u043C\u044F \u0438 id FiveM"), item("Discord \u0438 Steam", "\u0442\u043E\u043B\u044C\u043A\u043E \u0438\u043A\u043E\u043D\u043A\u0438, \u0435\u0441\u043B\u0438 \u043F\u0440\u0438\u0448\u043B\u0438"));
          form.append(card("\u042D\u043A\u0440\u0430\u043D\u044B", list));
        }
        if (selected === "characters") {
          if (editorStand) {
            form.classList.add("is-wide");
            form.append(editorStandForm(post, () => {
              editorStand = false;
              void post("editor-stop");
              paint();
            }));
          } else if (catalogKind) {
            form.classList.add("is-wide");
            form.append(hairsForm(post, () => {
              catalogKind = "";
              paint();
            }, () => panel?.ai.ready === true, (sex2, image) => {
              if (!panel) return;
              if (sex2 === 1) panel.bald.female = image;
              else panel.bald.male = image;
            }, catalogKind));
          } else form.append(...characterForm(view));
        }
        if (selected === "items" || selected === "vehicles" || selected === "interiors") form.classList.add("is-wide");
        if (selected === "items") form.append(itemsForm(view.items, post, apply, paint));
        if (selected === "vehicles") form.append(vehiclesForm(view.vehicles, post, apply));
        if (selected === "interiors") form.append(interiorsForm(view.interiors, post, apply, () => {
          selected = "characters";
          paint();
        }));
        if (selected === "ai") form.append(aiForm(view.ai, post, apply));
        if (selected === "news") {
          form.append(field4("\u0418\u0441\u0442\u043E\u0447\u043D\u0438\u043A", input(view.news.url)));
        }
        if (selected === "radio") {
          const volume = document.createElement("input");
          volume.type = "range";
          volume.min = "0";
          volume.max = "1";
          volume.step = "0.05";
          volume.value = String(view.radio.volume);
          const readout = el8("b", "", view.radio.volume.toFixed(2));
          volume.addEventListener("change", () => {
            void post("volume", { volume: Number(volume.value) }).then(apply);
          });
          volume.addEventListener("input", () => {
            readout.textContent = Number(volume.value).toFixed(2);
          });
          const volumeField = field4("\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C", volume);
          volumeField.append(readout);
          const tracks = el8("ul", "qrp-admin__list");
          for (const track of view.radio.tracks) tracks.append(item(track.title, track.file || "\u0444\u0430\u0439\u043B\u0430 \u043D\u0435\u0442"));
          form.append(field4("\u0421\u0442\u0430\u043D\u0446\u0438\u044F", input(view.radio.station)), volumeField, card("\u0422\u0440\u0435\u043A\u0438", tracks));
        }
        return form;
      }
      function input(value) {
        const node = document.createElement("input");
        node.value = value;
        node.readOnly = true;
        return node;
      }
      function characterForm(view) {
        const stats = el8("div", "qrp-admin__stats");
        stats.append(stat(String(view.database.characters), "\u0412 \u0431\u0430\u0437\u0435"), stat(String(view.slots), "\u0421\u043B\u043E\u0442\u043E\u0432 \u043D\u0430 \u0430\u043A\u043A\u0430\u0443\u043D\u0442"), stat(String(view.core.playing), "\u0421\u0435\u0439\u0447\u0430\u0441 \u0432 \u0438\u0433\u0440\u0435"));
        const enter = el8("button", "qrp-admin__enter", "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0432\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C");
        enter.type = "button";
        enter.addEventListener("click", () => {
          void post("edit");
        });
        const down = el8("button", "", "\u2212");
        const up = el8("button", "", "+");
        down.type = "button";
        up.type = "button";
        down.disabled = view.slots <= 1;
        up.disabled = view.slots >= 3;
        down.addEventListener("click", () => {
          void post("slots", { slots: view.slots - 1 }).then(apply);
        });
        up.addEventListener("click", () => {
          void post("slots", { slots: view.slots + 1 }).then(apply);
        });
        const step = el8("div", "qrp-admin__step");
        step.append(down, el8("b", "", String(view.slots)), up);
        const looks = el8("div", "qrp-admin__looks");
        looks.append(
          lookTile(view.bald.male || `${hair}/male/m0.jpg`, "\u041C\u0443\u0436\u0441\u043A\u043E\u0439", "\u041B\u044B\u0441\u044B\u0439. \u0422\u0440\u0443\u0441\u044B \u0441 \u0441\u0435\u0440\u0434\u0435\u0447\u043A\u043E\u043C."),
          lookTile(view.bald.female || `${hair}/female/f0.jpg`, "\u0416\u0435\u043D\u0441\u043A\u0438\u0439", "\u041B\u044B\u0441\u044B\u0439. \u0411\u0435\u043B\u043E\u0435 \u0431\u0438\u043A\u0438\u043D\u0438, \u0432\u0435\u0440\u0445 \u0438 \u043D\u0438\u0437.")
        );
        const catalogs = el8("div", "qrp-admin__tools");
        for (const [id, label] of [["hair", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u043F\u0440\u0438\u0447\u0451\u0441\u043E\u043A"], ["brow", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u0431\u0440\u043E\u0432\u0435\u0439"], ["beard", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u0431\u043E\u0440\u043E\u0434"], ["freckles", "\u041A\u0430\u0442\u0430\u043B\u043E\u0433 \u0432\u0435\u0441\u043D\u0443\u0448\u0435\u043A"]]) {
          const button = el8("button", "qrp-admin__enter", label);
          button.type = "button";
          button.addEventListener("click", () => {
            catalogKind = id;
            paint();
          });
          catalogs.append(button);
        }
        return [stats, enter, catalogs, field4("\u0421\u043B\u043E\u0442\u043E\u0432 \u043D\u0430 \u0430\u043A\u043A\u0430\u0443\u043D\u0442", step), editorCard(view), card("\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E", looks)];
      }
      function editorCard(view) {
        const room = view.interiors.rooms.find((item2) => item2.id === view.interiors.editor) ?? view.interiors.rooms[0];
        const body = el8("div", "qrp-admin__editor-card");
        if (!room) {
          body.append(el8("p", "qrp-admin__empty", "\u0418\u043D\u0442\u0435\u0440\u044C\u0435\u0440 \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0430 \u0435\u0449\u0451 \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D."));
          return card("\u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430", body);
        }
        const image = room.image ? document.createElement("img") : el8("div", "qrp-admin__placeholder", "\u041D\u0435\u0442 \u0438\u0437\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F");
        if (image instanceof HTMLImageElement) {
          image.src = `nui://qrp-interiors/nui/assets/${room.image}`;
          image.alt = room.name;
        }
        const text = el8("div");
        const show = el8("button", "qrp-admin__enter", "\u041D\u0430\u0441\u0442\u0440\u043E\u0438\u0442\u044C \u043F\u043E\u043B\u043E\u0436\u0435\u043D\u0438\u0435");
        show.type = "button";
        show.addEventListener("click", () => {
          show.disabled = true;
          void loadEditorStand(post).then((ok) => {
            if (!ok) {
              show.disabled = false;
              return;
            }
            editorStand = true;
            paint();
          });
        });
        text.append(el8("strong", "", room.name), el8("span", "", room.place || "\u0418\u043D\u0442\u0435\u0440\u044C\u0435\u0440"), show);
        body.append(image, text);
        return card("\u0420\u0435\u0434\u0430\u043A\u0442\u043E\u0440 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430", body);
      }
      function lookTile(src, title, detail) {
        const node = el8("div", "qrp-admin__look");
        const image = document.createElement("img");
        image.src = src;
        image.alt = title;
        const text = el8("div");
        text.append(el8("strong", "", title), el8("span", "", detail));
        node.append(image, text);
        return node;
      }
      function toggle(checked, label, onChange) {
        const button = el8("button", "qrp-admin__switch");
        button.type = "button";
        button.setAttribute("role", "switch");
        button.setAttribute("aria-checked", String(checked));
        button.setAttribute("aria-label", label);
        button.append(el8("span"));
        button.addEventListener("click", () => onChange(!checked));
        return button;
      }
      function apply(value) {
        const next = readPanel(value);
        if (next) panel = next;
        paint();
      }
      function menuTab(id, label) {
        const button = el8("button", "qrp-admin__tab", label);
        button.type = "button";
        button.setAttribute("aria-selected", id === "admin" ? "true" : "false");
        if (id !== "admin") button.addEventListener("click", () => void post("menu", { tab: id }));
        return button;
      }
      function shellHeader() {
        const bar = el8("header", "qrp-admin__top");
        const brand = el8("div", "qrp-admin__brand");
        const mark = document.createElement("img");
        mark.src = "nui://qrp-core/nui/assets/qrp-logo.svg";
        mark.alt = "qRP";
        brand.append(mark, el8("p", "", "\u0410\u0434\u043C\u0438\u043D\u043A\u0430"));
        const tabs2 = el8("nav", "qrp-admin__tabs");
        tabs2.append(menuTab("stats", "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430"), menuTab("settings", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), menuTab("admin", "\u0410\u0434\u043C\u0438\u043D"));
        const close = el8("button", "qrp-admin__leave", "\u0417\u0430\u043A\u0440\u044B\u0442\u044C");
        close.type = "button";
        close.addEventListener("click", () => void post("close"));
        bar.append(brand, tabs2, close);
        return bar;
      }
      function paint() {
        if (!panel) {
          root.replaceChildren();
          return;
        }
        const view = panel;
        const framing = selected === "characters" && (catalogKind !== "" || editorStand);
        const frame = el8("div", `qrp-admin${framing ? " is-booth" : ""}`);
        const side = el8("aside", "qrp-admin__side");
        const nav = el8("nav", "qrp-admin__nav");
        nav.setAttribute("aria-label", "\u041C\u043E\u0434\u0443\u043B\u0438");
        for (const module3 of modules) {
          const button = el8("button", `qrp-admin__mod${module3.id === selected ? " is-on" : ""}`);
          button.type = "button";
          button.setAttribute("aria-pressed", String(module3.id === selected));
          button.append(el8("strong", "", module3.name), el8("small", "", statusOf(module3.id)));
          button.addEventListener("click", () => {
            if (editorStand && module3.id !== "characters") void post("editor-stop");
            if (module3.id !== "characters") editorStand = false;
            selected = module3.id;
            paint();
          });
          nav.append(button);
        }
        side.append(nav);
        const main = el8("main", "qrp-admin__main");
        const module2 = modules.find((item2) => item2.id === selected) ?? modules[0];
        const head = el8("header", "qrp-admin__head");
        const titles = el8("div");
        titles.append(el8("h1", "", module2.name), el8("p", "", module2.summary));
        head.classList.toggle("is-wide", module2.id === "items" || module2.id === "vehicles" || module2.id === "interiors" || catalogKind !== "" || editorStand);
        head.append(titles);
        if (!module2.locked && (module2.id === "news" || module2.id === "radio")) {
          const on = module2.id === "news" ? view.news.enabled : view.radio.enabled;
          head.append(toggle(on, module2.name, (next) => {
            void post(module2.id, { enabled: next }).then(apply);
          }));
        } else {
          head.append(el8("span", "qrp-status qrp-status--ok", "\u0412\u0441\u0435\u0433\u0434\u0430 \u0432\u043A\u043B\u044E\u0447\u0451\u043D"));
        }
        main.append(head, settings());
        frame.append(shellHeader(), side, main);
        root.replaceChildren(frame);
      }
      window.addEventListener("message", (event) => {
        const data = event.data;
        if (!data || data.type === "hide") {
          panel = null;
          catalogKind = "";
          editorStand = false;
          paint();
          return;
        }
        if (data.type !== "panel") return;
        const next = readPanel(data.panel);
        if (!next) return;
        panel = next;
        paint();
      });
      window.addEventListener("keydown", (event) => {
        if (!panel) return;
        if (event.key !== "F9" && event.key !== "Escape") return;
        event.preventDefault();
        void post("close");
      });
    }
  });
  require_app();
})();
