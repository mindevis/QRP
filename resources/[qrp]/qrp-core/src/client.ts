import { clampBias, readScreen } from "./ui-scale";

declare function GetActualScreenResolution(): [number, number] | void;
declare function GetResourceKvpString(key: string): string | null;
declare function SetResourceKvp(key: string, value: string): void;
declare function GetCurrentResourceName(): string;
declare function emit(event: string, ...args: unknown[]): void;
declare function emitNet(event: string, payload?: unknown): void;
declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;

const key = "qrp_ui_bias";
const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

let bias = clampBias(typeof GetResourceKvpString === "function" ? GetResourceKvpString(key) : 1);

function screen() {
  let width = 0;
  let height = 0;
  try {
    const value = GetActualScreenResolution();
    if (Array.isArray(value)) {
      width = Number(value[0]) || 0;
      height = Number(value[1]) || 0;
    }
  } catch {
    width = 0;
    height = 0;
  }
  return readScreen(width, height);
}

function publish(next: number) {
  const saved = clampBias(next);
  if (saved === bias) return;
  bias = saved;
  if (typeof SetResourceKvp === "function") SetResourceKvp(key, String(bias));
  emit("qrp:ui-bias", bias);
}

function sync() {
  emitNet("qrp-core:ui-sync", screen());
}

if (typeof fx.exports === "function") {
  fx.exports("uiBias", () => bias);
}

onNet("qrp-core:ui", (payload: unknown) => {
  const row = payload && typeof payload === "object" ? payload as { bias?: unknown } : {};
  publish(clampBias(row.bias));
});

on("onClientResourceStart", (resourceName: unknown) => {
  if (resourceName !== GetCurrentResourceName()) return;
  sync();
});

on("qrp-auth:entered", () => {
  sync();
});
