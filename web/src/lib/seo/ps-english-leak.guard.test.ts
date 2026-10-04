// Ein Schluessel, den `ps()` auf einer lokalisierten Seite ENGLISCH ausliefert.
//
// Das Sprachtor jeder Vertikale gilt per SPRACHE, `ps()` faellt aber per SCHLUESSEL zurueck:
// `LOCALES[lang]?.[key] ?? EN[key]`. Eine Sprache, die 1.199 von 1.209 Schluesseln hat, zaehlt
// deshalb als uebersetzt — sie bekommt ihr hreflang und ihren Self-Canonical —, waehrend zehn
// Etiketten still auf Englisch rendern. Gemessen am 04.10.2026 ueber alle 33 Sprachen: zehn
// Zusammenfassungs-Chips der Fachansichten (nowcast.totalLabel, nowcast.dryHours,
// nowcast.dryHoursNone, surf.bestDay, confidence.reliableThrough, confidence.reliableNone,
// fire.peakDay, fire.firstHigh, hydro.lowest, hydro.highest) standen auf je 32 Sprachen
// englisch da — 320 Zeichenketten, alle SICHTBAR, auf /rain-nowcast, /surf-spots, /long-range,
// /fire-weather und /river-weather.
//
// DER TEST, DER NICHT LUEGT. „Wert gleich dem englischen" allein waere voller Fehlalarme: ein
// niederlaendisches „Total", ein italienisches „Home", ein spanisches „Asia" sind echte
// Uebersetzungen. Das Kriterium ist deshalb die SCHRIFT: ist ein Schluessel auch in drei oder
// mehr Sprachen, die nicht lateinisch schreiben, Zeichen fuer Zeichen englisch, dann kann das
// keine Uebersetzung sein — „Driest stretch" ist kein japanisches Wort. Damit faellt der ganze
// Fehlalarm weg und der Befund bleibt stehen.
import { describe, expect, it } from "vitest";
import { ps, EN_PAGE_STRINGS } from "./i18n-seo-pages";
import { SEO_LANGS } from "./i18n-seo";

/** Die SEO-Sprachen, die nicht in lateinischer Schrift rendern. */
const NON_LATIN = ["ar", "fa", "ja", "zh", "ko", "el", "ru", "uk", "bg"] as const;
/** Ab so vielen nicht-lateinischen Treffern ist eine Gleichheit keine Uebersetzung mehr. */
const SURE_AT = 3;

/**
 * Schluessel, die absichtlich ueberall gleich stehen. Jeder Eintrag braucht einen Grund, und der
 * Grund muss PRUEFBAR sein — hier: das Deutsche, die einzige durchgehend handgeschriebene
 * Uebersetzung dieser Datei, laesst ihn ebenfalls unveraendert.
 */
const ABSICHTLICH: Array<{ key: string; why: string }> = [
  { key: "aqi.usAqi", why: "Eigenname des US-Luftguete-Index; auch die deutsche Fassung schreibt 'US AQI'." },
];

const relevant = (en: string) =>
  // Was nur aus Platzhaltern, Zahlen oder Satzzeichen besteht, ist in jeder Sprache gleich.
  en.replace(/\{[^}]*\}/g, "").replace(/[\s\d·—–:/,.%°|()-]/g, "").length >= 4;

describe("ps(): kein Schluessel rendert in nicht-lateinischer Schrift englisch", () => {
  const keys = Object.keys(EN_PAGE_STRINGS).filter((k) => relevant(EN_PAGE_STRINGS[k]));

  // Nicht leerlaufen: ohne Schluessel prueft die Zusicherung unten nichts.
  it("findet den englischen Quellvorrat ueberhaupt", () => {
    expect(keys.length).toBeGreaterThan(900);
    expect(SEO_LANGS.length).toBeGreaterThanOrEqual(33);
  });

  it("die Ausnahmeliste gilt noch — jeder Eintrag ist in EN vorhanden und in de gleich", () => {
    for (const { key } of ABSICHTLICH) {
      expect(EN_PAGE_STRINGS[key], `${key} steht nicht mehr in EN`).toBeTruthy();
      expect(ps("de", key), `${key}: die deutsche Fassung ist NICHT mehr gleich — Ausnahme pruefen`).toBe(ps("en", key));
    }
  });

  it("kein Schluessel ist in >= 3 nicht-lateinischen Sprachen englisch", () => {
    const erlaubt = new Set(ABSICHTLICH.map((a) => a.key));
    const lecks: string[] = [];
    for (const k of keys) {
      if (erlaubt.has(k)) continue;
      const en = ps("en", k);
      const nonLatin = NON_LATIN.filter((l) => ps(l, k) === en);
      if (nonLatin.length >= SURE_AT) {
        const alle = SEO_LANGS.filter((l) => ps(l, k) === en);
        lecks.push(`${k} (${alle.length} Sprachen, davon ${nonLatin.length} nicht-lateinisch): ${JSON.stringify(en).slice(0, 60)}`);
      }
    }
    expect(lecks, `englisch auf lokalisierten Seiten:\n  ${lecks.join("\n  ")}`).toEqual([]);
  });

  // Gegenprobe gegen einen leer laufenden Rost: ein frei erfundener Schluessel MUESSTE als Leck
  // gelten, wenn er existierte — der Mechanismus wird hier an einem echten EN-Wert vorgefuehrt.
  it("das Kriterium erkennt ein Leck, wenn es eines gibt", () => {
    const probe = "aqi.usAqi"; // steht in jeder Sprache gleich
    const en = ps("en", probe);
    expect(NON_LATIN.filter((l) => ps(l, probe) === en).length).toBeGreaterThanOrEqual(SURE_AT);
  });
});
