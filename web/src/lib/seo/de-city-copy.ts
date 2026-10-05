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
import { localizedCity } from "@/lib/place-i18n";
import { deStadtFakten, type DeStadtFakten } from "./de-city-facts";

/** Die Ansichten, für die ein deutscher Zusatzabsatz geschrieben ist. Die Namen folgen den
 *  Schlüsseln, die `city-vertical-context` und `city-vertical-links` schon benutzen, damit an
 *  der Aufrufstelle nichts übersetzt werden muss. */
export type DeCityView =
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
  countryCode: string;
  name: string;
  slug?: string;
  /** Ein gleichnamiger Zwilling im selben Land teilt sich den Slug und darf den Text des
   *  Hauptorts NIE erben – dieselbe Regel wie beim Stadtporträt. */
  shadowed?: boolean;
}

/** Platzhalter: {name} {land} {lage} {praegung} {Praegung} {zweitens} {Zweitens}. */
type Vorlagen = readonly [string, string, string];

const VORLAGEN: Record<DeCityView, Vorlagen> = {
  nowcast: [
    "Für das Regenradar zählt bei {name} vor allem die Lage {lage}. {Praegung}. Ob eine Schauerlinie den Ort trifft oder wenige Kilometer daneben durchzieht, entscheidet sich kurzfristig – die Karte verfolgt den Niederschlag der nächsten zwei Stunden.",
    "{name} liegt {lage}. {Zweitens}. Das Niederschlagsradar zeigt, wohin die Zellen gerade ziehen, und nicht nur, dass es irgendwann regnet.",
    "Wer in {name} auf das Regenradar schaut, will wissen, ob die nächste Stunde trocken bleibt. Der Ort liegt {lage}. {Praegung}. Neben der Zugrichtung lohnt deshalb immer der Blick darauf, aus welcher Richtung eine Zelle kommt; über {land} ziehen sie überwiegend von West nach Ost.",
  ],
  pollen: [
    "Der Pollenflug in {name} hängt am Wetter, und das Wetter an der Lage {lage}. {Praegung}. Erle und Birke eröffnen das Jahr, Gräser übernehmen bis in den Hochsommer, Beifuß und Ambrosia reichen bis in den Herbst.",
    "{name} liegt {lage}. {Zweitens}. Für Allergiker heißt das: Pollenflug ist eine Frage von Wind, Wärme und Feuchte, nicht nur des Kalenders – in {land} verschiebt sich der Beginn der Birkenblüte dadurch von Jahr zu Jahr um Wochen.",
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
    "Wie stark die UV-Strahlung in {name} wird, entscheiden Sonnenhöhe und Wolken gemeinsam. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf zeigt, wann das Fenster mit der höchsten Belastung liegt.",
  ],
  climate: [
    "Die Klimawerte für {name} sind das Mittel vieler Jahre. Der Ort liegt {lage}. {Praegung}. Die Klimatabelle unten zeigt Monat für Monat, was daraus folgt – und woran sich ablesen lässt, ob ein einzelner Monat aus der Reihe fällt.",
    "{name} liegt {lage}. {Zweitens}. Die Monatsmittel sehen hier deshalb anders aus als anderswo in {land}; Niederschlagsmenge und Temperaturgang je Monat stehen in der Klimatabelle darunter.",
    "Das Klima in {name} ist die Summe aus Lage und Relief. Der Ort liegt {lage}. {Praegung}. Wer die Klimadaten liest, sieht darin weniger eine Prognose als den Maßstab, an dem sich das aktuelle Wetter messen lässt.",
  ],
  history: [
    "Der Wetterrückblick für {name} zeigt gemessene Werte, keine Vorhersage. Der Ort liegt {lage}. {Praegung}. Ein zu nasser oder zu trockener Monat fällt hier deshalb anders aus als im übrigen {land}.",
    "{name} liegt {lage}. {Zweitens}. Wer rückblickend wissen will, warum ein Sommer heiß oder ein Winter schneearm war, findet in dieser Lage meist schon den halben Grund; die Archivwerte unten stehen tageweise zur Verfügung.",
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
    "Thermik entsteht dort, wo der Boden sich schneller erwärmt als die Luft darüber. Rund um {name} formt die Lage {lage} genau das. {Praegung}.",
    "{name} liegt {lage}. {Zweitens}. Für den Segelflug in {land} steigt die Basis mit der Erwärmung des Vormittags, und die beste Phase liegt meist zwischen dem späten Vormittag und dem frühen Nachmittag.",
    "Wie tragfähig die Thermik bei {name} wird, hängt an Einstrahlung und Schichtung. Der Ort liegt {lage}. {Praegung}. Eine Inversion deckelt den Tag, auch wenn die Sonne scheint.",
  ],
  confidence: [
    "Die Vorhersagesicherheit für {name} hängt auch am Ort selbst. Er liegt {lage}. {Praegung}. Kleinräumige Effekte sind für ein globales Modellgitter die schwerste Aufgabe.",
    "{name} liegt {lage}. {Zweitens}. An solchen Übergängen liegen die Modelle am weitesten auseinander. Hohe Übereinstimmung heißt nicht, dass die Vorhersage stimmt, sondern dass die Modelle sich einig sind – in {land} wie überall sonst.",
    "Die Vorhersagesicherheit für {name} ist an ruhigen Hochdrucktagen hoch und an Fronttagen niedrig. Der Ort liegt {lage}. {Praegung}. Die Modelle unten zeigen, wie weit ihre Läufe für diesen Zeitraum auseinandergehen.",
  ],
  flood: [
    "Hochwasser entsteht selten dort, wo der Regen fällt, sondern flussaufwärts. Für {name} zählt deshalb die Lage {lage}. {Praegung}. Der Pegel reagiert darum mit Verzögerung auf das, was weiter oben im Einzugsgebiet niedergeht.",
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
 * Darum hier: „Wetter {c} heute & morgen – 16-Tage-Trend“. Drei Entscheidungen stecken darin:
 *
 *   • „Wetter {c} heute“ bleibt ZUSAMMENHÄNGEND. Es ist die zweithäufigste Anfrage überhaupt,
 *     und ein Trennzeichen mittendrin („Wetter Berlin – heute“) zerschnitte genau die Phrase,
 *     die der alte Titel richtig hatte. Verbessert werden sollte sein Schwanz, nicht sein Kopf.
 *   • Der Schnittpunkt liegt VOR dem Tagesfenster, nicht dahinter. Der Deckel kürzt am letzten
 *     Trennzeichen, das noch passt; steht es hier, verliert ein langer Ortsname den
 *     16-Tage-Trend und behält „heute & morgen“ – statt umgekehrt.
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
export function deCityTitle(label: string, lang: string, place: DeCityPlace): string | undefined {
  if (lang !== "de") return undefined;
  if (place.countryCode?.toUpperCase() !== "DE") return undefined;
  return `Wetter ${label} heute & morgen – 16-Tage-Trend`;
}

/** Die Ansichten, für die eine Vorlage existiert – für den Wächter und für Aufrufer, die
 *  wissen wollen, ob sich das Einhängen überhaupt lohnt. */
export const DE_CITY_VIEWS = Object.keys(VORLAGEN) as DeCityView[];

/** Nur für den Wächter: die rohen Vorlagen, damit er Platzhalter und Typografie prüfen kann,
 *  ohne sie über 124 Orte hinweg zu erraten. */
export const DE_CITY_VORLAGEN: Readonly<Record<DeCityView, Vorlagen>> = VORLAGEN;
