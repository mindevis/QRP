import { readFace, readFacePair } from "../../qrp-characters/src/face";
import { adminAllowed } from "./admin";

declare function GetResourceState(resource: string): string;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

const baseKey = "qrp-ai-base";
const tokenKey = "qrp-ai-token";
const modelKey = "qrp-ai-model";

async function callDatabase(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-database") !== "started") return null;
  const fn = fx.exports["qrp-database"]?.[method];
  if (typeof fn !== "function") return null;
  return fn(...args);
}

function callAi(method: string, ...args: unknown[]) {
  if (GetResourceState("qrp-ai") !== "started") return null;
  const fn = fx.exports["qrp-ai"]?.[method];
  return typeof fn === "function" ? fn(...args) : null;
}

function textSetting(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function apiBase(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim().slice(0, 300);
  if (!/^https?:\/\/[^\s]+$/i.test(text)) return "";
  if (/[\u0000-\u001f]/.test(text)) return "";
  try {
    const url = new URL(text);
    if (url.username || url.password) return "";
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return `${url.origin}${url.pathname}`.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export function apiToken(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length < 8 || text.length > 512) return "";
  if (/[\s\u0000-\u001f]/.test(text)) return "";
  return text;
}

export function apiModel(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text || text.length > 120 || /[\s\u0000-\u001f]/.test(text)) return "";
  return text;
}

async function savedToken() {
  return apiToken(await callDatabase("readSetting", tokenKey));
}

export async function aiView() {
  let base: unknown = "";
  let token: unknown = "";
  let model: unknown = "";
  try {
    [base, token, model] = await Promise.all([
      callDatabase("readSetting", baseKey),
      callDatabase("readSetting", tokenKey),
      callDatabase("readSetting", modelKey),
    ]);
  } catch {
    base = "";
    token = "";
    model = "";
  }
  const address = apiBase(textSetting(base)) || (typeof base === "string" ? base.slice(0, 300) : "");
  const secret = textSetting(token);
  const chosen = apiModel(textSetting(model));
  const hasToken = secret.length >= 8;
  return {
    base: address,
    hasToken,
    model: chosen,
    ready: Boolean(address && hasToken && chosen),
  };
}

async function remember(base: string, token: string) {
  await callDatabase("writeSetting", baseKey, base);
  await callDatabase("writeSetting", tokenKey, token);
}

export async function loadAiModels(player: number, payload: unknown) {
  if (!adminAllowed(player)) return { ok: false, error: "Нет доступа" };
  const row = payload && typeof payload === "object" ? payload as { base?: unknown; token?: unknown } : {};
  const base = apiBase(row.base);
  if (!base) return { ok: false, error: "Нужен адрес http или https" };
  const token = apiToken(row.token) || await savedToken();
  if (!token) return { ok: false, error: "Нужен токен" };
  try {
    await remember(base, token);
    const listed = await Promise.resolve(callAi("listModels", base, token));
    const row = listed && typeof listed === "object" && !Array.isArray(listed) ? listed as { models?: unknown; error?: unknown } : {};
    const models = Array.isArray(listed)
      ? listed.filter((item) => typeof item === "string")
      : (Array.isArray(row.models) ? row.models.filter((item) => typeof item === "string") : []);
    if (!models.length) return { ok: false, error: typeof row.error === "string" && row.error ? row.error : "Сервер не прислал модели" };
    return { ok: true, models };
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("not connected")) return { ok: false, error: "База ещё не подключена" };
    return { ok: false, error: "Модели не ответили" };
  }
}

export async function chooseAiModel(player: number, value: unknown) {
  if (!adminAllowed(player)) return false;
  const model = apiModel(value);
  if (!model) return false;
  try {
    await callDatabase("writeSetting", modelKey, model);
    return true;
  } catch {
    return false;
  }
}

export async function askAiNames(player: number, image: string, kind: string, taken: string[], slot?: { sex: number; drawable: number; title: string; detail: string }) {
  if (!adminAllowed(player)) return [];
  const view = await aiView();
  if (!view.ready) return [];
  const token = await savedToken();
  if (!token) return [];
  try {
    const named = await Promise.resolve(callAi("suggestNames", view.base, token, view.model, image, kind, taken, slot ?? null));
    return Array.isArray(named) ? named.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []).slice(0, 5) : [];
  } catch {
    return [];
  }
}

export async function askAiName(player: number, image: string, kind: string, taken: string[], slot?: { sex: number; drawable: number; title: string; detail: string }) {
  if (!adminAllowed(player)) return "";
  const view = await aiView();
  if (!view.ready) return "";
  const token = await savedToken();
  if (!token) return "";
  try {
    const named = await Promise.resolve(callAi("nameLook", view.base, token, view.model, image, kind, taken, slot ?? null));
    return typeof named === "string" ? named : "";
  } catch {
    return "";
  }
}

export async function askAiFace(player: number, _image: unknown) {
  if (!adminAllowed(player)) return { ok: false, error: "Нет доступа" };
  const view = await aiView();
  if (!view.ready) return { ok: false, error: "Сначала выберите модель в разделе ИИ." };
  const token = await savedToken();
  if (!token) return { ok: false, error: "Нужен токен" };
  try {
    const shaped = await Promise.resolve(callAi("shapePair", view.base, token, view.model));
    let parsed: unknown = shaped;
    if (typeof shaped === "string") {
      try { parsed = shaped ? JSON.parse(shaped) : null; } catch { parsed = null; }
    }
    const pair = readFacePair(parsed);
    if (!pair) return { ok: false, error: "Модель не прислала внешность" };
    return { ok: true, male: pair.male, female: pair.female };
  } catch {
    return { ok: false, error: "Внешность не получилась" };
  }
}

export async function askAiSex(player: number, sex: unknown, wish?: unknown) {
  if (!Number.isInteger(player) || player <= 0) return { ok: false, error: "Нет доступа" };
  const view = await aiView();
  if (!view.ready) return { ok: false, error: "Сначала выберите модель в разделе ИИ." };
  const token = await savedToken();
  if (!token) return { ok: false, error: "Нужен токен" };
  try {
    const prompt = typeof wish === "string" ? wish.trim().slice(0, 240) : "";
    const shaped = await Promise.resolve(callAi("shapeSex", view.base, token, view.model, sex === 1 ? 1 : 0, prompt));
    let parsed: unknown = shaped;
    if (typeof shaped === "string") {
      try { parsed = shaped ? JSON.parse(shaped) : null; } catch { parsed = null; }
    }
    const face = readFace(parsed);
    if (!face) return { ok: false, error: "Модель не прислала внешность" };
    return { ok: true, face };
  } catch {
    return { ok: false, error: "Внешность не получилась" };
  }
}
