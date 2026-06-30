import { describe, it, expect } from "vitest";
import { seoUrlForLang, localeUrlForLang, localePath, stripLocale, SEO_FAMILIES } from "./seo-url";
import { resolveInitialLocale } from "./i18n";
import { SEO_LANGS } from "./seo/i18n-seo";

describe("localeUrlForLang (picker target for EVERY view)", () => {
  it("prefixes in-app views with the language, including English", () => {
    expect(localeUrlForLang("/climate", "de")).toBe("/de/climate");
    expect(localeUrlForLang("/de/climate", "fr")).toBe("/fr/climate");
    expect(localeUrlForLang("/de/climate", "en")).toBe("/en/climate"); // en IS prefixed for app views
    expect(localeUrlForLang("/ja/map", "ko")).toBe("/ko/map");
    expect(localeUrlForLang("/", "de")).toBe("/de");
    expect(localeUrlForLang("/en", "ja")).toBe("/ja");
  });

  it("keeps the SEO scheme: EN un-prefixed, an SEO lang prefixed", () => {
    expect(localeUrlForLang("/weather/germany/berlin", "de")).toBe("/de/weather/germany/berlin");
    expect(localeUrlForLang("/de/weather/germany/berlin", "en")).toBe("/weather/germany/berlin");
    expect(localeUrlForLang("/de/weather/germany/berlin", "ja")).toBe("/ja/weather/germany/berlin");
  });

  it("round-trips: the switched URL resolves back to the chosen language", () => {
    for (const lang of ["de", "fr", "ja", "zh", "ko", "vi", "en"]) {
      const url = localeUrlForLang("/climate", lang);
      expect(resolveInitialLocale({ seg: url.split("/")[1] ?? "", saved: null, nav: "en-GB" })).toBe(lang);
    }
  });
});

describe("localePath / stripLocale (internal nav links)", () => {
  it("prefixes app-view hrefs with the active code, leaves the rest alone", () => {
    expect(localePath("/", "de")).toBe("/de");
    expect(localePath("/map", "de")).toBe("/de/map");
    expect(localePath("/travel", "ja")).toBe("/ja/travel");
    expect(localePath("/de/map", "de")).toBe("/de/map"); // already prefixed
    expect(localePath("/weather/germany/berlin", "de")).toBe("/weather/germany/berlin"); // SEO scheme
    expect(localePath("https://x.com", "de")).toBe("https://x.com"); // external
  });

  it("stripLocale removes a leading locale prefix only", () => {
    expect(stripLocale("/de/map")).toBe("/map");
    expect(stripLocale("/ja")).toBe("/");
    expect(stripLocale("/map")).toBe("/map");
    expect(stripLocale("/weather/x")).toBe("/weather/x");
  });
});

// The "language stays after you change it and navigate" guarantee, at the logic
// level: composing seoUrlForLang (what the picker navigates to) with
// resolveInitialLocale (what the next page resolves on open) must round-trip the
// chosen language. Complements the live navigation smoke (locale=fr across views).
const segOf = (url: string) => url.split("/")[1] ?? "";

describe("language persists across navigation (seoUrlForLang ∘ resolveInitialLocale)", () => {
  it("picking a language on an EN SEO page yields a URL that re-opens in that same language", () => {
    for (const family of SEO_FAMILIES) {
      const enPath = `${family}sample-slug`;
      for (const lang of SEO_LANGS) {
        const url = seoUrlForLang(enPath, lang);
        expect(url).toBe(`/${lang}${enPath}`);
        // Opening the produced URL: its first segment is the lang → resolves back to it.
        expect(resolveInitialLocale({ seg: segOf(url!), saved: null, nav: "en-US" })).toBe(lang);
      }
    }
  });

  it("switching back to English yields an un-prefixed URL that re-opens as English via the saved choice", () => {
    for (const family of SEO_FAMILIES) {
      const dePath = `/de${family}sample`;
      const url = seoUrlForLang(dePath, "en");
      expect(url).toBe(`${family}sample`); // prefix stripped
      // First segment is the family word (not a lang) → falls through to saved='en'.
      expect(resolveInitialLocale({ seg: segOf(url!), saved: "en", nav: "de-DE" })).toBe("en");
    }
  });

  it("switching directly between two non-English languages swaps the prefix (no stale language)", () => {
    const url = seoUrlForLang("/de/weather/berlin", "fr");
    expect(url).toBe("/fr/weather/berlin");
    // The URL segment wins over a stale saved 'de' → the just-chosen fr is honoured.
    expect(resolveInitialLocale({ seg: segOf(url!), saved: "de", nav: "de-DE" })).toBe("fr");
  });

  it("a chosen language carries across DIFFERENT view families (URL segment beats browser/geo)", () => {
    // User picked fr; whatever family they navigate to, the /fr-prefixed URL opens in fr,
    // even when the browser language AND stored country would both suggest German.
    for (const family of SEO_FAMILIES) {
      const url = `/fr${family}item`;
      expect(resolveInitialLocale({ seg: segOf(url), saved: null, nav: "de-DE", countryCode: "DE" })).toBe("fr");
      expect(seoUrlForLang(url, "fr")).toBe(url); // idempotent: staying in fr keeps the same URL
    }
  });
});

// Mirrors the live "_nav_langswitch" e2e (open in de → switch to fr mid-session →
// fr carries across /pro /map /travel /history) at the logic level: on app-shell
// routes (first segment is a VIEW name, not a locale) the saved choice the picker
// persisted wins over the browser language + stored country.
describe("app-shell language switch persists across navigation", () => {
  it("honours a mid-session switch on every following app-shell view (saved beats browser/geo)", () => {
    const saved = "fr"; // user switched de → fr
    for (const seg of ["pro", "map", "travel", "history", "cities", "outlook"]) {
      expect(resolveInitialLocale({ seg, saved, nav: "de-DE", countryCode: "DE" })).toBe("fr");
    }
  });
});
