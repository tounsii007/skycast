// Same-origin proxy for BigDataCloud reverse-geocode (city/region name from
// coordinates). /api/revgeo?lat&lon&lang → the upstream JSON verbatim so the
// client mappers (reverseLocalizePlace, CommandSearch) are unchanged. The caller
// already coarsens the coordinates before sending them. Cached ~1h (a place's
// name for a coarse coordinate is effectively static).
import { withApiCounter } from "@/lib/api-stats";
import { REVGEO, clampLat, clampLon, jsonError, proxyJson, safeLang } from "../_upstream";
import { coarsenCoord } from "@/lib/geo-relocalize";

// Optional BigDataCloud key (BIGDATACLOUD_API_KEY in .env.local). The free
// reverse-geocode-client endpoint works without it; with a key we append `&key=`
// for the higher request limits. Read once at module load — server-only.
const BDC_KEY = (process.env.BIGDATACLOUD_API_KEY ?? "").trim();

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  // Defense-in-depth: coarsen server-side too (~110 m / street-block) so even a raw
  // caller that skips the client coarsening can't leak full GPS precision to the
  // third-party geocoder. A city/region name needs nothing finer.
  const cLat = coarsenCoord(lat);
  const cLon = coarsenCoord(lon);

  const upstream =
    `${REVGEO}?latitude=${cLat}&longitude=${cLon}` +
    `&localityLanguage=${encodeURIComponent(lang)}` +
    (BDC_KEY ? `&key=${encodeURIComponent(BDC_KEY)}` : "");
  return proxyJson(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("revgeo", "GET", __GET);
