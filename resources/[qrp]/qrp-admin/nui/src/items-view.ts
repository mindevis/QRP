export type CatalogItem = { id: number; name: string; type: string };
export type ItemState = { registered: number[]; catalog: CatalogItem[] };

let catalogOpen = false;
let query = "";

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function readItems(value: unknown): ItemState {
  const row = value && typeof value === "object" ? value as { registered?: unknown; catalog?: unknown } : {};
  const registered = Array.isArray(row.registered) ? row.registered.flatMap((id) => {
    const number = Number(id);
    return Number.isInteger(number) && number > 0 ? [number] : [];
  }) : [];
  const catalog = Array.isArray(row.catalog) ? row.catalog.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as { id?: unknown; name?: unknown; type?: unknown };
    const id = Number(entry.id);
    if (!Number.isInteger(id) || id <= 0 || typeof entry.name !== "string") return [];
    return [{ id, name: entry.name, type: typeof entry.type === "string" ? entry.type : "" }];
  }) : [];
  return { registered, catalog };
}

function row(item: CatalogItem, action: HTMLButtonElement) {
  const node = el("div", "qrp-admin__good");
  const image = document.createElement("img");
  image.alt = "";
  image.src = `nui://qrp-items/nui/icons/Item_${item.id}.png`;
  image.addEventListener("error", () => image.remove(), { once: true });
  const text = el("div");
  text.append(el("strong", "", item.name), el("span", "", `${item.type} · ${item.id}`));
  node.append(image, text, action);
  return node;
}

export function itemsForm(state: ItemState, post: (name: string, body?: unknown) => Promise<unknown>, apply: (value: unknown) => void, repaint: () => void) {
  const known = new Set(state.registered);
  const byId = new Map(state.catalog.map((item) => [item.id, item]));
  if (!catalogOpen) {
    const open = el<HTMLButtonElement>("button", "qrp-admin__enter", "Каталог");
    open.type = "button";
    open.addEventListener("click", () => { catalogOpen = true; repaint(); });
    const list = el("div", "qrp-admin__goods");
    const picked = state.registered.map((id) => byId.get(id)).filter((item): item is CatalogItem => Boolean(item));
    if (!picked.length) list.append(el("p", "qrp-admin__empty", "На сервере нет добавленных предметов."));
    for (const item of picked) {
      const remove = el<HTMLButtonElement>("button", "qrp-admin__mark", "Удалить");
      remove.type = "button";
      remove.addEventListener("click", () => { void post("item", { id: item.id, add: false }).then(apply); });
      list.append(row(item, remove));
    }
    const wrap = el("div", "qrp-admin__stack");
    wrap.append(open, list);
    return wrap;
  }

  const back = el<HTMLButtonElement>("button", "qrp-admin__mark", "Назад");
  back.type = "button";
  back.addEventListener("click", () => { catalogOpen = false; repaint(); });
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Название или номер";
  search.value = query;
  const tools = el("div", "qrp-admin__tools");
  tools.append(back, search);
  const list = el("div", "qrp-admin__goods");
  const fill = () => {
    const needle = query.trim().toLowerCase();
    list.replaceChildren();
    const shown = state.catalog.filter((item) => {
      if (!needle) return true;
      return item.name.toLowerCase().includes(needle) || item.type.toLowerCase().includes(needle) || String(item.id).includes(needle);
    });
    if (!shown.length) {
      list.append(el("p", "qrp-admin__empty", "В каталоге ничего не найдено."));
      return;
    }
    for (const item of shown) {
      const on = known.has(item.id);
      const button = el<HTMLButtonElement>("button", `qrp-admin__mark${on ? " is-on" : ""}`, on ? "Добавлен" : "Добавить");
      button.type = "button";
      button.disabled = on;
      if (!on) button.addEventListener("click", () => { void post("item", { id: item.id, add: true }).then(apply); });
      list.append(row(item, button));
    }
  };
  search.addEventListener("input", () => { query = search.value; fill(); });
  fill();
  const wrap = el("div", "qrp-admin__stack");
  wrap.append(tools, list);
  return wrap;
}
