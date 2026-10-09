// SCHWEDISCHER ZUSATZABSATZ UND SCHWEDISCHER TITEL FÜR SCHWEDISCHE ORTE — in genau einer Sprache.
//
// ── DAS TOR, UND WARUM ES SO ENG IST ──────────────────────────────────────────────────────
//
// Alles in dieser Datei feuert nur, wenn BEIDES gilt: die Seitensprache ist `sv` UND der Ort
// liegt in Schweden. Kein anderer Markt bekommt etwas davon und keine andere Sprache. Das ist
// die Aufgabenstellung, nicht Vorsicht: die schwedischen Seiten schwedischer Orte sollen besser
// werden, ohne dass sich für die 33 anderen Sprachen oder für die schwedische Fassung
// ausländischer Orte irgendetwas ändert. Die geteilten Zeichenketten zu bearbeiten
// (i18n-seo, i18n-seo-pages, city-vertical-context) hätte genau das getan — „Väder i Rom"
// wäre mitgewandert.
//
// FINNLAND UND ÅLAND FALLEN BEWUSST DURCH. `lang-country.ts` führt unter `sv` auch FI und AX,
// und das ist dort richtig: Schwedisch ist in Finnland zweite Amtssprache, und die Küstenorte
// werden schwedisch benannt und gesucht. Für DIESE Schicht wäre es trotzdem falsch. Das Län
// gibt es in Finnland nicht (dort heißt die Ebene landskap/maakunta), die Wettbewerber sind
// andere (Foreca und das Ilmatieteen laitos statt SMHI und Klart.se), und keine Zeile in
// sv-city-facts beschreibt einen finnischen Ort. Die Tore prüfen deshalb `SE` und nicht die
// Sprachtabelle. Ein finnischer Ort bekommt weiter den geteilten Text — nie einen fremden.
//
// `svCityCopy` ist die einzige Tür zum Absatz und prüft vier Dinge in dieser Reihenfolge:
// Sprache, Land, Schattenzwilling, Faktenzeile. Fällt eines durch, kommt `undefined` zurück und
// der Aufrufer rendert wie bisher. Der Schaden ist nach oben begrenzt: schlimmstenfalls fehlt
// ein Absatz, nie steht irgendwo ein falscher.
//
// ── WAS GEMESSEN WURDE, UND WAS DABEI HERAUSKAM ───────────────────────────────────────────
//
// Gemessen am 09.10.2026 über Googles Autocomplete (`gl=se`, `hl=sv`; 7.431 Vorschläge aus 996
// Abfragen über alle 76 schwedischen Sitemap-Orte), über Google Trends (`geo=SE`, Zwölfmonats-
// reihe) und an der lebenden Wettbewerber-SERP. Das schwedische Modell ist weder das deutsche
// noch das britische:
//
//   • DAS HORIZONTWORT IST `14 dagar`. 70 von 76 Orten in der Wortstellung „väder <ort> …",
//     58 von 76 in „<ort> väder …", und in beiden Stellungen auf Rang 1. `10 dagar` kommt auf
//     45 von 76, `30 dagar` auf 27. **`16` kommt in KEINER einzigen Liste vor.** Trends
//     bestätigt es hart: „väder 14 dagar" 49 im Jahresmittel, „väder 10 dagar" 13,
//     „väder 16 dagar" 0, „väder 30 dagar" 0.
//   • UND `dygn` IST NICHT DAS WORT DER SUCHE, so sehr SMHI es auch selbst verwendet
//     („Väderprognos 10 dygn Jönköping"). Trends, dieselbe Woche: „väder 14 dagar" 20 gegen
//     „väder 14 dygn" 0. Die gemeinsame Vorlage sagte „och 16-dygnsprognos" und war damit auf
//     BEIDEN Achsen daneben.
//   • DAS „i" IST TOT. Trends: „väder stockholm" 60 gegen „väder i stockholm" 3, und
//     „väder uppsala" 14 gegen „väder i uppsala" 0 — rund 20:1 in beiden Fällen. „vädret i
//     stockholm" (mit bestimmtem Artikel) liegt bei 2. Die beiden Wortstellungen „väder <ort>"
//     und „<ort> väder" sind dagegen GLEICH stark (60:60); es gibt also keinen Grund, die
//     Reihenfolge zu drehen, aber jeden, das „i" wegzulassen.
//   • DER MARKT IST MARKENGETRIEBEN WIE SONST NUR GROSSBRITANNIEN. `yr` erscheint bei 73 von 76
//     Orten und steht bei 47 davon auf Rang 1; `smhi` bei 71 von 76; dazu `klart` (Klart.se) bei
//     41 und `dmi` im Süden. Das sind keine Wörter zum Hinterherlaufen — sie sind die Warnung,
//     dass die Live-Prognose-Anfrage besetzt ist und der gewinnbare Boden der Dauertext
//     darunter ist. Genau dieselbe Lage wie bei BBC und Met Office.
//   • `timme för timme` IST DIE STÜNDLICHE FORMEL, 65 von 76. Nicht „timvis", das die
//     ausgelieferte Variantenvorlage benutzte und das in keiner Liste vorkommt.
//   • DER WOCHENTAG SCHLÄGT DAS WOCHENENDE, UND DIE ERSTE SONDE SAH ES NICHT. In der
//     undifferenzierten Liste kommt `helg` NULL mal vor, was nach „keine Nachfrage" aussieht.
//     Im eigenen Präfixraum („väder <ort> i h…") ist `i helgen` dann bei 12 von 12 Orten, die
//     überhaupt antworten, die ERSTE Fortsetzung — das Wort ist `i helgen`, zwei Wörter, mit
//     Präposition. Daneben steht der nackte Wochentag: `lördag` 61 von 76, `söndag` 37,
//     `fredag` 36. Der Samstag führt, wie in Australien.
//   • UND DIE MONATSFRAGE LÄUFT NICHT ÜBER `klimat`. „klimat <ort>" liefert bei 8 von 32 Orten
//     gar nichts und sonst Kommunalpolitik („klimatplan", „klimatrapport", „klimatzon"). Die
//     Wetterfrage heißt `medeltemperatur <ort> <månad>` — 22 von 32 Orten liefern dort Monate,
//     angeführt von april, mars, oktober und januari.
//
// Daraus folgt nicht, die Wörter aufzutürmen. Es folgt zweierlei, und beides steht in den
// Vorlagen:
//
//   1. JEDE ANSICHT SPRICHT IHR EIGENES GEMESSENES SCHWEDISCHES PRODUKTWORT. Die Nowcast-Seite
//      sagt `regnradar` (Trends 16–100 über das Jahr; der ausgelieferte Titel sagte „Regn nu",
//      was niemand tippt). Die Pollenseite sagt `pollenprognos` und erzählt den schwedischen
//      Jahreslauf — hassel und al, dann BJÖRK als die große Welle, dann gräs und gråbo —
//      statt die sechs Datenreihen aufzuzählen, die die Kacheln ohnehin zeigen (ein erster
//      Durchgang hielt „oliv" in der geteilten Beschreibung für einen Sachfehler; das war
//      falsch gelesen, die Liste beschreibt die DATEN und nicht die schwedische Flora).
//      Die Luftseite sagt `luftkvalitet` und nennt
//      partiklar, kvävedioxid und ozon. Die Solarseite sagt `soltimmar` — und dort ist das
//      beherrschende Beiwort `december` (21 von 32 Orten), was keine andere Sprache dieses
//      Projekts kennt und was die nordische Frage überhaupt ist.
//   2. DER ABSATZ NENNT DAS LÄN. Jeder Wettbewerber trägt es: Klart.se titelt „Väder Jönköping -
//      Jönköpings län: 14 dagar", vädret.org schreibt „Väder i Jönköping (Jönköpings län)".
//      Unsere Seiten nannten es im Fließtext nirgends.
//
// EIN NEGATIVBEFUND, DER ES WERT IST, AUFGEHOBEN ZU WERDEN: das Län ist trotzdem KEIN
// Suchzusatz. Von 7.431 Vorschlägen tragen 111 (1,5 %) „län" oder „kommun", und die große
// Mehrheit davon ist Klart.ses eigener Titel, den Leute zurücktippen („väder åkersberga -
// stockholms län 14 dagar - klart.se"). Das ist Markennavigation zu einem Wettbewerber, keine
// Nachfrage. Das Län verdient seinen Platz hier also wegen Eindeutigkeit und Ortsbezug — darum
// benutzen es die Wettbewerber — und NICHT als Suchbegriff. Deshalb steht es auch nicht im
// Titel; siehe `svCityTitle`.
//
// Und ein zweiter: `bästa tiden att besöka` liefert ausschließlich ausländische Ziele (japan,
// island, lofoten, vietnam, london). KEIN schwedischer Ort kommt in dieser Liste vor. Die
// /best-time-to-visit-Ansicht ist in Schweden zwar indexierbar, hat aber keine
// Ortsnachfrage — ihre Vorlage jagt deshalb keinen Begriff, sondern beschreibt, was die
// Monatstabelle hergibt.
//
// ── DREI BAUREGELN ────────────────────────────────────────────────────────────────────────
//
// Die ersten beiden sind aus us-city-copy und de-city-copy übernommen, wo jede aus einem Defekt
// gelernt wurde; sie gelten hier unverändert, weil sie von Komposition handeln und nicht von
// einer Sprache:
//
//   A. EINE ORTSKLAUSEL, DIE EINEN SATZ ERÖFFNET, WIRD GROSSGESCHRIEBEN. `signature` und
//      `second` sind vollständige Hauptsätze, klein gespeichert, also benutzt jede Vorlage, die
//      einen davon hinter einen Punkt setzt, {Signature} / {Second}.
//   B. NICHTS NACH EINER ORTSKLAUSEL DARF SICH AUF DEREN INHALT BEZIEHEN. Über 75 Orte kann
//      keine Vorlage wissen, was die Klausel gesagt hat.
//   C. KEINE VORLAGE WIEDERHOLT EINE ZAHL, DIE DIE SEITE OHNEHIN DRUCKT. Die Kacheln tragen die
//      Live-Werte.
//
// Die vierte Regel der britischen Schicht — „nur die Monate dürfen eine Vorlage sperren" —
// entfällt hier, weil es keine Monatsfelder gibt (sv-city-facts erklärt, warum). JEDER
// Platzhalter dieser Datei ist bei jedem Ort gefüllt, also kann keine Vorlage je gesperrt
// werden und jede Ansicht hat ihre vollen drei Formen zur Verfügung. Das ist der eine Punkt, an
// dem die schwedische Schicht einfacher ist als ihre Geschwister, und er ist eine Folge der
// fehlenden Monate, kein Zufall.
import { localizedCity } from "@/lib/place-i18n";
import { svCityFacts, type SvCityFacts } from "./sv-city-facts";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

/** Die Ansichten, für die hier ein Absatz geschrieben ist — dieselbe Menge, die gb-city-copy
 *  und us-city-copy abdecken, damit alle Sprachtore auf genau derselben Fläche sitzen.
 *
 *  WELCHE DAVON IN SCHWEDEN ÜBERHAUPT INDEXIEREN, gemessen am 09.10.2026 an der Produktion
 *  (Robots-Meta MIT Status gelesen, `/sv/<ansicht>/sweden/<slug>`, Orte über 50.000):
 *
 *      indexierbar (11)  nowcast pollen air uv besttime heat fire solar farming flood river
 *      noindex     (6)   history mountain wind soaring confidence outdoor
 *      eigener Pfad      climate — nicht /sv/climate/sweden/<slug>, sondern /sv/climate/<slug>,
 *                        und dort indexierbar ab denselben 50.000
 *
 *  Die sechs noindex-Ansichten bekommen hier trotzdem ihren Absatz. Er ist dort kein SEO —
 *  er erreicht Leser, und mehr behauptet diese Datei über ihn auch nicht. Die Reihenfolge der
 *  Arbeit richtete sich nach der oberen Zeile. */
export type SvCityView =
  /** Die HAUPTseite, /sv/weather/sweden/<slug> — kein Nebenansichts-Absatz, sondern das
   *  Ortsporträt, das `CityWeather` im Rumpf und die Route als Lead der Beschreibung setzt.
   *  Siehe den Block „DAS PORTRÄT DER HAUPTSEITE" weiter unten. */
  | "weather"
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
  | "river"
  | "outdoor";

/** Was der Aufrufer über den Ort wissen muss — eine Teilmenge von `City`. */
export interface SvCityPlace {
  countryCode: string;
  name: string;
  slug?: string;
  /** Ein gleichnamiger Zwilling im selben Land teilt den Slug und darf den Text des
   *  Hauptortes NIEMALS erben — dieselbe Regel wie beim Ortsporträt. */
  shadowed?: boolean;
}

/** Platzhalter: {name} {lan} {place} {Place} {setting} {signature} {Signature} {second}
 *  {Second}.
 *
 *  {place} IST NIE LEER und sperrt deshalb nie eine Vorlage: es löst sich nach `kind` zu
 *  „staden", „stadsdelen" oder „kommunen" auf. Das Feld ist in sv-city-facts Pflicht, und zwar
 *  wegen dieser Liste: über 50.000 Einwohnern stehen FÜNF Stockholmer Stadtteile (Södermalm,
 *  Kungsholmen, Vasastaden, Bromma, Östermalm) und ein gutes Dutzend Vorortgemeinden. „Staden
 *  Södermalm" wäre schlicht falsch, und es ist genau der Fehler, den die amerikanische Charge
 *  über 1.944 Orte und die britische über Canvey Island ausgeliefert hat. */
type Templates = readonly [string, string, string];

const TEMPLATES: Record<SvCityView, Templates> = {
  // ── DAS PORTRÄT DER HAUPTSEITE ──────────────────────────────────────────────────────────
  //
  // WARUM ES DAS BRAUCHT, und warum es der groesste Posten dieser Charge ist: die Hauptseite
  // ist die EINZIGE Seite eines schwedischen Ortes, die unter 50.000 Einwohnern ueberhaupt
  // indexiert — fuer alle 76 Sitemap-Orte. Ein handgeschriebenes Porträt haben davon ZWOELF
  // (city-desc-overrides fuehrt gothenburg, helsingborg, jonkoping, linkoping, malmo, orebro,
  // sollentuna, stockholm, umea, uppsala, vasteras, visby). Die uebrigen 64 bekamen als
  // Beschreibung die auf 160 Zeichen gekappte geteilte Vorlage — also ein Satzfragment ohne
  // ein einziges ortsbezogenes Wort. Genau derselbe Fall, den de-city-copy mit `deCityProfile`
  // und fi-city-copy mit `fiCityCopy("weather", …)` geloest haben.
  //
  // DIE ZWOELF BEHALTEN IHRES: `cityDescOverride` steht in beiden Ketten VOR dieser Schicht,
  // in der Route wie in CityWeather. Diese Vorlage fuellt die Luecke, sie ersetzt nichts.
  //
  // WAS GEPRUEFT WURDE, UND ZWAR AM META-SCHNITT UND NICHT AM ABSATZ. `composeMetaDesc` kappt
  // den Lead an einer Klauselgrenze innerhalb eines weichen Budgets und haengt dann die
  // Vorlage an. Ein Absatz, der sich schoen liest, kann dabei nach dem Ortsnamen abgeschnitten
  // werden und als Apposition enden — der dokumentierte Fehler aus der Portraet-Durchsicht.
  // Die drei Formen hier sind deshalb so gebaut, dass der ERSTE Satz allein schon etwas sagt
  // und kurz genug ist, um den Schnitt zu ueberleben, und sie sind ueber alle 75 Orte GEGEN
  // DEN SCHNITT durchgerechnet, nicht gegen den Absatz.
  //
  // UND SIE SIND KEINE TEILMENGE EINER ANSICHT. Jede Nebenansicht traegt ENTWEDER `signature`
  // ODER `second`; dieses Porträt traegt BEIDE. Damit teilt es mit jeder einzelnen Ansicht
  // hoechstens die Haelfte und mit keiner das Ganze — sonst stuenden zwei Seiten desselben
  // Ortes mit demselben Text. Dieselbe Regel, die die niederlaendische Schicht gezogen hat.
  weather: [
    "{name} ligger i {lan}, {setting}. {Signature}. {Second}.",
    "{name} i {lan} får sitt väder från ett läge {setting}. {Signature}. {Second}.",
    "{name} i {lan} ligger {setting}, och det syns i vädret året om. {Signature}. {Second}.",
  ],

  // ── REGNRADAR ───────────────────────────────────────────────────────────────────────────
  // Das Produktwort ist `regnradar`, gemessen: Trends SE 16 im Mai und bis 100 im Hochsommer,
  // und in der Autocomplete mit Ortsnamen direkt dahinter („regnradar stockholm",
  // „regnradar södertälje", „regnradar solna"). Der ausgelieferte Titel sagte „Regn nu för
  // Uppsala" — eine Formulierung, die in keiner einzigen gemessenen Liste vorkommt.
  // `nederbördsradar` ist das Fachwort und wird kaum gesucht; es steht deshalb nirgends hier.
  nowcast: [
    "Det som avgör regnradarn över {name} är läget {setting}. {Signature}. Om ett regnområde drar in över {place} eller passerar strax förbi avgörs på minuter snarare än timmar, och det är just det fönstret de närmaste två timmarna på den här kartan är till för.",
    "{name} ligger {setting}, och lågtrycken rör sig över {lan} i stort sett västerifrån. {Second}. Regnradarn visar åt vilket håll ett regnområde är på väg, inte bara att det regnar någonstans i närheten.",
    "Den som undrar om det regnar i {name} just nu öppnar regnradarn för nästa timme, inte för nästa vecka. {Place} ligger {setting}. {Signature}. Vid sidan av riktningen är det värt att se hur långt ett regnområde hunnit över öppet vatten innan det når {lan} — det avgör hur mycket det har kvar att ge.",
  ],

  // ── POLLENPROGNOS ───────────────────────────────────────────────────────────────────────
  // `pollenprognos <ort>` ist die gemessene Form: in der Liste zu „pollenprognos " stehen
  // stockholm, göteborg, malmö, örebro, eskilstuna, umeå, uppsala und sundsvall direkt hinter
  // dem Wort, und `idag` ist bei 8 von 32 Orten die erste Fortsetzung.
  //
  // DIE ARTEN SIND DIE SCHWEDISCHEN, und das ist eine Gewichtung, keine Korrektur. Die
  // geteilte Beschreibung nennt „gräs, björk, gråbo, ambrosia, oliv och al", und das ist
  // RICHTIG: es sind genau die sechs CAMS-Reihen, die die Seite als Kacheln zeigt
  // (Pollen.tsx, `TYPES`). Ein erster Durchgang hielt „oliv" für einen Sachfehler, weil in
  // Schweden keine Olive blüht — das war falsch gelesen: die Liste beschreibt die DATEN,
  // nicht die Flora, und die Olivenreihe steht hier eben nahe null.
  //
  // Der Absatz wählt trotzdem andere Wörter, und zwar aus einem anderen Grund: eine Kachel
  // aufzuzählen hilft keinem Allergiker. Die SERP und die nationale Messstelle
  // (Palynologiska laboratoriet am Naturhistoriska riksmuseet) erzählen den schwedischen
  // JAHRESLAUF — hassel und al im Vorfrühling, björk als die große Welle im Spätfrühling,
  // gräs im Frühsommer, gråbo zuletzt —, und björk ist dabei das dominierende Allergen.
  // Das sagt der Absatz, weil es das ist, was die Kacheln nicht sagen können.
  pollen: [
    "Pollenprognosen för {name} följer vädret, och vädret följer ett läge {setting}. {Signature}. I {lan} öppnar hassel och al säsongen redan i förvåren, björken tar över och står för den stora vågen i maj, gräset kommer i försommaren och gråbon sist av dem.",
    "{name} ligger {setting}. {Second}. För den som är allergisk är tidpunkten själva frågan, och det är den en pollenprognos ska svara på: björksäsongen flyttar sig med värmen och inte med almanackan, och den kan skilja ett par veckor mellan två år i rad.",
    "När pollensäsongen börjar i {name} beror på hur våren utvecklar sig. {Place} ligger {setting}. {Signature}. En tidig och varm vår drar björkens topp framåt i {lan}, en kall maj håller gräsen tillbaka, och pollenprognosen framåt namnger det kraftigaste allergenet för varje dag.",
  ],

  // ── LUFTKVALITET ────────────────────────────────────────────────────────────────────────
  // `luftkvalitet <ort>` ist die Form, mit `idag` (7/32), `prognos` (5), `live` (5) und `karta`
  // (4) als Fortsetzungen. `luftföroreningar` existiert auch, ist aber schwächer und wird von
  // Kreuzworträtsel-Treffern verunreinigt. Die schwedische Skala, die die Wettbewerber zeigen,
  // ist der europäische Index, und die Stoffe heißen partiklar (PM10/PM2.5), kvävedioxid und
  // ozon. Keine Vorlage nennt einen Zahlenwert — die Kacheln tragen ihn.
  air: [
    "Luftkvaliteten i {name} handlar mindre om platsen i sig än om hur väl luften byts ut. {Place} ligger {setting}. {Signature}. Partiklarna ligger högst när vädret är stilla och inget rör om, medan marknära ozon toppar varma och klara eftermiddagar — i {lan} är det alltså olika ämnen man har anledning att följa i januari och i juli.",
    "{name} ligger {setting}. {Second}. Luftkvalitetsindexet namnger alltid det ämne som för tillfället driver det, vilket är skälet till att ett värde kan klättra medan vädret ser oförändrat ut.",
    "För luftkvaliteten i {name} betyder vinden mer än källan. {Place} ligger {setting}. {Signature}. Det senaste dygnets kurva visar om luften över den här delen av {lan} håller på att vädras ut eller fyllas på, och det kan ett enskilt aktuellt värde inte göra.",
  ],

  // ── UV-INDEX ────────────────────────────────────────────────────────────────────────────
  // `uv-index` wird mit und ohne Bindestrich gesucht und trägt `idag` als häufigste
  // Fortsetzung; Google normalisiert in den Ergebnissen auf „uv index". Auf 55–68°N ist die
  // eigentliche schwedische Besonderheit die kurze Saison und der Schnee, der im Frühjahr
  // nach oben reflektiert — beides steht hier, und keine Zahl.
  uv: [
    "UV-indexet i {name} följer solens höjd, men molnen har sista ordet. {Place} ligger {setting}. {Signature}. På den här breddgraden är fönstret kort: de starka värdena ligger mellan maj och juli och kring mitten av dagen, medan indexet stora delar av vintern är så lågt att det inte är någon fråga alls.",
    "{name} ligger {setting}. {Second}. Ett högt UV-index behöver i hela {lan} ingen värme alls: en klar och kall aprildag ger regelbundet mer strålning än en disig eftermiddag i augusti.",
    "Hur stark strålningen blir i {name} avgörs av solhöjd och moln tillsammans. {Place} ligger {setting}. {Signature}. Timkurvan för UV-indexet visar när fönstret öppnar sig, och på våren lägger snön på marken till en reflex underifrån som gör värdet högre än himlen antyder.",
  ],

  // ── KLIMAT: MEDELTEMPERATUR ─────────────────────────────────────────────────────────────
  // DIE WORTSTELLUNG IST GEMESSEN, UND SIE HEISST NICHT „klimat". „klimat <ort>" liefert bei 8
  // von 32 Orten gar nichts und sonst Kommunalpolitik — „klimatplan", „klimatrapport",
  // „klimatzon", „bra klimat eskilstuna". „klimat i <ort>" ist mit 2 von 32 noch schwächer.
  // Die Wetterfrage ist `medeltemperatur <ort> <månad>`: 22 von 32 Orten liefern dort Monate,
  // april 9, mars 8, oktober 7, januari 7.
  //
  // UND HIER STEHT KEIN MONATSNAME ALS FELD, sondern einer als Literal. Zwei Gründe, beide in
  // sv-city-facts ausgeführt: es gibt keine geprüfte schwedische Monatsquelle im Haus, und
  // /sv/climate/<slug> nennt den nassesten und den trockensten Monat bereits zweimal aus ERA5.
  // Ein zweiter Monat daneben wäre der schlimmere Fehler. Der Satz behauptet nichts über den
  // Wert eines Monats; er trägt die Wortstellung des Lesers und zeigt auf die Tabelle.
  climate: [
    "Medeltemperaturen i {name} i april, eller i vilken annan enskild månad som helst, är en fråga om klimat och inte om prognosen. {Place} ligger {setting}. {Signature}. Tabellen nedan visar månad för månad vad det innebär för den som planerar efter vädret i {lan}, och lästa så säger medelvärdena mer än ett enskilt dygn kan göra.",
    "{name} ligger {setting}. {Second}. Medeltemperaturen månad för månad läses därför annorlunda här än på andra håll i {lan}; hur varmt och hur blött det är under en viss månad står i klimattabellen längre ner.",
    "Sett över året snarare än över dygnet är klimatet i {name} summan av läge och omgivning. {Place} ligger {setting}. {Signature}. I den här delen av landet är skillnaden mellan den blötaste och den torraste månaden ofta mindre än man väntar sig, och därför säger medeltemperaturen månad för månad mer om platsen än nederbörden gör.",
  ],

  // ── VÄDERHISTORIK ───────────────────────────────────────────────────────────────────────
  // `väderhistorik <ort>` ist belegt (göteborg, stockholm, uppsala, malmö, luleå, jönköping,
  // linköping) und daneben die Form `temperatur <ort> historik`, die bei 16 von 32 Orten
  // erscheint. Beide stehen hier. Die Ansicht ist in Schweden noindex; der Absatz ist
  // Leserwert.
  history: [
    "Väderhistoriken för {name} är vad som faktiskt hände, inte vad som väntades. {Place} ligger {setting}. {Signature}. Att jämföra ett dygn med det långa medelvärdet för samma datum är det som gör ett värde begripligt, och i {lan} säger en enstaka varm vecka mycket litet på egen hand.",
    "{name} ligger {setting}. {Second}. Väderhistoriken för ett enskilt datum är ett faktum om det året och inte om klimatet i {lan}: hur en viss månad blev ett år säger föga om nästa, och det är därför det här arkivet räknas i decennier snarare än i säsonger.",
    "Det väderhistoriken ger för {name} är den bakgrund den här veckan kan bedömas mot. {Place} ligger {setting}. {Signature}. Utan den ramen är ett mätvärde bara en siffra, och med den blir det möjligt att se om något faktiskt avviker.",
  ],

  // ── LÅNGTIDSPROGNOS ─────────────────────────────────────────────────────────────────────
  // `långtidsprognos` ist das Wort, und es trägt `väder` direkt dahinter („långtidsprognos
  // väder stockholm", „långtidsprognos väder halmstad") sowie `14 dagar`. KEINE ZAHL IM
  // ABSATZ: ein Leser kann die Zeilen des Rasters zählen, und eine kleinere Zahl im Fließtext
  // würde die Seite unter Wert verkaufen — der Fehler, den die spanische Schicht gemacht und
  // zurückgenommen hat. Der Titel darf 14 bewerben, weil er eine ANFRAGE benennt; ein Absatz
  // benennt, was auf der Seite steht.
  longrange: [
    "En långtidsprognos för {name} är en tendens och ingen plan dag för dag. {Place} ligger {setting}. {Signature}. Bortom ungefär en vecka slutar den användbara frågan i {lan} att handla om dagens högsta värde och börjar handla om huruvida tiden framöver blir mildare, kallare, blötare eller torrare än normalt.",
    "{name} ligger {setting}. {Second}. Just därför är avvikelsen från det normala den läsbara delen av en långtidsprognos, medan ett enskilt dygn långt fram är det minst tillförlitliga den innehåller.",
    "Ju längre fram i tiden, desto mer handlar långtidsprognosen för {name} om väderläget i stort. {Place} ligger {setting}. {Signature}. Det som går att säga på det avståndet gäller {lan} som helhet snarare än en enskild adress, och raden längst fram i tabellen ska läsas med det i minnet.",
  ],

  // ── BÄSTA TIDEN ─────────────────────────────────────────────────────────────────────────
  // NEGATIVBEFUND, UND ER STEHT HIER STATT IM VERBORGENEN: „bästa tiden att besöka " liefert
  // ausschließlich ausländische Ziele — japan, island, lofoten, vietnam, london, färöarna, rom,
  // bali. Kein einziger schwedischer Ort. Die Ansicht indexiert in Schweden, hat aber keine
  // gemessene Ortsnachfrage, also jagt diese Vorlage keinen Begriff. Sie beschreibt, was die
  // Monatstabelle hergibt, und das ist die ehrliche Antwort auf eine Seite, die es gibt.
  besttime: [
    "Vilken månad som passar bäst för ett besök i {name} beror helt på vad man är ute efter. {Place} ligger {setting}. {Signature}. Ljuset och värmen når sin topp vid olika tidpunkter i {lan}, och den som vill ha långa dagar och den som vill ha varmt vatten bör därför inte välja samma månad.",
    "{name} ligger {setting}. {Second}. Dagslängden är i den här delen av landet den variabel som svänger mest över året, och den avgör hur en månad känns långt innan temperaturen gör det.",
    "Frågan om när man ska åka till {name} besvaras bäst månad för månad. {Place} ligger {setting}. {Signature}. Tabellen nedan ställer temperatur, nederbörd och dagsljus bredvid varandra, och det är kombinationen snarare än något av dem ensamt som avgör saken.",
  ],

  // ── VÄRMEBÖLJA OCH VÄRMESTRESS ──────────────────────────────────────────────────────────
  // `värmebölja` wird in Schweden überwiegend auf Land- und Europaebene gesucht („värmebölja
  // sverige", „värmebölja europa"), mit dem Ort erst weiter hinten. Die ortsbezogene Größe ist
  // stattdessen die TROPISCHE NACHT, die in Schweden ein echtes und benanntes Phänomen ist.
  heat: [
    "Värme känns olika i {name} beroende på luftfuktigheten, och fuktigheten följer läget {setting}. {Signature}. Det är i {lan} sällan middagstemperaturen som sliter mest utan natten efter: när värmen inte släpper taget hinner inget svalna av innan nästa dag börjar.",
    "{name} ligger {setting}. {Second}. Den upplevda temperaturen tar hänsyn till fukt, vind och sol tillsammans, och den kan därför avvika märkbart från det värde en termometer i skuggan visar.",
    "Hur hårt en varm dag biter i {name} avgörs av hur väl kroppen hinner göra sig av med värmen. {Place} ligger {setting}. {Signature}. Timkurvan visar var i dygnet belastningen är som störst, vilket i den här delen av landet oftare är sen eftermiddag än middagstid.",
  ],

  // ── BRANDRISK ───────────────────────────────────────────────────────────────────────────
  // Das schwedische Wort ist `brandrisk`, und die schwedische Besonderheit ist die
  // GRÄSBRANDSRISK im Vorfrühling: die vorjährige, abgestorbene Grasdecke trocknet nach der
  // Schneeschmelze innerhalb von Tagen aus und brennt, lange bevor der Wald überhaupt
  // trocken ist. Das ist eine andere Saison als die Waldbrandsaison im Hochsommer.
  fire: [
    "Brandrisken i {name} har två skilda säsonger, och den första kommer tidigare än många räknar med. {Place} ligger {setting}. {Signature}. När snön gått men innan det grönskar står fjolårsgräset torrt i {lan} och kan antändas efter bara några dagars uppehållsväder; skogsbrandrisken är en senare och långsammare historia.",
    "{name} ligger {setting}. {Second}. Brandrisken byggs upp över tid och faller sällan lika snabbt som den stiger: ett regn släcker ytan men når inte ner i marken, och indexet speglar just det.",
    "Det som styr brandrisken kring {name} är hur länge det varit torrt, inte hur varmt det är i dag. {Place} ligger {setting}. {Signature}. Vinden är den andra halvan: i {lan} är det den som avgör om en antändning stannar där den började eller inte.",
  ],

  // ── FJÄLLVÄDER / NOLLGRADERSNIVÅ ────────────────────────────────────────────────────────
  // `fjällväder` ist ein starkes schwedisches Wort, aber es gehört dem FJÄLL und nicht den
  // Städten: die Liste ist jämtland, abisko, kebnekaise, sarek, sylarna, helags, grövelsjön.
  // Diese Ansicht ist in Schweden ohnehin noindex. Der Absatz spricht deshalb von der
  // Nullgradgrenze, die auch im Flachland eine lesbare Größe ist, und behauptet keine Berge.
  mountain: [
    "Nollgradersnivån över {name} säger var i luften gränsen mellan regn och snö går. {Place} ligger {setting}. {Signature}. I {lan} ligger den under stora delar av vintern nere vid marken, och då avgör några tiondelar vilken form nederbörden tar.",
    "{name} ligger {setting}. {Second}. Höjden där temperaturen passerar noll flyttar sig snabbare än markvädret gör, och det är därför en frontpassage kan börja som regn och sluta som snö på samma plats.",
    "Det är skillnaden mellan luften nära marken och luften högre upp som avgör vädret över {name} en vinterdag. {Place} ligger {setting}. {Signature}. Profilen visar om den skillnaden är stabil eller på väg att vända, vilket markvärdet ensamt inte kan säga.",
  ],

  // ── SOLTIMMAR ───────────────────────────────────────────────────────────────────────────
  // DER NORDISCHE SONDERFALL, UND ER IST GEMESSEN: das beherrschende Beiwort zu
  // `soltimmar <ort>` ist `december` — 21 von 32 Orten, davon 20 als „december" und 21 als
  // „december 2025". Keine andere Sprache dieses Projekts hat das. Gefragt wird nicht, wie
  // stark die Sonne im Sommer ist, sondern wie wenig davon im Dezember übrig bleibt. Dazu
  // `soluppgång <ort>` mit 15/32 `idag` und 8/32 wieder `december`.
  solar: [
    "Hur mycket en solcellsanläggning i {name} ger avgörs av solens vinkel och av antalet soltimmar, och båda är i {lan} helt andra i december än i juni. {Place} ligger {setting}. {Signature}. Decembersiffran är den som brukar överraska: vid den tiden står solen så lågt att även en klar dag ger en bråkdel av sommarens utbyte.",
    "{name} ligger {setting}. {Second}. Antalet soltimmar följer därför inte temperaturen: en kall och klar månad kan ge mer än en mild och mulen, och skillnaden mellan två år i rad är ofta större än man tror.",
    "Utbytet i {name} står och faller med molnen, inte med värmen. {Place} ligger {setting}. {Signature}. Kurvan timme för timme visar hur dagens soltimmar fördelar sig, och på den här breddgraden är det fönstret kring middagstid smalare under vinterhalvåret än någon annanstans i Europa söder om oss.",
  ],

  // ── VINDPROGNOS ─────────────────────────────────────────────────────────────────────────
  // `vindprognos` ist in Schweden eine WASSER-Frage: die Liste ist östersjön, varberg, vänern,
  // mälaren, gotland, vättern — Segeln, nicht Windkraft. Diese Ansicht ist noindex; der Absatz
  // spricht von der Höhe über Grund, die hier die eigentliche Größe ist.
  wind: [
    "Vinden över {name} mäts nära marken, men det som driver ett verk sitter långt högre upp. {Place} ligger {setting}. {Signature}. Skillnaden mellan de två höjderna är störst en klar och stilla natt, när luften nära marken lägger sig till ro medan den ovanför fortsätter röra sig.",
    "{name} ligger {setting}. {Second}. Terrängen runt omkring avgör hur mycket av vinden som faktiskt når fram, och i {lan} kan två platser någon mil isär ge märkbart olika värden i samma väderläge.",
    "Hur jämnt det blåser betyder lika mycket som hur hårt det gör det kring {name}. {Place} ligger {setting}. {Signature}. Byighet och riktningsväxlingar syns i kurvan långt innan de syns i ett medelvärde.",
  ],

  // ── JORDBRUKSVÄDER ──────────────────────────────────────────────────────────────────────
  // Die schwedische Agrarfrage ist die KURZE SAISON: jordtemperatur im Frühjahr entscheidet,
  // wann gesät werden kann, und der erste Frost im Herbst, wie lange geerntet werden darf.
  farming: [
    "För jordbruket kring {name} är marktemperaturen den avgörande siffran på våren. {Place} ligger {setting}. {Signature}. Växtsäsongen i {lan} är kort nog att en vecka tidigare eller senare start märks hela året, och det är jorden och inte luften som bestämmer när den börjar.",
    "{name} ligger {setting}. {Second}. Markfuktigheten på djupet rör sig långsammare än ytan, så en torr vecka syns uppe men inte nere, och det är det djupare värdet som avgör hur grödan klarar sig.",
    "Höstens första frost sätter punkt för säsongen kring {name} lika bestämt som värmen inledde den. {Place} ligger {setting}. {Signature}. I {lan} lägger sig frosten mycket ojämnt: lågt liggande mark kyls först, och skillnaden mot ett fält några hundra meter bort kan vara flera grader.",
  ],

  // ── SEGELFLYG ───────────────────────────────────────────────────────────────────────────
  // Noindex in Schweden. Termik und molnbas sind die Fachwörter und auch die, die die
  // schwedische Segelflygsida verwendet.
  soaring: [
    "Termiken över {name} byggs upp av marken, inte av luften. {Place} ligger {setting}. {Signature}. I {lan} är fönstret kort på våren och hösten och öppnar sig först framåt förmiddagen, eftersom solen behöver tid att värma upp underlaget.",
    "{name} ligger {setting}. {Second}. Molnbasen avgör hur högt dagen räcker, och den ligger lägre när luften är fuktig även om termiken i sig är kraftig.",
    "En bra flygdag kring {name} känns igen på hur stabilt luftlagret ovanför ligger. {Place} ligger {setting}. {Signature}. Prognosen visar både när termiken sätter igång och när den slocknar, och den senare tidpunkten är den som oftast underskattas.",
  ],

  // ── PROGNOSSÄKERHET ─────────────────────────────────────────────────────────────────────
  // Noindex in Schweden. Ensemblespridning ist das Fachwort; der Absatz erklärt, was Streuung
  // bedeutet, ohne eine Zahl zu nennen.
  confidence: [
    "Hur säker prognosen för {name} är beror på väderläget, inte på platsen. {Place} ligger {setting}. {Signature}. Ett stabilt högtryck över {lan} går att förutsäga flera dygn i förväg, medan ett läge med täta frontpassager kan vara osäkert redan i morgon.",
    "{name} ligger {setting}. {Second}. Spridningen mellan modellkörningarna är måttet på det: ligger de tätt är läget entydigt, går de isär finns det mer än ett rimligt utfall.",
    "En prognos utan osäkerhet vore inte en prognos för {name} utan ett påstående. {Place} ligger {setting}. {Signature}. Det som visas här är hur mycket körningarna skiljer sig åt, och den skillnaden är i sig den mest användbara upplysningen långt fram i tiden.",
  ],

  // ── ÖVERSVÄMNING ────────────────────────────────────────────────────────────────────────
  // `översvämning <ort>` wird in Schweden überwiegend mit einer JAHRESZAHL gesucht — 2023
  // (12/32), 2024 (10), 2025 (6), 2026 (4) — und mit `karta` (6). Die Nachfrage ist also zur
  // Hälfte rückblickend auf ein Ereignis. Der Absatz erklärt deshalb, was die aktuelle Zahl
  // bedeutet, und tut nicht so, als wäre sie ein Ereignis.
  flood: [
    "Översvämningsrisken kring {name} avgörs av hur mycket vatten som redan finns i marken, inte av regnet ensamt. {Place} ligger {setting}. {Signature}. Samma regnmängd får i {lan} helt olika följder beroende på om marken är torr, mättad eller frusen — och frusen mark tar inte upp någonting alls.",
    "{name} ligger {setting}. {Second}. Risken för översvämning stiger därför med fördröjning: det som faller uppströms syns nedströms först timmar eller dygn senare, och det är den fördröjningen som gör en varning användbar.",
    "Det som gör en översvämning kring {name} farlig är varaktigheten snarare än toppen. {Place} ligger {setting}. {Signature}. Snösmältningen är i den här delen av landet den andra halvan av frågan: kommer den snabbt och tillsammans med regn blir följden en annan än om den sker gradvis.",
  ],

  // ── VATTENSTÅND OCH VATTENFÖRING ────────────────────────────────────────────────────────
  // `vattenstånd` ist das gemessene Wort und trägt Orte und Gewässer direkt dahinter — smhi,
  // luleå, stockholm, östersjön, vänern, vättern, mälaren, siljan. Der Absatz benutzt es
  // neben `vattenföring`, das die Seite selbst zeigt.
  river: [
    "Vattenståndet kring {name} följer nederbörden med fördröjning, och fördröjningens längd är platsens egen. {Place} ligger {setting}. {Signature}. I {lan} avgör avrinningsområdets storlek saken: ett litet vattendrag svarar inom timmar, ett stort tar dygn på sig.",
    "{name} ligger {setting}. {Second}. Vattenståndet säger därför mer om de senaste veckorna än om de senaste timmarna, och det är i jämförelsen med årstidens normala nivå som ett värde blir läsbart.",
    "Att vattenståndet kring {name} är högt betyder olika saker i april och i oktober. {Place} ligger {setting}. {Signature}. Vårfloden är väntad och inräknad, medan samma nivå på hösten kommer av regn och säger något annat om vad som är på väg.",
  ],

  // ── UTOMHUS ─────────────────────────────────────────────────────────────────────────────
  // Noindex in Schweden. Der Absatz hält sich an das, was die Seite bewertet, und nennt keine
  // Aktivität, die zur Jahreszeit nicht passt.
  outdoor: [
    "Om en dag kring {name} duger för utomhusplaner avgörs sällan av temperaturen ensam. {Place} ligger {setting}. {Signature}. I {lan} är det oftare vinden och fukten tillsammans som avgör saken, och de två kan göra en mild dag obehaglig och en kall dag alldeles utmärkt.",
    "{name} ligger {setting}. {Second}. Dagsljuset sätter den yttre ramen för vad som hinns med, och den ramen ändrar sig här snabbare mellan månaderna än på de flesta andra håll i Europa.",
    "Den bästa timmen på dagen kring {name} är sällan densamma sommar och vinter. {Place} ligger {setting}. {Signature}. Betyget timme för timme väger samman värme, vind, nederbörd och sol, och det visar var i dygnet fönstret faktiskt ligger.",
  ],
};

/** FNV-1a über die Teile, mit Trennzeichen, damit ("ab","c") und ("a","bc") sich unterscheiden. */
function fnv(...parts: string[]): number {
  let h = 0x811c9dc5;
  const s = parts.join("\u0000");
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * Index in einen Vorrat der Größe `n`, aus den Saatteilen.
 *
 * MIT lowbias32-Finalizer, und das ist kein Zierrat: `stableHash` entartet bei kleinem Modulus
 * — bei `% 3` ist das Ergebnis im Wesentlichen die Quersumme, und benachbarte Slugs landen dann
 * auf demselben Index. Hier ist der Vorrat GENAU 3 groß, also ist das exakt der Fall, für den
 * der Befund aufgeschrieben wurde. `Math.imul` statt `*`, weil eine gewöhnliche Multiplikation
 * über die 53 Bits eines Doubles läuft und dabei genau die niedrigen Bits verliert, die die
 * Arbeit tun; das abschließende `>>> 0` ist Pflicht, weil XOR in JavaScript ein VORZEICHEN-
 * behaftetes Ergebnis liefert und ein negativer Modulus auf nichts zeigt.
 */
function pick(n: number, ...seed: string[]): number {
  let h = fnv(...seed);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

const upperFirst = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** Das bestimmte Substantiv, mit dem eine Vorlage den Ort benennt. Siehe den Kopf von
 *  sv-city-facts: ohne dieses Feld hieße jeder Stockholmer Stadtteil „staden". */
function placeNoun(kind: SvCityFacts["kind"]): string {
  switch (kind) {
    case "stadsdel":
      return "stadsdelen";
    case "kommun":
      return "kommunen";
    default:
      return "staden";
  }
}

/** Eine Vorlage füllen. Gibt `undefined` zurück, wenn ein Platzhalter leer wäre oder wenn zwei
 *  aufeinanderfolgende Sätze gleich anfangen — siehe `repeatsOpener`.
 *
 *  Anders als bei gb-city-copy kann hier kein Platzhalter FEHLEN: es gibt keine Monatsfelder,
 *  und alle fünf Textfelder sind in sv-city-facts Pflicht. Die Leerprüfung bleibt trotzdem
 *  stehen, damit eine später hinzugefügte, halb ausgefüllte Zeile nicht „undefined" in einen
 *  Satz schreibt. */
function fill(tpl: string, name: string, f: SvCityFacts): string | undefined {
  const noun = placeNoun(f.kind);
  const map: Record<string, string | undefined> = {
    "{name}": name,
    "{lan}": f.lan,
    "{place}": noun,
    "{Place}": upperFirst(noun),
    "{setting}": f.setting,
    "{signature}": f.signature,
    "{Signature}": upperFirst(f.signature),
    "{second}": f.second,
    "{Second}": upperFirst(f.second),
  };
  let out = tpl;
  for (const [token, value] of Object.entries(map)) {
    if (!out.includes(token)) continue;
    if (!value) return undefined;
    out = out.split(token).join(value);
  }
  // Eine übrig gebliebene Klammer heißt: ein Platzhalter steht in einer Vorlage, aber nicht in
  // dieser Tabelle.
  if (/[{}]/.test(out)) return undefined;
  return repeatsOpener(out) ? undefined : out;
}

/**
 * Wahr, wenn zwei aufeinanderfolgende Sätze mit derselben Nominalphrase anfangen.
 *
 * Das ist der Defekt, den die amerikanische Charge ausgeliefert hat und den ein Leser gefunden
 * hat: „The city lies at the eastern end of Lake Erie. The city stands directly downwind …".
 *
 * Hier wird er STRUKTURELL verhindert statt durch Umschreiben der Klauseln. Über 75 schwedische
 * Orte ist der Zusammenstoß keine Eigenschaft einer einzelnen Klausel: schwedische
 * Ortsbeschreibungen fangen nun einmal mit „havet", „dalgången", „sjön", „fjärden", „slätten"
 * an, und das ist die richtige Art, sie zu schreiben. Sie alle umzuformulieren, um einer
 * Vorlage auszuweichen, machte sie schlechter, und der nächste Ort brächte den Zusammenstoß
 * ohnehin zurück.
 *
 * Also wird die Vorlage übersprungen: `fill` gibt `undefined` zurück, die Rotation in
 * `svCityCopy` geht zur nächsten Form, und der Wächter behauptet, dass kein gerenderter Absatz
 * einen Satzanfang wiederholt. Die mittlere Vorlage jeder Ansicht ist „{name} ligger {setting}.
 * {Second}.", deren erster Anfang der Ortsname selbst ist — die Rotation kann also immer
 * irgendwo landen.
 */
function repeatsOpener(s: string): boolean {
  // „Staden"/„Stadsdelen"/„Kommunen" wird gesondert geprüft: das ist die eine Wendung, nach der
  // sowohl die Vorlagen als auch eine Ortsklausel greifen können, und zweimal in einem Absatz
  // liest sich das nach Maschine, auch wenn die beiden Sätze nicht nebeneinanderstehen.
  if ((s.match(/\b(?:Staden|Stadsdelen|Kommunen)\b/g) ?? []).length > 1) return true;
  const openers = (s.match(/(?:^|[.!?]\s+)([A-ZÅÄÖ][a-zåäö]+ [a-zåäö]+)/g) ?? []).map((o) =>
    o.replace(/^[.!?]\s+/, "").toLowerCase(),
  );
  for (let i = 1; i < openers.length; i++) {
    if (openers[i] === openers[i - 1]) return true;
  }
  return false;
}

/**
 * Der schwedische Zusatzabsatz für eine Ansicht eines schwedischen Ortes, sonst `undefined`.
 *
 * Vier Tore der Reihe nach — Sprache, Land, Schattenzwilling, Faktenzeile — danach eine Vorlage,
 * die aus dem Slug UND der Ansicht gewählt wird, damit ein Ort auf zwei Ansichten anders
 * anfängt und zwei Nachbarn auf derselben Ansicht in der Regel verschieden sind.
 */
export function svCityCopy(view: SvCityView, lang: string, place: SvCityPlace): string | undefined {
  if (lang !== "sv") return undefined;
  // SE und nicht die `sv`-Länderliste: Finnland und Åland fallen hier bewusst durch, siehe den
  // Kopf dieser Datei.
  if (place.countryCode?.toUpperCase() !== "SE") return undefined;
  if (place.shadowed) return undefined;
  const f = svCityFacts(place.slug);
  if (!f) return undefined;
  const pool = TEMPLATES[view];
  if (!pool) return undefined;
  const name = localizedCity(place.name, "sv", place.countryCode);
  // `river` wird GEGEN `flood` versetzt gezogen statt unabhängig, und das ist die eine Kopplung
  // in dieser Datei. Die beiden Ansichten werden von derselben Komponente aus denselben Daten
  // gerendert, und wer von /flood-risk nach /river-weather geht, sieht beide — bei unabhängigen
  // Ziehungen landete ein Drittel der Orte auf derselben Vorlage.
  const seedView = view === "river" ? "flood" : view;
  const drawn = pick(pool.length, place.slug!.toLowerCase(), seedView);
  const start = view === "river" ? (drawn + 1) % pool.length : drawn;
  for (let i = 0; i < pool.length; i++) {
    const out = fill(pool[(start + i) % pool.length], name, f);
    if (out) return out;
  }
  return undefined;
}

/**
 * Der `<title>` der Hauptseite eines schwedischen Ortes auf Schwedisch, sonst `undefined`.
 *
 * ── WARUM NICHT DIE GETEILTE VORLAGE ──────────────────────────────────────────────────────
 *
 * `t.metaTitle` lautete `Väder i {c} – idag, timme för timme och 16-dygnsprognos`, und daran
 * war DREIERLEI falsch. Gemessen am 09.10.2026 über alle 76 schwedischen Sitemap-Orte:
 *
 *   1. SIE PASSTE BEI NULL VON 76 ORTEN INS BUDGET. 49 Einheiten (TITLE_BUDGET 62 minus
 *      TITLE_SUFFIX_WIDTH 13), und die kürzeste Ausprägung der Vorlage braucht 52. `clampTitle`
 *      schnitt deshalb bei JEDEM schwedischen Ort den Schwanz ab, und im Schwanz stand das
 *      ganze Zeitfenster. An der Produktion belegt, `/sv/weather/sweden/akersberga`:
 *      `Väder i Åkersberga – idag, timme för timme — Weathervio`. Die 16 war nie zu sehen.
 *   2. „16-dygnsprognos" IST KEINE SCHWEDISCHE SUCHE, und zwar in beiden Hälften. Die 16 kommt
 *      in KEINER der 152 gemessenen Autovervollständigungslisten vor, und Trends SE gibt
 *      „väder 16 dagar" 0 gegen „väder 14 dagar" 49. Das Wort `dygn` ist ebenfalls nicht das
 *      der Suche — Trends „väder 14 dygn" 0 gegen „väder 14 dagar" 20 —, so sehr SMHI es auf
 *      der eigenen Seite auch verwendet („Väderprognos 10 dygn Jönköping").
 *   3. DAS „i" KOSTET EINE EINHEIT UND BRINGT NICHTS. Trends: „väder stockholm" 60 gegen
 *      „väder i stockholm" 3; „väder uppsala" 14 gegen „väder i uppsala" 0. Rund 20:1.
 *
 * Neu: `Väder {c} 14 dagar – …`. **„14 dagar" steht VOR dem Trennzeichen**, wo der Deckel nicht
 * hinkommt — dieselbe Umkehrung, die die niederländische Charge gebraucht hat.
 *
 * FÜNF SPROSSEN, aus demselben Grund wie beim amerikanischen Titel: `clampTitle` schneidet am
 * ERSTEN Trennzeichen, gibt also bei einem 52 Einheiten langen Titel „Väder Uppsala" zurück und
 * wirft den ganzen Absichtsschwanz weg. Hier wird stattdessen die reichste Form gewählt, die
 * PASST. Die unterste Sprosse trägt noch immer Ort und Horizontwort, und das ist der Boden, den
 * der Wächter behauptet. Gemessen passt Sprosse 3 bei allen 76 Orten; die breitesten Namen
 * (Upplands Väsby mit 14 Zeichen, Kristianstad und Örnsköldsvik mit 12) landen dort.
 *
 * WAS DER TITEL BEWUSST NICHT TRÄGT, ist das Län — obwohl Klart.se genau das tut („Väder
 * Jönköping - Jönköpings län: 14 dagar"). Es ist kein Suchzusatz: 1,5 % der Vorschläge tragen
 * es, und das meiste davon ist Klart.ses Titel, den Leute zurücktippen. Es im Titel zu führen
 * kostete bei „Västra Götalands län" 20 von 49 Einheiten für einen Begriff, den niemand sucht.
 * Es steht stattdessen im Absatz, wo es seine Arbeit tut. Dieselbe Entscheidung wie beim
 * britischen County, aus derselben Messung heraus.
 *
 * KEIN FAKTENEINTRAG NÖTIG, anders als bei `gbCityTitle`. Der Titel hängt an nichts, was je Ort
 * geschrieben werden müsste, also bekommen ihn ALLE 76 schwedischen Sitemap-Orte sofort und
 * nicht nur die 75 mit einer Zeile — und auch jeder schwedische Ort, der später dazukommt.
 */
export function svCityTitle(
  cityLoc: string,
  lang: string,
  place: { countryCode: string; slug?: string },
): string | undefined {
  if (lang !== "sv") return undefined;
  if (place.countryCode?.toUpperCase() !== "SE") return undefined;
  const head = `Väder ${cityLoc} 14 dagar`;
  const forms = [
    `${head} – idag, imorgon och timme för timme`,
    `${head} – idag och timme för timme`,
    `${head} – timme för timme`,
    `${head} – idag`,
    head,
  ];
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/**
 * Die Titel der ZEITVARIANTEN (/tomorrow, /weekend, /14-days, /hourly), sonst `undefined`.
 *
 * Diese vier Seiten sind für ALLE 76 schwedischen Orte indexierbar — auch für die unter 50.000,
 * wo jede Nebenansicht auf noindex steht (an Visby mit 24.000 geprüft: alle vier index). Das
 * sind rund 300 indexierbare URLs, und ausgeliefert trug jede einzelne eine Formulierung, die
 * in den gemessenen Listen nicht vorkommt:
 *
 *     /tomorrow   Vädret i Stockholm imorgon – timprognos      „vädret i" = Trends 2
 *     /weekend    Väderprognos för helgen i Stockholm          Suchform ist „väder X i helgen"
 *     /14-days    14-dygnsprognos för Stockholm                `dygn` = Trends 0
 *     /hourly     Timvis väderprognos för Stockholm            „timvis" = 0 Listen
 *
 * Die gemessenen Formen sind `imorgon` (65 von 76), `i helgen` (erste Fortsetzung bei 12 von 12
 * im eigenen Präfixraum), `14 dagar` (70 von 76) und `timme för timme` (65 von 76).
 *
 * UND DER WOCHENTAG GEHÖRT IN DEN WOCHENENDTITEL. `lördag` erscheint bei 61 von 76 Orten,
 * `söndag` bei 37 — beide häufiger als jede Umschreibung des Wochenendes. Die Wochenendseite
 * zeigt ohnehin Samstag und Sonntag, der Titel benennt sie also, statt sie zu verschweigen.
 * Gemessen passen beide Sprossen mit den Wochentagen bei allen 76 Orten.
 */
const VARIANT_TITLES: Record<string, (c: string) => readonly string[]> = {
  tomorrow: (c) => [
    `Väder ${c} imorgon – timme för timme och 14 dagar`,
    `Väder ${c} imorgon – timme för timme`,
    `Väder ${c} imorgon`,
  ],
  weekend: (c) => [
    `Väder ${c} i helgen – lördag och söndag, timme för timme`,
    `Väder ${c} i helgen – lördag och söndag`,
    `Väder ${c} i helgen – lördag, söndag`,
    `Väder ${c} i helgen`,
  ],
  "14-days": (c) => [
    `Väder ${c} 14 dagar – långtidsprognos dag för dag`,
    `Väder ${c} 14 dagar – långtidsprognos`,
    `Väder ${c} 14 dagar`,
  ],
  hourly: (c) => [
    `Väder ${c} timme för timme – idag och imorgon`,
    `Väder ${c} timme för timme – idag`,
    `Väder ${c} timme för timme`,
  ],
};

export function svVariantTitle(
  variant: string,
  cityLoc: string,
  lang: string,
  // Wie `svViewTitle` bewusst eng: gelesen wird nur das Land.
  place: { countryCode?: string },
): string | undefined {
  if (lang !== "sv") return undefined;
  if (place.countryCode?.toUpperCase() !== "SE") return undefined;
  const forms = VARIANT_TITLES[variant]?.(cityLoc);
  if (!forms) return undefined;
  return forms.find((t) => titleWidth(t) <= TITLE_BODY_BUDGET) ?? forms[forms.length - 1];
}

/** Nur für den Wächter: die Zeitvarianten, für die es eine schwedische Vorlage gibt. */
export const SV_VARIANTS = Object.keys(VARIANT_TITLES);

/**
 * Die Titel der NEBENANSICHTEN, sonst `undefined`.
 *
 * Die meisten ausgelieferten schwedischen Ansichtstitel sind gut und tragen bereits das
 * gemessene Wort — `Pollenprognos för Uppsala – gräs, björk` trifft genau, ebenso
 * `UV-index för Uppsala` und `Översvämningsrisk i Uppsala`. Hier stehen deshalb nur die, bei
 * denen die Messung etwas anderes sagt, und jede mit ihrem Grund:
 *
 *   • `nowcast` — ausgeliefert „Regn nu för {c}". Die Formulierung kommt in keiner der 152
 *     gemessenen Listen vor; das Wort ist `regnradar` (Trends SE 16 im Mai, bis 100 im
 *     Hochsommer, und mit Ortsnamen direkt dahinter in der Autocomplete).
 *   • `river` — ausgeliefert „Flodväder för {c}". „Flodväder" ist kein Wort, das gesucht wird;
 *     `vattenstånd` ist es (smhi, luleå, stockholm, östersjön, vänern, vättern, mälaren).
 *   • `solar` — ausgeliefert „Solprognos för {c} – PV-produktion". Das beherrschende Beiwort zu
 *     `soltimmar <ort>` ist `december`, bei 21 von 32 Orten; der Titel nennt deshalb die
 *     Jahreszeit, um die es in Schweden tatsächlich geht.
 *
 * DER DECKEL SITZT HIER DRINNEN, nicht beim Aufrufer: der kappt nur den `ps()`-Zweig dahinter.
 * Dieselbe Bauart wie `deViewTitle`.
 */
const VIEW_TITLES: Record<string, (c: string) => string> = {
  // Die Schlüssel sind die, die die Routen schon durchreichen („rain", „solar", „river") —
  // dieselben, die `deViewTitle` entgegennimmt. Eine eigene Namensebene dazwischen wäre eine
  // zweite Liste, die der ersten hinterherhinkt.
  rain: (c) => `Regnradar ${c} – regnar det nu och när slutar det`,
  river: (c) => `Vattenstånd och vattenföring i ${c}`,
  solar: (c) => `Soltimmar i ${c} – solläge månad för månad`,
};

export function svViewTitle(
  view: string,
  cityLoc: string,
  lang: string,
  place: { countryCode?: string },
): string | undefined {
  if (lang !== "sv") return undefined;
  if (place.countryCode?.toUpperCase() !== "SE") return undefined;
  const build = VIEW_TITLES[view];
  return build ? clampTitle(build(cityLoc), undefined, cityLoc) : undefined;
}

/** Nur für den Wächter: die Routen-Ansichten mit eigener schwedischer Titelvorlage. Abgeleitet
 *  und nicht von Hand gepflegt — eine Handliste hinkt dem Code hinterher. */
export const SV_TITLE_VIEWS: readonly string[] = Object.keys(VIEW_TITLES);

/**
 * Die immergültigen Fragen, die der schwedische Markt zu einem Ort stellt, beantwortet — oder
 * eine leere Liste auf jeder anderen Seite.
 *
 * WARUM NICHT DIE MONATSFRAGEN DER BRITISCHEN SCHICHT. `gbCityFaq` beantwortet „what is the
 * wettest month" und „what is the coldest month", weil Googles People-also-ask das dort für
 * jede geprüfte Stadt aufwarf. Hier gibt es die Monatsfelder nicht (sv-city-facts erklärt,
 * warum), und eine Monatsantwort zu erfinden ist genau das, was diese Tabelle nicht darf.
 *
 * Es bleiben die zwei Fragen, die aus dem Ortswissen heraus ehrlich zu beantworten sind und die
 * die Messung stützt: das Län, nach dem der schwedische Markt seine Orte sortiert und das jeder
 * Wettbewerber trägt, und die Frage nach dem Wochenende, die mit `i helgen` und `lördag` zu den
 * stärksten gemessenen Fortsetzungen überhaupt gehört.
 */
export function svCityFaq(
  lang: string,
  place: SvCityPlace,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (lang !== "sv") return [];
  if (place.countryCode?.toUpperCase() !== "SE") return [];
  if (place.shadowed) return [];
  const f = svCityFacts(place.slug);
  if (!f) return [];
  const name = cityLoc ?? localizedCity(place.name, "sv", place.countryCode);
  const noun = placeNoun(f.kind);
  // DIE KLAUSELN WERDEN NICHT MIT „och" ANGEHÄNGT. `signature` und `second` enthalten selbst
  // oft ein „och", und ein angehängtes drittes ergab Ketten wie „…håller vintrarna milda och
  // höstarna långa, och det är också därifrån nederbörden kommer". Jede Klausel steht deshalb
  // als EIGENER Satz — das ist auch der Grund, warum sie in sv-city-facts als vollständige
  // Hauptsätze geschrieben sind. Dieselbe Lehre wie beim britischen Singularverb auf einem
  // Monatspaar: wenn kein Wort sich an die Klausel anpassen muss, kann auch nichts falsch
  // kongruieren.
  return [
    {
      q: `Vilket län ligger ${name} i?`,
      a: `${name} ligger i ${f.lan}. ${upperFirst(noun)} ligger ${f.setting}. ${upperFirst(f.signature)}.`,
    },
    {
      q: `Hur blir vädret i ${name} i helgen?`,
      a: `Prognosen för lördag och söndag står i tabellen ovan, dygn för dygn och timme för timme. Värt att veta om platsen när man läser en prognos över flera dygn: ${f.second}.`,
    },
  ];
}

/** Die Ansichten, für die eine Vorlage existiert — für den Wächter und für Aufrufer, die wissen
 *  wollen, ob sich das Einhängen lohnt. */
export const SV_CITY_VIEWS = Object.keys(TEMPLATES) as SvCityView[];

/** Nur für den Wächter: die rohen Vorlagen, damit er Platzhalter und Produktwörter prüfen kann,
 *  ohne sie aus mehreren tausend gerenderten Absätzen zu erraten. */
export const SV_CITY_TEMPLATES: Readonly<Record<SvCityView, Templates>> = TEMPLATES;
