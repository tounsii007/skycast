// Shared helpers for the same-origin DATA proxy routes (/api/forecast, /api/air,
// /api/geocode, /api/brief, /api/marine, /api/grid, /api/revgeo,
// /api/atlas). Every external data origin the browser used to hit directly is
// now reached SERVER-SIDE through these routes, so the page CSP collapses to
// 'self'. Each route validates/clamps its inputs, forwards an upstream timeout,
// passes the client's AbortSignal, and maps upstream failure to a clean status.

import type { ErrorResponse } from "@/lib/api-types";
import { breakerHeaders, noteUpstreamOk, noteUpstreamThrottled, upstreamBlockedMs } from "@/lib/upstream-breaker";
import { upstreamFailure } from "@/lib/server/upstream-diagnostics";
import { captureProviderAuth, providerAuthResponse } from "@/lib/server/provider-auth";
import { legacyWeatherProxy } from "@/lib/server/weather-egress";

// Upstream Open-Meteo origins. These appear ONLY here and in the other server-side
// route files — never in client code.
//
// When WEATHERVIO_BACKEND_ORIGIN is set, ALL Open-Meteo access is routed through the
// Java backend's keyless passthrough (/api/v1/om/*) so the web server never calls a
// weather provider directly — the backend owns provider access, pooling, retries and
// any commercial key. Unset ⇒ the Next server proxies Open-Meteo itself (the default
// build, which contacts no backend). One switch flips every weather route, because
// every route builds its upstream URL from this object.
export const BACKEND = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
export const OM = BACKEND
  ? {
      forecast: `${BACKEND}/api/v1/om/forecast`,
      geocode: `${BACKEND}/api/v1/om/geocoding`,
      air: `${BACKEND}/api/v1/om/air-quality`,
      marine: `${BACKEND}/api/v1/om/marine`,
      archive: `${BACKEND}/api/v1/om/archive`,
      ensemble: `${BACKEND}/api/v1/om/ensemble`,
      // Satellite Radiation API (EUMETSAT/JMA-derived observed irradiance) for /solar-weather.
      // The backend may not proxy this yet — the solar fetch treats any non-ok response as "no
      // satellite coverage" and degrades to the forecast-model radiation, so pointing here is safe.
      satellite: `${BACKEND}/api/v1/om/satellite`,
      flood: `${BACKEND}/api/v1/om/flood`,
      climate: `${BACKEND}/api/v1/om/climate`,
    }
  : {
      forecast: "https://api.open-meteo.com/v1/forecast",
      geocode: "https://geocoding-api.open-meteo.com/v1/search",
      air: "https://air-quality-api.open-meteo.com/v1/air-quality",
      // ERA5 reanalysis archive (1940→, ~5-day latency) for the /climate view.
      archive: "https://archive-api.open-meteo.com/v1/archive",
      marine: "https://marine-api.open-meteo.com/v1/marine",
      // Satellite Radiation API: real observed shortwave/direct/diffuse irradiance at ~2.5–5 km,
      // 10–15 min cadence over Europe/Africa/Asia/Oceania (no North-America coverage yet — the
      // solar fetch degrades gracefully there). Powers the observed-vs-forecast nowcast.
      satellite: "https://satellite-api.open-meteo.com/v1/archive",
      // Ensemble forecast (icon_seamless, ~35 days of members) for the /longrange
      // confidence cone. NOTE: ensemble-api has NO customer-* host, so a commercial
      // OPEN_METEO_API_KEY does NOT lift its free-tier limit (applyOpenMeteoKey
      // leaves it untouched) — verify sparingly.
      ensemble: "https://ensemble-api.open-meteo.com/v1/ensemble",
      // GloFAS river-discharge (flood) API — simulated river discharge, a 1984→ reanalysis
      // plus ensemble forecasts out to ~7 months, for /flood-risk and /river-weather.
      flood: "https://flood-api.open-meteo.com/v1/flood",
      // Downscaled CMIP6 climate-projection API (1950→2050, ~7 high-resolution regional
      // models) for the /climate-risk view AND the per-city climate-change dashboard
      // (/climate/<city>/future|temperature-change|heat-risk|rainfall-change). Heavy,
      // slow-changing requests → computed once server-side and cached in Redis (see
      // lib/climate-projection.ts), never hit on a hot render.
      climate: "https://climate-api.open-meteo.com/v1/climate",
    };

// Radar frames are not proxied from here: /api/radar reads the national services' WMS
// capabilities itself (lib/radar/frames-server.ts).
//
// There is deliberately NO reverse-geocode constant here any more. BigDataCloud's keyless
// endpoint is client-only and our server IP is banned from it, so every server-side call answers
// 400; the backend's /ext/revgeo passthrough inherits that. Reverse geocoding is local now —
// import `localReverseGeocode` from lib/revgeo-local.ts instead. A URL constant sitting here is
// how the SSR path went on calling the banned endpoint long after the route itself was fixed.
export const ATLAS = BACKEND ? `${BACKEND}/api/v1/ext/atlas` : "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/** Route an allow-listed external JSON URL (the keyless IP-geo providers and the national
 *  severe-weather feeds) through the Java backend's /ext/data passthrough when configured, so
 *  the Next server never calls those providers directly. Unset ⇒ the raw URL (default build).
 *  The host allow-list is enforced server-side in the Java UpstreamProxyService. */
export function extData(url: string): string {
  // No backend, or the URL is ALREADY a backend URL (e.g. the /ext/meteoalarm or /alerts
  // sources build their own backend path) → leave it untouched so we never double-wrap.
  if (!BACKEND || url.startsWith(BACKEND)) return url;
  return `${BACKEND}/api/v1/ext/data?url=${encodeURIComponent(url)}`;
}

// Optional Open-Meteo commercial key (OPEN_METEO_API_KEY in .env.local). When set,
// Open-Meteo DATA requests are routed to the customer-* host with &apikey= appended,
// lifting the shared free-tier rate limit that causes the app-wide 429s. Read once
// at module load — server-only, never NEXT_PUBLIC_. Empty ⇒ free tier (unchanged).
const OPEN_METEO_KEY = (process.env.OPEN_METEO_API_KEY ?? "").trim();
const OM_CUSTOMER_HOST: Record<string, string> = {
  "api.open-meteo.com": "customer-api.open-meteo.com",
  "air-quality-api.open-meteo.com": "customer-air-quality-api.open-meteo.com",
  "marine-api.open-meteo.com": "customer-marine-api.open-meteo.com",
  "geocoding-api.open-meteo.com": "customer-geocoding-api.open-meteo.com",
  "archive-api.open-meteo.com": "customer-archive-api.open-meteo.com",
  "satellite-api.open-meteo.com": "customer-satellite-api.open-meteo.com",
  "flood-api.open-meteo.com": "customer-flood-api.open-meteo.com",
  "climate-api.open-meteo.com": "customer-climate-api.open-meteo.com",
};

/** If an Open-Meteo key is configured, rewrite an Open-Meteo data URL to the
 *  commercial host with `&apikey=` appended; otherwise return it unchanged.
 *  Non-Open-Meteo URLs (radar, tiles, reverse-geocode) pass through untouched. */
export function applyOpenMeteoKey(url: string): string {
  if (!OPEN_METEO_KEY) return url;
  try {
    const u = new URL(url);
    const host = OM_CUSTOMER_HOST[u.hostname];
    if (!host) return url;
    u.hostname = host;
    u.searchParams.set("apikey", OPEN_METEO_KEY);
    return u.toString();
  } catch {
    return url;
  }
}

/** The Open-Meteo family a URL targets, used to key the per-family circuit breaker so a free-tier
 *  family (ensemble / flood — no customer-* host) can't trip the circuit for the paid families
 *  (forecast / air-quality / archive / …). Works for both the backend-proxied form
 *  (`…/api/v1/om/<family>`) and a direct host (`<family>-api.open-meteo.com`, or the bare
 *  `api.open-meteo.com` = forecast). Anything else → "default" (its own shared bucket). */
export function omFamily(url: string): string {
  try {
    const u = new URL(url);
    const viaBackend = u.pathname.match(/\/api\/v1\/om\/([a-z-]+)/i);
    if (viaBackend) return viaBackend[1].toLowerCase();
    const h = u.hostname;
    if (h === "api.open-meteo.com" || h === "customer-api.open-meteo.com") return "forecast";
    const m = h.match(/^(?:customer-)?([a-z-]+)-api\.open-meteo\.com$/i);
    if (m) return m[1].toLowerCase();
  } catch {
    /* not a parseable URL — fall through */
  }
  return "default";
}

/** Wall-clock budget for a single upstream call before we give up with a 504. */
export const UPSTREAM_TIMEOUT_MS = 12_000;

/**
 * Cache-Control policies for the same-origin data routes — the ONE place to tune
 * each data class's freshness. `stale-while-revalidate` lets a CDN hand back the
 * cached copy instantly and refresh in the background, so a longer TTL never makes
 * the user wait on Open-Meteo.
 */
export const CACHE = {
  /** Live weather: current conditions, hourly/daily forecast, air quality, marine,
   *  the city-pill grid, pro + aviation feeds. 15 min — fresh enough for "now"
   *  conditions while sharply cutting upstream load (and the free-tier 429s). */
  WEATHER: "public, max-age=900, s-maxage=900, stale-while-revalidate=900",
} as const;

/** Finite-number guard: returns the parsed number or null (so callers can 400). */
export function finiteNum(raw: string | null): number | null {
  if (raw == null || raw.trim() === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

/** Latitude clamped to [-90, 90], or null if not a finite number. */
export function clampLat(raw: string | null): number | null {
  const n = finiteNum(raw);
  return n == null ? null : Math.max(-90, Math.min(90, n));
}

/** Longitude clamped to [-180, 180], or null if not a finite number. */
export function clampLon(raw: string | null): number | null {
  const n = finiteNum(raw);
  return n == null ? null : Math.max(-180, Math.min(180, n));
}

/** Validates a client language code (ISO-639 + optional region). Falls back to
 *  "en" so arbitrary text can never reach an upstream query param. */
export function safeLang(raw: string | null): string {
  const v = (raw ?? "").trim();
  return /^[a-z]{2}(-[a-zA-Z]{2})?$/.test(v) ? v : "en";
}

const errBody = (msg: string): string => JSON.stringify({ error: msg } satisfies ErrorResponse);

/** Clean JSON error with a no-store cache header. */
export function jsonError(msg: string, status: number): Response {
  return new Response(errBody(msg), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

/**
 * Fetch `url` upstream and return its JSON to the caller VERBATIM (so the
 * existing client mappers keep working unchanged). Adds a sensible Cache-Control
 * on success and maps failure to a clean status:
 *   - upstream 429            → 429 (passthrough; the client's getJSON backs off)
 *   - upstream timeout/abort  → 504
 *   - other non-ok / network  → 502
 * The caller's AbortSignal aborts the upstream request too.
 */
export async function proxyJson(
  url: string,
  cacheControl: string,
  signal?: AbortSignal,
): Promise<Response> {
  if (legacyWeatherProxy(url)) return jsonError("weather_egress_requires_budget", 503);
  // Compose the caller's abort with our own upstream timeout.
  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const composed = signal ? anySignal([signal, timeout]) : timeout;

  // While the circuit is open the upstream has told us, repeatedly, that it will refuse us.
  // Answering instantly beats spending the round-trip to hear it again. Keyed per family so a
  // throttled free family (ensemble / flood) never short-circuits a paid one (air / forecast).
  const family = omFamily(url);
  const configurationFailure = providerAuthResponse(family);
  if (configurationFailure) return configurationFailure;
  const blocked = upstreamBlockedMs(family);
  if (blocked > 0) {
    return new Response(errBody("rate_limited"), {
      status: 429,
      headers: { "content-type": "application/json", "cache-control": "no-store", ...breakerHeaders(blocked) },
    });
  }

  let res: Response;
  try {
    res = await fetch(applyOpenMeteoKey(url), { signal: composed, headers: { accept: "application/json" } });
  } catch (e) {
    // The timeout fires a TimeoutError; a real client abort surfaces as AbortError.
    const name = (e as { name?: string })?.name;
    upstreamFailure(family, name === "TimeoutError" ? "timeout" : "network");
    if (name === "TimeoutError") return jsonError("upstream_timeout", 504);
    if (name === "AbortError") return jsonError("aborted", 504);
    return jsonError("upstream_unreachable", 502);
  }

  if (res.ok) noteUpstreamOk(family);
  if (res.status === 429) {
    noteUpstreamThrottled(Number(res.headers.get("retry-after")), family);
    // Surface the throttle (and any Retry-After) so the client's existing
    // backoff-retry treats it exactly as it did the direct call.
    const ra = res.headers.get("retry-after");
    return new Response(errBody("rate_limited"), {
      status: 429,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
        ...(ra ? { "retry-after": ra } : {}),
      },
    });
  }
  if (!res.ok) {
    upstreamFailure(family, res.status);
    if (family !== "default") {
      const configuration = await captureProviderAuth(res, family);
      if (configuration) return configuration;
    }
    const error = jsonError("upstream_error", 502);
    error.headers.set("x-upstream-status", String(res.status));
    return error;
  }

  // Stream the body straight through, preserving the upstream content-type but
  // applying OUR cache policy (the browser only ever caches the same-origin route).
  const body = await res.text();
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/json",
      "cache-control": cacheControl,
      "x-data-checked-at": new Date().toISOString(),
    },
  });
}

/* ===================================================================== *
 *  Stale-while-throttled cache for the MULTI-point / pro data proxies.
 *
 *  Open-Meteo is the app's single data upstream. /api/forecast already gains
 *  resilience from a real second provider (MET Norway), but the multi-coordinate
 *  routes (/api/grid, /api/briefs) and the pro route can't use it: MET Norway has
 *  no multi-point API (one grid = up to 100 separate calls, against its ToS) and
 *  its free product carries none of the pro solar/agri/marine variables. So those
 *  views had NO fallback — an Open-Meteo 429 (free-tier hourly cap) made /pro,
 *  /outlook and the /cities pills hit a hard error wall.
 *
 *  This adds a provider-neutral safety net instead: cache each route's last good
 *  upstream body (keyed by the exact upstream URL), and when a later request is
 *  throttled / fails, serve that slightly-stale body instead of erroring. It is
 *  best-effort + in-memory: it survives within a long-running server process and
 *  on serverless cold starts simply behaves like the old proxy (no stale entry,
 *  same status as before). Coverage is uniform across every multi-point/pro view.
 * ===================================================================== */

interface CacheEntry {
  body: string;
  contentType: string;
  at: number; // _now() when stored
}

/** Serve a cached body on throttle/failure only while it's at most this old. */
const STALE_MAX_MS = 30 * 60_000;
/** Bound the cache so a long-lived server can't grow it without limit. */
const MAX_CACHE_ENTRIES = 200;
/** …and by size (21.09.2026). 200 entries held whole upstream bodies — /api/climate archive ranges
 *  since 1940 run 0.5–3 MB each — on the backend role's 640 MB heap, which aborted with "JavaScript
 *  heap out of memory" 13 times in 48 h. A stale fallback does not need to cover a 3 MB climate
 *  body; it needs to cover the small, hot forecast answers. */
const MAX_CACHE_BYTES = 32 * 1024 * 1024;
const MAX_CACHE_BODY_BYTES = 512 * 1024;

const resilientCache = new Map<string, CacheEntry>();
let resilientBytes = 0;

// Injectable clock so the stale-window logic is unit-testable without real time.
let _now: () => number = () => Date.now();
/** TEST ONLY: override the clock used for cache freshness (null → real time). */
export function __setUpstreamClock(fn: (() => number) | null): void {
  _now = fn ?? (() => Date.now());
}
/** TEST ONLY: drop all cached entries (module state persists across cases). */
export function __clearUpstreamCache(): void {
  resilientCache.clear();
  resilientBytes = 0;
}

function cacheStore(key: string, body: string, contentType: string): void {
  // A UTF-16 JS string: 2 bytes per char is the honest upper bound for what it pins on the heap.
  const bytes = body.length * 2;
  const prev = resilientCache.get(key);
  if (prev) {
    resilientBytes -= prev.body.length * 2;
    resilientCache.delete(key);
  }
  if (bytes > MAX_CACHE_BODY_BYTES) return; // too big to be worth a stale copy
  resilientCache.set(key, { body, contentType, at: _now() });
  resilientBytes += bytes;
  // FIFO eviction — Map preserves insertion order, so the first key is oldest.
  while (resilientCache.size > MAX_CACHE_ENTRIES || resilientBytes > MAX_CACHE_BYTES) {
    const oldest = resilientCache.keys().next().value;
    if (oldest === undefined) break;
    resilientBytes -= (resilientCache.get(oldest)?.body.length ?? 0) * 2;
    resilientCache.delete(oldest);
  }
}

/** A 200 carrying a stale cached body, flagged so observability can see it. */
function staleResponse(hit: CacheEntry, upstreamStatus?: number): Response {
  return new Response(hit.body, {
    status: 200,
    headers: {
      "content-type": hit.contentType,
      // Short browser cache — the data is stale, so re-check soon.
      "cache-control": "public, max-age=30",
      "x-data-source": "stale",
      "x-data-checked-at": new Date(hit.at).toISOString(),
      "x-data-age-seconds": String(Math.max(0, Math.floor((_now() - hit.at) / 1000))),
      ...(upstreamStatus ? { "x-upstream-status": String(upstreamStatus) } : {}),
    },
  });
}

/**
 * Like {@link proxyJson}, but with the stale-while-throttled net described above.
 * On success it caches the body and returns it (x-data-source: live). On a 429 /
 * 5xx / network failure it serves the last good body for the SAME upstream URL if
 * one exists and is fresh enough; otherwise it falls back to EXACTLY proxyJson's
 * status mapping (429 passthrough with Retry-After, 502/504 on failure), so the
 * no-cache behaviour — and every existing route test — is unchanged. A genuine
 * client abort is never answered from cache (the request is already gone).
 */
export async function proxyJsonResilient(
  url: string,
  cacheControl: string,
  signal?: AbortSignal,
  positiveTtlMs?: number,
): Promise<Response> {
  if (legacyWeatherProxy(url)) return jsonError("weather_egress_requires_budget", 503);
  // Positive cache (opt-in): for slow-changing OVERVIEW data (the country-outlook
  // grid, the map IDW field) the SAME coordinates re-request identically on every
  // visit. When the caller passes a TTL and a fresh-enough cached body exists,
  // serve it WITHOUT touching Open-Meteo — instant on repeat visits, and far fewer
  // upstream hits (the all-countries 429 concern). Callers that omit the TTL keep
  // the exact previous behaviour (cache consulted only on a live failure).
  if (positiveTtlMs && positiveTtlMs > 0) {
    const fresh = resilientCache.get(url);
    if (fresh && _now() - fresh.at <= positiveTtlMs) {
      return new Response(fresh.body, {
        status: 200,
        headers: { "content-type": fresh.contentType, "cache-control": cacheControl, "x-data-source": "cached", "x-data-checked-at": new Date(fresh.at).toISOString() },
      });
    }
  }

  const timeout = AbortSignal.timeout(UPSTREAM_TIMEOUT_MS);
  const composed = signal ? anySignal([signal, timeout]) : timeout;

  let res: Response | undefined;
  let errName: string | undefined;
  // Circuit open → don't spend the round-trip. Fall straight through to the stale net below,
  // which is exactly what we would have done after the upstream refused us anyway. Per-family
  // (see omFamily) so ensemble/flood throttles stay off the paid families' circuits.
  const family = omFamily(url);
  const knownConfigurationFailure = providerAuthResponse(family);
  const blocked = upstreamBlockedMs(family);
  if (!knownConfigurationFailure && blocked === 0) {
    try {
      res = await fetch(applyOpenMeteoKey(url), { signal: composed, headers: { accept: "application/json" } });
    } catch (e) {
      errName = (e as { name?: string })?.name;
      // A real client cancel: the caller is gone, so there's nothing to serve.
      if (errName === "AbortError" && signal?.aborted) return jsonError("aborted", 504);
    }
    if (res?.ok) noteUpstreamOk(family);
    else if (res?.status === 429) noteUpstreamThrottled(Number(res.headers.get("retry-after")), family);
  }

  // --- success: cache + return live ---
  if (res && res.ok) {
    const body = await res.text();
    const contentType = res.headers.get("content-type") ?? "application/json";
    cacheStore(url, body, contentType);
    return new Response(body, {
      status: 200,
      headers: {
        "content-type": contentType,
        "cache-control": cacheControl,
        "x-data-source": "live",
        "x-data-checked-at": new Date(_now()).toISOString(),
      },
    });
  }

  // --- failure (throttle / upstream error / network): try the stale net ---
  if (res) upstreamFailure(family, res.status);
  else if (errName && !signal?.aborted) upstreamFailure(family, errName === "TimeoutError" ? "timeout" : "network");
  const configurationFailure = knownConfigurationFailure ??
    (res && family !== "default" ? await captureProviderAuth(res, family) : null);
  const hit = resilientCache.get(url);
  if (hit && _now() - hit.at <= STALE_MAX_MS) {
    const stale = staleResponse(hit, res?.status);
    if (configurationFailure) {
      stale.headers.set("x-upstream-failure", "configuration");
      stale.headers.set("x-upstream-status", configurationFailure.headers.get("x-upstream-status") ?? String(configurationFailure.status));
    }
    return stale;
  }
  if (configurationFailure) return configurationFailure;

  // --- no usable cache: identical to proxyJson's mapping ---
  // The circuit was open and nothing was cached: tell the client not to retry, so the view drops
  // to last-known-good immediately instead of spending its backoff ladder on a certain refusal.
  if (blocked > 0) {
    return new Response(errBody("rate_limited"), {
      status: 429,
      headers: { "content-type": "application/json", "cache-control": "no-store", ...breakerHeaders(blocked) },
    });
  }
  if (res) {
    if (res.status === 429) {
      const ra = res.headers.get("retry-after");
      return new Response(errBody("rate_limited"), {
        status: 429,
        headers: {
          "content-type": "application/json",
          "cache-control": "no-store",
          ...(ra ? { "retry-after": ra } : {}),
        },
      });
    }
    const error = jsonError("upstream_error", 502);
    error.headers.set("x-upstream-status", String(res.status));
    return error;
  }
  if (errName === "TimeoutError") return jsonError("upstream_timeout", 504);
  if (errName === "AbortError") return jsonError("aborted", 504);
  return jsonError("upstream_unreachable", 502);
}

/** Combine multiple AbortSignals into one that aborts when any of them do.
 *  (AbortSignal.any exists in modern runtimes; this is a tiny safe fallback so
 *  the route never depends on its availability.) */
export function anySignal(signals: AbortSignal[]): AbortSignal {
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === "function") return anyFn(signals);
  const ctrl = new AbortController();
  const onAbort = (s: AbortSignal) => {
    if (!ctrl.signal.aborted) ctrl.abort(s.reason);
  };
  for (const s of signals) {
    if (s.aborted) {
      onAbort(s);
      break;
    }
    s.addEventListener("abort", () => onAbort(s), { once: true });
  }
  return ctrl.signal;
}
