import { describe, it, expect } from "vitest";
import { resolveInitialLocale, localeForCountry } from "./i18n";

// The language a visitor sees on FIRST open, per the documented priority:
// localized URL prefix > saved choice > browser language > English.
describe("resolveInitialLocale (language on open)", () => {
  it("uses the localized SEO route prefix as the source of truth", () => {
    expect(resolveInitialLocale({ seg: "de" })).toBe("de");
    expect(resolveInitialLocale({ seg: "fr" })).toBe("fr");
  });

  it("lets the URL prefix override a different saved choice AND browser language", () => {
    expect(resolveInitialLocale({ seg: "fr", saved: "de", nav: "en-US" })).toBe("fr");
  });

  it("treats ANY supported locale prefix (incl. /en/ and CJK) as the source of truth", () => {
    // The routing proxy now language-prefixes every in-app view (/en/climate,
    // /ja/map), so a supported locale in the first segment wins over saved/browser.
    expect(resolveInitialLocale({ seg: "en", saved: "de", nav: "fr-FR" })).toBe("en");
    expect(resolveInitialLocale({ seg: "ja", saved: "de", nav: "fr-FR" })).toBe("ja");
    // A non-locale first segment (an un-prefixed SEO route) still falls through to saved.
    expect(resolveInitialLocale({ seg: "weather", saved: "es", nav: "fr-FR" })).toBe("es");
  });

  it("uses the saved choice when there is no localized URL prefix", () => {
    expect(resolveInitialLocale({ seg: "weather", saved: "it", nav: "en-US" })).toBe("it");
    expect(resolveInitialLocale({ seg: "", saved: "pt", nav: "de-DE" })).toBe("pt");
  });

  it("ignores an unsupported saved value and falls back to the browser language", () => {
    expect(resolveInitialLocale({ seg: "", saved: "zz", nav: "fr-FR" })).toBe("fr");
  });

  it("uses the browser primary subtag when supported (region stripped, lowercased)", () => {
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "fr-FR" })).toBe("fr");
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "PT-br" })).toBe("pt");
  });

  it("falls back to English for an unsupported browser language", () => {
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "zu-ZA" })).toBe("en");
  });

  it("falls back to English when there is no signal at all", () => {
    expect(resolveInitialLocale({})).toBe("en");
    expect(resolveInitialLocale({ seg: "", saved: null, nav: null })).toBe("en");
  });

  it("uses the saved-location country as a geo fallback when the browser language is unsupported", () => {
    // Browser is Thai (unsupported) but the saved place is in France → open in French.
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "th-TH", countryCode: "FR" })).toBe("fr");
    expect(resolveInitialLocale({ seg: "", saved: null, nav: null, countryCode: "BR" })).toBe("pt");
  });

  it("does NOT let geo override a saved choice or a supported browser language", () => {
    expect(resolveInitialLocale({ saved: "de", countryCode: "FR" })).toBe("de"); // saved wins
    expect(resolveInitialLocale({ nav: "es-ES", countryCode: "FR" })).toBe("es"); // browser wins
  });

  it("falls back to English when the country is unmapped", () => {
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "th-TH", countryCode: "TH" })).toBe("en");
  });
});

describe("localeForCountry (geo → language)", () => {
  it("maps countries to their primary supported locale (case-insensitive)", () => {
    expect(localeForCountry("FR")).toBe("fr");
    expect(localeForCountry("at")).toBe("de"); // Austria → German
    expect(localeForCountry("MX")).toBe("es");
    expect(localeForCountry("BR")).toBe("pt");
    expect(localeForCountry("UA")).toBe("uk");
    expect(localeForCountry("AD")).toBe("ca"); // Andorra → Catalan
    expect(localeForCountry("EG")).toBe("ar");
  });

  it("returns null for English-default / unmapped / empty countries", () => {
    expect(localeForCountry("US")).toBeNull();
    expect(localeForCountry("GB")).toBeNull();
    expect(localeForCountry("TH")).toBeNull();
    expect(localeForCountry("")).toBeNull();
    expect(localeForCountry(null)).toBeNull();
    expect(localeForCountry(undefined)).toBeNull();
  });
});
