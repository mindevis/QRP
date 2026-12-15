import { readIdentity, type LoginLink } from "./identity";

declare function GetResourceState(resource: string): string;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

export type LoginCharacter = {
  id: number;
  name: string;
  surname: string;
  level: number;
  cash: number;
  bank: number;
  look: Record<string, unknown> | null;
};

export type LoginView = {
  name: string;
  id: string;
  links: LoginLink[];
  account: boolean;
  characters: LoginCharacter[];
  ok: boolean;
};

const active = new Map<number, LoginCharacter>();

function whole(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isInteger(number) ? number : null;
}

const characterRow = (value: unknown): LoginCharacter | null => {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = whole(row.id);
  const level = whole(row.level);
  const cash = whole(row.cash);
  const bank = whole(row.bank);
  if (id === null || id <= 0 || level === null || cash === null || bank === null) return null;
  if (typeof row.name !== "string" || typeof row.surname !== "string") return null;
  return {
    id,
    name: row.name.slice(0, 40),
    surname: row.surname.slice(0, 40),
    level,
    cash,
    bank,
    look: row.look && typeof row.look === "object" ? row.look as Record<string, unknown> : null,
  };
};

function resourceState(resource: string) {
  if (GetResourceState(resource) !== "started") return { enabled: false };
  try {
    const read = fx.exports[resource]?.getState;
    const value = typeof read === "function" ? read() : null;
    if (!value || typeof value !== "object") return { enabled: false };
    return value;
  } catch {
    return { enabled: false };
  }
}

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function blank(player: number, ok: boolean): LoginView {
  const identity = readIdentity(player);
  return {
    name: identity?.name ?? "",
    id: identity?.fivemId ?? "",
    links: identity?.links ?? [],
    account: false,
    characters: [],
    ok,
  };
}

async function charactersOf(license: string) {
  const rows = await callDatabase("listCharacters", license);
  if (!Array.isArray(rows)) return [];
  return rows.flatMap((row) => {
    const character = characterRow(row);
    return character ? [character] : [];
  });
}

export function loadingPayload() {
  return {
    radio: resourceState("qrp-radio"),
    news: resourceState("qrp-news"),
  };
}

export function forgetPlayer(player: number) {
  active.delete(player);
}

export async function createPlayerCharacter(player: number, look: unknown): Promise<LoginCharacter | null> {
  const identity = readIdentity(player);
  if (!identity) return null;
  return characterRow(await callDatabase("createCharacter", identity.license, look));
}

export async function choosePlayerCharacter(player: number, id: unknown): Promise<LoginCharacter | null> {
  const identity = readIdentity(player);
  const key = whole(id);
  if (!identity || key === null || key <= 0) return null;
  const found = (await charactersOf(identity.license)).find((row) => row.id === key);
  if (!found) return null;
  active.set(player, found);
  return found;
}

export function activeCharacter(player: number): LoginCharacter | null {
  return active.get(player) ?? null;
}

export function playingCount() {
  return active.size;
}

export async function updatePlayerCharacter(player: number, id: unknown, look: unknown): Promise<LoginCharacter | null> {
  const identity = readIdentity(player);
  const key = whole(id);
  if (!identity || key === null || key <= 0) return null;
  const row = characterRow(await callDatabase("updateCharacter", identity.license, key, look));
  if (!row) return null;
  if (active.get(player)?.id === row.id) active.set(player, row);
  return row;
}

export async function revisePlayerCharacter(player: number) {
  const identity = readIdentity(player);
  if (!identity) return null;
  const rows = await charactersOf(identity.license);
  const current = active.get(player);
  const found = current ? rows.find((row) => row.id === current.id) ?? current : rows[0];
  if (!found) return null;
  return { characterId: found.id, given: found.name, family: found.surname, name: identity.name, id: identity.fivemId, look: found.look };
}

export async function loginPayload(player: number, save: boolean): Promise<LoginView> {
  const identity = readIdentity(player);
  if (!identity) return blank(player, false);
  try {
    const found = await callDatabase("findAccount", identity.license);
    const exists = Boolean(found && typeof found === "object" && (found as { found?: unknown }).found === true);
    if (!exists && save) {
      const saved = await callDatabase("saveAccount", {
        license: identity.license,
        name: identity.name,
        fivemId: identity.fivemId,
      });
      if (!saved || typeof saved !== "object" || (saved as { found?: unknown }).found !== true) return blank(player, false);
    }
    const account = exists || save;
    return {
      name: identity.name,
      id: identity.fivemId,
      links: identity.links,
      account,
      characters: account ? await charactersOf(identity.license) : [],
      ok: account || !save,
    };
  } catch {
    return blank(player, false);
  }
}
