// Same-origin proxy for the full Open-Meteo forecast (the 16-day payload
// getForecast builds). The browser calls /api/forecast?lat&lon; we fetch
// Open-Meteo server-side and return the validated blended forecast in the
// format expected by the client mapper.
//
// RESILIENCE (audit: Open-Meteo was a single upstream SPOF): if Open-Meteo is
// down/throttled/unreachable, we fall back to a REAL second provider — MET Norway
// (see ../_metno.ts) — mapped into the SAME Open-Meteo JSON shape, so the client
// stays unchanged. The response carries `x-forecast-source: open-meteo | metno`
// so callers/observability can see which upstream answered. If BOTH fail we return
// the same 502/504 the single-source proxy used to.
import { withApiCounter } from "@/lib/api-stats";
import { coordCached } from "@/lib/server/api-cache";
import {
  CACHE,
  OM,
  UPSTREAM_TIMEOUT_MS,
  anySignal,
  applyOpenMeteoKey,
  clampLat,
  clampLon,
  jsonError,
  omFamily,
} from "../_upstream";
import { fetchMetNoForecast, MetNoUpstreamError } from "../_metno";
import { legacyWeatherProxy } from "@/lib/server/weather-egress";
import { FORECAST_CURRENT_VARS, FORECAST_HOURLY_VARS, FORECAST_DAILY_VARS } from "@/lib/open-meteo-fields";
import { blendForecastBody, FORECAST_MODELS } from "@/lib/forecast-blend";
import { applyNowcastToBody, extractNowcast } from "@/lib/nowcast-blend";
import { captureProviderAuth, providerAuthResponse } from "@/lib/server/provider-auth";
import { assertForecastData, type RawForecast } from "@/lib/open-meteo";

// Live weather → 15 min (see CACHE.WEATHER). met.no fallback responses below reuse it.
const CACHE_CONTROL = CACHE.WEATHER;
const PRIMARY_TIMEOUT_MS = 7000;

/** Result of the Open-Meteo leg: either a passthrough body, or a signal to fall
 *  back (transient failure), or a hard 429 we must surface verbatim. */
type OmLeg =
  | { kind: "ok"; body: RawForecast & { minutely_15?: unknown } }
  | { kind: "rate_limited"; retryAfter: string | null }
  | { kind: "configuration"; response: Response }
  | { kind: "fallback" } // network error / timeout / 5xx → try met.no
  | { kind: "aborted" }; // the client went away — don't bother with a fallback

/**
 * Fetch the Open-Meteo forecast. Mirrors the old proxyJson success/429 handling,
 * but instead of collapsing failures straight into a 502/504 it reports a
 * `fallback` so the route can try MET Norway. A genuine client abort short-circuits.
 *
 * `signal` caps the primary leg within the route-wide budget. `clientSignal`
 * distinguishes a caller cancellation from a timeout on the primary leg.
 */
async function fetchOpenMeteo(
  url: string,
  signal: AbortSignal,
  clientSignal: AbortSignal | undefined,
): Promise<OmLeg> {
  if (clientSignal?.aborted) return { kind: "aborted" };
  const family = omFamily(url);
  const cooldown = providerAuthResponse(family);
  if (cooldown) return { kind: "configuration", response: cooldown };
  try {
    const res = await fetch(applyOpenMeteoKey(url), { signal, headers: { accept: "application/json" } });
    if (res.ok) {
      const body = blendForecastBody(await res.json());
      assertForecastData(body);
      return { kind: "ok", body };
    }
    const configuration = await captureProviderAuth(res, family);
    if (configuration) return { kind: "configuration", response: configuration };
    if (!res.bodyUsed) void res.body?.cancel().catch(() => {});
    return res.status === 429
      ? { kind: "rate_limited", retryAfter: res.headers.get("retry-after") }
      : { kind: "fallback" };
  } catch {
    return clientSignal?.aborted ? { kind: "aborted" } : { kind: "fallback" };
  }
}

async function __GET(req: Request): Promise<Response> {
  if (legacyWeatherProxy(OM.forecast)) return jsonError("weather_egress_requires_budget", 503);
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);
  // The client's known IANA zone for this place — only used if Open-Meteo fails
  // and we fall back to MET Norway (whose compact product carries no zone).
  // fetchMetNoForecast validates it; an absent/garbage value just falls back to
  // the longitude-derived offset.
  const tz = url.searchParams.get("tz") ?? undefined;

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    `&current=${FORECAST_CURRENT_VARS}&hourly=${FORECAST_HOURLY_VARS}&daily=${FORECAST_DAILY_VARS}` +
    `&minutely_15=precipitation,precipitation_probability` + // radar nowcast: near-term blend + compact card series (minutely_15 stripped below)
    `&models=${FORECAST_MODELS}` +
    // 16 — matches the SEO fetch and the "16-day forecast" the copy promises; see forecast-server.
    `&timezone=auto&forecast_days=16`;

  // One deadline for both legs, with time reserved for MET Norway if the primary stalls.
  const deadline = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const upstreamSignal = req.signal ? anySignal([req.signal, deadline]) : deadline;
  const primarySignal = anySignal([upstreamSignal, AbortSignal.timeout(PRIMARY_TIMEOUT_MS)]);

  // --- primary: Open-Meteo (unchanged success path) ---
  const om = await fetchOpenMeteo(upstream, primarySignal, req.signal);
  if (req.signal.aborted || om.kind === "aborted") return jsonError("aborted", 504);
  if (om.kind === "ok") {
    applyNowcastToBody(om.body);
    om.body.nowcast = extractNowcast(om.body);
    delete om.body.minutely_15;
    return Response.json(om.body, {
      status: 200,
      headers: {
        "cache-control": CACHE_CONTROL,
        "x-forecast-source": "open-meteo",
        "x-forecast-blend": "multi-model",
      },
    });
  }
  // --- fallback: MET Norway, mapped into the Open-Meteo shape ---
  try {
    const mapped = await fetchMetNoForecast(lat, lon, upstreamSignal, tz);
    return new Response(JSON.stringify(mapped), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": CACHE_CONTROL,
        "x-forecast-source": "metno",
      },
    });
  } catch (e) {
    const name = (e as { name?: string })?.name;
    if (name === "AbortError") return jsonError("aborted", 504);
    const metNoThrottled = e instanceof MetNoUpstreamError && e.status === 429;
    if (metNoThrottled || om.kind === "rate_limited") {
      const retryAfter = (metNoThrottled ? e.retryAfter : null) ??
        (om.kind === "rate_limited" ? om.retryAfter : null);
      const headers = new Headers({ "cache-control": "no-store" });
      if (retryAfter) headers.set("retry-after", retryAfter);
      if (om.kind === "configuration") {
        for (const key of ["x-upstream-failure", "x-upstream-status"] as const) {
          const value = om.response.headers.get(key);
          if (value) headers.set(key, value);
        }
      }
      return Response.json({ error: "rate_limited" }, {
        status: 429,
        headers,
      });
    }
    if (om.kind === "configuration") return om.response;
    if (name === "TimeoutError") return jsonError("upstream_timeout", 504);
    return jsonError("upstream_unreachable", 502);
  }
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("forecast", "GET", coordCached("forecast-v2", 900, __GET, { staleIfErrorSec: 1800 }));
