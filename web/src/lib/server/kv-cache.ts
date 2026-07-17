import "server-only";
import Redis from "ioredis";

// Small SHARED (cross-replica) key→JSON cache with a TTL, on the same Redis the ISR cacheHandler
// uses. It complements — does NOT replace — the Next fetch/ISR caches: it memoizes a COMPUTED
// result (e.g. a country's ranked-city briefs) so an expensive multi-call producer runs at most
// once per TTL across ALL replicas and ALL pages that need the same data, instead of once per
// page render. The motivating case: under an Open-Meteo 429 the country rankings fall back to a
// per-point MET Norway sweep (24 raw fetches) that the Next fetch cache does NOT cover — three
// different pages (best-weather, weather-records, country hub) would each repeat it. Keyed by the
// country, they now share one cached result.
//
// Fail-OPEN and Redis-optional: with REDIS_URL unset (or Redis down) it degrades to a bounded
// per-process in-memory map, so single-instance/dev keeps working and a Redis blip never breaks a
// render (the producer just runs).

const PREFIX = "weathervio:kv:";

/** Shared TTL (seconds) for the cached country-ranking briefs. Default 30 min — live-enough for a
 *  "best weather right now" ranking while collapsing the per-render upstream fan-out. Env-tunable. */
export const RANK_BRIEFS_TTL = Number(process.env.RANK_BRIEFS_TTL) > 0 ? Number(process.env.RANK_BRIEFS_TTL) : 1800;

let client: Redis | null | undefined;
function getClient(): Redis | null {
  if (client !== undefined) return client;
  const url = (process.env.REDIS_URL ?? "").trim();
  if (!url) return (client = null);
  try {
    const c = new Redis(url, { maxRetriesPerRequest: 1, enableOfflineQueue: true, connectTimeout: 1500, commandTimeout: 2000, lazyConnect: false });
    c.on("error", () => { /* swallow — a Redis blip must never crash a render (producer runs) */ });
    client = c;
  } catch {
    client = null;
  }
  return client;
}

// In-memory fallback (Redis unset/down): bounded, TTL-checked.
const mem = new Map<string, { json: string; exp: number }>();
const MEM_MAX = 500;

/** TEST ONLY: clear the in-memory fallback cache so cases don't leak cached values into each other. */
export function __clearKvMem(): void {
  mem.clear();
}

/** Low-level GET: the cached value for `key`, or null on a miss / any cache error (fail-open). */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const full = PREFIX + key;
  const r = getClient();
  try {
    if (r) {
      const raw = await r.get(full);
      return raw != null ? (JSON.parse(raw) as T) : null;
    }
    const e = mem.get(full);
    if (e && e.exp > Date.now()) return JSON.parse(e.json) as T;
    if (e) mem.delete(full);
    return null;
  } catch {
    return null;
  }
}

/** Low-level SET: cache `value` for `ttlSeconds`. Never throws (a cache write is best-effort). */
export async function cacheSet<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
  const full = PREFIX + key;
  const r = getClient();
  try {
    const json = JSON.stringify(value);
    if (r) {
      await r.set(full, json, "EX", ttlSeconds);
    } else {
      if (mem.size >= MEM_MAX) {
        const oldest = mem.keys().next().value;
        if (oldest !== undefined) mem.delete(oldest);
      }
      mem.set(full, { json, exp: Date.now() + ttlSeconds * 1000 });
    }
  } catch {
    /* best-effort — a write failure just means the next call recomputes */
  }
}

/**
 * Return the cached JSON for `key`, or run `produce()`, cache it for `ttlSeconds`, and return it.
 * Never throws on a cache error — it falls back to running the producer. A producer that throws
 * propagates (nothing is cached), so callers keep their existing try/catch degradation.
 *
 * `shouldCache` gates whether a freshly produced value is stored — pass e.g. a non-empty check so a
 * transient upstream outage (empty result) is NOT cached for the whole (often long) TTL. Default:
 * cache everything.
 */
export async function cachedJson<T>(
  key: string,
  ttlSeconds: number,
  produce: () => Promise<T>,
  shouldCache: (v: T) => boolean = () => true,
): Promise<T> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) return hit;
  const value = await produce();
  if (shouldCache(value)) await cacheSet(key, value, ttlSeconds);
  return value;
}
