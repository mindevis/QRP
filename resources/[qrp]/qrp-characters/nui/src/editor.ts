import { readFace } from "../../src/face";
import { agingCount, agingFromAge, blemishCount, blushCount, chestCount, complexionCount, freckleCount, lipstickCount, makeupCount, sunCount, type Look } from "../../src/look";
import { colors, facePads, faceSlices, faceSubs, fatherIds, fathers, features, motherIds, mothers, pages } from "./data";
import { draftLook, fresh, seedDraft } from "./draft";
import { mountDock } from "./dock";
import { el } from "./dom";
import { mountFacePad } from "./face-pad";
import { personCard, splitFivemName } from "./identity";

export type EditorSave = Look & { name: string; surname: string };

const here = (window as Window & { GetParentResourceName?: () => string }).GetParentResourceName?.() ?? "";
const asset = here === "qrp-admin" ? "nui://qrp-characters/nui/assets" : "assets";
type StyleKey = "eyeColor" | "freckles" | "aging" | "beard" | "makeup" | "blush" | "lipstick" | "blemishes" | "complexion" | "sun" | "chest";
type ColorKey = "hairColor" | "hairColor2" | "browColor" | "beardColor" | "makeupColor" | "blushColor" | "lipstickColor" | "chestColor";
const styleMax: Record<StyleKey, number> = { eyeColor: 32, freckles: freckleCount, aging: agingCount, beard: 22, makeup: makeupCount, blush: blushCount, lipstick: lipstickCount, blemishes: blemishCount, complexion: complexionCount, sun: sunCount, chest: chestCount };

type HairIcon = { sex: number; drawable: number; image: string };
let hairIcons: HairIcon[] = [];

export function rememberHairIcon(sex: number, drawable: number, image: string) {
  const person = sex === 1 ? 1 : 0;
  hairIcons = hairIcons.filter((row) => row.sex !== person || row.drawable !== drawable);
  if (image.startsWith("data:image/")) hairIcons.push({ sex: person, drawable, image });
}
export function useHairIcons(rows: unknown) {
  hairIcons = Array.isArray(rows) ? rows.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { kind?: unknown; sex?: unknown; drawable?: unknown; image?: unknown };
    const drawable = Number(row.drawable);
    if ((row.kind && row.kind !== "hair") || !Number.isInteger(drawable) || drawable < 0 || typeof row.image !== "string" || !row.image) return [];
    return [{ sex: row.sex === 1 ? 1 : 0, drawable, image: row.image }];
  }) : [];
}

function icon(src: string, label: string, attrs: Record<string, string>, pressed = false) {
  const node = el("button");
  node.type = "button";
  node.setAttribute("aria-label", label);
  node.setAttribute("aria-pressed", String(pressed));
  for (const [key, value] of Object.entries(attrs)) node.dataset[key] = value;
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  node.append(img);
  return node;
}

export function mountEditor(
  root: HTMLElement,
  identity: { name: string; id: string; given?: string; family?: string },
  hooks: { onBack: () => void; onDone: (saved: EditorSave) => Promise<boolean>; onLook: (look: Look) => Promise<Look | null>; onReal: (sex: number, prompt: string) => Promise<unknown> },
  initial?: Partial<Look> | null,
  sexOpen = true,
  lookOnly = false,
) {
  const state = fresh();
  const preset = identity.given != null ? { name: identity.given, surname: identity.family ?? "" } : splitFivemName(identity.name);
  state.name = preset.name;
  state.surname = preset.surname;
  if (initial) seedDraft(state, initial);
  let token = 0;
  const frame = el("div", "qrp-enter is-editor");
  const editor = el("div", `qrp-editor${lookOnly ? " is-booth" : ""}`);
  const aside = el("aside", "qrp-editor__data");
  if (lookOnly) frame.style.pointerEvents = "none";
  const sex = el("div", "qrp-editor__sex");
  sex.setAttribute("role", "group");
  sex.append(
    icon(`${asset}/female.svg`, "Мужской", { sex: "0" }, true),
    icon(`${asset}/male.svg`, "Женский", { sex: "1" }, false),
  );
  const sexRow = el("div", "qrp-editor__sexrow");
  sexRow.append(sex, el("p", "qrp-editor__hint", sexOpen ? "Выберите пол\nвашего персонажа" : "Пол выбран при создании"));
  if (!sexOpen) for (const button of sex.querySelectorAll("button")) button.disabled = true;
  if (!lookOnly) aside.append(sexRow, personCard(state));

  const tools = el("div", "qrp-editor__tools");
  const fault = el("p", "qrp-editor__fault");
  fault.hidden = true;
  fault.textContent = "Не удалось сохранить";
  tools.append(fault);
  const rail = el("nav", "qrp-editor__rail");
  rail.setAttribute("aria-label", "Разделы редактора");
  const pick = el("div", "qrp-editor__pick");
  const box = el("div", "qrp-editor__box");
  box.append(rail, pick);
  const custom = el("div", "qrp-editor__custom");
  custom.append(tools, box);
  editor.append(...(lookOnly ? [custom] : [aside, custom]));
  frame.append(editor);
  root.append(frame);

  const look = () => draftLook(state);

  function push() {
    const mark = ++token;
    void hooks.onLook(look()).then((applied) => {
      if (!applied || mark !== token) return;
    });
  }

  function hairList() {
    const extras = hairIcons.filter((row) => row.sex === state.sex && row.drawable > 0).map((row) => row.drawable);
    return [0, ...extras];
  }

  function hairSrc(drawable: number) {
    const custom = hairIcons.find((row) => row.sex === state.sex && row.drawable === drawable && row.image);
    if (custom) return custom.image;
    const folder = state.sex === 1 ? "female" : "male";
    const mark = state.sex === 1 ? "f" : "m";
    return `${asset}/hairs/${folder}/${mark}${drawable}.jpg`;
  }

  function step(label: string, key: "hair" | "top" | "pants" | "shoes" | StyleKey, prefix: string) {
    const row = el("div", "qrp-ed__step");
    const down = el("button", "", "−");
    down.type = "button";
    down.dataset.step = key;
    down.dataset.dir = "-1";
    const up = el("button", "", "+");
    up.type = "button";
    up.dataset.step = key;
    up.dataset.dir = "1";
    const value = el("span", "", `${prefix} ${state[key]}`);
    value.dataset.value = key;
    value.dataset.prefix = prefix;
    row.append(down, value, up);
    const named = el("div", "qrp-ed__line");
    named.append(el("p", "", label), row);
    return named;
  }

  function markRange(input: HTMLInputElement) {
    const min = Number(input.min);
    const max = Number(input.max);
    const span = max - min;
    const portion = span === 0 ? 0 : ((Number(input.value) - min) / span) * 100;
    input.style.setProperty("--p", `${portion}%`);
  }

  function range(key: string, value: number, min: number, max: number) {
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);
    input.dataset.key = key;
    markRange(input);
    return input;
  }

  function swatches(key: ColorKey) {
    const wrap = el("div", "qrp-ed__swatches");
    colors.forEach((color, index) => {
      const node = el("button");
      node.type = "button";
      node.dataset.swatch = key;
      node.dataset.i = String(index);
      node.style.background = color;
      node.setAttribute("aria-pressed", String(index === state[key]));
      node.setAttribute("aria-label", String(index));
      wrap.append(node);
    });
    return wrap;
  }

  function pair(left: string, leftKey: Exclude<ColorKey, "hairColor2">, right = "", rightKey?: "hairColor2") {
    const wrap = el("div", right && rightKey ? "qrp-ed__pair" : "qrp-ed__colors");
    const first = el("div");
    first.append(el("p", "", left), swatches(leftKey));
    wrap.append(first);
    if (right && rightKey) {
      const second = el("div");
      second.append(el("p", "", right), swatches(rightKey));
      wrap.append(second);
    }
    return wrap;
  }

  function iconGrid(folder: string, count: number, key: "brow" | "beard") {
    const grid = el("div", "qrp-ed__grid");
    for (let index = 0; index < count; index += 1) {
      const node = icon(`${asset}/${folder}/${index}.png`, String(index), { icon: key, i: String(index) }, state[key] === index);
      node.classList.add("qrp-ed__shot");
      grid.append(node);
    }
    return grid;
  }

  function paint(keep: boolean) {
    const previous = pick.querySelector(".qrp-ed__scroll");
    const top = previous instanceof HTMLElement ? previous.scrollTop : 0;
    rail.replaceChildren();
    pages.forEach(([name, label], index) => {
      rail.append(icon(`${asset}/${name}.svg`, label, { page: String(index) }, state.page === index));
    });
    for (const node of sex.querySelectorAll("button")) node.setAttribute("aria-pressed", String(node.dataset.sex === String(state.sex)));
    const ageNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(1) b");
    const weightNode = lookOnly ? null : aside.querySelector(".qrp-editor__stat:nth-child(2) b");
    if (ageNode) ageNode.textContent = String(state.age);
    if (weightNode) weightNode.textContent = `${state.weight} кг`;
    pick.replaceChildren(pageBody());
    const scroll = pick.querySelector(".qrp-ed__scroll");
    if (keep && scroll instanceof HTMLElement) scroll.scrollTop = top;
  }

  function clothes() {
    return el("div", "qrp-ed__scroll");
  }

  function pageBody() {
    if (state.page === 0) return parents();
    if (state.page === 1) return face();
    if (state.page === 2) return hair();
    if (state.page === 3) return body();
    return clothes();
  }

  function parents() {
    const split = el("div", "qrp-ed__split");
    const side = el("div", "qrp-ed__side is-ends");
    const mixes = el("div", "qrp-ed__mixes");
    const mix = (title: string, label: string, key: "shape" | "skin") => {
      const slide = el("div", "qrp-ed__vslide");
      const track = el("div", "qrp-ed__vtrack");
      const input = range(key, state[key], 0, 100);
      input.setAttribute("aria-label", label);
      track.append(input);
      slide.append(el("span", "", title), track);
      return slide;
    };
    mixes.append(mix("Схожесть", "На кого похож", "shape"), mix("Кожа", "Чей цвет кожи", "skin"));
    side.append(icon(`${asset}/man.svg`, "Отец", { item: "0" }, state.item === 0), icon(`${asset}/woman.svg`, "Мать", { item: "1" }, state.item === 1));
    const names = state.item === 1 ? mothers : fathers;
    const kind = state.item === 1 ? "female" : "male";
    const selected = state.item === 1 ? state.mother : state.father;
    const grid = el("div", "qrp-ed__grid");
    names.forEach((name, index) => {
      const node = icon(`${asset}/parents/${kind}_${index}.png`, name, { parent: String(index) }, index === selected);
      node.classList.add("qrp-ed__shot");
      grid.append(node);
    });
    const scroll = el("div", "qrp-ed__scroll");
    scroll.append(grid);
    const column = el("div", "qrp-ed__heritage");
    column.append(scroll, mixes);
    split.append(side, column);
    return split;
  }

  function face() {
    const split = sidePage(faceSubs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
    const [from, to] = faceSlices[state.sub] ?? [0, 6];
    const pad = facePads[state.sub] ?? null;
    const scroll = el("div", "qrp-ed__scroll");
    if (pad) scroll.append(mountFacePad(state.features, pad, push));
    for (let index = from; index < to; index += 1) {
      if (pad && (index === pad.x || index === pad.y)) continue;
      const line = el("label", "qrp-ed__slide");
      const value = el("b", "", String(state.features[index] ?? 0));
      value.dataset.feature = String(index);
      line.append(el("span", "", features[index] ?? ""), value, range(`feature-${index}`, state.features[index] ?? 0, -100, 100));
      scroll.append(line);
    }
    if (faceSubs[state.sub]?.[0] === "eye") scroll.append(step("Цвет глаз", "eyeColor", "Цвет"));
    split.append(scroll);
    return split;
  }

  function sidePage(buttons: HTMLButtonElement[]) {
    const split = el("div", "qrp-ed__split");
    const side = el("div", "qrp-ed__side");
    side.append(...buttons);
    split.append(side);
    return split;
  }

  function hair() {
    const female = state.sex === 1;
    const subs = female
      ? [["hair", "Волосы"], ["brow", "Брови"], ["eye", "Глаза"], ["blush", "Румяна"], ["make-up", "Помада"]] as const
      : [["hair", "Волосы"], ["brow", "Брови"], ["beard", "Борода"]] as const;
    const split = sidePage(subs.map(([name, label], index) => icon(`${asset}/${name}.svg`, label, { sub: String(index) }, state.sub === index)));
    const scroll = el("div", "qrp-ed__scroll");
    const tone = (label: string, style: "makeup" | "blush" | "lipstick", opacity: "makeupOpacity" | "blushOpacity" | "lipstickOpacity", color: "makeupColor" | "blushColor" | "lipstickColor") => {
      scroll.append(step(label, style, label), rangeLine("Интенсивность", opacity, state[opacity]), pair("Цвет", color));
    };
    if (state.sub === 0) {
      const grid = el("div", "qrp-ed__grid");
      hairList().forEach((id) => {
        const node = icon(hairSrc(id), id === 0 ? "Лысый" : String(id), { hair: String(id) }, state.hair === id);
        node.classList.add("qrp-ed__shot");
        grid.append(node);
      });
      scroll.append(grid, pair("Основной цвет", "hairColor", "Дополнительный цвет", "hairColor2"));
    } else if (state.sub === 1) {
      scroll.append(iconGrid("brows", 34, "brow"), rangeLine("Интенсивность", "browOpacity", state.browOpacity), pair("Цвет бровей", "browColor"));
    } else if (!female) {
      scroll.append(iconGrid("beards", 29, "beard"), rangeLine("Интенсивность", "beardOpacity", state.beardOpacity), pair("Цвет бороды", "beardColor"));
    } else if (state.sub === 2) tone("Глаза", "makeup", "makeupOpacity", "makeupColor");
    else if (state.sub === 3) tone("Румяна", "blush", "blushOpacity", "blushColor");
    else tone("Помада", "lipstick", "lipstickOpacity", "lipstickColor");
    split.append(scroll);
    return split;
  }

  function rangeLine(label: string, key: string, value: number) {
    const line = el("label", "qrp-ed__slide");
    line.append(el("span", "", label), el("b", "", String(value)), range(key, value, 0, 100));
    return line;
  }

  function body() {
    const scroll = el("div", "qrp-ed__scroll");
    const rows: [string, StyleKey, "blemishesOpacity" | "complexionOpacity" | "sunOpacity" | "frecklesOpacity" | "agingOpacity", string][] = [
      ["Прыщи", "blemishes", "blemishesOpacity", "Прозрачность"],
      ["Цвет лица", "complexion", "complexionOpacity", "Прозрачность"],
      ["Загар", "sun", "sunOpacity", "Прозрачность"],
      ["Веснушки", "freckles", "frecklesOpacity", "Прозрачность"],
      ["Старение", "aging", "agingOpacity", "Прозрачность старения"],
    ];
    for (const [label, style, opacity, fade] of rows) scroll.append(step(label, style, label), rangeLine(fade, opacity, state[opacity]));
    scroll.append(step("Волосы на груди", "chest", "Волосы на груди"), rangeLine("Интенсивность", "chestOpacity", state.chestOpacity), pair("Цвет", "chestColor"));
    return scroll;
  }

  function roll(key: StyleKey, dir: number) {
    const max = styleMax[key];
    state[key] = (state[key] + dir + max) % max;
  }

  editor.addEventListener("input", (event) => {
    const node = event.target;
    if (!(node instanceof HTMLInputElement) || !node.dataset.key) return;
    const key = node.dataset.key;
    const value = Number(node.value);
    if (node.type === "range") markRange(node);
    if (key.startsWith("feature-")) {
      const index = Number(key.slice(8));
      state.features[index] = value;
      const badge = node.parentElement?.querySelector("b");
      if (badge) badge.textContent = String(value);
    } else if (key === "shape" || key === "skin" || key.endsWith("Opacity")) {
      (state as Record<string, number>)[key] = value;
      const badge = node.parentElement?.querySelector("b");
      if (badge) badge.textContent = String(value);
    }
    push();
  });

  editor.addEventListener("click", (event) => {
    const node = (event.target as HTMLElement).closest("button");
    if (!node || node.disabled) return;
    if (node.dataset.stat === "age" || node.dataset.stat === "weight") {
      const dir = Number(node.dataset.dir) || 0;
      if (node.dataset.stat === "age") {
        state.age = Math.min(80, Math.max(18, state.age + dir));
        const preset = agingFromAge(state.age);
        state.aging = preset.aging;
        state.agingOpacity = preset.opacity;
      }
      else state.weight = Math.min(150, Math.max(45, state.weight + dir));
      paint(true);
      push();
      return;
    }
    const keep = node.dataset.page == null && node.dataset.sub == null && node.dataset.sex == null && node.dataset.item == null && node.dataset.act !== "random";
    if (node.dataset.page) state.page = Number(node.dataset.page);
    if (node.dataset.sub) state.sub = Number(node.dataset.sub);
    if (node.dataset.sex) {
      state.sex = Number(node.dataset.sex);
      if (!hairList().includes(state.hair)) state.hair = 0;
      if (state.sex === 0 && state.sub > 2) state.sub = 2;
    }
    if (node.dataset.item) state.item = Number(node.dataset.item);
    if (node.dataset.parent) {
      if (state.item === 1) state.mother = Number(node.dataset.parent);
      else state.father = Number(node.dataset.parent);
    }
    if (node.dataset.hair) state.hair = Number(node.dataset.hair);
    if (node.dataset.cloth) {
      const index = Number(node.dataset.i);
      const group = Number(node.dataset.cloth);
      if (group === 0) state.top = index;
      else if (group === 1) state.pants = index;
      else state.shoes = index;
    }
    const iconKey = node.dataset.icon;
    if (iconKey === "brow" || iconKey === "beard") state[iconKey] = Number(node.dataset.i);
    const swatch = node.dataset.swatch;
    if (swatch && !(swatch in styleMax) && (swatch.endsWith("Color") || swatch === "hairColor2")) (state as Record<string, number>)[swatch] = Number(node.dataset.i);
    const stepKey = node.dataset.step;
    if (stepKey && stepKey in styleMax) roll(stepKey as StyleKey, Number(node.dataset.dir));
    if (node.dataset.page) state.sub = 0;
    paint(keep);
    push();
  });

  function shuffle() {
    state.father = Math.floor(Math.random() * fathers.length);
    state.mother = Math.floor(Math.random() * mothers.length);
    state.shape = Math.floor(Math.random() * 101);
    state.skin = Math.floor(Math.random() * 101);
    state.hair = 0;
    state.hairColor = Math.floor(Math.random() * colors.length);
    state.hairColor2 = Math.floor(Math.random() * colors.length);
    state.brow = Math.floor(Math.random() * 34);
    if (state.sex === 1) {
      state.makeup = Math.floor(Math.random() * makeupCount);
      state.blush = Math.floor(Math.random() * blushCount);
      state.lipstick = Math.floor(Math.random() * lipstickCount);
      state.makeupColor = Math.floor(Math.random() * colors.length);
      state.blushColor = Math.floor(Math.random() * colors.length);
      state.lipstickColor = Math.floor(Math.random() * colors.length);
      state.makeupOpacity = 100;
      state.blushOpacity = 100;
      state.lipstickOpacity = 100;
    } else state.beard = Math.floor(Math.random() * 22);
    state.features = state.features.map(() => Math.floor(Math.random() * 201) - 100);
    paint(true);
    push();
  }

  function create(button: HTMLButtonElement) {
    const name = state.name.trim().replace(/\s+/g, " ");
    const surname = state.surname.trim().replace(/\s+/g, " ");
    state.name = name;
    state.surname = surname;
    if (!name) {
      fault.textContent = "Введите имя";
      fault.hidden = false;
      return;
    }
    button.disabled = true;
    fault.hidden = true;
    void hooks.onDone({ ...look(), name, surname }).then((ok) => {
      if (ok || !button.isConnected) return;
      button.disabled = false;
      fault.textContent = "Не удалось сохранить";
      fault.hidden = false;
    });
  }

  function wearPrompt(text: string) {
    return hooks.onReal(state.sex, text).then((value) => {
      const row = value && typeof value === "object" ? value as { ok?: unknown; error?: unknown; face?: unknown } : {};
      const face = row.ok === true ? readFace(row.face) : null;
      if (!face) return typeof row.error === "string" && row.error ? row.error : "Внешность не получилась";
      const father = fatherIds.indexOf(face.father);
      const mother = motherIds.indexOf(face.mother);
      if (father >= 0) state.father = father;
      if (mother >= 0) state.mother = mother;
      state.shape = face.shape;
      state.skin = face.shape;
      state.eyeColor = face.eye;
      state.features = face.features.slice();
      paint(true);
      push();
      return "";
    });
  }

  function wearPreset(text: string) {
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { return "Пресет не читается"; }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "Пресет не читается";
    const row = parsed as Partial<Look> & { name?: unknown; surname?: unknown };
    seedDraft(state, row);
    if (typeof row.name === "string") state.name = row.name.trim().slice(0, 40);
    if (typeof row.surname === "string") state.surname = row.surname.trim().slice(0, 40);
    if (!hairList().includes(state.hair)) state.hair = 0;
    const given = aside.querySelector<HTMLInputElement>("[aria-label='Имя']");
    const family = aside.querySelector<HTMLInputElement>("[aria-label='Фамилия']");
    if (given) given.value = state.name;
    if (family) family.value = state.surname;
    paint(true);
    push();
    return "";
  }

  if (!lookOnly) mountDock(editor, { onBack: () => hooks.onBack(), onCreate: create, onRandom: shuffle, onPrompt: wearPrompt, onPreset: wearPreset });
  else {
    const node = editor as HTMLElement & { setBoothSex?: (value: number) => void };
    node.setBoothSex = (value: number) => {
      const next = value === 1 ? 1 : 0;
      if (state.sex === next) return;
      state.sex = next;
      if (!hairList().includes(state.hair)) state.hair = 0;
      if (state.sex === 0 && state.sub > 2) state.sub = 2;
      paint(true);
      push();
    };
  }

  paint(false);
  push();
}
