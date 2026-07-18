import { describe, it, expect } from "vitest";
import { seoUrlForLang } from "./seo-url";

// The "change language in one view, keep it after navigating" contract: on a
// server-rendered SEO route the picker must produce the equivalent URL in the new
// language; on the client app-shell it returns null (the caller just flips the locale).
describe("seoUrlForLang", () => {
  it("adds the lang prefix when switching an EN SEO page to another language", () => {
    expect(seoUrlForLang("/weather/germany/marburg", "de")).toBe("/de/weather/germany/marburg");
    expect(seoUrlForLang("/country/japan", "fr")).toBe("/fr/country/japan");
  });

  it("swaps an existing prefix when switching between two languages", () => {
    expect(seoUrlForLang("/de/weather/germany/marburg", "fr")).toBe("/fr/weather/germany/marburg");
    expect(seoUrlForLang("/fr/country/japan", "es")).toBe("/es/country/japan");
  });

  it("strips the prefix when switching back to English (EN is un-prefixed)", () => {
    expect(seoUrlForLang("/de/weather/germany/marburg", "en")).toBe("/weather/germany/marburg");
    expect(seoUrlForLang("/es/air-quality/spain/madrid", "en")).toBe("/air-quality/spain/madrid");
  });

  it("covers every localizable SEO family", () => {
    expect(seoUrlForLang("/best-weather/germany", "de")).toBe("/de/best-weather/germany");
    expect(seoUrlForLang("/pollen/germany/berlin", "pl")).toBe("/pl/pollen/germany/berlin");
  });

  it("returns null for the app shell so the picker only flips the client locale (no nav)", () => {
    expect(seoUrlForLang("/", "de")).toBeNull();
    expect(seoUrlForLang("/map", "de")).toBeNull();
    expect(seoUrlForLang("/travel", "fr")).toBeNull();
    expect(seoUrlForLang("/pro", "es")).toBeNull();
  });

  it("returns null for client-localized pages like /compare (no server lang prefix)", () => {
    expect(seoUrlForLang("/weather-compare/london-vs-paris", "de")).toBeNull();
  });

  it("falls back to the un-prefixed EN route for an unsupported target language", () => {
    // 'zz' is not an SEO lang → no /zz/ route exists → serve the EN page.
    expect(seoUrlForLang("/de/weather/germany/marburg", "zz")).toBe("/weather/germany/marburg");
  });
});
