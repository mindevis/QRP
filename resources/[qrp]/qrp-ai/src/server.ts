import { readFace, readFacePair } from "../../qrp-characters/src/face";
import { qrpAi } from "./module";

declare function on(event: string, callback: (...args: unknown[]) => void): void;

type HttpResult = { status: number; body: string };

const pendingHttp = new Map<string, (status: number, body: string) => void>();

on("__cfx_internal:httpResponse", (token: unknown, status: unknown, body: unknown) => {
  const done = pendingHttp.get(String(token));
  if (!done) return;
  pendingHttp.delete(String(token));
  done(Number(status) || 0, typeof body === "string" ? body.slice(0, 1000000) : "");
});

function requestHttp(url: string, method: string, data: string, token: string, wait = 8000) {
  const send = (globalThis as { PerformHttpRequestInternalEx?: (request: object) => number }).PerformHttpRequestInternalEx;
  if (typeof send !== "function") return Promise.resolve<HttpResult>({ status: 0, body: "" });
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (method !== "GET") headers["Content-Type"] = "application/json";
  let id = -1;
  try {
    id = Number(send({ url, method, data, headers, followLocation: true }));
  } catch {
    return Promise.resolve<HttpResult>({ status: 0, body: "" });
  }
  if (!Number.isInteger(id) || id < 0) return Promise.resolve<HttpResult>({ status: 0, body: "" });
  return new Promise<HttpResult>((resolve) => {
    const key = String(id);
    const timer = setTimeout(() => {
      pendingHttp.delete(key);
      resolve({ status: 0, body: "" });
    }, wait);
    pendingHttp.set(key, (status, body) => {
      clearTimeout(timer);
      resolve({ status, body });
    });
  });
}

const fx = globalThis as typeof globalThis & {
  exports: (name: string, fn: (...args: unknown[]) => unknown) => void;
};

const subjects: Record<string, string> = {
  hair: "причёски",
  brow: "бровей",
  beard: "бороды",
  freckles: "веснушек",
};

function originOf(base: string) {
  const match = /^(https?:\/\/[^/]+)/i.exec(base);
  return match?.[1] ?? "";
}

function v1(base: string, path: string) {
  const root = base.replace(/\/+$/, "");
  return `${root.endsWith("/v1") ? root : `${root}/v1`}${path}`;
}

function readJson(body: string) {
  try {
    return JSON.parse(body) as unknown;
  } catch {
    return null;
  }
}

function modelIds(body: string) {
  const parsed = readJson(body);
  const row = parsed && typeof parsed === "object" ? parsed as { data?: unknown; models?: unknown } : {};
  const lists = [row.data, row.models].filter(Array.isArray) as unknown[][];
  const ids = lists.flat().flatMap((item) => {
    if (typeof item === "string") return item.trim() && item.length <= 120 && !/\s/.test(item) ? [item.trim()] : [];
    if (!item || typeof item !== "object") return [];
    const id = (item as { id?: unknown }).id ?? (item as { name?: unknown }).name;
    return typeof id === "string" && id.trim() && id.length <= 120 && !/\s/.test(id) ? [id.trim()] : [];
  });
  return [...new Set(ids)].slice(0, 80);
}

function messageText(value: unknown): string {
  if (typeof value === "string") return value;
  if (!Array.isArray(value)) return "";
  return value.map((part) => {
    if (typeof part === "string") return part;
    if (part && typeof part === "object" && typeof (part as { text?: unknown }).text === "string") return (part as { text: string }).text;
    return "";
  }).join(" ");
}

function replyText(body: string) {
  const parsed = readJson(body);
  if (!parsed || typeof parsed !== "object") return "";
  const row = parsed as { choices?: unknown; message?: unknown };
  const choice = Array.isArray(row.choices) ? row.choices[0] : null;
  const message = choice && typeof choice === "object" ? (choice as { message?: unknown }).message : row.message;
  if (!message || typeof message !== "object") return "";
  const record = message as { content?: unknown; reasoning_content?: unknown };
  return messageText(record.content).trim() || messageText(record.reasoning_content);
}

function chatBody(model: string, temperature: number, maxTokens: number, content: unknown) {
  return JSON.stringify({
    model,
    temperature,
    max_tokens: maxTokens,
    chat_template_kwargs: { enable_thinking: false },
    messages: [{ role: "user", content }],
  });
}

function cleanName(value: string) {
  const line = value.replace(/[*_`#]/g, " ").split("\n").map((item) => item.trim()).find(Boolean) ?? "";
  const name = line.replace(/^["«]+|["».!]+$/g, "").replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > 40) return "";
  if (name.split(" ").length > 6) return "";
  if (/https?:/i.test(name)) return "";
  return name.charAt(0).toLocaleUpperCase("ru") + name.slice(1);
}

const givenNames = new Set(["иван", "пётр", "петр", "сергей", "андрей", "алексей", "дмитрий", "николай", "михаил", "максим", "артём", "артем", "анна", "мария", "ольга", "елена", "наталья", "екатерина", "саша", "женя"]);

const hairJunk = new Set(["каска", "шапка", "шлем", "кепка", "маска", "лицо", "голова", "парень", "девушка", "мужчина", "женщина", "человек", "персонаж", "причёска", "прическа", "стрижка", "волосы", "мокрый", "короткий", "длинный"]);

function avoidLine(taken: unknown) {
  const names = Array.isArray(taken)
    ? taken.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []).slice(0, 80)
    : [];
  return names.length ? ` Эти названия уже есть, не повторяй их: ${names.join(", ")}.` : "";
}

type SlotHint = { sex: number; drawable: number; title: string; detail: string };

function readSlot(value: unknown): SlotHint | null {
  if (!value || typeof value !== "object") return null;
  const row = value as { sex?: unknown; drawable?: unknown; title?: unknown; detail?: unknown };
  const drawable = Number(row.drawable);
  if (!Number.isInteger(drawable) || drawable < 0) return null;
  return {
    sex: row.sex === 1 ? 1 : 0,
    drawable,
    title: typeof row.title === "string" ? row.title : "",
    detail: typeof row.detail === "string" ? row.detail : "",
  };
}

function promptFor(kind: string, taken: unknown, reject = "", detail = "") {
  const job: Record<string, string> = {
    hair: "По фото подтверди имя этой разновидности или уточни его на одно–три слова, если форма на снимке точнее. Нельзя имя человека, предмет и обрывок вроде «мокрый».",
    brow: "Назови форму бровей этого индекса: дуга, толщина, длина. Одно–три слова. Разные индексы называй по-разному: Тонкие дуги, Прямые, Густые, Домиком.",
    beard: "Назови форму бороды этого индекса. Одно–три слова. Разные индексы называй по-разному: Щетина, Эспаньолка, Бакенбарды, Круглая.",
    freckles: "Назови рисунок веснушек этого индекса. Одно–три слова. Разные индексы называй по-разному: Переносица, Щёки, Россыпь.",
  };
  const again = reject ? ` Ответ «${reject}» не подходит: это не имя открытого номера.` : "";
  return `${detail} ${job[kind] ?? job.hair}${again} Первая буква заглавная. Ответь только названием.${avoidLine(taken)}`;
}

function nameFits(kind: string, name: string, slot: SlotHint | null) {
  const fold = name.trim().toLocaleLowerCase("ru");
  if (!/[а-яё]/i.test(fold) || givenNames.has(fold) || /^\d+$/.test(fold)) return false;
  if (kind === "hair" && (hairJunk.has(fold) || (!fold.includes(" ") && /(?:ый|ий|ой)$/i.test(fold)))) return false;
  if (kind === "hair" && fold === "ёжик" && !(slot?.sex === 0 && slot.drawable === 1)) return false;
  if (kind === "hair" && fold === "лысый" && slot?.drawable !== 0) return false;
  return true;
}

function modelError(status: number) {
  if (status === 401 || status === 403) return "Токен не подошёл";
  if (status === 0) return "Адрес не ответил";
  return "По этому адресу нет списка моделей";
}

async function listModels(base: unknown, token: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  if (!address || !secret) return { models: [], error: "Нужны адрес и токен" };
  const openai = await requestHttp(v1(address, "/models"), "GET", "", secret);
  const fromOpenAi = modelIds(openai.body);
  if (fromOpenAi.length) return { models: fromOpenAi, error: "" };
  if (openai.status === 401 || openai.status === 403) return { models: [], error: modelError(openai.status) };
  const origin = originOf(address);
  if (!origin) return { models: [], error: modelError(openai.status) };
  const ollama = await requestHttp(`${origin}/api/tags`, "GET", "", secret);
  const local = modelIds(ollama.body);
  if (local.length) return { models: local, error: "" };
  return { models: [], error: modelError(openai.status || ollama.status) };
}

async function readName(address: string, secret: string, chosen: string, picture: string, part: string, taken: unknown, reject: string, detail: string) {
  const text = promptFor(part, taken, reject, detail);
  const body = chatBody(chosen, 0.2, 40, [
    { type: "text", text },
    { type: "image_url", image_url: { url: picture } },
  ]);
  const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret);
  const named = cleanName(replyText(openai.body));
  if (named) return named;
  const origin = originOf(address);
  if (!origin) return "";
  const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
  const local = JSON.stringify({
    model: chosen,
    stream: false,
    messages: [{ role: "user", content: text, images: [raw] }],
  });
  const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret);
  return cleanName(replyText(ollama.body));
}

function ideaList(text: string, part: string, taken: Set<string>, slot: SlotHint | null) {
  const clean = text.replace(/```(?:json)?/gi, "");
  const start = clean.indexOf("[");
  const end = clean.lastIndexOf("]");
  const parsed = start >= 0 && end > start ? readJson(clean.slice(start, end + 1)) : null;
  const rows = Array.isArray(parsed) ? parsed : clean.split(/[\n,]/);
  const names: string[] = [];
  const seen = new Set(taken);
  for (const item of rows) {
    const name = cleanName(typeof item === "string" ? item.replace(/^[\s\d.]+/, "") : "");
    if (!name || !nameFits(part, name, slot)) continue;
    const fold = name.trim().toLocaleLowerCase("ru");
    if (seen.has(fold)) continue;
    seen.add(fold);
    names.push(name);
    if (names.length >= 5) break;
  }
  return names;
}

function ideasPrompt(kind: string, taken: unknown, detail: string) {
  const job: Record<string, string> = {
    hair: "По фото придумай пять разных названий этой причёски. Одно–три слова, не имя человека и не предмет.",
    brow: "По фото придумай пять разных названий этой формы бровей. Одно–три слова.",
    beard: "По фото придумай пять разных названий этой бороды. Одно–три слова.",
    freckles: "По фото придумай пять разных названий этого рисунка веснушек. Одно–три слова.",
  };
  return `${detail} ${job[kind] ?? job.hair} Этих названий ещё нет. Первая буква заглавная. Ответь только JSON-массивом из пяти строк.${avoidLine(taken)}`;
}

async function suggestNames(base: unknown, token: unknown, model: unknown, image: unknown, kind: unknown, taken: unknown, slot: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  const chosen = typeof model === "string" ? model : "";
  const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
  const part = typeof kind === "string" && subjects[kind] ? kind : "";
  if (!address || !secret || !chosen || !picture || !part) return [];
  const hint = readSlot(slot);
  const used = new Set(Array.isArray(taken) ? taken.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim().toLocaleLowerCase("ru")] : []) : []);
  const text = ideasPrompt(part, taken, hint?.detail ?? "");
  const body = chatBody(chosen, 0.7, 180, [
    { type: "text", text },
    { type: "image_url", image_url: { url: picture } },
  ]);
  const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret);
  let names = ideaList(replyText(openai.body), part, used, hint);
  if (names.length >= 3) return names;
  const origin = originOf(address);
  if (!origin) return names;
  const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
  const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: text, images: [raw] }] });
  const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret);
  const more = ideaList(replyText(ollama.body), part, new Set([...used, ...names.map((item) => item.toLocaleLowerCase("ru"))]), hint);
  return [...names, ...more].slice(0, 5);
}

async function nameLook(base: unknown, token: unknown, model: unknown, image: unknown, kind: unknown, taken: unknown, slot: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  const chosen = typeof model === "string" ? model : "";
  const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
  const part = typeof kind === "string" && subjects[kind] ? kind : "";
  if (!address || !secret || !chosen || !picture || !part) return "";
  const hint = readSlot(slot);
  const detail = hint?.detail ?? "";
  const first = await readName(address, secret, chosen, picture, part, taken, "", detail);
  if (nameFits(part, first, hint)) return first;
  const second = await readName(address, secret, chosen, picture, part, taken, first || "пусто", detail);
  if (nameFits(part, second, hint)) return second;
  return hint?.title && nameFits(part, hint.title, hint) ? hint.title : "";
}

function facePrompt() {
  return "По фото подбери более реалистичные лица мужчины и женщины в GTA V. Не меняй причёску, брови и бороду. Ответь только JSON. father — число 0-20, 42, 43 или 44. mother — число 21-41 или 45. shape и eye — числа, features — ровно 20 чисел от -40 до 40. Пример: {\"male\":{\"father\":4,\"mother\":24,\"shape\":46,\"eye\":3,\"features\":[6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1]},\"female\":{\"father\":8,\"mother\":33,\"shape\":62,\"eye\":6,\"features\":[-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3]}}";
}

function facePayload(text: string) {
  const clean = text.replace(/```(?:json)?/gi, "").replace(/,(\s*[}\]])/g, "$1");
  const start = clean.indexOf("{");
  const end = clean.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  const parsed = readJson(clean.slice(start, end + 1));
  return parsed && typeof parsed === "object" ? parsed : null;
}

function packFace(text: string) {
  const pair = readFacePair(facePayload(text));
  return pair ? JSON.stringify(pair) : "";
}

async function shapeLook(base: unknown, token: unknown, model: unknown, image: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  const chosen = typeof model === "string" ? model : "";
  const picture = typeof image === "string" && image.startsWith("data:image/") ? image : "";
  if (!address || !secret || !chosen || !picture) return "";
  const prompt = facePrompt();
  const body = chatBody(chosen, 0.4, 1200, [
    { type: "text", text: prompt },
    { type: "image_url", image_url: { url: picture } },
  ]);
  const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 20000);
  const openText = replyText(openai.body) || openai.body;
  const packed = packFace(openText);
  if (packed) return packed;
  const origin = originOf(address);
  if (!origin) {
    console.log(`[qrp-ai] внешность не разобрана: ${openText.slice(0, 400)}`);
    return "";
  }
  const raw = picture.replace(/^data:image\/[\w+.-]+;base64,/, "");
  const local = JSON.stringify({
    model: chosen,
    stream: false,
    messages: [{ role: "user", content: prompt, images: [raw] }],
  });
  const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 20000);
  const localText = replyText(ollama.body) || ollama.body;
  const again = packFace(localText);
  if (!again) console.log(`[qrp-ai] внешность не разобрана: ${(openText || localText).slice(0, 400)}`);
  return again;
}

function sexPrompt(female: boolean, wish = "") {
  const who = female ? "женщины" : "мужчины";
  const note = wish.trim().slice(0, 240);
  const ask = note ? ` Учти пожелание, не меняя причёску, брови и бороду: ${note}.` : "";
  return `Собери более реалистичное лицо ${who} для GTA V freemode. Не выбирай причёску, брови и бороду.${ask} Ответь только JSON. father — число 0-20, 42, 43 или 44. mother — число 21-41 или 45. shape — схожесть 0..100, eye — цвет глаз 0..31, features — ровно 20 чисел от -40 до 40. Пример: {"father":${female ? 8 : 4},"mother":${female ? 33 : 24},"shape":${female ? 62 : 46},"eye":${female ? 6 : 3},"features":[${female ? "-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3" : "6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1"}]}`;
}

function packSex(text: string, female: boolean) {
  const parsed = facePayload(text);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "";
  const row = parsed as { male?: unknown; female?: unknown };
  const face = readFace(female ? row.female : row.male) ?? readFace(parsed) ?? readFace(female ? row.male : row.female);
  return face ? JSON.stringify(face) : "";
}

async function shapeSex(base: unknown, token: unknown, model: unknown, sex: unknown, wish?: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  const chosen = typeof model === "string" ? model : "";
  const female = sex === 1 || sex === "1";
  const note = typeof wish === "string" ? wish : "";
  if (!address || !secret || !chosen) return "";
  const prompt = sexPrompt(female, note);
  const body = chatBody(chosen, 0.5, 700, prompt);
  const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 20000);
  const openText = replyText(openai.body) || openai.body;
  const packed = packSex(openText, female);
  if (packed) return packed;
  const origin = originOf(address);
  if (!origin) return "";
  const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: prompt }] });
  const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 20000);
  return packSex(replyText(ollama.body) || ollama.body, female);
}

async function shapePair(base: unknown, token: unknown, model: unknown) {
  const address = typeof base === "string" ? base : "";
  const secret = typeof token === "string" ? token : "";
  const chosen = typeof model === "string" ? model : "";
  if (!address || !secret || !chosen) return "";
  const prompt = "Собери более реалистичные лица мужчины и женщины для GTA V freemode. Не выбирай причёску, брови и бороду. Ответь только JSON с ключами male и female. В каждом: father — число 0-20, 42, 43 или 44; mother — число 21-41 или 45; shape — схожесть 0..100; eye — цвет глаз 0..31; features — ровно 20 чисел от -40 до 40. Пример: {\"male\":{\"father\":4,\"mother\":24,\"shape\":46,\"eye\":3,\"features\":[6,-4,2,0,-5,3,8,-2,4,-6,1,7,-3,5,-1,4,-6,2,-3,1]},\"female\":{\"father\":8,\"mother\":33,\"shape\":62,\"eye\":6,\"features\":[-2,5,-4,3,1,-6,4,2,-5,6,-1,8,-4,2,3,-5,4,-2,6,-3]}}";
  const body = chatBody(chosen, 0.5, 900, prompt);
  const openai = await requestHttp(v1(address, "/chat/completions"), "POST", body, secret, 20000);
  const openText = replyText(openai.body) || openai.body;
  const packed = packFace(openText);
  if (packed) return packed;
  const origin = originOf(address);
  if (!origin) return "";
  const local = JSON.stringify({ model: chosen, stream: false, messages: [{ role: "user", content: prompt }] });
  const ollama = await requestHttp(`${origin}/api/chat`, "POST", local, secret, 20000);
  return packFace(replyText(ollama.body) || ollama.body);
}

if (typeof fx.exports === "function") {
  fx.exports("canDisable", () => false);
  fx.exports("isEnabled", () => true);
  fx.exports("setEnabled", () => false);
  fx.exports("getState", () => ({
    id: qrpAi.id,
    disableable: qrpAi.disableable,
    enabled: true,
  }));
  fx.exports("listModels", (base: unknown, token: unknown) => listModels(base, token));
  fx.exports("nameLook", (base: unknown, token: unknown, model: unknown, image: unknown, kind: unknown, taken: unknown, slot: unknown) => nameLook(base, token, model, image, kind, taken, slot));
  fx.exports("suggestNames", (base: unknown, token: unknown, model: unknown, image: unknown, kind: unknown, taken: unknown, slot: unknown) => suggestNames(base, token, model, image, kind, taken, slot));
  fx.exports("shapeLook", (base: unknown, token: unknown, model: unknown, image: unknown) => shapeLook(base, token, model, image));
  fx.exports("shapeSex", (base: unknown, token: unknown, model: unknown, sex: unknown, wish: unknown) => shapeSex(base, token, model, sex, wish));
  fx.exports("shapePair", (base: unknown, token: unknown, model: unknown) => shapePair(base, token, model));
}
