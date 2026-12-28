// ── DANSKE STEDER, KUN FOR DANSK ───────────────────────────────────────────────────────────
//
// Faste kendsgerninger pr. sted — region, egn, stedets egen beliggenhed og det vand, det
// ligger ved. Tabellen fodrer UDELUKKENDE sproget `da` og UDELUKKENDE Danmark (se DA_CC).
// Intet andet sprog og intet andet land læser den, og der oversættes ikke noget her: det er
// netop opgaven fra 09.10.2026 — at forbedre de DANSKE sider for DANSKE steder uden at røre
// de treogtredive andre sprog og uden at røre de danske sider for udenlandske steder.
//
// Søstermoduler med samme hus-mønster og samme port, bevidst: de-city-facts, fr-city-facts,
// nl-city-facts, gb-city-facts, us-city-facts.
//
// ── HVORFOR ET EGET LAG OG IKKE EN LINJE MERE I city-desc-overrides ────────────────────────
// Korpusset med byportrætter vogtes af city-desc-overrides.test.ts, der for HVER nøgle kræver
// alle fireogtredive sprog. Én dansk linje gør den vogter rød, og at skrive fireogtredive
// sprog er præcis det, opgaven udelukker. Laget står altså VED SIDEN AF korpusset: for `da` +
// Danmark går det FORUD, intet andet sted erstatter det noget.
//
// Korpusset har i dag fire danske portrætter (dk/copenhagen, dk/arhus, dk/odense, dk/aalborg).
// De bliver stående og læses FØRST; de øvrige seksoghalvtreds danske sider i sitemappet havde
// før dette lag ingen stedegen prosa på nogen visning.
//
// ── KANDIDATMÆNGDEN ER SITEMAPPET, IKKE EN HÅNDPLUKKET LISTE ───────────────────────────────
// Målt 09.10.2026 på den levende sitemap (alle 21 chunks hentet og udtrukket): Danmark har
// **55 slugs** under `/weather/denmark/`, hvoraf fem er regionsnav (capital-region,
// central-jutland, north-denmark, south-denmark, zealand) og 50 er steder. Tabellen her
// dækker de 50. Det er den indekserbare flade OG den kanoniske slug, så en nøgle kan ikke
// være opfundet — den fejl, der har kostet andre kampagner fjorten nøgler, se
// [[erfundener-slug-bei-namensgleichheit]].
//
// Gulvet ligger ved ca. 21.000 indbyggere: Haderslev (22.011) er med, Birkerød (20.877) er
// ikke. Det er et GLOBALT befolkningsgulv, ikke et dansk — byer som Skive, Nykøbing Falster,
// Nyborg, Aabenraa, Thisted og Rønne findes som sider, men står ikke i sitemappet og er
// derfor ikke indekserbare i dag. De er bevidst udeladt: tekst på en noindex-side er usynlig
// ([[indexboden-entscheidet-wer-text-bekommt]]).
//
// ── HVORFOR INGEN KLIMATYPE, OG HVAD DER ER I STEDET ───────────────────────────────────────
// Hele Danmark har ÉT klima (tempereret kystklima). Et felt `klima` ville bære samme værdi for
// alle 50 steder og dermed ikke adskille noget — og et felt, der ikke adskiller noget, er
// præcis det, der i det franske lag gav 841 ordret ens afsnit.
//
// Det, der i Danmark faktisk skiller sted fra sted, er LÆ OG VAND: hvor langt man står fra
// Vesterhavet, om man ligger foran eller bag Den Jyske Højderyg, om man har en fjord, et
// bælte, et sund eller ingenting imellem sig og den fremherskende vestenvind. Det er feltet
// `egn`, og det er sandt ved hver eneste crawl.
//
// `vand` bærer kun et vand, stedet FAKTISK ligger ved. Grunden til at have det: `vandtemperatur
// <by>` er i den danske autofuldførelse et ægte, stedbundet spørgsmål, der nævner vandet ved
// NAVN — havnen, fjorden, kanalen, stranden (38 af 50 lister, se da-city-copy). Udfyldt i
// hånden og aldrig udledt af `beliggenhed`: et regex på "fjord" ville give Hedensted en fjord,
// det ligger tyve kilometer fra.
import { slugify } from "@/lib/slug";

/** Landekoden, "Danmark" står for her — og der er præcis én.
 *
 *  DE FARLIGE NEGATIVE TILFÆLDE ER RIGSFÆLLESSKABET. `lang-country.ts` regner under `da` også
 *  **GL** og **FO**. Grønland er arktisk og subarktisk, Færøerne ligger midt i Nordatlanten
 *  med en helt anden nedbørsmængde og et helt andet varslingsvæsen. Ingen sætning i denne
 *  tabel om bøgeskov, nattefrost i april, Den Jyske Højderyg eller Østersøen er sand i Nuuk
 *  eller i Tórshavn, og en region ved navn "Region Midtjylland" findes ikke dér.
 *
 *  Vogteren tester derfor de NEGATIVE tilfælde, ikke de positive. */
export const DA_CC: ReadonlySet<string> = new Set(["DK"]);

/** Egnen — den danske størrelse, der afgør et steds vejr. En TYPE, ikke en temperatur: den er
 *  sand ved hver crawl og forældes ikke.
 *
 *  Tolv typer og ikke fem. Grunden er målt og ikke en smagssag: Danmark har ét klima, så hvis
 *  typen er grov, trækker to tilfældige steder den samme mekaniksætning. Tolv typer med hver
 *  to formuleringer giver fireogtyve mekaniksætninger over 50 steder — og oven i det har HVERT
 *  sted to egne sætninger (`eget`, `eget2`), så skelettet er det eneste, to byer deler. */
export type Egn =
  | "vestkyst"         // Vesterhavet og Vadehavet — åben vestvendt kyst, tidevand
  | "vestjylland"      // vest for Den Jyske Højderyg: hedeslette, mest nedbør i landet
  | "soehoejland"      // højderyggen selv og Søhøjlandet — landets højest beliggende byer
  | "oestjylland"      // Østjyllands fjorde og Kattegatkysten, i læ bag højderyggen
  | "limfjord"         // Limfjorden, der skærer Jylland over fra hav til hav
  | "vendsyssel"       // nord for Limfjorden, mellem Skagerrak og Kattegat
  | "fyn"              // Fyn og Det Sydfynske Øhav
  | "sydjylland"       // Als, Sundeved og Flensborg Fjord — østersøvendt
  | "oeresund"         // Øresundskysten: smalt vand, svensk kyst i sigte
  | "hovedstadsegnen"  // Vestegnen og de indre forstæder på moræneleret, uden egen kyst
  | "nordsjaelland"    // skovlandet inde i Nordsjælland
  | "sjaelland"        // det øvrige Sjælland: fjordbund, bæltkyst og indland
  | "sydhavsoerne"     // Lolland og Falster — lavest, tørrest og mest solbeskinnet
  | "bornholm";        // granitøen længst mod øst i Østersøen

/** Hvad stedet ER, som et sætningsled med bestemt artikel: "byen", "bydelen", "kommunen".
 *
 *  FELTET FINDES, FORDI EN SKABELON IKKE KAN SE DET, og det er en målt fejl og ikke en
 *  stilregel. I den engelske kampagne sagde nitten skabeloner "The city lies …" om 1.944
 *  amerikanske steder, hvoraf mange er landsbyer ([[vorlage-darf-die-ortsklasse-nicht-behaupten]]),
 *  og i den britiske kaldte en skabelon hver småby "the city"
 *  ([[vorlage-nannte-jede-kleinstadt-die-stadt]]). Her gælder det samme: "byen" passer på
 *  Odense og ikke på Indre By, på Lolland Kommune eller på Klinteby Frihed.
 *
 *  Ingen standardværdi. Feltet er PÅKRÆVET, så hver af de 50 rækker har måttet tage stilling,
 *  og vogteren kan tælle det. */
export type Slags = "byen" | "bydelen" | "forstaden" | "kommunen" | "området";

export interface DaStedFakta {
  /** Regionen, skrevet som den danske SERP skriver den: "Region Midtjylland".
   *
   *  STÅR I PROSAEN, ALDRIG I EN TITEL, og det er målt 09.10.2026 på de ti første resultater
   *  for "vejr københavn" og "vejr herning". De danske markedsledere — DMI, TV 2 Vejret, yr.no,
   *  vejrogradar.dk — nævner den IKKE i titlen; kun de to internationale skabeloner gør
   *  (Foreca: "Vejret i Herning, Region Midtjylland", Meteored: "Vejrudsigt for Herning,
   *  Midtjylland"). Det danske marked sorterer ikke sine byer efter forvaltningslaget.
   *  Værdierne er taget fra stedets EGEN brødkrumme i databasen (admin1) og oversat, ikke
   *  gættet. */
  region: string;
  /** Hvad stedet er. Se `Slags`. */
  slags: Slags;
  egn: Egn;
  /** En FORHOLDSORDSFORBINDELSE, der placerer stedet, klar til at stå efter et komma:
   *  "ved bunden af Vejle Fjord". Aldrig en sætning, aldrig et udsagnsord — den sættes ind i
   *  sætninger, hvis grundled står et andet sted.
   *
   *  PÅKRÆVET I HVER ENESTE SKABELON, og det er et strukturelt krav og ikke en stilpræference.
   *  I det franske lag gav den første udgave 841 ordret ens afsnit ud af 3.003, fordi
   *  treogtredive kommuner delte departement, region OG klimatype. I Danmark er den risiko
   *  STØRRE, ikke mindre: der er ét klima og fjorten egne, så to tilfældige steder deler
   *  `region` og `egn` langt oftere, end to franske kommuner delte deres departement. Den egne
   *  beliggenhed er det eneste, der holder dem adskilt. */
  beliggenhed: string;
  /** DEN KORTE FORM af beliggenheden: to til fem ord, der stadig placerer stedet.
   *
   *  DEN FINDES AF EN MÅLT GRUND. Det samme sted optræder på seksogtyve visninger, og hvis
   *  hver af dem bar den fulde beliggenhed OG den samme mekaniksætning, ville to visninger af
   *  samme by dele op mod fire femtedele af deres seks-ords-rækker — en læser, der klikker fra
   *  UV til luftkvalitet, ville læse den samme halen to gange. Målt over alle 50 steder og
   *  alle par af visninger: med den fulde form overalt er gennemsnittet 40 % og 48 % af parrene
   *  ligger over 45 %; med den korte form på to tredjedele af visningerne falder det til 31 %
   *  og 39 %. Til sammenligning ligger det nederlandske lag, som det er udsendt, på 40 % og
   *  47 % — det er altså husets niveau, og den korte form slår det.
   *
   *  Skrevet i hånden og ALDRIG skåret ud af `beliggenhed` ved første komma: det ville give
   *  "for enden af fjorden" uden at sige hvilken. */
  naer: string;
  /** Det vand, stedet LIGGER VED, med den form det nævnes i: "Øresund", "Limfjorden",
   *  "Vejle Fjord". Fraværende hvor der ikke er noget — reglen retter, den opfinder ikke. */
  vand?: string;
  /** ÉT vejrtræk, der hører til dette sted og ikke til noget andet. Fuld HOVEDSÆTNING, med
   *  stort begyndelsesbogstav og UDEN punktum — samme kontrakt som EGN_MEKANIK, så den kan stå
   *  alle de steder, den kan.
   *
   *  HVORFOR FELTET FINDES. Med kun `egn` som mekanik ville to byer af samme egn trække ordret
   *  samme sætning: Vejle og Kolding ligger begge for enden af en østjysk fjord, Ballerup og
   *  Glostrup begge på Vestegnen. En anden FORMULERING af den samme tanke hjælper ikke — en
   *  anden INDGANG pr. sted gør. Det er den samme lære, den tyske kampagne drog over 603
   *  steder, og den nederlandske over 230.
   *
   *  INGEN TAL I DISSE SÆTNINGER. Mekanismer ældes ikke; millimeter og grader gør, og de kan
   *  ikke efterprøves ved hver crawl. De to undtagelser er faste geografiske mål (bredden af
   *  Øresund ved Helsingør) og én dateret begivenhed (skybruddet over København 2. juli 2011),
   *  som begge er uforanderlige. */
  eget: string;
  /** Det ANDET vejrtræk, med en anden INDGANG end det første.
   *
   *  Hvorfor der måtte komme to og ikke én: stedet optræder på femogtyve visninger. Med én
   *  egen sætning og en egnssætning på resten ville halvdelen af visningerne bære noget, to
   *  byer af samme egn deler. Med to egne sætninger bærer hver visning noget, der kun gælder
   *  her, og det eneste to byer så deler, er skabelonskelettet.
   *
   *  ANDEN INDGANG, ikke en anden formulering: hvor `eget` handler om vind, handler `eget2` om
   *  vand, jordbund, tåge eller frost. Samme kontrakt som `eget`: fuld hovedsætning, stort
   *  begyndelsesbogstav, intet punktum. */
  eget2: string;
}

/** Nøglerne er `dk/<slug>` med små bogstaver, ligesom i city-desc-overrides: den slug,
 *  databasen selv bruger i sin kanoniske sti.
 *
 *  BEMÆRK DE ENGELSKE OG DE OMSKREVNE NAVNE I STEDDATABASEN. København står der som
 *  "Copenhagen", så nøglen er `dk/copenhagen` og ikke `dk/koebenhavn`; Århus er `dk/arhus`
 *  (uden "aa"), Køge er `dk/koge`, Næstved `dk/naestved`, Hørsholm `dk/horsholm`. Alle 50
 *  nøgler her er taget ORDRET fra sitemappet den 09.10.2026, ikke dannet af et navn — det er
 *  præcis den fælde, der i den franske kampagne kostede fire nøgler, og vogteren holder den
 *  lukket ved at tælle rækkerne mod den liste, der er hentet. */
export const DA_STEDER: Readonly<Record<string, DaStedFakta>> = {
  // ── Region Hovedstaden: Øresundskysten ───────────────────────────────────────────────────
  "dk/copenhagen": {
    region: "Region Hovedstaden", slags: "byen", egn: "oeresund", vand: "Øresund",
    naer: "ved Øresund",
    beliggenhed: "ved Øresund, fordelt over det østligste Sjælland og Amager",
    eget: "Murene og asfalten holder på dagens varme, så en sommernat i de indre kvarterer slutter adskillige grader over den, forstæderne får",
    eget2: "Byen har sit eget skybrudsminde fra 2. juli 2011, og det var ikke en langvarig regn, men to timer, hvor afløbene ikke kunne følge med",
  },
  "dk/indre-by": {
    region: "Region Hovedstaden", slags: "bydelen", egn: "oeresund", vand: "Københavns Havn",
    naer: "mellem Søerne og havnen",
    beliggenhed: "mellem Søerne og havneløbet, i den ældste og tættest bebyggede del af hovedstaden",
    eget: "Så tæt bebygget når vinden sjældent gaderne med den styrke, den har over havnen, men i de lange gadeforløb kan den til gengæld tage fart",
    eget2: "Brolægning og facader afgiver varme til langt ud på natten, og det er her i landet, forskellen mellem by og omegn er størst",
  },
  "dk/charlottenlund": {
    region: "Region Hovedstaden", slags: "forstaden", egn: "oeresund", vand: "Øresund",
    naer: "på Øresundskysten nord for hovedstaden",
    beliggenhed: "på Øresundskysten nord for hovedstaden, med strandparken ud mod sundet",
    eget: "Søndenvinden kommer hertil hen over hovedstaden og bærer dens varme med sig, mens østenvinden kommer direkte fra vandet og er køligere hele sommeren",
    eget2: "Skovene og de store haver bagved holder på fugten, så dug og morgentåge ligger længere her end nogle få kilometer inde i landet",
  },
  "dk/horsholm": {
    region: "Region Hovedstaden", slags: "byen", egn: "oeresund", vand: "Øresund",
    naer: "ved Rungsted på Øresundskysten",
    beliggenhed: "på Øresundskysten mellem Rungsted Havn og Usserød Å",
    eget: "Kysten vender mod øst, og det er den retning, der om vinteren bringer den rå, fugtige luft ind fra åbent vand",
    eget2: "Mellem kysten og skovene bagved opstår der i stille forårsnætter en kølig stribe, hvor frosten bider senere end inde i landet",
  },
  "dk/helsingor": {
    region: "Region Hovedstaden", slags: "byen", egn: "oeresund", vand: "Øresund",
    naer: "ved Øresunds smalleste sted",
    beliggenhed: "ved Øresunds smalleste sted, hvor der er omtrent fire kilometer over til Helsingborg",
    eget: "Sundet trækker sig sammen her, og vinden gør det samme: en nordlig strømning får ekstra fart gennem indsnævringen",
    eget2: "Den svenske kyst ligger så tæt, at en byge kan ses længe, før den ankommer, og mange af dem opløses undervejs over vandet",
  },

  // ── Region Hovedstaden: hovedstadsegnen uden egen kyst ───────────────────────────────────
  "dk/frederiksberg": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen",
    naer: "på morænebakken midt i hovedstaden",
    beliggenhed: "på morænebakken midt inde i hovedstaden, omsluttet af København til alle sider",
    eget: "Det højere leje giver en smule mere vind end i de lavtliggende havnekvarterer, og en smule mindre tåge",
    eget2: "Haverne og de store parker er det eneste, der køler her, og i en hedebølge er forskellen til de træløse gader målbar",
  },
  "dk/valby": {
    region: "Region Hovedstaden", slags: "bydelen", egn: "hovedstadsegnen",
    naer: "på højdedraget ned mod havnen",
    beliggenhed: "på Valby Bakke, der skråner ned mod havnen og Kalvebod",
    eget: "Hældningen ned mod vandet betyder, at kold luft om natten løber væk fra de øvre gader og samler sig nederst",
    eget2: "Bakken ligger nøjagtig i den retning, bygerne kommer fra om vinteren, og de taber en del af deres indhold på vejen op",
  },
  "dk/vanlose": {
    region: "Region Hovedstaden", slags: "bydelen", egn: "hovedstadsegnen",
    naer: "nordvest for Københavns centrum",
    beliggenhed: "inde i landet nordvest for Københavns centrum, mellem Damhussøen og Harrestrup Å",
    eget: "Luften har hele byen imellem sig og Øresund, og en østenvind har derfor tabt sin kølighed, før den når frem",
    eget2: "Søen og ådalen giver et bånd af fugtig luft, hvor tågen i efteråret holder sig længere end i gaderne omkring",
  },
  "dk/rodovre": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen", vand: "Harrestrup Å",
    naer: "vest for København ved Harrestrup Å",
    beliggenhed: "på det flade land vest for København, langs Harrestrup Å og Damhusengen",
    eget: "Det åbne engdrag midt i bebyggelsen er den koldeste plet i omegnen om natten, fordi den tunge luft løber derned",
    eget2: "Åen tager vandet fra en stor del af Vestegnen, og efter et skybrud ses det på vandstanden længe efter, at regnen er stoppet",
  },
  "dk/hvidovre": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen", vand: "Køge Bugt",
    naer: "ud til Køge Bugt sydvest for København",
    beliggenhed: "ud til Køge Bugt sydvest for København, mellem Kalveboderne og Vestegnen",
    eget: "Bugten åbner sig mod sydøst, og det er den retning, der giver både den højeste vandstand og den køligste sommerformiddag",
    eget2: "Landet her ligger så lavt, at forskellen mellem en almindelig og en forhøjet vandstand mærkes på engene før på gaderne",
  },
  "dk/avedore": {
    region: "Region Hovedstaden", slags: "bydelen", egn: "hovedstadsegnen", vand: "Køge Bugt",
    naer: "på den inddæmmede flade ved Køge Bugt",
    beliggenhed: "ud mod Køge Bugt på den inddæmmede flade syd for Hvidovre",
    eget: "På den inddæmmede flade er der intet, der bryder vinden, og styrken ligger mærkbart over den inde i bebyggelsen",
    eget2: "Med lavt land og vand til tre sider sætter nattekulden sig sjældnere her end et par kilometer inde i landet",
  },
  "dk/glostrup": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen",
    naer: "midt på Vestegnen",
    beliggenhed: "midt på Vestegnen, på det åbne moræneland mellem København og Roskilde",
    eget: "Uden kyst eller skov til at bryde strømmen kommer vestenvinden hertil næsten uhindret",
    eget2: "På det flade lerland løber regnvandet langsomt bort, og efter en våd uge står det længere i lavningerne end på sandet længere vestpå",
  },
  "dk/ballerup": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen",
    naer: "på den nordlige Vestegn",
    beliggenhed: "på den nordlige del af Vestegnen, ved Måløv og mosedragene mod Værebro Å",
    eget: "Mosestrækningerne nordpå er lavere end bebyggelsen og samler den kolde luft, så den første nattefrost om efteråret kommer dér",
    eget2: "Afstanden til begge kyster er her på sit største for hovedstadsområdet, og det ses om sommeren på de højeste eftermiddagstemperaturer",
  },
  "dk/albertslund": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen", vand: "Store Vejleå",
    naer: "på Vestegnen ved Store Vejleådal",
    beliggenhed: "på Vestegnen omkring Store Vejleådal, uden kyst til nogen side",
    eget: "Ådalen skærer sig gennem bebyggelsen og virker som en rende for kold luft, der om natten løber mod syd",
    eget2: "Så langt fra vandet begynder foråret tidligere her end på kysten, og efteråret slutter til gengæld hurtigere",
  },
  "dk/taastrup": {
    region: "Region Hovedstaden", slags: "byen", egn: "hovedstadsegnen",
    naer: "på Hedeboegnen vest for København",
    beliggenhed: "på Hedeboegnen vest for København, på det højeste af det flade sjællandske lerland",
    eget: "Det lille løft over omgivelserne rækker til, at bygerne her får en smule mere ud af sig end nede ved kysten",
    eget2: "Det åbne agerland omkring giver de klareste nætter på egnen, og dermed de dybeste temperaturfald fra aften til morgen",
  },

  // ── Nordsjælland ─────────────────────────────────────────────────────────────────────────
  "dk/hillerod": {
    region: "Region Hovedstaden", slags: "byen", egn: "nordsjaelland", vand: "Slotssøen",
    naer: "i det nordsjællandske skovland",
    beliggenhed: "inde i det nordsjællandske skovland, mellem Slotssøen og Gribskov",
    eget: "Slotssøen og de våde enge vest for byen fodrer en morgendis, der sjældent når ud over skovbrynet",
    eget2: "Søen og de våde enge giver en morgentåge, der om efteråret kan holde sig til hen ad middag, mens kysten for længst er fri",
  },
  "dk/allerod": {
    region: "Region Hovedstaden", slags: "byen", egn: "nordsjaelland",
    naer: "midt i det nordsjællandske indland",
    beliggenhed: "i det skovklædte indland mellem Tokkekøb Hegn og Store Dyrehave",
    eget: "Den indlandsagtige beliggenhed midt mellem to kyster giver den største forskel mellem dag og nat, man finder i Nordsjælland",
    eget2: "Mellem skovene ligger lavninger, hvor kold luft samler sig, og hvor frosten om foråret varer uger længere end et par kilometer væk",
  },

  // ── Region Sjælland ──────────────────────────────────────────────────────────────────────
  "dk/roskilde": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland", vand: "Roskilde Fjord",
    naer: "for enden af Roskilde Fjord",
    beliggenhed: "for enden af Roskilde Fjord, hvor det smalle vand skærer sig ind i Sjælland",
    eget: "Fjorden ligger nord-syd, og en nordlig strømning presser vandet hele vejen ned til bunden, hvor byen ligger",
    eget2: "Det smalle vand er hurtigere om at skifte temperatur end et åbent hav, så fjorden følger årstiden tættere end Kattegat gør",
  },
  "dk/koge": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland", vand: "Køge Bugt",
    naer: "i bunden af Køge Bugt",
    beliggenhed: "i bunden af Køge Bugt, hvor Køge Å løber i havet",
    eget: "Bugten er formet som en tragt mod nordvest, og en østlig kuling skubber vandet derind, hvor byen ligger lavest",
    eget2: "Åen og de våde enge bag havnen holder på fugten, og det er dér, aftentågen om efteråret begynder",
  },
  "dk/greve": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland", vand: "Køge Bugt",
    naer: "langs Køge Bugts strandkant",
    beliggenhed: "langs Køge Bugts strandkant mellem hovedstaden og Køge",
    eget: "Strandengene foran bebyggelsen er det første, der mærker en forhøjet vandstand, og de er med vilje lagt som en bræmme",
    eget2: "Søndenvinden har her mere end ti kilometer åbent vand at tage fart over, inden den rammer kysten",
  },
  "dk/holbaek": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland", vand: "Holbæk Fjord",
    naer: "ved Isefjordens inderste arm",
    beliggenhed: "ved den inderste arm af Isefjorden, der skærer sig ind fra nord",
    eget: "Så langt inde i fjordsystemet når havets bevægelse kun svagt, og vandet her er mærkbart lunere om sommeren end ude i Kattegat",
    eget2: "Landet stiger bag byen, og den kolde luft fra markerne løber om natten ned mod fjorden og lægger sig over havnen",
  },
  "dk/ringsted": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland",
    naer: "midt på Sjælland",
    beliggenhed: "midt på Sjælland, længere fra kysten end nogen anden by på øen",
    eget: "Jernbaneknudepunktet ligger på det højeste af den midtsjællandske slette, og netop derfor rammer rimen her markerne før kysterne",
    eget2: "Det flade agerland omkring giver intet læ, men heller ingen fugtkilde, så tågen bliver sjældnere her end i ådalene mod syd",
  },
  "dk/slagelse": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland",
    naer: "på Vestsjælland nær Storebælt",
    beliggenhed: "på Vestsjælland nogle kilometer inde i landet fra Storebælt",
    eget: "Vestenvinden kommer ind over Storebælt uden at møde noget, og den sidste strækning ind til byen tager ikke farten af den",
    eget2: "Storebæltsbroen står åbent i vinden, og en kuling, der lukker den, mærkes her som en helt almindelig frisk dag",
  },
  "dk/naestved": {
    region: "Region Sjælland", slags: "byen", egn: "sjaelland", vand: "Susåen",
    naer: "ved Susåen på Sydsjælland",
    beliggenhed: "ved Susåen et stykke inde i landet fra Karrebæksminde Bugt",
    eget: "Åen afvander det meste af Sydsjælland, så en regnvejrsuge opstrøms ses først på vandstanden her nogle døgn senere",
    eget2: "Ådalen er en kold rende om natten, og rimfrosten begynder i den, mens de højere kvarterer endnu er frostfri",
  },
  "dk/klinteby-frihed": {
    region: "Region Sjælland", slags: "området", egn: "sjaelland", vand: "Smålandsfarvandet",
    naer: "på den sydvestsjællandske kyst",
    beliggenhed: "på den sydvestsjællandske kyst ud mod Smålandsfarvandet",
    eget: "Vandet her er lavt og lukket inde mellem øerne, og det varmer derfor hurtigere op om foråret end de åbne farvande",
    eget2: "Kysten vender mod syd, og det er den side af Sjælland, hvor en østlig storm giver den højeste vandstand",
  },

  // ── Sydhavsøerne ─────────────────────────────────────────────────────────────────────────
  "dk/lolland-kommune": {
    region: "Region Sjælland", slags: "kommunen", egn: "sydhavsoerne", vand: "Østersøen",
    naer: "vest på Lolland",
    beliggenhed: "mellem Nakskov Fjord i vest og Femern Bælt i syd",
    eget: "Her ligger landets laveste marker, nogle af dem under havets niveau, og diget mod syd er grunden til, at de kan dyrkes",
    eget2: "Kysten mod syd er den, en østlig efterårsstorm presser vandet op imod, og det er derfor, diget er bygget netop der",
  },
  "dk/guldborgsund-kommune": {
    region: "Region Sjælland", slags: "kommunen", egn: "sydhavsoerne", vand: "Guldborgsund",
    naer: "ved sundet mellem Lolland og Falster",
    beliggenhed: "på begge sider af det smalle sund mellem Lolland og Falster",
    eget: "Sundet er langt og smalt og vender nord-syd, så vinden følger det og bliver stærkere midtvejs end ved begge ender",
    eget2: "Falstersiden ligger i læ af Lolland for den vestlige vind, og det er den side, hvor sommerdagene bliver varmest",
  },
  "dk/bornholms-regionskommune": {
    region: "Region Hovedstaden", slags: "kommunen", egn: "bornholm", vand: "Østersøen",
    naer: "på granitøen i Østersøen",
    beliggenhed: "på granitøen i Østersøen, længere mod øst end noget andet dansk land",
    eget: "Øen ligger så langt ude, at den har landets højeste soltal, mens resten af Danmark ligger under skyerne fra vest",
    eget2: "En østenvind henover åbent, isfrit vand om vinteren giver her bygesne, som fastlandet sjældent ser",
  },

  // ── Fyn ──────────────────────────────────────────────────────────────────────────────────
  "dk/odense": {
    region: "Region Syddanmark", slags: "byen", egn: "fyn", vand: "Odense Å",
    naer: "midt på Fyn",
    beliggenhed: "midt på Fyn ved Odense Å, en halv snes kilometer fra Odense Fjord",
    eget: "Afstanden til Lillebælt og til Storebælt er den samme, og det er grunden til, at sommerdagene her bliver varmere end ude ved kysterne",
    eget2: "Ådalen gennem byen er en kold rende om natten, og den første rim om efteråret lægger sig dér og ikke på de højere kvarterer",
  },
  "dk/svendborg": {
    region: "Region Syddanmark", slags: "byen", egn: "fyn", vand: "Svendborgsund",
    naer: "ved Svendborgsund",
    beliggenhed: "ved Svendborgsund over for Tåsinge, med Det Sydfynske Øhav udenfor",
    eget: "Øhavet udenfor er lavvandet og fuldt af øer, og de bryder bølgen, længe før den når sundet",
    eget2: "Bakkerne bag byen skråner stejlt ned mod vandet, og om vinteren bliver det til en kold luftstrøm, der løber ned gennem gaderne",
  },
  "dk/faaborg-midtfyn-kommune": {
    region: "Region Syddanmark", slags: "kommunen", egn: "fyn", vand: "Det Sydfynske Øhav",
    naer: "på det bakkede Sydfyn",
    beliggenhed: "på det bakkede land mellem Ringe og øhavskysten i syd",
    eget: "Her ligger Fyns højeste land, og en sydvestlig strømning presses op over bakkerne og giver mere nedbør her end på den flade del af øen",
    eget2: "Fra bakkerne ned til kysten er der kun få kilometer, og forskellen i nattetemperatur mellem top og strand kan på en klar nat være flere grader",
  },

  // ── Sønderjylland ────────────────────────────────────────────────────────────────────────
  "dk/sonderborg": {
    region: "Region Syddanmark", slags: "byen", egn: "sydjylland", vand: "Alssund",
    naer: "ved Alssund",
    beliggenhed: "ved Alssund, hvor Als og Sundeved næsten rører hinanden, med Flensborg Fjord udenfor",
    eget: "Det er hertil, en østlig storm over Østersøen skubber vandet, og den højeste vandstand opstår, når vinden har haft dage til at bygge den op",
    eget2: "Als ligger i læ bag Jylland for vestenvinden, og det er grunden til, at egnen hører til de lunere og tørrere i landet",
  },
  "dk/haderslev": {
    region: "Region Syddanmark", slags: "byen", egn: "oestjylland", vand: "Haderslev Fjord",
    naer: "for enden af Haderslev Fjord",
    beliggenhed: "for enden af den lange, smalle Haderslev Fjord, ti kilometer inde fra Lillebælt",
    eget: "Fjorden er så snæver, at en østenvind presser vandet sammen på vej ind og får det til at stige mest netop dér, hvor byen ligger",
    eget2: "Tunneldalen omkring fjorden har stejle sider, og den kolde luft fra markerne ovenfor løber om natten ned i den",
  },

  // ── Østjylland: fjordene og Kattegatkysten ───────────────────────────────────────────────
  "dk/kolding": {
    region: "Region Syddanmark", slags: "byen", egn: "oestjylland", vand: "Kolding Fjord",
    naer: "ved bunden af Kolding Fjord",
    beliggenhed: "ved bunden af Kolding Fjord, hvor dalen fra vest munder ud i Lillebælt",
    eget: "Dalen ind i landet virker som en tragt for vestenvinden, der tager fart på det sidste stykke ned mod havnen",
    eget2: "Fjordbunden er lav og lukket, og højvande dér er sjældnere et spørgsmål om bølger end om, hvor længe vinden har stået på",
  },
  "dk/fredericia": {
    region: "Region Syddanmark", slags: "byen", egn: "oestjylland", vand: "Lillebælt",
    naer: "ud til Lillebælt",
    beliggenhed: "ud til Lillebælt på det sted, hvor bæltet er smallest og broerne går over",
    eget: "Strømmen i det smalle bælt er kraftig nok til at holde vandet i bevægelse hele vinteren, og det er grunden til, at det her sjældent fryser til",
    eget2: "På næsset er der vand til tre sider, så tågen fra bæltet driver ind over byen oftere end over landet bagved",
  },
  "dk/vejle": {
    region: "Region Syddanmark", slags: "byen", egn: "oestjylland", vand: "Vejle Fjord",
    naer: "i bunden af Vejle Fjord",
    beliggenhed: "i bunden af Vejle Fjord, hvor en dyb tunneldal med stejle sider åbner sig mod øst",
    eget: "Dalsiderne er så stejle, at vejret på kanten og vejret i bunden kan være to forskellige ting på samme time",
    eget2: "Kold luft løber om natten ned ad begge dalsider og samler sig i bunden, hvor byen ligger, så frosten her kommer tidligere end på højdedragene",
  },
  "dk/hedensted": {
    region: "Region Midtjylland", slags: "byen", egn: "oestjylland",
    naer: "på det østjyske bakkeland",
    beliggenhed: "på det østjyske bakkeland mellem Horsens og Vejle, uden egen kyst",
    eget: "Mellem to fjorde, men ved ingen af dem, følger døgnets gang her indlandets og ikke vandets rytme",
    eget2: "Det bølgede land giver lavninger, hvor den kolde luft bliver stående, og hvor efterårets første frost altid rammer først",
  },
  "dk/horsens": {
    region: "Region Midtjylland", slags: "byen", egn: "oestjylland", vand: "Horsens Fjord",
    naer: "for enden af Horsens Fjord",
    beliggenhed: "for enden af Horsens Fjord, hvor Bygholm Å løber ud",
    eget: "Fjorden er bred og lavvandet, og den slags vand varmes hurtigt op om sommeren og køles lige så hurtigt ned igen om efteråret",
    eget2: "Ådalen vest for byen leder kold luft ind om natten, og det er den, der afgør, hvornår rimen lægger sig på engene",
  },
  "dk/arhus": {
    region: "Region Midtjylland", slags: "byen", egn: "oestjylland", vand: "Aarhus Bugt",
    naer: "ved Aarhus Bugt",
    beliggenhed: "ved Aarhus Bugt, i en skål omgivet af skovklædte højdedrag mod nord, vest og syd",
    eget: "Højdedragene omkring danner en skål, og en østlig strømning fra bugten bliver presset op ad dem, så nedbøren falder tungere i de høje bydele end nede ved havnen",
    eget2: "Åen gennem midtbyen tager vand fra et stort opland, og det er sammenfaldet af kraftig regn og højvande i bugten, der er byens egentlige risiko",
  },
  "dk/viby": {
    region: "Region Midtjylland", slags: "bydelen", egn: "oestjylland",
    naer: "på det højere land syd for Aarhus",
    beliggenhed: "på det højere land syd for Aarhus midtby, et stykke fra bugten",
    eget: "Det højere leje væk fra vandet giver koldere nætter end i midtbyen, og om vinteren falder nedbøren her oftere som sne end som slud",
    eget2: "Fra højdedraget løber overfladevandet mod ådalen i nord, så et skybrud her mærkes nedstrøms og ikke på stedet",
  },
  "dk/randers": {
    region: "Region Midtjylland", slags: "byen", egn: "oestjylland", vand: "Gudenåen",
    naer: "ved Gudenåens udløb i fjorden",
    beliggenhed: "ved Gudenåens udløb i bunden af Randers Fjord, tredive kilometer inde fra Kattegat",
    eget: "Åen er landets længste og tager vand fra et opland, der rækker næsten til Silkeborg, så regn derinde ses her flere døgn senere",
    eget2: "Det farlige her er sammenfaldet: høj vandføring i åen og østlig vind, der samtidig presser vandet ind gennem fjorden",
  },

  // ── Søhøjlandet og Den Jyske Højderyg ────────────────────────────────────────────────────
  "dk/silkeborg": {
    region: "Region Midtjylland", slags: "byen", egn: "soehoejland", vand: "Gudenåen",
    naer: "midt i Søhøjlandet",
    beliggenhed: "midt i Søhøjlandet, hvor Gudenåen løber gennem rækken af søer",
    eget: "Søerne afgiver fugt til luften hele efteråret, og det er grunden til, at tågen her bliver liggende længere end nogen andre steder i Jylland",
    eget2: "Vandet i søerne holder på sommerens varme langt ind i oktober, og det er grunden til, at efteråret her begynder senere end få kilometer væk",
  },
  "dk/viborg": {
    region: "Region Midtjylland", slags: "byen", egn: "soehoejland", vand: "Viborg Søerne",
    naer: "højt på Den Jyske Højderyg",
    beliggenhed: "højt på Den Jyske Højderyg ved søerne, med vandskellet lige vest for sig",
    eget: "Vandskellet går gennem egnen, og det er bogstaveligt talt her, det afgøres, om en regnbyge ender i Vesterhavet eller i Kattegat",
    eget2: "Det høje leje betyder, at sneen bliver liggende her, når den samme byge faldt som regn nede ved kysterne",
  },

  // ── Vestjylland ──────────────────────────────────────────────────────────────────────────
  "dk/herning": {
    region: "Region Midtjylland", slags: "byen", egn: "vestjylland",
    naer: "på den vestjyske hedeslette",
    beliggenhed: "midt på den vestjyske hedeslette, vest for Den Jyske Højderyg",
    eget: "Hedesletten er flad og træfattig, og vinden fra vest møder intet på hele strækningen fra kysten og ind",
    eget2: "Uden en å, en fjord eller en sø i nærheden mangler egnen den fugtkilde, der andre steder laver morgentågen",
  },
  "dk/holstebro": {
    region: "Region Midtjylland", slags: "byen", egn: "vestjylland", vand: "Storåen",
    naer: "i Nordvestjylland ved Storåen",
    beliggenhed: "i Nordvestjylland ved Storåen, en snes kilometer fra Vesterhavet",
    eget: "Åen tager vandet fra en stor del af det nedbørsrigeste hjørne af landet, og en lang vestlig regnperiode ses direkte på dens vandstand",
    eget2: "Så tæt på Vesterhavet er saltet i luften efter en storm mærkbart, og vestenvinden har her kun få kilometer land at blive bremset af",
  },

  // ── Vestkysten ───────────────────────────────────────────────────────────────────────────
  "dk/esbjerg": {
    region: "Region Syddanmark", slags: "byen", egn: "vestkyst", vand: "Vadehavet",
    naer: "ud til Vadehavet",
    beliggenhed: "ud til Vadehavet på den jyske vestkyst, i læ bag Fanø",
    eget: "Her findes landets eneste rigtige tidevand, og forskellen mellem høj- og lavvande er flere gange større end i de indre farvande",
    eget2: "En vestlig storm oven i et højvande er det, der løfter vandet i Vadehavet, og det er derfor, varslerne her altid nævner begge dele",
  },

  // ── Limfjorden ───────────────────────────────────────────────────────────────────────────
  "dk/aalborg": {
    region: "Region Nordjylland", slags: "byen", egn: "limfjord", vand: "Limfjorden",
    naer: "på Limfjordens sydlige bred",
    beliggenhed: "på Limfjordens sydlige bred, der hvor fjorden er smallest og broerne går over",
    eget: "Fjorden har åbning til begge have, og det er det, der gør vandstanden her uforudsigelig: vesten- og østenvind kan hver for sig presse vand ind",
    eget2: "Byens egen varme lægger sig som et låg over fjorden i stille vinternætter, og tågen bliver derfor hængende længere over broerne end over markerne",
  },
  "dk/norresundby": {
    region: "Region Nordjylland", slags: "bydelen", egn: "limfjord", vand: "Limfjorden",
    naer: "på Limfjordens nordlige bred",
    beliggenhed: "på Limfjordens nordlige bred over for Aalborg, under bakkerne ved Lindholm Høje",
    eget: "Bakkerne lige bag bebyggelsen giver læ for nordenvinden, men ingen som helst for den vestlige, der kommer ind langs fjorden",
    eget2: "Nordsiden af fjorden ligger i skygge en større del af vinterdøgnet end sydsiden, og rimen bliver dermed liggende længere",
  },

  // ── Vendsyssel ───────────────────────────────────────────────────────────────────────────
  "dk/hjorring": {
    region: "Region Nordjylland", slags: "byen", egn: "vendsyssel",
    naer: "midt i Vendsyssel",
    beliggenhed: "midt i Vendsyssel, omtrent lige langt fra Skagerrak og fra Kattegat",
    eget: "Bakkerne i Vendsyssels indre løfter luften lige nok til, at en byge fra Skagerrak taber sit indhold, inden den når Kattegatkysten",
    eget2: "Her er længere til havet til begge sider end nogen andre steder i Vendsyssel, og det ses om sommeren på eftermiddagstemperaturen",
  },
  "dk/frederikshavn": {
    region: "Region Nordjylland", slags: "byen", egn: "vendsyssel", vand: "Kattegat",
    naer: "på Vendsyssels østkyst",
    beliggenhed: "på Vendsyssels østkyst ud mod Kattegat, med Læsø ude i horisonten",
    eget: "Østkysten ligger i læ for vestenvinden, og det er grunden til, at havnen her kan arbejde på dage, hvor vestkysten ligger stille",
    eget2: "En nordøstlig strømning over åbent Kattegat er til gengæld det, der giver byen dens hårdeste vejr og den mest vedholdende bygesne",
  },
};

/** Mekaniksætningen for hver egn: en fuld hovedsætning uden punktum, der kan stå hvor som
 *  helst i en skabelon. Samme kontrakt som `eget` og `eget2`. */
export const EGN_MEKANIK: Readonly<Record<Egn, string>> = {
  vestkyst:
    "Havet udjævner yderpunkterne: frost er kort og sjælden, men vinden står på næsten altid",
  vestjylland:
    "Luften fra Vesterhavet har her endnu ikke tabt sin fugt, og det er grunden til, at denne del af landet får mest nedbør",
  soehoejland:
    "Højden tæller med: en byge giver mere af sig over ryggen end nede ved kysten, og sneen bliver liggende længere",
  oestjylland:
    "Fjorden dæmper yderpunkterne, og bag højderyggen når en del af bygerne fra vest aldrig frem",
  limfjord:
    "Fjorden står i forbindelse med to have, og vandstanden kan derfor stige fra begge sider",
  vendsyssel:
    "Mellem to have er vindretningen den størrelse, der afgør dagen, og den skifter her hurtigere end noget andet sted",
  fyn:
    "Vandet rundt om øen udjævner årstiden, og foråret kommer senere her end i det jyske indland",
  sydjylland:
    "I læ af Jylland bliver vestenvinden brudt, og det er østenvinden, der her afgør både kulde og vandstand",
  oeresund:
    "Sundet er smalt nok til, at den svenske kyst tæller med: en byge kan nå at opløses på vejen over",
  hovedstadsegnen:
    "Uden egen kyst følger døgnet her indlandets rytme, og bebyggelsen holder på varmen længere end markerne omkring",
  nordsjaelland:
    "Skovene dæmper vinden, og netop derfor bliver nætterne klarere og koldere end ved kysterne på begge sider",
  sjaelland:
    "Her er der langt til vand i alle retninger, og det er grunden til, at både sommerens varmeste og vinterens koldeste tal findes i indlandet",
  sydhavsoerne:
    "Bygerne fra vest har tabt deres indhold over Jylland og Fyn, og det er grunden til, at her ligger landets tørreste og solrigeste egn",
  bornholm:
    "Så langt ude i Østersøen følger vejret havet mere end fastlandet, og vinteren begynder her senere og slutter senere",
};

/** Den ANDEN formulering af den samme mekanik. To tabeller, og vekslingen hænger på
 *  VISNINGENS RANG, ikke på en hash.
 *
 *  Grunden, målt i det franske lag: det samme sted optræder på femogtyve visninger, og med en
 *  hash lukkede Strasbourg stadig fire ud af fem afsnit med den samme sætning. Ved rangen
 *  ligger to nabovisninger med sikkerhed på hver sin tabel, og stedet afgør kun, hvor rækken
 *  begynder. */
export const EGN_MEKANIK_2: Readonly<Record<Egn, string>> = {
  vestkyst:
    "Vinden fra vest har hele Nordsøen at tage fart over, og styrken her ligger systematisk over den inde i landet",
  vestjylland:
    "Sandjorden slipper varmen hurtigt, så en klar nat her falder dybere end en klar nat på lerjorden mod øst",
  soehoejland:
    "Dalene samler den kolde luft om natten, mens toppene bliver siddende flere grader varmere",
  oestjylland:
    "Vandet i fjorden følger luften med et par måneders forsinkelse, så det er koldest sent på vinteren og varmest sent på sommeren",
  limfjord:
    "Det smalle løb virker som en tragt, og vinden langs fjorden står kraftigere end inde over land",
  vendsyssel:
    "Havgus fra Skagerrak kan drive ind på en solrig dag og tage ti grader af eftermiddagen på under en time",
  fyn:
    "Bakkerne midt på øen presser den fugtige luft op, og det er derfor, midten får mere nedbør end kysterne",
  sydjylland:
    "En østlig storm over Østersøen bygger vandstanden op over dage, ikke over timer, og det er det, der gør den farlig",
  oeresund:
    "Søbrisen sætter først ind hen på eftermiddagen og trækker så et par grader af sommervarmen",
  hovedstadsegnen:
    "Nattefrost sætter ind ved jorden, før termometeret i halvanden meters højde viser det",
  nordsjaelland:
    "I lavningerne mellem skovene bliver frosten hængende uger længere om foråret end på de åbne marker",
  sjaelland:
    "Det åbne agerland giver intet læ, og en byge driver ofte hen over egnen, før den når at regne ud",
  sydhavsoerne:
    "Landet ligger så lavt, at en forhøjet vandstand mærkes på engene, længe før den mærkes i byerne",
  bornholm:
    "Granitgrunden holder hverken på vand eller på varme, og regnen løber derfor hurtigere af end på morænelerets marker",
};

export interface DaStedRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** En skjult navnefælle i det samme land må ALDRIG arve hovedstedets kort — samme regel som
   *  city-desc-overrides, og af samme grund. Viby findes både ved Aarhus og på Sjælland, og
   *  Hedensted, Greve og Allerød er navne, flere bebyggelser deler. */
  shadowed?: boolean;
}

/** Nøglen `dk/<slug>` for et sted, i den rækkefølge, der skal søges i: først den kanoniske
 *  slug fra databasen, derefter slugify(navn) for steder, der er geokodet på stedet. Skrevet
 *  her igen i stedet for importeret fra city-desc-overrides: det modul slæber 22 MB portrætter
 *  med, og intet af det skal bruges for at læse en nøgle. */
function daNoegler(name: string, slug?: string): string[] {
  const keys: string[] = [];
  if (slug) keys.push(`dk/${slug.toLowerCase()}`);
  const bySlugify = `dk/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

/** Sandt, hvis denne side må læse det danske lag: sproget ER dansk, OG stedet ligger i
 *  Danmark. Begge dele, aldrig den ene — det er det, der holder kampagnen inden for den
 *  opgave, den har fået. */
export function erDaSide(lang: string, countryCode?: string): boolean {
  return lang === "da" && !!countryCode && DA_CC.has(countryCode.toUpperCase());
}

/** Det danske kort for et sted, eller undefined. Svarer KUN for Danmark; sprogporten står hos
 *  den, der kalder, for kun den ved, hvilket sprog siden rendes i. */
export function daStedFakta(place: DaStedRef): DaStedFakta | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !DA_CC.has(cc.toUpperCase())) return undefined;
  for (const key of daNoegler(place.name, place.slug)) {
    const row = DA_STEDER[key];
    if (row) return row;
  }
  return undefined;
}

/** For vogteren: nøglerne, som KØRSELSTIDEN kender dem. Vogteren sammenligner dette antal med
 *  det antal nøgler, KILDETEKSTEN skriver. Det lyder overflødigt og er det ikke: i den franske
 *  tabel stod der foran ét kolon et hårdt mellemrum ("fr/saint-leu" :), TypeScript tog U+00A0
 *  som blanktegn, tsc løb videre, og alle tests blev grønne — linjen var kun blevet usynlig
 *  for VÆRKTØJERNE. Se [[nbsp-steht-in-der-syntax]]. */
export const DA_STEDER_KEYS: readonly string[] = Object.keys(DA_STEDER);
