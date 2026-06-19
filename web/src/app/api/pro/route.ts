// Same-origin proxy for the Pro board's Open-Meteo forecast. The Pro view uses a
// distinct variable set (solar/wind/agri/aviation models), so it gets its own
// route rather than folding into /api/forecast or /api/grid. /api/pro?lat&lon →
// the upstream payload (shaped as ProForecastResponse) for getProfessional's
// mapper. The requested variables come from the shared, typed field lists in
// lib/pro-forecast, so the request can never drift from the parser's response
// type. Short cache (~60s).
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { proForecastQuery } from "@/lib/pro-forecast";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    proForecastQuery() +
    `&timezone=auto&forecast_days=2`;
  // Resilient: if Open-Meteo throttles, serve this location's last good pro
  // payload (slightly stale) instead of erroring the whole Pro board.
  return proxyJsonResilient(upstream, "public, max-age=60, s-maxage=60", req.signal);
}
