// Reverse geocoding from OUR OWN place store — the single implementation, shared by the
// `/api/revgeo` route (browser lookups) and `reverseGeocodeDirect` (SSR/ISR page renders).
//
// It lives in its own module because the two callers drifted once already, and expensively.
// BigDataCloud's `reverse-geocode-client` endpoint is CLIENT-ONLY by their terms; proxying it
// server-side got our IP banned outright ("this endpoint does not support server-side operations
// … your ip address is now banned"), which the backend passthrough turns into a 400 on every
// single call. The route was moved to the local store at that point — but the SSR helper was not,
// so every compare-page render kept firing two calls that could only ever fail. Sharing the code
// is what stops that from happening a third time.
//
// We already own the better source anyway: 7.4M places in Postgres with the same
// nearest-neighbour indexes /api/place uses, plus the app's own city/region/country localisation.
// One indexed query instead of a WAN round-trip, and the coordinate never leaves our own
// infrastructure.
import "server-only";
import { nearestNamedPlace, regionDisplayName, topCitiesOf } from "@/lib/db/seo";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { cachedJson } from "@/lib/server/kv-cache";
import { coarsenCoord } from "@/lib/geo-relocalize";
import type { City } from "@/lib/world-cities";

/** BigDataCloud's field names, kept deliberately: reverseLocalizePlace, CommandSearch and
 *  CompareDetailView all read `city / locality / principalSubdivision / countryName /
 *  countryCode`, and this is not the change in which to also rewrite them. */
export interface LocalRevgeo {
  city: string;
  locality: string;
  principalSubdivision: string;
  countryName: string;
  countryCode: string;
}

/** Great-circle distance in km — good enough to decide "is this the same place". */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLon = ((bLon - aLon) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) * Math.cos((bLat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

/** A dominant neighbour must be this close… */
const PARENT_MAX_KM = 12;
/** …and this much larger, or it isn't the name a person would give this spot. */
const PARENT_MIN_RATIO = 8;
/** How many of the country's largest places to consider as a possible parent. Every city big
 *  enough to swallow a district is far inside this range; the list is cached for 30 days. */
const PARENT_CANDIDATES = 400;

/** How long a resolved coordinate stays in shared Redis. The parent city of a fixed coordinate
 *  does not change, and the SSR caller used to cache the old HTTP lookup for a week — keep that. */
const REVGEO_TTL_S = 7 * 24 * 60 * 60;

/**
 * Prefer the city a person would name over the nearest row in the gazetteer.
 *
 * The store holds city DISTRICTS as places in their own right, and in a metropolis one of them is
 * always closer to the coordinate than the city's own centroid. Asked to name the middle of
 * Berlin, "nearest" answers "Mitte"; the middle of Tokyo answers "Eifuku". A reverse geocode is
 * supposed to say Berlin and Tokyo.
 *
 * So: if a NEARBY place is both close and dramatically larger, it is the parent city and wins.
 * Both conditions matter. Without the distance bound a village would be renamed after the big town
 * down the valley; without the ratio a town would be swallowed by a slightly larger neighbour.
 * A rural coordinate satisfies neither and keeps its own name.
 */
async function preferParentCity(place: City): Promise<City> {
  const pop = place.pop ?? 0;
  try {
    // Search the country's most populous places, NOT the geographic neighbours. A nearest-first
    // neighbour window is the wrong tool here: in a dense metropolis its first hundreds of rows are
    // all micro-districts, so the row for the city itself never appears — that is why an earlier
    // attempt still answered "Setagaya" for central Tokyo. This list is small, bounded, ordered by
    // exactly the property we are testing for, and cached for 30 days.
    const candidates = await topCitiesOf(place.countryCode, PARENT_CANDIDATES);
    let best = place;
    for (const c of candidates) {
      const cPop = c.pop ?? 0;
      if (cPop <= (best.pop ?? 0)) continue;
      if (cPop < Math.max(pop, 1) * PARENT_MIN_RATIO) continue;
      if (distanceKm(place.lat, place.lon, c.lat, c.lon) > PARENT_MAX_KM) continue;
      best = c;
    }
    return best;
  } catch {
    return place; // a candidate lookup failing must never cost us the name we already have
  }
}

/**
 * Name a coordinate from the local place store, localised into `lang`.
 *
 * Returns null when there is genuinely nothing nearby (mid-ocean) or the store is unavailable —
 * the two cases a caller may want to handle differently. Callers that just want a label should
 * treat null as "keep what you had"; it is never an error worth failing a render over.
 *
 * Coordinates are coarsened to ~110 m first. That no longer shields us from a third party, but it
 * keeps full GPS precision out of logs and cache keys, and makes the cache far denser — every
 * lookup for the same neighbourhood is one Redis hit.
 */
export async function localReverseGeocode(lat: number, lon: number, lang = "en"): Promise<LocalRevgeo | null> {
  const cLat = coarsenCoord(lat);
  const cLon = coarsenCoord(lon);
  try {
    return await cachedJson<LocalRevgeo | null>(
      `revgeo:${cLat}:${cLon}:${lang}`,
      REVGEO_TTL_S,
      async () => {
        const nearest = await nearestNamedPlace(cLat, cLon);
        if (!nearest) return null;
        const place = await preferParentCity(nearest);
        const region = place.region ? await regionDisplayName(place.countryCode, place.region) : null;
        const city = localizedCity(place.name, lang, place.countryCode);
        return {
          city,
          // BigDataCloud distinguished `city` (municipality) from `locality` (finer settlement).
          // Our store has one name per row, so both carry it — callers reading either keep working.
          locality: city,
          principalSubdivision: localizedRegion(region ?? undefined, lang, place.countryCode),
          countryName: localizedCountry(place.countryCode, lang),
          countryCode: place.countryCode,
        };
      },
      // Don't cache a miss: "nothing nearby" is usually the store being briefly unavailable, and a
      // week is a long time to remember an outage.
      (v) => v !== null,
    );
  } catch (err) {
    // A DB hiccup must not take reverse geocoding down.
    console.error("[revgeo-local] place store error:", (err as Error).message);
    return null;
  }
}
