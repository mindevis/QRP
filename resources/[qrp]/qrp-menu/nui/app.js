"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-menu/nui/src/app.ts
  var require_app = __commonJS({
    "resources/[qrp]/qrp-menu/nui/src/app.ts"() {
      var root = document.querySelector("#app");
      var money = new Intl.NumberFormat("ru-RU");
      var view = null;
      var tab = "stats";
      var bias = 1;
      var savedBias = 1;
      var saveTimer = 0;
      function clampBias(value) {
        const number = Number(value);
        if (!Number.isFinite(number)) return 1;
        return Math.round(Math.min(1.5, Math.max(0.75, number)) * 100) / 100;
      }
      function post(name, body) {
        return fetch(`https://${GetParentResourceName()}/${name}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body ?? {})
        }).then((response) => response.json()).catch(() => null);
      }
      function el(tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        if (text !== void 0) node.textContent = text;
        return node;
      }
      function screenLine() {
        const width = window.innerWidth || 0;
        const height = window.innerHeight || 0;
        return width > 0 && height > 0 ? `\u042D\u043A\u0440\u0430\u043D ${width}\xD7${height}` : "";
      }
      function share(next) {
        bias = clampBias(next);
        window.postMessage({ type: "qrp:scale", bias }, "*");
      }
      function paint() {
        if (!root || !view) return;
        const shell = el("section", "qrp-menu");
        const pane = el("div", "qrp-menu__main");
        pane.append(tab === "settings" ? settings() : tab === "admin" ? admin() : stats());
        shell.append(head(), pane);
        root.replaceChildren(shell);
      }
      function head() {
        const column = el("header", "qrp-menu__head");
        const brand = el("div", "qrp-menu__brand");
        const logo = document.createElement("img");
        logo.src = "nui://qrp-core/nui/assets/qrp-logo.svg";
        logo.alt = "qRP";
        brand.append(logo, el("p", "", "\u041C\u0435\u043D\u044E"));
        const tabs = el("nav", "qrp-menu__tabs");
        tabs.append(tabButton("stats", "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430", "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436"), tabButton("settings", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438", "\u0420\u0430\u0437\u043C\u0435\u0440 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430"));
        if (view?.admin === true) tabs.append(tabButton("admin", "\u0410\u0434\u043C\u0438\u043D", "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u0441\u0435\u0440\u0432\u0435\u0440\u0430"));
        const close = el("button", "qrp-menu__close", "\u0417\u0430\u043A\u0440\u044B\u0442\u044C");
        close.type = "button";
        close.addEventListener("click", () => void post("close"));
        column.append(brand, tabs, close);
        return column;
      }
      function tabButton(id, label, hint) {
        const button = el("button", "qrp-menu__tab");
        button.type = "button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", tab === id ? "true" : "false");
        button.append(label, el("small", "", hint));
        button.addEventListener("click", () => {
          if (id === "admin") {
            void post("admin");
            return;
          }
          tab = id;
          paint();
        });
        return button;
      }
      function card(label, value, wide = false) {
        const node = el("div", wide ? "qrp-menu__card is-name" : "qrp-menu__card");
        node.append(el("span", "", label), el("strong", "", value));
        return node;
      }
      function stats() {
        const page = el("div", "qrp-menu__page");
        page.append(el("h2", "", "\u0421\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430"));
        const character = view?.character;
        if (!character) {
          page.append(el("p", "qrp-menu__empty", "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436 \u0435\u0449\u0451 \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D"));
          return page;
        }
        const grid = el("div", "qrp-menu__stats");
        const name = `${character.name} ${character.surname}`.trim();
        grid.append(
          card("\u0418\u043C\u044F", name || "\u2014", true),
          card("\u0423\u0440\u043E\u0432\u0435\u043D\u044C", String(character.level)),
          card("\u041D\u0430\u043B\u0438\u0447\u043D\u044B\u0435", `${money.format(character.cash)} $`),
          card("\u0412 \u0431\u0430\u043D\u043A\u0435", `${money.format(character.bank)} $`)
        );
        page.append(grid);
        return page;
      }
      function mark(input) {
        const min = Number(input.min);
        const max = Number(input.max);
        const span = max - min;
        const portion = span === 0 ? 0 : (Number(input.value) - min) / span * 100;
        input.style.setProperty("--p", `${portion}%`);
      }
      function settings() {
        const page = el("div", "qrp-menu__settings");
        const meter = el("div", "qrp-menu__meter");
        const percent = el("b", "", `${Math.round(bias * 100)}%`);
        meter.append(el("span", "", "\u0420\u0430\u0437\u043C\u0435\u0440 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430"), percent);
        const input = document.createElement("input");
        input.type = "range";
        input.min = "75";
        input.max = "150";
        input.step = "5";
        input.value = String(Math.round(bias * 100));
        input.setAttribute("aria-label", "\u0420\u0430\u0437\u043C\u0435\u0440 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430");
        mark(input);
        input.addEventListener("input", () => {
          mark(input);
          const next = clampBias(Number(input.value) / 100);
          percent.textContent = `${Math.round(next * 100)}%`;
          note.textContent = caption(next);
          reset.disabled = next === 1;
          share(next);
          window.clearTimeout(saveTimer);
          saveTimer = window.setTimeout(() => {
            const sent = bias;
            void post("scale", { bias: sent }).then((result) => {
              const saved = result && typeof result === "object" ? result : null;
              if (!saved || saved.ok === false) {
                share(savedBias);
                paint();
                return;
              }
              savedBias = clampBias(saved.bias);
              if (savedBias !== bias) {
                share(savedBias);
                paint();
              }
            });
          }, 250);
        });
        const note = el("p", "", caption(bias));
        const reset = el("button", "qrp-menu__reset", "\u041A\u0430\u043A \u0434\u043B\u044F \u044D\u0442\u043E\u0433\u043E \u044D\u043A\u0440\u0430\u043D\u0430");
        reset.type = "button";
        reset.disabled = bias === 1;
        reset.addEventListener("click", () => {
          if (bias === 1) return;
          share(1);
          paint();
          void post("scale", { bias: 1 }).then((result) => {
            const saved = result && typeof result === "object" ? result : null;
            if (!saved || saved.ok === false) {
              share(savedBias);
              paint();
              return;
            }
            savedBias = clampBias(saved.bias);
          });
        });
        page.append(el("h2", "", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), meter, input, note, el("p", "", screenLine()), reset);
        return page;
      }
      function caption(value) {
        if (value === 1) return "100% \u2014 \u0440\u0430\u0437\u043C\u0435\u0440, \u043A\u043E\u0442\u043E\u0440\u044B\u0439 \u043F\u043E\u043C\u0435\u0449\u0430\u0435\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u0442 \u044D\u043A\u0440\u0430\u043D. \u041E\u0442 \u043D\u0435\u0433\u043E \u0441\u0447\u0438\u0442\u0430\u044E\u0442\u0441\u044F \u0432\u0441\u0435 \u044D\u043A\u0440\u0430\u043D\u044B qRP.";
        return `${Math.round(value * 100)}% \u043E\u0442 \u0440\u0430\u0437\u043C\u0435\u0440\u0430 \u044D\u0442\u043E\u0433\u043E \u044D\u043A\u0440\u0430\u043D\u0430.`;
      }
      function admin() {
        const page = el("div", "qrp-menu__admin");
        const online = Number(view?.online);
        page.append(
          el("h2", "", "\u0410\u0434\u043C\u0438\u043D"),
          el("p", "", "\u0420\u0430\u0437\u0434\u0435\u043B\u044B \u0441\u0435\u0440\u0432\u0435\u0440\u0430 \u0434\u043E\u043F\u043E\u043B\u043D\u044F\u044E\u0442 \u044D\u0442\u043E \u043C\u0435\u043D\u044E: \u043A\u0430\u0442\u0430\u043B\u043E\u0433\u0438, \u043C\u043E\u0434\u0443\u043B\u0438 \u0438 \u0432\u044B\u0434\u0430\u0447\u0430."),
          card("\u0421\u0435\u0439\u0447\u0430\u0441 \u0432 \u0438\u0433\u0440\u0435", Number.isInteger(online) && online >= 0 ? String(online) : "\u2014")
        );
        const button = el("button", "qrp-menu__go", "\u0421\u0435\u0440\u0432\u0435\u0440\u043D\u044B\u0435 \u0440\u0430\u0437\u0434\u0435\u043B\u044B");
        button.type = "button";
        button.addEventListener("click", () => void post("admin"));
        page.append(button);
        return page;
      }
      function show(next, nextTab) {
        view = next;
        if (nextTab === "stats" || nextTab === "settings" || nextTab === "admin" && next.admin === true) tab = nextTab;
        const tabs = next.admin === true ? ["stats", "settings", "admin"] : ["stats", "settings"];
        if (!tabs.includes(tab)) tab = "stats";
        savedBias = clampBias(next.bias);
        share(savedBias);
        paint();
      }
      window.addEventListener("message", (event) => {
        const data = event.data;
        if (!data || !root) return;
        if (data.type === "qrp:scale") return;
        if (data.type === "hide") {
          view = null;
          root.replaceChildren();
          return;
        }
        if (data.type === "open" && data.view && typeof data.view === "object") show(data.view, data.tab);
      });
      window.addEventListener("keydown", (event) => {
        if (!view) return;
        if (event.key !== "Escape" && event.key !== "F1") return;
        event.preventDefault();
        void post("close");
      });
    }
  });
  require_app();
})();
