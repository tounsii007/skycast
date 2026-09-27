/**
 * Die Kachel "Modelluebereinstimmung" zeigt seit dem 27.09.2026 eine ETIKETTFORM
 * ("Modelluebereinstimmung: 1/5") statt des Satzes "{n} of {m} models agree on the
 * direction". Grund: bei n = 1 ist der Satz in jeder Sprache mit Numerus-Kongruenz falsch
 * — englisch "agrees", deutsch "stimmt" statt "stimmen", griechisch "συμφωνεί" —, und
 * n = 1 IST erreichbar.
 *
 * Dieser Test haelt die zwei Zusagen fest, auf denen die Loesung steht:
 *   1. n = 1 ist wirklich erreichbar, die Prosa also wirklich falsch gewesen.
 *   2. Das Substantiv, das den Satz ersetzt, gibt es in JEDER Seitensprache — sonst faellt
 *      die Kachel still auf Englisch zurueck, und das waere der schlechtere Fehler.
 */
import { describe, expect, it } from "vitest";
import { forecastConfidenceCopy } from "@/lib/weather/forecast-confidence-copy";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

describe("Modelluebereinstimmung", () => {
  it("n = 1 ist erreichbar — deshalb durfte dort kein Satz mit Numerus stehen", () => {
    // Nachbau von climate-change-projection.ts:327: `agreement` ist der Anteil der Modelle,
    // deren Delta das Vorzeichen des MITTELWERTS teilt. Ein Ausreisser kippt das Mittel.
    const sign = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);
    const deltas = [10, -1, -1, -1, -1];
    const mittel = deltas.reduce((a, b) => a + b, 0) / deltas.length;
    const agreement = deltas.filter((x) => sign(x) === sign(mittel)).length / deltas.length;
    const nModels = deltas.length;
    expect(mittel).toBeGreaterThan(0);
    expect(Math.round(agreement * nModels)).toBe(1);
  });

  it("das Substantiv steht in jeder Seitensprache bereit", () => {
    const fehlt: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      const copy = forecastConfidenceCopy(lang);
      if (!copy?.agreement?.trim()) fehlt.push(lang);
    }
    expect(fehlt.join(" "), "ohne diese Sprachen faellt die Kachel still auf Englisch").toBe("");
  });

  it("kein Sprachwert des Substantivs traegt einen Platzhalter", () => {
    // Die Etikettform setzt die Zahlen selbst dahinter; ein "{n}" im Substantiv wuerde roh
    // auf der Seite landen.
    const schlecht: string[] = [];
    for (const lang of ["en", ...SEO_LANGS]) {
      const wert = forecastConfidenceCopy(lang)?.agreement ?? "";
      if (/\{\w+\}/.test(wert)) schlecht.push(`${lang}: ${wert}`);
    }
    expect(schlecht.join(" | ")).toBe("");
  });
});
