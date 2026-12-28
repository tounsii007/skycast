// DEUTSCHER ZUSATZABSATZ FÜR DEUTSCHE ORTE – auf jeder Ansicht, in genau einer Sprache.
//
// ── DAS TOR, und warum es so eng ist ──────────────────────────────────────────────────────
//
// Dieser Absatz erscheint NUR, wenn beides zutrifft: die Seitensprache ist Deutsch UND der
// Ort liegt in Deutschland. Kein anderer Markt bekommt ihn, keine andere Sprache. Das ist
// keine Vorsichtsmaßnahme, sondern der Auftrag: die deutschsprachigen Seiten deutscher Städte
// sollen besser werden, ohne dass sich an den 33 übrigen Sprachen oder an den deutschen Seiten
// ausländischer Städte irgendetwas ändert. Eine Änderung an den gemeinsamen Zeichenketten
// (i18n-seo, i18n-seo-pages) hätte genau das getan – „Wetter Rom“ wäre mitgewandert.
//
// `deCityCopy` ist deshalb die einzige Tür, und sie prüft vier Dinge in dieser Reihenfolge:
// Sprache, Land, Zwillingsflag, Fakteneintrag. Fehlt eines, kommt `undefined` zurück und der
// Aufrufer rendert wie bisher. Dadurch ist das Risiko dieser Datei nach oben begrenzt: im
// schlimmsten Fall fehlt ein Absatz, nie steht ein falscher irgendwo.
//
// ── WAS DER ABSATZ LEISTEN SOLL ───────────────────────────────────────────────────────────
//
// Gemessen am 05.10.2026 über die Google-Suche, Google Trends und die Autovervollständigung
// für deutsche Städte: der Suchende tippt „wetter <stadt>“ und hängt daran ein Zeitfenster
// („heute“, „morgen“, „7 tage“, „14 tage“, „16 tage“, „wochenende“) oder eine Produktfrage
// („regenradar“, „pollenflug“, „luftqualität“, „uv index“, „klima“, „wetterrückblick“).
// Google Trends weist für Berlin „wetter in berlin“ als häufigste verwandte Anfrage aus,
// danach „wetter berlin heute“ und „wetter berlin morgen“.
//
// Daraus folgt NICHT, diese Wörter zu häufen – das ist seit zwanzig Jahren kein Rankingfaktor
// mehr und liest sich erkennbar maschinell. Es folgt zweierlei, und beides steckt in den
// Vorlagen unten:
//
//   1. JEDE ANSICHT SPRICHT IHR EIGENES DEUTSCHES PRODUKTWORT. Die Regenradarseite sagt
//      „Regenradar“ und „Niederschlagsradar“, die Pollenseite „Pollenflug“ und nennt Birke,
//      Gräser und Beifuß, die Klimaseite „Klimatabelle“. Bisher stand auf allen diesen Seiten
//      derselbe sonnengeometrische Absatz, der keines dieser Wörter enthielt.
//   2. DER ABSATZ NENNT DAS BUNDESLAND. Es ist die Entität, über die der deutsche Markt
//      Orte sortiert, und sie stand auf keiner Ortsansicht im Fließtext.
//
// ── DREI BAUREGELN, jede aus einem Fehler der ersten Fassung ──────────────────────────────
//
// Die erste Fassung dieser Vorlagen hat alle drei verletzt, und die Stichprobe über sechs
// Städte hat es sofort gezeigt. Sie stehen hier, weil sie beim nächsten Hinzufügen einer
// Ansicht genauso gelten:
//
//   A. DER ORTSSATZ STEHT ALS EIGENER SATZ, großgeschrieben. `praegung` und `zweitens` sind
//      vollständige Hauptsätze. Hinter einem Punkt ODER einem Doppelpunkt verlangt das
//      Deutsche dann die Großschreibung – „… vor den Alpen. die Winter sind kalt“ war schlicht
//      falsch. Dafür gibt es die Platzhalter {Praegung} und {Zweitens}; die kleinen Formen
//      bleiben für die Stellen mitten im Satz.
//
//   B. KEINE UNTERORDNENDE KONJUNKTION DAVOR. „Für Allergiker ist das relevant, weil
//      {zweitens}“ ergab „weil in der Flussniederung hält sich der Nebel“ – nach „weil“ muss
//      das Verb ans Ende, und ein fertiger Hauptsatz kann das nicht mehr. Also nie „weil“,
//      „dass“, „obwohl“ vor einem dieser Felder, sondern Punkt oder Doppelpunkt.
//
//   C. KEIN RÜCKVERWEIS AUF DEN INHALT DES ORTSSATZES. „{zweitens} – und genau das
//      entscheidet, ob sich Schadstoffe verdünnen“ stand über Hamburg hinter einem Satz über
//      Sturmfluten und behauptete damit einen Zusammenhang, den es nicht gibt. Über 124 Orte
//      × 19 Ansichten kann keine Vorlage wissen, wovon der Ortssatz handelt. Was nach ihm
//      kommt, steht deshalb für sich – kein „das“, kein „deshalb“, kein „genau darum“.
//
// Und eine vierte, die aus den Stadtstaaten kommt: „{name} liegt in {land}“ ergibt für Berlin,
// Hamburg und Bremen „Hamburg liegt in Hamburg“. Das Bundesland steht darum nie in einer
// Gleichsetzung mit dem Ort, sondern nur in einer Umstandsangabe („In {land} …“, „für {land}“),
// die für einen Stadtstaat genauso trägt.
//
// ── WARUM DREI VORLAGEN JE ANSICHT ────────────────────────────────────────────────────────
//
// Die Vorlage wird aus einem stabilen Hash von Slug UND Ansicht gezogen. Zwei Nachbarstädte
// auf derselben Ansicht eröffnen damit meist verschieden, und dieselbe Stadt eröffnet auf
// zwei Ansichten garantiert verschieden – sonst läse ein Besucher, der vom Regenradar auf
// den Pollenflug wechselt, zweimal denselben Satz. Zusätzlich greifen die Vorlagen abwechselnd
// auf `praegung` und `zweitens` zu (de-city-facts), sodass auch der ortsfeste Teil wechselt.
//
// TYPOGRAFIE: Halbgeviertstrich mit Leerzeichen ( – ), deutsche Anführungszeichen „…“.
// lib/seo/typography.guard prüft mit.
import { stableHash } from "./stable-hash";
import { clampTitle } from "./title-clamp";
import { localizedCity } from "@/lib/place-i18n";
import { deStadtFakten, type DeStadtFakten } from "./de-city-facts";
import { deOrtslage } from "./de-city-districts";

/** Die Ansichten, für die ein deutscher Zusatzabsatz geschrieben ist. Die Namen folgen den
 *  Schlüsseln, die `city-vertical-context` und `city-vertical-links` schon benutzen, damit an
 *  der Aufrufstelle nichts übersetzt werden muss. */
export type DeCityView =
  | "tomorrow"
  | "weekend"
  | "nowcast"
  | "pollen"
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

/** Was der Aufrufer über den Ort wissen muss – eine Teilmenge von `City`. */
export interface DeCityPlace {
  /** Optional, weil der gemeinsame Bauort der Nebenansichts-Beschreibung ihn so fuehrt. Das
   *  Tor prueft ohnehin auf exakt "DE"; fehlt der Code, faellt es wie bei jedem anderen Land. */
  countryCode?: string;
  name: string;
  slug?: string;
  /** Ein gleichnamiger Zwilling im selben Land teilt sich den Slug und darf den Text des
   *  Hauptorts NIE erben – dieselbe Regel wie beim Stadtporträt. */
  shadowed?: boolean;
}

/** Platzhalter: {name} {land} {lage} {praegung} {Praegung} {zweitens} {Zweitens}. */
type Vorlagen = readonly [string, string, string];

const VORLAGEN: Record<DeCityView, Vorlagen> = {
  tomorrow: [
    "Das Wetter morgen in {name} ist die verlässlichste Vorhersage, die ein Modell liefert – danach lässt sich planen. Der Ort liegt {lage}. {Praegung}. Der Stundenverlauf zeigt, wann es am wärmsten wird und wann der Regen kommt.",
    "{name} liegt {lage}. {Zweitens}. Für das Wetter morgen heißt das: der Stundenverlauf sagt mehr über den Tag als die Spanne zwischen Höchst- und Tiefstwert, und in {land} entscheidet oft der Vormittag.",
    "Wer in {name} für morgen plant, schaut am besten stündlich und nicht auf den Tageswert. Der Ort liegt {lage}. {Praegung}. Erst danach lohnt der Blick auf den weiteren Trend.",
  ],
  weekend: [
    "Das Wetter am Wochenende fällt in {name} zwischen Samstag und Sonntag oft verschieden aus. Der Ort liegt {lage}. {Praegung}. Beide Tage einzeln zu lesen sagt mehr als eine gemeinsame Wochenendnote.",
    "{name} liegt {lage}. {Zweitens}. Fürs Wochenende heißt das: eine Wetterlage, die am Samstag noch trägt, kann am Sonntag schon gekippt sein – in {land} wechseln die Fronten im Tagesrhythmus.",
    "Wer in {name} das Wochenende plant, liest Samstag und Sonntag am besten getrennt. Der Ort liegt {lage}. {Praegung}. Die Stundenwerte zeigen, welches der beiden Fenster das freundlichere ist.",
  ],
  nowcast: [
    "Für das Regenradar zählt bei {name} vor allem die Lage {lage}. {Praegung}. Ob eine Schauerlinie den Ort trifft oder wenige Kilometer daneben durchzieht, entscheidet sich kurzfristig – die Karte verfolgt den Niederschlag der nächsten zwei Stunden.",
    "{name} liegt {lage}. {Zweitens}. Das Niederschlagsradar zeigt minutengenau, wohin die Zellen gerade ziehen, und nicht nur, dass es irgendwann regnet.",
    "Wer in {name} auf das Regenradar schaut, will wissen, ob die nächste Stunde trocken bleibt. Der Ort liegt {lage}. {Praegung}. Neben der Zugrichtung lohnt deshalb immer der Blick darauf, aus welcher Richtung eine Zelle kommt; über {land} ziehen sie überwiegend von West nach Ost.",
  ],
  pollen: [
    "Der Pollenflug in {name} hängt am Wetter, und das Wetter an der Lage {lage}. {Praegung}. Hasel und Erle eröffnen das Jahr, die Birke folgt im Frühjahr, Gräser übernehmen bis in den Hochsommer, Beifuß und Ambrosia reichen bis in den Herbst.",
    "{name} liegt {lage}. {Zweitens}. Für Heuschnupfen heißt das: der Pollenflug ist eine Frage von Wind, Wärme und Feuchte, nicht nur des Kalenders – in {land} verschiebt sich der Beginn der Birkenblüte dadurch von Jahr zu Jahr um Wochen.",
    "Wann die Pollenbelastung in {name} einsetzt, verschiebt sich mit der Witterung. Der Ort liegt {lage}. {Praegung}. Ein warmer Vorfrühling zieht die Birkenblüte nach vorn, ein nasser Mai dämpft die Gräser; der Vier-Tage-Ausblick nennt den Höchstwert je Allergen.",
  ],
  air: [
    "Für die Luftqualität in {name} zählt vor allem, wie gut sich die Luft austauscht. Der Ort liegt {lage}. {Praegung}. Feinstaub und Stickstoffdioxid steigen in windschwachen Hochdrucklagen im Winter, bodennahes Ozon dagegen an heißen, klaren Sommernachmittagen.",
    "{name} liegt {lage}. {Zweitens}. Der Luftqualitätsindex nennt immer den Stoff, der gerade den Ausschlag gibt, und das ist in {land} im Januar ein anderer als im Juli.",
    "Die Luftqualität in {name} ist kein fester Wert, sondern eine Frage des Durchlüftens. Der Ort liegt {lage}. {Praegung}. Der Verlauf der letzten 24 Stunden zeigt, ob die Belastung gerade steigt oder abklingt.",
  ],
  uv: [
    "Der UV-Index in {name} folgt dem Sonnenstand, aber die Bewölkung entscheidet mit. Der Ort liegt {lage}. {Praegung}. In {land} liegen die höchsten Werte zwischen Mai und August, jeweils um die Mittagszeit.",
    "{name} liegt {lage}. {Zweitens}. Für den Sonnenschutz gilt: ein hoher UV-Index braucht keine Hitze – klare Apriltage liefern regelmäßig mehr UV-Strahlung als ein schwüler, dunstiger Hochsommertag.",
    "Wie stark die UV-Strahlung in {name} wird, entscheiden Sonnenhöhe und Wolken gemeinsam. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf zeigt, wann das Fenster mit der höchsten Belastung liegt und ab wann ungeschützte Haut einen Sonnenbrand riskiert.",
  ],
  climate: [
    "Die Klimawerte für {name} sind das Mittel vieler Jahre. Der Ort liegt {lage}. {Praegung}. Die Klimatabelle unten zeigt Monat für Monat, was daraus folgt – und woran sich ablesen lässt, ob ein einzelner Monat aus der Reihe fällt.",
    "{name} liegt {lage}. {Zweitens}. Die Monatsmittel sehen hier deshalb anders aus als anderswo in {land}; Durchschnittstemperatur und Niederschlagsmenge je Monat stehen in der Klimatabelle und im Klimadiagramm darunter.",
    "Das Klima in {name} ist die Summe aus Lage und Relief. Der Ort liegt {lage}. {Praegung}. Wer die Klimadaten liest, sieht darin weniger eine Prognose als den Maßstab, an dem sich das aktuelle Wetter messen lässt.",
  ],
  history: [
    "Der Wetterrückblick für {name} zeigt gemessene Werte, keine Vorhersage. Der Ort liegt {lage}. {Praegung}. Ein zu nasser oder zu trockener Monat fällt hier deshalb anders aus als im übrigen {land}.",
    "{name} liegt {lage}. {Zweitens}. Wer rückblickend wissen will, warum ein Sommer heiß oder ein Winter schneearm war, findet in dieser Lage meist schon den halben Grund; das Wetterarchiv unten reicht von gestern über die letzte Woche bis zu den zurückliegenden Jahren.",
    "Wie das Wetter in {name} tatsächlich war, lässt sich nur aus Messwerten beantworten. Der Ort liegt {lage}. {Praegung}. Davor wirkt jeder einzelne Monat entweder gewöhnlich oder eben auffällig.",
  ],
  longrange: [
    "Ein Langfristtrend für {name} sagt nichts über einen einzelnen Tag, sondern darüber, in welche Richtung die kommenden Wochen laufen. Der Ort liegt {lage}. {Praegung}.",
    "{name} liegt {lage}. {Zweitens}. Großräumige Umstellungen schlagen hier anders durch als anderswo in {land}; der 30-Tage-Trend zeigt Abweichungen vom Mittel, keine Tageswerte.",
    "Wer den Monatstrend für {name} liest, sollte wissen, woran er sich bricht. Der Ort liegt {lage}. {Praegung}. Je weiter die Vorhersage reicht, desto mehr zählt dieser ortsfeste Teil und desto weniger der einzelne Modelllauf.",
  ],
  besttime: [
    "Die beste Reisezeit für {name} ergibt sich aus der Lage {lage}. {Praegung}. Wer Wärme sucht, reist im Hochsommer; wer Städte lieber ohne Hitze sieht, findet in {land} meist im Mai und im September die angenehmeren Wochen.",
    "{name} liegt {lage}. {Zweitens}. Die Monatsübersicht unten setzt für die Reiseplanung Temperatur, Regen und Sonnenstunden nebeneinander, statt eine einzige Note zu vergeben.",
    "Wann es sich in {name} am besten reist, hängt weniger am Kalender als an der Lage {lage}. {Praegung}. Lohnend ist der Monat, in dem Wärme, Trockenheit und Tageslänge am günstigsten zusammentreffen.",
  ],
  heat: [
    "Hitzebelastung ist in {name} eine Frage von Lage und Bebauung zugleich. Der Ort liegt {lage}. {Praegung}. Entscheidend ist nicht die Mittagsspitze, sondern ob die Nacht noch abkühlt – Tropennächte belasten den Kreislauf stärker als ein heißer Nachmittag.",
    "{name} liegt {lage}. {Zweitens}. Die gefühlte Temperatur rechnet Feuchte und Wind mit ein und liegt bei Hitze oft deutlich neben dem Thermometerwert; amtliche Hitzewarnungen des Deutschen Wetterdienstes für {land} gehen dieser Einschätzung immer vor.",
    "Wie stark die Hitze in {name} wirkt, entscheidet die Luftfeuchte mit. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf unten zeigt, wann die Belastung ihren Höhepunkt erreicht und wann Lüften sich lohnt.",
  ],
  fire: [
    "Die Waldbrandgefahr rund um {name} folgt der Trockenheit. Der Ort liegt {lage}. {Praegung}. In {land} steigt das Risiko typischerweise nach längeren niederschlagsfreien Phasen im Frühjahr und im Hochsommer.",
    "{name} liegt {lage}. {Zweitens}. Für die Brandgefahr zählt weniger ein einzelner heißer Tag als die Summe der trockenen davor; Wind erhöht sie zusätzlich, weil er Feuer trägt und Böden austrocknet.",
    "Ob in der Umgebung von {name} Waldbrandgefahr besteht, entscheidet die Austrocknung des Bodens. Der Ort liegt {lage}. {Praegung}. Amtliche Warnstufen des zuständigen Dienstes gehen dieser Einschätzung immer vor.",
  ],
  mountain: [
    "Bergwetter ändert sich mit jedem Höhenmeter. Rund um {name} gilt das besonders: Der Ort liegt {lage}. {Praegung}. Die Höhenstaffel unten zeigt, wie weit Temperatur und Wind zwischen Boden und Höhe auseinandergehen.",
    "{name} liegt {lage}. {Zweitens}. Wer in {land} in die Höhe geht, plant nach der Höhenlage und nicht nach dem Wert am Boden – die Nullgradgrenze entscheidet, ob oben Regen oder Schnee fällt.",
    "Für das Höhenwetter bei {name} zählt der Unterschied zwischen Boden und Höhe. Der Ort liegt {lage}. {Praegung}. Wind und Sicht verschlechtern sich mit der Höhe meist schneller als die Temperatur.",
  ],
  solar: [
    "Der Solarertrag in {name} hängt an Sonnenstunden und Bewölkung. Der Ort liegt {lage}. {Praegung}. In {land} liegt der Ertrag zwischen Mai und August um ein Vielfaches über dem der Wintermonate.",
    "{name} liegt {lage}. {Zweitens}. Für eine Photovoltaikanlage ist nicht die Höchsttemperatur entscheidend – Module liefern an kühlen, klaren Tagen eher mehr als an heißen, dunstigen.",
    "Wie viel eine Solaranlage in {name} liefert, entscheidet die Globalstrahlung. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf zeigt, wann das Ertragsfenster beginnt und wann es wieder schließt.",
  ],
  wind: [
    "Für die Windenergie zählt bei {name} weniger die Böe als die stetige Windgeschwindigkeit in Nabenhöhe. Der Ort liegt {lage}. {Praegung}.",
    "{name} liegt {lage}. {Zweitens}. Relief und Rauigkeit der Umgebung bestimmen, wie viel vom großräumigen Wind über {land} unten ankommt; die Höhenstaffel rechnet das für mehrere Nabenhöhen durch.",
    "Wie windig es in {name} wird, hängt an der Lage {lage}. {Praegung}. Weil die Leistung mit der dritten Potenz der Windgeschwindigkeit steigt, machen schon kleine Unterschiede im Jahresmittel viel aus.",
  ],
  farming: [
    "Für die Landwirtschaft rund um {name} zählen Bodenfeuchte und Temperatursumme mehr als der einzelne Regentag. Der Ort liegt {lage}. {Praegung}.",
    "{name} liegt {lage}. {Zweitens}. Aussaat, Blüte und Ernte verschieben sich dadurch gegenüber anderen Teilen von {land}; Wind, Feuchte und Niederschlag bestimmen zusammen, wann ein Spritzfenster offen steht.",
    "Ob rund um {name} gearbeitet werden kann, entscheidet weniger die Temperatur als die Bodenfeuchte und die Abtrocknung. Der Ort liegt {lage}. {Praegung}. Spätfröste bleiben das Risiko des Frühjahrs.",
  ],
  soaring: [
    "Die Thermik rund um {name} entsteht dort, wo der Boden sich schneller erwärmt als die Luft darüber. Die Lage {lage} formt genau das. {Praegung}.",
    "{name} liegt {lage}. {Zweitens}. Für den Segelflug in {land} steigt die Basis mit der Erwärmung des Vormittags, und die beste Phase liegt meist zwischen dem späten Vormittag und dem frühen Nachmittag.",
    "Wie tragfähig die Thermik bei {name} wird, hängt an Einstrahlung und Schichtung. Der Ort liegt {lage}. {Praegung}. Eine Inversion deckelt den Tag, auch wenn die Sonne scheint.",
  ],
  confidence: [
    "Die Vorhersagesicherheit für {name} hängt auch am Ort selbst. Er liegt {lage}. {Praegung}. Kleinräumige Effekte sind für ein globales Modellgitter die schwerste Aufgabe.",
    "{name} liegt {lage}. {Zweitens}. An solchen Übergängen liegen die Modelle am weitesten auseinander. Hohe Übereinstimmung heißt nicht, dass die Vorhersage stimmt, sondern dass die Modelle sich einig sind – in {land} wie überall sonst.",
    "Die Vorhersagesicherheit für {name} ist an ruhigen Hochdrucktagen hoch und an Fronttagen niedrig. Der Ort liegt {lage}. {Praegung}. Die Modelle unten zeigen, wie weit ihre Läufe für diesen Zeitraum auseinandergehen.",
  ],
  flood: [
    "Für den Pegel bei {name} zählt weniger der Regen vor Ort als der flussaufwärts. Der Ort liegt {lage}. {Praegung}. Der Pegel reagiert darum mit Verzögerung auf das, was weiter oben im Einzugsgebiet niedergeht.",
    "{name} liegt {lage}. {Zweitens}. Ein Dauerregen im Einzugsgebiet wirkt sich am Pegel mit Verzögerung aus, Schmelzwasser im Frühjahr zusätzlich; amtliche Meldungen der für {land} zuständigen Behörde gehen jeder Modellaussage vor.",
    "Ob der Pegel bei {name} steigt, entscheidet das Einzugsgebiet oberhalb. Der Ort liegt {lage}. {Praegung}. Der Abflussverlauf unten zeigt die modellierte Entwicklung der kommenden Tage.",
  ],
  outdoor: [
    "Ob sich in {name} ein Tag im Freien lohnt, entscheidet selten die Temperatur allein. Der Ort liegt {lage}. {Praegung}. Wind und Regenwahrscheinlichkeit zusammen sagen mehr über einen Lauf oder eine Radtour als der Höchstwert.",
    "{name} liegt {lage}. {Zweitens}. Fürs Wandern, Radfahren und Laufen zeigen die Stundenwerte, welches Fenster am Tag das freundlichste ist – in {land} ist das öfter der Vormittag als der Nachmittag.",
    "Wer in {name} wandern, laufen oder Rad fahren will, plant am besten nach dem Stundenverlauf. Der Ort liegt {lage}. {Praegung}. Ein kurzer Schauer verschiebt einen Nachmittag, eine Staulage den ganzen Tag.",
  ],
};

/** Erster Buchstabe groß – für die Stellen, an denen ein Ortssatz einen Satz ERÖFFNET.
 *  `toLocaleUpperCase("de")` statt `toUpperCase()`: im Deutschen ist das derselbe Griff, aber
 *  die Absicht steht damit im Code und nicht nur im Kommentar. */
function grossAmAnfang(satz: string): string {
  return satz.charAt(0).toLocaleUpperCase("de") + satz.slice(1);
}

/** Füllt eine Vorlage. Der Name wird NIE gebeugt: alle Vorlagen setzen ihn in Positionen, in
 *  denen ein deutscher Ortsname seine Nennform behält (Nominativ, Akkusativ, Dativ nach „in“,
 *  „für“, „bei“) – der Genitiv („Berlins“) kommt in keiner Vorlage vor, weil er als Einziger
 *  eine Endung verlangt und bei mehrteiligen Namen falsch wäre.
 *
 *  Die GROSSEN Platzhalter zuerst: ersetzte man {praegung} vorher, bliebe von {Praegung} ein
 *  „{P“ stehen, das keine Regel mehr fängt. */
function fuellen(vorlage: string, name: string, f: DeStadtFakten): string {
  return vorlage
    .replace(/\{Praegung\}/g, grossAmAnfang(f.praegung))
    .replace(/\{Zweitens\}/g, grossAmAnfang(f.zweitens))
    .replace(/\{praegung\}/g, f.praegung)
    .replace(/\{zweitens\}/g, f.zweitens)
    .replace(/\{name\}/g, name)
    .replace(/\{land\}/g, f.land)
    .replace(/\{lage\}/g, f.lage);
}

/**
 * Der deutsche Zusatzabsatz für diese Ansicht und diesen Ort – oder `undefined`.
 *
 * `undefined` kommt zurück, sobald eine der vier Bedingungen fehlt: Seitensprache Deutsch,
 * Ort in Deutschland, kein gleichnamiger Zwilling, Fakteneintrag vorhanden. Der Aufrufer
 * reicht das Ergebnis unverändert an `ViewProse` weiter, die leere Absätze ohnehin verwirft.
 */
export function deCityCopy(view: DeCityView, lang: string, place: DeCityPlace): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  if (place.shadowed) return undefined;
  const f = deStadtFakten(place.slug);
  if (!f) return undefined;
  const pool = VORLAGEN[view];
  if (!pool) return undefined;
  // Slug UND Ansicht im Hash: so eröffnet dieselbe Stadt auf zwei Ansichten verschieden, und
  // zwei Nachbarstädte auf derselben Ansicht meist auch.
  const vorlage = pool[stableHash(place.slug!.toLowerCase(), view) % pool.length];
  // Der Name kommt LOKALISIERT in den Absatz, nicht roh. Der Ortsspeicher führt die kanonische
  // Schreibweise, und die ist für die großen Städte ein Exonym („Munich“, „Cologne“,
  // „Nuremberg“). Ungefiltert stünde mitten im deutschen Satz „Wer die Wettervorhersage für
  // Munich aufruft“ – genau der Fehler, den die Metadaten der Wetterseite am 22.08.2026 trugen.
  return fuellen(vorlage, localizedCity(place.name, "de", place.countryCode), f);
}

/**
 * Ein kurzes deutsches Ortsporträt aus den Fakten – für deutsche Städte, die KEIN
 * handgeschriebenes Porträt haben. Oder `undefined`.
 *
 * ── WARUM ─────────────────────────────────────────────────────────────────────────────────
 *
 * `city-desc-overrides` deckt 124 deutsche Städte ab, und jeder weitere Schlüssel dort kostet
 * 34 übersetzte Absätze. Die 49 Städte, die dieser Lauf hinzugenommen hat (Gütersloh, Witten,
 * Hanau, Friedrichshafen …), haben deshalb keines – und auf ihrer Wetterseite stand damit
 * zweierlei nicht:
 *
 *   • kein Ortsabsatz. Nur der aus Breitengrad und Hash gebaute Klimaeinstieg, der für jede
 *     Stadt derselben Breite gleich ausfällt.
 *   • kein Snippet-Lead. `composeMetaDesc` bekam `undefined` und gab die blanke Vorlage
 *     zurück, auf 160 Zeichen gekappt: „… Luftfeuchtigkeit und Wind, dazu die stündliche
 *     und die“. Ein Satzfragment als Google-Beschreibung, und der Ortsname kam darin nur
 *     im ersten Drittel vor.
 *
 * Zwei Sätze aus Lage und Prägung lösen beides: der Ort ist benannt, der erste Teilsatz steht
 * für sich, und der Inhalt ist ortsgenau statt aus einer Breitengradformel.
 *
 * ── DIE RANGFOLGE ─────────────────────────────────────────────────────────────────────────
 *
 * Das handgeschriebene Porträt hat IMMER Vorrang. Es ist länger, reicher und von einem
 * Muttersprachler geschrieben; dies hier ist der Lückenfüller, nicht sein Ersatz. Der Aufrufer
 * schreibt darum `cityDescOverride(…) ?? deCityProfile(…)` und nie umgekehrt.
 */
/**
 * Ein Satz zur LAGE für deutsche Ortsseiten ohne Fakteneintrag – fast alle sind Stadtteile.
 *
 * Gemessen an der Produktion am 08.10.2026: 148 der 160 deutschen Sitemap-Slugs ohne
 * Fakteneintrag sind INDEXIERBAR und trugen deshalb alle dieselbe blanke Vorlage als Snippet
 * („Aktuelles Wetter für Altona, Deutschland: Temperatur, gefühlte Temperatur …"). Ein Satz zur
 * Lage macht daraus ein Snippet, das den Ort einordnet – und beantwortet die Frage, die bei
 * mehrdeutigen Namen zuerst kommt: WELCHES Kreuzberg, welches Niendorf, welches Linden. Die
 * Autovervollständigung zeigt, dass das keine erfundene Frage ist: `wetter kreuzberg ` führt auf
 * die Rhön, `wetter niendorf ` auf die Ostsee, `wetter linden ` nach Hessen.
 *
 * Mehr als die Lage steht hier nicht, und das ist Absicht – die Begründung steht in
 * de-city-districts.ts. Kurz: über die Wetterunterschiede zwischen den Stadtteilen EINER Stadt
 * liegen keine Daten vor, und der Satz behauptet Position, nicht Zugehörigkeit.
 */
function deOrtslageSatz(place: DeCityPlace): string | undefined {
  const lage = deOrtslage(place.slug);
  if (!lage) return undefined;
  const name = localizedCity(place.name, "de", place.countryCode);
  // Der Bezugsort MUSS durch localizedCity: in lib/outlook-cities, aus dem die Zuordnung stammt,
  // stehen die englischen Exonyme. Ohne diese Zeile stand im deutschen Snippet „nordöstlich von
  // Munich" – gemessen betrifft das Munich, Cologne, Nuremberg und Hanover.
  const ort = localizedCity(lage.ort, "de", "DE");
  // Unter zwei Kilometern ist die Himmelsrichtung Rauschen: St. Pauli liegt 1,9 km vom Hamburger
  // Zentrum, St. Johann 1,0 km von Saarbrücken – beide sind die Mitte und nicht ihr Rand.
  if (lage.km < 2) return `${name} liegt mitten in ${ort}.`;
  return `${name} liegt rund ${Math.round(lage.km)} km ${lage.richtung} von ${ort}.`;
}

export function deCityProfile(lang: string, place: DeCityPlace): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  if (place.shadowed) return undefined;
  const f = deStadtFakten(place.slug);
  if (!f) return deOrtslageSatz(place);
  const name = localizedCity(place.name, "de", place.countryCode);
  // BEIDE Praegungssaetze, nicht nur einer. Mit nur einem waere dieser Absatz eine echte
  // Teilmenge genau der Nebenansicht, deren Vorlage denselben Satz gezogen hat - zwei Seiten
  // derselben Stadt mit identischem Text. Mit beiden teilt jede Ansicht hoechstens die Haelfte.
  return `${name} liegt ${f.lage}. ${grossAmAnfang(f.praegung)}. ${grossAmAnfang(f.zweitens)}.`;
}

/**
 * Der <title> der Wetterseite eines deutschen Ortes auf Deutsch – oder `undefined`.
 *
 * ── DER BEFUND, an der Produktion gemessen (05.10.2026) ───────────────────────────────────
 *
 * Die gemeinsame deutsche Vorlage lautet „Wetter {c} heute – stündlich & 16-Tage-Vorhersage“.
 * Ausgeliefert wurde:
 *
 *     <title>Wetter Berlin heute – stündlich — Weathervio</title>
 *
 * `clampTitle` hält 62 Zeichen samt Markenzusatz ein und kürzt dafür den beschreibenden
 * Schwanz auf das längste Listenpräfix, das noch passt. Das Präfix war „stündlich“ – und
 * damit fiel „16-Tage-Vorhersage“ auf JEDER deutschen Stadtseite heraus. Die Vorlage selbst
 * ist nicht zu lang; die Reihenfolge ihres Schwanzes ist für den deutschen Markt falsch.
 *
 * Was der deutsche Markt tatsächlich sucht (Autovervollständigung über zwölf Städte und die
 * Trends-Liste „Ähnliche Suchanfragen“ für Berlin, beide 05.10.2026): nach „wetter <stadt>“
 * kommen die Tagesfenster, nicht die Stunde. Für jede geprüfte Stadt standen „14 tage“,
 * „7 tage“ und „16 tage“ auf den Plätzen 2 bis 5, „heute“ und „morgen“ dahinter; „stündlich“
 * tauchte in keiner der zwölf Listen unter den ersten zehn auf. Trends gibt für Berlin
 * „wetter berlin heute“ 72, „wetter berlin morgen“ 37 und „16 tage wetter berlin“ 36 – jeweils
 * gegen 100 für die Kopfanfrage.
 *
 * Darum hier: „Wetter {c} heute & morgen – 16 Tage“. Drei Entscheidungen stecken darin:
 *
 *   • „Wetter {c} heute“ bleibt ZUSAMMENHÄNGEND. Es ist die zweithäufigste Anfrage überhaupt,
 *     und ein Trennzeichen mittendrin („Wetter Berlin – heute“) zerschnitte genau die Phrase,
 *     die der alte Titel richtig hatte. Verbessert werden sollte sein Schwanz, nicht sein Kopf.
 *   • Der Schnittpunkt liegt VOR dem Tagesfenster, nicht dahinter. Der Deckel kürzt am letzten
 *     Trennzeichen, das noch passt; steht es hier, verliert ein langer Ortsname den
 *     16-Tage-Trend und behält „heute & morgen“ – statt umgekehrt.
 *
 * ── 09.10.2026: „-Trend“ GESTRICHEN, und das war kein Geschmack ────────────────────────────
 *
 * Der Schwanz hieß „– 16-Tage-Trend“ und kostete 16 Einheiten. Gemessen über alle 603 deutschen
 * Ortsnamen behielten ihn nur 482; 121 verloren ihn an den Deckel, darunter Frankfurt am Main,
 * Gelsenkirchen, Mönchengladbach, Braunschweig, Halle (Saale) und Ludwigshafen am Rhein — also
 * GROSSE Städte, weil dort der Name lang ist.
 *
 * Und der Grund war nicht Platzmangel. Der gekürzte Titel von Gelsenkirchen ist 48 Einheiten
 * breit bei einem Budget von 62: vierzehn Einheiten lagen ungenutzt, weil ein Schwanz von 16
 * nicht passt und darum GANZ wegfällt. Mit „– 16 Tage“ (10 Einheiten) behalten 566 von 603 das
 * Horizontwort — 84 mehr —, und es kostet nichts: „morgen“ steht weiter in allen 603, überbreit
 * bleibt der eine dokumentierte Fall.
 *
 * „16 Tage“ ist außerdem die Form, die GESUCHT wird (`wetter <stadt> 16 tage`) und die
 * wetter.com selbst in der Navigation führt; „16-Tage-Trend“ war unsere eigene Wortschöpfung.
 *
 * Zwei Varianten sind dabei durchgefallen, und beide aus messbaren Gründen:
 *   • „heute – 16 Tage & morgen“ holt 601, kostet aber 37 Namen das „morgen“.
 *   • „heute, morgen & 16 Tage“ holt alle 603 und schickt 33 Titel ÜBER das Budget — der Deckel
 *     findet dort kein Trennzeichen mehr, das er opfern könnte. Ungeschnitten und zu lang ist
 *     immer ein Befund, nie ein Erfolg.
 *
 * Das VERSPRECHEN bleibt unverändert sechzehn Tage, und das ist der Punkt: die Hauptseite liefert
 * sechzehn (siehe die Begründung in alpine-city-copy.ts), der Titel bewirbt sechzehn.
 *   • „stündlich“ fällt weg. Es stand in keiner der zwölf geprüften Autovervollständigungen
 *     unter den ersten zehn, und der Platz, den es belegte, kostete den Begriff mit der
 *     höchsten Nachfrage.
 *
 * WARUM NICHT DIE GEMEINSAME VORLAGE: sie trägt auch /de/weather/italy/rome. Eine Änderung
 * dort wäre eine Änderung an deutschen Seiten AUSLÄNDISCHER Orte – außerhalb dessen, was
 * dieser Lauf anfassen soll. Das Tor ist dasselbe wie bei `deCityCopy`.
 *
 * Der Aufrufer gibt das Ergebnis unverändert an `clampTitle` weiter; gekürzt wird hier nichts.
 */
const CITY_TITEL = "Wetter {ort} heute & morgen – 16 Tage";

/**
 * Für den Wächter: die rohe Vorlage des Haupt-Ortstitels.
 *
 * Sie steht hier aus demselben Grund wie `FR_CITY_TITRE` in fr-city-copy.ts. Die Prüfung in
 * forecast-horizon.test.ts las bis zum 09.10.2026 den QUELLTEXT dieser Datei mit der Nadel
 * /return `Wetter \$\{label\} heute & morgen – (\d+)-Tage-Trend`/, und 5ea2f153 (v1.40.45) hat
 * den Schwanz gemessen auf „– 16 Tage“ gekürzt. Die Nadel zeigte danach ins Leere — derselbe
 * Ausfall, den dieselbe Datei für fr und pt schon zweimal dokumentiert hat.
 *
 * Ein Export kann nicht blind werden: eine umformulierte Vorlage kann die Prüfung nur noch
 * widerlegen, nicht mehr übersehen. Und weil ein Export auch von der Funktion abdriften könnte,
 * die er beschreibt, prüft der Wächter BEIDE Seiten — die Zahl in der Vorlage und den Titel, den
 * `deCityTitle` daraus wirklich baut.
 */
export const DE_CITY_TITEL: string = CITY_TITEL;

export function deCityTitle(label: string, lang: string, place: DeCityPlace): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  // Funktion statt Zeichenkette als Ersatz: in `String.replace` wäre ein `$` im Ortsnamen ein
  // Steuerzeichen ($&, $'), und der Name kommt von außen.
  return CITY_TITEL.replace("{ort}", () => label);
}

/**
 * Übersetzung der Ansichtsnamen, die `city-vertical-context` benutzt, in die hiesigen.
 *
 * Die beiden Tabellen sind fast deckungsgleich, und genau das „fast“ ist der Grund für diese
 * Zeile: dort heißt die Regenradarseite `rain`, hier `nowcast`. Ohne die Umsetzung bliebe
 * ausgerechnet die Ansicht mit der höchsten gemessenen Nachfrage ohne deutschen Lead – Google
 * Trends weist „regenradar“ über zwölf Monate ein Vielfaches von „pollenflug“ und
 * „klimatabelle“ aus, mit dem Höhepunkt in der Gewittersaison.
 *
 * `undefined` für alles, wofür es hier keine Vorlage gibt: `ski`, `beach` und `surf` sind
 * kuratierte Einzelobjekte und keine Städte, und `faq` hat eine eigene Seitenform.
 */
const ANSICHT_NAMEN: Record<string, DeCityView> = {
  rain: "nowcast",
  tomorrow: "tomorrow",
  weekend: "weekend",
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
  // Diese drei bauen ihre Beschreibung NICHT ueber cityVerticalDescription - sie haben keinen
  // sonnengeometrischen Absatz und setzten bisher die blanke Vorlage. Ihre Routen rufen
  // deVerticalLead darum direkt auf, und darum stehen sie hier mit.
  pollen: "pollen",
  climate: "climate",
  history: "history",
};

/**
 * Der deutsche Lead für die Meta-Beschreibung einer Nebenansicht – oder `undefined`.
 *
 * ── DER BEFUND ────────────────────────────────────────────────────────────────────────────
 *
 * `cityVerticalDescription` stellt seit jeher den sonnengeometrischen Absatz vor die Vorlage.
 * Das war richtig, solange es nichts Besseres gab: er ist für jede Stadt exakt, bleibt über
 * Crawls stabil und liegt in allen 34 Sprachen vor. Nur beginnt er mit dem Breitengrad, und
 * genau dieser erste Satz ist es, den `composeMetaDesc` behält. Auf Deutsch lauteten damit die
 * Snippets sämtlicher Nebenansichten deutscher Städte:
 *
 *     „Berlin liegt bei 52,5°N. Zur Sonnenwende im Juni …"
 *     „Kiel liegt bei 54,3°N. Zur Sonnenwende im Juni …"
 *
 * Ein Satz, eine Zahl Unterschied – über 18 Ansichten und 173 Städte. Für die deutsche Suche
 * sagt er nichts: niemand sucht einen Breitengrad, und das Produktwort der Ansicht
 * („Regenradar", „Pollenflug", „Luftqualität") steht nicht darin.
 *
 * Der Ansichtsabsatz aus `deCityCopy` hat beides – das Produktwort und den Ort – und schon in
 * seinem ERSTEN Teilsatz, also genau dort, wo der Schnitt fällt.
 *
 * Fällt etwas davon aus, kommt `undefined` zurück und der Aufrufer nimmt wie bisher den
 * sonnengeometrischen Absatz. Für die 33 anderen Sprachen ändert sich nichts.
 */
export function deVerticalLead(view: string, lang: string, place: DeCityPlace): string | undefined {
  const eigen = ANSICHT_NAMEN[view];
  return eigen ? deCityCopy(eigen, lang, place) : undefined;
}

/**
 * Der <title> einer NEBENANSICHT eines deutschen Ortes auf Deutsch – oder `undefined`.
 *
 * ── DERSELBE BEFUND WIE BEI DER WETTERSEITE, nur weiter unten ─────────────────────────────
 *
 * `clampTitle` hält 62 Einheiten samt Markenzusatz ein und kürzt dafür den beschreibenden
 * Schwanz. Zwei deutsche Ansichtsvorlagen liegen darüber und verlieren ihn deshalb bei JEDER
 * Stadt (gemessen am 05.10.2026, Budget für den Rumpf ist 49):
 *
 *     Regenradar {city} – Regen in den nächsten 2 Stunden   51 → „Regenradar Berlin – Regen"
 *     UV-Index {city} – Sonnenschutz & 7-Tage-Vorhersage    50 → „UV-Index Berlin – Sonnenschutz"
 *
 * Der Regenradar-Titel endet damit auf dem nackten Wort „Regen" – der Deckel behält das
 * längste Listenpräfix, und das ist hier ein Satzanfang ohne Fortsetzung. Ausgerechnet
 * bei der Ansicht, die Google Trends über zwölf Monate als die mit weitem Abstand
 * nachfragestärkste ausweist (gegen „pollenflug" und „klimatabelle"). Die UV-Seite verliert
 * „7-Tage-Vorhersage" und behält „Sonnenschutz", ein Wort, das in keiner der geprüften
 * Autovervollständigungen vorkam.
 *
 * ── WAS STATTDESSEN DRINSTEHT ─────────────────────────────────────────────────────────────
 *
 * Gemessen über die Autovervollständigung und „Wird auch oft gesucht":
 *   • Regenradar: `regenradar <stadt>` plus heute · jetzt · stündlich · morgen · 7 Tage.
 *     Die beiden Marktführer titeln „RegenRadar Köln" und „Regenradar Köln – Regnet es jetzt
 *     in Köln?" – die Frageform ist die Suchformel selbst.
 *   • UV: `uv index <stadt>` plus heute (häufigste Ergänzung) · morgen · stündlich.
 *
 * KEIN Fakteneintrag nötig: das hier hängt nur an Sprache und Land und gilt deshalb für JEDEN
 * deutschen Ort, nicht nur für die 173 mit Ortsfakten. Die gemeinsame Vorlage bleibt
 * unangetastet – sie trägt auch /de/rain-nowcast/italy/rome.
 *
 * ── DER DECKEL SITZT IN `deViewTitle`, NICHT BEIM AUFRUFER ────────────────────────────────
 *
 * Hier stand bis zum 09.10.2026 „Der Aufrufer reicht das Ergebnis an `clampTitle` weiter;
 * gekürzt wird hier nichts." Der zweite Halbsatz war richtig, der erste falsch, und das ist
 * die teurere Hälfte: die Route schreibt `deViewTitle(…) ?? ps(…)`, und nur der `ps()`-Zweig
 * geht durch `maybeClampTitle`. Diese Umgehung reichte ihr Ergebnis unverändert in die
 * Next-Metadaten. Dieselbe Behauptung stand gleichlautend in der italienischen,
 * niederländischen und griechischen Schicht; die portugiesische hatte es am 06.10. gemessen
 * und den Deckel nach innen geholt, die französische am 08.10. nachgezogen.
 *
 * Der Einbau kostet die deutschen Vorlagen NICHTS, und das ist kein Zufall, sondern die Folge
 * davon, dass sie von Anfang an gegen `clampTitle` gemessen wurden (die Zahlen oben und bei
 * `solar`). Nachgemessen am 09.10.2026 über alle 603 Namen der Ortstabelle, Budget 49:
 *
 *     Ansicht      Kopf (längster Name)  über Budget  Schwanz ganz weg
 *     rain         40                    0            4  (1 %)
 *     uv           44                    0            68 (11 %)
 *     climate      42                    0            11 (2 %)
 *     pollen       46                    0            7  (1 %)
 *     air          48                    0            33 (5 %)
 *     solar        41                    0            25 (4 %)
 *
 * Kein Kopf überschreitet, kein Titel verliert den Ortsnamen, und der breiteste Name des
 * Korpus — „Heppenheim an der Bergstraße" mit 29 Einheiten — passt bei allen sechs in den
 * Kopf. Es war also nichts zu kürzen, nur einzuhängen; der Wächter fährt die Zahlen über die
 * ganze Tabelle und nicht an einem Beispielort.
 *
 * `keep` bekommt den Ortsnamen, damit der Schnitt nie zwei Städte auf denselben Titel
 * zusammenfallen lässt.
 */
const ANSICHT_TITEL: Partial<Record<DeCityView, (ort: string) => string>> = {
  nowcast: (c) => `Regenradar ${c} – Regen jetzt, heute & morgen`,
  uv: (c) => `UV-Index ${c} heute – 7-Tage-Vorhersage`,
  // „Klimatabelle" statt „Klima von": gemessen am 06.10.2026 über die Autovervollständigung.
  // `klimatabelle <stadt>` trägt eine ganze Fortsetzungsreihe (2026 · 2025 · 2024 · Oktober ·
  // April · März), `wetter <stadt> klimatabelle` existiert ebenfalls — `klima von <stadt>` ist
  // dagegen keine Suchformel, sondern Lexikondeutsch. Google Trends weist als Nachbaranfragen
  // „Klimadiagramm" und „Durchschnittstemperatur" aus; beide passten nicht mehr unter den
  // Deckel (gemessen: mit „Klimadiagramm & Monatswerte" verlieren 457 der 603 Namen den
  // Schwanz, mit „Monatswerte & Rekorde" nur 94).
  climate: (c) => `Klimatabelle ${c} – Monatswerte & Rekorde`,
  // „heute" ist bei beiden die häufigste Fortsetzung der Anfrage (`pollenflug <stadt>` → heute ·
  // aktuell · gestern · morgen; `luftqualität <stadt>` → heute · Stadtteile · Karte). Es steht
  // deshalb VOR dem Trennzeichen, wo der Deckel es nicht erreicht.
  //
  // Die Allergen- und Schadstoffliste dahinter ist kurz gehalten, weil sie gemessen sonst
  // verschwindet: mit „Gräser, Birke & Ambrosia" ist schon Berlin 63 Einheiten breit und 532 der
  // 603 Namen verlieren den Schwanz; mit „Gräser & Birke" sind es 60. Bei der Luftqualität
  // dasselbe — „Feinstaub, Ozon & Pollen" kostet 601, „Feinstaub & Pollen" 224.
  //
  // „AQI" und „PM2,5" fliegen aus dem deutschen Titel, und zwar gemessen: die Anfrage `aqi`
  // führt im deutschen Markt auf eine HOTELMARKE (aqi pegasos world, aqi pegasos resort), nicht
  // auf Luftqualität. „Feinstaub" dagegen trägt Ortsnamen (feinstaub frankfurt, feinstaub
  // nordend). Beide Messwerte stehen weiter auf der Seite und in der Beschreibung.
  //
  // „Hasel" wäre die fachlich erste Pollenart des Jahres (der DWD eröffnet damit) und bleibt
  // trotzdem draußen: als Suchwort ist sie mehrdeutig — `hasel` führt auf Fisch, Apotheke, Fluss
  // und Baum, nicht auf Pollenflug.
  pollen: (c) => `Pollenflug ${c} heute – Gräser & Birke`,
  air: (c) => `Luftqualität ${c} heute – Feinstaub & Pollen`,
  // „Solarwetter" statt „Solar-Prognose", gemessen am 08.10.2026 an DREI Quellen:
  //
  //  * Autovervollständigung: `solarwetter ` schlägt Städte vor (hannover · hamburg · berlin)
  //    und „prognose"; `solar prognose <stadt>` und `einstrahlung <stadt>` geben NICHTS.
  //  * Trefferliste zu `solarwetter dortmund`: solar-wetter.com steht auf 1 mit dem Titel
  //    „pv ertrag dortmund", proplanta auf 2 mit „Solarwetter Dortmund | Globalstrahlung &
  //    Sonnenstunden". Das Feld benennt sich also selbst „Solarwetter" und „PV-Ertrag".
  //  * Google Trends (DE, 12 Monate, Mittel): sonnenstunden 28,7 · pv ertrag 11,1 ·
  //    solarertrag 1,8.
  //
  // „Sonnenstunden" wäre nach Trends das stärkste Wort und steht trotzdem NICHT hier: die
  // Trefferliste zu `sonnenstunden <stadt>` besteht aus KLIMA-Seiten (klimatabelle.de,
  // climate-data.org, klima.org, wetter24 „Klima Dortmund"). Das ist klimatologische Absicht –
  // Jahres- und Monatssummen –, nicht eine Solarprognose. Das Wort gehört an die Klimatabelle,
  // nicht hierher, und ein Titel, der es verspricht, holt die falsche Absicht ab.
  //
  // „Globalstrahlung" beschreibt das, was die Seite zeigt (`solar.irradiance` = „Einstrahlung
  // (GHI)"), ist aber ein Bundes- und PLZ-Begriff: `globalstrahlung ` führt auf deutschland ·
  // nach plz · dwd, `globalstrahlung <stadt>` auf nichts. Gemessen verlieren mit ihm 390 der
  // 603 Namen den Schwanz, mit „PV-Ertrag heute" nur 25.
  solar: (c) => `Solarwetter ${c} – PV-Ertrag heute`,
};

/**
 * Die Titel der vier ZEITVARIANTEN (/tomorrow, /weekend, /14-days, /hourly) für deutsche Orte.
 *
 * ── ZWEI BEFUNDE, EINER DAVON STRUKTURELL ─────────────────────────────────────────────────
 *
 * 1. Die Wortstellung war umgedreht. Gesucht wird `wetter <stadt> <fenster>` — das ist die
 *    Formel in JEDER der 200 geprüften Autovervollständigungen. Zwei der vier Vorlagen stellten
 *    stattdessen die Zeitangabe nach vorn und den Ortsnamen ans Ende:
 *      „Stündliche Wettervorhersage für {c}"   statt  `wetter <stadt> stündlich`
 *      „{c} 14-Tage-Wettervorhersage"          statt  `wetter <stadt> 14 tage`
 *
 * 2. UND SIE KONNTEN NICHT GEKÜRZT WERDEN. Beide tragen kein Trennzeichen, also findet
 *    `clampTitle` keinen Schwanz zum Abwerfen und der Titel läuft einfach über: gemessen über
 *    alle 603 deutschen Ortsnamen sind das 37 überbreite Titel bei „Stündliche
 *    Wettervorhersage für {c}" (Bad Homburg vor der Höhe: 69 Einheiten gegen 62) und 4 bei
 *    „{c} 14-Tage-Wettervorhersage". Mit Trennzeichen sind es null.
 *
 * Die Schwänze sind gemessen, nicht geraten — die häufigsten Fortsetzungen der jeweiligen
 * Anfrage, Markennamen (rbb, wetteronline, kachelmann, accuweather) ausgenommen:
 *   `wetter <stadt> morgen`      → stündlich · warnung · regenradar · und übermorgen · abend
 *   `wetter <stadt> 14 tage`     → trend · vorschau
 *   `wetter <stadt> samstag`     → sonntag · stündlich · abend
 *   `wetter <stadt> stündlich`   → heute · morgen · 14 tage · regenradar
 *
 * Beim Wochenende kostet der längere Kopf etwas: 305 der 603 Namen verlieren „Samstag &
 * Sonntag" an den Deckel. Was dann übrig bleibt, ist `Wetter <stadt> am Wochenende` — die
 * Suchformel selbst —, und die alte Vorlage verlor an derselben Stelle nur das Füllwort
 * „Vorhersage". Der Tausch kann also nicht schlechter sein.
 *
 * Gegated auf de+DE: die gemeinsame Vorlage bleibt unangetastet, sie trägt auch
 * /de/weather/france/paris/tomorrow.
 */
const VARIANTEN_TITEL: Record<string, (ort: string) => string> = {
  tomorrow: (c) => `Wetter ${c} morgen – stündlich & übermorgen`,
  weekend: (c) => `Wetter ${c} am Wochenende – Samstag & Sonntag`,
  "14-days": (c) => `Wetter ${c} 14 Tage – Trend & Vorschau`,
  hourly: (c) => `Wetter ${c} stündlich – heute & morgen`,
};

/**
 * Die deutsche H1 für zwei Ansichten, deren TITEL ein anderes Produktwort trägt als ihre
 * Überschrift.
 *
 * Nach den Titeländerungen vom 06. und 09.10.2026 liefen bei zwei von sechs Ansichten Titel und
 * H1 auseinander — gemessen, nicht vermutet:
 *
 *     solar     Titel „Solarwetter {c} – PV-Ertrag heute“   H1 „Solar-Prognose für {c}“
 *     climate   Titel „Klimatabelle {c} – Monatswerte“      H1 „Klima von {c}“
 *
 * Die anderen vier (Regenradar, UV-Index, Pollenflug, Luftqualität) trugen das richtige Wort
 * schon; ich hatte vorher pauschal behauptet, alle sechs seien betroffen, und das war falsch.
 *
 * Geändert wird NUR das Produktwort, nicht die Satzform: „Solarwetter für {c}, {land}“ statt
 * „Solar-Prognose für {c}, {land}“. Eine H1 ist eine Überschrift und kein Suchschlitz — sie darf
 * den Begriff tragen, muss aber als deutscher Satz lesbar bleiben.
 *
 * Der Aufrufer benutzt denselben Wert für die sichtbare Überschrift UND für `webPageLd.name`.
 * Sonst behauptet die Seite im strukturierten Teil etwas anderes als in der Überschrift.
 */
const ANSICHT_H1: Partial<Record<DeCityView, (ort: string, land: string) => string>> = {
  solar: (c, l) => `Solarwetter für ${c}, ${l}`,
  climate: (c, l) => `Klimatabelle für ${c}, ${l}`,
};

/** Die deutsche H1 einer Nebenansicht – oder `undefined`. */
export function deViewH1(
  view: string,
  ort: string,
  land: string,
  lang: string,
  place: { countryCode?: string },
): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  const eigen = ANSICHT_NAMEN[view];
  const bauer = eigen ? ANSICHT_H1[eigen] : undefined;
  return bauer ? bauer(ort, land) : undefined;
}

/** Nur für den Wächter: die Ansichten mit eigener deutscher H1. */
export const DE_H1_VIEWS = Object.keys(ANSICHT_H1);

/** Titel einer Zeitvariante für einen deutschen Ort – oder `undefined`. */
export function deVariantTitle(
  variant: string,
  ort: string,
  lang: string,
  // Wie `deViewTitle` absichtlich eng: gelesen wird nur das Land.
  place: { countryCode?: string },
): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  return VARIANTEN_TITEL[variant]?.(ort);
}

/** Nur für den Wächter: die Zeitvarianten, für die es eine deutsche Vorlage gibt. */
export const DE_VARIANTEN = Object.keys(VARIANTEN_TITEL);

export function deViewTitle(
  view: string,
  ort: string,
  lang: string,
  // Absichtlich ENGER als DeCityPlace: diese Funktion liest nur das Land. Der Ortsname kommt
  // als `ort` herein, weil der Aufrufer ihn ohnehin schon mit der Region qualifiziert hat
  // (cityLabelWithRegion), und einen Fakteneintrag braucht sie gar nicht. Der schmalere Typ
  // sagt das, statt es im Kommentar zu behaupten.
  place: { countryCode?: string },
): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  const eigen = ANSICHT_NAMEN[view];
  const bauer = eigen ? ANSICHT_TITEL[eigen] : undefined;
  // UND DER DECKEL HIER DRINNEN, siehe den Absatz über ANSICHT_TITEL: der Aufrufer kappt
  // diesen Zweig nicht, er kappt nur den `ps()`-Zweig dahinter.
  return bauer ? clampTitle(bauer(ort), undefined, ort) : undefined;
}

/** Nur für den Wächter: die ROUTEN-Ansichten, für die eine eigene deutsche Titelvorlage
 *  hinterlegt ist — also genau die Schlüssel, mit denen `deViewTitle` etwas zurückgibt.
 *
 *  Abgeleitet und nicht gepflegt: eine Liste von Hand hinkt dem Code hinterher, und dann
 *  prüft der Wächter vier Vorlagen, während sechs ausgeliefert werden. */
export const DE_TITEL_ANSICHTEN: readonly string[] = Object.entries(ANSICHT_NAMEN)
  .filter(([, eigen]) => ANSICHT_TITEL[eigen])
  .map(([view]) => view);

/** Die Ansichten, für die eine Vorlage existiert – für den Wächter und für Aufrufer, die
 *  wissen wollen, ob sich das Einhängen überhaupt lohnt. */
export const DE_CITY_VIEWS = Object.keys(VORLAGEN) as DeCityView[];

/** Nur für den Wächter: die rohen Vorlagen, damit er Platzhalter und Typografie prüfen kann,
 *  ohne sie über 124 Orte hinweg zu erraten. */
export const DE_CITY_VORLAGEN: Readonly<Record<DeCityView, Vorlagen>> = VORLAGEN;
