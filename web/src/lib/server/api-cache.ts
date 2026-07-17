import "server-only";
import { cacheGet, cacheSet } from "@/lib/server/kv-cache";
import { CACHE } from "@/app/api/_upstream";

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
  ct: string;
  source: string | null;
}

/**
 * Wrap a coordinate-based `(req) => Response` handler so identical rounded coordinates reuse a
 * shared-Redis cached body for `ttlSec` seconds instead of re-calling the external API.
 */
export function coordCached(
  endpoint: string,
  ttlSec: number,
  handler: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request): Promise<Response> => {
    let key: string | null = null;
    try {
      const u = new URL(req.url);
      const lat = Number(u.searchParams.get("lat"));
      const lon = Number(u.searchParams.get("lon"));
      const tz = u.searchParams.get("tz") ?? "";
      // Only cache the plain point lookup — never a "force refresh" or an unusual query, so the
      // user's explicit recompute always reaches the upstream.
      const nocache = u.searchParams.get("force") ?? u.searchParams.get("nocache");
      if (Number.isFinite(lat) && Number.isFinite(lon) && !nocache) {
        key = `api:${endpoint}:${lat.toFixed(2)},${lon.toFixed(2)}${tz ? `:${tz}` : ""}`;
      }
    } catch {
      key = null;
    }

    if (key) {
      const hit = await cacheGet<CachedResponse>(key);
      if (hit) {
        return new Response(hit.body, {
          status: 200,
          headers: {
            "content-type": hit.ct,
            "cache-control": CACHE.WEATHER,
            ...(hit.source ? { "x-forecast-source": hit.source } : {}),
            "x-cache": "HIT",
          },
        });
      }
    }

    const res = await handler(req);
    if (key && res.status === 200) {
      try {
        const body = await res.clone().text();
        await cacheSet(
          key,
          { body, ct: res.headers.get("content-type") ?? "application/json", source: res.headers.get("x-forecast-source") },
          ttlSec,
        );
      } catch {
        /* best-effort — a caching failure just means the next call recomputes */
      }
    }
    return res;
  };
}
