import { qrpAdmin } from "./module";

declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emitNet(event: string, player: number, payload?: unknown): void;
declare function TriggerLatentClientEvent(event: string, player: number, bytesPerSecond: number, payload?: unknown): void;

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

async function askVehicles(method: string, ...args: unknown[]) {
  const fn = fx.exports["qrp-vehicles"]?.[method];
  if (typeof fn !== "function") throw new Error("qrp-vehicles is not ready");
  return fn(...args);
}

function reply(player: number, payload: unknown) {
  emitNet("qrp-admin:result", player, payload);
}

async function refresh(player: number) {
  reply(player, await askCore("getAdmin", player));
}

onNet("qrp-admin:open", () => {
  const player = playerSource();
  if (!player) return;
  void askCore("getAdmin", player)
    .then((panel) => { if (panel) emitNet("qrp-admin:panel", player, panel); })
    .catch(() => undefined);
});

onNet("qrp-admin:news", (enabled: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("setAdminSwitch", player, "qrp-news", enabled === true)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:radio", (enabled: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("setAdminSwitch", player, "qrp-radio", enabled === true)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:volume", (value: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("setAdminVolume", player, value)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:slots", (value: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("setAdminSlots", player, value)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:vehicle", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { model?: unknown; add?: unknown } : {};
  void askCore("setAdminVehicle", player, row.model, row.add === true)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:vehicle-spawn", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { model?: unknown; primary?: unknown; secondary?: unknown } : {};
  void askCore("spawnAdminVehicle", player, row.model, row.primary, row.secondary)
    .then(async (spot) => {
      if (!spot || typeof spot !== "object") {
        reply(player, { ok: false });
        return;
      }
      const ride = spot as { model?: unknown; primary?: unknown; secondary?: unknown };
      const made = await askVehicles("spawnFor", player, ride.model, ride.primary, ride.secondary);
      const spawned = made && typeof made === "object" ? made as { netId?: unknown; replaced?: unknown } : null;
      const netId = Number(spawned?.netId);
      if (!spawned || !Number.isInteger(netId) || netId < 0) {
        reply(player, { ok: false });
        return;
      }
      const replaced = Number(spawned.replaced);
      if (Number.isInteger(replaced) && replaced > 0) await askCore("takeIssuedVehicle", player, replaced);
      const id = await askCore("noteIssuedVehicle", player, ride.model, ride.primary, ride.secondary, netId);
      if (!id) {
        await askVehicles("takeIssued", netId, 0);
        reply(player, { ok: false });
        return;
      }
      await askVehicles("markIssued", netId, id);
      await refresh(player);
    })
    .catch(() => reply(player, { ok: false }));
});

onNet("qrp-admin:vehicle-take", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const id = payload && typeof payload === "object" ? (payload as { id?: unknown }).id : 0;
  void askCore("takeIssuedVehicle", player, id)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:item", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { id?: unknown; add?: unknown } : {};
  void askCore("setAdminItem", player, row.id, row.add === true)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:interior", (id: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("setEditorRoom", player, id)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:editor-pose", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const op = payload && typeof payload === "object" ? (payload as { op?: unknown }).op : "";
  if (op === "save") {
    void askCore("saveEditorPose", player, payload)
      .then((row) => reply(player, row ?? { ok: false }))
      .catch(() => reply(player, { ok: false }));
    return;
  }
  void askCore("editorRoom")
    .then((spot) => reply(player, spot))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:hairs", (counts: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("hairBook", player, counts)
    .then((book) => reply(player, book ?? { rows: [] }))
    .catch(() => reply(player, { rows: [] }));
});

const shotStreams = new Map<number, number>();

function sendShot(player: number, shot: unknown) {
  const image = shot && typeof shot === "object" ? (shot as { image?: unknown }).image : "";
  if (typeof image === "string" && image.length > 60000) TriggerLatentClientEvent("qrp-admin:shot", player, 400000, shot);
  else emitNet("qrp-admin:shot", player, shot);
}

onNet("qrp-admin:hair-shots", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { kind?: unknown; sex?: unknown } : {};
  const kind = typeof row.kind === "string" ? row.kind : "";
  const sex = row.sex === 1 ? 1 : 0;
  const token = (shotStreams.get(player) ?? 0) + 1;
  shotStreams.set(player, token);
  reply(player, { ok: true });
  const pull = (after: number) => {
    if (shotStreams.get(player) !== token) return;
    void askCore("nextHairShot", player, kind, sex, after)
      .then((shot) => {
        if (shotStreams.get(player) !== token || !shot || typeof shot !== "object") return;
        const drawable = Number((shot as { drawable?: unknown }).drawable);
        if (!Number.isInteger(drawable)) return;
        sendShot(player, shot);
        setTimeout(() => pull(drawable), 20);
      })
      .catch(() => undefined);
  };
  setTimeout(() => pull(-1), 20);
});

on("playerDropped", () => {
  const player = playerSource();
  if (player) shotStreams.delete(player);
});

onNet("qrp-admin:hair-real", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const image = payload && typeof payload === "object" ? (payload as { image?: unknown }).image : "";
  void askCore("askAiFace", player, image)
    .then((saved) => reply(player, saved ?? { ok: false, error: "Внешность не получилась" }))
    .catch(() => reply(player, { ok: false, error: "Внешность не получилась" }));
});

onNet("qrp-admin:hair-image", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { kind?: unknown; sex?: unknown; drawable?: unknown; image?: unknown } : {};
  void askCore("saveHairShot", player, row.kind, row.sex, row.drawable, row.image)
    .then((saved) => reply(player, saved))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:hair-use", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  const row = payload && typeof payload === "object" ? payload as { kind?: unknown; sex?: unknown; drawable?: unknown; added?: unknown; enabled?: unknown } : {};
  void askCore("saveHairUse", player, row.kind, row.sex, row.drawable, row.added === true, row.enabled === true)
    .then((saved) => reply(player, saved))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:ai-models", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("loadAiModels", player, payload)
    .then((result) => reply(player, result ?? { ok: false, error: "Модели не ответили" }))
    .catch(() => reply(player, { ok: false, error: "Модели не ответили" }));
});

onNet("qrp-admin:ai-model", (model: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("chooseAiModel", player, model)
    .then(() => refresh(player))
    .catch(() => reply(player, null));
});

onNet("qrp-admin:hair-spots", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("boothSpots", player, payload)
    .then((spots) => reply(player, spots ?? { spots: [] }))
    .catch(() => reply(player, { spots: [] }));
});

onNet("qrp-admin:hair-name", (payload: unknown) => {
  const player = playerSource();
  if (!player) return;
  void askCore("nameHair", player, payload)
    .then((saved) => reply(player, saved ?? { ok: false, error: "Название не получено" }))
    .catch(() => reply(player, { ok: false, error: "Название не получено" }));
});

onNet("qrp-admin:teleport", (id: unknown) => {
  const player = playerSource();
  if (!player) return;
  void Promise.resolve(askCore("teleportSpot", player, id))
    .then((spot) => { if (spot) emitNet("qrp-interiors:go", player, spot); })
    .catch(() => undefined);
});

fx.exports("canDisable", () => false);
fx.exports("isEnabled", () => true);
fx.exports("setEnabled", () => false);
fx.exports("getState", () => ({
  id: qrpAdmin.id,
  disableable: qrpAdmin.disableable,
  enabled: true,
}));
