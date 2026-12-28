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

const { gunzip, brotliCompress, brotliDecompress, constants: zlibConstants } = require("node:zlib");
const { promisify } = require("node:util");
const gunzipAsync = promisify(gunzip);

const KEY_PREFIX = process.env.ISR_CACHE_PREFIX || "weathervio:isr:";
const TTL_SECONDS = Number(process.env.ISR_CACHE_TTL_SECONDS) > 0 ? Number(process.env.ISR_CACHE_TTL_SECONDS) : 86_400; // 24 h safety eviction
const REDIS_URL = process.env.REDIS_URL;
// ── WARUM HIER EINE HARTE FRIST STEHT (08.10.2026) ────────────────────────────────────────────
// Dieser Handler sitzt an der heissesten und empfindlichsten Stelle des Servers, und zwar an
// einer, die sich bei Stillstand NICHT auf eine Anfrage beschraenkt:
//
//   Nexts ISR-Antwortcache (`next/dist/server/response-cache/index.js`) liegt auf der
//   Route-Modul-Instanz (`route-modules/route-module.js:620`, memoisiert) — also EINE pro Prozess
//   — und sein `getBatcher` fasst alle gleichzeitigen Anfragen unter dem PFAD zusammen
//   (`index.js:78`). Das Erste, was im Batcher passiert, ist `await incrementalCache.get(key)`
//   (`index.js:190`), und das ist genau die `get()` hier unten. Der Eintrag im Batcher
//   verschwindet erst, wenn dieser Aufruf zurueckkommt (`lib/batcher.js:57`, `finally`).
//
// Loest `get()` also nicht auf, dann antwortet diese Replica auf DIESEN Pfad nie wieder, bedient
// jeden anderen Pfad aber normal weiter und hat einen voellig freien Event-Loop.
//
// DIE AUSLOESUNG IST GEMESSEN, und sie macht aus dieser Luecke den belegten Fall: auf dem VPS
// liegen **94 MiB des Redis-Prozesses im Swap** (VmSwap 96.624 kB, Host 230 MiB frei, 3,2 GiB
// ausgelagert; `mem_fragmentation_ratio 0,73` — unter 1 heisst ausgelagert, nicht fragmentiert).
// Ein `get`, das eine ausgelagerte Seite beruehrt, braucht einen Plattenzugriff auf einer Platte,
// die Docker, Postgres und drei Next-Prozesse teilen. Die Kette, jeder Schritt gemessen:
// Host-Speichernot -> Redis teils im Swap -> ein ISR-`get` stockt -> KEIN `commandTimeout` ->
// Nexts Batcher haelt jeden weiteren Aufruf auf DIESEM Pfad fest. Siehe
// [[redis-liegt-teils-im-swap]].
//
// Und warum der Slowlog dagegen nichts beweist: er verzeichnet nur, was Redis AUSGEFUEHRT hat
// (Spitze dort: 67,9 ms fuer `get weathervio:isr:/index`). Ein Befehl, auf dessen Antwort nie
// etwas zurueckkommt, erscheint dort PER KONSTRUKTION nicht.
//
// Nicht verwechseln mit dem zweiten, unabhaengigen Defekt derselben zwei Routen: `rt` EXAKT auf
// `proxy_read_timeout 75s` kam von einem fehlenden Gesamtbudget je Seite
// ([[klimaschwere-ansichten-ohne-gesamtbudget]]) und ist in BestTimeView / CompareDetailView
// behoben. Zwei Defekte, eine Signatur — deshalb sahen beide nach demselben aus.
//
// `connectTimeout`
// deckt nur den Verbindungsaufbau, `maxRetriesPerRequest` nur Wiederholungen NACH einem
// Reconnect — ein abgeschickter Befehl auf einem offenen, aber nicht mehr antwortenden Socket
// wartet ewig. Der eigene Client der Anwendung (`src/lib/server/kv-cache.ts`) setzt
// `commandTimeout: 2000` seit immer; dieser hier war der einzige ohne.
//
// Zwei Schichten, weil `commandTimeout` allein zu wenig ist: der Codec (`decode`/`encode`,
// brotli) laeuft auf dem libuv-Threadpool und steht ausserhalb von ioredis. Die Frist unten
// umschliesst deshalb die GANZE Operation, nicht nur den Redis-Befehl.
//
// Beides ist vertragskonform: ein `get()`, das `null` liefert, heisst laut Next-Doku
// ("Returns the cached value or `null` if not found") schlicht Fehltreffer → Next rendert neu;
// ein aufgegebenes `set()` heisst, der Eintrag wird nicht geteilt. Teurer, nie haengend.
const OP_TIMEOUT_MS = Number(process.env.ISR_CACHE_OP_TIMEOUT_MS) > 0 ? Number(process.env.ISR_CACHE_OP_TIMEOUT_MS) : 2000;
// Die Markenentwertung darf laenger brauchen (sie laeuft nicht auf dem Renderpfad), muss aber
// ebenfalls enden.
const TAG_TIMEOUT_MS = Number(process.env.ISR_CACHE_TAG_TIMEOUT_MS) > 0 ? Number(process.env.ISR_CACHE_TAG_TIMEOUT_MS) : 5000;

/** Sentinel fuer "die Frist lief ab / Redis hat gestoert" in get(). Nicht `null`: `null` ist dort
 *  die GUELTIGE Antwort "Redis hat geantwortet, hat aber keinen Eintrag" und darf die
 *  Speicher-Rueckfallebene nicht ausloesen (sonst liefert ein geloeschter Eintrag wieder den
 *  alten Stand aus dem Prozessspeicher). */
const MISSED = Symbol("isr-cache-op-missed");

/** Das Gegenstueck zu `withDeadline` in src/lib/server/deadline.ts — hier noch einmal, weil diese
 *  Datei als CommonJS von Next geladen wird und nicht durch die TS-Pipeline laeuft.
 *  Liefert `fallback`, sobald `ms` um ist, egal wo `work` steht. */
function bounded(work, ms, fallback) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    if (timer.unref) timer.unref();
    const done = (v) => { clearTimeout(timer); resolve(v); };
    work.then(done, () => done(fallback));
  });
}
const MEM_MAX = 2000; // bounded in-memory fallback (LRU-ish: delete oldest on overflow)
// Byte budget on top of the count (21.09.2026): 2000 full pages is 1–2 GB, not a "fallback".
const MEM_MAX_BYTES = Number(process.env.ISR_MEM_MAX_BYTES) > 0 ? Number(process.env.ISR_MEM_MAX_BYTES) : 64 * 1024 * 1024;

// ── in-memory fallback (per replica) ────────────────────────────────────────
// ONLY a fallback, and now only WRITTEN as one (21.09.2026). set() used to store every entry here
// unconditionally and then again in Redis, while get() reads this Map only when Redis fails. With
// Redis healthy it was a pure duplicate that nobody read: up to 2000 whole APP_PAGE entries (HTML
// ~640 KB + RSC ~350 KB + segment data, twice that for non-Latin pages) on the frontend, and on the
// backend role every fetch-cache body as base64 (Next skips its own 2 MB item limit when a custom
// handler is set). That is the "573 → 1326 MB in four minutes" of docker-compose.override.yml: a
// crawler reaches 2000 distinct URLs in minutes, and the replica sits at its V8 ceiling from then on.
// Now set() writes here only when there is no Redis client or the Redis write failed, and the Map is
// bounded by bytes as well as by count.
const mem = new Map();
let memBytes = 0;

/** Approximate retained bytes of an entry: Buffers and strings dominate, the rest is noise. Walks
 *  at most a few levels — an APP_PAGE entry is value → { html, rscData, segmentData: Map }. */
function approxBytes(v, depth = 0) {
  if (v == null) return 0;
  if (Buffer.isBuffer(v)) return v.length;
  if (typeof v === "string") return v.length * 2;
  if (typeof v !== "object" || depth > 4) return 16;
  let n = 64;
  if (v instanceof Map) { for (const [k, x] of v) n += approxBytes(k, depth + 1) + approxBytes(x, depth + 1); return n; }
  if (Array.isArray(v)) { for (const x of v) n += approxBytes(x, depth + 1); return n; }
  for (const k of Object.keys(v)) n += k.length * 2 + approxBytes(v[k], depth + 1);
  return n;
}
function memDelete(key) {
  const e = mem.get(key);
  if (!e) return;
  memBytes -= e.bytes;
  mem.delete(key);
}
function memGet(key) {
  const e = mem.get(key);
  if (!e) return null;
  if (e.expires && e.expires < Date.now()) { memDelete(key); return null; }
  // refresh LRU order
  mem.delete(key); mem.set(key, e);
  return e.entry;
}
function memSet(key, entry) {
  const bytes = approxBytes(entry);
  if (bytes > MEM_MAX_BYTES) return; // one entry larger than the whole budget: don't keep it at all
  memDelete(key);
  while (mem.size > 0 && (mem.size >= MEM_MAX || memBytes + bytes > MEM_MAX_BYTES)) {
    memDelete(mem.keys().next().value);
  }
  mem.set(key, { entry, bytes, expires: Date.now() + TTL_SECONDS * 1000 });
  memBytes += bytes;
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
      protocol: 2,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 1000,
      // Ohne das wartet ein abgeschickter Befehl auf einem offenen, stummen Socket unbegrenzt —
      // siehe die Begruendung bei OP_TIMEOUT_MS. `bounded()` unten faengt zusaetzlich den Codec.
      commandTimeout: OP_TIMEOUT_MS,
      retryStrategy: (t) => (t > 8 ? null : Math.min(t * 200, 2000)),
    });
    client.on("error", () => { /* individual ops are guarded; keep the process quiet */ });
    return client;
  } catch {
    redisDead = true;
    return null;
  }
}

// Serialization for Redis. Three non-JSON-native things appear in a Next 16 cache entry and MUST
// survive the round-trip, or the deserialized entry is subtly broken:
//   • Buffers — the HTML and RSC payloads.
//   • Maps — Next 16's APP_PAGE entry carries `segmentData: Map<string, Buffer>` (the per-segment
//     RSC prefetch payloads for PPR/segment prefetching). `JSON.stringify(new Map())` yields `{}`,
//     so without special handling the entry comes back with segmentData as a PLAIN OBJECT and Next
//     throws `q.segmentData.get is not a function` on EVERY `?_rsc=` segment-prefetch request (a 500
//     flood + wasted renders). The in-memory fallback never hit this because it stores the entry
//     object as-is (no serialization).
//   • Sets — same treatment, for the same reason.
//
// WHY THIS IS NOT PLAIN JSON.stringify ANY MORE (measured 28.08.2026 against the live entry of
// /el/weather/bangladesh/jessore, 1,510 KB of payload):
//
//   JSON.stringify(entry)            5,330 KB   279 ms   ← what this handler used to do
//   pack() → base64 JSON             2,013 KB     5 ms
//   pack() → base64 JSON → gzip -1     519 KB    18 ms   ← 10.3× smaller, 15× cheaper
//
// The old cost came from Buffer.prototype.toJSON: JSON.stringify runs it BEFORE any replacer can
// intervene, so every payload byte first became an element of a 1.5-million-entry JS array and then
// a decimal number with a comma — roughly 4.2 bytes of JSON per byte of page, built in 279 ms of
// blocking event loop on every single ISR write. Redis held 3,144 pages in 1.5 GB and evicted
// 2,200,403 keys for 545,679 hits (18 % hit rate); the working set never had a chance to fit.
//
// So pack() replaces the Buffers with base64 BEFORE stringify (toJSON never runs), and the result is
// gzipped — level 1 because this sits on every write and the box is CPU-bound; level 6 buys 12.4×
// instead of 10.3× for twice the time. gzip/gunzip run on the libuv threadpool, off the event loop.
//
// READ STAYS BACKWARDS COMPATIBLE: entries written by the old handler are still in Redis under the
// same keys. decode() sniffs the gzip magic bytes and otherwise parses plain UTF-8 JSON, and unpack()
// still understands the legacy { type:'Buffer', data:[...] } shape. No key-prefix bump, no cold
// start; the old entries simply age out.

/** Deep copy with Buffers/Maps/Sets replaced by JSON-safe markers. Runs BEFORE JSON.stringify so
 *  Buffer.prototype.toJSON (the number-array blow-up) is never reached. */
function pack(v) {
  if (Buffer.isBuffer(v)) return { __t: "B", d: v.toString("base64") };
  // A Date used to be flattened to its ISO string by JSON.stringify's own toJSON call — keep that
  // exact behaviour rather than turning it into `{}` (Object.keys of a Date is empty).
  if (v instanceof Date) return v.toISOString();
  if (v instanceof Map) return { __t: "Map", e: Array.from(v, ([k, x]) => [pack(k), pack(x)]) };
  if (v instanceof Set) return { __t: "Set", e: Array.from(v, pack) };
  if (Array.isArray(v)) return v.map(pack);
  if (v && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v)) out[k] = pack(v[k]);
    return out;
  }
  return v;
}

/** Inverse of pack(), and the legacy reader: `{ type:'Buffer', data:[…] }` is what entries written
 *  before this change look like. */
function unpack(v) {
  if (!v || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(unpack);
  if (v.__t === "B" && typeof v.d === "string") return Buffer.from(v.d, "base64");
  if (v.type === "Buffer" && Array.isArray(v.data)) return Buffer.from(v.data);
  if (v.__t === "Map" && Array.isArray(v.e)) return new Map(v.e.map(([k, x]) => [unpack(k), unpack(x)]));
  if (v.__t === "Set" && Array.isArray(v.e)) return new Set(v.e.map(unpack));
  const out = {};
  for (const k of Object.keys(v)) out[k] = unpack(v[k]);
  return out;
}

const GZIP_MAGIC_0 = 0x1f;
const GZIP_MAGIC_1 = 0x8b;

// ── Format 2 (16.09.2026): raw Buffers + brotli with a 4 MB window ──────────────────────────────
// Measured on the live /de/weather/germany/munich entry (HTML 638 KB + RSC 350 KB + segmentData):
//
//   base64 JSON → gzip -1   (format 1)   417 KB   11 ms
//   raw bytes   → gzip -1                271 KB    7 ms
//   raw bytes   → brotli q5, lgwin 22    112 KB   18 ms   decode 5 ms
//
// An APP_PAGE entry holds the same flight payload up to three times (inlined in the HTML, as
// rscData, and again per segment). gzip's 32 KB window cannot see those repeats; brotli's 4 MB
// window can, and base64 hides them from both. 3.7× smaller means ~3.7× more pages fit into the
// 1 GB Redis budget — which is what decides whether a Googlebot fetch is a 0.1 s STALE answer or a
// 1–6 s cold render (Google p50 0.16 s → 0.48 s between 19.–25.08. and 09.–16.09.). brotli runs on
// the libuv threadpool like gzip did.
//
// Layout: "WVB2" | brotli( u32 jsonLen | json | buf0 | buf1 | … ), the JSON carrying
// { m: <pack with Buffers as {__t:"R",i}>, l: [len0, len1, …] }. Readers of format 1 (gzip magic)
// and format 0 (plain JSON) stay in decode(), so no key-prefix bump and no cold start.
const brotliCompressAsync = promisify(brotliCompress);
const brotliDecompressAsync = promisify(brotliDecompress);
const V2_MAGIC = Buffer.from("WVB2", "latin1");

/** pack(), but Buffers become references into a side list instead of base64 strings. */
function packRef(v, bufs) {
  if (Buffer.isBuffer(v)) { bufs.push(v); return { __t: "R", i: bufs.length - 1 }; }
  if (v instanceof Date) return v.toISOString();
  if (v instanceof Map) return { __t: "Map", e: Array.from(v, ([k, x]) => [packRef(k, bufs), packRef(x, bufs)]) };
  if (v instanceof Set) return { __t: "Set", e: Array.from(v, (x) => packRef(x, bufs)) };
  if (Array.isArray(v)) return v.map((x) => packRef(x, bufs));
  if (v && typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v)) out[k] = packRef(v[k], bufs);
    return out;
  }
  return v;
}

function unpackRef(v, bufs) {
  if (!v || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map((x) => unpackRef(x, bufs));
  if (v.__t === "R" && Number.isInteger(v.i)) return bufs[v.i];
  if (v.__t === "Map" && Array.isArray(v.e)) return new Map(v.e.map(([k, x]) => [unpackRef(k, bufs), unpackRef(x, bufs)]));
  if (v.__t === "Set" && Array.isArray(v.e)) return new Set(v.e.map((x) => unpackRef(x, bufs)));
  const out = {};
  for (const k of Object.keys(v)) out[k] = unpackRef(v[k], bufs);
  return out;
}

const encode = async (entry) => {
  const bufs = [];
  const json = Buffer.from(JSON.stringify({ m: packRef(entry, bufs), l: bufs.map((b) => b.length) }), "utf8");
  const len = Buffer.alloc(4);
  len.writeUInt32LE(json.length, 0);
  const body = await brotliCompressAsync(Buffer.concat([len, json, ...bufs]), {
    params: {
      [zlibConstants.BROTLI_PARAM_QUALITY]: 5,
      [zlibConstants.BROTLI_PARAM_LGWIN]: 22,
      [zlibConstants.BROTLI_PARAM_MODE]: zlibConstants.BROTLI_MODE_TEXT,
    },
  });
  return Buffer.concat([V2_MAGIC, body]);
};

const decode = async (buf) => {
  if (buf.length > 4 && buf.subarray(0, 4).equals(V2_MAGIC)) {
    const raw = await brotliDecompressAsync(buf.subarray(4));
    const jsonLen = raw.readUInt32LE(0);
    const head = JSON.parse(raw.toString("utf8", 4, 4 + jsonLen));
    const bufs = [];
    let off = 4 + jsonLen;
    // Copies, not views: a view would pin the whole decompressed block for as long as Next keeps
    // any one segment Buffer alive.
    for (const l of head.l) { bufs.push(Buffer.from(raw.subarray(off, off + l))); off += l; }
    return unpackRef(head.m, bufs);
  }
  const json =
    buf.length > 1 && buf[0] === GZIP_MAGIC_0 && buf[1] === GZIP_MAGIC_1
      ? (await gunzipAsync(buf)).toString("utf8")
      : buf.toString("utf8"); // written by the pre-gzip handler
  return unpack(JSON.parse(json));
};

module.exports = class CacheHandler {
  constructor(options) {
    this.options = options;
  }

  // JEDE der drei Methoden ist in `bounded(...)` gefasst. Die Frist umschliesst den Redis-Befehl
  // UND den Codec, denn brotli laeuft auf dem libuv-Threadpool und kennt `commandTimeout` nicht.
  // Der Ersatzwert ist in allen drei Faellen der, den Next ohnehin als "nichts da" liest.

  async get(key) {
    const r = redis();
    if (r) {
      const hit = await bounded(
        (async () => {
          // getBuffer, not get: the value is gzip — a utf8 string round-trip would corrupt it.
          const raw = await r.getBuffer(KEY_PREFIX + key);
          return raw != null ? await decode(raw) : null;
        })(),
        OP_TIMEOUT_MS,
        MISSED, // eigener Sentinel: `null` ist hier eine echte Antwort ("kein Eintrag")
      );
      if (hit !== MISSED) return hit;
      /* Frist abgelaufen oder Redis-Fehler → Speicher-Rueckfallebene */
    }
    return memGet(key);
  }

  async set(key, data, ctx) {
    const entry = { value: data, lastModified: Date.now(), tags: (ctx && ctx.tags) || [] };
    const r = redis();
    if (!r) { memSet(key, entry); return; }
    const ok = await bounded(
      (async () => {
        await r.set(KEY_PREFIX + key, await encode(entry), "EX", TTL_SECONDS);
        const tags = entry.tags;
        if (tags && tags.length) {
          const pipe = r.pipeline();
          for (const t of tags) { pipe.sadd(KEY_PREFIX + "tag:" + t, key); pipe.expire(KEY_PREFIX + "tag:" + t, TTL_SECONDS); }
          await pipe.exec();
        }
        return true;
      })(),
      OP_TIMEOUT_MS,
      false,
    );
    // Redis write failed or timed out: keep a per-replica copy so this replica can still serve it
    // while Redis is away (get() falls back to the Map on a Redis error).
    if (!ok) memSet(key, entry);
  }

  async revalidateTag(tag) {
    const tags = [tag].flat().filter(Boolean);
    if (!tags.length) return;
    // memory
    for (const [k, e] of mem) if (e.entry.tags && e.entry.tags.some((t) => tags.includes(t))) memDelete(k);
    // redis
    const r = redis();
    if (!r) return;
    await bounded(
      (async () => {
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
      })(),
      TAG_TIMEOUT_MS,
      undefined,
    );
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

// Exported for the guard test (cache-handler.codec.test.ts) — not part of the Next cacheHandler
// contract, which only reads the class itself.
module.exports.__codec = { pack, unpack, encode, decode };
// Test hooks for cache-handler.memory.test.ts: swap in a fake Redis client and read the fallback Map.
module.exports.__test = {
  setRedis(c) { client = c; redisDead = !c; },
  memStats() { return { size: mem.size, bytes: memBytes }; },
  memClear() { mem.clear(); memBytes = 0; },
  approxBytes,
};
