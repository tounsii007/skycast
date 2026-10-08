// ── NEDERLANDSE PLAATSEN, ALLEEN VOOR HET NEDERLANDS ───────────────────────────────────────
//
// Stabiele feiten per plaats — provincie, landschapstype, de eigen ligging, het water waar dat
// er is. Deze tabel voedt UITSLUITEND de taal `nl` en UITSLUITEND Nederland (zie NL_CC).
// Geen andere taal en geen ander land leest haar, en er wordt hier niets vertaald: dat is
// precies de opdracht van 06.10.2026 — de Nederlandse pagina's van Nederlandse plaatsen
// verbeteren, zonder de drieëndertig andere talen en zonder de Nederlandse pagina's van
// buitenlandse plaatsen aan te raken.
//
// ── WAAROM EEN APARTE LAAG EN NIET EEN REGEL EXTRA IN city-desc-overrides ──────────────────
// Het corpus met stadsportretten wordt bewaakt door city-desc-overrides.test.ts:131, dat voor
// ELKE sleutel alle vierendertig talen eist. Eén Nederlandse regel maakt die bewaker rood, en
// vierendertig talen schrijven is juist wat de opdracht uitsluit. De laag staat dus naast het
// corpus: voor `nl` + Nederland gaat zij eraan VOORAF, nergens anders vervangt zij iets.
// Zusterlagen: de-city-facts, fr-city-facts, us-city-facts. Hetzelfde huispatroon, bewust.
//
// ── DE GROTE NEGATIEVE BEVINDING: GEEN PROVINCIE IN DE TITEL ───────────────────────────────
// Gemeten op 06.10.2026 aan de vier Nederlandse marktleiders (DuckDuckGo nl-nl, "weer utrecht"):
//
//     Weer Utrecht - Vandaag - Morgen - 14 dagen | Weerplaza.nl
//     Weer Utrecht: Nu - Morgen - 14-daagse + Regenradar          (weer.nl)
//     Weer Utrecht - Meerdaagse weersverwachting Utrecht | Weeronline
//     Weersverwachting voor Utrecht | Buienradar.nl
//
// GEEN ENKELE noemt de provincie. Dat is het verschil met Frankrijk, waar alle zes de
// concurrenten het département in de titel of het kruimelpad dragen (fr-city-facts), en met
// Duitsland, waar het Bundesland die rol speelt. De Nederlandse markt sorteert zijn plaatsen
// niet via de bestuurslaag. `prov` staat daarom WEL in deze tabel — een plaats situeren hoort
// erbij en de lezer heeft er iets aan — maar nergens in een titel. Dat is geen slordigheid,
// het is de meting.
//
// ── WAT ER WEL IN STAAT, EN WAAROM GEEN KLIMAATTYPE ────────────────────────────────────────
// Frankrijk heeft zeven klimaattypen van Météo-France en Duitsland zijn landschappen; heel
// Nederland heeft ÉÉN klimaat (gematigd zeeklimaat). Een veld `klimaat` zou voor alle plaatsen
// dezelfde waarde dragen en dus niets onderscheiden — en een veld dat niets onderscheidt is
// precies wat in de Franse laag 841 woordelijk gelijke alinea's opleverde.
//
// Wat in Nederland wél per plaats verschilt en wat het weer er werkelijk anders maakt, is de
// LIGGING TEN OPZICHTE VAN ZEE EN BODEM: duin en kust tegenover hoog, droog dekzand; polder
// onder NAP tegenover het Limburgse plateau. Dat is het veld `streek`, en het is waar bij
// iedere crawl.
//
// `water` draagt alleen een water waar de plaats ER WERKELIJK AAN LIGT, met zijn lidwoord.
// Reden om het te hebben: `watertemperatuur <stad>` is in de Nederlandse aanvulling een echte,
// plaatsgebonden vraag die het water bij NAAM noemt — het Rijnkanaal en de grachten in
// Amsterdam, de Vecht en de singel in Utrecht, de Maas in Maastricht. Zoals het Franse veld
// `eau`, maar met een naam in plaats van "mer"/"lac". Met de hand ingevuld en nooit uit
// `ligging` afgeleid: een regex op "Maas" vindt de Maaskant van Oss, dat kilometers van de
// rivier ligt, en "kanaal" vindt het Wilhelminakanaal langs Tilburg.
import { slugify } from "@/lib/slug";

/** De landcode waar "Nederland" hier voor staat — en het is er precies één.
 *
 *  DE GEVAARLIJKE NEGATIEVE GEVALLEN ZIJN DE NEDERLANDSTALIGE BUREN. `lang-country.ts` rekent
 *  onder `nl` ook BE, SR, AW, CW en SX. Vlaanderen spreekt dezelfde taal en heeft deels
 *  dezelfde plaatsnamen (Bergen ligt in Noord-Holland én in Henegouwen, Hoogstraten en
 *  Oosterhout liggen aan weerszijden van de grens), maar het heeft andere provincies, een
 *  ander waarschuwingsstelsel en een andere weerdienst. Een zin over Zuid-Holland boven
 *  Antwerpen zou domweg onjuist zijn. Suriname, Aruba, Curaçao en Sint-Maarten liggen in de
 *  tropen: daar klopt geen enkele zin uit deze tabel over nachtvorst of over het voorjaar.
 *
 *  De bewaker test daarom de NEGATIEVE gevallen, niet de positieve. */
export const NL_CC: ReadonlySet<string> = new Set(["NL"]);

/** Het landschapstype dat in Nederland het weer van een plaats bepaalt. Een TYPE, geen
 *  temperatuur: het is waar bij iedere crawl en het veroudert niet. */
export type Streek =
  | "kust"            // direct achter de duinenrij, aan de Noordzee
  | "wadden"          // de Waddenkust: open, nergens luwte
  | "zeeklei"         // laag, open kleiland met zee-invloed — Zeeland, Groningen, West-Friesland
  | "polder"          // onder NAP: droogmakerij en veenweide
  | "rivierengebied"  // aan de grote rivieren en hun uiterwaarden
  | "zandgrond"       // hoger dekzand — Veluwe, Drenthe, Twente, Brabant, Achterhoek
  | "heuvelland";     // Zuid-Limburg, het enige echte reliëf van het land

export interface NlStadFeiten {
  /** De provincie, zoals de Nederlandse SERP haar schrijft. Staat in de PROZA, nooit in een
   *  titel — zie de meting in de kop van dit bestand. */
  prov: string;
  /** DE SOORT VAN HET GEGEVEN, en zij staat hier omdat een sjabloon haar niet kan zien.
   *
   *  Gevonden door de zinnen te LEZEN, niet door een bewaker: negentien sjablonen zeiden "De
   *  stad ligt {ligging}", en dat geldt voor Rotterdam maar niet voor Sellingen (1.880
   *  inwoners), Schiermonnikoog (936) of Grou (5.655). "Plaats" loste dat op — maar niet voor
   *  de eenenveertig samengevoegde GEMEENTEN: Tytsjerksteradiel is geen plaats, het is een
   *  gemeente die zich rond Burgum en Hurdegaryp legt, en "de plaats ligt rond Burgum" is
   *  daarmee dezelfde fout een maat kleiner.
   *
   *  Afwezig = "plaats", en dat klopt voor een stad, een dorp en een gemeente die naar haar
   *  hoofdplaats heet (Coevorden, Deurne, Lochem) even goed. Alleen waar de pagina over een
   *  samenstel van kernen gaat, staat hier "gemeente". De bewaker legt dat vast aan de vorm
   *  van `ligging`: begint zij met "rond ", dan MOET dit veld er staan. */
  soort?: "gemeente";
  streek: Streek;
  /** Een VOORZETSELGROEP die de plaats situeert, klaar om achter een komma te staan:
   *  "aan de monding van de Nieuwe Maas". Nooit een zin, nooit een persoonsvorm — hij wordt
   *  gezet in zinnen waarvan het onderwerp ergens anders staat.
   *
   *  VERPLICHT IN ELK SJABLOON, en dat is een structurele eis en geen stijlvoorkeur. In de
   *  Franse laag leverde de eerste versie 841 woordelijk gelijke alinea's op 3.003 op, omdat
   *  drieëndertig gemeenten departement, regio én klimaattype deelden. In Nederland is dat
   *  risico GROTER, niet kleiner: er is maar één klimaat en er zijn zeven streken, dus twee
   *  willekeurige plaatsen delen `prov` en `streek` veel vaker dan twee Franse gemeenten hun
   *  departement deelden. De eigen ligging is het enige wat ze uit elkaar houdt. */
  ligging: string;
  /** Het water waar de plaats AAN ligt, met lidwoord: "de Maas", "het IJ", "de Noordzee".
   *  Afwezig waar er geen is — de regel corrigeert, zij verzint niet. */
  water?: string;
  /** ÉÉN weertrek die bij deze plaats en bij geen andere hoort. Volledige HOOFDZIN, met
   *  hoofdletter en zonder punt — hetzelfde contract als STREEK_MECHANIEK, zodat hij overal
   *  kan staan waar die staat.
   *
   *  WAAROM DIT VELD BESTAAT, en het is een meting en geen smaak. De eerste versie van deze
   *  laag had alleen `streek` als mechaniek, en een sonde over alle paren steden mat de
   *  overlap in zes-woord-reeksen: piek 54,8 % (Groningen ~ Leeuwarden), mediaan 16,1 %. De
   *  Duitse campagne hanteert 33 % als grens. De oorzaak is structureel: er is één klimaat en
   *  er zijn zeven streken, dus twee steden van dezelfde streek trokken woordelijk dezelfde
   *  mechaniekzin. Een andere FORMULERING van diezelfde gedachte helpt daar niet tegen — een
   *  andere INGANG per stad wel. Dat is dezelfde les die de Duitse campagne trok toen vier
   *  Eems-steden in één charge zaten: bodem in plaats van wind, rivier in plaats van reliëf.
   *
   *  De sjablonen trekken `eigen` en `eigen2` om de beurt, op de rang van de weergave, zodat
   *  op ELKE van de negentien weergaven iets staat wat alleen hier geldt. */
  eigen: string;
  /** De TWEEDE eigen weertrek, met een andere INGANG dan de eerste.
   *
   *  Waarom er twee moesten komen en niet één: met `eigen` op de helft van de weergaven en een
   *  streekzin op de andere helft bleef de piek van de tweelingsonde op 41,6 % staan — de
   *  streekzin is per landschap gelijk, en de helft van negentien weergaven is te veel om te
   *  delen. Met twee eigen zinnen draagt elke weergave iets wat alleen voor deze plaats geldt,
   *  en wat twee steden dan nog delen is alleen het sjabloonskelet.
   *
   *  ANDERE INGANG, geen andere formulering: waar `eigen` over wind gaat, gaat `eigen2` over
   *  water, bodem, mist of vorst. Dat is de regel die de Duitse campagne over 603 plaatsen
   *  leerde toen vier Eems-steden in één charge zaten — bodem in plaats van wind, rivier in
   *  plaats van reliëf, veenontginning in plaats van landschap.
   *
   *  Zelfde contract als `eigen`: volledige hoofdzin, hoofdletter, geen punt. */
  eigen2: string;
}

/** Sleutels `nl/<slug>` in kleine letters, net als city-desc-overrides: de slug die slugify()
 *  maakt van de GeoNames-naam.
 *
 *  LET OP DE ENGELSE NAMEN IN DE PLAATSENDATABASE. Den Haag staat er als "The Hague" en de
 *  slug is dus `nl/the-hague`, niet `nl/den-haag`; Almere heet er "Almere Stad". Dat is
 *  exact de val die de Franse campagne vier sleutels kostte (Dunkirk voor Duinkerken, Évry
 *  voor Évry-Courcouronnes) en die alleen aan het licht komt door de tabel tegen de ECHTE
 *  sitemap-slugs te leggen. `localizedCity()` geeft op de pagina netjes "Den Haag" terug —
 *  het is alleen de SLEUTEL die Engels is. */
export const NL_STEDEN: Readonly<Record<string, NlStadFeiten>> = {
  // ── Zuid-Holland ─────────────────────────────────────────────────────────────────────────
  "nl/rotterdam": { eigen2: "Een groot deel van de stad ligt onder NAP, zodat zware zomerbuien er sneller op straat blijven staan dan ze wegzakken", eigen: "Haven en rivier samen houden de stad in de winter een graad of twee boven het Brabantse binnenland", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Nieuwe Maas",
    ligging: "aan de Nieuwe Maas, een kleine dertig kilometer landinwaarts van de Noordzee" },
  "nl/the-hague": { eigen2: "Achter de duinen loopt de temperatuur in de zomer hoger op dan op het strand, en dat verschil groeit naarmate de middag vordert", eigen: "De duinenrij vangt de eerste klap van elke westerstorm op, en het verschil in windkracht tussen Scheveningen en het centrum is op een en dezelfde dag te voelen", prov: "Zuid-Holland", streek: "kust", water: "de Noordzee",
    ligging: "achter de duinenrij, met Scheveningen als badplaats aan open zee" },
  "nl/leiden": { eigen2: "Het veen onder de stad houdt vocht vast, en bij windstil herfstweer trekt de mist er pas laat op", eigen: "Tussen de stad en de branding ligt niet meer dan een smalle strook duin, en dat is in het voorjaar te merken aan hoe laat de warmte doorzet", prov: "Zuid-Holland", streek: "polder", water: "de Oude Rijn",
    ligging: "waar de Oude Rijn het veenweidegebied in loopt, achter de duinen van Katwijk" },
  "nl/dordrecht": { eigen2: "Bij een combinatie van hoge rivierafvoer en opgestuwd zeewater lopen de waterstanden hier sneller op dan stroomopwaarts", eigen: "Water aan drie zijden betekent dat de wind er nergens wordt afgeremd en dat de ochtendmist er langer blijft hangen dan een paar kilometer verderop", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Oude Maas",
    ligging: "op een eiland tussen Oude Maas, Beneden-Merwede en Dordtse Kil" },
  "nl/zoetermeer": { eigen2: "Zonder enige beschutting tussen de wijken en de kust staat de wind er vrijwel altijd uit het zuidwesten", eigen: "De stad is op drooggelegde veengrond gebouwd, en juist daar slaat de nachtvorst aan de grond het eerst toe", prov: "Zuid-Holland", streek: "polder",
    ligging: "in het veenweidegebied tussen Den Haag en Gouda, grotendeels onder NAP" },
  "nl/delft": { eigen2: "De grachten en de lage ligging maken dat de koudste nachten er minder diep gaan dan in het open polderland erachter", eigen: "De lage ligging tussen twee steden maakt dat de wind er al stadswarmte meebrengt voordat hij de stad zelf bereikt", prov: "Zuid-Holland", streek: "polder", water: "de Schie",
    ligging: "aan de Schie, in de lage strook tussen Den Haag en Rotterdam" },
  "nl/schiedam": { eigen2: "De bebouwing langs de rivier houdt warmte vast, zodat de nachten er zachter zijn dan een paar kilometer noordelijker", eigen: "Zo dicht bij de rivier blijft de vorst korter liggen dan in de polders een paar kilometer noordelijker", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Nieuwe Maas",
    ligging: "aan de Nieuwe Maas, pal ten westen van de Rotterdamse haven" },
  "nl/spijkenisse": { eigen2: "Zo dicht bij de monding is zout in de wind geen uitzondering, en bij storm slaat het tot ver landinwaarts neer", eigen: "Het eiland ligt open naar het westen, zodat elke zeewind er ongebroken aankomt", prov: "Zuid-Holland", streek: "polder", water: "de Oude Maas",
    ligging: "op Voorne-Putten, aan de Oude Maas tegenover de Botlek" },
  "nl/vlaardingen": { eigen2: "De zeelucht bereikt de stad vrijwel onvermengd, en dat houdt de zomerse maxima er lager dan in het Rotterdamse centrum", eigen: "De trechter van de Nieuwe Waterweg versterkt de westenwind, en bij storm loopt de windkracht er hoger op dan landinwaarts", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Nieuwe Maas",
    ligging: "aan de Nieuwe Maas, waar de rivier overgaat in de Nieuwe Waterweg" },
  "nl/gouda": { eigen2: "De bodem klinkt hier al eeuwen in, en op de laagste plekken staat het grondwater vlak onder de straat", eigen: "Het veen eromheen houdt water vast, wat de stad tot een van de mistigste plekken van de Randstad maakt", prov: "Zuid-Holland", streek: "polder", water: "de Hollandse IJssel",
    ligging: "waar de Gouwe in de Hollandse IJssel uitkomt, midden in het Groene Hart" },
  "nl/alphen-aan-den-rijn": { eigen2: "De rivier voert water af uit een stroomgebied dat tot over de grens reikt, zodat regen van dagen geleden hier pas merkbaar wordt", eigen: "Midden in het veenweidegebied is er niets dat de wind breekt en evenmin iets dat de mist verdrijft", prov: "Zuid-Holland", streek: "polder", water: "de Oude Rijn",
    ligging: "aan de Oude Rijn, in het hart van het Groene Hart" },
  "nl/capelle-aan-den-ijssel": { eigen2: "Het water wordt hier door gemalen op peil gehouden, en na een lange regenperiode is dat aan de sloten te zien", eigen: "Zo diep onder NAP is het grondwater nooit ver weg, en dat houdt de lucht boven de wijken vochtig", prov: "Zuid-Holland", streek: "polder", water: "de Hollandse IJssel",
    ligging: "aan de Hollandse IJssel, op een van de laagste punten van het land" },

  // ── Noord-Holland ────────────────────────────────────────────────────────────────────────
  "nl/amsterdam": { eigen2: "Een deel van de regen die boven de Noordzee ontstaat, valt pas boven de stad, omdat buien boven land eerder uitzakken", eigen: "Het stedelijk warmte-eiland houdt de binnenstad 's nachts merkbaar warmer dan de polders eromheen, en in een hittegolf scheelt dat enkele graden", prov: "Noord-Holland", streek: "polder", water: "het IJ",
    ligging: "aan het IJ, tussen het Noordzeekanaal en de veenweiden van Waterland" },
  "nl/haarlem": { eigen2: "Het Spaarne en de plassen eromheen voeden de ochtendmist die in het najaar vaker over de stad trekt dan over de duinen", eigen: "De binnenduinrand breekt de zeewind net genoeg om de stad in de zomer warmer te laten worden dan het strand op acht kilometer afstand", prov: "Noord-Holland", streek: "kust", water: "het Spaarne",
    ligging: "tussen de binnenduinrand en het Spaarne, op een paar kilometer van zee" },
  "nl/zaanstad": { eigen2: "Het veenweidegebied houdt zoveel water vast dat de nachtvorst er aan de grond eerder optreedt dan op zand", eigen: "Het open veenweidelandschap laat de wind ongehinderd door, en dat is de reden dat hier ooit zoveel molens stonden", prov: "Noord-Holland", streek: "polder", water: "de Zaan",
    ligging: "langs de Zaan, in het veenweidegebied ten noorden van het IJ" },
  "nl/zaandam": { eigen2: "De bedrijvigheid langs het water geeft de stad een eigen warmte-eiland, klein maar in heldere nachten meetbaar", eigen: "Zo dicht bij het IJ koelt de nacht minder ver af dan in de polders noordelijker", prov: "Noord-Holland", streek: "polder", water: "de Zaan",
    ligging: "aan de monding van de Zaan, recht tegenover het IJ" },
  "nl/hoofddorp": { eigen2: "De polder vangt water uit een wijde omgeving op, en bij langdurige regen is de afvoer er de beperkende factor", eigen: "Een polderbodem zonder enige beschutting levert de laagste nachttemperaturen van de Randstad op", prov: "Noord-Holland", streek: "polder",
    ligging: "midden in de Haarlemmermeerpolder, ruim vier meter onder NAP" },
  "nl/hilversum": { eigen2: "Onder de bossen op het zand blijft de vorst in het voorjaar langer hangen dan in de open weide ernaast", eigen: "Het droge zand van het Gooi warmt in de zomer snel op, en in heldere nachten valt de temperatuur er verder terug dan in de stad", prov: "Noord-Holland", streek: "zandgrond",
    ligging: "op het Gooise zand, tussen de heide en de Vechtplassen" },
  "nl/purmerend": { eigen2: "Over het open water van de droogmakerijen komt de wind ongeremd aan, en in de winter voelt dat kouder dan de meter aangeeft", eigen: "Tussen twee droogmakerijen staat niets in de weg van de noordenwind die over het Markermeer binnenkomt", prov: "Noord-Holland", streek: "polder",
    ligging: "tussen de Beemster en de Purmer, twee droogmakerijen onder NAP" },
  // De eerste versie luidde "in de Amstelveense polders, tussen de Amstel en het Amsterdamse
  // Bos", en de bewaker ving haar: een plaats die met haar eigen naam wordt gesitueerd, zegt
  // niets. Dezelfde regel die aan Duitse kant `maintal` ving ("das Maintal ist die Achse").
  // De rivier bij naam noemen mag wél — Amstelveen is ernaar genoemd, niet andersom.
  "nl/amstelveen": { eigen2: "De plassen en het bos eromheen dempen de zomerse hitte merkbaar ten opzichte van de binnenstad", eigen: "Het veen onder de wijken houdt vocht vast, en bij windstil weer hangt de mist er tot ver in de ochtend", prov: "Noord-Holland", streek: "polder", water: "de Amstel",
    ligging: "op het veen tussen de Amstel en het Amsterdamse Bos, ten zuiden van de hoofdstad" },
  "nl/alkmaar": { eigen2: "De droogmakerijen eromheen liggen enkele meters lager dan de stad zelf, en daar slaat de nachtvorst het eerst toe", eigen: "De duinen in het westen houden de zoute wind tegen, maar niet de buien die erachter de kop van Noord-Holland binnentrekken", prov: "Noord-Holland", streek: "polder",
    ligging: "aan de rand van de Noord-Hollandse droogmakerijen, met de duinen van Bergen in het westen" },
  "nl/hoorn": { eigen2: "Een harde westenwind stuwt het water van het meer tegen de stadskant op, en dat is aan de kades te zien", eigen: "Het water van het Markermeer loopt op de lucht achter, en daarom begint het voorjaar hier later dan tien kilometer landinwaarts", prov: "Noord-Holland", streek: "zeeklei", water: "het Markermeer",
    ligging: "aan het Markermeer, op de West-Friese zeeklei" },
  "nl/den-helder": { eigen2: "Omdat de zee de winter zacht houdt, komt sneeuw hier zelden tot liggen, ook als het landinwaarts wit is", eigen: "Met zee aan twee zijden is dit de winderigste stad van het land, en vorst houdt er zelden langer dan een dag aan", prov: "Noord-Holland", streek: "wadden", water: "de Noordzee",
    ligging: "op de kop van Noord-Holland, met Noordzee en Waddenzee aan weerszijden" },

  // ── Utrecht ──────────────────────────────────────────────────────────────────────────────
  // "met de Utrechtse Heuvelrug in de rug" was de eerste versie, en de bewaker ving haar om
  // dezelfde reden als bij Amstelveen. Hier is het een grensgeval — de Heuvelrug is een echte
  // landvorm van vijftig kilometer en niet "de heuvel van Utrecht" — maar de zin leest toch
  // rond. "de Heuvelrug" zonder het bijvoeglijk naamwoord is gewoon Nederlands en zegt meer.
  "nl/utrecht": { eigen2: "Het binnenland begint hier merkbaar: zomerse onweersbuien komen tot volle ontwikkeling, waar de zeewind ze aan de kust juist afremt", eigen: "Het veen ten westen houdt de mist langer vast dan het zand ten oosten, en de overgang tussen beide loopt dwars door de stad", prov: "Utrecht", streek: "rivierengebied", water: "de Vecht",
    ligging: "waar de Kromme Rijn zich splitst, met de hoge zandrug van de Heuvelrug in de rug" },
  "nl/amersfoort": { eigen2: "De rivier is klein en het stroomgebied ondiep, zodat een hevige bui hier binnen uren in de waterstand zichtbaar wordt", eigen: "Aan de voet van de heuvelrug stroomt de koude lucht 's nachts van de hoogte naar beneden en blijft in de laagte liggen", prov: "Utrecht", streek: "zandgrond", water: "de Eem",
    ligging: "aan de voet van de Utrechtse Heuvelrug, waar de Eem begint" },
  "nl/nieuwegein": { eigen2: "Het kanaal en de rivier houden de lucht vochtig, en in de herfst hangt de mist er boven het water het langst", eigen: "Het open rivierenland laat de westenwind ongebroken door tot aan de stadsrand", prov: "Utrecht", streek: "polder",
    ligging: "aan het Amsterdam-Rijnkanaal, waar de Lek het rivierenland begrenst" },
  "nl/veenendaal": { eigen2: "De bodem is oud veen en houdt water vast, waardoor de grond er na een natte winter traag opdroogt", eigen: "De vallei tussen twee zandruggen werkt als een trechter, en de wind staat er vaker uit het zuidwesten dan de omgeving doet vermoeden", prov: "Utrecht", streek: "zandgrond",
    ligging: "in de Gelderse Vallei, ingeklemd tussen de Heuvelrug en de Veluwe" },
  "nl/zeist": { eigen2: "Het water zakt hier zo snel weg dat een droge zomer in het bos eerder te zien is dan op klei", eigen: "Het bos op de zandrug dempt de wind maar niet de vorst: op doorlatend zand koelt de nacht sneller af dan op klei", prov: "Utrecht", streek: "zandgrond",
    ligging: "op de Utrechtse Heuvelrug, op doorlatend zand onder oud bos" },

  // ── Noord-Brabant ────────────────────────────────────────────────────────────────────────
  "nl/eindhoven": { eigen2: "De twee beken die de stad doorkruisen reageren snel op hevige regen, en dat merkt de lage stadskant het eerst", eigen: "Het Brabantse zand laat zomerse onweersbuien eerder tot ontwikkeling komen dan de koelere kuststrook", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op het Brabantse dekzand, waar de Dommel en de Gender samenkomen" },
  "nl/tilburg": { eigen2: "Het kanaal langs de stad bevriest in strenge winters eerder dan de rivieren, omdat er nauwelijks stroming staat", eigen: "Op de zandrug tussen twee beken is de nachtvorst in het voorjaar hardnekkiger dan twintig kilometer westelijker", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de zandrug tussen de Leij en het Wilhelminakanaal" },
  "nl/breda": { eigen2: "De zeewind bereikt de stad nog net, en in de zomer breekt die de hitte een halve middag eerder dan verder landinwaarts", eigen: "Op de naad van zand en klei stopt de mist uit het westen vaak op dezelfde lijn", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "waar de Mark en de Aa of Weerijs samenvloeien, op de overgang van zand naar klei" },
  "nl/s-hertogenbosch": { eigen2: "Het maaiveld ligt hier zo laag dat de stad eeuwenlang bij hoog water bewust onder liet lopen, en het water staat er nog steeds dicht onder de straat", eigen: "Drie waterlopen komen hier samen, en dat maakt de stad tot een van de mistigste van het zuiden", prov: "Noord-Brabant", streek: "rivierengebied",
    ligging: "waar de Dommel en de Aa samen de Dieze vormen, in de lage Maaskant" },
  "nl/roosendaal": { eigen2: "Op de overgang van zand naar klei droogt de bodem ongelijk op, en dat is na een droge week aan de akkers te zien", eigen: "Van hier is de Zeeuwse zeearm zo dichtbij dat de zeewind in de zomer de middag merkbaar terugkoelt", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de overgang van het Brabantse zand naar de Zeeuwse klei" },
  "nl/oss": { eigen2: "De uiterwaarden ten noorden van de stad lopen bij hoogwater onder, en dat houdt de lucht er weken vochtig", eigen: "Tussen de natte Maaskant en de droge zandrug verschilt de nachtvorst binnen de gemeente over een paar kilometer", prov: "Noord-Brabant", streek: "rivierengebied",
    ligging: "tussen de natte Maaskant en de hogere Brabantse zandrug" },
  "nl/helmond": { eigen2: "Het kanaal door de stad staat bijna stil, en bij windstil weer hangt de mist er boven het water tot in de ochtend", eigen: "De Peel in het oosten is een van de koudste plekken van het land, en die kou bereikt de stad bij oostenwind als eerste", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "aan de Zuid-Willemsvaart, op het zand langs de Peelrand" },
  "nl/bergen-op-zoom": { eigen2: "Het zoute water van de zeearm ligt zo dichtbij dat de vorst er korter aanhoudt dan op het Brabantse zand erachter", eigen: "De steilrand van de Brabantse Wal valt hier zo abrupt af dat wind en zicht boven en onder de rand verschillen", prov: "Noord-Brabant", streek: "zeeklei",
    ligging: "op de Brabantse Wal, waar het zand steil afvalt naar de Oosterschelde" },
  "nl/oosterhout": { eigen2: "Het water van de Biesbosch ten noorden houdt de lucht vochtig terwijl de zandrug zelf snel opdroogt", eigen: "De zandrug ligt hoog genoeg om droog te blijven terwijl de Biesbosch ten noorden ervan het water vasthoudt", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de zandrug tussen Breda en de wateren van de Biesbosch" },

  // ── Gelderland ───────────────────────────────────────────────────────────────────────────
  "nl/nijmegen": { eigen2: "Bij hoogwater verbreedt de rivier zich hier in de nevengeul, en de vochtige lucht boven dat water bereikt de benedenstad het eerst", eigen: "De stuwwal maakt dit de hoogste grote stad van het rivierenland, en de zuidhelling vangt in de zomer meer zon dan het omliggende land", prov: "Gelderland", streek: "rivierengebied", water: "de Waal",
    ligging: "op de stuwwal boven de Waal, het hoogste punt van het rivierenland" },
  "nl/arnhem": { eigen2: "Het bos op de stuwwal houdt water vast en geeft het traag af, zodat de beken er ook in een droge zomer blijven lopen", eigen: "Het hoogteverschil tussen de Veluwezoom en de rivier bedraagt enkele tientallen meters, en dat is genoeg voor een eigen temperatuurverschil per wijk", prov: "Gelderland", streek: "zandgrond", water: "de Nederrijn",
    ligging: "waar de Veluwezoom steil afloopt naar de Nederrijn" },
  "nl/apeldoorn": { eigen2: "De sprengen die van de Veluwe komen, voeren grondwater aan dat het hele jaar vrijwel dezelfde temperatuur houdt", eigen: "Het doorlatende zand van de Veluwe voert regen snel af, zodat droogte er eerder begint dan elders", prov: "Gelderland", streek: "zandgrond",
    ligging: "tegen de oostflank van de Veluwe, op doorlatend zand met sprengen" },
  "nl/ede": { eigen2: "De heide ten westen van de stad warmt overdag sterker op dan het omliggende bos, en daarboven ontstaan de eerste stapelwolken", eigen: "Het stuifzand aan de Veluwerand houdt geen water vast, en na een droge week is dat aan de begroeiing te zien", prov: "Gelderland", streek: "zandgrond",
    ligging: "tegen de zuidwestflank van de Veluwe, op droog stuifzand" },

  // ── Overijssel ───────────────────────────────────────────────────────────────────────────
  "nl/enschede": { eigen2: "Bij oostenwind komt de drogere lucht van het Duitse achterland als eerste binnen, en dan loopt de temperatuur hier verder uit", eigen: "Twente ligt hoger en verder van zee dan de rest van het land, en dat levert de grootste jaarlijkse temperatuurschommeling op", prov: "Overijssel", streek: "zandgrond",
    ligging: "op de Twentse stuwwal, een handvol kilometers van de Duitse grens" },
  "nl/zwolle": { eigen2: "Water uit een groot stroomgebied passeert de stad, zodat de waterstand er pas dagen na de regen zijn hoogste punt bereikt", eigen: "Waar drie waterlopen samenkomen blijft de lucht vochtig, en de mist trekt er later op dan op het Sallandse zand", prov: "Overijssel", streek: "rivierengebied", water: "het Zwarte Water",
    ligging: "waar het Zwarte Water de IJssel naar het Zwarte Meer voert" },
  "nl/deventer": { eigen2: "De rivier bevriest zelden, maar de uiterwaarden eromheen wel, en daar blijft het ijs het langst liggen", eigen: "De uiterwaarden langs de rivier voeden de ochtendmist die de stad vaker bereikt dan de hoger gelegen dorpen erachter", prov: "Overijssel", streek: "rivierengebied", water: "de IJssel",
    ligging: "aan de IJssel, waar de Sallandse dekzandrug op de uiterwaarden stuit" },
  "nl/hengelo": { eigen2: "De kanalen rond de stad liggen hoger dan het omliggende land, wat de afwatering bij hevige regen vertraagt", eigen: "Zo ver van zee valt de regen er vaker als onweersbui dan als langdurige motregen", prov: "Overijssel", streek: "zandgrond",
    ligging: "in het Twentse dekzandlandschap, aan het Twentekanaal" },
  "nl/almelo": { eigen2: "Het veen ten noorden van de stad houdt water vast, en na een natte winter blijft de grond er lang te drassig om te bewerken", eigen: "Op de overgang van hoog zand naar laag veen verschilt de nachtvorst over korte afstand sterk", prov: "Overijssel", streek: "zandgrond",
    ligging: "waar het Twentse zand overgaat in het natte Vriezenveense laagland" },
  "nl/hardenberg": { eigen2: "De rivier komt uit Duitsland en reageert traag, zodat een regenperiode daar hier pas na enkele dagen te zien is", eigen: "Het dal van de Vecht verzamelt koude lucht, en op heldere nachten is het er kouder dan op de zandruggen ernaast", prov: "Overijssel", streek: "zandgrond", water: "de Overijsselse Vecht",
    ligging: "aan de Overijsselse Vecht, op het zand van het Vechtdal" },

  // ── Limburg ──────────────────────────────────────────────────────────────────────────────
  "nl/maastricht": { eigen2: "De rivier komt uit de Ardennen en zwelt snel aan: hevige regen daar staat hier binnen een dag in de waterstand", eigen: "Het dal ligt zo'n honderd meter lager dan de plateaus eromheen, en in de winter blijft de koude lucht er hangen terwijl het hoger al dooit", prov: "Limburg", streek: "heuvelland", water: "de Maas",
    ligging: "in het Maasdal, ingeklemd tussen de hellingen van het heuvelland" },
  "nl/venlo": { eigen2: "De zandbodem laat regen snel wegzakken, en in een droge zomer valt het grondwater er sneller terug dan in het westen", eigen: "De Maas vormt hier de grens, en bij oostenwind komt de drogere, continentale lucht van over de grens als eerste binnen", prov: "Limburg", streek: "rivierengebied", water: "de Maas",
    ligging: "aan de Maas op de Duitse grens, op Noord-Limburgs zand" },
  "nl/heerlen": { eigen2: "Het water loopt hier over de hellingen af in plaats van weg te zakken, zodat een hevige bui benedenstrooms snel overlast geeft", eigen: "Op ruim honderd meter hoogte valt er meer neerslag dan elders in het land en blijft sneeuw er dagen langer liggen", prov: "Limburg", streek: "heuvelland",
    ligging: "op het Zuid-Limburgse plateau, ruim honderd meter boven NAP" },

  // ── Flevoland ────────────────────────────────────────────────────────────────────────────
  "nl/almere-stad": { eigen2: "Het meer aan de westkant houdt de stad in het voorjaar koeler en in het najaar langer zacht dan het binnenland", eigen: "De bodem is pas een halve eeuw droog, en die jonge, natte klei koelt 's nachts sneller af dan oudere grond", prov: "Flevoland", streek: "polder", water: "het IJmeer",
    ligging: "in Zuidelijk Flevoland, op een bodem die tot 1968 onder water stond" },
  "nl/lelystad": { eigen2: "Het land ligt lager dan het water ernaast, en de hele waterhuishouding draait er op gemalen", eigen: "Vijf meter onder NAP en met het meer aan de westkant: de wind komt hier over water aan en wordt nergens afgeremd", prov: "Flevoland", streek: "polder", water: "het Markermeer",
    ligging: "in Oostelijk Flevoland, vijf meter onder NAP aan het Markermeer" },

  // ── Groningen · Friesland · Drenthe ───────────────────────────────────────────────────────
  "nl/groningen": { eigen2: "De zeeklei houdt regenwater aan de oppervlakte vast, zodat de grond er na een natte week langer drassig blijft dan op het Drentse zand", eigen: "Tussen de stad en de Waddenzee ligt niets dat de wind breekt, en bij noordenwind is dat onmiddellijk merkbaar", prov: "Groningen", streek: "zeeklei",
    ligging: "op het uiteinde van de Hondsrug, waar het Drentse zand in noordelijke zeeklei overgaat" },
  "nl/leeuwarden": { eigen2: "Het water in de Friese meren en vaarten loopt op de lucht achter, en dat houdt de eerste vorst van het jaar nog even weg", eigen: "De zeeklei houdt warmte langer vast dan zand, zodat de nachtvorst er later begint dan in Drenthe", prov: "Friesland", streek: "zeeklei",
    ligging: "op een oude terp in het Friese kleigebied, niet ver van de Waddenzee" },
  "nl/assen": { eigen2: "De beekdalen rond de stad liggen enkele meters lager dan het omliggende zand, en daar verzamelt zich op heldere nachten de koudste lucht", eigen: "Op het Drentse zand valt de temperatuur in heldere nachten verder terug dan waar ook in het westen van het land", prov: "Drenthe", streek: "zandgrond",
    ligging: "op de Drentse zandgrond, aan de rand van het beekdal van de Drentsche Aa" },
  "nl/emmen": { eigen2: "Het afgegraven veen liet een vlak, open landschap achter waarin de wind nergens wordt gebroken", eigen: "De veenkoloniale bodem rond de stad is donker en droog, en daarop loopt de nachtvorst in het voorjaar het langst door", prov: "Drenthe", streek: "zandgrond",
    ligging: "op de Hondsrug, tegen de Drentse veenkoloniën aan" },

  // ── Charge 1 van de band 20.000–50.000 (06.10.2026) ──────────────────────────────
  // Hier indexeert alleen /weather — de negentien secundaire weergaven beginnen pas bij
  // 50.000. Een regel koopt hier dus het portret en de snippet-aanhef op de één pagina die
  // rankt, niet negentien alinea's. De alinea's verschijnen er wel, voor wie de pagina opent.
  "nl/doetinchem": { eigen2: "De Oude IJssel komt uit Duitsland en reageert traag, zodat regen van over de grens hier pas na een dag of twee in de waterstand staat", eigen: "De Achterhoek ligt ver van zee en dicht bij de Duitse grens, en dat maakt de zomers er warmer en de winters er kouder dan in het westen", prov: "Gelderland", streek: "zandgrond",
    ligging: "aan de Oude IJssel, in het hart van de Achterhoek" },
  "nl/kerkrade": { eigen2: "De voormalige mijnbouw liet een landschap met steile overgangen achter, waarin koude lucht zich 's nachts in de laagtes verzamelt", eigen: "Dit is een van de hoogstgelegen steden van Nederland, en sneeuw blijft er merkbaar langer liggen dan in het Maasdal beneden", prov: "Limburg", streek: "heuvelland",
    ligging: "op het plateau tegen de Duitse grens, in de zuidoostelijkste punt van het land" },
  "nl/kampen": { eigen2: "De uiterwaarden rondom lopen bij hoogwater onder en houden de lucht daarna wekenlang vochtig", eigen: "Bij noordwesterstorm stuwt het water uit het Ketelmeer de rivier op, en dan stijgt de waterstand terwijl het landinwaarts droog blijft", prov: "Overijssel", streek: "rivierengebied", water: "de IJssel",
    ligging: "aan de monding van de IJssel, vlak voor het Ketelmeer" },
  "nl/weert": { eigen2: "Op dit droge zand zakt regen snel weg, waardoor een droge zomer er eerder tot verdroging leidt dan op klei", eigen: "Op dit vlakke zand tussen de vennen zakt de temperatuur in een windstille nacht tot de laagste waarden van Zuid-Nederland", prov: "Limburg", streek: "zandgrond",
    ligging: "op het Peelzand, tussen de Zuid-Willemsvaart en de Belgische grens" },
  "nl/woerden": { eigen2: "Zonder bomen of bebouwing in de omtrek haalt de wind hier zijn volle kracht, vooral uit het zuidwesten", eigen: "Het veenweidegebied eromheen ligt onder NAP en houdt water vast, wat dit tot een van de mistigste plekken van het Groene Hart maakt", prov: "Utrecht", streek: "polder",
    ligging: "midden in het Groene Hart, aan de Oude Rijn" },
  "nl/sittard": { eigen2: "De oude mijnstreek ten zuiden is dicht bebouwd, en die bebouwing houdt 's nachts warmte vast die het omliggende akkerland allang kwijt is", eigen: "Het hoogteverschil met de rivier bedraagt enkele tientallen meters, en in heldere nachten is het beneden in het dal kouder dan boven", prov: "Limburg", streek: "heuvelland",
    ligging: "op de rand van het Limburgse plateau, boven het Maasdal" },
  "nl/heerhugowaard": { eigen2: "De zware kleibodem van de droogmakerij houdt water vast en warmt in het voorjaar traag op", eigen: "Op de vlakke polderbodem zonder beschutting komt de zeewind in een rechte lijn van de kust aan, nog geen vijftien kilometer verderop", prov: "Noord-Holland", streek: "polder",
    ligging: "in een droogmakerij ten noordoosten van Alkmaar, enkele meters onder NAP" },
  "nl/rijswijk": { eigen2: "Rondom ligt aaneengesloten bebouwing, en dat stedelijke warmte-eiland houdt de nachten er zachter dan in de polder erachter", eigen: "De duinen in het westen breken de zeewind net genoeg om de zomermiddag hier een graad of twee warmer te laten worden dan aan het strand", prov: "Zuid-Holland", streek: "polder",
    ligging: "tussen Den Haag en Delft, in de lage strook achter de duinen" },
  "nl/middelburg": { eigen2: "Het zoute water aan drie zijden houdt de vorst kort: een ijsdag is hier zeldzamer dan waar ook in Nederland", eigen: "Zeeland telt de meeste zonuren van het land, doordat de zeewind de bewolking boven het water vaak opruimt voordat zij land bereikt", prov: "Zeeland", streek: "zeeklei",
    ligging: "midden op Walcheren, tussen Westerschelde en Noordzee" },
  "nl/emmeloord": { eigen2: "De polder is kaarsrecht verkaveld en vrijwel boomloos, zodat de wind er nergens wordt afgeremd", eigen: "Deze polder viel in 1942 droog, en op de jonge kleibodem treedt nachtvorst in het voorjaar eerder op dan op oudere grond", prov: "Flevoland", streek: "polder",
    ligging: "in het hart van de Noordoostpolder, vier meter onder NAP" },
  "nl/zwijndrecht": { eigen2: "Het brede water voor de stad houdt de lucht vochtig en de winternachten een graad zachter dan landinwaarts", eigen: "Het getij reikt tot hier, en bij springtij samen met hoge rivierafvoer loopt de waterstand sneller op dan de regen doet vermoeden", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Oude Maas",
    ligging: "aan de Oude Maas, tegenover de Drechtsteden" },
  "nl/waalwijk": { eigen2: "De Langstraat is eeuwenlang afgeveend, en de lage stroken die daarvan overbleven blijven na een natte winter het langst drassig", eigen: "De Bergsche Maas werd een eeuw geleden gegraven om hoogwater af te voeren, en zij bepaalt tot vandaag hoe snel het water hier wegkomt", prov: "Noord-Brabant", streek: "rivierengebied",
    ligging: "tussen de Langstraat en de Bergsche Maas" },
  "nl/vlissingen": { eigen2: "Het diepe water van de Westerschelde koelt traag af, en daardoor telt deze hoek gemiddeld minder vorstdagen dan vrijwel heel Nederland", eigen: "Dit is het winderigste punt van Zeeland, en de windkracht ligt er structureel hoger dan tien kilometer landinwaarts", prov: "Zeeland", streek: "kust", water: "de Westerschelde",
    ligging: "aan de monding van de Westerschelde, met de Noordzee in het westen" },
  "nl/ridderkerk": { eigen2: "De rivierbekkens aan weerszijden voeden de ochtendmist, die hier later optrekt dan een paar kilometer zuidelijker", eigen: "Het eiland ligt grotendeels onder NAP, en bij een hevige zomerbui is de afvoer de beperkende factor en niet de hoeveelheid", prov: "Zuid-Holland", streek: "rivierengebied",
    ligging: "op IJsselmonde, tussen de Nieuwe Maas en de Noord" },
  "nl/drachten": { eigen2: "De Waddenzee ligt dichtbij genoeg om de winter te temperen, maar niet dichtbij genoeg om de zomerse hitte te breken", eigen: "Op de overgang van zand naar veen verschilt de nachtvorst binnen enkele kilometers sterk, en het zand koelt er het snelst af", prov: "Friesland", streek: "zandgrond",
    ligging: "op de Friese zandgronden, aan de rand van het veengebied" },
  "nl/soest": { eigen2: "Het stuifzand en de bossen eromheen houden geen water vast, zodat een droge zomer er eerder zichtbaar wordt dan op klei", eigen: "Tussen de hoge zandrug en de natte polder ligt hier een scherpe overgang, en in heldere nachten zakt de koude lucht van boven naar beneden", prov: "Utrecht", streek: "zandgrond",
    ligging: "op de zandrug tussen de Heuvelrug en de Eempolders" },
  "nl/roermond": { eigen2: "De Maasplassen rondom werken als warmtebuffer: het voorjaar begint er later en de herfst blijft er langer zacht", eigen: "De Roer komt uit de Eifel en reageert sneller dan de Maas, zodat de twee rivieren hier zelden op dezelfde dag hun hoogste stand bereiken", prov: "Limburg", streek: "rivierengebied", water: "de Maas",
    ligging: "waar de Roer in de Maas uitkomt, bij de Maasplassen" },
  "nl/heerenveen": { eigen2: "De Friese meren ten westen houden de lucht vochtig, en bij oostenwind valt dat vocht weg en loopt de temperatuur sneller uit", eigen: "Op de grens van zand en afgegraven veen loopt de nachtvorst hier tot laat in het voorjaar door", prov: "Friesland", streek: "zandgrond",
    ligging: "op de Friese zandrug, aan de rand van de veenontginning" },
  "nl/medemblik": { eigen2: "Het IJsselmeer loopt op de lucht achter, zodat het voorjaar hier later begint en de eerste vorst later komt dan landinwaarts", eigen: "Over het open water komt de wind ongebroken aan, en dat maakt dit tot een van de bekendste zeilwateren van het land", prov: "Noord-Holland", streek: "zeeklei", water: "het IJsselmeer",
    ligging: "aan het IJsselmeer, op de West-Friese zeeklei" },
  "nl/huizen": { eigen2: "De heide en bossen van het Gooi warmen op zomerse dagen sterker op dan het meer, en daarboven ontstaan de eerste stapelwolken", eigen: "Het water voor de kust tempert de uitersten terwijl het zand erachter ze juist versterkt, en binnen de gemeente scheelt dat merkbaar", prov: "Noord-Holland", streek: "zandgrond", water: "het Gooimeer",
    ligging: "tussen het Gooise zand en het Gooimeer" },
  "nl/tiel": { eigen2: "De rivier voert water af uit een stroomgebied tot in Zwitserland, zodat de waterstand hier pas dagen na de regen piekt", eigen: "De Betuwe is fruitstreek, en de nachtvorst in april beslist er over de oogst meer dan welke zomerdag ook", prov: "Gelderland", streek: "rivierengebied", water: "de Waal",
    ligging: "aan de Waal, midden in de Betuwe" },
  "nl/harderwijk": { eigen2: "De oude havenkom aan de stadskant is ondiep en vriest in een strenge winter eerder dicht dan het open meer erbuiten", eigen: "Tussen hoog droog zand en open water ligt hier een scherpe grens, en de wind van het meer koelt de middag merkbaar terug", prov: "Gelderland", streek: "zandgrond", water: "het Veluwemeer",
    ligging: "tussen de Veluwe en het Veluwemeer" },
  "nl/maarssen": { eigen2: "Op heldere nachten zakt de temperatuur boven het natte veen verder terug dan boven de bebouwing van de stad ernaast, en dat scheelt enkele graden", eigen: "De Vecht stroomt hier traag en ondiep, zodat haar water in het voorjaar eerder opwarmt dan het diepe kanaal een paar kilometer oostelijk", prov: "Utrecht", streek: "polder", water: "de Vecht",
    ligging: "aan de Vecht, in het veenweidegebied ten noordwesten van de Domstad" },
  "nl/heemskerk": { eigen2: "Zo dicht bij zee is vorst kort en zeldzaam, en sneeuw komt er in een normale winter nauwelijks tot liggen", eigen: "De duinenrij vangt de zoute wind op, en erachter loopt de zomertemperatuur hoger op dan op het strand ervoor", prov: "Noord-Holland", streek: "kust",
    ligging: "achter de duinen bij Wijk aan Zee, een paar kilometer van de Noordzee" },
  "nl/venray": { eigen2: "Het droge zand warmt op zomerse dagen snel op, en daarboven ontstaan de onweersbuien die het westen van het land zelden haalt", eigen: "De Peel in het westen is een koudegat, en bij helder windstil weer stroomt die koude lucht 's nachts tot hier door", prov: "Limburg", streek: "zandgrond",
    ligging: "op het Noord-Limburgse zand, tussen de Peel en de Maas" },
  "nl/hoogeveen": { eigen2: "De kanalen die voor de turfafvoer werden gegraven liggen er nog, en zij vriezen in een strenge winter eerder dicht dan stromend water", eigen: "De donkere veenbodem warmt overdag sterk op en koelt 's nachts even sterk af, en dat maakt de nachtvorst hier hardnekkig", prov: "Drenthe", streek: "zandgrond",
    ligging: "op de Drentse hoogveenontginning, tussen Hondsrug en Reest" },
  "nl/barendrecht": { eigen2: "De polderbodem ligt onder NAP, en na een hevige zomerbui bepaalt het gemaal hoe snel het water weg is", eigen: "De warmte van haven en stad ten noorden drijft bij noordenwind over de polder heen, en dan blijft de nacht hier merkbaar zachter", prov: "Zuid-Holland", streek: "polder",
    ligging: "op IJsselmonde, in de polders ten zuiden van de Rotterdamse haven" },
  "nl/nijkerk": { eigen2: "De zandbodem van de vallei voert regen snel af, en na een droge week is dat aan het grasland eerder te zien dan op de klei verderop", eigen: "Tussen de hoge Veluwe en het open water van de randmeren ligt hier een smalle strook waar beide invloeden elkaar ontmoeten", prov: "Gelderland", streek: "zandgrond",
    ligging: "op de rand van de Gelderse Vallei, bij het Nuldernauw" },
  "nl/voorburg": { eigen2: "De duinenrij ligt dichtbij genoeg om de zeewind te temperen, maar niet om hem tegen te houden", eigen: "Aaneengesloten bebouwing van de kust tot hier houdt de nachten zachter dan in het open weiland erachter", prov: "Zuid-Holland", streek: "polder",
    ligging: "aan de Vliet, ingeklemd tussen Den Haag en Leidschendam" },
  "nl/beverwijk": { eigen2: "De zware industrie aan het kanaal is bij oostenwind merkbaar in de luchtkwaliteit van de woonwijken erachter", eigen: "Het kanaal snijdt de duinenrij door, en juist daar waait de zeewind ongebroken landinwaarts", prov: "Noord-Holland", streek: "kust",
    ligging: "aan het Noordzeekanaal, waar de duinenrij door het kanaal wordt doorsneden" },
  "nl/goes": { eigen2: "De fruitteelt op de Zeeuwse klei leeft van een laat voorjaar, en een nachtvorst in april weegt er zwaarder dan een koude winter", eigen: "Het zoute water aan twee zijden houdt de winter zacht, en strenge vorst is er zeldzamer dan waar ook op het vasteland", prov: "Zeeland", streek: "zeeklei",
    ligging: "midden op Zuid-Beveland, tussen Oosterschelde en Westerschelde" },
  "nl/zutphen": { eigen2: "De Achterhoek erachter ligt hoger en droger, en de nachtvorst begint er weken eerder dan in de natte uiterwaarden", eigen: "De IJssel voert water af dat bij Westervoort van de Rijn afsplitst, zodat de waterstand hier de Rijn met een dag vertraging volgt", prov: "Gelderland", streek: "rivierengebied", water: "de IJssel",
    ligging: "waar de Berkel in de IJssel uitkomt, op de rand van de Achterhoek" },

  // ── Charge 2 van de band 20.000–50.000 (06.10.2026) ──────────────────────────────
  // Leidsche Rijn, Hoogvliet en Ypenburg zijn met opzet overgeslagen: dat zijn wijken van
  // Utrecht, Rotterdam en Den Haag, geen gemeenten. De pool voert ze met een eigen
  // inwonertal en niets erin onderscheidt een wijk van een klein stadje — precies de val
  // waar de Duitse campagne met Wandsbek en Neukoelln in liep. Met de hand gezeefd.
  "nl/wageningen": { eigen2: "De uiterwaarden onder de stuwwal lopen bij hoogwater onder, en de damp die daarvan opstijgt bereikt de hoge stad zelden", eigen: "De zuidhelling boven de rivier vangt meer zon dan het vlakke land eromheen, en daar bloeit het voorjaar merkbaar vroeger", prov: "Gelderland", streek: "rivierengebied", water: "de Nederrijn",
    ligging: "aan de voet van de Wageningse Berg, waar de Veluwe op de Rijn stuit" },
  "nl/castricum": { eigen2: "Het duinwater onder de grond houdt de bodem vochtig, zodat droogte er later begint dan op het zand verder landinwaarts", eigen: "De duinenrij hier is breed, en wie er doorheen loopt merkt het verschil in temperatuur tussen zeezijde en landzijde op elke dag", prov: "Noord-Holland", streek: "kust",
    ligging: "tussen de duinen en het open weiland van Kennemerland" },
  "nl/barneveld": { eigen2: "De pluimveehouderij hier is gevoelig voor hitte, en een zomerse dag zonder wind weegt er zwaarder dan een hoger getal met wind", eigen: "De vallei ligt tussen twee zandruggen en werkt als een gang: de wind volgt haar richting vaker dan de omgeving doet vermoeden", prov: "Gelderland", streek: "zandgrond",
    ligging: "midden op de Gelderse Vallei, tussen Veluwe en Utrechtse Heuvelrug" },
  "nl/gorinchem": { eigen2: "De Alblasserwaard erachter ligt diep en nat, en de mist die er 's nachts ontstaat trekt pas laat in de ochtend op", eigen: "Bij hoge rivierafvoer samen met opgestuwd water uit het westen loopt het peil hier van twee kanten tegelijk op", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Merwede",
    ligging: "waar de Linge in de Merwede uitkomt, aan de rand van de Alblasserwaard" },
  "nl/uden": { eigen2: "Het zand houdt geen water vast, zodat een natte week er snel is uitgewerkt en een droge maand er meteen telt", eigen: "De Peelhorst ligt een paar meter hoger dan het land ernaast, en die hoogte is genoeg om de nachtvorst er anders te laten uitpakken", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de Peelhorst, tussen de Maas en de Brabantse Peel" },
  "nl/ijsselstein": { eigen2: "De klei in deze strook warmt in het voorjaar traag op, waardoor het groeiseizoen er later begint dan op het zand erachter", eigen: "Het water om de oude kern is traag en ondiep, en in windstille najaarsnachten hangt de mist er het langst", prov: "Utrecht", streek: "polder", water: "de Hollandse IJssel",
    ligging: "aan de Hollandse IJssel, in de lage strook ten zuiden van de Domstad" },
  "nl/epe": { eigen2: "Tussen het hoge bos en de lage vallei ligt een helling waarlangs de koude lucht 's nachts naar beneden zakt", eigen: "Waar het bos in de weide overgaat, ontstaat op een zomerse middag de eerste stapelbewolking", prov: "Gelderland", streek: "zandgrond",
    ligging: "op de oostflank van de Veluwe, boven de IJsselvallei" },
  "nl/sneek": { eigen2: "Bij harde westenwind wordt het water tegen de oostoever opgestuwd, en dat is aan de kades eerder te zien dan aan de meter", eigen: "Het water van de meren eromheen tempert zowel de vorst als de hitte, en dat maakt de uitersten hier vlakker dan in het binnenland", prov: "Friesland", streek: "polder",
    ligging: "tussen de Friese meren, in het lage weidegebied" },
  "nl/geleen": { eigen2: "De chemische industrie langs het dal is bij windstil weer merkbaar in de lucht boven de woonwijken", eigen: "Het beekdal verzamelt op heldere nachten de koude lucht van de plateaus eromheen, zodat het beneden eerder vriest dan boven", prov: "Limburg", streek: "heuvelland",
    ligging: "in een beekdal tussen de Zuid-Limburgse plateaus, ten noorden van Sittard" },
  "nl/maassluis": { eigen2: "De open watervlakte voor de stad laat de wind ongebroken aankomen, en windkracht ligt er hoger dan een paar kilometer landinwaarts", eigen: "Hier is het water al brak, en bij aanlandige storm slaat het zout tot ver over de dijk heen", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Nieuwe Waterweg",
    ligging: "aan de Nieuwe Waterweg, waar de rivier in zee overgaat" },
  "nl/wijchen": { eigen2: "Op het droge zand koelt de nacht sneller af dan in de natte laagte ernaast, en dat scheelt in de vroege ochtend graden", eigen: "De rug ligt hoog genoeg om droog te blijven terwijl het land eromheen bij hoogwater onderloopt", prov: "Gelderland", streek: "zandgrond",
    ligging: "op de zandrug ten westen van Nijmegen, boven het Maas-Waalgebied" },
  "nl/ijmuiden": { eigen2: "De zee houdt de winter hier zacht en het voorjaar koel: de warmte komt er weken later dan twintig kilometer landinwaarts", eigen: "De pieren steken ver in zee, en de wind erlangs is bijna altijd sterker dan die op het strand ernaast", prov: "Noord-Holland", streek: "kust", water: "de Noordzee",
    ligging: "aan de zeesluizen waar het Noordzeekanaal de kust bereikt" },
  "nl/papendrecht": { eigen2: "De brede rivier voor de deur houdt de nachten zachter dan in de polder erachter, en dat scheelt vooral in de winter", eigen: "Het getij werkt tot hier door, en bij hoge afvoer samen met vloed stijgt het peil sneller dan de neerslag verklaart", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Beneden-Merwede",
    ligging: "aan de Beneden-Merwede, tegenover de oude binnenstad van Dordrecht" },
  "nl/nieuw-vennep": { eigen2: "Op de kale polderbodem treedt nachtvorst aan de grond eerder op dan de thermometer op anderhalve meter aangeeft", eigen: "De polder is in 1852 drooggelegd en vrijwel zonder beschutting aangelegd, zodat de wind er nergens wordt gebroken", prov: "Noord-Holland", streek: "polder",
    ligging: "in de Haarlemmermeerpolder, ruim vier meter onder NAP" },
  "nl/oldenzaal": { eigen2: "Bij oostenwind komt de continentale lucht van over de grens hier als eerste aan, en die is droger en in de zomer warmer", eigen: "Dit is een van de hoogste punten van Twente, en het hoogteverschil met het omliggende land is er op een winterse dag te merken", prov: "Overijssel", streek: "zandgrond",
    ligging: "op een stuwwal in Noordoost-Twente, vlak bij de Duitse grens" },
  "nl/bussum": { eigen2: "Het zand laat regen snel wegzakken, zodat de hei na een droge week eerder verkleurt dan het weiland in de Vechtstreek", eigen: "Het bos en de heide eromheen koelen op heldere nachten sterk af, en dat levert hier een scherper verschil tussen dag en nacht op", prov: "Noord-Holland", streek: "zandgrond",
    ligging: "op het Gooise zand, tussen de heide en de Vechtstreek" },
  "nl/valkenswaard": { eigen2: "Het droge zand warmt in de zomer snel op, en de eerste stapelwolken van de dag ontstaan er eerder dan boven het natte westen", eigen: "De beekdalen in de bossen eromheen verzamelen op heldere nachten koude lucht, en daar vriest het eerder dan in het dorp zelf", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op het Kempense zand, tussen de Dommel en de Belgische grens" },
  "nl/meppel": { eigen2: "De vaarten rond de stad staan vrijwel stil en vriezen in een strenge winter eerder dicht dan de beek ernaast", eigen: "Op de grens van hoog Drents zand en laag Overijssels veen verschilt de nachtvorst hier over een paar kilometer sterk", prov: "Drenthe", streek: "rivierengebied",
    ligging: "waar de Reest en de Drentse Hoofdvaart samenkomen, op de rand van Drenthe" },
  "nl/bergen": { eigen2: "Het duinwater houdt de bodem vochtig, waardoor de begroeiing er een droge zomer langer doorstaat dan op het zand landinwaarts", eigen: "De duinen zijn hier breder dan elders langs de kust, en daarachter loopt de zomerse middag warmer op dan op het strand", prov: "Noord-Holland", streek: "kust",
    ligging: "achter een brede duinenrij, aan de Noord-Hollandse kust" },
  "nl/winterswijk": { eigen2: "De ondiepe kalksteen in de bodem laat water anders wegzakken dan het zand eromheen, en de beekjes er blijven ook in droge zomers lopen", eigen: "Verder van zee ligt geen plaats in Nederland, en het verschil tussen de warmste en de koudste maand is hier het grootst van het land", prov: "Gelderland", streek: "zandgrond",
    ligging: "in de oostelijke Achterhoek, aan drie zijden omsloten door Duitsland" },
  "nl/boxtel": { eigen2: "De bossen en vennen in de omgeving houden vocht vast, zodat de mist er in het najaar eerder ontstaat dan boven het open land", eigen: "Het beekdal van de Dommel ligt lager dan het zand ernaast, en op heldere nachten verzamelt zich daar de koudste lucht", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "aan de Dommel, midden op het Brabantse dekzand" },
  "nl/brunssum": { eigen2: "De mijnbouw liet een sterk wisselend reliëf achter, en binnen enkele kilometers scheelt dat merkbaar in de nachttemperatuur", eigen: "De heide ligt hoger dan de dalen eromheen en warmt overdag sterker op, waardoor de buien er in de zomer eerder tot ontwikkeling komen", prov: "Limburg", streek: "heuvelland",
    ligging: "op een heideplateau in de oude Oostelijke Mijnstreek, boven het Maasdal" },
  "nl/leusden": { eigen2: "Het bos op de rug breekt de westenwind, zodat het er in de luwte warmer kan zijn dan de meting op het open veld aangeeft", eigen: "Hier loopt de waterscheiding: regen aan de ene kant stroomt naar het westen, aan de andere kant naar het oosten", prov: "Utrecht", streek: "zandgrond",
    ligging: "tussen de Heuvelrug en de Gelderse Vallei, op hoog dekzand" },
  "nl/best": { eigen2: "Op het droge zand loopt de temperatuur op een zonnige dag sneller op dan boven de natte beekdalen ernaast", eigen: "Het kanaal staat vrijwel stil en vriest in een strenge winter eerder dicht dan de beek een paar kilometer verderop", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "tussen de Dommel en het Wilhelminakanaal, op Brabants dekzand" },
  "nl/krimpen-aan-den-ijssel": { eigen2: "De polder erachter ligt zo diep dat het grondwater nooit ver weg is, en dat houdt de lucht er vochtig", eigen: "De stormvloedkering vlak voor de deur sluit bij hoog water, en dat gebeurt bij noordwesterstorm en niet bij regen", prov: "Zuid-Holland", streek: "polder", water: "de Hollandse IJssel",
    ligging: "aan de Hollandse IJssel, bij de stormvloedkering" },
  "nl/delfzijl": { eigen2: "De Eems is een getijdenrivier, en het verschil tussen eb en vloed is hier groter dan de regen van een hele week", eigen: "Dit is een van de winderigste plekken van het vasteland, en de windkracht ligt er hoger dan waar ook in het noorden", prov: "Groningen", streek: "wadden", water: "de Eems",
    ligging: "aan de Eems, op de noordoostelijke zeedijk" },
  "nl/veendam": { eigen2: "De rechte kanalen uit de turfwinning liggen er nog en vormen de enige luwte in een verder volkomen open land", eigen: "Het veen is hier afgegraven en wat overbleef is een donkere bodem die overdag sterk opwarmt en 's nachts diep afkoelt", prov: "Groningen", streek: "zandgrond",
    ligging: "midden in de Groninger veenkoloniën, aan het Winschoterdiep" },
  "nl/dronten": { eigen2: "De bomenrijen langs de wegen zijn hier met opzet geplant om de wind te breken, want zonder hen waait het over de akkers ongehinderd", eigen: "Deze bodem viel in 1957 droog, en de jonge zeeklei eronder koelt 's nachts sneller af dan oudere grond", prov: "Flevoland", streek: "polder",
    ligging: "in Oostelijk Flevoland, tussen de randmeren en het open akkerland" },
  "nl/terneuzen": { eigen2: "De zeearm houdt de winter zacht en het voorjaar koel, zodat de eerste warme dagen er later vallen dan boven de rivier", eigen: "Aan de zuidkant van de Schelde is dit het enige stuk Nederland dat aan Vlaanderen grenst, en het weer er komt bijna altijd over water aan", prov: "Zeeland", streek: "zeeklei", water: "de Westerschelde",
    ligging: "aan de Westerschelde, in Zeeuws-Vlaanderen" },
  "nl/geldrop": { eigen2: "De bebouwing van de stedenrij ten westen houdt warmte vast, en bij westenwind komt die warmte hier als eerste aan", eigen: "De beek doorsnijdt hier het dekzand, en in het dal eronder blijft op heldere nachten de koudste lucht hangen", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "aan de Kleine Dommel, ten oosten van de Brabantse stedenrij" },
  "nl/rijssen": { eigen2: "Het water zakt in dit zand snel weg, zodat de beken er in een droge zomer eerder droogvallen dan in het veen verderop", eigen: "Tussen de rug en de kern ligt een strook open heide waar de nachtvorst in het voorjaar weken langer doorgaat dan in de bebouwing zelf", prov: "Overijssel", streek: "zandgrond",
    ligging: "aan de voet van de Friezenberg, op de rand van Salland en Twente" },
  "nl/uithoorn": { eigen2: "De Amstel en de plassen eromheen houden de lucht vochtig, en in het najaar trekt de mist er later op dan boven de akkers verderop", eigen: "De droogmakerij hier ligt enkele meters onder NAP, en het grondwater staat er zo hoog dat de bodem in het voorjaar traag opwarmt", prov: "Noord-Holland", streek: "polder", water: "de Amstel",
    ligging: "aan de Amstel, in de droogmakerijen ten zuiden van de hoofdstad" },

  // ── Charge 3 van de band 20.000–50.000 (06.10.2026) ──────────────────────────────
  "nl/culemborg": { eigen2: "De komgronden achter de oeverwal zijn zwaar en nat, en zij warmen in het voorjaar weken later op dan het zand van de dijk", eigen: "De rivierdijk ligt hier hoger dan de daken erachter, en bij hoogwater is dat verschil met het blote oog te zien", prov: "Gelderland", streek: "rivierengebied", water: "de Lek",
    ligging: "aan de Lek, op de noordrand van de Betuwe" },
  "nl/dalfsen": { eigen2: "Het Sallandse dekzand erachter ligt hoog en droog, zodat de nachtvorst er eerder begint dan in het natte dal", eigen: "De Vecht kronkelt hier door een breed dal, en de weilanden erlangs lopen bij hoogwater als eerste onder", prov: "Overijssel", streek: "rivierengebied", water: "de Overijsselse Vecht",
    ligging: "aan de Overijsselse Vecht, midden in Salland" },
  "nl/zaltbommel": { eigen2: "Langs de dijk blijft het 's nachts milder dan in de lage waard erachter, en bij een oostelijke stroming verdwijnt dat verschil", eigen: "De waard tussen Waal en Maas ligt lager dan beide rivieren en wordt door dijken droog gehouden, niet door hoogte", prov: "Gelderland", streek: "rivierengebied", water: "de Waal",
    ligging: "aan de Waal, op de noordrand van de Bommelerwaard" },
  "nl/zevenaar": { eigen2: "De Liemers ligt open naar het oosten, zodat de continentale lucht er eerder aankomt dan in de rest van de provincie", eigen: "Hier splitst de Rijn zich in de takken die de rest van het land voeden, en wat hier passeert bepaalt dagen later de stand verderop", prov: "Gelderland", streek: "rivierengebied",
    ligging: "in de Liemers, tussen Rijn en IJssel vlak bij de Duitse grens" },
  "nl/oisterwijk": { eigen2: "Onder de bomen koelt de nacht minder ver af dan op het open veld, zodat de vorst er later begint en later eindigt", eigen: "De vennen in de bossen zijn ondiep en worden alleen door regen gevoed, en zij staan na een droge zomer merkbaar lager", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "tussen de vennen en bossen op het Brabantse dekzand" },
  "nl/leiderdorp": { eigen2: "De duinenrij staat op tien kilometer afstand: dichtbij genoeg om de zeewind door te laten en te ver om hem te breken", eigen: "Het veenweidegebied ten oosten ligt onder NAP en houdt water vast, terwijl de oude oeverwal onder de kern juist droog is", prov: "Zuid-Holland", streek: "polder", water: "de Oude Rijn",
    ligging: "aan de Oude Rijn, op de rand van het Groene Hart" },
  "nl/geldermalsen": { eigen2: "De boomgaarden eromheen staan op de oeverwal, waar de nachtvorst in april later toeslaat dan in de kom ernaast", eigen: "De Linge is een traag riviertje zonder stroomgebied van betekenis, en zij reageert daardoor nauwelijks op regen elders", prov: "Gelderland", streek: "rivierengebied", water: "de Linge",
    ligging: "aan de Linge, midden in de Betuwe" },
  "nl/heemstede": { eigen2: "De oude buitenplaatsen met hun hoge bomen breken de wind, zodat het in de luwte warmer is dan de meting op het open land", eigen: "De strandwal ligt een paar meter boven de polder ernaast, en dat is genoeg om het grondwater er merkbaar lager te houden", prov: "Noord-Holland", streek: "kust",
    ligging: "op de oude strandwal achter de duinen, ten zuiden van Haarlem" },
  "nl/beuningen": { eigen2: "De uiterwaarden zijn hier verbreed om water te bergen, en die vlakte vult zich bij hoge afvoer binnen een dag", eigen: "De oeverwal ligt hoger dan het land erachter, en dat verschil beslist waar bij hoogwater het water blijft staan", prov: "Gelderland", streek: "rivierengebied", water: "de Waal",
    ligging: "op de oeverwal van de Waal, ten westen van Nijmegen" },
  "nl/duiven": { eigen2: "Het vlakke komgebied eromheen ligt nat, en op heldere nachten staat er mist waar de oeverwal al vrij zicht heeft", eigen: "Het kanaal verdeelt hier het Rijnwater over de riviertakken, en die verdeelsleutel bepaalt wat de rest van het land krijgt", prov: "Gelderland", streek: "rivierengebied",
    ligging: "in de Liemers, tussen het Pannerdensch Kanaal en de IJssel" },
  "nl/dongen": { eigen2: "De leerlooierijen die hier eeuwen stonden zochten stromend water, en dat water wijst nog altijd de laagste punten aan", eigen: "Het beekdal dat de plaats doorsnijdt ligt lager dan het zand ernaast, en daarin blijft op heldere nachten de koudste lucht hangen", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de zandrug tussen Tilburg en de Langstraat" },
  "nl/wassenaar": { eigen2: "Het duingebied is hier breed en hoog, zodat het zout van de zee maar zelden tot in de dorpskern komt", eigen: "De landgoedbossen achter de duinen breken de zeewind, en daarin loopt de temperatuur op een zomerse dag hoger op dan op het strand", prov: "Zuid-Holland", streek: "kust",
    ligging: "tussen de duinen en de landgoederen aan de Zuid-Hollandse kust" },
  "nl/veghel": { eigen2: "Het zand eromheen is doorlatend, zodat droogte er eerder in het gewas te zien is dan op de klei van het rivierengebied", eigen: "De Aa is een laaglandbeek met een klein stroomgebied: zij zwelt na een stortbui binnen uren aan en zakt even snel weer", prov: "Noord-Brabant", streek: "zandgrond", water: "de Aa",
    ligging: "aan de Aa, op het dekzand bij de Zuid-Willemsvaart" },
  "nl/wierden": { eigen2: "Op het droge zand zakt water snel weg, zodat de beken in de omgeving in een droge zomer tot stilstand komen", eigen: "De heuvelrug ernaast is het hoogste punt van de provincie, en de regen valt er meetbaar vaker dan in het vlakke land ervoor", prov: "Overijssel", streek: "zandgrond",
    ligging: "op de rand van de Sallandse Heuvelrug, ten westen van Almelo" },
  "nl/waddinxveen": { eigen2: "Over het open weiland staat vrijwel altijd wind, en die houdt de mist er korter dan in de beschutte dorpskernen", eigen: "Het veen onder de polder klinkt al eeuwen in, en de laagste punten liggen inmiddels meters onder de waterspiegel van de vaart", prov: "Zuid-Holland", streek: "polder", water: "de Gouwe",
    ligging: "aan de Gouwe, midden in het Groene Hart" },
  "nl/vught": { eigen2: "Het hoogteverschil met het natte laagland is klein maar genoeg: de nachtvorst begint hier later dan beneden", eigen: "De bossen en vennen op de rug houden vocht vast, en in windstille najaarsnachten ontstaat de mist er eerder dan boven de stad ernaast", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de zandrug ten zuiden van de Dieze, tussen bos en beekdal" },
  "nl/nijverdal": { eigen2: "De heuvelrug houdt de sneeuw langer vast dan het dal eronder, en op de hoogste punten blijft zij soms dagen liggen nadat het beneden is weggedooid", eigen: "De stuwwal ernaast dwingt aanlandige lucht omhoog, en daardoor valt er aan de westkant meer neerslag dan erachter", prov: "Overijssel", streek: "zandgrond",
    ligging: "aan de voet van de Sallandse Heuvelrug, in het dal van de Regge" },
  "nl/baarn": { eigen2: "Het Eemland beneden is veen en blijft nat, zodat de mist er hangt terwijl het boven op de rand al helder is", eigen: "De oude buitenplaatsen op de rand staan in dicht bos, en dat bos houdt de verschillen tussen dag en nacht er kleiner dan op de open hei", prov: "Utrecht", streek: "zandgrond",
    ligging: "waar de bossen van de Heuvelrug op het Eemland uitkijken" },
  "nl/diemen": { eigen2: "De polder ligt enkele meters onder NAP en wordt door gemalen droog gehouden, wat na een hoosbui de afvoersnelheid bepaalt", eigen: "Het water van het kanaal en de plassen eromheen tempert de uitersten die de stad ernaast juist versterkt", prov: "Noord-Holland", streek: "polder", water: "het Amsterdam-Rijnkanaal",
    ligging: "tussen het Amsterdam-Rijnkanaal en de weilanden langs de Gaasp" },
  "nl/heiloo": { eigen2: "De zee ligt op vijf kilometer: dichtbij genoeg om de winter te temperen en om de zomerse middag terug te koelen", eigen: "De strandwal ligt droog en zandig terwijl de polder erachter nat is, en dat verschil is in een vorstnacht meetbaar", prov: "Noord-Holland", streek: "kust",
    ligging: "op de oude strandwal tussen Alkmaar en de duinen" },
  "nl/haaksbergen": { eigen2: "Het landschap van houtwallen breekt de wind in stukken, zodat de windkracht er lager uitvalt dan de meting op het open veld", eigen: "De hoogvenen ten zuiden houden water vast en vormen een koudegat: bij heldere nachten zakt de temperatuur er het verst", prov: "Overijssel", streek: "zandgrond",
    ligging: "tussen de Twentse venen en de Duitse grens" },
  "nl/borne": { eigen2: "Het zand onder het dorp is doorlatend, en na een stortbui is het water er sneller weg dan in de natte laagten van Twente", eigen: "De bebouwing van de twee steden ernaast houdt 's nachts warmte vast die het akkerland ertussen allang kwijt is", prov: "Overijssel", streek: "zandgrond",
    ligging: "op het dekzand tussen Hengelo en Almelo" },
  "nl/sliedrecht": { eigen2: "Het getij werkt tot hier door en keert tweemaal daags de stroomrichting in de kreken achter de dijk", eigen: "De dijk scheidt hier de rivier van een polder die meters lager ligt, en dat verschil bepaalt bij hoogwater alles", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Beneden-Merwede",
    ligging: "aan de Beneden-Merwede, op de rand van de Alblasserwaard" },
  "nl/steenbergen": { eigen2: "Over het vlakke kleiland staat vrijwel altijd wind uit het zuidwesten, en er is niets dat hem breekt", eigen: "De akkers hier liggen op jonge zeeklei die na regen lang zwaar blijft, en dat bepaalt wanneer er geoogst kan worden", prov: "Noord-Brabant", streek: "zeeklei",
    ligging: "waar de West-Brabantse klei op de zeearmen uitkomt" },
  "nl/oud-beijerland": { eigen2: "Het getij in de omringende kreken staat hoger dan de polder erachter, zodat de afwatering er aan de klok hangt", eigen: "De waard is een eiland van akkers zonder bos, en de wind heeft er van alle kanten vrij spel", prov: "Zuid-Holland", streek: "polder",
    ligging: "midden in de Hoeksche Waard, tussen Spui en Oude Maas" },
  "nl/bilthoven": { eigen2: "De Vechtplassen ten westen liggen laag en nat, en de mist die daar ontstaat bereikt de hoge zandrug zelden", eigen: "Hier zetelt het instituut dat het landelijke meetnet voor luchtkwaliteit beheert, ver genoeg van verkeer en industrie om te meten", prov: "Utrecht", streek: "zandgrond",
    ligging: "op de noordflank van de Heuvelrug, tussen bos en de Vechtplassen" },
  "nl/schijndel": { eigen2: "De open akkers tussen de beekdalen koelen 's nachts sneller af dan de bebouwing, en de eerste rijp valt er altijd buiten de kern", eigen: "Het dekzand is hier dun en ligt op een leemlaag, waardoor regenwater minder diep wegzakt dan het zand doet vermoeden", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op de Meierijse dekzandrug, tussen Dommel en Aa" },
  "nl/nuenen": { eigen2: "Op dit doorlatende zand is een natte week sneller uitgewerkt dan op de zware klei van het rivierengebied", eigen: "De akkers en houtwallen hier zijn sinds de negentiende eeuw nauwelijks veranderd, en de wind wordt er door elke wal opnieuw gebroken", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op het dekzand tussen de Dommel en de Peelrand" },

  // ── Charge 4 — hiermee is de band 20.000–50.000 gesloten (06.10.2026) ─────────────
  // Scheveningen staat er WEL bij, terwijl de zes andere wijken in deze band zijn
  // overgeslagen. Twee redenen, allebei over het weer en niet over het bestuur: het ligt
  // aan de ZEEKANT van de duinenrij terwijl de stad waartoe het hoort erachter ligt, wat
  // in wind en zomertemperatuur een echt verschil geeft, en het wordt op eigen naam
  // gezocht. De regel was nooit „geen wijken” maar „geen wijk die het weer van haar stad
  // alleen maar deelt”.
  "nl/putten": { eigen2: "Het zand van de Veluwe voert regen vrijwel meteen af, en na een droge maand staan de sprengen in de omgeving merkbaar lager", eigen: "Tussen de bosrand en het randmeer ligt een open strook van een paar kilometer, en daarover haalt de westenwind zijn volle kracht tot aan het bos", prov: "Gelderland", streek: "zandgrond",
    ligging: "op de noordwestflank van de Veluwe, boven de randmeren" },
  "nl/scheveningen": { eigen2: "Het zeewater is pas eind augustus op zijn warmst, lang na de langste dag, en dat verschuift het badseizoen naar de nazomer", eigen: "Hier staat de wind vrijwel altijd op zee, en de windkracht ligt er een tot twee Beaufort boven die in de stad achter de duinen", prov: "Zuid-Holland", streek: "kust", water: "de Noordzee",
    ligging: "op de zeezijde van de duinenrij, met het strand voor de deur" },
  "nl/loon-op-zand": { eigen2: "Onder het zand zit nauwelijks leem, zodat regen er binnen een dag is weggezakt en de hei na een droge week verkleurt", eigen: "Het stuifzand hier is het grootste van West-Europa, en die kale vlakte warmt op een zonnige dag sterker op dan het bos eromheen", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "aan de rand van de Loonse en Drunense Duinen" },
  "nl/aalsmeer": { eigen2: "De plassen zijn uitgeveend en ondiep, zodat zij in de winter sneller dichtvriezen dan het diepere water van het Gooi", eigen: "De glastuinbouw hier leeft van licht en niet van warmte, en een grijze winter telt er zwaarder dan een koude heldere", prov: "Noord-Holland", streek: "polder", water: "de Westeinderplassen",
    ligging: "aan de Westeinderplassen, in de droogmakerijen bij de hoofdstad" },
  "nl/goirle": { eigen2: "Het grensgebied is dun bevolkt en open, en de eerste rijp van het jaar wordt er altijd buiten de bebouwing gemeten", eigen: "De beekdalen in de bossen eromheen liggen enkele meters lager, en daar valt de nachtvorst eerder dan in de kern zelf", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "op het Kempense zand, tegen de Belgische grens bij Tilburg" },
  "nl/voorschoten": { eigen2: "De oude landgoedbossen langs de wal breken de westenwind, zodat het in hun luwte warmer is dan op het open weiland", eigen: "De wal loopt als een smalle rug van Leiden naar Den Haag, en wie ervan af gaat staat binnen een kilometer op nat veen", prov: "Zuid-Holland", streek: "polder",
    ligging: "op de strandwal tussen Leiden en de Haagse duinen" },
  "nl/losser": { eigen2: "Dit is het verste punt van zee op het vasteland, en het verschil tussen de warmste en koudste maand loopt er het hoogst op", eigen: "De Dinkel stroomt van Duitsland naar Nederland en weer terug, en haar waterstand hangt dus aan regen aan de andere kant van de grens", prov: "Overijssel", streek: "zandgrond", water: "de Dinkel",
    ligging: "in de oostelijke punt van Twente, aan de Dinkel" },
  "nl/lisse": { eigen2: "De duinen in het westen houden de ergste zeewind tegen, maar het zout bereikt de velden bij storm nog altijd", eigen: "De bollenteelt hier staat op kalkrijk duinzand, en zij hangt aan de koude van de winter: zonder koudeperiode komt de bloei niet op gang", prov: "Zuid-Holland", streek: "kust",
    ligging: "midden in de Bollenstreek, tussen de duinen en de Haarlemmermeer" },
  "nl/borssele": { eigen2: "Over het open polderland staat de wind onafgebroken, en dat is de reden dat juist hier zoveel windturbines staan", eigen: "Het zoute water voor de kust warmt traag op en koelt traag af, en daardoor zijn de uitersten hier vlakker dan waar ook in het land", prov: "Zeeland", streek: "zeeklei", water: "de Westerschelde",
    ligging: "aan de Westerschelde, op de zuidrand van Zuid-Beveland" },
  "nl/urk": { eigen2: "Aan de polderkant is geen enkele beschutting, zodat de wind er van die zijde ongebroken aankomt", eigen: "Tot 1939 lag dit midden in de Zuiderzee, en het water aan de westkant tempert de winter er nog altijd", prov: "Flevoland", streek: "polder", water: "het IJsselmeer",
    ligging: "op het voormalige eiland in het IJsselmeer, nu aan de rand van de polder" },
  "nl/volendam": { eigen2: "Het Markermeer is ondiep en warmt in het voorjaar sneller op dan de zee, maar koelt in het najaar ook sneller af", eigen: "De dijk scheidt het meer van een veenpolder die meters lager ligt, en bij harde westenwind stuwt het water tegen die dijk op", prov: "Noord-Holland", streek: "polder", water: "het Markermeer",
    ligging: "aan het Markermeer, op de dijk van Waterland" },
  "nl/hellevoetsluis": { eigen2: "Het eiland ligt open naar het zuidwesten, en daar komt de wind over tientallen kilometers water ongebroken aan", eigen: "De sluizen in het Haringvliet scheiden zoet van zout, en hun stand bepaalt of de wind hier zout meevoert of niet", prov: "Zuid-Holland", streek: "kust", water: "het Haringvliet",
    ligging: "aan het Haringvliet, op de zuidrand van Voorne" },
  "nl/elburg": { eigen2: "Tussen het hoge droge zand en het lage natte polderland ligt hier een scherpe grens, en de nachtvorst verschilt er over een kilometer", eigen: "De oude vestingkern lag tot 1932 aan open zee, en de zoute kwel in de bodem is daar nog altijd van over", prov: "Gelderland", streek: "zeeklei", water: "het Veluwemeer",
    ligging: "aan het Veluwemeer, waar de Veluwe op het oude Zuiderzeeland stuit" },
  "nl/hoogezand": { eigen2: "Het land is hier volkomen vlak en boomloos, zodat de wind nergens luwte vindt en de gevoelstemperatuur altijd lager uitvalt", eigen: "Het maaiveld daalt hier nog altijd doordat het veen onder de bebouwing inklinkt, en na een hoosbui staat het water op de laagste punten het langst", prov: "Groningen", streek: "zandgrond",
    ligging: "aan het Winschoterdiep, in de Groninger veenkoloniën" },
  "nl/brummen": { eigen2: "De sprengen uit de stuwwal voeren grondwater met een vrijwel constante temperatuur, dat ook in een strenge winter blijft lopen", eigen: "De helling van de Veluwe loopt hier tot aan de uiterwaarden door, en over dat hoogteverschil stroomt op heldere nachten de koude lucht naar beneden", prov: "Gelderland", streek: "rivierengebied", water: "de IJssel",
    ligging: "tussen de Veluwezoom en de IJssel, op de oostelijke flank" },
  "nl/oegstgeest": { eigen2: "De zee staat op acht kilometer: ver genoeg voor zomerse warmte en dichtbij genoeg om een strenge winter te breken", eigen: "De oude rivierloop en de strandwal kruisen elkaar hier, en op die kruising ligt de bodem droger dan overal in de buurt", prov: "Zuid-Holland", streek: "polder", water: "de Oude Rijn",
    ligging: "op de strandwal aan de Oude Rijn, ten noorden van Leiden" },
  "nl/hendrik-ido-ambacht": { eigen2: "Achter de dijk ligt de polder meters lager, zodat een hoosbui er alleen via het gemaal wegkomt", eigen: "De waard ligt tussen twee getijderivieren, en het peil erin wordt tweemaal daags van buitenaf opgeduwd", prov: "Zuid-Holland", streek: "rivierengebied",
    ligging: "op de Zwijndrechtse Waard, tussen Noord en Waal" },
  "nl/geertruidenberg": { eigen2: "Het water eromheen houdt de lucht vochtig, en de mist die er 's ochtends opkomt blijft tot ver in de voormiddag liggen", eigen: "De Biesbosch ernaast is een zoetwatergetijdengebied, en het peil erin beweegt tweemaal daags mee met de zee", prov: "Noord-Brabant", streek: "rivierengebied", water: "de Bergsche Maas",
    ligging: "aan de Bergsche Maas, op de rand van de Biesbosch" },
  "nl/leerdam": { eigen2: "De zware komklei warmt in het voorjaar traag op, zodat het groeiseizoen er later begint dan op de zandgronden erachter", eigen: "Dit land ligt lager dan de rivier ernaast en wordt al eeuwen door molens en later gemalen droog gehouden", prov: "Zuid-Holland", streek: "rivierengebied", water: "de Linge",
    ligging: "aan de Linge, in het lage land van de Vijfheerenlanden" },
  "nl/elst": { eigen2: "De oeverwal eronder is zandig en droog, terwijl de kommen ernaast zwaar en nat zijn: de nachtvorst verschilt er over een kilometer", eigen: "Twee rivieren liggen hier op nog geen tien kilometer van elkaar, en bij hoogwater stijgt het water aan beide kanten tegelijk", prov: "Gelderland", streek: "rivierengebied",
    ligging: "op de oeverwal tussen Rijn en Waal, midden in de Overbetuwe" },
  "nl/tubbergen": { eigen2: "De essen liggen hier bol en hoger dan het omliggende land, en op die bolle akkers blijft de vorst korter liggen dan in de laagte", eigen: "Het landschap van houtwallen en bosjes breekt de wind telkens opnieuw, zodat de windkracht er lager uitvalt dan het open land ernaast", prov: "Overijssel", streek: "zandgrond",
    ligging: "in het coulisselandschap van Noordoost-Twente" },
  "nl/tegelen": { eigen2: "De Maas stroomt hier door een nauw dal, en bij hoge afvoer stijgt het water er sneller dan in de brede benedenloop", eigen: "De kleilagen in de steilrand achter de plaats zijn miljoenen jaren oud en houden water vast waar het zand het doorlaat", prov: "Limburg", streek: "rivierengebied", water: "de Maas",
    ligging: "op de oostelijke Maasoever, tegen de Duitse grens" },
  "nl/berkel-en-rodenrijs": { eigen2: "De droogmakerij ligt diep onder NAP, en na een hevige bui bepaalt het gemaal en niet de bodem hoe snel het water weg is", eigen: "De glastuinbouw eromheen beslaat vrijwel het hele vlakke land, en het glas weerkaatst warmte die het open weiland zou vasthouden", prov: "Zuid-Holland", streek: "polder",
    ligging: "in de droogmakerijen tussen Rotterdam en Delft" },
  "nl/raalte": { eigen2: "De dekzandruggen liggen hier als lange banen door het land, en tussen die banen ligt het nat genoeg om eerder te bevriezen", eigen: "Salland ligt tussen een stuwwal en een rivier, en bij westenwind valt de meeste regen pas voorbij de plaats tegen de helling", prov: "Overijssel", streek: "zandgrond",
    ligging: "midden in Salland, tussen de Heuvelrug en de IJssel" },
  "nl/katwijk-aan-zee": { eigen2: "Het uitwateringskanaal hier loost het Rijnwater bij eb in zee, en bij storm op zee blijft die lozing dicht", eigen: "Van alle kustplaatsen ligt deze het dichtst op zee zonder duin ervoor, en dat is aan de wind op de boulevard te merken", prov: "Zuid-Holland", streek: "kust", water: "de Noordzee",
    ligging: "waar de Oude Rijn de duinenrij bereikt, pal aan het strand" },
  "nl/stadskanaal": { eigen2: "De donkere dalgrond warmt overdag sterk op en koelt 's nachts diep af, en daarop houdt de nachtvorst in het voorjaar het langst aan", eigen: "Het veen is hier over tientallen kilometers afgegraven, en wat overbleef is een kaarsrechte lijn van bebouwing in een volkomen open vlakte", prov: "Groningen", streek: "zandgrond",
    ligging: "langs het kanaal dat de veenkoloniën doorsnijdt, bij de Drentse grens" },

  // ── Charge 5 — de 48 sitemap-URL's die de werklijst nooit liet zien (07.10.2026) ───
  // Zeven echte steden en eenenveertig samengevoegde GEMEENTEN. Die laatste hebben geen
  // enkele kern, dus de `ligging` noemt het GEBIED en zijn hoofdplaatsen in plaats van een
  // centrum — dat beantwoordt de vraag „waar ligt dit” net zo goed.
  "nl/coevorden": { eigen2: "Het afgegraven veen eromheen liet een donkere bodem achter die overdag sterk opwarmt en op heldere nachten diep afkoelt", eigen: "De vesting werd hier gebouwd omdat dit de enige droge doorgang door een wijd moerasgebied was, en die hoogte bepaalt nog altijd wat nat blijft", prov: "Drenthe", streek: "zandgrond",
    ligging: "op de zandrug bij de Duitse grens, waar vier oude handelswegen samenkwamen" },
  "nl/deurne": { eigen2: "Het hoogveen houdt water vast als een spons, en na een droge zomer duurt het maanden voor de waterstand erin hersteld is", eigen: "De Peel vlak ernaast is een koudegat: bij heldere windstille nachten zakt de temperatuur er verder dan waar ook in het zuiden", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "aan de westrand van de Peel, op het Brabantse dekzand" },
  "nl/lochem": { eigen2: "De beek erdoorheen is smal en ondiep, en zij reageert binnen uren op een stortbui waar een grote rivier er dagen over doet", eigen: "De beboste stuwwal ernaast steekt enkele tientallen meters boven het land uit en vangt bij westenwind de eerste neerslag op", prov: "Gelderland", streek: "zandgrond", water: "de Berkel",
    ligging: "aan de Berkel, tussen een beboste stuwwal en het Achterhoekse coulisselandschap" },
  "nl/nunspeet": { eigen2: "Het Veluwse zand voert regen vrijwel meteen af, zodat de sprengen in de omgeving na een droge maand merkbaar lager staan", eigen: "Het stuifzand en de heide hier warmen op een zonnige dag veel sterker op dan het bos ernaast, en daarboven ontstaan de eerste stapelwolken", prov: "Gelderland", streek: "zandgrond",
    ligging: "tussen de Veluwse bossen en het water van het randmeer" },
  "nl/oldebroek": { eigen2: "Bij noordwestenwind komt de lucht hier over het meer binnen en loopt meteen tegen de Veluweflank op, wat aan de rand meer neerslag geeft dan een paar kilometer verderop", eigen: "Tussen de hoge heide en de lage polder zit hier een steilrand, en op heldere nachten stroomt de koude lucht daarlangs naar beneden", prov: "Gelderland", streek: "zandgrond",
    ligging: "op de noordwestflank van de Veluwe, boven de polder van Oosterwolde" },
  "nl/renkum": { eigen2: "Over een paar honderd meter daalt het land hier tientallen meters, en wat 's nachts aan koude lucht van boven komt, blijft aan de voet van de helling staan", eigen: "De sprengen die uit de stuwwal komen voeren grondwater van vrijwel constante temperatuur en vriezen ook in een strenge winter niet dicht", prov: "Gelderland", streek: "zandgrond", water: "de Nederrijn",
    ligging: "waar de Veluwezoom steil afloopt naar de uiterwaarden van de Rijn" },
  "nl/voorst": { eigen2: "Het dorpenlint op de oeverwal ligt een paar meter boven het land erachter, en dat is genoeg om de mist er later te laten komen dan beneden", eigen: "Tussen de rivier en de Veluwe in krijgt dit gebied van twee kanten iets mee: vocht uit het dal en koude lucht van de hogere rug", prov: "Gelderland", streek: "rivierengebied", water: "de IJssel",
    ligging: "op de oostoever van de IJssel, tussen Twello en de Veluwe" },
  "nl/aa-en-hunze": { soort: "gemeente", eigen2: "In de beekdalen beneden verzamelt zich op heldere nachten de koudste lucht, en daar valt de rijp uren eerder dan op de rug", eigen: "De Hondsrug is een zandrug die het ijs hier heeft achtergelaten, en zij ligt hoog genoeg om droog te blijven waar het land ernaast nat is", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Gieten en Rolde, tussen de Hondsrug en de beekdalen erachter" },
  "nl/borger-odoorn": { soort: "gemeente", eigen2: "Ten oosten is het veen afgegraven tot een vlakke, boomloze dalgrond waarop de nachtvorst in het voorjaar het langst doorgaat", eigen: "De hunebedden op de rug staan op de hoogste en droogste grond van de streek, en die keuze van vijfduizend jaar geleden zegt waar het water stond", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Exloo en Valthermond, op de grens van zandrug en veenkoloniën" },
  "nl/de-wolden": { soort: "gemeente", eigen2: "Het beekdal van de Reest is nauwelijks veranderd en blijft nat, zodat de mist er eerder opkomt dan boven het hoge zand", eigen: "Het heideveld ernaast is een van de donkerste plekken van het land, en die openheid betekent ook dat de warmte er 's nachts ongehinderd wegstraalt", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Zuidwolde en Ruinen, tussen het Dwingelderveld en de Reest" },
  "nl/midden-drenthe": { soort: "gemeente", eigen2: "De boswachterijen van na de ontginning liggen hier in blokken tussen de velden, en aan hun rand valt de windkracht over een paar honderd meter terug", eigen: "Het plateau ligt hoger dan al zijn buren, en het water stroomt er naar alle kanten vanaf in plaats van ernaartoe", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Beilen en Westerbork, op het hart van het Drents plateau" },
  "nl/noordenveld": { soort: "gemeente", eigen2: "De beekdalen lopen van hier naar het noorden af, en bij langdurige regen staat het water in die laagtes dagenlang", eigen: "Hier loopt de overgang van hoog zand naar laag kleiland, en de nachtvorst verschilt over die paar kilometer sterker dan over honderd kilometer vlak land", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Roden en Peize, op de grens van Drents zand en Gronings klei" },
  "nl/tynaarlo": { soort: "gemeente", eigen2: "De oude esdorpen liggen alle op de rug en niet in het dal, en dat is een keuze geweest voor droge voeten", eigen: "Het Zuidlaardermeer ligt aan de oostkant volledig open, en een noordoostenwind haalt er kilometers aanloop voordat hij de oever bereikt", prov: "Drenthe", streek: "zandgrond",
    ligging: "rond Vries en Zuidlaren, tussen de Hondsrug en het Zuidlaardermeer" },
  "nl/achtkarspelen": { soort: "gemeente", eigen2: "Onder de zandrug ligt keileem dat water tegenhoudt, waardoor de grond na een natte week langer drassig blijft dan het zand doet vermoeden", eigen: "Op het afgegraven veen rond Surhuisterveen begint de nachtvorst eerder dan op het zand bij Buitenpost, en dat verschil ligt binnen dezelfde gemeente", prov: "Friesland", streek: "zandgrond",
    ligging: "rond Buitenpost en Surhuisterveen, op de Friese Wouden" },
  "nl/de-fryske-marren": { soort: "gemeente", eigen2: "Waar water en land elkaar hier zo vaak afwisselen, loopt de ochtendmist in het najaar van perceel tot perceel uiteen", eigen: "Lemmer ligt aan het IJsselmeer en Joure een eind landinwaarts, en op een zomerse dag scheelt dat in de maximumtemperatuur merkbaar", prov: "Friesland", streek: "polder", water: "het IJsselmeer",
    ligging: "rond Joure en Lemmer, tussen de Friese meren en het IJsselmeer" },
  "nl/ooststellingwerf": { soort: "gemeente", eigen2: "Het hoogveen aan de oostkant is deels afgegraven en deels bewaard, en op het natte deel hangt de mist terwijl het zand ernaast al helder is", eigen: "Het Drents-Friese Wold ernaast is grotendeels op stuifzand aangeplant, en boven de open plekken ertussen bouwt de thermiek op een zonnige dag snel op", prov: "Friesland", streek: "zandgrond",
    ligging: "rond Oosterwolde, op de zandrug tussen het Drents-Friese Wold en het veen" },
  "nl/opsterland": { soort: "gemeente", eigen2: "De beken uit het hogere zand komen hier samen, en na een natte week blijft het water in de lage weilanden het langst staan", eigen: "De landgoedbossen hier staan op de hoogste grond van de streek, en zij houden de wind tegen die over het omliggende weiland vrij spel heeft", prov: "Friesland", streek: "zandgrond",
    ligging: "rond Beetsterzwaag en Gorredijk, op de Friese zandgronden" },
  "nl/smallingerland": { soort: "gemeente", eigen2: "Het water van de meren ten zuidwesten tempert de winter, maar het ligt te ver om de zomerse middag nog terug te koelen", eigen: "Op de overgang van zand naar veen loopt de grondwaterstand binnen een paar kilometer sterk uiteen, en daarmee ook de nachtvorst", prov: "Friesland", streek: "zandgrond",
    ligging: "rond Opeinde en De Wilgen, tussen de zandrug en de Friese meren" },
  "nl/tytsjerksteradiel": { soort: "gemeente", eigen2: "De meren erbij zijn ondiep en uitgeveend, zodat zij sneller opwarmen in het voorjaar en sneller afkoelen in het najaar dan diep water", eigen: "Hoog zand en laag veen raken elkaar hier, en die naad is in de winter aan de ijsvorming op het water af te lezen", prov: "Friesland", streek: "polder",
    ligging: "rond Burgum en Hurdegaryp, tussen de Friese wouden en de lage meren" },
  "nl/weststellingwerf": { soort: "gemeente", eigen2: "Het veen eromheen klinkt in sinds het ontwaterd werd, en de laagste percelen liggen inmiddels onder de waterspiegel van de vaart", eigen: "Het beekdal van de Linde is een van de weinige in Friesland die nooit zijn rechtgetrokken, en het loopt bij hoogwater nog altijd onder", prov: "Friesland", streek: "polder",
    ligging: "rond Wolvega, tussen de Linde en het lage veenweidegebied" },
  "nl/het-hogeland": { soort: "gemeente", eigen2: "De wierden waarop de oude kernen liggen zijn met de hand opgeworpen tegen het water, en zij steken nog altijd boven het maaiveld uit", eigen: "Tussen de dorpen en de zee staat niets dan de dijk, en de wind haalt hier zijn hoogste waarden van het vasteland", prov: "Groningen", streek: "wadden",
    ligging: "rond Uithuizen en Winsum, achter de zeedijk aan de Waddenkust" },
  "nl/midden-groningen": { soort: "gemeente", eigen2: "Het land is er vlak en vrijwel boomloos, zodat de gevoelstemperatuur bij wind altijd lager uitvalt dan de meter aangeeft", eigen: "Hier ligt de overgang van oud zand naar afgegraven veen, en de donkere dalgrond warmt overdag sterker op dan de zandgrond ernaast", prov: "Groningen", streek: "zandgrond",
    ligging: "rond Slochteren en Muntendam, tussen de zandrug en de veenkoloniën" },
  "nl/oldambt": { soort: "gemeente", eigen2: "Het Oldambtmeer is pas deze eeuw gegraven en is ondiep, zodat het in het voorjaar sneller opwarmt dan het omliggende land", eigen: "De klei hier is de zwaarste van het land en blijft na regen lang nat, wat bepaalt wanneer er geoogst kan worden", prov: "Groningen", streek: "zeeklei",
    ligging: "rond Winschoten en Scheemda, op de zware klei van de oude zeeboezem" },
  "nl/westerkwartier": { soort: "gemeente", eigen2: "Het coulisselandschap van houtsingels in het zuiden breekt de wind, terwijl het open klei in het noorden hem ongehinderd doorlaat", eigen: "Op het zandgedeelte begint de nachtvorst weken eerder dan op de klei, en die twee liggen hier naast elkaar", prov: "Groningen", streek: "zeeklei",
    ligging: "rond Zuidhorn en Leek, waar het Groninger kleiland op het Drentse zand stuit" },
  "nl/westerwolde": { soort: "gemeente", eigen2: "De Ruiten Aa stroomt hier nog in zijn oude bochten, en het beekdal eromheen loopt bij langdurige regen als eerste onder", eigen: "Dit is een van de weinige plekken in Groningen met uitgestrekt bos, en dat bos houdt de nachtelijke afkoeling er kleiner dan op de kale veengrond", prov: "Groningen", streek: "zandgrond",
    ligging: "rond Sellingen en Ter Apel, op de zandrug tegen de Duitse grens" },
  "nl/dinkelland": { soort: "gemeente", eigen2: "De Dinkel stroomt hier van Duitsland het land in en weer terug, zodat de waterstand aan regen over de grens hangt", eigen: "Ootmarsum ligt op een stuwwal en is een van de hoogste dorpskernen van de provincie, met een merkbaar eigen temperatuurverschil", prov: "Overijssel", streek: "zandgrond", water: "de Dinkel",
    ligging: "rond Denekamp en Ootmarsum, in het coulisselandschap van Noordoost-Twente" },
  "nl/hof-van-twente": { soort: "gemeente", eigen2: "Het water van de hogere stuwwallen verzamelt zich in de beken naar de Regge, en na een lange regenperiode staan de laagste weilanden daar het eerst onder", eigen: "De Markelose Berg ernaast is een beboste stuwwal, en bij westenwind valt er aan de loefzijde meetbaar meer regen dan erachter", prov: "Overijssel", streek: "zandgrond",
    ligging: "rond Goor en Markelo, tussen de Regge en de Duitse grens" },
  "nl/rijssen-holten": { soort: "gemeente", eigen2: "Op het droge zand van de rug zakt regen vrijwel meteen weg, zodat de beken eromheen in een droge zomer tot stilstand komen", eigen: "De Holterberg is een van de hoogste punten van de provincie, en het bos erop houdt de wind tegen die op het vlakke land vrij spel heeft", prov: "Overijssel", streek: "zandgrond",
    ligging: "rond Holten, aan de voet van de Sallandse Heuvelrug" },
  "nl/steenwijkerland": { soort: "gemeente", eigen2: "Op de zandrug bij Steenwijk ligt de grond meters hoger dan in het veen, en de nachtvorst begint daar weken eerder", eigen: "De Weerribben zijn uitgeveend en bestaan grotendeels uit water, en dat water houdt de mist er in het najaar tot ver in de ochtend", prov: "Overijssel", streek: "polder",
    ligging: "rond Steenwijk en Giethoorn, tussen de Weerribben en het Drentse zand" },
  "nl/twenterand": { soort: "gemeente", eigen2: "Onder de dalgrond ligt zand dat water snel doorlaat, zodat een natte week er sneller is uitgewerkt dan op de klei van het westen", eigen: "De lange lintdorpen hier volgen de ontginningsassen van het veen, en dwars daarop staat niets dat de wind breekt", prov: "Overijssel", streek: "zandgrond",
    ligging: "rond Vriezenveen en Vroomshoop, op de veenontginning ten noorden van Almelo" },
  "nl/zwartewaterland": { soort: "gemeente", eigen2: "De rietlanden langs het Zwarte Meer staan op veen dat bij een lage waterstand snel uitdroogt, en dan loopt het brandgevaar er eerder op dan op de klei ernaast", eigen: "Bij noordwesterstorm stuwt het water uit het Zwarte Meer terug de rivier op, en dan stijgt het peil terwijl het landinwaarts droog blijft", prov: "Overijssel", streek: "polder", water: "het Zwarte Water",
    ligging: "rond Hasselt en Genemuiden, waar het Zwarte Water naar het Zwarte Meer loopt" },
  "nl/berkelland": { soort: "gemeente", eigen2: "De houtwallen en bosjes tussen de percelen breken de wind in stukken, en de gemeten windkracht ligt er lager dan op het open land", eigen: "De Berkel komt uit Duitsland en is smal en ondiep, zodat zij binnen een dag reageert op regen die de Rijn pas na een week doorgeeft", prov: "Gelderland", streek: "zandgrond",
    ligging: "rond Borculo en Eibergen, in het coulisselandschap van de Achterhoek" },
  "nl/bronckhorst": { soort: "gemeente", eigen2: "De beken hier zijn gegraven om het water sneller af te voeren, en juist daardoor valt de grondwaterstand in een droge zomer verder terug", eigen: "De landgoederen met hun oude beuken staan op de hoogste grond, en onder die kronen blijft het 's nachts merkbaar warmer dan op de akker", prov: "Gelderland", streek: "zandgrond",
    ligging: "rond Hengelo en Vorden, tussen de IJssel en de Achterhoekse zandruggen" },
  "nl/lingewaard": { soort: "gemeente", eigen2: "Het water aan weerszijden houdt de nachtvorst hier korter dan in de Betuwse kommen verderop, waar de koude lucht blijft staan", eigen: "Dijken sluiten dit land aan twee kanten in, en staan beide rivieren hoog, dan kan de regen die hier valt alleen nog weggepompt worden", prov: "Gelderland", streek: "rivierengebied",
    ligging: "rond Bemmel en Huissen, op de oeverwal tussen Rijn en Waal" },
  "nl/montferland": { soort: "gemeente", eigen2: "Bij oostenwind komt de drogere lucht van over de Duitse grens als eerste aan, en dan loopt de temperatuur er verder uit dan in het westen", eigen: "De stuwwal is hier de enige verhoging in een verder vlak gebied, en het hoogteverschil met de Liemers is genoeg voor een eigen vorstbeeld", prov: "Gelderland", streek: "zandgrond",
    ligging: "rond Didam en 's-Heerenberg, op de stuwwal boven de Liemers" },
  "nl/oost-gelre": { soort: "gemeente", eigen2: "Onder het zand zit hier ondiepe klei die water vasthoudt, waardoor de vennen in de omgeving ook in een droge zomer blijven staan", eigen: "Dit is een van de delen van Nederland met de meeste onweersdagen per jaar, want het zand warmt hier op een zomerse dag verder op dan de kuststrook", prov: "Gelderland", streek: "zandgrond",
    ligging: "rond Lichtenvoorde en Groenlo, op de oostelijke Achterhoekse zandgrond" },
  "nl/oude-ijsselstreek": { soort: "gemeente", eigen2: "De oude ijzerindustrie zocht het moerasijzererts in de lage gronden, en die lage gronden zijn nog altijd het eerst nat", eigen: "Het land tussen de rivier en de grens ligt laag, en na een lange natte periode staat het water er in de weilanden eerder dan in de Achterhoek erboven", prov: "Gelderland", streek: "rivierengebied",
    ligging: "rond Ulft en Gendringen, aan de rivier die uit Duitsland de Achterhoek in komt" },
  "nl/overbetuwe": { soort: "gemeente", eigen2: "De fruitteelt staat hier op de wallen en niet in de kommen, want in april beslist een enkele koude nacht over de hele oogst", eigen: "De oeverwallen liggen zandig en droog terwijl de kommen ertussen zwaar en nat zijn, en de nachtvorst verschilt er over een kilometer", prov: "Gelderland", streek: "rivierengebied",
    ligging: "rond Elst en Zetten, op de oeverwallen tussen Nederrijn en Waal" },
  "nl/beekdaelen": { soort: "gemeente", eigen2: "De loessbodem op de plateaus slaat bij een stortbui dicht, en dan gaat het water eroverheen in plaats van erin", eigen: "De hellingen hier liggen op het noorden en op het zuiden, en in het voorjaar loopt de bloei aan de zuidkant weken voor op die aan de noordkant", prov: "Limburg", streek: "heuvelland",
    ligging: "rond Nuth en Schinnen, in de beekdalen van het Zuid-Limburgse plateau" },
  "nl/echt-susteren": { soort: "gemeente", eigen2: "Het terrassenlandschap klimt van de rivier naar het oosten op, en de hoogste terrassen zijn zandig en droog waar de laagste nat blijven", eigen: "De Maas is hier niet gestuwd maar een grindrivier langs de Belgische grens, en haar stand loopt na hevige regen sneller op en sneller weer terug", prov: "Limburg", streek: "rivierengebied", water: "de Maas",
    ligging: "rond Echt en Nieuwstadt, tussen de Maas en de Duitse grens" },
  "nl/eijsden-margraten": { soort: "gemeente", eigen2: "De löss op de hellingen spoelt bij een hevige bui weg, en die erosie is de reden dat de akkers er met grasstroken zijn onderbroken", eigen: "Dit plateau is het hoogste bewoonde deel van het land, en sneeuw blijft er dagen langer liggen dan in het dal beneden", prov: "Limburg", streek: "heuvelland",
    ligging: "rond Margraten en Gronsveld, op het plateau boven de zuidelijke Maasvallei" },
  "nl/horst-aan-de-maas": { soort: "gemeente", eigen2: "De tuinbouw onder glas hier rekent in lichturen en niet in graden, en een grijze zachte winter weegt er zwaarder dan een koude heldere", eigen: "De vroege groenteteelt op dit zand hangt aan de bodemtemperatuur: de grond warmt hier weken eerder op dan het zware land in het rivierdal", prov: "Limburg", streek: "zandgrond",
    ligging: "rond Sevenum en Grubbenvorst, tussen de Peel en de linker Maasoever" },
  "nl/leudal": { soort: "gemeente", eigen2: "Op de hoge zandgronden zakt regen diep weg, en in een droge zomer valt de grondwaterstand er sneller terug dan in het Maasdal", eigen: "De beken hier komen van de hoge zandgronden en zijn smal, zodat zij na een stortbui binnen uren aanzwellen en even snel weer zakken", prov: "Limburg", streek: "zandgrond",
    ligging: "rond Heythuysen en Haelen, tussen de Midden-Limburgse beekdalen" },
  "nl/maasgouw": { soort: "gemeente", eigen2: "Het Julianakanaal loopt hier naast de rivier en staat vrijwel stil, zodat het in een strenge winter eerder dichtvriest dan de Maas zelf", eigen: "De plassen zijn ontstaan door grindwinning en zijn diep, waardoor zij het voorjaar afremmen en de herfst lang zacht houden", prov: "Limburg", streek: "rivierengebied", water: "de Maas",
    ligging: "rond Maasbracht en Thorn, aan de Maasplassen" },
  "nl/peel-en-maas": { soort: "gemeente", eigen2: "Het zand ertussen is doorlatend, zodat beregening er in een droge zomer eerder nodig is dan op de klei langs de rivier", eigen: "Het veengebied aan de westkant is een koudegat, en bij heldere windstille nachten stroomt die koude lucht over de akkers tot aan de dorpen", prov: "Limburg", streek: "zandgrond",
    ligging: "rond Panningen en Helden, tussen het hoogveen en de rivier" },
  "nl/sittard-geleen": { soort: "gemeente", eigen2: "Op het open akkerland van de Westelijke Mijnstreek vindt de wind nauwelijks luwte, en bij een voorjaarsstorm stuift de droge grond er van de kale percelen", eigen: "Born ligt in het Maasdal en Munstergeleen op de plateaurand, en dat hoogteverschil van tientallen meters is in een vorstnacht binnen de gemeente te meten", prov: "Limburg", streek: "heuvelland",
    ligging: "rond Born en Munstergeleen, tussen het Maasdal en het Limburgse plateau" },
  "nl/gemert-bakel": { soort: "gemeente", eigen2: "Op het open dekzand ernaast koelt de nacht sneller af dan boven die natte stroken, en de rijp valt er binnen een kilometer verschillend", eigen: "De Peelrandbreuk loopt hier door de grond en stuwt het grondwater op, zodat er wijstgronden liggen waar water uit de hoogte opwelt", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "rond Bakel en Milheeze, op het dekzand aan de rand van de Peel" },
  "nl/noordoostpolder": { soort: "gemeente", eigen2: "Onder de jonge zeeklei ligt plaatselijk nog zand van de oude Zuiderzeebodem, en daar warmt de grond in het voorjaar eerder op", eigen: "De polder is in één keer ontworpen met rechte wegen en windsingels, en zonder die singels zou de wind over de akkers ongebroken doorlopen", prov: "Flevoland", streek: "polder",
    ligging: "rond Marknesse en Ens, op de bodem die in 1942 droogviel" },

  // ── Charge 6 — die acht Orte, die NUR die Verwaltungssitz-Ausnahme oeffnet (08.10.2026) ─
  // Alle acht liegen unter 20.000 und tragen trotzdem `index`, weil GeoNames ihnen einen
  // Sitz-featureCode gibt. Der Landesabzug hat 22.953 Zeilen und darunter 28 mit Sitz-Code —
  // kein einziges PPLA3, waehrend Spanien davon 5.935 hat. Die Ausnahme oeffnet hier also
  // 28 Orte und nicht Tausende; zwanzig davon lagen schon ueber der Schranke.
  //
  // Fuenf sind HAUPTORT einer Gemeente, die selbst eine Zeile hat (Wolvega/Weststellingwerf,
  // Joure/De Fryske Marren, Sellingen/Westerwolde). Zwei Seiten, ein Klick auseinander — die
  // Gemeente-Zeile spricht ueber das GEBIET, diese ueber den ORT.
  "nl/wolvega": { eigen2: "Op die strook zakt regen sneller weg dan in het veen ernaast, en na een natte week is dat verschil aan de weilanden te zien", eigen: "De plaats groeide aan de oude weg van Friesland naar het zuiden, op de enige grond die er het hele jaar begaanbaar was", prov: "Friesland", streek: "polder",
    ligging: "op de smalle droge strook tussen twee Friese veengebieden" },
  "nl/joure": { eigen2: "Bij noordwestenwind staat het water in de vaarten merkbaar hoger dan bij oostenwind, zonder dat er regen aan te pas komt", eigen: "Het water eromheen tempert de uitersten, en een strenge vorst heeft hier dagen nodig voordat het ijs draagt", prov: "Friesland", streek: "polder",
    ligging: "waar de vaarten van het Friese merengebied samenkomen" },
  "nl/dokkum": { eigen2: "Tussen de plaats en de Waddenzee ligt alleen nog de dijk, en de wind haalt er bijna kustwaarden", eigen: "Dit was eeuwenlang een zeehaven, tot de zeearm werd afgesloten en het water erachter zoet werd", prov: "Friesland", streek: "zeeklei",
    ligging: "waar een oude zeearm het noordelijke kleigebied doorsnijdt, een kwartier van de Waddendijk" },
  "nl/heeze": { eigen2: "In het vennengebied blijft op heldere nachten de koudste lucht hangen, en de eerste rijp valt er weken eerder dan in de kern", eigen: "De heide naast de kern is overdag een van de warmste plekken van Brabant, terwijl de temperatuur er 's nachts juist het verst terugvalt", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "tussen de Strabrechtse Heide en het beekdal ten zuidoosten van Eindhoven" },
  "nl/grou": { eigen2: "Ondiep meerwater warmt in het voorjaar sneller op dan de zee en koelt in het najaar even snel weer af", eigen: "Hier staat het water aan alle kanten, en dat maakt de plaats tot een van de bekendste zeilplaatsen van het noorden", prov: "Friesland", streek: "polder", water: "het Pikmeer",
    ligging: "midden tussen de Friese meren, aan het Pikmeer" },
  "nl/sellingen": { eigen2: "Zo ver van zee loopt het verschil tussen de warmste en de koudste maand hier hoger op dan elders in de provincie", eigen: "Het zand is hier arm en droog, en de heide erop verkleurt na een droge week eerder dan het grasland op de klei in het noorden", prov: "Groningen", streek: "zandgrond",
    ligging: "in het bos- en zandgebied tegen de Duitse grens, aan de Ruiten Aa" },
  "nl/schiermonnikoog": { eigen2: "Bij laag water valt tussen het eiland en de vaste wal een wijde plaat droog, en die plaat warmt in de zon sneller op dan het water eromheen", eigen: "Het eiland is grotendeels nationaal park en vrijwel autovrij, en van de duinenrij tot het wad vindt de wind er nergens een obstakel", prov: "Friesland", streek: "wadden",
    ligging: "op het kleinste bewoonde Waddeneiland, tussen Noordzee en wad" },
  "nl/son-en-breugel": { eigen2: "Op dit doorlatende zand staat het grondwater diep, en de beek valt in een droge zomer eerder droog dan het kanaal ernaast", eigen: "Kanaal en beek kruisen elkaar hier, en de lage strook ertussen is na een hevige bui als eerste nat", prov: "Noord-Brabant", streek: "zandgrond",
    ligging: "waar het Wilhelminakanaal de Dommel kruist, ten noorden van Eindhoven" },
};

/** Hoe een streek in lopende tekst heet, met lidwoord. Gebruikt als "{city} hoort bij
 *  {streek}" — dus altijd een zelfstandignaamwoordgroep, nooit een bijvoeglijk naamwoord. */
export const STREEK_NAAM: Readonly<Record<Streek, string>> = {
  kust: "de open kuststrook",
  wadden: "het Waddengebied",
  zeeklei: "het open zeekleilandschap",
  polder: "het laaggelegen polder- en veenweidegebied",
  rivierengebied: "het rivierengebied",
  zandgrond: "de hogere zandgronden",
  heuvelland: "het Limburgse heuvelland",
};

/** Wat die streek met het weer DOET. Een VOLLEDIGE HOOFDZIN met hoofdletter en zonder punt —
 *  het sjabloon zet de punt.
 *
 *  WAAROM EEN HOOFDZIN EN GEEN BIJZIN, en dit is de enige echte grammaticaval van deze laag:
 *  het Nederlands zet in een bijzin de persoonsvorm ACHTERAAN. "waar de zee de uitersten
 *  afvlakt" is goed, maar dezelfde woorden achter een punt zijn fout. Een veld dat op beide
 *  plekken moet passen, past op geen van beide. De Duitse laag liep hier tegenaan met
 *  "weil {zweitens}" → "weil in der Flussniederung hält sich der Nebel": een afgeronde
 *  hoofdzin kan zijn werkwoord niet meer naar achteren schuiven.
 *
 *  Keuze: het veld is ALTIJD een hoofdzin en staat in ELK sjabloon als zelfstandige zin.
 *  Daarmee is de woordvolgorde één keer goed in plaats van achttien keer bijna goed. */
export const STREEK_MECHANIEK: Readonly<Record<Streek, string>> = {
  kust:
    "De zee vlakt de uitersten af: vorst is er zeldzaam en kort, maar de wind staat er bijna altijd op",
  wadden:
    "Het water loopt een maand op het land achter, zodat het voorjaar hier laat begint en de herfst er lang zacht blijft",
  zeeklei:
    "Over dat open land heeft de wind vrij spel, en een bui drijft er vaak sneller over dan hij uitregent",
  polder:
    "De grond ligt laag en nat, en na een heldere nacht hangt de mist er terwijl het zicht een paar kilometer verderop vrij is",
  rivierengebied:
    "Het water in de uiterwaarden houdt de lucht vochtig, wat de ochtendmist voedt en een zomeravond lang zwoel maakt",
  zandgrond:
    "Droge zandbodem warmt overdag snel op en koelt 's nachts even snel af, zodat dag en nacht hier verder uit elkaar liggen dan aan zee",
  heuvelland:
    "Het hoogteverschil telt mee: boven op het plateau valt meer neerslag dan in het dal, en sneeuw blijft er langer liggen",
};

/** De tweede formulering van dezelfde mechaniek. Twee tabellen, en de afwisseling hangt aan de
 *  RANG VAN DE WEERGAVE, niet aan een hash.
 *
 *  Reden, gemeten in de Franse laag: dezelfde plaats verschijnt op negentien weergaven, en
 *  Straatsburg sloot met een hash nog altijd vier van de vijf alinea's af met dezelfde zin van
 *  honderdvijftig tekens. Bij de rang liggen twee naburige weergaven gegarandeerd op twee
 *  verschillende tabellen, en de plaats bepaalt alleen nog welke van de twee vooropgaat. */
export const STREEK_MECHANIEK_2: Readonly<Record<Streek, string>> = {
  kust:
    "De zeewind zet in de zomer pas in de loop van de middag door en duwt de temperatuur dan een paar graden terug",
  wadden:
    "Niets breekt hier de wind, en de windkracht valt er structureel een tot twee Beaufort hoger uit dan landinwaarts",
  zeeklei:
    "Een windstille dag is hier de uitzondering, en dat bepaalt het gevoel bij elke temperatuur die op de meter staat",
  polder:
    "Nachtvorst treedt aan de grond eerder op dan de thermometer op anderhalve meter hoogte laat zien",
  rivierengebied:
    "Een lange regenperiode stroomopwaarts is hier pas dagen later aan de waterstand af te lezen",
  zandgrond:
    "De nachtvorst gaat in het voorjaar weken langer door dan aan zee, wat voor de fruit- en akkerbouw het hele verschil maakt",
  heuvelland:
    "Een zuidwestelijke stroming duwt de lucht tegen de helling omhoog, en dat maakt de buien er zwaarder dan op het vlakke land",
};

export interface NlPlaatsRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Een verborgen naamgenoot in hetzelfde land mag NOOIT de fiche van de hoofdplaats erven —
   *  dezelfde regel als city-desc-overrides, en om dezelfde reden: Bergen (NH), Beek, Rijswijk
   *  en Oosterhout bestaan meermaals in Nederland en delen hun slug. */
  shadowed?: boolean;
}

/** De sleutel `nl/<slug>` van een plaats, in de volgorde waarin gezocht moet worden: eerst de
 *  canonieke slug uit de database, dan slugify(naam) voor plaatsen die ter plekke zijn
 *  gegeocodeerd. Hier opnieuw geschreven in plaats van uit city-desc-overrides geïmporteerd:
 *  die module sleept 22 MB aan portretten mee, en daar is niets van nodig om een sleutel te
 *  lezen. */
function nlSleutels(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`nl/${slug.toLowerCase()}`);
  const bySlugify = `nl/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** De Nederlandse fiche van een plaats, of undefined. Antwoordt ALLEEN voor Nederland; de
 *  taalpoort staat bij de aanroeper, want alleen die weet in welke taal de pagina rendert. */
export function nlStadFeiten(place: NlPlaatsRef): NlStadFeiten | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !NL_CC.has(cc.toUpperCase())) return undefined;
  for (const key of nlSleutels(place.name, place.slug)) {
    const row = NL_STEDEN[key];
    if (row) return row;
  }
  return undefined;
}

/** Waar als deze pagina de Nederlandse laag mag lezen: de taal IS Nederlands en de plaats ligt
 *  in Nederland. Allebei, nooit één van beide — dat is wat deze campagne binnen de opdracht
 *  houdt die zij heeft gekregen. */
export function isNlPagina(lang: string, countryCode?: string): boolean {
  return lang === "nl" && !!countryCode && NL_CC.has(countryCode.toUpperCase());
}

/** Voor de bewaker: de sleutels zoals de RUNTIME ze kent. De bewaker vergelijkt dit aantal met
 *  het aantal sleutels dat de BRONTEKST schrijft. Dat klinkt overbodig en is het niet: in de
 *  Franse tabel stond vóór één dubbele punt een niet-afbrekende spatie ("fr/saint-leu" :),
 *  TypeScript nam U+00A0 als witruimte, tsc liep door en alle 10.782 tests bleven groen — de
 *  regel was alleen voor de GEREEDSCHAPPEN onzichtbaar geworden. */
export const NL_STEDEN_KEYS: readonly string[] = Object.keys(NL_STEDEN);
