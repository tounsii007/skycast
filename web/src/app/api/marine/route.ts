// Same-origin proxy for Open-Meteo marine (wave height/direction/period). Used
// by the Pro board. /api/marine?lat&lon → the upstream current payload verbatim.
// Short cache (~60s). Note the client (getMarine) already tolerates a failure
// here and degrades to "unavailable".
import { withApiCounter } from "@/lib/api-stats";
import { coordCached } from "@/lib/server/api-cache";
import { CACHE, OM, clampLat, clampLon, jsonError, proxyJson } from "../_upstream";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.marine}?latitude=${lat}&longitude=${lon}` +
    `&current=wave_height,wave_direction,wave_period` +
    // Dazu die stuendliche Wellenhoehe. Die Seewetter-Karte war die einzige des Boards ohne
    // Diagramm — Hero-Wert und zwei Fusszahlen, sonst nichts —, und der Seegang ist gerade
    // die Groesse, deren VERLAUF ueber den Tag zaehlt. `forecast_days=2` deckelt die Antwort
    // auf 48 Stunden; ohne die Angabe liefert die Quelle sieben Tage.
    `&hourly=wave_height&forecast_days=2&timezone=auto`;
  return proxyJson(upstream, CACHE.WEATHER, req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("marine", "GET", coordCached("marine", 3600, __GET));
