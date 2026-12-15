import { featureName, gtaSlot, hiddenHair, namedHairCount } from "../../qrp-characters/src/hair-names";
import { adminAllowed } from "./admin";
import { askAiName, askAiNames } from "./ai";

declare function GetResourceState(resource: string): string;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

type StoredHair = { kind: string; sex: number; drawable: number; added: boolean; enabled: boolean; image: string; name: string; ai: boolean };
type HairCard = { kind: string; sex: number; drawable: number; added: boolean; enabled: boolean; shot: boolean; name: string; raw: string; ai: boolean };

const parts = ["hair", "brow", "beard", "freckles"] as const;

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function countOf(value: unknown) {
  const count = Number(value);
  return Number.isInteger(count) ? Math.min(200, Math.max(0, count)) : 0;
}

function kindOf(value: unknown) {
  return typeof value === "string" && parts.includes(value as typeof parts[number]) ? value : "hair";
}

async function cards() {
  try {
    const rows = await callDatabase("listServerHairMeta");
    return Array.isArray(rows) ? rows as HairCard[] : [];
  } catch {
    return [];
  }
}

async function oneHair(kind: string, sex: number, drawable: number) {
  try {
    const row = await callDatabase("readServerHair", kind, sex, drawable);
    return row && typeof row === "object" ? row as StoredHair : null;
  } catch {
    return null;
  }
}

function catalogRows(counts: unknown) {
  const row = counts && typeof counts === "object" ? counts as Record<string, unknown> : {};
  const plan = [
    ["hair", countOf(row.hairMale), countOf(row.hairFemale)],
    ["brow", countOf(row.browMale), countOf(row.browFemale)],
    ["beard", countOf(row.beardMale), countOf(row.beardFemale)],
    ["freckles", countOf(row.frecklesMale), countOf(row.frecklesFemale)],
  ] as const;
  const list = [];
  for (const [kind, male, female] of plan) {
    for (const sex of [0, 1]) {
      const count = sex === 1 ? female : male;
      for (let drawable = 0; drawable < count; drawable += 1) {
        if (kind === "hair" && hiddenHair(sex, drawable)) continue;
        list.push({ kind, sex, drawable, name: featureName(kind, sex, drawable) });
      }
    }
  }
  return list;
}

export function baselineHairCounts() {
  return {
    hairMale: namedHairCount.male,
    hairFemale: namedHairCount.female,
    browMale: 34,
    browFemale: 34,
    beardMale: 29,
    beardFemale: 0,
    frecklesMale: 0,
    frecklesFemale: 0,
  };
}

export async function syncHairCatalog(counts: unknown) {
  const list = catalogRows(counts);
  if (!list.length) return 0;
  try {
    return Number(await callDatabase("saveHairCatalog", list)) || 0;
  } catch {
    return 0;
  }
}

const backfillKey = "hair-ai-backfill";

async function rememberAiNames(rows: HairCard[]) {
  try {
    if (await callDatabase("readSetting", backfillKey) === "1") return;
    for (const row of rows) {
      if (row.ai || !row.raw) continue;
      const builtin = featureName(row.kind, row.sex, row.drawable);
      if (row.name === builtin && row.raw === row.name) continue;
      await callDatabase("saveHairName", row.kind, row.sex, row.drawable, row.name, true);
      row.ai = true;
    }
    await callDatabase("writeSetting", backfillKey, "1");
  } catch {
    return;
  }
}

export async function hairBook(player: number, counts: unknown) {
  if (!adminAllowed(player)) return null;
  await syncHairCatalog(counts);
  const row = counts && typeof counts === "object" ? counts as Record<string, unknown> : {};
  const rows = await cards();
  await rememberAiNames(rows);
  const book = [];
  const plan = [
    ["hair", countOf(row.hairMale), countOf(row.hairFemale)],
    ["brow", countOf(row.browMale), countOf(row.browFemale)],
    ["beard", countOf(row.beardMale), countOf(row.beardFemale)],
    ["freckles", countOf(row.frecklesMale), countOf(row.frecklesFemale)],
  ] as const;
  for (const [kind, male, female] of plan) {
    for (const sex of [0, 1]) {
      const count = sex === 1 ? female : male;
      for (let drawable = 0; drawable < count; drawable += 1) {
        if (kind === "hair" && hiddenHair(sex, drawable)) continue;
        const saved = rows.find((item) => item.kind === kind && item.sex === sex && item.drawable === drawable);
        book.push({
          kind,
          sex,
          drawable,
          name: saved?.name || featureName(kind, sex, drawable),
          ai: saved?.ai === true && Boolean(saved.name),
          added: kind === "hair" && drawable === 0 ? false : saved?.added === true,
          enabled: kind === "hair" && drawable === 0 ? false : saved?.enabled === true,
          image: "",
          shot: saved?.shot === true,
        });
      }
    }
  }
  return { rows: book };
}

export async function saveHairShot(player: number, kind: unknown, sex: unknown, drawable: unknown, image: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    return await callDatabase("saveHairImage", kindOf(kind), sex, drawable, image);
  } catch {
    return null;
  }
}

export async function saveHairUse(player: number, kind: unknown, sex: unknown, drawable: unknown, added: unknown, enabled: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    const part = kindOf(kind);
    if (part === "hair" && Number(drawable) === 0) return await callDatabase("saveHairFlags", part, sex, 0, false, false);
    return await callDatabase("saveHairFlags", part, sex, drawable, added, enabled);
  } catch {
    return null;
  }
}

function foldName(value: string) {
  return value.trim().toLocaleLowerCase("ru");
}

function numberCode(drawable: number, blocked: Set<string>) {
  let code = drawable;
  while (blocked.has(String(code))) code += 1;
  return String(code);
}

export async function nameHair(player: number, payload: unknown) {
  if (!adminAllowed(player)) return { ok: false, error: "Нет доступа" };
  const row = payload && typeof payload === "object" ? payload as { kind?: unknown; sex?: unknown; drawable?: unknown; style?: unknown; name?: unknown } : {};
  if (typeof row.kind !== "string" || !parts.includes(row.kind as typeof parts[number])) return { ok: false, error: "Не выбран стиль" };
  const kind = row.kind;
  const sex = row.sex === 1 ? 1 : 0;
  const drawable = Number(row.drawable);
  if (!Number.isInteger(drawable)) return { ok: false, error: "Не выбран стиль" };
  if (row.style === "edit") {
    if (typeof row.name !== "string" || !row.name.trim()) return { ok: false, error: "Введите название" };
    try {
      const written = await callDatabase("saveHairName", kind, sex, drawable, row.name, false);
      return written ?? { ok: false, error: "Название не сохранилось" };
    } catch {
      return { ok: false, error: "Название не сохранилось" };
    }
  }
  if (row.style === "ideas") {
    const saved = await oneHair(kind, sex, drawable);
    if (!saved?.image.startsWith("data:image/")) return { ok: false, error: "Сначала сделайте снимок" };
    const book = await cards();
    const taken = book.flatMap((item) => item.name.trim() ? [item.name.trim()] : []);
    const names = await askAiNames(player, saved.image, kind, taken, gtaSlot(kind, sex, drawable));
    const used = new Set(taken.map((item) => foldName(item)));
    const fresh = names.filter((item) => !used.has(foldName(item)));
    return fresh.length ? { ok: true, names: fresh } : { ok: false, error: "Названия не получены" };
  }
  if (row.style === "pick") {
    if (typeof row.name !== "string" || !row.name.trim()) return { ok: false, error: "Выберите название" };
    const book = await cards();
    const wanted = foldName(row.name);
    if (book.some((item) => !(item.kind === kind && item.sex === sex && item.drawable === drawable) && foldName(item.name) === wanted)) {
      return { ok: false, error: "Такое название уже есть" };
    }
    try {
      const written = await callDatabase("saveHairName", kind, sex, drawable, row.name, true);
      return written ?? { ok: false, error: "Название не сохранилось" };
    } catch {
      return { ok: false, error: "Название не сохранилось" };
    }
  }
  if (row.style !== "ai") return { ok: false, error: "Не выбран стиль" };
  const saved = await oneHair(kind, sex, drawable);
  if (!saved?.image.startsWith("data:image/")) return { ok: false, error: "Сначала сделайте снимок" };
  const named = await askAiName(player, saved.image, kind, [], gtaSlot(kind, sex, drawable));
  if (!named) return { ok: false, error: "Название не получено" };
  const book = await cards();
  const wanted = foldName(named);
  const holders = book.filter((item) => item.kind === kind && !(item.sex === sex && item.drawable === drawable) && foldName(item.name) === wanted);
  const blocked = new Set(book.flatMap((item) => {
    if (!item.name || holders.includes(item)) return [];
    return [foldName(item.name)];
  }));
  blocked.add(wanted);
  const moved: { kind: string; sex: number; drawable: number; name: string; ai: false }[] = [];
  try {
    for (const holder of holders) {
      const code = numberCode(holder.drawable, blocked);
      blocked.add(code);
      const shifted = await callDatabase("saveHairName", holder.kind, holder.sex, holder.drawable, code, false);
      if (!shifted || typeof shifted !== "object") continue;
      const row = shifted as StoredHair;
      moved.push({ kind: row.kind, sex: row.sex, drawable: row.drawable, name: row.name, ai: false });
    }
    const written = await callDatabase("saveHairName", kind, sex, drawable, named, true);
    if (!written || typeof written !== "object") return { ok: false, error: "Название не сохранилось" };
    return { ...(written as StoredHair), moved };
  } catch {
    return { ok: false, error: "Название не сохранилось" };
  }
}

const spotKey = "qrp-booth-spots";

type BoothSpot = {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  h: number;
  roomX: number;
  roomY: number;
  roomZ: number;
};

function axis(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(5, Math.max(-5, Math.round(number * 100) / 100));
}

function facing(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  let next = Math.round(number) % 360;
  if (next > 180) next -= 360;
  if (next < -180) next += 360;
  return next;
}

function spotName(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ");
  return text.length > 0 && text.length <= 24 ? text : "";
}

function spotId(value: unknown) {
  return typeof value === "string" && /^[a-z0-9]{6,16}$/.test(value) ? value : "";
}

function readSpot(value: unknown): BoothSpot | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const x = axis(row.x);
  const y = axis(row.y);
  const z = axis(row.z);
  const h = facing(row.h);
  const roomX = axis(row.roomX);
  const roomY = axis(row.roomY);
  const roomZ = axis(row.roomZ);
  const name = spotName(row.name);
  const id = spotId(row.id) || `s${Date.now().toString(36)}`;
  if (x === null || y === null || z === null || h === null || roomX === null || roomY === null || roomZ === null || !name || !spotId(id)) return null;
  return { id, name, x, y, z, h, roomX, roomY, roomZ };
}

async function loadSpots() {
  try {
    const raw = await callDatabase("readSetting", spotKey);
    const parsed = typeof raw === "string" && raw ? JSON.parse(raw) as unknown : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const spot = readSpot(item);
      return spot ? [spot] : [];
    }).slice(0, 12);
  } catch {
    return [];
  }
}

export async function boothSpots(player: number, payload: unknown) {
  if (!adminAllowed(player)) return { spots: [] };
  const current = await loadSpots();
  const row = payload && typeof payload === "object" ? payload as { op?: unknown; id?: unknown; name?: unknown; spot?: unknown } : {};
  if (row.op !== "save" && row.op !== "drop") return { spots: current };
  const name = spotName(row.name);
  const incoming = row.spot && typeof row.spot === "object" ? { ...(row.spot as object), name } : null;
  let next = current;
  if (row.op === "save") {
    const spot = readSpot(incoming);
    if (!spot) return { spots: current };
    const same = current.find((item) => item.name === spot.name);
    const saved = same ? { ...spot, id: same.id } : spot;
    next = same ? current.map((item) => item.id === same.id ? saved : item) : [...current, saved].slice(0, 12);
    if (!same && current.length >= 12) return { spots: current };
  } else {
    const id = spotId(row.id);
    if (!id) return { spots: current };
    next = current.filter((item) => item.id !== id);
  }
  try {
    await callDatabase("writeSetting", spotKey, JSON.stringify(next));
  } catch {
    return { spots: current };
  }
  return { spots: next };
}

export async function nextHairShot(player: number, kind: unknown, sex: unknown, after: unknown) {
  if (!adminAllowed(player)) return null;
  try {
    return await callDatabase("nextHairImage", kind, sex, after);
  } catch {
    return null;
  }
}

export async function enabledHairs() {
  try {
    const rows = await callDatabase("listEnabledHairImages");
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}
