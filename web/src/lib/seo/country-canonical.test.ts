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
    expect(canonicalCountryPath("/uv-index/hong-kong/tai-po")).toBe("/uv-index/hong-kong-sar-china/tai-po");
  });

  it("re-keys a 4-segment city path", () => {
    expect(canonicalCountryPath("/weather/turkey/tokat/erbaa")).toBe("/weather/turkiye/tokat/erbaa");
  });

  // The safety rule: only segment 1, only at 3+ segments. A two-segment hub may key on something
  // that is not a country at all, and a CITY named "Turkey" (there is one in North Carolina) must
  // never be rewritten — it sits at segment 2, never at 1.
  it("leaves two-segment hubs alone", () => {
    expect(canonicalCountryPath("/travel-weather/turkey")).toBe("/travel-weather/turkey");
    expect(canonicalCountryPath("/country/turkey")).toBe("/country/turkey");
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
