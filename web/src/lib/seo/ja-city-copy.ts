// ── JAPANISCHE TEXTE FÜR JAPANISCHE ORTE — und für nichts anderes ──────────────────────────
//
// Zwilling zu de-city-copy, fr-city-copy und us-city-copy, mit demselben Tor und demselben
// Vertrag: was hier entsteht, erscheint NUR, wenn die Seitensprache Japanisch ist UND der Ort
// in Japan liegt. Kein anderer Markt, keine andere Sprache. Das ist keine Vorsicht, sondern der
// Auftrag vom 06.10.2026 — die japanischen Seiten japanischer Orte verbessern, ohne die
// dreiunddreißig anderen Lokalisierungen und ohne die japanischen Seiten ausländischer Orte
// anzufassen. Eine Änderung an der gemeinsamen Vorlage (seo/locales/ja.ts) hätte genau das getan.
//
// ── WAS DIE JAPANISCHE SUCHE VERLANGT, GEMESSEN AM 06.10.2026 ─────────────────────────────
//
// Zwei Instrumente, beide in Chrome. Google Trends Japan über zwölf Monate, und die
// Google-Autovervollständigung für 「<Stadt> 天気 」 über **132 japanische Städte** — ein Aufruf
// je Stadt, das abschließende Leerzeichen ist Pflicht, sonst vervollständigt Google den
// Stadtnamen statt die Fortsetzung dahinter.
//
//   Zeichen         Städte    mittl. Rang   Platz 1
//   明日            125/132       4,6          4
//   2週間           121/132       2,5         52
//   雨雲レーダー      114/132       3,1         45
//   過去            108/132       6,0          1
//   服装             79/132       5,8          2
//   今日             55/132       6,9          2
//   1ヶ月            54/132       5,5          1
//   1時間            48/132       5,9          4
//   10日間           46/132       5,3          4
//   昨日             44/132       8,1          0
//   当たる           22/132       3,8          2
//   14日間           21/132       4,2          5
//   16日間            0/132        —           —
//
// Dazu die Trends-Mittel: 「明日の天気」 76,2 gegen 「週間天気」 10,8, 「10日間天気」 4,0,
// 「2週間天気」 3,9 und 「1時間天気」 2,4. Ein einziges Wort wiegt also siebenmal so viel wie
// alle Horizontformeln zusammen — dasselbe Muster, das der französische Lauf für 「demain」 fand.
//
// DREI SCHLÜSSE, und alle drei stehen unten im Code:
//
//  1. 「16日間」 KOMMT IN JAPAN NICHT VOR. Null von 132 Listen. Der ausgelieferte Titel lautete
//     trotzdem 「{c}の天気——今日・時間ごと・16日間予報」 — und das ist zum zweiten Mal dieselbe
//     Übertragung: im Französischen stand 「16 jours」 im Titel, weil es aus dem deutschen
//     „16-Tage“ übernommen war. Japanisch rechnet in WOCHEN, und das Wort ist 「2週間」:
//     121 von 132 Listen, 52 Mal auf Platz 1. tenki.jp hat seine eigene Seite darum umbenannt
//     und schreibt bis heute den alten Namen mit: 「2週間天気(旧:10日間天気)」.
//  2. 「明日」 FEHLTE GANZ. Die häufigste Fortsetzung überhaupt, 125 von 132 Listen, und im
//     Titel stand an ihrer Stelle 「時間ごと」 — ein Begriff, den 48 Listen tragen.
//  3. DIE PRÄFEKTUR IST DIE SORTIEREBENE. 「愛媛 松山 天気」, 「香川 高松 天気」,
//     「沖縄 那覇 天気」 stehen je auf Platz 1 der verwandten Anfragen, und die Präfektur steht
//     VOR dem Stadtnamen. Unsere Seite trug sie nirgends; die H1 setzt 「（日本）」, also das
//     LAND, in die Klammer. Begründung und Quelle in ja-city-facts.ts.
//
// WAS DARAUS NICHT FOLGT: Wörter zu stapeln. Das ist seit zwanzig Jahren kein Rangfaktor und
// liest sich wie eine Maschine. Was folgt, ist, je Seite DAS Wort zu führen, das die Suche für
// diese Absicht benutzt — und das vorige NICHT zu führen, wenn es gemessen leer ist.
//
// ── TYPOGRAFIE ────────────────────────────────────────────────────────────────────────────
//
// Das Trennzeichen ist 「——」, weil die japanische Vorlagendatei es durchweg so setzt
// (seo/locales/ja.ts: metaTitle, aqi.metaTitle, pollen.metaTitle, country.metaTitle,
// region.metaTitle, best.metaTitle). Es durch einen einzelnen Gedankenstrich zu ersetzen wäre
// eine Typografiefrage über die GANZE japanische Lokalisierung und nicht über diese Datei —
// und `clampTitle` kennt die Zeichenfolge, mit der die Vorlagen arbeiten. Ein Titel, dessen
// Trennzeichen der Deckel nicht kennt, wird überhaupt nicht gekürzt.
//
// Aufzählungen verbindet das Nakaguro 「・」, Klammern sind vollbreit 「（）」 — so wie
// lib/i18n-punctuation es für `ja` festgelegt hat, nachdem zwei Muttersprachler die
// halbbreiten Formen unabhängig als Defekt bestätigt hatten.
//
// ── GEGENLESUNG ───────────────────────────────────────────────────────────────────────────
// Japanisch gehört nicht zu den Sprachen, die diese Sitzung liest. Was hier steht, ist deshalb
// bewusst klein gehalten: der Titel ist aus GEMESSENEN Zeichenketten zusammengesetzt (「天気」,
// 「今日」, 「明日」, 「2週間予報」, die Präfektur), nicht aus formuliertem Fließtext. Die
// Fließtext-Absätze je Ansicht sind ein eigener Schritt und gehen durch die Gegenlesung in zwei
// Toren, die das Haus für Sprachbefunde verlangt.
import { istSeiteJaJp, jaStadtFakten, praefekturLohnt, type JaStadtRef } from "./ja-city-facts";

/**
 * Der japanische Titel der Ortsseite eines japanischen Orts — oder `undefined`.
 *
 * ── DIE VORLAGE ───────────────────────────────────────────────────────────────────────────
 *
 *     姫路（兵庫県）の天気——今日・明日・2週間予報
 *     東京の天気——今日・明日・2週間予報
 *
 * Vier Entscheidungen, jede aus der Messung oben:
 *
 *   • 「{c}の天気」 BLEIBT ZUSAMMENHÄNGEND und steht vorn. Das ist die Anfrage selbst, und der
 *     alte Titel hatte diesen Teil richtig.
 *   • DIE PRÄFEKTUR steht in vollbreiten Klammern direkt hinter dem Namen — dort, wo
 *     `cityLabelWithRegion` sie für mehrdeutige Orte ohnehin setzt, und wo お天気.com sie
 *     führt. Sie fällt weg, wenn sie nur den Stadtnamen wiederholt: 「東京（東京都）」 sagt
 *     zweimal dasselbe, und bei 15 der 47 Präfekturen heißt die Hauptstadt wie ihre Präfektur.
 *   • DAS TRENNZEICHEN steht VOR der Fensterliste. `clampTitle` kürzt am letzten Trennzeichen,
 *     das noch passt; steht es hier, verliert ein langer Name die Liste und behält Name,
 *     Präfektur und 天気 — statt umgekehrt. Dieselbe Begründung wie bei `deCityTitle`.
 *   • 「時間ごと」 FÄLLT WEG und 「明日」 nimmt seinen Platz. 125 Listen gegen 48, und der Platz
 *     war der des Begriffs mit der höchsten Nachfrage.
 *
 * Gekürzt wird hier nichts — der Aufrufer gibt das Ergebnis unverändert an `clampTitle`.
 *
 * ── WAS DAS TOR NICHT ANFASST ─────────────────────────────────────────────────────────────
 *
 * /ja/weather/italy/rome behält die gemeinsame Vorlage mit 「16日間予報」. Das ist für einen
 * japanischen Suchenden derselbe Mangel — er tippt 「2週間」, egal in welcher Stadt —, aber die
 * gemeinsame Vorlage trägt rund eine Million Seiten in 34 Sprachen, und der Auftrag nennt
 * ausdrücklich nur die japanischen Orte. Der Befund ist protokolliert, nicht stillschweigend
 * mitgenommen.
 */
export function jaCityTitle(label: string, lang: string, place: JaStadtRef): string | undefined {
  if (!istSeiteJaJp(lang, place.countryCode)) return undefined;
  const f = jaStadtFakten(place);
  if (!f) return undefined;
  // `label` kommt lokalisiert herein (localizedCity + cityLabelWithRegion). Trägt er schon eine
  // Klammer, weil der Ort mehrdeutig ist, wird keine zweite angehängt: zwei Klammerpaare
  // hintereinander sind keine Information, sondern ein Satzzeichenfehler.
  const hatKlammer = label.includes("（") || label.includes("(");
  const kopf = !hatKlammer && praefekturLohnt(label, f.pref)
    ? `${label}（${f.pref}）の天気`
    : `${label}の天気`;
  return `${kopf}——今日・明日・2週間予報`;
}
