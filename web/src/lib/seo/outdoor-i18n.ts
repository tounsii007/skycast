import type { PageLang } from "@/lib/seo/i18n-seo";
import { OUTDOOR_LOCALES } from "@/lib/seo/outdoor-locales";

// The set of languages with a native outdoor-weather (outdoor.*) dictionary. English is always
// available inline; a language here gets a real indexable /<lang>/outdoor-weather/<city> twin
// and joins the hreflang cluster. A language NOT here canonicalises onto the English URL.
export const OUTDOOR_TRANSLATED = new Set<PageLang>(Object.keys(OUTDOOR_LOCALES) as PageLang[]);

export function hasOutdoorLocale(lang: string): boolean {
  return OUTDOOR_TRANSLATED.has(lang as PageLang);
}
