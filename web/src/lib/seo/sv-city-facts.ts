// ORTSFAKTEN FÜR DEN SCHWEDISCHEN ZUSATZABSATZ — die Datenhälfte von sv-city-copy.
//
// Das schwedische Gegenstück zu de-city-facts, gb-city-facts und nl-city-facts. Vor dieser
// Charge trug KEIN schwedischer Ort auf KEINER Nebenansicht einen ortsbezogenen Dauertext auf
// der schwedischen Fassung: alles kam aus `city-vertical-context`, und das ist aus der
// BREITENGRAD abgeleitet. Luleå und Lund unterschieden sich dort im Wesentlichen durch eine
// Zahl, und kein einziges Wort darin ist eines, das ein schwedischer Sucher tippt.
//
// ── WELCHE ORTE HIER STEHEN, UND WARUM GENAU DIESE ────────────────────────────────────────
//
// Die Auswahlregel ist der INDEXBODEN der Nebenansichten, nicht der Ortstyp des Gazetteers.
// Gemessen am 09.10.2026 an der Produktion, je Ansicht und Ort das Robots-Meta MIT Status
// gelesen (`/sv/<ansicht>/sweden/<slug>`):
//
//     stockholm 1,5 M   air-quality pollen uv-index rain-nowcast …            index
//     uppsala    177k   dieselben                                             index
//     sundsvall   58k   dieselben                                             index
//     visby       24k   JEDE einzelne                                       NOINDEX
//
// `SECONDARY_CITY_MIN_POP` ist 50.000, und `langMatchesCountry("sv","SE")` ist wahr, also gilt
// für die schwedische Seite eines schwedischen Ortes dieselbe 50k-Schranke wie für die
// englische (robots.ts, `cityDataRobotsLang`) — nicht die 500k der 33 Übersetzungen. Darunter
// ist jede Nebenansicht `noindex, follow`, und ein Absatz dort erreicht Leser, ist aber keine
// SEO. Deshalb trägt eine Zeile hier Prosa, wenn der Ort über 50.000 liegt, was der Gazetteer
// sonst über ihn sagt. Vgl. die australische Charge, die es umgekehrt gemacht und zwei Durchgänge
// gebraucht hat, um es zu merken.
//
// STOCKHOLM STEHT BEWUSST NICHT HIER, und zwar aus einem anderen Grund als London bei
// gb-city-facts. `capital-city-copy` ist auf der schwedischen Seite gar nicht zuständig (es
// verlangt `lang === "en"`), aber `city-desc-overrides/batch-01` führt `se/stockholm` mit einem
// schwedischen Ortsporträt, und das rendert `CityWeather` auf der Hauptseite. Die Nebenansichten
// lesen es nicht, also gäbe es dort keine Dopplung — die Zeile fehlt trotzdem, weil der
// Hauptstadtabsatz dieselbe Aussage in derselben Sprache schon trägt und zwei Quellen für
// dieselbe Aussage genau die Lage sind, aus der später ein Widerspruch wird.
//
// ── WAS GESCHRIEBEN IST UND WAS BEWUSST FEHLT ─────────────────────────────────────────────
//
// `lan`, `kind`, `setting`, `signature` und `second` sind je Ort GESCHRIEBEN. Sie müssen es
// sein: drei Vorlagen je Ansicht über eine geteilte Faktenzeile wären ein Doorway-Muster.
//
// ES GIBT KEINE MONATSFELDER, anders als bei gb-city-facts und us-city-facts, und das ist ein
// Ergebnis, keine Lücke. Drei Gründe, jeder für sich hinreichend:
//
//   1. KEINE QUELLE IM HAUS. Die schwedische Autorität sind die SMHI-Normalwerte 1991–2020. Sie
//      liegen in diesem Checkout nicht vor, und sie zu holen UND gegen den Rauschboden zu prüfen
//      (1,0 mm / 0,2 K, siehe gb-city-facts) ist eine eigene Charge, keine Nebensache.
//   2. DIE SEITE SAGT ES SCHON. `/sv/climate/<slug>` nennt den nassesten und den trockensten
//      Monat zweimal, beide aus ERA5 gerechnet. Ein Monat aus einer zweiten Quelle daneben ist
//      der dokumentiert SCHLIMMERE Fehler — ein Leser sieht zwei Monate, wo einer stehen sollte.
//   3. DIE NACHFRAGE BRAUCHT IHN NICHT. Gemessen am 09.10.2026 über Googles Autocomplete
//      (gl=se, hl=sv) heißt die schwedische Klimafrage `medeltemperatur <ort> <månad>` — 22 von
//      32 Orten liefern dort Monate, angeführt von april, mars, oktober und januari. Beantwortet
//      wird sie von der MONATSTABELLE, nicht von einem Rekordmonat. Die Vorlage trägt deshalb die
//      Wortstellung des Lesers und zeigt auf die Tabelle, statt eine Zahl zu behaupten.
//
// Und das Gegenstück dazu: `klimat <ort>` ist die FALSCHE Frage. 8 von 32 Orten liefern dort gar
// nichts, und was kommt, ist Kommunalpolitik — „klimatplan", „klimatrapport", „klimatzon". Das
// Wort der Wetterfrage ist `medeltemperatur`.
//
// ── FORMREGELN, AUF DIE SICH DIE VORLAGEN VERLASSEN ───────────────────────────────────────
//
//   • `setting` ist eine Präpositionalphrase OHNE Ortsnamen, klein, ohne Schlusspunkt:
//     „vid Göta älvs mynning, där älvdalen öppnar sig mot Kattegatt".
//   • `signature` und `second` sind vollständige Hauptsätze OHNE Ortsnamen, klein, ohne
//     Schlusspunkt. Die Vorlage liefert Punkt und, wo der Satz eröffnet, die Großschreibung —
//     daher die Platzhalter {Signature} / {Second} neben den kleinen.
//   • `second` spricht einen ANDEREN Aspekt an als `signature`, damit zwei Ansichten eines Ortes
//     nicht zweimal dasselbe sagen.
//   • NICHTS nach einer Ortsklausel darf sich auf deren Inhalt zurückbeziehen: keine Vorlage
//     weiß, was die Klausel gesagt hat.
//
// ── `kind` IST KEINE ZIERDE, SONDERN DER SCHUTZ GEGEN DIE EINE BEHAUPTUNG ──────────────────
//
// Die US-Charge ließ „The city lies …" über 1.944 Orte laufen, darunter Dörfer; die britische
// fand „The city" über Canvey Island. In Schweden ist die Falle schärfer, weil die Liste über
// 50.000 FÜNF Stockholmer Stadtteile enthält (Södermalm, Kungsholmen, Vasastaden, Bromma,
// Östermalm) und eine Reihe Vorortgemeinden, die keine Städte sind. „Staden Södermalm" wäre
// schlicht falsch, und zwar in einer Weise, die jedem schwedischen Leser sofort auffällt.
//
// `kind` wählt deshalb das bestimmte Substantiv, mit dem die Vorlage den Ort benennt:
//
//     "stad"      → staden        die eigenständigen Städte
//     "stadsdel"  → stadsdelen    Stadtteile von Stockholm und Göteborg
//     "kommun"    → kommunen      Vorortgemeinden ohne eigenen Stadtkern dieses Namens
//
// Eine Zeile ohne `kind` gibt es nicht; das Feld ist Pflicht, damit es nie stillschweigend auf
// „staden" zurückfällt.
//
// ── DAS LÄN STEHT HIER, ABER NICHT IM TITEL ───────────────────────────────────────────────
//
// Jeder schwedische Wettbewerber nennt es: Klart.se titelt „Väder Jönköping - Jönköpings län:
// 14 dagar", vädret.org schreibt „Väder i Jönköping (Jönköpings län)". Unsere Seiten nannten es
// im Fließtext nirgends. Es gehört also hierher — und trotzdem NICHT in den Titel, denn als
// Suchbegriff ist es keiner: über 7.431 gemessene Vorschläge tragen 111 (1,5 %) „län" oder
// „kommun", und die große Mehrheit davon ist Klart.ses eigener Titel, den Leute zurücktippen
// („väder åkersberga - stockholms län 14 dagar - klart.se"). Das ist Markennavigation zu einem
// Wettbewerber, keine Nachfrage nach dem Län. Dieselbe Entscheidung wie beim britischen County,
// aus derselben Messung heraus.
//
// Echt ist dagegen ein kleines `kommun`-Signal bei den Vorortgemeinden selbst („danderyds kommun
// väder", „väder haninge kommun") — die heißen eben so, und `kind: "kommun"` trägt dem Rechnung.

/** Was eine Ortszeile trägt. Alle Felder sind Pflicht; ein fehlendes Feld ist kein
 *  „unbekannt", sondern ein unvollständiger Eintrag, und der Wächter zählt sie. */
export interface SvCityFacts {
  /** Das Län, ausgeschrieben wie es der Markt schreibt: „Västra Götalands län". */
  lan: string;
  /** Entscheidet das Substantiv, mit dem die Vorlagen den Ort benennen. Siehe den Kopf. */
  kind: "stad" | "stadsdel" | "kommun";
  /** Präpositionalphrase, klein, ohne Ortsnamen, ohne Schlusspunkt. */
  setting: string;
  /** Vollständiger Hauptsatz, klein, ohne Ortsnamen, ohne Schlusspunkt. */
  signature: string;
  /** Wie `signature`, aber über einen ANDEREN Aspekt. */
  second: string;
}

const FACTS: Record<string, SvCityFacts> = {
  // ── VÄSTKUSTEN ──────────────────────────────────────────────────────────────────────────
  gothenburg: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Göta älvs mynning, där älvdalen öppnar sig mot Kattegatt",
    signature:
      "havet i väster håller vintrarna milda och höstarna långa, och det är också därifrån nederbörden kommer — lågtrycken från Nordsjön tar kusten först",
    second:
      "dalgången och höjderna runt omkring beter sig olika i stillt väder: dimman samlas nere vid älven och ligger kvar där sedan det redan klarnat högre upp",
  },
  molndal: {
    lan: "Västra Götalands län",
    kind: "kommun",
    setting: "i Mölndalsåns dalgång strax söder om Göteborg, mellan bergssidorna",
    signature:
      "närheten till Kattegatt märks mest på vintern, när samma milda och fuktiga västvind som når kusten också når hit",
    second:
      "dalgången är smal nog att styra vinden i sin egen riktning, så vindriktningen här följer inte alltid den som mäts ute vid kusten",
  },
  boras: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "i Viskans dalgång på sydsvenska höglandets västsluttning",
    signature:
      "den fuktiga västvinden tvingas uppför höglandet på just den här sträckan och lämnar vattnet efter sig, vilket gör trakten till en av de nederbördsrikaste i landet",
    second:
      "höjden över havet gör också vintern längre här än nere vid kusten, och snön ligger kvar veckor efter att den smält bort i Göteborg",
  },
  halmstad: {
    lan: "Hallands län",
    kind: "stad",
    setting: "där Nissan mynnar i Laholmsbukten på Hallandskusten",
    signature:
      "kusten ligger öppen mot väster, och havet jämnar ut dygnet så att nätterna sällan blir lika kalla som en bit inåt land",
    second:
      "sjöbrisen är den avgörande skillnaden en solig sommardag: den vänder vinden in mot land framåt eftermiddagen och tar några grader av värmen med sig",
  },
  varberg: {
    lan: "Hallands län",
    kind: "stad",
    setting: "på en öppen kuststräcka i norra Halland, med Kattegatt rakt i väster",
    signature:
      "havet styr årstiderna här mer än kalendern: våren kommer sent när vattnet ännu är kallt, och hösten dröjer kvar långt in i november",
    second:
      "det är en av landets blåsigaste kuststräckor, och vinden från väster har ingenting som bromsar den innan den når stranden",
  },
  uddevalla: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "innerst i Byfjorden, där bohuslänska bergknallar ramar in vattnet",
    signature:
      "fjorden är djup och smal, vilket gör att den samlar sommarens värme likaväl som höstens dimma på ett sätt den öppna kusten utanför inte gör",
    second:
      "berggrunden går i dagen överallt här, och bar klippa värms och kyls betydligt snabbare än jordbruksmark gör längre in i landet",
  },
  kungalv: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Nordre älv, där Göta älv delar sig på väg mot havet",
    signature:
      "läget mellan älvarmarna och kusten ger en fuktig luft som håller frosten borta längre på hösten än inåt land",
    second:
      "det är nära nog till Kattegatt för att västvinden ska nå hit obruten, men långt nog in för att sommardagarna ska bli några grader varmare än ute vid stranden",
  },
  bjorlanda: {
    lan: "Västra Götalands län",
    kind: "stadsdel",
    setting: "på Hisingens västsida, där odlingsmarken möter den bohuslänska klippkusten",
    signature:
      "havet ligger så nära att vinden sällan mojnar helt, och det märks tydligast under vinterhalvåret",
    second:
      "den öppna marken kyls snabbt klara nätter, så frosten kan komma här medan den uteblir några kilometer närmare staden",
  },
  partille: {
    lan: "Västra Götalands län",
    kind: "kommun",
    setting: "i Säveåns dalgång strax öster om Göteborg",
    signature:
      "dalgången leder in den milda havsluften västerifrån, men höjderna på båda sidor gör att den kyls snabbare här än ute vid kusten",
    second:
      "skillnaden mot centrala Göteborg syns främst på vinternätterna, när kalluft rinner ner i dalgången och samlas på botten",
  },
  lerum: {
    lan: "Västra Götalands län",
    kind: "kommun",
    setting: "längs Säveån och sjöarna i dalgången nordost om Göteborg",
    signature:
      "sjöarna i dalen dämpar dygnets ytterligheter, men bara så länge de är isfria — när isen lagt sig faller nätterna snabbt",
    second:
      "avståndet till havet räcker för att somrarna ska bli varmare och vintrarna kallare än vid kusten, trots att det bara är ett par mil",
  },
  trollhattan: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Göta älvs fall, där älven skär genom berget på väg från Vänern",
    signature:
      "älven och Vänern norrut håller luften fuktig året om, vilket gör dimman över vattnet till ett vanligt inslag vår som höst",
    second:
      "den djupa älvfåran skapar sitt eget drag, så vinden längs dalgången kan avvika märkbart från den som mäts på slätten runt omkring",
  },
  vanersborg: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Vänerns sydspets, där sjön smalnar av mot Göta älv",
    signature:
      "Vänern är stor nog att fungera som ett eget innanhav: den håller emot både värmen och kylan och förskjuter årstiderna några veckor",
    second:
      "sjön ger också sin egen vind, och när den ligger öppen på vintern kan snöbyar dra in över staden från vattnet",
  },

  // ── SKÅNE OCH SÖDERN ───────────────────────────────────────────────────────────────────
  malmo: {
    lan: "Skåne län",
    kind: "stad",
    setting: "på den flacka sydvästskånska slätten med Öresund rakt i väster",
    signature:
      "det här är landets mildaste hörn, och sundet är skälet: vattnet runt omkring fryser sällan och håller vintern några grader över resten av Sverige",
    second:
      "slätten är helt öppen, så vinden har ingenting som bromsar den, och det är vinden snarare än temperaturen som avgör hur en dag känns",
  },
  lund: {
    lan: "Skåne län",
    kind: "stad",
    setting: "på den skånska slätten strax innanför Öresundskusten, med Romeleåsen i sydost",
    signature:
      "några kilometer från sundet räcker för att dygnet ska svänga mer här än i Malmö — somrarna blir något varmare och nätterna något kallare",
    second:
      "den öppna åkermarken runt omkring saknar skydd, och vid torr blåst kan damm från fälten påverka luften märkbart under våren",
  },
  helsingborg: {
    lan: "Skåne län",
    kind: "stad",
    setting: "på Landborgsbranten vid Öresunds smalaste del, med Helsingør på andra sidan",
    signature:
      "sundet är bara några kilometer brett här, och strömmen genom det håller vattnet i rörelse och isen borta nästan varje vinter",
    second:
      "branten delar staden i en nedre och en övre del, och skillnaden i höjd räcker för att frosten ska lägga sig olika på de två nivåerna",
  },
  landskrona: {
    lan: "Skåne län",
    kind: "stad",
    setting: "på en låg udde mot Öresund, med Ven ute i sundet",
    signature:
      "strömmen genom Öresund håller vattnet i rörelse och isen borta nästan varje vinter, vilket märks tydligast under köldperioder",
    second:
      "det låga, öppna läget gör samtidigt att pålandsvind pressar vatten mot kusten, och högvatten är vanligare här än kustlinjen antyder",
  },
  kristianstad: {
    lan: "Skåne län",
    kind: "stad",
    setting: "i Helge ås låglänta dalgång, på landets lägsta punkt",
    signature:
      "marken ligger under havsytan och hålls torr av vallar och pumpar, vilket gör vattenståndet i ån till den avgörande frågan vid ihållande regn",
    second:
      "den fuktiga, vindskyddade sänkan ger också tät dimma höst och vinter, betydligt oftare än på slätten västerut",
  },
  trelleborg: {
    lan: "Skåne län",
    kind: "stad",
    setting: "längst ner på Sveriges sydkust, med Östersjön öppen i söder",
    signature:
      "det här är landets sydligaste punkt och dess längsta växtsäsong, och havet söderut gör vintern kortare här än någon annanstans i Sverige",
    second:
      "kusten ligger helt oskyddad mot sydlig vind, och en höststorm därifrån märks direkt på vattenståndet i hamnen",
  },
  angelholm: {
    lan: "Skåne län",
    kind: "stad",
    setting: "där Rönne å mynnar i Skälderviken, mellan Hallandsåsen och Kullaberg",
    signature:
      "åsarna på båda sidor fångar upp nederbörden, så viken emellan får mindre regn än höjderna runt omkring",
    second:
      "sommaren förlängs av det grunda vattnet i viken, som värms snabbare än det öppna havet utanför",
  },
  falkenberg: {
    lan: "Hallands län",
    kind: "stad",
    setting: "vid Ätrans mynning på den halländska kusten",
    signature:
      "havet i väster jämnar ut året, och den långa, sena hösten här är en direkt följd av hur sent Kattegatt kyls av",
    second:
      "ån och kusten möts i ett flackt landskap, så kraftigt regn uppströms märks nere vid mynningen med flera timmars fördröjning",
  },

  // ── ÖSTERSJÖKUSTEN OCH SYDÖST ──────────────────────────────────────────────────────────
  karlskrona: {
    lan: "Blekinge län",
    kind: "stad",
    setting: "utspridd över öar i Blekinge skärgård, med Östersjön runt omkring",
    signature:
      "vatten på alla sidor dämpar både värmen och kylan, så dygnets ytterligheter är mindre här än någon annanstans i landskapet",
    second:
      "skärgården bryter vinden olika beroende på riktning, och en nordlig vind känns betydligt hårdare i de yttre lägena än inne mellan öarna",
  },
  kalmar: {
    lan: "Kalmar län",
    kind: "stad",
    setting: "vid Kalmarsund, med Öland på andra sidan bron",
    signature:
      "trakten ligger i regnskugga öster om sydsvenska höglandet, och det gör den till en av landets torraste och soligaste kuststräckor",
    second:
      "Kalmarsund är smalt och grunt, så vattnet där värms snabbare på försommaren än det öppna Östersjövattnet utanför Öland",
  },
  vaxjo: {
    lan: "Kronobergs län",
    kind: "stad",
    setting: "mellan Växjösjön och Helgasjön uppe på sydsvenska höglandet",
    signature:
      "höjden över havet gör vintern både längre och snörikare än vid kusterna på båda sidor, trots att breddgraden är densamma",
    second:
      "sjöarna runt omkring håller luften fuktig, och dimma över vattnet är ett återkommande inslag höst och tidig vinter",
  },
  jonkoping: {
    lan: "Jönköpings län",
    kind: "stad",
    setting: "vid Vätterns sydspets, där höglandet faller ner mot sjön",
    signature:
      "Vättern är djup och kall, och den bromsar våren här samtidigt som den skjuter upp höstens första frost med flera veckor",
    second:
      "sjön ger också egen vind: skillnaden i temperatur mellan vatten och land driver ett drag längs stranden som sällan mojnar helt",
  },
  nykoping: {
    lan: "Södermanlands län",
    kind: "stad",
    setting: "där Nyköpingsån når Östersjön i den sörmländska skärgårdens inre",
    signature:
      "havet österut är grunt och skyddat, vilket gör att det både värms och kyls snabbare än det öppna Östersjövattnet längre ut",
    second:
      "skärgårdens öar dämpar vinden inomskärs, så vindstyrkan vid kusten säger lite om hur det blåser en bit ut",
  },
  visby: {
    lan: "Gotlands län",
    kind: "stad",
    setting: "på Gotlands västkust, med Östersjön runt hela ön",
    signature:
      "havet på alla sidor gör ön till landets soligaste trakt om sommaren och håller samtidigt vintern mildare än på fastlandet mitt emot",
    second:
      "samma hav försenar våren betydligt: vattnet värms långsamt, och maj är här kyligare än på motsvarande breddgrad inåt land",
  },

  // ── MÄLARDALEN OCH STOCKHOLMSTRAKTEN ───────────────────────────────────────────────────
  uppsala: {
    lan: "Uppsala län",
    kind: "stad",
    setting: "på Uppsalaslätten vid Fyrisån, en bit in från Mälarens norra vikar",
    signature:
      "avståndet till öppet hav märks i båda riktningarna: somrarna blir varmare och vinternätterna kallare än i Stockholm, trots att det bara är sju mil",
    second:
      "den flacka slätten släpper fram vinden obruten, och klara vårnätter rinner kalluften ner i ådalen och lägger frost där marken är lägst",
  },
  vasteras: {
    lan: "Västmanlands län",
    kind: "stad",
    setting: "vid Mälarens norra strand, där Svartån rinner ut i sjön",
    signature:
      "Mälaren fungerar som en värmebuffert höst och vinter, men bara tills isen lägger sig — därefter beter sig trakten som vilken inlandsort som helst",
    second:
      "slätten norr om staden är öppen och lätt att kyla av, så skillnaden mellan strandnära och några kilometer inåt land kan vara flera grader en klar natt",
  },
  eskilstuna: {
    lan: "Södermanlands län",
    kind: "stad",
    setting: "längs Eskilstunaån mellan Mälaren och Hjälmaren",
    signature:
      "läget mellan två stora sjöar ger ovanligt fuktig luft, och dimma i ådalen är vanlig långt in på hösten",
    second:
      "samtidigt ligger trakten tillräckligt långt från havet för att somrarna ska bli varma och vintrarna kalla på ett tydligt inlandsmanér",
  },
  orebro: {
    lan: "Örebro län",
    kind: "stad",
    setting: "på Närkeslätten vid Svartån, med Kilsbergen i väster och Hjälmaren i öster",
    signature:
      "Kilsbergen tar en del av nederbörden från väster, så slätten nedanför får mindre regn än höjderna bara ett par mil bort",
    second:
      "den öppna slätten kyls snabbt klara nätter, och frosten kommer här tidigare på hösten än vid Hjälmarens strand",
  },
  sodertalje: {
    lan: "Stockholms län",
    kind: "stad",
    setting: "vid kanalen där Mälaren möter Saltsjön, i en smal sänka mellan höjderna",
    signature:
      "två vattensystem möts här, ett sött och ett salt, och de fryser vid olika tidpunkter — vilket syns på när dimman lägger sig på respektive sida",
    second:
      "sänkan samlar kalluft när det är vindstilla, så vinternätterna blir regelbundet kallare här än i Stockholms innerstad",
  },
  sollentuna: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "mellan Edsviken och Norrviken norr om Stockholm",
    signature:
      "vikarna håller kvar värmen in på hösten, men de är små nog att frysa tidigt, och då försvinner den effekten på några dygn",
    second:
      "bebyggelsen ligger tätt och håller kvar dagens värme på kvällen, medan skogspartierna emellan kyls av i vanlig takt",
  },
  solna: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "mellan Brunnsviken och Ulvsundasjön alldeles norr om Stockholms innerstad",
    signature:
      "vattnet på två sidor och den täta bebyggelsen emellan gör att trakten följer innerstadens dygn snarare än omlandets",
    second:
      "de öppna parkytorna är undantaget: de kyls av betydligt snabbare än den bebyggda marken runt dem en klar natt",
  },
  sundbyberg: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "vid Bällstavikens inre del, inklämt mellan Solna och Stockholm",
    signature:
      "det här är landets till ytan minsta kommun, och den är i stort sett helt bebyggd — värmen från dagen sitter kvar i marken långt in på natten",
    second:
      "viken i söder är grund och fryser tidigt, så dess mildrande verkan tar slut redan i början av vintern",
  },
  taby: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på Roslagssidan nordost om Stockholm, bland sjöar och moränkullar",
    signature:
      "avståndet till innerstaden räcker för att nätterna ska bli svalare här, särskilt när det är klart och vindstilla",
    second:
      "landskapet växlar mellan öppen mark och skog på korta avstånd, och frosten lägger sig därför mycket ojämnt över kommunen",
  },
  danderyd: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "längs Edsvikens och Stora Värtans stränder norr om Stockholm",
    signature:
      "det smala vattnet runt omkring dämpar dygnets svängningar så länge det är isfritt, vilket det ofta är långt in i januari",
    second:
      "den täta trädgårdsbebyggelsen bromsar vinden märkbart, och det blåser här mätbart mindre än ute på fjärden intill",
  },
  vallentuna: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på Vallentunasjöns slätt i Roslagens inland",
    signature:
      "det öppna jordbrukslandskapet saknar skydd och kyls snabbt, så här kommer höstens första frost tidigare än närmare kusten",
    second:
      "avståndet till saltsjön är bara ett par mil, men det räcker för att somrarna ska bli varmare och vintrarna kallare än i skärgården",
  },
  akersberga: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "vid Tunafjärdens inre, där Roslagen övergår i skärgård",
    signature:
      "fjärden förbinder trakten med skärgården, och det havsnära draget märks mest sent på hösten när vattnet ännu är varmare än luften",
    second:
      "innanför fjärden tar inlandet snabbt över, så en kall och klar natt skiljer sig flera grader mellan strandkanten och markerna bakom",
  },
  "upplands-vasby": {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "längs Oxundasjön och Mälarens norra vikar, mellan Stockholm och Uppsala",
    signature:
      "läget mitt emellan kusten och inlandet gör trakten till en övergångszon, och vädret liknar än det ena, än det andra beroende på vindriktning",
    second:
      "de låglänta partierna kring sjöarna samlar kalluft, och frosten slår här ojämnt fram även inom korta avstånd",
  },
  marsta: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på den öppna slätten vid Mälarens norra arm, strax intill Arlanda",
    signature:
      "den flacka, trädfattiga slätten runt omkring ger god sikt men också snabb avkylning, så dimman här bildas och löses upp fort",
    second:
      "vinden får fritt spelrum över fälten, och byarna blir därför kraftigare än i den skogigare terrängen söderut",
  },
  jakobsberg: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "mellan Mälarens vikar och Järvafältet nordväst om Stockholm",
    signature:
      "det öppna fältet i öster kyls betydligt snabbare än den bebyggda marken, och skillnaden är som störst en klar vinternatt",
    second:
      "Mälarens vikar i väster håller emot kylan så länge de är öppna, men de är grunda och fryser tidigare än sjön i stort",
  },
  tumba: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "i en sprickdal söder om Stockholm, mellan sjöar och skogsklädda höjder",
    signature:
      "dalgången samlar kalluft under klara nätter, och här kan det vara flera grader kallare än på höjderna runt omkring",
    second:
      "skogen runt bebyggelsen bromsar vinden, så det blåser mindre här än ute över Mälaren någon mil norrut",
  },
  huddinge: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "bland sjöarna och skogshöjderna söder om Stockholm",
    signature:
      "sjöarna och skogen tillsammans gör trakten fuktigare än innerstaden, och morgondimma över vattnen är vanlig halva året",
    second:
      "det saknas den täta bebyggelsens kvarhållna värme här, så nätterna blir regelbundet svalare än några kilometer norrut",
  },
  haninge: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "mellan skogsmarkerna söder om Stockholm och den yttre skärgården",
    signature:
      "kommunen sträcker sig från inland till ytterskärgård, och skillnaden i väder mellan de två ändarna kan vara större än mellan Stockholm och Uppsala",
    second:
      "havet i öster håller kvar värmen in på senhösten, men bara i de kustnära delarna — inåt land kommer frosten i vanlig tid",
  },
  nacka: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på de sprickdalsformade höjderna öster om Stockholm, ut mot Saltsjön",
    signature:
      "terrängen växlar snabbt mellan höjd och vik, så vind likaväl som frost fördelar sig mycket ojämnt över korta avstånd",
    second:
      "Saltsjön i söder fryser sent eller inte alls, och det håller de strandnära delarna märkbart mildare än höjderna bakom",
  },
  boo: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på en halvö mellan Askrikefjärden och Baggensfjärden öster om Stockholm",
    signature:
      "vatten på tre sidor dämpar dygnets ytterligheter, och höstens första frost dröjer här längre än på fastlandet innanför",
    second:
      "samma läge gör trakten blåsigare: vinden från fjärdarna når bebyggelsen utan att ha bromsats av någon skog",
  },
  lidingo: {
    lan: "Stockholms län",
    kind: "kommun",
    setting: "på en ö i Stockholms inlopp, omgiven av Lilla Värtan och Askrikefjärden",
    signature:
      "ön ligger i saltvatten som sällan fryser, och det håller både vår och höst några grader jämnare än på fastlandet intill",
    second:
      "de höga partierna i mitten och de låga stränderna skiljer sig åt på en klar natt, när kalluften rinner nedåt och samlas vid vattnet",
  },
  enkoping: {
    lan: "Uppsala län",
    kind: "stad",
    setting: "på slätten vid Enköpingsåns mynning i Mälarens norra vik",
    signature:
      "den vindskyddade viken och den öppna slätten ger trakten ovanligt varma sommardagar för att ligga så nära vatten",
    second:
      "samma läge gör vinternätterna kalla, eftersom viken fryser tidigt och slätten då saknar varje form av buffert",
  },

  // ── STOCKHOLMS STADSDELAR ──────────────────────────────────────────────────────────────
  sodermalm: {
    lan: "Stockholms län",
    kind: "stadsdel",
    setting: "på en höglänt ö mellan Riddarfjärden och Saltsjön",
    signature:
      "höjdryggen mitt på ön ligger åtskilliga tiotal meter över vattnet, och det räcker för att det ska blåsa märkbart mer där uppe än nere vid kajerna",
    second:
      "sten och bebyggelse täcker nästan hela ytan, så värmen från en solig dag sitter kvar långt efter solnedgången",
  },
  kungsholmen: {
    lan: "Stockholms län",
    kind: "stadsdel",
    setting: "på en låg ö mellan Riddarfjärden och Ulvsundasjön",
    signature:
      "vatten på alla sidor jämnar ut dygnet, och strandpromenaderna runt ön är genomgående några grader svalare en het sommardag än kvarteren inne i mitten",
    second:
      "sött vatten runt om fryser tidigare än saltsjön österut, och då försvinner en del av den utjämnande verkan mitt i vintern",
  },
  vasastaden: {
    lan: "Stockholms län",
    kind: "stadsdel",
    setting: "på fastlandssidan norr om Stockholms city, kring Brunnsvikens södra ände",
    signature:
      "det här är den del av innerstaden som ligger längst från öppet vatten, och den är därför också den varmaste under en sommarvärmebölja",
    second:
      "den slutna kvartersstaden bromsar vinden effektivt, så det mojnar här tidigare på kvällen än ute vid vattnet",
  },
  ostermalm: {
    lan: "Stockholms län",
    kind: "stadsdel",
    setting: "mellan Humlegården och Ladugårdsgärdets öppna fält, ut mot Värtan",
    signature:
      "gärdet i öster är den stora öppna ytan i innerstaden, och den kyls en klar natt långt snabbare än kvarteren väster om den",
    second:
      "Värtan utanför är salt och djup och fryser sällan, vilket håller de yttersta delarna mildare än stadsdelen i övrigt",
  },
  bromma: {
    lan: "Stockholms län",
    kind: "stadsdel",
    setting: "på en halvö i Mälaren väster om Stockholms innerstad",
    signature:
      "den öppna flygplatsytan mitt i stadsdelen beter sig som landsbygd mitt i staden: den kyls snabbt och samlar frost tidigare än kvarteren runt omkring",
    second:
      "Mälarens vikar runt halvön håller emot kylan tills de fryser, och de gör det tidigare än det salta vattnet på stadens östra sida",
  },
  majorna: {
    lan: "Västra Götalands län",
    kind: "stadsdel",
    setting: "på Göta älvs södra strand, i backarna nedanför Masthugget",
    signature:
      "älvmynningen för in havsluften rakt in i stadsdelen, och den milda, fuktiga västvinden är här ett nästan dagligt inslag vintertid",
    second:
      "sluttningen ner mot älven gör skillnad på kort avstånd: det är regelbundet några grader svalare nere vid vattnet än uppe i backen",
  },

  // ── BERGSLAGEN, MELLANSVERIGE OCH ÖSTERGÖTLAND ─────────────────────────────────────────
  linkoping: {
    lan: "Östergötlands län",
    kind: "stad",
    setting: "på Östgötaslätten vid Stångån, strax söder om Roxen",
    signature:
      "den vida slätten runt omkring gör trakten till ett utpräglat inlandsklimat, med varma sommardagar och kalla, klara vinternätter",
    second:
      "Roxen i norr är grund och fryser tidigt, så sjöns mildrande verkan tar slut långt innan vintern gör det",
  },
  norrkoping: {
    lan: "Östergötlands län",
    kind: "stad",
    setting: "där Motala ström faller ner mot Bråvikens innersta del",
    signature:
      "Bråviken skär djupt in i landet och leder in havsluften ända till staden, vilket håller höstarna längre här än på slätten västerut",
    second:
      "strömfåran genom staden samlar fuktig luft, och dimma över vattnet hör till de vanligaste morgonsynerna höst och vår",
  },
  motala: {
    lan: "Östergötlands län",
    kind: "stad",
    setting: "vid Vätterns östra strand, där Motala ström lämnar sjön",
    signature:
      "Vättern är djup nog att aldrig frysa helt, och den håller trakten mildare än inlandet runt omkring hela vintern igenom",
    second:
      "samma djup gör våren sen: sjön värms långsamt, och maj här är kyligare än på slätten bara några mil österut",
  },
  katrineholm: {
    lan: "Södermanlands län",
    kind: "stad",
    setting: "på den sörmländska höglandsplatån, mellan sjöar och skogsmark",
    signature:
      "trakten ligger långt från varje kust, uppe på en platå, och de två dragen pekar åt samma håll: kalla vintrar, varma sommardagar",
    second:
      "sjöarna och skogen runt omkring håller luften fuktig, så dimma och rimfrost är vanligare här än på de öppna slätterna norrut",
  },
  skovde: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "mellan platåbergen Billingen och Vättern i Västergötlands inland",
    signature:
      "Billingen i väster lyfter luften och tar en del av nederbörden, så staden nedanför ligger delvis i bergets lä",
    second:
      "höjdskillnaden mot slätten runt omkring är tillräcklig för att snön ska ligga kvar betydligt längre uppe på platån än nere i staden",
  },
  lidkoping: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Lidans mynning i Vänerns södra vik, med Kinnekulle i öster",
    signature:
      "Vänern är landets största sjö och verkar som ett innanhav: den skjuter upp både höstens kyla och vårens värme med flera veckor",
    second:
      "när sjön ligger öppen och kall luft drar in över den kan snöbyar byggas upp över vattnet och nå kusten koncentrerat",
  },
  alingsas: {
    lan: "Västra Götalands län",
    kind: "stad",
    setting: "vid Mjörns strand i det kuperade landskapet nordost om Göteborg",
    signature:
      "trakten ligger i västvindens väg men redan en bit upp från kusten, vilket ger både hög nederbörd och tydligare vintrar än i Göteborg",
    second:
      "sjön och de omgivande höjderna skapar lokala skillnader, och dalgångarna samlar kalluft som dröjer kvar morgnar i sträck",
  },
  karlstad: {
    lan: "Värmlands län",
    kind: "stad",
    setting: "i Klarälvens delta vid Vänerns norra strand",
    signature:
      "Vänern i söder är stor nog att verka som ett innanhav, och den skjuter upp både höstens första kyla och vårens värme med flera veckor",
    second:
      "deltat är flackt och låglänt, så både Klarälvens vattenföring och sjöns nivå avgör läget vid långvarigt regn",
  },
  karlskoga: {
    lan: "Örebro län",
    kind: "stad",
    setting: "vid Möckelns norra strand i Bergslagens skogsmarker",
    signature:
      "skogen och höjden över havet gör vintern längre och snörikare här än nere på Närkeslätten någon mil österut",
    second:
      "sjön i söder dämpar hösten men fryser helt, och därefter beter sig trakten som den skogsbygd den är",
  },
  borlange: {
    lan: "Dalarnas län",
    kind: "stad",
    setting: "i Dalälvens dalgång där den vidgar sig nedanför Tunaslätten",
    signature:
      "dalgången samlar kalluft under klara vinternätter, och temperaturen kan då falla betydligt lägre här än på höjderna runt omkring",
    second:
      "älven håller luften fuktig året om, vilket syns både som dimma på hösten och som rimfrost under vintern",
  },
  falun: {
    lan: "Dalarnas län",
    kind: "stad",
    setting: "i en sänka mellan Runn och gruvområdet, omgiven av skogsklädda höjder",
    signature:
      "sänkan är en utpräglad kallluftsfälla: klara och vindstilla vinternätter blir här kallare än på omgivande höjder, ibland med god marginal",
    second:
      "Runn i söder är grund och lägger sig tidigt, så sjöns utjämnande verkan är över redan i början av vintern",
  },
  sandviken: {
    lan: "Gävleborgs län",
    kind: "stad",
    setting: "vid Storsjöns strand i Gästriklands skogs- och brukstrakter",
    signature:
      "trakten ligger innanför kusten, uppe i skogsbygden, vilket gör vintrarna kallare och snörikare än i Gävle",
    second:
      "sjön i söder mildrar hösten så länge den är öppen, men den fryser tidigt och effekten är kortvarig",
  },

  // ── NORRLANDSKUSTEN ────────────────────────────────────────────────────────────────────
  gavle: {
    lan: "Gävleborgs län",
    kind: "stad",
    setting: "där Gavleån mynnar i Bottenhavet, med Gävlebukten öppen i öster",
    signature:
      "havet i öster är avgörande på vintern: så länge bukten är isfri kan kall luft från land dra ut över den och komma tillbaka som snöbyar in mot kusten",
    second:
      "samma hav gör våren sen, eftersom Bottenhavet värms långsamt och håller kustremsan kyligare än inlandet långt in i maj",
  },
  sundsvall: {
    lan: "Västernorrlands län",
    kind: "stad",
    setting: "i en dalgång mellan Norra och Södra berget, innerst i Sundsvallsbukten",
    signature:
      "bergen på båda sidor stänger in dalgången, och kalluften som samlas där gör vinternätterna kallare än ute vid kusten",
    second:
      "bukten i öster håller emot kylan på senhösten, men den fryser, och när den gjort det tar inlandsklimatet över helt",
  },
  harnosand: {
    lan: "Västernorrlands län",
    kind: "stad",
    setting: "på öar och uddar vid Ångermanälvens mynning, i Höga kustens södra ände",
    signature:
      "havet runt omkring gör trakten mildare än inlandet bakom, och skillnaden är som störst under vinterns första månader",
    second:
      "den branta kustterrängen ger stora lokala skillnader, och det kan skilja flera grader mellan en solig sydsluttning och en skuggad nordsida",
  },
  ornskoldsvik: {
    lan: "Västernorrlands län",
    kind: "stad",
    setting: "innerst i en smal fjärd mitt i Höga kusten, mellan branta höjder",
    signature:
      "fjärden är smal och höjderna runt omkring höga, vilket gör trakten påtagligt vindskyddad jämfört med kusten utanför",
    second:
      "samma höjder ger snörika vintrar: luften från havet tvingas uppåt direkt vid kusten och lämnar nederbörden där",
  },
  umea: {
    lan: "Västerbottens län",
    kind: "stad",
    setting: "längs Umeälven några kilometer från Bottenvikens kust",
    signature:
      "vintern varar här uppåt halva året, och det är dagsljuset snarare än temperaturen som styr dygnet — i juni blir det knappt mörkt alls",
    second:
      "havsisen i Bottenviken avgör vårens tidpunkt: så länge den ligger kvar hålls kustremsan kall, och när den brutit upp vänder det snabbt",
  },
  skelleftea: {
    lan: "Västerbottens län",
    kind: "stad",
    setting: "vid Skellefteälvens nedre lopp, en bit in från Bottenvikens kust",
    signature:
      "kusten fryser varje vinter, och med isen på plats beter sig trakten som inland: klara nätter och mycket låga temperaturer",
    second:
      "sommaren är kort men ljus, och dygnets längd kompenserar en del av vad breddgraden tar av värmen",
  },
  pitea: {
    lan: "Norrbottens län",
    kind: "stad",
    setting: "vid Piteälvens mynning i Bottenvikens norra skärgård",
    signature:
      "skärgården är grund och fryser tidigt, varefter isen ligger kvar långt in på våren och håller kusten kall",
    second:
      "den korta sommaren är desto ljusare: här går solen knappt ner kring midsommar, och det är den längden snarare än värmen som präglar säsongen",
  },
  lulea: {
    lan: "Norrbottens län",
    kind: "stad",
    setting: "på en halvö i Luleälvens delta, längst inne i Bottenviken",
    signature:
      "havet utanför fryser varje vinter, och när isen väl ligger försvinner all mildrande verkan — kylan här blir då av inlandstyp trots kustläget",
    second:
      "dagsljuset svänger kraftigare än någon annan storhet på den här breddgraden: midvintern ger bara några timmars ljus, midsommaren knappt något mörker",
  },
  ostersund: {
    lan: "Jämtlands län",
    kind: "stad",
    setting: "på Storsjöns östra strand, i regnskugga öster om fjällkedjan",
    signature:
      "fjällen i väster tar det mesta av nederbörden, och trakten hör därför till de torraste i landet trots sitt läge i norr",
    second:
      "Storsjön är stor och djup och fryser sent, vilket håller staden mildare under förvintern än omlandet runt omkring",
  },
};

/**
 * Die Faktenzeile zu einem Slug, oder `undefined`.
 *
 * `undefined` ist das letzte der vier Tore in `svCityCopy` und damit die Stelle, an der ein
 * schwedischer Ort ohne eigene Zeile sauber durchfällt: er bekommt dann den geteilten Text wie
 * bisher, nie einen fremden.
 */
export function svCityFacts(slug?: string): SvCityFacts | undefined {
  if (!slug) return undefined;
  return FACTS[slug.toLowerCase()];
}

/** Nur für Wächter und Audits: alle Slugs mit einer Zeile. Nicht im Serving-Pfad verwenden. */
export const SV_CITY_SLUGS: readonly string[] = Object.keys(FACTS);

/** Nur für Wächter und Audits: die ganze Tabelle. Nicht im Serving-Pfad verwenden. */
export const SV_CITY_FACTS: Readonly<Record<string, SvCityFacts>> = FACTS;
