import { describe, it, expect } from "vitest";
import { resolveInitialLocale } from "./i18n";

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

  it("treats the unprefixed default (no /en/ route) as not-a-lang and falls through", () => {
    // 'en' is not in SEO_LANGS (en pages are unprefixed) → saved/browser decide.
    expect(resolveInitialLocale({ seg: "en", saved: "de", nav: "fr-FR" })).toBe("de");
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
});
