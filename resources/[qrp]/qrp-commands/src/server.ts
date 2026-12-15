import { qrpCommands } from "./module";

declare function RegisterCommand(name: string, handler: (source: number, args: unknown, raw: string) => void, restricted: boolean): void;
declare function emitNet(event: string, player: number, payload: unknown): void;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ((...args: unknown[]) => unknown) | undefined> | undefined> &
    ((name: string, fn: (...args: unknown[]) => unknown) => void);
};

function words(value: unknown) {
  const text = Array.isArray(value)
    ? value.map(String).join(" ")
    : value && typeof value === "object"
      ? Object.values(value as Record<string, unknown>).map(String).join(" ")
      : typeof value === "string" ? value : "";
  return text.replace(/^\/?tp\b/i, " ").replace(/,/g, " ").trim().split(/\s+/).filter(Boolean);
}

function coords(value: unknown) {
  const parts = words(value);
  if (parts.length < 3) return null;
  const x = Number(parts[0]);
  const y = Number(parts[1]);
  const z = Number(parts[2]);
  if (![x, y, z].every((item) => Number.isFinite(item) && Math.abs(item) < 20000)) return null;
  return { x, y, z };
}

function allowed(player: number) {
  const fn = fx.exports["qrp-core"]?.isAdmin;
  if (typeof fn !== "function") return false;
  try {
    const value = fn(player);
    return value === true || value === 1;
  } catch {
    return false;
  }
}

function teleport(player: number, value: unknown) {
  if (!Number.isInteger(player) || player <= 0 || !allowed(player)) return;
  const spot = coords(value);
  if (!spot) return;
  emitNet("qrp-commands:tp", player, spot);
}

function playerSource() {
  const value = (globalThis as { source?: number | string }).source;
  const player = Number(value);
  return Number.isInteger(player) && player > 0 ? player : 0;
}

declare function onNet(event: string, callback: (payload: unknown) => void): void;

onNet("qrp-commands:ask", (payload: unknown) => {
  teleport(playerSource(), payload);
});

RegisterCommand("tp", (source, args, raw) => {
  teleport(Number(source), words(args).length >= 3 ? args : raw);
}, false);

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => false);
  fx.exports("isEnabled", () => true);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpCommands.id,
    disableable: qrpCommands.disableable,
    enabled: true,
  }));
}
