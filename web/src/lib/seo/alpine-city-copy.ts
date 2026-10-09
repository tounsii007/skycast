// SCHWEIZER ZUSATZABSATZ — auf Deutsch UND auf Französisch, nur für Schweizer Orte.
//
// ── DAS TOR, und warum es hier ZWEI Sprachen durchlässt ──────────────────────────────────────
//
// `de-city-copy` lässt `de` + `DE` durch, `fr-city-copy` lässt `fr` + `FR` durch. Beide gehen
// davon aus, dass ein Land eine Suchsprache hat. Die Schweiz hat vier, und zwei davon sind für
// diese Domain Marktsprachen: gemessen am 08.10.2026 liegt `wetter` schweizweit bei 56,3 und
// `météo` bei 8,6 — aber im Kanton Waadt allein führt `meteo` mit 60,9 vor `météo` 43,2 und
// `wetter` 7,6. Es gibt also nicht eine Schweizer Suchsprache, sondern zwei Sprachräume, und
// beide haben für JEDEN Schweizer Ort eine eigene indexierbare Seite.
//
// Deshalb prüft `alpineCityCopy` die Sprache gegen eine Zweierliste statt gegen eine Konstante.
// Alles andere bleibt wie in den Schwesterdateien: Land, Zwillingsflag, Fakteneintrag. Fehlt
// eines, kommt `undefined` zurück und der Aufrufer rendert wie bisher — das Risiko ist nach
// oben begrenzt, im schlimmsten Fall fehlt ein Absatz.
//
// DIE 500k-SCHRANKE STEHT DEM NICHT IM WEG, und das war die Vorfrage, die vor jeder Zeile
// geklärt werden musste: `lang-country.ts` führt `CH` sowohl unter `de` als auch unter `fr`,
// also antwortet `langMatchesCountry` mit `true` und `cityDataRobotsLang` fällt auf die normale
// 50k-Regel zurück. Live bestätigt: `/de/pollen/switzerland/luzern` und
// `/fr/pollen/switzerland/luzern` sind `index`, `…/chur` (35k) ist auf beiden `noindex, follow`.
//
// ── WAS DER ABSATZ LEISTEN SOLL, gemessen statt geraten ──────────────────────────────────────
//
// Google Trends, geo=CH, 12 Monate, gemeinsamer Anker `wetter` = 56,3:
//
//     wetter morgen 56,5 · 16 tage 20,9 · 14 tage 16,3 · heute 8,6 · 7 tage 8,0
//     regenradar 1,4 · pollen 0,3 · uv index 0,1 · luftqualität ~0
//     gewitter 1,0 · föhn 0 · bise 0 · schneefallgrenze 0 · hochnebel ~0
//
// Daraus folgen drei Dinge, und alle drei stecken in den Vorlagen unten:
//
//   1. FÖHN, BISE, HOCHNEBEL UND SCHNEEFALLGRENZE GEHÖREN IN DEN FLIESSTEXT, NICHT IN DEN
//      TITEL. Sie sind Vokabular, keine Nachfrage — am selben Anker runden sie alle auf 0. Was
//      sie leisten, ist etwas anderes: sie machen den Text ortsecht statt übersetzt. Ein
//      Schweizer Wettertext ohne Föhn und Bise liest sich wie ein deutscher mit ausgetauschten
//      Ortsnamen, und genau das soll er nicht.
//
//   2. JEDE ANSICHT SPRICHT IHR EIGENES PRODUKTWORT, in der jeweiligen Sprache. SRF Meteos
//      eigene Navigation ist die Schweizer Absichtsliste im Klartext: Prognose · Radar ·
//      Warnungen · Wann kommt Regen · Badewetter · Pollen Schweiz · UV-Index · Fernsicht.
//
//   3. DER ABSATZ NENNT DEN KANTON. Er ist die Entität, über die der Schweizer Markt Orte
//      sortiert — was in Deutschland das Bundesland und in Frankreich das Département ist —,
//      und er stand auf keiner Schweizer Ortsansicht im Fliesstext.
//
// ── DIE BAUREGELN, übernommen und um eine SCHWEIZER ergänzt ──────────────────────────────────
//
//   A. Der Ortssatz steht als eigener, grossgeschriebener Satz ({Praegung}/{Zweitens}).
//   B. Nie hinter einer unterordnenden Konjunktion — ein fertiger Hauptsatz kann das Verb nicht
//      mehr ans Ende schieben („weil in der Rhoneebene fängt …“ wäre falsch).
//   C. Kein Rückverweis auf den INHALT des Ortssatzes. Über 35 Orte × 13 Ansichten kann keine
//      Vorlage wissen, wovon er handelt; was nach ihm kommt, steht für sich.
//   D. ORT UND KANTON NIE GLEICHSETZEN. In Deutschland betraf das drei Stadtstaaten, in der
//      Schweiz zehn der 35 Orte — Zürich, Bern, Luzern, Zug, Fribourg, Schaffhausen, Neuchâtel,
//      Genf, Basel und St. Gallen heissen wie ihr Kanton. Deshalb gibt es gar keinen Platzhalter
//      für den nackten Kantonsnamen: `{region}` ist immer die fertige Umstandsangabe aus
//      ch-city-facts („im Kanton Zürich“, „dans le canton de Vaud“), die auch bei Namensgleichheit
//      trägt — und die nebenbei die französische Artikelfrage löst (de Vaud, du Valais,
//      des Grisons).
//
// TYPOGRAFIE: Deutsch Halbgeviertstrich mit Leerzeichen ( – ) und Anführungszeichen „…“.
// Französisch Halbgeviertstrich und das GESCHÜTZTE LEERZEICHEN (U+00A0, wie fr-city-copy es
// hält) vor : ; ! ? sowie innerhalb « … ». lib/seo/typography.guard prüft mit — und er prüft
// auch die Kommentare: er schneidet die Datei an den Schlüsseln `de:` und `fr:` in
// Sprachbereiche, also wird ein deutscher Kommentar innerhalb eines `fr:`-Blocks als
// französischer Text gelesen. Deshalb steht die Prosa VOR den Tabellen, nicht darin.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { frInterpolate } from "./fr-liaison";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";
import { ALPINE_SPRACHEN, type AlpineLand, type AlpineStadtFakten } from "./alpine-city-types";
import { chStadtFakten } from "./ch-city-facts";
import { atStadtFakten } from "./at-city-facts";
import { liGemeindeFakten } from "./li-city-facts";

/** Die Faktentabelle je Land. Drei Dateien statt einer, weil die Orthografie auseinanderfällt
 *  (Österreich schreibt ß, die Schweiz und Liechtenstein nicht) und weil die Schweizer Zeilen
 *  als einzige eine französische Hälfte tragen. */
const FAKTEN: Record<AlpineLand, Record<string, AlpineStadtFakten>> = {
  CH: chStadtFakten,
  AT: atStadtFakten,
  LI: liGemeindeFakten,
};

/** Die Fakten zu einem Ort — oder `undefined`. Liest Land UND Slug; ohne beides gibt es keinen
 *  Treffer, und damit kann ein gleichnamiger Ort im Nachbarland nie den falschen Text erben.
 *  „Baden" gibt es in Niederösterreich und im Aargau, „Reinach" und „Feldkirch" ebenso. */
export function alpineFakten(cc: string | undefined, slug: string | undefined): AlpineStadtFakten | undefined {
  const land = cc?.toUpperCase();
  if (!slug || !land || !(land in FAKTEN)) return undefined;
  return FAKTEN[land as AlpineLand][slug];
}

/** Die Ansichten, für die ein Schweizer Zusatzabsatz geschrieben ist.
 *
 *  BEWUSST KÜRZER ALS DIE DEUTSCHE LISTE. `retired-views.ts` stellt neun Ansichten hinter
 *  noindex UND aus der Sitemap (windenergy, soaring, confidence, air-history, mountain, outdoor,
 *  faq, history, longrange). Ein Absatz dort wird gerendert, aber die Seite wird nicht mehr zur
 *  Suche angeboten — er kauft also nichts. Die Liste unten enthält nur, was live indexierbar ist. */
export type AlpineView =
  | "tomorrow"
  | "weekend"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "besttime"
  | "flood"
  // `river` ist KEINE eigene Seite in der Linkführung, sondern die zweite Route derselben
  // Komponente: `components/seo/RiverFlood.tsx` rendert /flood-risk UND /river-weather und
  // bekommt dafür einen Prop `variant`. Elf von zwölf Sprachschichten übergeben ihn nicht und
  // rufen fest `"flood"` auf — beide indexierbaren Seiten tragen dort denselben Absatz,
  // zeichengleich, an jedem Ort ([[flood-und-river-teilen-einen-absatz]]). Diese Schicht hat
  // darum von Anfang an eine zweite Vorlage.
  | "river"
  | "heat"
  | "fire"
  | "solar"
  | "farming";

/** Die Sprachen, für die dieser Absatz geschrieben ist. Italienisch fehlt ABSICHTLICH: das
 *  Tessin ist der dritte Schweizer Sprachraum, aber für ihn wurde nichts gemessen, und eine
 *  ungemessene dritte Sprache wäre genau die Lehnübersetzung, die hier vermieden werden soll. */
export const ALPINE_LANGS = ["de", "fr"] as const;
export type AlpineLang = (typeof ALPINE_LANGS)[number];

export interface AlpinePlace {
  /** Optional, weil der gemeinsame Bauort der Nebenansichts-Beschreibung ihn so führt. Das Tor
   *  prüft ohnehin auf exakt "CH"; fehlt der Code, fällt es wie bei jedem anderen Land. */
  countryCode?: string;
  name: string;
  slug?: string;
  /** Ein gleichnamiger Zwilling im selben Land darf den Text des Hauptorts NIE erben. */
  shadowed?: boolean;
}

/** Platzhalter: {name} {lage} {region} {kt} {hoehe}
 *  {praegung} {Praegung} {zweitens} {Zweitens} */
type Vorlagen = readonly [string, string, string];

const DE: Record<AlpineView, Vorlagen> = {
  tomorrow: [
    "Das Wetter morgen in {name} ist die verlässlichste Vorhersage, die ein Modell liefert – danach lässt sich planen. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Der Stundenverlauf zeigt, wann es am wärmsten wird und wann der Regen kommt.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für morgen bedeutet das: der Stundenverlauf sagt mehr über den Tag als die Spanne zwischen Höchst- und Tiefstwert, und in einem Land mit diesem Relief entscheidet die Höhenlage über die Form des Niederschlags.",
    "Wer in {name} für morgen plant, schaut am besten stündlich und nicht auf den Tageswert. Der Ort liegt {lage}. {Praegung}. Erst danach lohnt der Blick auf den weiteren Trend bis in die zweite Woche.",
  ],
  weekend: [
    "Das Wetter am Wochenende fällt in {name} zwischen Samstag und Sonntag oft verschieden aus. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Beide Tage einzeln zu lesen sagt mehr als eine gemeinsame Wochenendnote.",
    "{name} liegt {lage}, {region}. {Zweitens}. Fürs Wochenende bedeutet das: eine Lage, die am Samstag noch trägt, kann am Sonntag gekippt sein – über dem Alpenraum wechseln die Fronten im Tagesrhythmus.",
    "Wer in {name} das Wochenende plant, liest Samstag und Sonntag am besten getrennt. Der Ort liegt {lage}. {Praegung}. Die Stundenwerte zeigen, welches der beiden Fenster das freundlichere ist.",
  ],
  nowcast: [
    "Für das Regenradar zählt bei {name} vor allem die Lage {lage}. {Praegung}. Ob eine Schauerlinie den Ort trifft oder wenige Kilometer daneben durchzieht, entscheidet sich kurzfristig – die Karte verfolgt den Niederschlag der nächsten zwei Stunden.",
    "{name} liegt {lage}, auf {hoehe} m ü. M. {Zweitens}. Das Niederschlagsradar beantwortet die Frage, wann der Regen kommt, und nicht nur, ob er kommt; im Bergland zählt dabei auch, ob eine Zelle über den Grat kommt oder davor stehen bleibt.",
    "Wer in {name} auf das Regenradar schaut, will wissen, ob die nächste Stunde trocken bleibt. Der Ort liegt {lage}, {region}. {Praegung}. Neben der Zugrichtung lohnt deshalb der Blick darauf, aus welcher Richtung eine Zelle heranzieht.",
  ],
  pollen: [
    "Der Pollenflug in {name} hängt am Wetter, und das Wetter an der Lage {lage}. {Praegung}. Hasel und Erle eröffnen das Jahr, die Birke folgt im Frühjahr, Gräser übernehmen bis in den Hochsommer, Kräuterpollen reichen bis in den Herbst.",
    "{name} liegt {lage}, auf {hoehe} m ü. M. {Zweitens}. Für Heuschnupfen ist die Höhe ein eigener Faktor: mit jedem Höhenmeter beginnt die Blüte später, und zwischen Seeufer und Jurahochtal liegen im Frühjahr leicht zwei Wochen.",
    "Wann die Pollenbelastung in {name} einsetzt, verschiebt sich mit der Witterung. Der Ort liegt {lage}, {region}. {Praegung}. Ein warmer Vorfrühling zieht die Birkenblüte nach vorn, ein nasser Mai dämpft die Gräser; der Ausblick nennt den Höchstwert je Allergen.",
  ],
  air: [
    "Für die Luftqualität in {name} zählt vor allem, wie gut sich die Luft austauscht. Der Ort liegt {lage}. {Praegung}. Feinstaub und Stickstoffdioxid steigen in windschwachen Hochdrucklagen im Winter, bodennahes Ozon dagegen an warmen, klaren Sommernachmittagen.",
    "{name} liegt {lage}, auf {hoehe} m ü. M. {Zweitens}. Im Alpenraum ist der Luftaustausch eine Frage der Inversion: liegt eine Kaltluftschicht im Becken, sammelt sich darunter alles an, was freigesetzt wird, während es oberhalb klar bleibt.",
    "Die Luftqualität in {name} ist kein fester Wert, sondern eine Frage des Durchlüftens. Der Ort liegt {lage}, {region}. {Praegung}. Der Verlauf der letzten 24 Stunden zeigt, ob die Belastung gerade steigt oder abklingt.",
  ],
  uv: [
    "Der UV-Index in {name} folgt dem Sonnenstand, aber die Bewölkung entscheidet mit. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Die Höhe ist dabei kein Nebenaspekt: je tausend Höhenmeter nimmt die UV-Strahlung um rund zehn Prozent zu.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für den Sonnenschutz gilt: ein hoher UV-Index braucht keine Hitze – klare Apriltage über einer Schneedecke liefern immer wieder mehr UV-Strahlung als ein schwüler, dunstiger Hochsommertag.",
    "Wie stark die UV-Strahlung in {name} wird, entscheiden Sonnenhöhe und Wolken gemeinsam. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf zeigt, wann das Fenster mit der höchsten Belastung liegt.",
  ],
  climate: [
    "Die Klimawerte für {name} sind das Mittel vieler Jahre. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Die Klimatabelle unten zeigt Monat für Monat, was daraus folgt – und woran sich ablesen lässt, ob ein einzelner Monat aus der Reihe fällt.",
    "{name} liegt {lage}, {region}. {Zweitens}. Die Monatsmittel fallen hier deshalb anders aus als in einem Ort auf gleicher Breite, aber anderer Höhe; Durchschnittstemperatur und Niederschlagsmenge je Monat stehen in der Klimatabelle und im Klimadiagramm darunter.",
    "Das Klima in {name} ist die Summe aus Lage, Höhe und Relief. Der Ort liegt {lage}. {Praegung}. Wer die Klimadaten liest, sieht darin weniger eine Prognose als den Vergleichswert, an dem sich das aktuelle Wetter messen lässt.",
  ],
  besttime: [
    "Die beste Reisezeit für {name} hängt davon ab, was man vorhat. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Die Monatsübersicht stellt Temperatur, Niederschlag und Sonnenstunden nebeneinander, statt eine einzelne Jahreszeit zu empfehlen.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für die Reiseplanung bedeutet das: Hochsommer und Spätherbst unterscheiden sich hier stärker voneinander als zwei beliebige Orte derselben Jahreszeit.",
    "Wann sich eine Reise nach {name} lohnt, beantwortet die Monatstabelle besser als eine Faustregel. Der Ort liegt {lage}. {Praegung}. Wer wandern will, liest andere Zeilen als wer die Stadt besichtigen will.",
  ],
  flood: [
    "Für das Hochwasserrisiko in {name} zählt, wo der Ort zum Wasser steht. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Entscheidend ist selten der einzelne Starkregen, sondern das Zusammentreffen von gesättigtem Boden und anhaltendem Niederschlag.",
    "{name} liegt {lage}, {region}. {Zweitens}. Im Alpenraum kommt ein zweiter Antrieb dazu: eine milde Südwestlage über einer Schneedecke bringt Regen und Schmelzwasser gleichzeitig in die Vorfluter.",
    "Die Hochwasserlage in {name} ist eine Frage des Einzugsgebiets, nicht nur des Ortswetters. Der Ort liegt {lage}. {Praegung}. Die Pegel reagieren deshalb oft erst Stunden nach dem Regen.",
  ],
  river: [
    "Das Flusswetter bei {name} folgt dem Einzugsgebiet, nicht dem Himmel über der Stadt. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Der Pegel steigt deshalb oft erst Stunden nach dem Regen, und im Frühjahr trägt die Schneeschmelze einen Teil dazu bei.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für den Abfluss zählt in einem Gebirgsland zweierlei: wie viel Niederschlag fällt und auf welcher Höhe er als Schnee liegen bleibt – was im Winter gebunden wird, kommt im Mai auf einmal.",
    "Wer den Wasserstand bei {name} verfolgt, liest ihn am besten zusammen mit dem Niederschlag der letzten Tage. Der Ort liegt {lage}. {Praegung}. Die Wassertemperatur folgt der Lufttemperatur mit Verzögerung und bleibt in einem gletschergespeisten Lauf den ganzen Sommer kühl.",
  ],
  heat: [
    "Wie belastend Hitze in {name} wird, entscheidet die Luftfeuchte mit, nicht die Temperatur allein. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. In einem Talkessel staut sich die Wärme zusätzlich und kühlt nachts langsamer aus.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für die Hitzebelastung zählt vor allem die Nacht: bleibt der Tiefstwert über zwanzig Grad, fehlt dem Körper die Erholung, und genau das ist in dicht bebauten Lagen häufiger als im Umland.",
    "Der Hitzeindex für {name} rechnet Temperatur und Feuchte zusammen. Der Ort liegt {lage}. {Praegung}. Der Tagesverlauf zeigt, wann das Fenster mit der stärksten Belastung liegt.",
  ],
  fire: [
    "Die Waldbrandgefahr in {name} steigt nicht mit einem warmen Tag, sondern mit einer trockenen Woche. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Wind und Luftfeuchte entscheiden danach, wie schnell sich ein Feuer ausbreiten könnte.",
    "{name} liegt {lage}, {region}. {Zweitens}. Im Alpenraum fällt die kritischste Zeit oft nicht in den Hochsommer, sondern in einen schneearmen, föhnigen Spätwinter, wenn das Vorjahresgras trocken und der Boden offen liegt.",
    "Wie hoch die Brandgefahr um {name} ist, ergibt sich aus mehreren trockenen Tagen hintereinander. Der Ort liegt {lage}. {Praegung}. Der Index bildet deshalb die Vorgeschichte ab und nicht nur das Wetter von heute.",
  ],
  solar: [
    "Was eine Photovoltaikanlage in {name} liefert, hängt an Einstrahlung und Bewölkung. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Die Höhenlage spielt doppelt hinein: dünnere Luft lässt mehr Strahlung durch, und oberhalb der Nebelgrenze fällt der Winterertrag deutlich höher aus.",
    "{name} liegt {lage}, {region}. {Zweitens}. Für den Solarertrag ist der November der Prüfstein: an einem Standort unter der Hochnebeldecke bricht er ein, an einem darüber bleibt er brauchbar.",
    "Der Solarertrag in {name} folgt dem Tagesgang der Einstrahlung. Der Ort liegt {lage}. {Praegung}. Die Stundenwerte zeigen, wann die Anlage ihre Spitze erreicht und wie lange sie sie hält.",
  ],
  farming: [
    "Für die Feldarbeit um {name} zählen Bodenfeuchte, Wind und das Fenster zwischen zwei Regentagen. Der Ort liegt {lage}, auf {hoehe} m ü. M. {Praegung}. Die Stundenwerte sagen, wann sich das Fenster öffnet.",
    "{name} liegt {lage}, {region}. {Zweitens}. In der Landwirtschaft entscheidet die Höhe über den Kalender: zwischen Talsohle und Almstufe liegen im Frühjahr leicht drei Wochen Vegetationsvorsprung.",
    "Das Agrarwetter für {name} beantwortet andere Fragen als die Tagesprognose. Der Ort liegt {lage}. {Praegung}. Spritzfenster, Trocknung und Frostgefahr hängen an Werten, die in der Übersicht gar nicht vorkommen.",
  ],
};

const FR: Record<AlpineView, Vorlagen> = {
  tomorrow: [
    "La météo de demain à {name} est la prévision la plus fiable qu'un modèle produise — c'est sur elle qu'on organise sa journée. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Le déroulé heure par heure dit quand il fera le plus chaud et quand la pluie arrivera.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour demain, cela veut dire que le déroulé horaire en apprend plus que l'écart entre le maximum et le minimum : dans un pays à ce relief, c'est l'altitude qui décide de la forme des précipitations.",
    "Qui prépare sa journée de demain à {name} gagne à lire les heures plutôt que la valeur du jour. La commune se trouve {lage}. {Praegung}. La tendance des jours suivants ne vient qu'ensuite.",
  ],
  weekend: [
    "La météo du week-end à {name} sépare souvent le samedi du dimanche. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Lire les deux jours séparément en dit plus qu'une note commune.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour le week-end, une situation qui tient encore le samedi peut avoir basculé le dimanche — sur l'arc alpin, les fronts se relaient au rythme de la journée.",
    "Qui organise son week-end à {name} a intérêt à traiter samedi et dimanche à part. La commune se trouve {lage}. {Praegung}. Les valeurs horaires montrent laquelle des deux fenêtres est la plus clémente.",
  ],
  nowcast: [
    "Pour le radar de pluie, ce qui compte à {name}, c'est d'abord la position {lage}. {Praegung}. Qu'une ligne d'averses touche la commune ou passe à quelques kilomètres se joue à très court terme — la carte suit les précipitations des deux prochaines heures.",
    "{name} se trouve {lage}, à {hoehe} m d'altitude. {Zweitens}. Le radar répond à la question de savoir QUAND la pluie arrive, et pas seulement si elle arrive ; en montagne, il faut aussi voir si une cellule franchit la crête ou reste bloquée devant.",
    "Qui consulte le radar à {name} veut savoir si l'heure qui vient restera sèche. La commune se trouve {lage}, {region}. {Praegung}. Au-delà du déplacement, la direction d'où vient la cellule mérite donc un coup d'œil.",
  ],
  pollen: [
    "Les pollens à {name} dépendent du temps qu'il fait, et le temps de la position {lage}. {Praegung}. Noisetier et aulne ouvrent l'année, le bouleau suit au printemps, les graminées prennent le relais jusqu'au cœur de l'été, l'armoise va jusqu'à l'automne.",
    "{name} se trouve {lage}, à {hoehe} m d'altitude. {Zweitens}. Pour le rhume des foins, l'altitude est un facteur à part entière : chaque mètre gagné retarde la floraison, et deux semaines séparent facilement la rive d'un lac d'une combe jurassienne.",
    "Le début de la saison pollinique à {name} se déplace avec la météo. La commune se trouve {lage}, {region}. {Praegung}. Un avant-printemps doux avance la floraison du bouleau, un mois de mai humide freine les graminées ; les prévisions donnent le maximum par allergène.",
  ],
  air: [
    "Pour la qualité de l'air à {name}, ce qui compte avant tout, c'est le renouvellement de l'air. La commune se trouve {lage}. {Praegung}. Particules fines et dioxyde d'azote montent en situation anticyclonique peu ventée l'hiver, l'ozone de surface au contraire par après-midi d'été chaud et clair.",
    "{name} se trouve {lage}, à {hoehe} m d'altitude. {Zweitens}. Sur l'arc alpin, le brassage est une affaire d'inversion : qu'une couche d'air froid stagne dans la cuvette, et tout ce qui est émis s'accumule en dessous pendant qu'il fait clair au-dessus.",
    "La qualité de l'air à {name} n'est pas une valeur fixe, mais une question de ventilation. La commune se trouve {lage}, {region}. {Praegung}. L'évolution des dernières 24 heures montre si la charge augmente ou retombe.",
  ],
  uv: [
    "L'indice UV à {name} suit la hauteur du soleil, mais la nébulosité pèse autant. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. L'altitude n'est pas ici un détail : le rayonnement UV augmente d'environ dix pour cent par millier de mètres.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour la protection solaire, un indice élevé n'a pas besoin de chaleur — une journée claire d'avril au-dessus d'un manteau neigeux délivre régulièrement plus d'UV qu'un jour d'été lourd et voilé.",
    "L'intensité du rayonnement UV à {name} se décide entre hauteur du soleil et nuages. La commune se trouve {lage}. {Praegung}. Le déroulé de la journée indique la fenêtre où la charge est la plus forte.",
  ],
  climate: [
    "Les valeurs climatiques de {name} sont la moyenne de nombreuses années. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Le tableau climatique ci-dessous montre mois par mois ce qui en découle — et à quoi se juge un mois qui sort du rang.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Les moyennes mensuelles diffèrent donc de celles d'une localité située à la même latitude mais à une autre altitude ; température moyenne et cumul de précipitations figurent dans le tableau et dans le diagramme en dessous.",
    "Le climat de {name} est la somme d'une position, d'une altitude et d'un relief. La commune se trouve {lage}. {Praegung}. Les données climatiques sont moins une prévision que l'étalon auquel se mesure le temps du jour.",
  ],
  besttime: [
    "La meilleure période pour visiter {name} dépend de ce qu'on compte y faire. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Le tableau mensuel met côte à côte température, précipitations et ensoleillement plutôt que de recommander une saison.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour organiser un séjour, le plein été et l'arrière-automne diffèrent ici davantage que deux localités quelconques à la même saison.",
    "Le moment où un séjour à {name} vaut la peine se lit mieux dans le tableau mensuel que dans une règle générale. La commune se trouve {lage}. {Praegung}. Qui vient marcher ne lit pas les mêmes lignes que qui vient visiter.",
  ],
  flood: [
    "Pour le risque de crue à {name}, ce qui compte est la position de la commune par rapport à l'eau. Elle se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Ce n'est que rarement l'averse isolée qui décide, mais la rencontre d'un sol saturé et de pluies durables.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Sur l'arc alpin s'ajoute un second moteur : une situation de sud-ouest douce au-dessus d'un manteau neigeux amène pluie et fonte en même temps dans les cours d'eau.",
    "La situation hydrologique à {name} est affaire de bassin versant, pas seulement du temps sur place. La commune se trouve {lage}. {Praegung}. Les niveaux ne réagissent donc souvent que des heures après la pluie.",
  ],
  river: [
    "La météo des cours d'eau à {name} suit le bassin versant, pas le ciel au-dessus de la ville. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Le niveau ne monte souvent que des heures après la pluie, et au printemps la fonte des neiges y ajoute sa part.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour le débit, deux choses comptent en pays de montagne : la quantité de précipitations et l'altitude à laquelle elles restent sous forme de neige — ce que l'hiver immobilise arrive d'un coup en mai.",
    "Qui suit le niveau de l'eau à {name} gagne à le lire avec les précipitations des derniers jours. La commune se trouve {lage}. {Praegung}. La température de l'eau suit celle de l'air avec du retard et reste fraîche tout l'été dans un cours alimenté par un glacier.",
  ],
  heat: [
    "Le caractère pénible de la chaleur à {name} tient autant à l'humidité qu'à la température. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Dans une cuvette, la chaleur s'accumule en plus et se dissipe plus lentement la nuit.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour la contrainte thermique, c'est la nuit qui compte : si le minimum reste au-dessus de vingt degrés, le corps ne récupère pas, et cela arrive plus souvent en tissu bâti dense qu'à la campagne.",
    "L'indice de chaleur de {name} combine température et humidité. La commune se trouve {lage}. {Praegung}. Le déroulé de la journée indique la fenêtre la plus éprouvante.",
  ],
  fire: [
    "Le danger d'incendie à {name} ne monte pas avec une journée chaude, mais avec une semaine sèche. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Vent et humidité de l'air décident ensuite de la vitesse à laquelle un feu se propagerait.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Sur l'arc alpin, la période critique n'est souvent pas le plein été mais une fin d'hiver peu enneigée et sujette au fœhn, quand l'herbe de l'année passée est sèche et le sol à nu.",
    "L'ampleur du risque d'incendie autour de {name} résulte de plusieurs jours secs d'affilée. La commune se trouve {lage}. {Praegung}. L'indice reflète donc l'historique et non le seul temps du jour.",
  ],
  solar: [
    "Ce qu'une installation photovoltaïque produit à {name} dépend du rayonnement et de la nébulosité. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. L'altitude joue deux fois : l'air plus mince laisse passer davantage de rayonnement, et au-dessus de la limite du stratus le rendement hivernal est nettement supérieur.",
    "{name} se trouve {lage}, {region}. {Zweitens}. Pour le rendement solaire, novembre est le juge de paix : sous la nappe de stratus il s'effondre, au-dessus il reste exploitable.",
    "Le rendement solaire à {name} suit la course du rayonnement dans la journée. La commune se trouve {lage}. {Praegung}. Les valeurs horaires montrent quand l'installation atteint sa pointe et combien de temps elle la tient.",
  ],
  farming: [
    "Pour les travaux des champs autour de {name}, ce sont l'humidité du sol, le vent et la fenêtre entre deux jours de pluie qui comptent. La commune se trouve {lage}, à {hoehe} m d'altitude. {Praegung}. Les valeurs horaires disent quand la fenêtre s'ouvre.",
    "{name} se trouve {lage}, {region}. {Zweitens}. En agriculture, l'altitude fixe le calendrier : trois semaines d'avance de végétation séparent facilement le fond de vallée du premier palier d'alpage.",
    "La météo agricole de {name} répond à d'autres questions que la prévision du jour. La commune se trouve {lage}. {Praegung}. Fenêtre de traitement, séchage et risque de gel tiennent à des valeurs qui n'apparaissent pas dans l'aperçu.",
  ],
};

const VORLAGEN: Record<AlpineLang, Record<AlpineView, Vorlagen>> = { de: DE, fr: FR };

/** Erster Buchstabe gross — für die Platzhalter, die hinter einem Punkt stehen. Beide Sprachen
 *  verlangen das; im Deutschen war es der Fehler, der „… vor den Alpen. die Winter sind kalt“
 *  erzeugt hat. */
function gross(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

function fuellen(vorlage: string, name: string, f: AlpineStadtFakten, lang: AlpineLang): string {
  // `fr` ist im gemeinsamen Typ optional — ein österreichischer Ort hat keine französische
  // Zeile. Hierher führt der Weg nur über `istAlpenSeite`, das die Sprache gegen das LAND
  // prüft; der Rückfall auf `de` ist deshalb eine Zusicherung und keine Erwartung.
  const s = f[lang] ?? f.de;
  const werte: Record<string, string> = {
    name,
    lage: s.lage,
    region: s.regionIn,
    kt: f.kt,
    hoehe: String(f.hoehe),
    Praegung: gross(s.praegung),
    praegung: s.praegung,
    Zweitens: gross(s.zweitens),
    zweitens: s.zweitens,
  };
  // FRANZÖSISCH LÄUFT ÜBER `frInterpolate`, UND ZWAR AUCH IM FLIESSTEXT.
  //
  // Die Titel taten das von Anfang an, die Absätze nicht — und die Leseprobe der zweiten
  // Schweizer Charge zeigte sofort, was das kostet: „Le climat de Aarau est la somme…". Vor
  // einem Vokal verlangt das Französische die Elision, und in der Schweizer Namensliste
  // beginnen Aarau, Arbon, Olten, Appenzell, Altdorf, Einsiedeln, Interlaken und Opfikon mit
  // einem. Acht Orte mal jede Vorlage, die „de {name}" schreibt.
  //
  // `frInterpolate` kennt die Regel samt der Fälle, die eine blosse Vokalprüfung nicht trifft
  // („de la" → „du", „ce" → „cet"). Für Deutsch bleibt es beim einfachen Einsetzen; dort
  // richtet ein Apostroph, der aus dem Nichts auftaucht, nur Schaden an.
  if (lang === "fr") return frInterpolate(vorlage, werte, false);
  let out = vorlage;
  for (const [k, v] of Object.entries(werte)) out = out.split(`{${k}}`).join(v);
  return out;
}

/** Ist das eine Seite, für die dieser Absatz geschrieben ist? Sprache UND Land. */
export function istAlpenSeite(lang: string, cc: string | undefined): lang is AlpineLang {
  const land = cc?.toUpperCase();
  if (!land || !(land in ALPINE_SPRACHEN)) return false;
  // Die Sprachliste kommt aus dem Land, nicht aus einer festen Konstante: Deutsch für alle drei,
  // Französisch NUR für die Schweiz. Eine französische Seite eines österreichischen Orts gibt
  // es zwar, aber sie ist eine maschinelle Übersetzung ohne gemessene Nachfrage vor Ort — für
  // sie schreibt diese Schicht nichts, und `lang-country` lässt sie ohnehin nicht über die
  // 500k-Schranke.
  return (ALPINE_SPRACHEN[land as AlpineLand] as readonly string[]).includes(lang);
}

/**
 * Der Schweizer Zusatzabsatz für eine Ansicht — oder `undefined`.
 *
 * Vier Prüfungen in dieser Reihenfolge: Sprache, Land, Zwillingsflag, Fakteneintrag. Fällt eine,
 * rendert der Aufrufer unverändert weiter.
 */
export function alpineCityCopy(view: AlpineView, lang: string, place: AlpinePlace): string | undefined {
  if (!istAlpenSeite(lang, place.countryCode)) return undefined;
  if (place.shadowed) return undefined;
  const f = alpineFakten(place.countryCode, place.slug);
  if (!f) return undefined;
  const pool = VORLAGEN[lang][view];
  if (!pool) return undefined;
  // Slug UND Ansicht im Hash: dieselbe Stadt eröffnet auf zwei Ansichten garantiert verschieden,
  // zwei Nachbarstädte auf derselben Ansicht meist auch. Die SPRACHE geht NICHT in den Hash — die
  // deutsche und die französische Seite desselben Orts sollen dieselbe Vorlagennummer ziehen,
  // damit sie dieselbe Aussage machen und nicht zwei verschiedene.
  const vorlage = pool[stableHash(place.slug!.toLowerCase(), view) % pool.length];
  // Der Name kommt LOKALISIERT in den Absatz. Für die Schweiz ist das keine Kosmetik: ohne die
  // Auflösung stünde im französischen Satz „Sitten“ statt „Sion“ — eine Form mit null gemessener
  // Nachfrage (siehe place-ch-city-names).
  return fuellen(vorlage, localizedCity(place.name, lang, place.countryCode), f, lang);
}

/** Die Ansichten mit einer Vorlage — für den Wächter und für Aufrufer, die wissen wollen, ob
 *  sich das Einhängen überhaupt lohnt. */
export const ALPINE_VIEWS = Object.keys(DE) as AlpineView[];

/** Die rohen Vorlagen, damit der Wächter die QUELLE liest und nicht nur, was der Hash getroffen hat. */
export const ALPINE_VORLAGEN: Readonly<Record<AlpineLang, Record<AlpineView, Vorlagen>>> = VORLAGEN;

/** Übersetzt den Namen, den `city-vertical-context` benutzt, in den dieser Schicht. Die EINE
 *  Zeile, auf die es ankommt, ist `rain: "nowcast"` — dieses Modul nennt die Regenradarseite
 *  `rain`, die Schweizer Schicht `nowcast`. In der deutschen Kampagne wäre ohne sie ausgerechnet
 *  die nachfragestärkste Nebenansicht leer ausgegangen, und die italienische hat denselben
 *  Fehler ein zweites Mal gemacht.
 *
 *  `pollen` und `climate` fehlen hier ABSICHTLICH: die beiden Seiten bauen ihre Beschreibung
 *  nicht über `cityVerticalDescription`, sondern an eigener Stelle, und werden dort einzeln
 *  angeschlossen. */
export const ALPINE_KONTEXT_NAMEN: Record<string, AlpineView> = {
  rain: "nowcast",
  tomorrow: "tomorrow",
  weekend: "weekend",
  uv: "uv",
  solar: "solar",
  farming: "farming",
  heat: "heat",
  fire: "fire",
  besttime: "besttime",
  flood: "flood",
  air: "air",
};

/** Der Lead für die Meta-Description einer Nebenansicht — oder `undefined`. */
export function alpineVerticalLead(view: string, lang: string, place: AlpinePlace): string | undefined {
  const eigen = ALPINE_KONTEXT_NAMEN[view];
  return eigen ? alpineCityCopy(eigen, lang, place) : undefined;
}

// ── DIE TITEL ────────────────────────────────────────────────────────────────────────────────
//
// WAS AM 08.10.2026 AUSGELIEFERT WURDE, und warum es falsch ist. Die Schweizer Seiten fielen
// durch JEDES Länder-Tor: `deCityTitle` verlangt `DE`, `frCityTitle` verlangt `FR`. Also trugen
// sie weiter die gemeinsame Vorlage, und die traf die Schweizer Nachfrage an drei Stellen nicht:
//
//     /de/weather/…/zurich   „Wetter Zürich heute – stündlich“
//                            `stündlich` ist im Schweizer Trends-Mittel nicht messbar, während
//                            `morgen` bei 56,5 und `16 tage` bei 20,9 liegen. Beide fehlten.
//     /fr/weather/…/zurich   „Météo Zurich — Aujourd'hui, par heure“
//                            `demain` ist mit 52,5 der mit Abstand stärkste französische Begriff
//                            und kam nicht vor; `15 jours` ebenso wenig.
//     /de/air-quality/…      „Luftqualität Zürich – AQI, PM2,5 & Pollen“
//                            `aqi` führt im deutschen Sprachraum auf eine HOTELMARKE. Deutschland
//                            hat das behoben, die Schweiz nicht.
//     /de/climate/zurich     „Klima von Zürich – …“
//                            `klima von <stadt>` hat gemessen KEINE Nachfrage, `klimatabelle
//                            <stadt>` schon. Auch das war für Deutschland schon behoben.
//
// DAS KANTONSKÜRZEL IN DER KLAMMER ist der eine Zusatz, den es in keiner Schwesterschicht gibt,
// und er ist von den Schweizer Wettbewerbern abgeschaut: meteo-ch.ch titelt „Wetter Zürich (ZH):
// heute, morgen & 16 Tage" und „Météo Lausanne (VD) : aujourd'hui et demain, température,
// 15 jours". Er leistet in der Schweiz mehr als Zierde — `Wil` gibt es in SG und ZH, `Emmen` in
// LU und in den Niederlanden, `Zug` in ZG und in Deutschland. Das Kürzel sagt in vier Zeichen,
// welcher gemeint ist.
//
// ── 16 ODER 14 TAGE: die Zahl im Titel VERSPRICHT ────────────────────────────────────────────
//
// Schweizer Messung: `wetter <stadt> 16 tage` steht in 8 von 13 Autovervollständigungen auf
// Rang 1, im Trends-Mittel liegt `16 tage` bei 20,9 gegen `14 tage` 16,3. Sechzehn gewinnt also
// — anders als im spanischen Markt, wo vierzehn mit 59,8 zu 0,1 gewinnt.
//
// Die Hauptseite darf trotzdem nur versprechen, was sie liefert. Sie liefert sechzehn (dasselbe
// Raster, das der deutsche Titel seit v1.37.57 mit „16-Tage-Trend“ bewirbt), also steht dort
// sechzehn. Die Route `/14-days` liefert VIERZEHN — am 08.10.2026 nachgezählt, H1
// „14-Tage-Wettervorhersage“, 14 verschiedene Datumswerte im Dokument —, also steht dort
// vierzehn, obwohl sechzehn die stärkere Anfrage wäre. Weniger zu versprechen als die Seite
// liefert täuscht niemanden; mehr zu versprechen schon.

// ── ZWEI ZEILEN JE SPRACHE, NACH NAMENSLÄNGE — und warum nicht eine ───────────────────────────
//
// `clampTitle` schneidet am FRÜHESTEN Trennzeichen, dessen Kopf noch passt. Es gibt also kein
// stufenweises Kürzen: was hinter dem ersten „ – “ steht, ist bei einem langen Namen GANZ weg.
// Eine Vorlage ohne Trennzeichen ist keine Lösung — sie wird dann gar nicht gekürzt und läuft
// einfach über ([[titel-ohne-trennzeichen-ist-nicht-kuerzbar]]).
//
// Gerechnet am 08.10.2026 gegen alle 35 Schweizer Ortsnamen, mit dem echten `clampTitle` und
// gegen `TITLE_BODY_BUDGET` = 49, BEIDES gemessen (Begriff überlebt UND Breite eingehalten):
//
//     de  „Wetter {c} ({kt}) – heute, morgen & 16 Tage“      4 Orte verlieren „16 Tage“
//     de  „Wetter {c} heute, morgen & 16 Tage (KT)“          3 Orte zu breit (bis 53)
//     de  ZWEISTUFIG                                          0 und 0, breiteste 49
//
//     fr  „Météo {c} aujourd'hui, demain & 15 jours (KT)“    15 Orte zu breit (bis 59)
//     fr  ZWEISTUFIG                                          0 und 0, breiteste 49
//
// Verloren hätten die vier längsten deutschen Namen ausgerechnet `16 Tage` — den Begriff, der in
// 8 von 13 Schweizer Autovervollständigungen auf Rang 1 steht. Genau der Fall, den die
// italienische Schicht an 100 Orten erlitten hat ([[titel-verliert-das-hauptkeyword]]): dort
// warf der Deckel `15 giorni` weg, und zwar bei den GRÖSSTEN Städten.
//
// Die kurze Zeile opfert deshalb den schwächsten Begriff zuerst — `heute` (Schweizer
// Trends-Mittel 8,6 gegen `morgen` 56,5) beziehungsweise `aujourd'hui` —, nie den stärksten.
// Das Kantonskürzel bleibt in beiden Stufen: es kostet fünf Einheiten und hat keine eigene
// Suchnachfrage, aber es ist das Merkmal, mit dem die Schweizer Wettbewerber titeln, und es
// unterscheidet Wil SG von Wil ZH, Emmen LU von Emmen NL, Zug ZG von Zug in Deutschland.
// ── UND WARUM DIE KLAMMER NUR IN DER SCHWEIZ STEHT ───────────────────────────────────────────
//
// Die Schweizer Wettbewerber titeln mit dem Kantonskürzel — meteo-ch.ch schreibt „Wetter Zürich
// (ZH)“ und „Météo Lausanne (VD)“. Die ÖSTERREICHISCHEN tun das nicht: bergfex, wetter.at,
// wetter.ORF.at und kachelmann nennen das Bundesland in der Beschreibung und im Pfad, aber in
// keinem Titel. Der Grund liegt auf der Hand, sobald man rechnet: „(ZH)“ kostet fünf Einheiten,
// „(Niederösterreich)“ neunzehn — bei einem Budget von 49 für den ganzen Rumpf.
//
// Liechtenstein bekommt dafür den LANDESNAMEN, und das ist gemessen: in jeder der vier
// geprüften Autovervollständigungen steht `wetter <ort> liechtenstein`. Dort ist der Landesname
// also das, was anderswo das Kürzel leistet — nur dass er zusätzlich ein Suchwort ist.
// ── EINE LEITER STATT ZWEIER STUFEN, und warum Österreich eine dritte braucht ────────────────
//
// Die Schweizer Ortsnamen sind kurz: der längste ist „La Chaux-de-Fonds“ mit 17 Zeichen, und
// zwei Stufen reichten. Österreich hat „Klagenfurt am Wörthersee“ (24) und „Saalfelden am
// Steinernen Meer“ (29) — dort fällt auch die kurze Zeile noch durch den Deckel.
//
// Die Leiter nimmt die erste Zeile, die ins Budget passt. Was sie dabei zuerst opfert, folgt
// der Messung des jeweiligen Marktes und NICHT einer festen Reihenfolge:
//
//     CH   morgen 56,5 · 16 tage 20,9 · heute  8,6   →  `heute` fällt zuerst
//     AT   morgen 53,4 · heute 11,3   · 16 tage 11,0 →  `16 Tage` fällt zuerst, `morgen` nie
//
// In Österreich wiegt `morgen` das Fünffache der beiden nächsten Begriffe zusammen; dort ist
// also die dritte Stufe „nur morgen“ richtig und nicht „nur 16 Tage“. In der Schweiz liegen
// `morgen` und `16 Tage` näher beieinander, und beide überleben in jeder Stufe.
const TITEL_LEITER: Record<AlpineLand, Partial<Record<AlpineLang, readonly string[]>>> = {
  CH: {
    de: [
      "Wetter {city} ({kt}) – heute, morgen & 16 Tage",
      "Wetter {city} ({kt}) – morgen & 16 Tage",
    ],
    fr: [
      "Météo {city} ({kt}) – aujourd'hui, demain & 15 jours",
      "Météo {city} ({kt}) – demain & 15 jours",
    ],
  },
  AT: {
    de: [
      "Wetter {city} – heute, morgen & 16 Tage",
      "Wetter {city} – morgen & 16 Tage",
      "Wetter {city} – morgen",
    ],
  },
  LI: {
    de: [
      "Wetter {city}, Liechtenstein – heute & 16 Tage",
      "Wetter {city}, Liechtenstein – 16 Tage",
      "Wetter {city} – Liechtenstein",
    ],
  },
};

// ANMERKUNG ZUR FORM: die Begründungen stehen HIER und nicht zwischen den Zeilen der Tabellen.
// `typography.guard` schneidet eine Datei an den Schlüsseln `de:` und `fr:` in Sprachbereiche und
// prüft jeden nach den Regeln SEINER Sprache — ein deutscher Kommentar innerhalb des `fr:`-Blocks
// wird als französischer Text gelesen und fällt über das fehlende geschützte Leerzeichen vor dem
// Semikolon. Genau das ist hier passiert, und die Lehre ist allgemein: in einer zweisprachigen
// Tabelle gehört die Prosa vor die Tabelle, nicht hinein.
//
// ZU DEN ZEITVARIANTEN: die Wochentage sind in der ROMANDIE eine eigene Absicht, in der
// Deutschschweiz nicht. In der französischen Autovervollständigung stehen `samedi` und `dimanche`
// in fast jeder Liste (meteo bienne samedi · meteo vevey dimanche · meteo genève samedi), in der
// deutschen in keiner.
const TITEL_VARIANTE: Record<AlpineLang, Record<string, string>> = {
  de: {
    tomorrow: "Wetter {city} morgen – stündlich & übermorgen",
    weekend: "Wetter {city} Wochenende – Samstag & Sonntag",
    "14-days": "Wetter {city} 14 Tage – Trend & Vorschau",
    hourly: "Wetter {city} stündlich – heute & morgen",
  },
  fr: {
    tomorrow: "Météo {city} demain – heure par heure",
    weekend: "Météo {city} ce week-end – samedi & dimanche",
    "14-days": "Météo {city} à 14 jours – tendance & prévisions",
    hourly: "Météo {city} heure par heure – aujourd'hui & demain",
  },
};

// ZU DEN NEBENANSICHTEN, deutsche Seite: Deutschlands gemessene Produktwörter gelten in der
// Deutschschweiz genauso – gesucht wird „regenradar“, „pollenflug“, „klimatabelle“. Übernommen
// statt neu erfunden. „AQI“ fliegt aus demselben gemessenen Grund wie im deutschen Titel (die
// Anfrage führt auf eine Hotelmarke), und „Pollen“ fliegt zusätzlich, weil die Pollenseite einen
// eigenen Titel hat und zwei Seiten derselben Domain sonst um dieselbe Anfrage konkurrieren –
// den Einwand hat die französische Schicht erhoben.
//
// Französische Seite: AUSDRÜCKLICH KEIN „indice ATMO“. Der ATMO-Index ist ein französischer
// Staatsindex. Ihn in den Titel einer Schweizer Seite zu setzen wäre ein Sachfehler, und
// `fr-city-copy` nennt genau diesen Fall als Grund für sein eigenes enges Tor: ihn auf der
// französischen Seite von Genf zu führen sei „une erreur de fait“.
const TITEL_ANSICHT: Record<AlpineLang, Record<string, string>> = {
  de: {
    // „Regen" stand hier ZWEIMAL: einmal im Kopfwort „Regenradar" und einmal als erstes Glied
    // des Schwanzes. Das zweite kostete vier Einheiten und schob `morgen` – den mit Abstand
    // staerksten gemessenen Begriff beider deutschsprachigen Maerkte (CH 56,5 · AT 53,4) – aus
    // dem Budget. Gemessen am 09.10.2026 ueber alle 162 Orte, vorher/nachher:
    //
    //     AT   morgen 46 % → 84 %   heute 91 % → 98 %   jetzt 99 % → 100 %
    //     CH   morgen 74 % → 94 %   heute 99 % → 100 %  jetzt 100 % → 100 %
    //     LI   morgen 82 % → 100 %  heute 100 %         jetzt 100 %
    //
    // Es ist also kein Keyword gestrichen, sondern eine Wiederholung: jede Seite traegt „Regen"
    // weiter im Kopf. Der Fall ist der Gegenentwurf zu einer Kuerzung, die etwas kostet.
    rain: "Regenradar {city} – jetzt, heute & morgen",
    // „7-Tage-Vorhersage" ist EIN Token ohne Listengrenze, also alles-oder-nichts. Gemessen
    // 84 % (AT) · 94 % (CH) · 100 % (LI) — ueber der 70-%-Schwelle, deshalb bleibt die
    // Wortwahl des Muttersprachlers stehen. „UV-Index {city} – heute & 7 Tage" haette 98–100 %
    // gebracht, zerlegt aber das Kompositum und holt `heute` aus dem Kopf; das ist eine
    // Keyword-Entscheidung, die diese Messung nicht hergibt.
    uv: "UV-Index {city} heute – 7-Tage-Vorhersage",
    climate: "Klimatabelle {city} – Monatswerte & Rekorde",
    pollen: "Pollenflug {city} heute – Gräser & Birke",
    // Der breiteste oesterreichische Name („Saalfelden am Steinernen Meer", 29) laesst den Kopf
    // auf 48 von 49 Einheiten anwachsen — eine Einheit Luft. Der Waechter prueft den Kopf
    // deshalb gegen den breitesten Namen der Tabelle und nicht gegen ein Beispiel.
    air: "Luftqualität {city} heute – Feinstaub & Ozon",
  },
  fr: {
    // Ein Schwanz ohne Listengrenze ist alles-oder-nichts: gemessen faellt er bei 17 von 70
    // Schweizer Orten (24 %) ganz weg, die drei Woerter halten 76–77 %. Das liegt ueber der
    // Schwelle, also bleibt die Formulierung; ein Komma („en direct, les 2 prochaines heures")
    // haette den Wegfall auf 0 % gedrueckt, dafuer aber `les 2 prochaines heures` selbst auf
    // 1 % — es verschiebt nur, welche Haelfte stirbt, und erfindet dazu „en direct".
    rain: "Radar de pluie {city} – les 2 prochaines heures",
    uv: "Indice UV {city} – aujourd'hui et demain",
    climate: "Climat de {city} – moyennes mensuelles & records",
    pollen: "Pollens {city} – graminées, bouleau & armoise",
    // DAS KOMMA STATT DES «&» IST DER GANZE UNTERSCHIED. clampTitle schneidet einen Schwanz nur
    // an einer Listengrenze, und beide Zeichen sind eine — aber «particules fines» ist 16
    // Einheiten, und beim breitesten Namen bleiben nur 11 fuer den ganzen Schwanz. Mit «&»
    // ueberlebte `ozone` auf 30 % der Orte, mit dem Komma auf 54 % (gemessen 09.10.2026, 70
    // Orte). Keine Reihenfolge bringt beide ueber 70 %: «ozone, particules fines» kehrt es nur
    // um (ozone 100 %, particules fines 54 %). Die Reihenfolge des Muttersprachlers bleibt
    // deshalb stehen, weil sie unter dem Strich dasselbe liefert (94+54 gegen 100+54).
    air: "Qualité de l'air {city} – particules fines, ozone",
  },
};

/**
 * Füllt eine Titelvorlage. Französisch läuft über `frInterpolate`, damit die Elision stimmt:
 * „Climat d'Uster“, nicht „Climat de Uster“.
 *
 * ── DAS Y, und warum es hier und nicht in fr-liaison steht ───────────────────────────────────
 *
 * `startsWithVowel` in fr-liaison kennt `aeiou` samt Akzenten, aber KEIN y. Für
 * Yverdon-les-Bains ist das falsch — die Waadtländer Schreibung ist „la région
 * d'Yverdon-les-Bains" —, und der Test hat es sofort gezeigt.
 *
 * Trotzdem wird die Regel dort NICHT geändert. `fr-liaison` bedient jede französische Seite
 * dieser Domain, also auch /fr/climate/yokohama und /fr/weather/japan/yamagata, und für die ist
 * „de Yokohama“ richtig: das französische y ist mal Vokal (Yverdon, York), mal Halbkonsonant
 * (Yokohama, Yaoundé), und welcher Fall vorliegt, entscheidet die Aussprache des Namens, nicht
 * sein erster Buchstabe. Eine globale Regel würde also die eine Hälfte reparieren und die andere
 * kaputtmachen.
 *
 * Hier ist die Grundgesamtheit 35 Orte, und davon beginnt genau einer mit y. Die Ausnahme ist
 * damit nachzählbar statt geraten.
 */
const FR_Y_ELIDIERT = /^Y(verdon)/;

function titel(vorlage: string | undefined, city: string, kt: string, lang: AlpineLang): string | undefined {
  if (!vorlage) return undefined;
  if (lang !== "fr") return vorlage.replace(/\{city\}/g, city).replace(/\{kt\}/g, kt);
  // Vor der Interpolation, damit frInterpolate ein fertiges „d'“ vorfindet und nicht mehr
  // eingreift — es elidiert nur vor einem Leerzeichen.
  const vorbereitet = FR_Y_ELIDIERT.test(city) ? vorlage.replace(/\bde \{city\}/g, "d'{city}") : vorlage;
  return frInterpolate(vorbereitet, { city, kt }, false);
}

/**
 * Der <title> der WETTERSEITE eines Schweizer Orts, auf Deutsch oder Französisch.
 *
 * Wählt die lange Zeile, solange sie ins Budget passt, sonst die kurze. Die Entscheidung fällt
 * hier und nicht beim Aufrufer, weil der Aufrufer nur `clampTitle` kennt — und der würde den
 * stärksten Begriff abschneiden statt den schwächsten wegzulassen.
 */
export function alpineCityTitle(label: string, lang: string, place: AlpinePlace): string | undefined {
  if (!istAlpenSeite(lang, place.countryCode)) return undefined;
  const f = alpineFakten(place.countryCode, place.slug);
  if (!f) return undefined;
  const land = place.countryCode!.toUpperCase() as AlpineLand;
  const leiter = TITEL_LEITER[land][lang];
  if (!leiter?.length) return undefined;
  // Die erste Zeile, die passt. Fällt auch die letzte durch, wird sie trotzdem geliefert —
  // `clampTitle` kürzt sie dann wie jeden anderen Titel, und der Wächter meldet es.
  for (const vorlage of leiter) {
    const t = titel(vorlage, label, f.kt, lang)!;
    if (titleWidth(t) <= TITLE_BODY_BUDGET) return t;
  }
  return titel(leiter[leiter.length - 1], label, f.kt, lang);
}

/** Der <title> einer ZEITVARIANTE (/tomorrow, /weekend, /14-days, /hourly). */
export function alpineVariantTitle(
  variant: string,
  label: string,
  lang: string,
  place: AlpinePlace,
): string | undefined {
  if (!istAlpenSeite(lang, place.countryCode)) return undefined;
  const f = alpineFakten(place.countryCode, place.slug);
  if (!f) return undefined;
  return titel(TITEL_VARIANTE[lang][variant], label, f.kt, lang);
}

/**
 * Der <title> einer NEBENANSICHT. `view` ist der Name, den `city-vertical-*` benutzt (also
 * `rain` für das Regenradar), damit die Aufrufstelle nichts übersetzen muss.
 *
 * ── DER DECKEL SITZT HIER, UND BIS ZUM 09.10.2026 SASS ER NIRGENDS ───────────────────────────
 *
 * `alpineCityTitle` und `alpineVariantTitle` daneben dürfen sich auf den Aufrufer verlassen:
 * die Wetterroute klammert ihre ganze Kette in einem Zug (`app/(intl)/[lang]/weather/
 * [...slug]/page.tsx`, Zeilen 181 und 286). Die NEBENANSICHTEN haben diesen Aufrufer nicht —
 * air-quality, pollen, rain-nowcast, uv-index und ClimateCityView schreiben
 * `alpineViewTitle(…) ?? … ?? ps(…)`, und nur der `ps()`-Zweig geht durch `maybeClampTitle`.
 * Dieser Umweg reichte seinen Titel ungeschnitten in die Next-Metadata. Dieselbe Umgehung
 * stand in elf Sprachschichten; sechs sind am 06.–09.10.2026 nachgezogen worden.
 *
 * WAS DAS GEKOSTET HAT, in Zahlen: von den 810 (Ort × Sprache × Ansicht)-Titeln dieser drei
 * Tabellen waren **176 über dem Budget von 49**, der breiteste mit 67 Einheiten
 * („Luftqualität Saalfelden am Steinernen Meer heute – Feinstaub & Ozon"). Österreich trug die
 * Hauptlast (73 der 176), weil seine Namen die längsten sind; Liechtenstein genau einen.
 *
 * ERST MESSEN, DANN KÜRZEN, DANN KAPPEN — in dieser Reihenfolge, denn ein naiv davorgesetztes
 * `clampTitle` VERSCHLECHTERT eine Vorlage, die ihren stärksten Begriff hinter dem Trennzeichen
 * trägt. Gemessen am 09.10.2026 mit dem echten `clampTitle` über alle 162 Orte der drei
 * Tabellen (Budget 49), Vorlagen wie sie jetzt dastehen — „roh zu breit" ist der Anteil, den
 * der Deckel überhaupt anfassen muss, „Schwanz ganz weg" das, was er dafür opfert:
 *
 *     Ansicht   Kopf beim breitesten Namen   roh zu breit      Schwanz ganz weg
 *     ─────────────────────────────────────────────────────────────────────────
 *     de/rain   CH 29 · AT 40 · LI 23        4 · 13 · 0        0 · 0 · 0
 *     de/uv     CH 33 · AT 44 · LI 27        4 · 13 · 0        4 · 13 · 0
 *     de/clim.  CH 31 · AT 42 · LI 25        4 · 17 · 0        0 · 2 · 0
 *     de/pollen CH 35 · AT 46 · LI 29        3 · 11 · 0        0 · 2 · 0
 *     de/air    CH 37 · AT 48 · LI 31        5 · 19 · 1        0 · 6 · 0
 *     fr/rain   CH 33                        17                17
 *     fr/uv     CH 28                         3                 0
 *     fr/clim.  CH 28                        24                 0
 *     fr/pollen CH 26                         6                 0
 *     fr/air    CH 35                        32                 4
 *
 * Breiteste Einsetzungen: „Saalfelden am Steinernen Meer" (29, AT), „Affoltern am Albis" (18,
 * CH), „Schellenberg" (12, LI). Der Kopf — das gemessene Produktwort — passt damit überall; was
 * vom SCHWANZ überlebt, steht wortweise an der jeweiligen Vorlage. Zwei davon sind am
 * 09.10.2026 geändert worden (de/rain, fr/air), jede mit ihrer Zahl an der Zeile selbst.
 *
 * Die beiden rechten Spalten sind NICHT dieselbe Zahl, und der Unterschied ist die ganze Arbeit
 * dieser Funktion: `fr/climate` ist 24-mal zu breit und verliert trotzdem nie seinen Schwanz
 * (die Liste „moyennes mensuelles & records" hat eine Schnittstelle), `fr/rain` ist 17-mal zu
 * breit und verliert ihn in allen 17 Fällen (die Phrase „les 2 prochaines heures" hat keine).
 *
 * ZUM `keep`: es muss die Form sein, die der Interpolator EINSETZT, nicht die, die der Aufrufer
 * übergibt — `clampTitle` verwirft ein `keep`, das nicht in der Zeichenkette steht, und
 * schneidet dann OHNE Namensschutz. Für diese Schicht ist das NACHGEMESSEN und nicht
 * angenommen: über alle 70 Schweizer Orte und alle fünf französischen Vorlagen steht der Name
 * unverändert in der fertigen Zeichenkette (`keepVerworfen` = 0). `frInterpolate` fasst nur das
 * Wort DAVOR an — „Climat d'Uster" statt „Climat de Uster". Die Falle, die daneben existiert,
 * trifft diese Tabelle nicht: ein Name, der auf „Le "/„Les " öffnet, verliert seinen Artikel an
 * die Präposition („à Le Kram" → „au Kram"), und die Schweizer Tabelle führt keinen solchen —
 * ihre drei Artikelnamen sind „La Chaux-de-Fonds", „Lancy" und „Lausanne", und nur der erste
 * trägt überhaupt einen Artikel, der nach `ownArticle` zur artikellosen Klasse zählt.
 */
export function alpineViewTitle(
  view: string,
  label: string,
  lang: string,
  place: AlpinePlace,
): string | undefined {
  if (!istAlpenSeite(lang, place.countryCode)) return undefined;
  const f = alpineFakten(place.countryCode, place.slug);
  if (!f) return undefined;
  const t = titel(TITEL_ANSICHT[lang][view], label, f.kt, lang);
  return t === undefined ? undefined : clampTitle(t, undefined, label);
}

/** Für den Wächter: die rohen Titelvorlagen. */
export const ALPINE_TITEL = {
  leiter: TITEL_LEITER,
  variante: TITEL_VARIANTE,
  ansicht: TITEL_ANSICHT,
} as const;
