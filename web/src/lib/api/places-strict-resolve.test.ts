import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// The place-store client used to flatten EVERY failure to null: timeout, connection refused, 502
// and "no such place" were the same value. Each per-city vertical turns a null resolve into
// notFound(), so a backend blip served Googlebot a HARD 404 on live URLs — 98 of them on
// 2026-08-18, every one a real place still present in the DB. 404 evicts a URL from the index;
// 5xx just books a re-crawl. This file pins the split: resolveCity must throw when the store did
// not ANSWER, and must still return null when the store answered "not found" (404).

const ORIGIN = "http://places.test";

async function loadPlaces() {
  vi.resetModules();
  vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", ORIGIN);
  vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "test-token");
  return import("./places");
}

beforeEach(() => vi.unstubAllEnvs());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("resolveCity — 'no answer' is not 'no such place'", () => {
  it("returns null when the store ANSWERS 404 (the endpoint's 'not found')", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 404 })));
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["germany", "nowhere-at-all"])).resolves.toBeNull();
  });

  it("returns the place when the store answers 200", async () => {
    const place = { name: "Exton", countryCode: "GB", lat: 52.6, lon: -0.6, pop: 607 };
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(place)));
    const { resolveCity } = await loadPlaces();
    await expect(resolveCity(["united-kingdom", "exton"])).resolves.toEqual(place);
  });

  it("THROWS on a timeout / transport error instead of reporting a miss", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new DOMException("aborted", "TimeoutError"); }));
    const { resolveCity, PlaceStoreUnavailableError } = await loadPlaces();
    await expect(resolveCity(["romania", "vatra-dornei"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
  });

  it.each([500, 502, 503, 504])("THROWS on a %d from the store", async (status) => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status })));
    const { resolveCity, PlaceStoreUnavailableError } = await loadPlaces();
    await expect(resolveCity(["philippines", "makilala"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
  });

  it("returns null (does NOT throw) when no backend is configured", async () => {
    // Local dev and the offline `docker build` run without WEATHERVIO_BACKEND_ORIGIN by design and
    // rely on the resolver's live-geocode fallback. Throwing here would 5xx every city page on a
    // laptop and break the build's prerender step — "unset" is a mode, not an outage.
    vi.resetModules();
    vi.stubEnv("WEATHERVIO_BACKEND_ORIGIN", "");
    vi.stubEnv("SKYCAST_INTERNAL_API_TOKEN", "test-token");
    const { resolveCity } = await import("./places");
    await expect(resolveCity(["hungary", "dabas"])).resolves.toBeNull();
  });

  it("keeps the BEST-EFFORT null contract for the bulk/list callers a build depends on", async () => {
    // topCitiesOf and friends feed country hubs and the sitemap, and the Java tier is unreachable
    // at `docker build` time by design — those must keep degrading to null, never throw.
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("ECONNREFUSED"); }));
    const { topCitiesOf, primaryCityPerCountry, allCountriesDetailed } = await loadPlaces();
    await expect(topCitiesOf("TR", 300)).resolves.toBeNull();
    await expect(primaryCityPerCountry()).resolves.toBeNull();
    await expect(allCountriesDetailed()).resolves.toBeNull();
  });
});
