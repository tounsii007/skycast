import { describe, expect, it } from "vitest";
import { SURFSPOT_WIND_LOCALES } from "./surfspot-wind-locales";
import type { PageLang } from "./i18n-seo";

// Guard the wind-panel localization: every SEO language must carry the full surfspot.wind.* key set
// with non-empty values, so a localized break page never shows an English wind label mid-panel.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];

const KEYS = [
  "surfspot.wind.heading", "surfspot.wind.speed", "surfspot.wind.gust", "surfspot.wind.direction",
  "surfspot.wind.windLabel", "surfspot.wind.swellLabel",
  "surfspot.wind.band.offshore", "surfspot.wind.band.crossOffshore", "surfspot.wind.band.cross",
  "surfspot.wind.band.crossOnshore", "surfspot.wind.band.onshore",
  "surfspot.wind.note.offshore", "surfspot.wind.note.cross", "surfspot.wind.note.onshore",
  "surfspot.wind.none",
];

describe("surfspot.wind.* localization coverage", () => {
  it("covers all 33 SEO languages", () => {
    for (const l of ALL_SEO_LANGS) expect(SURFSPOT_WIND_LOCALES[l], l).toBeTruthy();
    expect(Object.keys(SURFSPOT_WIND_LOCALES).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("every language has all 15 wind keys, non-empty", () => {
    for (const l of ALL_SEO_LANGS) {
      const map = SURFSPOT_WIND_LOCALES[l]!;
      expect(Object.keys(map).sort(), l).toEqual([...KEYS].sort());
      for (const k of KEYS) expect(String(map[k]).trim().length, `${l} / ${k}`).toBeGreaterThan(0);
    }
  });
});
