import { describe, it, expect } from "vitest";
import { ps } from "./i18n-seo-pages";
import { type PageLang } from "./i18n-seo";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { AIR_WORLD_POOL } from "@/lib/air-world-pool";
import { COUNTRIES_STATIC } from "./countries-static";

/**
 * ── Titel in Apposition: nl + es (v1.35.17), fr + de (v1.35.18) ────────────────────────────────
 *
 * Diese acht Vorlagen setzten den Ortsnamen ans ENDE, hinter einen langen Vorlauf. Der Clamp kann
 * dort nur den Schwanz nehmen, und der Vorlauf blieb — nl `confidence` lief fuer **59 %** der
 * echten Orte ueber, es `outdoor` fuer **52 %**. Umgebaut in die Apposition, die die Hausregel fuer
 * neue Vorlagen empfiehlt: der Name zuerst, dann ein Gedankenstrich, dann die Schlagwoerter als
 * Liste. Das gibt dem Clamp eine Schnittstelle an jeder Listengrenze UND setzt den Namen in den
 * Nominativ, wo ihn keine Praeposition beugen will.
 *
 * Gemessen ueber den echten Korpus (2.664 Ortsnamen, 248 Laender):
 *
 *   nl   1.680 zu lange Titel  ->  98   (-94,2 %)   schlimmste Vorlage 59,4 %  ->  1,6 %
 *   es   2.571                 -> 180   (-93,0 %)   schlimmste Vorlage 52,0 %  ->  2,3 %
 *
 * Die 278, die bleiben, gehen fast alle auf EINEN pathologischen Namen zurueck —
 * "Fernando de Noronha (Baía do Sancho)", 36 Einheiten. Dafuer die Copy von zwoelf weiteren
 * Vorlagen umzuschreiben waere Laerm; Googles Ellipse traegt diesen Rest.
 *
 * ── Was hier auf meinem Urteil ruht, und das ist der Punkt ─────────────────────────────────────
 *
 * Der Nutzer hat fuer nl und es ausdruecklich darauf verzichtet, zwei Muttersprachler dazwischen zu
 * schalten ([[native-review-two-gate]] gilt weiter fuer alle anderen Sprachen). Nicht abgesichert
 * sind daher: die Klein-/Grossschreibung nach dem Gedankenstrich (Satzschreibung gewaehlt, weil
 * beide Sprachen sie fuer Gattungsnamen verlangen — KEINE der beiden hatte bis dahin ueberhaupt
 * eine Apposition, es gab also kein Hausvorbild), und ob die verkuerzten Wendungen natuerlich
 * klingen. Die Wortwahl selbst ist NICHT frei erfunden: bis auf zwei Stellen stammt jedes Wort aus
 * der alten Fassung derselben Zeile.
 *
 * Die zwei Ausnahmen, beide mit Grund:
 *   • es `soaring`: "vuelo a vela" -> "vuelo sin motor". Nicht Geschmack, sondern eine Falle:
 *     TAIL_BREAKS enthaelt " a " (tschechisch/slowakisch "und") und wendet es blind auf jede
 *     Sprache an, also schnitt der Clamp mitten im Fachbegriff ("… — vuelo a"). Beide Ausdruecke
 *     sind im Spanischen ueblich fuer Segelflug.
 *   • es `fire`: "Meteorología de incendios … índice de peligro de incendio" sagte "incendio"
 *     zweimal; die neue Fassung sagt es einmal.
 *
 * Gegen die Rueckkehr der Ursache: die Zusicherungen unten pruefen nicht den Wortlaut, sondern die
 * FORM (Name zuerst) und die WIRKUNG (Anteil ueber Budget). Wer eine bessere Formulierung findet,
 * darf sie eintragen — solange beides haelt.
 */

const CITY_NAMES = [...new Set(AIR_WORLD_POOL.map((d) => (d as { name: string }).name))];
const COUNTRY_NAMES = [...new Set(COUNTRIES_STATIC.map((c) => (c as { name: string }).name))];

/** (Sprache, Schluessel, Platzhalter, hoechster erlaubter Anteil ueber Budget). */
const REWRITTEN: Array<[PageLang, string, "city" | "country", number]> = [
  ["nl" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["es" as PageLang, "outdoor.metaTitle", "city", 0.02],
  ["es" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["es" as PageLang, "fire.metaTitle", "city", 0.02],
  ["es" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["es" as PageLang, "mountain.metaTitle", "city", 0.02],
  ["es" as PageLang, "farming.metaTitle", "city", 0.02],
  ["es" as PageLang, "records.metaTitle", "country", 0.02],
  // v1.35.18: Franzoesisch (5) und Deutsch (2), auf dieselbe Ansage hin.
  ["fr" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["fr" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["fr" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["fr" as PageLang, "best.metaTitle", "country", 0.02],
  ["fr" as PageLang, "records.metaTitle", "country", 0.02],
  ["de" as PageLang, "best.metaTitle", "country", 0.02],
  ["de" as PageLang, "records.metaTitle", "country", 0.02],
  // v1.35.24: elf weitere Sprachen, dieselbe Umstellung.
  ["sl" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["sl" as PageLang, "heatstress.metaTitle", "city", 0.02],
  ["sl" as PageLang, "surf.metaTitle", "city", 0.02],
  ["sl" as PageLang, "farming.metaTitle", "city", 0.02],
  ["sl" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["sl" as PageLang, "fire.metaTitle", "city", 0.02],
  ["ca" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["ca" as PageLang, "mountain.metaTitle", "city", 0.02],
  ["ca" as PageLang, "fire.metaTitle", "city", 0.02],
  ["ca" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["ca" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["ca" as PageLang, "farming.metaTitle", "city", 0.02],
  ["ca" as PageLang, "river.metaTitle", "city", 0.02],
  ["uk" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["uk" as PageLang, "heatstress.metaTitle", "city", 0.02],
  ["uk" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["uk" as PageLang, "aqi.metaTitle", "city", 0.02],
  ["uk" as PageLang, "fire.metaTitle", "city", 0.02],
  ["uk" as PageLang, "mountain.metaTitle", "city", 0.02],
  ["it" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["it" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["it" as PageLang, "flood.metaTitle", "city", 0.02],
  ["ru" as PageLang, "soaring.metaTitle", "city", 0.02],
  ["ru" as PageLang, "heatstress.metaTitle", "city", 0.02],
  ["ru" as PageLang, "aqi.metaTitle", "city", 0.02],
  ["ru" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["ru" as PageLang, "fire.metaTitle", "city", 0.02],
  ["ru" as PageLang, "mountain.metaTitle", "city", 0.02],
  ["pl" as PageLang, "surf.metaTitle", "city", 0.02],
  ["pl" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["pl" as PageLang, "aqi.metaTitle", "city", 0.02],
  ["lt" as PageLang, "surf.metaTitle", "city", 0.02],
  ["lt" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["ro" as PageLang, "confidence.metaTitle", "city", 0.02],
  ["ro" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["ro" as PageLang, "fire.metaTitle", "city", 0.02],
  ["ar" as PageLang, "uv.metaTitle", "city", 0.02],
  ["ar" as PageLang, "solar.metaTitle", "city", 0.02],
  ["ar" as PageLang, "outdoor.metaTitle", "city", 0.02],
  ["et" as PageLang, "surf.metaTitle", "city", 0.02],
  ["et" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["hr" as PageLang, "surf.metaTitle", "city", 0.02],
  ["hr" as PageLang, "mountain.metaTitle", "city", 0.02],
  ["hr" as PageLang, "fire.metaTitle", "city", 0.02],
  ["bg" as PageLang, "aqi.metaTitle", "city", 0.02],
  ["bg" as PageLang, "fire.metaTitle", "city", 0.02],
  ["vi" as PageLang, "outdoor.metaTitle", "city", 0.02],
  ["cs" as PageLang, "pollen.metaTitle", "city", 0.02],
  ["cs" as PageLang, "aqi.metaTitle", "city", 0.02],
  ["el" as PageLang, "windenergy.metaTitle", "city", 0.02],
  ["fa" as PageLang, "outdoor.metaTitle", "city", 0.02],
  ["fa" as PageLang, "solar.metaTitle", "city", 0.02],
  ["sl" as PageLang, "best.metaTitle", "country", 0.02],
  ["sl" as PageLang, "records.metaTitle", "country", 0.02],
  ["ca" as PageLang, "records.metaTitle", "country", 0.02],
  ["ca" as PageLang, "best.metaTitle", "country", 0.02],
  ["uk" as PageLang, "best.metaTitle", "country", 0.02],
  ["uk" as PageLang, "records.metaTitle", "country", 0.02],
  ["ru" as PageLang, "best.metaTitle", "country", 0.02],
  ["ru" as PageLang, "records.metaTitle", "country", 0.02],
  ["pl" as PageLang, "best.metaTitle", "country", 0.02],
  ["pl" as PageLang, "records.metaTitle", "country", 0.02],
  ["lt" as PageLang, "best.metaTitle", "country", 0.02],
  ["ro" as PageLang, "best.metaTitle", "country", 0.02],
  ["ro" as PageLang, "records.metaTitle", "country", 0.02],
  ["ar" as PageLang, "records.metaTitle", "country", 0.02],
  ["hr" as PageLang, "best.metaTitle", "country", 0.02],
  ["hr" as PageLang, "records.metaTitle", "country", 0.02],
  ["vi" as PageLang, "records.metaTitle", "country", 0.02],
  ["vi" as PageLang, "best.metaTitle", "country", 0.02],
  ["cs" as PageLang, "best.metaTitle", "country", 0.02],
  ["cs" as PageLang, "records.metaTitle", "country", 0.02],
  ["fa" as PageLang, "records.metaTitle", "country", 0.02],
  ["fa" as PageLang, "best.metaTitle", "country", 0.02],
  ["sk" as PageLang, "best.metaTitle", "country", 0.02],
  ["sk" as PageLang, "records.metaTitle", "country", 0.02],
  ["lv" as PageLang, "records.metaTitle", "country", 0.02],
  ["hu" as PageLang, "best.metaTitle", "country", 0.02],
];

describe("die Titel in Apposition", () => {
  it("der Korpus ist echt (eine geschrumpfte Stichprobe wuerde Fortschritt vortaeuschen)", () => {
    expect(CITY_NAMES.length).toBeGreaterThan(2000);
    expect(COUNTRY_NAMES.length).toBeGreaterThan(200);
  });

  for (const [lang, key, ph, maxShare] of REWRITTEN) {
    it(`${lang} ${key}: Name zuerst, und hoechstens ${(maxShare * 100).toFixed(0)} % ueber Budget`, () => {
      const names = ph === "country" ? COUNTRY_NAMES : CITY_NAMES;

      // FORM: mit einem kurzen Namen bleibt der Titel ungeklemmt, also beginnt er mit dem Namen.
      // Genau das macht ihn an jeder Listengrenze schneidbar und haelt den Namen im Nominativ.
      const short = names.slice().sort((a, b) => titleWidth(a) - titleWidth(b))[0];
      const rendered = ps(lang, key, { [ph]: short });
      expect(rendered.startsWith(short), `"${rendered}" faengt nicht mit dem Ortsnamen an`).toBe(true);

      // WIRKUNG: der Anteil, der trotzdem ueberlaeuft.
      const over = names.filter((n) => titleWidth(ps(lang, key, { [ph]: n })) > TITLE_BODY_BUDGET);
      expect(over.length / names.length).toBeLessThanOrEqual(maxShare);
    });
  }

  it("kein umgeschriebener Titel endet auf ein hoehlendes Satzzeichen oder einen Bindestrich", () => {
    // Der Endschnitt schneidet an der Wortgrenze; ohne die Satzzeichen-Saeuberung in
    // trimTailKeeping blieb dort ein "—", "," oder "&" stehen und verband den Titel mit nichts.
    const bad: string[] = [];
    for (const [lang, key, ph] of REWRITTEN) {
      const names = ph === "country" ? COUNTRY_NAMES : CITY_NAMES;
      for (const n of names) {
        const t = ps(lang, key, { [ph]: n });
        if (/[\s,;:&/|·\-‐-―]$/u.test(t)) bad.push(`${lang} ${key}: "${t}"`);
      }
    }
    expect(bad.slice(0, 5)).toEqual([]);
  });

  it("die Gedankenstrich-Form stimmt je Sprache", () => {
    // nl gehoert zu den Sprachen mit Halbgeviertstrich, es setzt den Geviertstrich.
    expect(ps("nl" as PageLang, "confidence.metaTitle", { city: "Goa" })).toContain(" – ");
    expect(ps("de" as PageLang, "best.metaTitle", { country: "Chile" })).toContain(" – ");
    expect(ps("es" as PageLang, "outdoor.metaTitle", { city: "Goa" })).toContain(" — ");
    expect(ps("fr" as PageLang, "confidence.metaTitle", { city: "Nice" })).toContain(" — ");
  });
});

/**
 * Ein Name mit Weissraum am Rand faellt erst am ZEILENENDE auf. Mitten im Satz ist ein
 * Doppelspatium unsichtbar; steht der Name zuletzt, endet der <title> auf Leerzeichen. Genau so
 * wurde `"Bonaire, Saint Eustatius and Saba "` gefunden — einer von 248, seit jeher in der
 * Quelle. Die Zusicherung steht hier, weil die Apposition die Namen ans Zeilenende bringt und
 * damit diese Klasse ueberhaupt erst sichtbar macht.
 */
describe("die Ortsnamen selbst", () => {
  it("kein Laendername traegt Weissraum am Rand", () => {
    const bad = COUNTRY_NAMES.filter((n) => n !== n.trim());
    expect(bad).toEqual([]);
  });

  it("kein Ortsname traegt Weissraum am Rand", () => {
    const bad = CITY_NAMES.filter((n) => n !== n.trim());
    expect(bad).toEqual([]);
  });
});
