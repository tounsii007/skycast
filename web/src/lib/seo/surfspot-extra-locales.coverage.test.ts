import { describe, expect, it } from "vitest";
import { SURFSPOT_EXTRA_LOCALES } from "./surfspot-extra-locales";
import { ps } from "./i18n-seo-pages";
import type { PageLang } from "./i18n-seo";

// Guard the tide / best-season / area-weather label localization: all 33 languages, every key
// non-empty, and the {place} placeholder preserved in surfspot.areaWeather.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];

const KEYS = [
  "surfspot.areaWeather",
  "surfspot.tide.heading", "surfspot.tide.rising", "surfspot.tide.falling", "surfspot.tide.now",
  "surfspot.tide.nextHigh", "surfspot.tide.nextLow", "surfspot.tide.note",
  "surfspot.season.heading", "surfspot.season.note",
];

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

describe("surfspot tide/season/area localization coverage", () => {
  it("covers all 33 SEO languages", () => {
    expect(Object.keys(SURFSPOT_EXTRA_LOCALES).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("every language has all keys, non-empty", () => {
    for (const l of ALL_SEO_LANGS) {
      const map = SURFSPOT_EXTRA_LOCALES[l]!;
      expect(Object.keys(map).sort(), l).toEqual([...KEYS].sort());
      for (const k of KEYS) expect(String(map[k]).trim().length, `${l} / ${k}`).toBeGreaterThan(0);
    }
  });

  it("preserves the {place} placeholder in surfspot.areaWeather everywhere", () => {
    const want = placeholders(ps("en", "surfspot.areaWeather")); // "place"
    for (const l of ALL_SEO_LANGS) {
      expect(placeholders(SURFSPOT_EXTRA_LOCALES[l]!["surfspot.areaWeather"]), l).toBe(want);
    }
  });
});
