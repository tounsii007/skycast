import { describe, it, expect } from "vitest";
import { airportProfile, AIRPORT_PROFILE_CODES } from "./airport-profiles";
import { airportByIata } from "./airports";
import { SEO_LANGS } from "./i18n-seo";

// The profile paragraph is the one place on this page where prose is hand-written rather than
// assembled, so it is the one place where a factual error or a stray English sentence can ship
// unnoticed. These tests hold the two rules that keep that from happening.

describe("airport profiles", () => {
  it("only carries codes that exist in the dataset", () => {
    for (const code of AIRPORT_PROFILE_CODES) {
      expect(airportByIata(code), `${code} has a profile but no airport`).toBeTruthy();
      expect(code, `${code} is not an uppercase IATA code`).toMatch(/^[A-Z0-9]{3,4}$/);
    }
  });

  it("never puts an English paragraph on a localized page", () => {
    // Every other override table in the repo falls back to English. For a 90-word paragraph
    // that is the SSR-English leak, not a graceful degradation — a missing section is better.
    for (const code of AIRPORT_PROFILE_CODES) {
      const en = airportProfile(code, "en", "X");
      for (const lang of SEO_LANGS) {
        const got = airportProfile(code, lang, "X");
        if (got !== undefined) expect(got, `${code}.${lang} is the English text`).not.toBe(en);
      }
    }
  });

  it("substitutes the name and leaves no placeholder behind", () => {
    for (const code of AIRPORT_PROFILE_CODES) {
      for (const lang of ["en", ...SEO_LANGS]) {
        const got = airportProfile(code, lang, "Testfeld");
        if (got === undefined) continue;
        expect(got, `${code}.${lang}`).not.toMatch(/\{[a-zA-Z]+\}/);
        // Measured in CHARACTERS, not words, because a word is not the same unit in every
        // script. Chinese writes 196 characters with no spaces at all — one "word". Vietnamese
        // separates SYLLABLES, so the same paragraph counts 187. Both are perfectly normal
        // paragraphs; only a Latin-script assumption makes them look broken.
        // Measured range over 990 translated paragraphs: 176 (zh) to 900 (el), median 689.
        expect(got.length, `${code}.${lang} too short`).toBeGreaterThan(120);
        expect(got.length, `${code}.${lang} too long`).toBeLessThan(1100);
      }
    }
  });

  it("returns undefined for an airport with no profile", () => {
    expect(airportProfile("QIZ", "de", "Bizerte Sidi Ahmed")).toBeUndefined();
    expect(airportProfile("zzz", "en", "X")).toBeUndefined();
  });
});
