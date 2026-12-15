declare function PlayerPedId(): number;
declare function GetEntityCoords(entity: number, alive: boolean): unknown;
declare function GetEntityHeading(entity: number): number;
declare function SetEntityCoordsNoOffset(entity: number, x: number, y: number, z: number, xAxis: boolean, yAxis: boolean, zAxis: boolean): void;
declare function SetEntityHeading(entity: number, heading: number): void;
declare function SetEntityVisible(entity: number, toggle: boolean, unk: boolean): void;
declare function FreezeEntityPosition(entity: number, freeze: boolean): void;
declare function SetEntityInvincible(entity: number, toggle: boolean): void;
declare function RequestIpl(name: string): void;
declare function RequestCollisionAtCoord(x: number, y: number, z: number): void;
declare function HasCollisionLoadedAroundEntity(entity: number): boolean;
declare function GetInteriorAtCoords(x: number, y: number, z: number): number;
declare function LoadInterior(interior: number): void;
declare function IsInteriorReady(interior: number): boolean;
declare function PinInteriorInMemory(interior: number): void;
declare function RefreshInterior(interior: number): void;
declare function GetRoomKeyFromEntity(entity: number): number;
declare function GetInteriorFromEntity(entity: number): number;
declare function SetFocusPosAndVel(x: number, y: number, z: number, vx: number, vy: number, vz: number): void;
declare function ClearFocus(): void;
declare function CreateCam(name: string, active: boolean): number;
declare function SetCamCoord(cam: number, x: number, y: number, z: number): void;
declare function SetCamFov(cam: number, fov: number): void;
declare function PointCamAtCoord(cam: number, x: number, y: number, z: number): void;
declare function SetCamActive(cam: number, active: boolean): void;
declare function RenderScriptCams(render: boolean, ease: boolean, easeTime: number, easeCoords: boolean, p5: boolean): void;
declare function DestroyCam(cam: number, scriptHost: boolean): void;
declare function DisplayRadar(toggle: boolean): void;
declare function DisplayHud(toggle: boolean): void;
declare function DoScreenFadeOut(duration: number): void;
declare function DoScreenFadeIn(duration: number): void;
declare function IsScreenFadedOut(): boolean;
declare function RemoveIpl(name: string): void;
declare function setTick(callback: () => void): number;
declare function clearTick(handle: number): void;

import { readEditorPose, type EditorPose } from "./editor-pose";

export type Pose = { x: number; y: number; z: number; h: number };

type Spot = Pose & { camX: number; camY: number; camZ: number };

const house = { x: -807.34, y: 174.98, z: 76.2 };
const wardName = "V_Michael_1_M_Ward";
const fullBody = 3.2;

function aim(x: number, y: number, z: number, camX: number, camY: number): Spot {
  const heading = (Math.atan2(-(camX - x), camY - y) * 180) / Math.PI;
  return { x, y, z, h: heading, camX, camY, camZ: z + 0.42 };
}

let closet: Spot = aim(-808.2, 175.6, 76.75, -807.5, 175.6);
let savedMichael: Spot | null = null;
let cam = 0;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function frame() {
  return new Promise<void>((resolve) => {
    const handle = setTick(() => {
      clearTick(handle);
      resolve();
    });
  });
}

function axis(value: unknown, index: number, key: string) {
  if (Array.isArray(value)) return Number(value[index]) || 0;
  if (value && typeof value === "object" && key in value) return Number((value as Record<string, unknown>)[key]) || 0;
  return 0;
}

export function readPose(): Pose {
  const ped = PlayerPedId();
  const coords = GetEntityCoords(ped, false);
  return {
    x: axis(coords, 0, "x"),
    y: axis(coords, 1, "y"),
    z: axis(coords, 2, "z"),
    h: Number(GetEntityHeading(ped)) || 0,
  };
}

export function holdPed() {
  const ped = PlayerPedId();
  FreezeEntityPosition(ped, true);
  SetEntityInvincible(ped, true);
  DisplayRadar(false);
  DisplayHud(false);
}

export function concealPed() {
  holdPed();
  SetEntityVisible(PlayerPedId(), false, false);
}

export function revealPed() {
  SetEntityVisible(PlayerPedId(), true, false);
}

export function blackout() {
  DoScreenFadeOut(0);
}

export function fadeIn() {
  DoScreenFadeIn(400);
}

export function releasePed() {
  const ped = PlayerPedId();
  SetEntityVisible(ped, true, false);
  FreezeEntityPosition(ped, false);
  SetEntityInvincible(ped, false);
  DisplayRadar(true);
  DisplayHud(true);
}

function place(pose: Pose) {
  const ped = PlayerPedId();
  SetEntityCoordsNoOffset(ped, pose.x, pose.y, pose.z, false, false, false);
  SetEntityHeading(ped, pose.h);
  FreezeEntityPosition(ped, true);
}

export function seatInCloset() {
  place(closet);
}

function showCam() {
  if (!cam) cam = CreateCam("DEFAULT_SCRIPTED_CAMERA", true);
  SetCamCoord(cam, closet.camX, closet.camY, closet.camZ);
  PointCamAtCoord(cam, closet.x, closet.y, closet.z + 0.48);
  SetCamFov(cam, 52);
  SetCamActive(cam, true);
  RenderScriptCams(true, false, 0, true, false);
}

function clearCam() {
  if (!cam) return;
  RenderScriptCams(false, false, 0, true, false);
  DestroyCam(cam, false);
  cam = 0;
}

function furnish() {
  const fx = (globalThis as { exports?: { "bob74_ipl"?: { GetMichaelObject?: () => { LoadDefault?: () => void } } } }).exports;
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
  for (let attempt = 0; attempt < 40 && !IsInteriorReady(interior); attempt += 1) await wait(50);
  return interior;
}

function joaat(value: string) {
  let hash = 0;
  const text = value.toLowerCase();
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash + text.charCodeAt(index)) >>> 0;
    hash = (hash + ((hash << 10) >>> 0)) >>> 0;
    hash = (hash ^ (hash >>> 6)) >>> 0;
  }
  hash = (hash + ((hash << 3) >>> 0)) >>> 0;
  hash = (hash ^ (hash >>> 11)) >>> 0;
  hash = (hash + ((hash << 15) >>> 0)) >>> 0;
  return hash >>> 0;
}

async function waitIndoors(x: number, y: number, z: number) {
  const ped = PlayerPedId();
  SetEntityCoordsNoOffset(ped, x, y, z, false, false, false);
  SetFocusPosAndVel(x, y, z, 0, 0, 0);
  RequestCollisionAtCoord(x, y, z);
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await wait(50);
    if (GetInteriorFromEntity(ped) !== 0 && HasCollisionLoadedAroundEntity(ped)) return true;
  }
  return GetInteriorFromEntity(ped) !== 0;
}

function roomHere() {
  const ped = PlayerPedId();
  if (GetInteriorFromEntity(ped) === 0) return 0;
  return GetRoomKeyFromEntity(ped) >>> 0;
}

function standIn(hits: Array<{ x: number; y: number }>, z: number) {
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
  closet = aim(cx, cy, z, camX, camY);
  savedMichael = closet;
  console.log(`[qrp-characters] wardrobe ${closet.x.toFixed(2)} ${closet.y.toFixed(2)} ${closet.z.toFixed(2)} hits ${hits.length}`);
}

const apartmentIpls = ["apa_v_mp_h_01_a", "apa_v_mp_h_03_a", "apa_v_mp_h_07_a", "apa_v_mp_h_08_a"];

function prepareIpl(name: string) {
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
  const hits: Array<{ x: number; y: number }> = [];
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
    closet = aim(-811.7, 175.1, 76.7, -811.7 + fullBody, 175.1);
    savedMichael = closet;
    console.log("[qrp-characters] wardrobe room was not found upstairs");
  }
}

export type EditorSpot = { id: string; x: number; y: number; z: number; h: number; ipl: string; pose?: EditorPose };

export function editorFrame(spot: { x: number; y: number; z: number; h: number }, pose: unknown): Spot {
  const next = readEditorPose(pose);
  const ox = spot.x + next.roomX;
  const oy = spot.y + next.roomY;
  const oz = spot.z + next.roomZ;
  const rad = (spot.h * Math.PI) / 180;
  return {
    x: ox + next.x,
    y: oy + next.y,
    z: oz + next.z,
    h: spot.h + next.h,
    camX: ox - Math.sin(rad) * fullBody,
    camY: oy + Math.cos(rad) * fullBody,
    camZ: oz + 0.42,
  };
}

export async function enterCloset(spot?: EditorSpot | null) {
  DoScreenFadeOut(0);
  if (spot && [spot.x, spot.y, spot.z].every(Number.isFinite)) {
    prepareIpl(spot.ipl);
    closet = editorFrame(spot, spot.pose);
  } else {
    await locateCloset();
  }
  RequestCollisionAtCoord(closet.x, closet.y, closet.z);
  seatInCloset();
  for (let attempt = 0; attempt < 40 && !HasCollisionLoadedAroundEntity(PlayerPedId()); attempt += 1) await wait(50);
  seatInCloset();
  revealPed();
  showCam();
  holdPed();
  DoScreenFadeIn(400);
}

export function leaveCloset(home: Pose | null) {
  clearCam();
  ClearFocus();
  if (home) place(home);
}
