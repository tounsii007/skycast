import { describe, it, expect } from "vitest";
import { isAmbiguousPlace, cityLabelWithRegion } from "./place-disambiguation";
import { AMBIGUOUS_SLUGS, SAME_REGION_SLUGS } from "@/generated/ambiguous-slugs";
import type { City } from "@/lib/world-cities";

const place = (over: Partial<City>): City => ({
  name: "Friedberg", countryCode: "DE", slug: "friedberg", lat: 50.3, lon: 8.75, pop: 27484,
  regionName: "Hesse", ...over,
});

describe("isAmbiguousPlace", () => {
  it("flags the real same-name pairs measured in the store", () => {
    // Friedberg: Bavaria 29,953 vs Hesse 27,484 — 8% apart, so the bare URL is a coin flip.
    expect(isAmbiguousPlace({ countryCode: "DE", name: "Friedberg", slug: "friedberg" })).toBe(true);
    // Salamanca: Madrid 147,707 vs Castille-and-León 144,825 — the famous one LOSES on population.
    expect(isAmbiguousPlace({ countryCode: "ES", name: "Salamanca", slug: "salamanca" })).toBe(true);
    // Pasadena TX 153,784 vs CA 142,250; Springfield MO vs MA.
    expect(isAmbiguousPlace({ countryCode: "US", name: "Pasadena", slug: "pasadena" })).toBe(true);
    expect(isAmbiguousPlace({ countryCode: "US", name: "Springfield", slug: "springfield" })).toBe(true);
  });

  it("leaves unambiguous places alone — a region there would be noise", () => {
    // Gießen: 89,179 against a 1,640 Dutch hamlet in ANOTHER country, so within DE it is unique.
    expect(isAmbiguousPlace({ countryCode: "DE", name: "Gießen", slug: "giessen" })).toBe(false);
    // Mahdia exists in TN, GY and IN — but the country segment already separates those.
    expect(isAmbiguousPlace({ countryCode: "TN", name: "Mahdia", slug: "mahdia" })).toBe(false);
    expect(isAmbiguousPlace({ countryCode: "DE", name: "Berlin", slug: "berlin" })).toBe(false);
  });

  it("does not treat a duplicate RECORD as an ambiguity", () => {
    // The store holds Szczecin twice (395,513 / 387,700) and Queens twice — one place, two rows.
    // The generator collapses rows within 12 km, so these must NOT be labelled.
    expect(AMBIGUOUS_SLUGS.has("PL/szczecin")).toBe(false);
    expect(AMBIGUOUS_SLUGS.has("US/queens")).toBe(false);
  });

  it("falls back to slugifying the name when the row carries no slug", () => {
    expect(isAmbiguousPlace({ countryCode: "DE", name: "Friedberg", slug: undefined })).toBe(true);
  });
});

describe("cityLabelWithRegion", () => {
  it("appends the region only where the name is ambiguous", () => {
    expect(cityLabelWithRegion("Friedberg", place({}), "en")).toBe("Friedberg (Hesse)");
    expect(cityLabelWithRegion("Friedberg", place({ regionName: "Bavaria" }), "en")).toBe("Friedberg (Bavaria)");
  });

  it("localizes the region, so a German page does not read English", () => {
    expect(cityLabelWithRegion("Friedberg", place({}), "de")).toBe("Friedberg (Hessen)");
  });

  it("leaves an unambiguous city untouched", () => {
    const giessen = place({ name: "Gießen", slug: "giessen", regionName: "Hesse", pop: 89179 });
    expect(cityLabelWithRegion("Gießen", giessen, "de")).toBe("Gießen");
  });

  it("never renders an empty parenthesis when the region is missing", () => {
    expect(cityLabelWithRegion("Friedberg", place({ regionName: undefined }), "en")).toBe("Friedberg");
    expect(cityLabelWithRegion("Friedberg", place({ regionName: "" }), "en")).toBe("Friedberg");
  });

  it("does not repeat the name when the region equals the city (Salzburg, Luxembourg…)", () => {
    const same = place({ name: "Salamanca", slug: "salamanca", countryCode: "ES", regionName: "Salamanca" });
    expect(cityLabelWithRegion("Salamanca", same, "en")).toBe("Salamanca");
  });

  it("stays silent where BOTH twins sit in the same region", () => {
    // Rheinau: Baden-Württemberg 10,997 vs Baden-Württemberg 10,976 — 30 km apart, same state.
    // "Rheinau (Baden-Württemberg)" on both pages asserts a difference that does not exist.
    const rheinau = place({ name: "Rheinau", slug: "rheinau", regionName: "Baden-Württemberg", pop: 10997 });
    expect(isAmbiguousPlace(rheinau)).toBe(true);
    expect(SAME_REGION_SLUGS.has("DE/rheinau")).toBe(true);
    expect(cityLabelWithRegion("Rheinau", rheinau, "de")).toBe("Rheinau");
  });

  it("still labels the cross-region cases — Friedberg must keep its region", () => {
    expect(SAME_REGION_SLUGS.has("DE/friedberg")).toBe(false);
    expect(cityLabelWithRegion("Friedberg", place({}), "de")).toBe("Friedberg (Hessen)");
  });
});
