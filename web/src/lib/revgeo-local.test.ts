import { describe, it, expect, vi, beforeEach } from "vitest";

// Reverse geocoding must resolve from OUR OWN place store — on the SSR path too.
//
// This is the regression these tests exist for. BigDataCloud's keyless endpoint is client-only and
// our server IP is banned from it, so any server-side call answers 400. `/api/revgeo` was moved to
// the local store when that happened; `reverseGeocodeDirect` was not, and kept calling the banned
// passthrough over HTTP. It failed silently — the helper turns any error into "no parent city" —
// so nothing broke loudly enough to notice: the parent-city label was just missing on every
// compare page, and the VPS logs filled with ~500 dead round-trips an hour.
//
// The two callers now share lib/revgeo-local.ts. What is locked here is the property that failed:
// naming a coordinate makes NO network call.

const nearestNamedPlace = vi.hoisted(() => vi.fn());
const regionDisplayName = vi.hoisted(() => vi.fn());
const topCitiesOf = vi.hoisted(() => vi.fn());
const ssrFetch = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db/seo", () => ({ nearestNamedPlace, regionDisplayName, topCitiesOf }));
vi.mock("@/lib/server/upstream", () => ({ ssrFetch: (...a: unknown[]) => ssrFetch(...a) }));
// _metno is imported by forecast-server; stub so the module loads without its real deps.
vi.mock("@/app/api/_metno", () => ({
  fetchMetNoForecast: vi.fn(), fetchMetNoBriefs: vi.fn(), fetchMetNoBriefsSparse: vi.fn(),
}));

const { __clearKvMem } = await import("@/lib/server/kv-cache");
const { localReverseGeocode } = await import("./revgeo-local");
const { reverseGeocodeDirect } = await import("./forecast-server");

const marburg = { name: "Marburg", region: "HE", countryCode: "DE", lat: 50.81, lon: 8.77, pop: 76_000 };

beforeEach(() => {
  __clearKvMem(); // a resolved coordinate is cached for a week — don't let cases read each other's
  nearestNamedPlace.mockReset();
  regionDisplayName.mockReset();
  topCitiesOf.mockReset();
  ssrFetch.mockReset();
  topCitiesOf.mockResolvedValue([]);
  regionDisplayName.mockResolvedValue("Hesse");
});

describe("localReverseGeocode", () => {
  it("names a coordinate from the local store, in BigDataCloud's field shape", async () => {
    nearestNamedPlace.mockResolvedValue(marburg);
    const r = await localReverseGeocode(50.8113891, 8.7781007, "de");
    // The store answers in English ("Hesse"); the region and country are localised on the way out,
    // which is the half of this a bare passthrough never gave us.
    expect(r).toEqual({
      city: "Marburg",
      locality: "Marburg", // one name per row → both fields carry it
      principalSubdivision: "Hessen",
      countryName: "Deutschland",
      countryCode: "DE",
    });
  });

  it("coarsens the coordinate before querying — full GPS precision never reaches the store", async () => {
    nearestNamedPlace.mockResolvedValue(marburg);
    await localReverseGeocode(50.8113891, 8.7781007);
    expect(nearestNamedPlace).toHaveBeenCalledWith(50.811, 8.778);
  });

  it("returns null mid-ocean, and does not cache that miss", async () => {
    nearestNamedPlace.mockResolvedValue(null);
    expect(await localReverseGeocode(0, -140)).toBeNull();
    // A miss is usually a brief store outage; a week is a long time to remember one.
    nearestNamedPlace.mockResolvedValue(marburg);
    expect((await localReverseGeocode(0, -140))?.city).toBe("Marburg");
  });

  it("returns null on a store outage instead of throwing into the render", async () => {
    nearestNamedPlace.mockRejectedValue(new Error("db down"));
    expect(await localReverseGeocode(50, 8)).toBeNull();
  });

  it("serves a repeated coordinate from cache rather than re-querying", async () => {
    nearestNamedPlace.mockResolvedValue(marburg);
    await localReverseGeocode(50.81, 8.77, "de");
    await localReverseGeocode(50.81, 8.77, "de");
    expect(nearestNamedPlace).toHaveBeenCalledTimes(1);
  });
});

describe("reverseGeocodeDirect (the SSR path)", () => {
  it("resolves locally and makes NO outbound HTTP call", async () => {
    nearestNamedPlace.mockResolvedValue(marburg);
    const r = await reverseGeocodeDirect(50.81, 8.77);
    expect(r?.city).toBe("Marburg");
    // The whole point of the fix: this used to be an HTTP GET to the banned /ext/revgeo
    // passthrough, which could only ever answer 400.
    expect(ssrFetch).not.toHaveBeenCalled();
  });

  it("still degrades to null so a caller's label just disappears, never the page", async () => {
    nearestNamedPlace.mockResolvedValue(null);
    expect(await reverseGeocodeDirect(0, -140)).toBeNull();
    expect(ssrFetch).not.toHaveBeenCalled();
  });
});
