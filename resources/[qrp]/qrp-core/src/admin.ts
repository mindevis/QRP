import { readEditorPose } from "../../qrp-characters/src/editor-pose";
import { aiView } from "./ai";
import { playingCount } from "./gateway";
import { readIdentity } from "./identity";

declare function GetResourceState(resource: string): string;
declare function GetNumPlayerIndices(): number;
declare function IsPlayerAceAllowed(player: string, object: string): boolean;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

const switches = new Set(["qrp-news", "qrp-radio"]);

export function adminAllowed(player: number) {
  if (!Number.isInteger(player) || player <= 0) return false;
  try {
    const id = String(player);
    return IsPlayerAceAllowed(id, "qrp.admin") || IsPlayerAceAllowed(id, "command");
  } catch {
    return false;
  }
}

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function moduleState(resource: string) {
  if (GetResourceState(resource) !== "started") return null;
  try {
    const read = fx.exports[resource]?.getState;
    const value = typeof read === "function" ? read() : null;
    return value && typeof value === "object" ? value as Record<string, unknown> : null;
  } catch {
    return null;
  }
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function newsView(state: Record<string, unknown> | null) {
  const sources = Array.isArray(state?.sources) ? state.sources : [];
  const page = sources.find((item) => item && typeof item === "object" && (item as { kind?: unknown }).kind === "github-pages") as { url?: unknown } | undefined;
  return { enabled: state?.enabled === true, url: text(page?.url, 300) };
}

function radioView(state: Record<string, unknown> | null) {
  const tracks = Array.isArray(state?.tracks) ? state.tracks.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { title?: unknown; file?: unknown };
    const title = text(row.title, 120);
    return title ? [{ title, file: text(row.file, 180) }] : [];
  }) : [];
  const volume = Number(state?.volume);
  return {
    enabled: state?.enabled === true,
    station: text(state?.station, 40) || "qRP FM",
    volume: Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0.45,
    tracks,
  };
}

export async function adminPayload(player: number) {
  if (!adminAllowed(player)) return null;
  const identity = readIdentity(player);
  let counts: { accounts?: unknown; characters?: unknown } | null = null;
  let slots = 3;
  try {
    const rows = await callDatabase("counts");
    if (rows && typeof rows === "object") counts = rows as { accounts?: unknown; characters?: unknown };
    const current = Number(await callDatabase("characterSlots"));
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
      characters: Number(counts?.characters) || 0,
    },
    slots,
    news: newsView(moduleState("qrp-news")),
    radio: radioView(moduleState("qrp-radio")),
    items: { registered, catalog: itemRows() },
    vehicles: { added: await addedVehicles(), catalog: vehicleRows(), colors: colorRows(), issued: await issuedRows() },
    interiors: { editor, rooms: roomRows() },
    ai: await aiView(),
    bald,
  };
}

async function baldShots() {
  try {
    const shots = await callDatabase("readBaldImages");
    const row = shots && typeof shots === "object" ? shots as { male?: unknown; female?: unknown } : {};
    return {
      male: typeof row.male === "string" ? row.male : "",
      female: typeof row.female === "string" ? row.female : "",
    };
  } catch {
    return { male: "", female: "" };
  }
}

const newsKey = "qrp-news-enabled";
const radioKey = "qrp-radio-enabled";
const volumeKey = "qrp-radio-volume";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function databaseReady() {
  if (GetResourceState("qrp-database") !== "started") return false;
  const ready = fx.exports["qrp-database"]?.isReady;
  if (typeof ready !== "function") return false;
  const value = ready();
  return value === true || value === 1;
}

async function readSaved(key: string) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (databaseReady()) {
      try {
        const value = await callDatabase("readSetting", key);
        if (typeof value === "string") return value;
      } catch {
        // The connection can drop between the ready check and the read.
      }
    }
    await wait(250);
  }
  return "";
}

function applyEnabled(resource: string, enabled: boolean) {
  if (GetResourceState(resource) !== "started") return;
  const fn = fx.exports[resource]?.setEnabled;
  if (typeof fn === "function") fn(enabled);
}

function applyVolume(volume: number) {
  if (GetResourceState("qrp-radio") !== "started") return;
  const fn = fx.exports["qrp-radio"]?.setVolume;
  if (typeof fn === "function") fn(volume);
}

export async function restoreModuleSettings() {
  const [news, radio, volume] = await Promise.all([readSaved(newsKey), readSaved(radioKey), readSaved(volumeKey)]);
  applyEnabled("qrp-news", news === "true");
  applyEnabled("qrp-radio", radio === "true");
  const level = Number(volume);
  if (volume && Number.isFinite(level)) applyVolume(Math.min(1, Math.max(0, level)));
}

export async function setAdminSwitch(player: number, moduleId: unknown, enabled: unknown) {
  if (!adminAllowed(player) || typeof moduleId !== "string" || !switches.has(moduleId)) return null;
  if (GetResourceState(moduleId) !== "started") return null;
  const on = enabled === true;
  const key = moduleId === "qrp-news" ? newsKey : radioKey;
  try {
    const saved = await callDatabase("writeSetting", key, on ? "true" : "false");
    if (saved !== (on ? "true" : "false")) return null;
  } catch {
    return null;
  }
  applyEnabled(moduleId, on);
  return { id: moduleId, enabled: on };
}

export async function setAdminVolume(player: number, value: unknown) {
  if (!adminAllowed(player) || GetResourceState("qrp-radio") !== "started") return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  const volume = Math.min(1, Math.max(0, Math.round(number * 20) / 20));
  try {
    const saved = await callDatabase("writeSetting", volumeKey, String(volume));
    if (saved !== String(volume)) return null;
  } catch {
    return null;
  }
  applyVolume(volume);
  return volume;
}

export async function setAdminSlots(player: number, value: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    const slots = Number(await callDatabase("setCharacterSlots", value));
    return Number.isInteger(slots) ? slots : null;
  } catch {
    return null;
  }
}

function callModule(resource: string, method: string, ...args: unknown[]) {
  if (GetResourceState(resource) !== "started") return null;
  const fn = fx.exports[resource]?.[method];
  return typeof fn === "function" ? fn(...args) : null;
}

function itemRows() {
  const catalog = callModule("qrp-items", "getCatalog");
  if (!Array.isArray(catalog)) return [];
  return catalog.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { id?: unknown; name?: unknown; type?: unknown };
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
    const row = item as { id?: unknown; name?: unknown; tab?: unknown; place?: unknown; open?: unknown; image?: unknown };
    if (typeof row.id !== "string" || typeof row.name !== "string") return [];
    return [{
      id: row.id.slice(0, 48),
      name: row.name.slice(0, 80),
      tab: typeof row.tab === "string" && row.tab ? row.tab.slice(0, 40) : "Остальные",
      place: typeof row.place === "string" ? row.place.slice(0, 80) : "",
      open: row.open !== false,
      image: typeof row.image === "string" ? row.image.slice(0, 80) : "",
    }];
  });
}

async function registeredIds() {
  try {
    const rows = await callDatabase("listServerItems");
    return Array.isArray(rows) ? rows.flatMap((id) => Number.isInteger(Number(id)) ? [Number(id)] : []) : [];
  } catch {
    return [];
  }
}

async function editorId() {
  try {
    const value = await callDatabase("readSetting", "editor-room");
    return typeof value === "string" && value ? value : "michael";
  } catch {
    return "michael";
  }
}

export async function setAdminItem(player: number, id: unknown, add: boolean) {
  if (!adminAllowed(player) || callModule("qrp-items", "hasItem", id) !== true) return null;
  try {
    return await callDatabase(add ? "addServerItem" : "removeServerItem", id);
  } catch {
    return null;
  }
}

async function addedVehicles() {
  try {
    const rows = await callDatabase("listServerVehicles");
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
    const row = item as { model?: unknown; name?: unknown; kind?: unknown };
    if (typeof row.model !== "string" || typeof row.name !== "string") return [];
    return [{
      model: row.model.slice(0, 32),
      name: row.name.slice(0, 48),
      kind: typeof row.kind === "string" ? row.kind.slice(0, 40) : "",
    }];
  });
}

function colorRows() {
  const colors = callModule("qrp-vehicles", "getColors");
  if (!Array.isArray(colors)) return [];
  return colors.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { id?: unknown; hex?: unknown };
    const id = Number(row.id);
    if (!Number.isInteger(id) || typeof row.hex !== "string") return [];
    return [{ id, hex: row.hex.slice(0, 7) }];
  });
}

function yes(value: unknown) {
  return value === true || value === 1;
}

export async function setAdminVehicle(player: number, model: unknown, add: boolean) {
  if (!adminAllowed(player) || !yes(callModule("qrp-vehicles", "knownVehicle", model))) return null;
  try {
    return await callDatabase(add ? "addServerVehicle" : "removeServerVehicle", model);
  } catch {
    return null;
  }
}

export async function spawnAdminVehicle(player: number, model: unknown, primary: unknown, secondary: unknown) {
  if (!adminAllowed(player) || !yes(callModule("qrp-vehicles", "knownVehicle", model))) return null;
  if (!yes(callModule("qrp-vehicles", "knownColor", primary)) || !yes(callModule("qrp-vehicles", "knownColor", secondary))) return null;
  const name = typeof model === "string" ? model.toLowerCase() : "";
  const added = await addedVehicles();
  if (!added.includes(name)) return null;
  return { model: name, primary: Number(primary), secondary: Number(secondary) };
}

async function issuedRows() {
  try {
    const rows = await callDatabase("listIssuedVehicles");
    if (!Array.isArray(rows)) return [];
    const names = new Map(vehicleRows().map((row) => [row.model, row.name]));
    return rows.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as { id?: unknown; model?: unknown; body?: unknown; extra?: unknown; netId?: unknown };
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
        here: yes(callModule("qrp-vehicles", "parkedHere", netId, id)),
      }];
    });
  } catch {
    return [];
  }
}

export async function noteIssuedVehicle(player: number, model: unknown, primary: unknown, secondary: unknown, netId: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    return await callDatabase("issueVehicle", model, primary, secondary, netId);
  } catch {
    return null;
  }
}

export async function takeIssuedVehicle(player: number, id: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    const row = await callDatabase("readIssuedVehicle", id);
    if (!row || typeof row !== "object") return null;
    const issued = row as { id?: unknown; netId?: unknown };
    callModule("qrp-vehicles", "takeIssued", Number(issued.netId) || 0, Number(issued.id) || 0);
    return await callDatabase("revokeIssuedVehicle", issued.id);
  } catch {
    return null;
  }
}

export async function setEditorRoom(player: number, id: unknown) {
  if (!adminAllowed(player) || callModule("qrp-interiors", "knownRoom", id) !== true) return null;
  try {
    return await callDatabase("writeSetting", "editor-room", id);
  } catch {
    return null;
  }
}

export function teleportSpot(player: number, id: unknown) {
  if (!adminAllowed(player)) return null;
  return callModule("qrp-interiors", "teleportSpot", id);
}

async function storedEditorPose() {
  try {
    return readEditorPose(await callDatabase("readSetting", "editor-pose"));
  } catch {
    return readEditorPose(null);
  }
}

export async function saveEditorPose(player: number, payload: unknown) {
  if (!adminAllowed(player)) return { ok: false };
  const pose = readEditorPose(payload);
  try {
    const saved = await callDatabase("writeSetting", "editor-pose", JSON.stringify(pose));
    if (typeof saved !== "string" || !saved) return { ok: false };
    return { ok: true, pose: readEditorPose(saved) };
  } catch {
    return { ok: false };
  }
}

export async function editorRoom() {
  const id = await editorId();
  const spot = callModule("qrp-interiors", "editorSpot", id);
  if (!spot || typeof spot !== "object") return null;
  return { ...(spot as object), pose: await storedEditorPose() };
}
