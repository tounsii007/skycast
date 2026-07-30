import { describe, it, expect } from "vitest";
import { SEVERE_EN, SEVERE_LOCALES, severeStr, hasSevereLocale } from "./severe-locales";
import { SEO_LANGS } from "./i18n-seo";

// Guard: the per-country severe-weather chrome must be present, native, and placeholder-safe in
// every SEO language, so no /<lang>/severe-weather/<country> twin ships a missing string.
const KEYS = Object.keys(SEVERE_EN);
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("severe-weather locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = SEVERE_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) expect(tokens(SEVERE_LOCALES[lang]![k]), `${lang}.${k}`).toBe(tokens(SEVERE_EN[k]));
    }
  });

  it("hasSevereLocale is true for translated langs, false for unknown", () => {
    expect(hasSevereLocale("de")).toBe(true);
    expect(hasSevereLocale("ja")).toBe(true);
    expect(hasSevereLocale("en")).toBe(false); // EN is the inline fallback, not a twin
    expect(hasSevereLocale("xx")).toBe(false);
  });

  it("severeStr substitutes placeholders and falls back to English", () => {
    expect(severeStr("de", "h1", { country: "Deutschland" })).toContain("Deutschland");
    expect(severeStr("de", "h1", { country: "Deutschland" })).not.toContain("{country}");
    expect(severeStr("en", "sevWarning")).toBe("Warning");
    expect(severeStr("xx", "sevWarning")).toBe("Warning"); // unknown lang → EN
  });
});
