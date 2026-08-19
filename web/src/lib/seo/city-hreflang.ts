import { citySecondaryIndexableLang } from "@/lib/seo/robots";

/**
 * Drop the `/<lang>/` alternates of a per-city hreflang cluster whose twins are noindex.
 *
 * The secondary per-city verticals index their ENGLISH page from 50k (SECONDARY_CITY_MIN_POP)
 * but their localized twins only from 500k (LOCALIZED_SECONDARY_MIN_POP — cityDataRobotsLang).
 * The clusters were built before that second floor existed, so every English page kept
 * advertising all 33 `/<lang>/` alternates regardless of population: measured live on
 * 19.08.2026, /air-quality/pakistan/bhawana emitted 35 alternates of which 33 answer with
 * `noindex, follow`.
 *
 * That is not a cosmetic mismatch. hreflang is a CRAWL instruction: Google fetches every
 * advertised alternate to verify the annotation is reciprocal, and only then learns the page
 * is noindex. With ~49k cities in the sitemap's secondary-vertical corpus and only the top
 * ~2% clearing the localized floor, the annotation was inviting millions of fetches that
 * cannot ever produce an indexed URL — on a property whose crawl rate Google had already cut
 * from 103k to 28k requests/day.
 *
 * Filtering per language (rather than returning the whole map or `selfHreflang`) keeps this
 * correct if the localized gate ever stops being uniform across languages: today
 * cityDataRobotsLang ignores WHICH non-English language it is handed, so a city either keeps
 * every alternate or none, but nothing here depends on that.
 *
 * `en` and `x-default` always survive — they point at the bare English path, which is the
 * page doing the advertising. A gated city therefore ends up with exactly the annotation
 * selfHreflang() emits for a genuinely single-language page.
 */
export function cityHreflang(
  languages: Record<string, string>,
  city: { pop: number; shadowed?: boolean },
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [lang, href] of Object.entries(languages)) {
    if (lang === "en" || lang === "x-default" || citySecondaryIndexableLang(city, lang)) out[lang] = href;
  }
  return out;
}
