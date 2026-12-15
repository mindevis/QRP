import { seatInCloset } from "./world";

declare function PlayerPedId(): number;
declare function PlayerId(): number;
declare function GetEntityModel(entity: number): number;
declare function GetHashKey(name: string): number;
declare function RequestModel(model: number): void;
declare function HasModelLoaded(model: number): boolean;
declare function SetPlayerModel(player: number, model: number): void;
declare function SetPedDefaultComponentVariation(ped: number): void;
declare function SetModelAsNoLongerNeeded(model: number): void;
declare function SetPedHeadBlendData(
  ped: number,
  shapeFirst: number,
  shapeSecond: number,
  shapeThird: number,
  skinFirst: number,
  skinSecond: number,
  skinThird: number,
  shapeMix: number,
  skinMix: number,
  thirdMix: number,
  isParent: boolean,
): void;
declare function SetPedFaceFeature(ped: number, index: number, scale: number): void;
declare function SetPedEyeColor(ped: number, index: number): void;
declare function SetPedHeadOverlay(ped: number, overlay: number, index: number, opacity: number): void;
declare function SetPedHeadOverlayColor(ped: number, overlay: number, colorType: number, first: number, second: number): void;
declare function SetPedComponentVariation(ped: number, component: number, drawable: number, texture: number, palette: number): void;
declare function SetPedHairColor(ped: number, color: number, highlight: number): void;
declare function setTick(callback: () => void): number;
declare function GetEntityMatrix(entity: number): unknown;
declare function SetEntityMatrix(
  entity: number,
  forwardX: number, forwardY: number, forwardZ: number,
  rightX: number, rightY: number, rightZ: number,
  upX: number, upY: number, upZ: number,
  atX: number, atY: number, atZ: number,
): void;
declare function IsPedInAnyVehicle(ped: number, atGetIn: boolean): boolean;
declare function DoesEntityExist(entity: number): boolean;
declare function GetActivePlayers(): number[];
declare function GetPlayerPed(player: number): number;
declare function GetPlayerServerId(player: number): number;

export const freckleCount = 18;
export const agingCount = 15;
export const makeupCount = 74;
export const blushCount = 7;
export const lipstickCount = 10;
export const blemishCount = 24;
export const complexionCount = 12;
export const sunCount = 11;
export const chestCount = 17;

export function agingFromAge(age: number) {
  if (age < 28) return { aging: 0, opacity: 0 };
  if (age < 36) return { aging: 1, opacity: 100 };
  if (age < 44) return { aging: 3, opacity: 100 };
  if (age < 52) return { aging: 6, opacity: 100 };
  if (age < 60) return { aging: 7, opacity: 100 };
  if (age < 68) return { aging: 9, opacity: 100 };
  return { aging: 12, opacity: 100 };
}

export type Look = {
  sex: number;
  father: number;
  mother: number;
  shape: number;
  skin: number;
  age: number;
  weight: number;
  hair: number;
  hairColor: number;
  hairColor2: number;
  brow: number;
  browColor: number;
  browOpacity: number;
  beard: number;
  beardColor: number;
  beardOpacity: number;
  makeup: number;
  makeupColor: number;
  makeupOpacity: number;
  blush: number;
  blushColor: number;
  blushOpacity: number;
  lipstick: number;
  lipstickColor: number;
  lipstickOpacity: number;
  eyeColor: number;
  freckles: number;
  frecklesOpacity: number;
  blemishes: number;
  blemishesOpacity: number;
  complexion: number;
  complexionOpacity: number;
  sun: number;
  sunOpacity: number;
  chest: number;
  chestColor: number;
  chestOpacity: number;
  aging: number;
  agingOpacity: number;
  top: number;
  pants: number;
  shoes: number;
  features: number[];
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clamp(value: unknown, min: number, max: number, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

export function readLook(value: unknown): Look | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const features = Array.isArray(row.features) ? row.features : [];
  const age = clamp(row.age, 18, 80, 18);
  const preset = agingFromAge(age);
  return {
    sex: clamp(row.sex, 0, 1, 0),
    father: clamp(row.father, 0, 45, 0),
    mother: clamp(row.mother, 0, 45, 0),
    shape: clamp(row.shape, 0, 100, 50),
    skin: clamp(row.skin, 0, 100, clamp(row.shape, 0, 100, 50)),
    age,
    weight: clamp(row.weight, 45, 150, 75),
    hair: clamp(row.hair, 0, 200, 0),
    hairColor: clamp(row.hairColor, 0, 63, 0),
    hairColor2: clamp(row.hairColor2, 0, 63, 0),
    brow: clamp(row.brow, 0, 33, 0),
    browColor: clamp(row.browColor, 0, 63, 0),
    browOpacity: clamp(row.browOpacity, 0, 100, 100),
    beard: clamp(row.beard, 0, 73, 0),
    beardColor: clamp(row.beardColor, 0, 63, 0),
    beardOpacity: clamp(row.beardOpacity, 0, 100, 100),
    ...cosmetics(row, clamp(row.sex, 0, 1, 0) === 1),
    eyeColor: clamp(row.eyeColor, 0, 31, 0),
    freckles: clamp(row.freckles, 0, freckleCount - 1, 0),
    frecklesOpacity: clamp(row.frecklesOpacity, 0, 100, 0),
    blemishes: clamp(row.blemishes, 0, blemishCount - 1, 0),
    blemishesOpacity: clamp(row.blemishesOpacity, 0, 100, 0),
    complexion: clamp(row.complexion, 0, complexionCount - 1, 0),
    complexionOpacity: clamp(row.complexionOpacity, 0, 100, 0),
    sun: clamp(row.sun, 0, sunCount - 1, 0),
    sunOpacity: clamp(row.sunOpacity, 0, 100, 0),
    chest: clamp(row.chest, 0, chestCount - 1, 0),
    chestColor: clamp(row.chestColor, 0, 63, 0),
    chestOpacity: clamp(row.chestOpacity, 0, 100, 0),
    aging: row.aging == null ? preset.aging : clamp(row.aging, 0, agingCount - 1, preset.aging),
    agingOpacity: row.agingOpacity == null ? preset.opacity : clamp(row.agingOpacity, 0, 100, preset.opacity),
    top: clamp(row.top, 0, 200, 0),
    pants: clamp(row.pants, 0, 200, 0),
    shoes: clamp(row.shoes, 0, 200, 0),
    features: Array.from({ length: 20 }, (_, index) => clamp(features[index], -100, 100, 0)),
  };
}

function baseOutfit(ped: number, sex: number) {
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

type Axis = { x: number; y: number; z: number };

function axisOf(value: unknown): Axis | null {
  if (Array.isArray(value)) {
    const x = Number(value[0]);
    const y = Number(value[1]);
    const z = Number(value[2]);
    if ([x, y, z].every(Number.isFinite)) return { x, y, z };
  }
  if (value && typeof value === "object") {
    const row = value as { x?: unknown; y?: unknown; z?: unknown };
    const indexed = value as { 0?: unknown; 1?: unknown; 2?: unknown };
    const x = Number(row.x ?? indexed[0]);
    const y = Number(row.y ?? indexed[1]);
    const z = Number(row.z ?? indexed[2]);
    if ([x, y, z].every(Number.isFinite)) return { x, y, z };
  }
  return null;
}

function frameOf(value: unknown) {
  const rows = Array.isArray(value) ? value : [];
  const forward = axisOf(rows[0]);
  const right = axisOf(rows[1]);
  const up = axisOf(rows[2]);
  const at = axisOf(rows[3]);
  if (!forward || !right || !up || !at) return null;
  return { forward, right, up, at };
}

function unit(vector: Axis): Axis {
  const length = Math.hypot(vector.x, vector.y, vector.z);
  if (length < 0.001) return vector;
  return { x: vector.x / length, y: vector.y / length, z: vector.z / length };
}

function bodyWidth(kg: number) {
  const weight = Math.min(150, Math.max(45, Math.round(Number(kg))));
  if (!Number.isFinite(weight)) return 1;
  if (weight <= 75) return 0.9 + ((weight - 45) / 30) * 0.1;
  return 1 + ((weight - 75) / 75) * 0.15;
}

function wearBody(ped: number, kg: number) {
  if (!ped || !DoesEntityExist(ped) || IsPedInAnyVehicle(ped, false)) return;
  const width = bodyWidth(kg);
  const frame = frameOf(GetEntityMatrix(ped));
  if (!frame) return;
  const forward = unit(frame.forward);
  const right = unit(frame.right);
  const up = unit(frame.up);
  const depth = 1 + (width - 1) * 0.6;
  SetEntityMatrix(
    ped,
    forward.x * depth, forward.y * depth, forward.z * depth,
    right.x * width, right.y * width, right.z * width,
    up.x, up.y, up.z,
    frame.at.x, frame.at.y, frame.at.z,
  );
}

let wornKg = 75;
let bodyTick = 0;
const wornWidth = new Map<number, number>();

function publishWeight(kg: number) {
  const local = (globalThis as { LocalPlayer?: { state?: { set?: (key: string, value: number, replicate: boolean) => void } } }).LocalPlayer;
  local?.state?.set?.("qrpWeight", kg, true);
}

function remoteKg(player: number) {
  if (player === PlayerId()) return wornKg;
  const bag = (globalThis as { Player?: (id: number) => { state?: { qrpWeight?: unknown } } }).Player;
  const value = Number(bag?.(GetPlayerServerId(player))?.state?.qrpWeight);
  return Number.isFinite(value) ? value : 75;
}

function watchBody() {
  if (bodyTick) return;
  bodyTick = setTick(() => {
    const seen = new Set<number>();
    for (const player of GetActivePlayers()) {
      const ped = GetPlayerPed(player);
      if (!ped) continue;
      seen.add(ped);
      const width = bodyWidth(remoteKg(player));
      const previous = wornWidth.get(ped) ?? 1;
      if (Math.abs(width - 1) < 0.004 && Math.abs(previous - 1) < 0.004) continue;
      wearBody(ped, remoteKg(player));
      wornWidth.set(ped, width);
    }
    for (const ped of wornWidth.keys()) {
      if (!seen.has(ped)) wornWidth.delete(ped);
    }
  });
}

function keepBody(kg: number) {
  wornKg = Math.min(150, Math.max(45, Math.round(Number(kg)) || 75));
  publishWeight(wornKg);
  watchBody();
  wearBody(PlayerPedId(), wornKg);
  wornWidth.set(PlayerPedId(), bodyWidth(wornKg));
}

function cosmetics(row: Record<string, unknown>, female: boolean) {
  const own = row.makeup != null || row.makeupOpacity != null;
  return {
    makeup: own || !female ? clamp(row.makeup, 0, makeupCount - 1, 0) : clamp(row.beard, 0, makeupCount - 1, 0),
    makeupColor: own || !female ? clamp(row.makeupColor, 0, 63, 0) : clamp(row.beardColor, 0, 63, 0),
    makeupOpacity: own || !female ? clamp(row.makeupOpacity, 0, 100, 0) : clamp(row.beardOpacity, 0, 100, 100),
    blush: clamp(row.blush, 0, blushCount - 1, 0),
    blushColor: clamp(row.blushColor, 0, 63, 0),
    blushOpacity: clamp(row.blushOpacity, 0, 100, 0),
    lipstick: clamp(row.lipstick, 0, lipstickCount - 1, 0),
    lipstickColor: clamp(row.lipstickColor, 0, 63, 0),
    lipstickOpacity: clamp(row.lipstickOpacity, 0, 100, 0),
  };
}

function overlay(ped: number, id: number, index: number, opacity: number, colorType: number, color: number) {
  SetPedHeadOverlay(ped, id, index < 0 ? 255 : index, Math.max(0, Math.min(1, opacity)));
  if (colorType > 0 && index >= 0) SetPedHeadOverlayColor(ped, id, colorType, color, color);
}

export async function applyLook(value: unknown): Promise<Look | null> {
  const look = readLook(value);
  if (!look) return null;
  const modelName = look.sex === 1 ? "mp_f_freemode_01" : "mp_m_freemode_01";
  const model = GetHashKey(modelName) >>> 0;
  let ped = PlayerPedId();
  if ((GetEntityModel(ped) >>> 0) !== model) {
    RequestModel(model);
    for (let attempt = 0; attempt < 60 && !HasModelLoaded(model); attempt += 1) await wait(50);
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
