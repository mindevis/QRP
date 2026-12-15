export type GameVehicle = { model: string; name: string; kind: string };
export type VehicleColor = { id: number; hex: string };
export type IssuedVehicle = { id: number; model: string; name: string; body: number; extra: number; here: boolean };
export type VehicleState = { added: string[]; catalog: GameVehicle[]; colors: VehicleColor[]; issued: IssuedVehicle[] };

let kind = "";
let query = "";
let picked = "";
let primary = 111;
let secondary = 0;

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function readVehicles(value: unknown): VehicleState {
  const row = value && typeof value === "object" ? value as { added?: unknown; catalog?: unknown; colors?: unknown; issued?: unknown } : {};
  const added = Array.isArray(row.added) ? row.added.flatMap((model) => {
    const name = typeof model === "string" ? model.toLowerCase() : "";
    return /^[a-z0-9_]{2,32}$/.test(name) ? [name] : [];
  }) : [];
  const catalog = Array.isArray(row.catalog) ? row.catalog.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as { model?: unknown; name?: unknown; kind?: unknown };
    const model = typeof entry.model === "string" ? entry.model.toLowerCase() : "";
    if (!/^[a-z0-9_]{2,32}$/.test(model) || typeof entry.name !== "string") return [];
    return [{ model, name: entry.name, kind: typeof entry.kind === "string" ? entry.kind : "" }];
  }) : [];
  const colors = Array.isArray(row.colors) ? row.colors.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as { id?: unknown; hex?: unknown };
    const id = Number(entry.id);
    if (!Number.isInteger(id) || id < 0 || id > 159 || typeof entry.hex !== "string") return [];
    return [{ id, hex: entry.hex }];
  }) : [];
  const issued = Array.isArray(row.issued) ? row.issued.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as { id?: unknown; model?: unknown; name?: unknown; body?: unknown; extra?: unknown; here?: unknown };
    const id = Number(entry.id);
    const model = typeof entry.model === "string" ? entry.model.toLowerCase() : "";
    const body = Number(entry.body);
    const extra = Number(entry.extra);
    if (!Number.isInteger(id) || id <= 0 || !/^[a-z0-9_]{2,32}$/.test(model)) return [];
    if (!Number.isInteger(body) || body < 0 || body > 159 || !Number.isInteger(extra) || extra < 0 || extra > 159) return [];
    return [{ id, model, name: typeof entry.name === "string" ? entry.name : model, body, extra, here: entry.here === true || entry.here === 1 }];
  }) : [];
  return { added, catalog, colors, issued };
}

function shot(model: string, large = false) {
  const frame = el("div", large ? "qrp-admin__shot" : "qrp-admin__thumb");
  const image = document.createElement("img");
  image.alt = "";
  image.src = `nui://qrp-vehicles/nui/vehicles/${model}.webp`;
  image.addEventListener("error", () => image.remove());
  frame.append(image);
  return frame;
}

function swatches(colors: VehicleColor[], current: number, choose: (id: number) => void) {
  const box = el("div", "qrp-admin__swatches");
  for (const color of colors) {
    const button = el<HTMLButtonElement>("button", `qrp-admin__swatch${color.id === current ? " is-on" : ""}`);
    button.type = "button";
    button.style.background = color.hex;
    button.title = String(color.id);
    button.addEventListener("click", () => choose(color.id));
    box.append(button);
  }
  return box;
}

export function vehiclesForm(state: VehicleState, post: (name: string, body?: unknown) => Promise<unknown>, apply: (value: unknown) => void) {
  const added = new Set(state.added);
  const kinds = state.catalog.reduce<string[]>((list, row) => {
    if (row.kind && !list.includes(row.kind)) list.push(row.kind);
    return list;
  }, []);
  if (!kinds.includes(kind)) kind = kinds[0] || "";
  const wrap = el("div", "qrp-admin__stack");
  if (!state.catalog.length) {
    wrap.append(el("p", "qrp-admin__empty", "Каталог машин ещё не загружен."));
    return wrap;
  }
  const issued = el("div", "qrp-admin__issued");
  issued.append(el("h2", "", "Выданные"));
  if (!state.issued.length) issued.append(el("p", "qrp-admin__empty", "Пока ничего не выдано."));
  for (const row of state.issued) {
    const line = el("div", "qrp-admin__grant");
    const text = el("div");
    const body = state.colors.find((color) => color.id === row.body);
    const extra = state.colors.find((color) => color.id === row.extra);
    const paint = el("span", "qrp-admin__grant-paint");
    if (body) {
      const dot = el("i");
      dot.style.background = body.hex;
      paint.append(dot);
    }
    if (extra) {
      const dot = el("i");
      dot.style.background = extra.hex;
      paint.append(dot);
    }
    text.append(el("strong", "", row.name), el("span", "", row.here ? "В мире" : "Уже нет"), paint);
    const take = el<HTMLButtonElement>("button", "qrp-admin__mark", "Изъять");
    take.type = "button";
    take.addEventListener("click", () => {
      void post("vehicle-take", { id: row.id }).then(apply);
    });
    line.append(shot(row.model), text, take);
    issued.append(line);
  }
  const tabs = el("div", "qrp-admin__tools");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Название или модель";
  search.value = query;
  const list = el("div", "qrp-admin__goods");
  const detail = el("div", "qrp-admin__detail");
  const board = el("div", "qrp-admin__rides");
  board.append(list, detail);

  const paintDetail = (row: GameVehicle | undefined) => {
    detail.replaceChildren();
    if (!row) {
      detail.append(el("p", "qrp-admin__empty", "Выберите машину в каталоге."));
      return;
    }
    picked = row.model;
    const onServer = added.has(row.model);
    detail.append(shot(row.model, true), el("strong", "", row.name), el("span", "qrp-admin__note", `${row.kind} · ${row.model}`));
    const use = el<HTMLButtonElement>("button", "qrp-admin__mark", onServer ? "Удалить" : "Добавить");
    use.type = "button";
    use.addEventListener("click", () => {
      void post("vehicle", { model: row.model, add: !onServer }).then(apply);
    });
    detail.append(use);
    if (!onServer) {
      detail.append(el("p", "qrp-admin__note", "Сначала добавьте машину на сервер, потом её можно заспавнить себе."));
      return;
    }
    const body = el("div", "qrp-admin__stack");
    body.append(el("span", "qrp-admin__note", "Кузов"));
    body.append(swatches(state.colors, primary, (id) => { primary = id; paintDetail(row); }));
    const extra = el("div", "qrp-admin__stack");
    extra.append(el("span", "qrp-admin__note", "Дополнительный"));
    extra.append(swatches(state.colors, secondary, (id) => { secondary = id; paintDetail(row); }));
    const spawn = el<HTMLButtonElement>("button", "qrp-admin__enter", "Себе");
    spawn.type = "button";
    spawn.addEventListener("click", () => {
      void post("vehicle-spawn", { model: row.model, primary, secondary }).then(apply);
    });
    detail.append(body, extra, spawn);
  };

  const paintList = () => {
    const needle = query.trim().toLowerCase();
    list.replaceChildren();
    const shown = state.catalog.filter((row) => {
      if (row.kind !== kind) return false;
      if (!needle) return true;
      return row.name.toLowerCase().includes(needle) || row.model.includes(needle);
    });
    if (!shown.length) list.append(el("p", "qrp-admin__empty", "В этом классе ничего не нашлось."));
    const current = shown.find((row) => row.model === picked) ?? shown[0];
    for (const row of shown) {
      const button = el<HTMLButtonElement>("button", `qrp-admin__ride${current && current.model === row.model ? " is-on" : ""}`);
      button.type = "button";
      button.append(shot(row.model));
      const text = el("div");
      text.append(el("strong", "", row.name), el("span", "", added.has(row.model) ? "На сервере" : row.model));
      button.append(text);
      button.addEventListener("click", () => {
        picked = row.model;
        paintList();
      });
      list.append(button);
    }
    paintDetail(current);
  };

  for (const name of kinds) {
    const button = el<HTMLButtonElement>("button", `qrp-admin__mark${name === kind ? " is-on" : ""}`, name);
    button.type = "button";
    button.addEventListener("click", () => {
      kind = name;
      for (const tab of tabs.querySelectorAll("button")) tab.classList.toggle("is-on", tab.textContent === name);
      paintList();
    });
    tabs.append(button);
  }
  search.addEventListener("input", () => {
    query = search.value;
    paintList();
  });
  const find = el("div", "qrp-admin__tools");
  find.append(search);
  wrap.append(issued, tabs, find, board);
  paintList();
  return wrap;
}
