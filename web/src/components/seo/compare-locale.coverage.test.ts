import { describe, it, expect } from "vitest";
import { EXTRA } from "@/lib/i18n-extra";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { hasCompareLocale } from "./CompareDetailView";

// The /<lang>/weather-compare/<pair> twin reuses the shared `cmp.*` copy (no per-view
// translator batch), so guard that every SEO language ships the full set and that the
// {a}/{b}/{winner}/… placeholders survive translation — the detail view interpolates them
// server-side, and a dropped token would render a broken title / verdict / FAQ.
const KEYS = ["cmp.metaTitle", "cmp.metaDesc", "cmp.verdict", "cmp.tie", "cmp.faqQ1", "cmp.faqQ2", "cmp.faqA2", "cmp.unavailable"];
const tokens = (s: string) => (s.match(/\{[a-zA-Z]+\}/g) || []).sort().join(",");

describe("weather-compare locale coverage", () => {
  it("every SEO language ships the full cmp.* set", () => {
    for (const lang of SEO_LANGS) {
      const d = EXTRA[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d?.[k], `${lang}.${k}`).toBeTruthy();
    }
  });
  it("placeholders survive translation in every language", () => {
    for (const lang of SEO_LANGS) for (const k of KEYS) {
      expect(tokens(EXTRA[lang]![k]), `${lang}.${k}`).toBe(tokens(EXTRA.en![k]));
    }
  });
  it("hasCompareLocale gates translated langs, not EN/unknown", () => {
    expect(hasCompareLocale("de")).toBe(true);
    expect(hasCompareLocale("ja")).toBe(true);
    expect(hasCompareLocale("en")).toBe(false);
    expect(hasCompareLocale("xx")).toBe(false);
  });
});
