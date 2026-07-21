import { describe, it, expect } from "vitest";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { HUB_FAQ_LOCALES } from "./hub-faq-locales";
import { SECONDARY_FAQ_LOCALES } from "./secondary-faq-locales";
import { hubStrings } from "./hub-i18n";
import { ps } from "./i18n-seo-pages";

// The new FAQ/source strings (v1.9.21) must be NATIVELY translated for every SEO language,
// not left to EN fallback. EN + DE live inline (hub-i18n BASE / i18n-seo-pages EN+de), so the
// two augment modules must cover exactly the remaining SEO languages with the full key set.
const LANGS = TRANSLATION_LANGS.filter((l) => l !== "de");

const HUB_KEYS = [
  "beach.faqTitle", "beach.faqQ1", "beach.faqA1", "beach.faqQ2", "beach.faqA2", "beach.faqQ3", "beach.faqA3",
  "ski.faqTitle", "ski.faqQ1", "ski.faqA1", "ski.faqQ2", "ski.faqA2", "ski.faqQ3", "ski.faqA3",
  "bt.faqTitle", "bt.faqQ1", "bt.faqA1", "bt.faqQ2", "bt.faqA2", "bt.faqQ3", "bt.faqA3",
];
const SECONDARY_KEYS = [
  "best.faqTitle", "best.faqQ1", "best.faqA1", "best.faqQ2", "best.faqA2", "best.faqQ3", "best.faqA3",
  "country.faqTitle", "country.faqQ1", "country.faqA1", "country.faqQ2", "country.faqA2", "country.faqQ3", "country.faqA3",
  "region.faqTitle", "region.faqQ1", "region.faqA1", "region.faqQ2", "region.faqA2", "region.faqQ3", "region.faqA3",
  "aqi.source", "pollen.source",
];

// Keys carrying interpolation placeholders that MUST survive translation intact.
const PLACEHOLDER = {
  "best.faqQ1": ["{country}"], "best.faqA2": ["{country}"], "best.faqA3": ["{country}"],
  "country.faqQ1": ["{country}"], "country.faqA1": ["{country}"], "country.faqA2": ["{country}"], "country.faqQ3": ["{country}"],
  "region.faqQ1": ["{region}"], "region.faqA1": ["{region}", "{country}"], "region.faqQ2": ["{region}"], "region.faqA2": ["{region}"], "region.faqQ3": ["{region}"],
} as Record<string, string[]>;

describe("FAQ locale coverage — every SEO language natively translated", () => {
  it.each(LANGS)("hub FAQ: %s has all 21 keys", (lang) => {
    const m = HUB_FAQ_LOCALES[lang];
    expect(m, `HUB_FAQ_LOCALES missing language ${lang}`).toBeTruthy();
    for (const k of HUB_KEYS) expect(m?.[k], `${lang} missing ${k}`).toBeTruthy();
  });

  it.each(LANGS)("secondary FAQ: %s has all 23 keys", (lang) => {
    const m = SECONDARY_FAQ_LOCALES[lang];
    expect(m, `SECONDARY_FAQ_LOCALES missing language ${lang}`).toBeTruthy();
    for (const k of SECONDARY_KEYS) expect(m?.[k], `${lang} missing ${k}`).toBeTruthy();
  });

  it.each(LANGS)("secondary FAQ: %s preserves {placeholders}", (lang) => {
    const m = SECONDARY_FAQ_LOCALES[lang] ?? {};
    for (const [k, tokens] of Object.entries(PLACEHOLDER)) {
      const v = m[k];
      if (!v) continue; // presence covered by the test above
      for (const t of tokens) expect(v.includes(t), `${lang} ${k} dropped ${t}`).toBe(true);
    }
  });

  it.each(LANGS)("end-to-end: hubStrings(%s) resolves the localized FAQ (not EN fallback)", (lang) => {
    // Verifies the merge in hub-i18n actually exposes HUB_FAQ_LOCALES — resolved string
    // must equal the module's value, not the English one.
    expect(hubStrings(lang)("beach.faqQ1")).toBe(HUB_FAQ_LOCALES[lang]["beach.faqQ1"]);
    expect(hubStrings(lang)("ski.faqA2")).toBe(HUB_FAQ_LOCALES[lang]["ski.faqA2"]);
  });

  it.each(LANGS)("end-to-end: ps(%s) resolves the localized secondary FAQ + interpolates", (lang) => {
    // ps() merge in i18n-seo-pages must expose SECONDARY_FAQ_LOCALES, and {country} must
    // interpolate (so the placeholder survived translation and the accessor substitutes it).
    const out = ps(lang, "best.faqQ1", { country: "Testland" });
    expect(out).toContain("Testland");
    expect(out).not.toContain("{country}");
    expect(ps(lang, "aqi.source")).toBe(SECONDARY_FAQ_LOCALES[lang]["aqi.source"]);
  });

  it("neither module contains en or de (those live inline)", () => {
    expect(HUB_FAQ_LOCALES.en).toBeUndefined();
    expect(HUB_FAQ_LOCALES.de).toBeUndefined();
    expect(SECONDARY_FAQ_LOCALES.en).toBeUndefined();
    expect(SECONDARY_FAQ_LOCALES.de).toBeUndefined();
  });
});
