import { el } from "./dom";

const backIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14.7 5.3 8.0 12l6.7 6.7 1.4-1.4L10.8 12l5.3-5.3z"/></svg>`;
const randomIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 7h3.2l1.6 2.2L10.4 7H14l-2.2 3L14 13h-3.6l-1.6-2.2L7.2 13H4l2.2-3L4 7zm9.2 0H20v2h-4.2l1.5-2zm1.6 6H20v2h-3.6l-1.6-2zM7 16.2 4.8 19H8l1.4-1.8L7 16.2z"/></svg>`;
const aiIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2 13.4 8 18.2 9.4 13.4 10.8 12 15.6 10.6 10.8 5.8 9.4 10.6 8 12 3.2zm6.2 9.2.7 2.2 2.2.7-2.2.7-.7 2.2-.7-2.2-2.2-.7 2.2-.7.7-2.2zM6.4 14.2l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6z"/></svg>`;
const importIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3v9.2l2.8-2.8 1.4 1.4L12 15.9 7.8 10.8l1.4-1.4 2.8 2.8V3h0zM5 18h14v2H5v-2z"/></svg>`;

export function mountDock(parent: HTMLElement, hooks: {
  onBack: () => void;
  onCreate: (button: HTMLButtonElement) => void;
  onRandom: () => void;
  onPrompt: (text: string) => Promise<string>;
  onPreset: (text: string) => string;
}) {
  const dock = el("div", "qrp-editor__dock");
  const sheet = el("form", "qrp-editor__sheet");
  sheet.hidden = true;
  sheet.addEventListener("submit", (event) => event.preventDefault());
  const title = el("p", "qrp-editor__sheet-title", "Внешность с AI");
  const field = document.createElement("textarea");
  field.className = "qrp-editor__sheet-text";
  field.maxLength = 400;
  field.rows = 5;
  const actions = el("div", "qrp-editor__sheet-actions");
  const reset = el<HTMLButtonElement>("button", "qrp-editor__sheet-reset", "Сбросить");
  const apply = el<HTMLButtonElement>("button", "qrp-editor__sheet-apply", "Применить");
  reset.type = "button";
  apply.type = "button";
  actions.append(reset, apply);
  const note = el("p", "qrp-editor__sheet-note");
  note.hidden = true;
  sheet.append(title, field, note, actions);

  const bar = el("div", "qrp-editor__make");
  const back = el<HTMLButtonElement>("button", "qrp-editor__ico");
  back.type = "button";
  back.setAttribute("aria-label", "Назад");
  back.innerHTML = backIcon;
  const create = el<HTMLButtonElement>("button", "qrp-editor__create", "Создать");
  create.type = "button";
  const random = el<HTMLButtonElement>("button", "qrp-editor__ico");
  random.type = "button";
  random.setAttribute("aria-label", "Случайно");
  random.innerHTML = randomIcon;
  const ai = el<HTMLButtonElement>("button", "qrp-editor__ico");
  ai.type = "button";
  ai.setAttribute("aria-label", "AI");
  ai.innerHTML = aiIcon;
  const bring = el<HTMLButtonElement>("button", "qrp-editor__ico");
  bring.type = "button";
  bring.setAttribute("aria-label", "Импорт пресета");
  bring.innerHTML = importIcon;
  bar.append(back, create, random, ai, bring);
  dock.append(sheet, bar);
  parent.append(dock);

  let mode = "";
  const drafts = { ai: "", preset: "" };

  function show(next: "ai" | "preset") {
    if (mode === next && !sheet.hidden) {
      mode = "";
      sheet.hidden = true;
      ai.setAttribute("aria-pressed", "false");
      bring.setAttribute("aria-pressed", "false");
      return;
    }
    if (mode === "ai" || mode === "preset") drafts[mode] = field.value;
    mode = next;
    title.textContent = next === "ai" ? "Внешность с AI" : "Импорт пресета";
    field.placeholder = next === "ai" ? "Опишите персонажа" : "Вставьте пресет";
    field.value = drafts[next];
    note.hidden = true;
    sheet.hidden = false;
    ai.setAttribute("aria-pressed", String(next === "ai"));
    bring.setAttribute("aria-pressed", String(next === "preset"));
    field.focus();
  }

  back.addEventListener("click", () => hooks.onBack());
  create.addEventListener("click", () => hooks.onCreate(create));
  random.addEventListener("click", () => hooks.onRandom());
  ai.addEventListener("click", () => show("ai"));
  bring.addEventListener("click", () => show("preset"));
  reset.addEventListener("click", () => {
    field.value = "";
    if (mode === "ai" || mode === "preset") drafts[mode] = "";
    note.hidden = true;
  });
  apply.addEventListener("click", () => {
    const text = field.value.trim();
    if (mode === "ai") {
      if (!text) {
        note.textContent = "Опишите персонажа";
        note.hidden = false;
        return;
      }
      drafts.ai = field.value;
      note.hidden = true;
      apply.disabled = true;
      void hooks.onPrompt(text).then((error) => {
        apply.disabled = false;
        if (error) {
          note.textContent = error;
          note.hidden = false;
          return;
        }
        sheet.hidden = true;
        mode = "";
        ai.setAttribute("aria-pressed", "false");
      });
      return;
    }
    const error = hooks.onPreset(text);
    if (error) {
      note.textContent = error;
      note.hidden = false;
      return;
    }
    drafts.preset = "";
    field.value = "";
    note.hidden = true;
    sheet.hidden = true;
    mode = "";
    bring.setAttribute("aria-pressed", "false");
  });
  dock.addEventListener("click", (event) => event.stopPropagation());
}
