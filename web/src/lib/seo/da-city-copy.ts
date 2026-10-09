// DANSK AFSNIT TIL DANSKE STEDER — på hver visning, på ét sprog.
//
// Tvillingebror til de-city-copy.ts, nl-city-copy.ts, gb-city-copy.ts og fr-city-copy.ts, med
// samme port og samme kontrakt: afsnittet vises KUN, hvis sidens sprog er dansk OG stedet
// ligger i Danmark. Intet andet marked, intet andet sprog. Det er ikke forsigtighed, det er
// opgaven fra 09.10.2026 — at forbedre de danske sider for danske steder uden at røre de
// treogtredive andre sprog og uden at røre de danske sider for udenlandske steder. At ændre de
// delte rækker (i18n-seo, city-vertical-context) ville have gjort præcis det sidste.
//
// `daCityCopy` er altså den eneste port, og den kontrollerer fire ting i denne rækkefølge:
// sprog, land, skjult navnefælle, kort. Mangler én, returnerer den `undefined`, og den, der
// kalder, render som før. Risikoen ved denne fil er dermed begrænset opad: i værste fald
// MANGLER et afsnit, der kommer aldrig et forkert.
//
// ══ HVAD DEN DANSKE SØGNING BEDER OM, MÅLT 09.10.2026 ══════════════════════════════════════
//
// To instrumenter: Google Trends DK over tolv måneder (via /trends/api, med et fast anker i
// hver serie — se [[trends-api-und-die-reihen-falle]]) og Google-autofuldførelsen
// (`suggestqueries.google.com`, hl=da, gl=dk) over ALLE 50 danske steder i sitemappet. Ikke
// tolv stikprøver, hele listen.
//
// ── 1. MARKEDET ER MÆRKEDREVET, OG DET ÆNDRER HVAD DER KAN VINDES ─────────────────────────
//
//   I autofuldførelsen af "vejr <by>" er den hyppigste fortsættelse `yr` (41 af 51 lister,
//   median rang 1) og den næsthyppigste `dmi` (36 af 51, rang 2). `tv2` har 7. Det er den
//   samme form som i Storbritannien (bbc, met office) og det modsatte af Frankrig. Mærker kan
//   vi ikke bruge; hvad målingen siger, er, at kampen står om de mærkeløse formuleringer.
//
// ── 2. HORISONTORDET ER 14 DAGE. SEKSTEN FINDES IKKE ──────────────────────────────────────
//
//   Trends DK, tolv måneders gennemsnit, én serie med fælles anker:
//
//       vejrudsigt           49,23        ← ankeret
//       vejr 14 dage          1,21
//       vejr 16 dage          0,00        ← nul
//       vejr 10 dage          0,00        ← nul
//       langtidsprognose      2,15
//
//   Og i autofuldførelsen: `14 dage` i 29 af 51 lister for "vejr <by>" og i 25 af 48 for
//   "vejrudsigt <by>" (median rang 2). `16 dage` optræder NUL gange, i nogen liste, for nogen
//   by. De danske konkurrenter bekræfter det: yr.no titler "Vejret i Herning – 14-dages
//   vejrudsigt", TV 2 "I dag, i morgen, 7 dage frem", DMI "Langtidsvarsel".
//
//   Den delte danske titel lovede indtil nu "16-dages prognose". Den blev oven i købet aldrig
//   leveret: målt på den levende side er "Vejret i København – i dag, time for time &
//   16-dages prognose" skåret af længdedækslet til "Vejret i København – i dag, time for
//   time". Begrebet med den højeste målte efterspørgsel stod altså ikke i titlen, og det der
//   stod, havde nul efterspørgsel. Se `daCityTitle`.
//
//   SIDEN VISER 16 DØGN, OG TITLEN SIGER 14. Det er tilladt og det modsatte er ikke: et
//   AFSNIT må ikke underbyde det, siden leverer, men en TITEL må godt — se
//   [[etikett-sechzehn-versprechen-vierzehn]] og [[horizontwort-ist-zweierlei-zahl]]. Ingen
//   skabelon hernede siger et tal, der overstiger, hvad visningen viser.
//
// ── 3. UGEDAGEN, IKKE WEEKENDEN ───────────────────────────────────────────────────────────
//
//       vejr i dag        48,96        vejr lørdag       4,32
//       vejr nu           17,28        vejr weekend      0,08      ← dødt
//       vejr i morgen     17,15
//
//   I autofuldførelsen: `lørdag` 21 af 51, `fredag` 18, `søndag` 13, `torsdag` 4, `onsdag` 3 —
//   og ordet `weekend` nul gange. Danskeren spørger til LØRDAGEN. Det er den samme form som i
//   Nederlandene og i Australien, og det er værd at vide for /weekend-varianten, der i dag
//   findes for København: den sigter mod et ord, markedet ikke bruger. (Varianterne er ikke
//   ændret her — de er en egen passage og er ikke målt hver for sig.)
//
// ── 4. FIRE ORD, DER BETYDER NOGET ANDET, END DE SER UD TIL ───────────────────────────────
//
//   pollenvarsel   Trends 0,00 mod `pollental` 23,09. Ordet, danskerne bruger, er POLLENTAL,
//                  og konkurrenterne titler sådan ("Dagens pollental for København", "Pollen |
//                  Dagens pollental for København (Øst)"). `høfeber` har 2,28 — men MED et
//                  bynavn trækker det LÆGER til: kur, symptomer, øjendråber, hoste. Præcis
//                  samme fælde som det nederlandske "hooikoorts". Ordet må stå i den løbende
//                  tekst, aldrig alene i en titel.
//   vindstyrke     0,70 mod `vindstød` 9,72 — fjorten mod én. Det danske vindord er STØDET,
//                  ikke styrken. Og `blæst` er ikke et vejrord med et bynavn: det er en
//                  koncertscene ("blæst koncert århus", "blæst odeon odense"). Ordet er bandlyst
//                  i denne fil.
//   klimatabel     Tom i alle fire målte byer. Og `klima <by>` er på dansk overvejende
//                  POLITISK: klima og miljøforvaltningen, klimaplan, klimatilpasning,
//                  klimademonstration. Kun `klima <by> <måned>` bærer igen. Klimaskabelonerne
//                  hernede siger derfor "måned for måned" og nævner månedsgennemsnittene —
//                  ikke "klimatabel".
//   solenergi      0,87 mod `solceller` 42,81. Fagsproget taber, produktordet vinder — samme
//                  lære som det nederlandske "opbrengst zonnepanelen" og det tyske "Hasel".
//
// ── 5. HVAD DER ELLERS BÆRER, OG HVOR BREDT ───────────────────────────────────────────────
//
//   Trends (samme skala, anker `pollental` = 24,94):
//
//       solnedgang      28,32      vandtemperatur   8,98      oversvømmelse    6,53
//       pollental       24,94      uv indeks        8,49      badevandstemp.   5,04
//       byvejr          17,70      nedbør           7,72      vejrradar        4,62
//       vindstød         9,72      bølger           7,79      vandstand        5,58
//                                  luftkvalitet     1,08      stormflod        0,38
//
//   Og STEDBUNDETHEDEN, målt over alle 50 steder (andel af lister, hvor forslaget nævner
//   stedet ved navn):
//
//       langtidsvarsel  46/50      solnedgang   40/50      sne             36/50
//       byvejr          47/50      vandtemperatur 38/50    pollental       28/50
//       uv indeks       42/50      vindstød     37/50      oversvømmelse   26/50
//
//   `uv indeks` slår `uv index` to mod én (8,49 mod 4,13), og konkurrenterne skriver det med
//   bindestreg: "UV-indeks Aarhus". `langtidsvarsel` slår `langtidsprognose` (1,92 mod 1,09)
//   og er DMI's eget ord. `luftkvalitet` er med 1,08 en LILLE dansk efterspørgsel — otte gange
//   mindre end UV — og luftvisningens titel er skrevet derefter.
//
// ── 6. DEN STORE NEGATIVE KONSTATERING: INGEN REGION I TITLEN ─────────────────────────────
//
//   Målt på de ti første resultater for "vejr københavn" og "vejr herning". De fire danske
//   markedsledere — DMI, TV 2 Vejret, yr.no og vejrogradar.dk — nævner IKKE regionen. Kun to
//   internationale skabeloner gør det (Foreca "Vejret i Herning, Region Midtjylland", Meteored
//   "Vejrudsigt for Herning, Midtjylland"). Det danske marked sorterer ikke sine byer efter
//   forvaltningslaget, og `region` står derfor i prosaen og aldrig i en titel. Det er ikke
//   sjusk, det er målingen. Modsat Frankrig, hvor alle seks konkurrenter bærer departementet.
//
// ── 7. ÅRHUS ELLER AARHUS: MÅLT, OG SVARET ER "LAD VÆRE" ──────────────────────────────────
//
//   Databasen skriver Århus, kommunen selv skriver Aarhus siden 2011. Målt begge veje: skriver
//   man "vejr Aarhus", er Googles FØRSTE forslag "vejr århus", og å-formen fylder resten af
//   listen. Google normaliserer de to former til hinanden, og å-formen bærer mængden. Der er
//   altså intet at hente ved at skifte, og et skifte ville koste en omdirigering. Lad stå.
//
// ══ TYPOGRAFI ══════════════════════════════════════════════════════════════════════════════
//
// Dansk sætter parentetisk brud med den korte tankestreg omgivet af mellemrum ( – ), aldrig
// med den lange, og bruger den LIGE apostrof. Vogteren lib/seo/typography.guard ser IKKE denne
// fil som dansk — dens sprogbestemmelse går på en `da: {`-blok eller på et filnavn, der ender
// på `da.ts`, og dette er ingen af delene. Præcis fælden fra den franske og den nederlandske
// kampagne; typografien skal derfor passe i hånden her, og da-city-copy.guard.test.ts prøver
// den. Ingen hårde mellemrum (U+00A0): TypeScript sluger dem, værktøjerne gør ikke
// ([[nbsp-steht-in-der-syntax]]).
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import { TITLE_BODY_BUDGET, clampTitle, titleWidth } from "./title-clamp";
import {
  EGN_MEKANIK,
  EGN_MEKANIK_2,
  daStedFakta,
  erDaSide,
  type DaStedRef,
  type DaStedFakta,
} from "./da-city-facts";

/** De visninger, der er skrevet et dansk afsnit til. Navnene følger PRÆCIS dem, DeCityView,
 *  NlCityView og GbCityView bruger: de samme knagerækker, så der ikke skal oversættes noget på
 *  kaldstedet, og ét sted at læse efter, når der kommer en visning til. */
export type DaCityView =
  | "weather"
  | "nowcast"
  | "pollen"
  | "air"
  | "airhistory"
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
  | "outdoor"
  | "surf"
  // De fire klimaundersider er søskende og ligger ét klik fra hinanden, så hver får sin EGEN
  // nøgle — ellers står det samme afsnit fire gange om den samme by.
  | "climatefuture"
  | "climatetemp"
  | "climateheat"
  | "climaterain"
  // Og /climate-risk, der står VED SIDEN AF de fire og med vilje siger noget andet: de handler
  // om fremskrivningen selv, denne om hvad forskydningen gør ved et sted, der ligger, hvor det
  // ligger.
  | "climaterisk";

/** Skabelonerne for én visning. `vand` bruges kun, hvor kortet bærer et vand; et sted uden
 *  vand ser aldrig de linjer. */
interface Skabeloner {
  /** Mindst seks. Hvorfor seks og ikke tre: stedet optræder på seksogtyve visninger, og med
   *  tre skabeloner ville to byer af samme egn falde sammen hver tredje gang. Med seks
   *  skabeloner, to mekaniktabeller og to egne sætninger pr. sted er skelettet det eneste,
   *  der kan deles. */
  basis: readonly string[];
  vand?: readonly string[];
}

/** Pladser, der er til rådighed i hver skabelon:
 *    {by}         stedets navn, allerede lokaliseret af den, der kalder
 *    {slags}      "byen", "bydelen", "kommunen", "forstaden", "området" — FRA KORTET, aldrig
 *                 fra skabelonen. En skabelon gælder for ALLE 50 kort, og "byen" er usandt om
 *                 Indre By, om Lolland Kommune og om Klinteby Frihed. Det er den samme målte
 *                 fejl, der ramte den amerikanske og den britiske kampagne
 *                 ([[vorlage-darf-die-ortsklasse-nicht-behaupten]],
 *                 [[vorlage-nannte-jede-kleinstadt-die-stadt]]), og vogteren holder ordet "byen"
 *                 ude af skabelonerne.
 *    {Slags}      det samme med stort begyndelsesbogstav, til sætningsstart
 *    {regionI}    ", i Region Midtjylland" — MED komma og forholdsord. Kun i prosaen, aldrig i
 *                 en titel (se målingen i hovedet af denne fil).
 *    {mekanik}    en FULD hovedsætning; står altid som egen sætning, aldrig efter et
 *                 underordnende bindeord
 *    {beliggenhed} forholdsordsforbindelsen, der placerer stedet — PÅKRÆVET i hver skabelon
 *    {vand}       "Øresund", "Limfjorden" — kun i vand-skabelonerne
 */
const SKABELONER: Record<DaCityView, Skabeloner> = {
  // ── HOVEDSIDEN ──────────────────────────────────────────────────────────────────────────
  // Vises KUN, hvor stedet ikke har et håndskrevet portræt (city-desc-overrides): den, der
  // kalder, prøver portrættet først og falder først derefter herned, så de to kan ikke stå og
  // sige det samme under hinanden. Fire danske byer har et portræt (København, Århus, Odense,
  // Aalborg); de seksogfyrre andre havde på dansk intet ud over det genererede klimaafsnit.
  weather: {
    basis: [
      "{by} ligger {beliggenhed}{regionI}. {mekanik}. Det er den ramme, udsigten for i dag, i morgen og de næste 14 dage bevæger sig indenfor – tallene for denne time siger kun lidt om den.",
      "Vejret i {by} hører til sin egn: {slags} ligger {beliggenhed}. {mekanik}. Den, der læser udsigten time for time eller 14 dage frem, læser i virkeligheden det mønster.",
      "Det, der styrer vejret i {by}, er beliggenheden selv – {beliggenhed}{regionI}. {mekanik}. I dag og i morgen skifter, dette gør ikke.",
      "For {by} begynder en brugbar udsigt ved stedet og ikke ved tallet: {slags} ligger {beliggenhed}. {mekanik}. Det er det, der sætter timerne og de 14 dage efter dem i samme ramme.",
      "Udsigten for {by} begynder ved noget, der ikke skifter: {slags} ligger {beliggenhed}. {mekanik}. Det er derom, tallene for i dag, i morgen og dagene efter bevæger sig.",
      "Om det i {by} bliver bedre eller værre end ventet, afhænger mest af, hvor luften kommer fra. {Slags} ligger {beliggenhed}. {mekanik}. Det er det, der står bag udsigten for i morgen og for de 14 dage.",
    ],
    vand: [
      "{by} ligger {beliggenhed}, og {vand} gør mere ved vejret, end kortet viser: vand varmes langsommere op end land og køles langsommere af, og det tager toppen af begge yderpunkter. {mekanik}.",
    ],
  },

  // ── REGNRADAR OG BYGER ──────────────────────────────────────────────────────────────────
  // Målt: `regnradar <by>` bærer i Jylland, men i hovedstaden skriver folk "radar regn kbh".
  // Det, der bærer overalt, er NEDBØR (Trends 7,72) og selve bygen. Skabelonerne siger begge
  // dele og lader "de næste timer" bære tidshorisonten, som autofuldførelsen beder om.
  nowcast: {
    basis: [
      "På regnradaren over {by} betyder det mindre, hvor meget der falder, end hvor bygen kommer fra. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om det regner over {by} i de næste timer, hænger på bygens trækretning og ikke på farven på kortet alene. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Byger over {by} – og ved tordenvejr også deres bevægelse – kan først læses med beliggenheden i hånden: {beliggenhed}. {mekanik}.",
      "Hvor meget nedbør der falder over {by} i de næste timer, er sværere at ramme end hvornår: {slags} ligger {beliggenhed}. {mekanik}. På radaren ses det på bygernes retning.",
      "En byge på vej mod {by} kommer næsten altid fra den samme kant, og det gør radaren lettere at læse end tallet under den. {Slags} ligger {beliggenhed}. {mekanik}.",
      "De næste døgn skal for {by} læses i timer og ikke i et døgnstal: ti minutters byge og en hel våd eftermiddag giver det samme tal. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── POLLEN ──────────────────────────────────────────────────────────────────────────────
  // Ordet er POLLENTAL (Trends 23,09; `pollenvarsel` 0,00). Arterne — birk, græs, bynke — står
  // i teksten, fordi de hver for sig er små i søgningen (0,7–1,1) men tilsammen er det, et
  // pollental ER. "Høfeber" står i prosaen og aldrig alene: med et bynavn trækker det læger.
  pollen: {
    basis: [
      "Pollentallet i {by} følger en kalender, der forskyder sig to til tre uger fra år til år: birken om foråret, græsserne når sommeren begynder. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Pollen rejser med vinden og slås ned af regnen, og derfor er en bygedag i {by} ofte ugens bedste dag for den, der har høfeber. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Birk, græs og sensommerens bynke topper ikke på de samme datoer i {by}. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor hårdt en pollendag rammer i {by}, hænger lige så meget på vinden som på blomstringen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Toppen i pollentallet falder omkring {by} på en ny dato hvert år, for den hænger på varmen i ugerne inden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Tørt og blæsende vejr løfter pollen højt op over {by}; en regnbyge slår dem ned igen på en time. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── LUFTKVALITET ────────────────────────────────────────────────────────────────────────
  // Lille dansk efterspørgsel (Trends 1,08, en ottendedel af UV), og det er grunden til, at
  // afsnittet her forklarer snarere end lokker: det, der søges på, er "luftkvalitet <by> i
  // dag" og "luftkvalitet <by> kort", og begge er spørgsmål om nuet.
  air: {
    basis: [
      "Luftkvaliteten i {by} bestemmes om vinteren af partikler, når brændeovne og en stabil luft forstærker hinanden, og om sommeren af ozon. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Dårlig luft over {by} opstår sjældent på stedet: partikler rejser med vinden hen over hele Nordvesteuropa. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om luften i {by} er ren, hænger først og fremmest på vinden i øjeblikket og først derefter på, hvad der slipper ud lokalt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Partikler og ozon topper i {by} på hver sin årstid, og dagens indeks viser kun den højeste af de to. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En dårlig luftdag i {by} begynder som regel med svag vind og et låg af varmere luft ovenover. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Indekset for {by} viser øjeblikkets værste stof og ikke gennemsnittet, og derfor kan det springe, uden at noget har ændret sig. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  airhistory: {
    basis: [
      "En enkelt måling siger ikke noget om luften i {by} – rækken over måneder gør. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Luftkvaliteten i {by} svinger med vejret mere end med udledningen, og det er derfor, en tidsrække skal læses sammen med vindretningen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Set over et år ligger de dårligste luftdage i {by} i den kolde halvdel, og de skyldes stillestående luft snarere end mere udledning. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Tendensen for {by} er værd at læse hen over år og ikke hen over uger: en enkelt stille uge kan løfte en månedsværdi mærkbart. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor ren luften i {by} har været, afhænger af hvor ofte vinden kom fra vest, og det skifter fra år til år. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To måneder med samme gennemsnit kan over {by} have set helt forskellige ud: få meget dårlige dage mod mange middelmådige. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── UV ──────────────────────────────────────────────────────────────────────────────────
  // Stor dansk efterspørgsel: `uv` er fortsættelse i 22 af 51 lister for "vejr <by>", og
  // `uv indeks <by>` er stedbundet i 42 af 50. Formen er UV-INDEKS med bindestreg, som
  // konkurrenterne skriver det, og de hyppigste tilføjelser er "i dag" og "nu".
  uv: {
    basis: [
      "UV-indekset i {by} følger solens højde og ikke temperaturen – en kølig majdag brænder hårdere end en lun eftermiddag i september. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor hurtigt huden brænder i {by}, hænger på timens UV-indeks og ikke på, hvor varmt det føles. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Solen står kun over {by} en del af året højt nok til at brænde hurtigt, og netop da føles det ofte stadig friskt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Skyer slipper mere ultraviolet igennem, end det føles, og det er forklaringen på, at man også kan brænde i {by} på en grå dag. {Slags} ligger {beliggenhed}. {mekanik}.",
      "UV-indekset i {by} er højest omkring middag, og den time flytter sig med sommertiden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Refleksen fra vand, sand og sne lægger sig oven i det UV-indeks, der måles i {by}, og den tæller lige så meget som solens højde. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── KLIMA MÅNED FOR MÅNED ───────────────────────────────────────────────────────────────
  // IKKE "klimatabel": ordet er tomt i alle målte byer, og `klima <by>` alene er på dansk
  // overvejende politisk. Det, der bærer, er `klima <by> <måned>` og "måned for måned".
  climate: {
    basis: [
      "Klimaet i {by} lader sig læse måned for måned, ikke dag for dag. {Slags} ligger {beliggenhed}{regionI}. {mekanik}.",
      "Gennemsnitstemperaturen og nedbøren for hver måned siger mere om {by} end nogen enkelt dag. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En dag i {by} er først varm eller våd i forhold til månedens normal, ikke i forhold til sidste år. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Den, der vil kende vejret i {by}, læser månedstallene og ikke ugen: {slags} ligger {beliggenhed}. {mekanik}.",
      "To år med samme årsgennemsnit kan i {by} være forløbet vidt forskelligt, og månedstallene viser det. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der i {by} kaldes normalt, er gennemsnittet af tredive år, og det gennemsnit flytter sig selv. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  climatefuture: {
    basis: [
      "En fremskrivning for {by} beskriver en retning over årtier og ikke et vejrlig. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der flytter sig for {by}, er fordelingen: de varme måneder bliver hyppigere, før de bliver varmere. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En fremskrivning siger om {by} noget om normalen om tredive år, ikke om næste sommer. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Forskellen mellem scenarierne for {by} er mindre end forskellen mellem to naboår, og alligevel er den den, der tæller på lang sigt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, en fremskrivning for {by} kan, er at sige hvor meget og i hvilken retning; hvornår kan den ikke. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvad en varmere atmosfære betyder for {by}, afgøres lige så meget af beliggenheden som af graderne. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  climatetemp: {
    basis: [
      "Temperaturen over {by} flytter sig ikke jævnt hen over året: vinteren stiger hurtigere end sommeren. {Slags} ligger {beliggenhed}. {mekanik}.",
      "For {by} ses forskydningen tydeligst på antallet af frostdøgn og først derefter på årsgennemsnittet. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En grad mere i gennemsnit betyder for {by} mange flere lune nætter og kun lidt flere varme middage. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Natten flytter sig for {by} mere end dagen, og det er nætterne, der afgør, hvordan en varm periode føles. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der for {by} ændrer sig først, er yderpunkterne og ikke midten. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et årsgennemsnit skjuler for {by}, at marts og august ikke flytter sig lige meget. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  climateheat: {
    basis: [
      "Hvor ofte {by} får en varm periode, flytter sig hurtigere end hvor varm den enkelte bliver. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Varmerisikoen for {by} afgøres af nætterne: uden afkøling hober varmen sig op fra dag til dag. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To byer med samme middagstemperatur kan ligge langt fra hinanden i varmebelastning, og {by} afgøres af sin beliggenhed: {beliggenhed}. {mekanik}.",
      "Det, der gør en hedebølge hård i {by}, er fugten i luften lige så meget som tallet på måleren. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Byggede omgivelser slipper varmen langsommere end marker, og det er den forskel, der afgør, hvor hårdt varmen rammer {by}. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En varm uge rammer {by} hårdere, hvis den kommer tidligt på sommeren, end hvis den kommer sent. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  climaterain: {
    basis: [
      "Nedbøren over {by} flytter sig mindre i mængde end i form: færre, men kraftigere byger. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et årstal for nedbør siger om {by} ikke, om regnen kom som tredive grå dage eller som to skybrud. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinteren bliver for {by} vådere og sommeren mere ujævn, og det er to forskellige slags problemer. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der belaster kloakkerne i {by}, er timens regn og ikke månedens. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En varmere atmosfære kan bære mere vand, og over {by} ses det først på de kraftigste byger. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Tørre perioder og skybrud vokser for {by} samtidig, og det lyder kun modsat. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  climaterisk: {
    basis: [
      "Hvad en klimaforskydning betyder for {by}, afhænger af, hvor {slags} ligger: {beliggenhed}. {mekanik}.",
      "Risikoen for {by} er ikke graderne i sig selv, men hvad de gør ved vand, jord og afløb på netop dette sted. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To steder i samme region kan have vidt forskellig risiko, og {by} adskiller sig ved sin beliggenhed: {beliggenhed}. {mekanik}.",
      "For {by} er det sammenfaldet, der tæller: to påvirkninger på samme døgn gør mere end hver for sig. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der for {by} er værd at følge, er yderpunkterne og ikke gennemsnittet. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En risiko bliver for {by} først konkret, når den kobles til stedet selv – {beliggenhed}. {mekanik}.",
    ],
  },

  // ── VEJRARKIV ───────────────────────────────────────────────────────────────────────────
  history: {
    basis: [
      "Vejrarkivet for {by} får betydning ved siden af de mangeårige gennemsnit, ikke ved siden af sidste år. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En enkelt måling siger intet om {by} – rækken, sæson efter sæson, viser, om et år falder uden for. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Gårsdagens vejr i {by} kan først tydes med beliggenheden i hånden: {beliggenhed}. {mekanik}.",
      "Det, der faldt i {by} i går eller i sidste måned, siger først noget ved siden af rækken af årene inden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor usædvanlig en måned i {by} var, viser sig først ved siden af den samme måned i de tredive år inden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En våd måned i {by} kan bestå af to skybrud eller af tredive grå dage, og månedstallet røber ikke forskellen. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── LANGTIDSVARSEL ──────────────────────────────────────────────────────────────────────
  // `langtidsvarsel <by>` er stedbundet i 46 af 50 lister — det bredeste af alle målte ord —
  // og det er DMI's eget ord ("Odense - Langtidsvarsel"). Tallet i teksten er 14, aldrig 16.
  longrange: {
    basis: [
      "Et varsel 14 dage frem beskriver for {by} et mønster og ikke dage. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Længere end en uge frem er det kun mønsteret over {by}, der kan læses. {Slags} ligger {beliggenhed}. {mekanik}.",
      "På ugers sigt fortæller {by} sig gennem sin beliggenhed – {beliggenhed} – og ikke gennem en dato. {mekanik}.",
      "Jo længere frem, desto mindre lader {by} sig læse i dage og desto mere i mønstre. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To uger frem er retningen for {by} brugbar, og dagen er det ikke. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Jo længere et langtidsvarsel for {by} rækker, desto mere siger det om årstiden og desto mindre om døgnet. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── BEDSTE REJSETID ─────────────────────────────────────────────────────────────────────
  besttime: {
    basis: [
      "Den bedste tid at besøge {by} på afhænger af, hvad man vil der, og først derefter af temperaturen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvornår {by} viser sig fra sin bedste side, kan læses af sol, vind og nedbør pr. måned tilsammen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "For en rejse til {by} vejer sæsonmønsteret tungere end denne uges udsigt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvilken måned der er den bedste for {by}, hænger mere på vind og nedbør end på dagens højeste temperatur. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Den travleste sæson i {by} falder ikke altid sammen med den behageligste. {Slags} ligger {beliggenhed}. {mekanik}.",
      "For {by} er det bedste tidspunkt forskelligt alt efter formålet: en vandretur kræver noget andet end en eftermiddag udenfor. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
    vand: [
      "Den, der tager til {by} for {vand}s skyld, skal vide, at vandet halter en til to måneder efter luften: det er koldest sent på vinteren og varmest sent på sommeren. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── VARME ───────────────────────────────────────────────────────────────────────────────
  heat: {
    basis: [
      "Varme måles i {by} ikke på termometeret alene: luftfugtighed og vind laver tilsammen den temperatur, det føles som. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En nat, hvor det ikke kommer under tyve grader, er i {by} hårdere at komme igennem end eftermiddagen inden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om en varm dag i {by} også bliver lummer, hænger på fugten i luften og ikke på tallet på måleren. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To dage med samme temperatur føles forskellige i {by}, og forskellen ligger i fugt og vind. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Natten afgør i {by}, hvor tungt en hedebølge falder, for uden afkøling hober varmen sig op. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Skygge og vind gør i {by} mere mod varmen end et par grader mindre på termometeret. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── TØRKE OG BRANDFARE ──────────────────────────────────────────────────────────────────
  // `brandfare <by>` er svagt og tvetydigt i autofuldførelsen (det trækker brandvæsen og
  // bybrande), og `tørke <by>` trækker tørklæder og tørdokker. Det, der er en rigtig dansk
  // størrelse, er AFBRÆNDINGSFORBUDDET, og det er den, teksten knytter an til.
  fire: {
    basis: [
      "Faren for brand i naturen omkring {by} stiger efter en række tørre dage med vind, ikke efter én varm eftermiddag. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Tørke bygger sig op omkring {by} over uger og forsvinder ikke med én byge. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om bevoksningen omkring {by} er tør nok til at brænde, hænger på nedbøren i ugerne inden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et afbrændingsforbud omkring {by} følger ugers tørhed og ikke dagens varme. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En enkelt byge slukker ikke tørken omkring {by}: det øverste lag bliver vådt, laget under bliver knastørt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinden gør en naturbrand omkring {by} farligere, end varmen gør, fordi den flytter ilden. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── VEJRET I HØJDEN ─────────────────────────────────────────────────────────────────────
  // DANMARK HAR INGEN BJERGE, og skabelonen må ikke lade som om. Siden handler om luftlagene
  // over stedet — frostgrænsen, vinden i højden, skybasen — og det er sandt over et fladt land.
  mountain: {
    basis: [
      "Luften over {by} ændrer sig hurtigere end vejret på jorden: vind og temperatur et par hundrede meter oppe følger ofte noget andet end det, man mærker nede. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Over {by} falder frostgrænsen om vinteren jævnligt ned under skydækket, og det afgør, om nedbøren når jorden som regn eller som slud. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinden i højden over {by} står ofte anderledes end vinden i gadehøjde, både i retning og i styrke. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der sker et par hundrede meter over {by}, afgør som regel, hvad der kommer ned på jorden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Luften over {by} ligger i lag, og lagene bevæger sig hverken med samme fart eller i samme retning. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om nedbøren når {by} som regn eller som våd sne, afgøres nogle hundrede meter højere oppe. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── SOLCELLER ───────────────────────────────────────────────────────────────────────────
  // Ordet er SOLCELLER (Trends 42,81) og ikke "solenergi" (0,87). Målestokken er SOLTIMER, og
  // det er også det, siden tæller.
  solar: {
    basis: [
      "Udbyttet fra solceller i {by} hænger mindre på temperaturen end på, hvor mange timer solen faktisk skinner. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Soltimerne er ulige fordelt over året i {by}, og skydækket afgør mere end solens højde. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En kold, klar dag giver i {by} mere strøm fra tagets solceller end en lun, grå. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et anlæg i {by} tæller soltimer og ikke grader, og de to følges ikke ad hen over året. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Solceller i {by} yder mest på en klar dag om foråret, ikke på årets varmeste. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et tyndt skylag halverer endnu ikke udbyttet i {by}; et tæt lag gør. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── VIND ────────────────────────────────────────────────────────────────────────────────
  // VINDSTØDET er det danske ord (Trends 9,72 mod `vindstyrke` 0,70), og de danske varsler er
  // trinnene kuling, stormende kuling, storm. Ordet "blæst" står ikke her: med et bynavn er det
  // en koncertscene.
  wind: {
    basis: [
      "Det er vindstødene og ikke middelvinden, der i {by} afgør, om en dag er til at være ude i. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinden siger mere om, hvordan en dag i {by} føles, end temperaturen gør: et par trin op koster grader på den følte temperatur. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor hårdt det blæser i {by}, hænger først og fremmest på, hvad der står mellem stedet og havet. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Den samme vindstyrke føles forskellig i {by} alt efter retningen, for ikke alle retninger har samme tilløb. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vindretningen siger i {by} mere end farten, for det er den, der afgør, hvilken luft der kommer. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vindstødene ligger i {by} jævnligt halvdelen højere end middelvinden, og det er dem, der laver skaderne. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── MARKVEJR ────────────────────────────────────────────────────────────────────────────
  farming: {
    basis: [
      "For markerne omkring {by} vejer jordtemperaturen tungere end lufttemperaturen, og nattefrost ved jorden kommer før, end udsigten lader ane. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vækstsæsonen omkring {by} begynder, når jorden varmer op, ikke når luften gør. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om man kan komme på marken omkring {by}, hænger på fugten i det øverste lag jord. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinduet for markarbejde omkring {by} sættes snarere af jordfugten end af regnrisikoen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vækstsæsonen omkring {by} begrænses i begge ender af nattefrost og ikke af sommervarmen imellem. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Efter en våd uge er jorden omkring {by} før for blød at køre på end for våd at gro i. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── TERMIK ──────────────────────────────────────────────────────────────────────────────
  soaring: {
    basis: [
      "Termik over {by} opstår, hvor solen varmer jorden ujævnt op, og det er sjældent dér, kortet lader ane. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Skybasen over {by} afgør, hvor højt en flyvning kan komme, og den hænger ikke sammen med temperaturen på jorden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En god termikdag omkring {by} kræver sol, svag vind og tør luft på samme tid. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der standser termikken over {by}, er oftest et tyndt skylag og ikke manglende varme. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Over {by} sætter termikken ind nogle timer efter solopgang og falder sammen, før solen går ned. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vandet omkring {by} varmer ikke op som landet, og grænsen mellem de to er der, hvor dagens stigninger står. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── PROGNOSESIKKERHED ───────────────────────────────────────────────────────────────────
  confidence: {
    basis: [
      "Hvor sikker udsigten for {by} er, afhænger lige så meget af vejrtypen som af hvor mange døgn frem man ser. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Modellerne er mest enige om {by}, når vejret styres af et stort, roligt trykfelt, og mindst enige, når det styres af byger. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et varsel for {by} kan være sikkert på temperaturen og usikkert på nedbøren i samme døgn. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Spredningen mellem modellerne for {by} siger mere end den enkelte models tal. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et sted ved vand er sværere at ramme end et sted inde i landet, og {by} ligger {beliggenhed}. {mekanik}.",
      "Når modellerne for {by} er enige, er det ikke et bevis, men det er den bedste rettesnor, der findes. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── OVERSVØMMELSE ───────────────────────────────────────────────────────────────────────
  // Ordet er OVERSVØMMELSE (Trends 6,53) og ikke "stormflod" (0,38) — selv om stormfloden er
  // mekanismen. Og de stedbundne forslag hænger på ÅRSTAL (2023 i ti af 26 lister), altså på
  // den begivenhed, folk husker.
  flood: {
    basis: [
      "En oversvømmelse ved {by} skyldes sjældent regnen alene: det er sammenfaldet af vandstand, vind og mættet jord, der gør udslaget. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Hvor højt vandet står ved {by}, afgøres af, hvor længe vinden har stået på fra samme retning, og ikke af bølgehøjden. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Risikoen ved {by} skal læses i to dele: vandet, der kommer udefra, og vandet, der ikke kan komme væk. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Et skybrud fylder afløbene ved {by} på minutter; en forhøjet vandstand bygger sig op over døgn. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det farlige ved {by} er, når de to falder sammen: meget vand oppefra, mens vandet udenfor allerede står højt. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Jorden omkring {by} kan tage imod en vis mængde regn, og efter en våd uge er den grænse allerede nået, før bygen kommer. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
  river: {
    basis: [
      "Vandstanden i vandløbet ved {by} følger ikke dagens regn, men nedbøren i hele oplandet gennem de foregående døgn. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vandføringen forbi {by} topper senere end regnen, og jo større oplandet er, desto senere. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En våd uge opstrøms ses ved {by} først, når jorden deroppe ikke kan tage mere. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Om vandet ved {by} stiger, afgøres af to ting, der ikke har noget med hinanden at gøre: regnen i oplandet og vandstanden i udløbet. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vinterens høje vandstande ved {by} skyldes, at jorden er mættet og fordampningen er næsten holdt op. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Den samme regnmængde giver ved {by} vidt forskellig vandstand i juli og i januar. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── UDENDØRS ────────────────────────────────────────────────────────────────────────────
  outdoor: {
    basis: [
      "Om en dag i {by} er til at være ude i, afgøres af vind og fugt lige så meget som af temperaturen. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det bedste vindue på dagen i {by} ligger sjældent, hvor døgnets højeste temperatur ligger. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En gåtur eller en løbetur i {by} mærker vinden længe før termometeret. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Timerne, ikke døgnet, afgør i {by}, hvornår det kan betale sig at komme ud. {Slags} ligger {beliggenhed}. {mekanik}.",
      "To dage med samme udsigt kan i {by} være meget forskellige at være ude i, alt efter hvornår bygerne falder. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der i {by} som regel afgør en dag udenfor, er ikke om det regner, men hvor længe ad gangen. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },

  // ── BØLGER OG BADEVAND ──────────────────────────────────────────────────────────────────
  // Her er den danske efterspørgsel usædvanlig stedbundet: forslagene nævner havnen, fjorden,
  // stranden og kanalen ved navn (38 af 50 lister). `vandtemperatur` 8,98 og
  // `badevandstemperatur` 5,04 mod `bølger` 7,79. Skabelonen skrives KUN for steder ved vand.
  surf: {
    basis: [
      "Bølgerne ved {by} hænger mere på, hvor længe vinden har stået på fra samme retning, end på hvor hårdt den blæser lige nu. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Vandtemperaturen ved {by} halter en til to måneder efter luften: koldest sent på vinteren, varmest sent på sommeren. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Badevandet ved {by} skifter temperatur hurtigere end det åbne hav, fordi det er lavere. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Det, der afgør en badedag ved {by}, er vindretningen: pålandsvind giver bølger og koldere vand, fralandsvind det modsatte. {Slags} ligger {beliggenhed}. {mekanik}.",
      "En solrig dag i maj ved {by} siger intet om vandet, der stadig har vinterens temperatur. {Slags} ligger {beliggenhed}. {mekanik}.",
      "Bølgehøjden ved {by} bygger sig op over timer og lægger sig lige så langsomt igen, længe efter at vinden er løjet af. {Slags} ligger {beliggenhed}. {mekanik}.",
    ],
  },
};

/** Visningerne, der har en skabelon — for vogteren og for den, der vil vide, om det er værd at
 *  hægte sig på. */
export const DA_CITY_VIEWS = Object.keys(SKABELONER) as DaCityView[];

/** For vogteren: de rå skabeloner, så den læser KILDEN og ikke bare det, hashningen tilfældigt
 *  har rørt ved. */
export const DA_CITY_SKABELONER: Readonly<Record<DaCityView, Skabeloner>> = SKABELONER;

/** Et stabilt valg i [0, n) ud fra en streng.
 *
 *  `stableHash` blandes før modulo, fordi en rå hash mod et lille tal ENTARTER: paritetssummen
 *  af tegnene bliver til valget, og to steder med samme paritet ville trække den samme
 *  skabelon på hver eneste visning. Se [[stablehash-entartet-bei-kleinem-modulus]]. */
function valg(seed: string, n: number): number {
  const h = stableHash(seed);
  return ((h ^ (h >>> 7) ^ (h >>> 13)) >>> 0) % n;
}

function udfyld(skabelon: string, v: Record<string, string | undefined>): string {
  return skabelon.replace(/\{(\w+)\}/g, (hel, navn) => v[navn] ?? hel);
}

/** ", i Region Midtjylland" — eller tom, hvor det ville gentage stedets eget navn. Ingen dansk
 *  by hedder det samme som sin region, men reglen står her, fordi den koster intet og fordi
 *  den samme linje har reddet både det tyske og det nederlandske lag. */
function regionI(region: string, by: string): string {
  return region.toLowerCase().includes(by.toLowerCase()) ? "" : `, i ${region}`;
}

/** Stort begyndelsesbogstav på en dansk artikelform: "byen" → "Byen". */
function stort(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Det danske afsnit for én visning af ét dansk sted — eller undefined.
 *
 * Porten, i denne rækkefølge: sprog + land, kort, skabelon. Mangler én, er svaret undefined,
 * og den, der kalder, render præcis som før.
 */
export function daCityCopy(view: DaCityView, lang: string, place: DaStedRef): string | undefined {
  if (!erDaSide(lang, place.countryCode)) return undefined;
  const f = daStedFakta(place);
  if (!f) return undefined;
  return (
    daSkabelon(view, localizedCity(place.name, "da", place.countryCode), f, `${place.slug ?? place.name}|${view}`) ??
    undefined
  );
}

/** Den rå rendering uden porten — for vogteren, der skal gennemløbe hele tabellen. */
export function daSkabelon(view: DaCityView, by: string, f: DaStedFakta, frø: string): string | null {
  const pulje = SKABELONER[view];
  if (!pulje) return null;
  // BØLGER SKRIVES KUN VED VAND. Siden vises allerede kun, hvor der er havdata, men det er et
  // spørgsmål om modelgitteret, som ikke kan besvares her. En sætning om bølger under Herning
  // ville være vrøvl, og en skabelon kan ikke se forskel — kortet kan.
  if (view === "surf" && !f.vand) return null;
  const alle = f.vand ? [...pulje.basis, ...(pulje.vand ?? [])] : [...pulje.basis];
  // Mekanikken veksler på VISNINGENS RANG og ikke på en hash: det samme sted optræder på
  // seksogtyve visninger, og med en hash ville hver anden af dem lukke med den samme sætning.
  // Ved rangen ligger to nabovisninger med sikkerhed på hver sin tabel.
  const rang = DA_CITY_VIEWS.indexOf(view) + valg(f.beliggenhed, 4);
  // DEN FULDE BELIGGENHED KUN PÅ HVER TREDJE VISNING, den korte på resten. Målt over alle 50
  // steder og alle par af visninger for den samme by: med den fulde form overalt deler to
  // visninger i gennemsnit 40 % af deres seks-ords-rækker, og 48 % af parrene ligger over
  // 45 %. Med rotationen falder det til 31 % og 39 %. Det nederlandske lag, som det er
  // udsendt, ligger på 40 % og 47 % — det er husets niveau, og dette slår det. Rotationen
  // går på rangen og ikke på en hash, af samme grund som mekanikken: ved rangen ligger to
  // nabovisninger med sikkerhed i hver sin kombination.
  return udfyld(alle[valg(frø, alle.length)], {
    by,
    regionI: regionI(f.region, by),
    // HOVEDSIDEN FÅR ALTID DEN FULDE FORM. Dens afsnit er også portrættet, og portrættet er
    // det, composeMetaDesc skærer uddraget i søgeresultatet ud af — dér skal stedet stå helt.
    beliggenhed: view === "weather" || rang % 3 === 0 ? f.beliggenhed : f.naer,
    vand: f.vand,
    slags: f.slags,
    Slags: stort(f.slags),
    mekanik: rang % 2 === 0 ? f.eget : f.eget2,
  });
}

/**
 * Afsnittet til HOVEDSIDEN, som portræt — eller undefined.
 *
 * Kun for steder UDEN håndskrevet portræt: den, der kalder, skriver
 * `cityDescOverride(…) ?? daCityProfile(…)` og aldrig omvendt, præcis som i det tyske, det
 * franske og det nederlandske lag. Uden dette trin ville de seksogfyrre danske steder uden
 * portræt gå i SERP'en med den fælles skabelon skåret til 160 tegn — et sætningsfragment.
 */
export function daCityProfile(lang: string, place: DaStedRef): string | undefined {
  return daCityCopy("weather", lang, place);
}

// ══ TITLEN ═════════════════════════════════════════════════════════════════════════════════
//
// Budgettet er 49 enheder (TITLE_BODY_BUDGET), og det længste danske stednavn i tabellen er
// "Bornholms Regionskommune" med 24. Den fulde form passer altså ikke for alle, og derfor er
// titlen bygget som en STIGE: den længste form, der passer, vinder. Det er den samme form, den
// britiske og den nederlandske kampagne endte på, og grunden er målt — en titel uden
// skilletegn kan dækslet slet ikke korte, den kommer uafkortet igennem
// ([[titel-ohne-trennzeichen-ist-nicht-kuerzbar]]).
//
// Trinnene i rækkefølge, og hvad hvert af dem ofrer:
//
//   1  Vejret i {by} – i dag, i morgen og 14 dage     alle tre målte begreber
//   2  Vejret i {by} – i dag og 14 dage               uden `i morgen` (28 af 51)
//   3  Vejret i {by} – 14 dage                        uden `i dag` (25 af 51)
//   4  Vejret i {by}                                  kun stedet; 14 dage ofret
//
// Trin 4 nås kun af navne over 35 enheder og rammer i dag ingen af de 50.

const TITEL_STIGE: readonly ((by: string) => string)[] = [
  (by) => `Vejret i ${by} – i dag, i morgen og 14 dage`,
  (by) => `Vejret i ${by} – i dag og 14 dage`,
  (by) => `Vejret i ${by} – 14 dage`,
  (by) => `Vejret i ${by}`,
];

/** De rå titeltrin, for vogteren. */
export const DA_TITEL_STIGE = TITEL_STIGE;


/**
 * Titlen på hovedsiden for et dansk sted på dansk — eller undefined.
 *
 * Den fælles danske skabelon lovede "16-dages prognose". Det er nul målt efterspørgsel (Trends
 * DK 0,00; nul forekomster i 51 autofuldførelseslister), og den blev oven i købet skåret væk af
 * længdedækslet, så den aldrig nåede frem. Det, der manglede, var `14 dage` (29 af 51) og
 * `i morgen` (28 af 51). Se målingen i hovedet af denne fil.
 */
export function daCityTitle(label: string, lang: string, place: DaStedRef): string | undefined {
  if (!erDaSide(lang, place.countryCode)) return undefined;
  if (!daStedFakta(place)) return undefined;
  for (const trin of TITEL_STIGE) {
    const t = trin(label);
    if (titleWidth(t) <= TITLE_BODY_BUDGET) return t;
  }
  return TITEL_STIGE[TITEL_STIGE.length - 1](label);
}

/** De visninger, der har fået en egen dansk titel. Færre end skabelonerne: en titel skrives
 *  kun, hvor der er MÅLT et dansk ledeord for den. */
export type DaViewTitelVisning =
  | "air" | "nowcast" | "pollen" | "uv" | "heat" | "fire" | "farming" | "solar" | "surf"
  | "besttime" | "longrange" | "wind" | "flood" | "river" | "history" | "climate"
  | "mountain" | "soaring" | "confidence" | "outdoor" | "airhistory";

/** Titlerne, ét målt ledeord hver. Ledeordet står FØRST, så det overlever dækslet; halen er
 *  det, der må gå. */
const VISNING_TITLER: Readonly<Record<DaViewTitelVisning, string>> = {
  // `luftkvalitet <by> i dag` er den form, autofuldførelsen giver i de store byer — men med
  // Trends 1,08 er det en lille dansk efterspørgsel, otte gange mindre end UV. Titlen er kort
  // og lover ikke mere, end siden holder.
  air: "Luftkvalitet {by} – i dag og de næste døgn",
  airhistory: "Luftkvalitet {by} – historik og tendens",
  // LEDEORDET HER ER EFTERMÅLT, fordi det var det eneste, hvor den første måling og den anden
  // pegede hver sin vej. Fire ord, alle 50 steder, andel af lister hvor forslaget nævner stedet:
  //
  //     vejrradar  46/50   (Trends 4,62)        nedbør  45/50   (7,72)
  //     regnradar  43/50   (Trends 0,72)        radar   43/50
  //
  // Og de FAKTISKE forslag afgør det: `regnradar <by>` er tynd og ujævn — for Odense giver den
  // den tyske stavemåde "regenradar", for Esbjerg ingenting, for København omskrivningen
  // "radar regn kbh". Det, der bærer overalt, er det BARE ord radar hæftet på byen, som regel
  // med "vejr" eller et mærke foran: "radar århus", "dmi radar esbjerg", "vejr radar herning",
  // "vejr <by> radar" (9 af 51 i grundmålingen). "Vejrradar" bærer begge dele af den form.
  // `byger` og `nedbør` står i halen, fordi det er dem, siden faktisk viser.
  nowcast: "Vejrradar {by} – regn og byger time for time",
  // POLLENTAL, ikke pollenvarsel (23,09 mod 0,00). Konkurrenterne titler "Dagens pollental for
  // København". Arterne i halen, fordi de er det, et pollental består af.
  pollen: "Pollental {by} – i dag, birk og græs",
  // Konkurrenttitlen ordret: "UV-indeks i Aarhus i dag – time for time". Med bindestreg, som
  // hele markedet skriver det, og `indeks` og ikke `index` (8,49 mod 4,13).
  uv: "UV-indeks {by} – i dag og time for time",
  heat: "Hedebølge i {by} – sådan føles varmen",
  // Ikke "tørke" og ikke "brandfare" alene: begge trækker andet end vejr sammen med et bynavn.
  // Afbrændingsforbuddet er den danske størrelse, folk leder efter.
  fire: "Brandfare {by} – tørke og afbrændingsforbud",
  farming: "Markvejr {by} – jordtemperatur og nattefrost",
  // SOLCELLER (42,81), ikke "solenergi" (0,87). Soltimer er målestokken og det, siden tæller.
  solar: "Solceller {by} – soltimer og udbytte",
  // `vandtemperatur` 8,98 og `badevand` 4,58; begge er stærkt stedbundne (38 af 50).
  surf: "Badevand {by} – vandtemperatur og bølger",
  besttime: "Bedste rejsetid {by} – vejr måned for måned",
  // DMI's eget ord, og det bredest stedbundne af alle målte (46 af 50 lister).
  longrange: "Langtidsvarsel {by} – 14 dage frem",
  // VINDSTØD, ikke vindstyrke (9,72 mod 0,70). Ordet "blæst" er bandlyst: med et bynavn er det
  // en koncertscene.
  wind: "Vind i {by} – vindstød og retning",
  // `oversvømmelse` 6,53 mod `stormflod` 0,38 — stormfloden er mekanismen, oversvømmelsen er
  // ordet.
  flood: "Oversvømmelse {by} – vandstand og stormflod",
  river: "Vandstand {by} – vandføring i vandløbet",
  history: "Vejrarkiv {by} – vejret dag for dag",
  // IKKE "klimatabel" (tom i alle målte byer) og ikke `klima <by>` alene (overvejende politisk
  // på dansk). Måneden er det, der bærer.
  climate: "Klima i {by} – måned for måned",
  // Danmark har ingen bjerge, og titlen siger det, siden faktisk handler om.
  mountain: "Luften over {by} – vind og frostgrænse",
  soaring: "Termik {by} – skybase og stigninger",
  confidence: "Prognosesikkerhed {by} – hvor sikker er udsigten",
  outdoor: "Udendørsvejr {by} – gåtur, løb og cykel",
};

/** De rå titelskabeloner, for vogteren. */
export const DA_VISNING_TITLER: Readonly<Record<DaViewTitelVisning, string>> = VISNING_TITLER;

/**
 * Titlen på en sekundær visning for et dansk sted, på dansk — eller undefined. Samme port som
 * daCityTitle.
 *
 * DÆKSLET SIDDER HER OG IKKE HOS DEN, DER KALDER. Ruten skriver `daViewTitle(…) ?? ps(…)`, og
 * kun `ps()`-grenen løber gennem `maybeClampTitle` — en titel herfra ville ellers nå Next's
 * metadata uafkortet. Den samme påstand stod ordret i det tyske, det italienske og det græske
 * lag, og i alle tre var den forkert.
 */
export function daViewTitle(
  view: DaViewTitelVisning,
  label: string,
  lang: string,
  place: DaStedRef,
): string | undefined {
  if (!erDaSide(lang, place.countryCode)) return undefined;
  if (!daStedFakta(place)) return undefined;
  return clampTitle(udfyld(VISNING_TITLER[view], { by: label }), undefined, label);
}

/** ContextView → DaCityView for cityVerticalDescription, så beskrivelsen i søgeresultatet er
 *  den samme sætning, som står øverst på siden.
 *
 *  DEN VIGTIGSTE LINJE I TABELLEN ER `rain`: city-vertical-context kalder radarsiden `rain`,
 *  dette lag kalder den `nowcast`. Uden oversættelsen ville netop visningen med den største
 *  efterspørgsel som den eneste stå uden forsætning. På tysk side stod præcis denne linje
 *  mellem "virker" og "virker overalt undtagen dér". */
const VISNING_NAVNE: Readonly<Record<string, DaCityView>> = {
  air: "air", uv: "uv", solar: "solar", wind: "wind", farming: "farming", heat: "heat",
  fire: "fire", rain: "nowcast", mountain: "mountain", soaring: "soaring",
  confidence: "confidence", besttime: "besttime", flood: "flood", river: "river",
  longrange: "longrange", outdoor: "outdoor", surf: "surf",
};

export function daVerticalLead(view: string, lang: string, place: DaStedRef): string | undefined {
  const egen = VISNING_NAVNE[view];
  return egen ? daCityCopy(egen, lang, place) : undefined;
}

// ══ FAQ ════════════════════════════════════════════════════════════════════════════════════
//
// TO SPØRGSMÅL, BEGGE MED ET STEDBUNDET SVAR, og det er en bevidst begrænsning. Det nærliggende
// tredje spørgsmål ville være "hvor langt frem rækker udsigten for {by}" — men det svar er det
// samme for alle 50 steder, og halvtreds ens svar er præcis det tyndindholdsmønster, den
// britiske kampagne måtte rydde op i. Et FAQ-svar skal sige noget om STEDET.
//
// Hvorfor ingen månedsspørgsmål som i det britiske lag ("what is the wettest month in …"):
// de svar hviler dér på Met Office-normaler pr. by, og et tilsvarende dansk grundlag er ikke
// målt i denne omgang. At udlede dem ville give halvtreds gange "juli" og "februar" — sandt og
// værdiløst, nøjagtig den fælde den britiske første kørsel faldt i. Det er et åbent punkt, ikke
// et hul, der skal fyldes med et gæt.
//
// Her bruges EGN_MEKANIK og EGN_MEKANIK_2, som skabelonerne ovenfor med vilje IKKE bruger: i
// den løbende prosa ville en egnssætning være ordret ens for to byer af samme egn, men i et
// FAQ-svar står den sammen med stedets egen sætning, og de to kan ikke forveksles.

/** Spørgsmål og svar for et dansk sted på dansk. Tom liste uden for porten — den, der kalder,
 *  spreder bare resultatet ind i sin egen liste. */
export function daCityFaq(
  lang: string,
  place: DaStedRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!erDaSide(lang, place.countryCode)) return [];
  const f = daStedFakta(place);
  if (!f) return [];
  const by = cityLoc ?? localizedCity(place.name, "da", place.countryCode);
  const S = stort(f.slags);
  return [
    {
      q: `Hvad styrer vejret i ${by}?`,
      a: `Beliggenheden. ${S} ligger ${f.beliggenhed}. ${EGN_MEKANIK[f.egn]}. ${f.eget}.`,
    },
    {
      q: `Hvad adskiller vejret i ${by} fra resten af ${f.region}?`,
      a: `${f.eget2}. ${EGN_MEKANIK_2[f.egn]}. Det er den forskel, der gør, at en udsigt for ${f.region} under ét sjældent passer på ${by} i detaljen.`,
    },
  ];
}
