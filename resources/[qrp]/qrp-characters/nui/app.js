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

  // resources/[qrp]/qrp-characters/src/editor-pose.ts
  var init_editor_pose = __esm({
    "resources/[qrp]/qrp-characters/src/editor-pose.ts"() {
      "use strict";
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
  function el(tag, className = "", text = "") {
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
    const dock = el("div", "qrp-editor__dock");
    const sheet = el("form", "qrp-editor__sheet");
    sheet.hidden = true;
    sheet.addEventListener("submit", (event) => event.preventDefault());
    const title = el("p", "qrp-editor__sheet-title", "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u0441 AI");
    const field2 = document.createElement("textarea");
    field2.className = "qrp-editor__sheet-text";
    field2.maxLength = 400;
    field2.rows = 5;
    const actions = el("div", "qrp-editor__sheet-actions");
    const reset = el("button", "qrp-editor__sheet-reset", "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C");
    const apply = el("button", "qrp-editor__sheet-apply", "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C");
    reset.type = "button";
    apply.type = "button";
    actions.append(reset, apply);
    const note = el("p", "qrp-editor__sheet-note");
    note.hidden = true;
    sheet.append(title, field2, note, actions);
    const bar = el("div", "qrp-editor__make");
    const back = el("button", "qrp-editor__ico");
    back.type = "button";
    back.setAttribute("aria-label", "\u041D\u0430\u0437\u0430\u0434");
    back.innerHTML = backIcon;
    const create = el("button", "qrp-editor__create", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C");
    create.type = "button";
    const random = el("button", "qrp-editor__ico");
    random.type = "button";
    random.setAttribute("aria-label", "\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u043E");
    random.innerHTML = randomIcon;
    const ai = el("button", "qrp-editor__ico");
    ai.type = "button";
    ai.setAttribute("aria-label", "AI");
    ai.innerHTML = aiIcon;
    const bring = el("button", "qrp-editor__ico");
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
      if (mode === "ai" || mode === "preset") drafts[mode] = field2.value;
      mode = next;
      title.textContent = next === "ai" ? "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u0441 AI" : "\u0418\u043C\u043F\u043E\u0440\u0442 \u043F\u0440\u0435\u0441\u0435\u0442\u0430";
      field2.placeholder = next === "ai" ? "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430" : "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u043F\u0440\u0435\u0441\u0435\u0442";
      field2.value = drafts[next];
      note.hidden = true;
      sheet.hidden = false;
      ai.setAttribute("aria-pressed", String(next === "ai"));
      bring.setAttribute("aria-pressed", String(next === "preset"));
      field2.focus();
    }
    back.addEventListener("click", () => hooks.onBack());
    create.addEventListener("click", () => hooks.onCreate(create));
    random.addEventListener("click", () => hooks.onRandom());
    ai.addEventListener("click", () => show("ai"));
    bring.addEventListener("click", () => show("preset"));
    reset.addEventListener("click", () => {
      field2.value = "";
      if (mode === "ai" || mode === "preset") drafts[mode] = "";
      note.hidden = true;
    });
    apply.addEventListener("click", () => {
      const text = field2.value.trim();
      if (mode === "ai") {
        if (!text) {
          note.textContent = "\u041E\u043F\u0438\u0448\u0438\u0442\u0435 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430";
          note.hidden = false;
          return;
        }
        drafts.ai = field2.value;
        note.hidden = true;
        apply.disabled = true;
        void hooks.onPrompt(text).then((error2) => {
          apply.disabled = false;
          if (error2) {
            note.textContent = error2;
            note.hidden = false;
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
        note.textContent = error;
        note.hidden = false;
        return;
      }
      drafts.preset = "";
      field2.value = "";
      note.hidden = true;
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
  function axis(value) {
    return Math.min(100, Math.max(-100, Math.round(value)));
  }
  function mountFacePad(features2, pad, onChange) {
    const wrap = el("div", "qrp-ed__pad");
    wrap.append(
      el("span", "qrp-ed__pad-y is-high", pad.yHigh),
      el("span", "qrp-ed__pad-x is-low", pad.xLow)
    );
    const field2 = el("div", "qrp-ed__pad-field");
    field2.tabIndex = 0;
    field2.setAttribute("role", "application");
    field2.setAttribute("aria-label", `${pad.xLow} ${pad.xHigh}, ${pad.yLow} ${pad.yHigh}`);
    const dot = el("span", "qrp-ed__pad-dot");
    field2.append(dot);
    const place = () => {
      dot.style.left = `${(features2[pad.x] + 100) / 200 * 100}%`;
      dot.style.top = `${(100 - features2[pad.y]) / 200 * 100}%`;
    };
    const setFromPoint = (clientX, clientY) => {
      const box = field2.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return;
      features2[pad.x] = axis((clientX - box.left) / box.width * 200 - 100);
      features2[pad.y] = axis(100 - (clientY - box.top) / box.height * 200);
      place();
      onChange();
    };
    field2.addEventListener("pointerdown", (event) => {
      field2.setPointerCapture(event.pointerId);
      setFromPoint(event.clientX, event.clientY);
    });
    field2.addEventListener("pointermove", (event) => {
      if (!field2.hasPointerCapture(event.pointerId)) return;
      setFromPoint(event.clientX, event.clientY);
    });
    field2.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 5;
      if (event.key === "ArrowLeft") features2[pad.x] = axis(features2[pad.x] - step);
      else if (event.key === "ArrowRight") features2[pad.x] = axis(features2[pad.x] + step);
      else if (event.key === "ArrowUp") features2[pad.y] = axis(features2[pad.y] + step);
      else if (event.key === "ArrowDown") features2[pad.y] = axis(features2[pad.y] - step);
      else return;
      event.preventDefault();
      place();
      onChange();
    });
    place();
    wrap.append(field2, el("span", "qrp-ed__pad-x is-high", pad.xHigh), el("span", "qrp-ed__pad-y is-low", pad.yLow));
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
    const who = el("div", "qrp-editor__who");
    const names = el("div", "qrp-editor__names");
    const field2 = (label, key) => {
      const box = el("label", "qrp-editor__field");
      const input = document.createElement("input");
      input.maxLength = 40;
      input.value = state[key];
      input.autocomplete = "off";
      input.setAttribute("aria-label", label);
      input.addEventListener("input", () => {
        state[key] = input.value;
      });
      box.append(el("span", "", label), input);
      return box;
    };
    const stat = (label, key) => {
      const box = el("div", "qrp-editor__stat");
      const down = el("button", "", "\u2212");
      const up = el("button", "", "+");
      down.type = "button";
      up.type = "button";
      down.dataset.stat = key;
      up.dataset.stat = key;
      down.dataset.dir = "-1";
      up.dataset.dir = "1";
      down.setAttribute("aria-label", `${label}, \u043C\u0435\u043D\u044C\u0448\u0435`);
      up.setAttribute("aria-label", `${label}, \u0431\u043E\u043B\u044C\u0448\u0435`);
      box.append(el("span", "", label), down, el("b", "", ""), up);
      return box;
    };
    const stats = el("div", "qrp-editor__stats");
    stats.append(stat("\u0412\u043E\u0437\u0440\u0430\u0441\u0442", "age"), stat("\u0412\u0435\u0441", "weight"));
    names.append(field2("\u0418\u043C\u044F", "name"), field2("\u0424\u0430\u043C\u0438\u043B\u0438\u044F", "surname"));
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
  function useHairIcons(rows) {
    hairIcons = Array.isArray(rows) ? rows.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item;
      const drawable = Number(row.drawable);
      if (row.kind && row.kind !== "hair" || !Number.isInteger(drawable) || drawable < 0 || typeof row.image !== "string" || !row.image) return [];
      return [{ sex: row.sex === 1 ? 1 : 0, drawable, image: row.image }];
    }) : [];
  }
  function icon(src, label, attrs, pressed = false) {
    const node = el("button");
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
    const frame = el("div", "qrp-enter is-editor");
    const editor = el("div", `qrp-editor${lookOnly ? " is-booth" : ""}`);
    const aside = el("aside", "qrp-editor__data");
    if (lookOnly) frame.style.pointerEvents = "none";
    const sex = el("div", "qrp-editor__sex");
    sex.setAttribute("role", "group");
    sex.append(
      icon(`${asset}/female.svg`, "\u041C\u0443\u0436\u0441\u043A\u043E\u0439", { sex: "0" }, true),
      icon(`${asset}/male.svg`, "\u0416\u0435\u043D\u0441\u043A\u0438\u0439", { sex: "1" }, false)
    );
    const sexRow = el("div", "qrp-editor__sexrow");
    sexRow.append(sex, el("p", "qrp-editor__hint", sexOpen ? "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u043E\u043B\n\u0432\u0430\u0448\u0435\u0433\u043E \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430" : "\u041F\u043E\u043B \u0432\u044B\u0431\u0440\u0430\u043D \u043F\u0440\u0438 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u0438"));
    if (!sexOpen) for (const button of sex.querySelectorAll("button")) button.disabled = true;
    if (!lookOnly) aside.append(sexRow, personCard(state));
    const tools = el("div", "qrp-editor__tools");
    const fault = el("p", "qrp-editor__fault");
    fault.hidden = true;
    fault.textContent = "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C";
    tools.append(fault);
    const rail = el("nav", "qrp-editor__rail");
    rail.setAttribute("aria-label", "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u0440\u0435\u0434\u0430\u043A\u0442\u043E\u0440\u0430");
    const pick = el("div", "qrp-editor__pick");
    const box = el("div", "qrp-editor__box");
    box.append(rail, pick);
    const custom = el("div", "qrp-editor__custom");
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
      const extras = hairIcons.filter((row) => row.sex === state.sex && row.drawable > 0).map((row) => row.drawable);
      return [0, ...extras];
    }
    function hairSrc(drawable) {
      const custom2 = hairIcons.find((row) => row.sex === state.sex && row.drawable === drawable && row.image);
      if (custom2) return custom2.image;
      const folder = state.sex === 1 ? "female" : "male";
      const mark = state.sex === 1 ? "f" : "m";
      return `${asset}/hairs/${folder}/${mark}${drawable}.jpg`;
    }
    function step(label, key, prefix) {
      const row = el("div", "qrp-ed__step");
      const down = el("button", "", "\u2212");
      down.type = "button";
      down.dataset.step = key;
      down.dataset.dir = "-1";
      const up = el("button", "", "+");
      up.type = "button";
      up.dataset.step = key;
      up.dataset.dir = "1";
      const value = el("span", "", `${prefix} ${state[key]}`);
      value.dataset.value = key;
      value.dataset.prefix = prefix;
      row.append(down, value, up);
      const named = el("div", "qrp-ed__line");
      named.append(el("p", "", label), row);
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
    function swatches(key) {
      const wrap = el("div", "qrp-ed__swatches");
      colors.forEach((color, index) => {
        const node = el("button");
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
      const wrap = el("div", right && rightKey ? "qrp-ed__pair" : "qrp-ed__colors");
      const first = el("div");
      first.append(el("p", "", left), swatches(leftKey));
      wrap.append(first);
      if (right && rightKey) {
        const second = el("div");
        second.append(el("p", "", right), swatches(rightKey));
        wrap.append(second);
      }
      return wrap;
    }
    function iconGrid(folder, count, key) {
      const grid = el("div", "qrp-ed__grid");
      for (let index = 0; index < count; index += 1) {
        const node = icon(`${asset}/${folder}/${index}.png`, String(index), { icon: key, i: String(index) }, state[key] === index);
        node.classList.add("qrp-ed__shot");
        grid.append(node);
      }
      return grid;
    }
    function paint(keep) {
      const previous = pick.querySelector(".qrp-ed__scroll");
      const top = previous instanceof HTMLElement ? previous.scrollTop : 0;
      rail.replaceChildren();
      pages.forEach(([name, label], index) => {
        rail.append(icon(`${asset}/${name}.svg`, label, { page: String(index) }, state.page === index));
      });
      for (const node of sex.querySelectorAll("button")) node.setAttribute("aria-pressed", String(node.dataset.sex === String(state.sex)));
      const ageNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(1) b");
      const weightNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(2) b");
      if (ageNode) ageNode.textContent = String(state.age);
      if (weightNode) weightNode.textContent = `${state.weight} \u043A\u0433`;
      pick.replaceChildren(pageBody());
      const scroll = pick.querySelector(".qrp-ed__scroll");
      if (keep && scroll instanceof HTMLElement) scroll.scrollTop = top;
    }
    function clothes() {
      return el("div", "qrp-ed__scroll");
    }
    function pageBody() {
      if (state.page === 0) return parents();
      if (state.page === 1) return face();
      if (state.page === 2) return hair();
      if (state.page === 3) return body();
      return clothes();
    }
    function parents() {
      const split = el("div", "qrp-ed__split");
      const side = el("div", "qrp-ed__side is-ends");
      const mixes = el("div", "qrp-ed__mixes");
      const mix = (title, label, key) => {
        const slide = el("div", "qrp-ed__vslide");
        const track = el("div", "qrp-ed__vtrack");
        const input = range(key, state[key], 0, 100);
        input.setAttribute("aria-label", label);
        track.append(input);
        slide.append(el("span", "", title), track);
        return slide;
      };
      mixes.append(mix("\u0421\u0445\u043E\u0436\u0435\u0441\u0442\u044C", "\u041D\u0430 \u043A\u043E\u0433\u043E \u043F\u043E\u0445\u043E\u0436", "shape"), mix("\u041A\u043E\u0436\u0430", "\u0427\u0435\u0439 \u0446\u0432\u0435\u0442 \u043A\u043E\u0436\u0438", "skin"));
      side.append(icon(`${asset}/man.svg`, "\u041E\u0442\u0435\u0446", { item: "0" }, state.item === 0), icon(`${asset}/woman.svg`, "\u041C\u0430\u0442\u044C", { item: "1" }, state.item === 1));
      const names = state.item === 1 ? mothers : fathers;
      const kind = state.item === 1 ? "female" : "male";
      const selected = state.item === 1 ? state.mother : state.father;
      const grid = el("div", "qrp-ed__grid");
      names.forEach((name, index) => {
        const node = icon(`${asset}/parents/${kind}_${index}.png`, name, { parent: String(index) }, index === selected);
        node.classList.add("qrp-ed__shot");
        grid.append(node);
      });
      const scroll = el("div", "qrp-ed__scroll");
      scroll.append(grid);
      const column = el("div", "qrp-ed__heritage");
      column.append(scroll, mixes);
      split.append(side, column);
      return split;
    }
    function face() {
      const split = sidePage(faceSubs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
      const [from, to] = faceSlices[state.sub] ?? [0, 6];
      const pad = facePads[state.sub] ?? null;
      const scroll = el("div", "qrp-ed__scroll");
      if (pad) scroll.append(mountFacePad(state.features, pad, push));
      for (let index = from; index < to; index += 1) {
        if (pad && (index === pad.x || index === pad.y)) continue;
        const line = el("label", "qrp-ed__slide");
        const value = el("b", "", String(state.features[index] ?? 0));
        value.dataset.feature = String(index);
        line.append(el("span", "", features[index] ?? ""), value, range(`feature-${index}`, state.features[index] ?? 0, -100, 100));
        scroll.append(line);
      }
      if (faceSubs[state.sub]?.[0] === "eye") scroll.append(step("\u0426\u0432\u0435\u0442 \u0433\u043B\u0430\u0437", "eyeColor", "\u0426\u0432\u0435\u0442"));
      split.append(scroll);
      return split;
    }
    function sidePage(buttons) {
      const split = el("div", "qrp-ed__split");
      const side = el("div", "qrp-ed__side");
      side.append(...buttons);
      split.append(side);
      return split;
    }
    function hair() {
      const female = state.sex === 1;
      const subs = female ? [["hair", "\u0412\u043E\u043B\u043E\u0441\u044B"], ["brow", "\u0411\u0440\u043E\u0432\u0438"], ["eye", "\u0413\u043B\u0430\u0437\u0430"], ["blush", "\u0420\u0443\u043C\u044F\u043D\u0430"], ["make-up", "\u041F\u043E\u043C\u0430\u0434\u0430"]] : [["hair", "\u0412\u043E\u043B\u043E\u0441\u044B"], ["brow", "\u0411\u0440\u043E\u0432\u0438"], ["beard", "\u0411\u043E\u0440\u043E\u0434\u0430"]];
      const split = sidePage(subs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
      const scroll = el("div", "qrp-ed__scroll");
      const tone = (label, style, opacity, color) => {
        scroll.append(step(label, style, label), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", opacity, state[opacity]), pair("\u0426\u0432\u0435\u0442", color));
      };
      if (state.sub === 0) {
        const grid = el("div", "qrp-ed__grid");
        hairList().forEach((id) => {
          const node = icon(hairSrc(id), id === 0 ? "\u041B\u044B\u0441\u044B\u0439" : String(id), { hair: String(id) }, state.hair === id);
          node.classList.add("qrp-ed__shot");
          grid.append(node);
        });
        scroll.append(grid, pair("\u041E\u0441\u043D\u043E\u0432\u043D\u043E\u0439 \u0446\u0432\u0435\u0442", "hairColor", "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0446\u0432\u0435\u0442", "hairColor2"));
      } else if (state.sub === 1) {
        scroll.append(iconGrid("brows", 34, "brow"), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "browOpacity", state.browOpacity), pair("\u0426\u0432\u0435\u0442 \u0431\u0440\u043E\u0432\u0435\u0439", "browColor"));
      } else if (!female) {
        scroll.append(iconGrid("beards", 29, "beard"), rangeLine("\u0418\u043D\u0442\u0435\u043D\u0441\u0438\u0432\u043D\u043E\u0441\u0442\u044C", "beardOpacity", state.beardOpacity), pair("\u0426\u0432\u0435\u0442 \u0431\u043E\u0440\u043E\u0434\u044B", "beardColor"));
      } else if (state.sub === 2) tone("\u0413\u043B\u0430\u0437\u0430", "makeup", "makeupOpacity", "makeupColor");
      else if (state.sub === 3) tone("\u0420\u0443\u043C\u044F\u043D\u0430", "blush", "blushOpacity", "blushColor");
      else tone("\u041F\u043E\u043C\u0430\u0434\u0430", "lipstick", "lipstickOpacity", "lipstickColor");
      split.append(scroll);
      return split;
    }
    function rangeLine(label, key, value) {
      const line = el("label", "qrp-ed__slide");
      line.append(el("span", "", label), el("b", "", String(value)), range(key, value, 0, 100));
      return line;
    }
    function body() {
      const scroll = el("div", "qrp-ed__scroll");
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
        fault.textContent = "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0438\u043C\u044F";
        fault.hidden = false;
        return;
      }
      button.disabled = true;
      fault.hidden = true;
      void hooks.onDone({ ...look(), name, surname }).then((ok) => {
        if (ok || !button.isConnected) return;
        button.disabled = false;
        fault.textContent = "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C";
        fault.hidden = false;
      });
    }
    function wearPrompt(text) {
      return hooks.onReal(state.sex, text).then((value) => {
        const row = value && typeof value === "object" ? value : {};
        const face2 = row.ok === true ? readFace(row.face) : null;
        if (!face2) return typeof row.error === "string" && row.error ? row.error : "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C";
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
      const row = parsed;
      seedDraft(state, row);
      if (typeof row.name === "string") state.name = row.name.trim().slice(0, 40);
      if (typeof row.surname === "string") state.surname = row.surname.trim().slice(0, 40);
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
      styleMax = {
        eyeColor: 32,
        freckles: freckleCount,
        aging: agingCount,
        beard: 22,
        makeup: makeupCount,
        blush: blushCount,
        lipstick: lipstickCount,
        blemishes: blemishCount,
        complexion: complexionCount,
        sun: sunCount,
        chest: chestCount
      };
      hairIcons = [];
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/select.ts
  function money(value) {
    return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function mountSelect(root, roster, locale, hooks) {
    let current = locale;
    let index = 0;
    const frame = el("div", "qrp-enter");
    frame.innerHTML = `
    <div class="qrp-enter__scene" aria-hidden="true"><img class="qrp-city" src="nui://qrp-auth/nui/loading/assets/city.jpg" alt=""></div>
    <div class="qrp-enter__veil" aria-hidden="true"></div>
    <img class="qrp-enter__logo" src="nui://qrp-core/nui/assets/qrp-logo.svg" alt="qRP">
    <div class="qrp-enter__stage"></div>
    <div class="qrp-enter__lang" data-locale="${current}" role="group" aria-label="\u042F\u0437\u044B\u043A">
      <span class="qrp-enter__thumb" aria-hidden="true"></span>
      <button type="button" data-locale="ru" aria-pressed="${current === "ru"}">\u0420\u0443\u0441\u0441\u043A\u0438\u0439</button>
      <button type="button" data-locale="en" aria-pressed="${current === "en"}">English</button>
    </div>`;
    root.append(frame);
    const stage = frame.querySelector(".qrp-enter__stage");
    const lang = frame.querySelector(".qrp-enter__lang");
    if (!stage || !lang) return;
    const board = stage;
    const switcher = lang;
    const text = () => copy[current];
    function paint() {
      const people = roster.characters;
      const person = people[index];
      const slots = people.length + (people.length < 3 ? 1 : 0);
      const shift = (16 + Math.max(slots, 1) * 220 + Math.max(0, slots - 1) * 12) / 2;
      const row = el("div", `qrp-enter__row${slots > 1 ? " has-more" : " has-cast"}`);
      row.style.setProperty("--qrp-shift", `${shift}px`);
      const form = el("form", "qrp-enter__form");
      if (person) {
        form.append(el("p", "qrp-enter__source", text().kicker));
        const title = el("h1", "qrp-enter__name", person.name);
        if (person.surname) title.append(el("span", "qrp-char__family", person.surname));
        const level = el("p", "qrp-cast__level");
        level.append(el("b", "", String(person.level)), document.createTextNode(` ${text().level}`));
        const actions = el("div", "qrp-enter__actions");
        const play = el("button", "qrp-enter__go");
        play.type = "button";
        play.dataset.act = "play";
        play.innerHTML = enterIcon;
        play.append(el("span", "", text().play));
        const out = el("button", "qrp-enter__out");
        out.type = "button";
        out.dataset.act = "leave";
        out.setAttribute("aria-label", text().leave);
        out.innerHTML = leaveIcon;
        actions.append(play, out);
        form.append(title, level, actions);
      } else {
        form.append(el("p", "qrp-enter__source", "FiveM"));
        if (roster.name) form.append(el("h1", "qrp-enter__name", roster.name));
        if (roster.id) form.append(el("p", "qrp-enter__id", roster.id));
        form.append(el("p", "qrp-char__empty", text().empty));
        const actions = el("div", "qrp-enter__actions is-leave");
        const out = el("button", "qrp-enter__out");
        out.type = "button";
        out.dataset.act = "leave";
        out.setAttribute("aria-label", text().leave);
        out.innerHTML = leaveIcon;
        actions.append(out);
        form.append(actions);
      }
      const cast = el("div", "qrp-enter__cast");
      cast.setAttribute("aria-label", text().group);
      people.forEach((item, cardIndex) => {
        const card = el("button", `qrp-cast${cardIndex === index ? " is-chosen" : ""}`);
        card.type = "button";
        card.style.setProperty("--qrp-cast-i", String(cardIndex));
        card.setAttribute("aria-pressed", String(cardIndex === index));
        card.dataset.index = String(cardIndex);
        const mark = el("span", "qrp-cast__mark");
        mark.innerHTML = personIcon;
        const name = el("p", "qrp-cast__name", item.name);
        if (item.surname) name.append(el("span", "", item.surname));
        const level = el("p", "qrp-cast__level");
        level.append(el("b", "", String(item.level)), document.createTextNode(` ${text().level}`));
        const list = document.createElement("dl");
        for (const key of ["cash", "bank"]) {
          const line = el("div");
          line.append(el("dt", "", text()[key]), el("dd", "", money(item[key])));
          list.append(line);
        }
        card.append(mark, name, level, list);
        cast.append(card);
      });
      if (people.length < 3) {
        const add = el("button", "qrp-add");
        add.type = "button";
        add.dataset.act = "add";
        add.style.setProperty("--qrp-cast-i", String(people.length));
        add.setAttribute("aria-label", text().add);
        add.innerHTML = plusIcon;
        add.append(el("span", "", text().add));
        cast.append(add);
      }
      row.append(form, cast);
      board.replaceChildren(row);
    }
    let played = false;
    const playByKey = (event) => {
      if (event.repeat || played) return;
      if (event.key !== "Enter" && event.code !== "Enter" && event.keyCode !== 13) return;
      const person = roster.characters[index];
      if (!person) return;
      played = true;
      event.preventDefault();
      hooks.onPlay(person.id);
    };
    frame.tabIndex = -1;
    frame.addEventListener("keydown", playByKey);
    frame.addEventListener("keyup", playByKey);
    frame.focus();
    frame.addEventListener("click", (event) => {
      const node = event.target.closest("button");
      if (!node) return;
      if (node.dataset.locale === "ru" || node.dataset.locale === "en") {
        current = node.dataset.locale;
        switcher.setAttribute("data-locale", current);
        for (const item of switcher.querySelectorAll("button")) item.setAttribute("aria-pressed", String(item === node));
        hooks.onLocale(current);
        paint();
        return;
      }
      if (node.dataset.index) index = Number(node.dataset.index);
      if (node.dataset.act === "play") hooks.onPlay(roster.characters[index]?.id ?? 0);
      if (node.dataset.act === "leave") hooks.onLeave();
      if (node.dataset.act === "add") hooks.onAdd();
      if (node.dataset.index) paint();
    });
    frame.addEventListener("submit", (event) => event.preventDefault());
    paint();
  }
  var copy, enterIcon, leaveIcon, personIcon, plusIcon;
  var init_select = __esm({
    "resources/[qrp]/qrp-characters/nui/src/select.ts"() {
      "use strict";
      init_dom();
      copy = {
        ru: { kicker: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436", play: "\u0418\u0433\u0440\u0430\u0442\u044C", leave: "\u0412\u044B\u0439\u0442\u0438", add: "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C", empty: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430 \u0435\u0449\u0451 \u043D\u0435\u0442", level: "\u0443\u0440\u043E\u0432\u0435\u043D\u044C", cash: "\u041D\u0430\u043B\u0438\u0447\u043D\u044B\u0435", bank: "\u0421\u0447\u0451\u0442", group: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0438" },
        en: { kicker: "Character", play: "Play", leave: "Sign out", add: "Add", empty: "No character yet", level: "level", cash: "Cash", bank: "Account", group: "Characters" }
      };
      enterIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>`;
      leaveIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`;
      personIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M6 19.2c1.1-2.8 3.2-4.2 6-4.2s4.9 1.4 6 4.2"/></svg>`;
      plusIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;
    }
  });

  // resources/[qrp]/qrp-characters/nui/src/app.ts
  var require_app = __commonJS({
    "resources/[qrp]/qrp-characters/nui/src/app.ts"() {
      init_editor();
      init_select();
      var app = document.querySelector("#app");
      if (!app) throw new Error("qrp-characters nui is missing its root");
      var root = app;
      var locale = "ru";
      async function post(name, body) {
        const host = window;
        const target = host.GetParentResourceName?.() || "qrp-characters";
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
      function showSelect(roster) {
        root.replaceChildren();
        mountSelect(root, roster, locale, {
          onLocale: (next) => {
            locale = next;
          },
          onPlay: (id) => {
            void post("play", { id });
          },
          onLeave: () => {
            void post("leave", {});
          },
          onAdd: () => {
            void post("edit", {}).then((result) => {
              if (result?.ok) showEditor(roster, { hairs: result.hairs });
            });
          }
        });
      }
      function showEditor(roster, mode = {}) {
        root.replaceChildren();
        useHairIcons(mode.hairs);
        mountEditor(root, { name: roster.name, id: roster.id, given: mode.given, family: mode.family }, {
          onBack: () => {
            void post("back", {}).then(() => {
              if (!mode.revise) showSelect(roster);
            });
          },
          onDone: async (saved) => {
            const { name, surname, ...look } = saved;
            if (mode.revise) {
              const result2 = await post("revise", { id: mode.revise, look, name, surname });
              return Boolean(result2?.ok);
            }
            const result = await post("done", saved);
            if (!result?.ok || !Array.isArray(result.characters)) return false;
            showSelect({
              name: typeof result.name === "string" ? result.name : roster.name,
              id: typeof result.id === "string" ? result.id : roster.id,
              characters: result.characters
            });
            return true;
          },
          onReal: (sex, prompt) => post("real", { sex, prompt }),
          onLook: async (look) => {
            const applied = await post("look", look);
            if (!applied || typeof applied.hair !== "number") return null;
            return applied;
          }
        }, mode.look, mode.sexOpen !== false);
      }
      window.addEventListener("message", (event) => {
        const data = event.data;
        if (!data || data.type === "hide") {
          root.replaceChildren();
          return;
        }
        if (data.type === "revise" && Number.isInteger(data.characterId)) {
          showEditor(
            { name: data.name ?? "", id: data.id ?? "", characters: [] },
            { revise: data.characterId, look: data.look, hairs: data.hairs, given: data.given, family: data.family, sexOpen: data.sexOpen === true }
          );
          return;
        }
        if (data.type !== "select" || !Array.isArray(data.characters)) return;
        showSelect({ name: data.name ?? "", id: data.id ?? "", characters: data.characters });
      });
    }
  });
  require_app();
})();
