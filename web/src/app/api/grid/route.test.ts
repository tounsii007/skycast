import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("@/lib/server/weather-egress", () => ({ legacyWeatherProxy: () => false }));

// /api/grid (POST) — the MULTI-coordinate Open-Meteo proxy (country outlook grid
// + city pills). The coord-list body is forwarded to a FIXED upstream variable
// set, and Open-Meteo's array (or single-object) response is returned verbatim.

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://test/api/grid", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function upstreamJson(obj: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

describe("POST /api/grid", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("forwards the coordinate list and returns the upstream ARRAY verbatim", async () => {
    // Open-Meteo returns an array when given multiple coordinates.
    const upstream = [
      { latitude: 48.2, longitude: 16.37, current: { temperature_2m: 18 } },
      { latitude: 52.52, longitude: 13.4, current: { temperature_2m: 15 } },
    ];
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson(upstream);
      }),
    );

    const res = await POST(post({ lats: [48.2, 52.52], lons: [16.37, 13.4], current: true }));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body).toEqual(upstream);
    expect(res.headers.get("cache-control")).toBe("public, max-age=900, s-maxage=900, stale-while-revalidate=900");

    // Both coordinates were forwarded, formatted to 3 decimals & index-aligned.
    expect(calledUrl).toContain("latitude=48.200,52.520");
    expect(calledUrl).toContain("longitude=16.370,13.400");
    // The FIXED current variable set is applied; the client can't inject params.
    expect(calledUrl).toContain("current=temperature_2m");
    // daily was not requested, so no daily param is forwarded.
    expect(calledUrl).not.toContain("daily=");
  });

  it("includes the daily variable set + forecast_days when daily is requested", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson([]);
      }),
    );
    await POST(post({ lats: [1], lons: [2], current: true, daily: true, days: 5 }));
    expect(calledUrl).toContain("daily=temperature_2m_min");
    expect(calledUrl).toContain("forecast_days=5");
  });

  it("clamps days into the [1,16] window", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson([]);
      }),
    );
    await POST(post({ lats: [1], lons: [2], daily: true, days: 999 }));
    expect(calledUrl).toContain("forecast_days=16");
  });

  it("clamps out-of-range coordinates before forwarding", async () => {
    let calledUrl = "";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        calledUrl = String(input);
        return upstreamJson([]);
      }),
    );
    await POST(post({ lats: [999], lons: [-999], current: true }));
    expect(calledUrl).toContain("latitude=90.000");
    expect(calledUrl).toContain("longitude=-180.000");
  });

  it("returns 400 bad_coords when arrays are missing, empty, or mismatched", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    expect((await POST(post({ current: true }))).status).toBe(400);
    expect((await POST(post({ lats: [], lons: [], current: true }))).status).toBe(400);
    const mismatch = await POST(post({ lats: [1, 2], lons: [3], current: true }));
    expect(mismatch.status).toBe(400);
    expect(await mismatch.json()).toEqual({ error: "bad_coords" });

    // A non-finite element invalidates the whole list.
    const nonFinite = await POST(post({ lats: [1, "abc"], lons: [3, 4], current: true }));
    expect(nonFinite.status).toBe(400);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 nothing_requested when neither current nor daily is set", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(post({ lats: [1], lons: [2] }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "nothing_requested" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 too_many_coords beyond the 400-coordinate cap (CWE-770)", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const big = Array.from({ length: 401 }, (_, i) => i / 1000);
    const res = await POST(post({ lats: big, lons: big, current: true }));
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "too_many_coords" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 400 bad_request for invalid JSON or a non-object body", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    for (const body of ["{not json", null, []]) {
      const res = await POST(post(body));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "bad_request" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects values that are not numeric coordinates before calling the provider", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    for (const value of [null, true, "", " ", [], {}]) {
      const res = await POST(post({ lats: [value], lons: [1], current: true }));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "bad_coords" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns 413 payload_too_large for an oversized content-length", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(
      post({ lats: [1], lons: [2], current: true }, { "content-length": String(64 * 1024) }),
    );
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ error: "payload_too_large" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("limits the actual bytes read even when the declared size is missing or smaller", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const body = JSON.stringify({ lats: [1], lons: [2], current: true, padding: "ü".repeat(17_000) });
    for (const declaredLength of [undefined, "512"]) {
      const res = await POST(post(body, declaredLength ? { "content-length": declaredLength } : {}));
      expect(res.status).toBe(413);
      expect(await res.json()).toEqual({ error: "payload_too_large" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("applies the paid-route admission gate before a provider fetch", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const res = await POST(post({ lats: [1], lons: [2], current: true }, { "sec-fetch-site": "cross-site" }));
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: "forbidden_origin" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("passes a 429 through and maps a 5xx to 502", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    expect((await POST(post({ lats: [1], lons: [2], current: true }))).status).toBe(429);

    vi.stubGlobal("fetch", vi.fn(async () => new Response("err", { status: 500 })));
    expect((await POST(post({ lats: [1], lons: [2], current: true }))).status).toBe(502);
  });
});
