import type { Look } from "../../src/look";
import { mountEditor, useHairIcons } from "./editor";
import { mountSelect, type Locale, type Person } from "./select";

type Roster = { name: string; id: string; characters: Person[] };

const app = document.querySelector<HTMLElement>("#app");
if (!app) throw new Error("qrp-characters nui is missing its root");
const root = app;
let locale: Locale = "ru";

async function post(name: string, body: unknown) {
  const host = window as Window & { GetParentResourceName?: () => string };
  const target = host.GetParentResourceName?.() || "qrp-characters";
  try {
    const response = await fetch(`https://${target}/${name}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(body ?? {}),
    });
    if (!response.ok) return null;
    return await response.json() as { ok?: boolean; name?: string; id?: string; characters?: Person[] } & Record<string, unknown>;
  } catch {
    return null;
  }
}

function showSelect(roster: Roster) {
  root.replaceChildren();
  mountSelect(root, roster, locale, {
    onLocale: (next) => { locale = next; },
    onPlay: (id) => { void post("play", { id }); },
    onLeave: () => { void post("leave", {}); },
    onAdd: () => {
      void post("edit", {}).then((result) => {
        if (result?.ok) showEditor(roster, { hairs: result.hairs });
      });
    },
  });
}

function showEditor(roster: Roster, mode: { revise?: number; look?: Partial<Look> | null; hairs?: unknown; given?: string; family?: string; sexOpen?: boolean } = {}) {
  root.replaceChildren();
  useHairIcons(mode.hairs);
  mountEditor(root, { name: roster.name, id: roster.id, given: mode.given, family: mode.family }, {
    onBack: () => {
      void post("back", {}).then(() => {
        if (!mode.revise) showSelect(roster);
      });
    },
    onDone: async (saved) => {
      const { name, surname, ...look } = saved;
      if (mode.revise) {
        const result = await post("revise", { id: mode.revise, look, name, surname });
        return Boolean(result?.ok);
      }
      const result = await post("done", saved);
      if (!result?.ok || !Array.isArray(result.characters)) return false;
      showSelect({
        name: typeof result.name === "string" ? result.name : roster.name,
        id: typeof result.id === "string" ? result.id : roster.id,
        characters: result.characters,
      });
      return true;
    },
    onReal: (sex, prompt) => post("real", { sex, prompt }),
    onLook: async (look) => {
      const applied = await post("look", look);
      if (!applied || typeof applied.hair !== "number") return null;
      return applied as unknown as Look;
    },
  }, mode.look, mode.sexOpen !== false);
}

window.addEventListener("message", (event) => {
  const data = event.data as { type?: string; name?: string; given?: string; family?: string; id?: string; characters?: Person[]; characterId?: number; look?: Partial<Look> | null; hairs?: unknown; sexOpen?: boolean } | null;
  if (!data || data.type === "hide") {
    root.replaceChildren();
    return;
  }
  if (data.type === "revise" && Number.isInteger(data.characterId)) {
    showEditor(
      { name: data.name ?? "", id: data.id ?? "", characters: [] },
      { revise: data.characterId, look: data.look, hairs: data.hairs, given: data.given, family: data.family, sexOpen: data.sexOpen === true },
    );
    return;
  }
  if (data.type !== "select" || !Array.isArray(data.characters)) return;
  showSelect({ name: data.name ?? "", id: data.id ?? "", characters: data.characters });
});
