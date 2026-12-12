import { bindLogin, type LoginView } from "../auth/view";
import { qrpNews, type NewsItem, type NewsSource } from "../../../qrp-news/src/module";
import { qrpRadio, type RadioTrack } from "../../../qrp-radio/src/module";
import { locales, type LocaleId } from "./copy";
import { sceneMotion, trackScene } from "./scene";

type Handover = {
  radio?: Partial<typeof qrpRadio>;
  news?: Partial<typeof qrpNews>;
  login?: LoginView;
};

declare global {
  interface Window {
    nuiHandoverData?: Handover;
  }
}

function node<T extends Element>(selector: string, kind: new () => T): T {
  const found = document.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(selector);
  return found;
}

const preview = location.protocol === "http:" || location.protocol === "https:";
const handover = window.nuiHandoverData ?? {};
const radioState = {
  enabled: handover.radio?.enabled ?? qrpRadio.enabled,
  station: handover.radio?.station ?? qrpRadio.station,
  volume: handover.radio?.volume ?? qrpRadio.volume,
  tracks: handover.radio?.tracks ?? qrpRadio.tracks,
};
const newsState = {
  enabled: handover.news?.enabled ?? qrpNews.enabled,
  sources: handover.news?.sources ?? qrpNews.sources,
  items: handover.news?.items ?? qrpNews.items,
};

function previewEnabled(name: string, fallback: boolean) {
  if (!preview) return fallback;
  const value = new URLSearchParams(location.search).get(name);
  if (value === "on") return true;
  if (value === "off") return false;
  return fallback;
}

const playableTracks = radioState.tracks.filter((item) => item.file.trim() !== "");
const radioEnabled = previewEnabled("radio", radioState.enabled);
const newsEnabled = previewEnabled("news", newsState.enabled);
const radioOn = radioEnabled && playableTracks.length > 0;
const screen = node(".qrp-load", HTMLElement);
screen.dataset.radio = radioOn ? "on" : "off";
screen.dataset.news = newsEnabled ? "on" : "off";
node("#qrp-logo", HTMLImageElement).src = preview
  ? "/qrp/qrp-core/nui/assets/qrp-logo.svg"
  : "./assets/qrp-logo.svg";

const NEWS_KEY = "qrp-auth-news";
const readNewsOpen = () => {
  try {
    return localStorage.getItem(NEWS_KEY) !== "hidden";
  } catch {
    return true;
  }
};
const writeNewsOpen = (open: boolean) => {
  try {
    localStorage.setItem(NEWS_KEY, open ? "shown" : "hidden");
  } catch {
    /* keep the current visit */
  }
};

const status = node("#load-status", HTMLElement);
const detail = node("#load-detail", HTMLElement);
const progressLabel = node("#load-progress-label", HTMLElement);
const percent = node("#load-percent", HTMLElement);
const fill = node("#load-fill", HTMLElement);
const track = node('[role="progressbar"]', HTMLElement);
const filesLabel = node("#load-files-label", HTMLElement);
const files = node("#load-files", HTMLElement);
const ofLabel = node("#load-of", HTMLElement);
const total = node("#load-total", HTMLElement);
const world = node("#load-world", HTMLElement);
const stages = [...document.querySelectorAll(".qrp-load__stages li")];
const hint = node(".hint", HTMLElement);
const hintKey = node("#hint-key", HTMLElement);
const hintTitle = node("#hint-title", HTMLElement);
const hintText = node("#hint-text", HTMLElement);
const dots = [...document.querySelectorAll(".hint-dots i")];
const langGroup = node(".qrp-lang", HTMLElement);
const langRu = node("#lang-ru", HTMLButtonElement);
const langEn = node("#lang-en", HTMLButtonElement);
const newsPanel = node("#load-news-panel", HTMLElement);
const newsHide = node("#load-news-hide", HTMLButtonElement);
const newsTitle = node("#load-news-title", HTMLElement);
const newsList = node("#load-news", HTMLElement);
const scene = node("#load-scene", HTMLImageElement);
const offer = node("#load-offer", HTMLElement);
const offerBefore = node("#offer-before", HTMLElement);
const offerKey = node("#offer-key", HTMLElement);
const offerAfter = node("#offer-after", HTMLElement);
const fileTotal = 842;
let value = 0;
let hintIndex = 0;
let locale: LocaleId = "ru";
let newsOpen = readNewsOpen();
let journalTitles: string[] = [];
let journalState: "loading" | "ready" | "empty" = "loading";
newsPanel.classList.toggle("is-hidden", !newsOpen);

const stageIndex = () => (value >= 100 ? 4 : value >= 80 ? 3 : value >= 55 ? 2 : value >= 22 ? 1 : 0);
const newsRows = () => {
  const manual = newsState.items.map((item: NewsItem) => item.title).filter(Boolean);
  if (journalState === "ready") return [...manual, ...journalTitles];
  if (manual.length) return manual;
  const text = locales[locale];
  return [journalState === "loading" ? text.newsLoading : text.newsEmpty];
};

let paint = () => {
  const text = locales[locale];
  const shown = Math.round(value);
  const step = stageIndex();
  percent.textContent = `${shown}%`;
  fill.style.width = `${shown}%`;
  track.setAttribute("aria-valuenow", String(shown));
  track.setAttribute("aria-label", text.progress);
  status.textContent = text.status[Math.min(step, text.status.length - 1)] ?? "";
  detail.textContent = text.detail;
  progressLabel.textContent = text.progress;
  filesLabel.textContent = text.files;
  ofLabel.textContent = text.of;
  world.textContent = text.world;
  world.hidden = step < 2;
  stages.forEach((item, index) => {
    item.textContent = text.stages[index] ?? "";
    item.classList.toggle("is-done", index < step);
    item.classList.toggle("is-current", index === step || (step === 4 && index === 3));
  });
  files.textContent = String(step <= 1 ? Math.round((Math.min(value, 55) / 55) * fileTotal) : fileTotal);
  const [key, title, body] = text.hints[hintIndex] ?? ["", "", ""];
  hintKey.textContent = key;
  hintTitle.textContent = title;
  hintText.textContent = body;
  dots.forEach((dot, index) => dot.classList.toggle("active", index === hintIndex));
  hint.setAttribute("aria-label", text.hintLabel);
  newsTitle.textContent = text.news;
  newsHide.setAttribute("aria-label", newsOpen ? text.hideNews : text.showNews);
  newsHide.setAttribute("aria-pressed", String(!newsOpen));
  newsList.replaceChildren(...newsRows().map((item) => {
    const row = document.createElement("li");
    row.textContent = item;
    return row;
  }));
  langGroup.setAttribute("aria-label", text.language);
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
  offerBefore.textContent = text.enterBefore;
  offerKey.textContent = text.enterKey;
  offerAfter.textContent = text.enterAfter;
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
  const pages = newsState.sources.find((source: NewsSource): source is Extract<NewsSource, { kind: "github-pages" }> => source.kind === "github-pages");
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

type PreviewTrack = { title: string; src: string };

type PreviewRadio = {
  audio: HTMLAudioElement;
  booted: boolean;
  soundOn: boolean;
  title: string;
  tracks: PreviewTrack[];
  trackIndex: number;
  onEnded?: () => void;
};

function previewRadio(): PreviewRadio | null {
  if (!preview) return null;
  try {
    const host = window.parent as Window & { __qrpRadio?: PreviewRadio };
    if (!host || host === window) return null;
    if (!host.__qrpRadio) {
      const HostAudio = (host as unknown as { Audio: typeof Audio }).Audio;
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
  const tracks = playableTracks.map((item: RadioTrack) => ({
    title: item.title,
    src: preview ? `/qrp/qrp-radio/${item.file}` : `./assets/${item.file.split("/").pop() ?? item.file}`,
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
  const clock = (seconds: number) => {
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
    const text = locales[locale];
    transport.setAttribute("aria-label", text.player);
    trackPrev.setAttribute("aria-label", text.prev);
    trackNext.setAttribute("aria-label", text.next);
    const onAir = shared ? shared.soundOn && !music.paused : soundOn;
    toggleBtn.setAttribute("aria-label", onAir ? text.pause : text.play);
    trackTitle.textContent = shared?.title || tracks[trackIndex]?.title || "";
    radio.classList.toggle("is-off", !onAir);
    radioLive.textContent = onAir ? text.onAir : text.offAir;
  };
  const paintScreen = paint;
  paint = () => {
    paintScreen();
    paintRadio();
  };
  const setMusic = async (on: boolean) => {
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
  const showTrack = (index: number) => {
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
