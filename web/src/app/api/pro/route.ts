// Same-origin proxy for the Pro board's Open-Meteo forecast. The Pro view uses a
// distinct variable set (solar/wind/agri/aviation models), so it gets its own
// route rather than folding into /api/forecast or /api/grid. /api/pro?lat&lon →
// the upstream payload verbatim for getProfessional's mapper. Short cache (~60s).
import { OM, clampLat, clampLon, jsonError, proxyJson } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover` +
    `&hourly=shortwave_radiation,wind_speed_120m,visibility,precipitation,temperature_2m,relative_humidity_2m,dew_point_2m,vapour_pressure_deficit,uv_index,cape,precipitation_probability,wind_gusts_10m,is_day` +
    `&daily=shortwave_radiation_sum,et0_fao_evapotranspiration,temperature_2m_min,temperature_2m_max,precipitation_sum,uv_index_max` +
    `&timezone=auto&forecast_days=2`;
  return proxyJson(upstream, "public, max-age=60, s-maxage=60", req.signal);
}
