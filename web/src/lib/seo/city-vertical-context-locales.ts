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
  },
};
