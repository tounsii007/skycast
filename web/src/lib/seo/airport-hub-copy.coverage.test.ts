import { describe, it, expect } from "vitest";
import { AIRPORT_HUB_COPY_EN, AIRPORT_HUB_COPY, airportHubCopy } from "./airport-hub-copy";
import { SEO_LANGS, type PageLang } from "./i18n-seo";
import { airportHubStr } from "./airport-hub-locales";

/**
 * Derselbe Vertrag wie nebenan in airport-hub-locales.coverage.test.ts, nur fuer die PROSA des
 * Hubs. Der Grund, warum das ein eigener Waechter ist: die Beschreibung des Hubs wird vom
 * SERP-Budget gemessen (160 Zeichen), diese Absaetze nicht — sie muessen im Gegenteil LANG
 * sein. Ein gemeinsamer Test haette beide Regeln auf beide Tabellen angewandt.
 */
const KEYS = Object.keys(AIRPORT_HUB_COPY_EN);

describe("airport hub prose coverage", () => {
  it("every SEO language carries the full key set", () => {
    for (const lang of SEO_LANGS) {
      const d = AIRPORT_HUB_COPY[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("no language silently reuses the English paragraph", () => {
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) {
        expect(AIRPORT_HUB_COPY[lang]![k], `${lang}.${k} is still English`).not.toBe(AIRPORT_HUB_COPY_EN[k]);
      }
    }
  });

  it("keeps the ICAO acronyms verbatim — they are standards, not words", () => {
    for (const lang of SEO_LANGS) {
      expect(AIRPORT_HUB_COPY[lang]!.intro2, `${lang}.intro2 lost VFR`).toContain("VFR");
      expect(AIRPORT_HUB_COPY[lang]!.intro2, `${lang}.intro2 lost METAR`).toContain("METAR");
      expect(AIRPORT_HUB_COPY[lang]!.faqCeilA, `${lang}.faqCeilA lost MVFR`).toContain("MVFR");
    }
  });

  // Der TITEL darf METAR nicht versprechen — der Fliesstext darf es nennen.
  //
  // Bis zum 19.09.2026 stand ueber der Seite „Flughafenwetter – Flugkategorie & METAR", und
  // vier Absaetze darunter die Fussnote „… geschaetzt – kein offizielles METAR/TAF". Beide
  // Saetze waren fuer sich genommen gewollt; zusammen auf einem Bildschirm war es ein
  // Versprechen und sein Widerruf. Ein METAR ist eine amtliche BEOBACHTUNG, diese Seite rechnet
  // ein Modell — was sie zeigt, sind Flugkategorie, Sicht und Wind, und das steht jetzt da.
  //
  // Die Einleitung (intro2) behaelt das Wort ausdruecklich: sie sagt „METAR-artige Codezeile"
  // und nennt die Luftfahrtbehoerde als verbindliche Quelle. Das ist keine Ausnahme von der
  // Regel, sondern ihr Zweck — der Test darueber haelt genau das fest.
  it("verspricht kein METAR mehr in Titel und Ueberschrift", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      for (const k of ["hubMetaTitle", "hubMetaDesc", "countryMetaTitle", "countryMetaDesc"]) {
        const v = airportHubStr(lang as PageLang, k, { country: "X" });
        expect(v, `${lang}.${k} verspricht METAR`).not.toContain("METAR");
        expect(v.length, `${lang}.${k} ist leer`).toBeGreaterThan(10);
      }
      // Gegenprobe: das Versprechen ist nicht ueberall geloescht, sondern an der richtigen
      // Stelle geblieben. Ohne diese Zeile wuerde der Test auch dann gruen bleiben, wenn
      // jemand METAR aus der ganzen Datei entfernte.
      expect(airportHubCopy(lang, "intro2"), `${lang}.intro2 ohne METAR`).toContain("METAR");
    }
  });

  it("the directory note keeps both counters — a hub that names no number is the page we replaced", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      const raw = airportHubCopy(lang, "directoryNote");
      expect(raw, `${lang} lost {airports}`).toContain("{airports}");
      expect(raw, `${lang} lost {countries}`).toContain("{countries}");
    }
    // …and interpolation actually replaces them, in every language.
    for (const lang of ["en", ...SEO_LANGS]) {
      const out = airportHubCopy(lang, "directoryNote", { airports: "8.606", countries: "238" });
      expect(out, `${lang} left a placeholder`).not.toMatch(/\{[a-zA-Z]+\}/);
      expect(out).toContain("8.606");
    }
  });

  it("the intro paragraphs say something — this page had 78 words in total on 18.09.2026", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      // CJK has no spaces, so characters are the honest measure there; the point of the gate is
      // that no language ships a one-line stub where the others carry a paragraph.
      for (const k of ["intro1", "intro2", "faqCeilA", "faqXwindA"]) {
        expect(airportHubCopy(lang, k).length, `${lang}.${k} too short`).toBeGreaterThanOrEqual(110);
      }
    }
  });

  it("falls back to English for an unknown language", () => {
    expect(airportHubCopy("xx", "intro1")).toBe(AIRPORT_HUB_COPY_EN.intro1);
    expect(airportHubCopy("de", "popularTitle")).toBe("Meistgesuchte Flughäfen");
  });
});
