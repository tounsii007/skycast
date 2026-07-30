import { describe, it, expect } from "vitest";
import { AIRPORT_EN, AIRPORT_LOCALES, apStr, hasAirportLocale } from "./airport-locales";
import { SEO_LANGS } from "./i18n-seo";

// Guard: the per-airport aviation page must be present, native, and placeholder-safe in every SEO
// language, so no /<lang>/airport-weather twin ships a missing or malformed string.
const KEYS = Object.keys(AIRPORT_EN);
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("airport-weather locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = AIRPORT_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });
  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) for (const k of KEYS) expect(tokens(AIRPORT_LOCALES[lang]![k]), `${lang}.${k}`).toBe(tokens(AIRPORT_EN[k]));
  });
  it("keeps the aviation acronyms verbatim (VFR/METAR/TAF)", () => {
    for (const lang of SEO_LANGS) {
      expect(AIRPORT_LOCALES[lang]!.metaDesc).toContain("VFR");
      expect(AIRPORT_LOCALES[lang]!.faqMetarA).toMatch(/METAR/);
    }
  });
  it("hasAirportLocale gates translated langs, not EN/unknown", () => {
    expect(hasAirportLocale("de")).toBe(true);
    expect(hasAirportLocale("ja")).toBe(true);
    expect(hasAirportLocale("en")).toBe(false);
    expect(hasAirportLocale("xx")).toBe(false);
  });
  it("apStr substitutes + falls back to English", () => {
    expect(apStr("de", "h1", { airport: "Frankfurt", iata: "FRA" })).toContain("Frankfurt");
    expect(apStr("de", "h1", { airport: "X", iata: "Y" })).not.toContain("{airport}");
    expect(apStr("xx", "factWind")).toBe("Wind");
  });
});
