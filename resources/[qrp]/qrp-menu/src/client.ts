import { readScreen } from "../../qrp-core/src/ui-scale";

declare function RegisterCommand(name: string, handler: () => void, restricted: boolean): void;
declare function RegisterKeyMapping(command: string, description: string, device: string, key: string): void;
declare function RegisterNuiCallback(name: string, callback: (data: unknown, respond: (result: unknown) => void) => void): void;
declare function GetActualScreenResolution(): [number, number] | void;
declare function GetCurrentResourceName(): string;
declare function SendNuiMessage(message: string): void;
declare function SetNuiFocus(hasFocus: boolean, hasCursor: boolean): void;
declare function emit(event: string, ...args: unknown[]): void;
declare function emitNet(event: string, payload?: unknown): void;
declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;

type ExportFn = (...args: unknown[]) => unknown;

const fx = globalThis as typeof globalThis & {
  exports?: Record<string, Record<string, ExportFn | undefined> | undefined>;
};

let open = false;
let startTab = "";
let opening = false;
let editing = false;
let adminOpen = false;
let pending: ((value: unknown) => void) | null = null;

function show(payload: unknown) {
  SendNuiMessage(JSON.stringify(payload));
}

function screen() {
  try {
    const value = GetActualScreenResolution();
    if (Array.isArray(value)) return readScreen(value[0], value[1]);
  } catch {
    return readScreen(0, 0);
  }
  return readScreen(0, 0);
}

function storedBias() {
  const read = fx.exports?.["qrp-core"]?.uiBias;
  return typeof read === "function" ? read() : 1;
}

function pushScale(value: unknown) {
  show({ type: "qrp:scale", bias: value });
}

function close() {
  open = false;
  SetNuiFocus(false, false);
  emit("qrp-menu:shown", false);
  show({ type: "hide" });
}

function ask(event: string, payload?: unknown) {
  return new Promise<unknown>((resolve) => {
    const timer = setTimeout(() => {
      if (pending === finish) pending = null;
      resolve(null);
    }, 8000);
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

async function openMenu() {
  if (open || opening || editing || adminOpen) return;
  opening = true;
  const view = await ask("qrp-menu:open");
  opening = false;
  if (editing || adminOpen || !view || typeof view !== "object") return;
  open = true;
  SetNuiFocus(true, true);
  emit("qrp-menu:shown", true);
  const tab = startTab;
  startTab = "";
  show({ type: "open", view, tab });
}

onNet("qrp-menu:result", (payload: unknown) => {
  pending?.(payload);
});

on("qrp:ui-bias", (value: unknown) => {
  pushScale(value);
});

on("qrp-characters:editing", (value: unknown) => {
  editing = value === true;
  if (editing) close();
});

on("qrp-menu:open-tab", (tab: unknown) => {
  startTab = tab === "settings" ? "settings" : "stats";
  if (!open) void openMenu();
});

on("qrp-admin:shown", (value: unknown) => {
  adminOpen = value === true;
  if (adminOpen) close();
});

on("onClientResourceStart", (resourceName: unknown) => {
  if (resourceName !== GetCurrentResourceName()) return;
  pushScale(storedBias());
});

function press() {
  if (editing || adminOpen) return;
  if (open) close();
  else void openMenu();
}

RegisterCommand("+qrpMenu", press, false);
RegisterCommand("-qrpMenu", () => undefined, false);
RegisterKeyMapping("+qrpMenu", "Меню персонажа", "keyboard", "F1");

RegisterNuiCallback("ui-ready", (_data, respond) => {
  pushScale(storedBias());
  respond({ ok: true });
});

RegisterNuiCallback("close", (_data, respond) => {
  close();
  respond({ ok: true });
});

RegisterNuiCallback("scale", (data, respond) => {
  const row = data && typeof data === "object" ? data as { bias?: unknown } : {};
  const size = screen();
  void ask("qrp-menu:bias", { bias: row.bias, width: size.width, height: size.height }).then((view) => {
    respond(view ?? { ok: false });
  });
});

RegisterNuiCallback("admin", (_data, respond) => {
  close();
  emitNet("qrp-admin:open");
  respond({ ok: true });
});
