import type { PageLang } from "@/lib/seo/i18n-seo";
import { CLIMATE_CITY_LOCALES } from "./climate-city-locales";

// Which languages have a NATIVE per-city climate translation — derived directly from the locale
// maps so the gate can never drift from the copy. English is always implicitly included by callers.
// A language here is advertised as its own indexable /<lang>/climate/<city> twin (hreflang cluster);
// one absent canonicalises onto the English URL. Same contract as SUMMIT_TRANSLATED / SURFSPOT_*.
export const CLIMATE_CITY_TRANSLATED = new Set<PageLang>(Object.keys(CLIMATE_CITY_LOCALES) as PageLang[]);

/** True when `lang` has a native per-city climate translation (predicate for localizedHreflang). */
export function hasClimateCityLocale(lang: string): boolean {
  return CLIMATE_CITY_TRANSLATED.has(lang as PageLang);
}
