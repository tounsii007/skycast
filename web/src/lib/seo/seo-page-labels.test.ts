import { describe, it, expect } from "vitest";
import { aqiUi, pollenUi, type AqiUiKey, type PollenUiKey } from "./seo-page-labels";

const AQI_KEYS: AqiUiKey[] = ["euAqi", "next24h", "pollutants", "peak", "inCountry", "worldwide"];
const POLLEN_KEYS: PollenUiKey[] = ["outlook", "inCountry", "worldwide"];

describe("aqiUi / pollenUi — localized page labels", () => {
  it("returns a non-empty string for every key in English", () => {
    for (const k of AQI_KEYS) expect(aqiUi("en", k).length).toBeGreaterThan(0);
    for (const k of POLLEN_KEYS) expect(pollenUi("en", k).length).toBeGreaterThan(0);
  });

  it("returns localized copy for a known language", () => {
    expect(pollenUi("de", "worldwide")).toBe("Weltweit");
    expect(pollenUi("de", "outlook")).toBe("4-Tage-Ausblick");
  });

  it("falls back to English for an unknown language (never undefined)", () => {
    // @ts-expect-error — exercising the runtime fallback with an unmapped lang
    expect(pollenUi("xx", "worldwide")).toBe(pollenUi("en", "worldwide"));
    // @ts-expect-error — unmapped lang exercises the runtime en fallback
    expect(aqiUi("zz", "euAqi")).toBe(aqiUi("en", "euAqi"));
  });

  it("preserves the {country} placeholder for the caller to substitute", () => {
    expect(pollenUi("en", "inCountry")).toContain("{country}");
    expect(pollenUi("de", "inCountry")).toContain("{country}");
    expect(aqiUi("en", "inCountry")).toContain("{country}");
  });

  it("every listed key resolves to a non-empty label across a sample of languages", () => {
    for (const lang of ["en", "de", "fr", "es", "it", "nl"] as const) {
      for (const k of POLLEN_KEYS) expect(pollenUi(lang, k).trim().length, `${lang}.${k}`).toBeGreaterThan(0);
    }
  });
});
