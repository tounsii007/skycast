// DER GEMEINSAME TYP DER ALPENRAUM-ORTSSCHICHT — Schweiz, Österreich, Liechtenstein.
//
// ── WARUM DIE DREI EINE SCHICHT TEILEN ───────────────────────────────────────────────────────
//
// Nicht aus Bequemlichkeit, sondern weil die MESSUNG dieselbe Struktur zeigt. Google Trends,
// 08./09.10.2026, mit demselben Anker `wetter` (56,3 CH · 56,8 AT · 58,6 LI — der Anker ist
// länderübergreifend stabil, deshalb sind die Zahlen direkt vergleichbar):
//
//              morgen   heute   16 Tage   14 Tage     alle Nebenprodukte
//     CH        56,5     8,6     20,9      16,3        regenradar 1,4 · pollen 0,3 · uv 0,1
//     AT        53,4    11,3     11,0       7,6        regenradar 1,4 · pollen 0 · uv 0
//
// Dieselbe Rangfolge, dieselbe Grössenordnung, dieselbe Schlussfolgerung: die Nachfrage sitzt
// auf der Hauptseite und den Zeitfenstern, `16 Tage` schlägt `14 Tage`, und die Nebenansichten
// runden am gemeinsamen Anker auf null. Und beide Märkte benennen einen Ort mit **Region plus
// Höhe über Meer** — bergfex schreibt „Innsbruck, Tirol, Österreich, 580 m", SRF Meteo
// „Zürich, 408 m ü.M.", meteo-ch.ch „Wetter Zürich (ZH)".
//
// ── WAS SIE TRENNT, UND WARUM ES TROTZDEM EIN FELD IST ───────────────────────────────────────
//
// Die Region heisst in der Schweiz Kanton, in Österreich Bundesland, und in Liechtenstein gibt
// es sie gar nicht — die Geokodierung gibt dort als `admin1` die Gemeinde selbst zurück. Genau
// deshalb trägt `regionIn` keine blosse Bezeichnung, sondern eine FERTIGE Umstandsangabe:
//
//     „im Kanton Zürich"      „in Tirol"      „in Liechtenstein"
//
// Dasselbe Feld, drei Länder, und es löst nebenbei drei Fallen auf einmal:
//   • Zehn der 35 Schweizer Orte heissen wie ihr Kanton („Zürich liegt in Zürich").
//   • Die österreichischen Bundesländer haben verschiedene Präpositionen — „in Tirol", aber
//     „im Burgenland", „in der Steiermark", „im Land Salzburg".
//   • Die französische Artikelfrage: „dans le canton de Vaud", aber „du Valais", „des Grisons".
// Ein Platzhalter, der nur den Regionsnamen einsetzt, kann keine davon wissen.
//
// ── SPRACHEN ────────────────────────────────────────────────────────────────────────────────
//
// Deutsch für alle drei, Französisch NUR für die Schweiz. Darum ist `fr` optional: ein
// österreichischer Ort hat keine französische Zeile und soll auch keine bekommen. Das Tor in
// `alpine-city-copy` liest diese Tabelle und nicht eine zweite Liste — eine Sprache ohne Fakten
// fällt dort von selbst durch.
//
// Italienisch fehlt für alle drei, und das ist eine Messlücke, keine Entscheidung: für das
// Tessin wurde nichts gemessen. `meteo` liegt im Schweizer Mittel bei 23,8, ein Teil davon ist
// italienisch.

/** Die Felder einer Sprache. Geschrieben, nicht übersetzt — das ist der Unterschied zwischen
 *  einer Ortsschicht und einer Lokalisierung. */
export interface AlpineSprachFakten {
  /** Präpositionalphrase OHNE den Ortsnamen, die hinter den Namen passt: „am unteren Zürichsee".
   *  Mindestens 25 Zeichen — eine Landschaft ohne Bezugspunkt beantwortet nicht, WO der Ort liegt. */
  lage: string;
  /** Fertiger Hauptsatz zur Wetterprägung, OHNE Schlusspunkt (die Vorlage setzt ihn). */
  praegung: string;
  /** Zweiter fertiger Hauptsatz, anderer Zugang als `praegung`. Nie ein Ereignis (Hochwasser,
   *  Sturm), immer ein Wetterzug — die Luftgüteseite kann mit einem Ereignis nichts anfangen. */
  zweitens: string;
  /** Fertige Umstandsangabe mit der Region, inklusive Präposition und Artikel. */
  regionIn: string;
}

export interface AlpineStadtFakten {
  /** Das Kürzel für die Klammer im Titel — in der Schweiz das Kantonskürzel („ZH"), sonst leer.
   *  Leer heisst: keine Klammer. Die österreichischen Wettbewerber schreiben keine, und
   *  „(Niederösterreich)" kostet 19 Einheiten gegen 5 für „(ZH)". */
  kt: string;
  /** Meter über Meer, aus der Geokodierung über die LIVE-Koordinaten der Seite. */
  hoehe: number;
  de: AlpineSprachFakten;
  /** Nur Schweizer Orte. */
  fr?: AlpineSprachFakten;
}

/** Die Länder, für die diese Schicht schreibt. */
export const ALPINE_LAENDER = ["CH", "AT", "LI"] as const;
export type AlpineLand = (typeof ALPINE_LAENDER)[number];

/** Welche Seitensprachen ein Land bedient. Deutsch überall, Französisch nur in der Schweiz. */
export const ALPINE_SPRACHEN: Record<AlpineLand, readonly ("de" | "fr")[]> = {
  CH: ["de", "fr"],
  AT: ["de"],
  LI: ["de"],
};
