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
import { AMBIGUOUS_SLUGS, SAME_REGION_SLUGS, AMBIGUOUS_TWINS } from "@/generated/ambiguous-slugs";
import { citySlug, countrySlug } from "./place-format";
import { localizedRegion } from "@/lib/place-i18n";
import type { PageLang } from "./i18n-seo";
import { REGION_NAME_SLUGS, REGION_COLLISION_MAX_POP } from "./region-name-slugs";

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
  if (!isAmbiguousPlace(city) && !collidesWithRegionName(city)) return cityLoc;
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

/**
 * Does this place's name collide with an admin1 REGION of the same country?
 *
 * `/weather/germany/sachsen` is a village of ~1,700 in Bavaria; "Wetter Sachsen" means the federal
 * state. AMBIGUOUS_SLUGS cannot see this — it records place-vs-place collisions, and there is only
 * one settlement called Sachsen — so the heading read "Sachsen Weather" and competed with the
 * state's own hub for the state's query.
 *
 * Two guards keep the rule from firing the wrong way round. It requires the colliding region to be
 * a DIFFERENT one from the place's own (Madrid the city sits in a region named after it, and does
 * not need disambiguating from itself), and the place to be under REGION_COLLISION_MAX_POP (Madrid,
 * Valencia, Tokyo, Osaka, Rio and São Paulo are the intent for their own names; a village is not).
 */
export function collidesWithRegionName(city: Pick<City, "countryCode" | "name" | "slug" | "pop" | "region">): boolean {
  if ((city.pop ?? 0) >= REGION_COLLISION_MAX_POP) return false;
  const regions = REGION_NAME_SLUGS[city.countryCode];
  if (!regions) return false;
  const slug = city.slug && city.slug.length ? city.slug : citySlug(city as City);
  return regions.includes(slug) && slug !== city.region;
}

/**
 * The OTHER places of this name in the same country, as ready-to-render links.
 *
 * Naming the region in the heading tells a visitor WHICH Friedberg they are on; it does not
 * get them to the one they wanted. This closes that gap, and does a second job on the way:
 * the twins are shadowed, so their region-qualified pages have almost no inbound links —
 * this is one, from the most relevant page there is.
 *
 * Returns [] for a unique name, and for the twins' own pages skips the entry pointing at
 * themselves, so a page never links to itself.
 */
export function sameNameTwins(
  city: City,
  lang: PageLang,
  langPrefix: string,
): { href: string; label: string }[] {
  const slug = city.slug && city.slug.length ? city.slug : citySlug(city);
  const regions = AMBIGUOUS_TWINS.get(`${city.countryCode}/${slug}`);
  if (!regions) return [];
  const cs = countrySlug(city.countryCode);
  return regions
    .filter(([regionSlug]) => regionSlug !== city.region)
    .map(([regionSlug, regionName, primary]) => ({
      // The most populous twin holds the BARE URL — its region-qualified form is not the page
      // Google was given, so linking it there would point at a canonical that redirects away.
      href: primary
        ? `${langPrefix}/weather/${cs}/${slug}`
        : `${langPrefix}/weather/${cs}/${regionSlug}/${slug}`,
      // The region name is the whole point of the link, so it is localized like the heading is.
      label: `${city.name} (${localizedRegion(regionName, lang) || regionName})`,
    }));
}
