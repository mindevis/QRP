import { rememberHairIcon } from "../../../qrp-characters/nui/src/editor";
import { mountLook } from "../../../qrp-characters/nui/src/look-mount";
import { hiddenHair } from "../../../qrp-characters/src/hair-names";
import type { Look } from "../../../qrp-characters/src/look";
import { captureFrame } from "./capture";
import { iconTab, markIcon } from "./hair-icons";

export type HairRow = { kind: string; sex: number; drawable: number; name: string; ai: boolean; added: boolean; enabled: boolean; image: string; shot: boolean };

const kinds = [
  ["hair", "Причёски"],
  ["brow", "Брови"],
  ["beard", "Бороды"],
  ["freckles", "Веснушки"],
] as const;

let kind = "hair";
let session = "";
let sex = 0;
let picked = 0;
let book: HairRow[] = [];
let asking = false;
let ideas: string[] = [];
let ideaPick = "";
let ideaFor = "";
let fault = "";
let lookNode: (HTMLElement & { setBoothSex?: (value: number) => void }) | null = null;
let lookHost: HTMLElement | null = null;
let lookGen = 0;
let aimNode: HTMLElement | null = null;
let held = false;
let pedZ = 0;
let roomX = 0;
let roomY = 0;
let roomZ = 0;
let aimX = 0;
let aimY = 0;
let aimH = 0;
let chosen = "";
let draft = "";
let spots: BoothSpot[] = [];
let shotsFor = "";
let shotListener: ((event: MessageEvent) => void) | null = null;

type BoothSpot = {
  id: string;
  name: string;
  x: number;
  y: number;
  z: number;
  h: number;
  roomX: number;
  roomY: number;
  roomZ: number;
};

function meters(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(5, Math.max(-5, Math.round(value * 100) / 100));
}

function turn(value: number) {
  let next = Math.round(value) % 360;
  if (next > 180) next -= 360;
  if (next < -180) next += 360;
  return next;
}

function readSpot(value: unknown): BoothSpot | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = typeof row.id === "string" ? row.id : "";
  const name = typeof row.name === "string" ? row.name : "";
  if (!/^[a-z0-9]{6,16}$/.test(id) || !name) return null;
  return {
    id,
    name,
    x: meters(Number(row.x)),
    y: meters(Number(row.y)),
    z: meters(Number(row.z)),
    h: turn(Number(row.h)),
    roomX: meters(Number(row.roomX)),
    roomY: meters(Number(row.roomY)),
    roomZ: meters(Number(row.roomZ)),
  };
}

function readSpots(value: unknown) {
  const rows = value && typeof value === "object" ? (value as { spots?: unknown }).spots : null;
  const list = Array.isArray(rows) ? rows.flatMap((item) => {
    const spot = readSpot(item);
    return spot ? [spot] : [];
  }) : [];
  list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
  return list;
}

const moves: Array<[string, string, string]> = [
  ["↺", "turn-left", "Повернуть влево"],
  ["↻", "turn-right", "Повернуть вправо"],
  ["←", "left", "Левее"],
  ["→", "right", "Правее"],
  ["↑", "up", "Выше"],
  ["↓", "down", "Ниже"],
  ["Ближе", "near", "Ближе"],
  ["Дальше", "far", "Дальше"],
];

function aiBadge() {
  const mark = el("span", "qrp-admin__ai", "AI");
  mark.setAttribute("aria-label", "Название от AI");
  return mark;
}

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function readRow(value: unknown): HairRow | null {
  if (!value || typeof value !== "object") return null;
  const row = value as { kind?: unknown; sex?: unknown; drawable?: unknown; name?: unknown; added?: unknown; enabled?: unknown; image?: unknown };
  const drawable = Number(row.drawable);
  const part = kinds.some((item) => item[0] === row.kind) ? String(row.kind) : "";
  if (!part || !Number.isInteger(drawable) || drawable < 0 || typeof row.name !== "string") return null;
  return {
    kind: part,
    sex: row.sex === 1 ? 1 : 0,
    drawable,
    name: row.name,
    ai: row.ai === true,
    added: row.added === true,
    enabled: row.enabled === true,
    image: typeof row.image === "string" ? row.image : "",
    shot: row.shot === true,
  };
}

export function readHairBook(value: unknown) {
  const rows = value && typeof value === "object" ? (value as { rows?: unknown }).rows : null;
  return Array.isArray(rows) ? rows.flatMap((item) => {
    const row = readRow(item);
    if (!row || (row.kind === "hair" && hiddenHair(row.sex, row.drawable))) return [];
    return [row];
  }) : [];
}

export function hairsForm(post: (name: string, body?: unknown) => Promise<unknown>, back: () => void, ready: () => boolean, onIcon?: (sex: number, image: string) => void, start = "hair") {
  if (!session) {
    session = kinds.some((item) => item[0] === start) ? start : "hair";
    kind = session;
    picked = 0;
  }
  const wrap = el("div", "qrp-admin__stack qrp-admin__hair-form");
  const backButton = el<HTMLButtonElement>("button");
  markIcon(backButton, "back", "Назад");
  const kindButtons = kinds.map(([id, label]) => {
    const button = el<HTMLButtonElement>("button");
    markIcon(button, id, label);
    button.dataset.kind = id;
    return button;
  });
  const male = el<HTMLButtonElement>("button");
  const female = el<HTMLButtonElement>("button");
  markIcon(male, "male", "Мужские");
  markIcon(female, "female", "Женские");
  const tools = el("div", "qrp-admin__tools");
  const sexTools = el("div", "qrp-admin__tools");
  tools.append(backButton, ...kindButtons);
  sexTools.append(male, female);
  const body = el("div", "qrp-admin__hair");
  wrap.append(tools, sexTools, body);

  const field = (label: string, value: number, apply: (next: number) => void) => {
    const box = el("label", "qrp-admin__aim-field", label);
    const input = document.createElement("input");
    input.type = "number";
    input.step = "0.01";
    input.min = "-5";
    input.max = "5";
    input.value = value.toFixed(2);
    input.addEventListener("change", () => {
      const next = meters(Number(input.value));
      input.value = next.toFixed(2);
      apply(next);
    });
    box.append(input);
    return box;
  };

  const forgetPick = () => {
    chosen = "";
    const pick = aimNode?.querySelector("select");
    if (pick instanceof HTMLSelectElement) pick.value = "";
  };

  const wearSpot = (spot: BoothSpot) => {
    chosen = spot.id;
    aimX = spot.x;
    aimY = spot.y;
    aimH = spot.h;
    pedZ = spot.z;
    roomX = spot.roomX;
    roomY = spot.roomY;
    roomZ = spot.roomZ;
    void post("hair-spot", spot);
  };

  const aimPad = () => {
    const pad = el("div", "qrp-admin__aim");
    const picks = el("div", "qrp-admin__aim-pick");
    const select = document.createElement("select");
    select.className = "qrp-admin__aim-select";
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = spots.length ? "Положение" : "Нет сохранённых";
    select.append(blank);
    for (const spot of spots) {
      const option = document.createElement("option");
      option.value = spot.id;
      option.textContent = spot.name;
      select.append(option);
    }
    select.value = spots.some((spot) => spot.id === chosen) ? chosen : "";
    select.addEventListener("change", () => {
      const spot = spots.find((item) => item.id === select.value);
      if (!spot) {
        chosen = "";
        return;
      }
      wearSpot(spot);
      paint();
    });
    const name = document.createElement("input");
    name.type = "text";
    name.maxLength = 24;
    name.placeholder = "Название";
    name.value = draft;
    name.addEventListener("input", () => { draft = name.value; });
    const save = el<HTMLButtonElement>("button");
    markIcon(save, "save", "Сохранить");
    save.addEventListener("click", () => {
      const title = draft.trim().replace(/\s+/g, " ");
      if (!title) return;
      const spot = { x: aimX, y: aimY, z: pedZ, h: aimH, roomX, roomY, roomZ };
      void post("hair-spots", { op: "save", name: title, spot }).then((value) => {
        spots = readSpots(value);
        const made = spots.find((item) => item.name === title);
        if (made) {
          chosen = made.id;
          draft = "";
        }
        paint();
      });
    });
    const drop = el<HTMLButtonElement>("button");
    markIcon(drop, "drop", "Удалить");
    drop.disabled = !spots.some((spot) => spot.id === chosen);
    drop.addEventListener("click", () => {
      if (!chosen) return;
      void post("hair-spots", { op: "drop", id: chosen }).then((value) => {
        spots = readSpots(value);
        chosen = "";
        paint();
      });
    });
    picks.append(select, name, save, drop);
    const freeze = el<HTMLButtonElement>("button", `qrp-admin__mark${held ? " is-on" : ""}`, held ? "Зафиксирован" : "Зафиксировать");
    freeze.type = "button";
    freeze.addEventListener("click", () => {
      held = !held;
      freeze.classList.toggle("is-on", held);
      freeze.textContent = held ? "Зафиксирован" : "Зафиксировать";
      void post("hair-aim", { action: "hold" });
    });
    const interior = el("div", "qrp-admin__aim-row");
    interior.append(
      field("X", roomX, (next) => { forgetPick(); roomX = next; void post("hair-aim", { action: "room-x", value: next }); }),
      field("Y", roomY, (next) => { forgetPick(); roomY = next; void post("hair-aim", { action: "room-y", value: next }); }),
      field("Z", roomZ, (next) => { forgetPick(); roomZ = next; void post("hair-aim", { action: "room-z", value: next }); }),
    );
    const character = el("div", "qrp-admin__aim-row");
    character.append(field("Высота", pedZ, (next) => { forgetPick(); pedZ = next; void post("hair-aim", { action: "ped-z", value: next }); }));
    const characterMoves = el("div", "qrp-admin__aim-row");
    const cameraMoves = el("div", "qrp-admin__aim-row");
    const group = (title: string, ...rows: HTMLElement[]) => {
      const box = el("section", "qrp-admin__aim-group");
      box.append(el("h3", "", title), ...rows);
      return box;
    };
    for (const [label, action, title] of moves) {
      const button = el<HTMLButtonElement>("button", "qrp-admin__mark", label);
      button.type = "button";
      button.title = title;
      button.setAttribute("aria-label", title);
      let timer = 0;
      const send = () => {
        if (action === "up") pedZ = meters(pedZ + 0.02);
        if (action === "down") pedZ = meters(pedZ - 0.02);
        if (action === "left") aimX = meters(aimX - 0.02);
        if (action === "right") aimX = meters(aimX + 0.02);
        if (action === "near") aimY = meters(aimY - 0.02);
        if (action === "far") aimY = meters(aimY + 0.02);
        if (action === "turn-left") aimH = turn(aimH - 5);
        if (action === "turn-right") aimH = turn(aimH + 5);
        if (action !== "hold") forgetPick();
        const height = character.querySelector("input");
        if (height && (action === "up" || action === "down")) height.value = pedZ.toFixed(2);
        void post("hair-aim", { action });
      };
      const stop = () => { window.clearInterval(timer); timer = 0; };
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        send();
        stop();
        timer = window.setInterval(send, 90);
      });
      button.addEventListener("pointerup", stop);
      button.addEventListener("pointerleave", stop);
      button.addEventListener("pointercancel", stop);
      (action === "near" || action === "far" ? cameraMoves : characterMoves).append(button);
    }
    pad.append(freeze, group("Пресеты", picks), group("Интерьер", interior), group("Персонаж", character, characterMoves), group("Камера", cameraMoves));
    return pad;
  };

  const shown = () => book.filter((row) => row.kind === kind && row.sex === sex);
  const current = () => shown().find((row) => row.drawable === picked) ?? shown()[0] ?? null;

  const show = (row: HairRow) => {
    const key = `${row.kind}:${row.sex}:${row.drawable}`;
    if (ideaFor !== key) {
      ideas = [];
      ideaPick = "";
      ideaFor = "";
    }
    picked = row.drawable;
    fault = "";
    void post("hair-show", { kind: row.kind, sex: row.sex, drawable: row.drawable });
    paint();
  };

  const applyRow = (value: unknown) => {
    const next = readRow(value);
    if (!next) {
      fault = value && typeof value === "object" && typeof (value as { error?: unknown }).error === "string"
        ? (value as { error: string }).error
        : "";
      asking = false;
      paint();
      return;
    }
    fault = "";
    const moved = Array.isArray((value as { moved?: unknown }).moved)
      ? (value as { moved: unknown[] }).moved.flatMap((item) => {
        const row = readRow(item);
        return row ? [row] : [];
      })
      : [];
    book = book.map((item) => {
      const shift = moved.find((row) => row.kind === item.kind && row.sex === item.sex && row.drawable === item.drawable);
      if (shift) return { ...item, name: shift.name, ai: false };
      if (item.kind !== next.kind || item.sex !== next.sex || item.drawable !== next.drawable) return item;
      const stock = next.kind === "hair" && next.drawable === 0;
      return { ...item, ...next, name: next.name || item.name, image: next.image || item.image, added: stock ? false : next.added, enabled: stock ? false : next.enabled };
    });
    if (next.kind === "hair" && next.drawable === 0) onIcon?.(next.sex, next.image);
    asking = false;
    paint();
  };

  const paint = () => {
    const previous = body.querySelector<HTMLElement>(".qrp-admin__goods");
    const kept = previous?.dataset.list === `${kind}:${sex}` ? previous.scrollTop : 0;
    for (const button of kindButtons) button.className = iconTab(button.dataset.kind === kind);
    male.className = iconTab(sex === 0);
    female.className = iconTab(sex === 1);
    body.replaceChildren();
    const list = el("div", "qrp-admin__goods");
    list.dataset.list = `${kind}:${sex}`;
    const rows = shown();
    if (!rows.length) list.append(el("p", "qrp-admin__empty", "Для этого пола нет вариантов."));
    const active = current();
    for (const row of rows) {
      const node = el<HTMLButtonElement>("button", `qrp-admin__good${active && active.drawable === row.drawable ? " is-on" : ""}`);
      node.type = "button";
      node.dataset.drawable = String(row.drawable);
      if (row.image) {
        const image = document.createElement("img");
        image.alt = "";
        image.src = row.image;
        node.append(image);
      } else node.append(el("span", "qrp-admin__blank", "без снимка"));
      const text = el("div");
      const heading = el("strong", "");
      heading.append(document.createTextNode(row.name));
      if (row.ai) heading.append(aiBadge());
      text.append(heading, el("span", "", row.added ? (row.enabled ? "На сервере, во внешности" : "На сервере") : "Только название"));
      node.append(text);
      node.addEventListener("click", () => show(row));
      list.append(node);
    }
    const stage = el("div", "qrp-admin__stage");
    const glass = el("div", "qrp-admin__booth-frame");
    const bar = el("div", "qrp-admin__tools");
    if (active) {
      const shot = el<HTMLButtonElement>("button", "qrp-admin__cam", "");
      shot.type = "button";
      shot.setAttribute("aria-label", "Создать изображение");
      shot.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 7l1.2-2h3.6L15 7h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h3zm3 2.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6zm0 1.6a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z"/></svg>`;
      shot.addEventListener("click", () => {
        void captureFrame(glass.getBoundingClientRect()).then((image) => {
          if (!image) {
            fault = "Снимок не получился, нажмите ещё раз.";
            paint();
            return;
          }
          book = book.map((item) => item.kind === active.kind && item.sex === active.sex && item.drawable === active.drawable ? { ...item, image, shot: true } : item);
          if (active.kind === "hair") {
            rememberHairIcon(active.sex, active.drawable, image);
            lookHost?.querySelectorAll<HTMLImageElement>(`[data-hair="${active.drawable}"] img`).forEach((node) => { node.src = image; });
            if (active.drawable === 0) onIcon?.(active.sex, image);
          }
          paint();
          void post("hair-image", { kind: active.kind, sex: active.sex, drawable: active.drawable, image }).then(applyRow);
        });
      });
      const stock = active.kind === "hair" && active.drawable === 0;
      const title = document.createElement("input");
      title.className = "qrp-admin__name";
      title.maxLength = 40;
      title.value = active.name;
      title.setAttribute("aria-label", "Название");
      title.addEventListener("keydown", (event) => {
        if (event.key === "Enter") title.blur();
      });
      title.addEventListener("change", () => {
        const next = title.value.trim();
        if (!next || next === active.name) {
          title.value = active.name;
          return;
        }
        ideas = [];
        ideaPick = "";
        void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "edit", name: next }).then(applyRow);
      });
      const nameRow = el("div", "qrp-admin__name-row");
      nameRow.append(title);
      if (active.ai) nameRow.append(aiBadge());
      const ask = el<HTMLButtonElement>("button");
      markIcon(ask, "ask", "Спросить AI");
      ask.disabled = asking || !ready() || !active.image;
      ask.addEventListener("click", () => {
        asking = true;
        fault = "";
        ideas = [];
        ideaPick = "";
        ideaFor = `${active.kind}:${active.sex}:${active.drawable}`;
        paint();
        void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "ideas" }).then((value) => {
          asking = false;
          const row = value && typeof value === "object" ? value as { ok?: unknown; names?: unknown; error?: unknown } : {};
          const names = Array.isArray(row.names) ? row.names.flatMap((item) => typeof item === "string" && item.trim() ? [item.trim()] : []) : [];
          const used = new Set(book.map((item) => item.name.trim().toLocaleLowerCase("ru")).filter(Boolean));
          ideas = names.filter((item) => !used.has(item.toLocaleLowerCase("ru")));
          ideaPick = ideas[0] ?? "";
          if (!ideas.length) fault = typeof row.error === "string" && row.error ? row.error : "Названия не получены";
          paint();
        });
      });
      nameRow.append(ask);
      const imageRow = el("div", "qrp-admin__name-row");
      imageRow.append(shot);
      if (active.image) {
        const drop = el<HTMLButtonElement>("button");
        markIcon(drop, "drop", "Удалить снимок");
        drop.addEventListener("click", () => {
          ideas = [];
          ideaPick = "";
          void post("hair-image", { kind: active.kind, sex: active.sex, drawable: active.drawable, image: "" }).then(applyRow);
        });
        imageRow.append(drop);
      }
      const headed = (label: string, row: HTMLElement) => {
        const section = el("section", "qrp-admin__stage-group");
        section.append(el("h3", "", label), row);
        return section;
      };
      if (ideaFor === `${active.kind}:${active.sex}:${active.drawable}` && ideas.length) {
        const sheet = el("div", "qrp-admin__ideas");
        sheet.append(el("h3", "", "Названия"));
        for (const name of ideas) {
          const choice = el<HTMLButtonElement>("button", `qrp-admin__idea${name === ideaPick ? " is-on" : ""}`, name);
          choice.type = "button";
          choice.addEventListener("click", () => {
            ideaPick = name;
            paint();
          });
          sheet.append(choice);
        }
        const addName = el<HTMLButtonElement>("button", "qrp-admin__enter", "Добавить");
        addName.type = "button";
        addName.disabled = !ideaPick;
        addName.addEventListener("click", () => {
          const name = ideaPick;
          ideas = [];
          ideaPick = "";
          void post("hair-name", { kind: active.kind, sex: active.sex, drawable: active.drawable, style: "pick", name }).then(applyRow);
        });
        sheet.append(addName);
        bar.append(sheet);
      }
      bar.append(headed("Название", nameRow), headed("Изображение", imageRow));
      if (!stock) {
        const useRow = el("div", "qrp-admin__name-row");
        const add = el<HTMLButtonElement>("button", "qrp-admin__mark", active.added ? "Удалить" : "Добавить");
        add.type = "button";
        add.addEventListener("click", () => {
          void post("hair-use", { kind: active.kind, sex: active.sex, drawable: active.drawable, added: !active.added, enabled: false }).then(applyRow);
        });
        const use = el<HTMLButtonElement>("button", `qrp-admin__mark${active.enabled ? " is-on" : ""}`, active.enabled ? "Во внешности" : "Внешность");
        use.type = "button";
        use.disabled = !active.added;
        use.addEventListener("click", () => {
          void post("hair-use", { kind: active.kind, sex: active.sex, drawable: active.drawable, added: true, enabled: !active.enabled }).then(applyRow);
        });
        useRow.append(add, use);
        bar.append(useRow);
      }
    }
    stage.append(glass, bar);
    if (active) {
      const stock = active.kind === "hair" && active.drawable === 0;
      aimNode = aimPad();
      stage.append(el("p", "qrp-admin__note", stock
        ? "Лысый уже есть во внешности. Снимок только обновляет иконку."
        : "Зафиксируйте позу, сдвиньте высоту и интерьер и вставьте голову в квадрат."));
    } else aimNode = null;
    if (lookHost) {
      for (const node of lookHost.querySelectorAll(".qrp-admin__aim")) {
        if (node.parentElement === lookHost) node.remove();
      }
      if (aimNode) lookHost.append(aimNode);
    }
    if (active?.image && !ready()) stage.append(el("p", "qrp-admin__note", "Сначала выберите модель в разделе ИИ."));
    if (fault) stage.append(el("p", "qrp-admin__note", fault));
    body.append(list, stage);
    if (kept) list.scrollTop = kept;
  };

  const takeShot = (value: unknown) => {
    if (!value || typeof value !== "object") return;
    const row = value as { kind?: unknown; sex?: unknown; drawable?: unknown; image?: unknown };
    const drawable = Number(row.drawable);
    const image = typeof row.image === "string" ? row.image : "";
    const part = kinds.some((item) => item[0] === row.kind) ? String(row.kind) : "";
    if (!part || !Number.isInteger(drawable) || !image.startsWith("data:image/")) return;
    const person = row.sex === 1 ? 1 : 0;
    let changed = false;
    book = book.map((item) => {
      if (item.kind !== part || item.sex !== person || item.drawable !== drawable || item.image === image) return item;
      changed = true;
      return { ...item, image };
    });
    if (!changed || part !== kind || person !== sex) return;
    const node = wrap.querySelector<HTMLButtonElement>(`.qrp-admin__goods [data-drawable="${drawable}"]`);
    if (!node) return;
    let imageNode = node.querySelector("img");
    if (!imageNode) {
      node.querySelector(".qrp-admin__blank")?.remove();
      imageNode = document.createElement("img");
      imageNode.alt = "";
      node.prepend(imageNode);
    }
    imageNode.src = image;
  };
  if (shotListener) window.removeEventListener("message", shotListener);
  shotListener = (event: MessageEvent) => {
    const data = event.data as { type?: string; shot?: unknown } | null;
    if (data?.type === "hair-shot") takeShot(data.shot);
  };
  window.addEventListener("message", shotListener);
  const loadShots = () => {
    const key = `${kind}:${sex}`;
    const missing = book.some((item) => item.kind === kind && item.sex === sex && item.shot && !item.image);
    if (!missing || shotsFor === key) return;
    shotsFor = key;
    void post("hair-shots", { kind, sex });
  };

  backButton.addEventListener("click", () => {
    session = "";
    lookGen += 1;
    lookHost?.remove();
    lookHost = null;
    lookNode = null;
    if (shotListener) window.removeEventListener("message", shotListener);
    shotListener = null;
    shotsFor = "";
    void post("hair-stop");
    back();
  });
  for (const button of kindButtons) {
    button.addEventListener("click", () => {
      kind = button.dataset.kind || "hair";
      picked = 0;
      const row = current();
      if (row) show(row);
      else paint();
      loadShots();
    });
  }
  const openLook = () => {
    const gen = lookGen;
    if (!lookHost || !lookNode) {
      lookHost = document.createElement("div");
      lookHost.className = "qrp-booth-side";
      lookNode = mountLook(lookHost, sex, (look: Look) => {
        void post("hair-look", {
          sex: look.sex,
          face: { father: look.father, mother: look.mother, shape: look.shape, eye: look.eyeColor, features: look.features },
        });
      });
    } else lookNode.setBoothSex?.(sex);
    if (aimNode && lookHost && aimNode.parentElement !== lookHost) lookHost.append(aimNode);
    const host = lookHost;
    queueMicrotask(() => {
      if (gen !== lookGen || !host) return;
      const app = document.getElementById("app");
      if (!app || host.isConnected) return;
      app.append(host);
    });
  };
  male.addEventListener("click", () => { sex = 0; picked = 0; const row = current(); if (row) show(row); else paint(); openLook(); loadShots(); });
  female.addEventListener("click", () => { sex = 1; picked = 0; const row = current(); if (row) show(row); else paint(); openLook(); loadShots(); });
  void post("hairs").then((value) => {
    book = readHairBook(value);
    shotsFor = "";
    const row = current();
    if (row) show(row);
    else paint();
    loadShots();
    return post("hair-spots", { op: "list" });
  }).then((value) => {
    spots = readSpots(value);
    if (spots[0]) wearSpot(spots[0]);
    else chosen = "";
    paint();
  });
  paint();
  openLook();
  return wrap;
}
