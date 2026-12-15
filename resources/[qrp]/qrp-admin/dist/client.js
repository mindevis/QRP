"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-admin/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-admin/src/client.ts"() {
      var shown = false;
      var busy = false;
      var pending = null;
      var waiting = [];
      function show(payload) {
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
      function ask(event, payload, wait = 8e3) {
        return new Promise((resolve) => {
          const start = () => {
            const timer = setTimeout(() => {
              if (pending === finish) pending = null;
              nextAsk();
              resolve(null);
            }, wait);
            const finish = (value) => {
              clearTimeout(timer);
              if (pending === finish) pending = null;
              nextAsk();
              resolve(value);
            };
            pending = finish;
            if (payload === void 0) emitNet(event);
            else emitNet(event, payload);
          };
          if (pending) waiting.push(start);
          else start();
        });
      }
      onNet("qrp-admin:result", (payload) => {
        pending?.(payload);
      });
      onNet("qrp-admin:shot", (payload) => {
        if (!shown) return;
        show({ type: "hair-shot", shot: payload });
      });
      onNet("qrp-admin:panel", (payload) => {
        if (!payload || typeof payload !== "object") return;
        shown = true;
        emit("qrp-admin:shown", true);
        SetNuiFocus(true, true);
        show({ type: "panel", panel: payload });
      });
      var menuShown = false;
      on("qrp-characters:editing", (value) => {
        busy = value === true;
      });
      on("qrp-menu:shown", (value) => {
        menuShown = value === true;
      });
      on("qrp:ui-bias", (value) => {
        show({ type: "qrp:scale", bias: value });
      });
      function press() {
        if (busy || menuShown) return;
        if (shown) close();
        else emitNet("qrp-admin:open");
      }
      RegisterCommand("+qrpAdmin", press, false);
      RegisterCommand("-qrpAdmin", () => void 0, false);
      RegisterKeyMapping("+qrpAdmin", "\u0410\u0434\u043C\u0438\u043D\u043A\u0430 qRP", "keyboard", "F9");
      RegisterNuiCallback("ui-ready", (_data, respond) => {
        const read = globalThis.exports?.["qrp-core"]?.uiBias;
        if (typeof read === "function") show({ type: "qrp:scale", bias: read() });
        respond({ ok: true });
      });
      RegisterNuiCallback("menu", (data, respond) => {
        const tab = data && typeof data === "object" ? data.tab : "stats";
        close();
        emit("qrp-menu:open-tab", tab === "settings" ? "settings" : "stats");
        respond({ ok: true });
      });
      RegisterNuiCallback("close", (_data, respond) => {
        close();
        respond({ ok: true });
      });
      RegisterNuiCallback("news", (data, respond) => {
        const enabled = Boolean(data && typeof data === "object" && data.enabled);
        void ask("qrp-admin:news", enabled).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("radio", (data, respond) => {
        const enabled = Boolean(data && typeof data === "object" && data.enabled);
        void ask("qrp-admin:radio", enabled).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("volume", (data, respond) => {
        const value = data && typeof data === "object" ? data.volume : null;
        void ask("qrp-admin:volume", value).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("slots", (data, respond) => {
        const value = data && typeof data === "object" ? data.slots : null;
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
        void ask("qrp-admin:vehicle-spawn", data, 15e3).then((result) => respond(result ?? { ok: false }));
      });
      RegisterNuiCallback("vehicle-take", (data, respond) => {
        const id = data && typeof data === "object" ? data.id : 0;
        void ask("qrp-admin:vehicle-take", { id }).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("item", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
        void ask("qrp-admin:item", { id: row.id, add: row.add === true }).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("interior", (data, respond) => {
        const id = data && typeof data === "object" ? data.id : "";
        void ask("qrp-admin:interior", id).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("editor-pose", (data, respond) => {
        const op = data && typeof data === "object" ? data.op : "";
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
      var hairWait = null;
      on("qrp-characters:hair-counts", (counts) => {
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
        }, 8e3);
        hairWait = (counts) => {
          clearTimeout(timer);
          void ask("qrp-admin:hairs", counts).then((book) => respond(book ?? { rows: [] }));
        };
        emit("qrp-characters:count-hairs");
      });
      RegisterNuiCallback("hair-show", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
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
        void ask("qrp-admin:hair-real", data, 28e3).then((result) => {
          if (result && typeof result === "object" && result.ok === true) emit("qrp-characters:hair-look", result);
          respond(result ?? { ok: false, error: "\u0412\u043D\u0435\u0448\u043D\u043E\u0441\u0442\u044C \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0438\u043B\u0430\u0441\u044C" });
        });
      });
      RegisterNuiCallback("hair-aim", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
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
        const row = data && typeof data === "object" ? data : {};
        void ask("qrp-admin:hair-image", row).then((saved) => respond(saved ?? { ok: false }));
      });
      RegisterNuiCallback("hair-use", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
        void ask("qrp-admin:hair-use", row).then((saved) => respond(saved ?? { ok: false }));
      });
      RegisterNuiCallback("ai-models", (data, respond) => {
        void ask("qrp-admin:ai-models", data, 24e3).then((result) => respond(result ?? { ok: false, error: "\u041C\u043E\u0434\u0435\u043B\u0438 \u043D\u0435 \u043E\u0442\u0432\u0435\u0442\u0438\u043B\u0438" }));
      });
      RegisterNuiCallback("ai-model", (data, respond) => {
        const model = data && typeof data === "object" ? data.model : "";
        void ask("qrp-admin:ai-model", model).then((panel) => respond(panel ?? { ok: false }));
      });
      RegisterNuiCallback("hair-name", (data, respond) => {
        void ask("qrp-admin:hair-name", data, 28e3).then((saved) => respond(saved ?? { ok: false, error: "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u0435 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043E" }));
      });
      RegisterNuiCallback("teleport", (data, respond) => {
        const id = data && typeof data === "object" ? data.id : "";
        close();
        emitNet("qrp-admin:teleport", id);
        respond({ ok: true });
      });
    }
  });
  require_client();
})();
