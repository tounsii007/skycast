import { describe, expect, it } from "vitest";
import { SURFSPOT_SST_LOCALES } from "./surfspot-sst-locales";
import type { PageLang } from "./i18n-seo";

// Guard the water-temperature climatology module localization: all 33 languages, every key non-empty.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];
const KEYS = ["surfspot.sst.heading", "surfspot.sst.warmest", "surfspot.sst.coldest", "surfspot.sst.note"];

describe("surfspot.sst.* localization coverage", () => {
  it("covers all 33 SEO languages", () => {
    expect(Object.keys(SURFSPOT_SST_LOCALES).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("every language has all keys, non-empty", () => {
    for (const l of ALL_SEO_LANGS) {
      const map = SURFSPOT_SST_LOCALES[l]!;
      expect(Object.keys(map).sort(), l).toEqual([...KEYS].sort());
      for (const k of KEYS) expect(String(map[k]).trim().length, `${l} / ${k}`).toBeGreaterThan(0);
    }
  });
});
