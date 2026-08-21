// Native copy for the sun-geometry paragraph on /uv-index and /solar-weather — see
// city-vertical-context.ts for what it is for and why it is built from latitude.
//
// Three variants per view per language. Placeholders:
//   {city}  {lat}  {maxElev}  {eqElev}  {maxDay}  {minDay}  {solsticeMonth}
// Every variant deliberately avoids the WINTER midday elevation: inside the polar circles that
// value is negative, and no wording of "the sun reaches −3°" reads as anything but a bug.
import type { PageLang } from "./i18n-seo";
import type { VerticalContextDict } from "./city-vertical-context";

export const VERTICAL_CONTEXT_DATA: Partial<Record<PageLang, VerticalContextDict>> = {
  en: {
    uv: [
      "{city} lies at {lat}. The midday sun climbs to {maxElev}° above the horizon at the {solsticeMonth} solstice and stands {eqElev}° high at the equinox — it is sun angle, not air temperature, that sets how high the UV index can go.",
      "How high UV can get here follows from geometry: at {lat} the sun reaches {maxElev}° at its highest and {eqElev}° at the equinoxes, and the longest day runs {maxDay} hours.",
      "At its highest the sun stands {maxElev}° over {city}, around the {solsticeMonth} solstice, when daylight lasts {maxDay} hours — that angle is the ceiling on the UV index here.",
    ],
    solar: [
      "A rooftop array in {city} works with {maxDay} hours of daylight at midsummer and {minDay} at midwinter, under a midday sun that reaches {maxElev}°.",
      "The geometry behind these yield figures: at {lat} the sun peaks at {maxElev}°, and the day swings between {maxDay} and {minDay} hours across the year.",
      "Panel output in {city} tracks the sun's angle — up to {maxElev}° at the {solsticeMonth} solstice, {eqElev}° at the equinox — across a daylight span of {minDay} to {maxDay} hours.",
    ],
    wind: [
      "{city} sits at {lat}, and the wind system it actually works in is {belt} — the background a turbine here operates against, whatever a single day's forecast shows.",
      "At {lat} the prevailing circulation is {belt}; the hub-height figures above vary around that background rather than around a random one.",
      "Over {city} the governing wind regime is {belt}, which is what its latitude puts it in — seasonal shifts move the boundary, not the character.",
    ],
    belts: ["the equatorial calm belt", "the trade-wind belt", "the mid-latitude westerly belt", "the polar easterly belt"],
    farming: [
      "Photoperiod is the other half of a growing season: at {lat}, {city} gets {maxDay} hours of daylight at the {solsticeMonth} solstice and {minDay} at the opposite end of the year.",
      "{city} lies at {lat}, where day length runs from {minDay} to {maxDay} hours across the year — the light budget a crop has to work with, whatever the soil does.",
      "Daylight in {city} swings between {maxDay} hours at midsummer and {minDay} at midwinter, and that swing decides which long-day and short-day crops can flower here at all.",
    ],
  },
  de: {
    uv: [
      "{city} liegt bei {lat}. Zur Sonnenwende im {solsticeMonth} steigt die Mittagssonne auf {maxElev}° über den Horizont, zur Tagundnachtgleiche steht sie {eqElev}° hoch — nicht die Lufttemperatur, sondern der Sonnenstand bestimmt, wie hoch der UV-Index klettern kann.",
      "Wie hoch der UV-Index hier reichen kann, ergibt sich aus der Geometrie: Bei {lat} erreicht die Sonne im Höchststand {maxElev}° und zu den Tagundnachtgleichen {eqElev}°, und der längste Tag dauert {maxDay} Stunden.",
      "Im Höchststand steht die Sonne {maxElev}° über {city} — um die Sonnenwende im {solsticeMonth}, wenn der Tag {maxDay} Stunden hell bleibt. Dieser Winkel ist die Obergrenze für den UV-Index hier.",
    ],
    solar: [
      "Eine Dachanlage in {city} arbeitet mit {maxDay} Stunden Tageslicht zur Sommersonnenwende und {minDay} Stunden zur Wintersonnenwende, unter einer Mittagssonne, die bis {maxElev}° steigt.",
      "Die Geometrie hinter diesen Ertragswerten: Bei {lat} kulminiert die Sonne bei {maxElev}°, und die Tageslänge schwankt im Jahresverlauf zwischen {maxDay} und {minDay} Stunden.",
      "Der Ertrag in {city} folgt dem Sonnenstand — bis {maxElev}° zur Sonnenwende im {solsticeMonth}, {eqElev}° zur Tagundnachtgleiche — über eine Tageslichtspanne von {minDay} bis {maxDay} Stunden.",
    ],
    wind: [
      "{city} liegt bei {lat}, und das Windsystem, in dem eine Turbine hier tatsächlich arbeitet, ist {belt} — der Hintergrund, gegen den sie läuft, ganz gleich was die Vorhersage eines einzelnen Tages zeigt.",
      "Bei {lat} ist die vorherrschende Zirkulation {belt}; die Werte auf Nabenhöhe oben schwanken um genau diesen Hintergrund und nicht um einen beliebigen.",
      "Über {city} herrscht {belt}, in die der Breitengrad den Ort stellt — saisonale Verschiebungen bewegen die Grenze, nicht den Charakter.",
    ],
    belts: ["die äquatoriale Kalmenzone", "die Passatwindzone", "die Westwindzone der mittleren Breiten", "die polare Ostwindzone"],
    farming: [
      "Die Tageslänge ist die andere Hälfte einer Vegetationsperiode: Bei {lat} hat {city} zur Sonnenwende im {solsticeMonth} {maxDay} Stunden Tageslicht und am anderen Ende des Jahres {minDay}.",
      "{city} liegt bei {lat}, wo die Tageslänge im Jahresverlauf zwischen {minDay} und {maxDay} Stunden liegt — das Lichtbudget, mit dem eine Kultur auskommen muss, unabhängig vom Boden.",
      "Das Tageslicht in {city} schwankt zwischen {maxDay} Stunden zur Sommersonnenwende und {minDay} Stunden zur Wintersonnenwende; diese Schwankung entscheidet, welche Lang- und Kurztagpflanzen hier überhaupt blühen.",
    ],
  },
  es: {
    uv: [
      "{city} se sitúa en {lat}. En el solsticio de {solsticeMonth} el sol del mediodía se eleva hasta {maxElev}° sobre el horizonte y en el equinoccio queda a {eqElev}°: lo que marca hasta dónde puede subir el índice UV es el ángulo solar, no la temperatura del aire.",
      "Hasta dónde puede llegar el UV aquí se deduce de la geometría: en {lat} el sol alcanza {maxElev}° en su punto más alto y {eqElev}° en los equinoccios, y el día más largo dura {maxDay} horas.",
      "En su punto más alto el sol queda a {maxElev}° sobre {city}, cerca del solsticio de {solsticeMonth}, cuando hay {maxDay} horas de luz: ese ángulo es el techo del índice UV aquí.",
    ],
    solar: [
      "Una instalación en un tejado de {city} cuenta con {maxDay} horas de luz en pleno verano y {minDay} en pleno invierno, bajo un sol de mediodía que llega a {maxElev}°.",
      "La geometría detrás de estas cifras de producción: en {lat} el sol culmina a {maxElev}° y la duración del día oscila entre {maxDay} y {minDay} horas a lo largo del año.",
      "La producción de los paneles en {city} sigue el ángulo solar —hasta {maxElev}° en el solsticio de {solsticeMonth} y {eqElev}° en el equinoccio— con una franja de luz de entre {minDay} y {maxDay} horas.",
    ],
    wind: [
      "{city} se sitúa en {lat}, y el sistema de vientos en el que realmente trabaja una turbina aquí es {belt}: ese es el fondo sobre el que opera, más allá de lo que muestre el pronóstico de un solo día.",
      "En {lat} la circulación dominante es {belt}; las cifras a altura de buje de arriba oscilan en torno a ese fondo y no a uno cualquiera.",
      "Sobre {city} el régimen de viento que manda es {belt}, el que le impone su latitud: los desplazamientos estacionales mueven el límite, no el carácter.",
    ],
    belts: ["la zona de calmas ecuatoriales", "la franja de los vientos alisios", "la franja de los oestes de latitudes medias", "la franja de los estes polares"],
    farming: [
      "El fotoperiodo es la otra mitad de una temporada de cultivo: en {lat}, {city} recibe {maxDay} horas de luz en el solsticio de {solsticeMonth} y {minDay} en el extremo opuesto del año.",
      "{city} está en {lat}, donde la duración del día va de {minDay} a {maxDay} horas a lo largo del año: el presupuesto de luz con el que ha de contar un cultivo, haga lo que haga el suelo.",
      "La luz diurna en {city} oscila entre {maxDay} horas en pleno verano y {minDay} en pleno invierno, y esa oscilación decide qué cultivos de día largo y de día corto pueden llegar a florecer aquí.",
    ],
  },
  fr: {
    uv: [
      "{city} se trouve à {lat}. Au solstice de {solsticeMonth}, le soleil de midi grimpe à {maxElev}° au-dessus de l'horizon et se tient à {eqElev}° à l'équinoxe : c'est l'angle du soleil, et non la température de l'air, qui fixe le plafond de l'indice UV.",
      "Le niveau que l'UV peut atteindre ici découle de la géométrie : à {lat}, le soleil culmine à {maxElev}° et se tient à {eqElev}° aux équinoxes, et le jour le plus long dure {maxDay} heures.",
      "Au plus haut, le soleil se tient à {maxElev}° au-dessus de {city}, autour du solstice de {solsticeMonth}, quand le jour dure {maxDay} heures : cet angle est le plafond de l'indice UV ici.",
    ],
    solar: [
      "Une installation en toiture à {city} dispose de {maxDay} heures de jour au cœur de l'été et de {minDay} au cœur de l'hiver, sous un soleil de midi qui atteint {maxElev}°.",
      "La géométrie derrière ces chiffres de production : à {lat}, le soleil culmine à {maxElev}° et la durée du jour oscille entre {maxDay} et {minDay} heures au fil de l'année.",
      "La production des panneaux à {city} suit l'angle du soleil — jusqu'à {maxElev}° au solstice de {solsticeMonth}, {eqElev}° à l'équinoxe — sur une plage de jour de {minDay} à {maxDay} heures.",
    ],
    wind: [
      "{city} se trouve à {lat}, et le système de vents dans lequel une éolienne travaille réellement ici, c'est {belt} — la toile de fond de son fonctionnement, quoi qu'annonce la prévision d'une seule journée.",
      "À {lat}, la circulation dominante est {belt} ; les valeurs à hauteur de moyeu ci-dessus oscillent autour de ce fond-là, et non d'un fond quelconque.",
      "Au-dessus de {city}, le régime de vent qui commande est {belt}, celui que lui impose sa latitude : les décalages saisonniers déplacent la limite, pas le caractère.",
    ],
    belts: ["la zone des calmes équatoriaux", "la ceinture des alizés", "la ceinture des vents d'ouest des latitudes moyennes", "la ceinture des vents d'est polaires"],
    farming: [
      "La photopériode est l'autre moitié d'une saison de culture : à {lat}, {city} reçoit {maxDay} heures de jour au solstice de {solsticeMonth} et {minDay} à l'autre bout de l'année.",
      "{city} se situe à {lat}, où la durée du jour va de {minDay} à {maxDay} heures au fil de l'année — le budget lumière avec lequel une culture doit composer, quoi que fasse le sol.",
      "La lumière du jour à {city} oscille entre {maxDay} heures au cœur de l'été et {minDay} au cœur de l'hiver, et cette oscillation décide quelles cultures de jour long et de jour court peuvent seulement fleurir ici.",
    ],
  },
  it: {
    uv: [
      "{city} si trova a {lat}. Al solstizio di {solsticeMonth} il sole di mezzogiorno sale a {maxElev}° sull'orizzonte e all'equinozio si ferma a {eqElev}°: a stabilire quanto può salire l'indice UV è l'angolo del sole, non la temperatura dell'aria.",
      "Quanto possa salire l'UV qui discende dalla geometria: a {lat} il sole culmina a {maxElev}° e agli equinozi si ferma a {eqElev}°, e il giorno più lungo dura {maxDay} ore.",
      "Al culmine il sole sta {maxElev}° sopra {city}, intorno al solstizio di {solsticeMonth}, quando la luce dura {maxDay} ore: quell'angolo è il tetto dell'indice UV qui.",
    ],
    solar: [
      "Un impianto sul tetto a {city} lavora con {maxDay} ore di luce in piena estate e {minDay} in pieno inverno, sotto un sole di mezzogiorno che arriva a {maxElev}°.",
      "La geometria dietro questi valori di resa: a {lat} il sole culmina a {maxElev}° e la durata del giorno oscilla tra {maxDay} e {minDay} ore nel corso dell'anno.",
      "La resa dei pannelli a {city} segue l'angolo del sole — fino a {maxElev}° al solstizio di {solsticeMonth}, {eqElev}° all'equinozio — su un arco di luce da {minDay} a {maxDay} ore.",
    ],
    wind: [
      "{city} si trova a {lat}, e il sistema di venti in cui una turbina lavora davvero qui è {belt}: è lo sfondo su cui opera, qualunque cosa mostri la previsione di un singolo giorno.",
      "A {lat} la circolazione dominante è {belt}; i valori all'altezza del mozzo qui sopra oscillano attorno a quello sfondo e non a uno qualsiasi.",
      "Sopra {city} il regime di vento che comanda è {belt}, quello in cui la latitudine la colloca: gli spostamenti stagionali muovono il confine, non il carattere.",
    ],
    belts: ["la fascia delle calme equatoriali", "la fascia degli alisei", "la fascia dei venti occidentali delle medie latitudini", "la fascia dei venti orientali polari"],
    farming: [
      "Il fotoperiodo è l'altra metà di una stagione colturale: a {lat}, {city} riceve {maxDay} ore di luce al solstizio di {solsticeMonth} e {minDay} all'estremo opposto dell'anno.",
      "{city} si trova a {lat}, dove la durata del giorno va da {minDay} a {maxDay} ore nel corso dell'anno: il budget di luce con cui una coltura deve fare i conti, qualunque cosa faccia il suolo.",
      "La luce diurna a {city} oscilla tra {maxDay} ore in piena estate e {minDay} in pieno inverno, e quell'oscillazione decide quali colture a giorno lungo e a giorno corto riescano a fiorire qui.",
    ],
  },
  pt: {
    uv: [
      "{city} situa-se em {lat}. No solstício de {solsticeMonth} o sol do meio-dia sobe até {maxElev}° acima do horizonte e no equinócio fica a {eqElev}°: o que define até onde o índice UV pode subir é o ângulo solar, não a temperatura do ar.",
      "Até onde o UV pode chegar aqui decorre da geometria: em {lat} o sol atinge {maxElev}° no ponto mais alto e {eqElev}° nos equinócios, e o dia mais longo dura {maxDay} horas.",
      "No ponto mais alto o sol fica a {maxElev}° sobre {city}, perto do solstício de {solsticeMonth}, quando há {maxDay} horas de luz: esse ângulo é o teto do índice UV aqui.",
    ],
    solar: [
      "Uma instalação no telhado em {city} conta com {maxDay} horas de luz em pleno verão e {minDay} em pleno inverno, sob um sol de meio-dia que chega a {maxElev}°.",
      "A geometria por trás destes valores de produção: em {lat} o sol culmina a {maxElev}° e a duração do dia oscila entre {maxDay} e {minDay} horas ao longo do ano.",
      "A produção dos painéis em {city} acompanha o ângulo do sol — até {maxElev}° no solstício de {solsticeMonth} e {eqElev}° no equinócio — numa faixa de luz de {minDay} a {maxDay} horas.",
    ],
    wind: [
      "{city} situa-se em {lat}, e o sistema de ventos em que uma turbina aqui trabalha de facto é {belt} — o pano de fundo em que opera, seja o que for que mostre a previsão de um único dia.",
      "Em {lat} a circulação dominante é {belt}; os valores à altura do cubo acima oscilam em torno desse pano de fundo e não de um qualquer.",
      "Sobre {city} o regime de vento que manda é {belt}, aquele em que a latitude a coloca: os deslocamentos sazonais movem o limite, não o carácter.",
    ],
    belts: ["a zona das calmas equatoriais", "a faixa dos ventos alísios", "a faixa dos ventos de oeste das latitudes médias", "a faixa dos ventos de leste polares"],
    farming: [
      "O fotoperíodo é a outra metade de uma época de cultivo: em {lat}, {city} recebe {maxDay} horas de luz no solstício de {solsticeMonth} e {minDay} no extremo oposto do ano.",
      "{city} fica em {lat}, onde a duração do dia vai de {minDay} a {maxDay} horas ao longo do ano — o orçamento de luz com que uma cultura tem de contar, faça o solo o que fizer.",
      "A luz do dia em {city} oscila entre {maxDay} horas em pleno verão e {minDay} em pleno inverno, e essa oscilação decide que culturas de dia longo e de dia curto conseguem sequer florir aqui.",
    ],
  },
  nl: {
    uv: [
      "{city} ligt op {lat}. Bij de zonnewende in {solsticeMonth} klimt de middagzon tot {maxElev}° boven de horizon en bij de equinox staat ze {eqElev}° hoog — het is de zonnestand, niet de luchttemperatuur, die bepaalt hoe hoog de UV-index kan komen.",
      "Hoe hoog de UV hier kan komen volgt uit de geometrie: op {lat} bereikt de zon {maxElev}° op haar hoogst en {eqElev}° bij de equinoxen, en de langste dag duurt {maxDay} uur.",
      "Op haar hoogst staat de zon {maxElev}° boven {city}, rond de zonnewende in {solsticeMonth}, wanneer het {maxDay} uur licht is — die hoek is het plafond van de UV-index hier.",
    ],
    solar: [
      "Een dakinstallatie in {city} werkt met {maxDay} uur daglicht midden in de zomer en {minDay} uur midden in de winter, onder een middagzon die tot {maxElev}° komt.",
      "De geometrie achter deze opbrengstcijfers: op {lat} culmineert de zon op {maxElev}° en schommelt de daglengte in de loop van het jaar tussen {maxDay} en {minDay} uur.",
      "De opbrengst in {city} volgt de zonnestand — tot {maxElev}° bij de zonnewende in {solsticeMonth} en {eqElev}° bij de equinox — over een daglichtbereik van {minDay} tot {maxDay} uur.",
    ],
    wind: [
      "{city} ligt op {lat}, en het windsysteem waarin een turbine hier daadwerkelijk draait is {belt} — de achtergrond waartegen ze werkt, wat de verwachting van één enkele dag ook laat zien.",
      "Op {lat} is de heersende circulatie {belt}; de waarden op ashoogte hierboven schommelen rond precies die achtergrond en niet rond een willekeurige.",
      "Boven {city} is het bepalende windregime {belt}, waar de breedtegraad de plaats in zet: seizoensverschuivingen bewegen de grens, niet het karakter.",
    ],
    belts: ["de equatoriale windstiltegordel", "de passaatwindgordel", "de westenwindgordel van de gematigde breedten", "de polaire oostenwindgordel"],
    farming: [
      "De daglengte is de andere helft van een groeiseizoen: op {lat} krijgt {city} {maxDay} uur daglicht bij de zonnewende in {solsticeMonth} en {minDay} uur aan het andere eind van het jaar.",
      "{city} ligt op {lat}, waar de daglengte in de loop van het jaar van {minDay} tot {maxDay} uur loopt — het lichtbudget waarmee een gewas het moet doen, wat de bodem ook doet.",
      "Het daglicht in {city} schommelt tussen {maxDay} uur midden in de zomer en {minDay} uur midden in de winter, en die schommeling bepaalt welke lange- en kortedaggewassen hier überhaupt bloeien.",
    ],
  },
  sv: {
    uv: [
      "{city} ligger på {lat}. Vid solståndet i {solsticeMonth} klättrar middagssolen till {maxElev}° över horisonten och vid dagjämningen står den {eqElev}° högt — det är solens vinkel, inte lufttemperaturen, som avgör hur högt UV-index kan gå.",
      "Hur högt UV kan nå här följer av geometrin: på {lat} når solen {maxElev}° som högst och {eqElev}° vid dagjämningarna, och den längsta dagen varar {maxDay} timmar.",
      "Som högst står solen {maxElev}° över {city}, kring solståndet i {solsticeMonth}, när dagsljuset räcker {maxDay} timmar — den vinkeln är taket för UV-index här.",
    ],
    solar: [
      "En takanläggning i {city} arbetar med {maxDay} timmar dagsljus vid midsommar och {minDay} vid midvinter, under en middagssol som når {maxElev}°.",
      "Geometrin bakom dessa avkastningssiffror: på {lat} kulminerar solen vid {maxElev}° och dagslängden pendlar mellan {maxDay} och {minDay} timmar över året.",
      "Panelernas utbyte i {city} följer solens vinkel — upp till {maxElev}° vid solståndet i {solsticeMonth}, {eqElev}° vid dagjämningen — över ett dagsljusspann på {minDay} till {maxDay} timmar.",
    ],
    wind: [
      "{city} ligger på {lat}, och vindsystemet som ett verk här faktiskt arbetar i är {belt} — bakgrunden det går mot, vad en enskild dags prognos än visar.",
      "På {lat} är den rådande cirkulationen {belt}; värdena på navhöjd ovan pendlar kring just den bakgrunden och inte kring en godtycklig.",
      "Över {city} är det styrande vindregimen {belt}, den som breddgraden placerar platsen i — säsongsförskjutningar flyttar gränsen, inte karaktären.",
    ],
    belts: ["det ekvatoriala lugnbältet", "passadvindbältet", "västvindbältet på mellanbreddgraderna", "det polara ostvindbältet"],
    farming: [
      "Dagslängden är den andra halvan av en växtsäsong: på {lat} får {city} {maxDay} timmar dagsljus vid solståndet i {solsticeMonth} och {minDay} i andra änden av året.",
      "{city} ligger på {lat}, där dagslängden går från {minDay} till {maxDay} timmar över året — den ljusbudget en gröda har att arbeta med, vad jorden än gör.",
      "Dagsljuset i {city} pendlar mellan {maxDay} timmar vid midsommar och {minDay} vid midvinter, och den pendlingen avgör vilka lång- och kortdagsgrödor som över huvud taget blommar här.",
    ],
  },
  da: {
    uv: [
      "{city} ligger på {lat}. Ved solhvervet i {solsticeMonth} stiger middagssolen til {maxElev}° over horisonten, og ved jævndøgn står den {eqElev}° højt — det er solens vinkel, ikke lufttemperaturen, der afgør, hvor højt UV-indekset kan nå.",
      "Hvor højt UV kan nå her følger af geometrien: på {lat} når solen {maxElev}° højest og {eqElev}° ved jævndøgn, og den længste dag varer {maxDay} timer.",
      "Højest står solen {maxElev}° over {city}, omkring solhvervet i {solsticeMonth}, hvor dagslyset varer {maxDay} timer — den vinkel er loftet for UV-indekset her.",
    ],
    solar: [
      "Et taganlæg i {city} arbejder med {maxDay} timers dagslys midt om sommeren og {minDay} midt om vinteren, under en middagssol, der når {maxElev}°.",
      "Geometrien bag disse udbyttetal: på {lat} kulminerer solen ved {maxElev}°, og daglængden svinger mellem {maxDay} og {minDay} timer over året.",
      "Panelernes udbytte i {city} følger solens vinkel — op til {maxElev}° ved solhvervet i {solsticeMonth} og {eqElev}° ved jævndøgn — over et dagslysspænd på {minDay} til {maxDay} timer.",
    ],
    wind: [
      "{city} ligger på {lat}, og det vindsystem, en mølle her faktisk arbejder i, er {belt} — den baggrund, den kører op imod, uanset hvad en enkelt dags prognose viser.",
      "På {lat} er den fremherskende cirkulation {belt}; værdierne i navhøjde ovenfor svinger omkring netop den baggrund og ikke en tilfældig.",
      "Over {city} er det styrende vindregime {belt}, som breddegraden placerer stedet i — sæsonforskydninger flytter grænsen, ikke karakteren.",
    ],
    belts: ["det ækvatoriale stillebælte", "passatvindbæltet", "vestenvindbæltet på de mellemste breddegrader", "det polare østenvindbælte"],
    farming: [
      "Daglængden er den anden halvdel af en vækstsæson: på {lat} får {city} {maxDay} timers dagslys ved solhvervet i {solsticeMonth} og {minDay} i den anden ende af året.",
      "{city} ligger på {lat}, hvor daglængden går fra {minDay} til {maxDay} timer over året — det lysbudget, en afgrøde skal arbejde med, uanset hvad jorden gør.",
      "Dagslyset i {city} svinger mellem {maxDay} timer midt om sommeren og {minDay} midt om vinteren, og den svingning afgør, hvilke lang- og kortdagsafgrøder der overhovedet blomstrer her.",
    ],
  },
  nb: {
    uv: [
      "{city} ligger på {lat}. Ved solverv i {solsticeMonth} klatrer middagssolen til {maxElev}° over horisonten, og ved jevndøgn står den {eqElev}° høyt — det er solens vinkel, ikke lufttemperaturen, som avgjør hvor høyt UV-indeksen kan gå.",
      "Hvor høyt UV kan nå her følger av geometrien: på {lat} når solen {maxElev}° på det høyeste og {eqElev}° ved jevndøgn, og den lengste dagen varer {maxDay} timer.",
      "På det høyeste står solen {maxElev}° over {city}, rundt solverv i {solsticeMonth}, når dagslyset varer {maxDay} timer — den vinkelen er taket for UV-indeksen her.",
    ],
    solar: [
      "Et takanlegg i {city} arbeider med {maxDay} timer dagslys midtsommers og {minDay} midtvinters, under en middagssol som når {maxElev}°.",
      "Geometrien bak disse produksjonstallene: på {lat} kulminerer solen på {maxElev}°, og daglengden svinger mellom {maxDay} og {minDay} timer gjennom året.",
      "Panelutbyttet i {city} følger solens vinkel — opptil {maxElev}° ved solverv i {solsticeMonth} og {eqElev}° ved jevndøgn — over et dagslysspenn på {minDay} til {maxDay} timer.",
    ],
    wind: [
      "{city} ligger på {lat}, og vindsystemet en turbin her faktisk arbeider i, er {belt} — bakgrunnen den går mot, uansett hva én enkelt dags varsel viser.",
      "På {lat} er den rådende sirkulasjonen {belt}; verdiene i navhøyde over svinger rundt nettopp den bakgrunnen og ikke en tilfeldig.",
      "Over {city} er det styrende vindregimet {belt}, som breddegraden plasserer stedet i — sesongforskyvninger flytter grensen, ikke karakteren.",
    ],
    belts: ["det ekvatoriale stillebeltet", "passatvindbeltet", "vestavindbeltet på midlere breddegrader", "det polare østavindbeltet"],
    farming: [
      "Daglengden er den andre halvdelen av en vekstsesong: på {lat} får {city} {maxDay} timer dagslys ved solverv i {solsticeMonth} og {minDay} i den andre enden av året.",
      "{city} ligger på {lat}, der daglengden går fra {minDay} til {maxDay} timer gjennom året — lysbudsjettet en vekst må klare seg med, uansett hva jorda gjør.",
      "Dagslyset i {city} svinger mellom {maxDay} timer midtsommers og {minDay} midtvinters, og den svingningen avgjør hvilke lang- og kortdagsvekster som i det hele tatt blomstrer her.",
    ],
  },
  is: {
    uv: [
      "{city} er á {lat}. Við sólstöður í {solsticeMonth} rís hádegissólin í {maxElev}° yfir sjóndeildarhring og við jafndægur stendur hún í {eqElev}° — það er sólarhæðin, ekki lofthitinn, sem ræður því hversu hátt UV-stuðullinn kemst.",
      "Hversu hátt UV kemst hér leiðir af rúmfræðinni: á {lat} nær sólin {maxElev}° hæst og {eqElev}° við jafndægur, og lengsti dagurinn er {maxDay} klukkustundir.",
      "Hæst stendur sólin í {maxElev}° yfir {city}, um sólstöður í {solsticeMonth}, þegar birtan endist {maxDay} klukkustundir — sú hæð er þakið á UV-stuðlinum hér.",
    ],
    solar: [
      "Þakkerfi í {city} vinnur með {maxDay} klukkustundum af dagsbirtu um hásumar og {minDay} um hávetur, undir hádegissól sem nær {maxElev}°.",
      "Rúmfræðin að baki þessum framleiðslutölum: á {lat} rís sólin hæst í {maxElev}° og daglengdin sveiflast milli {maxDay} og {minDay} klukkustunda yfir árið.",
      "Framleiðsla sólarsella í {city} fylgir sólarhæðinni — allt að {maxElev}° við sólstöður í {solsticeMonth} og {eqElev}° við jafndægur — yfir birtubil frá {minDay} upp í {maxDay} klukkustundir.",
    ],
    wind: [
      "{city} er á {lat}, og vindakerfið sem hverfill hér vinnur raunverulega í er {belt} — bakgrunnurinn sem hann keyrir á móti, hvað sem spá eins dags sýnir.",
      "Á {lat} er ríkjandi hringrás {belt}; gildin í nafhæð hér að ofan sveiflast um einmitt þann bakgrunn en ekki einhvern tilviljanakenndan.",
      "Yfir {city} ræður vindafarið {belt}, sem breiddargráðan setur staðinn í — árstíðabundnar tilfærslur hreyfa mörkin, ekki eðlið.",
    ],
    belts: ["logndbeltið við miðbaug", "staðvindabeltið", "vestanvindabeltið á miðlægum breiddargráðum", "austanvindabeltið við pólana"],
    farming: [
      "Daglengdin er hinn helmingur vaxtartímans: á {lat} fær {city} {maxDay} klukkustundir af dagsbirtu við sólstöður í {solsticeMonth} og {minDay} á hinum enda ársins.",
      "{city} liggur á {lat}, þar sem daglengdin fer úr {minDay} í {maxDay} klukkustundir yfir árið — ljósforðinn sem nytjaplanta verður að komast af með, hvað sem jarðvegurinn gerir.",
      "Dagsbirtan í {city} sveiflast milli {maxDay} klukkustunda um hásumar og {minDay} um hávetur, og sú sveifla ræður hvaða langdags- og skammdagsplöntur ná yfirleitt að blómstra hér.",
    ],
  },
  fi: {
    uv: [
      "{city} sijaitsee leveysasteella {lat}. Päivänseisauksessa {solsticeMonth} keskipäivän aurinko nousee {maxElev}° horisontin yläpuolelle ja päiväntasauksessa se on {eqElev}° korkeudella — UV-indeksin kattoa määrää auringon kulma, ei ilman lämpötila.",
      "Se, kuinka korkealle UV täällä yltää, seuraa geometriasta: leveysasteella {lat} aurinko nousee korkeimmillaan {maxElev}° ja päiväntasauksissa {eqElev}°, ja pisin päivä kestää {maxDay} tuntia.",
      "Korkeimmillaan aurinko on {maxElev}° kohteen {city} yllä, päivänseisauksen {solsticeMonth} aikoihin, kun valoisaa riittää {maxDay} tuntia — tuo kulma on UV-indeksin yläraja täällä.",
    ],
    solar: [
      "Kattoasennus kohteessa {city} toimii {maxDay} tunnin päivänvalolla keskikesällä ja {minDay} tunnin valolla keskitalvella, keskipäivän auringon yltäessä {maxElev}° korkeuteen.",
      "Näiden tuotto-lukujen taustalla oleva geometria: leveysasteella {lat} aurinko kulminoi {maxElev}° korkeudessa ja päivän pituus vaihtelee vuoden mittaan {maxDay} ja {minDay} tunnin välillä.",
      "Paneelien tuotto kohteessa {city} seuraa auringon kulmaa — jopa {maxElev}° päivänseisauksessa {solsticeMonth} ja {eqElev}° päiväntasauksessa — {minDay}–{maxDay} tunnin valoisan jakson yli.",
    ],
    wind: [
      "{city} sijaitsee leveysasteella {lat}, ja tuulijärjestelmä, jossa turbiini täällä todella toimii, on {belt} — se tausta, jota vasten se käy, näytti yhden päivän ennuste mitä tahansa.",
      "Leveysasteella {lat} vallitseva kiertoliike on {belt}; yllä olevat napakorkeuden arvot vaihtelevat juuri sen taustan ympärillä eivätkä minkä tahansa.",
      "Kohteen {city} yllä hallitseva tuuliolosuhde on {belt}, johon leveysaste paikan asettaa — vuodenaikojen siirtymät liikuttavat rajaa, eivät luonnetta.",
    ],
    belts: ["päiväntasaajan tyvenvyöhyke", "pasaatituulivyöhyke", "keskileveysasteiden länsituulivyöhyke", "napa-alueiden itätuulivyöhyke"],
    farming: [
      "Valojakso on kasvukauden toinen puolisko: leveysasteella {lat} kohde {city} saa {maxDay} tuntia päivänvaloa päivänseisauksessa {solsticeMonth} ja {minDay} tuntia vuoden toisessa päässä.",
      "{city} sijaitsee leveysasteella {lat}, jossa päivän pituus vaihtelee vuoden mittaan {minDay} ja {maxDay} tunnin välillä — se valobudjetti, jolla viljelykasvin on tultava toimeen, teki maaperä mitä tahansa.",
      "Päivänvalo kohteessa {city} vaihtelee {maxDay} tunnin ja {minDay} tunnin välillä keskikesän ja keskitalven välillä, ja juuri se vaihtelu ratkaisee, mitkä pitkän ja lyhyen päivän kasvit täällä ylipäätään kukkivat.",
    ],
  },
  et: {
    uv: [
      "{city} asub laiuskraadil {lat}. Pööripäeval kuus {solsticeMonth} tõuseb keskpäevane päike {maxElev}° kõrgusele horisondi kohal ja pööripäeval on ta {eqElev}° kõrgusel — UV-indeksi lae määrab päikese nurk, mitte õhutemperatuur.",
      "See, kui kõrgele UV siin ulatub, tuleneb geomeetriast: laiuskraadil {lat} tõuseb päike kõrgeimalt {maxElev}° ja pööripäevadel {eqElev}°, ning pikim päev kestab {maxDay} tundi.",
      "Kõrgeimalt seisab päike {maxElev}° linna {city} kohal, kuu {solsticeMonth} pööripäeva paiku, kui valgust jagub {maxDay} tunniks — see nurk on UV-indeksi ülempiir siin.",
    ],
    solar: [
      "Katusepaigaldis linnas {city} töötab kesksuvel {maxDay} tunni ja kesktalvel {minDay} tunni päevavalgusega, keskpäevase päikese all, mis tõuseb {maxElev}° kõrgusele.",
      "Nende toodangunäitajate taga on geomeetria: laiuskraadil {lat} kulmineerub päike {maxElev}° kõrgusel ja päeva pikkus kõigub aasta jooksul {maxDay} ja {minDay} tunni vahel.",
      "Paneelide toodang linnas {city} järgib päikese nurka — kuni {maxElev}° kuu {solsticeMonth} pööripäeval ja {eqElev}° pööripäeval — {minDay} kuni {maxDay} tunni pikkuse valgusaja jooksul.",
    ],
    wind: [
      "{city} asub laiuskraadil {lat} ja tuulesüsteem, milles turbiin siin tegelikult töötab, on {belt} — see taust, mille vastu ta käib, ükskõik mida ühe päeva prognoos näitab.",
      "Laiuskraadil {lat} on valitsev tsirkulatsioon {belt}; ülalolevad rummukõrguse väärtused kõiguvad just selle tausta ümber, mitte suvalise ümber.",
      "Linna {city} kohal on määrav tuulerežiim {belt}, kuhu laiuskraad koha paigutab — hooajalised nihked liigutavad piiri, mitte iseloomu.",
    ],
    belts: ["ekvatoriaalne tuulevaikuse vöönd", "passaattuulte vöönd", "keskmiste laiuskraadide läänetuulte vöönd", "polaaralade idatuulte vöönd"],
    farming: [
      "Fotoperiood on kasvuaja teine pool: laiuskraadil {lat} saab {city} kuu {solsticeMonth} pööripäeval {maxDay} tundi päevavalgust ja aasta teises otsas {minDay} tundi.",
      "{city} asub laiuskraadil {lat}, kus päeva pikkus ulatub aasta jooksul {minDay} tunnist {maxDay} tunnini — valguseelarve, millega põllukultuur peab hakkama saama, ükskõik mida muld teeb.",
      "Päevavalgus linnas {city} kõigub kesksuvise {maxDay} tunni ja kesktalvise {minDay} tunni vahel ning just see kõikumine otsustab, millised pika- ja lühipäevakultuurid siin üldse õitsevad.",
    ],
  },
  pl: {
    uv: [
      "{city} leży na {lat}. W przesileniu w miesiącu {solsticeMonth} południowe słońce wznosi się na {maxElev}° nad horyzont, a w równonoc stoi na {eqElev}° — o tym, jak wysoko sięgnie indeks UV, decyduje kąt padania promieni, nie temperatura powietrza.",
      "To, jak wysoko UV może tu sięgnąć, wynika z geometrii: na {lat} słońce w kulminacji osiąga {maxElev}°, a w równonoce {eqElev}°, i najdłuższy dzień trwa {maxDay} godziny.",
      "W kulminacji słońce stoi {maxElev}° nad miastem {city}, w okolicach przesilenia w miesiącu {solsticeMonth}, gdy dnia jest {maxDay} godziny — ten kąt jest sufitem dla indeksu UV.",
    ],
    solar: [
      "Instalacja dachowa w mieście {city} pracuje przy {maxDay} godzinach światła w pełni lata i {minDay} w pełni zimy, pod południowym słońcem sięgającym {maxElev}°.",
      "Geometria stojąca za tymi wartościami uzysku: na {lat} słońce kulminuje na {maxElev}°, a długość dnia waha się w ciągu roku między {maxDay} a {minDay} godziny.",
      "Uzysk paneli w mieście {city} podąża za kątem słońca — do {maxElev}° w przesileniu w miesiącu {solsticeMonth} i {eqElev}° w równonoc — w zakresie światła od {minDay} do {maxDay} godziny.",
    ],
    wind: [
      "{city} leży na {lat}, a układ wiatrów, w którym turbina naprawdę tu pracuje, to {belt} — tło, na którym działa, cokolwiek pokazuje prognoza jednego dnia.",
      "Na {lat} panującą cyrkulacją jest {belt}; wartości na wysokości piasty powyżej wahają się wokół właśnie tego tła, a nie dowolnego.",
      "Nad miastem {city} rządzącym reżimem wiatrowym jest {belt}, w który wstawia je szerokość geograficzna — przesunięcia sezonowe ruszają granicę, nie charakter.",
    ],
    belts: ["równikowa strefa ciszy", "strefa pasatów", "strefa wiatrów zachodnich średnich szerokości", "strefa wiatrów wschodnich okołobiegunowych"],
    farming: [
      "Fotoperiod to druga połowa sezonu wegetacyjnego: na {lat} miasto {city} ma {maxDay} godziny światła w przesileniu w miesiącu {solsticeMonth} i {minDay} na drugim końcu roku.",
      "{city} leży na {lat}, gdzie długość dnia zmienia się w ciągu roku od {minDay} do {maxDay} godziny — budżet światła, z którym musi sobie poradzić uprawa, cokolwiek robi gleba.",
      "Światło dnia w mieście {city} waha się między {maxDay} godziny w pełni lata a {minDay} w pełni zimy, i to wahanie decyduje, które rośliny dnia długiego i krótkiego w ogóle tu zakwitną.",
    ],
  },
  cs: {
    uv: [
      "{city} leží na {lat}. Při slunovratu v měsíci {solsticeMonth} vystoupá polední slunce {maxElev}° nad obzor a při rovnodennosti stojí {eqElev}° vysoko — o tom, kam až vystoupá UV index, rozhoduje výška slunce, ne teplota vzduchu.",
      "Kam až tu UV může vystoupat, plyne z geometrie: na {lat} dosahuje slunce v kulminaci {maxElev}° a při rovnodennostech {eqElev}°, a nejdelší den trvá {maxDay} hodiny.",
      "V kulminaci stojí slunce {maxElev}° nad městem {city}, kolem slunovratu v měsíci {solsticeMonth}, kdy je světlo {maxDay} hodiny — tento úhel je stropem pro zdejší UV index.",
    ],
    solar: [
      "Střešní instalace ve městě {city} pracuje s {maxDay} hodinami světla v létě a {minDay} hodinami v zimě, pod poledním sluncem, které dosahuje {maxElev}°.",
      "Geometrie za těmito výnosy: na {lat} kulminuje slunce ve výšce {maxElev}° a délka dne se v průběhu roku pohybuje mezi {maxDay} a {minDay} hodinami.",
      "Výnos panelů ve městě {city} sleduje výšku slunce — až {maxElev}° při slunovratu v měsíci {solsticeMonth} a {eqElev}° při rovnodennosti — v rozmezí světla od {minDay} do {maxDay} hodin.",
    ],
    wind: [
      "{city} leží na {lat} a větrný systém, ve kterém tu turbína skutečně pracuje, je {belt} — pozadí, proti němuž běží, ať předpověď jednoho dne ukazuje cokoli.",
      "Na {lat} je převládající cirkulací {belt}; hodnoty ve výšce hlavy rotoru výše kolísají právě kolem tohoto pozadí, ne kolem náhodného.",
      "Nad městem {city} je vládnoucím větrným režimem {belt}, do něhož je zeměpisná šířka staví — sezónní posuny hýbou hranicí, ne charakterem.",
    ],
    belts: ["rovníkové pásmo bezvětří", "pásmo pasátů", "pásmo západních větrů středních šířek", "pásmo polárních východních větrů"],
    farming: [
      "Fotoperioda je druhá polovina vegetační sezóny: na {lat} má {city} při slunovratu v měsíci {solsticeMonth} {maxDay} hodiny světla a na opačném konci roku {minDay}.",
      "{city} leží na {lat}, kde se délka dne během roku pohybuje od {minDay} do {maxDay} hodin — světelný rozpočet, se kterým si plodina musí vystačit, ať půda dělá cokoli.",
      "Denní světlo ve městě {city} kolísá mezi {maxDay} hodinami v létě a {minDay} v zimě, a právě toto kolísání rozhoduje, které dlouhodenní a krátkodenní plodiny tu vůbec vykvetou.",
    ],
  },
  sk: {
    uv: [
      "{city} leží na {lat}. Pri slnovrate v mesiaci {solsticeMonth} vystúpi poludňajšie slnko {maxElev}° nad obzor a pri rovnodennosti stojí {eqElev}° vysoko — o tom, kam až vystúpi UV index, rozhoduje výška slnka, nie teplota vzduchu.",
      "Kam až tu UV môže vystúpiť, vyplýva z geometrie: na {lat} dosahuje slnko v kulminácii {maxElev}° a pri rovnodennostiach {eqElev}°, a najdlhší deň trvá {maxDay} hodiny.",
      "V kulminácii stojí slnko {maxElev}° nad mestom {city}, okolo slnovratu v mesiaci {solsticeMonth}, keď je svetlo {maxDay} hodiny — tento uhol je stropom pre tunajší UV index.",
    ],
    solar: [
      "Strešná inštalácia v meste {city} pracuje s {maxDay} hodinami svetla v lete a {minDay} hodinami v zime, pod poludňajším slnkom, ktoré dosahuje {maxElev}°.",
      "Geometria za týmito výnosmi: na {lat} kulminuje slnko vo výške {maxElev}° a dĺžka dňa sa počas roka pohybuje medzi {maxDay} a {minDay} hodinami.",
      "Výnos panelov v meste {city} sleduje výšku slnka — až {maxElev}° pri slnovrate v mesiaci {solsticeMonth} a {eqElev}° pri rovnodennosti — v rozmedzí svetla od {minDay} do {maxDay} hodín.",
    ],
    wind: [
      "{city} leží na {lat} a veterný systém, v ktorom tu turbína skutočne pracuje, je {belt} — pozadie, proti ktorému beží, nech predpoveď jedného dňa ukazuje čokoľvek.",
      "Na {lat} je prevládajúcou cirkuláciou {belt}; hodnoty vo výške náboja vyššie kolíšu práve okolo tohto pozadia, nie okolo náhodného.",
      "Nad mestom {city} je vládnucim veterným režimom {belt}, do ktorého ho stavia zemepisná šírka — sezónne posuny hýbu hranicou, nie charakterom.",
    ],
    belts: ["rovníkové pásmo bezvetria", "pásmo pasátov", "pásmo západných vetrov stredných šírok", "pásmo polárnych východných vetrov"],
    farming: [
      "Fotoperióda je druhá polovica vegetačnej sezóny: na {lat} má {city} pri slnovrate v mesiaci {solsticeMonth} {maxDay} hodiny svetla a na opačnom konci roka {minDay}.",
      "{city} leží na {lat}, kde sa dĺžka dňa počas roka pohybuje od {minDay} do {maxDay} hodín — svetelný rozpočet, s ktorým si plodina musí vystačiť, nech pôda robí čokoľvek.",
      "Denné svetlo v meste {city} kolíše medzi {maxDay} hodinami v lete a {minDay} v zime, a práve toto kolísanie rozhoduje, ktoré dlhodenné a krátkodenné plodiny tu vôbec zakvitnú.",
    ],
  },
  sl: {
    uv: [
      "{city} leži na {lat}. Ob solsticiju v mesecu {solsticeMonth} se opoldansko sonce dvigne {maxElev}° nad obzorje, ob enakonočju pa stoji {eqElev}° visoko — o tem, kako visoko lahko seže indeks UV, odloča kot sonca in ne temperatura zraka.",
      "Kako visoko lahko UV tu seže, izhaja iz geometrije: na {lat} sonce v vrhuncu doseže {maxElev}° in ob enakonočjih {eqElev}°, najdaljši dan pa traja {maxDay} ure.",
      "V vrhuncu stoji sonce {maxElev}° nad krajem {city}, okoli solsticija v mesecu {solsticeMonth}, ko je svetlobe {maxDay} ure — ta kot je zgornja meja tukajšnjega indeksa UV.",
    ],
    solar: [
      "Strešna elektrarna v kraju {city} dela s {maxDay} urami svetlobe sredi poletja in {minDay} urami sredi zime, pod opoldanskim soncem, ki doseže {maxElev}°.",
      "Geometrija za temi donosi: na {lat} sonce kulminira pri {maxElev}°, dolžina dneva pa čez leto niha med {maxDay} in {minDay} urami.",
      "Donos panelov v kraju {city} sledi kotu sonca — do {maxElev}° ob solsticiju v mesecu {solsticeMonth} in {eqElev}° ob enakonočju — v razponu svetlobe od {minDay} do {maxDay} ur.",
    ],
    wind: [
      "{city} leži na {lat}, veterni sistem, v katerem turbina tu dejansko dela, pa je {belt} — ozadje, proti kateremu teče, karkoli že kaže napoved enega dne.",
      "Na {lat} je prevladujoča cirkulacija {belt}; vrednosti na višini pesta zgoraj nihajo prav okoli tega ozadja in ne okoli poljubnega.",
      "Nad krajem {city} je vladajoči vetrni režim {belt}, v katerega ga postavlja zemljepisna širina — sezonski premiki premikajo mejo, ne značaja.",
    ],
    belts: ["ekvatorialni pas brezvetrja", "pas pasatov", "pas zahodnikov srednjih širin", "pas polarnih vzhodnikov"],
    farming: [
      "Fotoperioda je druga polovica rastne dobe: na {lat} ima {city} ob solsticiju v mesecu {solsticeMonth} {maxDay} ure svetlobe in na nasprotnem koncu leta {minDay}.",
      "{city} leži na {lat}, kjer se dolžina dneva čez leto giblje od {minDay} do {maxDay} ur — svetlobni proračun, s katerim mora shajati posevek, karkoli počne tla.",
      "Dnevna svetloba v kraju {city} niha med {maxDay} urami sredi poletja in {minDay} sredi zime, in prav to nihanje odloča, katere dolgodnevne in kratkodnevne rastline tu sploh zacvetijo.",
    ],
  },
  hr: {
    uv: [
      "{city} leži na {lat}. Za solsticija u mjesecu {solsticeMonth} podnevno se sunce penje {maxElev}° iznad obzora, a za ekvinocija stoji {eqElev}° visoko — o tome koliko visoko UV indeks može doseći odlučuje kut sunca, a ne temperatura zraka.",
      "Koliko visoko UV ovdje može doseći proizlazi iz geometrije: na {lat} sunce u kulminaciji doseže {maxElev}°, a za ekvinocija {eqElev}°, i najdulji dan traje {maxDay} sata.",
      "U kulminaciji sunce stoji {maxElev}° iznad grada {city}, oko solsticija u mjesecu {solsticeMonth}, kada svjetla ima {maxDay} sata — taj je kut gornja granica ovdašnjeg UV indeksa.",
    ],
    solar: [
      "Krovna elektrana u gradu {city} radi s {maxDay} sati svjetla usred ljeta i {minDay} sati usred zime, pod podnevnim suncem koje doseže {maxElev}°.",
      "Geometrija iza ovih prinosa: na {lat} sunce kulminira na {maxElev}°, a duljina dana tijekom godine varira između {maxDay} i {minDay} sata.",
      "Prinos panela u gradu {city} prati kut sunca — do {maxElev}° za solsticija u mjesecu {solsticeMonth} i {eqElev}° za ekvinocija — u rasponu svjetla od {minDay} do {maxDay} sati.",
    ],
    wind: [
      "{city} leži na {lat}, a vjetrovni sustav u kojem turbina ovdje doista radi jest {belt} — pozadina naspram koje radi, što god pokazivala prognoza jednoga dana.",
      "Na {lat} prevladavajuća je cirkulacija {belt}; vrijednosti na visini glavine iznad kolebaju upravo oko te pozadine, a ne oko nasumične.",
      "Nad gradom {city} vladajući je vjetrovni režim {belt}, u koji ga smješta zemljopisna širina — sezonski pomaci pomiču granicu, ne karakter.",
    ],
    belts: ["ekvatorijalni pojas zatišja", "pojas pasata", "pojas zapadnjaka srednjih širina", "pojas polarnih istočnjaka"],
    farming: [
      "Fotoperiod je druga polovica vegetacijske sezone: na {lat} grad {city} ima za solsticija u mjesecu {solsticeMonth} {maxDay} sata svjetla, a na suprotnom kraju godine {minDay}.",
      "{city} leži na {lat}, gdje se duljina dana tijekom godine kreće od {minDay} do {maxDay} sati — svjetlosni proračun s kojim usjev mora izaći na kraj, što god činilo tlo.",
      "Dnevno svjetlo u gradu {city} koleba između {maxDay} sata usred ljeta i {minDay} usred zime, i upravo to kolebanje odlučuje koje dugodnevne i kratkodnevne kulture ovdje uopće cvatu.",
    ],
  },
  bg: {
    uv: [
      "{city} се намира на {lat}. При слънцестоенето през {solsticeMonth} обедното слънце се издига на {maxElev}° над хоризонта, а при равноденствието стои на {eqElev}° — докъде ще стигне UV индексът се определя от ъгъла на слънцето, а не от температурата на въздуха.",
      "Докъде може да стигне UV тук следва от геометрията: на {lat} слънцето в кулминация достига {maxElev}°, а при равноденствията {eqElev}°, и най-дългият ден трае {maxDay} часа.",
      "В кулминация слънцето стои на {maxElev}° над {city}, около слънцестоенето през {solsticeMonth}, когато светлината трае {maxDay} часа — този ъгъл е таванът на тукашния UV индекс.",
    ],
    solar: [
      "Покривна инсталация в {city} работи с {maxDay} часа светлина в разгара на лятото и {minDay} часа в разгара на зимата, под обедно слънце, което достига {maxElev}°.",
      "Геометрията зад тези стойности на добива: на {lat} слънцето кулминира на {maxElev}°, а продължителността на деня се движи през годината между {maxDay} и {minDay} часа.",
      "Добивът на панелите в {city} следва ъгъла на слънцето — до {maxElev}° при слънцестоенето през {solsticeMonth} и {eqElev}° при равноденствието — в диапазон на светлината от {minDay} до {maxDay} часа.",
    ],
    wind: [
      "{city} се намира на {lat}, а ветровата система, в която турбината тук наистина работи, е {belt} — фонът, срещу който се върти, каквото и да показва прогнозата за един ден.",
      "На {lat} преобладаващата циркулация е {belt}; стойностите на височина на главината по-горе се колебаят точно около този фон, а не около случаен.",
      "Над {city} управляващият ветрови режим е {belt}, в който географската ширина поставя мястото — сезонните измествания движат границата, не характера.",
    ],
    belts: ["екваториалният пояс на затишието", "поясът на пасатите", "поясът на западните ветрове в умерените ширини", "поясът на полярните източни ветрове"],
    farming: [
      "Фотопериодът е другата половина на вегетационния сезон: на {lat} {city} получава {maxDay} часа светлина при слънцестоенето през {solsticeMonth} и {minDay} часа в другия край на годината.",
      "{city} лежи на {lat}, където продължителността на деня се движи през годината от {minDay} до {maxDay} часа — светлинният бюджет, с който културата трябва да се справи, каквото и да прави почвата.",
      "Дневната светлина в {city} се колебае между {maxDay} часа в разгара на лятото и {minDay} в разгара на зимата, и точно това колебание решава кои култури на дълъг и на къс ден изобщо цъфтят тук.",
    ],
  },
  ru: {
    uv: [
      "{city} находится на {lat}. В солнцестояние в {solsticeMonth} полуденное солнце поднимается на {maxElev}° над горизонтом, а в равноденствие стоит на высоте {eqElev}° — предел УФ-индекса задаёт угол солнца, а не температура воздуха.",
      "Насколько высоким может быть здесь УФ, следует из геометрии: на {lat} солнце в кульминации достигает {maxElev}°, а в равноденствия — {eqElev}°, и самый длинный день длится {maxDay} часа.",
      "В кульминации солнце стоит на {maxElev}° над городом {city}, около солнцестояния в {solsticeMonth}, когда светло {maxDay} часа — этот угол и есть потолок местного УФ-индекса.",
    ],
    solar: [
      "Кровельная установка в городе {city} работает при {maxDay} часах светового дня в разгар лета и {minDay} часах в разгар зимы, под полуденным солнцем, поднимающимся до {maxElev}°.",
      "Геометрия, стоящая за этими показателями выработки: на {lat} солнце кульминирует на {maxElev}°, а длина дня в течение года колеблется между {maxDay} и {minDay} часа.",
      "Выработка панелей в городе {city} следует за высотой солнца — до {maxElev}° в солнцестояние в {solsticeMonth} и {eqElev}° в равноденствие — при световом дне от {minDay} до {maxDay} часа.",
    ],
    wind: [
      "{city} находится на {lat}, а ветровая система, в которой турбина здесь действительно работает, — это {belt}: фон, против которого она крутится, что бы ни показывал прогноз одного дня.",
      "На {lat} преобладающей циркуляцией является {belt}; значения на высоте ступицы выше колеблются именно вокруг этого фона, а не произвольного.",
      "Над городом {city} господствующим ветровым режимом является {belt}, в который его помещает широта, — сезонные сдвиги двигают границу, а не характер.",
    ],
    belts: ["экваториальный пояс штилей", "пояс пассатов", "пояс западных ветров умеренных широт", "пояс полярных восточных ветров"],
    farming: [
      "Фотопериод — вторая половина вегетационного сезона: на {lat} город {city} получает {maxDay} часа света в солнцестояние в {solsticeMonth} и {minDay} часа на другом конце года.",
      "{city} лежит на {lat}, где длина дня в течение года меняется от {minDay} до {maxDay} часа — световой бюджет, с которым приходится работать культуре, что бы ни делала почва.",
      "Дневной свет в городе {city} колеблется между {maxDay} часа в разгар лета и {minDay} в разгар зимы, и именно этот размах решает, какие культуры длинного и короткого дня здесь вообще зацветут.",
    ],
  },
  uk: {
    uv: [
      "{city} розташоване на {lat}. У сонцестояння в {solsticeMonth} полуденне сонце піднімається на {maxElev}° над обрієм, а в рівнодення стоїть на висоті {eqElev}° — межу УФ-індексу задає кут сонця, а не температура повітря.",
      "Наскільки високим може бути тут УФ, випливає з геометрії: на {lat} сонце в кульмінації сягає {maxElev}°, а в рівнодення — {eqElev}°, і найдовший день триває {maxDay} години.",
      "У кульмінації сонце стоїть на {maxElev}° над містом {city}, близько сонцестояння в {solsticeMonth}, коли світло триває {maxDay} години — цей кут і є стелею місцевого УФ-індексу.",
    ],
    solar: [
      "Дахова установка в місті {city} працює за {maxDay} годин світлового дня в розпал літа та {minDay} годин у розпал зими, під полуденним сонцем, що піднімається до {maxElev}°.",
      "Геометрія, що стоїть за цими показниками виробітку: на {lat} сонце кульмінує на {maxElev}°, а тривалість дня протягом року коливається між {maxDay} і {minDay} години.",
      "Виробіток панелей у місті {city} слідує за висотою сонця — до {maxElev}° у сонцестояння в {solsticeMonth} та {eqElev}° у рівнодення — за світлового дня від {minDay} до {maxDay} години.",
    ],
    wind: [
      "{city} розташоване на {lat}, а вітрова система, в якій турбіна тут справді працює, — це {belt}: тло, проти якого вона обертається, що б не показував прогноз одного дня.",
      "На {lat} переважною циркуляцією є {belt}; значення на висоті маточини вище коливаються саме навколо цього тла, а не довільного.",
      "Над містом {city} панівним вітровим режимом є {belt}, у який його ставить широта, — сезонні зсуви рухають межу, а не характер.",
    ],
    belts: ["екваторіальний пояс штилів", "пояс пасатів", "пояс західних вітрів помірних широт", "пояс полярних східних вітрів"],
    farming: [
      "Фотоперіод — друга половина вегетаційного сезону: на {lat} місто {city} отримує {maxDay} години світла в сонцестояння в {solsticeMonth} і {minDay} години на іншому кінці року.",
      "{city} лежить на {lat}, де довжина дня протягом року змінюється від {minDay} до {maxDay} години — світловий бюджет, з яким має працювати культура, що б не робив ґрунт.",
      "Денне світло в місті {city} коливається між {maxDay} години в розпал літа і {minDay} у розпал зими, і саме цей розмах вирішує, які культури довгого та короткого дня тут узагалі зацвітуть.",
    ],
  },
  ro: {
    uv: [
      "{city} se află la {lat}. La solstițiul din {solsticeMonth}, soarele de la amiază urcă la {maxElev}° deasupra orizontului, iar la echinocțiu stă la {eqElev}° — plafonul indicelui UV este dat de unghiul soarelui, nu de temperatura aerului.",
      "Cât de sus poate ajunge UV aici decurge din geometrie: la {lat} soarele atinge {maxElev}° în culminație și {eqElev}° la echinocții, iar cea mai lungă zi durează {maxDay} ore.",
      "În culminație soarele stă la {maxElev}° deasupra orașului {city}, în jurul solstițiului din {solsticeMonth}, când lumina ține {maxDay} ore — acel unghi este plafonul indicelui UV de aici.",
    ],
    solar: [
      "O instalație pe acoperiș în {city} lucrează cu {maxDay} ore de lumină în toiul verii și {minDay} ore în toiul iernii, sub un soare de amiază care ajunge la {maxElev}°.",
      "Geometria din spatele acestor valori de producție: la {lat} soarele culminează la {maxElev}°, iar durata zilei oscilează de-a lungul anului între {maxDay} și {minDay} ore.",
      "Producția panourilor din {city} urmează unghiul soarelui — până la {maxElev}° la solstițiul din {solsticeMonth} și {eqElev}° la echinocțiu — pe un interval de lumină de la {minDay} la {maxDay} ore.",
    ],
    wind: [
      "{city} se află la {lat}, iar sistemul de vânturi în care o turbină lucrează cu adevărat aici este {belt} — fundalul pe care se învârte, orice ar arăta prognoza unei singure zile.",
      "La {lat} circulația dominantă este {belt}; valorile de la înălțimea butucului de mai sus oscilează exact în jurul acelui fundal, nu al unuia oarecare.",
      "Deasupra orașului {city} regimul de vânt care comandă este {belt}, cel în care îl așază latitudinea — deplasările sezoniere mută limita, nu caracterul.",
    ],
    belts: ["zona calmelor ecuatoriale", "zona alizeelor", "zona vânturilor de vest ale latitudinilor medii", "zona vânturilor polare de est"],
    farming: [
      "Fotoperioada este cealaltă jumătate a unui sezon de vegetație: la {lat}, {city} primește {maxDay} ore de lumină la solstițiul din {solsticeMonth} și {minDay} la celălalt capăt al anului.",
      "{city} se află la {lat}, unde durata zilei merge de la {minDay} la {maxDay} ore de-a lungul anului — bugetul de lumină cu care trebuie să se descurce o cultură, orice ar face solul.",
      "Lumina zilei în {city} oscilează între {maxDay} ore în toiul verii și {minDay} în toiul iernii, iar această oscilație decide ce culturi de zi lungă și de zi scurtă înfloresc aici.",
    ],
  },
  el: {
    uv: [
      "Το {city} βρίσκεται στις {lat}. Στο ηλιοστάσιο του {solsticeMonth} ο μεσημβρινός ήλιος ανεβαίνει στις {maxElev}° πάνω από τον ορίζοντα, ενώ στην ισημερία στέκεται στις {eqElev}° — το ταβάνι του δείκτη UV το ορίζει η γωνία του ήλιου, όχι η θερμοκρασία του αέρα.",
      "Πόσο ψηλά μπορεί να φτάσει εδώ η UV προκύπτει από τη γεωμετρία: στις {lat} ο ήλιος φτάνει τις {maxElev}° στην κορύφωσή του και τις {eqElev}° στις ισημερίες, και η μεγαλύτερη ημέρα διαρκεί {maxDay} ώρες.",
      "Στην κορύφωσή του ο ήλιος στέκεται στις {maxElev}° πάνω από το {city}, γύρω στο ηλιοστάσιο του {solsticeMonth}, όταν το φως κρατάει {maxDay} ώρες — αυτή η γωνία είναι το ανώτατο όριο του δείκτη UV εδώ.",
    ],
    solar: [
      "Μια εγκατάσταση σε στέγη στο {city} δουλεύει με {maxDay} ώρες φωτός στο κατακαλόκαιρο και {minDay} ώρες στην καρδιά του χειμώνα, κάτω από μεσημβρινό ήλιο που φτάνει τις {maxElev}°.",
      "Η γεωμετρία πίσω από αυτές τις αποδόσεις: στις {lat} ο ήλιος κορυφώνεται στις {maxElev}° και η διάρκεια της ημέρας κυμαίνεται μέσα στη χρονιά ανάμεσα σε {maxDay} και {minDay} ώρες.",
      "Η απόδοση των πάνελ στο {city} ακολουθεί τη γωνία του ήλιου — έως {maxElev}° στο ηλιοστάσιο του {solsticeMonth} και {eqElev}° στην ισημερία — σε εύρος φωτός από {minDay} έως {maxDay} ώρες.",
    ],
    wind: [
      "Το {city} βρίσκεται στις {lat}, και το σύστημα ανέμων μέσα στο οποίο δουλεύει πραγματικά μια ανεμογεννήτρια εδώ είναι {belt} — το φόντο πάνω στο οποίο λειτουργεί, ό,τι κι αν δείχνει η πρόγνωση μιας μέρας.",
      "Στις {lat} η επικρατούσα κυκλοφορία είναι {belt}· οι τιμές στο ύψος της πλήμνης παραπάνω κυμαίνονται γύρω από αυτό ακριβώς το φόντο και όχι γύρω από ένα τυχαίο.",
      "Πάνω από το {city} το καθοριστικό καθεστώς ανέμων είναι {belt}, εκείνο στο οποίο το τοποθετεί το γεωγραφικό του πλάτος — οι εποχικές μετατοπίσεις κινούν το όριο, όχι τον χαρακτήρα.",
    ],
    belts: ["η ισημερινή ζώνη των νηνεμιών", "η ζώνη των αληγών ανέμων", "η ζώνη των δυτικών ανέμων των μέσων πλατών", "η ζώνη των πολικών ανατολικών ανέμων"],
    farming: [
      "Η φωτοπερίοδος είναι το άλλο μισό μιας καλλιεργητικής περιόδου: στις {lat}, το {city} έχει {maxDay} ώρες φωτός στο ηλιοστάσιο του {solsticeMonth} και {minDay} στο αντίθετο άκρο της χρονιάς.",
      "Το {city} βρίσκεται στις {lat}, όπου η διάρκεια της ημέρας πηγαίνει από {minDay} έως {maxDay} ώρες μέσα στη χρονιά — ο προϋπολογισμός φωτός με τον οποίο πρέπει να τα βγάλει πέρα μια καλλιέργεια, ό,τι κι αν κάνει το έδαφος.",
      "Το φως της ημέρας στο {city} κυμαίνεται ανάμεσα σε {maxDay} ώρες στο κατακαλόκαιρο και {minDay} στην καρδιά του χειμώνα, και αυτή η διακύμανση κρίνει ποιες καλλιέργειες μεγάλης και μικρής ημέρας ανθίζουν καν εδώ.",
    ],
  },
  ca: {
    uv: [
      "{city} es troba a {lat}. Al solstici de {solsticeMonth} el sol del migdia s'enfila fins a {maxElev}° sobre l'horitzó i a l'equinocci es queda a {eqElev}°: el que marca fins on pot pujar l'índex UV és l'angle solar, no la temperatura de l'aire.",
      "Fins on pot arribar l'UV aquí es dedueix de la geometria: a {lat} el sol assoleix {maxElev}° en el punt més alt i {eqElev}° als equinoccis, i el dia més llarg dura {maxDay} hores.",
      "En el punt més alt el sol es queda a {maxElev}° sobre {city}, cap al solstici de {solsticeMonth}, quan hi ha {maxDay} hores de llum: aquest angle és el sostre de l'índex UV aquí.",
    ],
    solar: [
      "Una instal·lació en una teulada de {city} compta amb {maxDay} hores de llum en ple estiu i {minDay} en ple hivern, sota un sol del migdia que arriba a {maxElev}°.",
      "La geometria darrere d'aquestes xifres de producció: a {lat} el sol culmina a {maxElev}° i la durada del dia oscil·la entre {maxDay} i {minDay} hores al llarg de l'any.",
      "La producció dels panells a {city} segueix l'angle del sol —fins a {maxElev}° al solstici de {solsticeMonth} i {eqElev}° a l'equinocci— amb una franja de llum d'entre {minDay} i {maxDay} hores.",
    ],
    wind: [
      "{city} es troba a {lat}, i el sistema de vents en què realment treballa aquí una turbina és {belt}: aquest és el fons sobre el qual opera, digui el que digui la previsió d'un sol dia.",
      "A {lat} la circulació dominant és {belt}; les xifres a alçada de bugia de més amunt oscil·len al voltant d'aquest fons i no d'un qualsevol.",
      "Sobre {city} el règim de vent que mana és {belt}, el que li imposa la latitud: els desplaçaments estacionals mouen el límit, no el caràcter.",
    ],
    belts: ["la zona de calmes equatorials", "la franja dels vents alisis", "la franja dels vents de ponent de latituds mitjanes", "la franja dels vents de llevant polars"],
    farming: [
      "El fotoperíode és l'altra meitat d'una temporada de conreu: a {lat}, {city} rep {maxDay} hores de llum al solstici de {solsticeMonth} i {minDay} a l'extrem oposat de l'any.",
      "{city} és a {lat}, on la durada del dia va de {minDay} a {maxDay} hores al llarg de l'any: el pressupost de llum amb què ha de comptar un conreu, faci el que faci el sòl.",
      "La llum diürna a {city} oscil·la entre {maxDay} hores en ple estiu i {minDay} en ple hivern, i aquesta oscil·lació decideix quins conreus de dia llarg i de dia curt arriben a florir aquí.",
    ],
  },
  lv: {
    uv: [
      "{city} atrodas uz {lat}. Saulgriežos mēnesī {solsticeMonth} pusdienas saule paceļas {maxElev}° virs horizonta, bet ekvinokcijā tā stāv {eqElev}° augstumā — UV indeksa griestus nosaka saules leņķis, nevis gaisa temperatūra.",
      "Cik augstu UV šeit var pacelties, izriet no ģeometrijas: uz {lat} saule kulminācijā sasniedz {maxElev}° un ekvinokcijās {eqElev}°, un garākā diena ilgst {maxDay} stundas.",
      "Kulminācijā saule stāv {maxElev}° virs pilsētas {city}, ap saulgriežiem mēnesī {solsticeMonth}, kad gaisma ilgst {maxDay} stundas — šis leņķis ir vietējā UV indeksa griesti.",
    ],
    solar: [
      "Jumta iekārta pilsētā {city} strādā ar {maxDay} gaišām stundām vasaras vidū un {minDay} stundām ziemas vidū, zem pusdienas saules, kas paceļas līdz {maxElev}°.",
      "Ģeometrija aiz šiem ražības rādītājiem: uz {lat} saule kulminē {maxElev}° augstumā, un dienas garums gada laikā svārstās no {maxDay} līdz {minDay} stundām.",
      "Paneļu ražība pilsētā {city} seko saules leņķim — līdz {maxElev}° saulgriežos mēnesī {solsticeMonth} un {eqElev}° ekvinokcijā — gaismas diapazonā no {minDay} līdz {maxDay} stundām.",
    ],
    wind: [
      "{city} atrodas uz {lat}, un vēja sistēma, kurā turbīna šeit patiešām strādā, ir {belt} — fons, pret kuru tā griežas, lai ko rādītu vienas dienas prognoze.",
      "Uz {lat} valdošā cirkulācija ir {belt}; augstāk redzamās rumbas augstuma vērtības svārstās tieši ap šo fonu, nevis ap nejaušu.",
      "Pār pilsētu {city} valdošais vēja režīms ir {belt}, kurā to ieliek ģeogrāfiskais platums — sezonālās nobīdes kustina robežu, nevis raksturu.",
    ],
    belts: ["ekvatoriālā bezvēja josla", "pasātu josla", "vidējo platuma grādu rietumu vēju josla", "polāro austrumu vēju josla"],
    farming: [
      "Fotoperiods ir otra veģetācijas sezonas puse: uz {lat} pilsētā {city} saulgriežos mēnesī {solsticeMonth} ir {maxDay} gaišas stundas un gada otrā galā {minDay}.",
      "{city} atrodas uz {lat}, kur dienas garums gada laikā svārstās no {minDay} līdz {maxDay} stundām — gaismas budžets, ar kuru kultūraugam jātiek galā, lai ko darītu augsne.",
      "Dienas gaisma pilsētā {city} svārstās starp {maxDay} stundām vasaras vidū un {minDay} ziemas vidū, un tieši šī svārstība izšķir, kuri garās un īsās dienas kultūraugi šeit vispār uzzied.",
    ],
  },
  lt: {
    uv: [
      "{city} yra ties {lat}. Saulėgrįžos metu {solsticeMonth} vidudienio saulė pakyla {maxElev}° virš horizonto, o lygiadienį stovi {eqElev}° aukštyje — UV indekso lubas nulemia saulės kampas, o ne oro temperatūra.",
      "Kaip aukštai UV čia gali pakilti, išplaukia iš geometrijos: ties {lat} saulė kulminacijoje pasiekia {maxElev}°, o lygiadieniais {eqElev}°, ir ilgiausia diena trunka {maxDay} valandos.",
      "Kulminacijoje saulė stovi {maxElev}° virš miesto {city}, apie saulėgrįžą {solsticeMonth}, kai šviesu {maxDay} valandos — šis kampas ir yra vietinio UV indekso riba.",
    ],
    solar: [
      "Stogo įrenginys mieste {city} dirba esant {maxDay} valandoms šviesos vidurvasarį ir {minDay} valandoms viduržiemį, po vidudienio saule, pakylančia iki {maxElev}°.",
      "Geometrija, slypinti už šių išeigos skaičių: ties {lat} saulė kulminuoja {maxElev}° aukštyje, o dienos ilgis per metus svyruoja nuo {maxDay} iki {minDay} valandos.",
      "Skydelių išeiga mieste {city} seka saulės kampą — iki {maxElev}° per saulėgrįžą {solsticeMonth} ir {eqElev}° per lygiadienį — šviesos ruože nuo {minDay} iki {maxDay} valandos.",
    ],
    wind: [
      "{city} yra ties {lat}, o vėjo sistema, kurioje turbina čia iš tikrųjų dirba, yra {belt} — fonas, prieš kurį ji sukasi, ką berodytų vienos dienos prognozė.",
      "Ties {lat} vyraujanti cirkuliacija yra {belt}; aukščiau pateiktos stebulės aukščio reikšmės svyruoja būtent apie šį foną, o ne apie atsitiktinį.",
      "Virš miesto {city} vyraujantis vėjo režimas yra {belt}, į kurį jį įstato platuma — sezoniniai poslinkiai judina ribą, o ne pobūdį.",
    ],
    belts: ["pusiaujo štilių juosta", "pasatų juosta", "vidutinių platumų vakarų vėjų juosta", "poliarinių rytų vėjų juosta"],
    farming: [
      "Fotoperiodas yra kita augimo sezono pusė: ties {lat} miestas {city} per saulėgrįžą {solsticeMonth} gauna {maxDay} valandos šviesos, o kitame metų gale — {minDay}.",
      "{city} yra ties {lat}, kur dienos ilgis per metus svyruoja nuo {minDay} iki {maxDay} valandos — šviesos biudžetas, su kuriuo turi apsieiti pasėlis, ką bedarytų dirva.",
      "Dienos šviesa mieste {city} svyruoja nuo {maxDay} valandos vidurvasarį iki {minDay} viduržiemį, ir būtent šis svyravimas lemia, kurie ilgos ir trumpos dienos augalai čia apskritai pražysta.",
    ],
  },
  hu: {
    uv: [
      "{city} a(z) {lat} szélességen fekszik. A(z) {solsticeMonth} napfordulóján a déli nap {maxElev}°-ra emelkedik a horizont fölé, napéjegyenlőségkor pedig {eqElev}°-on áll — az UV-index plafonját a nap szöge szabja meg, nem a levegő hőmérséklete.",
      "Hogy meddig kúszhat fel itt az UV, a geometriából adódik: {lat} szélességen a nap delelése {maxElev}°, napéjegyenlőségkor {eqElev}°, a leghosszabb nap pedig {maxDay} óra hosszat tart.",
      "Delelésekor a nap {maxElev}°-on áll {city} fölött, a(z) {solsticeMonth} napforduló környékén, amikor {maxDay} óra a világos idő — ez a szög az itteni UV-index felső határa.",
    ],
    solar: [
      "Egy tetőre szerelt rendszer itt: {city} nyár derekán {maxDay} óra, tél derekán {minDay} óra nappali fénnyel dolgozik, olyan déli nap alatt, amely {maxElev}°-ig emelkedik.",
      "A hozamszámok mögötti geometria: {lat} szélességen a nap {maxElev}°-on delel, a nappal hossza pedig az év során {maxDay} és {minDay} óra között ingadozik.",
      "A panelek hozama itt: {city} a nap szögét követi — a(z) {solsticeMonth} napfordulóján {maxElev}°-ig, napéjegyenlőségkor {eqElev}° — {minDay} és {maxDay} óra közötti nappali fénysávban.",
    ],
    wind: [
      "{city} a(z) {lat} szélességen fekszik, és az a szélrendszer, amelyben egy turbina itt valójában dolgozik, {belt} — ez a háttér, amellyel szemben forog, bármit mutat is egyetlen nap előrejelzése.",
      "{lat} szélességen az uralkodó cirkuláció {belt}; a fenti agymagassági értékek éppen e körül a háttér körül ingadoznak, nem egy tetszőleges körül.",
      "{city} fölött a meghatározó szélrezsim {belt}, amelybe a szélességi foka helyezi — az évszakos eltolódások a határt mozdítják el, nem a jelleget.",
    ],
    belts: ["az egyenlítői szélcsendöv", "a passzátszél-öv", "a közepes szélességek nyugatiszél-öve", "a sarkvidéki keletiszél-öv"],
    farming: [
      "A fotoperiódus a tenyészidőszak másik fele: {lat} szélességen {city} a(z) {solsticeMonth} napfordulóján {maxDay} óra világosságot kap, az év másik végén pedig {minDay} órát.",
      "{city} a(z) {lat} szélességen fekszik, ahol a nappal hossza az év során {minDay} és {maxDay} óra között mozog — ez a fénykeret, amellyel egy növénykultúrának gazdálkodnia kell, bármit tesz is a talaj.",
      "A nappali fény itt: {city} nyár derekán {maxDay} óra, tél derekán {minDay} óra, és éppen ez az ingadozás dönti el, mely hosszúnappalos és rövidnappalos kultúrák virágoznak ki egyáltalán.",
    ],
  },
  tr: {
    uv: [
      "{city} {lat} enleminde yer alır. {solsticeMonth} gündönümünde öğle güneşi ufkun {maxElev}° üzerine tırmanır, ekinoksta ise {eqElev}° yükseklikte durur — UV indeksinin tavanını hava sıcaklığı değil, güneşin açısı belirler.",
      "UV'nin burada ne kadar yükselebileceği geometriden çıkar: {lat} enleminde güneş en tepede {maxElev}°, ekinokslarda {eqElev}° yüksekliğe erişir ve en uzun gün {maxDay} saat sürer.",
      "En tepede güneş {city} üzerinde {maxElev}° yükseklikte durur; {solsticeMonth} gündönümü dolayında, gün ışığı {maxDay} saat sürerken — bu açı buradaki UV indeksinin tavanıdır.",
    ],
    solar: [
      "{city} şehrinde bir çatı sistemi yaz ortasında {maxDay} saat, kış ortasında {minDay} saat gün ışığıyla çalışır; öğle güneşi {maxElev}° yüksekliğe çıkar.",
      "Bu verim değerlerinin arkasındaki geometri: {lat} enleminde güneş {maxElev}° ile doruğa ulaşır ve gün uzunluğu yıl boyunca {maxDay} ile {minDay} saat arasında salınır.",
      "{city} şehrinde panel verimi güneşin açısını izler — {solsticeMonth} gündönümünde {maxElev}°, ekinoksta {eqElev}° — {minDay} ila {maxDay} saatlik bir gün ışığı aralığında.",
    ],
    wind: [
      "{city} {lat} enleminde yer alır ve burada bir türbinin gerçekte içinde çalıştığı rüzgâr sistemi {belt} — tek bir günün tahmini ne gösterirse göstersin, döndüğü zemin budur.",
      "{lat} enleminde egemen dolaşım {belt}; yukarıdaki göbek yüksekliği değerleri rastgele bir zeminin değil, tam da bu zeminin çevresinde salınır.",
      "{city} üzerinde belirleyici rüzgâr rejimi {belt}; enlemi şehri oraya yerleştirir — mevsimsel kaymalar sınırı oynatır, karakteri değil.",
    ],
    belts: ["ekvatoral durgunluk kuşağı", "alize kuşağı", "orta enlemlerin batı rüzgârları kuşağı", "kutupsal doğu rüzgârları kuşağı"],
    farming: [
      "Fotoperiyot, bir yetişme mevsiminin öteki yarısıdır: {lat} enleminde {city}, {solsticeMonth} gündönümünde {maxDay} saat gün ışığı alır, yılın öbür ucunda ise {minDay} saat.",
      "{city} {lat} enleminde yer alır; gün uzunluğu yıl boyunca {minDay} ile {maxDay} saat arasında değişir — toprak ne yaparsa yapsın, bir ürünün çalışmak zorunda olduğu ışık bütçesi budur.",
      "{city} şehrinde gün ışığı yaz ortasında {maxDay} saat ile kış ortasında {minDay} saat arasında salınır ve hangi uzun ve kısa gün bitkilerinin burada çiçek açabileceğini bu salınım belirler.",
    ],
  },
  ar: {
    uv: [
      "تقع {city} عند خط عرض {lat}. عند انقلاب {solsticeMonth} ترتفع شمس الظهيرة إلى {maxElev}° فوق الأفق، وعند الاعتدال تقف على {eqElev}° — سقف مؤشر الأشعة فوق البنفسجية تحدّده زاوية الشمس لا درجة حرارة الهواء.",
      "مدى ارتفاع الأشعة فوق البنفسجية هنا ينبع من الهندسة: عند {lat} تبلغ الشمس في ذروتها {maxElev}° وعند الاعتدالين {eqElev}°، ويستمر أطول نهار {maxDay} ساعة.",
      "في ذروتها تقف الشمس على {maxElev}° فوق {city}، قرب انقلاب {solsticeMonth}، حين يدوم الضوء {maxDay} ساعة — وهذه الزاوية هي سقف مؤشر الأشعة فوق البنفسجية هنا.",
    ],
    solar: [
      "يعمل نظام على سطح في {city} بـ{maxDay} ساعة من ضوء النهار في أوج الصيف و{minDay} ساعة في أوج الشتاء، تحت شمس ظهيرة تبلغ {maxElev}°.",
      "الهندسة وراء أرقام الإنتاج هذه: عند {lat} تبلغ الشمس ذروتها عند {maxElev}°، ويتأرجح طول النهار على مدار العام بين {maxDay} و{minDay} ساعة.",
      "إنتاج الألواح في {city} يتبع زاوية الشمس — حتى {maxElev}° عند انقلاب {solsticeMonth} و{eqElev}° عند الاعتدال — ضمن مدى ضوء يمتد من {minDay} إلى {maxDay} ساعة.",
    ],
    wind: [
      "تقع {city} عند خط عرض {lat}، ونظام الرياح الذي تعمل فيه التوربينة هنا فعلياً هو {belt} — الخلفية التي تدور في مواجهتها، مهما أظهر توقّع يوم واحد.",
      "عند {lat} تكون الدورة السائدة هي {belt}؛ وقيم ارتفاع المحور أعلاه تتذبذب حول هذه الخلفية بالذات لا حول خلفية عشوائية.",
      "فوق {city} يكون نظام الرياح الحاكم هو {belt}، وهو ما يضعها فيه خط العرض — والانزياحات الموسمية تحرّك الحدّ لا الطابع.",
    ],
    belts: ["نطاق الهدوء الاستوائي", "نطاق الرياح التجارية", "نطاق الرياح الغربية في العروض المتوسطة", "نطاق الرياح الشرقية القطبية"],
    farming: [
      "طول النهار هو النصف الآخر من موسم النمو: عند {lat} تحصل {city} على {maxDay} ساعة من ضوء النهار عند انقلاب {solsticeMonth} و{minDay} ساعة في الطرف الآخر من العام.",
      "تقع {city} عند {lat}، حيث يتراوح طول النهار على مدار العام بين {minDay} و{maxDay} ساعة — وهي ميزانية الضوء التي على المحصول أن يدبّر أمره بها، مهما فعلت التربة.",
      "يتأرجح ضوء النهار في {city} بين {maxDay} ساعة في أوج الصيف و{minDay} ساعة في أوج الشتاء، وهذا التأرجح هو ما يحدّد أي محاصيل النهار الطويل والنهار القصير تزهر هنا أصلاً.",
    ],
  },
  fa: {
    uv: [
      "{city} در عرض جغرافیایی {lat} قرار دارد. در انقلاب {solsticeMonth} خورشید نیمروز تا {maxElev}° بالای افق می‌رود و در اعتدال در {eqElev}° می‌ایستد — سقف شاخص فرابنفش را زاویهٔ خورشید تعیین می‌کند، نه دمای هوا.",
      "اینکه فرابنفش اینجا تا کجا بالا می‌رود از هندسه برمی‌آید: در {lat} خورشید در اوج به {maxElev}° و در اعتدال‌ها به {eqElev}° می‌رسد و بلندترین روز {maxDay} ساعت طول می‌کشد.",
      "در اوج، خورشید {maxElev}° بالای {city} می‌ایستد، نزدیک انقلاب {solsticeMonth}، هنگامی که روشنایی {maxDay} ساعت دوام می‌آورد — همین زاویه سقف شاخص فرابنفش اینجاست.",
    ],
    solar: [
      "یک سامانهٔ پشت‌بامی در {city} با {maxDay} ساعت روشنایی در اوج تابستان و {minDay} ساعت در اوج زمستان کار می‌کند، زیر خورشید نیمروزی که تا {maxElev}° بالا می‌آید.",
      "هندسهٔ پشت این ارقام بازدهی: در {lat} خورشید در {maxElev}° به اوج می‌رسد و طول روز در سال میان {maxDay} و {minDay} ساعت نوسان می‌کند.",
      "بازدهی پنل‌ها در {city} از زاویهٔ خورشید پیروی می‌کند — تا {maxElev}° در انقلاب {solsticeMonth} و {eqElev}° در اعتدال — در بازهٔ روشنایی {minDay} تا {maxDay} ساعت.",
    ],
    wind: [
      "{city} در عرض جغرافیایی {lat} قرار دارد و سامانهٔ بادی که یک توربین در اینجا واقعاً در آن کار می‌کند {belt} است — پس‌زمینه‌ای که در برابر آن می‌چرخد، هرچه پیش‌بینی یک روز نشان دهد.",
      "در {lat} گردش غالب {belt} است؛ مقادیر ارتفاع توپی در بالا دقیقاً حول همین پس‌زمینه نوسان می‌کنند، نه حول پس‌زمینه‌ای دلخواه.",
      "بر فراز {city} رژیم بادی حاکم {belt} است، همان که عرض جغرافیایی آن را در آن جای می‌دهد — جابه‌جایی‌های فصلی مرز را حرکت می‌دهند، نه سرشت را.",
    ],
    belts: ["کمربند آرامش استوایی", "کمربند بادهای تجاری", "کمربند بادهای غربی عرض‌های میانی", "کمربند بادهای شرقی قطبی"],
    farming: [
      "طول روز نیمهٔ دیگر فصل رویش است: در {lat}، {city} در انقلاب {solsticeMonth} {maxDay} ساعت روشنایی دارد و در سر دیگر سال {minDay} ساعت.",
      "{city} در {lat} جای دارد، جایی که طول روز در طول سال از {minDay} تا {maxDay} ساعت تغییر می‌کند — بودجهٔ نوری که یک کشت باید با آن سر کند، خاک هر کاری بکند.",
      "روشنایی روز در {city} میان {maxDay} ساعت در اوج تابستان و {minDay} ساعت در اوج زمستان نوسان می‌کند، و همین نوسان تعیین می‌کند کدام گیاهان روزبلند و روزکوتاه اینجا اصلاً به گل می‌نشینند.",
    ],
  },
  ja: {
    uv: [
      "{city}は緯度{lat}に位置します。{solsticeMonth}の至の頃、南中高度は{maxElev}度に達し、分の頃は{eqElev}度です。UVインデックスの上限を決めるのは気温ではなく、この太陽高度です。",
      "ここでUVがどこまで上がりうるかは幾何学で決まります。緯度{lat}では太陽は最高で{maxElev}度、分の頃で{eqElev}度まで上がり、最も長い日の昼間は{maxDay}時間です。",
      "太陽が最も高くなるとき、{city}の上空{maxElev}度に達します。{solsticeMonth}の至の前後、昼間が{maxDay}時間続く時期で、この高度がここでのUVインデックスの上限です。",
    ],
    solar: [
      "{city}の屋根置きシステムは、真夏に{maxDay}時間、真冬に{minDay}時間の昼光で稼働し、南中高度は{maxElev}度に達します。",
      "この発電量の背後にある幾何学：緯度{lat}では太陽は{maxElev}度で南中し、昼の長さは年間を通じて{maxDay}時間から{minDay}時間の間で変化します。",
      "{city}のパネル出力は太陽高度に従います。{solsticeMonth}の至で最高{maxElev}度、分の頃で{eqElev}度、昼光は{minDay}時間から{maxDay}時間の幅です。",
    ],
    wind: [
      "{city}は緯度{lat}に位置し、ここで風車が実際に置かれている風系は{belt}です。一日の予報が何を示そうと、これがその背景になります。",
      "緯度{lat}の卓越循環は{belt}です。上のハブ高度の値は、任意の背景ではなくまさにこの背景の周りで変動します。",
      "{city}の上空を支配する風系は{belt}で、緯度がこの地をそこに置いています。季節の移動は境界を動かしますが、性格までは変えません。",
    ],
    belts: ["赤道無風帯", "貿易風帯", "中緯度偏西風帯", "極東風帯"],
    farming: [
      "日長は生育期のもう半分です。緯度{lat}の{city}では、{solsticeMonth}の至の頃に{maxDay}時間、年の反対側では{minDay}時間の昼光があります。",
      "{city}は緯度{lat}にあり、昼の長さは年間で{minDay}時間から{maxDay}時間まで動きます。土壌が何をしようと、作物が使える光の予算はこれです。",
      "{city}の昼光は真夏の{maxDay}時間から真冬の{minDay}時間まで振れ、この振れ幅が長日植物と短日植物のどれがここで花を咲かせられるかを決めます。",
    ],
  },
  zh: {
    uv: [
      "{city}位于纬度{lat}。{solsticeMonth}的至日，正午太阳升至地平线以上{maxElev}度，分日则为{eqElev}度——决定紫外线指数上限的是太阳高度角，而非气温。",
      "此地紫外线能有多强，由几何决定：在{lat}，太阳最高可达{maxElev}度，分日为{eqElev}度，最长的一天白昼{maxDay}小时。",
      "太阳最高时位于{city}上空{maxElev}度，约在{solsticeMonth}的至日前后，此时白昼长{maxDay}小时——这一高度角就是当地紫外线指数的上限。",
    ],
    solar: [
      "{city}的屋顶系统在盛夏可用{maxDay}小时日照、隆冬{minDay}小时，正午太阳高度可达{maxElev}度。",
      "这些发电量数字背后的几何：在{lat}，太阳在{maxElev}度处到达最高点，全年昼长在{maxDay}小时与{minDay}小时之间摆动。",
      "{city}的组件出力随太阳高度角变化——{solsticeMonth}至日最高{maxElev}度，分日{eqElev}度——昼长跨度为{minDay}至{maxDay}小时。",
    ],
    wind: [
      "{city}位于纬度{lat}，风机在这里真正身处的风系是{belt}——无论单日预报如何，这就是它运转的背景。",
      "在纬度{lat}，盛行环流是{belt}；上方轮毂高度的数值正是围绕这一背景波动，而非围绕任意背景。",
      "{city}上空起支配作用的风况是{belt}，纬度把它放在这里——季节位移移动的是边界，而不是性格。",
    ],
    belts: ["赤道无风带", "信风带", "中纬度西风带", "极地东风带"],
    farming: [
      "光周期是生长季的另一半：在纬度{lat}，{city}在{solsticeMonth}的至日有{maxDay}小时日照，在一年的另一端则为{minDay}小时。",
      "{city}位于纬度{lat}，全年昼长在{minDay}至{maxDay}小时之间——无论土壤如何，这就是作物可支配的光照预算。",
      "{city}的昼光在盛夏{maxDay}小时与隆冬{minDay}小时之间摆动，正是这一摆幅决定了哪些长日照与短日照作物能在此开花。",
    ],
  },
  ko: {
    uv: [
      "{city}은(는) 위도 {lat}에 있습니다. {solsticeMonth} 지점 무렵 정오의 태양은 지평선 위 {maxElev}도까지 오르고, 분점에는 {eqElev}도에 섭니다. 자외선 지수의 상한을 정하는 것은 기온이 아니라 이 태양 고도입니다.",
      "이곳의 자외선이 어디까지 오를 수 있는지는 기하학에서 나옵니다. 위도 {lat}에서 태양은 최고 {maxElev}도, 분점에는 {eqElev}도까지 오르며, 가장 긴 날의 낮은 {maxDay}시간입니다.",
      "태양이 가장 높을 때 {city} 상공 {maxElev}도에 이릅니다. {solsticeMonth} 지점 무렵, 낮이 {maxDay}시간 이어지는 시기이며, 이 고도가 이곳 자외선 지수의 천장입니다.",
    ],
    solar: [
      "{city}의 지붕 설비는 한여름 {maxDay}시간, 한겨울 {minDay}시간의 낮 빛으로 가동되며, 정오의 태양은 {maxElev}도까지 오릅니다.",
      "이 발전량 수치 뒤의 기하학: 위도 {lat}에서 태양은 {maxElev}도에서 남중하고, 낮 길이는 한 해 동안 {maxDay}시간에서 {minDay}시간 사이를 오갑니다.",
      "{city}의 패널 출력은 태양 고도를 따릅니다 — {solsticeMonth} 지점에 최고 {maxElev}도, 분점에 {eqElev}도 — 낮 길이는 {minDay}시간에서 {maxDay}시간까지입니다.",
    ],
    wind: [
      "{city}은(는) 위도 {lat}에 있고, 이곳의 풍력 터빈이 실제로 놓인 바람 체계는 {belt}입니다. 하루치 예보가 무엇을 보여주든 이것이 배경입니다.",
      "위도 {lat}의 우세 순환은 {belt}입니다. 위의 허브 높이 값들은 임의의 배경이 아니라 바로 이 배경을 중심으로 변동합니다.",
      "{city} 상공을 지배하는 바람 체계는 {belt}이며, 위도가 이곳을 그 안에 놓습니다. 계절 이동은 경계를 옮길 뿐 성격을 바꾸지는 않습니다.",
    ],
    belts: ["적도 무풍대", "무역풍대", "중위도 편서풍대", "극동풍대"],
    farming: [
      "일장은 생육기의 나머지 절반입니다. 위도 {lat}의 {city}은(는) {solsticeMonth} 지점에 {maxDay}시간, 한 해의 반대편에서는 {minDay}시간의 낮 빛을 받습니다.",
      "{city}은(는) 위도 {lat}에 있으며 낮 길이는 한 해 동안 {minDay}시간에서 {maxDay}시간까지 움직입니다. 토양이 어떻든 작물이 쓸 수 있는 빛의 예산은 이것입니다.",
      "{city}의 낮 빛은 한여름 {maxDay}시간과 한겨울 {minDay}시간 사이를 오가며, 바로 이 진폭이 어떤 장일 작물과 단일 작물이 이곳에서 꽃을 피울 수 있는지를 정합니다.",
    ],
  },
  vi: {
    uv: [
      "{city} nằm ở vĩ độ {lat}. Vào ngày chí tháng {solsticeMonth}, mặt trời giữa trưa lên tới {maxElev}° trên đường chân trời, còn vào ngày phân là {eqElev}° — trần của chỉ số UV do góc mặt trời quyết định, không phải nhiệt độ không khí.",
      "UV ở đây có thể lên tới đâu là do hình học: ở vĩ độ {lat}, mặt trời đạt {maxElev}° lúc cao nhất và {eqElev}° vào các ngày phân, còn ngày dài nhất kéo dài {maxDay} giờ.",
      "Lúc cao nhất, mặt trời ở {maxElev}° trên {city}, quanh ngày chí tháng {solsticeMonth}, khi ban ngày kéo dài {maxDay} giờ — góc đó chính là trần của chỉ số UV ở đây.",
    ],
    solar: [
      "Một hệ thống trên mái ở {city} làm việc với {maxDay} giờ ban ngày giữa mùa hè và {minDay} giờ giữa mùa đông, dưới mặt trời giữa trưa lên tới {maxElev}°.",
      "Hình học đằng sau những con số sản lượng này: ở vĩ độ {lat}, mặt trời lên cao nhất {maxElev}° và độ dài ngày dao động trong năm giữa {maxDay} và {minDay} giờ.",
      "Sản lượng tấm pin ở {city} bám theo góc mặt trời — tới {maxElev}° vào ngày chí tháng {solsticeMonth} và {eqElev}° vào ngày phân — trong khoảng ban ngày từ {minDay} đến {maxDay} giờ.",
    ],
    wind: [
      "{city} nằm ở vĩ độ {lat}, và hệ gió mà một tua-bin ở đây thực sự làm việc trong đó là {belt} — cái nền mà nó quay trên đó, dù dự báo của một ngày có cho thấy gì.",
      "Ở vĩ độ {lat}, hoàn lưu thịnh hành là {belt}; các giá trị ở độ cao trục phía trên dao động quanh chính cái nền ấy chứ không phải một cái nền bất kỳ.",
      "Trên {city}, chế độ gió chi phối là {belt}, nơi vĩ độ đặt thành phố vào — các dịch chuyển theo mùa làm xê dịch ranh giới chứ không đổi bản chất.",
    ],
    belts: ["đai lặng gió xích đạo", "đai gió mậu dịch", "đai gió tây ôn đới", "đai gió đông cực"],
    farming: [
      "Quang chu kỳ là nửa còn lại của một vụ mùa: ở vĩ độ {lat}, {city} có {maxDay} giờ ban ngày vào ngày chí tháng {solsticeMonth} và {minDay} giờ ở đầu kia của năm.",
      "{city} nằm ở vĩ độ {lat}, nơi độ dài ngày chạy từ {minDay} đến {maxDay} giờ trong năm — đó là ngân sách ánh sáng mà cây trồng phải xoay xở, dù đất có ra sao.",
      "Ánh sáng ban ngày ở {city} dao động giữa {maxDay} giờ giữa mùa hè và {minDay} giờ giữa mùa đông, và chính biên độ ấy quyết định cây ngày dài hay ngày ngắn nào mới ra hoa được ở đây.",
    ],
  },
};
