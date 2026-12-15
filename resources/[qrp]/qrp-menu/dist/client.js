"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-core/src/ui-scale.ts
  function readScreen(width, height) {
    const w = Math.round(Number(width));
    const h = Math.round(Number(height));
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 640 || h < 480 || w > 7680 || h > 4320) {
      return { width: 0, height: 0 };
    }
    return { width: w, height: h };
  }
  var init_ui_scale = __esm({
    "resources/[qrp]/qrp-core/src/ui-scale.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-menu/src/client.ts
  var require_client = __commonJS({
    "resources/[qrp]/qrp-menu/src/client.ts"() {
      init_ui_scale();
      var fx = globalThis;
      var open = false;
      var startTab = "";
      var opening = false;
      var editing = false;
      var adminOpen = false;
      var pending = null;
      function show(payload) {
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
      function pushScale(value) {
        show({ type: "qrp:scale", bias: value });
      }
      function close() {
        open = false;
        SetNuiFocus(false, false);
        emit("qrp-menu:shown", false);
        show({ type: "hide" });
      }
      function ask(event, payload) {
        return new Promise((resolve) => {
          const timer = setTimeout(() => {
            if (pending === finish) pending = null;
            resolve(null);
          }, 8e3);
          const finish = (value) => {
            clearTimeout(timer);
            if (pending === finish) pending = null;
            resolve(value);
          };
          pending = finish;
          if (payload === void 0) emitNet(event);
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
      onNet("qrp-menu:result", (payload) => {
        pending?.(payload);
      });
      on("qrp:ui-bias", (value) => {
        pushScale(value);
      });
      on("qrp-characters:editing", (value) => {
        editing = value === true;
        if (editing) close();
      });
      on("qrp-menu:open-tab", (tab) => {
        startTab = tab === "settings" ? "settings" : "stats";
        if (!open) void openMenu();
      });
      on("qrp-admin:shown", (value) => {
        adminOpen = value === true;
        if (adminOpen) close();
      });
      on("onClientResourceStart", (resourceName) => {
        if (resourceName !== GetCurrentResourceName()) return;
        pushScale(storedBias());
      });
      function press() {
        if (editing || adminOpen) return;
        if (open) close();
        else void openMenu();
      }
      RegisterCommand("+qrpMenu", press, false);
      RegisterCommand("-qrpMenu", () => void 0, false);
      RegisterKeyMapping("+qrpMenu", "\u041C\u0435\u043D\u044E \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430", "keyboard", "F1");
      RegisterNuiCallback("ui-ready", (_data, respond) => {
        pushScale(storedBias());
        respond({ ok: true });
      });
      RegisterNuiCallback("close", (_data, respond) => {
        close();
        respond({ ok: true });
      });
      RegisterNuiCallback("scale", (data, respond) => {
        const row = data && typeof data === "object" ? data : {};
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
    }
  });
  require_client();
})();
