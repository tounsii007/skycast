import type { PageLang } from "@/lib/seo/i18n-seo";
import { WEATHER_RECORDS_LOCALES } from "@/lib/seo/weather-records-locales";

// The set of languages with a native weather-records (records.*) dictionary. English is always
// available inline; a language here gets a real indexable /<lang>/weather-records/<country> twin
// and joins the hreflang cluster. A language NOT here canonicalises onto the English URL.
export const WEATHER_RECORDS_TRANSLATED = new Set<PageLang>(Object.keys(WEATHER_RECORDS_LOCALES) as PageLang[]);

export function hasWeatherRecordsLocale(lang: string): boolean {
  return WEATHER_RECORDS_TRANSLATED.has(lang as PageLang);
}
