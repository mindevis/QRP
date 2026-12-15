import { colorKnown, vehicleCatalog, vehicleColors, vehicleKnown } from "./catalog";
import { qrpVehicles } from "./module";

declare function GetPlayerPed(player: number): number;
declare function GetEntityCoords(entity: number): unknown;
declare function GetEntityHeading(entity: number): number;
declare function CreateVehicle(model: string, x: number, y: number, z: number, heading: number, network: boolean, mission: boolean): number;
declare function CreateVehicleServerSetter(model: string, type: string, x: number, y: number, z: number, heading: number): number;
declare function DoesEntityExist(entity: number): boolean;
declare function DeleteEntity(entity: number): void;
declare function SetPedIntoVehicle(ped: number, vehicle: number, seat: number): void;
declare function SetVehicleColours(vehicle: number, primary: number, secondary: number): void;
declare function SetVehicleDirtLevel(vehicle: number, level: number): void;
declare function GetPedInVehicleSeat(vehicle: number, seat: number): number;
declare function GetPlayerRoutingBucket(player: number): number;
declare function SetEntityRoutingBucket(entity: number, bucket: number): void;
declare function NetworkGetNetworkIdFromEntity(entity: number): number;
declare function NetworkGetEntityFromNetworkId(netId: number): number;
declare function emitNet(event: string, player: number, payload: unknown): void;

const subs = new Set(["kosatka", "avisa", "submersible", "submersible2"]);
const parked = new Map<number, number>();
const owned = new Map<number, number>();
const last = new Map<number, { entity: number; netId: number; issued: number }>();
let fresh = 0;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function axis(value: unknown, index: number, key: string) {
  if (Array.isArray(value) || ArrayBuffer.isView(value)) return Number((value as ArrayLike<number>)[index]) || 0;
  if (value && typeof value === "object" && key in value) return Number((value as Record<string, unknown>)[key]) || 0;
  return 0;
}

function bodyOf(model: string) {
  if (subs.has(model)) return "submarine";
  const kind = vehicleCatalog.find((row) => row.model === model)?.kind ?? "";
  if (kind === "Мотоциклы" || kind === "Велосипеды") return "bike";
  if (kind === "Лодки") return "boat";
  if (kind === "Вертолёты") return "heli";
  if (kind === "Самолёты") return "plane";
  return "automobile";
}

async function exists(entity: number) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (entity && DoesEntityExist(entity)) return true;
    await wait(50);
  }
  return false;
}

async function spawnOwned(player: number, model: unknown, primary: unknown, secondary: unknown) {
  const name = typeof model === "string" ? model.toLowerCase() : "";
  const paint = Number(primary);
  const extra = Number(secondary);
  if (!vehicleKnown(name) || !colorKnown(paint) || !colorKnown(extra)) return false;
  const ped = GetPlayerPed(player);
  if (!ped) return false;
  const coords = GetEntityCoords(ped);
  const x0 = axis(coords, 0, "x");
  const y0 = axis(coords, 1, "y");
  const z0 = axis(coords, 2, "z");
  if (![x0, y0, z0].every(Number.isFinite) || (x0 === 0 && y0 === 0 && z0 === 0)) return false;
  const heading = Number(GetEntityHeading(ped)) || 0;
  const rad = heading * Math.PI / 180;
  const x = x0 - Math.sin(rad) * 4.5;
  const y = y0 + Math.cos(rad) * 4.5;
  const previous = last.get(player);
  let replaced = 0;
  if (previous && DoesEntityExist(previous.entity) && GetPedInVehicleSeat(previous.entity, -1) === ped) {
    replaced = previous.issued;
    DeleteEntity(previous.entity);
    parked.delete(previous.netId);
    owned.delete(previous.issued);
  }
  let vehicle = 0;
  try {
    vehicle = CreateVehicleServerSetter(name, bodyOf(name), x, y, z0 + 0.8, heading);
  } catch {
    vehicle = 0;
  }
  if (!vehicle) {
    try {
      vehicle = CreateVehicle(name, x, y, z0 + 0.8, heading, true, true);
    } catch {
      vehicle = 0;
    }
  }
  if (!await exists(vehicle)) return false;
  SetEntityRoutingBucket(vehicle, GetPlayerRoutingBucket(player));
  SetVehicleColours(vehicle, paint, extra);
  SetVehicleDirtLevel(vehicle, 0);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    SetPedIntoVehicle(ped, vehicle, -1);
    if (GetPedInVehicleSeat(vehicle, -1) === ped) break;
    await wait(100);
  }
  let netId = 0;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    netId = Number(NetworkGetNetworkIdFromEntity(vehicle)) || 0;
    if (netId > 0) break;
    await wait(50);
  }
  last.set(player, { entity: vehicle, netId, issued: 0 });
  fresh = vehicle;
  if (netId > 0) parked.set(netId, vehicle);
  if (netId > 0) emitNet("qrp-vehicles:ready", player, { netId, primary: paint, secondary: extra });
  return { netId, replaced };
}

function entityOf(netId: number, issued: number) {
  const kept = owned.get(issued) || parked.get(netId) || 0;
  if (kept && DoesEntityExist(kept)) return kept;
  if (netId <= 0) return 0;
  const found = NetworkGetEntityFromNetworkId(netId);
  return found && DoesEntityExist(found) ? found : 0;
}

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => false);
  fx.exports("isEnabled", () => true);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpVehicles.id,
    disableable: qrpVehicles.disableable,
    enabled: true,
  }));
  fx.exports("getCatalog", () => vehicleCatalog);
  fx.exports("getColors", () => vehicleColors);
  fx.exports("knownVehicle", (model: unknown) => vehicleKnown(model));
  fx.exports("knownColor", (id: unknown) => colorKnown(id));
  fx.exports("spawnFor", (player: unknown, model: unknown, primary: unknown, secondary: unknown) => spawnOwned(Number(player), model, primary, secondary));
  fx.exports("markIssued", (netId: unknown, issued: unknown) => {
    const net = Number(netId);
    const id = Number(issued);
    const entity = parked.get(net) || fresh;
    if (!Number.isInteger(id) || id <= 0 || !entity) return false;
    owned.set(id, entity);
    fresh = 0;
    for (const row of last.values()) {
      if (row.netId === net) row.issued = id;
    }
    return true;
  });
  fx.exports("parkedHere", (netId: unknown, issued: unknown) => entityOf(Number(netId) || 0, Number(issued) || 0) > 0);
  fx.exports("takeIssued", (netId: unknown, issued: unknown) => {
    const net = Number(netId) || 0;
    const id = Number(issued) || 0;
    const entity = entityOf(net, id);
    if (entity) DeleteEntity(entity);
    parked.delete(net);
    owned.delete(id);
    return true;
  });
}
