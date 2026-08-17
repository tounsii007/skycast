import { describe, it, expect } from "vitest";
import { isAmbiguousPlace, cityLabelWithRegion, sameNameTwins } from "./place-disambiguation";
import type { City } from "@/lib/world-cities";

const city = (o: Partial<City>): City =>
  ({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "bavaria",
     regionName: "Bavaria", lat: 48.35, lon: 10.98, pop: 29953, timezone: "Europe/Berlin", ...o }) as City;

describe("isAmbiguousPlace", () => {
  it("knows the slugs more than one town holds in a country", () => {
    expect(isAmbiguousPlace(city({}))).toBe(true);
    expect(isAmbiguousPlace(city({ name: "Marburg", slug: "marburg" }))).toBe(false);
  });
});

describe("cityLabelWithRegion", () => {
  it("appends the region only where the name is ambiguous", () => {
    expect(cityLabelWithRegion("Friedberg", city({}), "de")).toBe("Friedberg (Bayern)");
    expect(cityLabelWithRegion("Marburg", city({ slug: "marburg", regionName: "Hesse" }), "de")).toBe("Marburg");
  });

  it("stays silent when the twins share a region — the label would repeat, not distinguish", () => {
    // Both Rheinaus sit in Baden-Württemberg; naming it asserts a difference that is not there.
    const rheinau = city({ name: "Rheinau", slug: "rheinau", region: "baden-wurttemberg", regionName: "Baden-Württemberg" });
    expect(cityLabelWithRegion("Rheinau", rheinau, "de")).toBe("Rheinau");
  });

  it("falls back to the bare name rather than print an empty parenthesis", () => {
    expect(cityLabelWithRegion("Friedberg", city({ regionName: "" }), "de")).toBe("Friedberg");
  });
});

describe("sameNameTwins", () => {
  it("links the other Friedberg, with its region localized", () => {
    expect(sameNameTwins(city({}), "de", "/de")).toEqual([
      { href: "/de/weather/germany/hesse/friedberg", label: "Friedberg (Hessen)" },
    ]);
  });

  it("drops the language prefix for English, matching every other link on the page", () => {
    expect(sameNameTwins(city({}), "en", "")[0].href).toBe("/weather/germany/hesse/friedberg");
  });

  it("never links a page to itself", () => {
    const bavaria = city({});
    expect(sameNameTwins(bavaria, "de", "/de").some((t) => t.href.includes("/bavaria/"))).toBe(false);
  });

  it("links BACK from the twin, and to the bare URL the primary actually owns", () => {
    // Hesse's page must reach Bavaria's — and Bavaria's canonical is the two-level URL, so
    // pointing at /germany/bavaria/friedberg would link a page that redirects away.
    const hesse = city({ region: "hesse", regionName: "Hesse", pop: 27484 });
    expect(sameNameTwins(hesse, "de", "/de")).toEqual([
      { href: "/de/weather/germany/friedberg", label: "Friedberg (Bayern)" },
    ]);
  });

  it("returns nothing for a unique name", () => {
    expect(sameNameTwins(city({ name: "Marburg", slug: "marburg" }), "de", "/de")).toEqual([]);
  });
});
