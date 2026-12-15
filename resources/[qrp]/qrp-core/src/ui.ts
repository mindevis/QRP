import { adminAllowed } from "./admin";
import { activeCharacter, playingCount } from "./gateway";
import { readIdentity } from "./identity";
import { clampBias, readScreen } from "./ui-scale";

declare function emitNet(event: string, player: number, payload?: unknown): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function GetResourceState(resource: string): string;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

const fallback = { bias: 1, width: 0, height: 0, found: false };

function playerSource() {
  const value = (globalThis as { source?: number | string }).source;
  const player = Number(value);
  return Number.isInteger(player) && player > 0 ? player : 0;
}

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function saved(value: unknown) {
  if (!value || typeof value !== "object") return fallback;
  const row = value as { bias?: unknown; width?: unknown; height?: unknown; found?: unknown };
  const size = readScreen(row.width, row.height);
  return {
    bias: clampBias(row.bias),
    width: size.width,
    height: size.height,
    found: row.found === true,
  };
}

async function preference(player: number) {
  const identity = readIdentity(player);
  if (!identity) return fallback;
  try {
    return saved(await callDatabase("readUi", identity.license));
  } catch {
    return fallback;
  }
}

function tell(player: number, bias: number) {
  emitNet("qrp-core:ui", player, { bias });
}

export async function rememberUi(player: number, payload: unknown) {
  const identity = readIdentity(player);
  const row = payload && typeof payload === "object" ? payload as { width?: unknown; height?: unknown } : {};
  if (!identity) return fallback;
  try {
    const next = saved(await callDatabase("syncUi", identity.license, row.width, row.height));
    if (next.found) tell(player, next.bias);
    return next;
  } catch {
    return fallback;
  }
}

export async function pushUi(player: number, payload: unknown) {
  const identity = readIdentity(player);
  const row = payload && typeof payload === "object" ? payload as { bias?: unknown; width?: unknown; height?: unknown } : {};
  if (!identity) return { ...fallback, ok: false };
  try {
    const next = saved(await callDatabase("writeUiBias", identity.license, row.bias, row.width, row.height));
    if (!next.found) return { ...next, ok: false };
    tell(player, next.bias);
    return { ...next, ok: true };
  } catch {
    return { ...fallback, ok: false };
  }
}

export async function menuView(player: number) {
  const ui = await preference(player);
  const character = activeCharacter(player);
  return {
    ok: true,
    admin: adminAllowed(player) === true,
    bias: ui.bias,
    width: ui.width,
    height: ui.height,
    online: playingCount(),
    character: character
      ? {
          name: character.name,
          surname: character.surname,
          level: character.level,
          cash: character.cash,
          bank: character.bank,
        }
      : null,
  };
}

export function registerUi() {
  onNet("qrp-core:ui-sync", (payload: unknown) => {
    const player = playerSource();
    if (!player) return;
    void rememberUi(player, payload);
  });
}
