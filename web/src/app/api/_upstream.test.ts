import { afterEach, describe, expect, it, vi } from "vitest";
import {
  __clearUpstreamCache,
  __setUpstreamClock,
  clampLat,
  clampLon,
  proxyJson,
  proxyJsonResilient,
  safeLang,
} from "./_upstream";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// Unit tests for the shared upstream helper used by every same-origin DATA proxy
// route. These cover the input-validation primitives (clampLat/clampLon/safeLang)
// and proxyJson's upstream-status → client-status mapping with a mocked fetch.
// No real network: fetch is stubbed per-case.

function upstream(body: string, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(body, {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("clampLat", () => {
  it("passes through an in-range latitude", () => {
    expect(clampLat("48.21")).toBe(48.21);
    expect(clampLat("0")).toBe(0);
    expect(clampLat("-89.9")).toBe(-89.9);
  });

  it("clamps out-of-range latitudes to [-90, 90]", () => {
    expect(clampLat("90.0001")).toBe(90);
    expect(clampLat("1000")).toBe(90);
    expect(clampLat("-90.5")).toBe(-90);
    expect(clampLat("-1e9")).toBe(-90);
  });

  it("returns null for non-finite / empty input (so callers can 400)", () => {
    expect(clampLat(null)).toBeNull();
    expect(clampLat("")).toBeNull();
    expect(clampLat("  ")).toBeNull();
    expect(clampLat("abc")).toBeNull();
    expect(clampLat("NaN")).toBeNull();
    expect(clampLat("Infinity")).toBeNull();
  });
});

describe("clampLon", () => {
  it("passes through an in-range longitude", () => {
    expect(clampLon("16.37")).toBe(16.37);
    expect(clampLon("-179.99")).toBe(-179.99);
  });

  it("clamps out-of-range longitudes to [-180, 180]", () => {
    expect(clampLon("180.5")).toBe(180);
    expect(clampLon("99999")).toBe(180);
    expect(clampLon("-181")).toBe(-180);
  });

  it("returns null for non-finite / empty input", () => {
    expect(clampLon(null)).toBeNull();
    expect(clampLon("")).toBeNull();
    expect(clampLon("not-a-number")).toBeNull();
  });
});

describe("safeLang", () => {
  it("accepts a bare ISO-639 two-letter code", () => {
    expect(safeLang("de")).toBe("de");
    expect(safeLang("fr")).toBe("fr");
    expect(safeLang("  en  ")).toBe("en"); // trimmed
  });

  it("accepts an ISO-639 code with an optional region subtag", () => {
    expect(safeLang("en-US")).toBe("en-US");
    expect(safeLang("pt-br")).toBe("pt-br");
  });

  it("rejects anything else and falls back to 'en'", () => {
    expect(safeLang(null)).toBe("en");
    expect(safeLang("")).toBe("en");
    expect(safeLang("english")).toBe("en"); // too long
    expect(safeLang("e")).toBe("en"); // too short
    expect(safeLang("de-DEU")).toBe("en"); // region must be 2 letters
    expect(safeLang("e1")).toBe("en"); // digits not allowed
    expect(safeLang("DE")).toBe("en"); // leading code must be lowercase
    expect(safeLang("de_DE")).toBe("en"); // underscore separator rejected
    // The crux: arbitrary text / injection can never reach an upstream param.
    expect(safeLang("en&inject=1")).toBe("en");
    expect(safeLang("../../etc/passwd")).toBe("en");
  });
});

describe("proxyJson — status mapping", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("passes an upstream 200 body through verbatim with OUR cache-control", async () => {
    const payload = JSON.stringify({ hello: "world", n: 42 });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => upstream(payload, 200, { "content-type": "application/json; charset=utf-8" })),
    );

    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(payload);
    // Our cache policy is applied (not whatever the upstream sent).
    expect(res.headers.get("cache-control")).toBe("public, max-age=60");
    // The upstream content-type is preserved.
    expect(res.headers.get("content-type")).toBe("application/json; charset=utf-8");
  });

  it("defaults content-type to application/json when upstream omits it", async () => {
    const res200 = new Response("[]", { status: 200 });
    // The Response ctor synthesises a default text/plain content-type; delete it
    // so the upstream genuinely lacks the header and the helper's fallback fires.
    res200.headers.delete("content-type");
    vi.stubGlobal("fetch", vi.fn(async () => res200));
    const res = await proxyJson("https://example.test/d", "no-store");
    expect(res.headers.get("content-type")).toBe("application/json");
  });

  it("surfaces a 429 with the upstream Retry-After preserved", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => upstream("rate", 429, { "retry-after": "37" })),
    );
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("37");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("emits a 429 without a Retry-After when the upstream had none", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => upstream("rate", 429)));
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBeNull();
  });

  it("maps a 500 (and any other non-ok) to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => upstream("boom", 500)));
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "upstream_error" });
  });

  it("maps a 404 (non-ok) to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => upstream("nope", 404)));
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(502);
  });

  it("maps a network error (no name) to 502 upstream_unreachable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("network down");
      }),
    );
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "upstream_unreachable" });
  });

  it("maps an upstream TimeoutError to 504 upstream_timeout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        const e = new Error("timed out");
        e.name = "TimeoutError";
        throw e;
      }),
    );
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(504);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.json()).toEqual({ error: "upstream_timeout" });
  });

  it("maps a client AbortError to 504 aborted", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        const e = new Error("aborted");
        e.name = "AbortError";
        throw e;
      }),
    );
    const res = await proxyJson("https://example.test/data", "public, max-age=60");
    expect(res.status).toBe(504);
    expect(await res.json()).toEqual({ error: "aborted" });
  });

  it("forwards the target URL and an accept:application/json header to fetch", async () => {
    const fetchMock = vi.fn(async () => upstream("{}", 200));
    vi.stubGlobal("fetch", fetchMock);
    await proxyJson("https://example.test/path?x=1", "no-store");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [calledUrl, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(calledUrl).toBe("https://example.test/path?x=1");
    expect((init.headers as Record<string, string>).accept).toBe("application/json");
    // A composed AbortSignal is always attached (our upstream timeout budget).
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });
});

describe("proxyJsonResilient — stale-while-throttled cache", () => {
  const URL1 = "https://example.test/grid?lat=1&lon=2";

  afterEach(() => {
    vi.unstubAllGlobals();
    __clearUpstreamCache();
    __setUpstreamClock(null);
  });

  it("returns a live 200, caches the body, and flags x-data-source: live", async () => {
    const payload = JSON.stringify({ t: 1 });
    vi.stubGlobal("fetch", vi.fn(async () => upstream(payload, 200)));
    const res = await proxyJsonResilient(URL1, "public, max-age=60");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(payload);
    expect(res.headers.get("x-data-source")).toBe("live");
    expect(res.headers.get("cache-control")).toBe("public, max-age=60");
  });

  it("serves the last good body (stale) when a later request for the SAME url is 429'd", async () => {
    const payload = JSON.stringify({ t: 2 });
    vi.stubGlobal("fetch", vi.fn(async () => upstream(payload, 200)));
    await proxyJsonResilient(URL1, "public, max-age=60"); // prime the cache

    vi.stubGlobal("fetch", vi.fn(async () => upstream("rate", 429, { "retry-after": "30" })));
    const res = await proxyJsonResilient(URL1, "public, max-age=60");
    expect(res.status).toBe(200); // stale-served instead of erroring
    expect(await res.text()).toBe(payload);
    expect(res.headers.get("x-data-source")).toBe("stale");
    expect(res.headers.get("x-upstream-status")).toBe("429");
    expect(res.headers.get("cache-control")).toBe("public, max-age=30");
  });

  it("serves stale on a network error after a prior success", async () => {
    const payload = JSON.stringify({ t: 3 });
    vi.stubGlobal("fetch", vi.fn(async () => upstream(payload, 200)));
    await proxyJsonResilient(URL1, "no-store");

    vi.stubGlobal("fetch", vi.fn(async () => {
      throw new TypeError("network down");
    }));
    const res = await proxyJsonResilient(URL1, "no-store");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(payload);
    expect(res.headers.get("x-data-source")).toBe("stale");
  });

  it("keeps no stale copy of a body too large to be worth one (byte budget, 21.09.2026)", async () => {
    const big = JSON.stringify({ t: "x".repeat(600 * 1024) });
    vi.stubGlobal("fetch", vi.fn(async () => upstream(big, 200)));
    await proxyJsonResilient(URL1, "no-store");

    vi.stubGlobal("fetch", vi.fn(async () => upstream("rate", 429, { "retry-after": "5" })));
    const res = await proxyJsonResilient(URL1, "no-store");
    expect(res.status).toBe(429); // nothing cached → the throttle passes through
  });

  it("passes a 429 through unchanged (with Retry-After) when nothing is cached", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => upstream("rate", 429, { "retry-after": "12" })));
    const res = await proxyJsonResilient("https://example.test/never-cached", "public, max-age=60");
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("12");
    expect(await res.json()).toEqual({ error: "rate_limited" });
  });

  it("does NOT serve a cache entry older than the 30-minute stale window", async () => {
    let clock = 1_000_000;
    __setUpstreamClock(() => clock);
    const payload = JSON.stringify({ t: 4 });
    vi.stubGlobal("fetch", vi.fn(async () => upstream(payload, 200)));
    await proxyJsonResilient(URL1, "no-store"); // cached at clock=1_000_000

    clock += 31 * 60_000; // advance past the stale window
    vi.stubGlobal("fetch", vi.fn(async () => upstream("rate", 429)));
    const res = await proxyJsonResilient(URL1, "no-store");
    expect(res.status).toBe(429); // entry too old → falls back to the 429
  });

  it("maps uncached 5xx → 502 and a timeout → 504 exactly like proxyJson", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => upstream("boom", 500)));
    expect((await proxyJsonResilient("https://example.test/u5xx", "no-store")).status).toBe(502);

    vi.stubGlobal("fetch", vi.fn(async () => {
      const e = new Error("timed out");
      e.name = "TimeoutError";
      throw e;
    }));
    expect((await proxyJsonResilient("https://example.test/utimeout", "no-store")).status).toBe(504);
  });
});
