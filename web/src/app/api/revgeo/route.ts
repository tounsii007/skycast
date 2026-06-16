// Same-origin proxy for BigDataCloud reverse-geocode (city/region name from
// coordinates). /api/revgeo?lat&lon&lang → the upstream JSON verbatim so the
// client mappers (reverseLocalizePlace, CommandSearch) are unchanged. The caller
// already coarsens the coordinates before sending them. Cached ~1h (a place's
// name for a coarse coordinate is effectively static).
import { REVGEO, clampLat, clampLon, jsonError, proxyJson, safeLang } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  const upstream =
    `${REVGEO}?latitude=${lat}&longitude=${lon}` +
    `&localityLanguage=${encodeURIComponent(lang)}`;
  return proxyJson(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}
