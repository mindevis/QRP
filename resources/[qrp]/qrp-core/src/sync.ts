import { baselineHairCounts, syncHairCatalog } from "./hairs";

declare function GetResourceState(resource: string): string;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function publishCatalogs() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if (GetResourceState("qrp-database") === "started" && GetResourceState("qrp-items") === "started") {
      const ready = fx.exports["qrp-database"]?.isReady;
      if (typeof ready === "function" && ready() === true) {
        await syncItemCatalog();
        await syncHairCatalog(baselineHairCounts());
        return;
      }
    }
    await wait(500);
  }
}

export async function syncItemCatalog() {
  if (GetResourceState("qrp-items") !== "started") return 0;
  const read = fx.exports["qrp-items"]?.getCatalog;
  const catalog = typeof read === "function" ? read() : null;
  if (!Array.isArray(catalog) || !catalog.length) return 0;
  try {
    return Number(await callDatabase("saveItemCatalog", catalog)) || 0;
  } catch {
    return 0;
  }
}
