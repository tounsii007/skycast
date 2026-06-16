// Same-origin proxy for the full Open-Meteo forecast (the 15-day payload
// getForecast builds). The browser calls /api/forecast?lat&lon; we fetch
// Open-Meteo server-side and return its JSON verbatim so the client mapper is
// unchanged. Short cache (~60s) since current conditions move quickly.
//
// RESILIENCE (audit: Open-Meteo was a single upstream SPOF): if Open-Meteo is
// down/throttled/unreachable, we fall back to a REAL second provider — MET Norway
// (see ../_metno.ts) — mapped into the SAME Open-Meteo JSON shape, so the client
// stays unchanged. The response carries `x-forecast-source: open-meteo | metno`
// so callers/observability can see which upstream answered. If BOTH fail we return
// the same 502/504 the single-source proxy used to.
import {
  OM,
  UPSTREAM_TIMEOUT_MS,
  anySignal,
  clampLat,
  clampLon,
  jsonError,
} from "../_upstream";
import { fetchMetNoForecast } from "../_metno";

// The forecast variable lists must match what getForecast() expects to map.
const CURRENT_VARS = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "precipitation",
  "weather_code",
  "cloud_cover",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
].join(",");

const HOURLY_VARS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
  "is_day",
  "wind_speed_10m",
  "uv_index",
  "visibility",
  "apparent_temperature",
  "relative_humidity_2m",
  "wind_gusts_10m",
  "precipitation",
  "cloud_cover",
].join(",");

const DAILY_VARS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_probability_max",
  "precipitation_sum",
  "wind_speed_10m_max",
].join(",");

const CACHE_CONTROL = "public, max-age=60, s-maxage=60";

/** Result of the Open-Meteo leg: either a passthrough body, or a signal to fall
 *  back (transient failure), or a hard 429 we must surface verbatim. */
type OmLeg =
  | { kind: "ok"; body: string; contentType: string }
  | { kind: "rate_limited"; retryAfter: string | null }
  | { kind: "fallback" } // network error / timeout / 5xx → try met.no
  | { kind: "aborted" }; // the client went away — don't bother with a fallback

/**
 * Fetch the Open-Meteo forecast. Mirrors the old proxyJson success/429 handling,
 * but instead of collapsing failures straight into a 502/504 it reports a
 * `fallback` so the route can try MET Norway. A genuine client abort short-circuits.
 */
async function fetchOpenMeteo(url: string, signal: AbortSignal | undefined): Promise<OmLeg> {
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const composed = signal ? anySignal([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(url, { signal: composed, headers: { accept: "application/json" } });
  } catch (e) {
    const name = (e as { name?: string })?.name;
    // A real client abort surfaces as AbortError ON THE CALLER's signal — there's
    // no point falling back, the request is gone. A TimeoutError (our own budget)
    // or any network error is a genuine upstream failure → fall back to met.no.
    if (name === "AbortError" && signal?.aborted) return { kind: "aborted" };
    return { kind: "fallback" };
  }

  if (res.status === 429) {
    return { kind: "rate_limited", retryAfter: res.headers.get("retry-after") };
  }
  // 5xx (and any other non-ok) → the upstream is unhealthy; try the fallback.
  if (!res.ok) return { kind: "fallback" };

  const body = await res.text();
  return {
    kind: "ok",
    body,
    contentType: res.headers.get("content-type") ?? "application/json",
  };
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    `&current=${CURRENT_VARS}&hourly=${HOURLY_VARS}&daily=${DAILY_VARS}` +
    `&timezone=auto&forecast_days=15`;

  // --- primary: Open-Meteo (unchanged success path) ---
  const om = await fetchOpenMeteo(upstream, req.signal);
  if (om.kind === "ok") {
    return new Response(om.body, {
      status: 200,
      headers: {
        "content-type": om.contentType,
        "cache-control": CACHE_CONTROL,
        "x-forecast-source": "open-meteo",
      },
    });
  }
  if (om.kind === "aborted") return jsonError("aborted", 504);
  if (om.kind === "rate_limited") {
    // Open-Meteo is throttling US specifically. Rather than surface the 429 (which
    // would make the whole app wait out the backoff), fall back to met.no below.
  }

  // --- fallback: MET Norway, mapped into the Open-Meteo shape ---
  try {
    const fbTimeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
    const fbSignal = req.signal ? anySignal([req.signal, fbTimeout]) : fbTimeout;
    const mapped = await fetchMetNoForecast(lat, lon, fbSignal);
    return new Response(JSON.stringify(mapped), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": CACHE_CONTROL,
        "x-forecast-source": "metno",
      },
    });
  } catch (e) {
    // Both upstreams are unavailable — return the SAME status the single-source
    // proxy used to: 504 on a timeout/abort, 502 otherwise. If Open-Meteo had
    // actually 429'd, surface that throttle verbatim so the client backs off.
    const name = (e as { name?: string })?.name;
    if (name === "TimeoutError") return jsonError("upstream_timeout", 504);
    if (name === "AbortError") return jsonError("aborted", 504);
    if (om.kind === "rate_limited") {
      return new Response(JSON.stringify({ error: "rate_limited" }), {
        status: 429,
        headers: {
          "content-type": "application/json",
          "cache-control": "no-store",
          ...(om.retryAfter ? { "retry-after": om.retryAfter } : {}),
        },
      });
    }
    return jsonError("upstream_unreachable", 502);
  }
}
