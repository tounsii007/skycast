import { describe, it, expect } from "vitest";
import { countryName, countrySlug, citySlug, cityPath, cityIsIndexable, PRIMARY_CITY_MIN_POP } from "./place-format";
import type { City } from "@/lib/world-cities";

// Pure SEO formatting (no dataset). The place RESOLUTION/ranking behaviour it used to sit next
// to now lives in the Java /api/v1/places tier (covered by api PlaceRepositoryIT).
const city = (o: Partial<City>): City => ({ name: "X", countryCode: "DE", lat: 0, lon: 0, pop: 1000, ...o });

describe("place-format — country naming + slugs", () => {
  it("maps ISO codes to English names + slugs", () => {
    expect(countryName("DE")).toBe("Germany");
    expect(countryName("US")).toBe("United States");
    expect(countrySlug("DE")).toBe("germany");
    expect(countrySlug("US")).toBe("united-states");
  });

  it("citySlug folds diacritics + lowercases", () => {
    expect(citySlug(city({ name: "Zürich" }))).toBe("zurich");
    expect(citySlug(city({ name: "São Paulo" }))).toBe("sao-paulo");
  });
});

describe("place-format — cityPath (2- vs 3-level canonical)", () => {
  it("uses the DB canonical slug when present (curated exonym, not slugify(name))", () => {
    expect(cityPath(city({ name: "München", countryCode: "DE", slug: "munich" }))).toBe("/weather/germany/munich");
  });

  it("falls back to slugify(name) when no DB slug", () => {
    expect(cityPath(city({ name: "Barcelona", countryCode: "ES" }))).toBe("/weather/spain/barcelona");
  });

  it("emits a region-qualified 3-level path ONLY for a shadowed same-name twin", () => {
    const shadowed = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "hesse", shadowed: true });
    expect(cityPath(shadowed)).toBe("/weather/germany/hesse/friedberg");
    // Same place but primary (not shadowed) → clean 2-level even with a region present.
    expect(cityPath({ ...shadowed, shadowed: false })).toBe("/weather/germany/friedberg");
  });
});

describe("place-format — indexability gate", () => {
  it("indexes only primary places at or above the shared population floor", () => {
    expect(PRIMARY_CITY_MIN_POP).toBe(2_000);
    expect(cityIsIndexable("XX", 1_999)).toBe(false);
    expect(cityIsIndexable("XX", 2_000)).toBe(true);
  });

  it("never indexes shadowed same-name twins", () => {
    expect(cityIsIndexable("DE", 50_000, true)).toBe(false);
    expect(cityIsIndexable("DE", 50_000, false)).toBe(true);
  });
});
