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
  function blankFace() {
    return { father: 0, mother: 21, shape: 50, eye: 0, features: Array.from({ length: 20 }, () => 0) };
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

  // resources/[qrp]/qrp-characters/src/booth-face.ts
  function store(sex, value) {
    const face = readFace(value);
    if (face) faces[sex] = face;
  }
  function rememberBoothLook(payload) {
    if (!payload || typeof payload !== "object") return;
    const row = payload;
    if (row.male || row.female) {
      store(0, row.male);
      store(1, row.female);
      return;
    }
    store(row.sex === 1 ? 1 : 0, row.face);
  }
  function clearBoothFaces() {
    faces[0] = blankFace();
    faces[1] = blankFace();
  }
  function applyBoothFace(ped, sex) {
    const face = faces[sex === 1 ? 1 : 0];
    const mix = face.shape / 100;
    SetPedHeadBlendData(ped, face.father, face.mother, 0, face.father, face.mother, 0, mix, mix, 0, false);
    face.features.forEach((feature, index) => SetPedFaceFeature(ped, index, feature / 100));
    SetPedEyeColor(ped, face.eye);
  }
  var faces;
  var init_booth_face = __esm({
    "resources/[qrp]/qrp-characters/src/booth-face.ts"() {
      "use strict";
      init_face();
      faces = { 0: blankFace(), 1: blankFace() };
    }
  });

  // resources/[qrp]/qrp-characters/src/booth.ts
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function modelOf(sex) {
    const hash = GetHashKey(sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01") >>> 0;
    RequestModel(hash);
    for (let attempt = 0; attempt < 60 && !HasModelLoaded(hash); attempt += 1) await wait(50);
    return HasModelLoaded(hash) ? hash : 0;
  }
  function underwear(ped, sex) {
    ClearAllPedProps(ped);
    SetPedComponentVariation(ped, 1, 0, 0, 0);
    SetPedComponentVariation(ped, 3, 15, 0, 0);
    SetPedComponentVariation(ped, 5, 0, 0, 0);
    SetPedComponentVariation(ped, 7, 0, 0, 0);
    SetPedComponentVariation(ped, 9, 0, 0, 0);
    SetPedComponentVariation(ped, 10, 0, 0, 0);
    SetPedComponentVariation(ped, 3, 15, 0, 0);
    if (sex === 1) {
      SetPedComponentVariation(ped, 4, 17, 0, 0);
      SetPedComponentVariation(ped, 6, 35, 0, 0);
      SetPedComponentVariation(ped, 11, 18, 0, 0);
      SetPedComponentVariation(ped, 8, 3, 0, 0);
      return;
    }
    SetPedComponentVariation(ped, 11, 15, 0, 0);
    SetPedComponentVariation(ped, 8, 15, 0, 0);
    SetPedComponentVariation(ped, 4, 21, 0, 0);
    SetPedComponentVariation(ped, 6, 34, 0, 0);
  }
  async function countHairs() {
    const counts = {
      hairMale: 0,
      hairFemale: 0,
      browMale: 0,
      browFemale: 0,
      beardMale: 0,
      beardFemale: 0,
      frecklesMale: 0,
      frecklesFemale: 0
    };
    for (const sex of [0, 1]) {
      const hash = await modelOf(sex);
      if (!hash) continue;
      const ped = CreatePed(4, hash, spot.x, spot.y, spot.z - 8, spot.h, false, false);
      const count = ped ? GetNumberOfPedDrawableVariations(ped, 2) : 0;
      if (ped) DeleteEntity(ped);
      if (sex === 1) counts.hairFemale = count;
      else counts.hairMale = count;
    }
    const brow = GetNumHeadOverlayValues(2);
    const beard = GetNumHeadOverlayValues(1);
    const freckles = GetNumHeadOverlayValues(9);
    counts.browMale = brow;
    counts.browFemale = brow;
    counts.beardMale = beard;
    counts.frecklesMale = freckles;
    counts.frecklesFemale = freckles;
    return counts;
  }
  function paintFeature(ped, kind, drawable) {
    ClearPedDecorations(ped);
    SetPedHeadOverlay(ped, 0, 255, 0);
    SetPedHeadOverlay(ped, 1, 255, 0);
    SetPedHeadOverlay(ped, 2, 255, 0);
    SetPedHeadOverlay(ped, 6, 255, 0);
    SetPedHeadOverlay(ped, 7, 255, 0);
    SetPedHeadOverlay(ped, 9, 255, 0);
    SetPedHeadOverlay(ped, 10, 255, 0);
    SetPedComponentVariation(ped, 2, 0, 0, 0);
    const index = Math.max(0, drawable);
    if (kind === "hair") {
      const count = GetNumberOfPedDrawableVariations(ped, 2);
      SetPedComponentVariation(ped, 2, Math.min(index, Math.max(0, count - 1)), 0, 0);
      SetPedHairColor(ped, 0, 0);
      return;
    }
    if (kind === "brow") {
      SetPedHeadOverlay(ped, 2, index, 1);
      SetPedHeadOverlayColor(ped, 2, 1, 0, 0);
    } else if (kind === "beard") {
      SetPedHeadOverlay(ped, 1, index, 1);
      SetPedHeadOverlayColor(ped, 1, 1, 0, 0);
    } else if (kind === "freckles") {
      SetPedHeadOverlay(ped, 9, index, 1);
    }
  }
  function poseClip() {
    return ["amb@world_human_stand_impatient@male@no_sign@base", "base"];
  }
  function pinPose(ped) {
    const [dict, name] = poseClip();
    if (!HasAnimDictLoaded(dict)) {
      RequestAnimDict(dict);
      return;
    }
    if (!IsEntityPlayingAnim(ped, dict, name, 3)) {
      TaskPlayAnim(ped, dict, name, 1e3, -1e3, -1, 1, 0, false, false, false);
    }
    SetEntityAnimCurrentTime(ped, dict, name, 0);
    SetEntityAnimSpeed(ped, dict, name, 0);
    SetEntityRotation(ped, 0, 0, spot.h + aim.h, 2, true);
    underwear(ped, poseSex);
  }
  function quiet(ped, on2) {
    FreezeEntityPosition(ped, true);
    SetPedCanPlayAmbientAnims(ped, !on2);
    SetPedCanPlayAmbientBaseAnims(ped, !on2);
    SetPedCanPlayGestureAnims(ped, !on2);
    SetPedCanPlayVisemeAnims(ped, !on2, false);
    SetPedCanHeadIk(ped, !on2);
    SetPedCanLegIk(ped, !on2);
    SetPedCanArmIk(ped, !on2);
    SetPedCanTorsoIk(ped, !on2);
    SetBlockingOfNonTemporaryEvents(ped, on2);
  }
  function place(ped) {
    SetEntityCoordsNoOffset(ped, spot.x + view.x + aim.x, spot.y + view.y + aim.y, spot.z + view.z + aim.z, false, false, false);
    SetEntityHeading(ped, spot.h + aim.h);
    if (held) quiet(ped, true);
  }
  function flattenShadows() {
    CascadeShadowsClearShadowSampleType();
    CascadeShadowsSetAircraftMode(true);
    CascadeShadowsEnableEntityTracker(true);
    CascadeShadowsSetDynamicDepthMode(true);
    CascadeShadowsSetEntityTrackerScale(0);
    CascadeShadowsSetDynamicDepthValue(0);
    CascadeShadowsSetCascadeBoundsScale(0);
    SetArtificialLightsState(true);
    if (actor) SetPedAoBlobRendering(actor, false);
  }
  function restoreShadows() {
    CascadeShadowsSetAircraftMode(false);
    CascadeShadowsEnableEntityTracker(false);
    CascadeShadowsSetDynamicDepthMode(false);
    CascadeShadowsSetEntityTrackerScale(1);
    CascadeShadowsSetDynamicDepthValue(1);
    CascadeShadowsSetCascadeBoundsScale(1);
    SetArtificialLightsState(false);
  }
  function backdrop() {
    const x = spot.x + view.x + aim.x;
    const y = spot.y + view.y + aim.y + 0.85;
    const z = spot.z + view.z + aim.z - 0.15;
    const wide = 1.8;
    const tall = 2.6;
    const red = 142;
    const green = 142;
    const blue = 144;
    DrawPoly(x - wide, y, z, x + wide, y, z, x + wide, y, z + tall, red, green, blue, 255);
    DrawPoly(x - wide, y, z, x + wide, y, z + tall, x - wide, y, z + tall, red, green, blue, 255);
    const px = x;
    const py = y - 0.85;
    const pz = z + 0.15;
    DrawLightWithRange(px, py - 1.2, pz + 0.85, 255, 255, 255, 4.5, 2.4);
    DrawLightWithRange(px - 0.9, py - 0.3, pz + 0.7, 255, 255, 255, 3.2, 1.6);
    DrawLightWithRange(px + 0.9, py - 0.3, pz + 0.7, 255, 255, 255, 3.2, 1.6);
  }
  function watch() {
    if (tick) return;
    tick = setTick(() => {
      if (!open) return;
      flattenShadows();
      backdrop();
      if (!held || !actor) return;
      quiet(actor, true);
      pinPose(actor);
    });
  }
  function pinRoom() {
    ClearTimecycleModifier();
    const id = GetInteriorAtCoords(spot.x, spot.y, spot.z);
    if (!id) return;
    room = id;
    PinInteriorInMemory(id);
    LoadInterior(id);
    RefreshInterior(id);
  }
  function lockCam() {
    const created = !cam;
    if (!cam) cam = CreateCam("DEFAULT_SCRIPTED_CAMERA", true);
    const x = spot.x + view.x;
    const y = spot.y + view.y;
    const z = spot.z + view.z;
    SetFocusPosAndVel(x, y, z, 0, 0, 0);
    SetCamCoord(cam, x, y - 2.2, z + 0.66);
    PointCamAtCoord(cam, x, y, z + 0.58);
    if (!created) return;
    SetCamFov(cam, 32);
    SetCamActive(cam, true);
    RenderScriptCams(true, false, 0, true, false);
  }
  function meters(value) {
    if (!Number.isFinite(value)) return null;
    return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
  }
  function axis(value) {
    return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
  }
  function facing(value) {
    let next = Math.round(value) % 360;
    if (next > 180) next -= 360;
    if (next < -180) next += 360;
    return next;
  }
  function placeHairSpot(payload) {
    if (!payload || typeof payload !== "object") return;
    const row = payload;
    const x = meters(Number(row.x));
    const y = meters(Number(row.y));
    const z = meters(Number(row.z));
    const h = facing(Number(row.h));
    const roomX = meters(Number(row.roomX));
    const roomY = meters(Number(row.roomY));
    const roomZ = meters(Number(row.roomZ));
    if (x === null || y === null || z === null || !Number.isFinite(h) || roomX === null || roomY === null || roomZ === null) return;
    aim.x = x;
    aim.y = y;
    aim.z = z;
    aim.h = h;
    view.x = roomX;
    view.y = roomY;
    view.z = roomZ;
    if (!actor) return;
    place(actor);
    lockCam();
  }
  function takeBoothLook(payload) {
    rememberBoothLook(payload);
    if (!actor) return;
    applyBoothFace(actor, poseSex);
    underwear(actor, poseSex);
  }
  function aimHairBooth(action, value) {
    if (!actor) return;
    const step = 0.02;
    const typed = meters(Number(value));
    if (action === "hold") {
      held = !held;
      if (held) {
        RequestAnimDict(poseClip()[0]);
        quiet(actor, true);
        pinPose(actor);
      } else {
        quiet(actor, false);
        ClearPedTasksImmediately(actor);
      }
      place(actor);
      return;
    }
    if (action === "ped-z" && typed !== null) aim.z = typed;
    else if (action === "room-x" && typed !== null) view.x = typed;
    else if (action === "room-y" && typed !== null) view.y = typed;
    else if (action === "room-z" && typed !== null) view.z = typed;
    else if (action === "turn-left") aim.h = facing(aim.h - 5);
    else if (action === "turn-right") aim.h = facing(aim.h + 5);
    else if (action === "left") aim.x = axis(aim.x - step);
    else if (action === "right") aim.x = axis(aim.x + step);
    else if (action === "up") aim.z = axis(aim.z + step);
    else if (action === "down") aim.z = axis(aim.z - step);
    else if (action === "near") aim.y = axis(aim.y - step);
    else if (action === "far") aim.y = axis(aim.y + step);
    else return;
    place(actor);
    if (action.startsWith("room-")) lockCam();
  }
  function stopHairBooth() {
    boothToken += 1;
    restoreShadows();
    if (tick) {
      clearTick(tick);
      tick = 0;
    }
    if (cam) {
      RenderScriptCams(false, false, 0, true, false);
      DestroyCam(cam, false);
      cam = 0;
    }
    if (actor) {
      DeleteEntity(actor);
      actor = 0;
    }
    if (room) {
      UnpinInterior(room);
      room = 0;
    }
    aim.x = 0;
    aim.y = 0;
    aim.z = 0;
    aim.h = 0;
    view.x = 0;
    view.y = 0;
    view.z = 0;
    held = false;
    clearBoothFaces();
    if (open) {
      SetEntityVisible(PlayerPedId(), true, false);
      DisplayRadar(true);
      DisplayHud(true);
      ClearFocus();
      open = false;
    }
  }
  async function showHairBooth(kind, sex, drawable) {
    const token2 = ++boothToken;
    poseSex = sex === 1 ? 1 : 0;
    RequestAnimDict(poseClip()[0]);
    const hash = await modelOf(poseSex);
    if (token2 !== boothToken || !hash) return;
    if (!open) {
      DoScreenFadeOut(0);
      SetEntityVisible(PlayerPedId(), false, false);
      DisplayRadar(false);
      DisplayHud(false);
      open = true;
    }
    if (actor) DeleteEntity(actor);
    RequestCollisionAtCoord(spot.x, spot.y, spot.z);
    SetFocusPosAndVel(spot.x, spot.y, spot.z, 0, 0, 0);
    pinRoom();
    actor = CreatePed(4, hash, spot.x + aim.x, spot.y + aim.y, spot.z + aim.z, spot.h + aim.h, false, false);
    const ped = actor;
    FreezeEntityPosition(ped, true);
    SetEntityInvincible(ped, true);
    SetPedDefaultComponentVariation(ped);
    underwear(ped, sex === 1 ? 1 : 0);
    place(ped);
    applyBoothFace(ped, poseSex);
    paintFeature(ped, kind, drawable);
    underwear(ped, poseSex);
    lockCam();
    watch();
    await wait(200);
    if (token2 !== boothToken || actor !== ped) return;
    applyBoothFace(ped, poseSex);
    paintFeature(ped, kind, drawable);
    underwear(ped, poseSex);
    DoScreenFadeIn(200);
  }
  var spot, aim, view, held, poseSex, actor, boothToken, cam, open, room, tick;
  var init_booth = __esm({
    "resources/[qrp]/qrp-characters/src/booth.ts"() {
      "use strict";
      init_booth_face();
      spot = { x: 402.91, y: -996.36, z: -99, h: 180 };
      aim = { x: 0, y: 0, z: 0, h: 0 };
      view = { x: 0, y: 0, z: 0 };
      held = false;
      poseSex = 0;
      actor = 0;
      boothToken = 0;
      cam = 0;
      open = false;
      room = 0;
      tick = 0;
    }
  });

  // resources/[qrp]/qrp-characters/src/editor-pose.ts
  function axis2(value, limit) {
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
      x: axis2(row.x, 5),
      y: axis2(row.y, 5),
      z: axis2(row.z, 5),
      h: axis2(row.h, 180),
      roomX: axis2(row.roomX, 5),
      roomY: axis2(row.roomY, 5),
      roomZ: axis2(row.roomZ, 5)
    };
  }
  var init_editor_pose = __esm({
    "resources/[qrp]/qrp-characters/src/editor-pose.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-characters/src/world.ts
  function aim2(x, y, z, camX, camY) {
    const heading = Math.atan2(-(camX - x), camY - y) * 180 / Math.PI;
    return { x, y, z, h: heading, camX, camY, camZ: z + 0.42 };
  }
  function wait2(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function frame() {
    return new Promise((resolve) => {
      const handle = setTick(() => {
        clearTick(handle);
        resolve();
      });
    });
  }
  function axis3(value, index, key) {
    if (Array.isArray(value)) return Number(value[index]) || 0;
    if (value && typeof value === "object" && key in value) return Number(value[key]) || 0;
    return 0;
  }
  function readPose() {
    const ped = PlayerPedId();
    const coords = GetEntityCoords(ped, false);
    return {
      x: axis3(coords, 0, "x"),
      y: axis3(coords, 1, "y"),
      z: axis3(coords, 2, "z"),
      h: Number(GetEntityHeading(ped)) || 0
    };
  }
  function holdPed() {
    const ped = PlayerPedId();
    FreezeEntityPosition(ped, true);
    SetEntityInvincible(ped, true);
    DisplayRadar(false);
    DisplayHud(false);
  }
  function concealPed() {
    holdPed();
    SetEntityVisible(PlayerPedId(), false, false);
  }
  function revealPed() {
    SetEntityVisible(PlayerPedId(), true, false);
  }
  function blackout() {
    DoScreenFadeOut(0);
  }
  function fadeIn() {
    DoScreenFadeIn(400);
  }
  function releasePed() {
    const ped = PlayerPedId();
    SetEntityVisible(ped, true, false);
    FreezeEntityPosition(ped, false);
    SetEntityInvincible(ped, false);
    DisplayRadar(true);
    DisplayHud(true);
  }
  function place2(pose2) {
    const ped = PlayerPedId();
    SetEntityCoordsNoOffset(ped, pose2.x, pose2.y, pose2.z, false, false, false);
    SetEntityHeading(ped, pose2.h);
    FreezeEntityPosition(ped, true);
  }
  function seatInCloset() {
    place2(closet);
  }
  function showCam() {
    if (!cam2) cam2 = CreateCam("DEFAULT_SCRIPTED_CAMERA", true);
    SetCamCoord(cam2, closet.camX, closet.camY, closet.camZ);
    PointCamAtCoord(cam2, closet.x, closet.y, closet.z + 0.48);
    SetCamFov(cam2, 52);
    SetCamActive(cam2, true);
    RenderScriptCams(true, false, 0, true, false);
  }
  function clearCam() {
    if (!cam2) return;
    RenderScriptCams(false, false, 0, true, false);
    DestroyCam(cam2, false);
    cam2 = 0;
  }
  function furnish() {
    const fx = globalThis.exports;
    fx?.["bob74_ipl"]?.GetMichaelObject?.()?.LoadDefault?.();
  }
  async function readyInterior() {
    RequestIpl("v_michael");
    furnish();
    let interior = GetInteriorAtCoords(house.x, house.y, house.z);
    if (!interior) interior = GetInteriorAtCoords(-802.311, 175.056, 72.8446);
    if (!interior) interior = 166657;
    PinInteriorInMemory(interior);
    LoadInterior(interior);
    RefreshInterior(interior);
    SetFocusPosAndVel(house.x, house.y, house.z, 0, 0, 0);
    RequestCollisionAtCoord(house.x, house.y, house.z);
    for (let attempt = 0; attempt < 40 && !IsInteriorReady(interior); attempt += 1) await wait2(50);
    return interior;
  }
  function joaat(value) {
    let hash = 0;
    const text = value.toLowerCase();
    for (let index = 0; index < text.length; index += 1) {
      hash = hash + text.charCodeAt(index) >>> 0;
      hash = hash + (hash << 10 >>> 0) >>> 0;
      hash = (hash ^ hash >>> 6) >>> 0;
    }
    hash = hash + (hash << 3 >>> 0) >>> 0;
    hash = (hash ^ hash >>> 11) >>> 0;
    hash = hash + (hash << 15 >>> 0) >>> 0;
    return hash >>> 0;
  }
  async function waitIndoors(x, y, z) {
    const ped = PlayerPedId();
    SetEntityCoordsNoOffset(ped, x, y, z, false, false, false);
    SetFocusPosAndVel(x, y, z, 0, 0, 0);
    RequestCollisionAtCoord(x, y, z);
    for (let attempt = 0; attempt < 60; attempt += 1) {
      await wait2(50);
      if (GetInteriorFromEntity(ped) !== 0 && HasCollisionLoadedAroundEntity(ped)) return true;
    }
    return GetInteriorFromEntity(ped) !== 0;
  }
  function roomHere() {
    const ped = PlayerPedId();
    if (GetInteriorFromEntity(ped) === 0) return 0;
    return GetRoomKeyFromEntity(ped) >>> 0;
  }
  function standIn(hits, z) {
    const cx = hits.reduce((sum, hit) => sum + hit.x, 0) / hits.length;
    const cy = hits.reduce((sum, hit) => sum + hit.y, 0) / hits.length;
    let minX = cx;
    let maxX = cx;
    let minY = cy;
    let maxY = cy;
    for (const hit of hits) {
      minX = Math.min(minX, hit.x);
      maxX = Math.max(maxX, hit.x);
      minY = Math.min(minY, hit.y);
      maxY = Math.max(maxY, hit.y);
    }
    const camX = Math.min(maxX - 0.25, Math.max(minX + 0.25, cx + fullBody));
    const camY = Math.min(maxY - 0.25, Math.max(minY + 0.25, cy));
    closet = aim2(cx, cy, z, camX, camY);
    savedMichael = closet;
    console.log(`[qrp-characters] wardrobe ${closet.x.toFixed(2)} ${closet.y.toFixed(2)} ${closet.z.toFixed(2)} hits ${hits.length}`);
  }
  function prepareIpl(name) {
    if (!name) return;
    for (const ipl of apartmentIpls) {
      if (ipl !== name) RemoveIpl(ipl);
    }
    RequestIpl(name);
  }
  async function locateCloset() {
    if (savedMichael) {
      closet = savedMichael;
      return;
    }
    await readyInterior();
    const want = joaat(wardName);
    concealPed();
    const indoors = await waitIndoors(-808.2, 175.6, 76.75);
    if (!indoors) {
      console.log("[qrp-characters] wardrobe interior did not stream");
      return;
    }
    const hits = [];
    const ped = PlayerPedId();
    for (let x = -817.5; x <= -801; x += 1) {
      for (let y = 170.5; y <= 180.5; y += 1) {
        SetEntityCoordsNoOffset(ped, x, y, 76.75, false, false, false);
        await frame();
        await frame();
        if (roomHere() === want) hits.push({ x, y });
      }
    }
    if (hits.length) standIn(hits, 76.75);
    else {
      closet = aim2(-811.7, 175.1, 76.7, -811.7 + fullBody, 175.1);
      savedMichael = closet;
      console.log("[qrp-characters] wardrobe room was not found upstairs");
    }
  }
  function editorFrame(spot2, pose2) {
    const next = readEditorPose(pose2);
    const ox = spot2.x + next.roomX;
    const oy = spot2.y + next.roomY;
    const oz = spot2.z + next.roomZ;
    const rad = spot2.h * Math.PI / 180;
    return {
      x: ox + next.x,
      y: oy + next.y,
      z: oz + next.z,
      h: spot2.h + next.h,
      camX: ox - Math.sin(rad) * fullBody,
      camY: oy + Math.cos(rad) * fullBody,
      camZ: oz + 0.42
    };
  }
  async function enterCloset(spot2) {
    DoScreenFadeOut(0);
    if (spot2 && [spot2.x, spot2.y, spot2.z].every(Number.isFinite)) {
      prepareIpl(spot2.ipl);
      closet = editorFrame(spot2, spot2.pose);
    } else {
      await locateCloset();
    }
    RequestCollisionAtCoord(closet.x, closet.y, closet.z);
    seatInCloset();
    for (let attempt = 0; attempt < 40 && !HasCollisionLoadedAroundEntity(PlayerPedId()); attempt += 1) await wait2(50);
    seatInCloset();
    revealPed();
    showCam();
    holdPed();
    DoScreenFadeIn(400);
  }
  function leaveCloset(home2) {
    clearCam();
    ClearFocus();
    if (home2) place2(home2);
  }
  var house, wardName, fullBody, closet, savedMichael, cam2, apartmentIpls;
  var init_world = __esm({
    "resources/[qrp]/qrp-characters/src/world.ts"() {
      "use strict";
      init_editor_pose();
      house = { x: -807.34, y: 174.98, z: 76.2 };
      wardName = "V_Michael_1_M_Ward";
      fullBody = 3.2;
      closet = aim2(-808.2, 175.6, 76.75, -807.5, 175.6);
      savedMichael = null;
      cam2 = 0;
      apartmentIpls = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];
    }
  });

  // resources/[qrp]/qrp-characters/src/editor-stand.ts
  function wait3(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function anchorOf(value) {
    if (!value || typeof value !== "object") return null;
    const row = value;
    const x = Number(row.x);
    const y = Number(row.y);
    const z = Number(row.z);
    if (![x, y, z].every(Number.isFinite)) return null;
    return { x, y, z, h: Number(row.h) || 0, ipl: typeof row.ipl === "string" ? row.ipl : "" };
  }
  function stage(spot2) {
    for (const name of apartmentIpls2) {
      if (name !== spot2.ipl) RemoveIpl(name);
    }
    if (spot2.ipl) RequestIpl(spot2.ipl);
    if (spot2.ipl === "v_michael") {
      const fx = globalThis.exports;
      fx?.["bob74_ipl"]?.GetMichaelObject?.()?.LoadDefault?.();
    }
    SetFocusPosAndVel(spot2.x, spot2.y, spot2.z, 0, 0, 0);
    RequestCollisionAtCoord(spot2.x, spot2.y, spot2.z);
  }
  function frameNow() {
    return anchor ? editorFrame(anchor, pose) : null;
  }
  function placeActor() {
    const frame2 = frameNow();
    if (!frame2 || !actor2 || !DoesEntityExist(actor2)) return;
    SetEntityCoordsNoOffset(actor2, frame2.x, frame2.y, frame2.z, false, false, false);
    SetEntityHeading(actor2, frame2.h);
    if (!cam3) return;
    SetCamCoord(cam3, frame2.camX, frame2.camY, frame2.camZ);
    PointCamAtCoord(cam3, frame2.x, frame2.y, frame2.z + 0.48);
  }
  function dress(ped) {
    SetPedDefaultComponentVariation(ped);
    ClearAllPedProps(ped);
    SetPedComponentVariation(ped, 1, 0, 0, 0);
    SetPedComponentVariation(ped, 3, 15, 0, 0);
    SetPedComponentVariation(ped, 11, 15, 0, 0);
    SetPedComponentVariation(ped, 8, 15, 0, 0);
    SetPedComponentVariation(ped, 4, 21, 0, 0);
    SetPedComponentVariation(ped, 6, 34, 0, 0);
  }
  function watch2() {
    if (tick2) clearTick(tick2);
    tick2 = setTick(() => {
      if (actor2) FreezeEntityPosition(actor2, true);
      placeActor();
    });
  }
  async function spawn(mine, spot2) {
    const hash = GetHashKey("mp_m_freemode_01") >>> 0;
    RequestModel(hash);
    for (let attempt = 0; attempt < 60 && !HasModelLoaded(hash); attempt += 1) await wait3(50);
    if (mine !== token) return;
    if (!HasModelLoaded(hash)) {
      stopEditorStand();
      return;
    }
    const frame2 = editorFrame(spot2, pose);
    const ped = CreatePed(4, hash, frame2.x, frame2.y, frame2.z, frame2.h, false, false);
    SetModelAsNoLongerNeeded(hash);
    if (mine !== token) {
      if (ped) DeleteEntity(ped);
      return;
    }
    if (!ped) {
      stopEditorStand();
      return;
    }
    actor2 = ped;
    FreezeEntityPosition(actor2, true);
    SetEntityInvincible(actor2, true);
    dress(actor2);
    cam3 = CreateCam("DEFAULT_SCRIPTED_CAMERA", true);
    SetCamFov(cam3, 52);
    SetCamActive(cam3, true);
    RenderScriptCams(true, false, 0, true, false);
    placeActor();
    watch2();
    DoScreenFadeIn(200);
  }
  function openEditorStand(payload) {
    const spot2 = anchorOf(payload);
    if (!spot2) return;
    stopEditorStand();
    token += 1;
    const mine = token;
    open2 = true;
    home = readPose();
    anchor = spot2;
    pose = readEditorPose(payload && typeof payload === "object" ? payload.pose : null);
    concealPed();
    DoScreenFadeOut(0);
    stage(spot2);
    void spawn(mine, spot2);
  }
  function moveEditorStand(payload) {
    if (!open2) return;
    pose = readEditorPose(payload);
    placeActor();
  }
  function stopEditorStand() {
    if (!open2 && !actor2) return;
    token += 1;
    open2 = false;
    if (tick2) {
      clearTick(tick2);
      tick2 = 0;
    }
    if (actor2 && DoesEntityExist(actor2)) DeleteEntity(actor2);
    actor2 = 0;
    if (cam3) {
      RenderScriptCams(false, false, 0, true, false);
      DestroyCam(cam3, false);
      cam3 = 0;
    }
    ClearFocus();
    const back = home;
    home = null;
    anchor = null;
    releasePed();
    if (back) {
      const ped = PlayerPedId();
      SetEntityCoordsNoOffset(ped, back.x, back.y, back.z, false, false, false);
      SetEntityHeading(ped, back.h);
    }
    DoScreenFadeIn(200);
  }
  var apartmentIpls2, token, open2, home, anchor, pose, actor2, cam3, tick2;
  var init_editor_stand = __esm({
    "resources/[qrp]/qrp-characters/src/editor-stand.ts"() {
      "use strict";
      init_editor_pose();
      init_world();
      apartmentIpls2 = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];
      token = 0;
      open2 = false;
      home = null;
      anchor = null;
      pose = readEditorPose(null);
      actor2 = 0;
      cam3 = 0;
      tick2 = 0;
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
  function wait4(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function clamp2(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }
  function readLook(value) {
    if (!value || typeof value !== "object") return null;
    const row = value;
    const features = Array.isArray(row.features) ? row.features : [];
    const age = clamp2(row.age, 18, 80, 18);
    const preset = agingFromAge(age);
    return {
      sex: clamp2(row.sex, 0, 1, 0),
      father: clamp2(row.father, 0, 45, 0),
      mother: clamp2(row.mother, 0, 45, 0),
      shape: clamp2(row.shape, 0, 100, 50),
      skin: clamp2(row.skin, 0, 100, clamp2(row.shape, 0, 100, 50)),
      age,
      weight: clamp2(row.weight, 45, 150, 75),
      hair: clamp2(row.hair, 0, 200, 0),
      hairColor: clamp2(row.hairColor, 0, 63, 0),
      hairColor2: clamp2(row.hairColor2, 0, 63, 0),
      brow: clamp2(row.brow, 0, 33, 0),
      browColor: clamp2(row.browColor, 0, 63, 0),
      browOpacity: clamp2(row.browOpacity, 0, 100, 100),
      beard: clamp2(row.beard, 0, 73, 0),
      beardColor: clamp2(row.beardColor, 0, 63, 0),
      beardOpacity: clamp2(row.beardOpacity, 0, 100, 100),
      ...cosmetics(row, clamp2(row.sex, 0, 1, 0) === 1),
      eyeColor: clamp2(row.eyeColor, 0, 31, 0),
      freckles: clamp2(row.freckles, 0, freckleCount - 1, 0),
      frecklesOpacity: clamp2(row.frecklesOpacity, 0, 100, 0),
      blemishes: clamp2(row.blemishes, 0, blemishCount - 1, 0),
      blemishesOpacity: clamp2(row.blemishesOpacity, 0, 100, 0),
      complexion: clamp2(row.complexion, 0, complexionCount - 1, 0),
      complexionOpacity: clamp2(row.complexionOpacity, 0, 100, 0),
      sun: clamp2(row.sun, 0, sunCount - 1, 0),
      sunOpacity: clamp2(row.sunOpacity, 0, 100, 0),
      chest: clamp2(row.chest, 0, chestCount - 1, 0),
      chestColor: clamp2(row.chestColor, 0, 63, 0),
      chestOpacity: clamp2(row.chestOpacity, 0, 100, 0),
      aging: row.aging == null ? preset.aging : clamp2(row.aging, 0, agingCount - 1, preset.aging),
      agingOpacity: row.agingOpacity == null ? preset.opacity : clamp2(row.agingOpacity, 0, 100, preset.opacity),
      top: clamp2(row.top, 0, 200, 0),
      pants: clamp2(row.pants, 0, 200, 0),
      shoes: clamp2(row.shoes, 0, 200, 0),
      features: Array.from({ length: 20 }, (_, index) => clamp2(features[index], -100, 100, 0))
    };
  }
  function baseOutfit(ped, sex) {
    SetPedComponentVariation(ped, 1, 0, 0, 0);
    SetPedComponentVariation(ped, 3, 15, 0, 0);
    SetPedComponentVariation(ped, 5, 0, 0, 0);
    SetPedComponentVariation(ped, 7, 0, 0, 0);
    SetPedComponentVariation(ped, 9, 0, 0, 0);
    SetPedComponentVariation(ped, 10, 0, 0, 0);
    if (sex === 1) {
      SetPedComponentVariation(ped, 8, 3, 0, 0);
      SetPedComponentVariation(ped, 11, 18, 0, 0);
      SetPedComponentVariation(ped, 4, 17, 0, 0);
      SetPedComponentVariation(ped, 6, 35, 0, 0);
      return;
    }
    SetPedComponentVariation(ped, 8, 15, 0, 0);
    SetPedComponentVariation(ped, 11, 15, 0, 0);
    SetPedComponentVariation(ped, 4, 21, 0, 0);
    SetPedComponentVariation(ped, 6, 34, 0, 0);
  }
  function axisOf(value) {
    if (Array.isArray(value)) {
      const x = Number(value[0]);
      const y = Number(value[1]);
      const z = Number(value[2]);
      if ([x, y, z].every(Number.isFinite)) return { x, y, z };
    }
    if (value && typeof value === "object") {
      const row = value;
      const indexed = value;
      const x = Number(row.x ?? indexed[0]);
      const y = Number(row.y ?? indexed[1]);
      const z = Number(row.z ?? indexed[2]);
      if ([x, y, z].every(Number.isFinite)) return { x, y, z };
    }
    return null;
  }
  function frameOf(value) {
    const rows = Array.isArray(value) ? value : [];
    const forward = axisOf(rows[0]);
    const right = axisOf(rows[1]);
    const up = axisOf(rows[2]);
    const at = axisOf(rows[3]);
    if (!forward || !right || !up || !at) return null;
    return { forward, right, up, at };
  }
  function unit(vector) {
    const length = Math.hypot(vector.x, vector.y, vector.z);
    if (length < 1e-3) return vector;
    return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
  }
  function bodyWidth(kg) {
    const weight = Math.min(150, Math.max(45, Math.round(Number(kg))));
    if (!Number.isFinite(weight)) return 1;
    if (weight <= 75) return 0.9 + (weight - 45) / 30 * 0.1;
    return 1 + (weight - 75) / 75 * 0.15;
  }
  function wearBody(ped, kg) {
    if (!ped || !DoesEntityExist(ped) || IsPedInAnyVehicle(ped, false)) return;
    const width = bodyWidth(kg);
    const frame2 = frameOf(GetEntityMatrix(ped));
    if (!frame2) return;
    const forward = unit(frame2.forward);
    const right = unit(frame2.right);
    const up = unit(frame2.up);
    const depth = 1 + (width - 1) * 0.6;
    SetEntityMatrix(
      ped,
      forward.x * depth,
      forward.y * depth,
      forward.z * depth,
      right.x * width,
      right.y * width,
      right.z * width,
      up.x,
      up.y,
      up.z,
      frame2.at.x,
      frame2.at.y,
      frame2.at.z
    );
  }
  function publishWeight(kg) {
    const local = globalThis.LocalPlayer;
    local?.state?.set?.("qrpWeight", kg, true);
  }
  function remoteKg(player) {
    if (player === PlayerId()) return wornKg;
    const bag = globalThis.Player;
    const value = Number(bag?.(GetPlayerServerId(player))?.state?.qrpWeight);
    return Number.isFinite(value) ? value : 75;
  }
  function watchBody() {
    if (bodyTick) return;
    bodyTick = setTick(() => {
      const seen = /* @__PURE__ */ new Set();
      for (const player of GetActivePlayers()) {
        const ped = GetPlayerPed(player);
        if (!ped) continue;
        seen.add(ped);
        const width = bodyWidth(remoteKg(player));
        const previous = wornWidth.get(ped) ?? 1;
        if (Math.abs(width - 1) < 4e-3 && Math.abs(previous - 1) < 4e-3) continue;
        wearBody(ped, remoteKg(player));
        wornWidth.set(ped, width);
      }
      for (const ped of wornWidth.keys()) {
        if (!seen.has(ped)) wornWidth.delete(ped);
      }
    });
  }
  function keepBody(kg) {
    wornKg = Math.min(150, Math.max(45, Math.round(Number(kg)) || 75));
    publishWeight(wornKg);
    watchBody();
    wearBody(PlayerPedId(), wornKg);
    wornWidth.set(PlayerPedId(), bodyWidth(wornKg));
  }
  function cosmetics(row, female) {
    const own = row.makeup != null || row.makeupOpacity != null;
    return {
      makeup: own || !female ? clamp2(row.makeup, 0, makeupCount - 1, 0) : clamp2(row.beard, 0, makeupCount - 1, 0),
      makeupColor: own || !female ? clamp2(row.makeupColor, 0, 63, 0) : clamp2(row.beardColor, 0, 63, 0),
      makeupOpacity: own || !female ? clamp2(row.makeupOpacity, 0, 100, 0) : clamp2(row.beardOpacity, 0, 100, 100),
      blush: clamp2(row.blush, 0, blushCount - 1, 0),
      blushColor: clamp2(row.blushColor, 0, 63, 0),
      blushOpacity: clamp2(row.blushOpacity, 0, 100, 0),
      lipstick: clamp2(row.lipstick, 0, lipstickCount - 1, 0),
      lipstickColor: clamp2(row.lipstickColor, 0, 63, 0),
      lipstickOpacity: clamp2(row.lipstickOpacity, 0, 100, 0)
    };
  }
  function overlay(ped, id, index, opacity, colorType, color) {
    SetPedHeadOverlay(ped, id, index < 0 ? 255 : index, Math.max(0, Math.min(1, opacity)));
    if (colorType > 0 && index >= 0) SetPedHeadOverlayColor(ped, id, colorType, color, color);
  }
  async function applyLook(value) {
    const look = readLook(value);
    if (!look) return null;
    const modelName = look.sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01";
    const model = GetHashKey(modelName) >>> 0;
    let ped = PlayerPedId();
    if (GetEntityModel(ped) >>> 0 !== model) {
      RequestModel(model);
      for (let attempt = 0; attempt < 60 && !HasModelLoaded(model); attempt += 1) await wait4(50);
      if (!HasModelLoaded(model)) return look;
      SetPlayerModel(PlayerId(), model);
      SetModelAsNoLongerNeeded(model);
      ped = PlayerPedId();
      SetPedDefaultComponentVariation(ped);
      seatInCloset();
    }
    SetPedHeadBlendData(ped, look.father, look.mother, 0, look.father, look.mother, 0, look.shape / 100, look.skin / 100, 0, false);
    look.features.forEach((feature, index) => SetPedFaceFeature(ped, index, feature / 100));
    SetPedEyeColor(ped, look.eyeColor);
    overlay(ped, 2, look.brow, look.browOpacity / 100, 1, look.browColor);
    if (look.sex === 1) {
      overlay(ped, 1, -1, 0, 0, 0);
      overlay(ped, 4, look.makeupOpacity > 0 ? look.makeup : -1, look.makeupOpacity / 100, 2, look.makeupColor);
      overlay(ped, 5, look.blushOpacity > 0 ? look.blush : -1, look.blushOpacity / 100, 2, look.blushColor);
      overlay(ped, 8, look.lipstickOpacity > 0 ? look.lipstick : -1, look.lipstickOpacity / 100, 2, look.lipstickColor);
    } else {
      overlay(ped, 4, -1, 0, 0, 0);
      overlay(ped, 5, -1, 0, 0, 0);
      overlay(ped, 8, -1, 0, 0, 0);
      overlay(ped, 1, look.beard, look.beardOpacity / 100, 1, look.beardColor);
    }
    overlay(ped, 0, look.blemishesOpacity > 0 ? look.blemishes : -1, look.blemishesOpacity / 100, 0, 0);
    overlay(ped, 6, look.complexionOpacity > 0 ? look.complexion : -1, look.complexionOpacity / 100, 0, 0);
    overlay(ped, 7, look.sunOpacity > 0 ? look.sun : -1, look.sunOpacity / 100, 0, 0);
    overlay(ped, 9, look.frecklesOpacity > 0 ? look.freckles : -1, look.frecklesOpacity / 100, 0, 0);
    overlay(ped, 3, look.agingOpacity > 0 ? look.aging : -1, look.agingOpacity / 100, 0, 0);
    overlay(ped, 10, look.chestOpacity > 0 ? look.chest : -1, look.chestOpacity / 100, 1, look.chestColor);
    SetPedComponentVariation(ped, 2, look.hair, 0, 0);
    SetPedHairColor(ped, look.hairColor, look.hairColor2);
    baseOutfit(ped, look.sex);
    look.top = look.sex === 1 ? 18 : 15;
    look.pants = look.sex === 1 ? 17 : 21;
    look.shoes = look.sex === 1 ? 35 : 34;
    keepBody(look.weight);
    return look;
  }
  var freckleCount, agingCount, makeupCount, blushCount, lipstickCount, blemishCount, complexionCount, sunCount, chestCount, wornKg, bodyTick, wornWidth;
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
      wornKg = 75;
      bodyTick = 0;
      wornWidth = /* @__PURE__ */ new Map();
    }
  });

  // resources/[qrp]/qrp-characters/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-characters/src/client.ts"() {
      init_booth();
      init_editor_pose();
      init_editor_stand();
      init_look();
      init_world();
      var pending = null;
      var open3 = false;
      var editing = false;
      var revise = null;
      var baseline = null;
      var confirming = false;
      var lookEpoch = 0;
      var lookChain = Promise.resolve();
      var home2 = null;
      var roster = { name: "", id: "", characters: [] };
      function paintLook(data, epoch) {
        const run = lookChain.then(async () => {
          if (epoch !== lookEpoch) return null;
          return applyLook(data);
        });
        lookChain = run.then(() => void 0, () => void 0);
        return run;
      }
      function person(value) {
        if (!value || typeof value !== "object") return null;
        const row = value;
        const id = Number(row.id);
        if (!Number.isInteger(id) || id <= 0 || typeof row.name !== "string") return null;
        return {
          id,
          name: row.name.slice(0, 40),
          surname: typeof row.surname === "string" ? row.surname.slice(0, 40) : "",
          level: Number.isInteger(Number(row.level)) ? Number(row.level) : 1,
          cash: Number.isInteger(Number(row.cash)) ? Number(row.cash) : 0,
          bank: Number.isInteger(Number(row.bank)) ? Number(row.bank) : 0
        };
      }
      function rosterFrom(value) {
        const row = value && typeof value === "object" ? value : {};
        const characters = Array.isArray(row.characters) ? row.characters.flatMap((item) => {
          const parsed = person(item);
          return parsed ? [parsed] : [];
        }) : [];
        return {
          name: typeof row.name === "string" ? row.name.slice(0, 64) : roster.name,
          id: typeof row.id === "string" ? row.id.replace(/\D/g, "").slice(0, 20) : roster.id,
          characters
        };
      }
      function readSpot(value) {
        if (!value || typeof value !== "object") return null;
        const row = value;
        const id = typeof row.id === "string" ? row.id : "";
        const x = Number(row.x);
        const y = Number(row.y);
        const z = Number(row.z);
        if (!id || ![x, y, z].every(Number.isFinite)) return null;
        return { id, x, y, z, h: Number(row.h) || 0, ipl: typeof row.ipl === "string" ? row.ipl : "", pose: readEditorPose(row.pose) };
      }
      async function enterEditorRoom() {
        await enterCloset(readSpot(await ask("qrp-characters:editor-room")));
      }
      function ask(event, payload, wait5 = 8e3) {
        return new Promise((resolve) => {
          const timer = setTimeout(() => {
            if (pending === finish) pending = null;
            resolve(null);
          }, wait5);
          const finish = (value) => {
            clearTimeout(timer);
            if (pending === finish) pending = null;
            resolve(value);
          };
          pending = finish;
          if (payload === void 0) emitNet(event);
          else emitNet(event, payload);
        });
      }
      function show(payload) {
        SendNuiMessage(JSON.stringify(payload));
      }
      function pushScale(value) {
        show({ type: "qrp:scale", bias: value });
      }
      function disableAutoSpawn() {
        const fx = globalThis.exports;
        fx?.spawnmanager?.setAutoSpawn?.(false);
      }
      function closeMenu() {
        open3 = false;
        editing = false;
        revise = null;
        baseline = null;
        confirming = false;
        emit("qrp-characters:editing", false);
        leaveCloset(home2);
        SetNuiFocus(false, false);
        releasePed();
        fadeIn();
        show({ type: "hide" });
      }
      async function openMenu() {
        if (open3) return;
        open3 = true;
        blackout();
        disableAutoSpawn();
        home2 = readPose();
        concealPed();
        emit("qrp-characters:editing", true);
        const listed = rosterFrom(await ask("qrp-characters:list"));
        if (!open3) return;
        roster = listed;
        SetNuiFocus(true, true);
        show({ type: "select", ...roster });
      }
      onNet("qrp-characters:result", (payload) => {
        pending?.(payload);
      });
      on("onClientMapStart", () => {
        disableAutoSpawn();
      });
      on("qrp-auth:entered", () => {
        void openMenu();
      });
      on("playerSpawned", () => {
        if (!open3) return;
        if (editing) {
          seatInCloset();
          revealPed();
          holdPed();
          return;
        }
        concealPed();
        blackout();
      });
      disableAutoSpawn();
      RegisterNuiCallback("ui-ready", (_data, respond) => {
        const read = globalThis.exports?.["qrp-core"]?.uiBias;
        if (typeof read === "function") pushScale(read());
        respond({ ok: true });
      });
      RegisterNuiCallback("edit", (_data, respond) => {
        void enterEditorRoom().then(async () => {
          editing = true;
          const hairs = await ask("qrp-characters:enabled-hairs");
          respond({ ok: true, hairs: Array.isArray(hairs) ? hairs : [] });
        });
      });
      function readRevise(value) {
        if (!value || typeof value !== "object") return null;
        const row = value;
        const characterId = Number(row.characterId);
        if (!Number.isInteger(characterId) || characterId <= 0) return null;
        return {
          characterId,
          name: typeof row.name === "string" ? row.name.slice(0, 64) : "",
          given: typeof row.given === "string" ? row.given.slice(0, 40) : "",
          family: typeof row.family === "string" ? row.family.slice(0, 40) : "",
          id: typeof row.id === "string" ? row.id.replace(/\D/g, "").slice(0, 20) : "",
          look: row.look && typeof row.look === "object" ? row.look : null,
          sexOpen: row.sexOpen === true || row.sexOpen === 1
        };
      }
      async function openRevise() {
        if (open3) return;
        open3 = true;
        emit("qrp-characters:editing", true);
        blackout();
        disableAutoSpawn();
        home2 = readPose();
        concealPed();
        const row = readRevise(await ask("qrp-characters:revise"));
        if (!open3) return;
        if (!row) {
          closeMenu();
          return;
        }
        revise = row.characterId;
        baseline = row.look;
        lookEpoch += 1;
        SetNuiFocus(true, true);
        await enterEditorRoom();
        if (!open3) return;
        editing = true;
        const hairs = await ask("qrp-characters:enabled-hairs");
        const sexOpen = row.sexOpen;
        show({ type: "revise", name: row.name, given: row.given, family: row.family, id: row.id, look: row.look, characterId: row.characterId, hairs: Array.isArray(hairs) ? hairs : [], sexOpen });
      }
      on("qrp-admin:edit-look", () => {
        void openRevise();
      });
      on("qrp-characters:count-hairs", () => {
        void countHairs().then((counts) => emit("qrp-characters:hair-counts", counts));
      });
      on("qrp-characters:hair-booth", (kind, sex, drawable) => {
        const part = kind === "brow" || kind === "beard" || kind === "freckles" ? kind : "hair";
        void showHairBooth(part, Number(sex) === 1 ? 1 : 0, Number(drawable) || 0);
      });
      on("qrp-characters:hair-stop", () => {
        stopHairBooth();
      });
      on("qrp-characters:hair-aim", (action, value) => {
        if (typeof action === "string") aimHairBooth(action, Number(value));
      });
      on("qrp-characters:hair-spot", (payload) => {
        placeHairSpot(payload);
      });
      on("qrp-characters:hair-look", (payload) => {
        takeBoothLook(payload);
      });
      RegisterNuiCallback("back", (_data, respond) => {
        if (revise) {
          if (confirming) {
            respond({ ok: false });
            return;
          }
          const saved = baseline;
          const epoch = ++lookEpoch;
          void (async () => {
            if (saved) await paintLook(saved, epoch);
            if (epoch !== lookEpoch) return;
            closeMenu();
            respond({ ok: true });
          })();
          return;
        }
        editing = false;
        blackout();
        leaveCloset(home2);
        concealPed();
        respond({ ok: true });
      });
      RegisterNuiCallback("real", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
        const prompt = typeof row.prompt === "string" ? row.prompt.trim().slice(0, 240) : "";
        void ask("qrp-characters:real", { sex: row.sex === 1 ? 1 : 0, prompt }, 28e3).then((face) => respond(face ?? { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" }));
      });
      RegisterNuiCallback("look", (data, respond) => {
        const epoch = lookEpoch;
        void paintLook(data, epoch).then((look) => respond(look ?? { ok: false }));
      });
      RegisterNuiCallback("done", (data, respond) => {
        void (async () => {
          const created = person(await ask("qrp-characters:create", data));
          if (!created) {
            respond({ ok: false });
            return;
          }
          editing = false;
          leaveCloset(home2);
          holdPed();
          const listed = rosterFrom(await ask("qrp-characters:list"));
          roster = listed.characters.length ? listed : { ...roster, characters: [...roster.characters, created] };
          respond({ ok: true, ...roster });
        })();
      });
      RegisterNuiCallback("revise", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
        confirming = true;
        const epoch = ++lookEpoch;
        void (async () => {
          const saved = await ask("qrp-characters:update", { id: row.id, look: row.look, name: row.name, surname: row.surname });
          const look = saved && typeof saved === "object" ? saved.look : null;
          if (!look || typeof look !== "object" || epoch !== lookEpoch) {
            confirming = false;
            respond({ ok: false });
            return;
          }
          await paintLook(look, epoch);
          if (epoch !== lookEpoch) {
            confirming = false;
            respond({ ok: false });
            return;
          }
          closeMenu();
          respond({ ok: true });
        })();
      });
      RegisterNuiCallback("play", (data, respond) => {
        const id = data && typeof data === "object" ? Number(data.id) : 0;
        void (async () => {
          const payload = await ask("qrp-characters:play", id);
          const chosen = person(payload);
          if (!chosen) {
            respond({ ok: false });
            return;
          }
          const look = payload && typeof payload === "object" ? payload.look : null;
          if (look && typeof look === "object") {
            concealPed();
            await applyLook(look);
          }
          closeMenu();
          respond({ ok: true });
        })();
      });
      on("qrp-characters:editor-stand", (payload) => {
        openEditorStand(payload);
      });
      on("qrp-characters:editor-aim", (payload) => {
        moveEditorStand(payload);
      });
      on("qrp-characters:editor-stop", () => {
        stopEditorStand();
      });
      on("qrp:ui-bias", (value) => {
        pushScale(value);
      });
      on("onClientResourceStart", (resourceName) => {
        if (resourceName !== GetCurrentResourceName()) return;
        const read = globalThis.exports?.["qrp-core"]?.uiBias;
        if (typeof read === "function") pushScale(read());
        void countHairs().then((counts) => emitNet("qrp-characters:hair-sync", counts));
      });
      RegisterNuiCallback("leave", (_data, respond) => {
        emitNet("qrp-characters:leave");
        closeMenu();
        respond({ ok: true });
      });
    }
  });
  require_client();
})();
