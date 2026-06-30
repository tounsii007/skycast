// Time-window variants of the city weather page: /weather/<city>/tomorrow,
// /weekend, /14-days, /hourly. Each renders the full city page but leads with a
// variant-specific H1 + summary (and, for tomorrow/weekend, a focused day card).
import { VARIANT_TEMPLATES } from "./variant-locales";

export type ForecastVariant = "tomorrow" | "weekend" | "14-days" | "hourly";

export const FORECAST_VARIANTS: ForecastVariant[] = ["tomorrow", "weekend", "14-days", "hourly"];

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
  };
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
