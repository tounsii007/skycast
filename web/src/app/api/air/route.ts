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
import { OM, clampLat, clampLon, jsonError, proxyJson } from "../_upstream";

const VARS = [
  "us_aqi",
  "pm2_5",
  "pm10",
  "ozone",
  "nitrogen_dioxide",
  "sulphur_dioxide",
  "carbon_monoxide",
  "dust",
  "alder_pollen",
  "birch_pollen",
  "grass_pollen",
  "mugwort_pollen",
  "olive_pollen",
  "ragweed_pollen",
].join(",");

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream = `${OM.air}?latitude=${lat}&longitude=${lon}&current=${VARS}&timezone=auto`;
  return proxyJson(upstream, "public, max-age=60, s-maxage=60", req.signal);
}
