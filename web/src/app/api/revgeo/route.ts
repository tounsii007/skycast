// Reverse geocoding: /api/revgeo?lat&lon&lang → { city, locality, principalSubdivision,
// countryName, countryCode }.
//
// This used to proxy BigDataCloud's `reverse-geocode-client` endpoint. That endpoint is
// CLIENT-ONLY by their terms, and proxying it server-side got our IP banned outright — the
// upstream answers "this endpoint does not support server-side operations … your ip address is
// now banned", which the proxy turned into a permanent 502 on every single lookup.
//
// We already own a better source: 7.4M places in Postgres, with the same nearest-neighbour indexes
// /api/place uses, plus the app's own city/region/country localisation. So the lookup is now local.
// Three things improve at once: the 502s are gone, a WAN round-trip becomes one indexed query,
// and — the part worth keeping in mind — the user's coordinates no longer leave our own
// infrastructure at all.
//
// The RESPONSE SHAPE is unchanged, deliberately: reverseLocalizePlace and CommandSearch read
// `city / locality / principalSubdivision / countryName / countryCode`, and this is not the change
// in which to also rewrite them.
//
// BigDataCloud stays available to operators who hold a key, via their SERVER-side
// `/data/reverse-geocode` endpoint — never the client one that caused the ban. Even then the local
// store answers first; the upstream is consulted only when nothing is nearby.
import { withApiCounter } from "@/lib/api-stats";
import { clampLat, clampLon, jsonError, proxyJson, safeLang } from "../_upstream";
import { coarsenCoord } from "@/lib/geo-relocalize";
import { nearestNamedPlace, regionDisplayName, topCitiesOf } from "@/lib/db/seo";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import type { City } from "@/lib/world-cities";

/** Optional BigDataCloud key. Without one we never contact them — the keyless endpoint is banned
 *  for server use, so "no key" means "local store only", not "degraded". */
const BDC_KEY = (process.env.BIGDATACLOUD_API_KEY ?? "").trim();

/** Their SERVER-side endpoint. The client-only one is what got the IP banned; never use it here. */
const BDC_SERVER_URL = "https://api.bigdatacloud.net/data/reverse-geocode";

const CACHE = "public, max-age=3600, s-maxage=86400";

/** The BigDataCloud-shaped body, so the existing client mappers need no change. */
function body(city: string, region: string, countryName: string, countryCode: string) {
  return {
    city,
    // BigDataCloud distinguished `city` (municipality) from `locality` (finer settlement). Our
    // store has one name per row, so both carry it — callers reading either field keep working.
    locality: city,
    principalSubdivision: region,
    countryName,
    countryCode,
  };
}

/** Great-circle distance in km — good enough to decide "is this the same place". */
function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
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

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  // Coarsen (~110 m) as before. It no longer shields us from a third party by default, but it
  // still keeps full GPS precision out of logs and cache keys, and makes the cache far denser.
  const cLat = coarsenCoord(lat);
  const cLon = coarsenCoord(lon);

  try {
    const nearest = await nearestNamedPlace(cLat, cLon);
    if (nearest) {
      const place = await preferParentCity(nearest);
      const region = place.region ? await regionDisplayName(place.countryCode, place.region) : null;
      return Response.json(
        body(
          localizedCity(place.name, lang),
          localizedRegion(region ?? undefined, lang),
          localizedCountry(place.countryCode, lang),
          place.countryCode,
        ),
        { headers: { "cache-control": CACHE } },
      );
    }
  } catch (err) {
    // A DB hiccup must not take reverse geocoding down when an upstream is configured.
    console.error("[/api/revgeo] place store error:", (err as Error).message);
  }

  // Nothing nearby (mid-ocean), or the store is unavailable. With a key, ask the upstream.
  if (BDC_KEY) {
    const upstream =
      `${BDC_SERVER_URL}?latitude=${cLat}&longitude=${cLon}` +
      `&localityLanguage=${encodeURIComponent(lang)}&key=${encodeURIComponent(BDC_KEY)}`;
    return proxyJson(upstream, CACHE, req.signal);
  }
  // Without a key there is nothing further to try. Answer with empty fields rather than an error:
  // every caller already treats a missing name as "keep what you had", and a 502 here is what
  // filled the logs in the first place.
  return Response.json(body("", "", "", ""), { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("revgeo", "GET", __GET);
