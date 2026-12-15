export type AiState = { base: string; hasToken: boolean; model: string; ready: boolean };

let models: string[] = [];
let note = "";
let draftBase = "";
let draftToken = "";

function el<T extends HTMLElement = HTMLElement>(tag: string, className?: string, text?: string) {
  const node = document.createElement(tag) as T;
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function field(label: string, control: HTMLElement) {
  const wrap = el("label", "qrp-field");
  wrap.append(el("span", "", label), control);
  return wrap;
}

export function readAi(value: unknown): AiState {
  const row = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const base = typeof row.base === "string" ? row.base : "";
  const model = typeof row.model === "string" ? row.model : "";
  const hasToken = row.hasToken === true;
  return { base, hasToken, model, ready: row.ready === true && Boolean(base && hasToken && model) };
}

export function aiForm(view: AiState, post: (name: string, body?: unknown) => Promise<unknown>, apply: (value: unknown) => void) {
  const form = document.createElement("form");
  form.className = "qrp-admin__stack";
  form.autocomplete = "off";
  form.addEventListener("submit", (event) => event.preventDefault());
  const address = document.createElement("input");
  address.type = "url";
  address.name = "qrp-ai-base";
  address.placeholder = "https://api.openai.com/v1";
  address.value = draftBase || view.base;
  address.autocomplete = "off";
  const token = document.createElement("input");
  token.type = "password";
  token.name = "qrp-ai-token";
  token.placeholder = view.hasToken ? "Токен сохранён" : "Токен";
  token.value = draftToken;
  token.autocomplete = "off";
  address.addEventListener("input", () => { draftBase = address.value; });
  token.addEventListener("input", () => { draftToken = token.value; });
  const load = el<HTMLButtonElement>("button", "qrp-admin__enter", "Загрузить модели");
  load.type = "submit";
  form.addEventListener("submit", () => {
    draftBase = address.value;
    if (token.value) draftToken = token.value;
    note = "Загружаю модели…";
    load.disabled = true;
    void post("ai-models", { base: address.value, token: token.value }).then((result) => {
      const row = result && typeof result === "object" ? result as { ok?: unknown; models?: unknown; error?: unknown } : {};
      if (row.ok === true) {
        models = Array.isArray(row.models) ? row.models.filter((item) => typeof item === "string") : [];
        view.base = draftBase.trim();
        view.hasToken = true;
        draftToken = "";
        note = models.length ? "" : "Сервер не прислал модели";
      } else {
        models = [];
        note = typeof row.error === "string" ? row.error : "Модели не ответили";
      }
      apply(result);
    });
  });
  form.append(field("Адрес", address), field("Токен", token), load);
  if (note) form.append(el("p", "qrp-admin__note", note));
  if (view.model) form.append(el("p", "qrp-admin__note", `Выбрана модель ${view.model}`));
  if (models.length) {
    const list = el("div", "qrp-admin__models");
    for (const model of models) {
      const button = el<HTMLButtonElement>("button", `qrp-admin__mark${model === view.model ? " is-on" : ""}`, model);
      button.type = "button";
      button.addEventListener("click", () => {
        void post("ai-model", { model }).then(apply);
      });
      list.append(button);
    }
    form.append(list);
  }
  return form;
}
