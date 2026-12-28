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
import { stableHash } from "./stable-hash";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import {
  istSeiteJaJp,
  jaStadtFakten,
  praefekturLohnt,
  landesteilLohnt,
  GETEILTER_NAME,
  type JaStadtFakten,
  type JaStadtRef,
} from "./ja-city-facts";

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
 * ── UND DANN FIEL DIE PRÄFEKTUR, NICHT DIE LISTE (07.10.2026) ──────────────────────────────
 *
 * Der dritte Punkt oben war als Vorzug gedacht und wurde mit der nächsten Charge zum Mangel.
 * Gemessen an `clampTitle` über alle 418 Orte: ZWEI Titel liegen über dem Budget, und beide
 * tragen einen langen Kana-Namen —
 *
 *     つくばみらい（茨城県）の天気——今日・明日・2週間予報   51 Einheiten, Budget 49
 *     かすみがうら（茨城県）の天気——今日・明日・2週間予報   51
 *
 * `clampTitle` schnitt am letzten noch passenden Trennzeichen und machte daraus
 * 「つくばみらい（茨城県）の天気——今日・明日」. Weg war 「2週間」 — der Begriff mit 121 von 132
 * Listen, also genau der, dessentwegen diese Vorlage überhaupt geschrieben wurde. Die Präfektur
 * dagegen trägt bei DIESEN zwei Namen am wenigsten: つくばみらい und かすみがうら sind in Japan
 * eindeutig, es gibt keinen zweiten Ort dieses Namens, von dem die Präfektur sie unterscheiden
 * müsste.
 *
 * Also wird jetzt von lang nach kurz probiert und die erste Form genommen, die passt — dasselbe
 * Muster wie in `capital-city-copy` (`forms.find(t => titleWidth(t) <= TITLE_BODY_BUDGET)`).
 *
 * UND WAS GENAU FÄLLT, IST DIE EIGENTLICHE ENTSCHEIDUNG. Es fällt 「今日」, nicht die Präfektur
 * und nicht 「予報」. Drei Gründe, alle aus der Gegenlesung:
 *
 *   • DIE KLAMMER MUSS BLEIBEN. Die betroffenen Namen sind reines Hiragana, und die öffnende
 *     Klammer ist dort die einzige Wortgrenze. 「かすみがうらの天気」 ist eine Kette von acht Kana
 *     mit einem が in der Mitte, die man als 「かすみ・が・うらの」 zerlegen kann.
 *   • 「予報」 MUSS AUCH BLEIBEN. Ohne es reiht 「今日・明日・2週間」 zwei Zeitpunkte und eine
 *     Zeitspanne auf, und das dritte Glied steht ohne Substantiv da, das sagt, was man damit
 *     sieht — es liest sich wie ein abgeschnittener Satz, was es ja auch war.
 *   • 「今日」 IST DAS VERZICHTBARSTE GLIED. Im japanischen Suchmodell trägt 「明日」 das Gewicht
 *     (125 von 132 Listen), und der Absatz unter dem Titel nennt 今日 ohnehin.
 *
 * ── WARUM 「2週間」 RICHTIG IST, UND WARUM NICHT (07.10.2026) ──────────────────────────────
 *
 * Das Raster unter dem `forecast16`-H2 rendert SECHZEHN Zeilen, nicht vierzehn: `forecast_days=16`
 * im Fetcher, `forecastDays` ungeschnitten, `CityForecastDays` rendert jeden Eintrag, und der
 * `days14`-Schnitt weiter oben in CityWeather gehört zu anderen Abschnitten. 「2週間」 ist also
 * NICHT die Zahl des Rasters — diese Begründung stand hier beinahe, und sie wäre falsch gewesen.
 *
 * Richtig ist 「2週間」 aus einem anderen Grund: ein Titel wirbt, er beschriftet nicht. Auf einer
 * Sechzehn-Tage-Seite ist er wahr, weil die Seite mehr liefert als sie verspricht, und 「2週間」
 * ist mit 121 von 132 Listen gegen NULL für 「16日間」 der gemessene Begriff. Falsch wäre das
 * Umgekehrte: eine ÜBERSCHRIFT, die das Raster unterbietet, oder ein Versprechen, das es
 * überbietet.
 *
 * Darum sagen die ABSÄTZE, die die Tabelle beschreiben, 「2週間あまり」 und nicht 「2週間」: dort
 * ist der Satz eine Beschreibung des eigenen Inhalts, und sechzehn Zeilen sind etwas mehr als
 * zwei Wochen. Die Wendung steht in den 長期予報-Vorlagen dieser Datei schon so.
 *
 * Gemessen über alle 418 Orte greift Stufe 2 bei genau zwei (つくばみらい市, かすみがうら市) und
 * Stufe 3 bei keinem. `clampTitle` hat danach nirgends mehr etwas zu tun.
 *
 * Gekürzt wird hier weiterhin nichts: der Aufrufer gibt das Ergebnis unverändert an
 * `clampTitle`, und nach dieser Wahl hat `clampTitle` bei allen 418 Orten nichts mehr zu tun.
 *
 * ── WAS DAS TOR NICHT ANFASST ─────────────────────────────────────────────────────────────
 *
 * /ja/weather/italy/rome behält die gemeinsame Vorlage mit 「16日間予報」. Das ist für einen
 * japanischen Suchenden derselbe Mangel — er tippt 「2週間」, egal in welcher Stadt —, aber die
 * gemeinsame Vorlage trägt rund eine Million Seiten in 34 Sprachen, und der Auftrag nennt
 * ausdrücklich nur die japanischen Orte. Der Befund ist protokolliert, nicht stillschweigend
 * mitgenommen.
 */
/** Das Etikett der Route, auf EINE Klammer gebracht. Siehe die Begruendung in `jaCityTitle`:
 *  zwei Klammerpaare hintereinander sind ein Satzzeichenfehler, und die Traegerklammer (die
 *  Gemeinde) sagt mehr als die Praefektur, also gewinnt die erste. Gemeinsam genutzt von Titel
 *  und H1 — die Regel zweimal zu schreiben hiesse, sie einmal zu vergessen. */
function jaEtikett(label: string): string {
  return (label.match(/（/gu) ?? []).length > 1
    ? label.replace(/（[^）]*）\s*$/u, "")
    : label;
}

export function jaCityTitle(label: string, lang: string, place: JaStadtRef): string | undefined {
  if (!istSeiteJaJp(lang, place.countryCode)) return undefined;
  const f = jaStadtFakten(place);
  if (!f) return undefined;
  // `label` kommt lokalisiert herein (localizedCity + cityLabelWithRegion). Trägt er schon eine
  // Klammer, weil der Ort mehrdeutig ist, wird keine zweite angehängt: zwei Klammerpaare
  // hintereinander sind keine Information, sondern ein Satzzeichenfehler.
  // ZWEI KLAMMERPAARE SIND EIN SATZZEICHENFEHLER, und die Route liefert sie. Der Absatz nimmt
  // `localizedCity` (eine Klammer), der Titel aber `cityLabelWithRegion`
  // (weather/[...slug]/page.tsx:90), und das haengt bei einem mehrdeutigen Slug die Praefektur
  // als ZWEITE Klammer an. Gemessen 09.10.2026 bei genau 12 der 104 Ortsteile der Charge 4b:
  // 「甘木（朝倉市）（福岡）」, 「与野（さいたま市）（埼玉）」, 「青葉台（横浜市青葉区）（神奈川）」 —
  // letzteres 61 Einheiten, wonach `clampTitle` am 「——」 schnitt und nur 「今日」 stehen blieb.
  //
  // Der Kopf dieser Funktion sagte schon „keine zweite Klammer“, prueft aber nur, OB eine da ist,
  // und haengt dann keine DRITTE an — die zweite raeumte er nicht ab. Hier faellt sie: die
  // Traegerklammer (die Gemeinde) sagt mehr als die Praefektur, also gewinnt die erste.
  //
  // Gegatet auf die japanische Schicht und nicht in `cityLabelWithRegion` gesetzt, obwohl die
  // Regel allgemein gilt: `place-major-exonyms` fuehrt 113 geklammerte Werte in anderen
  // Sprachen, und was dort richtig ist, entscheidet nicht diese Kampagne.
  const etikett = jaEtikett(label);
  const hatKlammer = etikett.includes("（") || etikett.includes("(");
  const ohne = `${etikett}の天気——今日・明日・2週間予報`;
  if (hatKlammer || !praefekturLohnt(etikett, f.pref)) {
    // Ein geklammerter Name bekommt keine zweite Klammer — aber er kann fuer sich schon zu breit
    // sein, und dann braucht er dieselbe Leiter wie die Praefekturform. Gemessen 09.10.2026 bei
    // den 104 Ortsteilen der Charge 4b: 「青葉台（横浜市青葉区）の天気——今日・明日・2週間予報」 und
    // 「春田（名古屋市中川区）の…」 messen 51 von 49 Einheiten, weil die Bezirkskette in der Klammer
    // elf Zeichen traegt. Ohne diese Stufe schnitte `clampTitle` von hinten — und hinten steht
    // 2週間予報, das staerkste gemessene Element (121 von 132 Listen). Also faellt 今日, wie bei
    // den breiten Kana-Namen. Die Messtabelle im Kopf dieser Datei sagt warum: 今日 steht in
    // 55 von 132 Listen, 明日 in 125 — mehr als das Doppelte. (Hier stand erst „125 von 132
    // schwaecher als 明日“, was sich selbst widersprach; das zweite Gegenlese-Tor hat die
    // Zahl an der eigenen Tabelle vier Zeilen weiter oben nachgezaehlt.) Dazu steht 今日
    // ohnehin im ersten Satz des Absatzes direkt darunter, 明日 nicht immer.
    if (titleWidth(ohne) <= TITLE_BODY_BUDGET) return ohne;
    const kurz = `${etikett}の天気——明日・2週間予報`;
    return titleWidth(kurz) <= TITLE_BODY_BUDGET ? kurz : ohne;
  }
  // Von lang nach kurz, erste Form die passt. Die REIHENFOLGE ist die Entscheidung: fällt
  // zuerst 「予報」 und erst danach die Präfektur. Siehe den Kopfkommentar.
  const formen = [
    `${etikett}（${f.pref}）の天気——今日・明日・2週間予報`,
    `${etikett}（${f.pref}）の天気——明日・2週間予報`,
    ohne,
  ];
  return formen.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? ohne;
}

/**
 * Die H1 der Ortsseite eines japanischen Orts — oder `undefined`.
 *
 * ── IN DER KLAMMER STAND DAS LAND (09.10.2026) ────────────────────────────────────────────────
 *
 * `seo/locales/ja.ts` setzt 「{c}（{co}）の天気」, und `{co}` ist die LOKALISIERTE LANDESBEZEICHNUNG.
 * Auf einer japanischen Seite eines japanischen Orts heisst das 「清水町（日本）の天気」 — und davon
 * gibt es zwei: 清水町 in 北海道 und 清水町 in 静岡県. Die Klammer, die sie unterscheiden koennte,
 * sagt stattdessen etwas, das der Leser schon weiss. Dasselbe Wort steht ausserdem direkt daneben
 * in der Brotkrume.
 *
 * Die Praefektur ist die SORTIEREBENE der japanischen Suche: 「愛媛 松山 天気」, 「香川 高松 天気」,
 * 「沖縄 那覇 天気」 stehen je auf Platz 1 der verwandten Anfragen, und die Praefektur steht VOR
 * dem Stadtnamen (Messung im Kopf dieser Datei). `jaCityTitle` traegt sie seit v1.40.15; die H1
 * trug weiter das Land.
 *
 * ── WARUM DAS HIER STEHT UND NICHT IN `seo/locales/ja.ts` ─────────────────────────────────────
 *
 * Die Vorlage dort bedient ALLE japanischen Seiten, auch /ja/weather/italy/rome. Fuer Rom ist
 * 「ローマ（イタリア）の天気」 richtig und nuetzlich — eine Vorlage kann keine Praefektur kennen,
 * die es nur in Japan gibt. Die Zeile 「{c}（{co}）の天気」 ist also nicht falsch, sondern
 * unspezifisch, und der Ort fuer die Entscheidung ist diese gegatete Schicht: dasselbe Tor,
 * dieselbe Praefekturquelle und dieselbe Klammerregel wie beim Titel.
 *
 * ── DIE ZWEITE KLAMMER DARF NICHT NEU ENTSTEHEN ───────────────────────────────────────────────
 *
 * `jaCityTitle` raeumt eine zweite Klammer bewusst ab, weil zwei Klammerpaare ein
 * Satzzeichenfehler sind. Die H1 laeuft durch dieselbe Funktion (`jaEtikett`) und haengt an einen
 * schon geklammerten Namen keine weitere an: 「甘木（朝倉市）の天気」, nicht
 * 「甘木（朝倉市）（福岡県）」. Traegt der Name die Praefektur schon selbst (北茨城, 東大阪) oder
 * heisst er wie sie (東京), faellt die Klammer ganz — `praefekturLohnt` entscheidet das, und zwar
 * fuer Titel und H1 identisch.
 *
 * GEKUERZT WIRD HIER NICHTS. Eine H1 hat kein Laengenbudget — sie steht im Dokument, nicht in
 * der Ergebnisliste —, also gibt es auch keine Leiter wie beim Titel.
 */
export function jaCityH1(label: string, lang: string, place: JaStadtRef): string | undefined {
  if (!istSeiteJaJp(lang, place.countryCode)) return undefined;
  const f = jaStadtFakten(place);
  if (!f) return undefined;
  const etikett = jaEtikett(label);
  const hatKlammer = etikett.includes("（") || etikett.includes("(");
  return hatKlammer || !praefekturLohnt(etikett, f.pref)
    ? `${etikett}の天気`
    : `${etikett}（${f.pref}）の天気`;
}

/**
 * Der Klammerwert für die H1 einer NEBENANSICHT — die Präfektur statt des Landes, oder
 * `undefined`.
 *
 * ── DIE KLAMMER TRUG AUF ALLEN ANSICHTEN DAS LAND ─────────────────────────────────────────────
 *
 * `jaCityH1` hat die Hauptseite geheilt; die Nebenansichten setzen ihre H1 aber aus der
 * gemeinsamen Vorlage 「{city}（{country}）の…」 zusammen, und `{country}` ist das Land.
 * 「姫路（日本）の紫外線指数」 sagt dasselbe Nichts wie 「清水町（日本）の天気」 — und die
 * Präfektur ist die SORTIEREBENE der japanischen Suche (Messung im Kopf dieser Datei).
 *
 * GEMESSEN AM 10.10.2026, WELCHE ANSICHTEN ES ÜBERHAUPT BETRIFFT, weil eine H1-Korrektur auf
 * einer noindex-Seite richtig, aber nicht dasselbe wert ist. 15 der 23 Ansichts-H1 tragen auf
 * Japanisch 「（日本）」; davon
 *
 *   • liegen VIER auf STILLGELEGTEN Ansichten (confidence, mountain, windenergy, outdoor —
 *     `retired-views.ts`, alle antworten `noindex, follow` in jeder Sprache),
 *   • ist EINE für Japan datenlos (pollen: Japan liegt außerhalb des CAMS-Europa-Gebiets, jeder
 *     Wert null),
 *   • und bleiben ZEHN lebende Ansichten übrig: aqi, nowcast, uv, fire, heatstress, farming,
 *     solar, surf, flood, river.
 *
 * Und die sind indexierbar: der Boden für eine Nebenansicht in der Sprache VOR ORT liegt bei
 * 50.000 (`SECONDARY_CITY_MIN_POP`), und alle 200 japanischen Orte in `outlook-cities` liegen
 * darüber — der kleinste bei 142.145. Die drei Mikronischen-Ansichten dagegen sind in Japanisch
 * bei NULL indexierbaren Orten, weil sie stillgelegt sind.
 *
 * ── WARUM EIN KLAMMERWERT UND NICHT EINE EIGENE VORLAGE ───────────────────────────────────────
 *
 * Die Substantive der Ansichten stehen auf Japanisch schon in `seo/locales/ja.ts` (大気質,
 * 紫外線指数, 雨雲レーダー, 火災気象 …), muttersprachlich abgenommen. Sie hier zu wiederholen
 * hieße, zehn Zeichenketten zu verdoppeln, die dann auseinanderlaufen — und neu zu formulieren
 * hieße, zehn Strings ohne Gegenlesung einzuführen. Also bleibt die Vorlage, und nur der Wert in
 * der Klammer wechselt.
 *
 * DAFÜR KANN DIESE FUNKTION DIE KLAMMER NICHT WEGLASSEN: die Vorlage schreibt sie fest. Wo die
 * Präfektur nichts beiträgt, gibt sie darum `undefined` zurück und der Aufrufer bleibt beim Land
 * — dasselbe Verhalten wie heute, also kein Rückschritt, aber auch keine Verbesserung. Das sind
 * genau die Fälle, die `praefekturLohnt` ablehnt (der Name nennt die Präfektur schon, oder er
 * heißt wie sie: 東京, 北茨城, 東大阪) und die, deren Etikett aus der Route schon eine Klammer
 * trägt — zwei Klammerpaare hintereinander wären ein Satzzeichenfehler, und die Trägerklammer
 * sagt mehr. Gemessen sind das rund fünf Prozent der Orte; für sie bleibt 「（日本）」 stehen,
 * und das ist eine eigene, kleinere Aufgabe als diese.
 */
export function jaViewH1Klammer(label: string, lang: string, place: JaStadtRef): string | undefined {
  if (!istSeiteJaJp(lang, place.countryCode)) return undefined;
  const f = jaStadtFakten(place);
  if (!f) return undefined;
  const etikett = jaEtikett(label);
  if (etikett.includes("（") || etikett.includes("(")) return undefined;
  return praefekturLohnt(etikett, f.pref) ? f.pref : undefined;
}

/** Die Ansichten, für die ein japanischer Absatz geschrieben ist.
 *
 * Die Namen folgen DeCityView (de-city-copy), damit an den Einhängestellen nichts zu übersetzen
 * ist und beim Hinzufügen einer Ansicht nur eine Stelle zu lesen ist.
 *
 * `pollen` FEHLT, und das ist der einzige Unterschied zu den Schwesterschichten. Japan liegt
 * außerhalb des CAMS-Europa-Gebiets, aus dem Open-Meteo seine Pollenwerte bezieht — die Domäne
 * reicht 30–72 °N und 25 °W–45 °E, Japan liegt bei 130–146 °O (lib/pollen-region.ts). Jeder
 * Wert ist dort null, die Seite ist für Japan `noindex`, und die japanische Navigation führt den
 * Eintrag folgerichtig nicht: im Abruf von /ja/weather/japan/himeji steht 雨雲レーダー, aber
 * kein 花粉. Ein Absatz über Pollenarten wäre dort die Beschreibung einer leeren Seite —
 * und das ist etwas anderes als eine Seite, die nur nicht indexiert wird.
 */
export type JaCityView =
  | "weather"
  | "nowcast"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "outdoor";

/** Drei Vorlagen je Ansicht. Welche gezogen wird, entscheidet ein Hash aus Slug UND
 *  Ansichtsname — so eröffnet dieselbe Stadt auf zwei Ansichten verschieden, und zwei
 *  Nachbarstädte auf derselben Ansicht meist auch. */
export const JA_VORLAGEN: Readonly<Record<JaCityView, readonly [string, string, string]>> = {
  weather: [
    "{name}の天気は今日と明日の1時間ごとの推移から2週間以上先に続く日ごとの表までをひと続きに並べ、雨が降りそうな時間と気温の上がり下がり、風の強さをまとめて追えるようにしています。日の出と日の入りや昼の長さ・UV指数・US AQIも同じページで続けて確かめられます。",
    "{name}{prefKlammer}で明日の天気を確かめるなら、まず48時間先までの1時間ごとの値を見て、それから2週間以上先まで続く日ごとの表に目を移すと、週末までの流れを無理なく追えます。数値はECMWF・ICON・GFS・GEMといった全球モデルをもとに、{nameKurz}の座標に対して計算しています。",
    "{prefIn}{name}の天気を2週間以上先まで日ごとに見渡せる表には、日付と空のようす・最低最高気温・降水確率・風速が一行ずつ並び、今日と明日については1時間ごとの動きも続けて読めます。予報がどれくらい確かかを示す指標も同じページの下に添えてあるので、見通しの幅まで一緒に読み取れます。",
  ],
  nowcast: [
    "{name}の雨雲レーダーはこれから数時間のうちに雨が強まる時間と弱まる時間を1時間ごとの見通しとして並べ、傘を持って出るか、それとも少し待つかを決める手がかりになります。分単位の実況ではなく予報モデルが先の時間について計算した推移を並べたものです。",
    "{name}{prefKlammer}の雨雲レーダーで雨の降り出しと降り終わりの時間の目安をこれから数時間先まで確かめておけば、洗濯物を取り込む時間も自転車で出かける時間も落ち着いて決められます。表示しているのは観測の実況そのものではなくモデルが計算した見通しなので、幅を持って読むのが安全です。",
    "{chihoIn}{name}で雨雲レーダーを開くと、このあと数時間のうちの雨のゆくえを1時間ごとに追えるので、どの時間帯に降り始めてどの時間帯に上がるのか、そのおおよその並びが見えてきます。もとにしているのはOpen-Meteoの全球モデルから、{nameKurz}の座標に対して計算した値です。",
  ],
  history: [
    "{name}の過去の天気は、昨日の気温と降水から先週一週間ぶんの移り変わり、さらに去年や数年前の同じ日付の記録までを一つの流れとしてさかのぼって読めるようにまとめています。いずれも観測所一点の値ではなく、{nameKurz}の座標に対して計算した値をそろえてあります。",
    "{name}{prefKlammer}で昨日の天気を確かめたいときや、去年の同じ時期の気温と今年の気温を並べてみたいときのために、日ごとの記録を何年ぶんもさかのぼれるようにしてあります。先週一週間の推移も同じ並びでそのまま続いているのでここ数日だけを見たいときにも使えます。",
    "{prefIn}{name}で今年がこれまでどれくらい暖かかったのか寒かったのかは、過去の天気の記録を数年前の同じ時期や去年と並べて見ると、数字のうえではっきりつかめるようになります。昨日と先週一週間の値も同じ表の続きに置いてあるため近いところから順にたどれます。",
  ],
  outdoor: [
    "{name}のお出かけに向く日は、ハイキング・ランニング・サイクリング・キャンプ・バーベキューという五つの活動を0〜100で採点したアウトドア指数から見分けられます。点数のもとになっているのは日ごとの最高気温と最大風速と降水確率という三つの値です。時間ごとの値はこのページでは扱っていません。",
    "{name}{prefKlammer}でどこへ出かけるかを先に決めてから服装はそのあとで考えたいという人のために、アウトドア指数はハイキングからバーベキューまでの五つに0〜100の点をそれぞれ付けています。今日の点数だけでなく七日先までの日ごとの帯も並ぶので週末まで見渡してから出かける先を選べます。",
    "{chihoIn}{name}で今日どこへお出かけするかを選ぶなら、五つの活動それぞれに付いた0〜100の点数と、七日先まで続く日ごとの帯を同じ画面で見比べながら決められます。同じ日であっても活動によって点数の高さは変わるので五つを別々に並べて示しています。",
  ],
  longrange: [
    "{name}の長期予報は、はじめの2週間あまりを日ごとの予報として並べ、そこから先の第3〜6週はERA5の平年値をもとにした見通しに切り替わります。その見通しは平年の姿を見せるものなので当たり外れを問うより季節の進み方をつかむのに向いています。",
    "{name}{prefKlammer}の長期予報は今後6週間におよぶので、日ごとの予報が続くところと、そこから季節の平年に移るところを分けて見ておくと迷いません。切り替わったあとは第3〜6週について平年の気温と降水量の目安を週ごとの内訳としてたどれるようにしてあります。",
    "{chihoIn}{name}の1か月予報としてこのページが示すのは、日ごとの数値がそろう最初の2週間あまりと、その先の第3〜6週に季節として通常どうなるかという二段構えです。後半は日ごとの予報ではなく気候値にもとづく見通しだと断ってあるので読み分けられます。",
  ],
  besttime: [
    "{name}のベストシーズンは12か月分の平均気温と降水量、日照時間までを一つの表に収め、暑さが和らぐ月や雨の少ない月を旅の目的に合わせて自分で選べるようにしています。月ごとの数値はそのまま載せてあるのでなぜその月が向くのかを自分でたどれます。",
    "{name}{prefKlammer}へいつ行くかを決めるなら、ベストシーズンの月別表で平均気温・降水量・日照時間の三つを見比べると、何を目当てにするかで向く月が変わると分かります。暑さを避けたい人と雨を避けたい人では選ぶ月が違ってくるため向く月は一つに決まりません。",
    "{chihoIn}{name}でベストシーズンを考えるときは、月ごとの平均気温と雨の量、それに日照時間を横に並べて見比べると、どの月が自分の旅の好みに合うのかが順に見えてきます。どの月の値もそのまま表に置いてあるので好みに合わせて自分の目で読み分けられます。",
  ],
  air: [
    "{name}で大気汚染が気になる日は、US AQIの指数とPM2.5・PM10・オゾンという内訳の数値を同じ画面に並べてあるので、まとめて確かめられます。どの物質が指数を押し上げているのかが見えるので窓を開ける時間や外で体を動かす時間を選びやすくなります。",
    "{prefIn}{name}の空気の状態を一つの指数で示すUS AQIと、大気汚染の中身になるPM2.5やオゾンの値を並べているので内訳まで追えます。PM10が高い日とオゾンが高い日では気をつけ方が変わるため成分ごとに分けて読めるようにしています。",
    "{chihoIn}{name}の大気汚染をPM2.5の数字から確かめたい方に向けて、US AQIとオゾン・PM10の値まで一つの画面にまとめて並べています。指数だけで済ませず、数値が高い日に何が指数を押し上げているのかまで見ておくと対策を決めやすくなります。",
  ],
  uv: [
    "{name}の紫外線指数は朝から夕方までの時間ごとの変化として並べているので、一日のどこで強まりどこで落ち着くのかがそのまま読み取れます。日かげを選ぶ時間や日焼け止めを塗り直すタイミングをその日の形に合わせて決められるようになります。",
    "{prefIn}{name}で紫外線が気になる日にまず見ておきたいのは、暑さの感覚だけでは測れない紫外線指数が一日のなかでどう動くのかという全体の形です。指数の山が来る時間を知っていれば外で過ごす時間をずらすという選び方ができて帽子や日焼け止めの用意も決まります。",
    "{chihoIn}{name}について、その日の紫外線が何時ごろ強まり何時ごろ和らぐのかを紫外線指数の時間ごとの並びとしてそのまま見られるようにしています。外にいる時間が長い日は予定を組み替える材料になり日かげに入るきっかけも自然に見つけやすくなります。",
  ],
  heat: [
    "{name}の熱中症の備えは、環境省が公表する暑さ指数（WBGT）と、ここに並べた体感温度と一日の負担の推移を見比べて組み立てられます。朝のうちは動けても昼過ぎに重くなる日があり作業や運動をどこに置くかで受け方は大きく変わってきます。",
    "{prefIn}{name}で熱中症警戒アラートが出た日も、環境省と気象庁が出す発表を正としながら、体感温度と負担の重さが時間ごとにどう動くかを追えます。アラートが出ていない日でも湿りの強い午後は体に効いてくるため時間帯を選んで動くほうが体への負担は小さくなります。",
    "{chihoIn}{name}で熱中症に気をつけるなら、最高気温という一つの数字よりも朝から夕方にかけての体感の重さの移り方をたどるほうが役に立ちます。湿りが強い日は同じ気温でも体にこたえるため数字の見た目だけで一日の予定を決めないほうが無難です。警戒アラートの発表そのものは環境省と気象庁の情報でご確認ください。",
  ],
  fire: [
    "{name}の空気の乾き具合は、気象庁が発表する乾燥注意報とは別に、その日の乾燥と土の奥までじわじわ進む乾き方の両方として読み取れます。雨のない日が重なるほど乾きは土の深いところまで届き短い雨ではもとに戻らない状態がそのまま長く残ります。",
    "{prefIn}{name}で林野火災への注意が呼びかけられる時期は、気象庁の乾燥注意報と、雨が降らない日が続いたあとの土の乾き方をあわせて見ておけます。一日だけの数字では見えない乾きが土の奥に残ることがあり火を使う場所を選ぶときの手がかりになります。",
    "{chihoIn}{name}で野外の火を扱う予定がある日に見ておきたいのは、乾燥注意報という気象庁の発表と、地面がどこまで乾いているかという二つの目安です。空気の乾きとは別に地面の乾きも並べているので同じ日の数字から二つの乾きを読み分けられるようになります。",
  ],
  climate: [
    "{name}の平年値は、長い年数ぶんの月ごとの気温平均と降水量を表とグラフの両方に並べているので、一年の気温と雨の移り方がひと目で見渡せます。旅行の時期を決めるときや引っ越し先の一年を知りたいときの下敷きになります。",
    "{prefIn}{name}の平年値を月ごとに読み進めると、気温がどの月で折り返し、降水量がどの季節に寄っているのかが数字の形としてそのまま見えてきます。ここにあるのはある一年の実測ではなく長い年数をならした平均なので年ごとの当たり外れとは別の見方になります。",
    "{chihoIn}{name}について、長年ぶんの月ごとの平均を並べた平年値を表とグラフで見渡せる形にまとめたので、一年の寒暖と雨の配分がはっきりつかめます。どの月が暖かくどの月に雨が集まるのかを先に知っておくと旅の計画も引っ越しの支度も進めやすくなります。",
  ],
  mountain: [
    // 上空 IST VOM NAMEN GELOEST, und das ist die einzige echte Partikelnaht der Charge 4b.
    // Die Vorlage lautete 「{name}上空の高度別の…」. Fuer die 851 Gemeinden war das einwandfrei
    // (「姫路上空の」 ist das feste N+N-Kompositum, das im Wetterjapanisch ueblich ist), aber die
    // Traegerklammer der 104 Ortsteile schneidet mitten hinein: 「青戸（葛飾区）上空の」 setzt
    // nach der schliessenden ） ein SUBSTANTIV statt einer Partikel, und das Kompositum bricht.
    // Betraf 31 Zeilen, alle mit geklammertem Namen — kein ungeklammerter zieht diese Vorlage.
    // Gefunden vom ersten Gegenlese-Tor am 09.10.2026; es hat alle 42 Nahtstellen nach ）
    // ausgezaehlt und nur diese eine war keine Partikel. Der Satzinhalt ist unveraendert, der
    // Preis ein einziges Zeichen, und 「山の天気」 rueckt dadurch naeher an den Meta-Schnitt.
    "{name}の山の天気の目安として、上空の高度別の気温と風を850〜500 hPaの気圧面ごとに並べ、0 °C高度と雪線の高さもあわせて示しています。読み取っているのは地点の座標の真上にある自由大気そのものであって周辺の山の地形ではありません。",
    "{prefIn}{name}では、山の天気を見立てる目安として、気温と風が高さでどう変わるかを850・700・600・500 hPaという四つの気圧面で確かめられます。雪になる高さを示す雪線と0 °C高度の位置についても同じ並びの中にそのまま添えてあります。",
    "高度が上がるほど風は強まるため、{name}{prefKlammer}の山の天気をつかむ目安は、四つの気圧面から取った高度ごとの気温と風で立てるのが確実です。雨が雪に変わる高さと氷点下に入る高さについてもモデルが計算した値をそのまま日ごとに読み取れるようにしています。",
  ],
  solar: [
    "{name}の日射量は、朝の立ち上がりから夕方の落ち込みまでを一日の出力カーブとして並べ、日照時間の合計と雲による損失もあわせて読めます。kWpあたりの発電量と自家消費に向く時間帯は同じ画面の下に続けて並べ7日間の見通しまでたどれます。",
    "{prefIn}{name}で太陽光の発電量を見積もるなら、日射量と日照時間を時間ごとに追い、晴天指数から今日どれだけ雲に削られたかまで確かめられます。月別の標準的な日あたり発電量と推定年間発電量も同じページに添えてあるので一年の見当までつきます。",
    "季節で日の高さが変わるため、{name}{prefKlammer}の日照時間と日射量は、一日の合計だけでなく朝から夕方までの時間ごとの曲線で確かめると見当がつきます。パネルの向きを決めるときも洗濯物を干す時間を選ぶときも読む曲線は同じなので見るところを変える必要はありません。",
  ],
  wind: [
    "{name}の風速は地上10メートルからハブ高さ120メートルまで高度別に並びますが、強風や暴風の注意報・警報は気象庁の発表が優先です。風向の変わり目や突風の大きさと標準的な風車の設備利用率も同じ並びに入っていて日ごとに7日先までたどれます。",
    "{prefIn}{name}では風の予報を高度別に読み、10・80・120・180メートルの四つの高さで風速と風向がどう違うかまで確かめられます。地表では弱い日でもハブ高さの120メートルでは吹き続けていることがあり日ごとの強弱の差もそこにはっきり出ます。",
    "地表の風とハブ高さの風は別物なので、{name}{prefKlammer}の風速はハブ高さまで四つの高度に分けて読み、暴風の警報については気象庁の情報をご確認ください。日ごとの強まりと弱まりに加えて鉛直ウインドシアと設備利用率の見通しも同じ画面に並べています。",
  ],
  farming: [
    "{name}の土壌水分は、深さ81センチまでの地温と7日間の水収支とあわせて日ごとに並べ、雨のあとで土がどこまで乾いたかを数字で追えます。有効積算温度の伸びと散布に向く風の弱い時間帯も同じ画面にまとめてあるので作業の順番まで決められます。",
    "{prefIn}{name}で畑の段取りを組むなら、基準温度を上回る有効積算温度が何度日まで伸びたかと、根の届く深さまでの土壌水分の増減を日ごとに読めます。夜間に0 °C以下へ下がる日の見張りと基準ET0から見た作物の水需要も同じ並びに添えています。",
    "乾きかたは降り方で変わるため、{name}{prefKlammer}の土壌水分と有効積算温度は、一日ごとの並びとして見ると次の一週間の畑の予定を立てやすくなります。いずれもモデルの計算値であって観測値ではないため実際に畑に立ったときの様子とあわせてご覧ください。",
  ],
  soaring: [
    "{name}のサーマルは、上限となる対流境界層の高さと雲底、そして不安定度（CAPE）を朝から夕方までの時間ごとに並べ、上がれる時間帯の幅が読み取れます。持ち上げ指数と各飛行高度の風も同じ並びに添えてあるので一日の組み立てをそこで決められます。",
    "{prefIn}{name}では、サーマルと雲底の高さの時間変化から飛べる時間帯の見当はつきますが、離陸の可否は空域の情報と気象庁の発表が優先です。不安定度と持ち上げ指数の強弱も同じ時間軸に重ねてあるので立ち上がりの早い日と遅い日をはっきり見分けられます。",
    "{name}の空で不安定度が高まる時間帯と雲底が上がる時間帯を一本の軸に並べ、サーマルの立ち上がりと夕方の崩れの見当をつけられます。弱い日と強い日の違いは立ち上がる時刻にも出るので同じ一枚の図の上に重ねたまま日ごとの移り変わりとして見比べられます。",
  ],
  confidence: [
    "{name}の天気予報がどの日まで当てにできるかは、GEFSアンサンブルの約31メンバーが日最高気温でどれだけばらけているかで見当がつきます。予報信頼度はそのp10〜p90の幅から高い・中程度・低いの三段に分けて日ごとに並べ直しています。",
    "{prefIn}{name}では、天気予報が当たる日と外れやすい日が、わずかに異なる初期条件で走らせた一つのアンサンブルの中でメンバーがどれだけそろっているかで分かれます。示しているのは日最高気温のばらつきの幅であって当たった割合の記録ではありません。",
    // DIE DRITTE KANA-NAHT BLEIBT, und das ist eine Abwaegung, kein Versehen. 「ほど」 trifft
    // hier unmittelbar auf einen Kana-Ortsnamen (「ほどつくばみらい」 = acht Kana in Folge), aber
    // die Naht sitzt bei Zeichen 8 des ERSTEN Satzes: ein 、 davor macht 「メンバーが近くに集まる
    // 日ほど、」 zur ersten starken Grenze, und `composeMetaDesc` fuehrt 、 in CLAUSE und NICHT
    // in WEAK — der Meta-Vorlauf waere damit acht Zeichen lang. Die beiden anderen Naehte
    // (nowcast, history) liegen im ZWEITEN Satz und haben ihr 、 bekommen. Dazu ist diese
    // Ansicht `confidence` und damit noindex: der Preis fuer den Leser bleibt, der fuer die
    // Suche ist null. Gemessen 09.10.2026: 11 der 13 Naehte ueber sieben Kana lagen in
    // nowcast (indexierbar), die uebrigen in history und confidence (beide noindex).
    "メンバーが近くに集まる日ほど{name}{prefKlammer}の天気予報は当てにしやすく、大きく広がる日は幅のある一つの可能性として読んでおくほうが安全です。帯の幅はOpen-Meteo経由のアンサンブルから日ごとに計算し直しているので朝と夕方で数字が動きます。",
  ],
  flood: [
    "{name}の河川流量は、季節の平年値からどれだけ離れているかを日ごとに示しますが、避難の判断は市町村と河川管理者の情報が優先です。7日・30日・90日の推移と30日先までの洪水リスクも同じ画面にまとめてあるので流れの向きがつかめます。",
    "{prefIn}{name}の洪水リスクは、日ごとの河川流量が季節の平年値をどれだけ上回るかで決まりますが、避難の指示はお住まいの市町村の発表に従ってください。数値はGloFASモデルが計算した毎秒立方メートルの流量であって公式の観測記録ではありません。",
    "上流の雨は遅れて効くため、{name}{prefKlammer}の洪水の見通しは河川流量の推移まで見て読みますが、避難するかどうかは河川管理者と自治体の発表が先です。平年並みへ戻る日と再び増える日は30日先までの帯としてアンサンブルの広がりごと日ごとに示しています。",
  ],
};

// ── DIE PRÄFEKTUR IM SATZ: ZWEI PLATZHALTER, DIE SIE WEGLASSEN KÖNNEN ──────────────────────
//
// Drei unabhängige Entwurfsläufe sind an derselben Stelle auseinandergegangen, und zwei von
// ihnen haben denselben Mangel gemeldet. Gerendert lautet 「{pref}の{name}」 für die Städte, die
// wie ihre Präfektur heißen:
//
//     東京都の東京の大気汚染は…        大阪府の大阪の平年値は…
//     京都府の京都の紫外線指数は…      広島県の広島の熱中症の危険度は…
//
// Lauf A hat deshalb mitten in der Arbeit auf die Apposition 「{name}（{pref}）」 umgestellt
// (mit der Begründung, das Erste sage „kein Japaner“), Lauf B hat dieselben Renderings als
// tautologisch gemeldet, Lauf C hat die Form beibehalten. Zwölf Vorlagen waren betroffen,
// gemessen über die Faktentabelle: genau die erste Vorlage jeder Ansicht aus den Läufen B und C.
//
// Gelöst ist das hier nicht durch eine Formulierung, sondern durch die PLATZHALTER — dieselbe
// Bewegung, mit der die französische Schicht `{cadre}` zur Pflicht machte, nachdem 841 von
// 3.003 Absätzen wörtlich gleich waren: die Null wird strukturell und nicht statistisch.
//
//   {prefIn}      → 「兵庫県の」  bzw. LEER, wenn die Präfektur den Namen wiederholt
//   {prefKlammer} → 「（兵庫県）」 bzw. LEER, aus demselben Grund
//
// 「{prefIn}{name}の大気汚染」 ergibt damit 「兵庫県の姫路の大気汚染」 und 「東京の大気汚染」,
// 「{name}{prefKlammer}で」 ergibt 「姫路（兵庫県）で」 und 「東京で」. Beide Formen bleiben in
// beiden Fällen ein vollständiger Satz, weil die Präfektur in jeder Vorlage eine UMSTANDSANGABE
// ist und nie ein Satzglied, auf das sich später etwas bezieht. Das ist dieselbe Regel, die
// `de-city-copy` als „kein Rückverweis auf den INHALT des Ortssatzes“ führt, und sie ist der
// Grund, warum das Weglassen hier überhaupt gefahrlos ist.
//
// Welche von 47 Präfekturen ihren Namen mit der Stadt teilt, entscheidet `praefekturLohnt` —
// bei fünfzehn ist es so.

// ── WARUM `stableHash % 3` KEINE ZIEHUNG IST ───────────────────────────────────────────────
//
// `stable-hash.ts` rechnet `h = h * 31 + charCode`. Für kleine Moduln ist das kein Hash mehr:
// **31 ≡ 1 (mod 3)**, also ist `stableHash(s) % 3` bis auf den 32-Bit-Überlauf nichts anderes
// als die SUMME DER ZEICHENCODES modulo 3. Der Seed hier besteht aus Slug und Ansicht; weil der
// Ansichtsteil bei zwei Orten derselbe ist, hängt der Unterschied allein an der Differenz der
// Ortsquersummen — und ist die durch 3 teilbar, ziehen beide Orte auf JEDER Ansicht dieselbe
// Vorlage. Das sind dann keine zwei Ziehungen, sondern eine, zweimal aufgeschrieben.
//
// In der niederländischen Schicht ist das am 06.10.2026 gemessen worden: Groningen und
// Leeuwarden zogen auf 14 von 19 Ansichten dasselbe Skelett, erwartet waren gut sechs. Hier
// stand dieselbe Zeile, und der Zwillingswächter hätte sie nicht gefunden — er prüft den
// ANTEIL geteilter Zeichenfolgen, und zwei Orte mit derselben Vorlage teilen ohnehin fast alles.
//
// `stable-hash.ts` selbst bleibt unangetastet: rund zehn Stellen lesen es (Vergleichsgeometrie,
// Kontinentvorschläge, Feiertagsstreifen, die anderen Sprachschichten), und eine Änderung dort
// würde auf all diesen Seiten eine andere Variante ziehen. Die Mischung gehört in die
// aufrufende Schicht, also hierher.
/** Streut die hohen Bits in die niedrigen (lowbias32-Finalisierer), damit `% 3` eine Ziehung ist.
 *
 *  `Math.imul` und nicht `*`: eine gewöhnliche Multiplikation läuft in JavaScript über die 53
 *  Bits einer Gleitkommazahl und verliert genau die niedrigen Bits, die hier die Arbeit tun.
 *  Und das `>>> 0` NACH der letzten XOR ist Pflicht — eine XOR liefert in JavaScript ein
 *  Ergebnis MIT Vorzeichen, und ein negativer Modulo greift ins Leere. */
function mische(slug: string, view: string): number {
  let h = stableHash(slug, view);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

/** Füllt eine Vorlage. Die Reihenfolge ist nicht beliebig: {prefIn} und {prefKlammer} tragen
 *  selbst ein {pref} in sich, also müssen sie VOR {pref} ersetzt werden, sonst bliebe von
 *  「{prefIn}」 ein Rest stehen, den keine Regel mehr fängt. Dieselbe Falle wie bei den großen
 *  Platzhaltern in `de-city-copy` ({Praegung} vor {praegung}). */
/* WER IN DIESER DATEI EINEN DEUTSCHEN KOMMENTAR SCHREIBT: ein Auf-Zitat „ mit einem
 * ASCII-Anfuehrungszeichen zu schliessen eroeffnet dem STRING_LITERAL-Regex in
 * `cjk-punctuation.guard.test.ts` ein Literal, das hier keines ist; es laeuft bis zum
 * naechsten Anfuehrungszeichen und sammelt Kommentartext ein. Liegt darin ein CJK-Zeichen
 * neben einem ASCII-Komma, zaehlt es als Befund und die Grundlinie (15) reisst. Am
 * 09.10.2026 dreimal hintereinander passiert, einmal ueber ZWEI Zeilen hinweg (Auf-Zitat
 * oben, ASCII-Schluss unten) — eine zeilenweise Korrektur sieht das nicht. Also das
 * deutsche Schluss-Zitat “ benutzen, oder im Kommentar gar keine Zitate setzen. */
/** Traegt die Klammer des Namens eine PRAEFEKTUR — als Ganzes (千葉県) oder am Anfang
 *  (宮城県大和町)? Dann sagt sie dasselbe wie der Landesteil, nur genauer.
 *
 *  Der Aufrufer verlangt ZUSAETZLICH eine Klammer im Namen. Ohne das traefe die Pruefung
 *  auch 東京都 (dort ist `full` die Praefektur selbst) und naehme Tokio seinen Landesteil —
 *  die einzige der 851 Gemeindezeilen, die hier true gibt, nachgezaehlt am 09.10.2026. */
function traegerIstPraefektur(f: JaStadtFakten): boolean {
  return f.full === f.pref || /[県府都道]$/u.test(f.full) || f.full.startsWith(f.pref);
}

function fuellen(vorlage: string, name: string, f: JaStadtFakten): string {
  // Trägt der Name SCHON eine Klammer, kommt keine zweite dazu. `cityLabelWithRegion` klammert
  // mehrdeutige Orte selbst — 「府中（東京都）」 —, und 「府中（東京都）（東京都）」 wäre kein
  // Mehrwert, sondern ein Satzzeichenfehler. `jaCityTitle` prüft das schon; hier fehlte es, und
  // ein Muttersprachler hat es im Gegenlesen gefunden. Dasselbe gilt für {prefIn}: aus
  // 「東京都の府中（東京都）」 wird so 「府中（東京都）」.
  const hatKlammer = name.includes("（") || name.includes("(");
  const lohnt = !hatKlammer && praefekturLohnt(name, f.pref);
  return vorlage
    .replace(/\{prefIn\}/g, lohnt ? `${f.pref}の` : "")
    .replace(/\{prefKlammer\}/g, lohnt ? `（${f.pref}）` : "")
    .replace(/\{pref\}/g, f.pref)
    // {chihoIn} VOR {chiho}: der laengere Platzhalter traegt den kuerzeren in sich,
    // dieselbe Falle wie {prefIn} vor {pref}.
    //
    // 北海道 OHNE 地方. 「北海道地方」 ist beim Wetterdienst der richtige Begriff, im Text eines
    // Besuchers klingt er behoerdlich — beide Gegenlesungen haben es unabhaengig gemeldet, und
    // beim zweiten Mal mit dem Hinweis, dass es inzwischen drei Ansichten betrifft. 「北海道の
    // 江別について」 ist der natuerliche Ausdruck. Die acht uebrigen Landesteile behalten ihr
    // 地方: 「関東の江別」 waere umgekehrt zu knapp, dort IST 地方 der uebliche Ausdruck.
    // UND EIN ZWEITES TOR SEIT CHARGE 4B: traegt die Klammer des Namens selbst eine PRAEFEKTUR,
    // faellt der Landesteil. 「関東地方の大網（千葉県）」 setzt zwei Punkte derselben
    // Verwaltungsachse in einen Satzkopf, den groeberen draussen und den feineren in der
    // Klammer — und bei 「東北地方の吉岡（宮城県大和町）」 sogar drei Ebenen in der Folge
    // gross-klein-mittel, wo Japanisch immer gross nach klein geht (宮城県大和町吉岡). Das erste
    // Gegenlese-Tor nannte es „ein zusammengesetzter Datenbankschluessel“ und zaehlte 24 Zeilen.
    //
    // NUR dieser Fall, nicht jede Klammer. Dasselbe Tor hat 「近畿地方の嵐山（京都市右京区）」
    // ausdruecklich als annehmbar gewertet: die Weltgegend vorn ist im Wetterjapanisch eine
    // gewohnte Floskel, und eine Klammer mit einer GEMEINDE wiederholt den Landesteil nicht
    // woertlich. Ob sie auch dort fallen sollte, sind weitere 292 Zeilen und eine eigene Frage.
    // Geprueft wird der TRAEGER aus den Daten, nicht die Zeichenkette des Namens: eine Regex auf
    // 県府都道 in der Klammer traf 「嵐山（京都市右京区）」, weil 都 in 京都 steckt — genau die
    // Klasse, die der Kopf dieser Datei bei 「下野（栃木県）」 schon beschreibt. `f.full` traegt
    // bei den Ortsteilen den Traeger, und die Frage ist: IST er eine Praefektur (千葉県) oder
    // beginnt er mit einer (宮城県大和町)? 京都市右京区 ist beides nicht.
    .replace(/\{chihoIn\}/g, landesteilLohnt(name, f.chiho) && !(hatKlammer && traegerIstPraefektur(f))
      ? (f.chiho === "北海道" ? "北海道の" : `${f.chiho}地方の`)
      : "")
    .replace(/\{chiho\}/g, f.chiho)
    .replace(/\{full\}/g, f.full)
    // {nameKurz} ist die ZWEITE Nennung im selben Absatz: der blanke Name ohne einen
    // Klammerzusatz, den `cityLabelWithRegion` an einen mehrdeutigen Ort gehaengt hat.
    // 「府中（東京都）の大気汚染も … 値は府中（東京都）の座標に」 wiederholt den Zusatz, und
    // genau das hat der Klammer-Waechter gemeldet, nachdem {full} durch {name} ersetzt wurde.
    // {nameKurz} VOR {name}, weil der laengere Platzhalter den kuerzeren enthaelt.
    .replace(/\{nameKurz\}/g, name.replace(/\s*[（(][^）)]*[）)]\s*$/u, ""))
    .replace(/\{name\}/g, name);
}

/**
 * Der japanische Zusatzabsatz für diese Ansicht und diesen Ort — oder `undefined`.
 *
 * `undefined` kommt zurück, sobald eine der vier Bedingungen fehlt: Seitensprache Japanisch,
 * Ort in Japan, kein verdeckter Zwilling, Fakteneintrag vorhanden. Der Aufrufer reicht das
 * Ergebnis unverändert an `ViewProse` weiter, die leere Absätze ohnehin verwirft. Das Risiko
 * dieser Datei ist damit nach oben begrenzt: schlimmstenfalls fehlt ein Absatz, nie erscheint
 * ein falscher.
 */
export function jaCityCopy(view: JaCityView, lang: string, place: JaStadtRef): string | undefined {
  if (!istSeiteJaJp(lang, place.countryCode)) return undefined;
  const f = jaStadtFakten(place);
  if (!f) return undefined;
  const pool = JA_VORLAGEN[view];
  if (!pool) return undefined;
  // Der Name kommt lokalisiert herein, und ob er GETEILT ist, entscheidet, aus welchem Teil des
  // Pools gezogen wird: trägt ihn eine zweite Stadt, muss der Absatz die Lage nennen, sonst
  // steht auf zwei Seiten derselbe erste Satz (siehe GETEILTER_NAME in ja-city-facts).
  const name = localizedCity(place.name, "ja", place.countryCode);
  const auswahl = GETEILTER_NAME.has(name) ? MIT_ORTSANGABE[view] : pool;
  const vorlage = auswahl[mische(place.slug!.toLowerCase(), view) % auswahl.length]!;
  // Der Name geht LOKALISIERT in den Absatz und nie roh. Der Ortsspeicher führt die kanonische,
  // LATEINISCHE Schreibweise („Himeji“), und ungefiltert stünde mitten im japanischen Satz
  // 「Himejiの大気汚染は」 — also genau der Mangel, den diese Kampagne behebt.
  return fuellen(vorlage, name, f);
}

/**
 * Je Ansicht die Vorlagen, die die LAGE nennen — über `{prefIn}`, `{prefKlammer}` oder
 * `{chihoIn}`. Gebraucht nur für die Namen in `GETEILTER_NAME`.
 *
 * Gemessen am 07.10.2026 hat jede der 18 Ansichten mindestens eine solche Vorlage (siebzehn
 * haben zwei von drei, `soaring` eine) — der eingeschränkte Pool ist also nie leer. Die Prüfung
 * steht trotzdem hier und nicht nur im Kommentar: eine künftige Umformulierung, die die letzte
 * Ortsangabe einer Ansicht entfernt, würde sonst einen leeren Pool erzeugen und `undefined`
 * liefern, also den Absatz still verschwinden lassen.
 */
const MIT_ORTSANGABE: Readonly<Record<JaCityView, readonly string[]>> = (() => {
  const aus = {} as Record<JaCityView, readonly string[]>;
  for (const view of Object.keys(JA_VORLAGEN) as JaCityView[]) {
    const pool = JA_VORLAGEN[view];
    const mit = pool.filter((v) => /\{(?:prefIn|prefKlammer|chihoIn)\}/u.test(v));
    aus[view] = mit.length ? mit : pool;
  }
  return aus;
})();

/**
 * Umsetzung der Ansichtsnamen, die `city-vertical-context` benutzt, in die hiesigen.
 *
 * Die beiden Tabellen sind fast deckungsgleich, und genau das „fast“ ist der Grund für diese
 * Zeile: dort heißt die Regenradarseite `rain`, hier `nowcast`. Ohne die Umsetzung bliebe
 * ausgerechnet die Ansicht mit der höchsten gemessenen japanischen Nachfrage ohne Lead —
 * 「雨雲レーダー」 stand in 114 von 132 Autovervollständigungslisten, 45 Mal auf Platz 1.
 * Dieselbe Falle hat beim deutschen Gegenstück eine eigene Kommentarzeile bekommen.
 *
 * `pollen` steht hier NICHT, und das ist kein Vergessen: Japan hat keine Pollendaten
 * (siehe JaCityView). `ski`, `beach` und `surf` fehlen, weil sie kuratierte Einzelobjekte
 * und keine Städte sind, `faq` hat eine eigene Seitenform.
 */
const ANSICHT_NAMEN: Readonly<Record<string, JaCityView>> = {
  rain: "nowcast",
  uv: "uv",
  solar: "solar",
  wind: "wind",
  farming: "farming",
  heat: "heat",
  fire: "fire",
  mountain: "mountain",
  soaring: "soaring",
  confidence: "confidence",
  flood: "flood",
  air: "air",
  outdoor: "outdoor",
  besttime: "besttime",
  longrange: "longrange",
  // Diese zwei bauen ihre Beschreibung NICHT über cityVerticalDescription und rufen den Lead
  // direkt auf — dieselbe Aufteilung wie beim deutschen Gegenstück.
  climate: "climate",
  history: "history",
};

/**
 * Der japanische Lead für die Meta-Beschreibung einer Nebenansicht — oder `undefined`.
 *
 * ── DER BEFUND ────────────────────────────────────────────────────────────────────────────
 *
 * `cityVerticalDescription` stellt den sonnengeometrischen Absatz vor die Vorlage. Dessen
 * erster Satz nennt den BREITENGRAD, und genau diesen Satz behält `composeMetaDesc`. Auf
 * Japanisch lautete damit der Anfang jeder Nebenansicht:
 *
 *     「予報地点は北緯34.8度、東経134.7度にあります」
 *
 * — live so abgerufen von /ja/weather/japan/himeji am 06.10.2026. Ein Satz, zwei Zahlen
 * Unterschied, über siebzehn Ansichten und 200 Städte, und ohne das Produktwort der Ansicht.
 * Niemand sucht einen Breitengrad.
 *
 * Der Ansichtsabsatz aus `jaCityCopy` hat beides — den Ortsnamen und das gemessene Produktwort
 * — und beides schon im ERSTEN Satz, also genau dort, wo der Schnitt fällt. Darum verlangt das
 * Faktenblatt dieser Kampagne, dass der erste Satz beides trägt, und darum prüft der Wächter es.
 *
 * Fällt etwas davon aus, kommt `undefined` zurück und der Aufrufer nimmt wie bisher den
 * sonnengeometrischen Absatz. Für die 33 anderen Sprachen ändert sich nichts.
 */
export function jaVerticalLead(view: string, lang: string, place: JaStadtRef): string | undefined {
  const eigene = ANSICHT_NAMEN[view];
  return eigene ? jaCityCopy(eigene, lang, place) : undefined;
}
