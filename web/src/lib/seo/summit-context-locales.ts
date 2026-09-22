// Native copy for the per-summit evergreen paragraph — see summit-context.ts.
//
// Placeholders:
//   {name}         the summit's localized name
//   {summitM}      summit elevation in metres, already formatted, e.g. "4.478"
//   {valleyM}      representative valley / trailhead elevation in metres
//   {relief}       summitM − valleyM, in metres
//   {lapse}        that relief converted to °C by the standard lapse rate, one decimal
//   {prominenceM}  topographic prominence in metres
//   {range}        the range or massif, in English (the dataset's own field)
//   {country}      the localized country name
//   {lat}          the latitude, formatted for the language
//   {maxDay} {minDay}  longest and shortest day, in hours, one decimal
import type { PageLang } from "./i18n-seo";
import type { SummitContextDict } from "./summit-context";

export const SUMMIT_CONTEXT_DATA: Partial<Record<PageLang, SummitContextDict>> = {
  en: {
    relief: [
      "{name} tops out at {summitM} m, {relief} m above the valley floor at {valleyM} m. At the standard lapse rate that gap alone is worth about {lapse} °C between trailhead and summit, before any wind is counted.",
      "From {valleyM} m in the valley to {summitM} m at the top, {name} spans {relief} m of vertical — roughly {lapse} °C of cooling on the way up, which is the number that decides what goes in the pack.",
    ],
    prominence: [
      "{name} carries {prominenceM} m of prominence: that is how far it rises above the highest col linking it to anything taller in the {range}, and it is what separates a summit from a shoulder.",
      "At {summitM} m with {prominenceM} m of prominence, {name} stands clear of its neighbours in the {range} rather than sitting on the flank of a bigger peak.",
    ],
    daylight: [
      "{name} reaches {summitM} m at {lat}, where midsummer gives {maxDay} hours of daylight and midwinter {minDay} — the window any ascent has to fit inside.",
      "At {lat}, the day on {name} runs from {minDay} hours at midwinter to {maxDay} at midsummer; the summit itself stands at {summitM} m.",
    ],
    nationalPeak: "It is also the highest point in {country}.",
  },
  de: {
    relief: [
      "{name} gipfelt auf {summitM} m, {relief} m über dem Talgrund auf {valleyM} m. Bei der normalen Temperaturabnahme mit der Höhe macht allein dieser Höhenunterschied rund {lapse} °C zwischen Ausgangspunkt und Gipfel aus – noch bevor der Wind mitgerechnet ist.",
      "Von {valleyM} m im Tal bis {summitM} m am Gipfel: {name} bringt es auf {relief} m Höhenunterschied – auf dem Weg nach oben rund {lapse} °C Abkühlung, und genau diese Zahl entscheidet, was in den Rucksack kommt.",
    ],
    prominence: [
      "{name} kommt auf {prominenceM} m Schartenhöhe: So hoch ragt der Gipfel über die höchste Scharte hinaus, die ihn mit einem höheren Berg im Gebirge {range} verbindet – und genau das trennt einen eigenständigen Gipfel von einer bloßen Schulter.",
      "Mit {summitM} m Höhe und {prominenceM} m Schartenhöhe steht {name} frei zwischen den Nachbarn im Gebirge {range} und sitzt nicht bloß an der Flanke eines größeren Berges.",
    ],
    daylight: [
      "{name} erreicht {summitM} m bei {lat}, wo der Hochsommer {maxDay} Stunden Tageslicht bringt und der Hochwinter {minDay} – das Fenster, in das jede Besteigung passen muss.",
      "Bei {lat} reicht der Tag von {minDay} Stunden zur Wintersonnenwende bis {maxDay} Stunden zur Sommersonnenwende; {name} selbst ist {summitM} m hoch.",
    ],
    nationalPeak: "Zugleich ist dies der höchste Punkt in {country}.",
  },
  nl: {
    relief: [
      "{name} is {summitM} m hoog, {relief} m boven de dalbodem op {valleyM} m. Bij de standaardgradiënt van de temperatuur is dat hoogteverschil alleen al goed voor zo'n {lapse} °C tussen startpunt en top, nog zonder de wind mee te rekenen.",
      "Van {valleyM} m in het dal tot {summitM} m op de top overbrugt {name} {relief} m hoogteverschil – onderweg naar boven zo'n {lapse} °C afkoeling, en dat is het getal dat bepaalt wat er in de rugzak gaat.",
    ],
    prominence: [
      "{name} heeft {prominenceM} m prominentie: zo hoog rijst de top uit boven het hoogste zadel dat hem verbindt met iets hogers in de bergketen {range} – en dat is wat een zelfstandige top onderscheidt van een schouder.",
      "Met {summitM} m hoogte en {prominenceM} m prominentie staat {name} vrij tussen zijn buren in de bergketen {range}, in plaats van op de flank van een grotere berg te zitten.",
    ],
    daylight: [
      "{name} reikt tot {summitM} m op {lat}, waar het midden in de zomer {maxDay} uur licht is en midden in de winter {minDay} uur – het venster waarin elke beklimming moet passen.",
      "Op {lat} loopt de dag van {minDay} uur midden in de winter tot {maxDay} uur midden in de zomer; de top van {name} zelf ligt op {summitM} m.",
    ],
    nationalPeak: "Het is tegelijk het hoogste punt van {country}.",
  },
  sv: {
    relief: [
      "{name} når {summitM} m, {relief} m över dalbottnen på {valleyM} m. Med normal temperaturgradient betyder enbart den höjdskillnaden omkring {lapse} °C mellan startpunkten och toppen, innan vinden ens är inräknad.",
      "Från {valleyM} m i dalen till {summitM} m på toppen spänner {name} över {relief} m i höjdled – ungefär {lapse} °C avkylning på vägen upp, och det är siffran som avgör vad som åker ner i packningen.",
    ],
    prominence: [
      "{name} har {prominenceM} m primärfaktor: så högt reser sig toppen över den högsta passhöjd som förbinder den med något högre i bergskedjan {range} – och det är det som skiljer en egen topp från en skuldra.",
      "Med {summitM} m höjd och {prominenceM} m primärfaktor står {name} fritt bland sina grannar i bergskedjan {range} i stället för att sitta på flanken av ett större berg.",
    ],
    daylight: [
      "{name} når {summitM} m på {lat}, där midsommar ger {maxDay} timmar dagsljus och midvinter {minDay} timmar – fönstret som varje bestigning måste rymmas inom.",
      "På {lat} går dagen på {name} från {minDay} timmar vid midvinter till {maxDay} timmar vid midsommar; själva toppen ligger på {summitM} m.",
    ],
    nationalPeak: "Det är dessutom den högsta punkten i {country}.",
  },
  da: {
    relief: [
      "{name} når {summitM} m, {relief} m over dalbunden i {valleyM} m. Ved det normale temperaturfald med højden svarer den forskel alene til omkring {lapse} °C mellem startpunktet og toppen, før vinden overhovedet er regnet med.",
      "Fra {valleyM} m i dalen til {summitM} m på toppen spænder {name} over {relief} m lodret – cirka {lapse} °C køligere på vejen op, og det er det tal, der afgør, hvad der skal med i rygsækken.",
    ],
    prominence: [
      "{name} har en primærfaktor på {prominenceM} m: så højt rejser toppen sig over det højeste sadelpunkt, der forbinder den med noget højere i {range} – og det er dét, der skiller en selvstændig top fra en skulder.",
      "Med {summitM} m og en primærfaktor på {prominenceM} m står {name} tydeligt fri af sine naboer i {range} frem for at ligge på flanken af en større top.",
    ],
    daylight: [
      "{name} når {summitM} m på {lat}, hvor dagen midt om sommeren giver {maxDay} timers dagslys og midt om vinteren {minDay} – det vindue, enhver bestigning skal ligge inden for.",
      "På {lat} går dagen på {name} fra {minDay} timer midt om vinteren til {maxDay} midt om sommeren; selve toppen når {summitM} m.",
    ],
    nationalPeak: "Det er samtidig det højeste punkt, {country} har.",
  },
  nb: {
    relief: [
      "{name} når {summitM} m, {relief} m over dalbunnen på {valleyM} m. Ved normalt temperaturfall med høyden tilsvarer den forskjellen alene rundt {lapse} °C mellom utgangspunktet og toppen, før vinden i det hele tatt er regnet med.",
      "Fra {valleyM} m i dalen til {summitM} m på toppen har {name} en høydeforskjell på {relief} m – omtrent {lapse} °C kaldere på veien opp, og det er tallet som avgjør hva som blir med i sekken.",
    ],
    prominence: [
      "{name} har en primærfaktor på {prominenceM} m: så høyt reiser toppen seg over det høyeste skaret som knytter den til noe høyere i {range}, og det er dette som skiller en egen topp fra en skulder.",
      "Med {summitM} m og en primærfaktor på {prominenceM} m står {name} tydelig fri av naboene i {range} i stedet for å ligge på flanken av en større topp.",
    ],
    daylight: [
      "{name} når {summitM} m på {lat}, der dagen midtsommers gir {maxDay} timer dagslys og midtvinters {minDay} – vinduet enhver bestigning må få plass innenfor.",
      "På {lat} går dagen på {name} fra {minDay} timer midtvinters til {maxDay} midtsommers; selve toppen ligger på {summitM} m.",
    ],
    nationalPeak: "Det er samtidig det høyeste punktet {country} har.",
  },
  is: {
    relief: [
      "{name} nær {summitM} m hæð, {relief} m yfir dalbotninum í {valleyM} m. Miðað við venjulegt hitafall með hæð svarar sá munur einn og sér til um {lapse} °C á milli upphafs göngunnar og tindsins, áður en vindurinn er talinn með.",
      "Frá {valleyM} m í dalnum upp í {summitM} m á tindinum spannar {name} {relief} m lóðrétt – um {lapse} °C kólnun á leiðinni upp, og það er talan sem ræður því hvað fer í bakpokann.",
    ],
    prominence: [
      "{name} rís {prominenceM} m upp fyrir umhverfi sitt: svo hátt stendur tindurinn yfir hæsta skarðinu sem tengir hann við eitthvað hærra í fjallgarðinum {range}, og það er þetta sem skilur sjálfstæðan tind frá öxl á stærra fjalli.",
      "Með {summitM} m hæð og {prominenceM} m upp fyrir hæsta tengiskarðið stendur {name} upp úr nágrönnum sínum í fjallgarðinum {range} í stað þess að vera öxl á stærra fjalli.",
    ],
    daylight: [
      "{name} nær {summitM} m hæð á {lat}, þar sem dagurinn gefur {maxDay} klukkustundir af dagsbirtu um hásumar og {minDay} um hávetur – tímaglugginn sem hver ganga á tindinn þarf að rúmast í.",
      "Á {lat} sveiflast dagurinn úr {minDay} klukkustundum um hávetur upp í {maxDay} um hásumar, og þar rís {name} í {summitM} m hæð.",
    ],
    nationalPeak: "Þetta er um leið hæsti punkturinn sem {country} á.",
  },
  fi: {
    relief: [
      "Huippu {name} on {summitM} m:n korkeudessa, laaksonpohja jää {valleyM} m:iin – eroa on {relief} m. Vakiolämpötilagradientilla pelkkä tuo ero merkitsee noin {lapse} °C:n lämpötilaeroa lähtöpaikan ja huipun välillä, ennen kuin tuulta on laskettu mukaan.",
      "Laaksossa {valleyM} m, huipulla {summitM} m: {name} nousee {relief} m, ja se tarkoittaa nousulla noin {lapse} °C:n viilenemistä – juuri se luku ratkaisee, mitä reppuun pakataan.",
    ],
    prominence: [
      "{name} kohoaa {prominenceM} m sen korkeimman solan yläpuolelle, joka yhdistää sen johonkin itseään korkeampaan kohtaan vuoristossa {range} – juuri tuo luku on sen prominenssi, ja se erottaa itsenäisen huipun suuremman vuoren olkapäästä.",
      "Korkeutta {summitM} m ja prominenssia {prominenceM} m: {name} erottuu selvästi naapureistaan vuoristossa {range} eikä istu suuremman huipun kyljessä.",
    ],
    daylight: [
      "{name} yltää {summitM} m:n korkeuteen leveysasteella {lat}, jossa keskikesä antaa {maxDay} tuntia päivänvaloa ja keskitalvi {minDay} – se aikaikkuna, johon jokaisen nousun on mahduttava.",
      "Leveysasteella {lat} päivä vuorella {name} venyy keskitalven {minDay} tunnista keskikesän {maxDay} tuntiin; itse huippu on {summitM} m:n korkeudessa.",
    ],
    nationalPeak: "Se on samalla maan {country} korkein kohta.",
  },
  et: {
    relief: [
      "{name} tõuseb {summitM} m kõrgusele, orupõhi jääb {valleyM} m kõrgusele – vahe on {relief} m. Standardse temperatuurigradiendi juures teeb ainuüksi see vahe raja alguse ja tipu vahel umbes {lapse} °C, enne kui tuult on üldse arvesse võetud.",
      "Orus {valleyM} m, tipus {summitM} m: {name} hõlmab {relief} m kõrgusvahet – see teeb tõusul umbes {lapse} °C jahenemist, ja just see number otsustab, mis seljakotti läheb.",
    ],
    prominence: [
      "{name} tõuseb {prominenceM} m kõrgemale sellest kõrgeimast sadulast, mis ühendab teda millegi kõrgemaga mäestikus {range} – see ongi tema suhteline kõrgus, ja just see eristab omaette tippu suurema mäe õlast.",
      "{summitM} m kõrgust ja {prominenceM} m suhtelist kõrgust: {name} seisab mäestikus {range} naabritest selgelt eraldi, mitte suurema tipu küljel.",
    ],
    daylight: [
      "{name} ulatub {summitM} m kõrgusele laiuskraadil {lat}, kus kesksuvi annab {maxDay} tundi päevavalgust ja kesktalv {minDay} – aken, mille sisse peab mahtuma iga tõus.",
      "Laiuskraadil {lat} kestab päev mäel {name} kesktalvel {minDay} ja kesksuvel {maxDay} tundi; tipp ise ulatub {summitM} m kõrgusele.",
    ],
    nationalPeak: "Ühtlasi on see riigi {country} kõrgeim punkt.",
  },
  hu: {
    relief: [
      "{name} {summitM} m-en tetőzik, {relief} m-rel a völgytalp fölött, amely {valleyM} m-en fekszik. A szokásos hőmérsékleti gradienssel számolva már önmagában ez a különbség mintegy {lapse} °C-ot jelent a kiindulópont és a csúcs között, mielőtt bármiféle szelet beszámítanánk.",
      "A völgyben {valleyM} m, a tetőn {summitM} m: {name} {relief} m szintkülönbséget fog át – felfelé nagyjából {lapse} °C-os hűlés, és ez az a szám, amely eldönti, mi kerül a hátizsákba.",
    ],
    prominence: [
      "{name} prominenciája {prominenceM} m: ennyivel emelkedik a legmagasabb nyereg fölé, amely a(z) {range} valamely nálánál magasabb pontjához köti – és éppen ez választja el az önálló csúcsot egy nagyobb hegy vállától.",
      "{summitM} m magasan, {prominenceM} m prominenciával {name} elkülönül a(z) {range} szomszédos csúcsaitól, nem pedig egy nagyobb hegy oldalában ül.",
    ],
    daylight: [
      "{name} a(z) {lat} szélességen {summitM} m-t ér el, ahol a nyár dereka {maxDay} óra világosságot ad, a tél dereka pedig {minDay} órát – ez az az időkeret, amelybe minden feljutásnak bele kell férnie.",
      "{lat} szélességen {name} napja a tél derekán {minDay} órától a nyár derekán {maxDay} óráig tart; maga a csúcs {summitM} m-en áll.",
    ],
    nationalPeak: "Ez egyúttal {country} legmagasabb pontja is.",
  },
  es: {
    relief: [
      "{name} culmina a {summitM} m, {relief} m por encima del fondo del valle, situado a {valleyM} m. Con el gradiente térmico vertical estándar, ese desnivel por sí solo supone unos {lapse} °C entre el inicio del sendero y la cumbre, sin contar todavía el viento.",
      "De los {valleyM} m del valle a los {summitM} m de la cima, {name} abarca {relief} m de desnivel: unos {lapse} °C de enfriamiento en la subida, y esa es la cifra que decide qué va en la mochila.",
    ],
    prominence: [
      "{name} tiene {prominenceM} m de prominencia: esa es su altura sobre el collado más alto que enlaza con cualquier cima más alta en {range}, y es lo que separa una cumbre de un simple hombro.",
      "Con {summitM} m de altitud y {prominenceM} m de prominencia, {name} destaca entre sus vecinos de {range} en lugar de apoyarse en el flanco de una cima mayor.",
    ],
    daylight: [
      "{name} alcanza los {summitM} m en {lat}, donde en pleno verano hay {maxDay} horas de luz y en pleno invierno {minDay}: esa es la ventana en la que tiene que caber cualquier ascensión.",
      "{name} se alza a {summitM} m: allí, en {lat}, el día va de {minDay} horas en pleno invierno a {maxDay} en pleno verano.",
    ],
    nationalPeak: "Es además el punto más alto de {country}.",
  },
  fr: {
    relief: [
      "{name} culmine à {summitM} m, soit {relief} m au-dessus d'un fond de vallée situé à {valleyM} m. Au gradient thermique standard, ce seul dénivelé vaut environ {lapse} °C entre le départ du sentier et le sommet, avant même de compter le vent.",
      "De {valleyM} m dans la vallée à {summitM} m au sommet, {name} déploie {relief} m de dénivelé — soit environ {lapse} °C de refroidissement à la montée, et c'est ce chiffre qui décide de ce que l'on met dans le sac.",
    ],
    prominence: [
      "{name} présente {prominenceM} m de proéminence\u00a0: c'est la hauteur qui sépare ce sommet du col le plus haut menant à un point plus élevé dans {range}, et c'est ce qui distingue un sommet d'une simple épaule.",
      "Avec {summitM} m d'altitude et {prominenceM} m de proéminence, {name} se détache de ses voisins dans {range} au lieu de reposer sur le flanc d'un sommet plus haut.",
    ],
    daylight: [
      "{name} atteint {summitM} m à {lat}, où le cœur de l'été donne {maxDay} heures de jour et le cœur de l'hiver {minDay}\u00a0: c'est la fenêtre dans laquelle toute ascension doit tenir.",
      "{name} s'élève à {summitM} m\u00a0; à {lat}, le jour y varie de {maxDay} heures au plus fort de l'été à {minDay} au cœur de l'hiver.",
    ],
    nationalPeak: "C'est aussi le point culminant de {country}.",
  },
  it: {
    relief: [
      "{name} culmina a {summitM} m, {relief} m sopra il fondovalle che sta a {valleyM} m. Con il gradiente termico standard quel solo dislivello vale circa {lapse} °C tra l'imbocco del sentiero e la vetta, prima ancora di contare il vento.",
      "Dai {valleyM} m del fondovalle ai {summitM} m della cima, {name} copre {relief} m di dislivello — all'incirca {lapse} °C di raffreddamento lungo la salita, ed è questo il numero che decide cosa finisce nello zaino.",
    ],
    prominence: [
      "{name} ha {prominenceM} m di prominenza: è quanto si eleva sopra la sella più alta che porta verso una cima maggiore in {range}, ed è questo a distinguere una vetta da una spalla.",
      "Con {summitM} m di quota e {prominenceM} m di prominenza, {name} si stacca dalle cime vicine della catena {range} invece di appoggiarsi al fianco di una cima più alta.",
    ],
    daylight: [
      "{name} raggiunge {summitM} m a {lat}, dove in piena estate ci sono {maxDay} ore di luce e in pieno inverno {minDay}: è la finestra entro cui deve stare qualsiasi salita.",
      "{name} tocca i {summitM} m e lì, a {lat}, la giornata va da {minDay} ore in pieno inverno a {maxDay} in piena estate.",
    ],
    nationalPeak: "È anche il punto più alto in {country}.",
  },
  pt: {
    relief: [
      "{name} culmina a {summitM} m, {relief} m acima do fundo do vale, que fica a {valleyM} m. Com o gradiente térmico padrão, só esse desnível vale cerca de {lapse} °C entre o início do trilho e o cume, antes sequer de se contar o vento.",
      "Dos {valleyM} m do vale aos {summitM} m do topo, {name} abrange {relief} m de desnível — cerca de {lapse} °C de arrefecimento na subida, e é esse o número que decide o que vai na mochila.",
    ],
    prominence: [
      "{name} tem {prominenceM} m de proeminência: é o desnível acima do colo mais alto que faz a ligação a qualquer cume mais alto da cordilheira {range}, e é isso que separa um cume verdadeiro de um simples ombro.",
      "Com {summitM} m e {prominenceM} m de proeminência, {name} destaca-se dos seus vizinhos na cordilheira {range} em vez de assentar no flanco de um pico maior.",
    ],
    daylight: [
      "{name} atinge {summitM} m em {lat}, onde o pleno verão dá {maxDay} horas de luz e o pleno inverno {minDay} — a janela dentro da qual qualquer subida tem de caber.",
      "Em {lat}, o dia vai de {minDay} horas em pleno inverno a {maxDay} em pleno verão; o cume propriamente dito ({name}) fica a {summitM} m.",
    ],
    nationalPeak: "É também o ponto mais alto do país: {country}.",
  },
  ca: {
    relief: [
      "{name} culmina als {summitM} m, {relief} m per damunt del fons de la vall, que queda als {valleyM} m. Amb el gradient tèrmic estàndard, només aquest desnivell ja val uns {lapse} °C entre l'inici del camí i el cim, abans de comptar-hi cap vent.",
      "Dels {valleyM} m de la vall als {summitM} m del cim, {name} abasta {relief} m de desnivell —uns {lapse} °C de refredament durant la pujada, que és la xifra que decideix què va a la motxilla.",
    ],
    prominence: [
      "{name} té {prominenceM} m de prominència: és el desnivell que hi ha per damunt del coll més alt que l'enllaça amb qualsevol cim més alt a {range}, i és el que separa un cim de debò d'una simple espatlla.",
      "Amb {summitM} m i {prominenceM} m de prominència, {name} es desmarca dels seus veïns de la serralada ({range}) en comptes de recolzar-se al flanc d'un pic més gran.",
    ],
    daylight: [
      "{name} arriba als {summitM} m a {lat}, on en ple estiu hi ha {maxDay} hores de llum i en ple hivern {minDay}: aquesta és la finestra dins la qual ha de cabre qualsevol ascensió.",
      "A {lat}, el dia a {name} va de {minDay} hores en ple hivern a {maxDay} en ple estiu; el cim mateix se situa als {summitM} m.",
    ],
    nationalPeak: "També és el punt més alt del país: {country}.",
  },
  ro: {
    relief: [
      "{name} culminează la {summitM} m, cu {relief} m deasupra fundului văii, care se află la {valleyM} m. La gradientul termic standard, numai această diferență înseamnă circa {lapse} °C între punctul de plecare și vârf, înainte de a mai pune la socoteală vântul.",
      "De la {valleyM} m în vale până la {summitM} m în vârf, {name} adună {relief} m pe verticală — aproximativ {lapse} °C de răcire pe drumul în sus, cifra care decide ce intră în rucsac.",
    ],
    prominence: [
      "{name} are {prominenceM} m de proeminență: atât se ridică deasupra celei mai înalte șei care face legătura cu un vârf mai înalt din {range}, iar aceasta este deosebirea dintre un vârf adevărat și un simplu umăr.",
      "Cu {summitM} m și {prominenceM} m de proeminență, {name} se detașează de vecinii săi din {range}, în loc să stea pe flancul unui pisc mai mare.",
    ],
    daylight: [
      "{name} atinge {summitM} m la {lat}, unde în toiul verii sunt {maxDay} ore de lumină, iar în toiul iernii {minDay} — fereastra în care trebuie să încapă orice ascensiune.",
      "La {lat}, ziua pe {name} merge de la {minDay} ore în toiul iernii până la {maxDay} în toiul verii; vârful însuși se află la {summitM} m.",
    ],
    nationalPeak: "Este totodată cel mai înalt punct din {country}.",
  },
  pl: {
    relief: [
      "{name} sięga {summitM} m, czyli o {relief} m wyżej niż dno doliny na wysokości {valleyM} m. Przy standardowym gradiencie temperatury sama ta różnica wysokości daje około {lapse} °C między początkiem szlaku a szczytem, zanim jeszcze doliczy się wiatr.",
      "{name} ma {relief} m przewyższenia: od {valleyM} m w dolinie po {summitM} m na wierzchołku. To z grubsza {lapse} °C ochłodzenia po drodze w górę – i właśnie ta liczba decyduje, co trafia do plecaka.",
    ],
    prominence: [
      "{name} ma {prominenceM} m wybitności: o tyle wznosi się ponad najwyższą przełęcz łączącą ten szczyt z czymkolwiek wyższym w paśmie {range} – i to właśnie odróżnia samodzielny szczyt od ramienia.",
      "Przy {summitM} m wysokości i {prominenceM} m wybitności {name} wyraźnie odcina się od sąsiadów w paśmie {range}, zamiast leżeć na zboczu większego szczytu.",
    ],
    daylight: [
      "{name} sięga {summitM} m na {lat}, gdzie pełnia lata daje {maxDay} godz. światła, a środek zimy {minDay} – to okno, w którym musi się zmieścić każde wejście.",
      "Na {lat} dzień trwa od {minDay} godz. w środku zimy do {maxDay} w pełni lata; {name} wznosi się przy tym na {summitM} m.",
    ],
    nationalPeak: "Jest to zarazem najwyższy punkt całego kraju ({country}).",
  },
  cs: {
    relief: [
      "{name} dosahuje {summitM} m, tedy o {relief} m výš než dno údolí ve výšce {valleyM} m. Při standardním teplotním gradientu znamená sám tento výškový rozdíl asi {lapse} °C mezi začátkem cesty a vrcholem, ještě než se započítá vítr.",
      "Od {valleyM} m v údolí po {summitM} m na vrcholu má {name} {relief} m převýšení – zhruba {lapse} °C ochlazení cestou nahoru, a právě to je číslo, které rozhoduje o obsahu batohu.",
    ],
    prominence: [
      "{name} má {prominenceM} m prominence: o tolik se zvedá nad nejvyšší sedlo, které tento vrchol spojuje s čímkoli vyšším v pohoří {range} – a právě to odlišuje samostatný vrchol od pouhého ramene.",
      "S výškou {summitM} m a prominencí {prominenceM} m stojí {name} v pohoří {range} zřetelně stranou svých sousedů, a ne na boku většího vrcholu.",
    ],
    daylight: [
      "{name} dosahuje {summitM} m na {lat}, kde den o letním slunovratu trvá {maxDay} hodiny a o zimním {minDay} – okno, do kterého se musí vejít každý výstup.",
      "Na {lat} trvá den od {minDay} hodiny uprostřed zimy do {maxDay} uprostřed léta; {name} přitom stojí ve výšce {summitM} m.",
    ],
    nationalPeak: "Je to zároveň nejvyšší bod celé země ({country}).",
  },
  sk: {
    relief: [
      "{name} dosahuje {summitM} m, teda o {relief} m vyššie ako dno doliny vo výške {valleyM} m. Pri štandardnom teplotnom gradiente znamená samotný tento výškový rozdiel asi {lapse} °C medzi začiatkom trasy a vrcholom, ešte predtým, ako sa započíta vietor.",
      "Od {valleyM} m v doline po {summitM} m na vrchole má {name} {relief} m prevýšenia – zhruba {lapse} °C ochladenia cestou nahor, a práve toto číslo rozhoduje o obsahu batoha.",
    ],
    prominence: [
      "{name} má {prominenceM} m prominencie: o toľko sa dvíha nad najvyššie sedlo, ktoré tento vrchol spája s čímkoľvek vyšším v pohorí {range} – a práve to odlišuje samostatný vrchol od obyčajného ramena.",
      "Pri {summitM} m výšky a {prominenceM} m prominencie stojí {name} v pohorí {range} zreteľne oddelene od svojich susedov, a nie na boku väčšieho vrcholu.",
    ],
    daylight: [
      "{name} dosahuje {summitM} m na {lat}, kde deň uprostred leta trvá {maxDay} h a uprostred zimy {minDay} h – to je časový rámec, do ktorého sa musí zmestiť každý výstup.",
      "Na {lat} trvá deň od {minDay} h uprostred zimy do {maxDay} h uprostred leta; {name} pritom stojí vo výške {summitM} m.",
    ],
    nationalPeak: "Je to zároveň najvyšší bod celej krajiny ({country}).",
  },
  sl: {
    relief: [
      "{name} se dviga do {summitM} m, {relief} m nad dnom doline na {valleyM} m. Že ta razlika po standardnem temperaturnem gradientu pomeni približno {lapse} °C med izhodiščem in vrhom, še preden vštejemo veter.",
      "Od {valleyM} m v dolini do {summitM} m na vrhu meri {name} {relief} m višinske razlike – na vzponu je to približno {lapse} °C ohladitve, in prav ta številka odloča, kaj gre v nahrbtnik.",
    ],
    prominence: [
      "{name} ima {prominenceM} m topografske izrazitosti: toliko se dviga nad najvišjim sedlom, ki vodi k čemurkoli višjemu v gorovju {range}, in prav to loči samostojen vrh od rame.",
      "S {summitM} m višine in {prominenceM} m izrazitosti se {name} jasno loči od sosedov v gorovju {range} in ne stoji na boku večjega vrha.",
    ],
    daylight: [
      "{name} doseže {summitM} m na {lat}, kjer sredi poletja traja dan {maxDay} ure, sredi zime pa {minDay} – okno, v katero se mora umestiti vsak vzpon.",
      "Na {lat}, kjer stoji {name}, se dan giblje od {minDay} ure sredi zime do {maxDay} sredi poletja; sam vrh doseže {summitM} m.",
    ],
    nationalPeak: "Hkrati je to najvišja točka, ki jo ima {country}.",
  },
  hr: {
    relief: [
      "{name} se uzdiže do {summitM} m, {relief} m iznad dna doline na {valleyM} m. Već ta razlika po standardnom vertikalnom temperaturnom gradijentu iznosi oko {lapse} °C između polazišta i vrha, prije nego što se uopće uračuna vjetar.",
      "Od {valleyM} m u dolini do {summitM} m na vrhu, {name} obuhvaća {relief} m visinske razlike – otprilike {lapse} °C hlađenja na usponu, a to je broj koji odlučuje što ide u ruksak.",
    ],
    prominence: [
      "{name} ima {prominenceM} m prominencije: toliko se uzdiže iznad najvišeg prijevoja koji vodi prema nečemu višem u gorju {range}, i upravo to razdvaja samostalan vrh od ramena.",
      "Na {summitM} m, s {prominenceM} m prominencije, {name} se izdvaja među susjedima u gorju {range}, a ne sjedi na boku većeg vrha.",
    ],
    daylight: [
      "{name} doseže {summitM} m na {lat}, gdje usred ljeta svjetla ima {maxDay} sata, a usred zime {minDay} – prozor u koji se svaki uspon mora smjestiti.",
      "Na {lat} dan se kreće od {minDay} sata usred zime do {maxDay} usred ljeta; {name} pritom doseže {summitM} m.",
    ],
    nationalPeak: "Ujedno je i najviša točka zemlje {country}.",
  },
  bg: {
    relief: [
      "{name} се издига до {summitM} m – {relief} m над дъното на долината, което лежи на {valleyM} m. При стандартния вертикален градиент само тази разлика означава около {lapse} °C между началото на маршрута и върха, преди изобщо да се брои вятърът.",
      "От {valleyM} m в долината до {summitM} m на върха {name} обхваща {relief} m денивелация – около {lapse} °C охлаждане по пътя нагоре, и точно това число решава какво влиза в раницата.",
    ],
    prominence: [
      "{name} има {prominenceM} m относителна височина: толкова се издига над най-високата седловина, която води към нещо по-високо в планинската верига {range}, и точно това отличава самостоятелния връх от рамото на друг връх.",
      "На {summitM} m, с {prominenceM} m относителна височина, {name} се откроява сред съседите си в планинската верига {range}, вместо да седи на рамото на по-голям връх.",
    ],
    daylight: [
      "{name} достига {summitM} m на {lat}, където в разгара на лятото денят дава {maxDay} часа светлина, а в разгара на зимата {minDay} – прозорецът, в който трябва да се побере всяко изкачване.",
      "На {lat} денят на {name} се движи от {minDay} часа в разгара на зимата до {maxDay} часа в разгара на лятото; самият връх стои на {summitM} m.",
    ],
    nationalPeak: "Това е и най-високата точка в държавата {country}.",
  },
  ru: {
    relief: [
      "{name} поднимается до {summitM} m — на {relief} m выше дна долины, лежащего на высоте {valleyM} m. По стандартному вертикальному градиенту температуры один только этот перепад даёт около {lapse} °C разницы между началом маршрута и вершиной, и это ещё без учёта ветра.",
      "{name} тянется от {valleyM} m в долине до {summitM} m на вершине — {relief} m по вертикали: примерно {lapse} °C охлаждения по пути наверх, и именно эта цифра решает, что положить в рюкзак.",
    ],
    prominence: [
      "{name} набирает {prominenceM} m относительной высоты: ровно настолько вершина поднимается над самой высокой седловиной, связывающей её с чем-либо более высоким в горах {range}, — и это отличает самостоятельную вершину от отрога.",
      "Высота {summitM} m, относительная высота {prominenceM} m: {name} стоит особняком среди соседей в горах {range}, а не является выступом на склоне более высокой горы.",
    ],
    daylight: [
      "{name} достигает {summitM} m на {lat}, где разгар лета даёт {maxDay} часа света, а разгар зимы — {minDay} часа: окно, в которое должно уложиться любое восхождение.",
      "На {lat}, где поднимается {name}, день меняется от {minDay} часа в разгар зимы до {maxDay} часа в разгар лета; сама вершина стоит на отметке {summitM} m.",
    ],
    nationalPeak: "К тому же это высшая точка страны — {country}.",
  },
  uk: {
    relief: [
      "{name} підноситься до {summitM} m — на {relief} m вище за дно долини, що лежить на висоті {valleyM} m. За стандартним вертикальним градієнтом температури сам лише цей перепад дає близько {lapse} °C різниці між початком маршруту й вершиною, і це ще без урахування вітру.",
      "{name} тягнеться від {valleyM} m у долині до {summitM} m на вершині — {relief} m по вертикалі: приблизно {lapse} °C охолодження дорогою вгору, і саме це число вирішує, що покласти в рюкзак.",
    ],
    prominence: [
      "{name} набирає {prominenceM} m відносної висоти: рівно настільки вершина підноситься над найвищою сідловиною, що сполучає її з чимось вищим у горах {range}, — і саме це відрізняє самостійну вершину від відрога.",
      "Висота {summitM} m, відносна висота {prominenceM} m: {name} стоїть осібно серед сусідів у горах {range}, а не є виступом на схилі вищої гори.",
    ],
    daylight: [
      "{name} сягає {summitM} m на {lat}, де розпал літа дає {maxDay} години світла, а розпал зими — {minDay} години: вікно, у яке має вкластися будь-яке сходження.",
      "На {lat}, де підноситься {name}, день змінюється від {minDay} години в розпал зими до {maxDay} години в розпал літа; сама вершина стоїть на позначці {summitM} m.",
    ],
    nationalPeak: "До того ж це найвища точка країни — {country}.",
  },
  el: {
    relief: [
      "Το βουνό {name} κορυφώνεται στα {summitM} m, {relief} m πάνω από τον πυθμένα της κοιλάδας στα {valleyM} m. Με την τυπική θερμοβαθμίδα, μόνο αυτή η διαφορά μεταφράζεται σε περίπου {lapse} °C ανάμεσα στην αφετηρία της διαδρομής και την κορυφή, πριν μπει καν στον λογαριασμό ο άνεμος.",
      "Από τα {valleyM} m στην κοιλάδα ως τα {summitM} m στην κορυφή, το βουνό {name} καλύπτει {relief} m υψομετρικής διαφοράς — περίπου {lapse} °C ψύξης στην ανάβαση, και αυτός είναι ο αριθμός που κρίνει τι μπαίνει στο σακίδιο.",
    ],
    prominence: [
      "Το βουνό {name} έχει {prominenceM} m τοπογραφικής εξοχής: τόσο υψώνεται πάνω από τον ψηλότερο αυχένα που το συνδέει με οτιδήποτε ψηλότερο στην οροσειρά {range}, και αυτό ακριβώς ξεχωρίζει μια κορυφή από έναν ώμο.",
      "Στα {summitM} m και με {prominenceM} m τοπογραφικής εξοχής, το βουνό {name} στέκει καθαρά πάνω από τους γείτονές του στην οροσειρά {range}, αντί να κάθεται στο πλευρό μιας μεγαλύτερης κορυφής.",
    ],
    daylight: [
      "Το βουνό {name} φτάνει τα {summitM} m στις {lat}, όπου το κατακαλόκαιρο δίνει {maxDay} ώρες φωτός και η καρδιά του χειμώνα {minDay} — το παράθυρο μέσα στο οποίο πρέπει να χωρέσει κάθε ανάβαση.",
      "Στις {lat}, η μέρα στο βουνό {name} πηγαίνει από {minDay} ώρες στην καρδιά του χειμώνα ως {maxDay} ώρες στο κατακαλόκαιρο· η ίδια η κορυφή στέκεται στα {summitM} m.",
    ],
    nationalPeak: "Είναι επίσης το ψηλότερο σημείο της χώρας {country}.",
  },
  lv: {
    relief: [
      "{name} sasniedz {summitM} m un paceļas {relief} m virs ielejas dibena, kas ir {valleyM} m augstumā. Ar standarta temperatūras gradientu jau šī starpība vien nozīmē aptuveni {lapse} °C starp takas sākumu un virsotni, vēl nerēķinot vēju.",
      "No {valleyM} m ielejā līdz {summitM} m virsotnē {name} aptver {relief} m augstuma starpību – kāpjot augšā, tā nozīmē aptuveni {lapse} °C atdzišanu, un tieši šis skaitlis izšķir, kas nonāk mugursomā.",
    ],
    prominence: [
      "{name} paceļas par {prominenceM} m virs augstākajiem segliem, kas šo virsotni savieno ar kaut ko augstāku kalnu grēdā {range}: tāds ir tās relatīvais augstums, un tieši tas atšķir virsotni no pleca.",
      "Ar {summitM} m augstumu un {prominenceM} m relatīvo augstumu {name} stāv savrup no kaimiņiem kalnu grēdā {range}, nevis piekļaujas kādas lielākas virsotnes sānam.",
    ],
    daylight: [
      "{name} sasniedz {summitM} m uz {lat}, kur vasaras vidus dod {maxDay} stundas gaismas un ziemas vidus {minDay} – logs, kurā jāiekļaujas ikvienam kāpienam.",
      "Uz {lat}, kur atrodas {name}, diena sniedzas no {minDay} stundām ziemas vidū līdz {maxDay} vasaras vidū; pati virsotne ir {summitM} m augstumā.",
    ],
    nationalPeak: "Tas ir arī augstākais punkts valstī {country}.",
  },
  lt: {
    relief: [
      "{name} kyla iki {summitM} m – {relief} m virš slėnio dugno, kuris yra {valleyM} m aukštyje. Esant standartiniam temperatūros gradientui, vien šis aukščio skirtumas reiškia maždaug {lapse} °C tarp tako pradžios ir viršūnės, dar neįskaičius vėjo.",
      "Nuo {valleyM} m slėnyje iki {summitM} m viršūnėje {name} apima {relief} m vertikalų skirtumą – kylant tai reiškia maždaug {lapse} °C atvėsimą, ir būtent šis skaičius nulemia, kas keliauja į kuprinę.",
    ],
    prominence: [
      "{name} pakyla {prominenceM} m virš aukščiausio balno, jungiančio šią viršūnę su kuo nors aukštesniu kalnyne {range}: toks yra jos santykinis aukštis, ir būtent jis skiria viršūnę nuo peties.",
      "{summitM} m aukščio ir {prominenceM} m santykinio aukščio {name} stovi atskirai nuo kaimynų kalnyne {range}, o ne glaudžiasi prie didesnės viršukalnės šono.",
    ],
    daylight: [
      "{name} pakyla iki {summitM} m ties {lat}, kur vidurvasaris duoda {maxDay} valandos šviesos, o viduržiemis {minDay} – langas, į kurį turi tilpti bet koks kopimas.",
      "Ties {lat}, kur stūkso {name}, diena trunka nuo {minDay} valandos viduržiemį iki {maxDay} vidurvasarį; pati viršūnė yra {summitM} m aukštyje.",
    ],
    nationalPeak: "Tai kartu ir aukščiausias taškas šalyje {country}.",
  },
  tr: {
    relief: [
      "{name} {summitM} m ile doruğa ulaşır; bu, {valleyM} m'deki vadi tabanının {relief} m üzerindedir. Standart sıcaklık düşüş oranıyla yalnızca bu fark bile patika başı ile zirve arasında yaklaşık {lapse} °C eder, rüzgâr daha hesaba katılmadan.",
      "Vadideki {valleyM} m'den tepedeki {summitM} m'ye, {name} {relief} m'lik bir dikey aralığı kapsar – yukarı çıkarken bu, yaklaşık {lapse} °C'lik bir soğuma demektir ve çantaya ne konacağına karar veren sayı da budur.",
    ],
    prominence: [
      "{name} {prominenceM} m'lik bir topografik belirginlik taşır: bu, onu {range} sıradağlarında kendisinden daha yüksek herhangi bir noktaya bağlayan en yüksek boyunun ne kadar üzerine çıktığıdır ve bir zirveyi bir omuzdan ayıran da budur.",
      "{summitM} m yüksekliği ve {prominenceM} m belirginliğiyle {name}, daha büyük bir zirvenin yamacında oturmak yerine {range} sıradağlarındaki komşularından ayrı durur.",
    ],
    daylight: [
      "{name} {lat} enleminde {summitM} m'ye ulaşır; yaz ortası {maxDay} saat, kış ortası {minDay} saat gün ışığı verir – her tırmanışın içine sığması gereken pencere budur.",
      "{lat} enleminde {name} üzerinde gün, kış ortasındaki {minDay} saatten yaz ortasındaki {maxDay} saate uzanır; zirvenin kendisi {summitM} m'dedir.",
    ],
    nationalPeak: "Aynı zamanda {country} ülkesinin en yüksek noktasıdır.",
  },
  ar: {
    relief: [
      "تبلغ قمة {name} ارتفاع {summitM} متر، أي {relief} متر فوق قاع الوادي عند {valleyM} متر. وبمعدل الانحدار الحراري القياسي، يساوي هذا الفارق وحده نحو {lapse} درجة مئوية بين بداية المسار والقمة، قبل حساب أي رياح.",
      "من {valleyM} متر في الوادي إلى {summitM} متر في القمة، يمتدّ {name} على {relief} متر من الفارق الرأسي — أي انخفاض بنحو {lapse} درجة مئوية في طريق الصعود، وهو الرقم الذي يقرّر ما يوضع في حقيبة الظهر.",
    ],
    prominence: [
      "يحمل {name} بروزًا يبلغ {prominenceM} متر: أي مقدار ارتفاعه فوق أعلى سرج يربطه بأي أرض أعلى منه {rangePhrase}، وهو ما يفصل قمةً عن كتف.",
      "بارتفاع {summitM} متر وبروز {prominenceM} متر، ينهض {name} مستقلًا عن جيرانه {rangePhrase} بدلًا من أن يقبع على سفح قمة أكبر.",
    ],
    daylight: [
      "يبلغ {name} ارتفاع {summitM} متر عند خط عرض {lat}، حيث يمنح أوج الصيف {maxDay} ساعة من ضوء النهار وأوج الشتاء {minDay} ساعة — وهي النافذة التي على أي صعود أن يتمّ داخلها.",
      "عند خط عرض {lat}، يمتدّ النهار فوق {name} من {minDay} ساعة في أوج الشتاء إلى {maxDay} ساعة في أوج الصيف؛ أما القمة نفسها فتقف على ارتفاع {summitM} متر.",
    ],
    nationalPeak: "وهو أيضًا أعلى نقطة في {country}.",
  },
  fa: {
    relief: [
      "{name} تا {summitM} متر بالا می‌رود، یعنی {relief} متر بالاتر از کف دره که در ارتفاع {valleyM} متر قرار دارد. با نرخ استاندارد کاهش دما، همین اختلاف به‌تنهایی معادل حدود {lapse} درجهٔ سلسیوس میان سرِ مسیر و قله است، پیش از آنکه بادی به حساب بیاید.",
      "از {valleyM} متر در دره تا {summitM} متر در قله، {name} در مجموع {relief} متر اختلاف ارتفاع دارد — یعنی حدود {lapse} درجهٔ سلسیوس سردشدن در راه بالا، و همین عدد است که تعیین می‌کند چه چیزی راهی کوله‌پشتی می‌شود.",
    ],
    prominence: [
      "برجستگی {name} برابر {prominenceM} متر است: یعنی همین اندازه بالاتر از بلندترین گردنه‌ای می‌ایستد که آن را به هر بلندی بزرگ‌تری {rangePhrase} پیوند می‌دهد، و همین است که قله را از شانه جدا می‌کند.",
      "{name} با {summitM} متر ارتفاع و {prominenceM} متر برجستگی، جدا از همسایگانش {rangePhrase} می‌ایستد، نه بر دامنهٔ قله‌ای بزرگ‌تر.",
    ],
    daylight: [
      "{name} در عرض {lat} به {summitM} متر می‌رسد، جایی که اوج تابستان {maxDay} ساعت روشنایی می‌دهد و اوج زمستان {minDay} ساعت — پنجره‌ای که هر صعودی باید درون آن بگنجد.",
      "در {lat}، طول روز بر فراز {name} از {minDay} ساعت در اوج زمستان تا {maxDay} ساعت در اوج تابستان کش می‌آید؛ خودِ قله در ارتفاع {summitM} متر ایستاده است.",
    ],
    nationalPeak: "این قله بلندترین نقطهٔ {country} نیز هست.",
  },
  vi: {
    relief: [
      "{name} cao {summitM} m, tức {relief} m trên đáy thung lũng ở {valleyM} m. Theo suất giảm nhiệt tiêu chuẩn, riêng khoảng chênh đó đã tương đương khoảng {lapse} °C giữa điểm xuất phát và đỉnh, chưa tính đến gió.",
      "Từ {valleyM} m dưới thung lũng lên {summitM} m trên đỉnh, {name} trải ra {relief} m chênh cao — tương đương khoảng {lapse} °C hạ nhiệt trên đường lên, và đó chính là con số quyết định thứ gì được nhét vào ba lô.",
    ],
    prominence: [
      "{name} có độ cao tương đối {prominenceM} m: đó là mức nó vươn lên trên yên ngựa cao nhất nối nó với bất cứ đỉnh nào cao hơn trong dãy {range}, và cũng chính là thứ tách một đỉnh núi khỏi một vai núi.",
      "Cao {summitM} m với độ cao tương đối {prominenceM} m, {name} đứng tách hẳn khỏi các đỉnh lân cận trong dãy {range} chứ không nằm trên sườn của một đỉnh lớn hơn.",
    ],
    daylight: [
      "{name} vươn tới {summitM} m ở vĩ độ {lat}, nơi giữa mùa hè cho {maxDay} giờ ban ngày, còn giữa mùa đông {minDay} giờ — khung giờ mà mọi cuộc leo đều phải lọt vào.",
      "Ở vĩ độ {lat}, độ dài ngày trên {name} chạy từ {minDay} giờ giữa mùa đông đến {maxDay} giờ giữa mùa hè; bản thân đỉnh núi nằm ở {summitM} m.",
    ],
    nationalPeak: "Đây cũng là điểm cao nhất của {country}.",
  },
  ja: {
    relief: [
      "{name}は{summitM} mで頂に達し、標高{valleyM} mの谷底より{relief} m高くそびえます。標準的な気温減率では、この高度差だけで登山口と山頂のあいだにおよそ{lapse} °Cの開きが生まれます。ここに風はまだ入っていません。",
      "谷の{valleyM} mから頂の{summitM} mまで、{name}の標高差は{relief} mです。登りのあいだにおよそ{lapse} °C冷えていく計算で、ザックに何を入れるかを決めるのは、この数字です。",
    ],
    prominence: [
      "{name}のプロミネンスは{prominenceM} mです。{range}の中でこれより高い山へつながる最も高い鞍部から、どれだけ高く立ち上がっているかを示す数字であり、独立した頂と大きな山の肩とを分けるのが、まさにこの数字です。",
      "標高{summitM} m、プロミネンス{prominenceM} mの{name}は、より大きな山の側面に乗っているのではなく、{range}の隣り合う峰々から離れて立っています。",
    ],
    daylight: [
      "{name}は{lat}で{summitM} mに達します。真夏の昼間は{maxDay}時間、真冬は{minDay}時間で、どの登山もこの窓の中に収める必要があります。",
      "{lat}にある{name}の一日は、真冬の{minDay}時間から真夏の{maxDay}時間まで動きます。頂そのものは{summitM} mです。",
    ],
    nationalPeak: "ここは{country}の最高地点でもあります。",
  },
  zh: {
    relief: [
      "{name}的峰顶在{summitM} m，比海拔{valleyM} m的谷底高出{relief} m。按标准气温直减率，仅这段高差就意味着登山口与峰顶之间约{lapse} °C的温差，风还没有算进去。",
      "从谷底的{valleyM} m到峰顶的{summitM} m，{name}跨越{relief} m的垂直落差——上行途中大约要降温{lapse} °C，而决定背包里装什么的正是这个数字。",
    ],
    prominence: [
      "{name}的地形突起度为{prominenceM} m：在所属山脉（{range}）中，把它与任何更高山峰相连的最高鞍部之上，它就升起这么多——独立山峰与山肩的分界正在于此。",
      "以{summitM} m的海拔和{prominenceM} m的地形突起度，{name}在所属山脉（{range}）中独立于邻峰，而不是倚在某座更大山峰的侧翼上。",
    ],
    daylight: [
      "{name}在{lat}升至{summitM} m，此处盛夏有{maxDay}小时白昼，隆冬则为{minDay}小时——任何一次登顶都必须安排在这个窗口之内。",
      "在{lat}，{name}的白昼从隆冬的{minDay}小时到盛夏的{maxDay}小时不等；峰顶本身位于{summitM} m。",
    ],
    nationalPeak: "它同时也是{country}的最高点。",
  },
  ko: {
    relief: [
      "{name}의 정상은 해발 {summitM} m이며, 해발 {valleyM} m인 골짜기 바닥보다 {relief} m 높습니다. 표준 기온감률로 따지면 이 고도차만으로도 들머리와 정상 사이에 약 {lapse} °C의 차이가 벌어집니다. 바람은 아직 셈에 넣지 않았습니다.",
      "골짜기의 {valleyM} m에서 정상의 {summitM} m까지, {name}의 수직 고도차는 {relief} m입니다. 올라가는 동안 대략 {lapse} °C가 떨어진다는 뜻이며, 배낭에 무엇을 넣을지 정하는 것이 바로 이 숫자입니다.",
    ],
    prominence: [
      "{name}의 상대고도는 {prominenceM} m입니다. {range}에서 자신보다 높은 곳으로 이어지는 가장 높은 안부에서 얼마나 솟아올랐는지를 나타내는 값이며, 하나의 봉우리와 큰 산의 어깨를 갈라놓는 것이 바로 이 값입니다.",
      "{name}: 해발 {summitM} m, 상대고도 {prominenceM} m. 더 큰 봉우리의 옆구리에 얹혀 있는 것이 아니라 {range}의 이웃 봉우리들과 뚜렷이 떨어져 서 있습니다.",
    ],
    daylight: [
      "{lat}에 자리한 {name}의 정상은 해발 {summitM} m입니다. 이곳의 낮은 한여름에 {maxDay}시간, 한겨울에 {minDay}시간이며, 어떤 등반이든 그 시간 안에 마쳐야 합니다.",
      "{lat}에서 {name}의 하루는 한겨울 {minDay}시간부터 한여름 {maxDay}시간까지 걸쳐 있습니다. 정상 자체는 {summitM} m에 있습니다.",
    ],
    nationalPeak: "이곳은 {country}의 최고점이기도 합니다.",
  },
};
