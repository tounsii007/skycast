// NEDERLANDSE ALINEA VOOR NEDERLANDSE PLAATSEN — op elke weergave, in één taal.
//
// Tweelingbroer van de-city-copy.ts, fr-city-copy.ts en us-city-copy.ts, met dezelfde poort en
// hetzelfde contract: de alinea verschijnt ALLEEN als de taal van de pagina Nederlands is EN de
// plaats in Nederland ligt. Geen andere markt, geen andere taal. Dat is geen voorzichtigheid,
// het is de opdracht van 06.10.2026 — de Nederlandse pagina's van Nederlandse plaatsen
// verbeteren zonder de drieëndertig andere talen en zonder de Nederlandse pagina's van
// buitenlandse plaatsen aan te raken. De gedeelde reeksen wijzigen (i18n-seo,
// city-vertical-context) zou precies dat laatste hebben gedaan.
//
// `nlCityCopy` is dus de enige poort, en zij controleert vier dingen in deze volgorde: taal,
// land, verborgen naamgenoot, fiche. Ontbreekt er één, dan geeft zij `undefined` terug en
// rendert de aanroeper zoals eerst. Het risico van dit bestand is daarmee van boven begrensd:
// in het slechtste geval ontbreekt een alinea, nooit verschijnt er een verkeerde.
//
// ── WAT DE NEDERLANDSE ZOEKOPDRACHT VRAAGT, GEMETEN OP 06.10.2026 ──────────────────────────
//
// Twee instrumenten: Google Trends NL over twaalf maanden, en de Google-aanvulling
// (`suggestqueries.google.com`, hl=nl, gl=nl) over ALLE 200 Nederlandse plaatsen uit
// lib/outlook-cities — 199 lijsten kwamen terug. Niet twaalf steekproeven, de hele lijst.
//
//   14 DAGEN     In 195 van de 199 lijsten, en op PLAATS ÉÉN in 186 daarvan. Dat is scherper
//                dan het Duitse "16 tage" ooit was (41 van de 200 eerste plaatsen). Trends
//                bevestigt het: `weer 14 dagen` 7,7 tegen `weer 16 dagen` 0,0 en
//                `weer 10 dagen` 0,0. Direct nagevraagd — "weer amsterdam 1", "weer rotterdam
//                1", "weer utrecht 1" — vult Google viermaal aan tot "14 dagen" en geen enkele
//                keer tot "16 dagen". Waar "16" in Nederlandse tekst staat, is het de Duitse
//                gewoonte die onvertaald is meegekomen.
//   MORGEN       191 van de 199, mediane rang 2. Trends-gemiddelde 46 — het grootste
//                verwachtingswoord van de taal.
//   PER UUR      192 van de 199, mediane rang 4. Anders dan in het Frans, waar "heure par
//                heure" 1 scoorde, is dit in het Nederlands een echte vraag.
//   DE WEEKDAG   153 van de 199 noemen een DAG: "weer rotterdam zaterdag". Het woord
//                "weekend" haalt 2 van de 199. De Nederlander vraagt niet naar het weekend,
//                hij vraagt naar zaterdag.
//   BUIENRADAR   135 van de 199, en op Trends met 35 het grootste weerwoord van het land —
//                groter nog dan `weer morgen` (30). `neerslagradar` scoort 0.
//   30 DAGEN     144 van de 199. De grootste onbediende vraag, net als in het Duits, en de
//                pagina die haar zou bedienen staat in RETIRED_VIEWS. Een poortvraag, geen
//                tekstvraag.
//
// Daaruit volgt NIET dat deze woorden opgestapeld moeten worden — dat is al twintig jaar geen
// rangschikkingsfactor en het leest als een machine. Er volgen twee dingen uit, en allebei
// staan ze hieronder in de sjablonen:
//
//   1. ELKE WEERGAVE SPREEKT HAAR EIGEN NEDERLANDSE WOORD. De radarpagina zegt "buien" en
//      "de komende uren", de pollenpagina noemt hooikoorts, de berk en de grassen, de
//      windpagina zegt "windkracht" en "Beaufort", de overstromingspagina "wateroverlast".
//      Tot nu toe droegen ze allemaal dezelfde alinea over zonnegeometrie, waarin geen van
//      deze woorden voorkwam.
//   2. DE ALINEA NOEMT DE EIGEN LIGGING VAN DE PLAATS.
//
// ── VIER WOORDEN DIE IETS ANDERS BLIJKEN TE BETEKENEN DAN ZE LIJKEN ────────────────────────
//
//   regenradar      Als zoekopdracht is dit een DUITSE vraag. De aanvullingen op "regenradar
//                   <stad>" zijn `niederlande`, `heute`, `wetteronline regenradar maastricht`,
//                   `regenradar nähe groningen` — Duitsers die over de grens kijken.
//                   "buienradar <stad>" geeft daarentegen zuiver Nederlandse aanvullingen:
//                   5 dagen, 14 dagen, 24 uur, 8 uur, 3 uur vooruit, onweer. In de TITEL
//                   voeren de Nederlandse concurrenten overigens wél "Regenradar {stad}" en
//                   hangen er "buien" achter ("actuele neerslag & buien", "live buien radar").
//                   Het ontbrekende woord is dus `buien`, niet een vervanging van het leidwoord.
//   klimaattabel    Vier steden, vier LEGE antwoorden. Anders dan het Duitse "klimatabelle
//                   <stadt>", dat wel draagt. En "klimaat <stad>" is in het Nederlands
//                   overwegend POLITIEK: wethouder klimaat, klimaat protest, subsidie klimaat,
//                   klimaatmuseum. Alleen "klimaat <stad> <maand>" en "per maand" dragen weer.
//                   De klimaatsjablonen hieronder zeggen daarom "per maand" en noemen de
//                   maandgemiddelden — niet "klimaattabel".
//   hooikoorts      Het lekenwoord is veel groter dan `pollenradar` (21,6 tegen 3,1), maar mét
//                   een plaatsnaam trekt het ARTSEN aan: acupunctuur, kliniek, immunotherapie,
//                   prik. Wat weer draagt is "hooikoorts <stad> vandaag". Het woord mag dus in
//                   de lopende tekst staan, maar niet alleen in een titel.
//   zonkracht       Het officiële RIVM-woord, en het wordt 5 op 1 verslagen door `uv index`
//                   (1,1 tegen 5,4). Dezelfde les als "Hasel" in het Duits: vakkundig juist is
//                   niet hetzelfde als vindbaar. UV-index voorop, zonkracht erachter.
//
// TYPOGRAFIE: het Nederlands gebruikt hier het half kastlijntje met spaties ( – ), nooit het
// kastlijntje, en de RECHTE apostrof. Gemeten in het bestaande Nederlandse corpus: 63 keer –
// tegen 0 keer —, en "o's" met de rechte apostrof. De bewaker lib/seo/typography.guard ziet dit
// bestand NIET als Nederlands — zijn taalherkenning gaat op een `nl: {`-blok of op een
// bestandsnaam die op `nl.ts` eindigt, en dit is geen van beide. Precies de val uit de Franse
// campagne; de typografie moet hier dus met de hand kloppen, en nl-city-copy.guard.test.ts
// controleert haar.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { clampTitle } from "./title-clamp";
import {
  STREEK_MECHANIEK,
  STREEK_MECHANIEK_2,
  STREEK_NAAM,
  isNlPagina,
  nlStadFeiten,
  type NlPlaatsRef,
  type NlStadFeiten,
} from "./nl-city-facts";

/** De weergaven waarvoor een Nederlandse alinea geschreven is. De namen volgen EXACT die van
 *  DeCityView en FrCityView: dezelfde negentien aanknopingspunten, dus niets te vertalen op de
 *  plek van aanroep en één plek om na te lezen wanneer er een weergave bijkomt. */
export type NlCityView =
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
  // De vijf laatste, toegevoegd op 07.10.2026: de enige ACTIEVE plaatsroutes die in geen
  // enkele taallaag een alinea droegen. De vier klimaatsubpagina's zijn broers en zussen van
  // elkaar en staan één klik uit elkaar, dus elk krijgt een EIGEN sleutel — anders staat er
  // viermaal dezelfde alinea over dezelfde stad.
  | "surf"
  | "climatefuture"
  | "climatetemp"
  | "climateheat"
  | "climaterain"
  // De vijfentwintigste: /climate-risk. Zij staat NAAST de vier klimaatsubpagina's en zegt
  // met opzet iets anders — die gaan over de projectie zelf, deze over wat de verschuiving
  // doet met een plaats die ligt waar deze ligt.
  | "climaterisk";

/** De sjablonen van één weergave. `water` dient alleen waar de fiche een water draagt; een
 *  plaats zonder water ziet die regels nooit. */
interface Sjablonen {
  /** Minstens vier. Waarom vier en niet drie: de tweelingsonde ontleedde het slechtste paar en
   *  vond dat het op 13 van de 19 weergaven hetzelfde skelet trok — met drie sjablonen vallen
   *  twee steden een op de drie keer samen. Een vierde brengt de verwachting van 6,3 op 4,75
   *  weergaven, en dat was de laatste stap onder de drempel van 33 %. */
  basis: readonly string[];
  water?: readonly string[];
}

/** Gleuven die in elk sjabloon beschikbaar zijn:
 *    {city}       de naam van de plaats, al gelokaliseerd door de aanroeper
 *    {provIn}     ", in Zuid-Holland" — MET komma en voorzetsel, en LEEG waar de plaats net zo
 *                 heet als haar provincie. Alleen in de proza, nooit in een titel (zie
 *                 nl-city-facts voor de meting die dat laatste bepaalt).
 *    {streek}     "het rivierengebied" — mét lidwoord
 *    {mechaniek}  een VOLLEDIGE hoofdzin; staat altijd als eigen zin, nooit achter een
 *                 onderschikkend voegwoord
 *    {ligging}    de voorzetselgroep die de plaats situeert — VERPLICHT in elk sjabloon
 *    {water}      "de Maas", "het IJ" — alleen in de water-sjablonen
 *    {soort}      "plaats" of "gemeente", uit de fiche. NOOIT "stad", en dat is een gemeten
 *                 fout en geen stijlregel: negentien sjablonen hier zeiden "De stad ligt
 *                 {ligging}", en een sjabloon geldt voor ALLE 230 fiches — waaronder
 *                 Sellingen (1.880 inwoners), Schiermonnikoog (936) en de eenenveertig
 *                 samengevoegde gemeenten, die geen stad zijn. Omgekeerd zou "dorp" voor
 *                 Rotterdam even onwaar zijn. Het sjabloon mag de soort dus niet KENNEN; de
 *                 fiche weet haar. nl-city-copy.test.ts houdt het woord uit de sjablonen.
 */
const SJABLONEN: Record<NlCityView, Sjablonen> = {
  // ── DE HOOFDPAGINA ───────────────────────────────────────────────────────────────────────
  // Verschijnt ALLEEN waar de plaats geen met de hand geschreven portret heeft
  // (city-desc-overrides): de aanroeper probeert eerst het portret en zakt pas daarna hierheen,
  // dus de twee kunnen niet onder elkaar hetzelfde staan zeggen. Vijfentwintig Nederlandse
  // steden hebben zo'n portret; de rest van deze tabel had in het Nederlands niets dan de
  // gegenereerde klimaatalinea.
  weather: {
    basis: [
      "{city} ligt {ligging}{provIn}. {mechaniek}. Dat kader bepaalt waar de verwachting voor morgen en voor de komende 14 dagen heen neigt – de cijfers van dit uur zeggen daar weinig over.",
      "Het weer van {city} hoort bij {streek}: de {soort} ligt {ligging}. {mechaniek}. Wie de verwachting per uur of over 14 dagen leest, leest in feite dat patroon.",
      "Wat het weer in {city} stuurt, is de ligging zelf – {ligging}{provIn}. {mechaniek}. Vandaag en morgen wisselen, dit niet.",
      "Voor {city} begint een goede verwachting bij de plek en niet bij het getal: de {soort} ligt {ligging}. {mechaniek}. Dat is wat de uurverwachting en de 14 dagen erna in hetzelfde kader zet.",
      "De verwachting voor {city} begint bij een gegeven dat niet verandert: de {soort} ligt {ligging}. {mechaniek}. Daar bewegen de cijfers van vandaag, morgen en de 14 dagen erna omheen.",
      "Of het in {city} meevalt of tegenzit, hangt vooral af van waar de lucht vandaan komt. De {soort} ligt {ligging}. {mechaniek}. Dat is wat achter de verwachting voor morgen en voor 14 dagen staat.",
    ],
    water: [
      "{city} ligt {ligging}, en {water} doet aan het weer meer dan de kaart laat zien: water warmt langzamer op dan land en koelt langzamer af, wat de uitersten aan beide kanten afvlakt. {mechaniek}.",
    ],
  },
  nowcast: {
    basis: [
      "Op de buienradar telt voor {city} minder hoeveel er valt dan waar de bui vandaan komt. De {soort} ligt {ligging}. {mechaniek}.",
      "Of het de komende uren gaat regenen in {city} hangt aan de trekrichting van de bui, niet aan de kleur op de kaart alleen. De {soort} ligt {ligging}. {mechaniek}.",
      "Buien boven {city} – en bij onweer ook hun verplaatsing – zijn pas te lezen met de ligging erbij: {ligging}. {mechaniek}.",
      "Hoeveel regen er de komende uren boven {city} valt, is minder voorspelbaar dan wanneer: de {soort} ligt {ligging}. {mechaniek}. Op de radar is dat aan de richting van de buien te zien.",
      "Een bui die {city} nadert komt vrijwel altijd uit dezelfde hoek, en dat maakt de radar beter leesbaar dan het getal eronder. De {soort} ligt {ligging}. {mechaniek}.",
      "De komende 24 uur zijn voor {city} in uren te lezen, niet in een dagtotaal: een bui van tien minuten en een hele natte middag geven hetzelfde cijfer. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  pollen: {
    basis: [
      "Hooikoorts volgt in {city} een kalender die per jaar twee tot drie weken verschuift: de berk in het voorjaar, de grassen aan het begin van de zomer. De {soort} ligt {ligging}. {mechaniek}.",
      "Pollen reizen met de wind en slaan neer met de regen, en daarom is een buiendag in {city} vaak de beste dag van de week voor wie er last van heeft. De {soort} ligt {ligging}. {mechaniek}.",
      "Berk, gras en de kruiden van de nazomer pieken in {city} niet op dezelfde data. De {soort} ligt {ligging}. {mechaniek}.",
      "Hoe zwaar een pollendag in {city} uitpakt, hangt evenzeer aan de wind als aan de bloei. De {soort} ligt {ligging}. {mechaniek}.",
      "De pollenpiek valt rond {city} elk jaar op een andere datum, want hij hangt aan de warmte van de weken ervoor. De {soort} ligt {ligging}. {mechaniek}.",
      "Droog en winderig weer brengt de pollen in {city} tot ver boven de grond; een regenbui slaat ze binnen een uur neer. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  air: {
    basis: [
      "De luchtkwaliteit in {city} wordt in de winter bepaald door fijnstof, wanneer stook en inversie elkaar versterken, en in de zomer door ozon. De {soort} ligt {ligging}. {mechaniek}.",
      "Smog boven {city} ontstaat zelden ter plaatse: fijnstof reist met de wind mee over heel Noordwest-Europa. De {soort} ligt {ligging}. {mechaniek}.",
      "Of de lucht in {city} schoon is, hangt vooral aan de wind van dat moment en pas daarna aan wat er ter plaatse zelf wordt uitgestoten. De {soort} ligt {ligging}. {mechaniek}.",
      "Fijnstof en ozon pieken in {city} in verschillende seizoenen, en de index van vandaag laat alleen de hoogste van de twee zien. De {soort} ligt {ligging}. {mechaniek}.",
      "Een slechte luchtdag in {city} begint meestal met weinig wind en een deksel van warme lucht erboven. De {soort} ligt {ligging}. {mechaniek}.",
      "De index voor {city} toont de slechtste stof van het moment en niet het gemiddelde, en daarom kan hij springen zonder dat er iets veranderde. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  uv: {
    basis: [
      "De UV-index in {city} volgt de stand van de zon en niet de temperatuur – een koele dag in mei brandt harder dan een warme middag in september. De {soort} ligt {ligging}. {mechaniek}.",
      "Zonkracht, zoals het RIVM de UV-index noemt, loopt in {city} op met de hoogte van de zon, en weerkaatsing op water of zand telt er nog bij op. De {soort} ligt {ligging}. {mechaniek}.",
      "Hoe snel de huid in {city} verbrandt, hangt aan de UV-index van dat uur en niet aan hoe warm het aanvoelt. De {soort} ligt {ligging}. {mechaniek}.",
      "De zon staat boven {city} maar een deel van het jaar hoog genoeg om snel te laten verbranden, en juist dan voelt het vaak nog fris. De {soort} ligt {ligging}. {mechaniek}.",
      "Bewolking laat meer ultraviolet door dan het aanvoelt, en dat verklaart waarom verbranden in {city} ook op een grijze dag kan. De {soort} ligt {ligging}. {mechaniek}.",
      "De UV-index in {city} is rond het middaguur het hoogst, en dat uur schuift met de zomertijd mee. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  climate: {
    basis: [
      "Het klimaat van {city} laat zich per maand lezen, niet per dag. De {soort} ligt {ligging}{provIn}. {mechaniek}.",
      "De gemiddelde temperatuur en de neerslag per maand zeggen over {city} meer dan welke losse dag ook. De {soort} ligt {ligging}. {mechaniek}.",
      "Een dag in {city} heet pas warm of nat in vergelijking met het maandgemiddelde, en niet in vergelijking met vorig jaar. De {soort} ligt {ligging}. {mechaniek}.",
      "Wie het weer van {city} wil kennen, leest de maandcijfers en niet de week: de {soort} ligt {ligging}. {mechaniek}.",
      "Twee jaren met hetzelfde jaargemiddelde kunnen in {city} totaal verschillend zijn verlopen; de maandcijfers laten dat zien. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat in {city} normaal heet, is het gemiddelde van dertig jaar, en dat gemiddelde schuift zelf ook op. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  history: {
    basis: [
      "Het weerarchief van {city} krijgt betekenis naast de langjarige gemiddelden, niet naast vorig jaar. De {soort} ligt {ligging}. {mechaniek}.",
      "Eén losse meting zegt over {city} niets – de reeks, seizoen na seizoen, laat zien of een jaar uit de toon valt. De {soort} ligt {ligging}. {mechaniek}.",
      "Het weer van gisteren in {city} is pas te duiden met de ligging erbij: {ligging}. {mechaniek}.",
      "Wat er in {city} gisteren of vorige maand viel, zegt pas iets naast de reeks van de jaren ervoor. De {soort} ligt {ligging}. {mechaniek}.",
      "Hoe uitzonderlijk een maand in {city} was, blijkt pas naast dezelfde maand van de dertig jaar ervoor. De {soort} ligt {ligging}. {mechaniek}.",
      "Een natte maand in {city} kan uit twee stortbuien bestaan of uit dertig grijze dagen, en het maandtotaal verraadt het verschil niet. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  longrange: {
    basis: [
      "Een verwachting over 14 dagen of langer beschrijft voor {city} een patroon en geen dagen. De {soort} ligt {ligging}. {mechaniek}.",
      "Verder dan een week vooruit blijft van {city} alleen het patroon leesbaar. De {soort} ligt {ligging}. {mechaniek}.",
      "Op een termijn van weken vertelt {city} zich via zijn ligging – {ligging} – en niet via een datum. {mechaniek}.",
      "Hoe verder vooruit, hoe minder {city} zich in dagen laat lezen en hoe meer in patronen. De {soort} ligt {ligging}. {mechaniek}.",
      "Op twee weken vooruit is de richting voor {city} bruikbaar en de dag dat niet. De {soort} ligt {ligging}. {mechaniek}.",
      "Hoe verder de verwachting voor {city} reikt, hoe meer zij over het seizoen zegt en hoe minder over de dag. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  besttime: {
    basis: [
      "De beste tijd voor een bezoek aan {city} hangt af van wat je er wilt doen, en pas daarna van de temperatuur. De {soort} ligt {ligging}. {mechaniek}.",
      "Wanneer {city} zich op zijn best laat zien, is af te lezen aan zon, wind en neerslag per maand samen. De {soort} ligt {ligging}. {mechaniek}.",
      "Voor een reis naar {city} weegt het seizoenspatroon zwaarder dan de verwachting van deze week. De {soort} ligt {ligging}. {mechaniek}.",
      "Welke maand voor {city} de beste is, hangt eerder aan wind en neerslag dan aan de maximumtemperatuur. De {soort} ligt {ligging}. {mechaniek}.",
      "Het drukste seizoen in {city} valt niet altijd samen met het aangenaamste. De {soort} ligt {ligging}. {mechaniek}.",
      "Voor {city} verschilt het beste moment per bedoeling: wandelen vraagt iets anders dan terrasweer. De {soort} ligt {ligging}. {mechaniek}.",
    ],
    water: [
      "Wie naar {city} gaat voor {water}, moet weten dat water de lucht met een maand of twee achterloopt: het is op zijn koudst laat in de winter en op zijn warmst laat in de zomer. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  heat: {
    basis: [
      "Hitte wordt in {city} niet door de thermometer alleen bepaald: luchtvochtigheid en wind maken samen de gevoelstemperatuur. De {soort} ligt {ligging}. {mechaniek}.",
      "Een tropennacht – waarin het niet onder de twintig graden komt – is in {city} zwaarder te verdragen dan de middag ervoor. De {soort} ligt {ligging}. {mechaniek}.",
      "Of een warme dag in {city} ook benauwd is, hangt aan het vocht in de lucht en niet aan het getal op de meter. De {soort} ligt {ligging}. {mechaniek}.",
      "Twee dagen van dezelfde temperatuur voelen in {city} verschillend aan, en het verschil zit in vocht en wind. De {soort} ligt {ligging}. {mechaniek}.",
      "De nacht beslist in {city} hoe zwaar een hittegolf valt, want zonder afkoeling stapelt de warmte zich op. De {soort} ligt {ligging}. {mechaniek}.",
      "Schaduw en wind doen in {city} meer tegen de hitte dan een paar graden minder op de meter. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  fire: {
    basis: [
      "Natuurbrandgevaar rond {city} loopt op na een reeks droge dagen met wind, niet na één warme middag. De {soort} ligt {ligging}. {mechaniek}.",
      "Droogte bouwt zich rond {city} over weken op en verdwijnt niet met één bui. De {soort} ligt {ligging}. {mechaniek}.",
      "Of de begroeiing rond {city} droog genoeg is om te branden, hangt aan de neerslag van de weken ervoor. De {soort} ligt {ligging}. {mechaniek}.",
      "Het brandgevaar rond {city} volgt de droogte van weken en niet de warmte van vandaag. De {soort} ligt {ligging}. {mechaniek}.",
      "Een enkele bui blust de droogte rond {city} niet: de bovenlaag wordt nat, de laag eronder blijft kurkdroog. De {soort} ligt {ligging}. {mechaniek}.",
      "Wind maakt een natuurbrand rond {city} gevaarlijker dan warmte dat doet, omdat hij het vuur verplaatst. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  mountain: {
    basis: [
      "Het hoogteprofiel boven {city} verandert sneller dan het weer op de grond: wind en temperatuur op hoogte lopen vaak uiteen met wat beneden te voelen is. De {soort} ligt {ligging}. {mechaniek}.",
      "Boven {city} zakt de nulgradengrens in de winter geregeld tot onder het wolkendek, en dat beslist of neerslag als regen of als natte sneeuw valt. De {soort} ligt {ligging}. {mechaniek}.",
      "De wind op hoogte boven {city} staat vaak anders dan de wind op straat, in richting zowel als in kracht. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat er een paar honderd meter boven {city} gebeurt, bepaalt vaak wat er op straat uit de lucht komt. De {soort} ligt {ligging}. {mechaniek}.",
      "De lucht boven {city} is in lagen opgebouwd, en die lagen bewegen niet met dezelfde snelheid of in dezelfde richting. De {soort} ligt {ligging}. {mechaniek}.",
      "Of neerslag {city} als regen of als natte sneeuw bereikt, wordt een paar honderd meter hoger beslist. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  solar: {
    basis: [
      "De opbrengst van zonnepanelen in {city} hangt minder aan de temperatuur dan aan het aantal uren dat de zon werkelijk schijnt. De {soort} ligt {ligging}. {mechaniek}.",
      "Zonuren zijn in {city} ongelijk over het jaar verdeeld, en de bewolking beslist daarin meer dan de stand van de zon. De {soort} ligt {ligging}. {mechaniek}.",
      "Een koude heldere dag levert in {city} meer zonnestroom op dan een warme grijze. De {soort} ligt {ligging}. {mechaniek}.",
      "Een paneel in {city} telt uren zon en geen graden, en die twee lopen door het jaar heen uiteen. De {soort} ligt {ligging}. {mechaniek}.",
      "Een paneel levert in {city} het meest op een heldere dag in het voorjaar, niet op de warmste dag van het jaar. De {soort} ligt {ligging}. {mechaniek}.",
      "Een dun wolkendek halveert de opbrengst in {city} nog niet; een dichte laag wel. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  wind: {
    basis: [
      "Wind wordt in Nederland in windkracht gelezen, op de schaal van Beaufort, en in {city} is dat het getal dat een dag maakt of breekt. De {soort} ligt {ligging}. {mechaniek}.",
      "De windkracht in {city} zegt meer over hoe een dag aanvoelt dan de temperatuur: twee Beaufort verschil scheelt graden in de gevoelstemperatuur. De {soort} ligt {ligging}. {mechaniek}.",
      "Hoe hard het waait in {city} hangt vooral aan wat er tussen de plaats en de zee staat. De {soort} ligt {ligging}. {mechaniek}.",
      "Windkracht 5 voelt in {city} anders aan naargelang de richting, want niet elke richting heeft dezelfde aanloop. De {soort} ligt {ligging}. {mechaniek}.",
      "De windrichting zegt in {city} meer dan de windsnelheid, want zij bepaalt welke lucht er wordt aangevoerd. De {soort} ligt {ligging}. {mechaniek}.",
      "Windstoten liggen in {city} geregeld de helft hoger dan de gemiddelde windsnelheid, en zij richten de schade aan. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  farming: {
    basis: [
      "Voor het land rond {city} telt de bodemtemperatuur zwaarder dan de luchttemperatuur, en nachtvorst aan de grond komt eerder dan het weerbericht doet vermoeden. De {soort} ligt {ligging}. {mechaniek}.",
      "Het groeiseizoen rond {city} begint wanneer de bodem opwarmt, niet wanneer de lucht dat doet. De {soort} ligt {ligging}. {mechaniek}.",
      "Of er rond {city} het land op gegaan kan worden, hangt aan het vocht in de bovenste laag grond. De {soort} ligt {ligging}. {mechaniek}.",
      "Het werkbare venster op het land rond {city} wordt eerder door bodemvocht dan door regenkans bepaald. De {soort} ligt {ligging}. {mechaniek}.",
      "Het groeiseizoen rond {city} wordt aan beide kanten begrensd door nachtvorst, niet door de zomerwarmte ertussen. De {soort} ligt {ligging}. {mechaniek}.",
      "Na een natte week is de grond rond {city} eerder te drassig om op te rijden dan te nat om te groeien. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  soaring: {
    basis: [
      "Thermiek boven {city} ontstaat waar de zon de grond ongelijk opwarmt, en dat is zelden waar de kaart het doet vermoeden. De {soort} ligt {ligging}. {mechaniek}.",
      "De wolkenbasis boven {city} beslist hoe hoog een vlucht kan gaan, en zij staat los van de temperatuur op de grond. De {soort} ligt {ligging}. {mechaniek}.",
      "Een goede thermiekdag rond {city} heeft zon, weinig wind en droge lucht tegelijk nodig. De {soort} ligt {ligging}. {mechaniek}.",
      "Of er boven {city} te stijgen valt, beslissen zon en luchtvochtigheid samen en niet de temperatuur alleen. De {soort} ligt {ligging}. {mechaniek}.",
      "De hoogte die boven {city} haalbaar is, hangt aan het verschil tussen grond en hoogte en niet aan de temperatuur alleen. De {soort} ligt {ligging}. {mechaniek}.",
      "Een blauwe dag zonder stapelwolken boven {city} kan uitstekende thermiek hebben, alleen is zij dan niet te zien. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  confidence: {
    basis: [
      "Hoe betrouwbaar de verwachting voor {city} is, verschilt per dag en per seizoen. De {soort} ligt {ligging}. {mechaniek}.",
      "Modellen zijn het over {city} niet altijd eens, en juist die onenigheid is informatie. De {soort} ligt {ligging}. {mechaniek}.",
      "Een verwachting voor {city} wordt onzekerder naarmate de dag verder weg ligt – maar niet voor elk weertype even snel. De {soort} ligt {ligging}. {mechaniek}.",
      "Dezelfde verwachting voor {city} is in de winter op andere punten onzeker dan in de zomer. De {soort} ligt {ligging}. {mechaniek}.",
      "Een stabiel hogedrukgebied boven {city} is dagen vooruit te zien; een zomerse bui pas uren van tevoren. De {soort} ligt {ligging}. {mechaniek}.",
      "Twee modellen die het over {city} oneens zijn, zeggen samen meer dan één model dat stellig is. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  flood: {
    basis: [
      "Wateroverlast in {city} ontstaat vaker door een korte, hevige bui op straat dan door een hoge rivierstand. De {soort} ligt {ligging}. {mechaniek}.",
      "Of {city} natte voeten krijgt, hangt aan twee dingen tegelijk: wat er valt en wat er weg kan. De {soort} ligt {ligging}. {mechaniek}.",
      "De kans op wateroverlast rond {city} is het grootst wanneer een zomerse onweersbui op verzadigde grond valt. De {soort} ligt {ligging}. {mechaniek}.",
      "Of regen in {city} overlast geeft, hangt aan hoe snel hij valt en niet aan hoeveel er in totaal komt. De {soort} ligt {ligging}. {mechaniek}.",
      "Rioolstelsels zijn op een normale bui berekend en niet op de hoosbui, en dat is in {city} het hele verschil. De {soort} ligt {ligging}. {mechaniek}.",
      "Een bui die in een half uur valt geeft rond {city} meer overlast dan dezelfde hoeveelheid in een hele dag. De {soort} ligt {ligging}. {mechaniek}.",
    ],
    water: [
      "De waterstand van {water} reageert bij {city} niet op de regen van vandaag maar op die van het hele stroomgebied, dagen eerder. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  outdoor: {
    basis: [
      "Voor een tocht rond {city} telt het verloop van de uren, niet het gemiddelde van de dag. De {soort} ligt {ligging}. {mechaniek}.",
      "Een droog venster rond {city} is beter te plannen op de uurverwachting dan op de dagverwachting. De {soort} ligt {ligging}. {mechaniek}.",
      "Wandelen, fietsen of hardlopen rond {city} gaat het best in het dal van de hitte of van de regen, afhankelijk van het seizoen. De {soort} ligt {ligging}. {mechaniek}.",
      "Buiten zijn rond {city} vraagt om de uurverwachting: een dag met 40 procent regenkans kan grotendeels droog zijn. De {soort} ligt {ligging}. {mechaniek}.",
      "Tussen twee buien zit rond {city} vaker een bruikbaar gat dan de dagverwachting laat vermoeden. De {soort} ligt {ligging}. {mechaniek}.",
      "Wind en gevoelstemperatuur bepalen rond {city} of buiten zijn aangenaam is, vaker dan de regenkans dat doet. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  surf: {
    basis: [
      "Golven voor de kust bij {city} worden niet hier gemaakt maar op de Noordzee, en de deining die aankomt is dagen eerder op gang gebracht. De {soort} ligt {ligging}. {mechaniek}.",
      "Of het water bij {city} te berijden is, beslist de wind van de voorgaande uren meer dan die van dit moment. De {soort} ligt {ligging}. {mechaniek}.",
      "Aflandige wind maakt de golven bij {city} schoner en zeewind maakt ze rommelig, bij precies dezelfde hoogte. De {soort} ligt {ligging}. {mechaniek}.",
      "Het getij verschuift elke dag bijna een uur, zodat het beste moment voor {city} nooit twee dagen achtereen hetzelfde is. De {soort} ligt {ligging}. {mechaniek}.",
      "De Noordzee is ondiep, en daardoor bouwt zij sneller golven op dan een oceaan maar laat ze ook sneller weer wegzakken. Bij {city} is dat aan de kort opeenvolgende sets te merken. De {soort} ligt {ligging}. {mechaniek}.",
      "Watertemperatuur beslist bij {city} langer over het seizoen dan de golfhoogte: het water is pas laat in de zomer op zijn warmst en in februari op zijn koudst. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  climatefuture: {
    basis: [
      "Wat het klimaat van {city} de komende decennia doet, is geen verwachting voor een dag maar een richting over jaren. De {soort} ligt {ligging}. {mechaniek}.",
      "De modellen voor {city} verschillen onderling meer over het tempo dan over de richting. De {soort} ligt {ligging}. {mechaniek}.",
      "Een scenario voor {city} beschrijft wat er gebeurt als de uitstoot een bepaald pad volgt, en niet wat er zeker gebeurt. De {soort} ligt {ligging}. {mechaniek}.",
      "Het klimaat van {city} verschuift niet gelijkmatig over het jaar: de winters veranderen sneller dan de zomers. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat hier staat gaat over dertigjarige gemiddelden rond {city} en niet over het weer van een seizoen. De {soort} ligt {ligging}. {mechaniek}.",
      "De ligging van {city} verandert niet mee, en juist daarom blijft zij de beste sleutel om een projectie te lezen: {ligging}. {mechaniek}.",
    ],
  },
  climatetemp: {
    basis: [
      "De opwarming rond {city} valt in de winter sterker uit dan in de zomer, en dat verschuift vooral het aantal vorstdagen. De {soort} ligt {ligging}. {mechaniek}.",
      "Een gemiddelde die een graad opschuift, verplaatst bij {city} de uitersten verder dan dat ene cijfer doet vermoeden. De {soort} ligt {ligging}. {mechaniek}.",
      "De nachten worden rond {city} sneller zachter dan de dagen warmer, en dat is in de cijfers eerder te zien dan op straat. De {soort} ligt {ligging}. {mechaniek}.",
      "Niet elke maand schuift rond {city} even hard op; het jaargemiddelde verbergt dat. De {soort} ligt {ligging}. {mechaniek}.",
      "Het groeiseizoen rond {city} begint eerder en eindigt later dan een generatie geleden, en dat telt voor de landbouw zwaarder dan een warme zomerdag. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat de temperatuur bij {city} doet, hangt ook af van wat eronder ligt: water, veen en zand reageren alle drie anders. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  climateheat: {
    basis: [
      "Hitte wordt rond {city} niet door de middag maar door de nacht gevaarlijk: zonder afkoeling stapelt de warmte zich over dagen op. De {soort} ligt {ligging}. {mechaniek}.",
      "Het aantal warme dagen rond {city} groeit sneller dan de gemiddelde temperatuur, omdat de staart van de verdeling het eerst opschuift. De {soort} ligt {ligging}. {mechaniek}.",
      "Steen en asfalt houden in {city} warmte vast die het omliggende land allang kwijt is, en dat verschil groeit met elke hittegolf. De {soort} ligt {ligging}. {mechaniek}.",
      "Luchtvochtigheid beslist rond {city} of een warme dag draaglijk is, en in een laaggelegen land is zij zelden laag. De {soort} ligt {ligging}. {mechaniek}.",
      "Een tropennacht is rond {city} een beter alarm dan een recordmiddag, want zij meet wat het lichaam niet kan uitrusten. De {soort} ligt {ligging}. {mechaniek}.",
      "Schaduw en wind doen rond {city} meer tegen hitte dan een paar graden minder op de meter. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  climaterain: {
    basis: [
      "Niet de jaarsom verandert rond {city} het meest, maar de verdeling: meer in één keer, en langere droge perioden ertussen. De {soort} ligt {ligging}. {mechaniek}.",
      "Een rioolstelsel rond {city} is op een normale bui ontworpen, en juist de hoosbui groeit het hardst. De {soort} ligt {ligging}. {mechaniek}.",
      "Warmere lucht houdt meer vocht vast, en dat maakt de zware buien rond {city} zwaarder zonder dat het vaker regent. De {soort} ligt {ligging}. {mechaniek}.",
      "Droogte en wateroverlast nemen rond {city} tegelijk toe, en dat klinkt tegenstrijdig tot je naar de verdeling over het jaar kijkt. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat er rond {city} valt telt minder dan wat de bodem eronder kan opnemen. De {soort} ligt {ligging}. {mechaniek}.",
      "Een natte winter en een droge zomer schuiven rond {city} verder uit elkaar, en de grondwaterstand volgt die beweging met maanden vertraging. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
  climaterisk: {
    basis: [
      "Klimaatrisico draait rond {city} minder om een graad meer dan om wat die graad met het water doet. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat het klimaat rond {city} riskant maakt, is de samenloop: een zware bui op verzadigde grond, of droogte en hitte in dezelfde week. De {soort} ligt {ligging}. {mechaniek}.",
      "Een risico is geen verwachting maar een kans per jaar, en rond {city} verschuiven die kansen sneller dan de gemiddelden. De {soort} ligt {ligging}. {mechaniek}.",
      "Waar het water vandaan kan komen, bepaalt rond {city} meer dan hoeveel er valt: van boven, van de rivier of van zee. De {soort} ligt {ligging}. {mechaniek}.",
      "Het risico rond {city} hangt aan de bodem eronder net zozeer als aan het weer erboven. De {soort} ligt {ligging}. {mechaniek}.",
      "Wat in een normaal jaar rond {city} niets doet, telt in het uitzonderlijke jaar dubbel – en juist die jaren worden gewoner. De {soort} ligt {ligging}. {mechaniek}.",
    ],
  },
};

/**
 * Een keuze uit `n` mogelijkheden, gelijkmatig verdeeld over de zaden.
 *
 * ── WAAROM NIET GEWOON `stableHash(zaad) % n` ──────────────────────────────────────────────
 *
 * Omdat dat voor kleine `n` niet werkt, en dat is gemeten en niet beredeneerd. De eerste versie
 * van deze laag deed het zo, en de tweelingsonde vond dat Groningen en Leeuwarden op
 * VEERTIEN van de negentien weergaven hetzelfde sjabloonskelet trokken — verwacht waren er
 * ruim zes.
 *
 * De oorzaak zit in stable-hash zelf: die rekent `h = h * 31 + tekencode`, en 31 is ≡ 1
 * (mod 3). Daardoor is `stableHash(s) % 3` in de praktijk niets anders dan de SOM van de
 * tekencodes modulo 3. Twee zaden waarvan de tekensommen een veelvoud van drie schelen, vallen
 * dan bij ELKE weergave op dezelfde keuze, want de weergave telt bij allebei hetzelfde op.
 * Het zijn geen twee onafhankelijke trekkingen maar één trekking, tweemaal opgeschreven.
 *
 * stable-hash blijft ongemoeid: hij wordt op een stuk of tien plekken gelezen, en hem wijzigen
 * zou op al die pagina's een andere variant kiezen — een grote, met deze campagne onverwante
 * verschuiving. In plaats daarvan krijgt de waarde hier een afrondende menging (de
 * lowbias32-finalizer), die de hoge bits in de lage mengt. Daarna hangt de uitkomst niet meer
 * aan één restklasse.
 *
 * `Math.imul` en niet `*`: een gewone vermenigvuldiging van twee 32-bitgetallen loopt in
 * JavaScript over de 53 bits van een double en verliest juist de lage bits die hier het werk
 * doen.
 */
export function keuze(zaad: string, n: number): number {
  let h = stableHash(zaad);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d) >>> 0;
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b) >>> 0;
  // `>>> 0` NA de laatste XOR, niet ervoor: een XOR levert in JavaScript een getal MET teken op,
  // en een negatieve modulo maakt van "kies een variant" een index buiten de rij — precies
  // waar de kop van stable-hash.ts voor waarschuwt. De eerste versie hiervan liet die regel weg
  // en viel meteen om met "Cannot read properties of undefined".
  h ^= h >>> 16;
  return (h >>> 0) % n;
}

/**
 * ", in Zuid-Holland" — of niets, waar de plaats net zo heet als haar provincie.
 *
 * NEDERLAND HEEFT TWEE VAN DIE GEVALLEN, en allebei staan ze in deze tabel: Utrecht en
 * Groningen zijn een stad én een provincie. Zonder deze regel rendert de hoofdpagina
 * "Utrecht ligt waar de Kromme Rijn zich splitst, met de hoge zandrug van de Heuvelrug in de
 * rug, in Utrecht" — een zin die zichzelf in de staart bijt.
 *
 * Exact dezelfde fout als aan Duitse kant, waar "{name} liegt in {land}" voor de drie
 * stadstaten "Hamburg liegt in Hamburg" opleverde. Daar is de regel: een plaats en haar
 * bestuurslaag nooit gelijkstellen. Hier is de maatregel dat de hele bijzin verdwijnt in
 * plaats van hem te laten staan — een lezer die "Utrecht" ziet, weet al in welke provincie
 * hij is.
 *
 * Het leesteken hoort BIJ de gleuf en niet in het sjabloon: stond de komma in het sjabloon,
 * dan bleef zij achter als de provincie wegvalt, en "Utrecht ligt ...,." is erger dan de
 * herhaling.
 */
function provIn(prov: string, city: string): string {
  // Zonder hoofdletters vergeleken. De naam komt uit de plaatsendatabase en de provincie uit
  // deze tabel; dat zijn twee bronnen, en een regel die alleen bij exact gelijke schrijfwijze
  // werkt, werkt op den duur niet. Gemeten in een eigen proef: met een hoofdlettergevoelige
  // vergelijking liet "utrecht" de bijzin gewoon staan.
  return prov.toLowerCase() === city.toLowerCase() ? "" : `, in ${prov}`;
}

/** Dezelfde keuze, met een naam die buiten dit bestand leesbaar is. De strandlaag
 *  (nl-beach-copy) heeft hem nodig en moet NIET zijn eigen hash gaan schrijven — de
 *  ontaarding bij kleine moduli is een eigenschap van stableHash en geldt daar net zo. */
export const keuzeUitHash = keuze;

/** Vult de gleuven. Bewust geen algemene sjabloonmachine: deze laag kent precies zes gleuven,
 *  en een onbekende gleuf hoort een fout te zijn en geen lege plek. */
function vul(t: string, v: Readonly<Record<string, string | undefined>>): string {
  return t.replace(/\{(\w+)\}/g, (hele, naam: string) => {
    const w = v[naam];
    return w === undefined ? hele : w;
  });
}

/**
 * De Nederlandse alinea van een Nederlandse plaats voor één weergave, of undefined.
 *
 * Vier controles in deze volgorde — taal, land, verborgen naamgenoot, fiche — en bij de minste
 * die ontbreekt rendert de aanroeper zoals eerst.
 */
export function nlCityCopy(view: NlCityView, lang: string, place: NlPlaatsRef): string | undefined {
  if (!isNlPagina(lang, place.countryCode)) return undefined;
  const f = nlStadFeiten(place);
  if (!f) return undefined;
  return (
    nlSjabloon(view, localizedCity(place.name, "nl", place.countryCode), f, `${place.slug ?? place.name}|${view}`) ??
    undefined
  );
}

/** Het kale renderen, zonder de poort — voor de bewaker, die de hele tabel moet doorlopen. */
export function nlSjabloon(view: NlCityView, city: string, f: NlStadFeiten, zaad: string): string | null {
  const pool = SJABLONEN[view];
  if (!pool) return null;
  // SURF SCHRIJFT ALLEEN AAN DE KUST. De pagina zelf verschijnt al alleen waar er
  // zeegegevens zijn, maar dat is een vraag over het modelrooster die hier niet te
  // beantwoorden is. Een zin over golven onder een plaats in Twente zou onzin zijn, en
  // een sjabloon kan het verschil niet zien — de fiche wel.
  if (view === "surf" && f.streek !== "kust" && f.streek !== "wadden") return null;
  const alle = f.water ? [...pool.basis, ...(pool.water ?? [])] : [...pool.basis];
  // Dezelfde reden als bij keuze(): de pariteit van een ruwe stableHash is de pariteit van de
  // tekensom, en twee plaatsen met dezelfde pariteit zouden op ELKE weergave dezelfde
  // streekzin trekken. De menging maakt er een echte trekking van.
  const rang = NL_CITY_VIEWS.indexOf(view) + keuze(f.ligging, 4);
  // Gehasht op de slug ÉN de weergave: twee buursteden openen op dezelfde weergave zelden
  // gelijk, en dezelfde stad opent van weergave tot weergave noodzakelijk anders — anders
  // herleest wie van de buienradar naar de pollen doorklikt dezelfde zin.
  return vul(alle[keuze(zaad, alle.length)], {
    city,
    provIn: provIn(f.prov, city),
    streek: STREEK_NAAM[f.streek],
    ligging: f.ligging,
    water: f.water,
    // Afwezig veld = "plaats", en dat klopt voor een stad, een dorp en een gemeente die naar
    // haar hoofdplaats heet. Alleen de samengevoegde gemeenten dragen het veld. Zie de kop
    // van dit bestand voor wat deze gleuf heeft gekost om te vinden.
    soort: f.soort ?? "plaats",
    // ELKE weergave draagt een zin die ALLEEN voor deze plaats geldt, en de afwisseling hangt
    // aan de RANG VAN DE WEERGAVE, niet aan een hash. Dezelfde plaats verschijnt op negentien
    // weergaven: met een hash trok Straatsburg in de Franse laag nog altijd vier van de vijf
    // keer dezelfde zin van honderdvijftig tekens. Bij de rang liggen twee naburige weergaven
    // gegarandeerd uit elkaar, en de plaats bepaalt alleen nog waar de reeks begint.
    //
    // DE STREEKZIN STAAT HIER NIET MEER, en dat is gemeten. Eerste versie, alleen de twee
    // streektabellen: piek 54,8 % gedeelde zes-woord-reeksen (Groningen ~ Leeuwarden, beide
    // zeeklei). Met `eigen` op de helft van de weergaven: 41,6 %. De streekzin is per landschap
    // woordelijk gelijk, en met één klimaat en zeven streken is dat de regel en niet de
    // uitzondering — de helft van negentien weergaven is domweg te veel om te delen. Met twee
    // eigen zinnen is wat twee steden nog delen alleen het sjabloonskelet.
    //
    // De streekzinnen blijven in gebruik waar zij niet met een buurstad botsen: in het portret
    // van de hoofdpagina en in het antwoord op de windvraag.
    mechaniek: rang % 2 === 0 ? f.eigen : f.eigen2,
  });
}

/**
 * De alinea van de HOOFDPAGINA, als portret — of undefined.
 *
 * Alleen voor plaatsen ZONDER met de hand geschreven portret: de aanroeper schrijft
 * `cityDescOverride(…) ?? nlCityProfile(…)` en nooit andersom, precies zoals de Duitse en
 * Franse laag het doen. Vijfentwintig Nederlandse steden hebben al een portret.
 *
 * DE EERSTE WOORDGROEP DRAAGT DE NAAM, en dat is geen stijlkeuze maar een snippetregel.
 * `composeMetaDesc` zet dit vooraan en snijdt bij de eerste zinsgrens; in het Duits kwam
 * daardoor in 43 van de 124 snippets de stadsnaam helemaal niet voor, omdat het Duits graag
 * een plaatsbepaling vooropzet. "{city} ligt {ligging}" begint met de naam en kan die dus niet
 * kwijtraken.
 */
export function nlCityProfile(lang: string, place: NlPlaatsRef): string | undefined {
  if (!isNlPagina(lang, place.countryCode)) return undefined;
  const f = nlStadFeiten(place);
  if (!f) return undefined;
  const naam = localizedCity(place.name, "nl", place.countryCode);
  // `eigen` ÉN een streekzin, niet één van de twee. Een weergave draagt er altijd precies één,
  // dus deelt zij met dit portret hoogstens de helft — nooit het geheel. Dat is dezelfde regel
  // die aan Duitse kant beide prägungszinnen in het portret zette: met maar één zou dit een
  // echte deelverzameling zijn van precies die weergave die dezelfde zin trok, en dan staan er
  // twee pagina's van dezelfde stad met gelijke tekst.
  return `${naam} ligt ${f.ligging}${provIn(f.prov, naam)}. ${f.eigen}. ${STREEK_MECHANIEK[f.streek]}.`;
}

/**
 * De <title> van de weerpagina van een Nederlandse plaats in het Nederlands – of undefined.
 *
 * ── DE BEVINDING, aan de productie gemeten (06.10.2026) ───────────────────────────────────
 *
 * De gedeelde Nederlandse sjabloon luidt "Weer {c} – vandaag, per uur en 16-daagse
 * verwachting". Daar zijn twee dingen mis mee, en het tweede is erger dan het eerste:
 *
 *   1. "16-daagse" is geen Nederlandse zoekformule. `weer 16 dagen` scoort op Trends NL 0,0,
 *      en "16 dagen" komt in geen van de 199 aanvullijsten voor. Het is de Duitse gewoonte
 *      ("16-Tage"), onvertaald overgenomen — exact dezelfde fout die de Franse campagne vond.
 *   2. HIJ PAST BIJ GEEN ENKELE STAD. Het budget voor de romp is 49 eenheden (TITLE_BUDGET 62
 *      min TITLE_SUFFIX_WIDTH 13). Gemeten over de 56 Nederlandse steden boven de 50.000:
 *      0 van de 56 passen. Bij elke stad kapt clampTitle de staart af — en in die staart stond
 *      het hele verwachtingsvenster. Het verkeerde woord bereikte de zoekresultaten dus nooit.
 *
 * NIEUW: "Weer {city} 14 dagen – vandaag en morgen". Drie beslissingen, alle drie gemeten:
 *
 *   • "Weer {stad}" voorop, omdat alle vier de Nederlandse marktleiders daarmee openen
 *     (Weerplaza, weer.nl, Weeronline, Buienradar).
 *   • "14 dagen" staat VÓÓR het scheidingsteken, waar clampTitle niet bij kan. Dat is de les
 *     van de Duitse campagne in omgekeerde richting: daar hield de kap "stündlich" vast en gooide
 *     "16-Tage" weg. Hier is "14 dagen" het sterkste teken van de taal (plaats één in 186 van
 *     de 199 lijsten), dus het hoort in de kop en niet in de staart.
 *   • "vandaag en morgen" is de staart, want die mag een lange naam verliezen. Gemeten:
 *     53 van de 56 passen volledig, en de drie die niet passen – 's-Hertogenbosch, Alphen aan
 *     den Rijn, Capelle aan den IJssel – houden "Weer {stad} 14 dagen". Geen enkele stad
 *     verliest het verwachtingsvenster.
 *
 * GEEN PROVINCIE IN DE TITEL, en dat is de gemeten uitzondering op het Franse en Duitse
 * patroon: geen van de vier Nederlandse concurrenten noemt haar. Zie nl-city-facts.
 *
 * WAAROM NIET IN DE GEDEELDE SJABLOON: die dient ook /nl/weather/france/paris. Haar wijzigen
 * zou Nederlandse pagina's van BUITENLANDSE steden wijzigen, buiten wat deze campagne raakt.
 *
 * De aanroeper geeft het resultaat ongewijzigd door aan `clampTitle`; hier wordt niets gekapt.
 */
export function nlCityTitle(label: string, lang: string, place: NlPlaatsRef): string | undefined {
  if (!isNlPagina(lang, place.countryCode)) return undefined;
  return `Weer ${label} 14 dagen – vandaag en morgen`;
}

/**
 * De twee vragen die de Nederlandse zoekopdracht zelf stelt, beantwoord — en een lege lijst
 * overal elders.
 *
 * GEMETEN AAN DE AANVULLING, niet aan het "Mensen zoeken ook naar"-blok: google.nl zet een
 * toestemmingsmuur die een "Alles afwijzen" niet overleeft, dus het blok was hier niet
 * leesbaar. Wat wél gemeten is, is wat mensen TYPEN, en dat is voor deze twee vragen
 * eenduidig:
 *
 *   windkracht <stad>      vandaag · morgen · per uur · gisteren · "welke windkracht"
 *   watertemperatuur <stad> noemt het water bij NAAM — het Rijnkanaal, de Nieuwe Meer, het IJ
 *                          en de Amstel bij Amsterdam, de Vecht en de singel bij Utrecht,
 *                          de Maas bij Maastricht
 *
 * De windvraag staat er bij ELKE plaats, want windkracht is in Nederland overal de maat
 * (Trends-gemiddelde 16,1, met `beaufort` op 10,5). De watervraag alleen waar de fiche een
 * water draagt — geen water, geen vraag.
 *
 * GEEN CIJFERS IN DE ANTWOORDEN. Deze pagina's worden gecachet en door robots op
 * onvoorspelbare momenten gelezen; een antwoord met een temperatuur erin zou bij de helft van
 * de bezoeken onwaar zijn. Beide antwoorden leggen daarom het MECHANISME uit, en dat verandert
 * van de ene crawl op de andere niet.
 *
 * EN BEIDE DRAGEN DE `ligging`. Zonder haar gaven veertien Franse gemeenten een woordelijk
 * gelijk antwoord, omdat een regionale wind per definitie nooit twee gemeenten onderscheidt.
 * In Nederland geldt hetzelfde nog sterker: er is één klimaat en er zijn zeven streken.
 */
export function nlCityFaq(
  lang: string,
  place: NlPlaatsRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!isNlPagina(lang, place.countryCode)) return [];
  const f = nlStadFeiten(place);
  if (!f) return [];
  const naam = cityLoc ?? localizedCity(place.name, "nl", place.countryCode);

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Hoeveel windkracht staat er meestal in ${naam}?`,
      a: `Nederland leest wind in windkracht, op de schaal van Beaufort, en wat een plaats daarin krijgt hangt vooral aan wat er tussen haar en de zee staat. ${naam} ligt ${f.ligging}${provIn(f.prov, naam)}, en hoort daarmee bij ${STREEK_NAAM[f.streek]}. ${STREEK_MECHANIEK_2[f.streek]}. Twee Beaufort verschil scheelt in de gevoelstemperatuur meer dan twee graden op de meter.`,
    },
  ];
  if (f.water) {
    faq.push({
      q: `Hoe warm is het water bij ${naam}?`,
      a: `Water loopt op de lucht achter, met één tot twee maanden: het is op zijn koudst aan het eind van de winter, ruim na de koudste nachten, en op zijn warmst aan het eind van de zomer, lang na de langste dag. Daarom is ${f.water} bij ${naam} in september vaak aangenamer dan in juni, hoe zonnig die junidag ook was. ${naam} ligt ${f.ligging}. Een stevige landwind koelt het oppervlaktewater daarbij in één dag een paar graden af, doordat hij dieper water langs de kant omhoog haalt.`,
    });
  }
  return faq;
}

/** De weergaven waarvan de Nederlandse TITEL een GEMETEN gebrek heeft. Bewust kort: de andere
 *  Nederlandse titels zijn op 06.10.2026 tegen de zoekresultaten nagelezen en kloppen —
 *  "Pollenverwachting {city}", "Bergweer {city}" en "Landbouwweer {city}" gebruiken het woord
 *  dat de Nederlandse zoekopdracht ook gebruikt. Alleen wat fout is, wordt aangeraakt.
 *
 *  ── NEGEN WEERGAVEN ZIJN MET PENSIOEN, EN DAT MOET JE WETEN VÓÓR JE OPTIMALISEERT ────────
 *  lib/seo/retired-views.ts zet buiten de index ÉN buiten de sitemap: windenergy, soaring,
 *  confidence, air-history, mountain, outdoor, faq, history, longrange. Zeven daarvan horen bij
 *  de negentien weergaven waarvoor deze module een alinea schrijft — die alinea blijft zichtbaar
 *  voor wie de pagina opent, maar de pagina wordt niet meer aan de zoekmachine aangeboden. Een
 *  geoptimaliseerde titel is daar weggegooid werk.
 *
 *  ── 09.10.2026: ZES WEERGAVEN ERBIJ, EN DE REDEN IS EEN ANDERE DAN DE EERSTE DRIE ────────
 *
 *  De eerste drie stonden hier omdat het WOORD fout was (geen "AQI", geen "ambrosia", wel
 *  "buien"). Bij deze zes is er een tweede gebrek, en dat is gemeten aan de KAP en niet aan
 *  het woordenboek: `TITLE_BUDGET` 62 min `TITLE_SUFFIX_WIDTH` 13 laat 49 eenheden voor de
 *  romp, en clampTitle snijdt op het eerste scheidingsteken waarvan de kop de plaats nog
 *  draagt. Alle zes gedeelde Nederlandse sjablonen staan daarboven, dus van alle zes ziet de
 *  SERP precies het deel ZONDER zoekwoord (met "Amsterdam" ingevuld):
 *
 *      uv          62  "UV-index in Amsterdam"            kwijt: zonbescherming, 7-daagse
 *      heatstress  64  "Hittestress Amsterdam"            kwijt: de hele staart
 *      fire        63  "Natuurbrandrisico voor Amsterdam" kwijt: gevarenindex, vooruitzicht
 *      farming     63  "Landbouwweer Amsterdam"           kwijt: bodemtemperatuur, vocht
 *      solar       51  "Zonne-energie Amsterdam"          kwijt: PV-opbrengst, instraling
 *      surf        74  "Surfcondities in Amsterdam"       kwijt: golven, deining, zeegang
 *
 *  Bij DRIE van de zes is bovendien het leidwoord zelf niet wat de markt gebruikt — zie de
 *  regels hieronder. Bij de andere drie klopt het leidwoord en is alleen de staart verkeerd
 *  bezet. De eerdere nalezing van 06.10.2026 keek naar het WOORD en zag daarom niets: dat
 *  "Landbouwweer" het goede woord is, blijft kloppen; dat de titel het afsnijdt, niet.
 *
 *  GEEN VAN DE ZES BELOOFT IETS WAT DE PAGINA NIET LAAT ZIEN. Dat is bij `fire` de enige
 *  echte verleiding: de Nederlandse zoekresultaten draaien om de "risicofase 1/2/3" van de
 *  veiligheidsregio, en die voeren wij niet — dus staat zij er niet in. */
export type NlViewTitelVue =
  | "air" | "nowcast" | "pollen"
  | "uv" | "heat" | "fire" | "farming" | "solar" | "surf" | "besttime";

const VIEW_TITELS: Record<NlViewTitelVue, string> = {
  // "AQI" IS GEEN NEDERLANDS WOORD HIERVOOR, en "pollen" hoort hier evenmin. De gedeelde
  // sjabloon luidde "Luchtkwaliteit {city} – AQI, PM2.5 & pollen".
  //
  // Gemeten 06.10.2026: de aanvullingen op "luchtkwaliteit <stad>" zijn `kaart`, `vandaag`,
  // `gemeente`, `provincie`; de zoekresultaten worden gevoerd door gemeentesites, de provincie
  // en het Longfonds. Trends: `luchtkwaliteit` 11,4 · `smog` 5,9 · `fijnstof` 4,9. "AQI" komt
  // in geen enkele Nederlandse aanvulling voor.
  //
  // "pollen" valt ook weg, en niet uit plaatsgebrek: /pollen heeft een eigen pagina met een
  // eigen titel waarin de berk en de grassen al genoemd worden. Allebei laten staan liet twee
  // pagina's van dezelfde site op dezelfde zoekopdracht meedingen — dezelfde redenering als aan
  // Franse kant.
  //
  // "vandaag" IS ER OP 09.10.2026 AF, en niet omdat het woord fout is — omdat het op GEEN
  // ENKELE pagina overleefde. Gemeten met de echte clampTitle over alle 230 plaatsnamen,
  // budget 49: het stond achter drie stoffen in een lijst van vier, dus de kap kwam er nooit
  // tot daar. Wat het kostte, was de derde stof:
  //
  //     … – fijnstof, smog en ozon vandaag   fijnstof 100 % · smog 98 % · ozon  0 % · vandaag 0 %
  //     … – fijnstof, smog en ozon          fijnstof 100 % · smog 98 % · ozon 61 % · vandaag 0 %
  //
  // Eén woord weg dat nul opleverde, en ozon komt van nul op 61 procent. "vandaag" staat nog
  // in de pollentitel, waar het vóór de kap staat en dus wel wordt uitgeleverd.
  air: "Luchtkwaliteit {city} – fijnstof, smog en ozon",
  // "buien" ONTBRAK, en dat is in het Nederlands het woord. De gedeelde sjabloon luidde
  // "Regenradar {city} – regen in de komende 2 uur".
  //
  // Het leidwoord "Regenradar" blijft staan, en dat is een afweging en geen verzuim: als
  // ZOEKOPDRACHT is "regenradar <stad>" Duits (zie de kop van dit bestand), maar als TITEL
  // voeren Weeronline en Weerplaza het allebei. Wat zij eraan toevoegen en wij niet hadden, is
  // "buien" — "Regenradar Utrecht - Actuele neerslag & buien", "Regenradar Utrecht - live buien
  // radar". `buienradar` is bovendien het grootste Nederlandse weerwoord dat er is
  // (Trends 35, boven `weer morgen` op 30) en het staat in 135 van de 199 aanvullijsten.
  //
  // "24 uur" in plaats van "2 uur": de aanvullingen op "buienradar <stad>" zijn 5 dagen,
  // 14 dagen, 24 uur, 8 uur, 3 uur. Het venster dat de Nederlander noemt is dat van de dag,
  // niet dat van twee uur — en de pagina draagt de uurlijkse regenkans voor precies die periode.
  //
  // EN "24 UUR" HAALDE DE PAGINA NOOIT. Dat is het pijnlijke aan deze meting van 09.10.2026,
  // want "24 uur" is precies het venster dat de alinea hierboven als het gemeten venster
  // aanwijst. Het stond achter "in de komende", en de kap vindt in die vier woorden geen
  // lijstgrens: hij houdt het langste prefix dat past, en dat eindigt bij "regen".
  //
  //     … – buien en regen in de komende 24 uur   buien 100 % · regen 99 % · 24 uur  0 %
  //     … – buien en regen, 24 uur                buien 100 % · regen 99 % · 24 uur 87 %
  //     … 24 uur – buien en regen                 buien 100 % · regen 91 % · 24 uur 100 %
  //
  // De derde vorm haalt 100 procent en staat er toch niet: "buienradar <stad>" is de
  // zoekopdracht, en een getal tussen het leidwoord en de streep knipt die formule in twee.
  // De komma kost drie woorden vulling en levert het venster op 87 procent van de plaatsen.
  nowcast: "Buienradar {city} – buien en regen, 24 uur",
  // "ambrosia" IS IN HET NEDERLANDS EEN ETENSWAAR. De gedeelde sjabloon luidde
  // "Pollenverwachting {city} – gras, berk & ambrosia", en de aanvulling op "ambrosia "
  // geeft: ambrosia plant, ambrosia salad, ambrosia salade. Ragweed speelt in Nederland
  // bovendien nauwelijks een rol. Het woord kostte dus plaats zonder iets op te leveren.
  //
  // Wat er wel hoort te staan, is gemeten: "pollen vandaag <stad>" draagt plaatsnamen
  // (pollen vandaag amsterdam/utrecht/groningen) en "hooikoorts" is met 21,6 op Trends het
  // lekenwoord, ruim boven "pollen" (10,9) en "pollenradar" (3,1). Het staat hier NIET
  // vooraan: "hooikoorts <stad>" trekt met een plaatsnaam artsen aan (acupunctuur, kliniek,
  // immunotherapie), dus het leidwoord blijft het weerwoord en hooikoorts volgt erachter.
  //
  // Bij de langste plaatsnaam houdt de kop "Pollen Capelle aan den IJssel vandaag" — 37 van
  // de 49 eenheden — en valt alleen de staart weg.
  pollen: "Pollen {city} vandaag – hooikoorts, berk en gras",

  // ── DE ZES VAN 09.10.2026 ────────────────────────────────────────────────────────────────

  // Het LEIDWOORD klopt al: `uv index` verslaat het officiële RIVM-woord `zonkracht` met
  // 5,4 tegen 1,1 op Trends, en "uv index <stad>" draagt rijke aanvullingen waar
  // "zonkracht <stad>" er twee heeft. Wat eraf moet is de STAART: gevraagd worden `nu`,
  // `per uur`, `morgen` en `vandaag` — niet "zonbescherming", dat geen enkele aanvulling
  // noemt. "in" valt weg omdat het een eenheid kost en niets toevoegt.
  uv: "UV-index {city} vandaag – per uur en morgen",

  // `hittestress` heeft een eigen Nederlandse markt (hittestresskaartnederland.nl, de
  // Nationale Hittestresskaart) en blijft dus leiden. Maar elk van die pagina's paart het met
  // `gevoelstemperatuur` (Trends 6,2), en Buienradars eigen pagina heet "Actuele
  // gevoelstemperatuur in Nederland". Dat woord stond achter de kap en komt nu ervoor.
  //
  // "vandaag" ERAF, 09.10.2026, en hier is de prijs van één woord het best te zien: de staart
  // is één samenstelling plus één bijwoord, dus zonder lijstgrens erin is het alles of niets.
  // "Hittestress Rotterdam – gevoelstemperatuur vandaag" is 50 tegen 49 — één eenheid — en
  // daarmee viel de hele staart weg bij 123 van de 230 plaatsen.
  //
  //     … – gevoelstemperatuur vandaag   gevoelstemperatuur 47 %
  //     … – gevoelstemperatuur           gevoelstemperatuur 96 %
  heat: "Hittestress {city} – gevoelstemperatuur",

  // `natuurbrandrisico` is het woord van de Brandweer en beheerst de zoekresultaten, dus het
  // blijft. "voor" valt weg (een eenheid, geen betekenis) en de staart wordt wat de pagina
  // ECHT toont: de droogte van weken en de wind. De "risicofase" van de veiligheidsregio
  // staat er bewust niet in — die voeren wij niet, en een titel die haar belooft, liegt.
  fire: "Natuurbrandrisico {city} – droogte en wind",

  // `landbouwweer` blijft leiden: BASF voert het in zijn eigen titel, en het is het
  // categoriewoord. Maar de GEVRAAGDE maat is `bodemtemperatuur` — KNMI ("Actuele
  // bodemtemperaturen"), Meteo Noord West en Aaltjesonline voeren haar alle drie, gebonden
  // aan `zaaien`. Zij stond achter de kap.
  farming: "Landbouwweer {city} – bodemtemperatuur en vocht",

  // HIER IS HET LEIDWOORD ZELF FOUT. "Zonne-energie", "PV-opbrengst" en "instraling" zijn
  // vaktaal; geen van de drie komt in de Nederlandse zoekresultaten voor. Elk resultaat voert
  // **`opbrengst zonnepanelen`** (Zonvoorspelling.nl, zonnepaneel-info, duurzaamthuislab), met
  // `zonnevoorspelling` als tweede vorm en `zonuren` als maat — en de pagina telt uren zon,
  // precies wat de alinea eronder ook zegt.
  // "per dag" ERAF, om dezelfde reden als bij `heat` en met dezelfde cijfers: het leidwoord is
  // met 22 eenheden het langste van de tien, dus hier is de marge het kleinst. "Opbrengst
  // zonnepanelen Rotterdam – zonuren per dag" is 50 tegen 49, en 123 van de 230 plaatsen
  // verloren daardoor óók `zonuren` — de maat zelf, het woord waarvoor de titel bestaat.
  //
  //     … – zonuren per dag   zonuren 47 %
  //     … – zonuren           zonuren 96 %
  solar: "Opbrengst zonnepanelen {city} – zonuren",

  // OOK HIER. "Surfcondities", "deining" en "zeegang" komen niet voor. De Nederlandse leiders
  // voeren `golfvoorspelling` (nl.surf-forecast.com) respectievelijk "Wind, golven, weer &
  // getijde voorspelling" (Windfinder). Drie woorden uit dat veld passen in het budget, en de
  // oude titel was met 74 eenheden de zwaarst afgesneden van alle.
  surf: "Golfvoorspelling {city} – golven, wind en getijde",

  // De zevende, en zij zat niet bij de zes omdat haar titel uit een ANDERE tabel komt
  // (best-time-locales, niet i18n-seo-pages) en daarom buiten mijn eerste meting viel:
  // "Beste reistijd voor {name} – weer maand per maand" is 51 eenheden, dus de SERP houdt
  // "Beste reistijd voor Amsterdam" over en de maand verdwijnt.
  //
  // Het leidwoord blijft: "beste reistijd" IS de Nederlandse wending. Wat eraf moet is
  // "voor" (een eenheid, geen betekenis) en de verdubbeling "maand per maand" — gemeten is
  // de weerdragende vorm `klimaat <stad> per maand` / `<stad> <maand>`, want `klimaat
  // <stad>` alleen is in het Nederlands overwegend POLITIEK.
  besttime: "Beste reistijd {city} – weer per maand",
};

/**
 * De titel van een secundaire weergave voor een Nederlandse plaats, in het Nederlands – of
 * undefined. Dezelfde poort als nlCityTitle.
 *
 * ── DE KAP ZIT HIER, EN TOT 09.10.2026 ZAT HIJ NERGENS ────────────────────────────────────
 *
 * Hier stond "de aanroeper geeft het resultaat ongewijzigd door aan zijn gebruikelijke kap".
 * De tweede helft was waar, de eerste niet: de route schrijft `nlViewTitle(…) ?? ps(…)`, en
 * alleen de `ps()`-tak loopt door `maybeClampTitle`. Deze omweg leverde de titel ongesneden
 * aan de Next-metadata. Dezelfde bewering stond woord voor woord ook in de Duitse, Italiaanse
 * en Griekse laag; de Portugese had het op 06.10.2026 gemeten en de kap naar binnen gehaald,
 * de Franse op 08.10.
 *
 * EERST METEN, DAN KORTEN, DAN KAPPEN — in die volgorde, want de kap er zomaar voor zetten
 * maakt vier van deze tien titels slechter. Gemeten op 09.10.2026 met de echte clampTitle over
 * alle 230 plaatsnamen van de tabel, budget 49, met de sjablonen zoals ze er nu staan:
 *
 *     weergave   kop (langste naam)   buiten budget   staart helemaal weg
 *     air        37                   0               0  (0 %)
 *     nowcast    33                   0               0  (0 %)
 *     pollen     37                   0               2  (1 %)
 *     uv         39                   0               0  (0 %)
 *     heat       34                   0               9  (4 %)   was 123 (53 %)
 *     fire       40                   0               2  (1 %)
 *     farming    35                   0               5  (2 %)
 *     solar      45                   0               9  (4 %)   was 123 (53 %)
 *     surf       39                   0               0  (0 %)
 *     besttime   37                   0               5  (2 %)
 *
 * De langste naam van de tabel is "Capelle aan den IJssel" (22 eenheden) en past bij alle tien
 * in de kop, dus het leidwoord — het gemeten zoekwoord — overleeft overal. Welke STAART-woorden
 * de kap haalt, staat per weergave bij het sjabloon zelf; vier ervan zijn op 09.10. gekort
 * omdat een woord op 0 of 47 procent van de plaatsen uitkwam.
 *
 * `keep` krijgt de plaatsnaam, zodat de snede nooit twee plaatsen op dezelfde titel laat
 * uitkomen.
 */
export function nlViewTitle(
  view: NlViewTitelVue,
  label: string,
  lang: string,
  place: NlPlaatsRef,
): string | undefined {
  if (!isNlPagina(lang, place.countryCode)) return undefined;
  return clampTitle(vul(VIEW_TITELS[view], { city: label }), undefined, label);
}

/** ContextView → NlCityView voor cityVerticalDescription, zodat de beschrijving in de
 *  zoekresultaten dezelfde zin is als die bovenaan de pagina staat. */
export function nlVerticalLead(view: string, lang: string, place: NlPlaatsRef): string | undefined {
  const eigen = VIEW_NAMEN[view];
  return eigen ? nlCityCopy(eigen, lang, place) : undefined;
}

/** De namen die `city-vertical-context` gebruikt, vertaald naar die van deze module.
 *
 *  DEZE ENE REGEL IS DE BELANGRIJKSTE VAN DE TABEL: city-vertical-context noemt de
 *  radarpagina `rain`, deze laag noemt haar `nowcast`. Zonder de vertaling zou uitgerekend de
 *  weergave met de grootste vraag als enige zonder voorzin blijven. Aan Duitse kant stond
 *  precies deze regel tussen "werkt" en "werkt overal behalve daar". */
const VIEW_NAMEN: Readonly<Record<string, NlCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", longrange: "longrange",
  outdoor: "outdoor",
};

/** Voor de bewaker: de ruwe sjablonen, zodat zij de BRON leest en niet alleen wat het hashen
 *  toevallig heeft aangeraakt. */
export const NL_CITY_SJABLONEN: Readonly<Record<NlCityView, Sjablonen>> = SJABLONEN;

/** De weergaven die een sjabloon hebben — voor de bewaker en voor een aanroeper die wil weten
 *  of aanhaken de moeite waard is. */
export const NL_CITY_VIEWS = Object.keys(SJABLONEN) as NlCityView[];

/** De ruwe titelsjablonen, voor de bewaker. */
export const NL_VIEW_TITELS: Readonly<Record<NlViewTitelVue, string>> = VIEW_TITELS;
