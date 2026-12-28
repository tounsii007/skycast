// Same-origin proxy for Open-Meteo air quality. /api/air?lat&lon → the upstream
// current air-quality payload, returned verbatim for the client mapper. Short
// cache (~60s).
//
// SINGLE-UPSTREAM BY NECESSITY: unlike /api/forecast and /api/brief, this route
// has NO second provider to fall back to. MET Norway's free products are weather
// only — they carry no air-quality / AQI / pollen equivalent — so there is no
// drop-in fallback to map into this shape. Open-Meteo's air-quality API is the
// sole viable upstream here; on its failure we surface the clean 429/502/504 from
// proxyJson and let the client's localStorage cache serve the last-good reading.
import { withApiCounter } from "@/lib/api-stats";
import { coordCached } from "@/lib/server/api-cache";
import { CACHE, OM, clampLat, clampLon, jsonError, proxyJson } from "../_upstream";
import { AIR_CURRENT_VARS as VARS } from "@/lib/open-meteo-fields";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream = `${OM.air}?latitude=${lat}&longitude=${lon}&current=${VARS}&timezone=auto`;
  return proxyJson(upstream, CACHE.WEATHER, req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("air", "GET", coordCached("air", 900, __GET, { staleIfErrorSec: 1800 }));
