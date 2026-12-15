import { aimHairBooth, countHairs, placeHairSpot, showHairBooth, stopHairBooth, takeBoothLook } from "./booth";
import { readEditorPose } from "./editor-pose";
import { moveEditorStand, openEditorStand, stopEditorStand } from "./editor-stand";
import { applyLook } from "./look";
import { blackout, concealPed, enterCloset, fadeIn, holdPed, leaveCloset, readPose, releasePed, revealPed, seatInCloset, type Pose } from "./world";

declare function RegisterNuiCallback(name: string, callback: (data: unknown, respond: (result: unknown) => void) => void): void;
declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emit(event: string, ...args: unknown[]): void;
declare function emitNet(event: string, ...args: unknown[]): void;
declare function GetCurrentResourceName(): string;
declare function SendNuiMessage(message: string): void;
declare function SetNuiFocus(hasFocus: boolean, hasCursor: boolean): void;

type Person = { id: number; name: string; surname: string; level: number; cash: number; bank: number };
type Roster = { name: string; id: string; characters: Person[] };

let pending: ((value: unknown) => void) | null = null;
let open = false;
let editing = false;
let revise: number | null = null;
let baseline: unknown = null;
let confirming = false;
let lookEpoch = 0;
let lookChain: Promise<void> = Promise.resolve();
let home: Pose | null = null;
let roster: Roster = { name: "", id: "", characters: [] };

function paintLook(data: unknown, epoch: number) {
  const run = lookChain.then(async () => {
    if (epoch !== lookEpoch) return null;
    return applyLook(data);
  });
  lookChain = run.then(() => undefined, () => undefined);
  return run;
}

function person(value: unknown): Person | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const id = Number(row.id);
  if (!Number.isInteger(id) || id <= 0 || typeof row.name !== "string") return null;
  return {
    id,
    name: row.name.slice(0, 40),
    surname: typeof row.surname === "string" ? row.surname.slice(0, 40) : "",
    level: Number.isInteger(Number(row.level)) ? Number(row.level) : 1,
    cash: Number.isInteger(Number(row.cash)) ? Number(row.cash) : 0,
    bank: Number.isInteger(Number(row.bank)) ? Number(row.bank) : 0,
  };
}

function rosterFrom(value: unknown): Roster {
  const row = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const characters = Array.isArray(row.characters) ? row.characters.flatMap((item) => {
    const parsed = person(item);
    return parsed ? [parsed] : [];
  }) : [];
  return {
    name: typeof row.name === "string" ? row.name.slice(0, 64) : roster.name,
    id: typeof row.id === "string" ? row.id.replace(/\D/g, "").slice(0, 20) : roster.id,
    characters,
  };
}

function readSpot(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const row = value as { id?: unknown; x?: unknown; y?: unknown; z?: unknown; h?: unknown; ipl?: unknown; pose?: unknown };
  const id = typeof row.id === "string" ? row.id : "";
  const x = Number(row.x);
  const y = Number(row.y);
  const z = Number(row.z);
  if (!id || ![x, y, z].every(Number.isFinite)) return null;
  return { id, x, y, z, h: Number(row.h) || 0, ipl: typeof row.ipl === "string" ? row.ipl : "", pose: readEditorPose(row.pose) };
}

async function enterEditorRoom() {
  await enterCloset(readSpot(await ask("qrp-characters:editor-room")));
}

function ask(event: string, payload?: unknown, wait = 8000) {
  return new Promise<unknown>((resolve) => {
    const timer = setTimeout(() => {
      if (pending === finish) pending = null;
      resolve(null);
    }, wait);
    const finish = (value: unknown) => {
      clearTimeout(timer);
      if (pending === finish) pending = null;
      resolve(value);
    };
    pending = finish;
    if (payload === undefined) emitNet(event);
    else emitNet(event, payload);
  });
}

function show(payload: unknown) {
  SendNuiMessage(JSON.stringify(payload));
}

function pushScale(value: unknown) {
  show({ type: "qrp:scale", bias: value });
}

function disableAutoSpawn() {
  const fx = (globalThis as { exports?: { spawnmanager?: { setAutoSpawn?: (enabled: boolean) => void } } }).exports;
  fx?.spawnmanager?.setAutoSpawn?.(false);
}

function closeMenu() {
  open = false;
  editing = false;
  revise = null;
  baseline = null;
  confirming = false;
  emit("qrp-characters:editing", false);
  leaveCloset(home);
  SetNuiFocus(false, false);
  releasePed();
  fadeIn();
  show({ type: "hide" });
}

async function openMenu() {
  if (open) return;
  open = true;
  blackout();
  disableAutoSpawn();
  home = readPose();
  concealPed();
  emit("qrp-characters:editing", true);
  const listed = rosterFrom(await ask("qrp-characters:list"));
  if (!open) return;
  roster = listed;
  SetNuiFocus(true, true);
  show({ type: "select", ...roster });
}

onNet("qrp-characters:result", (payload: unknown) => {
  pending?.(payload);
});

on("onClientMapStart", () => {
  disableAutoSpawn();
});

on("qrp-auth:entered", () => {
  void openMenu();
});

on("playerSpawned", () => {
  if (!open) return;
  if (editing) {
    seatInCloset();
    revealPed();
    holdPed();
    return;
  }
  concealPed();
  blackout();
});

disableAutoSpawn();

RegisterNuiCallback("ui-ready", (_data, respond) => {
  const read = (globalThis as { exports?: Record<string, Record<string, (() => unknown) | undefined> | undefined> }).exports?.["qrp-core"]?.uiBias;
  if (typeof read === "function") pushScale(read());
  respond({ ok: true });
});

RegisterNuiCallback("edit", (_data, respond) => {
  void enterEditorRoom().then(async () => {
    editing = true;
    const hairs = await ask("qrp-characters:enabled-hairs");
    respond({ ok: true, hairs: Array.isArray(hairs) ? hairs : [] });
  });
});

function readRevise(value: unknown) {
  if (!value || typeof value !== "object") return null;
  const row = value as { characterId?: unknown; name?: unknown; given?: unknown; family?: unknown; id?: unknown; look?: unknown; sexOpen?: unknown };
  const characterId = Number(row.characterId);
  if (!Number.isInteger(characterId) || characterId <= 0) return null;
  return {
    characterId,
    name: typeof row.name === "string" ? row.name.slice(0, 64) : "",
    given: typeof row.given === "string" ? row.given.slice(0, 40) : "",
    family: typeof row.family === "string" ? row.family.slice(0, 40) : "",
    id: typeof row.id === "string" ? row.id.replace(/\D/g, "").slice(0, 20) : "",
    look: row.look && typeof row.look === "object" ? row.look : null,
    sexOpen: row.sexOpen === true || row.sexOpen === 1,
  };
}

async function openRevise() {
  if (open) return;
  open = true;
  emit("qrp-characters:editing", true);
  blackout();
  disableAutoSpawn();
  home = readPose();
  concealPed();
  const row = readRevise(await ask("qrp-characters:revise"));
  if (!open) return;
  if (!row) {
    closeMenu();
    return;
  }
  revise = row.characterId;
  baseline = row.look;
  lookEpoch += 1;
  SetNuiFocus(true, true);
  await enterEditorRoom();
  if (!open) return;
  editing = true;
  const hairs = await ask("qrp-characters:enabled-hairs");
  const sexOpen = row.sexOpen;
  show({ type: "revise", name: row.name, given: row.given, family: row.family, id: row.id, look: row.look, characterId: row.characterId, hairs: Array.isArray(hairs) ? hairs : [], sexOpen });
}

on("qrp-admin:edit-look", () => {
  void openRevise();
});

on("qrp-characters:count-hairs", () => {
  void countHairs().then((counts) => emit("qrp-characters:hair-counts", counts));
});

on("qrp-characters:hair-booth", (kind: unknown, sex: unknown, drawable: unknown) => {
  const part = kind === "brow" || kind === "beard" || kind === "freckles" ? kind : "hair";
  void showHairBooth(part, Number(sex) === 1 ? 1 : 0, Number(drawable) || 0);
});

on("qrp-characters:hair-stop", () => {
  stopHairBooth();
});

on("qrp-characters:hair-aim", (action: unknown, value: unknown) => {
  if (typeof action === "string") aimHairBooth(action, Number(value));
});

on("qrp-characters:hair-spot", (payload: unknown) => {
  placeHairSpot(payload);
});

on("qrp-characters:hair-look", (payload: unknown) => {
  takeBoothLook(payload);
});

RegisterNuiCallback("back", (_data, respond) => {
  if (revise) {
    if (confirming) {
      respond({ ok: false });
      return;
    }
    const saved = baseline;
    const epoch = ++lookEpoch;
    void (async () => {
      if (saved) await paintLook(saved, epoch);
      if (epoch !== lookEpoch) return;
      closeMenu();
      respond({ ok: true });
    })();
    return;
  }
  editing = false;
  blackout();
  leaveCloset(home);
  concealPed();
  respond({ ok: true });
});

RegisterNuiCallback("real", (data, respond) => {
  const row = data && typeof data === "object" ? data as { sex?: unknown; prompt?: unknown } : {};
  const prompt = typeof row.prompt === "string" ? row.prompt.trim().slice(0, 240) : "";
  void ask("qrp-characters:real", { sex: row.sex === 1 ? 1 : 0, prompt }, 28000).then((face) => respond(face ?? { ok: false, error: "Внешность не получилась" }));
});

RegisterNuiCallback("look", (data, respond) => {
  const epoch = lookEpoch;
  void paintLook(data, epoch).then((look) => respond(look ?? { ok: false }));
});

RegisterNuiCallback("done", (data, respond) => {
  void (async () => {
    const created = person(await ask("qrp-characters:create", data));
    if (!created) {
      respond({ ok: false });
      return;
    }
    editing = false;
    leaveCloset(home);
    holdPed();
    const listed = rosterFrom(await ask("qrp-characters:list"));
    roster = listed.characters.length ? listed : { ...roster, characters: [...roster.characters, created] };
    respond({ ok: true, ...roster });
  })();
});

RegisterNuiCallback("revise", (data, respond) => {
  const row = data && typeof data === "object" ? data as { id?: unknown; look?: unknown; name?: unknown; surname?: unknown } : {};
  confirming = true;
  const epoch = ++lookEpoch;
  void (async () => {
    const saved = await ask("qrp-characters:update", { id: row.id, look: row.look, name: row.name, surname: row.surname });
    const look = saved && typeof saved === "object" ? (saved as { look?: unknown }).look : null;
    if (!look || typeof look !== "object" || epoch !== lookEpoch) {
      confirming = false;
      respond({ ok: false });
      return;
    }
    await paintLook(look, epoch);
    if (epoch !== lookEpoch) {
      confirming = false;
      respond({ ok: false });
      return;
    }
    closeMenu();
    respond({ ok: true });
  })();
});

RegisterNuiCallback("play", (data, respond) => {
  const id = data && typeof data === "object" ? Number((data as { id?: unknown }).id) : 0;
  void (async () => {
    const payload = await ask("qrp-characters:play", id);
    const chosen = person(payload);
    if (!chosen) {
      respond({ ok: false });
      return;
    }
    const look = payload && typeof payload === "object" ? (payload as { look?: unknown }).look : null;
    if (look && typeof look === "object") {
      concealPed();
      await applyLook(look);
    }
    closeMenu();
    respond({ ok: true });
  })();
});

on("qrp-characters:editor-stand", (payload: unknown) => {
  openEditorStand(payload);
});

on("qrp-characters:editor-aim", (payload: unknown) => {
  moveEditorStand(payload);
});

on("qrp-characters:editor-stop", () => {
  stopEditorStand();
});

on("qrp:ui-bias", (value: unknown) => {
  pushScale(value);
});

on("onClientResourceStart", (resourceName: unknown) => {
  if (resourceName !== GetCurrentResourceName()) return;
  const read = (globalThis as { exports?: Record<string, Record<string, (() => unknown) | undefined> | undefined> }).exports?.["qrp-core"]?.uiBias;
  if (typeof read === "function") pushScale(read());
  void countHairs().then((counts) => emitNet("qrp-characters:hair-sync", counts));
});

RegisterNuiCallback("leave", (_data, respond) => {
  emitNet("qrp-characters:leave");
  closeMenu();
  respond({ ok: true });
});
