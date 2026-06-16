import { describe, it, expect } from "vitest";
import {
  COUNTRY_CODES,
  pickInitialCountry,
  citiesOf,
  spreadCities,
} from "@/lib/country-geo";
import type { City } from "@/lib/world-cities";

// Country picker data layer: which countries are renderable, the seed country,
// per-country city lists (population-sorted), and the greedy lat/lon de-clumper.
// Runs against the real bundled WORLD_CITIES table.

describe("COUNTRY_CODES", () => {
  it("is a sorted, de-duplicated list of 2-letter codes", () => {
    expect(COUNTRY_CODES.length).toBeGreaterThan(20);
    const sorted = [...COUNTRY_CODES].sort();
    expect(COUNTRY_CODES).toEqual(sorted);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
    for (const cc of COUNTRY_CODES) expect(cc).toMatch(/^[A-Z]{2}$/);
  });

  it("includes well-known renderable countries", () => {
    for (const cc of ["DE", "FR", "US", "GB", "IT", "ES"]) {
      expect(COUNTRY_CODES).toContain(cc);
    }
  });

  it("excludes antimeridian/no-silhouette countries (RU, FJ, SG, MT)", () => {
    for (const cc of ["RU", "FJ", "SG", "MT"]) {
      expect(COUNTRY_CODES).not.toContain(cc);
    }
  });
});

describe("pickInitialCountry", () => {
  it("returns the detected country when it is renderable", () => {
    expect(pickInitialCountry("fr")).toBe("FR");
    expect(pickInitialCountry("US")).toBe("US");
  });

  it("falls back to Germany for an undetected/unrenderable country", () => {
    expect(pickInitialCountry(undefined)).toBe("DE");
    expect(pickInitialCountry("")).toBe("DE");
    expect(pickInitialCountry("RU")).toBe("DE"); // RU excluded → DE
    expect(pickInitialCountry("ZZ")).toBe("DE");
  });

  it("is case-insensitive and trims whitespace", () => {
    expect(pickInitialCountry("  de  ")).toBe("DE");
  });
});

describe("citiesOf", () => {
  it("returns a country's cities sorted by population descending", () => {
    const cities = citiesOf("DE");
    expect(cities.length).toBeGreaterThan(1);
    for (let i = 1; i < cities.length; i++) {
      expect(cities[i - 1].pop).toBeGreaterThanOrEqual(cities[i].pop);
    }
    expect(cities.every((c) => c.countryCode === "DE")).toBe(true);
  });

  it("returns an empty array for an unknown country", () => {
    expect(citiesOf("ZZ")).toEqual([]);
  });

  it("does not mutate the underlying table (returns a fresh sorted copy)", () => {
    const a = citiesOf("FR");
    a.reverse();
    const b = citiesOf("FR");
    // A second call is still population-sorted despite mutating the first result.
    for (let i = 1; i < b.length; i++) {
      expect(b[i - 1].pop).toBeGreaterThanOrEqual(b[i].pop);
    }
  });
});

describe("spreadCities", () => {
  const mk = (name: string, lat: number, lon: number): City => ({
    name,
    countryCode: "XX",
    lat,
    lon,
    pop: 1,
  });

  it("keeps the first city and drops ones within minDeg of a kept city", () => {
    const cities = [mk("A", 0, 0), mk("B", 0.1, 0.1), mk("C", 5, 5)];
    // B is within 1° of A on both axes → dropped; C is far → kept.
    const out = spreadCities(cities, 10, 1);
    expect(out.map((c) => c.name)).toEqual(["A", "C"]);
  });

  it("stops once n cities have been collected", () => {
    const cities = [mk("A", 0, 0), mk("B", 10, 10), mk("C", 20, 20), mk("D", 30, 30)];
    expect(spreadCities(cities, 2, 1)).toHaveLength(2);
  });

  it("returns an empty array for no input", () => {
    expect(spreadCities([], 5, 1)).toEqual([]);
  });

  it("keeps cities that differ on only one axis (OR spacing rule)", () => {
    // Same lat but far apart in lon → spacing satisfied on the lon axis.
    const cities = [mk("A", 0, 0), mk("B", 0, 5)];
    expect(spreadCities(cities, 10, 1)).toHaveLength(2);
  });
});
