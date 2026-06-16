// Same-origin proxy for Open-Meteo marine (wave height/direction/period). Used
// by the Pro board. /api/marine?lat&lon → the upstream current payload verbatim.
// Short cache (~60s). Note the client (getMarine) already tolerates a failure
// here and degrades to "unavailable".
import { OM, clampLat, clampLon, jsonError, proxyJson } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
    `&current=wave_height,wave_direction,wave_period&timezone=auto`;
  return proxyJson(upstream, "public, max-age=60, s-maxage=60", req.signal);
}
