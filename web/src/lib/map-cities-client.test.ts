import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchMapCities, fetchCountryAnchors, type MapBounds } from "./map-cities-client";

const ok = (body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } }));
const status = (code: number) => vi.fn(async () => new Response(null, { status: code }));

const url = (spy: ReturnType<typeof vi.fn>) => String(spy.mock.calls[0][0]);
const init = (spy: ReturnType<typeof vi.fn>) => spy.mock.calls[0][1] as RequestInit | undefined;

const BOUNDS: MapBounds = { w: -0.13, s: 51.4, e: 0.1, n: 51.7 };

afterEach(() => vi.unstubAllGlobals());

describe("fetchMapCities", () => {
  it("builds /api/map/places with every bound + zoom + cap as query params", async () => {
    const f = ok({ cities: [{ name: "London" }] });
    vi.stubGlobal("fetch", f);
    const cities = await fetchMapCities(BOUNDS, 6, 200);
    const u = new URL(url(f), "http://x");
    expect(u.pathname).toBe("/api/map/places");
    expect(u.searchParams.get("w")).toBe("-0.13");
    expect(u.searchParams.get("s")).toBe("51.4");
    expect(u.searchParams.get("e")).toBe("0.1");
    expect(u.searchParams.get("n")).toBe("51.7");
    expect(u.searchParams.get("z")).toBe("6");
    expect(u.searchParams.get("cap")).toBe("200");
    expect(cities).toEqual([{ name: "London" }]);
  });

  it("returns [] when the response has no cities array (never undefined)", async () => {
    vi.stubGlobal("fetch", ok({}));
    expect(await fetchMapCities(BOUNDS, 3, 50)).toEqual([]);
  });

  it("throws a coded error on a non-OK response (drives the retry toast)", async () => {
    vi.stubGlobal("fetch", status(503));
    await expect(fetchMapCities(BOUNDS, 3, 50)).rejects.toThrow("map_places_503");
  });

  it("forwards the AbortSignal to fetch", async () => {
    const f = ok({ cities: [] });
    vi.stubGlobal("fetch", f);
    const ac = new AbortController();
    await fetchMapCities(BOUNDS, 3, 50, ac.signal);
    expect(init(f)?.signal).toBe(ac.signal);
  });

  it("serializes antimeridian / negative bounds without mangling", async () => {
    const f = ok({ cities: [] });
    vi.stubGlobal("fetch", f);
    await fetchMapCities({ w: 170, s: -45.5, e: -170, n: -10 }, 4, 80);
    const u = new URL(url(f), "http://x");
    expect(u.searchParams.get("w")).toBe("170");
    expect(u.searchParams.get("e")).toBe("-170"); // crosses the antimeridian; server handles it
    expect(u.searchParams.get("s")).toBe("-45.5");
  });
});

describe("fetchCountryAnchors", () => {
  it("fetches /api/map/anchors and returns the anchors array", async () => {
    const f = ok({ anchors: [{ cc: "GB" }] });
    vi.stubGlobal("fetch", f);
    const anchors = await fetchCountryAnchors();
    expect(url(f)).toBe("/api/map/anchors");
    expect(anchors).toEqual([{ cc: "GB" }]);
  });

  it("returns [] when anchors is absent", async () => {
    vi.stubGlobal("fetch", ok({}));
    expect(await fetchCountryAnchors()).toEqual([]);
  });

  it("throws a coded error on a non-OK response", async () => {
    vi.stubGlobal("fetch", status(500));
    await expect(fetchCountryAnchors()).rejects.toThrow("map_anchors_500");
  });
});
