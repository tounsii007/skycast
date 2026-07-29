import type { PageLang } from "@/lib/seo/i18n-seo";
import { SURFSPOT_LOCALES } from "./surfspot-locales";

// Which languages have a NATIVE /surf-spots translation — derived directly from the locale maps so
// the gate can never drift from the actual copy. English is always implicitly included by callers.
// A language here is advertised as its own indexable /<lang>/surf-spots twin (hreflang cluster);
// one absent canonicalises onto the English URL. Same contract as SUMMIT_TRANSLATED / FLOOD_TRANSLATED.
export const SURFSPOT_TRANSLATED = new Set<PageLang>(Object.keys(SURFSPOT_LOCALES) as PageLang[]);

/** True when `lang` has a native surf-spot translation (predicate for localizedHreflang). */
export function hasSurfSpotLocale(lang: string): boolean {
  return SURFSPOT_TRANSLATED.has(lang as PageLang);
}
