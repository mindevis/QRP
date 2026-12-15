type Character = { name: string; surname: string; level: number; cash: number; bank: number };
type View = { admin?: boolean; bias?: number; online?: number; character?: Character | null };
type Tab = "stats" | "settings" | "admin";

declare function GetParentResourceName(): string;

const root = document.querySelector<HTMLElement>("#app");
const money = new Intl.NumberFormat("ru-RU");

let view: View | null = null;
let tab: Tab = "stats";
let bias = 1;
let savedBias = 1;
let saveTimer = 0;

function clampBias(value: unknown) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1;
  return Math.round(Math.min(1.5, Math.max(0.75, number)) * 100) / 100;
}

function post(name: string, body?: unknown) {
  return fetch(`https://${GetParentResourceName()}/${name}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  }).then((response) => response.json()).catch(() => null);
}

function el<T extends HTMLElement>(tag: string, className: string, text?: string) {
  const node = document.createElement(tag) as T;
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function screenLine() {
  const width = window.innerWidth || 0;
  const height = window.innerHeight || 0;
  return width > 0 && height > 0 ? `Экран ${width}×${height}` : "";
}

function share(next: number) {
  bias = clampBias(next);
  window.postMessage({ type: "qrp:scale", bias }, "*");
}

function paint() {
  if (!root || !view) return;
  const shell = el("section", "qrp-menu");
  const pane = el("div", "qrp-menu__main");
  pane.append(tab === "settings" ? settings() : tab === "admin" ? admin() : stats());
  shell.append(head(), pane);
  root.replaceChildren(shell);
}

function head() {
  const column = el("header", "qrp-menu__head");
  const brand = el("div", "qrp-menu__brand");
  const logo = document.createElement("img");
  logo.src = "nui://qrp-core/nui/assets/qrp-logo.svg";
  logo.alt = "qRP";
  brand.append(logo, el("p", "", "Меню"));
  const tabs = el("nav", "qrp-menu__tabs");
  tabs.append(tabButton("stats", "Статистика", "Персонаж"), tabButton("settings", "Настройки", "Размер интерфейса"));
  if (view?.admin === true) tabs.append(tabButton("admin", "Админ", "Разделы сервера"));
  const close = el<HTMLButtonElement>("button", "qrp-menu__close", "Закрыть");
  close.type = "button";
  close.addEventListener("click", () => void post("close"));
  column.append(brand, tabs, close);
  return column;
}

function tabButton(id: Tab, label: string, hint: string) {
  const button = el<HTMLButtonElement>("button", "qrp-menu__tab");
  button.type = "button";
  button.setAttribute("role", "tab");
  button.setAttribute("aria-selected", tab === id ? "true" : "false");
  button.append(label, el("small", "", hint));
  button.addEventListener("click", () => {
    if (id === "admin") {
      void post("admin");
      return;
    }
    tab = id;
    paint();
  });
  return button;
}

function card(label: string, value: string, wide = false) {
  const node = el("div", wide ? "qrp-menu__card is-name" : "qrp-menu__card");
  node.append(el("span", "", label), el("strong", "", value));
  return node;
}

function stats() {
  const page = el("div", "qrp-menu__page");
  page.append(el("h2", "", "Статистика"));
  const character = view?.character;
  if (!character) {
    page.append(el("p", "qrp-menu__empty", "Персонаж ещё не выбран"));
    return page;
  }
  const grid = el("div", "qrp-menu__stats");
  const name = `${character.name} ${character.surname}`.trim();
  grid.append(
    card("Имя", name || "—", true),
    card("Уровень", String(character.level)),
    card("Наличные", `${money.format(character.cash)} $`),
    card("В банке", `${money.format(character.bank)} $`),
  );
  page.append(grid);
  return page;
}

function mark(input: HTMLInputElement) {
  const min = Number(input.min);
  const max = Number(input.max);
  const span = max - min;
  const portion = span === 0 ? 0 : ((Number(input.value) - min) / span) * 100;
  input.style.setProperty("--p", `${portion}%`);
}

function settings() {
  const page = el("div", "qrp-menu__settings");
  const meter = el("div", "qrp-menu__meter");
  const percent = el("b", "", `${Math.round(bias * 100)}%`);
  meter.append(el("span", "", "Размер интерфейса"), percent);
  const input = document.createElement("input");
  input.type = "range";
  input.min = "75";
  input.max = "150";
  input.step = "5";
  input.value = String(Math.round(bias * 100));
  input.setAttribute("aria-label", "Размер интерфейса");
  mark(input);
  input.addEventListener("input", () => {
    mark(input);
    const next = clampBias(Number(input.value) / 100);
    percent.textContent = `${Math.round(next * 100)}%`;
    note.textContent = caption(next);
    reset.disabled = next === 1;
    share(next);
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      const sent = bias;
      void post("scale", { bias: sent }).then((result) => {
        const saved = result && typeof result === "object" ? result as { ok?: unknown; bias?: unknown } : null;
        if (!saved || saved.ok === false) {
          share(savedBias);
          paint();
          return;
        }
        savedBias = clampBias(saved.bias);
        if (savedBias !== bias) {
          share(savedBias);
          paint();
        }
      });
    }, 250);
  });
  const note = el("p", "", caption(bias));
  const reset = el<HTMLButtonElement>("button", "qrp-menu__reset", "Как для этого экрана");
  reset.type = "button";
  reset.disabled = bias === 1;
  reset.addEventListener("click", () => {
    if (bias === 1) return;
    share(1);
    paint();
    void post("scale", { bias: 1 }).then((result) => {
      const saved = result && typeof result === "object" ? result as { ok?: unknown; bias?: unknown } : null;
      if (!saved || saved.ok === false) {
        share(savedBias);
        paint();
        return;
      }
      savedBias = clampBias(saved.bias);
    });
  });
  page.append(el("h2", "", "Настройки"), meter, input, note, el("p", "", screenLine()), reset);
  return page;
}

function caption(value: number) {
  if (value === 1) return "100% — размер, который помещается на этот экран. От него считаются все экраны qRP.";
  return `${Math.round(value * 100)}% от размера этого экрана.`;
}

function admin() {
  const page = el("div", "qrp-menu__admin");
  const online = Number(view?.online);
  page.append(
    el("h2", "", "Админ"),
    el("p", "", "Разделы сервера дополняют это меню: каталоги, модули и выдача."),
    card("Сейчас в игре", Number.isInteger(online) && online >= 0 ? String(online) : "—"),
  );
  const button = el<HTMLButtonElement>("button", "qrp-menu__go", "Серверные разделы");
  button.type = "button";
  button.addEventListener("click", () => void post("admin"));
  page.append(button);
  return page;
}

function show(next: View, nextTab?: string) {
  view = next;
  if (nextTab === "stats" || nextTab === "settings" || (nextTab === "admin" && next.admin === true)) tab = nextTab;
  const tabs: Tab[] = next.admin === true ? ["stats", "settings", "admin"] : ["stats", "settings"];
  if (!tabs.includes(tab)) tab = "stats";
  savedBias = clampBias(next.bias);
  share(savedBias);
  paint();
}

window.addEventListener("message", (event) => {
  const data = event.data as { type?: string; view?: View; bias?: unknown; tab?: string } | null;
  if (!data || !root) return;
  if (data.type === "qrp:scale") return;
  if (data.type === "hide") {
    view = null;
    root.replaceChildren();
    return;
  }
  if (data.type === "open" && data.view && typeof data.view === "object") show(data.view, data.tab);
});

window.addEventListener("keydown", (event) => {
  if (!view) return;
  if (event.key !== "Escape" && event.key !== "F1") return;
  event.preventDefault();
  void post("close");
});
