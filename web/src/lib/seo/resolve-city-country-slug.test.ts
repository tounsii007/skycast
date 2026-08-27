import { describe, it, expect, vi, beforeEach } from "vitest";

// A lone country slug ("/heat-stress/germany") reaching a /<vertical>/<country>/<city> route is
// matched as a CITY name, and the place store answers with a same-named hamlet somewhere else:
// /de/heat-stress/germany served a 200 headed "Hitzestress in Germany, Belarus", listing Minsk,
// Homyel and Hrodna as its cities. It must not resolve at all.

const resolveCityDb = vi.fn();
const topCitiesOf = vi.fn();
const geocodeDirect = vi.fn();
vi.mock("@/lib/db/seo", async (importOriginal) => {
  // storeCountrySlug is a pure lookup over the bundled country roster — keep the REAL one, like
  // the sibling resolver tests do. It became reachable here once the store recovery moved ahead of
  // the travel-pool fallback: before that, "germany/marburg" was answered by the POOL (Marburg is
  // a travel-data town), so this file asserted a country code the geocode leg never produced.
  const actual = await importOriginal<typeof import("@/lib/db/seo")>();
  return {
    storeCountrySlug: actual.storeCountrySlug,
    resolveCityDb: (...a: unknown[]) => resolveCityDb(...a),
    topCitiesOf: (...a: unknown[]) => topCitiesOf(...a),
  };
});
vi.mock("@/lib/forecast-server", () => ({ geocodeDirect: (...a: unknown[]) => geocodeDirect(...a) }));

import { resolveCityAny } from "./resolve-city-server";

// What the place store actually returns for the slug "germany": a village in Belarus.
const belarusGermany = { name: "Germany", countryCode: "BY", lat: 53.9, lon: 27.5, pop: 300 };

beforeEach(() => {
  resolveCityDb.mockReset().mockResolvedValue(belarusGermany);
  topCitiesOf.mockReset().mockResolvedValue([]);
  geocodeDirect.mockReset().mockResolvedValue([]);
});

describe("resolveCityServer — lone country slug", () => {
  it("refuses a single segment that is a country slug, whatever the store answers", async () => {
    expect(await resolveCityAny(["germany"])).toBeNull();
    expect(resolveCityDb).not.toHaveBeenCalled(); // rejected before the store is even asked
  });

  it("covers the slugs the site itself generates for its country links", async () => {
    for (const slug of ["france", "mexico", "united-states", "united-kingdom", "japan", "belarus"]) {
      expect(await resolveCityAny([slug]), slug).toBeNull();
    }
  });

  it("still resolves the SAME place at its canonical two-segment URL", async () => {
    const c = await resolveCityAny(["belarus", "germany"]);
    expect(c).toEqual(belarusGermany);
  });

  it("leaves a normal one-segment city slug alone", async () => {
    resolveCityDb.mockResolvedValue({ name: "Marburg an der Lahn", countryCode: "DE", lat: 50.8, lon: 8.8, pop: 77_000 });
    const c = await resolveCityAny(["marburg-an-der-lahn"]);
    expect(c?.name).toBe("Marburg an der Lahn");
  });
});

describe("resolveCityServer — geocode fallback country matching", () => {
  it("never accepts an unconstrained global geocode hit for a country-less path", () => {
    // A bare one-segment slug has nothing to constrain the geocode with; taking results[0] is how
    // "/weather/marburg" resolves to a hamlet in Australia. The resolver must return null instead.
    resolveCityDb.mockResolvedValue(null);
    geocodeDirect.mockResolvedValue([
      { name: "Marburg", countryCode: "AU", latitude: -27.6, longitude: 152.6, population: 500 },
    ]);
    return expect(resolveCityAny(["marburg"])).resolves.toBeNull();
  });

  it("accepts a geocode hit that matches the path's own country", async () => {
    resolveCityDb.mockResolvedValue(null);
    geocodeDirect.mockResolvedValue([
      { name: "Marburg", countryCode: "AU", latitude: -27.6, longitude: 152.6, population: 500 },
      { name: "Marburg", countryCode: "DE", latitude: 50.8, longitude: 8.8, population: 77000 },
    ]);
    const c = await resolveCityAny(["germany", "marburg"]);
    expect(c?.countryCode).toBe("DE");
  });
});
