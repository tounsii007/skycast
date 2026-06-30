// Same-origin proxy for the Langfristige Prognosen view's 16-day deterministic
// forecast (the best-estimate spine). /api/longrange?lat&lon → the upstream daily
// payload (LrForecastResponse). Variables from the shared typed field list.
import { withApiCounter } from "@/lib/api-stats";
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { lrForecastQuery } from "@/lib/longrange-fields";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    lrForecastQuery() +
    `&timezone=auto&forecast_days=16`;
  return proxyJsonResilient(upstream, "public, max-age=1800, s-maxage=1800", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("longrange", "GET", __GET);
