import { describe, it, expect } from "vitest";
import { LAPSE_C_PER_KM } from "./mountain-bands";
import { LAPSE_RATE_C_PER_KM } from "./summit-context";
import { EN_PAGE_STRINGS } from "./i18n-seo-pages";
import { TRANSLATION_LANGS } from "./i18n-seo";
import { ps } from "./i18n-seo-pages";

// WAECHTER: die Konstante und der SATZ, der sie nennt, muessen dieselbe Zahl tragen.
//
// Der Regions-Hub rechnete seine Hoehenspanne mit 6,0 Grad je Kilometer, waehrend die
// FAQ-Antwort darueber "etwa 6,5 Grad je 1.000 m Aufstieg" sagt und der angehaengte Satz sich
// ausdruecklich darauf beruft ("nach dieser Regel allein"). Gemessen am 04.10.2026 fehlten
// dadurch ein bis vier Grad - Schweiz 17 statt 18, Asien 51 statt 55 - und zwar in derselben
// Antwort, die die Regel nennt, und als FAQPage-Markup in den strukturierten Daten.
//
// Eine Zahl in einer Konstante und dieselbe Zahl in 34 uebersetzten Saetzen koennen nur
// auseinanderlaufen, wenn niemand sie zusammenbindet. Das tut dieser Test: aendert jemand die
// Konstante, verlangt er die Saetze dazu.

/** Die Zahl, wie der Fliesstext sie schreibt — mit Punkt, wie im Englischen. */
const AS_TEXT = String(LAPSE_C_PER_KM);

describe("Lapse Rate: EINE Zahl, und der Satz kennt sie", () => {
  it("hat genau eine Quelle", () => {
    expect(LAPSE_RATE_C_PER_KM).toBe(LAPSE_C_PER_KM);
    // Die Lehrbuchzahl der feuchtadiabatischen Atmosphaere. Nicht beliebig: der
    // trockenadiabatische Gradient (9,8) ist die Obergrenze, und unter 5 waere es keine
    // Standardatmosphaere mehr.
    expect(LAPSE_C_PER_KM).toBeGreaterThan(5);
    expect(LAPSE_C_PER_KM).toBeLessThan(7);
  });

  it("die englische FAQ-Antwort nennt genau diese Zahl", () => {
    const a = EN_PAGE_STRINGS["rhub.mountain.faqA2"];
    expect(a, "rhub.mountain.faqA2 fehlt").toBeTruthy();
    expect(a, `nennt nicht ${AS_TEXT}`).toContain(AS_TEXT);
  });

  it("und jede uebersetzte Fassung auch", () => {
    // In allen Sprachen steht die Zahl in Ziffern — auch in den Sprachen mit Dezimalkomma
    // schreibt der Satz sie als Ziffernfolge, nur mit anderem Trennzeichen. Geprueft wird
    // deshalb auf beide Schreibweisen.
    const dot = AS_TEXT;
    const comma = AS_TEXT.replace(".", ",");
    const missing: string[] = [];
    for (const lang of ["en", ...TRANSLATION_LANGS] as const) {
      const a = ps(lang, "rhub.mountain.faqA2");
      if (!a.includes(dot) && !a.includes(comma)) missing.push(lang);
    }
    expect(missing, `diese Sprachen nennen ${dot} nicht`).toEqual([]);
  });

  it("die Pruefung ist nicht blind", () => {
    // Eine andere Zahl darf NICHT in der Antwort stehen, sonst wuerde der Test auch bei einer
    // Abweichung gruen bleiben.
    expect(EN_PAGE_STRINGS["rhub.mountain.faqA2"]).not.toContain("7.5");
    expect(TRANSLATION_LANGS.length).toBeGreaterThan(30);
  });
});
