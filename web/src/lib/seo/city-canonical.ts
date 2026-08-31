import { cityPath } from "@/lib/seo/place-format";
import { resolveCityDb } from "@/lib/db/seo";
import type { City } from "@/lib/world-cities";

type PlaceLike = City & { slug?: string; shadowed?: boolean };

/**
 * ── A canonical URL has to resolve back to the page that names it ─────────────────────────────
 *
 * cityPath() gives the most-populous place of a name its clean two-level URL and a SHADOWED
 * same-name twin the region-qualified three-level one. The rule is right; what it cannot see is
 * whether the two-level URL it just built actually leads back here.
 *
 * Measured live on 31.08.2026:
 *
 *     /weather/india/rajasthan/rajgarh   renders Rājgarh   canonical → /weather/india/rajgarh
 *     /weather/india/rajgarh             renders RAIGARH   canonical → /weather/india/raigarh
 *
 * Rājgarh (Rajasthan) therefore names as its canonical a URL that serves a DIFFERENT CITY, which
 * in turn canonicalises somewhere else again. Rājgarh cannot be indexed at all, and whatever
 * signals it earns are handed to Raigarh. The breadcrumb on that page reads Home / India /
 * Rajasthan / Rājgarh, so the resolver knew the region perfectly well — the two-level URL simply
 * belongs to someone else, because "rajgarh" is also an ALIAS of the more populous Raigarh and the
 * alias wins the country-scoped lookup.
 *
 * That is not a Rājgarh problem. It is what happens whenever a place's own slug is also another
 * place's alias, and it is invisible from the place object alone: both directions of the lookup
 * have to be compared. So the three-level URL a request came in on is KEPT as the canonical unless
 * the two-level form provably resolves to the same place.
 *
 * ── Why this is not "canonical from the requested path" ───────────────────────────────────────
 *
 * The recurring failure this repo has hit before is a dead URL declaring itself canonical. This is
 * the opposite: nothing here trusts the request. The region segment was already validated against
 * the DB by the resolver (resolveCountryCity queries `region_slug = ?`), and the fallback below is
 * the SHORT path, not the requested one. An invented region cannot reach this code with a matching
 * `city.region`, and if the extra lookup fails for any reason the answer is exactly what
 * cityPath() alone would have said.
 *
 * ── Cost ──────────────────────────────────────────────────────────────────────────────────────
 *
 * One extra /resolve, only for three-level requests — the shadowed-twin corpus, not the city bulk
 * — and that call is cached for an hour in the API layer.
 */
export async function canonicalCityPath(city: PlaceLike, segments: string[]): Promise<string> {
  const own = cityPath(city);
  // Two-level (or bare) request: cityPath already had every fact it needed.
  if (segments.length !== 3) return own;
  const regionSeg = segments[1];
  // The resolver answered from the region the URL asked for — otherwise this is an ordinary
  // alias hit and the two-level canonical is correct.
  if (!city.region || city.region !== regionSeg) return own;

  // Both forms come from the ONE builder, so they cannot drift from what the sitemap emits.
  const long = cityPath({ ...city, shadowed: true });
  const short = cityPath({ ...city, shadowed: false });
  if (own === long) return own; // cityPath already chose the three-level form (shadowed flag set)

  try {
    // The short path minus its leading "/weather" — resolveCityDb takes ["<country>", "<city>"].
    const viaShort = await resolveCityDb(short.split("/").slice(2));
    // Same row → the short URL really does lead back here, so it is the canonical one and the
    // three-level twin consolidates onto it.
    if (viaShort && samePlace(viaShort as PlaceLike, city)) return short;
  } catch {
    return own; // store unavailable — say what we always said
  }
  return long;
}

/**
 * Is this the same row? Name and region alone are not enough — two Tāndās in Uttar Pradesh would
 * pass — so the coordinates decide. They come from the same DB column on both calls, so an exact
 * comparison is the right one; a tolerance would only let a genuinely different place through.
 */
function samePlace(a: PlaceLike, b: PlaceLike): boolean {
  return a.countryCode === b.countryCode && a.lat === b.lat && a.lon === b.lon;
}
