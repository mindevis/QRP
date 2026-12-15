import { qrpMenu } from "./module";

declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emitNet(event: string, player: number, payload?: unknown): void;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ((...args: unknown[]) => unknown) | undefined> | undefined> &
    ((name: string, fn: (...args: unknown[]) => unknown) => void);
};

function playerSource() {
  const value = (globalThis as { source?: number | string }).source;
  const player = Number(value);
  return Number.isInteger(player) && player > 0 ? player : 0;
}

async function askCore(method: string, ...args: unknown[]) {
  const fn = fx.exports["qrp-core"]?.[method];
  if (typeof fn !== "function") throw new Error("qrp-core is not ready");
  return fn(...args);
}

onNet("qrp-menu:open", () => {
  const player = playerSource();
  void askCore("menuView", player)
    .then((view) => emitNet("qrp-menu:result", player, view))
    .catch(() => emitNet("qrp-menu:result", player, null));
});

onNet("qrp-menu:bias", (payload: unknown) => {
  const player = playerSource();
  void askCore("setUiBias", player, payload)
    .then((view) => emitNet("qrp-menu:result", player, view))
    .catch(() => emitNet("qrp-menu:result", player, { ok: false }));
});

fx.exports("canDisable", () => false);
fx.exports("isEnabled", () => true);
fx.exports("setEnabled", () => false);
fx.exports("getState", () => ({
  id: qrpMenu.id,
  disableable: qrpMenu.disableable,
  enabled: true,
}));
