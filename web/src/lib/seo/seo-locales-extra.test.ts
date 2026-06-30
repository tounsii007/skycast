// The machine-first SEO languages (ja/zh/ko/vi) must be registered as SEO routes
// and produce a complete, in-language seoDict — including the computational
// builders (summary / faqTempA / faqRainA) that assemble conditional clauses.
import { describe, it, expect } from "vitest";
import { SEO_LANGS, BCP47, OG_LOCALE, seoDict, isSeoLang, type SummaryParts } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";

const NEW = ["ja", "zh", "ko", "vi"] as const;

const PARTS: SummaryParts = {
  city: "Tokyo", country: "Japan", temp: 21, cond: "Clear", feels: 23,
  humidity: 60, wind: 12, compass: "NW", tMin: 15, tMax: 24, precipProb: 40,
};

describe.each(NEW)("SEO language %s", (lang) => {
  it("is a registered SEO route with a BCP-47 and OG locale", () => {
    expect((SEO_LANGS as readonly string[]).includes(lang)).toBe(true);
    expect(isSeoLang(lang)).toBe(true);
    expect(BCP47[lang]).toBeTruthy();
    expect(OG_LOCALE[lang]).toBeTruthy();
  });

  it("has a complete seoDict whose templates interpolate and diverge from English", () => {
    const d = seoDict(lang);
    const en = seoDict("en");
    expect(d.h1("Tokyo", "Japan")).toContain("Tokyo");
    expect(d.metaTitle("Tokyo")).toContain("Tokyo");
    expect(d.h1("Tokyo", "Japan")).not.toBe(en.h1("Tokyo", "Japan"));
    expect(d.facts.temperature.trim()).not.toBe("");
  });

  it("the computational builders render natively with the right clauses + Western digits", () => {
    const d = seoDict(lang);
    const s = d.summary(PARTS);
    expect(s).toContain("21"); // temp, Western digits
    expect(s).toContain("40"); // precip probability clause present
    expect(s).not.toContain("{"); // no stray placeholder
    expect(d.faqTempA("Tokyo", 21, d.faqRain("Tokyo") && "Clear", null)).toContain("21");
    // High-rain vs low-rain branches differ.
    expect(d.faqRainA("Tokyo", 70)).not.toBe(d.faqRainA("Tokyo", 5));
  });

  it("falls back to English ps() keys but localizes where translated", () => {
    // ps() resolves the localized hub string (or EN fallback) without throwing.
    expect(ps(lang, "common.airQuality", {})).toBeTruthy();
  });
});
