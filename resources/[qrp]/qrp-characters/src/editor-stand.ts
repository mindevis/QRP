import { readEditorPose } from "./editor-pose";
import { concealPed, editorFrame, readPose, releasePed, type Pose } from "./world";

declare function PlayerPedId(): number;
declare function GetHashKey(model: string): number;
declare function RequestModel(model: number): void;
declare function HasModelLoaded(model: number): boolean;
declare function SetModelAsNoLongerNeeded(model: number): void;
declare function CreatePed(type: number, model: number, x: number, y: number, z: number, heading: number, network: boolean, scriptHost: boolean): number;
declare function DeleteEntity(entity: number): void;
declare function DoesEntityExist(entity: number): boolean;
declare function FreezeEntityPosition(entity: number, freeze: boolean): void;
declare function SetEntityInvincible(entity: number, toggle: boolean): void;
declare function SetEntityCoordsNoOffset(entity: number, x: number, y: number, z: number, xAxis: boolean, yAxis: boolean, zAxis: boolean): void;
declare function SetEntityHeading(entity: number, heading: number): void;
declare function SetPedDefaultComponentVariation(ped: number): void;
declare function SetPedComponentVariation(ped: number, component: number, drawable: number, texture: number, palette: number): void;
declare function ClearAllPedProps(ped: number): void;
declare function CreateCam(name: string, active: boolean): number;
declare function SetCamCoord(cam: number, x: number, y: number, z: number): void;
declare function SetCamFov(cam: number, fov: number): void;
declare function PointCamAtCoord(cam: number, x: number, y: number, z: number): void;
declare function SetCamActive(cam: number, active: boolean): void;
declare function RenderScriptCams(render: boolean, ease: boolean, easeTime: number, easeCoords: boolean, p5: boolean): void;
declare function DestroyCam(cam: number, scriptHost: boolean): void;
declare function RequestIpl(name: string): void;
declare function RemoveIpl(name: string): void;
declare function SetFocusPosAndVel(x: number, y: number, z: number, vx: number, vy: number, vz: number): void;
declare function ClearFocus(): void;
declare function RequestCollisionAtCoord(x: number, y: number, z: number): void;
declare function DoScreenFadeOut(duration: number): void;
declare function DoScreenFadeIn(duration: number): void;
declare function setTick(callback: () => void): number;
declare function clearTick(handle: number): number;

type Anchor = { x: number; y: number; z: number; h: number; ipl: string };

const apartmentIpls = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];

let token = 0;
let open = false;
let home: Pose | null = null;
let anchor: Anchor | null = null;
let pose = readEditorPose(null);
let actor = 0;
let cam = 0;
let tick = 0;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function anchorOf(value: unknown): Anchor | null {
  if (!value || typeof value !== "object") return null;
  const row = value as { x?: unknown; y?: unknown; z?: unknown; h?: unknown; ipl?: unknown };
  const x = Number(row.x);
  const y = Number(row.y);
  const z = Number(row.z);
  if (![x, y, z].every(Number.isFinite)) return null;
  return { x, y, z, h: Number(row.h) || 0, ipl: typeof row.ipl === "string" ? row.ipl : "" };
}

function stage(spot: Anchor) {
  for (const name of apartmentIpls) {
    if (name !== spot.ipl) RemoveIpl(name);
  }
  if (spot.ipl) RequestIpl(spot.ipl);
  if (spot.ipl === "v_michael") {
    const fx = (globalThis as { exports?: { "bob74_ipl"?: { GetMichaelObject?: () => { LoadDefault?: () => void } } } }).exports;
    fx?.["bob74_ipl"]?.GetMichaelObject?.()?.LoadDefault?.();
  }
  SetFocusPosAndVel(spot.x, spot.y, spot.z, 0, 0, 0);
  RequestCollisionAtCoord(spot.x, spot.y, spot.z);
}

function frameNow() {
  return anchor ? editorFrame(anchor, pose) : null;
}

function placeActor() {
  const frame = frameNow();
  if (!frame || !actor || !DoesEntityExist(actor)) return;
  SetEntityCoordsNoOffset(actor, frame.x, frame.y, frame.z, false, false, false);
  SetEntityHeading(actor, frame.h);
  if (!cam) return;
  SetCamCoord(cam, frame.camX, frame.camY, frame.camZ);
  PointCamAtCoord(cam, frame.x, frame.y, frame.z + 0.48);
}

function dress(ped: number) {
  SetPedDefaultComponentVariation(ped);
  ClearAllPedProps(ped);
  SetPedComponentVariation(ped, 1, 0, 0, 0);
  SetPedComponentVariation(ped, 3, 15, 0, 0);
  SetPedComponentVariation(ped, 11, 15, 0, 0);
  SetPedComponentVariation(ped, 8, 15, 0, 0);
  SetPedComponentVariation(ped, 4, 21, 0, 0);
  SetPedComponentVariation(ped, 6, 34, 0, 0);
}

function watch() {
  if (tick) clearTick(tick);
  tick = setTick(() => {
    if (actor) FreezeEntityPosition(actor, true);
    placeActor();
  });
}

async function spawn(mine: number, spot: Anchor) {
  const hash = GetHashKey("mp_m_freemode_01") >>> 0;
  RequestModel(hash);
  for (let attempt = 0; attempt < 60 && !HasModelLoaded(hash); attempt += 1) await wait(50);
  if (mine !== token) return;
  if (!HasModelLoaded(hash)) {
    stopEditorStand();
    return;
  }
  const frame = editorFrame(spot, pose);
  const ped = CreatePed(4, hash, frame.x, frame.y, frame.z, frame.h, false, false);
  SetModelAsNoLongerNeeded(hash);
  if (mine !== token) {
    if (ped) DeleteEntity(ped);
    return;
  }
  if (!ped) {
    stopEditorStand();
    return;
  }
  actor = ped;
  FreezeEntityPosition(actor, true);
  SetEntityInvincible(actor, true);
  dress(actor);
  cam = CreateCam("DEFAULT_SCRIPTED_CAMERA", true);
  SetCamFov(cam, 52);
  SetCamActive(cam, true);
  RenderScriptCams(true, false, 0, true, false);
  placeActor();
  watch();
  DoScreenFadeIn(200);
}

export function openEditorStand(payload: unknown) {
  const spot = anchorOf(payload);
  if (!spot) return;
  stopEditorStand();
  token += 1;
  const mine = token;
  open = true;
  home = readPose();
  anchor = spot;
  pose = readEditorPose(payload && typeof payload === "object" ? (payload as { pose?: unknown }).pose : null);
  concealPed();
  DoScreenFadeOut(0);
  stage(spot);
  void spawn(mine, spot);
}

export function moveEditorStand(payload: unknown) {
  if (!open) return;
  pose = readEditorPose(payload);
  placeActor();
}

export function stopEditorStand() {
  if (!open && !actor) return;
  token += 1;
  open = false;
  if (tick) {
    clearTick(tick);
    tick = 0;
  }
  if (actor && DoesEntityExist(actor)) DeleteEntity(actor);
  actor = 0;
  if (cam) {
    RenderScriptCams(false, false, 0, true, false);
    DestroyCam(cam, false);
    cam = 0;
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
