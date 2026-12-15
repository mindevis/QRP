import { el } from "./dom";

export type Person = { id: number; name: string; surname: string; level: number; cash: number; bank: number };
export type Locale = "ru" | "en";

const copy = {
  ru: { kicker: "Персонаж", play: "Играть", leave: "Выйти", add: "Добавить", empty: "Персонажа ещё нет", level: "уровень", cash: "Наличные", bank: "Счёт", group: "Персонажи" },
  en: { kicker: "Character", play: "Play", leave: "Sign out", add: "Add", empty: "No character yet", level: "level", cash: "Cash", bank: "Account", group: "Characters" },
};

const enterIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>`;
const leaveIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>`;
const personIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"/><path d="M6 19.2c1.1-2.8 3.2-4.2 6-4.2s4.9 1.4 6 4.2"/></svg>`;
const plusIcon = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;

function money(value: number) {
  return String(Math.trunc(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function mountSelect(
  root: HTMLElement,
  roster: { name: string; id: string; characters: Person[] },
  locale: Locale,
  hooks: { onPlay: (id: number) => void; onLeave: () => void; onAdd: () => void; onLocale: (locale: Locale) => void },
) {
  let current = locale;
  let index = 0;
  const frame = el("div", "qrp-enter");
  frame.innerHTML = `
    <div class="qrp-enter__scene" aria-hidden="true"><img class="qrp-city" src="nui://qrp-auth/nui/loading/assets/city.jpg" alt=""></div>
    <div class="qrp-enter__veil" aria-hidden="true"></div>
    <img class="qrp-enter__logo" src="nui://qrp-core/nui/assets/qrp-logo.svg" alt="qRP">
    <div class="qrp-enter__stage"></div>
    <div class="qrp-enter__lang" data-locale="${current}" role="group" aria-label="Язык">
      <span class="qrp-enter__thumb" aria-hidden="true"></span>
      <button type="button" data-locale="ru" aria-pressed="${current === "ru"}">Русский</button>
      <button type="button" data-locale="en" aria-pressed="${current === "en"}">English</button>
    </div>`;
  root.append(frame);
  const stage = frame.querySelector(".qrp-enter__stage");
  const lang = frame.querySelector(".qrp-enter__lang");
  if (!stage || !lang) return;
  const board = stage;
  const switcher = lang;
  const text = () => copy[current];

  function paint() {
    const people = roster.characters;
    const person = people[index];
    const slots = people.length + (people.length < 3 ? 1 : 0);
    const shift = (16 + Math.max(slots, 1) * 220 + Math.max(0, slots - 1) * 12) / 2;
    const row = el("div", `qrp-enter__row${slots > 1 ? " has-more" : " has-cast"}`);
    row.style.setProperty("--qrp-shift", `${shift}px`);
    const form = el("form", "qrp-enter__form");
    if (person) {
      form.append(el("p", "qrp-enter__source", text().kicker));
      const title = el("h1", "qrp-enter__name", person.name);
      if (person.surname) title.append(el("span", "qrp-char__family", person.surname));
      const level = el("p", "qrp-cast__level");
      level.append(el("b", "", String(person.level)), document.createTextNode(` ${text().level}`));
      const actions = el("div", "qrp-enter__actions");
      const play = el("button", "qrp-enter__go");
      play.type = "button";
      play.dataset.act = "play";
      play.innerHTML = enterIcon;
      play.append(el("span", "", text().play));
      const out = el("button", "qrp-enter__out");
      out.type = "button";
      out.dataset.act = "leave";
      out.setAttribute("aria-label", text().leave);
      out.innerHTML = leaveIcon;
      actions.append(play, out);
      form.append(title, level, actions);
    } else {
      form.append(el("p", "qrp-enter__source", "FiveM"));
      if (roster.name) form.append(el("h1", "qrp-enter__name", roster.name));
      if (roster.id) form.append(el("p", "qrp-enter__id", roster.id));
      form.append(el("p", "qrp-char__empty", text().empty));
      const actions = el("div", "qrp-enter__actions is-leave");
      const out = el("button", "qrp-enter__out");
      out.type = "button";
      out.dataset.act = "leave";
      out.setAttribute("aria-label", text().leave);
      out.innerHTML = leaveIcon;
      actions.append(out);
      form.append(actions);
    }
    const cast = el("div", "qrp-enter__cast");
    cast.setAttribute("aria-label", text().group);
    people.forEach((item, cardIndex) => {
      const card = el("button", `qrp-cast${cardIndex === index ? " is-chosen" : ""}`);
      card.type = "button";
      card.style.setProperty("--qrp-cast-i", String(cardIndex));
      card.setAttribute("aria-pressed", String(cardIndex === index));
      card.dataset.index = String(cardIndex);
      const mark = el("span", "qrp-cast__mark");
      mark.innerHTML = personIcon;
      const name = el("p", "qrp-cast__name", item.name);
      if (item.surname) name.append(el("span", "", item.surname));
      const level = el("p", "qrp-cast__level");
      level.append(el("b", "", String(item.level)), document.createTextNode(` ${text().level}`));
      const list = document.createElement("dl");
      for (const key of ["cash", "bank"] as const) {
        const line = el("div");
        line.append(el("dt", "", text()[key]), el("dd", "", money(item[key])));
        list.append(line);
      }
      card.append(mark, name, level, list);
      cast.append(card);
    });
    if (people.length < 3) {
      const add = el("button", "qrp-add");
      add.type = "button";
      add.dataset.act = "add";
      add.style.setProperty("--qrp-cast-i", String(people.length));
      add.setAttribute("aria-label", text().add);
      add.innerHTML = plusIcon;
      add.append(el("span", "", text().add));
      cast.append(add);
    }
    row.append(form, cast);
    board.replaceChildren(row);
  }

  let played = false;
  const playByKey = (event: KeyboardEvent) => {
    if (event.repeat || played) return;
    if (event.key !== "Enter" && event.code !== "Enter" && event.keyCode !== 13) return;
    const person = roster.characters[index];
    if (!person) return;
    played = true;
    event.preventDefault();
    hooks.onPlay(person.id);
  };
  frame.tabIndex = -1;
  frame.addEventListener("keydown", playByKey);
  frame.addEventListener("keyup", playByKey);
  frame.focus();
  frame.addEventListener("click", (event) => {
    const node = (event.target as HTMLElement).closest("button");
    if (!node) return;
    if (node.dataset.locale === "ru" || node.dataset.locale === "en") {
      current = node.dataset.locale;
      switcher.setAttribute("data-locale", current);
      for (const item of switcher.querySelectorAll("button")) item.setAttribute("aria-pressed", String(item === node));
      hooks.onLocale(current);
      paint();
      return;
    }
    if (node.dataset.index) index = Number(node.dataset.index);
    if (node.dataset.act === "play") hooks.onPlay(roster.characters[index]?.id ?? 0);
    if (node.dataset.act === "leave") hooks.onLeave();
    if (node.dataset.act === "add") hooks.onAdd();
    if (node.dataset.index) paint();
  });
  frame.addEventListener("submit", (event) => event.preventDefault());
  paint();
}
