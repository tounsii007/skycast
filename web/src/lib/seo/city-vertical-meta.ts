// The meta description for a per-CITY secondary vertical (/uv-index, /solar-weather, /air-quality,
// …), built from the same evergreen paragraph the page body already renders.
//
// The problem, in the same shape as the curated verticals but two orders of magnitude larger:
// each of these views ships ONE metaDesc template across every city in it. /uv-index alone is
// ~57,000 canonical URLs, ~228,000 once the language twins count — all with the same sentence and
// two words swapped. The city-vertical-context paragraph was written precisely because those
// pages carried no place-specific text; it is exact for every city (derived from latitude alone),
// evergreen across crawls, and already translated into all 34 languages. It is the natural lead.
//
// Live readings are deliberately NOT used here: they are different on the next crawl, so they
// distinguish nothing, and a description that contradicts the page an hour later is worse than a
// generic one. The paragraph's variant is chosen from a hash of the place, so the same city keeps
// the same opening sentence across crawls while neighbours differ.
//
// Where the paragraph is unavailable — a place with no finite latitude, or a language whose
// context copy has not landed — composeMetaDesc falls back to the plain template, unchanged.
import { cityVerticalContext, type ContextView } from "./city-vertical-context";
import { composeMetaDesc } from "./meta-description";
import { deVerticalLead } from "./de-city-copy";
import type { PageLang } from "./i18n-seo";

/** `base` is the vertical's existing metaDesc template, already interpolated and localized.
 *  `place` is the SAME object the body passes to cityVerticalContext, so the sentence a searcher
 *  reads in the SERP is the sentence that opens the page. */
export function cityVerticalDescription(
  view: ContextView,
  lang: PageLang,
  place: { name: string; lat: number; countryCode?: string; slug?: string },
  base: string,
): string {
  // Deutsche Orte auf der deutschen Fassung bekommen ihren eigenen Absatz als Lead. Der
  // sonnengeometrische beginnt mit dem Breitengrad, und das ist der Satz, den composeMetaDesc
  // behaelt - auf Deutsch stand damit vor jeder Nebenansicht "Berlin liegt bei 52,5 Grad Nord".
  // Siehe lib/seo/de-city-copy (deVerticalLead). Faellt er aus, bleibt alles wie bisher.
  return composeMetaDesc(deVerticalLead(view, lang, place) ?? cityVerticalContext(view, lang, place), base);
}

/**
 * Same thing for the forecast-window variants of the primary city page (/weather/<city>/tomorrow,
 * …/weekend). ONLY those two: the 14-day and hourly variants measured neither thin nor duplicate
 * and carry no evergreen paragraph in the body either, and the un-suffixed city page measured
 * 0.10 sibling similarity — none of the three needs a lead, so none gets one. Keeping that rule
 * here rather than at four call sites means the metadata and CityWeather cannot drift apart.
 */
export function windowVariantDescription(
  variant: string | null | undefined,
  lang: PageLang,
  place: { name: string; lat: number; countryCode?: string },
  base: string,
): string {
  return variant === "tomorrow" || variant === "weekend"
    ? cityVerticalDescription(variant, lang, place, base)
    : base;
}
