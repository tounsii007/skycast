// Same-origin proxy for the Flugwetter (aviation) view's Open-Meteo forecast. The
// aviation decode needs pressure-level winds-aloft, freezing level, cloud decks
// and surface QNH — a distinct, heavier variable set than /api/forecast — so it
// gets its own route. /api/flugwetter?lat&lon → the upstream payload (shaped as
// FwForecastResponse) for mapFlugwetter(). The requested variables come from the
// shared, typed field lists in lib/flugwetter-fields, so the request can never
// drift from the parser's response type. Short cache (~60s); resilient so an
// Open-Meteo throttle serves this location's last good brief (stale) instead of
// erroring the whole view.
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { flugwetterQuery } from "@/lib/flugwetter-fields";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    flugwetterQuery() +
    `&timezone=auto&forecast_days=2`;
  return proxyJsonResilient(upstream, "public, max-age=60, s-maxage=60", req.signal);
}
