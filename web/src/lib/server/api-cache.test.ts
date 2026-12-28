import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { coordCached } from "./api-cache";
import { __clearKvMem, cacheGet, cacheSet } from "./kv-cache";

// No REDIS_URL → in-memory fallback. Locks the wrapper contract: same rounded coords reuse the
// cached 200 body; errors/force bypass the cache; missing coords pass straight through.
beforeEach(() => __clearKvMem());
afterEach(() => vi.useRealTimers());

const req = (qs: string) => new Request(`http://x/api/forecast?${qs}`);
const ok = (body: string, source = "open-meteo") =>
  new Response(body, { status: 200, headers: { "content-type": "application/json", "x-forecast-source": source } });

describe("coordCached", () => {
  it("serves the 2nd identical-coord call from cache (handler runs ONCE)", async () => {
    const handler = vi.fn().mockResolvedValue(ok('{"t":1}'));
    const wrapped = coordCached("forecast", 900, handler);
    const a = await wrapped(req("lat=52.5&lon=13.4"));
    const b = await wrapped(req("lat=52.5&lon=13.4"));
    expect(await a.text()).toBe('{"t":1}');
    expect(await b.text()).toBe('{"t":1}');
    expect(b.headers.get("x-cache")).toBe("HIT");
    expect(b.headers.get("x-forecast-source")).toBe("open-meteo"); // preserved
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("rounds coords to ~1 km so near-identical points share a cache entry", async () => {
    const handler = vi.fn().mockResolvedValue(ok('{"t":2}'));
    const wrapped = coordCached("forecast", 900, handler);
    await wrapped(req("lat=52.501&lon=13.401")); // rounds to 52.50,13.40
    await wrapped(req("lat=52.498&lon=13.404")); // also 52.50,13.40
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("reuses the handler's clamped coordinates and the default for an invalid time zone", async () => {
    const handler = vi.fn().mockResolvedValue(ok('{"t":2}'));
    const wrapped = coordCached("forecast", 900, handler);
    await wrapped(req("lat=91&lon=-0.001&tz=Pacific%2FNowhere"));
    const hit = await wrapped(req("lat=90&lon=0"));
    expect(hit.headers.get("x-cache")).toBe("HIT");
    expect(handler).toHaveBeenCalledOnce();
  });

  it("does NOT cache a non-200 (throttle self-heals next call)", async () => {
    const handler = vi
      .fn()
      .mockResolvedValueOnce(new Response('{"error":"rate_limited"}', { status: 429 }))
      .mockResolvedValueOnce(ok('{"t":3}'));
    const wrapped = coordCached("forecast", 900, handler);
    const first = await wrapped(req("lat=1&lon=1"));
    expect(first.status).toBe(429);
    const second = await wrapped(req("lat=1&lon=1"));
    expect(second.status).toBe(200); // not the cached 429
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("bypasses the cache on ?force + when coords are missing", async () => {
    const handler = vi.fn().mockResolvedValue(ok('{"t":4}'));
    const wrapped = coordCached("forecast", 900, handler);
    await wrapped(req("lat=5&lon=5&force=1"));
    await wrapped(req("lat=5&lon=5&force=1"));
    await wrapped(req("")); // no coords → passthrough
    expect(handler).toHaveBeenCalledTimes(3);
  });

  it("keys by endpoint + tz so different views/zones don't collide", async () => {
    const h1 = vi.fn().mockResolvedValue(ok('{"v":"fc"}'));
    const h2 = vi.fn().mockResolvedValue(ok('{"v":"air"}'));
    const fc = coordCached("forecast", 900, h1);
    const air = coordCached("air", 900, h2);
    await fc(req("lat=9&lon=9"));
    const airRes = await air(req("lat=9&lon=9")); // same coords, different endpoint
    expect(await airRes.text()).toBe('{"v":"air"}');
    expect(h2).toHaveBeenCalledTimes(1);
  });

  it("does not let a missing latitude reuse a cached zero-degree location", async () => {
    const handler = vi.fn().mockResolvedValueOnce(ok('{}')).mockResolvedValueOnce(new Response('{}', { status: 400 }));
    const wrapped = coordCached("missing", 60, handler);
    await wrapped(req("lat=0&lon=2"));
    expect((await wrapped(req("lon=2"))).status).toBe(400);
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("serves a bounded last-good response across cache expiry without refreshing its age", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2026-11-23T08:00:00Z'));
    const handler = vi.fn().mockResolvedValueOnce(new Response('{"current":{"us_aqi":0}}', { headers: { 'cache-control':'public, max-age=60' } }))
      .mockImplementation(async () => new Response('{}', { status: 502 }));
    const wrapped = coordCached('last-good', 60, handler, { staleIfErrorSec:1800 });
    await wrapped(req('lat=1&lon=2'));
    expect(await cacheGet('api:v2:last-good:1.00,2.00::last-good')).toBeNull();
    vi.setSystemTime(new Date('2026-11-23T08:02:00Z'));
    const stale = await wrapped(req('lat=1&lon=2'));
    expect(stale.headers.get('x-data-source')).toBe('stale');
    expect(stale.headers.get('x-data-checked-at')).toBe('2026-11-23T08:00:00.000Z');
    expect(stale.headers.get('x-data-age-seconds')).toBe('120');
    expect(stale.headers.get('cache-control')).toBe('no-store');
    expect(await stale.json()).toEqual({current:{us_aqi:0}});
    vi.setSystemTime(new Date('2026-11-23T08:31:00Z'));
    expect((await wrapped(req('lat=1&lon=2'))).status).toBe(502);
  });

  it("can still use an existing fallback entry and surfaces the retry time", async () => {
    const at = Date.now() - 120_000;
    await cacheSet("api:v2:legacy:1.00,2.00::last-good", { body: '{"v":1}', headers: {}, at }, 900);
    const handler = async () => new Response(null, { status: 429, headers: { "retry-after": "40" } });
    const wrapped = coordCached("legacy", 60, handler, { staleIfErrorSec: 1800 });
    const res = await wrapped(req("lat=1&lon=2"));
    expect(res.headers.get("x-cache")).toBe("STALE");
    expect(res.headers.get("retry-after")).toBe("40");
    expect(await res.json()).toEqual({ v: 1 });
  });

  it("never promotes a stale upstream success into a new fresh cache entry", async () => {
    const handler = vi.fn().mockImplementation(async () => new Response('{}', { headers: { 'x-data-source':'stale' } }));
    const wrapped = coordCached('stale', 900, handler);
    await wrapped(req('lat=1&lon=2')); await wrapped(req('lat=1&lon=2'));
    expect(handler).toHaveBeenCalledTimes(2);
  });

  it("preserves the route-specific freshness policy on a hit", async () => {
    vi.useFakeTimers();
    const wrapped = coordCached('policy', 60, async () => new Response('{}', {
      headers: { 'cache-control': 'public, max-age=60', 'x-forecast-blend': 'multi-model' },
    }));
    await wrapped(req('lat=1&lon=2'));
    vi.advanceTimersByTime(40_000);
    const hit = await wrapped(req('lat=1&lon=2'));
    expect(hit.headers.get('cache-control')).toBe('public, max-age=60');
    expect(hit.headers.get('x-forecast-blend')).toBe('multi-model');
    expect(hit.headers.get('age')).toBe('40');
  });

  it("does not share responses that prohibit reuse or set a cookie", async () => {
    for (const headers of [
      { "cache-control": "max-age=60, Private" },
      { "cache-control": "no-store" },
      { "cache-control": 'no-cache="content-type"' },
      { "set-cookie": "fixture=1" },
    ]) {
      const handler = vi.fn(async () => new Response("{}", { headers: new Headers(Object.entries(headers)) }));
      const wrapped = coordCached("restricted", 60, handler);
      await wrapped(req("lat=3&lon=4"));
      expect((await wrapped(req("lat=3&lon=4"))).headers.has("x-cache")).toBe(false);
      expect(handler).toHaveBeenCalledTimes(2);
    }
  });

  it("ignores an existing cache entry marked private", async () => {
    await cacheSet("api:v2:private:3.00,4.00:", {
      body: '{"private":true}', headers: { "cache-control": "private" }, at: Date.now(),
    }, 60);
    const wrapped = coordCached("private", 60, async () => ok('{"public":true}'));
    expect(await (await wrapped(req("lat=3&lon=4"))).json()).toEqual({ public: true });
  });

  it("stops reading an oversized copy without blocking or truncating the client response", async () => {
    const data = "ä".repeat(300 * 1024);
    const handler = vi.fn(async () => new Response(data));
    const wrapped = coordCached("large", 60, handler);
    expect(await (await wrapped(req("lat=3&lon=4"))).text()).toBe(data);
    expect((await wrapped(req("lat=3&lon=4"))).headers.has("x-cache")).toBe(false);
    expect(handler).toHaveBeenCalledTimes(2);
  });
});
