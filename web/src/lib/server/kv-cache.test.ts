import { describe, it, expect, vi, beforeEach } from "vitest";

// Ein Redis-Doppelgaenger, der ZAEHLT, welche Kommandos er bekommt. Die Eigenschaft, um die es bei
// `cacheGetMany` geht, ist nicht der Rueckgabewert — den liefert der In-Memory-Pfad genauso —,
// sondern die Zahl der Rundgaenge. Sie ist nur an einem Client sichtbar.
const redis = vi.hoisted(() => ({ calls: [] as string[], store: new Map<string, string>(), fail: false }));
vi.mock("ioredis", () => ({
  default: class {
    on() {}
    async get(k: string) {
      redis.calls.push("get");
      return redis.store.get(k) ?? null;
    }
    async mget(...ks: string[]) {
      redis.calls.push("mget");
      // Das ist der Fall, um den es geht: ein Kommando, das am commandTimeout reisst, WIRFT.
      if (redis.fail) throw new Error("Command timed out");
      return ks.map((k) => redis.store.get(k) ?? null);
    }
    async set(k: string, v: string) {
      redis.calls.push("set");
      redis.store.set(k, v);
      return "OK";
    }
  },
}));

// No REDIS_URL in the test env → the in-memory fallback path. These lock the core contract:
// produce runs on a miss, is cached (produce NOT re-run) until the TTL, and a producer throw
// propagates without caching so callers keep degrading.
beforeEach(() => vi.resetModules());

async function freshCache() {
  delete process.env.REDIS_URL;
  return (await import("./kv-cache")).cachedJson;
}

describe("cachedJson — in-memory fallback", () => {
  it("runs the producer once, then serves the cached value", async () => {
    const cachedJson = await freshCache();
    const produce = vi.fn().mockResolvedValue({ n: 42 });
    const a = await cachedJson("k1", 60, produce);
    const b = await cachedJson("k1", 60, produce);
    expect(a).toEqual({ n: 42 });
    expect(b).toEqual({ n: 42 });
    expect(produce).toHaveBeenCalledTimes(1); // second call hit the cache
  });

  it("re-runs the producer after the TTL expires", async () => {
    const cachedJson = await freshCache();
    let v = 0;
    const produce = vi.fn(async () => ({ v: ++v }));
    const now = vi.spyOn(Date, "now");
    now.mockReturnValue(1_000_000);
    expect(await cachedJson("k2", 1, produce)).toEqual({ v: 1 });
    now.mockReturnValue(1_000_000 + 2000); // +2 s > 1 s TTL
    expect(await cachedJson("k2", 1, produce)).toEqual({ v: 2 });
    expect(produce).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it("propagates a producer error and caches nothing", async () => {
    const cachedJson = await freshCache();
    const produce = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValueOnce({ ok: true });
    await expect(cachedJson("k3", 60, produce)).rejects.toThrow("boom");
    expect(await cachedJson("k3", 60, produce)).toEqual({ ok: true }); // not poisoned by the failed run
    expect(produce).toHaveBeenCalledTimes(2);
  });

  it("keys are independent", async () => {
    const cachedJson = await freshCache();
    expect(await cachedJson("a", 60, async () => "A")).toBe("A");
    expect(await cachedJson("b", 60, async () => "B")).toBe("B");
  });
});

/**
 * Die Sonde darf nicht sich selbst messen.
 *
 * `indexableNewsSlugs` fragte 382 Themen mit `Promise.all(slugs.map(hasLastGood))` ab — 382
 * einzelne GETs in einem Schwung, jeder unter dem `commandTimeout: 2000` des Clients. Unter Last
 * reisst dieser Deckel, `cacheGet` faengt den Fehler und antwortet fail-open `null`, und das
 * News-Tor liest `null` als "nicht indexierbar": die Sitemap laesst dann Themen fallen, deren
 * Seiten in Ordnung sind. Gemessen am 05.10.2026, waehrend die Property 504er warf, lieferte
 * news-0.xml 1 von 382 Themen.
 */
describe("cacheGetMany — ein Rundgang statt einer je Schluessel", () => {
  const withRedis = async () => {
    process.env.REDIS_URL = "redis://127.0.0.1:6379";
    redis.calls.length = 0;
    redis.store.clear();
    redis.fail = false;
    return await import("./kv-cache");
  };

  it("fragt 382 Schluessel mit EINEM mget ab, nicht mit 382 GETs", async () => {
    const { cacheSet, cacheGetMany } = await withRedis();
    const keys = Array.from({ length: 382 }, (_, i) => `news-rank:t${i}`);
    for (const k of keys.slice(0, 300)) await cacheSet(k, { at: "x", value: [1] }, 60);

    redis.calls.length = 0;
    const got = await cacheGetMany<{ value: number[] }>(keys);
    expect(redis.calls).toEqual(["mget"]);
    expect(got.filter((v) => v !== null)).toHaveLength(300);
    expect(got.slice(300).every((v) => v === null)).toBe(true);
  });

  it("gibt bei einem werfenden mget fuer JEDEN Schluessel null zurueck — fail-open wie cacheGet", async () => {
    const { cacheSet, cacheGetMany } = await withRedis();
    await cacheSet("a", 1, 60);
    await cacheSet("b", 2, 60);
    // Erst der Beweis, dass diese Schluessel DA sind — sonst belegt die Null unten nichts.
    expect(await cacheGetMany(["a", "b"])).toEqual([1, 2]);
    redis.fail = true;
    expect(await cacheGetMany(["a", "b"])).toEqual([null, null]);
  });

  it("ohne Schluessel gar keinen Rundgang", async () => {
    const { cacheGetMany } = await withRedis();
    redis.calls.length = 0;
    expect(await cacheGetMany([])).toEqual([]);
    expect(redis.calls).toEqual([]);
  });

  it("ohne Redis derselbe Inhalt ueber den In-Memory-Pfad", async () => {
    delete process.env.REDIS_URL;
    const { cacheSet, cacheGetMany, __clearKvMem } = await import("./kv-cache");
    __clearKvMem();
    await cacheSet("x", 1, 60);
    expect(await cacheGetMany(["x", "y"])).toEqual([1, null]);
  });
});
