declare function RegisterNuiCallback(name: string, callback: (data: unknown, respond: (result: unknown) => void) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emitNet(event: string, ...args: unknown[]): void;
declare function ShutdownLoadingScreenNui(): void;
declare function SendLoadingScreenMessage(message: string): void;
declare function GetCurrentResourceName(): string;
declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function emit(event: string, ...args: unknown[]): void;

const waiting = new Map<string, (payload: unknown) => void>();

function pushScale(value: unknown) {
  try {
    SendLoadingScreenMessage(JSON.stringify({ type: "qrp:scale", bias: value }));
  } catch {
    return;
  }
}

function storedBias() {
  const read = (globalThis as { exports?: Record<string, Record<string, (() => unknown) | undefined> | undefined> }).exports?.["qrp-core"]?.uiBias;
  return typeof read === "function" ? read() : 1;
}

on("qrp:ui-bias", (value: unknown) => {
  pushScale(value);
});

on("onClientResourceStart", (resourceName: unknown) => {
  if (resourceName !== GetCurrentResourceName()) return;
  pushScale(storedBias());
});

RegisterNuiCallback("ui-ready", (_data, respond) => {
  pushScale(storedBias());
  respond({ ok: true });
});

onNet("qrp-auth:loginResult", (payload: unknown) => {
  const done = waiting.get("login");
  waiting.delete("login");
  done?.(payload);
});

RegisterNuiCallback("login", (_data, respond) => {
  const timer = setTimeout(() => {
    waiting.delete("login");
    respond({ ok: false });
  }, 8000);
  waiting.set("login", (payload) => {
    clearTimeout(timer);
    respond(payload);
    if (payload && typeof payload === "object" && (payload as { ok?: unknown }).ok === true) {
      ShutdownLoadingScreenNui();
      emit("qrp-auth:entered");
    }
  });
  emitNet("qrp-auth:login");
});

RegisterNuiCallback("leave", (_data, respond) => {
  emitNet("qrp-auth:leave");
  respond({ ok: true });
});
