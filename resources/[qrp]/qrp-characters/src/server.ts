import { qrpCharacters } from "./module";

declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emitNet(event: string, player: number, payload?: unknown): void;
declare function DropPlayer(player: string, reason: string): void;

const fx = globalThis as typeof globalThis & {
  exports: Record<string, Record<string, ((...args: unknown[]) => unknown) | undefined> | undefined> &
    ((name: string, fn: (...args: unknown[]) => unknown) => void);
};

function playerSource() {
  const value = (globalThis as { source?: number | string }).source;
  const player = Number(value);
  return Number.isInteger(player) && player > 0 ? player : 0;
}

async function askCore(method: string, ...args: unknown[]) {
  const fn = fx.exports["qrp-core"]?.[method];
  if (typeof fn !== "function") throw new Error("qrp-core is not ready");
  return fn(...args);
}

function reply(player: number, payload: unknown) {
  emitNet("qrp-characters:result", player, payload);
}

onNet("qrp-characters:list", () => {
  const player = playerSource();
  void askCore("getLogin", player)
    .then((login) => reply(player, login))
    .catch(() => reply(player, null));
});

onNet("qrp-characters:create", (look: unknown) => {
  const player = playerSource();
  void askCore("createCharacter", player, look)
    .then((character) => reply(player, character))
    .catch(() => reply(player, null));
});

onNet("qrp-characters:play", (id: unknown) => {
  const player = playerSource();
  void askCore("chooseCharacter", player, id)
    .then((character) => reply(player, character))
    .catch(() => reply(player, null));
});

onNet("qrp-characters:leave", () => {
  const player = playerSource();
  if (player) DropPlayer(String(player), "Вы вышли из qRP");
});

onNet("qrp-characters:real", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { sex?: unknown; prompt?: unknown } : { sex: payload };
  const prompt = typeof row.prompt === "string" ? row.prompt.trim().slice(0, 240) : "";
  void askCore("askAiSex", player, row.sex === 1 ? 1 : 0, prompt)
    .then((face) => reply(player, face ?? { ok: false, error: "Внешность не получилась" }))
    .catch(() => reply(player, { ok: false, error: "Внешность не получилась" }));
});

onNet("qrp-characters:enabled-hairs", () => {
  const player = playerSource();
  void askCore("enabledHairs")
    .then((rows) => reply(player, rows))
    .catch(() => reply(player, []));
});

onNet("qrp-characters:editor-room", () => {
  const player = playerSource();
  void askCore("editorRoom")
    .then((spot) => reply(player, spot))
    .catch(() => reply(player, { id: "michael" }));
});

function allowed(value: unknown) {
  return value === true || value === 1;
}

onNet("qrp-characters:revise", () => {
  const player = playerSource();
  void Promise.all([askCore("reviseCharacter", player), askCore("isAdmin", player)])
    .then(([character, admin]) => {
      if (!character || typeof character !== "object") {
        reply(player, null);
        return;
      }
      reply(player, { ...(character as object), sexOpen: allowed(admin) });
    })
    .catch(() => reply(player, null));
});

onNet("qrp-characters:update", (payload: unknown) => {
  const player = playerSource();
  const row = payload && typeof payload === "object" ? payload as { id?: unknown; look?: unknown; name?: unknown; surname?: unknown } : {};
  const look = row.look && typeof row.look === "object" ? { ...(row.look as object), name: row.name, surname: row.surname } : row.look;
  void (async () => {
    if (look && typeof look === "object" && !allowed(await askCore("isAdmin", player).catch(() => false))) {
      const login = await askCore("getLogin", player).catch(() => null);
      const characters = login && typeof login === "object" ? (login as { characters?: unknown }).characters : null;
      const found = Array.isArray(characters)
        ? characters.find((item) => item && typeof item === "object" && Number((item as { id?: unknown }).id) === Number(row.id))
        : null;
      const saved = found && typeof found === "object" ? (found as { look?: { sex?: unknown } }).look : null;
      if (saved?.sex === 0 || saved?.sex === 1) (look as { sex: number }).sex = saved.sex;
    }
    return askCore("updateCharacter", player, row.id, look);
  })()
    .then((character) => reply(player, character))
    .catch(() => reply(player, null));
});

onNet("qrp-characters:hair-sync", (counts: unknown) => {
  void askCore("syncHairCatalog", counts).catch(() => undefined);
});

fx.exports("canDisable", () => false);
fx.exports("isEnabled", () => true);
fx.exports("setEnabled", () => false);
fx.exports("getState", () => ({
  id: qrpCharacters.id,
  disableable: qrpCharacters.disableable,
  enabled: true,
}));
