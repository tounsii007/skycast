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
// Mocked at the PLACES API, one layer below resolveCityDb — that is where the retry policy now
// lives (lib/db/seo.resolveCityDb). Stubbing resolveCityDb itself would replace the retry and the
// "unreachable store" case would assert one attempt where production makes three.
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, resolveCity: (...a: unknown[]) => resolveCityDb(...a) };
});
vi.mock("@/lib/db/seo", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: actual.resolveCityDb,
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

  it("uses the FULL recovery chain for the two-segment form, not just the store", async () => {
    // Vatican City only resolves past the bare store lookup, so a store-only call left
    // /pollen/vatican-city 404 in production while /pollen/vatican-city/vatican-city served 200.
    // The country check — not a narrow lookup — is what keeps the geocode leg honest.
    resolveCityDb.mockResolvedValue(null); // bare store lookup misses, as it does in production
    topCitiesOf.mockResolvedValue([VATICAN]); // the country-slug recovery leg is what finds it
    await expect(resolveCityServer(["vatican-city"])).resolves.toEqual(VATICAN);
    expect(topCitiesOf).toHaveBeenCalled();
  });

  it("still rejects a wrong-country hit that arrives from a later leg", async () => {
    resolveCityDb.mockResolvedValue(null);
    topCitiesOf.mockResolvedValue([]);
    geocodeDirect.mockResolvedValue([
      { name: "Monaco", country_code: "NZ", latitude: -41.3, longitude: 173.24, population: 2460 },
    ]);
    await expect(resolveCityServer(["monaco"])).resolves.toBeNull();
  });

  it("covers the Intl SAR spellings, which is what gates the branch", async () => {
    // Intl.DisplayNames yields "Hong Kong SAR China" / "Macao SAR China" — the store knows them as
    // hong-kong / macao. Only the Intl form reaches this branch.
    resolveCityDb.mockResolvedValue({ name: "Hong Kong", slug: "hong-kong", countryCode: "HK", lat: 22.3, lon: 114.2, pop: 7396076 });
    await expect(resolveCityServer(["hong-kong-sar-china"])).resolves.toMatchObject({ countryCode: "HK" });
  });

  it("surfaces an unreachable store as an error, not as a 404", async () => {
    resolveCityDb.mockRejectedValue(new PlaceStoreUnavailableError("/resolve → 503"));
    await expect(resolveCityServer(["singapore"])).rejects.toBeInstanceOf(PlaceStoreUnavailableError);
    expect(resolveCityDb).toHaveBeenCalledTimes(3); // first attempt + two spaced retries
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
