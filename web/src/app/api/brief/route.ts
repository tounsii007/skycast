// Same-origin proxy for the Open-Meteo "current brief" (travel ranking + the
// map point-inspector). /api/brief?lat&lon → a minimal current+1-day payload,
// consumed by getCurrentBrief's mapper (it reads `current` + `daily[*][0]`).
// Short cache (~60s).
//
// RESILIENCE (audit: Open-Meteo was a single upstream SPOF): like /api/forecast,
// if Open-Meteo is down/throttled/unreachable we fall back to a REAL second
// provider — MET Norway (see ../_metno.ts) — mapped into the SAME Open-Meteo JSON
// shape, so the client mapper stays unchanged. The met.no compact product is a
// single-coordinate forecast, which is exactly what the brief needs. The response
// carries `x-forecast-source: open-meteo | metno` for observability. If BOTH fail
// we return the same 429/502/504 the single-source proxy used to.
import { withApiCounter } from "@/lib/api-stats";
import { coordCached } from "@/lib/server/api-cache";
import {
  CACHE,
  OM,
  UPSTREAM_TIMEOUT_MS,
  anySignal,
  clampLat,
  clampLon,
  jsonError,
} from "../_upstream";
import { fetchMetNoForecast } from "../_metno";
import { guardPaidRoute } from "@/lib/paid-guard";
import { BRIEF_CURRENT_VARS, BRIEF_DAILY_VARS } from "@/lib/open-meteo-fields";
import { blendForecastBody, currentVarsFromBlend, FORECAST_MODELS } from "@/lib/forecast-blend";

// Live weather → 15 min (see CACHE.WEATHER). met.no fallback responses below reuse it.
const CACHE_CONTROL = CACHE.WEATHER;
/** Open-Meteo sends `current` as best_match alone even with `&models=…`; its values are blended from
 *  the hourly series at the current hour (lib/forecast-blend). The brief fetches those series for
 *  two hours only — the hour now falls in and the next — and strips them from the response. */
const BRIEF_HOURLY_VARS = currentVarsFromBlend(BRIEF_CURRENT_VARS);

/** Result of the Open-Meteo leg: either a passthrough body, or a signal to fall
 *  back (transient failure), or a hard 429 we must surface verbatim. */
type OmLeg =
  | { kind: "ok"; body: string; contentType: string }
  | { kind: "rate_limited"; retryAfter: string | null }
  | { kind: "fallback" } // network error / timeout / 5xx → try met.no
  | { kind: "aborted" }; // the client went away — don't bother with a fallback

/**
 * Fetch the Open-Meteo brief. Mirrors proxyJson's success/429 handling, but
 * reports a `fallback` on transient failure so the route can try MET Norway
 * instead of collapsing straight into a 502/504. A genuine client abort
 * short-circuits (no point falling back — the request is gone).
 */
async function fetchOpenMeteo(url: string, signal: AbortSignal | undefined): Promise<OmLeg> {
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const composed = signal ? anySignal([signal, timeout]) : timeout;

  let res: Response;
  try {
    res = await fetch(url, { signal: composed, headers: { accept: "application/json" } });
  } catch (e) {
    const name = (e as { name?: string })?.name;
    if (name === "AbortError" && signal?.aborted) return { kind: "aborted" };
    return { kind: "fallback" };
  }

  if (res.status === 429) {
    return { kind: "rate_limited", retryAfter: res.headers.get("retry-after") };
  }
  if (!res.ok) return { kind: "fallback" };

  const body = await res.text();
  return {
    kind: "ok",
    body,
    contentType: res.headers.get("content-type") ?? "application/json",
  };
}

async function __GET(req: Request): Promise<Response> {
  // Runs only on a cache MISS (coordCached wraps this) — i.e. the paid-upstream path
  // that random coordinates target — so the denial-of-wallet gate protects spend
  // without throttling legitimate cached hits.
  const denied = await guardPaidRoute(req);
  if (denied) return denied;

  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  // The caller's IANA zone, if it knows one. met.no returns absolute instants and the mapper
  // buckets them into the daily min/max BY LOCAL DAY — without a zone it falls back to a
  // longitude-derived solar offset, which puts places like Kiritimati (+14 at longitude -157°)
  // a full day off. Mirrors /api/forecast.
  const tz = url.searchParams.get("tz") ?? undefined;
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const upstream =
    `${OM.forecast}?latitude=${lat}&longitude=${lon}` +
    `&current=${BRIEF_CURRENT_VARS}&daily=${BRIEF_DAILY_VARS}` +
    `&hourly=${BRIEF_HOURLY_VARS}&forecast_hours=2` +
    `&models=${FORECAST_MODELS}` + // single-location brief → multi-model blend (cheap)
    `&timezone=auto&forecast_days=1`;

  // --- primary: Open-Meteo (unchanged success path) ---
  const om = await fetchOpenMeteo(upstream, req.signal);
  if (om.kind === "ok") {
    // Collapse per-model keys → blended base keys (transparent to mapBrief), current values
    // included; then drop the two hours fetched for that, so the response keeps its shape.
    let body = om.body;
    try {
      const parsed = blendForecastBody(JSON.parse(om.body)) as Record<string, unknown>;
      delete parsed.hourly;
      body = JSON.stringify(parsed);
    } catch {
      /* keep raw body */
    }
    return new Response(body, {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": CACHE_CONTROL,
        "x-forecast-source": "open-meteo",
        "x-forecast-blend": "multi-model",
      },
    });
  }
  if (om.kind === "aborted") return jsonError("aborted", 504);
  if (om.kind === "rate_limited") {
    // Open-Meteo is throttling us. Rather than make the whole brief wait out the
    // backoff, try met.no below; only surface the 429 if that ALSO fails.
  }

  // --- fallback: MET Norway, mapped into the Open-Meteo brief shape ---
  // getCurrentBrief reads current.* and daily.*[0]. The daily min/max is bucketed by LOCAL
  // day, so `tz` is threaded through when the caller knows it; only without one does the
  // mapper fall back to a longitude-derived solar offset.
  try {
    const fbTimeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
    const fbSignal = req.signal ? anySignal([req.signal, fbTimeout]) : fbTimeout;
    const mapped = await fetchMetNoForecast(lat, lon, fbSignal, tz);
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

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("brief", "GET", coordCached("brief", 900, __GET));
