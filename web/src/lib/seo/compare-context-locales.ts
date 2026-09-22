// Native copy for the comparison-geometry paragraph — see compare-context.ts for what it is for.
//
// Placeholders:
//   {a} {b}                 the two place names, in the page's own order
//   {near} {far}            the same two, ordered by distance from the equator
//   {km}                    great-circle distance, rounded to 10 km, e.g. "1.240"
//   {latDiff}               latitude difference in degrees, one decimal
//   {nearSwing} {farSwing}  hours between each place's longest and shortest day
//   {nearMaxElev} {farMaxElev}  midday sun elevation at each place's summer solstice, integer
import type { PageLang } from "./i18n-seo";
import type { CompareContextDict } from "./compare-context";

export const COMPARE_CONTEXT_DATA: Partial<Record<PageLang, CompareContextDict>> = {
  en: {
    oppositeHemisphere: [
      "{a} and {b} lie in opposite hemispheres, about {km} km apart: midsummer in one is midwinter in the other, so the table below is comparing opposite halves of the year.",
      "Opposite hemispheres, roughly {km} km apart — the seasons in {a} and {b} run against each other, which is why one can sit in its warmest month while the other is in its coldest.",
    ],
    sameLatitude: [
      "{a} and {b} sit within {latDiff}° of the same latitude, about {km} km apart. The sun does the same thing over both, so what differs below comes from air masses, altitude and the sea rather than from geometry.",
      "Only {latDiff}° of latitude separate {a} and {b}, across some {km} km. Their days are the same length through the year; everything that differs below is weather rather than astronomy.",
    ],
    latitudeGap: [
      "{near} lies {latDiff}° closer to the equator than {far}, about {km} km away, and that shows up as a flatter year: day length in {near} varies by {nearSwing} hours between its longest and shortest day, against {farSwing} hours in {far}.",
      "The two are some {km} km and {latDiff}° of latitude apart, enough that the midsummer midday sun climbs to {nearMaxElev}° over {near} but only {farMaxElev}° over {far} — and that the year swings by {nearSwing} hours of daylight in one against {farSwing} in the other.",
    ],
  },
  de: {
    oppositeHemisphere: [
      "{a} und {b} liegen auf gegenüberliegenden Erdhalbkugeln, rund {km} km voneinander entfernt: Hochsommer am einen Ort ist Hochwinter am anderen – die Tabelle unten vergleicht also zwei entgegengesetzte Jahreshälften.",
      "Entgegengesetzte Erdhalbkugeln, etwa {km} km auseinander – die Jahreszeiten in {a} und {b} laufen gegeneinander, und deshalb kann der eine Ort gerade seinen wärmsten Monat haben, während der andere in seinem kältesten steckt.",
    ],
    sameLatitude: [
      "{a} und {b} liegen bis auf {latDiff}° auf derselben geografischen Breite, rund {km} km voneinander entfernt. Über beiden nimmt die Sonne denselben Lauf; was unten abweicht, kommt von Luftmassen, Höhenlage und Meer und nicht von der Geometrie.",
      "Zwischen {a} und {b} liegen nur {latDiff}° geografische Breite, und das über rund {km} km hinweg. Ihre Tage sind das ganze Jahr über gleich lang; alles, was unten abweicht, ist Wetter und nicht Astronomie.",
    ],
    latitudeGap: [
      "{near} liegt {latDiff}° näher am Äquator als {far}, rund {km} km entfernt, und das schlägt sich in einem flacheren Jahresgang nieder: Die Tageslänge in {near} schwankt zwischen dem längsten und dem kürzesten Tag um {nearSwing} Stunden, in {far} dagegen um {farSwing} Stunden.",
      "Zwischen beiden liegen rund {km} km und {latDiff}° geografische Breite – genug, dass die Mittagssonne zur Sommersonnenwende über {near} auf {nearMaxElev}° steigt, über {far} aber nur auf {farMaxElev}°, und dass das Jahr am einen Ort um {nearSwing} Stunden Tageslicht schwankt, am anderen um {farSwing} Stunden.",
    ],
  },
  nl: {
    oppositeHemisphere: [
      "{a} en {b} liggen op tegenovergestelde halfronden, ongeveer {km} km uit elkaar: hoogzomer op de ene plek is hartje winter op de andere, dus de tabel hieronder vergelijkt twee tegenovergestelde helften van het jaar.",
      "Tegenovergestelde halfronden, ruwweg {km} km uit elkaar – de seizoenen in {a} en {b} lopen tegen elkaar in, en daarom kan het op de ene plek de warmste maand van het jaar zijn terwijl het op de andere de koudste is.",
    ],
    sameLatitude: [
      "{a} en {b} liggen op {latDiff}° na op dezelfde breedtegraad, ongeveer {km} km uit elkaar. De zon beschrijft boven allebei dezelfde baan; wat hieronder verschilt, komt van luchtmassa's, hoogteligging en de zee, niet van de geometrie.",
      "Tussen {a} en {b} ligt maar {latDiff}° breedte, over zo'n {km} km. Hun dagen zijn het hele jaar door even lang; alles wat hieronder verschilt is weer en geen astronomie.",
    ],
    latitudeGap: [
      "{near} ligt {latDiff}° dichter bij de evenaar dan {far}, op zo'n {km} km afstand, en dat levert een vlakker jaar op: de daglengte in {near} scheelt {nearSwing} uur tussen de langste en de kortste dag, tegen {farSwing} uur in {far}.",
      "De twee liggen zo'n {km} km en {latDiff}° breedte uit elkaar – genoeg om de middagzon midden in de zomer boven {near} tot {nearMaxElev}° te laten klimmen en boven {far} tot niet meer dan {farMaxElev}°, en om de daglengte op de ene plek {nearSwing} uur te laten schelen over het jaar, tegen {farSwing} uur op de andere.",
    ],
  },
  sv: {
    oppositeHemisphere: [
      "{a} och {b} ligger på var sitt halvklot, ungefär {km} km från varandra: högsommar på den ena platsen är midvinter på den andra, så tabellen nedan jämför två motsatta halvor av året.",
      "Motsatta halvklot, runt {km} km isär – årstiderna i {a} och {b} löper åt motsatta håll, och därför kan den ena platsen befinna sig i sin varmaste månad medan den andra är i sin kallaste.",
    ],
    sameLatitude: [
      "{a} och {b} ligger på samma breddgrad så när som på {latDiff}°, ungefär {km} km från varandra. Solen går samma bana över båda, så det som skiljer dem nedan kommer från luftmassor, höjdläge och havet snarare än från geometrin.",
      "Bara {latDiff}° i breddgrad skiljer {a} och {b} åt, över ett avstånd på runt {km} km. Deras dagar är lika långa året runt; allt som skiljer dem nedan är väder, inte astronomi.",
    ],
    latitudeGap: [
      "{near} ligger {latDiff}° närmare ekvatorn än {far}, på runt {km} km avstånd, och det visar sig som ett flackare år: dagslängden i {near} varierar med {nearSwing} timmar mellan den längsta och den kortaste dagen, mot {farSwing} timmar i {far}.",
      "Mellan de två ligger runt {km} km och {latDiff}° i breddgrad – nog för att middagssolen vid midsommar ska klättra till {nearMaxElev}° över {near} men bara {farMaxElev}° över {far}, och för att året ska pendla med {nearSwing} timmar dagsljus på den ena platsen mot {farSwing} timmar på den andra.",
    ],
  },
  da: {
    oppositeHemisphere: [
      "{a} og {b} ligger på hver sin halvkugle, omkring {km} km fra hinanden: når det er midsommer det ene sted, er det midvinter det andet, så tabellen nedenfor sammenligner modsatte halvdele af året.",
      "Modsatte halvkugler og cirka {km} km imellem – årstiderne i {a} og {b} er modsatrettede, og derfor kan det ene sted være i sin varmeste måned, mens det andet er i sin koldeste.",
    ],
    sameLatitude: [
      "{a} og {b} ligger på stort set samme breddegrad – kun {latDiff}° skiller dem – og omkring {km} km fra hinanden. Solen gør det samme over dem begge, så det, der adskiller dem nedenfor, kommer fra luftmasser, højde og hav og ikke fra geometrien.",
      "Der er kun {latDiff}° breddeforskel mellem {a} og {b}, selv om afstanden er omkring {km} km. Dagene er lige lange begge steder året igennem; alt, hvad der adskiller dem nedenfor, er vejr og ikke astronomi.",
    ],
    latitudeGap: [
      "{near} ligger {latDiff}° tættere på ækvator end {far}, med omkring {km} km imellem dem, og det giver et fladere år: daglængden i {near} svinger med {nearSwing} timer mellem årets længste og korteste dag, mod {farSwing} timer i {far}.",
      "De to steder ligger cirka {km} km og {latDiff}° i breddegrad fra hinanden – nok til at midsommerens middagssol stiger til {nearMaxElev}° over {near}, men kun {farMaxElev}° over {far}, og til at året svinger med {nearSwing} timers dagslys det ene sted mod {farSwing} det andet.",
    ],
  },
  nb: {
    oppositeHemisphere: [
      "{a} og {b} ligger på hver sin halvkule, omtrent {km} km fra hverandre: når det er midtsommer det ene stedet, er det midtvinter det andre, så tabellen under sammenligner motsatte halvdeler av året.",
      "Motsatte halvkuler og rundt {km} km imellom – årstidene i {a} og {b} går motsatt vei, og derfor kan det ene stedet være i sin varmeste måned, mens det andre er i sin kaldeste.",
    ],
    sameLatitude: [
      "{a} og {b} ligger på så godt som samme breddegrad – bare {latDiff}° skiller dem – og omtrent {km} km fra hverandre. Solen gjør det samme over dem begge, så det som skiller dem nedenfor, kommer fra luftmasser, høyde og hav og ikke fra geometrien.",
      "Det er bare {latDiff}° breddeforskjell mellom {a} og {b}, selv om avstanden er rundt {km} km. Dagene er like lange begge steder gjennom hele året; alt som skiller dem nedenfor, er vær og ikke astronomi.",
    ],
    latitudeGap: [
      "{near} ligger {latDiff}° nærmere ekvator enn {far}, med rundt {km} km imellom, og det gir et flatere år: daglengden i {near} svinger med {nearSwing} timer mellom årets lengste og korteste dag, mot {farSwing} timer i {far}.",
      "De to stedene ligger rundt {km} km og {latDiff}° i breddegrad fra hverandre – nok til at middagssolen midtsommers klatrer til {nearMaxElev}° over {near}, men bare {farMaxElev}° over {far}, og til at året svinger med {nearSwing} timer dagslys det ene stedet mot {farSwing} det andre.",
    ],
  },
  is: {
    oppositeHemisphere: [
      "{a} og {b} eru sitt á hvoru jarðarhveli, með um {km} km á milli: þegar hásumar er á öðrum staðnum, er hávetur á hinum, og taflan hér að neðan ber því saman gagnstæða helminga ársins.",
      "Gagnstæð jarðarhvel og um {km} km á milli – árstíðirnar í {a} og {b} eru andstæðar, og þess vegna getur annar staðurinn verið í heitasta mánuði sínum meðan hinn er í þeim kaldasta.",
    ],
    sameLatitude: [
      "{a} og {b} eru nánast á sömu breiddargráðu, með aðeins {latDiff}° þar á milli og um {km} km í fjarlægð. Sólin gerir það sama yfir þeim báðum, svo það sem er ólíkt hér að neðan kemur frá loftmössum, hæð og hafi en ekki frá rúmfræðinni.",
      "Það munar aðeins {latDiff}° í breidd á {a} og {b}, þótt um {km} km séu á milli þeirra. Dagarnir eru jafnlangir á báðum stöðum allt árið; allt sem er ólíkt hér að neðan er veður en ekki stjörnufræði.",
    ],
    latitudeGap: [
      "{near} er {latDiff}° nær miðbaugi en {far}, með um {km} km á milli, og það birtist sem jafnara ár: daglengdin í {near} sveiflast um {nearSwing} klukkustundir milli lengsta og stysta dags, á móti {farSwing} klukkustundum í {far}.",
      "Staðirnir tveir eru um {km} km og {latDiff}° í breidd hvor frá öðrum, og munurinn er nógu mikill til að hádegissólin um hásumar nái {nearMaxElev}° yfir {near} en aðeins {farMaxElev}° yfir {far} – og til að árið sveiflist um {nearSwing} klukkustundir af dagsbirtu á öðrum staðnum á móti {farSwing} á hinum.",
    ],
  },
  fi: {
    oppositeHemisphere: [
      "{a} ja {b} ovat vastakkaisilla pallonpuoliskoilla, noin {km} km:n päässä toisistaan: kun toisessa on keskikesä, toisessa on keskitalvi, joten alla oleva taulukko vertailee vuoden vastakkaisia puoliskoja.",
      "Vastakkaiset pallonpuoliskot ja noin {km} km:n välimatka – vuodenajat kulkevat kohteissa {a} ja {b} vastakkain, ja siksi toisessa voi olla vuoden lämpimin kuukausi silloin, kun toisessa on kylmin.",
    ],
    sameLatitude: [
      "{a} ja {b} ovat käytännössä samalla leveysasteella: eroa on {latDiff}°, ja välimatkaa noin {km} km. Aurinko kulkee molempien yllä samaa rataa, joten alla näkyvät erot johtuvat ilmamassoista, korkeudesta ja merestä eivätkä geometriasta.",
      "{a} ja {b} eroavat leveysasteiltaan vain {latDiff}°, ja matkaa niiden välillä on noin {km} km. Päivät ovat niissä yhtä pitkiä läpi vuoden; kaikki alla erottuva on säätä, ei tähtitiedettä.",
    ],
    latitudeGap: [
      "{near} on {latDiff}° lähempänä päiväntasaajaa kuin {far}, ja niiden välillä on noin {km} km. Se näkyy tasaisempana vuotena: kohteessa {near} päivän pituus vaihtelee pisimmän ja lyhimmän päivän välillä {nearSwing} tuntia, kohteessa {far} taas {farSwing} tuntia.",
      "Näitä kahta erottaa noin {km} km, ja leveysasteissa eroa on {latDiff}° – sen verran, että keskikesän keskipäivänä auringon korkeus on kohteen {near} yllä {nearMaxElev}° mutta kohteen {far} yllä vain {farMaxElev}°, ja että päivänvalo vaihtelee vuoden mittaan toisessa {nearSwing} tuntia ja toisessa {farSwing} tuntia.",
    ],
  },
  et: {
    oppositeHemisphere: [
      "{a} ja {b} asuvad eri poolkeradel, teineteisest umbes {km} km kaugusel: kui ühes on kesksuvi, on teises kesktalv, nii et allolev tabel võrdleb aasta vastandlikke pooli.",
      "Eri poolkerad ja umbes {km} km vahemaad – {a} ja {b} on aastaaegades teineteise vastandid: ühes võib olla aasta soojeim kuu just siis, kui teises on kõige külmem.",
    ],
    sameLatitude: [
      "{a} ja {b} asuvad peaaegu ühel ja samal laiuskraadil – vahet on {latDiff}° – ja teineteisest umbes {km} km kaugusel. Päike käib mõlema kohal sama teed, nii et allolevad erinevused tulevad õhumassidest, kõrgusest ja merest, mitte geomeetriast.",
      "{a} ja {b} erinevad laiuskraadilt vaid {latDiff}° võrra ja neid lahutab umbes {km} km. Nende päevad on aasta läbi ühepikkused; kõik, mis allpool erineb, on ilm, mitte astronoomia.",
    ],
    latitudeGap: [
      "{near} asub ekvaatorile {latDiff}° võrra lähemal kui {far} ning nende vahemaa on umbes {km} km; see teeb aasta ühtlasemaks: pikima ja lühima päeva vahe on kohas {near} {nearSwing} tundi, kohas {far} aga {farSwing} tundi.",
      "Neid lahutab umbes {km} km ja laiuskraadides {latDiff}° – küllalt selleks, et kesksuvine keskpäevane päike tõuseb kohas {near} {nearMaxElev}° kõrgusele, kohas {far} aga vaid {farMaxElev}°, ja et päevavalgus kõigub aasta jooksul ühes {nearSwing} tundi, teises {farSwing} tundi.",
    ],
  },
  hu: {
    oppositeHemisphere: [
      "{a} és {b} ellentétes féltekéken fekszik, nagyjából {km} km távolságra egymástól: amikor az egyikben a nyár dereka van, a másikban a télé, így az alábbi táblázat az év két ellentétes felét veti össze.",
      "Ellentétes féltekék, nagyjából {km} km távolság – {a} és {b} évszakai egymással szemben járnak, ezért lehet az egyikben az év legmelegebb hónapja akkor, amikor a másikban a leghidegebb.",
    ],
    sameLatitude: [
      "{a} és {b} ugyanarra a szélességi körre esik, {latDiff}° eltéréssel, és nagyjából {km} km választja el őket. A nap mindkettő fölött ugyanazt az utat járja be, így ami alább eltér, az a légtömegekből, a magasságból és a tengerből ered, nem a geometriából.",
      "Mindössze {latDiff}° szélességkülönbség van {a} és {b} között, pedig nagyjából {km} km a távolság. Napjaik hossza egész évben azonos; minden eltérés, ami alább látszik, időjárás, nem csillagászat.",
    ],
    latitudeGap: [
      "{near} {latDiff}°-kal közelebb van az Egyenlítőhöz, mint a nagyjából {km} km-re fekvő {far}, és ez egyenletesebb évet jelent: a nappal hossza {near} esetében {nearSwing} órát ingadozik a leghosszabb és a legrövidebb nap között, {far} esetében {farSwing} órát.",
      "A kettőt nagyjából {km} km és {latDiff}° szélességkülönbség választja el – épp elég ahhoz, hogy a nyár közepén a déli nap {near} fölött {nearMaxElev}°-ig emelkedjen, {far} fölött viszont csak {farMaxElev}°-ig, és hogy a nappali fény évi ingadozása az egyik helyen {nearSwing} óra, a másikon {farSwing} óra.",
    ],
  },
  es: {
    oppositeHemisphere: [
      "{a} se encuentra en un hemisferio, {b} en el opuesto, a unos {km} km de distancia: cuando en {a} es pleno verano, en {b} es pleno invierno, de modo que la tabla de abajo compara mitades opuestas del año.",
      "Hemisferios opuestos, con unos {km} km de por medio: las estaciones de {a} corren en sentido contrario a las de {b}, y por eso uno de los dos puede estar en su mes más cálido mientras el otro atraviesa el más frío.",
    ],
    sameLatitude: [
      "{a} y {b} están prácticamente a la misma latitud —apenas {latDiff}° de diferencia— y a unos {km} km de distancia. El sol se comporta igual en un sitio y en el otro, así que lo que cambia más abajo viene de las masas de aire, la altitud y el mar, y no de la geometría.",
      "De {a} a {b} hay unos {km} km, pero solo {latDiff}° de latitud. Sus días duran lo mismo durante todo el año; todo lo que difiere más abajo es meteorología, no astronomía.",
    ],
    latitudeGap: [
      "{near} queda {latDiff}° más cerca del ecuador que {far}, a unos {km} km de distancia, y eso se traduce en un año más plano: la duración del día en {near} varía en {nearSwing} horas entre el día más largo y el más corto, frente a {farSwing} en {far}.",
      "Unos {km} km y {latDiff}° de latitud separan {near} de {far}: lo bastante para que el sol de mediodía, en pleno verano, suba a {nearMaxElev}° sobre {near} pero solo a {farMaxElev}° sobre {far}, y para que la duración del día varíe en {nearSwing} horas a lo largo del año en el primer caso frente a {farSwing} en el segundo.",
    ],
  },
  fr: {
    oppositeHemisphere: [
      "{a} et {b} se trouvent dans des hémisphères opposés, à environ {km} km de distance\u00a0: quand {a} est en plein été, {b} est en plein hiver, si bien que le tableau ci-dessous compare deux moitiés opposées de l'année.",
      "Hémisphères opposés et quelque {km} km de distance\u00a0: {a} et {b} ont des saisons inversées, et c'est pourquoi l'un des deux peut connaître son mois le plus chaud pendant que l'autre traverse le plus froid.",
    ],
    sameLatitude: [
      "{a} et {b} partagent la même latitude à {latDiff}° près, et environ {km} km les séparent. Le soleil fait exactement la même chose au-dessus de l'un comme de l'autre, si bien que ce qui diffère ci-dessous tient aux masses d'air, à l'altitude et à la mer, et non à la géométrie.",
      "Quelque {km} km séparent {a} de {b}, mais seulement {latDiff}° de latitude. Leurs journées ont la même durée tout au long de l'année\u00a0; tout ce qui diffère ci-dessous relève de la météo, pas de l'astronomie.",
    ],
    latitudeGap: [
      "{near} se trouve {latDiff}° plus près de l'équateur que {far}, à environ {km} km de distance, et il en résulte une année plus égale\u00a0: à {near}, la durée du jour varie de {nearSwing} heures entre le jour le plus long et le plus court, contre {farSwing} heures à {far}.",
      "Entre les deux, quelque {km} km et {latDiff}° de latitude\u00a0: assez pour que le soleil de midi, au cœur de l'été, atteigne {nearMaxElev}° à {near} mais seulement {farMaxElev}° à {far}, et pour que, sur l'année, la lumière du jour varie de {nearSwing} heures dans le premier cas contre {farSwing} dans le second.",
    ],
  },
  it: {
    oppositeHemisphere: [
      "{a} e {b} si trovano in emisferi opposti, a circa {km} km di distanza: quando {a} è in piena estate, {b} è in pieno inverno, e la tabella qui sotto mette quindi a confronto due metà opposte dell'anno.",
      "Emisferi opposti e circa {km} km di distanza: le stagioni di {a} corrono al contrario di quelle di {b}, ed è per questo che in un posto può cadere il mese più caldo dell'anno mentre nell'altro cade il più freddo.",
    ],
    sameLatitude: [
      "{a} e {b} si trovano quasi alla stessa latitudine, con appena {latDiff}° di scarto, e distano circa {km} km. Il sole fa esattamente la stessa cosa sopra l'una e sopra l'altra, quindi ciò che cambia qui sotto viene dalle masse d'aria, dall'altitudine e dal mare, non dalla geometria.",
      "Tra {a} e {b} ci sono circa {km} km, ma solo {latDiff}° di latitudine. Le loro giornate hanno la stessa durata lungo tutto l'anno; tutto ciò che cambia qui sotto è meteorologia, non astronomia.",
    ],
    latitudeGap: [
      "L'equatore è {latDiff}° più vicino a {near} che a {far}, e tra i due ci sono circa {km} km. Il risultato è un anno più uniforme: a {near} la durata del giorno varia di {nearSwing} ore tra il giorno più lungo e il più corto, contro {farSwing} ore a {far}.",
      "Tra {near} e {far} ci sono circa {km} km e {latDiff}° di latitudine: abbastanza perché il sole di mezzogiorno, in piena estate, salga a {nearMaxElev}° sopra {near} ma solo a {farMaxElev}° sopra {far}, e perché nel corso dell'anno la luce del giorno vari di {nearSwing} ore nel primo caso contro {farSwing} nel secondo.",
    ],
  },
  pt: {
    oppositeHemisphere: [
      "{a} e {b} ficam em hemisférios opostos, a cerca de {km} km de distância: quando um está em pleno verão, o outro está em pleno inverno, pelo que a tabela abaixo compara metades opostas do ano.",
      "Hemisférios opostos, a uns {km} km de distância — as estações em {a} e em {b} correm em sentido contrário, e é por isso que um deles pode estar no seu mês mais quente enquanto o outro está no mais frio.",
    ],
    sameLatitude: [
      "{a} e {b} estão praticamente à mesma latitude, com {latDiff}° de diferença e cerca de {km} km entre si. O sol faz o mesmo sobre os dois, pelo que o que difere mais abaixo vem das massas de ar, da altitude e do mar, e não da geometria.",
      "Apenas {latDiff}° de latitude separam {a} de {b}, ao longo de uns {km} km. Os dias têm a mesma duração nos dois durante todo o ano; tudo o que difere mais abaixo é meteorologia, não astronomia.",
    ],
    latitudeGap: [
      "{near} fica {latDiff}° mais perto do equador do que {far}, a cerca de {km} km de distância, e isso traduz-se num ano mais uniforme: em {near} a duração do dia varia {nearSwing} horas entre o dia mais longo e o mais curto, face a {farSwing} horas em {far}.",
      "Os dois estão separados por uns {km} km e {latDiff}° de latitude — o suficiente para que, em pleno verão, o sol do meio-dia suba até {nearMaxElev}° sobre {near} e apenas até {farMaxElev}° sobre {far}, e para que a luz do dia oscile {nearSwing} horas ao longo do ano num deles, contra {farSwing} no outro.",
    ],
  },
  ca: {
    oppositeHemisphere: [
      "{a} i {b} es troben en hemisferis oposats, a uns {km} km de distància: quan l'un és en ple estiu, l'altre és en ple hivern, de manera que la taula de sota compara meitats oposades de l'any.",
      "Hemisferis oposats, separats per uns {km} km: les estacions de {a} i de {b} van en sentit contrari, i per això l'un pot ser al seu mes més càlid mentre l'altre és al més fred.",
    ],
    sameLatitude: [
      "{a} i {b} són pràcticament a la mateixa latitud, amb {latDiff}° de diferència i uns {km} km pel mig. El sol fa el mateix damunt de tots dos, de manera que les diferències de més avall provenen de les masses d'aire, de l'altitud i del mar, no pas de la geometria.",
      "Només {latDiff}° de latitud separen {a} de {b}, al llarg d'uns {km} km. Els dies duren el mateix als dos llocs durant tot l'any; tot el que difereix més avall és meteorologia, no astronomia.",
    ],
    latitudeGap: [
      "{near} és {latDiff}° més a prop de l'equador que {far}, a uns {km} km de distància, i això es nota en un any més uniforme: a {near} la durada del dia varia {nearSwing} hores entre el dia més llarg i el més curt, davant de les {farSwing} hores de {far}.",
      "Entre tots dos hi ha uns {km} km i {latDiff}° de latitud, prou perquè, en ple estiu, el sol del migdia s'enfili fins a {nearMaxElev}° sobre {near} i només fins a {farMaxElev}° sobre {far} —i perquè la llum del dia oscil·li {nearSwing} hores al llarg de l'any en un cas i {farSwing} en l'altre.",
    ],
  },
  ro: {
    oppositeHemisphere: [
      "{a} și {b} se află în emisfere opuse, la circa {km} km distanță: când într-unul este toiul verii, în celălalt este toiul iernii, așa că tabelul de mai jos compară jumătăți opuse ale anului.",
      "Emisfere opuse, la vreo {km} km distanță — anotimpurile din {a} și {b} sunt în contratimp, de aceea într-unul poate fi luna sa cea mai caldă, în timp ce în celălalt este cea mai rece.",
    ],
    sameLatitude: [
      "{a} și {b} se află practic la aceeași latitudine, cu o diferență de {latDiff}°, și la circa {km} km unul de celălalt. Soarele face același lucru deasupra amândurora, așa că ceea ce diferă mai jos vine din masele de aer, din altitudine și din mare, nu din geometrie.",
      "Doar {latDiff}° de latitudine despart {a} de {b}, pe o distanță de vreo {km} km. Zilele au aceeași lungime în ambele locuri de-a lungul anului; tot ce diferă mai jos ține de vreme, nu de astronomie.",
    ],
    latitudeGap: [
      "{near} se află cu {latDiff}° mai aproape de ecuator decât {far}, la circa {km} km distanță, iar asta se vede într-un an mai uniform: la {near} durata zilei variază cu {nearSwing} ore între cea mai lungă și cea mai scurtă zi, față de {farSwing} ore la {far}.",
      "Pe cele două le despart vreo {km} km și {latDiff}° de latitudine — destul cât, în toiul verii, soarele de la amiază să urce până la {nearMaxElev}° în {near}, dar numai până la {farMaxElev}° în {far}, și cât lumina zilei să oscileze cu {nearSwing} ore în cursul anului într-un loc, față de {farSwing} în celălalt.",
    ],
  },
  pl: {
    oppositeHemisphere: [
      "{a} i {b} leżą na przeciwnych półkulach, w odległości około {km} km od siebie: pełnia lata w jednym z tych miejsc jest pełnią zimy w drugim, więc tabela poniżej porównuje przeciwne połowy roku.",
      "Przeciwne półkule, mniej więcej {km} km od siebie – {a} i {b} mają pory roku odwrócone względem siebie, dlatego jedno z tych miejsc może być w swoim najcieplejszym miesiącu, gdy drugie jest w najzimniejszym.",
    ],
    sameLatitude: [
      "{a} i {b} leżą na tej samej szerokości geograficznej z dokładnością do {latDiff}°, w odległości około {km} km. Słońce zachowuje się nad nimi tak samo, więc to, co się poniżej różni, bierze się z mas powietrza, wysokości nad poziomem morza i z samego morza, a nie z geometrii.",
      "{a} i {b} różnią się szerokością geograficzną tylko o {latDiff}°, choć dzieli je jakieś {km} km. Dni w obu miejscach są przez cały rok tak samo długie; wszystko, co się poniżej różni, to pogoda, a nie astronomia.",
    ],
    latitudeGap: [
      "{near} leży o {latDiff}° bliżej równika niż {far}, dzieli je jakieś {km} km i widać to po bardziej wyrównanym przebiegu roku: {near} ma między swoim najdłuższym a najkrótszym dniem różnicę {nearSwing} godziny, {far} – {farSwing} godziny.",
      "Te dwa miejsca dzieli jakieś {km} km i {latDiff}° szerokości geograficznej – dość, by w pełni lata południowe słońce stało nad nimi na innej wysokości: {near} ma je {nearMaxElev}° nad horyzontem, {far} tylko {farMaxElev}°. Długość dnia waha się w ciągu roku odpowiednio o {nearSwing} i {farSwing} godziny.",
    ],
  },
  cs: {
    oppositeHemisphere: [
      "{a} a {b} leží na opačných polokoulích, zhruba {km} km od sebe: vrcholné léto na jednom místě je vrcholnou zimou na druhém, takže tabulka níže srovnává opačné poloviny roku.",
      "Opačné polokoule, zhruba {km} km od sebe – {a} a {b} mají roční období obrácená proti sobě, a proto může být jedno z těchto míst ve svém nejteplejším měsíci, zatímco druhé je v nejchladnějším.",
    ],
    sameLatitude: [
      "{a} a {b} leží na stejné zeměpisné šířce s odchylkou do {latDiff}°, zhruba {km} km od sebe. Slunce se nad oběma chová stejně, takže to, co se níže liší, plyne ze vzduchových hmot, nadmořské výšky a moře, ne z geometrie.",
      "{a} a {b} se liší zeměpisnou šířkou jen o {latDiff}°, ačkoli je dělí nějakých {km} km. Jejich dny jsou po celý rok stejně dlouhé; všechno, co se níže liší, je počasí, ne astronomie.",
    ],
    latitudeGap: [
      "{near} leží o {latDiff}° blíž k rovníku než {far}, dělí je zhruba {km} km a projevuje se to vyrovnanějším průběhem roku: {near} má mezi svým nejdelším a nejkratším dnem rozdíl {nearSwing} hodiny, {far} pak {farSwing} hodiny.",
      "Ta dvě místa dělí nějakých {km} km a {latDiff}° zeměpisné šířky – dost na to, aby polední slunce stálo o vrcholném létě jinak vysoko: {near} ho má {nearMaxElev}° nad obzorem, {far} jen {farMaxElev}°. Délka dne se přitom během roku mění o {nearSwing}, respektive {farSwing} hodiny.",
    ],
  },
  sk: {
    oppositeHemisphere: [
      "{a} a {b} ležia na opačných pologuliach, zhruba {km} km od seba: vrcholné leto na jednom mieste je vrcholnou zimou na druhom, takže tabuľka nižšie porovnáva opačné polovice roka.",
      "Opačné pologule, zhruba {km} km od seba – {a} a {b} majú ročné obdobia obrátené proti sebe, a preto môže byť jedno z týchto miest vo svojom najteplejšom mesiaci, zatiaľ čo druhé je v najchladnejšom.",
    ],
    sameLatitude: [
      "{a} a {b} ležia na rovnakej zemepisnej šírke s odchýlkou do {latDiff}°, zhruba {km} km od seba. Slnko sa nad oboma správa rovnako, takže to, čo sa nižšie líši, vyplýva zo vzduchových hmôt, nadmorskej výšky a mora, nie z geometrie.",
      "{a} a {b} sa líšia zemepisnou šírkou len o {latDiff}°, hoci ich delí nejakých {km} km. Ich dni sú po celý rok rovnako dlhé; všetko, čo sa nižšie líši, je počasie, nie astronómia.",
    ],
    latitudeGap: [
      "{near} leží o {latDiff}° bližšie k rovníku ako {far}, delí ich zhruba {km} km a prejavuje sa to vyrovnanejším priebehom roka: {near} má medzi svojím najdlhším a najkratším dňom rozdiel {nearSwing} hodiny, kým {far} {farSwing} hodiny.",
      "Tie dve miesta delí nejakých {km} km a {latDiff}° zemepisnej šírky – dosť na to, aby poludňajšie slnko stálo vo vrcholnom lete inak vysoko: {near} ho má {nearMaxElev}° nad obzorom, {far} len {farMaxElev}°. Dĺžka dňa sa pritom počas roka mení o {nearSwing}, respektíve {farSwing} hodiny.",
    ],
  },
  sl: {
    oppositeHemisphere: [
      "{a} in {b} ležita na nasprotnih poloblah, približno {km} km narazen: ko je na eni sredina poletja, je na drugi sredina zime, zato spodnja preglednica primerja nasprotni polovici leta.",
      "Nasprotni polobli, okrog {km} km narazen – letni časi v krajih {a} in {b} tečejo v nasprotnih smereh, zato je lahko en kraj v svojem najtoplejšem mesecu ravno takrat, ko je drugi v najhladnejšem.",
    ],
    sameLatitude: [
      "{a} in {b} ležita na skoraj isti zemljepisni širini, razlika znaša {latDiff}°, med njima pa je približno {km} km. Sonce se nad obema giblje enako, zato razlike spodaj izhajajo iz zračnih mas, nadmorske višine in morja in ne iz geometrije.",
      "{a} in {b} sta skoraj na isti zemljepisni širini: loči ju le {latDiff}°, deli pa ju kakih {km} km. Dan je pri obeh čez vse leto enako dolg; vse, kar se spodaj razlikuje, je vreme in ne astronomija.",
    ],
    latitudeGap: [
      "{near} leži {latDiff}° bliže ekvatorju kot {far}, med njima pa je približno {km} km, in to se pozna v bolj izenačenem letu: dolžina dneva v kraju {near} niha za {nearSwing} ure med najdaljšim in najkrajšim dnem, v kraju {far} pa za {farSwing} ure.",
      "{near} in {far} sta narazen kakih {km} km, po zemljepisni širini pa {latDiff}° – dovolj, da se opoldansko sonce sredi poletja nad krajem {near} dvigne na {nearMaxElev}°, nad krajem {far} pa le na {farMaxElev}°, in da dolžina dneva čez leto pri prvem niha za {nearSwing} ure, pri drugem pa za {farSwing} ure.",
    ],
  },
  hr: {
    oppositeHemisphere: [
      "{a} i {b} leže na suprotnim polutkama, a dijeli ih oko {km} km: kada je na jednoj sredina ljeta, na drugoj je sredina zime, pa donja tablica uspoređuje suprotne polovice godine.",
      "Suprotne polutke, otprilike {km} km razmaka – godišnja doba u mjestima {a} i {b} teku u suprotnom smjeru, pa jedno mjesto može biti u svojem najtoplijem mjesecu dok je drugo u najhladnijem.",
    ],
    sameLatitude: [
      "{a} i {b} nalaze se na gotovo istoj zemljopisnoj širini, razlika je {latDiff}°, a dijeli ih oko {km} km. Sunce se nad njima ponaša jednako, pa ono što se dolje razlikuje proizlazi iz zračnih masa, nadmorske visine i mora, a ne iz geometrije.",
      "{a} i {b} razlikuju se za samo {latDiff}° zemljopisne širine, na razmaku od nekih {km} km. Dan im kroz cijelu godinu traje jednako dugo; sve što se dolje razlikuje vrijeme je, a ne astronomija.",
    ],
    latitudeGap: [
      "{near} leži {latDiff}° bliže ekvatoru nego {far}, a dijeli ih oko {km} km, i to se očituje u ujednačenijoj godini: duljina dana u mjestu {near} mijenja se za {nearSwing} sata između najduljeg i najkraćeg dana, naspram {farSwing} sata u mjestu {far}.",
      "Nekih {km} km i {latDiff}° zemljopisne širine dovoljno je da se podnevno sunce usred ljeta nad mjestom {near} popne na {nearMaxElev}°, a nad mjestom {far} samo na {farMaxElev}° – i da duljina dana kroz godinu kod prvoga varira za {nearSwing} sata, a kod drugoga za {farSwing} sata.",
    ],
  },
  bg: {
    oppositeHemisphere: [
      "{a} и {b} са в противоположни полукълба, на около {km} км едно от друго: когато в едното е разгарът на лятото, в другото е разгарът на зимата, така че таблицата по-долу сравнява противоположни половини на годината.",
      "Противоположни полукълба, на приблизително {km} км разстояние – сезоните на {a} и {b} вървят един срещу друг, затова едното място може да е в най-топлия си месец, докато другото е в най-студения.",
    ],
    sameLatitude: [
      "{a} и {b} лежат на почти една и съща географска ширина, разликата е {latDiff}°, а помежду им има около {km} км. Слънцето се движи еднакво над двете места, така че разликите по-долу идват от въздушните маси, надморската височина и морето, а не от геометрията.",
      "{a} и {b} са разделени от едва {latDiff}° географска ширина, макар между тях да има някъде към {km} км. Денят и на двете места трае еднакво дълго през цялата година; всичко, което се различава по-долу, се дължи на времето, а не на астрономията.",
    ],
    latitudeGap: [
      "{near} е с {latDiff}° по-близо до екватора от {far}, а между тях има около {km} км, и това се изразява в по-изравнена година: продължителността на деня за {near} се променя с {nearSwing} часа между най-дългия и най-късия ден, срещу {farSwing} часа за {far}.",
      "Около {km} км и {latDiff}° географска ширина делят {near} и {far} – достатъчно, за да се издигне обедното слънце в разгара на лятото до {nearMaxElev}° над {near}, но само до {farMaxElev}° над {far}, и за да се променя дневната светлина през годината с {nearSwing} часа при първото място и с {farSwing} часа при второто.",
    ],
  },
  ru: {
    oppositeHemisphere: [
      "{a} и {b} лежат в противоположных полушариях, примерно в {km} км друг от друга: разгар лета в одном месте приходится на разгар зимы в другом, так что таблица ниже сравнивает противоположные половины года.",
      "Противоположные полушария, около {km} км между ними: {a} и {b} проходят год навстречу друг другу — поэтому самый тёплый месяц года в одном месте совпадает с самым холодным в другом.",
    ],
    sameLatitude: [
      "{a} и {b} лежат почти на одной широте: разница составляет {latDiff}°, а расстояние между ними — около {km} км. Солнце ходит над ними одинаково, поэтому всё, что различается ниже, создают воздушные массы, высота местности и море, а не геометрия.",
      "{a} и {b} отстоят друг от друга примерно на {km} км, но по широте между ними всего {latDiff}°. Дни у них весь год одинаковой длины, так что всё, что расходится ниже, — это погода, а не астрономия.",
    ],
    latitudeGap: [
      "{near} лежит на {latDiff}° ближе к экватору, чем {far}, а между ними около {km} км — и год от этого получается ровнее: от самого длинного дня к самому короткому {near} теряет {nearSwing} часа светлого времени, а {far} — {farSwing} часа.",
      "Эти два места разделяют около {km} км и {latDiff}° широты — достаточно, чтобы разошлось и само солнце: в разгар лета {near} получает полуденное солнце на высоте {nearMaxElev}°, а {far} — лишь на {farMaxElev}°. И длина дня за год меняется на {nearSwing} часа в одном месте против {farSwing} часа в другом.",
    ],
  },
  uk: {
    oppositeHemisphere: [
      "{a} і {b} лежать у протилежних півкулях, приблизно за {km} км одне від одного: розпал літа в одному місці припадає на розпал зими в іншому, тож таблиця нижче зіставляє протилежні половини року.",
      "Протилежні півкулі, близько {km} км між ними: {a} і {b} проходять рік назустріч одне одному — тому найтепліший місяць року в одному місці збігається з найхолоднішим в іншому.",
    ],
    sameLatitude: [
      "{a} і {b} лежать майже на одній широті: різниця становить {latDiff}°, а відстань між ними — близько {km} км. Сонце ходить над ними однаково, тож усе, що різниться нижче, створюють повітряні маси, висота місцевості та море, а не геометрія.",
      "{a} і {b} віддалені одне від одного приблизно на {km} км, але за широтою між ними лише {latDiff}°. Дні в них цілий рік однакової довжини, тож усе, що розходиться нижче, — це погода, а не астрономія.",
    ],
    latitudeGap: [
      "{near} лежить на {latDiff}° ближче до екватора, ніж {far}, а між ними близько {km} км — і рік від цього виходить рівніший: від найдовшого дня до найкоротшого {near} втрачає {nearSwing} години світла, а {far} — {farSwing} години.",
      "Ці два місця розділяють близько {km} км і {latDiff}° широти — досить, щоб розійшлося й саме сонце: у розпал літа {near} отримує полуденне сонце на висоті {nearMaxElev}°, а {far} — лише на {farMaxElev}°. І довжина дня за рік змінюється на {nearSwing} години в одному місці проти {farSwing} години в іншому.",
    ],
  },
  el: {
    oppositeHemisphere: [
      "Οι πόλεις {a} και {b} βρίσκονται σε αντίθετα ημισφαίρια, περίπου {km} χλμ. μακριά η μία από την άλλη: το ένα μέρος είναι στην καρδιά του καλοκαιριού όταν το άλλο είναι στην καρδιά του χειμώνα — γι' αυτό ο πίνακας παρακάτω συγκρίνει αντίθετα μισά της χρονιάς.",
      "Αντίθετα ημισφαίρια, περίπου {km} χλμ. απόσταση: οι εποχές στις πόλεις {a} και {b} κινούνται αντίστροφα, και γι' αυτό το ένα μέρος μπορεί να βρίσκεται στον θερμότερο μήνα του ενώ το άλλο στον ψυχρότερο.",
    ],
    sameLatitude: [
      "Οι πόλεις {a} και {b} βρίσκονται στο ίδιο γεωγραφικό πλάτος με διαφορά μόλις {latDiff}°, σε απόσταση περίπου {km} χλμ. Ο ήλιος κινείται το ίδιο πάνω και από τις δύο, οπότε ό,τι διαφέρει παρακάτω το φέρνουν οι αέριες μάζες, το υψόμετρο και η θάλασσα, όχι η γεωμετρία.",
      "Ανάμεσα στις πόλεις {a} και {b} μεσολαβούν κάπου {km} χλμ., αλλά μόλις {latDiff}° γεωγραφικού πλάτους. Οι μέρες τους έχουν την ίδια διάρκεια όλη τη χρονιά· ό,τι διαφέρει παρακάτω είναι καιρός, όχι αστρονομία.",
    ],
    latitudeGap: [
      "Η πόλη {near} βρίσκεται {latDiff}° πιο κοντά στον ισημερινό από την πόλη {far}, σε απόσταση περίπου {km} χλμ., και αυτό φαίνεται ως πιο επίπεδη χρονιά: η διάρκεια της ημέρας στην πόλη {near} αλλάζει κατά {nearSwing} ώρες ανάμεσα στη μεγαλύτερη και τη μικρότερη μέρα του χρόνου, έναντι {farSwing} ωρών στην πόλη {far}.",
      "Τα δύο μέρη απέχουν κάπου {km} χλμ. και {latDiff}° γεωγραφικού πλάτους — αρκετά ώστε στο κατακαλόκαιρο ο μεσημβρινός ήλιος να φτάνει τις {nearMaxElev}° στην πόλη {near} και μόνο τις {farMaxElev}° στην πόλη {far}, και ώστε η διάρκεια της ημέρας να κυμαίνεται μέσα στη χρονιά κατά {nearSwing} ώρες στο ένα μέρος έναντι {farSwing} ωρών στο άλλο.",
    ],
  },
  lv: {
    oppositeHemisphere: [
      "{a} un {b} atrodas pretējās puslodēs, apmēram {km} km attālumā: kad vienā ir vasaras vidus, otrā ir ziemas vidus, tāpēc zemāk redzamā tabula salīdzina pretējas gada puses.",
      "Pretējas puslodes, attālums aptuveni {km} km: {a} un {b} gadalaikus piedzīvo pretējā secībā, tāpēc vienā vietā var būt gada siltākais mēnesis, kamēr otrā – aukstākais.",
    ],
    sameLatitude: [
      "{a} un {b} atrodas gandrīz vienā ģeogrāfiskajā platumā – starpība ir {latDiff}°, attālums apmēram {km} km. Saule pār abām vietām veic vienu un to pašu ceļu, tāpēc viss, kas zemāk atšķiras, nāk no gaisa masām, augstuma un jūras, nevis no ģeometrijas.",
      "{a} un {b} ir gandrīz vienā un tajā pašā platuma līnijā – starpība tikai {latDiff}°, bet ceļš starp tām kādi {km} km. Jebkurā gada laikā diena abās ir vienlīdz gara; viss, kas zemāk atšķiras, ir laikapstākļi, nevis astronomija.",
    ],
    latitudeGap: [
      "{near} atrodas par {latDiff}° tuvāk ekvatoram nekā {far}, un abas šķir aptuveni {km} km; tuvāk ekvatoram gads ir vienmērīgāks. Starpība starp garāko un īsāko dienu: {near} – {nearSwing} stundas, {far} – {farSwing} stundas.",
      "Abas vietas šķir kādi {km} km un {latDiff}° platuma – ar to pietiek, lai vasaras vidus pusdienas saule paceltos nevienādā augstumā: {near} – {nearMaxElev}°, {far} – tikai {farMaxElev}°. Tikpat nevienāda ir dienas gaismas svārstība gada gaitā: vienā {nearSwing} stundas, otrā – {farSwing}.",
    ],
  },
  lt: {
    oppositeHemisphere: [
      "{a} ir {b} yra priešinguose pusrutuliuose, o atstumas tarp jų – apie {km} km: kai viename vidurvasaris, kitame – viduržiemis, todėl žemiau esanti lentelė lygina priešingas metų puses.",
      "Priešingi pusrutuliai, atstumas maždaug {km} km: {a} ir {b} metų laikus išgyvena priešinga tvarka, todėl vienoje vietoje gali būti šilčiausias metų mėnuo tuo metu, kai kitoje – šalčiausias.",
    ],
    sameLatitude: [
      "{a} ir {b} yra beveik toje pačioje platumoje – skirtumas {latDiff}°, atstumas apie {km} km. Saulė virš jų abiejų elgiasi vienodai, todėl visa, kas žemiau skiriasi, kyla iš oro masių, aukščio ir jūros, o ne iš geometrijos.",
      "{a} ir {b} yra beveik vienoje platumos linijoje: skirtumas – vos {latDiff}°, o kelias tarp jų – kokie {km} km. Bet kuriuo metų laiku diena abiejose vietose trunka vienodai ilgai; visa, kas žemiau skiriasi, yra orai, o ne astronomija.",
    ],
    latitudeGap: [
      "{near} yra {latDiff}° arčiau pusiaujo nei {far}, o atstumas tarp jų – apie {km} km; arčiau pusiaujo ir metai tolygesni. Skirtumas tarp ilgiausios ir trumpiausios dienos: {near} – {nearSwing} valandos, {far} – {farSwing} valandos.",
      "Abi vietas skiria kokie {km} km ir {latDiff}° platumos – tiek, kad vidurvasario vidudienio saulė pakiltų nevienodai aukštai: {near} – iki {nearMaxElev}°, {far} – tik iki {farMaxElev}°. Tiek pat nevienodas ir metinis dienos šviesos svyravimas: vienoje {nearSwing} valandos, kitoje – {farSwing}.",
    ],
  },
  tr: {
    oppositeHemisphere: [
      "{a} ile {b} karşıt yarıkürelerde, birbirinden yaklaşık {km} km uzakta yer alır: birinde yaz ortasıyken ötekinde kış ortasıdır, dolayısıyla aşağıdaki tablo yılın karşıt yarılarını karşılaştırır.",
      "Karşıt yarıküreler, aradaki mesafe kabaca {km} km – {a} ile {b} mevsimleri ters sırayla yaşar; bu yüzden biri en sıcak ayındayken öteki en soğuk ayında olabilir.",
    ],
    sameLatitude: [
      "{a} ile {b} neredeyse aynı enlemde; aralarında {latDiff}° enlem farkı ve yaklaşık {km} km mesafe var. Güneş ikisinin üzerinde de aynı yolu izler; dolayısıyla aşağıda ayrışan ne varsa geometriden değil, hava kütlelerinden, yükseltiden ve denizden gelir.",
      "{a} ile {b} arasında yalnızca {latDiff}° enlem farkı, buna karşılık yaklaşık {km} km mesafe var. Yılın hangi günü olursa olsun gün ikisinde de aynı uzunluktadır; aşağıda ayrışan her şey astronomi değil, havadır.",
    ],
    latitudeGap: [
      "{near}, {far} ile kıyaslandığında ekvatora {latDiff}° daha yakın; aradaki mesafe yaklaşık {km} km. Bu da yılın daha az salınması demek: en uzun ve en kısa gün arasındaki fark {near} için {nearSwing} saat, {far} için ise {farSwing} saat.",
      "İkisi arasında yaklaşık {km} km ve {latDiff}° enlem farkı var; bu kadarı, yaz ortasında öğle güneşinin {near} üzerinde {nearMaxElev}°, {far} üzerinde ise yalnızca {farMaxElev}° yüksekliğe çıkmasına yetiyor – gün ışığı da yıl içinde birinde {nearSwing} saat, ötekinde {farSwing} saat salınıyor.",
    ],
  },
  ar: {
    oppositeHemisphere: [
      "تقع {a} و{b} في نصفي الكرة الأرضية المتقابلين، وبينهما نحو {km} كم: أوج الصيف في إحداهما هو أوج الشتاء في الأخرى، فالجدول أدناه يقارن نصفين متقابلين من العام.",
      "نصفان متقابلان من الكرة الأرضية، تفصل بينهما قرابة {km} كم — تسير الفصول في {a} و{b} في اتجاهين متعاكسين، ولذلك قد تكون إحداهما في أدفأ شهورها بينما الأخرى في أبردها.",
    ],
    sameLatitude: [
      "تقع {a} و{b} على خط العرض نفسه تقريبًا، بفارق {latDiff}° فقط، ويفصل بينهما نحو {km} كم. وتسلك الشمس فوقهما المسار نفسه، ولذلك فإن ما يختلف أدناه مصدره الكتل الهوائية والارتفاع والبحر، لا الهندسة.",
      "لا يفصل بين {a} و{b} سوى {latDiff}° في خط العرض، على امتداد نحو {km} كم. طول نهارهما واحد على مدار العام؛ وكل ما يختلف أدناه طقس لا فلك.",
    ],
    latitudeGap: [
      "{near} أقرب إلى خط الاستواء من {far} بفارق {latDiff}°، وبينهما نحو {km} كم، ويظهر ذلك في عام أقل تفاوتًا: يتغيّر طول النهار في {near} بمقدار {nearSwing} ساعة بين أطول أيامها وأقصرها، مقابل {farSwing} ساعة في {far}.",
      "بين المكانين نحو {km} كم و{latDiff}° من خط العرض، وهو فارق يكفي لأن ترتفع شمس الظهيرة في أوج الصيف إلى {nearMaxElev}° فوق {near} بينما لا تتجاوز {farMaxElev}° فوق {far} — ولأن يتأرجح طول النهار على مدار العام بمقدار {nearSwing} ساعة في الأولى مقابل {farSwing} ساعة في الثانية.",
    ],
  },
  fa: {
    oppositeHemisphere: [
      "{a} و {b} در دو نیم‌کرهٔ مقابل هم قرار دارند، با نزدیک به {km} کیلومتر فاصله: اوج تابستان در یکی، اوج زمستان در دیگری است، پس جدول زیر دو نیمهٔ مقابل سال را با هم می‌سنجد.",
      "دو نیم‌کرهٔ مقابل، با حدود {km} کیلومتر فاصله — فصل‌ها در {a} و {b} خلاف هم پیش می‌روند، و به همین دلیل ممکن است یکی در گرم‌ترین ماه خود باشد و دیگری در سردترین ماهش.",
    ],
    sameLatitude: [
      "{a} و {b} با اختلاف تنها {latDiff}°، تقریباً روی یک عرض جغرافیایی جای دارند و نزدیک به {km} کیلومتر از هم فاصله دارند. کار خورشید بر فراز هر دو یکی است، پس آنچه در زیر تفاوت دارد از توده‌های هوا، ارتفاع و دریا می‌آید، نه از هندسه.",
      "تنها {latDiff}° عرض جغرافیایی {a} و {b} را از هم جدا می‌کند، آن هم در فاصله‌ای حدود {km} کیلومتر. طول روزشان در سراسر سال یکسان است؛ پس هر تفاوتی که در زیر می‌بینید به هوا برمی‌گردد، نه به نجوم.",
    ],
    latitudeGap: [
      "{near} به اندازهٔ {latDiff}° به خط استوا نزدیک‌تر از {far} است و حدود {km} کیلومتر با آن فاصله دارد، و همین خود را در سالی کم‌نوسان‌تر نشان می‌دهد: طول روز در {near} میان بلندترین و کوتاه‌ترین روزش {nearSwing} ساعت تغییر می‌کند، در برابر {farSwing} ساعت در {far}.",
      "این دو حدود {km} کیلومتر و {latDiff}° عرض جغرافیایی از هم فاصله دارند؛ آن‌قدر که خورشید نیمروز در اوج تابستان بر فراز {near} تا {nearMaxElev}° بالا می‌رود اما بر فراز {far} تنها تا {farMaxElev}° — و آن‌قدر که نوسان سالانهٔ طول روز در یکی {nearSwing} ساعت است و در دیگری {farSwing} ساعت.",
    ],
  },
  vi: {
    oppositeHemisphere: [
      "{a} và {b} nằm ở hai bán cầu đối nhau, cách nhau khoảng {km} km: giữa mùa hè ở nơi này là giữa mùa đông ở nơi kia, nên bảng dưới đây đang so sánh hai nửa đối nghịch của năm.",
      "Hai bán cầu đối nhau, cách nhau chừng {km} km — các mùa ở {a} và {b} chạy ngược chiều nhau, nên có lúc nơi này đang ở tháng ấm nhất của mình trong khi nơi kia đang ở tháng lạnh nhất.",
    ],
    sameLatitude: [
      "{a} và {b} nằm gần như trên cùng một vĩ độ, chỉ lệch {latDiff}°, và cách nhau khoảng {km} km. Mặt trời đi cùng một đường trên cả hai nơi, nên những gì khác nhau ở dưới đến từ khối khí, độ cao và biển chứ không phải từ hình học.",
      "Chỉ {latDiff}° vĩ độ tách {a} khỏi {b}, trên một quãng chừng {km} km. Ngày của hai nơi dài như nhau suốt năm; mọi khác biệt ở dưới là thời tiết chứ không phải thiên văn.",
    ],
    latitudeGap: [
      "{near} nằm gần xích đạo hơn {far} một khoảng {latDiff}° vĩ độ, và hai nơi cách nhau chừng {km} km; điều đó hiện ra thành một năm ít chênh lệch hơn: độ dài ngày ở {near} thay đổi {nearSwing} giờ giữa ngày dài nhất và ngày ngắn nhất, so với {farSwing} giờ ở {far}.",
      "Hai nơi cách nhau chừng {km} km và {latDiff}° vĩ độ, đủ để mặt trời giữa trưa vào cao điểm mùa hè lên tới {nearMaxElev}° trên {near} nhưng chỉ {farMaxElev}° trên {far} — và để độ dài ban ngày trong năm dao động {nearSwing} giờ ở nơi này so với {farSwing} giờ ở nơi kia.",
    ],
  },
  ja: {
    oppositeHemisphere: [
      "{a}と{b}は互いに反対の半球にあり、約{km} km離れています。一方が真夏のとき、もう一方は真冬です。つまり下の表は、一年の正反対の半分どうしを突き合わせていることになります。",
      "互いに反対の半球、距離にしておよそ{km} km。{a}と{b}では季節が逆向きに進むので、一方が一年で最も暖かい月を迎えているとき、もう一方は最も寒い月のただ中にあります。",
    ],
    sameLatitude: [
      "{a}と{b}の緯度の差は{latDiff}度以内で、両地は約{km} km離れています。太陽の動きはどちらの上空でも同じなので、下に並ぶ違いは幾何学ではなく、気団や標高、海がもたらしているものです。",
      "{a}と{b}を隔てる緯度はわずか{latDiff}度、距離にして{km} kmほどです。一年を通じて昼の長さは両地で変わらず、下で分かれるものはすべて天文ではなく気象によるものです。",
    ],
    latitudeGap: [
      "{near}は{far}よりも緯度にして{latDiff}度だけ赤道に近く、両地は約{km} km離れています。その差は一年の起伏が小さいという形で表れます。一年で最も長い日と最も短い日のあいだで昼の長さが動く幅は、{near}が{nearSwing}時間、{far}が{farSwing}時間です。",
      "両地は約{km} km、緯度にして{latDiff}度離れています。その差は、真夏の正午の太陽が{near}の上空では{nearMaxElev}度まで昇るのに対し、{far}の上空では{farMaxElev}度にとどまるほどで、一年の昼の長さの振れ幅も前者が{nearSwing}時間、後者が{farSwing}時間です。",
    ],
  },
  zh: {
    oppositeHemisphere: [
      "{a}与{b}分处相反的半球，相距约{km}公里：一地正值盛夏时，另一地正是隆冬，因此下面这张表比较的其实是一年中正好相反的两半。",
      "两地分处相反的半球，相距约{km}公里——{a}与{b}的季节彼此逆行，所以一地正处在一年中最暖的月份时，另一地却在最冷的月份。",
    ],
    sameLatitude: [
      "{a}与{b}几乎位于同一纬度，相差{latDiff}度，两地相距约{km}公里。太阳在两地上空的运行完全相同，因此下面出现的差异来自气团、海拔与海洋，而不是来自几何。",
      "{a}与{b}之间只隔着{latDiff}度纬度，直线距离约{km}公里。两地的白昼全年一样长；下面所有的差异都属于天气，而非天文。",
    ],
    latitudeGap: [
      "{near}比{far}更靠近赤道，纬度上相差{latDiff}度，两地相距约{km}公里。这一差别表现为一年的起伏更平缓：最长与最短的一天之间，昼长在{near}相差{nearSwing}小时，在{far}则相差{farSwing}小时。",
      "两地相距约{km}公里，纬度相差{latDiff}度。这样的差距足以让盛夏正午的太阳在{near}上空升到{nearMaxElev}度，而在{far}上空只有{farMaxElev}度；全年昼长的摆幅也是前者{nearSwing}小时，后者{farSwing}小时。",
    ],
  },
  ko: {
    oppositeHemisphere: [
      "{a}, {b} 두 곳은 서로 반대 반구에 있고, 거리는 약 {km} km입니다. 한쪽이 한여름일 때 다른 쪽은 한겨울이므로, 아래 표는 한 해의 정반대 절반끼리 견주는 셈입니다.",
      "반구가 서로 반대이고 거리는 대략 {km} km입니다. 계절이 {a}, {b} 양쪽에서 서로 엇갈려 흐르기 때문에, 한쪽이 한 해에서 가장 따뜻한 달에 있을 때 다른 쪽은 가장 추운 달에 있게 됩니다.",
    ],
    sameLatitude: [
      "{a}, {b} 두 곳의 위도 차는 {latDiff}도 이내이고, 거리는 약 {km} km입니다. 태양은 두 곳 위에서 똑같이 움직이므로, 아래에서 갈리는 것은 기하학이 아니라 기단과 해발고도, 바다에서 옵니다.",
      "{a}, {b} 두 지점을 가르는 위도는 {latDiff}도뿐이고, 그 사이 거리는 약 {km} km입니다. 두 곳의 낮 길이는 한 해 내내 같습니다. 아래에서 달라지는 것은 모두 천문이 아니라 날씨에서 비롯됩니다.",
    ],
    latitudeGap: [
      "{near} 쪽이 {far}보다 위도로 {latDiff}도만큼 적도에 가깝고, 두 곳은 약 {km} km 떨어져 있습니다. 그 차이는 한 해의 진폭이 더 작다는 형태로 나타납니다. 가장 긴 날과 가장 짧은 날 사이에서 낮 길이가 움직이는 폭이 {near}에서는 {nearSwing}시간, {far}에서는 {farSwing}시간입니다.",
      "두 곳은 약 {km} km, 위도로는 {latDiff}도 떨어져 있습니다. 그 정도 차이면 한여름 정오의 태양이 {near} 상공에서는 {nearMaxElev}도까지 오르지만 {far} 상공에서는 {farMaxElev}도에 그치고, 한 해 낮 길이의 진폭도 전자가 {nearSwing}시간, 후자가 {farSwing}시간으로 갈립니다.",
    ],
  },
};
