// Same-origin proxy for the Unwetter-Zentrale (severe) view's Open-Meteo
// forecast. A distinct, convective variable set (CAPE, shear via pressure-level
// winds, gusts, minutely_15 precip + lightning) — its own route rather than
// folding into /api/forecast. /api/severe?lat&lon → the upstream payload shaped
// as SevForecastResponse for mapSevere(). Variables come from the shared typed
// field lists so request + parser can't drift. Resilient: an Open-Meteo throttle
// serves this location's last good payload (stale) instead of erroring the desk.
import { withApiCounter } from "@/lib/api-stats";
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { severeQuery } from "@/lib/severe-fields";
import { coordCached } from "@/lib/server/api-cache";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    severeQuery() +
    `&timezone=auto&forecast_days=2`;
  return proxyJsonResilient(upstream, "public, max-age=60, s-maxage=60", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("severe", "GET", coordCached("severe", 60, __GET, { staleIfErrorSec: 1800 }));
