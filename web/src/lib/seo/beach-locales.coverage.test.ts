import { describe, expect, it } from "vitest";
import { BEACH_KEYS_EN, beachStrings, hasBeachLocale } from "./beach-i18n";
import { EXTRA_LOCALES } from "./beach-locales";
import { SEO_LANGS } from "./i18n-seo";

/**
 * Warum es diesen Waechter gibt.
 *
 * `beachStrings` faellt bei einem fehlenden Schluessel still auf Englisch zurueck
 * (`M[key] ?? EN[key] ?? key`). Das ist der richtige Schutz gegen eine leere Seite — und
 * gleichzeitig die perfekte Tarnung fuer ein Sprachleck.
 *
 * Am 03.10.2026 gemessen: die vier Wasserkomfort-Woerter (`sea.cold` … `sea.warm`) standen nur
 * in en und de. Auf /fr/beach-weather/tulum, /ja/…, /ar/… und /es/… stand mitten in der Seite
 * das englische „Warm" — in 32 Sprachen auf bis zu 2.405 Strandseiten, seit die Woerter
 * eingefuehrt wurden. Nichts war rot, nichts war leer; der Fallback hat gehalten und genau
 * deshalb hat es niemand gesehen.
 *
 * Geprueft wird gegen den ENGLISCHEN Satz (BEACH_KEYS_EN), nicht gegen die Vereinigung der
 * Uebersetzungen: eine Erwartung, die sich aus den Uebersetzungen selbst zusammensucht, kann
 * genau den Fall nicht sehen, den sie finden soll.
 */
describe("beach-locales deckt den englischen Schluesselsatz ab", () => {
  it("kennt den Kernsatz, auf den die Ansicht zugreift", () => {
    expect(BEACH_KEYS_EN.length).toBeGreaterThan(50);
    for (const k of ["sea.cold", "sea.bracing", "sea.pleasant", "sea.warm", "verdict.excellent", "verdict.poor", "limiting", "scoreName", "todayLabel"]) {
      expect(BEACH_KEYS_EN).toContain(k);
    }
  });

  it("loest jeden Schluessel in JEDER Sprache aus der eigenen Tabelle auf — nie ueber den en-Fallback", () => {
    const holes: string[] = [];
    for (const [lang, row] of Object.entries(EXTRA_LOCALES)) {
      for (const k of BEACH_KEYS_EN) {
        if (!Object.prototype.hasOwnProperty.call(row, k)) holes.push(`${lang}:${k}`);
      }
    }
    expect(holes, `Diese Schluessel fallen auf Englisch zurueck:\n${holes.join("\n")}`).toEqual([]);
  });

  it("deckt jede SEO-Sprache ab, fuer die hreflang eine Strandseite verspricht", () => {
    expect(SEO_LANGS.filter((l) => !hasBeachLocale(l))).toEqual([]);
  });

  it("laesst keinen Wert leer", () => {
    const empty: string[] = [];
    for (const [lang, row] of Object.entries(EXTRA_LOCALES)) {
      for (const [k, v] of Object.entries(row)) if (!v || !v.trim()) empty.push(`${lang}:${k}`);
    }
    expect(empty).toEqual([]);
  });

  it("behaelt den {part}-Platzhalter in jedem Bremsklotz-Satz", () => {
    // Ohne ihn stuende dort ein Satz, der nichts nennt.
    const broken: string[] = [];
    for (const [lang, row] of Object.entries(EXTRA_LOCALES)) {
      if (row.limiting && !row.limiting.includes("{part}")) broken.push(lang);
    }
    expect(broken).toEqual([]);
    expect(beachStrings("en")("limiting", { part: "Sunshine" })).toContain("Sunshine");
  });

  it("haelt die Bandwoerter kurz genug fuer eine Pille", () => {
    // Das Urteilswort steht neben einer zweistelligen Zahl im Kopfbereich. Die laengste
    // ausgelieferte Form ist das russische „Удовлетворительно" (20 Zeichen) — alles darueber
    // waere neu und wuerde den Kopf umbrechen.
    for (const [lang, row] of Object.entries(EXTRA_LOCALES)) {
      for (const k of ["verdict.excellent", "verdict.great", "verdict.good", "verdict.fair", "verdict.poor"] as const) {
        expect(row[k].length, `${lang}:${k} = ${row[k]}`).toBeLessThanOrEqual(24);
      }
    }
  });
});
