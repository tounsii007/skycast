import { describe, it, expect } from "vitest";
import { LONGRANGE_EN, LONGRANGE_LOCALES, lrStr, hasLongRangeLocale } from "./longrange-locales";
import { SEO_LANGS } from "./i18n-seo";

// Guard: the per-city long-range page must be present, native, and placeholder-safe in every SEO
// language, so no /<lang>/long-range-forecast twin ships a missing or malformed string.
const KEYS = Object.keys(LONGRANGE_EN);
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("long-range locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = LONGRANGE_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });
  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) for (const k of KEYS) expect(tokens(LONGRANGE_LOCALES[lang]![k]), `${lang}.${k}`).toBe(tokens(LONGRANGE_EN[k]));
  });
  it("hasLongRangeLocale gates translated langs, not EN/unknown", () => {
    expect(hasLongRangeLocale("de")).toBe(true);
    expect(hasLongRangeLocale("ja")).toBe(true);
    expect(hasLongRangeLocale("en")).toBe(false);
    expect(hasLongRangeLocale("xx")).toBe(false);
  });
  it("lrStr substitutes + falls back to English", () => {
    expect(lrStr("de", "h1", { city: "Berlin" })).toContain("Berlin");
    expect(lrStr("de", "h1", { city: "Berlin" })).not.toContain("{city}");
    expect(lrStr("xx", "crumb")).toBe("Long-range forecast");
  });
});
