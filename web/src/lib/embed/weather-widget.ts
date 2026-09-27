import { dtf } from "@/lib/intl-cache";
/**
 * The embeddable weather widget: a self-contained HTML document that third-party sites frame with
 * an <iframe>, served by app/embed/weather/route.ts.
 *
 * WHY IT EXISTS. Bing Webmaster (17.09.2026) listed "Your site lacks inbound links from
 * high-quality domains": one referring domain in total. A widget that site owners put on their own
 * pages carries a followed link back to the city page it shows, which is the one backlink source
 * the code itself can offer. Sister site WetterGetter has had the same motor since v2.2.176.
 *
 * WHY A ROUTE HANDLER AND NOT A PAGE. Every page renders inside RootDocument: navigation, footer,
 * AdSense with its consent defaults, analytics and the service worker. None of that belongs inside
 * somebody else's iframe, and the ads would even break AdSense policy there. So this module builds
 * the whole document as a string, inline-styled, with no script at all.
 *
 * PURE: no fetch, no DB. The route resolves the place and the forecast, this renders them.
 */
import type { WeatherKind } from "@/lib/types";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";

export type WidgetTheme = "light" | "dark";
export type WidgetUnit = "c" | "f";

export interface WidgetDay {
  /** ISO date of the local day, YYYY-MM-DD. */
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
}

export interface WidgetData {
  /** BCP 47 tag for <html lang> and weekday names. */
  locale: string;
  rtl: boolean;
  /** City name in the page language. */
  city: string;
  /** Country name in the page language (may be ""). */
  country: string;
  /** Absolute URL of the city page this widget links back to. */
  href: string;
  temperature: number;
  kind: WeatherKind;
  /** Localized condition label for the current weather. */
  condition: string;
  days: WidgetDay[];
  /** Kind of each day, parallel to `days`. */
  dayKinds: WeatherKind[];
  unit: WidgetUnit;
  theme: WidgetTheme;
}

const ICON: Record<WeatherKind, string> = {
  clear: "☀️",
  partly: "⛅",
  cloudy: "☁️",
  fog: "🌫️",
  drizzle: "🌦️",
  rain: "🌧️",
  snow: "🌨️",
  thunder: "⛈️",
};

/** Emoji icon for a weather kind — no image, no font, nothing for the host page to load. */
export function widgetIcon(kind: WeatherKind): string {
  return ICON[kind] ?? ICON.cloudy;
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Whole degrees in the requested unit, with a real minus sign. */
export function formatTemp(celsius: number, unit: WidgetUnit): string {
  const v = Math.round(unit === "f" ? celsius * 1.8 + 32 : celsius);
  return `${v < 0 ? "−" : ""}${Math.abs(v)}°`;
}

/** Short weekday of a local calendar date. The date carries no zone, so it is read as UTC noon and
 *  formatted in UTC: the weekday of "2026-09-17" is the same everywhere. */
export function weekday(date: string, locale: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  try {
    return dtf(locale, { weekday: "short", timeZone: "UTC" }).format(d);
  } catch {
    return new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(d);
  }
}

const PALETTE: Record<WidgetTheme, { bg: string; fg: string; soft: string; line: string; link: string }> = {
  light: { bg: "#ffffff", fg: "#0f172a", soft: "#475569", line: "#e2e8f0", link: "#0369a1" },
  dark: { bg: "#0f172a", fg: "#f8fafc", soft: "#cbd5e1", line: "#334155", link: "#7dd3fc" },
};

/** The complete widget document. Every dynamic value is escaped. */
export function renderWidgetHtml(w: WidgetData): string {
  const p = PALETTE[w.theme] ?? PALETTE.light;
  const place = w.country ? `${w.city}, ${w.country}` : w.city;
  const days = w.days
    .map((d, i) => {
      const kind = w.dayKinds[i] ?? "cloudy";
      return (
        `<li><span class="d">${escapeHtml(weekday(d.date, w.locale))}</span>` +
        `<span class="i" aria-hidden="true">${widgetIcon(kind)}</span>` +
        `<span class="t"><b>${formatTemp(d.tempMax, w.unit)}</b> ${formatTemp(d.tempMin, w.unit)}</span></li>`
      );
    })
    .join("");
  return (
    `<!doctype html><html lang="${escapeHtml(w.locale)}" dir="${w.rtl ? "rtl" : "ltr"}"><head>` +
    `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta name="robots" content="noindex,follow">` +
    `<title>${escapeHtml(place)}</title>` +
    `<style>` +
    `*{box-sizing:border-box;margin:0;padding:0}` +
    `html,body{background:${p.bg};color:${p.fg};font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}` +
    `.w{padding:12px 14px;border:1px solid ${p.line};border-radius:12px;max-width:100%}` +
    `.h{display:flex;align-items:center;gap:10px}` +
    `.n{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}` +
    `.c{color:${p.soft};font-size:13px}` +
    `.now{font-size:34px;font-weight:600;margin-inline-start:auto}` +
    `.ic{font-size:30px}` +
    `ul{list-style:none;display:flex;gap:6px;margin-top:10px;border-top:1px solid ${p.line};padding-top:8px}` +
    `li{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0}` +
    `.d{color:${p.soft};font-size:12px}.i{font-size:18px}.t{font-size:12px;white-space:nowrap}` +
    `a{color:${p.link};text-decoration:none;font-size:12px;display:block;margin-top:8px;text-align:end}` +
    `a:hover{text-decoration:underline}` +
    `</style></head><body><div class="w">` +
    `<div class="h"><span class="ic" aria-hidden="true">${widgetIcon(w.kind)}</span>` +
    `<div style="min-width:0"><div class="n">${escapeHtml(place)}</div><div class="c">${escapeHtml(w.condition)}</div></div>` +
    `<div class="now">${formatTemp(w.temperature, w.unit)}</div></div>` +
    (days ? `<ul>${days}</ul>` : "") +
    // The backlink. target=_blank because a click must leave the host's iframe, not replace it.
    `<a href="${escapeHtml(w.href)}" target="_blank" rel="noopener">${escapeHtml(w.city)} · Weathervio</a>` +
    `</div></body></html>`
  );
}

/** A small, still self-contained document for a place that does not resolve. Not a 404 page with
 *  site chrome: it sits inside someone else's layout. */
export function renderWidgetError(theme: WidgetTheme): string {
  const p = PALETTE[theme] ?? PALETTE.light;
  return (
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">` +
    `<title>Weathervio</title></head>` +
    `<body style="margin:0;background:${p.bg};color:${p.soft};font:13px system-ui,sans-serif;padding:12px">` +
    `<a href="https://weathervio.com/" target="_blank" rel="noopener" style="color:${p.link}">Weathervio</a>` +
    `</body></html>`
  );
}

/** A place path is 2 or 3 slug segments; anything else is not a city URL. */
const PLACE_RE = /^[a-z0-9-]{1,80}(?:\/[a-z0-9-]{1,80}){1,2}$/;

/** Query string → widget options. Anything malformed falls back to a safe default; `place` is null
 *  when it is not a city path. */
export function parseWidgetParams(sp: URLSearchParams) {
  const rawPlace = (sp.get("place") ?? "").trim().toLowerCase().replace(/^\/+|\/+$/g, "").replace(/^weather\//, "");
  const place = PLACE_RE.test(rawPlace) ? rawPlace : null;
  const l = (sp.get("lang") ?? "en").trim().toLowerCase();
  const lang: PageLang = l === "en" || !isSeoLang(l) ? "en" : l;
  const unit: WidgetUnit = sp.get("unit") === "f" ? "f" : "c";
  const theme: WidgetTheme = sp.get("theme") === "dark" ? "dark" : "light";
  const n = Number.parseInt(sp.get("days") ?? "3", 10);
  const days = Number.isFinite(n) ? Math.min(5, Math.max(0, n)) : 3;
  return { place, lang, unit, theme, days };
}
