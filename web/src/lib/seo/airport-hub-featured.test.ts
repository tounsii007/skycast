import { describe, it, expect } from "vitest";
import { featuredAirports, featuredCodes, FEATURED_LANGS } from "./airport-hub-featured";
import { airportByIata, isIndexableAirport } from "./airports";
import { SEO_LANGS } from "./i18n-seo";

/**
 * Die kuratierte Reihe ist committete Datenkenntnis — und committete Daten, die niemand
 * nachrechnet, driften. Zwei Fragen stellt dieser Test: steht der Code noch im Datensatz, und
 * ist die Seite dahinter überhaupt indexierbar (seit 16.09.2026 antworten kleine Felder
 * noindex). Ein Code, der beides verfehlt, fällt zur Laufzeit still heraus — der Test macht
 * ihn sichtbar, statt die Liste heimlich aus der Weltreihe auffüllen zu lassen.
 */
describe("featured airports per language", () => {
  it("every language fills its tile row", () => {
    for (const lang of ["en", ...SEO_LANGS] as const) {
      expect(featuredAirports(lang).length, `${lang}`).toBe(6);
    }
  });

  it("every curated code exists and is indexable", () => {
    const dead: string[] = [];
    for (const lang of FEATURED_LANGS) {
      for (const iata of featuredCodes(lang)) {
        const a = airportByIata(iata.toLowerCase());
        if (!a || !isIndexableAirport(a)) dead.push(`${lang}:${iata}`);
      }
    }
    expect(dead, "curated codes missing from the dataset or noindex").toEqual([]);
  });

  it("no language repeats an airport in its own row", () => {
    for (const lang of ["en", ...SEO_LANGS] as const) {
      const codes = featuredAirports(lang).map((a) => a.iata);
      expect(new Set(codes).size, `${lang}`).toBe(codes.length);
    }
  });
});
