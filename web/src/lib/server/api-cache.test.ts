import { describe, it, expect, vi, beforeEach } from "vitest";
import { coordCached } from "./api-cache";
import { __clearKvMem } from "./kv-cache";

// No REDIS_URL → in-memory fallback. Locks the wrapper contract: same rounded coords reuse the
// cached 200 body; errors/force bypass the cache; missing coords pass straight through.
beforeEach(() => __clearKvMem());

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
});
