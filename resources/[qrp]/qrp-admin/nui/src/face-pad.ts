import { blankFace, fatherIds, fathers, features, motherIds, mothers, readFace, type FaceTune } from "../../../qrp-characters/src/face.ts";

const saved: Record<0 | 1, FaceTune> = { 0: blankFace(), 1: blankFace() };
const host = window as Window & { GetParentResourceName?: () => string };
const asset = typeof host.GetParentResourceName === "function" ? "nui://qrp-characters/nui/assets" : "/qrp/qrp-characters/nui/assets";
const parts = [["man", "Отец"], ["woman", "Мать"], ["nose", "Нос"], ["brow", "Брови"], ["cheeks", "Скулы"], ["eye", "Глаза"], ["lips", "Губы"], ["jaw", "Челюсть"], ["chin", "Подбородок"], ["neck", "Шея"]] as const;
const slices = [[0, 6], [6, 8], [8, 11], [11, 12], [12, 13], [13, 15], [15, 19], [19, 20]] as const;
let section = 0;

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

export function writeFaces(male: unknown, female: unknown) {
  const nextMale = readFace(male);
  const nextFemale = readFace(female);
  if (nextMale) saved[0] = nextMale;
  if (nextFemale) saved[1] = nextFemale;
  return Boolean(nextMale && nextFemale);
}

export function facePad(options: { sex: number; ready: boolean; busy: boolean; onLook: (sex: number, face: FaceTune) => void; onReal: () => void }) {
  const sex = options.sex === 1 ? 1 : 0;
  const panel = el("aside", "qrp-admin__face");
  const send = () => options.onLook(sex, saved[sex]);
  const slide = (label: string, value: number, min: number, max: number, apply: (next: number) => void) => {
    const field = el("div", "qrp-admin__face-slide");
    const input = document.createElement("input");
    input.type = "range";
    input.min = String(min);
    input.max = String(max);
    input.value = String(value);
    const badge = el("b", "", String(value));
    input.addEventListener("input", () => {
      const next = Number(input.value);
      badge.textContent = String(next);
      apply(next);
      send();
    });
    field.append(el("span", "", label), badge, input);
    return field;
  };
  const body = el("div", "qrp-admin__face-body");
  const drawBody = () => {
    const face = saved[sex];
    body.replaceChildren();
    if (section < 2) {
      body.append(slide("Схожесть", face.shape, 0, 100, (next) => { saved[sex] = { ...saved[sex], shape: next }; }));
      const names = section === 1 ? mothers : fathers;
      const ids = section === 1 ? motherIds : fatherIds;
      const key = section === 1 ? "mother" : "father";
      const kind = section === 1 ? "female" : "male";
      const grid = el("div", "qrp-admin__face-grid");
      names.forEach((name, index) => {
        const button = el<HTMLButtonElement>("button", "qrp-admin__face-shot");
        button.type = "button";
        button.setAttribute("aria-label", name);
        button.setAttribute("aria-pressed", String(ids[index] === face[key]));
        const image = document.createElement("img");
        image.alt = "";
        image.src = `${asset}/parents/${kind}_${index}.png`;
        button.append(image);
        button.addEventListener("click", () => {
          saved[sex] = { ...saved[sex], [key]: ids[index] };
          send();
          drawBody();
        });
        grid.append(button);
      });
      body.append(grid);
      return;
    }
    const [from, to] = slices[section - 2];
    for (let index = from; index < to; index += 1) {
      body.append(slide(features[index] ?? "", face.features[index] ?? 0, -100, 100, (next) => {
        const list = saved[sex].features.slice();
        list[index] = next;
        saved[sex] = { ...saved[sex], features: list };
      }));
    }
    if (parts[section]?.[0] === "eye") body.append(slide("Цвет глаз", face.eye, 0, 31, (next) => { saved[sex] = { ...saved[sex], eye: next }; }));
  };
  const rail = el("div", "qrp-admin__face-rail");
  parts.forEach(([name, label], index) => {
    const button = el<HTMLButtonElement>("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-pressed", String(section === index));
    const image = document.createElement("img");
    image.alt = "";
    image.src = `${asset}/${name}.svg`;
    button.append(image);
    button.addEventListener("click", () => {
      section = index;
      for (const node of rail.querySelectorAll("button")) node.setAttribute("aria-pressed", String(node === button));
      drawBody();
    });
    rail.append(button);
  });
  const split = el("div", "qrp-admin__face-split");
  split.append(rail, body);
  const real = el<HTMLButtonElement>("button", "qrp-admin__enter", options.busy ? "Подбираю…" : "Реалистичнее");
  real.type = "button";
  real.disabled = options.busy || !options.ready;
  real.addEventListener("click", () => options.onReal());
  const head = el("div", "qrp-admin__face-head");
  const copy = el("div");
  copy.append(el("h2", "", "Внешность"), el("p", "", "Родство и черты лица"));
  head.append(copy, real);
  panel.append(head, split);
  if (!options.ready) panel.append(el("p", "", "Сначала выберите модель в разделе ИИ."));
  drawBody();
  send();
  return panel;
}
