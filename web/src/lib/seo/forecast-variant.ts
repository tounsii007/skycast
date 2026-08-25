// Time-window variants of the city weather page: /weather/<city>/tomorrow,
// /weekend, /14-days, /hourly. Each renders the full city page but leads with a
// variant-specific H1 + summary (and, for tomorrow/weekend, a focused day card).
import { VARIANT_TEMPLATES } from "./variant-locales";

export type ForecastVariant = "tomorrow" | "weekend" | "14-days" | "hourly";

export const FORECAST_VARIANTS: ForecastVariant[] = ["tomorrow", "weekend", "14-days", "hourly"];

// The four variants render the SAME city page with a variant-specific H1/summary,
// so indexing them for every pop≥1 hamlet created ~2M near-duplicate URLs (a
// helpful-content / scaled-content risk). Only cities with real "weather tomorrow
// in X"-type search demand get indexable variants; smaller places keep the variant
// pages (deep-linkable, noindex-follow) without adding thin duplicates to the index.
export const VARIANT_MIN_POP = 50_000;

export function isForecastVariant(s: string): s is ForecastVariant {
  return (FORECAST_VARIANTS as string[]).includes(s);
}

// Languages with localized variant copy — every language present in
// VARIANT_TEMPLATES (en + ar/fa + the machine-first set covering all SEO langs).
// EN is served on the un-prefixed route; an SEO language gets localized variant
// routes (/<lang>/weather/<city>/<variant>). Callers gate routing via this.
export function hasVariantLocale(lang: string): boolean {
  return Object.prototype.hasOwnProperty.call(VARIANT_TEMPLATES, lang);
}

/**
 * Localized strings for the four time-variant pages. Numbers arrive pre-formatted
 * (Western digits via fmtNum/round) and `range`/`temp` already carry their "°C",
 * so the templates only supply connective copy + word order. `cond` is the
 * already-localized condition label.
 */
export interface VariantStrings {
  metaTitle: Record<ForecastVariant, (c: string) => string>;
  metaDesc: Record<ForecastVariant, (c: string, co: string) => string>;
  h1: Record<ForecastVariant, (c: string) => string>;
  tomorrowLead: (c: string, co: string, cond: string, range: string, p: string) => string;
  weekendLead: (c: string, co: string, days: string) => string;
  weekendDay: (day: string, range: string, cond: string) => string;
  days14Lead: (c: string, co: string, lo: string, hi: string) => string;
  hourlyLead: (c: string, co: string, temp: string, cond: string) => string;
  /** Variant-specific FAQ question ("What's the weather tomorrow in {c}?" …); the
   *  answer reuses the already-localized lead, so only the question is templated. */
  faqQ: Record<ForecastVariant, (c: string) => string>;
  /** The ANSWER to faqQ. Used to be the page lead reused verbatim — which on a variant page
   *  is a data line ("Tomorrow in Berlin, Germany: cloudy, 12–21 °C, 30% chance"), so the FAQ
   *  opened by repeating the paragraph above it in fourteen words. */
  faqA: {
    tomorrow: (c: string, cond: string, range: string, p: string) => string;
    weekend: (c: string, days: string) => string;
    "14-days": (c: string, lo: string, hi: string) => string;
    hourly: (c: string, temp: string, cond: string) => string;
  };
  /**
   * Per-variant FAQ questions 2 and 3.
   *
   * Before these, a variant page carried its own question and then the CITY page's — so /hourly
   * and /14-days both asked "What will the weather be like tomorrow?", a page answering another
   * page's question, and the 172-word tail was byte-identical across all four variants. Measured
   * 22.08.2026: cross-variant strict similarity 0.530 (mean over 6 pairs x 5 cities).
   *
   * Answers take a NAMED bag rather than positional arguments: the weekend answer alone needs
   * six values, and a positional list that long is a transposition bug waiting to happen. Every
   * value arrives pre-formatted — Western digits via round()/localizeDigits, day and hour labels
   * already localized by the caller.
   */
  faqQ2: Record<ForecastVariant, (c: string) => string>;
  faqA2: Record<ForecastVariant, (v: Record<string, string>) => string>;
  faqQ3: Record<ForecastVariant, (c: string) => string>;
  faqA3: Record<ForecastVariant, (v: Record<string, string>) => string>;
  /** The hourly rain answer for a window with no wet hour in it. A real answer beats an empty
   *  slot, and "it will not rain" is the more useful reading of the same data. */
  faqA2HourlyDry: (v: Record<string, string>) => string;
  /** 14-day trend narrative — a second, data-driven unique paragraph (range,
   *  warmest/coolest day, wet-day count) beyond the lead. All values pre-formatted. */
  detail14: (lo: string, hi: string, hiDay: string, hiTemp: string, loDay: string, wet: string) => string;
}

// Interpolate {placeholders} in a flat template. Missing keys → "".
const sub = (t: string, v: Record<string, string>) =>
  (t ?? "").replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** Build the callable VariantStrings shape from a flat {key → template} map
 *  (lib/seo/variant-locales). The leads are pure interpolations, so every language
 *  is data — no per-language code. */
function build(M: Record<string, string>): VariantStrings {
  return {
    metaTitle: {
      tomorrow: (c) => sub(M["metaTitle.tomorrow"], { c }),
      weekend: (c) => sub(M["metaTitle.weekend"], { c }),
      "14-days": (c) => sub(M["metaTitle.14-days"], { c }),
      hourly: (c) => sub(M["metaTitle.hourly"], { c }),
    },
    metaDesc: {
      tomorrow: (c, co) => sub(M["metaDesc.tomorrow"], { c, co }),
      weekend: (c, co) => sub(M["metaDesc.weekend"], { c, co }),
      "14-days": (c, co) => sub(M["metaDesc.14-days"], { c, co }),
      hourly: (c, co) => sub(M["metaDesc.hourly"], { c, co }),
    },
    h1: {
      tomorrow: (c) => sub(M["h1.tomorrow"], { c }),
      weekend: (c) => sub(M["h1.weekend"], { c }),
      "14-days": (c) => sub(M["h1.14-days"], { c }),
      hourly: (c) => sub(M["h1.hourly"], { c }),
    },
    tomorrowLead: (c, co, cond, range, p) => sub(M.tomorrowLead, { c, co, cond, range, p }),
    weekendLead: (c, co, days) => sub(M.weekendLead, { c, co, days }),
    weekendDay: (day, range, cond) => sub(M.weekendDay, { day, range, cond }),
    days14Lead: (c, co, lo, hi) => sub(M.days14Lead, { c, co, lo, hi }),
    hourlyLead: (c, co, temp, cond) => sub(M.hourlyLead, { c, co, temp, cond }),
    faqQ: {
      tomorrow: (c) => sub(M["faqQ.tomorrow"], { c }),
      weekend: (c) => sub(M["faqQ.weekend"], { c }),
      "14-days": (c) => sub(M["faqQ.14-days"], { c }),
      hourly: (c) => sub(M["faqQ.hourly"], { c }),
    },
    faqA: {
      tomorrow: (c, cond, range, p) => sub(M["faqA.tomorrow"], { c, cond, range, p }),
      weekend: (c, days) => sub(M["faqA.weekend"], { c, days }),
      "14-days": (c, lo, hi) => sub(M["faqA.14-days"], { c, lo, hi }),
      hourly: (c, temp, cond) => sub(M["faqA.hourly"], { c, temp, cond }),
    },
    faqQ2: {
      tomorrow: (c) => sub(M["faqQ2.tomorrow"], { c }),
      weekend: (c) => sub(M["faqQ2.weekend"], { c }),
      "14-days": (c) => sub(M["faqQ2.14-days"], { c }),
      hourly: (c) => sub(M["faqQ2.hourly"], { c }),
    },
    faqA2: {
      tomorrow: (v) => sub(M["faqA2.tomorrow"], v),
      weekend: (v) => sub(M["faqA2.weekend"], v),
      "14-days": (v) => sub(M["faqA2.14-days"], v),
      hourly: (v) => sub(M["faqA2.hourly"], v),
    },
    faqQ3: {
      tomorrow: (c) => sub(M["faqQ3.tomorrow"], { c }),
      weekend: (c) => sub(M["faqQ3.weekend"], { c }),
      "14-days": (c) => sub(M["faqQ3.14-days"], { c }),
      hourly: (c) => sub(M["faqQ3.hourly"], { c }),
    },
    faqA3: {
      tomorrow: (v) => sub(M["faqA3.tomorrow"], v),
      weekend: (v) => sub(M["faqA3.weekend"], v),
      "14-days": (v) => sub(M["faqA3.14-days"], v),
      hourly: (v) => sub(M["faqA3.hourly"], v),
    },
    faqA2HourlyDry: (v) => sub(M["faqA2.hourlyDry"], v),
    detail14: (lo, hi, hiDay, hiTemp, loDay, wet) => sub(M["detail.14-days"], { lo, hi, hiDay, hiTemp, loDay, wet }),
  };
}

// Short nav-chip labels for the four variant cross-links. Kept compact (not the full H1)
// and localized for the major SEO markets; any other language falls back to English so the
// cross-links still render on every localized city page (weatherPrefix carries the /<lang>/).
export type VariantNav = Record<ForecastVariant, string>;

const VARIANT_NAV: Record<string, VariantNav> = {
  en: { tomorrow: "Tomorrow", weekend: "Weekend", "14-days": "14-Day", hourly: "Hourly" },
  de: { tomorrow: "Morgen", weekend: "Wochenende", "14-days": "14 Tage", hourly: "Stündlich" },
  es: { tomorrow: "Mañana", weekend: "Fin de semana", "14-days": "14 días", hourly: "Por horas" },
  fr: { tomorrow: "Demain", weekend: "Week-end", "14-days": "14 jours", hourly: "Par heure" },
  it: { tomorrow: "Domani", weekend: "Weekend", "14-days": "14 giorni", hourly: "Orario" },
  pt: { tomorrow: "Amanhã", weekend: "Fim de semana", "14-days": "14 dias", hourly: "Por hora" },
  nl: { tomorrow: "Morgen", weekend: "Weekend", "14-days": "14 dagen", hourly: "Per uur" },
  pl: { tomorrow: "Jutro", weekend: "Weekend", "14-days": "14 dni", hourly: "Godzinowo" },
  ru: { tomorrow: "Завтра", weekend: "Выходные", "14-days": "14 дней", hourly: "Почасовой" },
  ja: { tomorrow: "明日", weekend: "週末", "14-days": "14日間", hourly: "1時間ごと" },
  zh: { tomorrow: "明天", weekend: "周末", "14-days": "14天", hourly: "每小时" },
  ko: { tomorrow: "내일", weekend: "주말", "14-days": "14일", hourly: "시간별" },
  vi: { tomorrow: "Ngày mai", weekend: "Cuối tuần", "14-days": "14 ngày", hourly: "Theo giờ" },
  ar: { tomorrow: "غدًا", weekend: "نهاية الأسبوع", "14-days": "14 يومًا", hourly: "بالساعة" },
  fa: { tomorrow: "فردا", weekend: "آخر هفته", "14-days": "14 روزه", hourly: "ساعتی" },
  tr: { tomorrow: "Yarın", weekend: "Hafta sonu", "14-days": "14 gün", hourly: "Saatlik" },
};

/** Short, localized nav-chip labels for the variant cross-links (English fallback). */
export function variantNavLabels(lang: string): VariantNav {
  return VARIANT_NAV[lang] ?? VARIANT_NAV.en;
}

// Memoised per language (templates are static).
const CACHE = new Map<string, VariantStrings>();

/** Localized variant copy for `lang` (falls back to English for any language
 *  without its own variant copy — callers gate routing via `hasVariantLocale`). */
export function variantStrings(lang: string): VariantStrings {
  const key = hasVariantLocale(lang) ? lang : "en";
  let s = CACHE.get(key);
  if (!s) {
    s = build(VARIANT_TEMPLATES[key]);
    CACHE.set(key, s);
  }
  return s;
}
