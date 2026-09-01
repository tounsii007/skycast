import { describe, it, expect, vi, beforeEach } from "vitest";

// Companion to places-strict-resolve.test.ts, one layer up: given that the store can now SAY it is
// unavailable, the city resolver must act on it. Previously it caught the failure, fell through to
// the live-geocode recovery chain (up to 12 sequential upstream calls — median 20.0 s, max 29.1 s
// in the 2026-08-18 incident) and returned null, which every per-city vertical renders as
// notFound(). The recovery chain exists for UNKNOWN slugs; running it for an unreachable store
// just buys 20 s of latency before the same wrong 404.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
// Mocked at the PLACES API, one layer below resolveCityDb — because that is where the retry
// policy now lives (lib/db/seo.resolveCityDb). Mocking resolveCityDb itself would replace the
// retry with the stub and these cases would pass while asserting nothing about it.
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, resolveCity: (...a: unknown[]) => resolveCityDb(...a) };
});
vi.mock("@/lib/db/seo", async (importOriginal) => {
  // storeCountrySlug is a pure lookup over the bundled country roster, and resolveCityDb carries
  // the retry — keep BOTH real so these tests exercise the actual behaviour, not a restatement.
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: actual.resolveCityDb,
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityServer, resolveCityLooseAny } from "./resolve-city-server";
import { PlaceStoreUnavailableError } from "@/lib/api/places";

const EXTON = { name: "Exton", slug: "exton", countryCode: "GB", lat: 52.6, lon: -0.6, pop: 607 };
const down = () => new PlaceStoreUnavailableError("/resolve → 503");

beforeEach(() => {
  resolveCityDb.mockReset();
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("resolveCityServer — an unreachable store must not become a 404", () => {
  it("retries and succeeds on the second attempt", async () => {
    resolveCityDb.mockRejectedValueOnce(down()).mockResolvedValueOnce(EXTON);
    await expect(resolveCityServer(["united-kingdom", "exton"])).resolves.toEqual(EXTON);
    expect(resolveCityDb).toHaveBeenCalledTimes(2);
  });

  // The burst that produces these failures lasts seconds, so one 300 ms retry lands inside the
  // same jam. A second, longer-spaced attempt is what turns the cluster into served pages.
  it("keeps trying past the first retry — a burst outlives 300 ms", async () => {
    resolveCityDb.mockRejectedValueOnce(down()).mockRejectedValueOnce(down()).mockResolvedValueOnce(EXTON);
    await expect(resolveCityServer(["united-kingdom", "exton"])).resolves.toEqual(EXTON);
    expect(resolveCityDb).toHaveBeenCalledTimes(3);
  });

  it("rethrows when every attempt fails — never returns null", async () => {
    resolveCityDb.mockRejectedValue(down());
    await expect(resolveCityServer(["united-kingdom", "exton"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
    expect(resolveCityDb).toHaveBeenCalledTimes(3);
  });

  it("does NOT run the geocode recovery chain when the store is merely unreachable", async () => {
    resolveCityDb.mockRejectedValue(down());
    await expect(resolveCityServer(["romania", "vatra-dornei"])).rejects.toThrow();
    expect(geocodeDirect).not.toHaveBeenCalled();
  });

  it("propagates through resolveCityLooseAny, so the views inherit the 5xx", async () => {
    resolveCityDb.mockRejectedValue(down());
    await expect(resolveCityLooseAny(["philippines", "makilala"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
  });

  it("still returns null for a genuine miss, so real 404s stay 404s", async () => {
    resolveCityDb.mockResolvedValue(null);
    await expect(resolveCityServer(["germany", "definitely-not-a-place"])).resolves.toBeNull();
    expect(resolveCityDb).toHaveBeenCalledTimes(1);
    expect(geocodeDirect).toHaveBeenCalled(); // the recovery chain DOES run for unknown slugs
  });

  it("lets a non-availability error through untouched", async () => {
    resolveCityDb.mockRejectedValue(new TypeError("bug in the mapper"));
    await expect(resolveCityServer(["spain", "tomino"])).rejects.toBeInstanceOf(TypeError);
    expect(resolveCityDb).toHaveBeenCalledTimes(1);
  });
});
