export type LocaleId = "ru" | "en";

type Hint = readonly [string, string, string];

type Locale = {
  detail: string;
  files: string;
  world: string;
  of: string;
  onAir: string;
  offAir: string;
  play: string;
  pause: string;
  prev: string;
  next: string;
  player: string;
  progress: string;
  language: string;
  hintLabel: string;
  news: string;
  hideNews: string;
  showNews: string;
  newsLoading: string;
  newsEmpty: string;
  enterBefore: string;
  enterKey: string;
  enterAfter: string;
  hints: readonly Hint[];
  stages: readonly string[];
  status: readonly string[];
};

export const locales: Record<LocaleId, Locale> = {
  ru: {
    detail: "При первом входе загрузка может занять больше времени.",
    files: "Загружено файлов",
    world: "Подготовка мира",
    of: "из",
    onAir: "В эфире",
    offAir: "Не в эфире",
    play: "Играть",
    pause: "Пауза",
    prev: "Предыдущий трек",
    next: "Следующий трек",
    player: "Плеер",
    progress: "Загрузка",
    language: "Язык",
    hintLabel: "Подсказка",
    news: "Новости",
    hideNews: "Скрыть новости",
    showNews: "Показать новости",
    newsLoading: "Читаем журнал…",
    newsEmpty: "Журнал на GitHub Pages сейчас недоступен.",
    enterBefore: "Нажмите",
    enterKey: "Enter",
    enterAfter: "чтобы продолжить",
    hints: [
      ["F1", "Всё под рукой", "Меню персонажа: статистика, настройки и админ."],
      ["TAB", "Быстрый доступ", "Нажмите TAB в игре, чтобы сразу открыть инвентарь."],
      ["T", "Начните разговор", "Нажмите T в игре, чтобы открыть чат."],
    ],
    stages: ["Подключение", "Файлы", "Мир", "Вход"],
    status: ["Подключение к серверу", "Загрузка файлов", "Подготовка мира", "Ожидание входа"],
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
    newsLoading: "Reading the journal…",
    newsEmpty: "The GitHub Pages journal is unavailable.",
    enterBefore: "Press",
    enterKey: "Enter",
    enterAfter: "to continue",
    hints: [
      ["F1", "Everything at hand", "Character menu: statistics, settings, and admin."],
      ["TAB", "Quick access", "Press TAB in game to open the inventory right away."],
      ["T", "Start a conversation", "Press T in game to open the chat."],
    ],
    stages: ["Connection", "Files", "World", "Sign in"],
    status: ["Connecting to the server", "Downloading files", "Preparing the world", "Waiting for sign in"],
  },
};
