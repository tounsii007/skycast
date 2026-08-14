import { describe, it, expect } from "vitest";
import { LOCALES, resolveInitialLocale, isRtlLang } from "./i18n";
import { STRINGS } from "./i18n-strings";
import { EXTRA } from "./i18n-extra";
import { resolveLocale, pickFromAcceptLanguage } from "../proxy";

/** Exactly the resolution the LocaleProvider's `t()` performs, so this tests what users see.
 *  (The 30 core languages live in STRINGS; ja/zh/ko/vi and the newer keys live in EXTRA.) */
const translate = (code: string, key: string): string =>
  STRINGS[code]?.[key] ?? EXTRA[code]?.[key] ?? STRINGS.en[key] ?? EXTRA.en[key] ?? key;

// End-to-end contract for EVERY shipped language, not just a sample: a visitor asking for it
// (by cookie, by Accept-Language, or by landing on /<lang>/) must reach that language, and the
// UI must actually render IN it. English is the floor everywhere.

const CODES = LOCALES.map((l) => l.code);
const NON_EN = CODES.filter((c) => c !== "en" && c !== "en-US");
/** A few keys that exist for every language and are visible in the app shell. */
const SAMPLE_KEYS = ["nav.overview", "nav.map"];

describe(`all ${CODES.length} shipped locales`, () => {
  it("ships more than the core languages (guards against a silently shrunk list)", () => {
    expect(CODES.length).toBeGreaterThanOrEqual(35);
    expect(new Set(CODES).size).toBe(CODES.length); // no duplicates
  });

  it.each(CODES)("%s — the routing layer resolves it to itself", (code) => {
    // Cookie value and Accept-Language tag both have to map back to the same locale.
    expect(resolveLocale(code)).toBe(code);
    expect(pickFromAcceptLanguage(code)).toBe(code);
    // …and case must not matter (a cookie written by hand, a browser sending "DE").
    expect(resolveLocale(code.toUpperCase())).toBe(code);
  });

  it.each(CODES)("%s — a /%s URL prefix wins over every other signal", (code) => {
    // Even with a conflicting saved choice and browser language, the URL decides.
    expect(resolveInitialLocale({ seg: code, saved: "ru", nav: "ja-JP" })).toBe(code);
  });

  it.each(CODES)("%s — resolves the shared UI keys to real text", (code) => {
    for (const key of SAMPLE_KEYS) {
      const text = translate(code, key);
      expect(typeof text, `${code}.${key} missing`).toBe("string");
      expect(text.trim(), `${code}.${key} empty`).not.toBe("");
      expect(text, `${code}.${key} fell through to the raw key`).not.toBe(key);
    }
  });

  it.each(NON_EN)("%s — actually renders translated text, not the English fallback", (code) => {
    // A language could be registered but never translated — then t() silently returns the
    // English string. Requiring a difference is what proves the UI really switches language.
    const differing = SAMPLE_KEYS.filter((k) => translate(code, k) !== translate("en", k));
    expect(differing.length, `${code} reuses the English text for ${SAMPLE_KEYS.join(", ")}`)
      .toBeGreaterThan(0);
  });

  it("marks exactly the right-to-left languages", () => {
    const rtl = CODES.filter(isRtlLang);
    expect(rtl.sort()).toEqual(["ar", "fa"]);
  });

  it("falls back to English for anything not shipped", () => {
    for (const junk of ["xx", "klingon", "de_AT", "", "*", "zz-ZZ"]) {
      expect(resolveLocale(junk)).toBeNull();
      expect(resolveInitialLocale({ seg: junk, saved: null, nav: null })).toBe("en");
    }
  });
});
