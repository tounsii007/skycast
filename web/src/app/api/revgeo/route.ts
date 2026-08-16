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
// infrastructure at all. The resolution itself lives in lib/revgeo-local.ts, shared with the SSR
// callers so the two can never drift apart again (they did once, for months).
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
import { localReverseGeocode, type LocalRevgeo } from "@/lib/revgeo-local";

/** Optional BigDataCloud key. Without one we never contact them — the keyless endpoint is banned
 *  for server use, so "no key" means "local store only", not "degraded". */
const BDC_KEY = (process.env.BIGDATACLOUD_API_KEY ?? "").trim();

/** Their SERVER-side endpoint. The client-only one is what got the IP banned; never use it here. */
const BDC_SERVER_URL = "https://api.bigdatacloud.net/data/reverse-geocode";

const CACHE = "public, max-age=3600, s-maxage=86400";

/** The all-empty answer for "we could not name this coordinate". */
const EMPTY: LocalRevgeo = { city: "", locality: "", principalSubdivision: "", countryName: "", countryCode: "" };

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  const local = await localReverseGeocode(lat, lon, lang);
  if (local) return Response.json(local, { headers: { "cache-control": CACHE } });

  // Nothing nearby (mid-ocean), or the store is unavailable. With a key, ask the upstream.
  // Coarsen (~110 m) as the local path does: it keeps full GPS precision out of logs and cache
  // keys, and here it also keeps it away from the third party.
  if (BDC_KEY) {
    const upstream =
      `${BDC_SERVER_URL}?latitude=${coarsenCoord(lat)}&longitude=${coarsenCoord(lon)}` +
      `&localityLanguage=${encodeURIComponent(lang)}&key=${encodeURIComponent(BDC_KEY)}`;
    return proxyJson(upstream, CACHE, req.signal);
  }
  // Without a key there is nothing further to try. Answer with empty fields rather than an error:
  // every caller already treats a missing name as "keep what you had", and a 502 here is what
  // filled the logs in the first place.
  return Response.json(EMPTY, { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("revgeo", "GET", __GET);
