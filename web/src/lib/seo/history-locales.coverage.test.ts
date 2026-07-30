import { describe, it, expect } from "vitest";
import { HISTORY_EN, HISTORY_LOCALES, histStr, hasHistoryLocale } from "./history-locales";
import { SEO_LANGS } from "./i18n-seo";

// Guard: the weather-history views (year+recent recap AND single-date page) must be present,
// native, and placeholder-safe in every SEO language, so no /<lang>/weather-history twin ships a
// missing or malformed string.
const KEYS = Object.keys(HISTORY_EN);
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("weather-history locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = HISTORY_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) expect(tokens(HISTORY_LOCALES[lang]![k]), `${lang}.${k}`).toBe(tokens(HISTORY_EN[k]));
    }
  });

  it("hasHistoryLocale gates translated langs, not EN/unknown", () => {
    expect(hasHistoryLocale("de")).toBe(true);
    expect(hasHistoryLocale("ja")).toBe(true);
    expect(hasHistoryLocale("en")).toBe(false);
    expect(hasHistoryLocale("xx")).toBe(false);
  });

  it("histStr substitutes + falls back to English", () => {
    expect(histStr("de", "h1", { city: "Berlin" })).toContain("Berlin");
    expect(histStr("de", "h1", { city: "Berlin" })).not.toContain("{city}");
    expect(histStr("xx", "crumb")).toBe("History");
  });
});
