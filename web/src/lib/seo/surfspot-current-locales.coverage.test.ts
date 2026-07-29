import { describe, expect, it } from "vitest";
import { SURFSPOT_CURRENT_LOCALES } from "./surfspot-current-locales";
import type { PageLang } from "./i18n-seo";

// Guard the ocean-current module localization: all 33 languages, every key non-empty.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];

const KEYS = [
  "surfspot.current.heading", "surfspot.current.speed", "surfspot.current.direction",
  "surfspot.current.band.slack", "surfspot.current.band.weak", "surfspot.current.band.moderate",
  "surfspot.current.band.strong", "surfspot.current.note",
];

describe("surfspot.current.* localization coverage", () => {
  it("covers all 33 SEO languages", () => {
    expect(Object.keys(SURFSPOT_CURRENT_LOCALES).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("every language has all keys, non-empty", () => {
    for (const l of ALL_SEO_LANGS) {
      const map = SURFSPOT_CURRENT_LOCALES[l]!;
      expect(Object.keys(map).sort(), l).toEqual([...KEYS].sort());
      for (const k of KEYS) expect(String(map[k]).trim().length, `${l} / ${k}`).toBeGreaterThan(0);
    }
  });
});
