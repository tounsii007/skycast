// HELPFUL-CONTENT GUARD for the LOCALIZED city surface — the counterpart of
// content-quality.guard.test.ts, which locks the same guarantee for English only.
//
// Measured live on 21.08.2026: the English intro produced 81 distinct wordings across 500 cities
// in one climate band, every one of the 33 localized twins produced FOUR. That gap mattered more
// than the English number, because the primary /weather page is the one route with no localized
// population floor — it indexes from 2,000 inhabitants in all 34 languages, so the localized
// surface is ~1.3 million pages, ten times the English one. Four wordings across 1.3 M pages is
// the textbook "templated at scale" pattern.
//
// The fix was to give the localized builder the same three independent sentence pools English
// has, plus the per-city coordinate sentence it never had at all. This file locks that in: it
// fails if a language loses its variants, if a new language lands without them, or if a
// placeholder or hemisphere slips through untranslated.
import { describe, it, expect } from "vitest";
import { climateIntroLocalized } from "./city-page-locales";
import { CLIMATE_INTRO_DATA } from "./city-page-locales-data";
import { cityClimateIntro } from "./city-climate-intro";
import { TRANSLATION_LANGS } from "./i18n-seo";

const NAMES = Array.from({ length: 500 }, (_, i) => `Name${i}`);
/** Strip the place name and the coordinate digits so what remains is the TEMPLATE SKELETON —
 *  uniqueness is measured on the skeleton, not on the trivially-unique interpolated values. */
const skeleton = (s: string, name: string) => s.split(name).join("§").replace(/[\d.,٠-٩۰-۹]+/g, "#");

describe("localized city intro — variation parity with English", () => {
  it("ships the full variant set in every translation language", () => {
    const gaps: Record<string, string[]> = {};
    for (const lang of TRANSLATION_LANGS) {
      const d = CLIMATE_INTRO_DATA[lang];
      const missing: string[] = [];
      if (!d) { gaps[lang] = ["entire entry"]; continue; }
      if (d.seasonsAlt?.length !== 2) missing.push("seasonsAlt");
      if (d.closingAlt?.length !== 2) missing.push("closingAlt");
      if (d.geography?.length !== 2) missing.push("geography");
      if (d.hemisphere?.length !== 2) missing.push("hemisphere");
      if (d.compass?.length !== 4) missing.push("compass");
      if (missing.length) gaps[lang] = missing;
    }
    expect(gaps).toEqual({});
  });

  it("reaches English-level wording variety in every language", () => {
    // English is the reference: same 500 names, same climate band.
    const en = new Set(NAMES.map((n) => skeleton(cityClimateIntro(n, "Testland", 50, 10), n)));
    expect(en.size).toBeGreaterThanOrEqual(40);
    const thin: Record<string, number> = {};
    for (const lang of TRANSLATION_LANGS) {
      const set = new Set(NAMES.map((n) => skeleton(climateIntroLocalized(lang, n, "Testland", 50, 10)!, n)));
      if (set.size < 40) thin[lang] = set.size;
    }
    expect(thin, "languages still below the variation floor").toEqual({});
  });

  it("names the exact forecast coordinate — the only per-city unique text in the paragraph", () => {
    const without: string[] = [];
    for (const lang of TRANSLATION_LANGS) {
      // Sweep enough names that all three geography variants are exercised in each language.
      // The marker is the latitude VALUE, not the degree sign: ja/zh/ko write "北緯53.6度".
      const texts = NAMES.slice(0, 60).map((n) => climateIntroLocalized(lang, n, "Testland", 53.55, 9.99)!);
      if (!texts.every((t) => /53[.,]6/.test(t) && /9[.,]99?|10[.,]0/.test(t))) without.push(lang);
    }
    expect(without, "no coordinate in the intro").toEqual([]);
  });

  it("leaves no placeholder unfilled in any language, zone or hemisphere", () => {
    const leaks: string[] = [];
    for (const lang of TRANSLATION_LANGS) {
      for (const lat of [5, 30, 50, 60, 75, -5, -30, -50, -60, -75]) {
        for (const n of NAMES.slice(0, 12)) {
          const t = climateIntroLocalized(lang, n, "Testland", lat, 10)!;
          if (/\{\w+\}/.test(t)) leaks.push(`${lang} @${lat}: ${t.match(/\{\w+\}/)![0]}`);
        }
      }
    }
    expect(leaks.slice(0, 10)).toEqual([]);
  });

  it("uses the hemisphere sentence that matches the latitude", () => {
    for (const lang of TRANSLATION_LANGS) {
      const [north, south] = CLIMATE_INTRO_DATA[lang]!.hemisphere!;
      // The hemisphere sentences differ only in that one word, so compare on the part that varies.
      const northOnly = north.split(" ").filter((w) => !south.includes(w)).join(" ");
      const southOnly = south.split(" ").filter((w) => !north.includes(w)).join(" ");
      if (!northOnly || !southOnly) continue; // a language whose two sentences share every token
      for (const n of NAMES.slice(0, 40)) {
        const northText = climateIntroLocalized(lang, n, "Testland", 50, 10)!;
        const southText = climateIntroLocalized(lang, n, "Testland", -50, 10)!;
        expect(northText.includes(southOnly), `${lang}: southern wording on a northern city`).toBe(false);
        expect(southText.includes(northOnly), `${lang}: northern wording on a southern city`).toBe(false);
      }
    }
  });

  it("keeps the paragraph substantial in every language", () => {
    for (const lang of TRANSLATION_LANGS) {
      const t = climateIntroLocalized(lang, "Testburg", "Testland", 50, 10)!;
      // CJK says the same thing in far fewer characters, so the floor is script-aware.
      const floor = lang === "ja" || lang === "zh" || lang === "ko" ? 90 : 220;
      expect(t.length, `${lang} intro is only ${t.length} chars`).toBeGreaterThanOrEqual(floor);
    }
  });

  it("renders the coordinate in Latin digits, like every other number on the page", () => {
    // Arabic and Persian default to Arabic-Indic digits in ICU, but the live pages render
    // temperature, wind and humidity in Latin digits — the coordinate must not be the exception.
    for (const lang of ["ar", "fa"] as const) {
      const t = climateIntroLocalized(lang, "Testburg", "Testland", 53.55, 9.99)!;
      expect(t).toMatch(/53[.,]6/);
      expect(t, "the whole paragraph keeps one digit style").not.toMatch(/[٠-٩۰-۹]/);
    }
  });
});
