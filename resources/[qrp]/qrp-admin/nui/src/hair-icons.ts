const svg = (body: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;

const stroke = `fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"`;

function editorIcon(file: string) {
  const host = window as Window & { GetParentResourceName?: () => string };
  const base = typeof host.GetParentResourceName === "function"
    ? "nui://qrp-characters/nui/assets"
    : "/qrp/qrp-characters/nui/assets";
  return `<img src="${base}/${file}.svg" alt="">`;
}

const glyphs: Record<string, string> = {
  back: svg(`<path ${stroke} d="M15 5 8 12l7 7"/>`),
  hair: editorIcon("hair"),
  brow: editorIcon("brow"),
  beard: editorIcon("beard"),
  freckles: editorIcon("body"),
  male: svg(`<circle cx="9.6" cy="14.6" r="5.2" ${stroke}/><path ${stroke} d="m13.4 10.8 6-6M19.4 4.8h-4.6M19.4 4.8v4.6"/>`),
  female: svg(`<circle cx="12" cy="8.2" r="5.2" ${stroke}/><path ${stroke} d="M12 13.4V21M8.6 17.2h6.8"/>`),
  save: svg(`<path ${stroke} d="M6 4h9l3 3v13H6z"/><path ${stroke} d="M8 4v5h7M8 20v-6h8v6"/>`),
  drop: svg(`<path ${stroke} d="M5 7h14M9 7V5h6v2M8 7l1 13h6l1-13"/>`),
  ask: svg(`<path ${stroke} d="M12 3.2 13.5 8.4 18.8 10 13.5 11.6 12 16.8 10.5 11.6 5.2 10 10.5 8.4z"/>`),
};

export function markIcon(button: HTMLButtonElement, glyph: string, label: string) {
  button.type = "button";
  button.className = "qrp-admin__mark qrp-admin__icon";
  button.setAttribute("aria-label", label);
  button.innerHTML = glyphs[glyph] ?? "";
}

export function iconTab(on: boolean) {
  return `qrp-admin__mark qrp-admin__icon${on ? " is-on" : ""}`;
}
