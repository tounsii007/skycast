import { describe, it, expect } from "vitest";
import { AIRPORT_HUB_EN, AIRPORT_HUB_LOCALES, airportHubStr, hasAirportHubLocale } from "./airport-hub-locales";
import { SEO_LANGS } from "./i18n-seo";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

/**
 * The hub carries a native title and description in every SEO language, or its /<lang> twin is
 * not advertised in hreflang and consolidates onto the English URL. Same contract as the
 * per-airport pages next door (airport-locales.coverage.test.ts) — asserted separately because
 * this copy is hand-authored and that copy is generated.
 */
const KEYS = Object.keys(AIRPORT_HUB_EN);
/** The hub itself names no place; the per-country page names exactly one, via {country}. */
const HUB_KEYS = KEYS.filter((k) => k.startsWith("hub"));
const COUNTRY_KEYS = KEYS.filter((k) => k.startsWith("country"));

describe("airport hub locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = AIRPORT_HUB_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("no language silently reuses the English string", () => {
    // A copy-paste of the English line is the failure mode a presence check cannot see.
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) {
        expect(AIRPORT_HUB_LOCALES[lang]![k], `${lang}.${k} is still English`).not.toBe(AIRPORT_HUB_EN[k]);
      }
    }
  });

  // VFR bleibt woertlich — es ist eine ICAO-Abkuerzung und kein Wort, das man uebersetzt.
  //
  // METAR stand hier bis zum 19.09.2026 in derselben Zeile und wird jetzt UMGEKEHRT geprueft:
  // Titel und Beschreibung duerfen es nicht mehr tragen. Es ist eine amtliche BEOBACHTUNG, und
  // diese Seiten rechnen ein Modell — die Fussnote sagte das immer („kein offizielles
  // METAR/TAF"), die Ueberschrift darueber versprach das Gegenteil. Die Pruefung, dass der
  // Einleitungstext das Wort weiterhin fuehrt (dort erklaert es die METAR-artige Codezeile),
  // steht in airport-hub-copy.coverage.test.ts.
  it("keeps VFR verbatim — an ICAO standard, not a word — and promises no METAR", () => {
    for (const lang of SEO_LANGS) {
      for (const k of ["hubMetaDesc", "countryMetaDesc"]) {
        expect(AIRPORT_HUB_LOCALES[lang]![k], `${lang}.${k} lost VFR`).toContain("VFR");
        expect(AIRPORT_HUB_LOCALES[lang]![k], `${lang}.${k} verspricht METAR`).not.toContain("METAR");
      }
      expect(AIRPORT_HUB_LOCALES[lang]!.hubMetaTitle, `${lang} verspricht METAR`).not.toContain("METAR");
    }
  });

  it("fits the SERP row in every language", () => {
    // The per-country strings are measured with a long real country name substituted, because that
    // is what actually ships — the template alone would pass and the page would not.
    const LONG = "United Arab Emirates";
    for (const lang of ["en", ...SEO_LANGS]) {
      const t = airportHubStr(lang, "hubMetaTitle");
      expect(titleWidth(t), `${lang} title (${t})`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(airportHubStr(lang, "hubMetaDesc").length, `${lang} description`).toBeLessThanOrEqual(160);
      const ct = airportHubStr(lang, "countryMetaTitle", { country: LONG });
      expect(titleWidth(ct), `${lang} country title (${ct})`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(airportHubStr(lang, "countryMetaDesc", { country: LONG }).length, `${lang} country description`).toBeLessThanOrEqual(160);
    }
  });

  it("the hub carries no placeholder — it names no single airport or country", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      for (const k of HUB_KEYS) expect(airportHubStr(lang, k), `${lang}.${k}`).not.toMatch(/\{[a-zA-Z]+\}/);
    }
  });

  it("the per-country copy keeps its {country} placeholder in every language", () => {
    // A translation that drops the placeholder produces a page whose title is the same in every
    // country — the exact duplicate-title failure the per-country split exists to avoid.
    for (const lang of ["en", ...SEO_LANGS]) {
      // Read WITHOUT vars, so the raw template is what is inspected.
      for (const k of COUNTRY_KEYS) expect(airportHubStr(lang, k), `${lang}.${k}`).toContain("{country}");
    }
  });

  it("falls back to English for an unknown language, and gates hreflang honestly", () => {
    expect(airportHubStr("xx", "hubMetaTitle")).toBe(AIRPORT_HUB_EN.hubMetaTitle);
    expect(hasAirportHubLocale("de")).toBe(true);
    expect(hasAirportHubLocale("en")).toBe(false);
    expect(hasAirportHubLocale("xx")).toBe(false);
  });
});
