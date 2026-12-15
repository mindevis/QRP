export type RoomCard = { id: string; name: string; tab: string; place: string; open: boolean; image: string };
export type InteriorState = { editor: string; rooms: RoomCard[] };

const tabs = ["Дома", "Квартиры", "Магазины", "Службы", "Отдых", "Остальные"];

let pick = false;
let tab = "Дома";
let query = "";

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function placeholder() {
  return el("div", "qrp-admin__placeholder", "Нет изображения");
}

export function readRooms(value: unknown): InteriorState {
  const row = value && typeof value === "object" ? value as { editor?: unknown; rooms?: unknown } : {};
  const rooms = Array.isArray(row.rooms) ? row.rooms.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const room = item as { id?: unknown; name?: unknown; tab?: unknown; place?: unknown; open?: unknown; image?: unknown };
    if (typeof room.id !== "string" || typeof room.name !== "string") return [];
    return [{
      id: room.id,
      name: room.name,
      tab: typeof room.tab === "string" && room.tab ? room.tab : "Остальные",
      place: typeof room.place === "string" ? room.place : "",
      open: room.open !== false,
      image: typeof room.image === "string" ? room.image : "",
    }];
  }) : [];
  const editor = typeof row.editor === "string" && rooms.some((room) => room.id === row.editor) ? row.editor : (rooms[0]?.id ?? "michael");
  return { editor, rooms };
}

export function openInteriorPick() {
  pick = true;
}

export function interiorsForm(
  state: InteriorState,
  post: (name: string, body?: unknown) => Promise<unknown>,
  apply: (value: unknown) => void,
  backToCharacters: () => void,
) {
  const wrap = el("div", "qrp-admin__stack");
  const tools = el("div", "qrp-admin__tools");
  if (pick) {
    const back = el<HTMLButtonElement>("button", "qrp-admin__mark", "Назад");
    back.type = "button";
    back.addEventListener("click", () => { pick = false; backToCharacters(); });
    tools.append(back);
  }
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Название или район";
  search.value = query;
  tools.append(search);
  const tabRow = el("div", "qrp-admin__tabs");
  for (const name of tabs) {
    const button = el<HTMLButtonElement>("button", `qrp-admin__mark${name === tab ? " is-on" : ""}`, name);
    button.type = "button";
    button.addEventListener("click", () => { tab = name; paint(); });
    tabRow.append(button);
  }
  const grid = el("div", "qrp-admin__rooms");
  wrap.append(tools, tabRow, grid);

  const paint = () => {
    for (const button of tabRow.querySelectorAll("button")) {
      button.className = `qrp-admin__mark${button.textContent === tab ? " is-on" : ""}`;
    }
    const needle = query.trim().toLowerCase();
    const shown = state.rooms.filter((room) => {
      if (room.tab !== tab) return false;
      if (!needle) return true;
      return room.name.toLowerCase().includes(needle) || room.place.toLowerCase().includes(needle);
    });
    grid.replaceChildren();
    if (!shown.length) {
      grid.append(el("p", "qrp-admin__empty", "В этой вкладке ничего нет."));
      return;
    }
    for (const room of shown) {
      const card = el("article", `qrp-admin__room${room.id === state.editor ? " is-picked" : ""}`);
      const picture = room.image ? document.createElement("img") : placeholder();
      if (picture instanceof HTMLImageElement) {
        picture.src = `nui://qrp-interiors/nui/assets/${room.image}`;
        picture.alt = room.name;
      }
      const actions = el("div", "qrp-admin__room-actions");
      if (pick) {
        const choose = el<HTMLButtonElement>("button", "qrp-admin__enter", "Выбрать");
        choose.type = "button";
        choose.addEventListener("click", () => {
          pick = false;
          void post("interior", { id: room.id }).then((value) => {
            backToCharacters();
            apply(value);
          });
        });
        actions.append(choose);
      }
      const jump = el<HTMLButtonElement>("button", pick ? "qrp-admin__mark" : "qrp-admin__enter", "В интерьер");
      jump.type = "button";
      jump.addEventListener("click", () => { void post("teleport", { id: room.id }); });
      actions.append(jump);
      card.append(picture, el("strong", "", room.name), el("span", "", room.place || room.tab), actions);
      grid.append(card);
    }
  };

  search.addEventListener("input", () => { query = search.value; paint(); });
  paint();
  return wrap;
}
