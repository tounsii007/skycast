import { describe, it, expect, vi, beforeEach } from "vitest";

// The lone-country-slug guard (added so /heat-stress/germany could not serve a hamlet in Belarus)
// also refused the countries that ARE a city. /pollen/singapore, /air-quality/monaco,
// /uv-index/gibraltar and /faq/vatican-city 404'd across eleven verticals in all 34 languages,
// while /weather/singapore — which does not route through this resolver — answered 200 throughout.
// Singapore was the largest single source of real visitors on the day this was measured.
//
// These tests pin BOTH halves: the city-state opens back up, and the original bug stays dead.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/db/seo", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityServer } from "./resolve-city-server";
import { PlaceStoreUnavailableError } from "@/lib/api/places";

// Real figures from the place store (2026-08-18).
const SINGAPORE = { name: "Singapore", slug: "singapore", countryCode: "SG", lat: 1.29, lon: 103.85, pop: 5638700 };
const MONACO = { name: "Monaco", slug: "monaco", countryCode: "MC", lat: 43.73, lon: 7.42, pop: 32965 };
const VATICAN = { name: "Vatican City", slug: "vatican-city", countryCode: "VA", lat: 41.9, lon: 12.45, pop: 829 };
// Same name, wrong country — the trap the country check exists for.
const MONACO_NZ = { name: "Monaco", slug: "monaco", countryCode: "NZ", lat: -41.3, lon: 173.24, pop: 2460 };

beforeEach(() => {
  resolveCityDb.mockReset();
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("resolveCityServer — a country that IS a city", () => {
  it("resolves the lone slug of a city-state via its canonical two-segment form", async () => {
    resolveCityDb.mockResolvedValue(SINGAPORE);
    await expect(resolveCityServer(["singapore"])).resolves.toEqual(SINGAPORE);
    expect(resolveCityDb).toHaveBeenCalledWith(["singapore", "singapore"]);
  });

  it("covers the smaller city-states too", async () => {
    resolveCityDb.mockResolvedValue(MONACO);
    await expect(resolveCityServer(["monaco"])).resolves.toEqual(MONACO);
    resolveCityDb.mockResolvedValue(VATICAN);
    await expect(resolveCityServer(["vatican-city"])).resolves.toEqual(VATICAN);
  });

  it("rejects a same-named place in the WRONG country", async () => {
    // Monaco, New Zealand (2,460) must never answer for the principality.
    resolveCityDb.mockResolvedValue(MONACO_NZ);
    await expect(resolveCityServer(["monaco"])).resolves.toBeNull();
  });

  it("stays a 404 when the store has no such place", async () => {
    resolveCityDb.mockResolvedValue(null);
    await expect(resolveCityServer(["macau"])).resolves.toBeNull();
  });

  it("does NOT fall through to the geocode chain for a city-state miss", async () => {
    // The lone slug either resolves against its own country or it is nothing; the fuzzy chain is
    // what used to invent a wrong-country match.
    resolveCityDb.mockResolvedValue(null);
    await expect(resolveCityServer(["singapore"])).resolves.toBeNull();
    expect(geocodeDirect).not.toHaveBeenCalled();
  });

  it("surfaces an unreachable store as an error, not as a 404", async () => {
    resolveCityDb.mockRejectedValue(new PlaceStoreUnavailableError("/resolve → 503"));
    await expect(resolveCityServer(["singapore"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
    expect(resolveCityDb).toHaveBeenCalledTimes(2); // one spaced retry
  });
});

describe("resolveCityServer — the lone-country-slug guard stays shut", () => {
  it.each([["germany"], ["france"], ["mexico"], ["japan"], ["belarus"], ["luxembourg"], ["san-marino"], ["djibouti"]])(
    "refuses /%s without touching the store",
    async (slug) => {
      await expect(resolveCityServer([slug])).resolves.toBeNull();
      expect(resolveCityDb).not.toHaveBeenCalled();
      expect(geocodeDirect).not.toHaveBeenCalled();
    },
  );

  it("still resolves a country-named city at its two-segment URL", async () => {
    const GERMANY_BY = { name: "Germany", slug: "germany", countryCode: "BY", lat: 53.9, lon: 27.5, pop: 300 };
    resolveCityDb.mockResolvedValue(GERMANY_BY);
    await expect(resolveCityServer(["belarus", "germany"])).resolves.toEqual(GERMANY_BY);
  });
});
