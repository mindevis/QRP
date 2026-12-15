import { applyBoothFace, clearBoothFaces, rememberBoothLook } from "./booth-face";

declare function PlayerPedId(): number;
declare function GetEntityModel(entity: number): number;
declare function GetHashKey(name: string): number;
declare function RequestModel(model: number): void;
declare function HasModelLoaded(model: number): boolean;
declare function CreatePed(type: number, model: number, x: number, y: number, z: number, heading: number, network: boolean, scriptHost: boolean): number;
declare function DeleteEntity(entity: number): void;
declare function SetEntityInvincible(entity: number, toggle: boolean): void;
declare function FreezeEntityPosition(entity: number, freeze: boolean): void;
declare function SetPedDefaultComponentVariation(ped: number): void;
declare function SetPedComponentVariation(ped: number, component: number, drawable: number, texture: number, palette: number): void;
declare function ClearPedDecorations(ped: number): void;
declare function SetPedHairColor(ped: number, color: number, highlight: number): void;
declare function GetNumberOfPedDrawableVariations(ped: number, component: number): number;
declare function GetNumHeadOverlayValues(overlay: number): number;
declare function SetPedHeadOverlay(ped: number, overlay: number, index: number, opacity: number): void;
declare function SetPedHeadOverlayColor(ped: number, overlay: number, colorType: number, color: number, second: number): void;
declare function SetEntityVisible(entity: number, toggle: boolean, unk: boolean): void;
declare function CreateCam(name: string, active: boolean): number;
declare function SetCamCoord(cam: number, x: number, y: number, z: number): void;
declare function PointCamAtCoord(cam: number, x: number, y: number, z: number): void;
declare function SetCamFov(cam: number, fov: number): void;
declare function SetCamActive(cam: number, active: boolean): void;
declare function RenderScriptCams(render: boolean, ease: boolean, easeTime: number, easeCoords: boolean, p5: boolean): void;
declare function DestroyCam(cam: number, scriptHost: boolean): void;
declare function DisplayRadar(toggle: boolean): void;
declare function DisplayHud(toggle: boolean): void;
declare function DoScreenFadeOut(duration: number): void;
declare function DoScreenFadeIn(duration: number): void;
declare function RequestCollisionAtCoord(x: number, y: number, z: number): void;
declare function SetFocusPosAndVel(x: number, y: number, z: number, vx: number, vy: number, vz: number): void;
declare function ClearFocus(): void;
declare function SetEntityHeading(entity: number, heading: number): void;
declare function SetEntityRotation(entity: number, pitch: number, roll: number, yaw: number, order: number, p5: boolean): void;
declare function SetEntityCoordsNoOffset(entity: number, x: number, y: number, z: number, xAxis: boolean, yAxis: boolean, zAxis: boolean): void;
declare function ClearAllPedProps(ped: number): void;
declare function SetPedCanPlayAmbientAnims(ped: number, toggle: boolean): void;
declare function SetPedCanPlayAmbientBaseAnims(ped: number, toggle: boolean): void;
declare function SetPedCanPlayGestureAnims(ped: number, toggle: boolean): void;
declare function SetPedCanHeadIk(ped: number, toggle: boolean): void;
declare function SetBlockingOfNonTemporaryEvents(ped: number, toggle: boolean): void;
declare function ClearPedTasksImmediately(ped: number): void;
declare function RequestAnimDict(dict: string): void;
declare function HasAnimDictLoaded(dict: string): boolean;
declare function TaskPlayAnim(ped: number, dict: string, name: string, blendIn: number, blendOut: number, duration: number, flag: number, rate: number, lockX: boolean, lockY: boolean, lockZ: boolean): void;
declare function IsEntityPlayingAnim(ped: number, dict: string, name: string, flag: number): boolean;
declare function SetEntityAnimSpeed(entity: number, dict: string, name: string, speed: number): void;
declare function SetEntityAnimCurrentTime(entity: number, dict: string, name: string, time: number): void;
declare function SetPedCanPlayVisemeAnims(ped: number, toggle: boolean, unk: boolean): void;
declare function SetPedCanLegIk(ped: number, toggle: boolean): void;
declare function SetPedCanArmIk(ped: number, toggle: boolean): void;
declare function SetPedCanTorsoIk(ped: number, toggle: boolean): void;
declare function DrawPoly(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, x3: number, y3: number, z3: number, red: number, green: number, blue: number, alpha: number): void;
declare function DrawLightWithRange(x: number, y: number, z: number, red: number, green: number, blue: number, range: number, intensity: number): void;
declare function CascadeShadowsClearShadowSampleType(): void;
declare function CascadeShadowsSetAircraftMode(toggle: boolean): void;
declare function CascadeShadowsEnableEntityTracker(toggle: boolean): void;
declare function CascadeShadowsSetDynamicDepthMode(toggle: boolean): void;
declare function CascadeShadowsSetEntityTrackerScale(scale: number): void;
declare function CascadeShadowsSetDynamicDepthValue(value: number): void;
declare function CascadeShadowsSetCascadeBoundsScale(scale: number): void;
declare function SetPedAoBlobRendering(ped: number, toggle: boolean): void;
declare function SetArtificialLightsState(state: boolean): void;
declare function ClearTimecycleModifier(): void;
declare function GetInteriorAtCoords(x: number, y: number, z: number): number;
declare function PinInteriorInMemory(interior: number): void;
declare function UnpinInterior(interior: number): void;
declare function LoadInterior(interior: number): void;
declare function RefreshInterior(interior: number): void;
declare function setTick(callback: () => void): number;
declare function clearTick(handle: number): void;

const spot = { x: 402.91, y: -996.36, z: -99.0, h: 180 };
const aim = { x: 0, y: 0, z: 0, h: 0 };
const view = { x: 0, y: 0, z: 0 };
let held = false;
let poseSex = 0;
let actor = 0;
let boothToken = 0;
let cam = 0;
let open = false;
let room = 0;
let tick = 0;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function modelOf(sex: number) {
  const hash = GetHashKey(sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01") >>> 0;
  RequestModel(hash);
  for (let attempt = 0; attempt < 60 && !HasModelLoaded(hash); attempt += 1) await wait(50);
  return HasModelLoaded(hash) ? hash : 0;
}

function underwear(ped: number, sex: number) {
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

export async function countHairs() {
  const counts = {
    hairMale: 0, hairFemale: 0,
    browMale: 0, browFemale: 0,
    beardMale: 0, beardFemale: 0,
    frecklesMale: 0, frecklesFemale: 0,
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

function paintFeature(ped: number, kind: string, drawable: number) {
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

function pinPose(ped: number) {
  const [dict, name] = poseClip();
  if (!HasAnimDictLoaded(dict)) {
    RequestAnimDict(dict);
    return;
  }
  if (!IsEntityPlayingAnim(ped, dict, name, 3)) {
    TaskPlayAnim(ped, dict, name, 1000, -1000, -1, 1, 0, false, false, false);
  }
  SetEntityAnimCurrentTime(ped, dict, name, 0);
  SetEntityAnimSpeed(ped, dict, name, 0);
  SetEntityRotation(ped, 0, 0, spot.h + aim.h, 2, true);
  underwear(ped, poseSex);
}

function quiet(ped: number, on: boolean) {
  FreezeEntityPosition(ped, true);
  SetPedCanPlayAmbientAnims(ped, !on);
  SetPedCanPlayAmbientBaseAnims(ped, !on);
  SetPedCanPlayGestureAnims(ped, !on);
  SetPedCanPlayVisemeAnims(ped, !on, false);
  SetPedCanHeadIk(ped, !on);
  SetPedCanLegIk(ped, !on);
  SetPedCanArmIk(ped, !on);
  SetPedCanTorsoIk(ped, !on);
  SetBlockingOfNonTemporaryEvents(ped, on);
}

function place(ped: number) {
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

function meters(value: number) {
  if (!Number.isFinite(value)) return null;
  return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
}

function axis(value: number) {
  return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
}

function facing(value: number) {
  let next = Math.round(value) % 360;
  if (next > 180) next -= 360;
  if (next < -180) next += 360;
  return next;
}

export function placeHairSpot(payload: unknown) {
  if (!payload || typeof payload !== "object") return;
  const row = payload as Record<string, unknown>;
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

export function takeBoothLook(payload: unknown) {
  rememberBoothLook(payload);
  if (!actor) return;
  applyBoothFace(actor, poseSex);
  underwear(actor, poseSex);
}

export function aimHairBooth(action: string, value?: number) {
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

export function stopHairBooth() {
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

export async function showHairBooth(kind: string, sex: number, drawable: number) {
  const token = ++boothToken;
  poseSex = sex === 1 ? 1 : 0;
  RequestAnimDict(poseClip()[0]);
  const hash = await modelOf(poseSex);
  if (token !== boothToken || !hash) return;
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
  if (token !== boothToken || actor !== ped) return;
  applyBoothFace(ped, poseSex);
  paintFeature(ped, kind, drawable);
  underwear(ped, poseSex);
  DoScreenFadeIn(200);
}
