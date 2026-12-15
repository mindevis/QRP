declare function RegisterCommand(name: string, handler: () => void, restricted: boolean): void;
declare function RegisterKeyMapping(command: string, description: string, device: string, key: string): void;
declare function RegisterNuiCallback(name: string, callback: (data: unknown, respond: (result: unknown) => void) => void): void;
declare function on(event: string, callback: (...args: unknown[]) => void): void;
declare function onNet(event: string, callback: (...args: unknown[]) => void): void;
declare function emit(event: string, ...args: unknown[]): void;
declare function emitNet(event: string, payload?: unknown): void;
declare function SendNuiMessage(message: string): void;
declare function SetNuiFocus(hasFocus: boolean, hasCursor: boolean): void;

let shown = false;
let busy = false;
let pending: ((value: unknown) => void) | null = null;
const waiting: Array<() => void> = [];

function show(payload: unknown) {
  SendNuiMessage(JSON.stringify(payload));
}

function close() {
  shown = false;
  SetNuiFocus(false, false);
  emit("qrp-admin:shown", false);
  emit("qrp-characters:hair-stop");
  emit("qrp-characters:editor-stop");
  show({ type: "hide" });
}

function nextAsk() {
  const start = waiting.shift();
  if (start) start();
}

function ask(event: string, payload?: unknown, wait = 8000) {
  return new Promise<unknown>((resolve) => {
    const start = () => {
      const timer = setTimeout(() => {
        if (pending === finish) pending = null;
        nextAsk();
        resolve(null);
      }, wait);
      const finish = (value: unknown) => {
        clearTimeout(timer);
        if (pending === finish) pending = null;
        nextAsk();
        resolve(value);
      };
      pending = finish;
      if (payload === undefined) emitNet(event);
      else emitNet(event, payload);
    };
    if (pending) waiting.push(start);
    else start();
  });
}

onNet("qrp-admin:result", (payload: unknown) => {
  pending?.(payload);
});

onNet("qrp-admin:shot", (payload: unknown) => {
  if (!shown) return;
  show({ type: "hair-shot", shot: payload });
});

onNet("qrp-admin:panel", (payload: unknown) => {
  if (!payload || typeof payload !== "object") return;
  shown = true;
  emit("qrp-admin:shown", true);
  SetNuiFocus(true, true);
  show({ type: "panel", panel: payload });
});

let menuShown = false;

on("qrp-characters:editing", (value: unknown) => {
  busy = value === true;
});

on("qrp-menu:shown", (value: unknown) => {
  menuShown = value === true;
});

on("qrp:ui-bias", (value: unknown) => {
  show({ type: "qrp:scale", bias: value });
});

function press() {
  if (busy || menuShown) return;
  if (shown) close();
  else emitNet("qrp-admin:open");
}

RegisterCommand("+qrpAdmin", press, false);
RegisterCommand("-qrpAdmin", () => undefined, false);
RegisterKeyMapping("+qrpAdmin", "Админка qRP", "keyboard", "F9");

RegisterNuiCallback("ui-ready", (_data, respond) => {
  const read = (globalThis as { exports?: Record<string, Record<string, (() => unknown) | undefined> | undefined> }).exports?.["qrp-core"]?.uiBias;
  if (typeof read === "function") show({ type: "qrp:scale", bias: read() });
  respond({ ok: true });
});

RegisterNuiCallback("menu", (data, respond) => {
  const tab = data && typeof data === "object" ? (data as { tab?: unknown }).tab : "stats";
  close();
  emit("qrp-menu:open-tab", tab === "settings" ? "settings" : "stats");
  respond({ ok: true });
});

RegisterNuiCallback("close", (_data, respond) => {
  close();
  respond({ ok: true });
});

RegisterNuiCallback("news", (data, respond) => {
  const enabled = Boolean(data && typeof data === "object" && (data as { enabled?: unknown }).enabled);
  void ask("qrp-admin:news", enabled).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("radio", (data, respond) => {
  const enabled = Boolean(data && typeof data === "object" && (data as { enabled?: unknown }).enabled);
  void ask("qrp-admin:radio", enabled).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("volume", (data, respond) => {
  const value = data && typeof data === "object" ? (data as { volume?: unknown }).volume : null;
  void ask("qrp-admin:volume", value).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("slots", (data, respond) => {
  const value = data && typeof data === "object" ? (data as { slots?: unknown }).slots : null;
  void ask("qrp-admin:slots", value).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("edit", (_data, respond) => {
  close();
  emit("qrp-admin:edit-look");
  respond({ ok: true });
});

RegisterNuiCallback("vehicle", (data, respond) => {
  void ask("qrp-admin:vehicle", data).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("vehicle-spawn", (data, respond) => {
  void ask("qrp-admin:vehicle-spawn", data, 15000).then((result) => respond(result ?? { ok: false }));
});

RegisterNuiCallback("vehicle-take", (data, respond) => {
  const id = data && typeof data === "object" ? (data as { id?: unknown }).id : 0;
  void ask("qrp-admin:vehicle-take", { id }).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("item", (data, respond) => {
  const row = data && typeof data === "object" ? data as { id?: unknown; add?: unknown } : {};
  void ask("qrp-admin:item", { id: row.id, add: row.add === true }).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("interior", (data, respond) => {
  const id = data && typeof data === "object" ? (data as { id?: unknown }).id : "";
  void ask("qrp-admin:interior", id).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("editor-pose", (data, respond) => {
  const op = data && typeof data === "object" ? (data as { op?: unknown }).op : "";
  void ask("qrp-admin:editor-pose", data).then((row) => {
    if (op !== "save" && row) emit("qrp-characters:editor-stand", row);
    respond(row ?? { ok: false });
  });
});

RegisterNuiCallback("editor-aim", (data, respond) => {
  emit("qrp-characters:editor-aim", data);
  respond({ ok: true });
});

RegisterNuiCallback("editor-stop", (_data, respond) => {
  emit("qrp-characters:editor-stop");
  respond({ ok: true });
});

let hairWait: ((counts: unknown) => void) | null = null;

on("qrp-characters:hair-counts", (counts: unknown) => {
  const done = hairWait;
  hairWait = null;
  done?.(counts);
});

RegisterNuiCallback("hair-shots", (data, respond) => {
  void ask("qrp-admin:hair-shots", data).then((result) => respond(result ?? { ok: false }));
});

RegisterNuiCallback("hairs", (_data, respond) => {
  const timer = setTimeout(() => {
    hairWait = null;
    respond({ rows: [] });
  }, 8000);
  hairWait = (counts) => {
    clearTimeout(timer);
    void ask("qrp-admin:hairs", counts).then((book) => respond(book ?? { rows: [] }));
  };
  emit("qrp-characters:count-hairs");
});

RegisterNuiCallback("hair-show", (data, respond) => {
  const row = data && typeof data === "object" ? data as { kind?: unknown; sex?: unknown; drawable?: unknown } : {};
  emit("qrp-characters:hair-booth", row.kind, row.sex, row.drawable);
  respond({ ok: true });
});

RegisterNuiCallback("hair-stop", (_data, respond) => {
  emit("qrp-characters:hair-stop");
  respond({ ok: true });
});

RegisterNuiCallback("hair-look", (data, respond) => {
  emit("qrp-characters:hair-look", data);
  respond({ ok: true });
});

RegisterNuiCallback("hair-real", (data, respond) => {
  void ask("qrp-admin:hair-real", data, 28000).then((result) => {
    if (result && typeof result === "object" && (result as { ok?: unknown }).ok === true) emit("qrp-characters:hair-look", result);
    respond(result ?? { ok: false, error: "Внешность не получилась" });
  });
});

RegisterNuiCallback("hair-aim", (data, respond) => {
  const row = data && typeof data === "object" ? data as { action?: unknown; value?: unknown } : {};
  emit("qrp-characters:hair-aim", typeof row.action === "string" ? row.action : "", Number(row.value));
  respond({ ok: true });
});

RegisterNuiCallback("hair-spot", (data, respond) => {
  emit("qrp-characters:hair-spot", data);
  respond({ ok: true });
});

RegisterNuiCallback("hair-spots", (data, respond) => {
  void ask("qrp-admin:hair-spots", data).then((spots) => respond(spots ?? { spots: [] }));
});

RegisterNuiCallback("hair-image", (data, respond) => {
  const row = data && typeof data === "object" ? data as { sex?: unknown; drawable?: unknown; image?: unknown } : {};
  void ask("qrp-admin:hair-image", row).then((saved) => respond(saved ?? { ok: false }));
});

RegisterNuiCallback("hair-use", (data, respond) => {
  const row = data && typeof data === "object" ? data as { sex?: unknown; drawable?: unknown; added?: unknown; enabled?: unknown } : {};
  void ask("qrp-admin:hair-use", row).then((saved) => respond(saved ?? { ok: false }));
});

RegisterNuiCallback("ai-models", (data, respond) => {
  void ask("qrp-admin:ai-models", data, 24000).then((result) => respond(result ?? { ok: false, error: "Модели не ответили" }));
});

RegisterNuiCallback("ai-model", (data, respond) => {
  const model = data && typeof data === "object" ? (data as { model?: unknown }).model : "";
  void ask("qrp-admin:ai-model", model).then((panel) => respond(panel ?? { ok: false }));
});

RegisterNuiCallback("hair-name", (data, respond) => {
  void ask("qrp-admin:hair-name", data, 28000).then((saved) => respond(saved ?? { ok: false, error: "Название не получено" }));
});

RegisterNuiCallback("teleport", (data, respond) => {
  const id = data && typeof data === "object" ? (data as { id?: unknown }).id : "";
  close();
  emitNet("qrp-admin:teleport", id);
  respond({ ok: true });
});
