import { describe, it, expect } from "vitest";
import { canonicalCountrySlug, storeCountrySlug, canonicalCountryPath } from "./country-canonical";

describe("country slug aliases", () => {
  it("maps a store slug onto the canonical one", () => {
    expect(canonicalCountrySlug("turkey")).toBe("turkiye");
    expect(canonicalCountrySlug("the-netherlands")).toBe("netherlands");
    expect(canonicalCountrySlug("ivory-coast")).toBe("cote-divoire");
  });

  it("passes through slugs that need no re-keying", () => {
    expect(canonicalCountrySlug("germany")).toBe("germany");
    expect(canonicalCountrySlug("france")).toBe("france");
    expect(canonicalCountrySlug("not-a-country")).toBe("not-a-country");
  });

  it("inverts back to the slug the store indexes", () => {
    expect(storeCountrySlug("turkiye")).toBe("turkey");
    expect(storeCountrySlug("germany")).toBeUndefined();
  });
});

describe("canonicalCountryPath", () => {
  // What the sitemap was shipping before this existed — measured live on 2026-08-22.
  it("re-keys the country segment of a region hub", () => {
    expect(canonicalCountryPath("/weather/turkey/tokat-province")).toBe("/weather/turkiye/tokat-province");
  });

  it("re-keys a per-place vertical", () => {
    expect(canonicalCountryPath("/wind-energy/turkey/umraniye")).toBe("/wind-energy/turkiye/umraniye");
    // HK laeuft seit 08.09.2026 andersherum: `hong-kong` IST der Kanon, und die abgeloeste
    // Schreibweise wird auf ihn umgeschlueselt. Beide Richtungen stehen hier, weil nur die
    // zweite verhindert, dass die ~140 indexierten Alt-URLs still ins Leere laufen.
    expect(canonicalCountryPath("/uv-index/hong-kong/tai-po")).toBe("/uv-index/hong-kong/tai-po");
    expect(canonicalCountryPath("/uv-index/hong-kong-sar-china/tai-po")).toBe("/uv-index/hong-kong/tai-po");
  });

  it("re-keys a 4-segment city path", () => {
    expect(canonicalCountryPath("/weather/turkey/tokat/erbaa")).toBe("/weather/turkiye/tokat/erbaa");
  });

  // The safety rule is now a NAMED list of route families, not a path shape. The shape rule
  // ("3+ segments") was wrong both ways: it rewrote /climate/<CITY>/<sub> — the climate-change
  // dashboard is per-city, and "hong-kong" is a city slug — which is how four
  // /climate/hong-kong-sar-china/… URLs reached the sitemap while all four pages canonicalise to
  // /climate/hong-kong/…; and it spared /country/turkey, which answers 200 and names
  // /country/turkiye as its own canonical. Both are fixed by naming the families.
  it("re-keys the two-segment COUNTRY hubs", () => {
    expect(canonicalCountryPath("/country/turkey")).toBe("/country/turkiye");
    expect(canonicalCountryPath("/best-weather/turkey")).toBe("/best-weather/turkiye");
    expect(canonicalCountryPath("/weather-records/turkey")).toBe("/weather-records/turkiye");
    expect(canonicalCountryPath("/severe-weather/hong-kong")).toBe("/severe-weather/hong-kong");
    expect(canonicalCountryPath("/severe-weather/hong-kong-sar-china")).toBe("/severe-weather/hong-kong");
  });

  it("leaves two-segment hubs that key on something else alone", () => {
    // /travel-weather/<slug> and /best-time-to-visit/<slug> are destinations and cities.
    expect(canonicalCountryPath("/travel-weather/turkey")).toBe("/travel-weather/turkey");
    expect(canonicalCountryPath("/best-time-to-visit/hong-kong")).toBe("/best-time-to-visit/hong-kong");
    expect(canonicalCountryPath("/climate-risk/hong-kong")).toBe("/climate-risk/hong-kong");
  });

  it("leaves a PER-CITY route whose slug matches a country alias alone", () => {
    expect(canonicalCountryPath("/climate/hong-kong/heat-risk")).toBe("/climate/hong-kong/heat-risk");
    expect(canonicalCountryPath("/climate/hong-kong/future")).toBe("/climate/hong-kong/future");
  });

  it("leaves a bare two-segment /weather path alone — city or country is ambiguous there", () => {
    expect(canonicalCountryPath("/weather/turkey")).toBe("/weather/turkey");
  });

  it("never touches a city that happens to be named like a country", () => {
    expect(canonicalCountryPath("/weather/united-states/turkey")).toBe("/weather/united-states/turkey");
    expect(canonicalCountryPath("/weather/united-states/north-carolina/turkey")).toBe(
      "/weather/united-states/north-carolina/turkey",
    );
  });

  it("leaves paths whose country needs no re-keying byte-identical", () => {
    expect(canonicalCountryPath("/weather/germany/bavaria")).toBe("/weather/germany/bavaria");
  });
});
