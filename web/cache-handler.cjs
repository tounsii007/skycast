// Custom Next.js incremental-cache handler (Next 16 `cacheHandler`, singular) — makes the ISR
// full-route cache + patched-fetch data cache SHARED across the frontend replicas via Redis, so a
// page rendered (or warmed) on one replica is served warm by ALL of them. This kills the
// per-replica cold/warm oscillation the latency audit measured on the country / best-time pages.
//
// ROBUST BY DESIGN: every Redis op is guarded; if Redis is unreachable (or REDIS_URL is unset — e.g.
// during `next build`) the handler transparently falls back to a bounded in-memory Map, i.e. exactly
// the per-replica behaviour Next has by default. So enabling this can never make caching WORSE than
// before — Redis is a pure upgrade when present.
//
// Wired in next.config.ts only when REDIS_URL is set (with cacheMaxMemorySize: 0). See docker-compose
// `redis` service. Buffers (RSC payloads) survive the JSON round-trip via the type:'Buffer' reviver.

const KEY_PREFIX = process.env.ISR_CACHE_PREFIX || "weathervio:isr:";
const TTL_SECONDS = Number(process.env.ISR_CACHE_TTL_SECONDS) > 0 ? Number(process.env.ISR_CACHE_TTL_SECONDS) : 86_400; // 24 h safety eviction
const REDIS_URL = process.env.REDIS_URL;
const MEM_MAX = 2000; // bounded in-memory fallback (LRU-ish: delete oldest on overflow)

// ── in-memory fallback (per replica) ────────────────────────────────────────
const mem = new Map();
function memGet(key) {
  const e = mem.get(key);
  if (!e) return null;
  if (e.expires && e.expires < Date.now()) { mem.delete(key); return null; }
  // refresh LRU order
  mem.delete(key); mem.set(key, e);
  return e.entry;
}
function memSet(key, entry) {
  if (mem.size >= MEM_MAX) { const oldest = mem.keys().next().value; if (oldest !== undefined) mem.delete(oldest); }
  mem.set(key, { entry, expires: Date.now() + TTL_SECONDS * 1000 });
}

// ── Redis (lazy, failure-tolerant) ──────────────────────────────────────────
let client = null;
let redisDead = !REDIS_URL;
function redis() {
  if (redisDead) return null;
  if (client) return client;
  try {
    const Redis = require("ioredis");
    client = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 1000,
      retryStrategy: (t) => (t > 8 ? null : Math.min(t * 200, 2000)),
    });
    client.on("error", () => { /* individual ops are guarded; keep the process quiet */ });
    return client;
  } catch {
    redisDead = true;
    return null;
  }
}

// Serialization for Redis. Two non-JSON-native types appear in a Next 16 cache entry and MUST be
// preserved across the round-trip, or the deserialized entry is subtly broken:
//   • Buffers (the RSC/HTML payloads) → JSON emits { type:'Buffer', data:[...] }, revived below.
//   • Maps — Next 16's APP_PAGE entry carries `segmentData: Map<string, Buffer>` (the per-segment
//     RSC prefetch payloads for PPR/segment prefetching). `JSON.stringify(new Map())` yields `{}`,
//     so without special handling the entry comes back with segmentData as a PLAIN OBJECT and Next
//     throws `q.segmentData.get is not a function` on EVERY `?_rsc=` segment-prefetch request (a 500
//     flood + wasted renders). The in-memory fallback never hit this because it stores the entry object
//     as-is (no serialization). Tag each Map on write and rebuild it on read; the reviver runs
//     bottom-up so the Buffer values inside the Map are already revived when the Map is reconstructed.
const encode = (entry) =>
  JSON.stringify(entry, (_k, v) => {
    if (v instanceof Map) return { __t: "Map", e: Array.from(v.entries()) };
    if (v instanceof Set) return { __t: "Set", e: Array.from(v.values()) };
    return v;
  });
const decode = (str) =>
  JSON.parse(str, (_k, v) => {
    if (!v || typeof v !== "object") return v;
    if (v.type === "Buffer" && Array.isArray(v.data)) return Buffer.from(v.data);
    if (v.__t === "Map" && Array.isArray(v.e)) return new Map(v.e);
    if (v.__t === "Set" && Array.isArray(v.e)) return new Set(v.e);
    return v;
  });

module.exports = class CacheHandler {
  constructor(options) {
    this.options = options;
  }

  async get(key) {
    const r = redis();
    if (r) {
      try {
        const raw = await r.get(KEY_PREFIX + key);
        if (raw != null) return decode(raw);
        return null;
      } catch {
        /* fall through to memory */
      }
    }
    return memGet(key);
  }

  async set(key, data, ctx) {
    const entry = { value: data, lastModified: Date.now(), tags: (ctx && ctx.tags) || [] };
    memSet(key, entry);
    const r = redis();
    if (!r) return;
    try {
      await r.set(KEY_PREFIX + key, encode(entry), "EX", TTL_SECONDS);
      const tags = entry.tags;
      if (tags && tags.length) {
        const pipe = r.pipeline();
        for (const t of tags) { pipe.sadd(KEY_PREFIX + "tag:" + t, key); pipe.expire(KEY_PREFIX + "tag:" + t, TTL_SECONDS); }
        await pipe.exec();
      }
    } catch {
      /* memory copy already stored */
    }
  }

  async revalidateTag(tag) {
    const tags = [tag].flat().filter(Boolean);
    if (!tags.length) return;
    // memory
    for (const [k, e] of mem) if (e.entry.tags && e.entry.tags.some((t) => tags.includes(t))) mem.delete(k);
    // redis
    const r = redis();
    if (!r) return;
    try {
      for (const t of tags) {
        const setKey = KEY_PREFIX + "tag:" + t;
        const keys = await r.smembers(setKey);
        if (keys.length) {
          const pipe = r.pipeline();
          for (const k of keys) pipe.del(KEY_PREFIX + k);
          pipe.del(setKey);
          await pipe.exec();
        }
      }
    } catch {
      /* ignore */
    }
  }

  // ── Next 16 tag-coordination (shared-cache) ───────────────────────────────
  // Without these, Next can't confirm across instances that a soft tag has NOT been revalidated,
  // so it conservatively re-renders far more often than the time-based `revalidate` demands (the
  // country/best-time pages re-rendered ~40 % of hits despite a 30–60 min window). This app has NO
  // on-demand tag/path revalidation (no revalidateTag/revalidatePath calls) — pages age out purely
  // by time — so no tag has ever been revalidated: getExpiration is always 0. That lets Next trust
  // the cached entry's own timestamp and serve it warm until its time-based revalidate elapses.
  async getExpiration() {
    return 0; // 0 = "no provided tag has been revalidated" → rely on the entry's own revalidate
  }

  // Called before each request to sync tag-invalidation state from shared storage. Nothing to sync
  // (no on-demand invalidation), so this is a no-op — which also keeps it off the request hot path.
  async refreshTags() {}

  resetRequestCache() {}
};
