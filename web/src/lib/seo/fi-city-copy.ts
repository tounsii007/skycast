// FINNISCHER ABSATZ FUER FINNISCHE ORTE — auf jeder Ansicht, in einer Sprache.
//
// Zwillingsbruder von nl-city-copy.ts, de-city-copy.ts und fr-city-copy.ts, mit demselben Tor
// und demselben Vertrag: der Absatz erscheint NUR, wenn die Sprache der Seite Finnisch ist UND
// der Ort in Finnland liegt. Kein anderer Markt, keine andere Sprache. Das ist keine Vorsicht,
// das ist der Auftrag vom 09.10.2026 — die finnischen Seiten finnischer Orte verbessern, ohne
// die dreiunddreissig anderen Sprachen und ohne die finnischen Seiten auslaendischer Orte
// anzufassen. Die gemeinsamen Reihen zu aendern (i18n-seo, city-vertical-context) haette
// genau Letzteres getan.
//
// `fiCityCopy` ist also das einzige Tor, und es prueft vier Dinge in dieser Reihenfolge:
// Sprache, Land, verdeckter Namensvetter, Karteikarte. Fehlt eines, gibt es `undefined`
// zurueck und der Aufrufer rendert wie zuvor. Das Risiko dieser Datei ist damit nach oben
// begrenzt: im schlimmsten Fall fehlt ein Absatz, nie erscheint ein falscher.
//
// ── WAS DIE FINNISCHE SUCHE VERLANGT, GEMESSEN AM 09.10.2026 ──────────────────────────────
//
// Drei Instrumente: die Google-Autovervollstaendigung (`suggestqueries.google.com`, hl=fi
// gl=fi) ueber ALLE 200 finnischen Orte aus lib/outlook-cities — 199 Listen kamen zurueck —,
// Google Trends FI ueber zwoelf Monate, und die finnische SERP selbst.
//
//   10 vrk       In 109 der 199 Listen, medianer Rang 4 — das groesste Horizontwort des
//   15 vrk       Marktes, dicht gefolgt von `15 vrk` mit 97. Im eigenen Praefixraum
//                („sääennuste <kaupunki> ") derselbe Befund: 10 vrk 39, 15 vrk 22, 30 vrk 9,
//                5 vrk 6, 25 vrk 5, **14 vrk 3**.
//
//                UND DAS IST DER WICHTIGSTE EINZELBEFUND DIESER KAMPAGNE. Die gemeinsame
//                finnische Reihe sagt an fuenf Stellen „16 päivän ennuste" (i18n-seo.ts:881,
//                896, 898, 914; i18n-strings.ts:1453). Das Wort „16" kommt in NULL der 199
//                gemessenen Listen vor. Es ist die deutsche Gewohnheit, die unuebersetzt
//                mitgewandert ist — genau derselbe Fehler, den die japanische Schicht mit
//                16日間 und die niederlaendische mit „16 dagen" hatte.
//
//                WIE ER SICH AUSLIEFERT, und das ist nicht, wie es zunaechst aussah. Am
//                09.10.2026 an der Produktion nachgesehen:
//
//                    /fi/weather/finland/tampere
//                    <title>Tampere: sää – tänään, tunneittain — Weathervio</title>
//
//                Das „16 päivän ennuste" steht gar nicht im ausgelieferten Titel — die
//                Kappung hat es abgeschnitten. Der Defekt auf der Seite ist also NICHT „ein
//                falsches Horizontwort im Titel", sondern „GAR KEIN Horizontwort im Titel",
//                waehrend jeder finnische Wettbewerber eines fuehrt. In der BESCHREIBUNG
//                ueberlebt es dagegen: sie steht bei rund 115 Zeichen und damit innerhalb der
//                160, und sie trifft die sechsundsechzig Orte ohne handgeschriebenes
//                Portraet. Beides ist ein Grund fuer diese Schicht, aber es sind zwei
//                verschiedene Gruende, und der Titel ist der groessere.
//
//                Der Wettbewerb bestaetigt es im Titel: Foreca fuehrt „Sää Tampere 10 vrk"
//                und „15 vuorokauden ennuste Tampere", saa.hylly.org „Sää Tampere 10 vrk –
//                tuntiennuste ja havainnot". Keiner schreibt 16.
//
//                WAS DIESE SCHICHT DARAUS MACHT, und was sie bewusst NICHT macht: sie
//                korrigiert die gemeinsame Reihe NICHT. Die traegt auch die finnische Seite
//                von Rom, und die steht nicht im Auftrag. Die Vorlagen hier sagen „10 vrk"
//                und „15 vrk", weil die Seite sechzehn Tage rechnet und damit beides HAELT —
//                ein Versprechen, das kleiner ist als die Leistung, ist wahr. Ein Etikett,
//                das groesser waere als die Leistung, waere es nicht.
//   sadetutka    In 57 der 199, medianer Rang 4 — und auf Trends mit einem Mittel von rund 30
//                das GROESSTE finnische Wetterwort ueberhaupt, groesser als `sääennuste`
//                (rund 7), `siitepölytiedote`, `ilmanlaatu` und `veden lämpötila` zusammen.
//                Stark sommerlich: der Gipfel liegt im Juni bis August, der Tiefpunkt im
//                Februar. Im eigenen Praefixraum („sadetutka <kaupunki> ") ist die groesste
//                Fortsetzung `3 vrk` (26 von 59) — der Radar hat also einen EIGENEN Horizont,
//                und er ist nicht der der Hauptseite.
//   tuntiennuste In 87 der 199. Anders als im Franzoesischen, wo „heure par heure" kaum
//                vorkam, ist das im Finnischen eine echte Frage und ein Titelwort des
//                Wettbewerbs (Foreca fuehrt es als eigene Seite).
//   DER WOCHENTAG  Rund 60 der 199 nennen einen TAG: lauantai 17 (auf Rang EINS), perjantai
//                10, tiistai 8, torstai 8, maanantai 7, sunnuntai 6, keskiviikko 5. Das Wort
//                `viikonloppu` schafft 2. Der Finne fragt nicht nach dem Wochenende, er fragt
//                nach dem Samstag — derselbe Befund wie in den Niederlanden und Australien.
//   tänään / huomenna  55 und 46. `nyt` 27.
//   DIE MARKEN   foreca 87, ilmatieteenlaitos 61, yr 39 (+25 „yr no"), täsmäsää 26,
//                supersää 20, accuweather 12. Ein markengetriebener Markt wie Grossbritannien.
//
// ── SECHS WOERTER, DIE ETWAS ANDERES BEDEUTEN, ALS SIE AUSSEHEN ───────────────────────────
//
//   ilmasto        Als Suche mit Ortsnamen ist das in Finnland POLITIK, nicht Wetter. Von 30
//                  gemessenen Listen trugen 29 Fortsetzungen wie „ilmasto-ohjelma", „ilmasto
//                  ja ympäristöpolitiikka", „ilmasto ja ympäristöpolitiikan yksikkö" — die
//                  Klimaprogramme der Staedte. Exakt die niederlaendische „klimaat"-Falle. Die
//                  Klimavorlagen unten sagen deshalb `kuukauden sää` (26 von 30),
//                  `keskilämpötila` (23 von 30) und `sademäärä` (27 von 30) — nie „ilmasto
//                  <kaupunki>".
//   tuulennopeus   In EINEM Wort: 3 von 30. In ZWEI Woertern, `tuulen nopeus`: 25 von 30.
//                  Dieselbe Sache, zehnmal so gross, und der Unterschied ist ein Leerzeichen.
//                  `tuulen suunta` 22 von 30, `puuskat` 1 von 30 — das Fachwort traegt nicht.
//   siitepöly      Das blosse Wort mit Ortsnamen traegt maessig (32 von 60 Listen ueberhaupt
//                  eine Fortsetzung). Was traegt, ist der BERICHT: `siitepölytiedote` 27 von
//                  30. Die Pflanzen stehen in den Fortsetzungen — `koivun siitepöly`,
//                  `männyn siitepöly` —, und das ist ein finnischer Befund: anderswo sind es
//                  Birke und Gras, hier Birke und KIEFER.
//   uv-indeksi     Google schreibt die Fortsetzung ohne Bindestrich zurueck: `uv indeksi
//                  <kaupunki> nyt`, `uv indeksi <kaupunki> huomenna`. Daneben traegt
//                  `uv säteily` 26 von 30. Beide gehoeren in den Text, `nyt` ist der Zusatz.
//   ulkoilusää     0 von 30. Das Wort existiert als Suche nicht. Was in Finnland existiert
//                  und gross ist, ist `ajokeli` (24 von 30) — die Strassenlage, die hier zum
//                  Wetter gehoert wie anderswo die Temperatur.
//   yöpakkanen     0 von 30 im Singular, aber die Vorschlaege gaben `yöpakkaset` im PLURAL
//                  zurueck. Eine erste Messung las daraus „traegt nicht"; das war die
//                  Oberflaechenform, nicht die Nachfrage. Dieselbe Falle bei `lumensyvyys`,
//                  das Google als `lumen syvyys` fuehrt.
//
// ── WAS FINNLAND HAT UND SONST KEIN MARKT ─────────────────────────────────────────────────
//
// Gemessen ueber die 30 groessten Orte, jeweils „<wort> <kaupunki>":
//
//     revontulet        28/30     lumitilanne    27/30     jäätilanne       28/30
//     ajokeli           24/30     pakkanen       22/30     metsäpalovaroitus 27/30
//     veden lämpötila   28/30     auringonlasku  29/30     auringonnousu    28/30
//
// Das sind keine Uebersetzungen von irgendetwas. `jäätilanne` und `lumitilanne` haben in den
// bisherigen zwoelf Maerkten kein Gegenstueck, und `revontulet` traegt sogar unter Helsinki.
// Sie stehen unten in den Vorlagen — aber GEGATET: Nordlicht, Kaamos und Fjell nur dort, wo
// sie wahr sind (siehe POHJOINEN). Ein Satz ueber die Polarnacht unter Turku waere derselbe
// Fehler wie „the city lies" unter einem Dorf.
//
// TYPOGRAFIE: das Finnische nimmt hier den Gedankenstrich mit Leerzeichen ( – ), nie den
// langen Geviertstrich, und den geraden Apostroph. Der Waechter lib/seo/typography.guard sieht
// diese Datei NICHT als finnisch — seine Spracherkennung geht auf einen `fi: {`-Block oder auf
// einen Dateinamen, der auf `fi.ts` endet, und dies ist keines von beidem. Genau die Falle aus
// der franzoesischen und der niederlaendischen Kampagne; die Typografie muss hier also von
// Hand stimmen, und fi-city-copy.guard.test.ts prueft sie.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { clampTitle } from "./title-clamp";
import {
  SEUTU_NIMI,
  isFiSivu,
  fiKaupunkiFakta,
  maakuntaLla,
  type FiPaikkaRef,
  type FiKaupunkiFakta,
} from "./fi-city-facts";

/** Die Ansichten, fuer die ein finnischer Absatz geschrieben ist. Die Namen folgen EXAKT
 *  denen von NlCityView und DeCityView: dieselben fuenfundzwanzig Anknuepfungspunkte, also
 *  nichts zu uebersetzen an der Aufrufstelle und eine Stelle zum Nachlesen, wenn eine
 *  Ansicht hinzukommt. */
export type FiCityView =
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
  | "outdoor"
  | "surf"
  | "climatefuture"
  | "climatetemp"
  | "climateheat"
  | "climaterain"
  | "climaterisk";

interface Mallit {
  /** Die Vorlagen, die ueberall gelten. */
  perus: string[];
  /** Zusaetzliche Vorlagen, die ein Gewaesser VERLANGEN — nur gezogen, wenn `vesi` gesetzt
   *  ist. So kann keine Vorlage ueber ein Wasser sprechen, das es nicht gibt. */
  vesi?: string[];
}

/** Die maakunnat, in denen Nordlicht, Schneelage und die Helligkeit des Sommers KEINE
 *  Uebertreibung sind. Gemessen traegt `revontulet` zwar in 28 von 30 Listen, auch unter
 *  Helsinki — aber „der Himmel ist hier oft gruen" waere unter Turku schlicht falsch, und
 *  `kaamos` gibt es suedlich des Polarkreises ueberhaupt nicht.
 *
 *  Die Gate ist deshalb nicht die Nachfrage, sondern die WAHRHEIT: diese fuenf maakunnat
 *  liegen ganz oder ueberwiegend noerdlich des 63. Breitengrades. Dieselbe Regel wie bei
 *  `surf`, das nur an der Kueste schreibt. */
const POHJOINEN: ReadonlySet<string> = new Set([
  "Lappi", "Kainuu", "Pohjois-Pohjanmaa", "Keski-Pohjanmaa", "Pohjois-Karjala",
]);

const MALLIT: Record<FiCityView, Mallit> = {
  // ── DIE HAUPTSEITE ───────────────────────────────────────────────────────────────────────
  // Erscheint NUR dort, wo der Ort kein handgeschriebenes Portraet hat (city-desc-overrides):
  // der Aufrufer versucht zuerst das Portraet und faellt erst danach hierher, die beiden
  // koennen also nicht untereinander dasselbe sagen. Zehn finnische Staedte haben ein solches
  // Portraet (helsinki, espoo, tampere, turku, vantaa, oulu, lahti, kuopio, jyvaskyla,
  // rovaniemi); die restlichen sechsundsechzig Zeilen dieser Tabelle hatten auf Finnisch
  // nichts ausser dem aus dem Breitengrad erzeugten Klimaabsatz.
  weather: {
    perus: [
      "{city} sijaitsee {sijainti}, {maakuntaLla}. {oma}. Juuri se kehys ratkaisee, mihin suuntaan huomisen ja seuraavan 10 vrk:n ennuste kallistuu – tämän hetken lukemat kertovat siitä vähän.",
      "{city} on {seutu}n kaupunki: se sijaitsee {sijainti}. {oma}. Kun luet tuntiennustetta tai 15 vrk:n ennustetta, luet oikeastaan tuota kaavaa.",
      "{n} säätä ohjaa sijainti itse – {sijainti}. {oma}. Tämä päivä ja huominen vaihtuvat, tämä ei.",
      "{ssa} hyvä ennuste alkaa paikasta eikä luvusta: kaupunki sijaitsee {sijainti}. {oma}. Se asettaa sekä tuntiennusteen että seuraavat 10 vrk samaan kehykseen.",
      "Se, osuuko {ssa} hyvä vai huono sää, riippuu ennen kaikkea siitä, mistä ilma tulee. Kaupunki sijaitsee {sijainti}. {oma}. Tuon taustaa vasten kannattaa lukea sekä huomisen että 15 vrk:n ennuste.",
      "{n} ennuste alkaa tiedosta, joka ei muutu: kaupunki sijaitsee {sijainti}. {oma}. Sen ympärillä liikkuvat tämän päivän, huomisen ja seuraavien 10 vrk:n lukemat.",
    ],
    vesi: [
      "{city} sijaitsee {sijainti}, ja {vesi} tekee säälle enemmän kuin kartalta näkyy: vesi lämpenee maata hitaammin ja jäähtyy hitaammin, mikä tasoittaa ääripäitä molemmista suunnista. {oma}.",
    ],
  },
  nowcast: {
    perus: [
      "Sadetutkalla {ssa} merkitsee vähemmän se, kuinka paljon sataa, kuin se, mistä kuuro tulee. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Sataako {ssa} seuraavan kolmen vuorokauden aikana, ratkeaa sadealueen kulkusuunnasta eikä pelkästä kartan väristä. {city} sijaitsee {sijainti}. {oma}.",
      "Kuurot {n} yllä – ja ukkosella myös salamointi – aukeavat vasta sijainnin kanssa: {sijainti}. {oma}.",
      "Kuinka paljon vettä {n} ylle tulee lähitunteina, on vaikeampi ennustaa kuin se, milloin. Kaupunki sijaitsee {sijainti}. {oma}. Tutkakuvassa sen näkee kuurojen suunnasta.",
      "Sadealue lähestyy {ssa} lähes aina samasta ilmansuunnasta, ja siksi tutkakuva on luettavampi kuin sen alla oleva luku. {city} sijaitsee {sijainti}. {oma}.",
      "Seuraavat 24 tuntia kannattaa {ssa} lukea tunteina eikä vuorokauden summana: kymmenen minuutin kuuro ja koko iltapäivän sade antavat saman millimetriluvun. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  pollen: {
    perus: [
      "Siitepölykausi noudattaa {ssa} kalenteria, joka siirtyy vuodesta toiseen parilla viikolla: koivu keväällä, heinät alkukesästä ja mänty niiden välissä. {city} sijaitsee {sijainti}. {oma}.",
      "Siitepöly kulkeutuu tuulen mukana ja laskeutuu sateessa, ja siksi sadepäivä on {ssa} usein viikon paras päivä allergiselle. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Koivu, mänty ja heinät eivät huipennu {ssa} samoina päivinä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kuinka raskaaksi siitepölypäivä {ssa} muodostuu, riippuu yhtä paljon tuulesta kuin kukinnasta. {city} sijaitsee {sijainti}. {oma}.",
      "Siitepölyn huippu osuu {n} seudulla joka vuosi eri päivälle, koska se riippuu edeltävien viikkojen lämmöstä. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  air: {
    perus: [
      "Ilmanlaatua {ssa} määrittää talvella pienhiukkanen, kun puunpoltto ja inversio vahvistavat toisiaan, ja kesällä otsoni. {city} sijaitsee {sijainti}. {oma}.",
      "Huono ilmanlaatupäivä alkaa {ssa} yleensä heikosta tuulesta ja lämpimän ilman kannesta sen yllä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Onko ilma {ssa} puhdasta, riippuu ennen muuta sen hetken tuulesta ja vasta sitten siitä, mitä paikan päällä päästetään. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Keväinen katupöly on {ssa} oma ilmanlaatuilmiönsä: hiekoitushiekka nousee ilmaan, kun katu kuivuu mutta puhdistus on vielä kesken. {city} sijaitsee {sijainti}. {oma}.",
      "Indeksi näyttää {ssa} hetken pahimman aineen eikä keskiarvoa, ja siksi se voi hypätä ilman että mikään muuttui. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  uv: {
    perus: [
      "UV-indeksi seuraa {ssa} auringon korkeutta eikä lämpötilaa – viileä toukokuun päivä polttaa kovemmin kuin lämmin syyskuun iltapäivä. {city} sijaitsee {sijainti}. {oma}.",
      "Kuinka nopeasti iho palaa {ssa}, riippuu sen tunnin UV-indeksistä eikä siitä, miltä lämpö tuntuu. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Aurinko on {n} yllä vain osan vuodesta niin korkealla, että se polttaa nopeasti – ja juuri silloin ilma tuntuu usein vielä viileältä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Pilvi päästää ultraviolettisäteilyä läpi enemmän kuin tuntuu, ja siksi {ssa} voi palaa myös harmaana päivänä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lumi ja vesi heijastavat auringon säteilyä takaisin, ja keväthangilla UV-säteily on {ssa} tuntuvasti suurempi kuin paljaalla maalla. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  climate: {
    perus: [
      "{n} sää kannattaa lukea kuukausi kerrallaan, ei päivä kerrallaan. Kaupunki sijaitsee {sijainti}, {maakuntaLla}. {oma}.",
      "Kuukauden keskilämpötila ja sademäärä kertovat {ssa} enemmän kuin mikään yksittäinen päivä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Päivä on {ssa} lämmin tai sateinen vasta suhteessa kuukauden keskiarvoon, ei suhteessa viime vuoteen. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kaksi vuotta, joilla on sama vuosikeskiarvo, ovat voineet kulkea {ssa} täysin eri tavalla; kuukausiluvut näyttävät sen. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Se, mikä {ssa} on normaalia, on kolmenkymmenen vuoden keskiarvo – ja tuo keskiarvo siirtyy itsekin. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  history: {
    perus: [
      "Toteutunut sää kertoo {ssa} sen, mitä ennuste ei voi: kuinka harvinainen tämä kuukausi on verrattuna aiempiin. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Säähistoria {ssa} on sademäärän historiaa yhtä paljon kuin lämpötilan, ja näiden kahden ennätysvuodet ovat eri vuosia. {city} sijaitsee {sijainti}. {oma}.",
      "Yksittäinen kuuma päivä ei kerro {ssa} mitään, mutta kolmenkymmenen vuoden sarja kertoo. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Mitattu lumen syvyys ja pakkaspäivien lukumäärä ovat {ssa} talven kaksi eri mittaria, ja ne voivat kulkea eri suuntiin. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  longrange: {
    perus: [
      "Pitkä sääennuste ei kerro {ssa} yksittäisen päivän säätä vaan sen, mihin suuntaan 30 vrk:n jakso painottuu. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Mitä kauemmas {n} ennuste ulottuu, sitä vähemmän siinä on yksittäisiä lukuja ja sitä enemmän todennäköisyyttä. {city} sijaitsee {sijainti}. {oma}.",
      "Kuukauden päähän ulottuva ennuste on {ssa} suuntaa antava: se kertoo, onko jakso keskimääräistä lämpimämpi vai kylmempi, ei sitä, sataako kolmantena torstaina. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kymmenen vuorokauden jälkeen malli ei enää seuraa yksittäistä matalapainetta vaan niiden kulkureittiä, ja {ssa} juuri reitti ratkaisee. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  besttime: {
    perus: [
      "Paras matkustusaika {ssa} riippuu siitä, mitä on tulossa tekemään: sama kuukausi on valoisa ja viileä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kuukausittainen sää ratkaisee {n} matkan ajankohdan enemmän kuin vuosikeskiarvo. {city} sijaitsee {sijainti}. {oma}.",
      "Kesäkuun valo ja helmikuun hanki ovat {ssa} kaksi eri matkakohdetta, eikä kumpikaan ole toista parempi. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Sesongin ulkopuolella {ssa} on hiljaisempaa, mutta sää on silloin myös vaihtelevampi kuin keskikesällä. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  heat: {
    perus: [
      "Helteellä {ssa} ratkaisee tuntuu kuin -lämpötila eikä varjon lukema: kosteus ja tuulettomuus nostavat sitä useilla asteilla. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Helle on {ssa} lyhyt mutta tuntuva jakso, koska rakennukset on mitoitettu kylmää eikä kuumaa vastaan. {city} sijaitsee {sijainti}. {oma}.",
      "Hellejakson raskain osa on {ssa} yö: jos lukema ei laske alle kahdenkymmenen, elimistö ei ehdi palautua. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Sama kolmenkymmenen asteen päivä tuntuu {ssa} eri tavalla sen mukaan, tuleeko ilma mereltä vai mantereelta. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  fire: {
    perus: [
      "Metsäpalovaroitus annetaan {ssa} maan kuivuuden perusteella, ei lämpötilan – pitkä poutajakso riittää, vaikka ilma olisi viileä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Ruohikkopalovaara on {ssa} keväinen ilmiö: viime vuoden kuollut heinä syttyy ennen kuin uusi kasvu peittää sen. {city} sijaitsee {sijainti}. {oma}.",
      "Tuuli ratkaisee metsäpalon leviämisen {ssa} enemmän kuin kuivuus yksinään. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Maaston laatu näkyy palovaarassa: kangasmetsä ja suo kuivuvat {n} seudulla täysin eri tahtiin. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  mountain: {
    perus: [
      "Korkeusero muuttaa sään {n} seudulla nopeammin kuin etäisyys: muutama sata metriä ylöspäin vastaa satojen kilometrien siirtymää pohjoiseen. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Tunturin ja laakson sää on {n} seudulla kaksi eri asiaa, ja rinteellä tuulee silloinkin, kun alhaalla on tyyntä. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lumi pysyy ylhäällä viikkoja pidempään kuin {ssa} itsessään, ja se siirtää kevään alkua korkeuden mukaan. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Pilven alaraja ratkaisee {n} seudun maastossa näkyvyyden, ja se voi olla rinteen puolivälissä. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  solar: {
    perus: [
      "Auringon tuotto {ssa} ei rajoitu kesään, vaan sen määrää vuorokauden valoisan jakson pituus – ja se vaihtelee täällä enemmän kuin missään Keski-Euroopassa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Auringonnousun ja -laskun väli venyy {ssa} kesäkuussa niin pitkäksi, että paneeli tuottaa aamuyöllä, ja kutistuu joulukuussa muutamaan tuntiin. {city} sijaitsee {sijainti}. {oma}.",
      "Kirkas pakkaspäivä on {ssa} paneelille parempi kuin helle: kenno tuottaa viileässä tehokkaammin. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lumi katolla pysäyttää tuoton {ssa} kokonaan, ja siksi maaliskuun kirkkaat päivät jäävät usein hyödyntämättä. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  wind: {
    perus: [
      "Tuulen nopeus ja suunta ovat {ssa} eri kysymyksiä: suunta ratkaisee, mistä ilma tulee, nopeus sen, kuinka kylmältä se tuntuu. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Puuskan huippu on {ssa} säännöllisesti puolitoista kertaa keskituulen verran, ja juuri puuska kaataa puut. {city} sijaitsee {sijainti}. {oma}.",
      "Tuulen suunta kertoo {ssa} huomisesta enemmän kuin lämpötila: lounaistuuli tuo leudon ja kostean ilman, pohjoistuuli kuivan ja kylmän. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Maaston avoimuus ratkaisee tuulen {n} seudulla enemmän kuin yleinen säätilanne. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  farming: {
    perus: [
      "Hallavaara ratkaisee {n} seudulla kasvukauden alun ja lopun, ja kriittinen hetki on selkeä tyyni yö. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Maan lämpötila kertoo kylvöajan {ssa} tarkemmin kuin ilman lämpötila, ja se nousee keväällä viikkoja hitaammin. {city} sijaitsee {sijainti}. {oma}.",
      "Kasvukauden pituus on {ssa} lyhyempi kuin lukemat antaisivat ymmärtää, koska sekä kevät että syksy katkeavat hallaan. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Sateen ajoitus merkitsee sadonkorjuussa {ssa} enemmän kuin sen määrä. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  soaring: {
    perus: [
      "Termiikki syntyy {n} seudulla myöhemmin kuin etelämpänä, koska aurinko nousee loivemmassa kulmassa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Nousujen voimakkuus riippuu {ssa} maaston laadusta: hiekkakangas tuottaa kuplia aiemmin kuin suo tai vesi. {city} sijaitsee {sijainti}. {oma}.",
      "Pilven pohja kertoo {ssa} nousun ylärajan, ja kesäpäivänä se voi vaihtua tunnissa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lentokelpoinen päivä on {n} seudulla usein lyhyempi kuin aurinkoisten tuntien määrä lupaa. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  confidence: {
    perus: [
      "Ennusteen tarkkuus ei ole {ssa} sama joka päivä: mallien hajonta kertoo, kuinka paljon tähän lukuun voi nojata. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kaksi mallia voivat olla {ssa} samaa mieltä huomisesta ja eri mieltä ylihuomisesta, ja juuri se on tieto. {city} sijaitsee {sijainti}. {oma}.",
      "Epävarmuus kasvaa {ssa} nopeammin sateessa kuin lämpötilassa – sade on paikallinen ilmiö, lämpötila ei. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kun mallit hajaantuvat {n} kohdalla, kyse on yleensä matalapaineen kulkureitistä eikä sen voimakkuudesta. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  flood: {
    perus: [
      "Tulvariski on {ssa} ennen muuta kevättulva: lumen sulamisvesi tulee liikkeelle muutamassa vuorokaudessa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Vedenkorkeus nousee {ssa} nopeammin kuin se laskee, ja huippu tulee usein vasta sateen loputtua. {city} sijaitsee {sijainti}. {oma}.",
      "Jääpato on {n} seudulla kevään vakavin tulvariski, ja se syntyy tunneissa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Rankkasateen tulva ja kevättulva ovat {ssa} kaksi eri ilmiötä, ja ne osuvat eri kuukausiin. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  outdoor: {
    perus: [
      "Ulkona liikkumisen {ssa} ratkaisee harvoin lämpötila yksin: tuuli, kosteus ja keli yhdessä kertovat, miltä tunti ulkona tuntuu. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Ajokeli muuttuu {ssa} nopeammin kuin sää: nollan tuntumassa märkä tie on jäinen puolessa tunnissa. {city} sijaitsee {sijainti}. {oma}.",
      "Pukeutuminen kannattaa {ssa} mitoittaa tuntuu kuin -lukeman mukaan, ei mittarin. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lumitilanne ja hiihtokeli ovat {n} seudulla eri asioita: hanki voi olla paksu ja silti huono. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  surf: {
    perus: [
      "Veden lämpötila nousee {ssa} kesäkuussa nopeasti ja laskee syyskuussa hitaasti, ja ero ilman lämpötilaan kääntyy syksyllä päinvastaiseksi. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Aallokko syntyy {ssa} tuulen pyyhkäisymatkasta eikä sen hetkisestä nopeudesta – pitkä ulappa tekee pienestäkin tuulesta aallon. {city} sijaitsee {sijainti}. {oma}.",
      "Jäätilanne määrää {n} vesillä puolet vuodesta, ja jään tulo ja lähtö vaihtelevat vuosittain viikoilla. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Tuulen suunta ratkaisee {ssa} vedenkorkeuden: pitkä sama tuuli työntää vettä rantaan tai vetää sitä pois. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  // ── DIE VIER KLIMA-UNTERSEITEN ───────────────────────────────────────────────────────────
  // Sie sind Geschwister voneinander und liegen einen Klick auseinander, also bekommt jede
  // einen EIGENEN Schluessel — sonst steht viermal derselbe Absatz ueber dieselbe Stadt.
  // Alle vier sind ueberdies noindex (siehe memory: klima-unterseiten-sind-immer-noindex), der
  // Absatz dient hier also dem Leser und nicht dem Ranking.
  climatefuture: {
    perus: [
      "Ilmastoprojektio ei kerro {n} ensi talvesta mitään; se kertoo, miltä vuosikymmenen keskiarvo näyttää. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Muutos näkyy {ssa} ensin talvessa: leudot jaksot pitenevät nopeammin kuin kesä lämpenee. {city} sijaitsee {sijainti}. {oma}.",
      "Projektioiden haarukka on {ssa} leveä, ja sen leveys on itsessään tulos eikä puute. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Sama asteluku merkitsee {ssa} eri asiaa talvella ja kesällä, koska talvi on lähempänä nollaa. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  climatetemp: {
    perus: [
      "Lämpötilan muutos jakautuu {ssa} epätasaisesti vuoden sisällä: talvikuukaudet nousevat moninkertaisesti kesäkuukausiin verrattuna. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Keskilämpötilan nousu näkyy {ssa} ennen kaikkea pakkaspäivien määrässä, ei kesän huippulukemissa. {city} sijaitsee {sijainti}. {oma}.",
      "Nollan ylitykset lisääntyvät {ssa} nopeammin kuin mikään muu talven mittari. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Vuoden keskilämpötila peittää {ssa} enemmän kuin se paljastaa; kuukausittainen jakauma kertoo muutoksen. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  climateheat: {
    perus: [
      "Hellepäivien määrä kasvaa {ssa} nopeammin kuin kesän keskilämpötila, koska jakauman yläpää siirtyy eniten. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Lämpöriski on {ssa} ennen muuta rakennusten riski: talot on mitoitettu pakkasta vastaan. {city} sijaitsee {sijainti}. {oma}.",
      "Peräkkäiset hellepäivät ovat {ssa} vaarallisempia kuin yksittäinen huippulukema. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Yön lämpötila ratkaisee hellejakson raskauden {ssa}, ja juuri yöt lämpenevät nopeimmin. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  climaterain: {
    perus: [
      "Sademäärän muutos näkyy {ssa} vuodenaikojen jakaumassa enemmän kuin vuosisummassa. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Talvisade tulee {ssa} yhä useammin vetenä eikä lumena, ja se muuttaa sekä kelin että kevättulvan. {city} sijaitsee {sijainti}. {oma}.",
      "Rankkasateiden osuus kasvaa {ssa}, vaikka sadepäivien määrä ei kasvaisi lainkaan. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Kuivat jaksot ja rankkasateet voivat yleistyä {ssa} samaan aikaan, eivätkä ne ole keskenään ristiriidassa. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
  climaterisk: {
    perus: [
      "Se, mitä ilmaston siirtymä tekee {ssa}, riippuu siitä, missä kaupunki sijaitsee: {sijainti}. {oma}.",
      "Riski ei ole {ssa} sama kuin muutos: se on muutos kerrottuna sillä, mitä paikka kestää. {city} sijaitsee {sijainti}. {oma}.",
      "Lumen väheneminen ja kevättulvan aikaistuminen osuvat {ssa} samaan vuosikymmeneen. Kaupunki sijaitsee {sijainti}. {oma}.",
      "Suurin yksittäinen muutos on {n} kaltaisella paikalla talven lyheneminen, ei kesän lämpeneminen. Kaupunki sijaitsee {sijainti}. {oma}.",
    ],
  },
};

/** Vorlagen, die NUR im Norden gezogen werden — siehe POHJOINEN. Sie kommen zu `perus`
 *  hinzu, sie ersetzen nichts, damit ein noerdlicher Ort nicht weniger Auswahl hat. */
const POHJOISET_MALLIT: Partial<Record<FiCityView, string[]>> = {
  weather: [
    "{n} sää kulkee vuodenaikojen ääripäissä: kesän valo kestää lähes koko vuorokauden ja talven pimeys lähes yhtä kauan. Kaupunki sijaitsee {sijainti}. {oma}.",
  ],
  solar: [
    "Revontulia näkyy {ssa} selkeinä öinä syksystä kevääseen, ja ratkaisevaa on pilvisyys – auringon aktiivisuuteen ei voi vaikuttaa, sääennusteeseen voi. Kaupunki sijaitsee {sijainti}. {oma}.",
    "Valoisan ajan pituus heittelehtii {ssa} enemmän kuin missään etelämpänä, ja se näkyy sekä paneelin tuotossa että siinä, milloin aurinko ylipäätään nousee. Kaupunki sijaitsee {sijainti}. {oma}.",
  ],
  outdoor: [
    "Lumitilanne on {ssa} talvella käyttökelpoisempi tieto kuin lämpötila, ja hanki kestää täällä kuukausia. Kaupunki sijaitsee {sijainti}. {oma}.",
  ],
  history: [
    "Lumen syvyys on {n} talven havainnollisin mittari, ja sen vuosittainen vaihtelu on suurempi kuin lämpötilan. Kaupunki sijaitsee {sijainti}. {oma}.",
  ],
};

function valinta(seed: string, n: number): number {
  return n > 0 ? stableHash(seed) % n : 0;
}

function taytä(malli: string, arvot: Record<string, string | undefined>): string {
  return malli.replace(/\{(\w+)\}/g, (koko, avain: string) => arvot[avain] ?? koko);
}

export const FI_CITY_VIEWS = Object.keys(MALLIT) as FiCityView[];

/**
 * Der finnische Absatz einer Ansicht fuer einen finnischen Ort — oder undefined.
 *
 * Vier Tore in dieser Reihenfolge: Sprache `fi`, Land FI, kein verdeckter Namensvetter,
 * Karteikarte vorhanden. Faellt eines, rendert der Aufrufer wie zuvor.
 */
export function fiCityCopy(view: FiCityView, lang: string, place: FiPaikkaRef): string | undefined {
  if (!isFiSivu(lang, place.countryCode)) return undefined;
  const f = fiKaupunkiFakta(place);
  if (!f) return undefined;
  return (
    fiMalli(view, localizedCity(place.name, "fi", place.countryCode), f, `${place.slug ?? place.name}|${view}`) ??
    undefined
  );
}

/** Das nackte Rendern ohne das Tor — fuer den Waechter, der die ganze Tabelle durchlaufen muss. */
export function fiMalli(view: FiCityView, city: string, f: FiKaupunkiFakta, siemen: string): string | null {
  const pool = MALLIT[view];
  if (!pool) return null;
  // SURF SCHREIBT NUR AM WASSER. Die Seite selbst erscheint zwar nur dort, wo es Seedaten
  // gibt, aber das ist eine Frage an das Modellgitter, die hier nicht zu beantworten ist. Ein
  // Satz ueber Wellengang unter Seinäjoki waere Unsinn, und eine Vorlage sieht den
  // Unterschied nicht — die Karteikarte schon.
  if (view === "surf" && f.seutu !== "rannikko" && f.seutu !== "saaristo") return null;
  // UND BERGWETTER NUR DORT, WO ES RELIEF GIBT. Finnland ist ueberwiegend flach: ein Absatz
  // ueber die Wolkenuntergrenze am Hang waere unter Forssa dieselbe Erfindung.
  if (view === "mountain" && f.seutu !== "tunturi" && f.seutu !== "vaara") return null;
  const pohjoinen = POHJOINEN.has(f.maakunta);
  const kaikki = [
    ...pool.perus,
    ...(f.vesi ? (pool.vesi ?? []) : []),
    ...(pohjoinen ? (POHJOISET_MALLIT[view] ?? []) : []),
  ];
  if (!kaikki.length) return null;
  // JEDE VORLAGE TRAEGT EINEN SATZ, DER NUR FUER DIESEN ORT GILT, und das ist gemessen und
  // nicht gewaehlt. Die erste Fassung setzte an dieselbe Stelle wahlweise den Satz der
  // LANDSCHAFT (SEUTU_MEKANIIKKA) — und der ist fuer alle Orte derselben Landschaft
  // wortgleich. Die Zwillingssonde ueber alle Ortspaare und alle fuenfundzwanzig Ansichten
  // mass daraufhin eine Spitze von 79 % geteilter Sechs-Wort-Folgen zwischen Kirkkonummi und
  // Pori: zwei Kuestenorte, dieselbe Vorlage, derselbe Landschaftssatz, und uebrig blieb als
  // Unterschied nur die Lageangabe. Zum Vergleich: die deutsche Kampagne zieht die Grenze bei
  // 33 %, die niederlaendische mass am Ende 41,6 %.
  //
  // Eine andere FORMULIERUNG desselben Landschaftssatzes haette daran nichts geaendert — ein
  // anderer SATZ je Ort schon. Darum ist der Landschaftssatz aus dem Fliesstext ganz
  // verschwunden und `oma`/`oma2` stehen an seiner Stelle. Das kostet den Absatz nichts: er
  // sagt jetzt etwas ueber Kirkkonummi statt etwas ueber Kuesten.
  //
  // Der Wechsel haengt am RANG DER ANSICHT, nicht an einem Hash: derselbe Ort erscheint auf
  // fuenfundzwanzig Ansichten, und mit einem Hash zog er in der franzoesischen Schicht vier
  // von fuenf Malen denselben Satz. Beim Rang liegen zwei benachbarte Ansichten garantiert
  // auseinander, und der Ort bestimmt nur noch, wo die Reihe beginnt.
  const rang = FI_CITY_VIEWS.indexOf(view) + valinta(f.sijainti, 4);
  const oma = rang % 2 === 0 ? f.oma : f.oma2;
  return taytä(kaikki[valinta(siemen, kaikki.length)], {
    city,
    ssa: f.ssa,
    n: f.n,
    sijainti: f.sijainti,
    maakuntaLla: maakuntaLla(f.maakunta) ?? f.maakunta,
    seutu: SEUTU_NIMI[f.seutu],
    vesi: f.vesi,
    vedenN: f.vedenN,
    oma,
  });
}

/** Die Ansichten, deren TITEL diese Schicht ueberschreibt. Es sind genau die, deren
 *  gemeinsamer finnischer Titel ein gemessenes Wort NICHT traegt.
 *
 *  ── EINE DAVON IST STILLGELEGT, UND DAS MUSS MAN WISSEN, BEVOR MAN DIE ARBEIT ZAEHLT ─────
 *
 *  `lib/seo/retired-views.ts` setzt NEUN Ansichten auf `noindex, follow` UND nimmt sie aus der
 *  Sitemap: windenergy, soaring, confidence, air-history, mountain, outdoor, faq, history,
 *  longrange. Die erste davon ist `wind` — ausgerechnet die mit dem schaerfsten Messbefund
 *  dieser Kampagne (`tuulennopeus` 3 von 30 gegen `tuulen nopeus` 25 von 30).
 *
 *  Der Titel bleibt trotzdem stehen, aus zwei Gruenden, und keiner davon ist „er bringt
 *  Rankings": er ist richtiges Finnisch statt Fachsprache und steht im Browsertab dessen, der
 *  die Seite oeffnet; und wenn die Ansicht je zurueckkommt, ist sie richtig. Er darf nur nicht
 *  als Suchgewinn gezaehlt werden, und darum steht es hier.
 *
 *  SECHS WEITERE der fuenfundzwanzig Ansichten, fuer die MALLIT einen Absatz schreibt, sind
 *  ebenso stillgelegt: mountain, outdoor, history, longrange, soaring, confidence. Diese
 *  Absaetze dienen dem LESER, nicht der Suche — was in Ordnung ist, solange man es weiss.
 *
 *  Die acht Ansichten, die zwar aus der Sitemap sind, aber indexierbar bleiben (uv-index,
 *  solar-weather, heat-stress, fire-weather, farming-weather, rain-nowcast, air-quality,
 *  surf-weather), sind davon NICHT betroffen — sie werden nur nicht mehr beworben. Der
 *  Unterschied steht in lib/seo/search-surface.ts. */
export type FiViewTitleView =
  | "air" | "nowcast" | "pollen" | "uv" | "heat" | "fire" | "solar" | "surf"
  | "besttime" | "wind" | "flood";

// ── DIE ANSICHT, DIE KEINEN EIGENEN TITEL BEKOMMT, UND WARUM DAS EIN ERGEBNIS IST ─────────
//
// `farming` stand hier und ist am 09.10.2026 in der zweiten Messung wieder herausgeflogen.
// Gemessen ueber die 30 groessten Orte, je „<wort> <kaupunki>":
//
//     viljelysää        0/30     (mein eigenes Leitwort aus der ersten Runde)
//     maatalouden sää   0/30     (das Leitwort der gemeinsamen Vorlage)
//     hallavaara        0/30        kylvö          1/30
//     maan kosteus      0/30        maan lämpötila 4/30        kasvukausi 2/30
//
// Es gibt fuer diese Seite keine finnische Suchwendung, die traegt — weder meine noch die
// vorhandene. Ein Titel, der sich trotzdem eines aussucht, taeuscht eine Messung vor, die es
// nicht gibt. Die gemeinsame Vorlage („Turku: maatalouden sää – maan lämpötila, kosteus") ist
// ueberdies schlichtes Finnisch und keine Fachsprache, anders als `lämpörasitus` und
// `surffiolosuhteet`, die hier ersetzt wurden. Also bleibt sie stehen.
//
// Der ABSATZ dieser Ansicht bleibt davon unberuehrt: er steht weiter in MALLIT.farming.

/**
 * ── DIE TITEL, UND WARUM JEDER VON IHNEN ANDERS LAUTET ALS DER GEMEINSAME ─────────────────
 *
 * Budget: clampTitle schneidet bei 49 Einheiten. Der laengste Name dieser Tabelle ist
 * „Länsi-Turunmaa" (14), es folgen „Lappeenranta", „Pietarsaari" und „Valkeakoski" (je 12).
 * Jeder Kopf unten passt mit dem laengsten Namen ins Budget, das LEITWORT — also das
 * gemessene Suchwort — ueberlebt die Kappung also ueberall. Was vom Schwanz uebrig bleibt,
 * steht je Vorlage daneben.
 *
 * DIE KAPPUNG SITZT HIER DRIN, und das ist die Lehre aus v1.40.x: die Route schreibt
 * `fiViewTitle(…) ?? ps(…)`, und nur der `ps()`-Zweig laeuft durch `maybeClampTitle`. Ein
 * Titel, der hier ungeschnitten herauskaeme, ginge ungeschnitten an die Next-Metadaten.
 */
const VIEW_TITLES: Record<FiViewTitleView, string> = {
  // „AQI" kommt in keiner finnischen Vervollstaendigung vor; das Wort ist `ilmanlaatu`
  // (52 von 60 Listen), und der Zusatz ist `nyt` beziehungsweise `tänään`. „Siitepöly" faellt
  // aus diesem Titel heraus, weil /pollen eine eigene Seite mit eigenem Titel hat — zwei
  // Seiten derselben Domain traten sonst zur selben Anfrage an.
  air: "Ilmanlaatu {city} nyt – pienhiukkaset",
  // DAS GROESSTE FINNISCHE WETTERWORT UEBERHAUPT (Trends-Mittel rund 30, groesser als
  // `sääennuste` mit rund 7). Das Leitwort fuehrt die gemeinsame Vorlage BEREITS — die
  // Produktion liefert am 09.10.2026 „Sadetutka – Tampere: seuraavat 2 tuntia" —, hier
  // aendert sich also nicht das Wort, sondern der Schwanz: `3 vrk` ist der im eigenen
  // Praefixraum gemessene Horizont DIESER Ansicht (26 von 59), nicht der 10-vrk-Horizont der
  // Hauptseite. Foreca fuehrt die Seite als „Sade 3 vrk Kuopio", die zugehoerige SERP-Frage
  // lautet „Sadetutka Kuopio 3 vrk", und „seuraavat 2 tuntia" kam in keiner Liste vor.
  // `ukkonen` steht dabei, weil die Salamas auf derselben Karte liegen (26 von 30).
  nowcast: "Sadetutka {city} – sade ja ukkonen 3 vrk",
  // Nicht `siitepöly`, sondern der BERICHT: `siitepölytiedote` 27 von 30. Koivu und mänty
  // sind die beiden finnischen Leitpflanzen — nicht Birke und Gras wie in Mitteleuropa.
  pollen: "Siitepölytiedote {city} – koivu ja mänty",
  // ZWEITE MESSUNG, 09.10.2026: der Schwanz dieser Zeile lautete `auringon säteily` und misst
  // 0 von 30. Die Form, die traegt, ist `uv säteily` mit 26 von 30 — und `uv indeksi … nyt` ist
  // die gemessene Leitform. Beide stehen jetzt drin, der tote Schwanz ist draussen. Der
  // gemeinsame Titel sagt „UV-indeksi – auringonsuojaus", und `auringonsuojaus` misst
  // ebenfalls 0 von 30.
  uv: "UV-indeksi ja UV-säteily {city} nyt",
  // ZWEITE MESSUNG: „tuntuu kuin" steht zwar in jedem finnischen Wetterprodukt, misst aber als
  // Suche 0 von 30, ebenso `hellelukema`. `lämpötila` misst 29 von 30 und ist damit das
  // staerkste Wort dieser Tabelle ueberhaupt.
  //
  // ZUM LEITWORT, EHRLICH: `helle` kommt auf 17 von 30 — aber die Vorschlaege zeigen „seppo
  // helle helsinki" und „emmi helle helsinki". HELLE IST EIN FINNISCHER FAMILIENNAME, die Zahl
  // ist also nach oben verunreinigt und die echte Wetternachfrage liegt darunter. Sie bleibt
  // trotzdem das Leitwort, weil es das finnische Wort fuer die Sache ist und der gemeinsame
  // Titel „lämpörasitus" fuehrt — Fachsprache, die 0 von 30 misst.
  heat: "Helle {city} – lämpötila tunneittain",
  // `metsäpalovaroitus` ist das Wort des Ilmatieteen laitos UND die gemessene Anfrage
  // (27 von 30; `metsäpalo` allein 28 von 30). ZWEITE MESSUNG: der Schwanz lautete `kuivuus`
  // und misst 0 von 30 — an seiner Stelle steht jetzt der gemessene Zusatz `tänään`
  // (55 von 199 in der grossen Erhebung). Kurz bleibt die Zeile ohnehin, weil das Leitwort mit
  // 17 Einheiten das laengste dieser Tabelle ist.
  fire: "Metsäpalovaroitus {city} tänään",
  // UNGEMESSEN, UND DAS STEHT HIER ABSICHTLICH. Die Sonde fuer `aurinkopaneelit`,
  // `auringonpaiste` und `aurinkoisuus` lief am 09.10.2026 in Googles Drossel; die vier
  // Nullen, die sie lieferte, waren Sondenfehler und kein Befund (die Antwort war eine
  // HTML-Seite „Sorry…", kein JSON). Was gemessen IST: `auringonnousu` 28 von 30 und
  // `auringonlasku` 29 von 30 — die Sonnenzeiten, nicht die Paneele. Der Titel fuehrt
  // deshalb das, was belegt ist, und nennt die Paneele im Schwanz.
  solar: "Auringonnousu ja -lasku {city} – tuotto",
  // `aallonkorkeus` traegt 7 von 30, `merenkäynti` 2 von 30 — beide schwach. `veden
  // lämpötila` traegt 28 von 30 und fuehrt deshalb, obwohl es nicht das Fachwort der Seite
  // ist. Dieselbe Lehre wie „zonkracht" gegen „uv index" im Niederlaendischen: fachlich
  // richtig ist nicht dasselbe wie auffindbar.
  // ZWEITE MESSUNG: `aallokko` kommt auf 3 von 30 und `aallot` auf 7, und deren Vorschlaege
  // sind „kuumat aallot" — Hitzewellen, nicht Wellengang. `jäätilanne` dagegen misst 28 von 30,
  // genau wie `veden lämpötila`. Zwei starke Woerter statt eines starken und eines toten. Der
  // gemeinsame Titel fuehrt `surffiolosuhteet`: 0 von 30, und in Finnland ohnehin die falsche
  // Frage — hier geht es ums Wasser und ums EIS, nicht ums Surfen.
  surf: "Veden lämpötila ja jäätilanne {city}",
  // `ilmasto <kaupunki>` ist in Finnland POLITIK (siehe Kopf). Der Monat traegt, das
  // Klimawort nicht.
  //
  // ZWEITE MESSUNG, UND SIE TRAF DAS LEITWORT SELBST: `paras matka-aika` misst 0 von 30, der
  // gemeinsame Titel mit `paras aika` 1 von 30 (und dessen einziger Treffer ist „paras ruska
  // aika rovaniemi"). `kuukauden sää` misst 27 von 30. Das Gemessene gehoert nach VORN, die
  // Absicht der Seite in den Schwanz.
  //
  // DIESE ZEILE IST LOKAL NICHT PRUEFBAR, und ich habe sie deshalb fast zurueckgenommen.
  // /best-time-to-visit loest nur KURATIERTE Reiseziele auf, und die zugehoerige Tabelle fehlt
  // dem lokalen Entwicklungsserver: dort antworten /fi/best-time-to-visit/turku, /helsinki und
  // /rovaniemi mit `noindex` und ohne H1, also mit einer Nichtauflösung. Das sah aus wie
  // „der Titel feuert nie". An der PRODUKTION nachgesehen (09.10.2026) ist das Gegenteil wahr:
  //
  //     /fi/best-time-to-visit/turku       kein robots-Meta   „Paras aika vierailla …"
  //     /fi/best-time-to-visit/rovaniemi   kein robots-Meta
  //     /fi/best-time-to-visit/oulu        kein robots-Meta
  //     /fi/best-time-to-visit/kittila     noindex, follow    (zu klein, das ist richtig)
  //
  // Drei von vier sind indexierbar. Wer diese Zeile lokal prueft, bekommt also ein falsches
  // Negativ — und ein falsches Negativ laesst richtige Arbeit loeschen.
  besttime: "Kuukauden sää {city} – matkustusaika",
  // `tuulennopeus` in EINEM Wort traegt 3 von 30, `tuulen nopeus` in zwei Woertern 25 von 30.
  // Der Unterschied ist ein Leerzeichen, und er ist der Grund fuer diese Zeile.
  // ZWEITE MESSUNG: `puuskat` misst 1 von 30 und ist draussen; `tuulen suunta` misst 22 von
  // 30 und steht jetzt ausgeschrieben da, wo vorher „suunta" als blosses Anhaengsel stand.
  wind: "Tuulen nopeus ja suunta {city}",
  // `tulva` 22 von 30 und `vedenkorkeus` 22 von 30, beide gleich stark. In Finnland ist die
  // Frage ueberdies saisonal gebunden: die Flut ist die KEVÄTTULVA.
  // ZWEITE MESSUNG, UND AUCH HIER WAR DAS LEITWORT TOT: `tulvavaara` misst 0 von 30 und
  // `kevättulva` ebenso — beide sind Komposita, die niemand tippt. Was traegt, ist das blanke
  // `tulva` mit 23 von 30 und `vedenkorkeus` mit 22. Dieselbe Lehre wie bei tuulennopeus
  // gegen tuulen nopeus: die Zusammensetzung ist nicht die Suchform. Der gemeinsame Titel
  // fuehrt `tulvariski` (2 von 30) und `virtaama` (7 von 30).
  flood: "Tulva ja vedenkorkeus {city}",
};

/**
 * Der Titel einer Nebenansicht fuer einen finnischen Ort, auf Finnisch — oder undefined.
 * Dasselbe Tor wie fiCityCopy, und die Kappung sitzt drin.
 *
 * `keep` bekommt den Ortsnamen, damit der Schnitt nie zwei Orte auf denselben Titel
 * zusammenfallen laesst.
 */
export function fiViewTitle(
  view: FiViewTitleView,
  label: string,
  lang: string,
  place: FiPaikkaRef,
): string | undefined {
  if (!isFiSivu(lang, place.countryCode)) return undefined;
  // OHNE KARTEIKARTE KEIN TITEL. Nicht, weil der Titel die Karte braeuchte — er braucht nur
  // den Namen —, sondern damit Titel und Absatz DIESELBE Menge von Orten bedienen. Sonst
  // traegt ein Ort das gemessene Titelwort, ohne dass der Text darunter es einloest.
  if (!fiKaupunkiFakta(place)) return undefined;
  return clampTitle(VIEW_TITLES[view].replace("{city}", label), undefined, label);
}

/**
 * ── DER TITEL DER HAUPTSEITE, und er ist der wertvollste der ganzen Kampagne ──────────────
 *
 * Die Hauptseite ist die einzige, die unterhalb von 50.000 Einwohnern ueberhaupt indexiert
 * (PRIMARY_CITY_MIN_POP = 20.000 plus die Verwaltungssitz-Ausnahme), sie gilt also fuer alle
 * sechsundsiebzig Orte dieser Tabelle, waehrend die Nebenansichten nur zweiundzwanzig
 * erreichen.
 *
 * Die gemeinsame finnische Vorlage (i18n-seo.ts:896) lautet
 *
 *     „{city}: sää – tänään, tunneittain ja 16 päivän ennuste"
 *
 * und traegt damit genau das Wort, das in NULL von 199 gemessenen Listen vorkommt. Die
 * finnische SERP schreibt stattdessen durchgaengig „Sää {Kaupunki} 10 vrk" (Foreca,
 * saa.hylly.org) beziehungsweise „15 vuorokauden ennuste {Kaupunki}" (Foreca).
 *
 * WARUM „10 vrk" UND NICHT „15 vrk", obwohl beide gross sind: weil `10 vrk` mit 109 gegen 97
 * die groessere Zahl ist UND die kuerzere Zeichenkette, und weil die Seite sechzehn Tage
 * rechnet — ein Versprechen von zehn Tagen ist also in jedem Fall gedeckt. `tuntiennuste`
 * (87 von 199) steht daneben, weil es im finnischen Markt ein eigenes Produktwort ist und
 * nicht nur „stuendlich": Foreca fuehrt dafuer eine eigene Seite mit eigenem Titel.
 */
const CITY_TITLE = "Sää {city} – 10 vrk ja tuntiennuste";

/** Der Titel der finnischen HAUPTSEITE eines finnischen Ortes — oder undefined. */
export function fiCityTitle(label: string, lang: string, place: FiPaikkaRef): string | undefined {
  if (!isFiSivu(lang, place.countryCode)) return undefined;
  if (!fiKaupunkiFakta(place)) return undefined;
  return clampTitle(CITY_TITLE.replace("{city}", label), undefined, label);
}

/** Die Ansichten, deren finnische BESCHREIBUNG einen eigenen Satz bekommt.
 *
 *  NUR `nowcast`. Die Hauptseite braucht hier keinen Eintrag: ihre Beschreibung wird aus dem
 *  PORTRAET gebaut (composeMetaDesc in der weather-Route), und dorthin haengt sich
 *  `fiCityCopy("weather", …)` ohnehin ein — der Schnipsel sagt dann denselben Satz wie der
 *  erste Absatz der Seite. Zwei Mechanismen fuer dieselbe Zeile waeren einer zu viel. */
export type FiViewDescView = "nowcast";

const VIEW_DESCS: Record<FiViewDescView, string> = {
  // KORREKTUR ZU EINER FRUEHEREN FASSUNG DIESES KOMMENTARS: der gemeinsame finnische Text
  // kennt `sadetutka` sehr wohl. Nachgesehen an der Produktion am 09.10.2026 lautet die
  // ausgelieferte Beschreibung „Sadetutka ja minuuttitason sadeennuste kohteelle Tampere,
  // Suomi: sataako nyt, milloin sade…" und der Titel „Sadetutka – Tampere: seuraavat 2
  // tuntia". Das Leitwort stimmt also bereits.
  //
  // Was fehlt, ist der HORIZONT dieser Ansicht: `3 vrk` ist die groesste Fortsetzung im
  // eigenen Praefixraum (26 von 59 Listen), Foreca fuehrt die Seite als „Sade 3 vrk Kuopio",
  // und die zugehoerige Frage der SERP lautet „Sadetutka Kuopio 3 vrk". „seuraavat 2 tuntia"
  // ist dagegen in keiner gemessenen Liste aufgetaucht. Dazu die Salamas (26 von 30), die auf
  // derselben Karte liegen.
  nowcast: "Sadetutka {city}: sadealueet ja salamat lähitunteina sekä sateen ennuste 3 vrk eteenpäin.",
};

/** Die finnische Beschreibung einer Ansicht — oder undefined. Gleiches Tor. */
export function fiViewDesc(view: FiViewDescView, label: string, lang: string, place: FiPaikkaRef): string | undefined {
  if (!isFiSivu(lang, place.countryCode)) return undefined;
  if (!fiKaupunkiFakta(place)) return undefined;
  return VIEW_DESCS[view].replace("{city}", label);
}

/**
 * ── DAS FINNISCHE FAQ, UND ES STEHT AUF EINER GEMESSENEN FRAGEWENDUNG ─────────────────────
 *
 * Gemessen am 09.10.2026 ueber die zehn groessten Orte, je sieben finnische Frageformen, alle
 * siebzig Sonden kamen zurueck. Das Finnische stellt die Entscheidungsfrage mit der Endung
 * -ko/-kö am Verb, und genau EINE Form ist eine WETTERfrage:
 *
 *     sataako <Ort im Inessiv>   10 von 10, und die Fortsetzungen sind rein wetterlich:
 *                                huomenna, nyt, tänään, LUNTA, vettä, lauantaina
 *
 * Die anderen sechs sind es ueberwiegend NICHT, und das ist der eigentliche Befund:
 *
 *     milloin / koska <Ort>      Schulferien. „milloin helsingissä on syysloma",
 *                                „koska tampereella alkaa koulu", „koska … on hiihtoloma"
 *     onko <Ort>                 Geschaefte und Dienste. „onko tampereella zara",
 *                                „onko oulussa ikeaa", „onko jyväskylässä uber"
 *     paljonko / kuinka paljon   Einwohnerzahlen. „paljonko helsingissä on asukkaita"
 *     montako <Ort>              0 von 10 — die Form existiert als Suche nicht
 *
 * Ein FAQ, das „Milloin …?" fragt, konkurriert in Finnland also mit dem Schulkalender. Darum
 * fuehrt die erste Frage unten die Wendung, die gemessen ist.
 *
 * VIER AUSNAHMEN, bei denen die anderen Formen DOCH Wetter sind — und alle vier sind
 * ausgesprochen finnisch:
 *
 *     onko <Ort> metsäpalovaroitus     Jyväskylä und Kuopio, unaufgefordert
 *     paljonko / onko <Ort> lunta      Rovaniemi, auch „lunta lokakuussa"
 *     paljonko <Ort> pakkasta          Kuopio, Rovaniemi
 *     milloin <Ort> laskee aurinko     Oulu, Rovaniemi („koska aurinko laskee")
 *
 * Die Schneefrage steht deshalb unten GEGATET: im Norden, wo sie wahr ist. Dieselbe Regel wie
 * bei den Nordvorlagen.
 */
export function fiCityFaq(
  lang: string,
  place: FiPaikkaRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!isFiSivu(lang, place.countryCode)) return [];
  const f = fiKaupunkiFakta(place);
  if (!f) return [];
  const nimi = cityLoc ?? localizedCity(place.name, "fi", place.countryCode);
  // Der eigene Satz beginnt mit einem Grossbuchstaben (so ist die Karteikarte vertraglich
  // gebaut); mitten im Satz braucht er einen kleinen.
  const faq: Array<{ q: string; a: string }> = [
    {
      // Die gemessene Wendung, woertlich: „sataako <Ort im Inessiv> huomenna" ist die
      // haeufigste Fortsetzung in sechs der zehn gemessenen Listen.
      q: `Sataako ${f.ssa} huomenna?`,
      // DAS „ja" VOR DEM EIGENEN SATZ IST RAUS, und das ist gemessen: 188 der 218 Saetze in
      // `oma`/`oma2` enthalten SELBST ein „ja". Die erste Fassung schrieb „…, ja jokilaakso
      // kerää kylmää ilmaa, ja Suomen alin mitattu lämpötila on kirjattu…" — zwei
      // ja-Glieder in einem Satz, bei 86 % der Orte. Gefunden beim LESEN der gerenderten
      // Seite, nicht von einem Test: grammatisch ist es nicht falsch, nur schlecht.
      a: `Huomisen sade ratkeaa ${f.ssa} harvoin sademäärästä ja lähes aina sadealueen kulkusuunnasta: ${nimi} sijaitsee ${f.sijainti}. ${f.oma2}. Vuorokauden päähän ulottuva ennuste on luotettavin, jonka malli tuottaa, joten sen varaan voi suunnitella – ja tuntiennuste kertoo, mihin kohtaan päivää sade osuu. Se on käyttökelpoisempi tieto kuin vuorokauden kokonaismäärä, koska kymmenen minuutin kuuro ja koko iltapäivän sade voivat antaa saman millimetriluvun.`,
    },
    {
      // `tuulen nopeus` 25 von 30, `tuulen suunta` 22 von 30 — und die Richtung ist in
      // Finnland die eigentliche Auskunft, weil sie sagt, WOHER die Luft kommt.
      q: `Mistä suunnasta tuulee ${f.ssa}?`,
      a: `Tuulen suunta kertoo ${f.ssa} huomisesta enemmän kuin lämpötila: lounaistuuli tuo leudon ja kostean ilman, pohjoistuuli kuivan ja kylmän, ja itätuuli talvella kaikkein kylmimmän. Se, kuinka kovaa tuuli tuntuu, riippuu maaston avoimuudesta – ${nimi} sijaitsee ${f.sijainti}. Puuskan huippu on säännöllisesti noin puolitoista kertaa keskituulen verran, ja juuri puuska kaataa puut.`,
    },
  ];
  if (f.vesi) {
    // FLIESSENDES WASSER VERHAELT SICH ANDERS ALS STEHENDES, und die erste Fassung dieser
    // Antwort hat das uebersehen: sie erklaerte, dass ein langer Landwind das Oberflaechen-
    // wasser abkuehlt, weil er tieferes Wasser an den Rand zieht. Das ist Auftrieb, und den
    // gibt es in einem See und im Meer — in der Ounasjoki unter Kittilä gibt es ihn nicht.
    // Gefunden beim Lesen der gerenderten Antwort, nicht von einem Waechter.
    //
    // Der Fluss hat seinen EIGENEN, ebenso finnischen Mechanismus: er fuehrt Schmelzwasser und
    // bleibt deshalb bis in den Juni kalt, waehrend die Luft laengst warm ist. Das Suffix
    // entscheidet, und im Finnischen ist es eindeutig: `-joki` und `-virta` sind Fliessgewaesser,
    // `-järvi`, `-meri`, `-lahti` und `-salmi` sind es nicht.
    const virtaava = /(joki|virta)$/i.test(f.vesi);
    faq.push(
      virtaava
        ? {
            q: `Kuinka lämmintä vesi on ${f.ssa}?`,
            a: `Virtaava vesi lämpenee eri tahtiin kuin järvi: ${f.vesi} kuljettaa ${f.ssa} keväällä ja alkukesästä sulamisvettä, ja siksi se pysyy kylmänä vielä silloin, kun ilma on jo lämmin. Lämpimimmillään se on heinä- ja elokuussa, pitkän poutajakson jälkeen, kun virtaama on pienimmillään. Rankkasade yläjuoksulla näkyy veden lämpötilassa parissa vuorokaudessa, ja se laskee sitä nopeammin kuin mikään yksittäinen viileä yö.`,
          }
        : {
            // `veden lämpötila <kaupunki>` 28 von 30, und die Fortsetzungen nennen das
            // Gewaesser beim NAMEN (veden lämpötila helsinki mustikkamaa, … ruissalo,
            // … pyhäjärvi). Genau dafuer steht `vesi` ueberhaupt in der Faktentabelle.
            q: `Kuinka lämmintä vesi on ${f.ssa}?`,
            a: `Vesi laahaa ilman perässä yhdestä kahteen kuukautta: se on kylmimmillään talven lopussa, selvästi kylmimpien öiden jälkeen, ja lämpimimmillään loppukesästä, kauan pisimmän päivän jälkeen. Siksi ${f.vesi} on ${f.ssa} syyskuussa usein miellyttävämpi kuin kesäkuussa, oli se kesäkuun päivä kuinka aurinkoinen tahansa. Pitkä maatuuli viilentää pintaveden parissa päivässä, koska se nostaa syvemmän veden rantaan.`,
          },
    );
  }
  if (POHJOINEN.has(f.maakunta)) {
    faq.push({
      // Gemessen in Rovaniemis Listen: „onko rovaniemellä lunta lokakuussa", „paljonko
      // rovaniemellä on lunta", „kuinka paljon rovaniemellä on lunta". NUR im Norden — unter
      // Turku waere es dieselbe Erfindung wie ein Satz ueber die Polarnacht.
      q: `Paljonko ${f.ssa} on lunta?`,
      a: `Lumen syvyys vaihtelee ${f.ssa} vuodesta toiseen enemmän kuin lämpötila, ja se on talven havainnollisin mittari: hanki syntyy ensimmäisistä pysyvistä pakkasista ja kestää tavallisesti pitkälle kevääseen. Ratkaisevaa ei ole yksittäinen lumisade vaan se, pysyykö lämpötila nollan alapuolella sen jälkeen – leuto jakso syö kertyneen hangen nopeammin kuin uusi sade sitä kasvattaa.`,
    });
  }
  return faq;
}

/** ContextView → FiCityView fuer cityVerticalDescription, damit die Beschreibung im
 *  Suchergebnis derselbe Satz ist, der oben auf der Seite steht. */
export function fiVerticalLead(view: string, lang: string, place: FiPaikkaRef): string | undefined {
  const oma = VIEW_NIMET[view];
  return oma ? fiCityCopy(oma, lang, place) : undefined;
}

/** Die Namen, die `city-vertical-context` benutzt, uebersetzt in die dieses Moduls.
 *
 *  DIESE EINE ZEILE IST DIE WICHTIGSTE DER TABELLE: city-vertical-context nennt die
 *  Radarseite `rain`, diese Schicht nennt sie `nowcast`. Ohne die Uebersetzung bliebe
 *  ausgerechnet die Ansicht mit der groessten Nachfrage als einzige ohne Vorsatz. Auf
 *  deutscher Seite stand genau diese Zeile zwischen „funktioniert" und „funktioniert ueberall
 *  ausser dort". */
const VIEW_NIMET: Readonly<Record<string, FiCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** Fuer den Waechter: die rohen Vorlagen, damit er die QUELLE liest und nicht nur das, was
 *  das Hashen zufaellig angefasst hat. */
export const FI_CITY_MALLIT: Readonly<Record<FiCityView, Mallit>> = MALLIT;
export const FI_POHJOISET_MALLIT: Readonly<Partial<Record<FiCityView, string[]>>> = POHJOISET_MALLIT;
export const FI_VIEW_TITLES: Readonly<Record<FiViewTitleView, string>> = VIEW_TITLES;
export const FI_VIEW_DESCS: Readonly<Record<FiViewDescView, string>> = VIEW_DESCS;
