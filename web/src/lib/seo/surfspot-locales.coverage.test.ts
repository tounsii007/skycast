import { describe, expect, it } from "vitest";
import { SURFSPOT_LOCALES } from "./surfspot-locales";
import { SURFSPOT_TRANSLATED } from "./surfspot-i18n";
import { ps } from "./i18n-seo-pages";
import type { PageLang } from "./i18n-seo";

// Guard the /surf-spots localization: every SEO language must carry the full surfspot.* key set with
// the EXACT placeholder tokens of the English source, or a page would render a mixed-language or
// broken-interpolation string. SURFSPOT_TRANSLATED (which drives the hreflang gate) must equal the
// set of languages actually present, so the gate can never advertise a twin whose copy is missing.

const ALL_SEO_LANGS: PageLang[] = [
  "de", "nl", "sv", "da", "nb", "is", "fr", "es", "it", "pt", "ro", "ca",
  "pl", "ru", "uk", "cs", "sk", "hr", "sl", "bg", "lt", "lv", "et", "fi",
  "hu", "el", "ja", "zh", "ko", "vi", "ar", "fa", "tr",
];

const placeholders = (s: string): string => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");

// The surfspot.* keys, taken from the German entry as the reference set.
const KEYS = Object.keys(SURFSPOT_LOCALES.de ?? {});

describe("surfspot locales coverage", () => {
  it("covers all 33 SEO languages", () => {
    for (const l of ALL_SEO_LANGS) expect(SURFSPOT_LOCALES[l], l).toBeTruthy();
    expect(Object.keys(SURFSPOT_LOCALES).sort()).toEqual([...ALL_SEO_LANGS].sort());
  });

  it("SURFSPOT_TRANSLATED matches the languages that actually have copy", () => {
    expect([...SURFSPOT_TRANSLATED].sort()).toEqual(Object.keys(SURFSPOT_LOCALES).sort());
  });

  it("every language has the full key set", () => {
    expect(KEYS.length).toBeGreaterThanOrEqual(30);
    for (const l of ALL_SEO_LANGS) {
      const got = Object.keys(SURFSPOT_LOCALES[l] ?? {}).sort();
      expect(got, l).toEqual([...KEYS].sort());
    }
  });

  it("preserves the English placeholder tokens in every key of every language", () => {
    for (const k of KEYS) {
      const want = placeholders(ps("en", k));
      for (const l of ALL_SEO_LANGS) {
        expect(placeholders(SURFSPOT_LOCALES[l]![k]), `${l} / ${k}`).toBe(want);
      }
    }
  });
});
