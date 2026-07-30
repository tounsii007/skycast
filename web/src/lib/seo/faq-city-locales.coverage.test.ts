import { describe, it, expect } from "vitest";
import { FAQ_CITY_EN, FAQ_CITY_LOCALES, fqStr, hasFaqCityLocale } from "./faq-city-locales";
import { SEO_LANGS } from "./i18n-seo";

// Guard: the per-city weather FAQ (chrome + generated Q&A templates) must be present, native, and
// placeholder-safe in every SEO language, so no /<lang>/faq twin ships a missing or malformed string.
const KEYS = Object.keys(FAQ_CITY_EN);
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("faq-city locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = FAQ_CITY_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });
  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) for (const k of KEYS) expect(tokens(FAQ_CITY_LOCALES[lang]![k]), `${lang}.${k}`).toBe(tokens(FAQ_CITY_EN[k]));
  });
  it("keeps leading spaces on appended fragments (space-using scripts)", () => {
    // CJK (ja/zh/ko/vi) correctly append without a leading space — exclude them from this check.
    const spaced = SEO_LANGS.filter((l) => !["ja", "zh", "ko", "vi"].includes(l));
    for (const lang of spaced) {
      for (const k of ["aTodayRange", "aUvHigh", "aUvLow"]) expect(FAQ_CITY_LOCALES[lang]![k].startsWith(" "), `${lang}.${k}`).toBe(true);
    }
  });
  it("hasFaqCityLocale gates translated langs, not EN/unknown", () => {
    expect(hasFaqCityLocale("de")).toBe(true);
    expect(hasFaqCityLocale("ja")).toBe(true);
    expect(hasFaqCityLocale("en")).toBe(false);
    expect(hasFaqCityLocale("xx")).toBe(false);
  });
  it("fqStr substitutes + falls back to English", () => {
    expect(fqStr("de", "h1", { city: "Berlin" })).toContain("Berlin");
    expect(fqStr("de", "h1", { city: "Berlin" })).not.toContain("{city}");
    expect(fqStr("xx", "crumb")).toBe("FAQ");
  });
});
