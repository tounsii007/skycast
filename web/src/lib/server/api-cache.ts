import "server-only";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { clampLat, clampLon } from "@/app/api/_upstream";
import { safeTimeZone } from "@/lib/intl-cache";
import { readBodyCapped } from "@/lib/http-body";

// Coordinate-keyed SHARED (Redis) cache for the client-facing /api weather routes (forecast, air,
// brief, marine, pro, aviation). These are called PER USER + PER LOCATION and — unlike the SSR/ISR
// pages — their upstream fetch is NOT covered by Next's fetch cache, so every distinct visitor hit
// the external API. Rounding lat/lon to ~1 km (2 dp — finer than the upstream weather grid, so it's
// lossless) lets nearby/repeat requests reuse one cached response across ALL users and replicas.
//
// Only a 200 response is cached; a 429/5xx/504 passes through uncached so a throttle self-heals on
// the next call. Fail-open: any cache error just runs the real handler.

interface CachedResponse {
  body: string;
  headers: Record<string, string>;
  at: number;
}

const PRESERVED = ["content-type", "cache-control", "x-forecast-source", "x-forecast-blend", "x-data-source", "x-data-checked-at"];
const MAX_BODY_BYTES = 512 * 1024;
const UNSHAREABLE = /(?:^|,)\s*(?:private|no-store|no-cache)(?=\s*(?:[=,]|$))/i;

function usable(entry: CachedResponse | null, seconds: number): entry is CachedResponse {
  return entry !== null && Number.isFinite(entry.at) && Date.now() - entry.at <= seconds * 1000 &&
    !UNSHAREABLE.test(entry.headers["cache-control"] ?? "");
}

function responseFrom(entry: CachedResponse, stale = false): Response {
  const age = String(Math.max(0, Math.floor((Date.now() - entry.at) / 1000)));
  return new Response(entry.body, {
    headers: {
      ...entry.headers,
      age,
      "x-cache": stale ? "STALE" : "HIT",
      "x-data-source": stale ? "stale" : "cached",
      "x-data-checked-at": new Date(entry.at).toISOString(),
      "x-data-age-seconds": age,
      ...(stale ? { "cache-control": "no-store" } : {}),
    },
  });
}

/**
 * Wrap a coordinate-based `(req) => Response` handler so identical rounded coordinates reuse a
 * shared-Redis cached body for `ttlSec` seconds instead of re-calling the external API.
 */
export function coordCached(
  endpoint: string,
  ttlSec: number,
  handler: (req: Request) => Promise<Response>,
  options: { staleIfErrorSec?: number } = {},
): (req: Request) => Promise<Response> {
  const staleIfErrorSec = options.staleIfErrorSec ?? 0;
  return async (req: Request): Promise<Response> => {
    let key: string | null = null;
    try {
      const u = new URL(req.url);
      const lat = clampLat(u.searchParams.get("lat"));
      const lon = clampLon(u.searchParams.get("lon"));
      // Only cache the plain point lookup — never a "force refresh" or an unusual query, so the
      // user's explicit recompute always reaches the upstream.
      const nocache = u.searchParams.has("force") || u.searchParams.has("nocache");
      const plain = [...u.searchParams.keys()].every(k => ["lat", "lon", "tz"].includes(k));
      if (lat != null && lon != null && plain && !nocache) {
        const tz = safeTimeZone(u.searchParams.get("tz")) ?? "";
        const latitude = lat.toFixed(2).replace(/^-0\.00$/, "0.00");
        const longitude = lon.toFixed(2).replace(/^-0\.00$/, "0.00");
        key = `api:v2:${endpoint}:${latitude},${longitude}:${tz}`;
      }
    } catch {
      key = null;
    }

    const cached = key ? await cacheGet<CachedResponse>(key) : null;
    if (usable(cached, ttlSec)) return responseFrom(cached);

    const res = await handler(req);
    if (!key || req.signal.aborted) return res;
    // A stale fallback must never become a fresh success or extend the last-good lifetime.
    if (res.status === 200 && res.headers.get("x-data-source") !== "stale" &&
        !res.headers.has("set-cookie") && !UNSHAREABLE.test(res.headers.get("cache-control") ?? "")) {
      try {
        const body = await readBodyCapped(res.clone(), MAX_BODY_BYTES);
        const checked = res.headers.get("x-data-checked-at");
        const parsed = checked ? Date.parse(checked) : Date.now();
        const at = Number.isFinite(parsed) ? Math.min(parsed, Date.now()) : Date.now();
        if (body !== null && body.length * 2 <= MAX_BODY_BYTES) {
          const headers = Object.fromEntries(PRESERVED.flatMap(k => res.headers.has(k) ? [[k, res.headers.get(k)!]] : []));
          headers["x-data-checked-at"] = new Date(at).toISOString();
          const entry = { body, headers, at };
          await cacheSet(key, entry, Math.max(ttlSec, staleIfErrorSec));
        }
      } catch {
        /* best-effort — a caching failure just means the next call recomputes */
      }
    } else if ((res.status === 429 || res.status >= 500) && staleIfErrorSec > 0) {
      // Older versions kept a separate fallback entry. Read it until those entries expire.
      const hit = usable(cached, staleIfErrorSec) ? cached : await cacheGet<CachedResponse>(`${key}:last-good`);
      if (usable(hit, staleIfErrorSec)) {
        const fallback = responseFrom(hit, true);
        fallback.headers.set("x-upstream-status", res.headers.get("x-upstream-status") ?? String(res.status));
        const failure = res.headers.get("x-upstream-failure");
        if (failure === "configuration") fallback.headers.set("x-upstream-failure", failure);
        const retryAfter = res.headers.get("retry-after");
        if (retryAfter) fallback.headers.set("retry-after", retryAfter);
        return fallback;
      }
    }
    return res;
  };
}
