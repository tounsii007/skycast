// ── EIN UNSCHARFER TREFFER DARF DAS LAND NICHT WECHSELN ───────────────────────────────────────
//
// DER AUSGELIEFERTE FEHLER. Die italienische Gemeinde Marino im Lazio hiess auf JEDER
// Sprachfassung 「Mar’ino」 — und auf Russisch 「Марьино」, also der Moskauer Stadtteil, 2.400 km
// entfernt. `localizedCity` speist H1, Brotkrume, JSON-LD und Titel, der Schaden war also nicht
// auf Absaetze begrenzt; die italienische Schicht rendert diesen einen Ort in 23 Ansichten.
//
// Und er war INDEXIERBAR, nicht bloss theoretisch: Marino im Lazio hat 44.142 Einwohner und
// liegt damit ueber dem 20.000er-Boden der Hauptseite.
//
// DER MECHANISMUS. `normKey` wirft Apostroph und Diakritika weg, damit zwei Umschriften
// DESSELBEN Namens zueinander finden — der Ortsspeicher schreibt "Alatyr", die Tabelle
// "Alatyr’". Dieselbe Faltung macht aus zwei VERSCHIEDENEN Namen einen: "Marino" und "Mar’ino"
// falten beide auf `marino`.
//
// DREI ZAHLEN JE TABELLE, und sie zu verwechseln war die erste Fehlmessung dieses Befundes
// (gemessen 10.10.2026, aus Italien heraus gefragt):
//
//                 Schluessel   davon faltbar   davon fremd erreicht
//     RUSSIAN           767              91                     90
//     MENA            1.385             652                    629
//     GREEK             312             230                      0
//
// „Faltbar" heisst: die Faltung veraendert den Schluessel — und das ist NICHT dasselbe wie „hat
// einen Apostroph". Von den 767 russischen Schluesseln tragen 69 ein U+2019, 2 einen geraden
// Apostroph und 20 NUR Diakritika (Orël, Kiselëvsk, Artëm, Pugachëv); nach dem Apostroph zu
// filtern uebersieht die letzten zwanzig. GREEK steht bei 0, weil die griechische Kampagne ihre
// Zeilen per `EXONYM_CC` auf GR/CY festgenagelt hat — der Hausmechanismus, nur eben nicht
// anwendbar auf eine Sprache, die vier Laender hat.
//
// WAS NICHT DIE LOESUNG WAR, ZWEIMAL:
//
//  1. Die Tabelle per `EXONYM_CC` auf RU festzunageln. Der Kopf von `place-russian-exonyms`
//     begruendet ausdruecklich, warum dort keiner steht: `ru` ist auch in BY, KZ und KG
//     Amtssprache, und elf der Namen tragen ausserhalb der russophonen Laender einen zweiten Ort
//     (Armavir AM, Dimitrovgrad BG, Pushkino AZ, Derbent TR, Tula IT/MX, Ivanovo BG/HR), wo
//     Армавир, Димитровград, Дербент genau richtig sind.
//  2. Das `en` einer Kampagnenzeile nicht mehr auszugeben, weil es „nur der Schluessel" sei.
//     Diese Sitzung hat das gebaut, und die Vollprobe hat es widerlegt:
//     `place-greek-exonyms.test.ts > macht den griechischen Namen rueckwaerts auffindbar`
//     verlangt `localizedCity("Πάτρα", "en", "GR") === "Pátra"`. Fuer einen griechischen oder
//     russischen Ort IST die Umschrift die englische Antwort, und `registerSpellings` traegt die
//     einheimische Schreibung als EINGANG ein, damit die Suche sie findet. Die Unterdrueckung
//     nahm genau diese Zusage weg.
//
// UEBRIG BLEIBT DIE ENGSTE STELLE, AUF DER DIE ENTSCHEIDUNG STIMMT: der unscharfe Treffer, und
// nur er. Ein exakter Treffer bleibt unberuehrt — und das kostet nachgemessen nichts, weil alle
// elf Gleichnamigen einen reinen ASCII-Schluessel haben und exakt treffen. Ein unscharfer
// Treffer ist schon eine Vermutung; eine Vermutung darf nicht das Land wechseln.
//
// ── UND WARUM DIESE SCHRANKE NIE DORT WIRKT, WO SIE SCHADEN WUERDE ────────────────────────────
//
// Das ist eine EIGENSCHAFT DES ORTSSPEICHERS, am Geokodierer gemessen (10.10.2026, je mit `lang`
// und auf Namensgleichheit gefiltert statt auf den ersten Treffer) und keine Herleitung:
//
//   • Liegt der Ort in einem Land mit LATEINISCHER Schrift, liefert der Speicher ASCII — dann
//     wird gefaltet, und die Schranke ist der lebende Weg:
//         q=Marino&lang=it  ->  "Marino"  IT  44.142
//         q=Sale&lang=en    ->  "Sale"    GB  62.550
//         q=Beja&lang=pt    ->  "Beja"    PT  34.760
//   • Fuehrt der Speicher selbst eine Umschrift MIT Diakritika, bekommt die lokalisierte Seite
//     genau diese Schreibweise, und der EXAKTE Weg trifft:
//         q=Ardabil&lang=ar ->  "Ardabīl"      (Makron = der Tabellenschluessel)
//         q=Ardabil&lang=fa ->  "اردبیل"       (schon persisch)
//
// Alle drei geschaedigten Faelle liegen also in der ersten Gruppe, alle potentiell beschaedigten
// in der zweiten. Die Wirkung dieser Aenderung ist damit UNBEDINGT — der Commit-Text zu v1.40.76
// nannte sie noch bedingt, weil diese Messung dort ausstand.
//
// Eine Einzelheit schaerft den Fall: bei `q=Sale&lang=en` fuehrt der Speicher den marokkanischen
// Ort als 「Salé」 MIT Akzent und den englischen als 「Sale」. Die zwei sind dort also
// unterscheidbar — und genau deshalb war die Faltung gefaehrlich: sie macht aus einem
// unterscheidbaren Paar ein gleiches. Bei `q=Beja&lang=pt` stehen Beja/TN (61.568) und Beja/PT
// (34.760) beide in ASCII nebeneinander, und der GROESSERE ist der tunesische — der
// portugiesische war der falsch benannte.
import { describe, it, expect } from "vitest";
import { localizedCity } from "./place-i18n";
import { RUSSIAN_EXONYMS } from "./place-russian-exonyms";
import { GREEK_EXONYMS } from "./place-greek-exonyms";
import { MENA_EXONYMS } from "./place-mena-exonyms";

/** Dieselbe Faltung wie `normKey` in place-i18n — bewusst NACHGEBAUT und nicht importiert: eine
 *  Sonde, die den Schutz mitbenutzt, misst ihn nicht. */
function falte(s: string): string {
  return s.normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[ʰ-˿‘’‛ʼ'`´]/g, "")
    .toLowerCase();
}

const TABELLEN: Array<[string, string[]]> = [
  ["RUSSIAN", Object.keys(RUSSIAN_EXONYMS)],
  ["GREEK", Object.keys(GREEK_EXONYMS)],
  ["MENA", Object.keys(MENA_EXONYMS)],
];

/** Die Schluessel, die die Faltung veraendert — die Risikomenge, AUS DER TABELLE abgeleitet. */
function faltbar(keys: string[]): string[] {
  return keys.filter((k) => falte(k) !== k.toLowerCase());
}

/** So, wie ein Ortsspeicher den gefalteten Namen schreiben wuerde. */
function wieImSpeicher(k: string): string {
  const f = falte(k);
  return f.charAt(0).toUpperCase() + f.slice(1);
}

describe("die Faltung verlaesst das Sprachgebiet der Kampagne nicht", () => {
  it("die Risikomenge ist nicht leer — sonst prueft der Sweep nichts", () => {
    // DER ABSTAND. Ohne diese Zusage waere alles unten auch dann gruen, wenn jemand die Tabellen
    // leert oder die Faltung so verengt, dass sie keinen Schluessel mehr veraendert.
    const je = TABELLEN.map(([n, keys]) => `${n}: ${faltbar(keys).length} von ${keys.length}`);
    expect(faltbar(Object.keys(RUSSIAN_EXONYMS)).length, `faltbar: ${je.join(", ")}`).toBeGreaterThan(50);
    expect(faltbar(Object.keys(MENA_EXONYMS)).length).toBeGreaterThan(300);
  });

  it("KEINE Kampagnenzeile wird von aussen durch die Faltung erreicht", () => {
    // Gemessen vor dem Fix, aus Italien heraus gefragt: RUSSIAN 90 von 91 faltbaren,
    // MENA 629 von 652, GREEK 0 von 230. Die Tabelle im Kopf dieser Datei hat alle drei Spalten.
    const durchgefallen: string[] = [];
    for (const [name, keys] of TABELLEN) {
      for (const k of faltbar(keys)) {
        const probe = wieImSpeicher(k);
        const ist = localizedCity(probe, "it", "IT");
        if (ist === probe) continue;
        // AUSNAHME, gemessen: eine WELTzeile gehoert keiner Kampagne und darf die Diakritika
        // DESSELBEN Namens herstellen — "As satwah" → "As Saţwah", "Jumayra" → "Jumayrā". Das ist
        // dieselbe Stadt in kanonischer Schreibung und nicht eine andere.
        if (falte(ist) === falte(probe)) continue;
        durchgefallen.push(`${name} | ${probe} -> ${ist}  [Schluessel ${k}]`);
      }
    }
    expect(durchgefallen, `${durchgefallen.length} Zeilen nennen einen ANDEREN Ort:\n${
      durchgefallen.slice(0, 30).join("\n")}`).toEqual([]);
  });

  it("DER FALL, DER DEN BEFUND AUSGELOEST HAT: Marino im Lazio ist Marino", () => {
    for (const lang of ["en", "it", "de", "fr", "ru", "zh", "ar"]) {
      expect(localizedCity("Marino", lang, "IT"), `${lang} nennt einen anderen Ort`).toBe("Marino");
    }
  });

  it("die Faltung traegt INNERHALB des Sprachgebiets weiter — sie wurde nicht abgeschaltet", () => {
    // Das ist ihr Zweck: der Speicher schreibt "Alatyr", die Tabelle "Alatyr’".
    expect(localizedCity("Alatyr", "ru", "RU")).toBe("Алатырь");
    // `ru` gilt in BY/KZ/KG mit, also auch dort.
    expect(localizedCity("Alatyr", "ru", "KZ")).toBe("Алатырь");
    expect(localizedCity("Alatyr", "ru", "BY")).toBe("Алатырь");
    // Ohne Land bleibt das alte Verhalten — ein Aufrufer ohne `cc` verliert nichts.
    expect(localizedCity("Alatyr", "ru")).toBe("Алатырь");
    // Und fuer `ar` ebenso, in einem arabischen Land.
    expect(localizedCity("Hadaiq al Qubbah", "ar", "EG")).not.toBe("Hadaiq al Qubbah");
  });

  it("die elf Gleichnamigen ausserhalb Russlands behalten ihre kyrillische Form", () => {
    // Sie treffen EXAKT (reine ASCII-Schluessel), die Faltungsschranke beruehrt sie nicht —
    // und genau das war die Bedingung, unter der diese Loesung ueberhaupt zulaessig ist.
    expect(localizedCity("Armavir", "ru", "AM")).toBe("Армавир");
    expect(localizedCity("Dimitrovgrad", "ru", "BG")).toBe("Димитровград");
    expect(localizedCity("Derbent", "ru", "TR")).toBe("Дербент");
    expect(localizedCity("Pushkino", "ru", "AZ")).toBe("Пушкино");
    // Der ABSTAND dazu: keiner dieser Schluessel ist faltbar, sonst traefe die Schranke sie doch.
    for (const k of ["Armavir", "Dimitrovgrad", "Derbent", "Pushkino", "Tula", "Ivanovo"]) {
      expect(falte(k), `${k} ist faltbar — die Schranke wuerde ihn treffen`).toBe(k.toLowerCase());
    }
  });

  it("DIE RUECKWAERTSSUCHE BLEIBT — der Umweg, den die Vollprobe widerlegt hat", () => {
    // Hier stand erst das Gegenteil. `registerSpellings` traegt die einheimische Schreibung als
    // EINGANG ein, und fuer einen griechischen oder russischen Ort IST die Umschrift die
    // englische Antwort. Ein Fix, der das unterdrueckt, bricht diese Zusage.
    expect(localizedCity("Πάτρα", "en", "GR")).toBe("Pátra");
    expect(localizedCity("Ιωάννινα", "en", "GR")).toBe("Ioánnina");
    expect(localizedCity("Марьино", "en", "RU")).toBe("Mar’ino");
    // Und ein exakt gefragter Schluessel kommt unveraendert zurueck, nicht als fremder Ort.
    expect(localizedCity("Mar’ino", "ru", "RU")).toBe("Марьино");
    expect(localizedCity("Mar’ino", "en", "RU")).toBe("Mar’ino");
  });

  it("EIN EINTRAG MIT `fa` DECKT IRAN — die Schranke fragt die Sprachen des EINTRAGS", () => {
    // DER ZWEITE UMWEG DIESER SITZUNG. Die erste Fassung der Schranke fragte die Sprache, UNTER
    // DER die Zeile registriert wurde — fuer MENA also `ar`. Iran steht aber nur in
    // `countriesOfLang("fa")`, und `MENA_EXONYMS` traegt zwei Sprachen je Eintrag ohne eigenes
    // Laenderfeld. Eine Schranke auf die Kampagnensprache behauptet damit etwas ueber die
    // HERKUNFT der Zeile statt ueber ihren INHALT: wer `fa` eintraegt, meint Iran und Afghanistan
    // mit. Von den 652 faltbaren MENA-Schluesseln tragen 194 ein `fa`, und keiner traegt NUR `fa`.
    //
    // WARUM HIER KEINE ZAHL STEHT, und das ist der Teil, den zwei Messungen teuer gelernt haben:
    // der Ortsspeicher liefert den Namen SPRACHABHAENGIG. Auf einer `/ar`-Seite kommt
    // 「Ardabīl」 mit Makron herein — also genau der Tabellenschluessel, womit der EXAKTE Weg
    // trifft und diese Schranke nie beruehrt wird; auf `/fa` kommt der Name schon persisch.
    // Beide Sitzungen hatten die ASCII-Form eingespeist, die eine lokalisierte Seite nie
    // bekommt, und daraus erst „194 Orte verlieren ihren Namen" und dann „192 → 5" gerechnet.
    // Beide Zahlen sind Sondenartefakte. Festgenagelt wird deshalb die REGEL, nicht eine
    // Korpuszahl — ein Waechter, der eine Zahl aus dem falschen Eingabewert festschreibt, nagelt
    // die Zahl fest und nicht das Verhalten.
    //
    // Die Regel selbst ist von jener Messung unabhaengig: ein Eintrag, der `fa` anbietet, ist aus
    // IR erreichbar, und einer, der nur `ar` anbietet, ist es aus GB oder PT nicht.
    const mitFa = (Object.entries(MENA_EXONYMS) as Array<[string, { ar: string; fa?: string }]>)
      .filter(([k, v]) => !!v.fa && falte(k) !== k.toLowerCase());
    expect(mitFa.length, "keine faltbare MENA-Zeile traegt noch ein `fa`").toBeGreaterThan(150);
    // ERREICHBAR aus Iran, obwohl IR nicht in den Laendern von `ar` steht.
    expect(localizedCity("Arak", "fa", "IR")).toBe("اراک");
    expect(localizedCity("Arak", "ar", "IR")).not.toBe("Arak");
    expect(localizedCity("Gorgan", "fa", "IR")).toBe("گرگان");
    // NICHT erreichbar aus einem Land, das keine der Sprachen des Eintrags fuehrt. Und das sind
    // keine erfundenen Faelle: der Speicher liefert fuer beide ASCII (Sale/GB 62.550,
    // Beja/PT 34.760), also wird gefaltet, also ist das der ausgelieferte Weg.
    expect(localizedCity("Sale", "ar", "GB")).toBe("Sale");
    expect(localizedCity("Beja", "ar", "PT")).toBe("Beja");
    // Die Gegenrichtung desselben Paares: im eigenen Sprachgebiet traegt die Zeile weiter.
    expect(localizedCity("Sale", "ar", "MA")).not.toBe("Sale");
    expect(localizedCity("Beja", "ar", "TN")).not.toBe("Beja");
    // Und `en` darf nicht mitzaehlen: sonst oeffnete der Schluessel GB/US/AU und hoebe die
    // Schranke fuer den halben Globus auf — Sale/GB oben ist genau diese Gegenprobe.
  });

  it("die Gegenprobe zur Schranke: sie greift nur bei einer KAMPAGNENzeile", () => {
    // Eine Weltzeile gehoert keiner Kampagne und keinem Sprachgebiet — Rom bleibt Rom, auch
    // wenn man es aus einem Land heraus fragt, in dem die Sprache nicht Amtssprache ist.
    expect(localizedCity("Roma", "ru", "IT")).toBe("Рим");
    expect(localizedCity("Koln", "de", "DE")).toBe("Köln");
  });
});
