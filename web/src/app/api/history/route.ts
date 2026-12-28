// Same-origin proxy for the WEATHER HISTORY (the last ~14–30 days). Open-Meteo's
// forecast endpoint serves recent past via `past_days` (≤92, model reanalysis +
// recent obs), so this reuses OM.forecast with a daily-aggregate variable set —
// no separate archive origin. /api/history?lat&lon&days → the upstream JSON
// verbatim for getHistory's mapper. There is NO MET Norway fallback here: met.no
// is a FORECAST product with no history, so on an Open-Meteo throttle the
// resilient stale cache is the only safety net (history rarely changes, so the
// longer cache window below makes a cache hit very likely once warmed).
import { withApiCounter } from "@/lib/api-stats";
import { OM, clampLat, clampLon, finiteNum, jsonError, proxyJsonResilient } from "../_upstream";

// Daily aggregates the History view + getHistory map from. Kept FIXED here so a
// client can never inject arbitrary upstream params.
const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "temperature_2m_mean",
  "apparent_temperature_max",
  "apparent_temperature_min",
  "precipitation_sum",
  "rain_sum",
  "snowfall_sum",
  "precipitation_hours",
  "wind_speed_10m_max",
  "wind_gusts_10m_max",
  "wind_direction_10m_dominant",
  "sunshine_duration",
].join(",");

/** Clamp the requested window to a sane 14..30 days (default 30). */
function clampDays(raw: string | null): number {
  const n = finiteNum(raw);
  if (n == null) return 30;
  return Math.max(14, Math.min(30, Math.round(n)));
}

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  const days = clampDays(url.searchParams.get("days"));

  // past_days = the look-back window; forecast_days=1 includes today so the trend
  // runs right up to "now". timezone=auto so each day's boundary is the location's
  // local midnight (the History view buckets/labels by local day).
  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    `&daily=${DAILY_VARS}&past_days=${days - 1}&forecast_days=1&timezone=auto`;

  // History is the recent PAST — it barely changes, so a generous cache (15 min)
  // is safe and makes the resilient stale-serve effective during a throttle.
  return proxyJsonResilient(upstream, "public, max-age=900, s-maxage=900", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("history", "GET", __GET);
