"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };

  // resources/[qrp]/qrp-auth/src/auth/view.ts
  function el(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }
  function svg(paths2) {
    const node = document.createElementNS(svgNs, "svg");
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("aria-hidden", "true");
    for (const d of paths2) {
      const path = document.createElementNS(svgNs, "path");
      path.setAttribute("d", d);
      node.append(path);
    }
    return node;
  }
  function brandIcon(name, step) {
    const node = document.createElementNS(svgNs, "svg");
    node.setAttribute("class", "qrp-mark");
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("aria-hidden", "true");
    node.style.setProperty("--qrp-fill-i", String(step));
    const clipId = `qrp-clip-${name}`;
    const defs = document.createElementNS(svgNs, "defs");
    const clip = document.createElementNS(svgNs, "clipPath");
    clip.id = clipId;
    const shape = document.createElementNS(svgNs, "path");
    shape.setAttribute("d", paths[name]);
    clip.append(shape);
    defs.append(clip);
    const ghost = document.createElementNS(svgNs, "path");
    ghost.setAttribute("class", "qrp-mark__ghost");
    ghost.setAttribute("d", paths[name]);
    const group = document.createElementNS(svgNs, "g");
    group.setAttribute("clip-path", `url(#${clipId})`);
    const rect = document.createElementNS(svgNs, "rect");
    rect.setAttribute("class", "qrp-mark__fill");
    rect.setAttribute("width", "24");
    rect.setAttribute("height", "24");
    group.append(rect);
    node.append(defs, ghost, group);
    return node;
  }
  function money(value) {
    return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  function readSession(value) {
    if (!value || typeof value.name !== "string") return null;
    const links = ["discord", "steam"].filter((link) => Array.isArray(value.links) && value.links.includes(link));
    const characters = Array.isArray(value.characters) ? value.characters.flatMap((person) => {
      if (!person || typeof person.name !== "string" || typeof person.surname !== "string") return [];
      if (typeof person.level !== "number" || typeof person.cash !== "number" || typeof person.bank !== "number") return [];
      return [{ name: person.name, surname: person.surname, level: person.level, cash: person.cash, bank: person.bank }];
    }).slice(0, 12) : [];
    return {
      name: value.name.slice(0, 64),
      id: String(value.id ?? "").replace(/\D/g, "").slice(0, 20),
      links,
      account: Boolean(value.account),
      characters,
      ok: value.ok
    };
  }
  function buildWho(session) {
    const steam = session.links.includes("steam");
    const chain = [...session.links].reverse();
    const step = (name2) => name2 === "fivem" ? chain.length : chain.indexOf(name2);
    const who = el("div", "qrp-enter__who");
    who.style.setProperty("--qrp-fill", session.links.length ? "3.6s" : "6.5s");
    who.style.setProperty("--qrp-fill-gap", session.links.length ? "2.6s" : "0s");
    const fivem = el("span", "qrp-enter__mark qrp-enter__mark--fivem");
    fivem.append(brandIcon("fivem", step("fivem")));
    who.append(fivem);
    for (const link of session.links) {
      const dash = el("span", "qrp-enter__dash");
      dash.setAttribute("aria-hidden", "true");
      const tile = el("span", "qrp-enter__mark qrp-enter__mark--link");
      tile.setAttribute("aria-label", link === "discord" ? "Discord" : "Steam");
      tile.append(brandIcon(link, step(link)));
      who.append(dash, tile);
    }
    const rows = 1 + session.links.length * 2;
    const body = el("div", "qrp-enter__body");
    body.style.gridRow = `1 / ${steam ? rows : rows + 1}`;
    const source = el("p", "qrp-enter__source");
    source.textContent = "FiveM";
    const name = el("h1", "qrp-enter__name");
    name.textContent = session.name;
    const id = el("p", "qrp-enter__id");
    id.textContent = session.id;
    body.append(source, name, id);
    who.append(body);
    return { who, steam, rows };
  }
  function buildActions(locale, asideRow) {
    const actions = el("div", asideRow ? "qrp-enter__actions qrp-enter__actions--aside" : "qrp-enter__actions");
    if (asideRow) actions.style.gridRow = String(asideRow);
    const go = document.createElement("button");
    go.className = "qrp-enter__go";
    go.type = "button";
    go.append(svg(["M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4", "M10 17l5-5-5-5", "M15 12H3"]));
    const label = document.createElement("span");
    label.dataset.enter = "label";
    label.textContent = text[locale].enter;
    go.append(label);
    const out = document.createElement("button");
    out.className = "qrp-enter__out";
    out.type = "button";
    out.dataset.enter = "leave";
    out.setAttribute("aria-label", text[locale].leave);
    out.append(svg(["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"]));
    actions.append(go, out);
    return { actions, go, out };
  }
  function buildCast(characters, locale) {
    if (!characters.length) return null;
    const cast = el("div", "qrp-enter__cast");
    cast.dataset.enter = "group";
    cast.setAttribute("aria-label", text[locale].group);
    characters.forEach((person, index) => {
      const card = el("article", "qrp-cast");
      card.style.setProperty("--qrp-cast-i", String(index));
      const mark = el("span", "qrp-cast__mark");
      const personSvg = svg(["M6 19.2c1.1-2.8 3.2-4.2 6-4.2s4.9 1.4 6 4.2"]);
      const head = document.createElementNS(svgNs, "circle");
      head.setAttribute("cx", "12");
      head.setAttribute("cy", "8");
      head.setAttribute("r", "3.2");
      personSvg.prepend(head);
      mark.append(personSvg);
      const name = el("p", "qrp-cast__name");
      name.append(document.createTextNode(person.name));
      const surname = document.createElement("span");
      surname.textContent = person.surname;
      name.append(surname);
      const level = el("p", "qrp-cast__level");
      const strong = document.createElement("b");
      strong.textContent = String(person.level);
      const levelLabel = document.createElement("span");
      levelLabel.dataset.cast = "level";
      levelLabel.textContent = text[locale].level;
      level.append(strong, document.createTextNode(" "), levelLabel);
      const list = document.createElement("dl");
      for (const key of ["cash", "bank"]) {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        term.dataset.cast = key;
        term.textContent = text[locale][key];
        const amount = document.createElement("dd");
        amount.textContent = money(person[key]);
        row.append(term, amount);
        list.append(row);
      }
      card.append(mark, name, level, list);
      cast.append(card);
    });
    return cast;
  }
  function paintLocale(root, locale) {
    const copy = text[locale];
    const label = root.querySelector("[data-enter='label']");
    if (label) label.textContent = copy.enter;
    root.querySelector("[data-enter='leave']")?.setAttribute("aria-label", copy.leave);
    root.querySelector("[data-enter='group']")?.setAttribute("aria-label", copy.group);
    root.querySelectorAll("[data-cast='level']").forEach((node) => {
      node.textContent = copy.level;
    });
    root.querySelectorAll("[data-cast='cash']").forEach((node) => {
      node.textContent = copy.cash;
    });
    root.querySelectorAll("[data-cast='bank']").forEach((node) => {
      node.textContent = copy.bank;
    });
    const lang = root.querySelector(".qrp-enter__lang");
    if (lang) {
      lang.dataset.locale = locale;
      lang.setAttribute("aria-label", copy.language);
    }
    root.querySelectorAll(".qrp-enter__lang button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.locale === locale));
    });
  }
  function callbackTarget() {
    const host = window;
    if (!host.GetParentResourceName) return "";
    const named = host.GetParentResourceName();
    if (named && named !== "loadingScreen") return named;
    return location.host && location.host !== "loadingScreen" ? location.host : "qrp-auth";
  }
  async function post(name) {
    const target = callbackTarget();
    if (!target) return null;
    try {
      const response = await fetch(`https://${target}/${name}`, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=UTF-8" },
        body: "{}"
      });
      if (!response.ok) return null;
      return response.json();
    } catch {
      return null;
    }
  }
  function buildLogin(session, locale) {
    const root = el("div", "qrp-enter");
    const { who, steam, rows } = buildWho(session);
    const { actions, go, out } = buildActions(locale, steam ? rows : 0);
    const form = el("form", "qrp-enter__form");
    form.append(who);
    if (steam) who.append(actions);
    else form.append(actions);
    const row = el("div", "qrp-enter__row");
    if (session.characters.length > 1) row.classList.add("has-more");
    else if (session.characters.length) row.classList.add("has-cast");
    if (session.characters.length) {
      const shift = (16 + session.characters.length * 220 + (session.characters.length - 1) * 12) / 2;
      row.style.setProperty("--qrp-shift", `${shift}px`);
    }
    row.append(form);
    const cast = buildCast(session.characters, locale);
    if (cast) row.append(cast);
    const lang = el("div", "qrp-enter__lang");
    lang.setAttribute("role", "group");
    const thumb = el("span", "qrp-enter__thumb");
    thumb.setAttribute("aria-hidden", "true");
    lang.append(thumb);
    for (const id of ["ru", "en"]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.locale = id;
      button.textContent = id === "ru" ? "\u0420\u0443\u0441\u0441\u043A\u0438\u0439" : "English";
      lang.append(button);
    }
    root.append(row, lang);
    paintLocale(root, locale);
    return { root, form, go, out, lang };
  }
  function bindLogin(screen, ready, login, locale, setLocale) {
    let open = false;
    let busy = false;
    let swallowKeyup = false;
    let signIn = () => {
    };
    const enter = (event) => event.code === "Enter" || event.key === "Enter" || event.keyCode === 13;
    const openFrom = (event) => {
      if (!enter(event) || !ready()) return;
      if (open) {
        if (swallowKeyup && event.type === "keyup") {
          swallowKeyup = false;
          window.focus();
          return;
        }
        if (event.repeat) return;
        swallowKeyup = false;
        event.preventDefault();
        signIn();
        return;
      }
      const session = readSession(login());
      if (!session) return;
      event.preventDefault();
      open = true;
      swallowKeyup = event.type === "keydown";
      const view = buildLogin(session, locale());
      screen.classList.add("is-login");
      screen.append(view.root);
      signIn = () => {
        if (busy) return;
        busy = true;
        void post("login").finally(() => {
          busy = false;
        });
      };
      const press = (event2) => {
        event2.preventDefault();
        signIn();
      };
      view.go.addEventListener("pointerdown", press);
      view.go.addEventListener("click", press);
      view.form.addEventListener("submit", (event2) => {
        event2.preventDefault();
        signIn();
      });
      view.out.addEventListener("click", () => {
        void post("leave");
      });
      view.lang.addEventListener("click", (event2) => {
        const button = event2.target?.closest("button");
        if (!(button instanceof HTMLButtonElement)) return;
        const next = button.dataset.locale === "en" ? "en" : "ru";
        setLocale(next);
        paintLocale(view.root, next);
      });
    };
    window.addEventListener("keydown", openFrom, true);
    window.addEventListener("keyup", openFrom, true);
  }
  var svgNs, paths, text;
  var init_view = __esm({
    "resources/[qrp]/qrp-auth/src/auth/view.ts"() {
      "use strict";
      svgNs = "http://www.w3.org/2000/svg";
      paths = {
        fivem: "M22.4 24h-5.225c-.117 0-.455-1.127-1.026-3.375-1.982-6.909-3.124-10.946-3.417-12.12l3.37-3.325h.099c.454 1.42 2.554 7.676 6.299 18.768ZM12.342 7.084h-.048a3.382 3.385 0 0 1-.098-.492v-.098a102.619 102.715 0 0 1 3.272-3.275c.13.196.196.356.196.491v.05a140.694 140.826 0 0 1-3.322 3.324ZM5.994 10.9h-.05c.67-2.12 1.076-3.209 1.223-3.275L14.492.343c.08 0 .258.524.533 1.562zm1.37-4.014h-.05C8.813 2.342 9.612.048 9.71 0h4.495v.05a664.971 664.971 0 0 1-6.841 6.839Zm-2.69 7.874h-.05c.166-.798.554-1.418 1.174-1.855a312.918 313.213 0 0 1 5.71-5.717h.05c-.117.672-.375 1.175-.781 1.52zM1.598 24l-.098-.05c1.399-4.172 2.148-6.322 2.248-6.45l6.74-6.694v.05C10.232 11.88 8.974 16.263 6.73 24Z",
        discord: "M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.445.865-.608 1.25-1.845-.276-3.68-.276-5.487 0-.164-.393-.406-.874-.618-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.319 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.042-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.331c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z",
        steam: "M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z"
      };
      text = {
        ru: { enter: "\u0412\u043E\u0439\u0442\u0438", leave: "\u0412\u044B\u0439\u0442\u0438", level: "\u0443\u0440\u043E\u0432\u0435\u043D\u044C", cash: "\u041D\u0430\u043B\u0438\u0447\u043D\u044B\u0435", bank: "\u0421\u0447\u0451\u0442", group: "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0438", language: "\u042F\u0437\u044B\u043A" },
        en: { enter: "Sign in", leave: "Sign out", level: "level", cash: "Cash", bank: "Account", group: "Characters", language: "Language" }
      };
    }
  });

  // resources/[qrp]/qrp-news/src/module.ts
  var qrpNews;
  var init_module = __esm({
    "resources/[qrp]/qrp-news/src/module.ts"() {
      "use strict";
      qrpNews = {
        id: "qrp-news",
        disableable: true,
        enabled: false,
        sources: [
          {
            id: "github-pages",
            kind: "github-pages",
            url: "https://mindevis.github.io/QRP/"
          }
        ],
        items: []
      };
    }
  });

  // resources/[qrp]/qrp-radio/src/module.ts
  var qrpRadio;
  var init_module2 = __esm({
    "resources/[qrp]/qrp-radio/src/module.ts"() {
      "use strict";
      qrpRadio = {
        id: "qrp-radio",
        disableable: true,
        enabled: false,
        station: "qRP FM",
        volume: 0.45,
        tracks: [
          {
            id: "sunflower",
            title: "Post Malone \u2014 Sunflower (Spider-Man: Into The Spider-Verse)",
            file: "assets/qrp-fm.mp3"
          }
        ]
      };
    }
  });

  // resources/[qrp]/qrp-auth/src/loading/copy.ts
  var locales;
  var init_copy = __esm({
    "resources/[qrp]/qrp-auth/src/loading/copy.ts"() {
      "use strict";
      locales = {
        ru: {
          detail: "\u041F\u0440\u0438 \u043F\u0435\u0440\u0432\u043E\u043C \u0432\u0445\u043E\u0434\u0435 \u0437\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u043C\u043E\u0436\u0435\u0442 \u0437\u0430\u043D\u044F\u0442\u044C \u0431\u043E\u043B\u044C\u0448\u0435 \u0432\u0440\u0435\u043C\u0435\u043D\u0438.",
          files: "\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043D\u043E \u0444\u0430\u0439\u043B\u043E\u0432",
          world: "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u043A\u0430 \u043C\u0438\u0440\u0430",
          of: "\u0438\u0437",
          onAir: "\u0412 \u044D\u0444\u0438\u0440\u0435",
          offAir: "\u041D\u0435 \u0432 \u044D\u0444\u0438\u0440\u0435",
          play: "\u0418\u0433\u0440\u0430\u0442\u044C",
          pause: "\u041F\u0430\u0443\u0437\u0430",
          prev: "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u0442\u0440\u0435\u043A",
          next: "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0442\u0440\u0435\u043A",
          player: "\u041F\u043B\u0435\u0435\u0440",
          progress: "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430",
          language: "\u042F\u0437\u044B\u043A",
          hintLabel: "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430",
          news: "\u041D\u043E\u0432\u043E\u0441\u0442\u0438",
          hideNews: "\u0421\u043A\u0440\u044B\u0442\u044C \u043D\u043E\u0432\u043E\u0441\u0442\u0438",
          showNews: "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043D\u043E\u0432\u043E\u0441\u0442\u0438",
          newsLoading: "\u0427\u0438\u0442\u0430\u0435\u043C \u0436\u0443\u0440\u043D\u0430\u043B\u2026",
          newsEmpty: "\u0416\u0443\u0440\u043D\u0430\u043B \u043D\u0430 GitHub Pages \u0441\u0435\u0439\u0447\u0430\u0441 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D.",
          enterBefore: "\u041D\u0430\u0436\u043C\u0438\u0442\u0435",
          enterKey: "Enter",
          enterAfter: "\u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C",
          hints: [
            ["F1", "\u0412\u0441\u0451 \u043F\u043E\u0434 \u0440\u0443\u043A\u043E\u0439", "\u041C\u0435\u043D\u044E \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u0436\u0430: \u0441\u0442\u0430\u0442\u0438\u0441\u0442\u0438\u043A\u0430, \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0438 \u0430\u0434\u043C\u0438\u043D."],
            ["TAB", "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 \u0434\u043E\u0441\u0442\u0443\u043F", "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 TAB \u0432 \u0438\u0433\u0440\u0435, \u0447\u0442\u043E\u0431\u044B \u0441\u0440\u0430\u0437\u0443 \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0438\u043D\u0432\u0435\u043D\u0442\u0430\u0440\u044C."],
            ["T", "\u041D\u0430\u0447\u043D\u0438\u0442\u0435 \u0440\u0430\u0437\u0433\u043E\u0432\u043E\u0440", "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 T \u0432 \u0438\u0433\u0440\u0435, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0447\u0430\u0442."]
          ],
          stages: ["\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435", "\u0424\u0430\u0439\u043B\u044B", "\u041C\u0438\u0440", "\u0412\u0445\u043E\u0434"],
          status: ["\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043A \u0441\u0435\u0440\u0432\u0435\u0440\u0443", "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430 \u0444\u0430\u0439\u043B\u043E\u0432", "\u041F\u043E\u0434\u0433\u043E\u0442\u043E\u0432\u043A\u0430 \u043C\u0438\u0440\u0430", "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0432\u0445\u043E\u0434\u0430"]
        },
        en: {
          detail: "The first time you join, loading can take longer.",
          files: "Files loaded",
          world: "Preparing the world",
          of: "of",
          onAir: "On air",
          offAir: "Off air",
          play: "Play",
          pause: "Pause",
          prev: "Previous track",
          next: "Next track",
          player: "Player",
          progress: "Loading",
          language: "Language",
          hintLabel: "Hint",
          news: "News",
          hideNews: "Hide news",
          showNews: "Show news",
          newsLoading: "Reading the journal\u2026",
          newsEmpty: "The GitHub Pages journal is unavailable.",
          enterBefore: "Press",
          enterKey: "Enter",
          enterAfter: "to continue",
          hints: [
            ["F1", "Everything at hand", "Character menu: statistics, settings, and admin."],
            ["TAB", "Quick access", "Press TAB in game to open the inventory right away."],
            ["T", "Start a conversation", "Press T in game to open the chat."]
          ],
          stages: ["Connection", "Files", "World", "Sign in"],
          status: ["Connecting to the server", "Downloading files", "Preparing the world", "Waiting for sign in"]
        }
      };
    }
  });

  // resources/[qrp]/qrp-auth/src/loading/scene.ts
  function sceneMotion(preview) {
    const local = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    if (!preview) return local;
    try {
      const host = window.parent;
      if (!host || host === window) return local;
      host.__qrpScene ??= { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
      return host.__qrpScene;
    } catch {
      return local;
    }
  }
  function trackScene(scene, screen, motion, preview) {
    screen.addEventListener("pointermove", (event) => {
      const rect = screen.getBoundingClientRect();
      motion.targetX = ((event.clientX - rect.left) / rect.width - 0.5) * -46;
      motion.targetY = ((event.clientY - rect.top) / rect.height - 0.5) * -28;
    });
    if (!preview) {
      screen.addEventListener("pointerleave", () => {
        motion.targetX = 0;
        motion.targetY = 0;
      });
    }
    let frameId = 0;
    const frame = () => {
      motion.currentX += (motion.targetX - motion.currentX) * 0.07;
      motion.currentY += (motion.targetY - motion.currentY) * 0.07;
      const drift = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : Math.sin(performance.now() / 4200) * 6;
      scene.style.transform = `translate3d(${motion.currentX + drift}px, ${motion.currentY}px, 0)`;
      frameId = requestAnimationFrame(frame);
    };
    frame();
    window.addEventListener("pagehide", () => cancelAnimationFrame(frameId));
  }
  var init_scene = __esm({
    "resources/[qrp]/qrp-auth/src/loading/scene.ts"() {
      "use strict";
    }
  });

  // resources/[qrp]/qrp-auth/src/loading/screen.ts
  var require_screen = __commonJS({
    "resources/[qrp]/qrp-auth/src/loading/screen.ts"() {
      init_view();
      init_module();
      init_module2();
      init_copy();
      init_scene();
      function node(selector, kind) {
        const found = document.querySelector(selector);
        if (!(found instanceof kind)) throw new Error(selector);
        return found;
      }
      var preview = location.protocol === "http:" || location.protocol === "https:";
      var handover = window.nuiHandoverData ?? {};
      var radioState = {
        enabled: handover.radio?.enabled ?? qrpRadio.enabled,
        station: handover.radio?.station ?? qrpRadio.station,
        volume: handover.radio?.volume ?? qrpRadio.volume,
        tracks: handover.radio?.tracks ?? qrpRadio.tracks
      };
      var newsState = {
        enabled: handover.news?.enabled ?? qrpNews.enabled,
        sources: handover.news?.sources ?? qrpNews.sources,
        items: handover.news?.items ?? qrpNews.items
      };
      function previewEnabled(name, fallback) {
        if (!preview) return fallback;
        const value2 = new URLSearchParams(location.search).get(name);
        if (value2 === "on") return true;
        if (value2 === "off") return false;
        return fallback;
      }
      var playableTracks = radioState.tracks.filter((item) => item.file.trim() !== "");
      var radioEnabled = previewEnabled("radio", radioState.enabled);
      var newsEnabled = previewEnabled("news", newsState.enabled);
      var radioOn = radioEnabled && playableTracks.length > 0;
      var screen = node(".qrp-load", HTMLElement);
      screen.dataset.radio = radioOn ? "on" : "off";
      screen.dataset.news = newsEnabled ? "on" : "off";
      node("#qrp-logo", HTMLImageElement).src = preview ? "/qrp/qrp-core/nui/assets/qrp-logo.svg" : "./assets/qrp-logo.svg";
      var NEWS_KEY = "qrp-auth-news";
      var readNewsOpen = () => {
        try {
          return localStorage.getItem(NEWS_KEY) !== "hidden";
        } catch {
          return true;
        }
      };
      var writeNewsOpen = (open) => {
        try {
          localStorage.setItem(NEWS_KEY, open ? "shown" : "hidden");
        } catch {
        }
      };
      var status = node("#load-status", HTMLElement);
      var detail = node("#load-detail", HTMLElement);
      var progressLabel = node("#load-progress-label", HTMLElement);
      var percent = node("#load-percent", HTMLElement);
      var fill = node("#load-fill", HTMLElement);
      var track = node('[role="progressbar"]', HTMLElement);
      var filesLabel = node("#load-files-label", HTMLElement);
      var files = node("#load-files", HTMLElement);
      var ofLabel = node("#load-of", HTMLElement);
      var total = node("#load-total", HTMLElement);
      var world = node("#load-world", HTMLElement);
      var stages = [...document.querySelectorAll(".qrp-load__stages li")];
      var hint = node(".hint", HTMLElement);
      var hintKey = node("#hint-key", HTMLElement);
      var hintTitle = node("#hint-title", HTMLElement);
      var hintText = node("#hint-text", HTMLElement);
      var dots = [...document.querySelectorAll(".hint-dots i")];
      var langGroup = node(".qrp-lang", HTMLElement);
      var langRu = node("#lang-ru", HTMLButtonElement);
      var langEn = node("#lang-en", HTMLButtonElement);
      var newsPanel = node("#load-news-panel", HTMLElement);
      var newsHide = node("#load-news-hide", HTMLButtonElement);
      var newsTitle = node("#load-news-title", HTMLElement);
      var newsList = node("#load-news", HTMLElement);
      var scene = node("#load-scene", HTMLImageElement);
      var offer = node("#load-offer", HTMLElement);
      var offerBefore = node("#offer-before", HTMLElement);
      var offerKey = node("#offer-key", HTMLElement);
      var offerAfter = node("#offer-after", HTMLElement);
      var fileTotal = 842;
      var value = 0;
      var hintIndex = 0;
      var locale = "ru";
      var newsOpen = readNewsOpen();
      var journalTitles = [];
      var journalState = "loading";
      newsPanel.classList.toggle("is-hidden", !newsOpen);
      var stageIndex = () => value >= 100 ? 4 : value >= 80 ? 3 : value >= 55 ? 2 : value >= 22 ? 1 : 0;
      var newsRows = () => {
        const manual = newsState.items.map((item) => item.title).filter(Boolean);
        if (journalState === "ready") return [...manual, ...journalTitles];
        if (manual.length) return manual;
        const text2 = locales[locale];
        return [journalState === "loading" ? text2.newsLoading : text2.newsEmpty];
      };
      var paint = () => {
        const text2 = locales[locale];
        const shown = Math.round(value);
        const step = stageIndex();
        percent.textContent = `${shown}%`;
        fill.style.width = `${shown}%`;
        track.setAttribute("aria-valuenow", String(shown));
        track.setAttribute("aria-label", text2.progress);
        status.textContent = text2.status[Math.min(step, text2.status.length - 1)] ?? "";
        detail.textContent = text2.detail;
        progressLabel.textContent = text2.progress;
        filesLabel.textContent = text2.files;
        ofLabel.textContent = text2.of;
        world.textContent = text2.world;
        world.hidden = step < 2;
        stages.forEach((item, index) => {
          item.textContent = text2.stages[index] ?? "";
          item.classList.toggle("is-done", index < step);
          item.classList.toggle("is-current", index === step || step === 4 && index === 3);
        });
        files.textContent = String(step <= 1 ? Math.round(Math.min(value, 55) / 55 * fileTotal) : fileTotal);
        const [key, title, body] = text2.hints[hintIndex] ?? ["", "", ""];
        hintKey.textContent = key;
        hintTitle.textContent = title;
        hintText.textContent = body;
        dots.forEach((dot, index) => dot.classList.toggle("active", index === hintIndex));
        hint.setAttribute("aria-label", text2.hintLabel);
        newsTitle.textContent = text2.news;
        newsHide.setAttribute("aria-label", newsOpen ? text2.hideNews : text2.showNews);
        newsHide.setAttribute("aria-pressed", String(!newsOpen));
        newsList.replaceChildren(...newsRows().map((item) => {
          const row = document.createElement("li");
          row.textContent = item;
          return row;
        }));
        langGroup.setAttribute("aria-label", text2.language);
        langGroup.dataset.locale = locale;
        const ready = value >= 100;
        langGroup.inert = ready;
        langGroup.setAttribute("aria-hidden", String(ready));
        const becameReady = ready && !screen.classList.contains("is-ready");
        screen.classList.toggle("is-ready", ready);
        if (becameReady) {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
          window.focus();
        }
        offer.setAttribute("aria-hidden", String(!ready));
        offerBefore.textContent = text2.enterBefore;
        offerKey.textContent = text2.enterKey;
        offerAfter.textContent = text2.enterAfter;
        langRu.setAttribute("aria-pressed", String(locale === "ru"));
        langEn.setAttribute("aria-pressed", String(locale === "en"));
        document.documentElement.lang = locale;
      };
      total.textContent = String(fileTotal);
      window.setInterval(() => {
        if (value >= 100) return;
        value = Math.min(100, value + 0.45);
        paint();
      }, 50);
      window.setInterval(() => {
        if (value >= 100) return;
        hintIndex = (hintIndex + 1) % locales[locale].hints.length;
        paint();
      }, 4200);
      trackScene(scene, screen, sceneMotion(preview), preview);
      if (newsEnabled) {
        const pages = newsState.sources.find((source) => source.kind === "github-pages");
        const loadJournal = async () => {
          if (!pages) {
            journalState = newsState.items.length ? "ready" : "empty";
            journalTitles = [];
            paint();
            return;
          }
          const url = preview ? "/journal/" : pages.url;
          try {
            const response = await fetch(url, { cache: "no-store" });
            if (!response.ok) throw new Error(String(response.status));
            const html = await response.text();
            const parsed = new DOMParser().parseFromString(html, "text/html");
            const titles = [...parsed.querySelectorAll("a[href]")].flatMap((link) => {
              const href = link.getAttribute("href") || "";
              if (!/posts\//.test(href)) return [];
              const title = (link.textContent ?? "").replace(/\s+/g, " ").trim();
              return title ? [title] : [];
            });
            journalTitles = [...new Set(titles)].slice(0, 8);
            journalState = "ready";
          } catch {
            journalTitles = [];
            journalState = "empty";
          }
          paint();
        };
        void loadJournal();
      }
      function previewRadio() {
        if (!preview) return null;
        try {
          const host = window.parent;
          if (!host || host === window) return null;
          if (!host.__qrpRadio) {
            const HostAudio = host.Audio;
            host.__qrpRadio = { audio: new HostAudio(), booted: false, soundOn: false, title: "", tracks: [], trackIndex: 0 };
          }
          return host.__qrpRadio;
        } catch {
          return null;
        }
      }
      if (radioOn) {
        const radio = node("#load-radio", HTMLElement);
        const radioLive = node("#radio-live", HTMLElement);
        const trackTitle = node("#track-title", HTMLElement);
        const trackNow = node("#track-now", HTMLElement);
        const trackDur = node("#track-dur", HTMLElement);
        const trackFill = node("#track-fill", HTMLElement);
        const toggleBtn = node("#track-toggle", HTMLButtonElement);
        const trackPrev = node("#track-prev", HTMLButtonElement);
        const trackNext = node("#track-next", HTMLButtonElement);
        const transport = node(".qrp-player__transport", HTMLElement);
        const radioName = node("#radio-name", HTMLElement);
        const station = radioState.station || "qRP FM";
        const markAt = station.indexOf("qRP");
        radioName.replaceChildren();
        if (markAt < 0) radioName.textContent = station;
        else {
          const rp = document.createElement("span");
          rp.className = "qrp-rp";
          rp.textContent = "RP";
          radioName.append(station.slice(0, markAt + 1), rp, station.slice(markAt + 3));
        }
        radio.setAttribute("aria-label", radioState.station || "qRP FM");
        const tracks = playableTracks.map((item) => ({
          title: item.title,
          src: preview ? `/qrp/qrp-radio/${item.file}` : `./assets/${item.file.split("/").pop() ?? item.file}`
        }));
        const shared = previewRadio();
        const music = shared?.audio ?? new Audio();
        const first = tracks[0];
        const fresh = !shared?.booted;
        if (fresh && first) {
          music.src = first.src;
          music.volume = Number(radioState.volume) || 0.45;
          if (shared) {
            shared.booted = true;
            shared.title = first.title;
          }
        }
        music.loop = false;
        if (shared) {
          shared.tracks = tracks;
          shared.onEnded ??= () => {
            const list = shared.tracks ?? [];
            if (list.length > 1) {
              shared.trackIndex = (shared.trackIndex + 1) % list.length;
              const next = list[shared.trackIndex];
              if (!next) {
                shared.soundOn = false;
                return;
              }
              shared.title = next.title;
              shared.soundOn = true;
              music.src = next.src;
              void music.play().catch(() => {
                shared.soundOn = false;
              });
              return;
            }
            shared.soundOn = false;
            music.pause();
          };
          music.onended = shared.onEnded;
        }
        let trackIndex = shared?.trackIndex ?? 0;
        let soundOn = shared?.soundOn ?? false;
        const clock = (seconds) => {
          if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
          const whole = Math.floor(seconds);
          return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
        };
        const paintTrack = () => {
          const duration = music.duration;
          const current = music.currentTime || 0;
          trackNow.textContent = clock(current);
          trackDur.textContent = clock(duration);
          const ratio = Number.isFinite(duration) && duration > 0 ? Math.min(1, current / duration) : 0;
          trackFill.style.width = `${ratio * 100}%`;
        };
        music.addEventListener("timeupdate", paintTrack);
        music.addEventListener("loadedmetadata", paintTrack);
        const paintRadio = () => {
          const text2 = locales[locale];
          transport.setAttribute("aria-label", text2.player);
          trackPrev.setAttribute("aria-label", text2.prev);
          trackNext.setAttribute("aria-label", text2.next);
          const onAir = shared ? shared.soundOn && !music.paused : soundOn;
          toggleBtn.setAttribute("aria-label", onAir ? text2.pause : text2.play);
          trackTitle.textContent = shared?.title || tracks[trackIndex]?.title || "";
          radio.classList.toggle("is-off", !onAir);
          radioLive.textContent = onAir ? text2.onAir : text2.offAir;
        };
        const paintScreen = paint;
        paint = () => {
          paintScreen();
          paintRadio();
        };
        const setMusic = async (on) => {
          if (on) {
            try {
              await music.play();
              soundOn = true;
            } catch {
              soundOn = false;
            }
          } else {
            music.pause();
            soundOn = false;
          }
          if (shared) shared.soundOn = soundOn;
          paint();
        };
        const showTrack = (index) => {
          trackIndex = (index + tracks.length) % tracks.length;
          const next = tracks[trackIndex];
          if (!next) return;
          if (!music.src.endsWith(next.src)) music.src = next.src;
          else music.currentTime = 0;
          if (shared) {
            shared.trackIndex = trackIndex;
            shared.title = next.title;
          }
          void setMusic(true);
        };
        toggleBtn.addEventListener("click", () => {
          void setMusic(music.paused);
        });
        trackPrev.addEventListener("click", () => showTrack(trackIndex - 1));
        trackNext.addEventListener("click", () => showTrack(trackIndex + 1));
        if (!shared) {
          music.addEventListener("ended", () => {
            if (tracks.length > 1) showTrack(trackIndex + 1);
            else {
              soundOn = false;
              paint();
            }
          });
        } else music.addEventListener("ended", () => paint());
        if (fresh) void setMusic(true);
        else paint();
        window.addEventListener("pagehide", () => {
          music.removeEventListener("timeupdate", paintTrack);
          music.removeEventListener("loadedmetadata", paintTrack);
          if (!shared) music.pause();
        });
      }
      newsHide.addEventListener("click", () => {
        newsOpen = !newsOpen;
        writeNewsOpen(newsOpen);
        newsPanel.classList.toggle("is-hidden", !newsOpen);
        paint();
      });
      langRu.addEventListener("click", () => {
        locale = "ru";
        paint();
      });
      langEn.addEventListener("click", () => {
        locale = "en";
        paint();
      });
      bindLogin(screen, () => screen.classList.contains("is-ready"), () => handover.login, () => locale, (next) => {
        locale = next;
        paint();
      });
      paint();
      window.focus();
    }
  });
  require_screen();
})();
