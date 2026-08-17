// ── Same-name places: say WHICH one this is ──────────────────────────────────────────────────
//
// `/weather/germany/friedberg` serves Bavaria's Friedberg (29,953) because it out-populates
// Hesse's (27,484) by 8%. Until now both pages — and both three-level URLs — rendered the very
// same heading, "Weather in Friedberg, Germany". A visitor could not tell which town they had
// landed on, and to a crawler the pages looked like duplicates of each other.
//
// The fix is deliberately NOT a URL change: appending the region to the heading and title costs
// no migration, no redirect and no new URL grammar, and it resolves both problems at once.
// AMBIGUOUS_SLUGS lists the 4,672 slugs that more than one distinct settlement holds inside one
// country (duplicate records already collapsed by the generator).
import type { City } from "@/lib/world-cities";
import { AMBIGUOUS_SLUGS, SAME_REGION_SLUGS } from "@/generated/ambiguous-slugs";
import { citySlug } from "./place-format";
import { localizedRegion } from "@/lib/place-i18n";
import type { PageLang } from "./i18n-seo";

/** Does another settlement in this country carry the same slug? */
export function isAmbiguousPlace(city: Pick<City, "countryCode" | "name" | "slug">): boolean {
  const slug = city.slug && city.slug.length ? city.slug : citySlug(city as City);
  return AMBIGUOUS_SLUGS.has(`${city.countryCode}/${slug}`);
}

/**
 * The city's display name, with its region appended where the name alone is ambiguous:
 * "Friedberg" → "Friedberg (Hessen)". Returns `cityLoc` unchanged when the name is unique in the
 * country, or when the place carries no region to name — a bare name beats an empty parenthesis.
 *
 * `cityLoc` is passed in rather than derived so the caller keeps control of localization (the
 * page already resolved the localized city name for its own heading).
 */
export function cityLabelWithRegion(cityLoc: string, city: City, lang: PageLang): string {
  if (!isAmbiguousPlace(city)) return cityLoc;
  // Where the twins share a region the label would REPEAT rather than distinguish: both Rheinaus
  // sit in Baden-Württemberg, both Oelsnitzes in Saxony, both Wickedes in NRW. Printing
  // "Rheinau (Baden-Württemberg)" on two different pages is worse than printing neither, because
  // it asserts a difference that is not there.
  //
  // The level below — the district — would separate them, but the store keeps admin2 only as a
  // numeric code (8632068), with no name to render. Distinguishing these 952 slugs therefore
  // needs district NAMES imported first; until then, staying silent is the honest option.
  const slug = city.slug && city.slug.length ? city.slug : citySlug(city);
  if (SAME_REGION_SLUGS.has(`${city.countryCode}/${slug}`)) return cityLoc;
  const region = localizedRegion(city.regionName, lang);
  return region && region !== cityLoc ? `${cityLoc} (${region})` : cityLoc;
}
