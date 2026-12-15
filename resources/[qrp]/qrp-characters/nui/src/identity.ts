import { el } from "./dom";

export function splitFivemName(full: string) {
  const clean = full.trim().replace(/\s+/g, " ");
  const gap = clean.indexOf(" ");
  if (gap <= 0) return { name: clean.slice(0, 40), surname: "" };
  return { name: clean.slice(0, gap).slice(0, 40), surname: clean.slice(gap + 1).slice(0, 40) };
}

export function personCard(state: { name: string; surname: string }) {
  const who = el("div", "qrp-editor__who");
  const names = el("div", "qrp-editor__names");
  const field = (label: string, key: "name" | "surname") => {
    const box = el("label", "qrp-editor__field");
    const input = document.createElement("input");
    input.maxLength = 40;
    input.value = state[key];
    input.autocomplete = "off";
    input.setAttribute("aria-label", label);
    input.addEventListener("input", () => { state[key] = input.value; });
    box.append(el("span", "", label), input);
    return box;
  };
  const stat = (label: string, key: "age" | "weight") => {
    const box = el("div", "qrp-editor__stat");
    const down = el("button", "", "−");
    const up = el("button", "", "+");
    down.type = "button";
    up.type = "button";
    down.dataset.stat = key;
    up.dataset.stat = key;
    down.dataset.dir = "-1";
    up.dataset.dir = "1";
    down.setAttribute("aria-label", `${label}, меньше`);
    up.setAttribute("aria-label", `${label}, больше`);
    box.append(el("span", "", label), down, el("b", "", ""), up);
    return box;
  };
  const stats = el("div", "qrp-editor__stats");
  stats.append(stat("Возраст", "age"), stat("Вес", "weight"));
  names.append(field("Имя", "name"), field("Фамилия", "surname"));
  who.append(names, stats);
  return who;
}
