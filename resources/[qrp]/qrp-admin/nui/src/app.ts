import { aiForm, readAi, type AiState } from "./ai-view";
import { editorStandForm, loadEditorStand } from "./editor-stand";
import { hairsForm } from "./hairs-view";
import { interiorsForm, readRooms, type InteriorState } from "./interiors-view";
import { itemsForm, readItems, type ItemState } from "./items-view";
import { readVehicles, vehiclesForm, type VehicleState } from "./vehicles-view";

type Track = { title: string; file: string };
type Panel = {
  ok: true;
  core: { online: number; playing: number };
  database: { connected: boolean; accounts: number; characters: number };
  slots: number;
  news: { enabled: boolean; url: string };
  radio: { enabled: boolean; station: string; volume: number; tracks: Track[] };
  items: ItemState;
  vehicles: VehicleState;
  interiors: InteriorState;
  ai: AiState;
  bald: { male: string; female: string };
};

const hair = "nui://qrp-characters/nui/assets/hairs";
const modules = [
  { id: "core", name: "Ядро", summary: "Единственный модуль, который говорит с базой и отдаёт данные остальным.", locked: true },
  { id: "database", name: "База данных", summary: "PostgreSQL. Хранит аккаунты и персонажей.", locked: true },
  { id: "auth", name: "Вход", summary: "Экран загрузки и вход по имени FiveM.", locked: true },
  { id: "characters", name: "Персонажи", summary: "Выбор, создание и внешность. Имя берётся из FiveM.", locked: true },
  { id: "items", name: "Предметы", summary: "Предметы, которые администратор добавил на сервер.", locked: true },
  { id: "vehicles", name: "Машины", summary: "Все машины игры, по классам. Добавленную можно заспавнить себе с расцветкой.", locked: true },
  { id: "interiors", name: "Интерьеры", summary: "Все интерьеры игры, по вкладкам. Снимка по умолчанию нет.", locked: true },
  { id: "ai", name: "ИИ", summary: "Адрес, токен и модель. По снимку называет причёску, брови, бороду или веснушки.", locked: true },
  { id: "news", name: "Новости", summary: "Новости на загрузке и на входе. По умолчанию выключены.", locked: false },
  { id: "radio", name: "Радио", summary: "Радио qRP FM на загрузке. По умолчанию выключено.", locked: false },
];

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("qrp-admin nui is missing its root");
const root = app;
let panel: Panel | null = null;
let selected = "core";
let catalogKind = "";
let editorStand = false;

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function whole(value: unknown, min: number, max: number, fallback: number) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function readPanel(value: unknown): Panel | null {
  if (!value || typeof value !== "object" || (value as { ok?: unknown }).ok !== true) return null;
  const row = value as Record<string, unknown>;
  const core = row.core as Record<string, unknown> | undefined;
  const database = row.database as Record<string, unknown> | undefined;
  const news = row.news as Record<string, unknown> | undefined;
  const radio = row.radio as Record<string, unknown> | undefined;
  if (!core || !database || !news || !radio) return null;
  const tracks = Array.isArray(radio.tracks) ? radio.tracks.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const track = item as { title?: unknown; file?: unknown };
    return typeof track.title === "string" ? [{ title: track.title, file: typeof track.file === "string" ? track.file : "" }] : [];
  }) : [];
  return {
    ok: true,
    core: { online: whole(core.online, 0, 2048, 0), playing: whole(core.playing, 0, 2048, 0) },
    database: {
      connected: database.connected === true,
      accounts: whole(database.accounts, 0, 1_000_000, 0),
      characters: whole(database.characters, 0, 1_000_000, 0),
    },
    slots: whole(row.slots, 1, 3, 3),
    news: { enabled: news.enabled === true, url: typeof news.url === "string" ? news.url : "" },
    radio: {
      enabled: radio.enabled === true,
      station: typeof radio.station === "string" && radio.station ? radio.station : "qRP FM",
      volume: Math.min(1, Math.max(0, Number(radio.volume) || 0)),
      tracks,
    },
    items: readItems(row.items),
    vehicles: readVehicles(row.vehicles),
    interiors: readRooms(row.interiors),
    ai: readAi(row.ai),
    bald: readBald(row.bald),
  };
}

function readBald(value: unknown) {
  const row = value && typeof value === "object" ? value as { male?: unknown; female?: unknown } : {};
  const shot = (image: unknown) => typeof image === "string" && image.startsWith("data:image/") ? image : "";
  return { male: shot(row.male), female: shot(row.female) };
}

async function post(name: string, body?: unknown) {
  const host = window as Window & { GetParentResourceName?: () => string };
  const target = host.GetParentResourceName?.() || "qrp-admin";
  try {
    const response = await fetch(`https://${target}/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body ?? {}),
    });
    if (!response.ok) return null;
    return await response.json() as unknown;
  } catch {
    return null;
  }
}

function stat(value: string, label: string) {
  const node = el("div", "qrp-admin__stat");
  node.append(el("b", "", value), el("span", "", label));
  return node;
}

function item(name: string, detail: string) {
  const row = el("li");
  row.append(document.createTextNode(name), el("span", "", detail));
  return row;
}

function card(title: string, body: HTMLElement) {
  const node = el("section", "qrp-admin__card");
  node.append(el("h2", "", title), body);
  return node;
}

function field(label: string, control: HTMLElement) {
  const wrap = el("label", "qrp-field");
  wrap.append(el("span", "", label), control);
  return wrap;
}

function statusOf(id: string) {
  if (!panel) return "";
  if (id === "ai") return panel.ai.ready ? "модель выбрана" : "модель не выбрана";
  if (id === "news") return panel.news.enabled ? "включён" : "выключен";
  if (id === "radio") return panel.radio.enabled ? "включён" : "выключен";
  return "всегда включён";
}

function settings() {
  const form = el("div", "qrp-admin__form");
  if (!panel) return form;
  const view = panel;
  if (selected === "core") {
    const stats = el("div", "qrp-admin__stats");
    stats.append(stat(String(view.core.online), "Игроков в сети"), stat(String(view.core.playing), "Персонажей в игре"), stat("3", "Модуля через ядро"));
    const flow = el("ul", "qrp-admin__list");
    flow.append(item("Загрузка", "радио и новости"), item("Вход", "аккаунт и список персонажей"), item("Персонажи", "создание и выбор"));
    form.append(stats, card("Что проходит через ядро", flow));
  }
  if (selected === "database") {
    const stats = el("div", "qrp-admin__stats");
    stats.append(stat(view.database.connected ? "есть" : "нет", "Подключение"), stat(String(view.database.accounts), "Аккаунтов"), stat(String(view.database.characters), "Персонажей"));
    const tables = el("ul", "qrp-admin__list");
    tables.append(item("Аккаунты", "имя FiveM и id"), item("Персонажи", "имя, фамилия, уровень, деньги, внешность"));
    form.append(stats, card("Таблицы", tables));
  }
  if (selected === "auth") {
    const list = el("ul", "qrp-admin__list");
    list.append(item("Загрузка", "всегда включена"), item("Вход", "имя и id FiveM"), item("Discord и Steam", "только иконки, если пришли"));
    form.append(card("Экраны", list));
  }
  if (selected === "characters") {
    if (editorStand) {
      form.classList.add("is-wide");
      form.append(editorStandForm(post, () => {
        editorStand = false;
        void post("editor-stop");
        paint();
      }));
    } else if (catalogKind) {
      form.classList.add("is-wide");
      form.append(hairsForm(post, () => { catalogKind = ""; paint(); }, () => panel?.ai.ready === true, (sex, image) => {
        if (!panel) return;
        if (sex === 1) panel.bald.female = image;
        else panel.bald.male = image;
      }, catalogKind));
    } else form.append(...characterForm(view));
  }
  if (selected === "items" || selected === "vehicles" || selected === "interiors") form.classList.add("is-wide");
  if (selected === "items") form.append(itemsForm(view.items, post, apply, paint));
  if (selected === "vehicles") form.append(vehiclesForm(view.vehicles, post, apply));
  if (selected === "interiors") form.append(interiorsForm(view.interiors, post, apply, () => { selected = "characters"; paint(); }));
  if (selected === "ai") form.append(aiForm(view.ai, post, apply));
  if (selected === "news") {
    form.append(field("Источник", input(view.news.url)));
  }
  if (selected === "radio") {
    const volume = document.createElement("input");
    volume.type = "range";
    volume.min = "0";
    volume.max = "1";
    volume.step = "0.05";
    volume.value = String(view.radio.volume);
    const readout = el("b", "", view.radio.volume.toFixed(2));
    volume.addEventListener("change", () => {
      void post("volume", { volume: Number(volume.value) }).then(apply);
    });
    volume.addEventListener("input", () => { readout.textContent = Number(volume.value).toFixed(2); });
    const volumeField = field("Громкость", volume);
    volumeField.append(readout);
    const tracks = el("ul", "qrp-admin__list");
    for (const track of view.radio.tracks) tracks.append(item(track.title, track.file || "файла нет"));
    form.append(field("Станция", input(view.radio.station)), volumeField, card("Треки", tracks));
  }
  return form;
}

function input(value: string) {
  const node = document.createElement("input");
  node.value = value;
  node.readOnly = true;
  return node;
}

function characterForm(view: Panel) {
  const stats = el("div", "qrp-admin__stats");
  stats.append(stat(String(view.database.characters), "В базе"), stat(String(view.slots), "Слотов на аккаунт"), stat(String(view.core.playing), "Сейчас в игре"));
  const enter = el<HTMLButtonElement>("button", "qrp-admin__enter", "Изменить внешность");
  enter.type = "button";
  enter.addEventListener("click", () => { void post("edit"); });
  const down = el<HTMLButtonElement>("button", "", "−");
  const up = el<HTMLButtonElement>("button", "", "+");
  down.type = "button";
  up.type = "button";
  down.disabled = view.slots <= 1;
  up.disabled = view.slots >= 3;
  down.addEventListener("click", () => { void post("slots", { slots: view.slots - 1 }).then(apply); });
  up.addEventListener("click", () => { void post("slots", { slots: view.slots + 1 }).then(apply); });
  const step = el("div", "qrp-admin__step");
  step.append(down, el("b", "", String(view.slots)), up);
  const looks = el("div", "qrp-admin__looks");
  looks.append(
    lookTile(view.bald.male || `${hair}/male/m0.jpg`, "Мужской", "Лысый. Трусы с сердечком."),
    lookTile(view.bald.female || `${hair}/female/f0.jpg`, "Женский", "Лысый. Белое бикини, верх и низ."),
  );
  const catalogs = el("div", "qrp-admin__tools");
  for (const [id, label] of [["hair", "Каталог причёсок"], ["brow", "Каталог бровей"], ["beard", "Каталог бород"], ["freckles", "Каталог веснушек"]] as const) {
    const button = el<HTMLButtonElement>("button", "qrp-admin__enter", label);
    button.type = "button";
    button.addEventListener("click", () => { catalogKind = id; paint(); });
    catalogs.append(button);
  }
  return [stats, enter, catalogs, field("Слотов на аккаунт", step), editorCard(view), card("Внешность по умолчанию", looks)];
}

function editorCard(view: Panel) {
  const room = view.interiors.rooms.find((item) => item.id === view.interiors.editor) ?? view.interiors.rooms[0];
  const body = el("div", "qrp-admin__editor-card");
  if (!room) {
    body.append(el("p", "qrp-admin__empty", "Интерьер редактора ещё не выбран."));
    return card("Редактор персонажа", body);
  }
  const image = room.image ? document.createElement("img") : el("div", "qrp-admin__placeholder", "Нет изображения");
  if (image instanceof HTMLImageElement) {
    image.src = `nui://qrp-interiors/nui/assets/${room.image}`;
    image.alt = room.name;
  }
  const text = el("div");
  const show = el<HTMLButtonElement>("button", "qrp-admin__enter", "Настроить положение");
  show.type = "button";
  show.addEventListener("click", () => {
    show.disabled = true;
    void loadEditorStand(post).then((ok) => {
      if (!ok) {
        show.disabled = false;
        return;
      }
      editorStand = true;
      paint();
    });
  });
  text.append(el("strong", "", room.name), el("span", "", room.place || "Интерьер"), show);
  body.append(image, text);
  return card("Редактор персонажа", body);
}

function lookTile(src: string, title: string, detail: string) {
  const node = el("div", "qrp-admin__look");
  const image = document.createElement("img");
  image.src = src;
  image.alt = title;
  const text = el("div");
  text.append(el("strong", "", title), el("span", "", detail));
  node.append(image, text);
  return node;
}

function toggle(checked: boolean, label: string, onChange: (next: boolean) => void) {
  const button = el<HTMLButtonElement>("button", "qrp-admin__switch");
  button.type = "button";
  button.setAttribute("role", "switch");
  button.setAttribute("aria-checked", String(checked));
  button.setAttribute("aria-label", label);
  button.append(el("span"));
  button.addEventListener("click", () => onChange(!checked));
  return button;
}

function apply(value: unknown) {
  const next = readPanel(value);
  if (next) panel = next;
  paint();
}

function menuTab(id: string, label: string) {
  const button = el<HTMLButtonElement>("button", "qrp-admin__tab", label);
  button.type = "button";
  button.setAttribute("aria-selected", id === "admin" ? "true" : "false");
  if (id !== "admin") button.addEventListener("click", () => void post("menu", { tab: id }));
  return button;
}

function shellHeader() {
  const bar = el("header", "qrp-admin__top");
  const brand = el("div", "qrp-admin__brand");
  const mark = document.createElement("img");
  mark.src = "nui://qrp-core/nui/assets/qrp-logo.svg";
  mark.alt = "qRP";
  brand.append(mark, el("p", "", "Админка"));
  const tabs = el("nav", "qrp-admin__tabs");
  tabs.append(menuTab("stats", "Статистика"), menuTab("settings", "Настройки"), menuTab("admin", "Админ"));
  const close = el<HTMLButtonElement>("button", "qrp-admin__leave", "Закрыть");
  close.type = "button";
  close.addEventListener("click", () => void post("close"));
  bar.append(brand, tabs, close);
  return bar;
}

function paint() {
  if (!panel) {
    root.replaceChildren();
    return;
  }
  const view = panel;
  const framing = selected === "characters" && (catalogKind !== "" || editorStand);
  const frame = el("div", `qrp-admin${framing ? " is-booth" : ""}`);
  const side = el("aside", "qrp-admin__side");
  const nav = el("nav", "qrp-admin__nav");
  nav.setAttribute("aria-label", "Модули");
  for (const module of modules) {
    const button = el<HTMLButtonElement>("button", `qrp-admin__mod${module.id === selected ? " is-on" : ""}`);
    button.type = "button";
    button.setAttribute("aria-pressed", String(module.id === selected));
    button.append(el("strong", "", module.name), el("small", "", statusOf(module.id)));
    button.addEventListener("click", () => {
      if (editorStand && module.id !== "characters") void post("editor-stop");
      if (module.id !== "characters") editorStand = false;
      selected = module.id;
      paint();
    });
    nav.append(button);
  }
  side.append(nav);
  const main = el("main", "qrp-admin__main");
  const module = modules.find((item) => item.id === selected) ?? modules[0];
  const head = el("header", "qrp-admin__head");
  const titles = el("div");
  titles.append(el("h1", "", module.name), el("p", "", module.summary));
  head.classList.toggle("is-wide", module.id === "items" || module.id === "vehicles" || module.id === "interiors" || catalogKind !== "" || editorStand);
  head.append(titles);
  if (!module.locked && (module.id === "news" || module.id === "radio")) {
    const on = module.id === "news" ? view.news.enabled : view.radio.enabled;
    head.append(toggle(on, module.name, (next) => {
      void post(module.id, { enabled: next }).then(apply);
    }));
  } else {
    head.append(el("span", "qrp-status qrp-status--ok", "Всегда включён"));
  }
  main.append(head, settings());
  frame.append(shellHeader(), side, main);
  root.replaceChildren(frame);
}

window.addEventListener("message", (event) => {
  const data = event.data as { type?: string; panel?: unknown } | null;
  if (!data || data.type === "hide") {
    panel = null;
    catalogKind = "";
    editorStand = false;
    paint();
    return;
  }
  if (data.type !== "panel") return;
  const next = readPanel(data.panel);
  if (!next) return;
  panel = next;
  paint();
});

window.addEventListener("keydown", (event) => {
  if (!panel) return;
  if (event.key !== "F9" && event.key !== "Escape") return;
  event.preventDefault();
  void post("close");
});
