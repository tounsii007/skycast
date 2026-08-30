// Sentence templates for the derived per-city climate facts (climate-city-facts.ts).
//
// A language missing here does not get the paragraph — one English paragraph inside a localized
// page is worse than none.
//
// PLACEHOLDERS, per kind:
//   heatingDeep                {city} {hdd} {cdd} {base}
//   coolingHeavy               {city} {hdd} {cdd} {base} {share}
//   bothLoads                  {city} {hdd} {cdd} {base}
//   rainConcentrated           {city} {share}
//   rainEven                   {city} {share}
//   swingWide / swingNarrow    {city} {swing}
//   cappedFreezing / cappedMild {city} {cap}
//   fitClear / fitNoisy        {city} {r2} {years}
//
// WHAT NO SENTENCE MAY SAY, because the page prints it: the twelve monthly temperature normals,
// the annual anomaly and its direction, the baseline label, the precipitation anomaly in percent,
// the wettest and driest month or their millimetres, the annual precipitation total, the warmest
// and coldest days on record with their dates and values, the warmest night, the threshold-day
// counts — and the warming trend's SLOPE, its total change and its first and last year, all of
// which appear twice over between the trend panel and the FAQ. Only the degree-day balance, the
// seasonal concentration of the rain, the widest daily range, the coldest day's ceiling and the
// fit of the trend line are new.
//
// {share} AND {base} ARRIVE FINISHED. The percent sign is set tight in six languages and after a
// protected space in twenty-eight, and the degree sign always follows a protected space; both are
// written by the engine so no template has to carry the rule. A template therefore writes `{share}`
// and never a per-cent sign of its own.
//
// House typography (seo/typography.guard.test.ts): the EN-dash languages break with " – ", the
// rest with " — ", Japanese and Chinese with "——" and no spaces. English is British throughout.
import type { ClimateCityFactDict } from "./climate-city-facts";
import type { PageLang } from "./i18n-seo";

export const CLIMATE_CITY_FACT_DATA: Partial<Record<PageLang, ClimateCityFactDict>> = {
  en: {
    rainConcentrated:
      "The rain arrives in a season rather than across the year: the three wettest consecutive months carry about {share} of the annual total, where an even spread would put a quarter there. The practical consequence is that the annual average badly describes most individual months in {city} — the rest of the year is drier than that figure suggests.",
    rainEven:
      "Rainfall is spread about as evenly as a year allows — the three wettest consecutive months hold only some {share} of the total, against the quarter a perfectly flat year would give. There is no dry season in {city} to plan around and no wet one to avoid, and the annual figure is a fair description of very nearly any month.",
    swingWide:
      "The widest single day in the record moved {swing} between its coldest and warmest hour. A range like that is the signature of dry air under clear skies: with little moisture to hold the afternoon's heat, the ground radiates it back out after sunset, and one date ends up carrying two seasons' worth of temperature.",
    swingNarrow:
      "Even the most extreme day in the record moved only {swing} from its coldest hour to its warmest. Water does that — a nearby sea or a reliably humid air mass stores the day's heat and returns it overnight — so the daily rhythm in {city} stays inside a band that most inland places never manage.",
    cappedFreezing:
      "There is a day in the record whose highest temperature was {cap}: not a cold night, but a full day that never rose above freezing. That is a different measurement from the coldest temperature ever reached. It describes how long the cold held rather than how deep it went, and it is the figure that decides whether snow lies or melts.",
    cappedMild:
      "The coldest day ever recorded in {city} still reached {cap} at its warmest. That ceiling, rather than any average, is what makes the climate readable at a glance: there is no version of the year in which the afternoon turns genuinely cold, which settles a great many practical questions for all twelve months at once.",
    fitClear:
      "Across {years} years the warming line reaches an R² of about {r2} — a high figure for a single location, where one volcanic summer or one blocking winter can dominate a decade on its own. The record in {city} is unusually orderly for this scale: the signal is not being read out of noise.",
    fitNoisy:
      "Over {years} years the trend line accounts for an R² of only about {r2}. That is not an argument against the trend — it means individual years in {city} are governed far more by circulation than by the slow background shift, so any two consecutive years, compared with each other, say almost nothing at all.",
  },
  de: {
    rainConcentrated:
      "Der Regen kommt in einer Jahreszeit und nicht über das Jahr verteilt: Die drei feuchtesten aufeinanderfolgenden Monate tragen etwa {share} der Jahressumme, wo eine gleichmäßige Verteilung ein Viertel ergäbe. Praktisch heißt das, dass der Jahresmittelwert die meisten einzelnen Monate in {city} schlecht beschreibt – der Rest des Jahres ist trockener, als diese Zahl nahelegt.",
    rainEven:
      "Der Niederschlag verteilt sich so gleichmäßig, wie ein Jahr es zulässt – auf die drei feuchtesten aufeinanderfolgenden Monate entfallen nur rund {share} der Summe, gegenüber dem Viertel eines völlig flachen Jahres. In {city} gibt es keine Trockenzeit, um die man planen müsste, und keine Regenzeit, die man meiden könnte; der Jahreswert beschreibt nahezu jeden Monat zutreffend.",
    swingWide:
      "Der weiteste einzelne Tag der Reihe bewegte sich um {swing} zwischen seiner kältesten und seiner wärmsten Stunde. Eine solche Spanne ist die Handschrift trockener Luft unter klarem Himmel: Weil kaum Feuchte die Nachmittagswärme hält, strahlt der Boden sie nach Sonnenuntergang wieder ab – und ein einziges Datum trägt am Ende die Temperatur zweier Jahreszeiten.",
    swingNarrow:
      "Selbst der extremste Tag der Reihe bewegte sich nur um {swing} von seiner kältesten zu seiner wärmsten Stunde. Das macht das Wasser – ein nahes Meer oder eine verlässlich feuchte Luftmasse speichert die Tageswärme und gibt sie über Nacht zurück –, und deshalb bleibt der Tagesgang in {city} in einem Band, das die meisten Orte im Binnenland nie erreichen.",
    cappedFreezing:
      "In der Reihe steht ein Tag, dessen Höchstwert {cap} betrug: keine kalte Nacht, sondern ein ganzer Tag, der nie über den Gefrierpunkt kam. Das ist eine andere Messung als die tiefste je erreichte Temperatur. Sie beschreibt, wie lange die Kälte hielt, nicht wie tief sie reichte – und sie entscheidet darüber, ob Schnee liegen bleibt oder schmilzt.",
    cappedMild:
      "Der kälteste je in {city} gemessene Tag erreichte in seiner wärmsten Stunde noch {cap}. Diese Obergrenze macht das Klima auf einen Blick lesbar, und kein Mittelwert leistet das: Es gibt keine Fassung des Jahres, in der der Nachmittag wirklich kalt wird – was eine ganze Reihe praktischer Fragen für alle zwölf Monate auf einmal beantwortet.",
    fitClear:
      "Über {years} Jahre erreicht die Erwärmungsgerade ein Bestimmtheitsmaß von etwa {r2} – ein hoher Wert für einen einzelnen Ort, an dem ein Vulkansommer oder ein blockierter Winter allein ein Jahrzehnt prägen kann. Die Reihe in {city} ist für diese Größenordnung ungewöhnlich geordnet: Das Signal wird hier nicht mühsam aus dem Rauschen gelesen.",
    fitNoisy:
      "Über {years} Jahre erklärt die Trendgerade nur ein Bestimmtheitsmaß von etwa {r2}. Das spricht nicht gegen den Trend – es heißt, dass die einzelnen Jahre in {city} weit stärker von der Zirkulation bestimmt werden als von der langsamen Grundverschiebung. Zwei aufeinanderfolgende Jahre miteinander verglichen sagen deshalb so gut wie nichts.",
  },
  es: {
    rainConcentrated:
      "La lluvia llega en una estación y no repartida por el año: los tres meses consecutivos más húmedos concentran cerca del {share} del total anual, frente a la cuarta parte que dejaría ahí un reparto uniforme. La consecuencia práctica es que la media anual describe muy mal la mayoría de los meses de {city} — el resto del año es más seco de lo que esa cifra sugiere.",
    rainEven:
      "La precipitación se reparte con toda la uniformidad que un año permite: los tres meses consecutivos más húmedos reúnen solo un {share} del total, frente a la cuarta parte que daría un año perfectamente plano. En {city} no hay estación seca en torno a la que planificar ni estación húmeda que convenga evitar, y la cifra anual describe bien casi cualquier mes.",
    swingWide:
      "El día de mayor amplitud de toda la serie recorrió {swing} entre su hora más fría y su hora más cálida. Un recorrido así es la firma del aire seco bajo cielos despejados: con poca humedad que retenga el calor de la tarde, el suelo lo irradia de vuelta al cielo tras la puesta de sol y una sola fecha acaba abarcando la temperatura de dos estaciones.",
    swingNarrow:
      "Incluso el día más extremo de la serie se movió solo {swing} desde su hora más fría hasta la más cálida. Eso lo hace el agua — un mar cercano o una masa de aire constantemente húmeda almacena el calor del día y lo devuelve de noche —, y así el ritmo diario de {city} se mantiene en una banda que la mayoría de los lugares del interior no alcanza nunca.",
    cappedFreezing:
      "Hay en la serie un día cuya temperatura máxima fue de {cap}: no una noche fría, sino una jornada entera que nunca pasó del punto de congelación. Es una medición distinta de la temperatura más baja jamás registrada. Describe cuánto duró el frío y no hasta dónde bajó, y es la cifra que decide si la nieve cuaja o se derrite.",
    cappedMild:
      "El día más frío jamás registrado en {city} alcanzó aun así {cap} en su hora más cálida. Ese techo, y no ninguna media, es lo que hace el clima legible de un vistazo: no existe una versión del año en la que la tarde llegue a ser realmente fría, lo que zanja de golpe muchísimas cuestiones prácticas para los doce meses.",
    fitClear:
      "A lo largo de {years} años la recta de calentamiento alcanza un R² de en torno a {r2} — una cifra alta para un solo emplazamiento, donde un verano volcánico o un invierno de bloqueo puede dominar por sí solo una década entera. La serie de {city} resulta insólitamente ordenada para esta escala: la señal no hay que arrancarla del ruido.",
    fitNoisy:
      "A lo largo de {years} años la recta de tendencia solo explica un R² de alrededor de {r2}. Eso no es un argumento contra la tendencia — significa que los años concretos de {city} los gobierna mucho más la circulación que el lento desplazamiento de fondo, de modo que dos años consecutivos, comparados entre sí, no dicen prácticamente nada.",
  },
  fr: {
    rainConcentrated:
      "La pluie arrive en saison plutôt que tout au long de l'année : les trois mois consécutifs les plus arrosés portent près de {share} du cumul annuel, là où une répartition régulière n'en mettrait qu'un quart. Conséquence pratique, à {city} la moyenne annuelle décrit très mal la plupart des mois pris un à un — le reste de l'année est plus sec que ce chiffre ne le laisse croire.",
    rainEven:
      "Les précipitations se répartissent aussi régulièrement qu'une année le permet : les trois mois consécutifs les plus arrosés n'en retiennent que {share}, contre le quart qu'une année parfaitement plate donnerait. Il n'y a à {city} ni saison sèche autour de laquelle s'organiser ni saison des pluies à éviter, et le chiffre annuel décrit fidèlement à peu près n'importe quel mois.",
    swingWide:
      "La journée la plus contrastée de toute la série a varié de {swing} entre son heure la plus froide et son heure la plus chaude. Une telle amplitude est la signature de l'air sec sous ciel dégagé : faute d'humidité pour retenir la chaleur de l'après-midi, le sol la renvoie vers le ciel après le coucher du soleil, et une seule date finit par porter la température de deux saisons.",
    swingNarrow:
      "Même la journée la plus extrême de la série n'a varié que de {swing} de son heure la plus froide à son heure la plus chaude. C'est l'œuvre de l'eau — une mer proche ou une masse d'air constamment humide emmagasine la chaleur du jour et la restitue la nuit —, si bien que le rythme quotidien de {city} reste dans une plage que la plupart des sites de l'intérieur n'atteignent jamais.",
    cappedFreezing:
      "La série contient une journée dont la température maximale a été de {cap} : non pas une nuit froide, mais un jour entier qui n'est jamais repassé au-dessus de zéro. C'est une tout autre mesure que la température la plus basse jamais atteinte : elle dit combien de temps le froid a tenu et non jusqu'où il est descendu, et c'est elle qui décide si la neige reste ou fond.",
    cappedMild:
      "La journée la plus froide jamais enregistrée à {city} a tout de même atteint {cap} à son heure la plus chaude. C'est ce plafond, et non une moyenne quelconque, qui rend le climat lisible d'un coup d'œil : il n'existe aucune version de l'année où l'après-midi devienne réellement froid, ce qui règle d'un seul coup quantité de questions pratiques pour les douze mois.",
    fitClear:
      "Sur {years} ans, la droite de réchauffement atteint un R² d'environ {r2} — une valeur élevée pour un seul site, où un seul été volcanique ou un seul hiver de blocage peut dominer une décennie entière. La série de {city} est exceptionnellement régulière à cette échelle : le signal n'a pas à y être arraché au bruit.",
    fitNoisy:
      "Sur {years} ans, la droite de tendance n'explique qu'un R² d'environ {r2}. Ce n'est pas un argument contre la tendance — cela signifie qu'à {city} les années prises une à une sont bien davantage gouvernées par la circulation que par le lent glissement de fond, si bien que deux années consécutives, comparées l'une à l'autre, ne disent pour ainsi dire rien.",
  },
  it: {
    rainConcentrated:
      "La pioggia arriva in una stagione anziché distribuirsi sull'anno: i tre mesi consecutivi più piovosi portano circa il {share} del totale annuo, là dove una distribuzione uniforme ne lascerebbe un quarto. La conseguenza pratica è che la media annua descrive assai male la maggior parte dei singoli mesi di {city} — il resto dell'anno è più asciutto di quanto quella cifra lasci intendere.",
    rainEven:
      "Le precipitazioni si distribuiscono con tutta la regolarità che un anno consente: i tre mesi consecutivi più piovosi trattengono solo il {share} del totale, contro il quarto che darebbe un anno perfettamente piatto. A {city} non c'è una stagione secca su cui organizzarsi né una stagione delle piogge da evitare, e il dato annuo descrive fedelmente quasi ogni mese.",
    swingWide:
      "La giornata di maggiore escursione dell'intera serie ha oscillato di {swing} fra l'ora più fredda e quella più calda. Un'ampiezza simile è la firma dell'aria secca sotto cielo sereno: con poca umidità a trattenere il calore del pomeriggio, il suolo lo irradia verso il cielo dopo il tramonto, e una sola data finisce per contenere la temperatura di due stagioni.",
    swingNarrow:
      "Perfino il giorno più estremo della serie ha oscillato di soli {swing} dall'ora più fredda a quella più calda. È merito dell'acqua — un mare vicino o una massa d'aria stabilmente umida immagazzina il calore del giorno e lo restituisce di notte —, e così il ritmo quotidiano di {city} resta entro una fascia che la maggior parte delle località dell'entroterra non raggiunge mai.",
    cappedFreezing:
      "Nella serie c'è un giorno la cui temperatura massima è stata di {cap}: non una notte fredda, ma un'intera giornata che non è mai salita sopra lo zero. È una misura diversa dalla temperatura più bassa mai raggiunta: dice quanto è durato il freddo, non quanto in basso è sceso, ed è il dato che decide se la neve resta al suolo o si scioglie.",
    cappedMild:
      "Il giorno più freddo mai registrato a {city} ha comunque toccato {cap} nella sua ora più calda. È quel tetto, e non una media qualsiasi, a rendere il clima leggibile a colpo d'occhio: non esiste una versione dell'anno in cui il pomeriggio diventi davvero freddo, il che risolve in un colpo solo parecchie questioni pratiche per tutti e dodici i mesi.",
    fitClear:
      "Nell'arco di {years} anni la retta di riscaldamento raggiunge un R² di circa {r2} — un valore alto per una singola località, dove una sola estate vulcanica o un solo inverno di blocco può dominare un intero decennio. La serie di {city} è insolitamente ordinata per questa scala: il segnale non va estratto a fatica dal rumore.",
    fitNoisy:
      "Nell'arco di {years} anni la retta di tendenza spiega un R² di appena {r2}. Non è un argomento contro la tendenza — significa che i singoli anni a {city} sono governati molto più dalla circolazione che dal lento slittamento di fondo, sicché due annate consecutive, messe a confronto, non dicono quasi nulla.",
  },
  pt: {
    rainConcentrated:
      "A chuva vem numa estação e não repartida pelo ano: os três meses seguidos mais chuvosos levam cerca de {share} do total anual, quando uma distribuição uniforme deixaria aí um quarto. A consequência prática é que a média anual descreve muito mal a maioria dos meses de {city} — o resto do ano é mais seco do que esse número faz crer.",
    rainEven:
      "A precipitação reparte-se com toda a regularidade que um ano permite: os três meses seguidos mais chuvosos ficam apenas com {share} do total, contra o quarto que daria um ano perfeitamente plano. Em {city} não há estação seca em torno da qual planear nem estação das chuvas a evitar, e o valor anual descreve com justeza praticamente qualquer mês.",
    swingWide:
      "O dia de maior amplitude de toda a série variou {swing} entre a hora mais fria e a mais quente. Uma variação assim é a assinatura do ar seco sob céu limpo: com pouca humidade a segurar o calor da tarde, o solo devolve-o ao céu depois do pôr do sol e uma só data acaba por conter a temperatura de duas estações.",
    swingNarrow:
      "Mesmo o dia mais extremo da série variou apenas {swing} da hora mais fria para a mais quente. É obra da água — um mar próximo ou uma massa de ar sempre húmida guarda o calor do dia e devolve-o durante a noite —, e por isso o ritmo diário de {city} mantém-se dentro de uma faixa que a maioria dos lugares do interior nunca consegue.",
    cappedFreezing:
      "Há na série um dia cuja temperatura máxima foi de {cap}: não uma noite fria, mas um dia inteiro que nunca subiu acima do ponto de congelação. É uma medição diferente da temperatura mais baixa alguma vez atingida: diz quanto tempo o frio aguentou e não até onde desceu, e é o número que decide se a neve fica ou derrete.",
    cappedMild:
      "O dia mais frio alguma vez registado em {city} chegou ainda assim a {cap} na sua hora mais quente. É esse teto, e não qualquer média, que torna o clima legível num relance: não existe uma versão do ano em que a tarde arrefeça a sério, o que resolve de uma vez muitas questões práticas para os doze meses.",
    fitClear:
      "Ao longo de {years} anos a reta de aquecimento chega a um R² de cerca de {r2} — um valor alto para um único local, onde um verão vulcânico ou um inverno de bloqueio consegue dominar sozinho uma década inteira. A série de {city} é invulgarmente ordenada para esta escala: o sinal não tem de ser arrancado ao ruído.",
    fitNoisy:
      "Ao longo de {years} anos a reta de tendência explica um R² de apenas {r2}. Isso não é um argumento contra a tendência — significa que os anos tomados um a um em {city} são governados muito mais pela circulação do que pelo lento deslocamento de fundo, pelo que dois anos seguidos, comparados um com o outro, não dizem quase nada.",
  },
  nl: {
    rainConcentrated:
      "De regen valt in één seizoen en ligt niet verspreid over het jaar: de drie natste opeenvolgende maanden zijn goed voor ongeveer {share} van de jaarsom, waar een gelijkmatige verdeling op een kwart zou uitkomen. Het praktische gevolg is dat het jaargemiddelde de meeste afzonderlijke maanden in {city} slecht beschrijft – de rest van het jaar is droger dan dat cijfer doet vermoeden.",
    rainEven:
      "De neerslag is zo gelijkmatig verdeeld als een jaar toelaat – de drie natste opeenvolgende maanden zijn samen goed voor niet meer dan ongeveer {share} van het totaal, tegenover het kwart van een volmaakt vlak jaar. Er is in {city} geen droog seizoen waar je omheen kunt plannen en geen nat seizoen dat je moet mijden, en het jaarcijfer is een eerlijke beschrijving van vrijwel elke maand.",
    swingWide:
      "De dag met het grootste verschil in de hele reeks bewoog {swing} tussen zijn koudste en zijn warmste uur. Een dergelijke schommeling is het handschrift van droge lucht onder een heldere hemel: er is te weinig vocht om de middagwarmte vast te houden, dus straalt de bodem die na zonsondergang weer uit – en één datum draagt uiteindelijk de temperatuur van twee seizoenen.",
    swingNarrow:
      "Zelfs de meest extreme dag uit de reeks bewoog maar {swing} van zijn koudste naar zijn warmste uur. Dat doet het water – een zee in de buurt of een constant vochtige luchtmassa slaat de warmte van de dag op en geeft die in de nacht terug – en daardoor blijft het dagritme in {city} binnen een bandbreedte die de meeste plaatsen in het binnenland nooit bereiken.",
    cappedFreezing:
      "In de reeks staat een dag waarvan de hoogste temperatuur {cap} was: geen koude nacht, maar een hele dag die nooit boven het vriespunt uitkwam. Dat is een andere meting dan de laagste ooit bereikte temperatuur. Ze beschrijft hoe lang de kou aanhield en niet hoe diep die ging, en ze bepaalt of sneeuw blijft liggen of wegsmelt.",
    cappedMild:
      "De koudste dag die ooit in {city} is gemeten, kwam op zijn warmste moment nog tot {cap}. Juist die bovengrens maakt het klimaat in één oogopslag leesbaar, en geen gemiddelde doet dat: er bestaat geen versie van het jaar waarin de middag echt koud wordt – wat een hele reeks praktische vragen voor alle twaalf maanden tegelijk beantwoordt.",
    fitClear:
      "Over een reeks van {years} jaar haalt de opwarmingslijn een R² van ongeveer {r2} – een hoge waarde voor één enkele locatie, waar een vulkaanzomer of een blokkerende winter in zijn eentje een decennium kan tekenen. De reeks van {city} is voor deze schaal ongewoon regelmatig: het signaal hoeft hier niet moeizaam uit de ruis te worden gehaald.",
    fitNoisy:
      "Over een reeks van {years} jaar komt de trendlijn niet verder dan een R² van ongeveer {r2}. Dat pleit niet tegen de trend – het betekent dat de afzonderlijke jaren in {city} veel sterker door de circulatie worden bepaald dan door de trage achtergrondverschuiving. Twee opeenvolgende jaren, met elkaar vergeleken, zeggen daardoor vrijwel niets.",
  },
  pl: {
    rainConcentrated:
      "Deszcz przychodzi tu w jednej porze roku, a nie równo przez cały rok: na trzy najwilgotniejsze kolejne miesiące przypada około {share} sumy rocznej, podczas gdy równomierny rozkład dałby czwartą część. W praktyce znaczy to, że średnia roczna źle opisuje pojedyncze miesiące – {city} przez resztę roku dostaje wyraźnie mniej, niż ta liczba obiecuje.",
    rainEven:
      "Opady rozkładają się tak równo, jak rok na to pozwala – na trzy najwilgotniejsze kolejne miesiące przypada tylko około {share} sumy, wobec czwartej części, którą dałby rok zupełnie płaski. {city} nie ma pory suchej, którą trzeba by uwzględniać w planach, ani pory deszczowej, której warto by unikać, a wartość roczna trafnie opisuje niemal każdy miesiąc.",
    swingWide:
      "Dzień o najszerszej rozpiętości w całym zapisie zmienił temperaturę o {swing} między swoją najzimniejszą a najcieplejszą godziną. Taka rozpiętość to znak rozpoznawczy suchego powietrza pod bezchmurnym niebem: skoro prawie nie ma wilgoci, która zatrzymałaby popołudniowe ciepło, grunt wypromieniowuje je z powrotem po zachodzie słońca, a jedna data niesie ostatecznie temperaturę dwóch pór roku.",
    swingNarrow:
      "Nawet najbardziej skrajny dzień w zapisie zmienił temperaturę tylko o {swing} od najzimniejszej do najcieplejszej godziny. Robi to woda – pobliskie morze albo niezmiennie wilgotna masa powietrza gromadzi dzienne ciepło i oddaje je nocą – i dlatego {city} trzyma dobowy rytm w paśmie, którego większość miejsc w głębi lądu nigdy nie osiąga.",
    cappedFreezing:
      "W zapisie jest dzień, którego najwyższa temperatura wyniosła {cap}: nie zimna noc, lecz cała doba, w której temperatura ani razu nie przekroczyła zera. To inny pomiar niż najniższa kiedykolwiek osiągnięta temperatura – mówi, jak długo mróz się utrzymał, a nie jak głęboko sięgnął, i to on rozstrzyga, czy śnieg leży, czy topnieje.",
    cappedMild:
      "Najzimniejszy dzień całego zapisu sięgnął w swojej najcieplejszej godzinie mimo wszystko {cap}. To właśnie ten pułap, a nie żadna średnia, czyni tutejszy klimat czytelnym na pierwszy rzut oka: {city} nie ma takiej wersji roku, w której popołudnie robiłoby się naprawdę zimne – co naraz odpowiada na sporo praktycznych pytań o wszystkie dwanaście miesięcy.",
    fitClear:
      "W ciągu {years} lat prosta ocieplenia osiąga współczynnik determinacji R² na poziomie około {r2} – wartość wysoką jak na pojedyncze miejsce, gdzie jedno wulkaniczne lato albo jedna zablokowana zima potrafi sama zdominować dekadę. {city} ma zapis niezwykle uporządkowany jak na tę skalę: sygnału nie trzeba tu mozolnie wyczytywać z szumu.",
    fitNoisy:
      "W ciągu {years} lat prosta trendu wyjaśnia zaledwie niewielką część rozrzutu między latami – R² wynosi tu około {r2}. To nie argument przeciwko trendowi: {city} jest miejscem, w którym poszczególnymi latami rządzi o wiele bardziej cyrkulacja niż powolne przesunięcie tła, więc dwa kolejne lata zestawione ze sobą nie mówią prawie nic.",
  },
  ru: {
    rainConcentrated:
      "{city} получает дождь одним сезоном, а не равномерно в течение года: на три самых влажных месяца подряд приходится около {share} годовой суммы, тогда как при ровном распределении там оказалась бы четверть. Отсюда практический вывод: годовое среднее плохо описывает отдельный месяц, потому что остальная часть года суше, чем эта цифра обещает.",
    rainEven:
      "Осадки распределены так ровно, как это вообще возможно в пределах года: на три самых влажных месяца подряд ложится лишь около {share} суммы против четверти, которую дал бы совершенно ровный год. {city} живёт без сухого сезона, который приходилось бы закладывать в планы, и без дождливого, которого стоило бы избегать, а годовая цифра честно описывает почти любой месяц.",
    swingWide:
      "В день с самым большим суточным размахом за весь ряд наблюдений разница между самым холодным и самым тёплым часом составила {swing}. Такой размах — почерк сухого воздуха под ясным небом: удерживать дневное тепло почти нечем, и после захода солнца земля излучает его обратно, так что одна календарная дата успевает вместить температуры двух сезонов.",
    swingNarrow:
      "Даже в самый экстремальный день ряда между самым холодным и самым тёплым часом уместилось всего {swing}. Так работает вода: близкое море или стабильно влажная воздушная масса запасает дневное тепло и возвращает его ночью — и потому {city} держит суточный ход в полосе, которая большинству мест в глубине материка недоступна.",
    cappedFreezing:
      "В ряду наблюдений есть день, чей максимум составил {cap}: не холодная ночь, а целые сутки, которые так и не поднялись выше нуля. Это уже не самая низкая когда-либо зафиксированная температура, а совсем другая величина: она говорит, как долго держался холод, а не как глубоко он ушёл, и именно от неё зависит, ляжет снег или растает.",
    cappedMild:
      "Даже самый холодный день за всю историю наблюдений в свой самый тёплый час добрался до {cap}: {city} не знает варианта года, в котором дневные часы становятся по-настоящему холодными. Такой потолок, а не среднее значение, делает климат понятным с первого взгляда и разом закрывает множество бытовых вопросов на все двенадцать месяцев.",
    fitClear:
      "На {years}-летнем отрезке прямая потепления даёт коэффициент детерминации около {r2} — высокая величина для одной точки, где вулканическое лето или одна зима с устойчивым блокированием способны в одиночку задать целое десятилетие. Для такого масштаба {city} держит необычно упорядоченный ряд: сигнал здесь не приходится вычитывать из шума.",
    fitNoisy:
      "На {years}-летнем отрезке коэффициент детерминации линии тренда составляет всего около {r2}. Против самого тренда это не довод: просто в отдельные годы {city} подчиняется скорее циркуляции, чем медленному фоновому сдвигу, и потому два соседних года при сравнении друг с другом не говорят почти ничего.",
  },
  uk: {
    rainConcentrated:
      "{city} отримує дощ одним сезоном, а не рівномірно протягом року: на три найвологіші місяці поспіль припадає близько {share} річної суми, тоді як за рівного розподілу там опинилася б чверть. Звідси практичний висновок: річне середнє погано описує окремий місяць, бо решта року тут сухіша, ніж обіцяє ця цифра.",
    rainEven:
      "Опади розподілені так рівно, як це взагалі можливо в межах року: на три найвологіші місяці поспіль лягає лише близько {share} суми проти чверті, яку дав би цілком рівний рік. {city} живе без сухого сезону, який доводилося б закладати в плани, і без дощового, якого варто було б уникати, а річна цифра чесно описує майже будь-який місяць.",
    swingWide:
      "У день з найбільшим добовим розмахом за весь ряд спостережень різниця між найхолоднішою і найтеплішою годиною склала {swing}. Такий розмах — почерк сухого повітря під ясним небом: вологи, яка втримала б денне тепло, майже немає, тож після заходу сонця земля випромінює його назад, і одна календарна дата вміщує температури двох сезонів.",
    swingNarrow:
      "Навіть у найекстремальніший день ряду між найхолоднішою і найтеплішою годиною вмістилося лише {swing}. Так працює вода: близьке море або стабільно волога повітряна маса запасає денне тепло і вночі повертає його — і тому {city} тримає добовий хід у смузі, якої більшості місць у глибині материка не дістається.",
    cappedFreezing:
      "У ряду спостережень є день, чий максимум становив {cap}: не холодна ніч, а ціла доба, яка так і не піднялася вище нуля. Це вже не найнижча будь-коли зафіксована температура, а зовсім інша величина: вона говорить, як довго тримався холод, а не як глибоко він сягнув, і саме від неї залежить, чи ляже сніг, чи розтане.",
    cappedMild:
      "Навіть найхолодніший день за всю історію спостережень у свою найтеплішу годину сягнув {cap}: {city} не знає варіанта року, в якому денні години стають по-справжньому холодними. Саме ця стеля, а не середнє значення, робить клімат зрозумілим з першого погляду і заразом закриває безліч побутових питань на всі дванадцять місяців.",
    fitClear:
      "На {years}-річному відрізку пряма потепління дає коефіцієнт детермінації близько {r2} — висока величина для однієї точки, де вулканічне літо чи одна зима з атмосферним блокуванням здатні самотужки задати ціле десятиліття. Для такого масштабу {city} веде незвично впорядкований ряд: сигнал тут не доводиться вичитувати з шуму.",
    fitNoisy:
      "На {years}-річному відрізку коефіцієнт детермінації лінії тренду становить лише близько {r2}. Проти самого тренду це не доказ: просто в окремі роки {city} залежить радше від циркуляції, ніж від повільного фонового зсуву, і тому два сусідні роки, порівняні між собою, не говорять майже нічого.",
  },
  ro: {
    rainConcentrated:
      "Ploaia vine într-un sezon, nu întinsă pe tot parcursul anului: cele mai ploioase trei luni consecutive strâng circa {share} din totalul anual, față de sfertul pe care l-ar lăsa o repartiție uniformă. Consecința practică este că media anuală descrie foarte prost majoritatea lunilor luate una câte una la {city} — restul anului este mai uscat decât sugerează cifra aceea.",
    rainEven:
      "Precipitațiile se împart cu toată regularitatea pe care un an o îngăduie: cele mai ploioase trei luni consecutive rețin doar {share} din total, față de sfertul pe care l-ar da un an perfect neted. La {city} nu există un sezon secetos în jurul căruia să îți faci planurile și niciun sezon ploios de ocolit, iar cifra anuală descrie corect aproape orice lună.",
    swingWide:
      "Ziua cu cea mai mare variație din toată seria s-a mișcat cu {swing} între ora cea mai rece și cea mai caldă. O asemenea amplitudine este semnătura aerului uscat sub cer senin: cum aerul are puțină umezeală care să rețină căldura după-amiezii, solul o radiază înapoi spre cer după apus, iar o singură dată de calendar ajunge să poarte temperatura a două anotimpuri.",
    swingNarrow:
      "Chiar și ziua cea mai extremă din serie s-a mișcat doar cu {swing} de la ora cea mai rece la cea mai caldă. Apa face asta — o mare apropiată sau o masă de aer constant umedă înmagazinează căldura zilei și o dă înapoi peste noapte —, așa că mersul zilnic la {city} rămâne într-o bandă pe care cele mai multe locuri din interiorul continentului nu o ating niciodată.",
    cappedFreezing:
      "În serie există o zi a cărei temperatură maximă a fost de {cap}: nu o noapte rece, ci o zi întreagă care nu a urcat niciodată peste punctul de îngheț. Este o măsurătoare diferită de cea mai scăzută temperatură atinsă vreodată: arată cât a ținut frigul, nu cât de adânc a coborât, și este cifra care hotărăște dacă zăpada rămâne sau se topește.",
    cappedMild:
      "Cea mai rece zi înregistrată vreodată la {city} a ajuns totuși la {cap} în ora ei cea mai caldă. Acest plafon, și nu vreo medie, face climatul ușor de citit dintr-o privire: nu există o variantă a anului în care după-amiaza să devină cu adevărat rece, ceea ce lămurește dintr-odată o mulțime de întrebări practice pentru toate cele douăsprezece luni.",
    fitClear:
      "Pe parcursul a {years} de ani, dreapta de încălzire ajunge la un R² de aproximativ {r2} — o valoare mare pentru o singură localitate, unde o vară vulcanică sau o iarnă cu blocaj poate domina singură un deceniu întreg. Seria de la {city} este neobișnuit de ordonată pentru această scară: semnalul nu trebuie scos cu greu din zgomot.",
    fitNoisy:
      "Pe parcursul a {years} de ani, dreapta de tendință explică un R² de doar {r2}. Asta nu este un argument împotriva tendinței — înseamnă că anii luați unul câte unul la {city} sunt guvernați mult mai mult de circulație decât de lenta deplasare de fond, așa că doi ani consecutivi, comparați între ei, nu spun mai nimic.",
  },
  el: {
    rainConcentrated:
      "Η βροχή έρχεται σε εποχή και όχι απλωμένη σε όλη τη χρονιά: οι τρεις πιο υγροί συνεχόμενοι μήνες κουβαλούν περίπου {share} του ετήσιου συνόλου, εκεί όπου μια ομοιόμορφη κατανομή θα άφηνε το ένα τέταρτο. Πρακτικά, στην πόλη {city} ο ετήσιος μέσος περιγράφει άσχημα τον κάθε μήνα ξεχωριστά — ο υπόλοιπος χρόνος είναι πιο στεγνός από ό,τι υπόσχεται αυτό το νούμερο.",
    rainEven:
      "Η βροχή είναι μοιρασμένη όσο πιο ομοιόμορφα επιτρέπει μια χρονιά — οι τρεις πιο υγροί συνεχόμενοι μήνες κρατούν μόλις {share} του συνόλου, απέναντι στο ένα τέταρτο που θα έδινε μια εντελώς επίπεδη χρονιά. Στην πόλη {city} δεν υπάρχει ξηρή εποχή που να χρειάζεται προγραμματισμό ούτε υγρή που να αξίζει να αποφευχθεί, και το ετήσιο νούμερο περιγράφει σωστά σχεδόν κάθε μήνα.",
    swingWide:
      "Η μέρα με το μεγαλύτερο εύρος σε ολόκληρη τη σειρά άφησε {swing} ανάμεσα στην ψυχρότερη και τη θερμότερη ώρα της. Ένα τέτοιο εύρος είναι η υπογραφή του ξηρού αέρα κάτω από καθαρό ουρανό: χωρίς υγρασία να κρατήσει τη ζέστη του απογεύματος, το έδαφος την ακτινοβολεί πίσω μετά τη δύση, και μία ημερομηνία καταλήγει να κουβαλά τη θερμοκρασία δύο εποχών.",
    swingNarrow:
      "Ακόμα και η πιο ακραία μέρα της σειράς άφησε μόλις {swing} ανάμεσα στην ψυχρότερη και τη θερμότερη ώρα της. Αυτό το κάνει το νερό — μια κοντινή θάλασσα ή μια σταθερά υγρή αέρια μάζα αποθηκεύει τη ζέστη της ημέρας και την επιστρέφει τη νύχτα — και έτσι ο ημερήσιος ρυθμός στην πόλη {city} μένει σε μια ζώνη που τα περισσότερα ηπειρωτικά μέρη δεν πετυχαίνουν ποτέ.",
    cappedFreezing:
      "Υπάρχει στη σειρά μια μέρα με ανώτατη θερμοκρασία {cap}: όχι μια κρύα νύχτα, αλλά μια ολόκληρη μέρα που δεν ανέβηκε ποτέ πάνω από το μηδέν. Πρόκειται για άλλη μέτρηση από τη χαμηλότερη θερμοκρασία που σημειώθηκε ποτέ. Λέει πόσο κράτησε το κρύο και όχι πόσο βαθιά έφτασε, και είναι το μέγεθος που κρίνει αν το χιόνι στρώνει ή λιώνει.",
    cappedMild:
      "Η πιο κρύα μέρα που καταγράφηκε ποτέ στην πόλη {city} έφτασε στη θερμότερη ώρα της τους {cap}. Αυτό το ταβάνι, και όχι κάποιος μέσος όρος, κάνει το κλίμα ευανάγνωστο με μια ματιά: δεν υπάρχει εκδοχή της χρονιάς στην οποία το απόγευμα γίνεται πραγματικά κρύο, κάτι που τακτοποιεί πολλά πρακτικά ζητήματα και για τους δώδεκα μήνες μαζί.",
    fitClear:
      "Σε {years} χρόνια η ευθεία της θέρμανσης φτάνει σε συντελεστή προσδιορισμού γύρω στο {r2} — υψηλή τιμή για μία μόνο τοποθεσία, όπου ένα ηφαιστειακό καλοκαίρι ή ένας χειμώνας με μπλοκάρισμα μπορεί από μόνο του να ορίσει μια δεκαετία. Η σειρά στην πόλη {city} είναι ασυνήθιστα τακτική για αυτή την κλίμακα: το σήμα δεν διαβάζεται με το ζόρι μέσα από τον θόρυβο.",
    fitNoisy:
      "Σε {years} χρόνια η γραμμή τάσης φτάνει σε συντελεστή προσδιορισμού μόλις γύρω στο {r2}. Αυτό δεν είναι επιχείρημα κατά της τάσης — σημαίνει ότι τα μεμονωμένα χρόνια στην πόλη {city} τα ορίζει πολύ περισσότερο η κυκλοφορία της ατμόσφαιρας παρά η αργή μετατόπιση του υποβάθρου, οπότε δύο διαδοχικές χρονιές, συγκρινόμενες μεταξύ τους, δεν λένε σχεδόν τίποτα.",
  },
  sk: {
    rainConcentrated:
      "Dážď tu prichádza v jednom období, a nie rozložený do celého roka: tri najvlhkejšie po sebe idúce mesiace nesú asi {share} ročného súčtu tam, kde by rovnomerné rozdelenie dalo štvrtinu. Prakticky to znamená, že ročný priemer opisuje jednotlivé mesiace zle – po zvyšok roka dostáva {city} citeľne menej, než tá hodnota sľubuje.",
    rainEven:
      "Zrážky sú rozložené tak rovnomerne, ako to rok dovolí – na tri najvlhkejšie po sebe idúce mesiace pripadá len asi {share} súčtu oproti štvrtine, ktorú by dal dokonale plochý rok. {city} nemá obdobie sucha, okolo ktorého by sa plánovalo, ani obdobie dažďov, ktorému by sa dalo vyhnúť, a ročná hodnota poctivo opisuje takmer ktorýkoľvek mesiac.",
    swingWide:
      "Deň s najširším rozpätím v celom zázname sa medzi svojou najchladnejšou a najteplejšou hodinou pohol o {swing}. Také rozpätie je rukopisom suchého vzduchu pod jasnou oblohou: vlhkosť, ktorá by popoludňajšie teplo udržala, tu chýba, pôda ho po západe slnka vyžiari späť a jediný dátum napokon unesie teplotu dvoch ročných období.",
    swingNarrow:
      "Aj ten najextrémnejší deň záznamu sa od najchladnejšej po najteplejšiu hodinu pohol iba o {swing}. Robí to voda – blízke more alebo spoľahlivo vlhká vzduchová hmota uloží denné teplo a v noci ho vráti – a preto {city} drží denný chod v pásme, aké väčšina vnútrozemských miest nikdy nedosiahne.",
    cappedFreezing:
      "V zázname sa nájde deň, ktorého najvyššia teplota bola {cap}: nie studená noc, ale celý deň, keď sa teplota ani raz nedostala nad bod mrazu. To je iné meranie než vôbec najnižšia nameraná teplota – hovorí, ako dlho mráz vydržal, a nie ako hlboko siahol, a práve ono rozhoduje, či sneh leží, alebo sa topí.",
    cappedMild:
      "Najchladnejší deň celého záznamu dosiahol vo svojej najteplejšej hodine stále ešte {cap}. Práve tento strop, a nie nejaký priemer, robí tunajšie podnebie čitateľným na prvý pohľad: {city} nemá verziu roka, v ktorej by sa popoludnie naozaj ochladilo – čo naraz vyrieši množstvo praktických otázok pre všetkých dvanásť mesiacov.",
    fitClear:
      "Počas {years} rokov dosahuje priamka otepľovania koeficient determinácie R² okolo {r2} – vysoká hodnota pre jediné miesto, kde jedno sopečné leto alebo jedna blokovaná zima dokáže sama poznačiť celé desaťročie. {city} má na takú mierku nezvyčajne usporiadaný záznam: signál sa tu zo šumu nemusí prácne dolovať.",
    fitNoisy:
      "Počas {years} rokov vysvetlí trendová priamka len malú časť medziročného rozptylu – R² okolo {r2}. Nie je to argument proti trendu: {city} je miesto, kde o jednotlivých rokoch rozhoduje oveľa viac cirkulácia než pomalý posun pozadia, takže dva po sebe idúce roky postavené vedľa seba nepovedia o smerovaní takmer nič.",
  },
  sv: {
    rainConcentrated:
      "Regnet kommer under en säsong och inte jämnt över året: de tre blötaste månaderna i följd står för omkring {share} av årssumman, medan en jämn fördelning skulle ge en fjärdedel. Följden är att årsmedelvärdet beskriver de flesta enskilda månader i {city} dåligt – resten av året är torrare än den siffran antyder.",
    rainEven:
      "Nederbörden är så jämnt fördelad som ett år tillåter – de tre blötaste månaderna i följd svarar för bara omkring {share} av summan, mot den fjärdedel ett fullkomligt platt år skulle ge. Det finns ingen torrperiod i {city} att planera kring och ingen regnperiod att undvika, och årssiffran ger en rättvisande bild av så gott som vilken månad som helst.",
    swingWide:
      "Det dygn i mätserien som svängde mest rörde sig {swing} mellan sin kallaste och sin varmaste timme. Ett sådant spann är signum för torr luft under klar himmel: när det finns för lite fukt för att hålla kvar eftermiddagens värme, strålar marken ut den igen efter solnedgången, och ett enda datum får bära två årstiders temperatur.",
    swingNarrow:
      "Även det mest extrema dygnet i mätserien rörde sig bara {swing} från sin kallaste till sin varmaste timme. Det är vattnet som gör det – ett hav i närheten eller en stadigt fuktig luftmassa lagrar dagens värme och ger tillbaka den under natten – och därför håller sig dygnsrytmen i {city} inom ett band som de flesta inlandsorter aldrig når.",
    cappedFreezing:
      "I mätserien finns ett dygn vars högsta temperatur var {cap}: inte en kall natt, utan ett helt dygn som aldrig steg över fryspunkten. Det är en annan mätning än den lägsta temperatur som någonsin uppmätts. Den beskriver hur länge kylan höll i sig snarare än hur djup den blev, och det är siffran som avgör om snön ligger kvar eller smälter.",
    cappedMild:
      "Det kallaste dygn som någonsin uppmätts i {city} nådde ändå {cap} när det var som varmast. Det taket, och inget medelvärde, är det som gör klimatet läsbart med en enda blick: det finns ingen version av året där eftermiddagen blir riktigt kall, vilket avgör en mängd praktiska frågor för alla tolv månaderna på en gång.",
    fitClear:
      "Sett över {years} år når uppvärmningslinjen en förklaringsgrad på ungefär {r2} – ett högt värde för en enskild ort, där en vulkansommar eller en blockerad vinter ensam kan prägla ett decennium. Mätserien i {city} är ovanligt ordnad för den här skalan: signalen behöver inte läsas fram ur bruset.",
    fitNoisy:
      "Sett över {years} år stannar trendlinjens förklaringsgrad vid omkring {r2}. Det är inget argument mot trenden – det betyder att de enskilda åren i {city} styrs långt mer av cirkulationen än av den långsamma bakgrundsförskjutningen, och två år i följd säger därför nästan ingenting om varandra.",
  },
  fi: {
    rainConcentrated:
      "Sade tulee yhtenä vuodenaikana eikä tasaisesti pitkin vuotta: kolmelle peräkkäiselle sateisimmalle kuukaudelle osuu noin {share} vuosisummasta, kun tasainen jakauma jättäisi niille neljänneksen. Käytännön seuraus on se, että vuosikeskiarvo kuvaa yksittäisiä kuukausia huonosti – {city} on suurimman osan vuodesta kuivempi kuin tuo luku antaa ymmärtää.",
    rainEven:
      "Sade jakautuu niin tasaisesti kuin vuosi sallii – kolmelle peräkkäiselle sateisimmalle kuukaudelle osuu vain noin {share} summasta, kun täysin tasainen vuosi antaisi niille neljänneksen. {city} ei tarjoa suunnittelun tueksi kuivaa kautta eikä vältettäväksi sadekautta, ja vuosikeskiarvo kuvaa lähes mitä tahansa kuukautta oikein.",
    swingWide:
      "Koko mittaussarjan laajimman vuorokauden vaihteluväli kylmimmän ja lämpimimmän tunnin välillä oli {swing}. Tuollainen ero on kuivan ilman ja selkeän taivaan käsiala: kun kosteutta on liian vähän sitomaan iltapäivän lämpöä, maa säteilee sen takaisin auringonlaskun jälkeen – ja yksi ainoa päivämäärä kantaa lopulta kahden vuodenajan lämpötilat.",
    swingNarrow:
      "Mittaussarjan äärimmäisimmänkin vuorokauden vaihteluväli kylmimmästä tunnista lämpimimpään oli vain {swing}. Sen tekee vesi – lähellä oleva meri tai tasaisen kostea ilmamassa varastoi päivän lämmön ja palauttaa sen yön aikana – ja siksi {city} pysyy vuorokausirytmissään rajoissa, joihin useimmat sisämaan paikat eivät koskaan yllä.",
    cappedFreezing:
      "Mittaussarjassa on vuorokausi, jonka ylin lämpötila oli {cap}: ei kylmä yö vaan kokonainen päivä, joka ei noussut kertaakaan pakkasen yläpuolelle. Tämä on eri mittaus kuin koskaan mitattu alin lämpötila. Se kertoo, kuinka kauan kylmä kesti, ei sitä, kuinka syvälle se ylsi – ja juuri se ratkaisee, jääkö lumi maahan vai sulaako se.",
    cappedMild:
      "{city} on paikka, jossa kylmimmänkin mitatun vuorokauden ylin lämpötila oli {cap}. Juuri tuo katto, ei mikään keskiarvo, tekee ilmastosta yhdellä silmäyksellä luettavan: vuodesta ei ole olemassa versiota, jossa iltapäivä muuttuisi todella kylmäksi, ja se ratkaisee joukon käytännön kysymyksiä kaikkien kahdentoista kuukauden osalta kerralla.",
    fitClear:
      "Lämpenemissuoran selitysaste on {years} vuoden mittaisessa sarjassa noin {r2} – korkea luku yksittäiselle paikalle, jossa yksi tulivuorikesä tai yksi salpaava talvi voi yksinään leimata kokonaisen vuosikymmenen. {city} erottuu tässä mittakaavassa poikkeuksellisen järjestyneenä: signaalia ei tarvitse lukea esiin kohinan seasta.",
    fitNoisy:
      "Trendisuoran selitysaste jää {years} vuoden aikana noin arvoon {r2}. Se ei puhu trendiä vastaan: {city} elää yksittäiset vuotensa paljon enemmän kiertoliikkeen kuin hitaan taustamuutoksen ehdoilla, ja siksi kaksi peräkkäistä vuotta ei kerro toisistaan juuri mitään.",
  },
  nb: {
    rainConcentrated:
      "Regnet kommer i en sesong og ikke jevnt gjennom året: de tre våteste månedene på rad står for omtrent {share} av årssummen, mens en jevn fordeling ville ha gitt en fjerdedel. Følgen er at årsgjennomsnittet beskriver de fleste enkeltmånedene i {city} dårlig – resten av året er tørrere enn tallet gir inntrykk av.",
    rainEven:
      "Nedbøren fordeler seg så jevnt som et år tillater – de tre våteste månedene på rad rommer bare omtrent {share} av summen, mot den fjerdedelen som et helt flatt år ville ha gitt. Det finnes ingen tørketid i {city} å planlegge etter og ingen regntid å unngå, og årsverdien gir et rimelig riktig bilde av nesten hvilken som helst måned.",
    swingWide:
      "Det døgnet i måleserien som svingte videst, beveget seg {swing} mellom den kaldeste og den varmeste timen sin. Et slikt spenn er håndskriften til tørr luft under klar himmel: det er for lite fuktighet til å holde på ettermiddagsvarmen, så bakken stråler den ut igjen etter solnedgang, og én enkelt dato ender med å bære temperaturen til to årstider.",
    swingNarrow:
      "Selv det mest ekstreme døgnet i måleserien beveget seg bare {swing} fra den kaldeste til den varmeste timen sin. Det er vannet som gjør det – et hav like ved eller en jevnt fuktig luftmasse lagrer dagens varme og gir den tilbake gjennom natten – og derfor holder døgnrytmen i {city} seg innenfor et bånd de fleste innlandssteder aldri når.",
    cappedFreezing:
      "I måleserien står det et døgn med {cap} som høyeste temperatur: ikke en kald natt, men et helt døgn som aldri kom over frysepunktet. Det er en annen måling enn den laveste temperaturen som noen gang er nådd. Den sier hvor lenge kulden holdt, ikke hvor dyp den ble, og det er tallet som avgjør om snøen blir liggende eller smelter.",
    cappedMild:
      "Det kaldeste døgnet som noen gang er målt i {city}, nådde likevel {cap} da det var på det varmeste. Nettopp det taket, og ikke noe gjennomsnitt, gjør klimaet lesbart ved et øyekast: det finnes ingen utgave av året der ettermiddagen blir virkelig kald, og det avklarer en lang rekke praktiske spørsmål for alle tolv månedene på én gang.",
    fitClear:
      "Sett over {years} år når oppvarmingslinjen en forklaringsgrad på rundt {r2} – et høyt tall for et enkelt sted, der én vulkansommer eller én blokkert vinter alene kan prege et tiår. Måleserien i {city} er uvanlig ryddig i denne størrelsesordenen: signalet trenger ikke først å leses ut av støyen.",
    fitNoisy:
      "Sett over {years} år stopper forklaringsgraden til trendlinjen ved rundt {r2}. Det er ikke et argument mot trenden – det betyr at de enkelte årene i {city} styres langt mer av sirkulasjonen enn av den langsomme bakgrunnsforskyvningen, og to år på rad sier derfor nesten ingenting om hverandre.",
  },
  bg: {
    rainConcentrated:
      "Дъждът тук идва в един сезон, а не разпределен през годината: трите най-влажни последователни месеца носят около {share} от годишния сбор там, където равномерното разпределение би дало една четвърт. На практика това значи, че годишната средна стойност описва зле отделните месеци – през останалата част от годината {city} получава осезаемо по-малко, отколкото обещава тази цифра.",
    rainEven:
      "Валежите са разпределени толкова равномерно, колкото една година изобщо позволява – на трите най-влажни последователни месеца се падат само около {share} от сбора срещу една четвърт, каквато би дала съвсем равна година. {city} няма сух сезон, около който да се планира, нито дъждовен, който да се избягва, а годишната стойност описва честно почти всеки месец.",
    swingWide:
      "Денят с най-голям размах в целия запис е променил температурата си с {swing} от най-студения до най-топлия си час. Такъв размах е почеркът на сух въздух под ясно небе: щом почти няма влага, която да задържи следобедната топлина, почвата я излъчва обратно след залез, а една-единствена дата накрая носи температурата на два сезона.",
    swingNarrow:
      "Дори най-екстремният ден в записа е променил температурата си само с {swing} от най-студения до най-топлия си час. Това го прави водата – близко море или надеждно влажна въздушна маса поема дневната топлина и я връща през нощта – затова {city} държи денонощния ход в ивица, до която повечето места във вътрешността никога не стигат.",
    cappedFreezing:
      "В записа има ден, чиято най-висока температура е била {cap}: не студена нощ, а цял ден, в който температурата нито веднъж не се вдигна над нулата. Това е измерване, различно от най-ниската някога измервана температура – то казва колко дълго се е задържал студът, а не колко дълбоко е слязъл, и именно то решава дали снегът ще се задържи, или ще се стопи.",
    cappedMild:
      "Най-студеният ден в целия запис в най-топлия си час все пак е достигнал {cap}. Точно този таван, а не някаква средна стойност, прави климата четлив от пръв поглед: {city} няма версия на годината, в която следобедът да става наистина студен – което наведнъж урежда доста практични въпроси за всичките дванадесет месеца.",
    fitClear:
      "За {years} години правата на затоплянето достига коефициент на детерминация R² около {r2} – висока стойност за едно-единствено място, където едно вулканично лято или една блокирана зима може сама да беляза цяло десетилетие. {city} има за този мащаб необичайно подреден запис: сигналът тук не се вади мъчително от шума.",
    fitNoisy:
      "За {years} години правата на тренда обяснява едва малка част от разсейването между годините – R² около {r2}. Това не е довод против тренда: отделните години в {city} се управляват много повече от циркулацията, отколкото от бавното изместване на фона, така че две последователни години, сравнени една с друга, не казват почти нищо.",
  },
  hr: {
    rainConcentrated:
      "Kiša ovdje dolazi u jednom godišnjem dobu, a ne raspoređena tijekom godine: tri najvlažnija uzastopna mjeseca nose oko {share} godišnjeg zbroja ondje gdje bi ravnomjerna raspodjela dala četvrtinu. U praksi to znači da godišnji prosjek loše opisuje pojedine mjesece – ostatak godine {city} dobiva osjetno manje nego što ta brojka obećava.",
    rainEven:
      "Oborine su raspoređene onoliko ravnomjerno koliko godina uopće dopušta – na tri najvlažnija uzastopna mjeseca otpada tek oko {share} zbroja, naspram četvrtine koju bi dala posve ravna godina. {city} nema sušnog doba oko kojeg bi se planiralo ni kišnog kojem bi se izmicalo, a godišnja vrijednost pošteno opisuje gotovo bilo koji mjesec.",
    swingWide:
      "Dan s najvećim rasponom u cijelom nizu pomaknuo se između svojega najhladnijeg i najtoplijeg sata za {swing}. Takav je raspon rukopis suhog zraka pod vedrim nebom: vlage koja bi zadržala poslijepodnevnu toplinu gotovo i nema, pa ju tlo nakon zalaska sunca izrači natrag, a jedan jedini datum na kraju nosi temperaturu dvaju godišnjih doba.",
    swingNarrow:
      "Čak se i najekstremniji dan niza od najhladnijeg do najtoplijeg sata pomaknuo tek za {swing}. To radi voda – obližnje more ili pouzdano vlažna zračna masa pohrani dnevnu toplinu i vrati je preko noći – pa {city} drži dnevni hod u uskom pojasu kakav većina mjesta u unutrašnjosti nikad ne postiže.",
    cappedFreezing:
      "U nizu se nalazi dan čija je najviša temperatura bila {cap}: nije riječ o hladnoj noći, nego o cijelom danu u kojem se temperatura nijednom nije popela iznad nule. To je drukčije mjerenje od najniže ikad izmjerene temperature – kazuje koliko se dugo hladnoća držala, a ne koliko je duboko sezala, i upravo ono odlučuje hoće li snijeg ostati ili se otopiti.",
    cappedMild:
      "Najhladniji dan cijeloga niza u svojem je najtoplijem satu još uvijek dosegnuo {cap}. Upravo taj strop, a ne ikakav prosjek, čini podneblje čitljivim na prvi pogled: {city} nema inačice godine u kojoj bi poslijepodne postalo doista hladno – što odjednom rješava podosta praktičnih pitanja za svih dvanaest mjeseci.",
    fitClear:
      "Tijekom {years} godina pravac zatopljenja doseže koeficijent determinacije R² od oko {r2} – visoka vrijednost za jedno jedino mjesto, gdje jedno vulkansko ljeto ili jedna blokirana zima sama može obilježiti cijelo desetljeće. {city} ima za ovo mjerilo neobično uredan niz: signal se ovdje ne mora mukotrpno vaditi iz šuma.",
    fitNoisy:
      "Tijekom {years} godina pravac trenda objašnjava tek malen dio međugodišnjeg raspršenja – R² od oko {r2}. To nije dokaz protiv trenda: {city} je mjesto gdje pojedinim godinama daleko više upravlja cirkulacija nego spori pomak pozadine, pa dvije uzastopne godine, uspoređene jedna s drugom, ne kazuju gotovo ništa.",
  },
  lv: {
    rainConcentrated:
      "{city} lietu saņem sezonā, nevis izlīdzinātu pa visu gadu: trīs mitrākie mēneši pēc kārtas nes aptuveni {share} no gada kopsummas, lai gan vienmērīgā sadalījumā tur būtu ceturtdaļa. Praktiskās sekas ir tādas, ka gada vidējais lielums lielāko daļu atsevišķu mēnešu apraksta slikti – pārējais gads ir sausāks, nekā šis skaitlis liek domāt.",
    rainEven:
      "Nokrišņi sadalās tik vienmērīgi, cik gads to vispār ļauj – trīs mitrākie mēneši pēc kārtas notur tikai ap {share} no kopsummas, pretstatā ceturtdaļai, ko dotu pilnīgi līdzens gads. {city} nepazīst ne sauso sezonu, ap kuru plānot, ne lietus sezonu, no kuras izvairīties, un gada skaitlis godīgi apraksta teju jebkuru mēnesi.",
    swingWide:
      "Visplašākā atsevišķā diena novērojumu rindā no aukstākās stundas līdz siltākajai pārvietojās par {swing}. Šāda amplitūda ir sausa gaisa rokraksts zem skaidrām debesīm: tā kā mitruma, kas noturētu pēcpusdienas siltumu, ir maz, zeme pēc saulrieta to izstaro atpakaļ, un vienā datumā galu galā ietilpst divu gadalaiku temperatūra.",
    swingNarrow:
      "Pat viskrasākā diena novērojumu rindā no aukstākās stundas līdz siltākajai pārvietojās tikai par {swing}. To dara ūdens: tuva jūra vai pastāvīgi mitra gaisa masa uzkrāj dienas siltumu un naktī to atdod atpakaļ, tāpēc {city} savu diennakts gaitu notur joslā, kādu lielākā daļa iekšzemes vietu nekad nesasniedz.",
    cappedFreezing:
      "Novērojumu rindā ir diena, kuras augstākā temperatūra bija {cap}: ne auksta nakts, bet vesela diena, kas nekad nepacēlās virs nulles. Tas ir cits mērījums nekā jebkad sasniegtā zemākā temperatūra. Tas apraksta, cik ilgi aukstums turējās, nevis cik dziļš tas bija, un tieši tas izšķir, vai sniegs noturas vai izkūst.",
    cappedMild:
      "Aukstākajā jebkad novērotajā dienā {city} siltākajā stundā tomēr sasniedza {cap}. Tieši šī augšējā robeža, nevis kāds vidējais lielums, padara klimatu lasāmu vienā acu uzmetienā: nav tādas gada versijas, kurā pēcpusdiena kļūtu patiesi auksta, un tas uzreiz nokārto veselu virkni praktisku jautājumu par visiem divpadsmit mēnešiem.",
    fitClear:
      "{years} gadu garumā sasilšanas taisne sasniedz determinācijas koeficientu ap {r2} – augsts rādītājs vienai vietai, kur viena vulkāniska vasara vai viena bloķēta ziema pati vien var noteikt visu desmitgadi. {city} šādam mērogam uztur neparasti kārtīgu novērojumu rindu: signālu te nenākas ar pūlēm lasīt no trokšņa.",
    fitNoisy:
      "{years} gadu garumā tendences taisnes determinācijas koeficients ir tikai ap {r2}. Tas nav arguments pret pašu tendenci – tas nozīmē, ka {city} savos atsevišķajos gados daudz vairāk pakļaujas cirkulācijai nekā lēnajai fona nobīdei, tāpēc divi gadi pēc kārtas, salīdzināti savā starpā, nepasaka teju neko.",
  },
  et: {
    rainConcentrated:
      "{city} saab vihma hooajana, mitte ühtlaselt läbi kogu aasta: kolm järjestikust kõige märjemat kuud kannavad aasta kogusummast umbes {share}, ühtlase jaotuse korral langeks sinna veerand. Praktiline järeldus on see, et aasta keskmine kirjeldab üksikuid kuid halvasti – ülejäänud aasta on kuivem, kui see arv lubab.",
    rainEven:
      "Sademed jaotuvad nii ühtlaselt, kui aasta seda üldse lubab – kolm järjestikust kõige märjemat kuud hoiavad kogusummast vaid umbes {share}, samas kui täiesti tasane aasta annaks sinna veerandi. {city} elab ilma kuiva hooajata, millega peaks arvestama, ja ilma vihmase hooajata, mida peaks vältima, ning aasta arv kirjeldab ausalt peaaegu iga kuu.",
    swingWide:
      "Kogu rea kõige laiemal päeval jäi kõige külmema ja kõige soojema tunni vahele {swing}. Selline vahemik on selge taeva all oleva kuiva õhu käekiri: kuna niiskust pärastlõunase soojuse hoidmiseks napib, kiirgab maapind selle pärast päikeseloojangut tagasi – ja üksainus kuupäev kannab lõpuks kahe aastaaja jagu temperatuuri.",
    swingNarrow:
      "Isegi rea kõige äärmuslikumal päeval jäi kõige külmema ja kõige soojema tunni vahele vaid {swing}. Seda teeb vesi – lähedal olev meri või püsivalt niiske õhumass salvestab päeva soojuse ja annab selle öösel tagasi – ja seepärast hoiab {city} oma ööpäevast käiku ribas, milleni enamik sisemaa kohti kunagi ei jõua.",
    cappedFreezing:
      "Reas on päev, mille kõrgeim temperatuur oli {cap}: mitte külm öö, vaid terve päev, mis ei tõusnud kordagi üle nulli. See on teistsugune mõõt kui kunagi mõõdetud madalaim temperatuur. See ütleb, kui kaua külm püsis, mitte kui sügavale see ulatus – ja just see otsustab, kas lumi jääb maha või sulab.",
    cappedMild:
      "{city} ei tunne aastat, mille pärastlõuna läheks tõeliselt külmaks: kogu rea kõige külmem päev jõudis oma kõige soojemal tunnil ikkagi {cap} juurde. Just see lagi, mitte ükski keskmine, teeb kliima ühe pilguga loetavaks ja lahendab korraga hulga praktilisi küsimusi kõigi kaheteistkümne kuu kohta.",
    fitClear:
      "{years} aasta jooksul on soojenemisjoone determinatsioonikordaja umbes {r2} – üksiku koha kohta kõrge väärtus, sest seal võib üks vulkaanisuvi või üks blokeeritud talv terve kümnendi ilme üksinda paika panna. {city} annab selle mastaabi kohta ebatavaliselt korrapärase rea: signaali ei pea siin mürast välja lugema.",
    fitNoisy:
      "{years} aasta jooksul jääb trendijoone determinatsioonikordaja vaid umbes {r2} juurde. See ei räägi trendi vastu – {city} sõltub üksikutel aastatel palju rohkem õhuringlusest kui aeglasest taustanihkest, nii et kaks järjestikust aastat teineteisega võrreldes ei ütle peaaegu midagi.",
  },
  ca: {
    rainConcentrated:
      "La pluja arriba en una estació i no repartida al llarg de l'any: els tres mesos consecutius més plujosos s'emporten prop del {share} del total anual, davant de la quarta part que hi deixaria un repartiment uniforme. La conseqüència pràctica és que la mitjana anual descriu molt malament la major part dels mesos de {city} — la resta de l'any és més seca del que aquesta xifra fa pensar.",
    rainEven:
      "La precipitació es reparteix amb tota la regularitat que un any permet: els tres mesos consecutius més plujosos només apleguen un {share} del total, davant de la quarta part que donaria un any perfectament pla. A {city} no hi ha cap estació seca al voltant de la qual planificar ni cap estació de pluges a evitar, i la xifra anual descriu amb justesa gairebé qualsevol mes.",
    swingWide:
      "El dia de més oscil·lació de tota la sèrie va recórrer {swing} entre l'hora més freda i la més càlida. Un recorregut així és la signatura de l'aire sec sota cel serè: amb poca humitat que retingui la calor de la tarda, el sòl la irradia cap al cel després de la posta de sol i una sola data acaba contenint la temperatura de dues estacions.",
    swingNarrow:
      "Fins i tot el dia més extrem de la sèrie només es va moure {swing} de l'hora més freda a la més càlida. Això ho fa l'aigua — un mar proper o una massa d'aire constantment humida emmagatzema la calor del dia i la retorna de nit —, i per això el ritme diari de {city} es manté en una franja que la majoria de llocs de l'interior no assoleixen mai.",
    cappedFreezing:
      "Hi ha a la sèrie un dia amb una temperatura màxima de {cap}: no pas una nit freda, sinó una jornada sencera que no va passar mai del punt de congelació. És una mesura diferent de la temperatura més baixa registrada mai: diu quant va durar el fred i no fins on va baixar, i és la xifra que decideix si la neu es manté o es fon.",
    cappedMild:
      "El dia més fred registrat mai a {city} va arribar tot i així a {cap} en la seva hora més càlida. És aquest sostre, i no cap mitjana, el que fa el clima llegible d'un cop d'ull: no hi ha cap versió de l'any en què la tarda es torni realment freda, cosa que resol de cop moltes qüestions pràctiques per als dotze mesos.",
    fitClear:
      "Al llarg de {years} anys la recta d'escalfament arriba a un R² d'aproximadament {r2} — una xifra alta per a un sol emplaçament, on un estiu volcànic o un hivern de bloqueig pot dominar tot sol una dècada sencera. La sèrie de {city} és insòlitament ordenada per a aquesta escala: el senyal no s'ha d'anar a buscar dins del soroll.",
    fitNoisy:
      "Al llarg de {years} anys la recta de tendència només explica un R² d'uns {r2}. Això no és cap argument contra la tendència — vol dir que els anys concrets de {city} els governa molt més la circulació que no pas el lent desplaçament de fons, de manera que dos anys seguits, comparats l'un amb l'altre, gairebé no diuen res.",
  },
  is: {
    rainConcentrated:
      "Regnið kemur á einni árstíð en ekki jafnt yfir árið: í þremur votustu mánuðunum í röð fellur um {share} af ársúrkomunni, en jöfn dreifing gæfi fjórðung. Afleiðingin er sú að ársmeðaltalið lýsir einstökum mánuðum í {city} illa – afgangur ársins er þurrari en talan gefur til kynna.",
    rainEven:
      "Úrkoman dreifist eins jafnt og ár leyfir – í þremur votustu mánuðunum í röð fellur aðeins um {share} af heildinni á móti þeim fjórðungi sem fullkomlega flatt ár gæfi. {city} hefur hvorki þurrkatíð til að skipuleggja sig eftir né regntíð til að forðast, og árstalan gefur nokkuð rétta mynd af nánast hvaða mánuði sem er.",
    swingWide:
      "Sá einstaki sólarhringur sem sveiflaðist mest í mæliröðinni færðist um {swing} milli kaldustu og heitustu stundar sinnar. Slíkt bil er handbragð þurrs lofts undir heiðum himni: þar sem lítill raki heldur í síðdegishitann, geislar jörðin honum aftur út eftir sólsetur, og ein dagsetning endar á að bera hitastig tveggja árstíða.",
    swingNarrow:
      "Jafnvel öfgafyllsti sólarhringur mæliraðarinnar færðist aðeins um {swing} frá köldustu stundu sinni til þeirrar heitustu. Það er vatnið sem veldur því – nálægt haf eða stöðugt rakt loft geymir hita dagsins og skilar honum aftur um nóttina – og þess vegna helst dægursveiflan í {city} innan marka sem flestir staðir inn til landsins ná aldrei.",
    cappedFreezing:
      "Í mæliröðinni er sólarhringur þar sem hæsti hiti dagsins var {cap}: ekki köld nótt heldur heill dagur sem fór aldrei upp fyrir frostmark. Þetta er önnur mæling en lægsti hiti sem mælst hefur. Hún lýsir því hversu lengi kuldinn hélst en ekki hversu djúpur hann varð, og hún ræður því hvort snjór liggur eða bráðnar.",
    cappedMild:
      "Kaldasti sólarhringur sem mælst hefur í {city} komst samt upp í {cap} þegar hlýjast var. Það þak, en ekkert meðaltal, gerir loftslagið læsilegt við fyrstu sýn: það er engin útgáfa af árinu þar sem síðdegið verður raunverulega kalt, og það svarar fjölda hagnýtra spurninga fyrir alla tólf mánuðina í einu.",
    fitClear:
      "Yfir {years} ár nær hlýnunarlínan skýringarhlutfalli sem nemur um {r2} – há tala fyrir einn stað, þar sem eitt eldfjallasumar eða einn fyrirstöðuvetur getur markað heilan áratug. Mæliröðin í {city} er óvenju regluleg á þessum kvarða: það þarf ekki að lesa merkið upp úr suðinu.",
    fitNoisy:
      "Yfir {years} ár nemur skýringarhlutfall leitnilínunnar aðeins um {r2}. Það mælir ekki gegn leitninni – það þýðir að einstök ár í {city} ráðast miklu fremur af hringrás lofthjúpsins en af hægfara grunnbreytingunni, og því segja tvö ár í röð nánast ekkert hvort um annað.",
  },
  tr: {
    rainConcentrated:
      "Yağmur yıla yayılarak değil, bir mevsim halinde geliyor: art arda gelen en yağışlı üç ay yıllık toplamın yaklaşık {share} kadarını taşıyor; eşit bir dağılımda buraya dörtte bir düşerdi. Bunun pratik sonucu şudur: yıllık ortalama, {city} için tek tek ayları kötü anlatır – yılın geri kalanı o rakamın düşündürdüğünden kurudur.",
    rainEven:
      "Yağış, bir yılın izin verdiği ölçüde eşit dağılmış durumda – art arda gelen en yağışlı üç ay toplamın yalnızca {share} kadarını tutuyor; tümüyle düz bir yıl buraya dörtte birini verirdi. {city} için ne planlanacak bir kurak mevsim var ne de kaçınılacak bir yağışlı mevsim; yıllık rakam neredeyse her ayı dürüstçe anlatır.",
    swingWide:
      "Kayıttaki en geniş gün, en soğuk saatiyle en sıcak saati arasında {swing} oynadı. Böyle bir aralık, açık gökyüzü altındaki kuru havanın imzasıdır: öğleden sonranın ısısını tutacak nem bulunmadığı için toprak, güneş battıktan sonra bu ısıyı ışıma yoluyla geri verir – ve tek bir takvim günü iki mevsimlik sıcaklığı taşımış olur.",
    swingNarrow:
      "Kayıttaki en uç gün bile en soğuk saatiyle en sıcak saati arasında yalnızca {swing} fark bıraktı. Bunu su yapar – yakın bir deniz ya da sürekli nemli bir hava kütlesi günün ısısını depolar, geceleyin geri verir – ve bu yüzden {city} için günlük ritim, iç kesimlerdeki çoğu yerin asla tutturamadığı dar bir bandın içinde kalır.",
    cappedFreezing:
      "Kayıtta, en yüksek sıcaklığı {cap} olan bir gün var: soğuk bir gece değil, donma noktasının üzerine hiç çıkmamış koca bir gün. Bu, şimdiye kadar ölçülen en düşük sıcaklıktan başka bir ölçüdür. Soğuğun ne kadar derine indiğini değil, ne kadar sürdüğünü anlatır – ve karın yerde kalıp kalmayacağına karar veren büyüklük de budur.",
    cappedMild:
      "{city} için kayda geçmiş en soğuk gün bile en sıcak anında {cap} değerine ulaştı. İklimi bir bakışta okunur kılan şey herhangi bir ortalama değil, işte bu tavandır: yılın hiçbir sürümünde öğleden sonra gerçekten soğumaz, bu da on iki ayın tamamına dair pek çok pratik soruyu tek seferde çözer.",
    fitClear:
      "{years} yıl boyunca ısınma doğrusu yaklaşık {r2} belirlilik katsayısına ulaşıyor – tek bir konum için yüksek bir değer; öyle ki volkanik bir yaz ya da atmosferik blokajla geçen bir kış tek başına bir on yıla damgasını vurabilir. Bu ölçekte {city} kayıtları alışılmadık biçimde düzenlidir: sinyal, gürültünün içinden güçlükle çekilip çıkarılmıyor.",
    fitNoisy:
      "{years} yıl boyunca eğilim doğrusunun belirlilik katsayısı yalnızca {r2} dolayında kalıyor. Bu, eğilimin aleyhine bir kanıt değildir – {city} için tek tek yılları yavaş arka plan kaymasından çok atmosfer dolaşımının belirlediği anlamına gelir; dolayısıyla arka arkaya gelen iki yıl, birbiriyle karşılaştırıldığında neredeyse hiçbir şey söylemez.",
  },
  ar: {
    rainConcentrated:
      "يأتي المطر في موسم لا موزّعًا على السنة: تحمل الشهور الثلاثة المتتالية الأغزر مطرًا نحو {share} من الحصيلة السنوية، بينما كان التوزيع المتساوي سيضع فيها الربع. والنتيجة العملية أن المتوسط السنوي يصف أكثر شهور {city} وصفًا رديئًا — فبقية السنة أشدّ جفافًا مما يوحي به ذلك الرقم.",
    rainEven:
      "تتوزّع الأمطار بأقصى ما تسمح به سنة من التساوي — إذ لا تحمل الشهور الثلاثة المتتالية الأغزر مطرًا سوى نحو {share} من الحصيلة، مقابل الربع الذي تعطيه سنة مستوية تمامًا. فلا موسم جفاف في {city} يُخطَّط له ولا موسم مطر يُتجنَّب، والرقم السنوي وصف منصف لأي شهر تقريبًا.",
    swingWide:
      "أوسع يوم منفرد في السجل تحرّك بمقدار {swing} بين أبرد ساعاته وأدفئها. ومدى كهذا هو بصمة الهواء الجاف تحت سماء صافية: إذ لا رطوبة تُذكر تمسك حرارة ما بعد الظهر، فتعيد الأرض إشعاعها بعد الغروب، وينتهي تاريخ واحد وقد حمل حرارة فصلين.",
    swingNarrow:
      "حتى أشدّ أيام السجل تطرّفًا لم يتحرك إلا بمقدار {swing} من أبرد ساعاته إلى أدفئها. الماء هو من يفعل ذلك — بحر قريب أو كتلة هواء رطبة على الدوام تخزّن حرارة النهار وتعيدها في الليل — ولهذا يبقى الإيقاع اليومي في {city} داخل نطاق لا تبلغه أكثر المواقع الداخلية أبدًا.",
    cappedFreezing:
      "في السجل يوم بلغت حرارته العليا {cap}: ليس ليلةً باردة، بل نهارًا كاملًا لم يرتفع فوق التجمد قط. وهو قياس مختلف عن أدنى حرارة بُلغت يومًا. إنه يصف كم دام البرد لا كم غار في العمق، وهو الرقم الذي يقرّر أيبقى الثلج راقدًا أم يذوب.",
    cappedMild:
      "أبرد يوم سُجّل في {city} بلغ مع ذلك {cap} في أدفأ ساعاته. وهذا السقف، لا أيّ متوسط، هو ما يجعل المناخ مقروءًا من نظرة واحدة: ليس ثمة صيغة للسنة يصير فيها ما بعد الظهر باردًا حقًا، وهو ما يحسم عددًا كبيرًا من الأسئلة العملية للشهور الاثني عشر دفعةً واحدة.",
    fitClear:
      "على امتداد {years} من السنين يبلغ معامل تحديد خط الاحترار نحو {r2} — وهو رقم مرتفع لموقع واحد، حيث يستطيع صيف بركاني واحد أو شتاء يحكمه مرتفع حاجز أن يهيمن على عقد بأكمله. فسجل {city} منتظم على غير المعتاد عند هذا المقياس: الإشارة هنا لا تُنتزع من الضوضاء انتزاعًا.",
    fitNoisy:
      "على امتداد {years} من السنين لا يبلغ معامل تحديد خط الاتجاه سوى نحو {r2}. وليس في ذلك حجة على الاتجاه نفسه — بل يعني أن السنوات المفردة في {city} تحكمها الدورة الجوية أكثر بكثير مما يحكمها الانزياح البطيء في الخلفية، حتى إن سنتين متتاليتين، إذا قوبلت إحداهما بالأخرى، لا تكادان تقولان شيئًا.",
  },
  cs: {
    rainConcentrated:
      "Déšť tu přichází v jednom období, a ne rozložený do celého roku: tři nejvlhčí po sobě jdoucí měsíce nesou asi {share} roční sumy tam, kde by rovnoměrné rozdělení dalo čtvrtinu. Prakticky to znamená, že roční průměr popisuje jednotlivé měsíce špatně – po zbytek roku dostává {city} znatelně méně, než ta hodnota slibuje.",
    rainEven:
      "Srážky jsou rozloženy tak rovnoměrně, jak to rok dovolí – na tři nejvlhčí po sobě jdoucí měsíce připadá jen asi {share} sumy proti čtvrtině, kterou by dal dokonale plochý rok. {city} nemá období sucha, kolem kterého by se plánovalo, ani období dešťů, kterému by se dalo vyhnout, a roční hodnota popisuje poctivě téměř kterýkoli měsíc.",
    swingWide:
      "Den s nejširším rozpětím v celé řadě se mezi svou nejchladnější a nejteplejší hodinou pohnul o {swing}. Takové rozpětí je rukopisem suchého vzduchu pod jasnou oblohou: vlhkost, která by odpolední teplo udržela, tu chybí, půda ho po západu slunce vyzáří zpět a jediné datum nakonec unese teplotu dvou ročních období.",
    swingNarrow:
      "I ten nejextrémnější den v řadě se od nejchladnější k nejteplejší hodině pohnul jen o {swing}. Dělá to voda – blízké moře nebo spolehlivě vlhká vzduchová hmota uloží denní teplo a v noci je vrátí – a proto {city} drží denní chod v pásmu, jakého většina vnitrozemských míst nikdy nedosáhne.",
    cappedFreezing:
      "V řadě se najde den, jehož nejvyšší teplota byla {cap}: ne studená noc, ale celý den, kdy se teplota ani jednou nedostala nad bod mrazu. To je jiné měření než vůbec nejnižší naměřená teplota – říká, jak dlouho mráz vydržel, a ne jak hluboko sáhl, a právě ono rozhoduje, jestli sníh leží, nebo taje.",
    cappedMild:
      "Nejchladnější den celé řady dosáhl ve své nejteplejší hodině stále ještě {cap}. Právě tento strop, a ne nějaký průměr, dělá zdejší podnebí čitelným na první pohled: {city} nemá verzi roku, v níž by se odpoledne ochladilo doopravdy – což naráz vyřeší spoustu praktických otázek pro všech dvanáct měsíců.",
    fitClear:
      "Během {years} let dosahuje přímka oteplování koeficientu determinace R² kolem {r2} – vysoká hodnota pro jediné místo, kde jedno sopečné léto nebo jedna blokovaná zima dokáže sama poznamenat celou dekádu. {city} má na takové měřítko neobvykle spořádanou řadu: signál se tu ze šumu nemusí pracně dolovat.",
    fitNoisy:
      "Během {years} let vysvětlí trendová přímka jen malou část meziročního rozptylu – R² kolem {r2}. Není to argument proti trendu: {city} je místo, kde o jednotlivých letech rozhoduje mnohem víc cirkulace než pomalý posun pozadí, takže dva po sobě jdoucí roky postavené vedle sebe neřeknou o směru vývoje skoro nic.",
  },
  hu: {
    rainConcentrated:
      "Az eső évszakban érkezik, nem az évre elosztva: a három legcsapadékosabb egymást követő hónap viszi az éves összeg mintegy {share}-át, míg egyenletes eloszlás mellett a negyede jutna ide. Ennek gyakorlati következménye, hogy az éves átlag rosszul írja le {city} egyes hónapjait – az év többi része szárazabb, mint amit ez a szám sejtet.",
    rainEven:
      "A csapadék annyira egyenletesen oszlik el, amennyire egy év engedi – a három legcsapadékosabb egymást követő hónapra az összegnek csak mintegy {share}-a jut, szemben a negyeddel, amit egy tökéletesen sima év adna. {city} nem ismer száraz évszakot, amihez igazodni kellene, és esőset sem, amit érdemes volna kerülni; az éves szám szinte bármelyik hónapot tisztességesen leírja.",
    swingWide:
      "A megfigyelési sor legtágabb napján a leghidegebb és a legmelegebb óra között {swing} volt a különbség. Az ilyen tartomány a derült ég alatti száraz levegő kézjegye: mivel alig van nedvesség, ami megtartaná a délutáni meleget, a talaj napnyugta után visszasugározza, és egyetlen dátum végül két évszaknyi hőmérsékletet hordoz.",
    swingNarrow:
      "A sor legszélsőségesebb napján is csak {swing} választotta el a leghidegebb órát a legmelegebbtől. Ezt a víz teszi – egy közeli tenger vagy egy tartósan párás légtömeg elraktározza a nap melegét, és éjszaka visszaadja –, ezért {city} napi menete olyan sávon belül marad, amit a szárazföld belsejében fekvő helyek többsége soha nem ér el.",
    cappedFreezing:
      "Van a sorban egy nap, amelynek a legmagasabb hőmérséklete {cap} volt: nem hideg éjszaka, hanem egy teljes nap, amely soha nem emelkedett fagypont fölé. Ez más mérés, mint a valaha elért legalacsonyabb hőmérséklet: nem azt mondja meg, milyen mélyre jutott a hideg, hanem azt, meddig tartotta magát – és ez dönti el, hogy a hó megmarad-e vagy elolvad.",
    cappedMild:
      "{city} valaha mért leghidegebb napján a legmelegebb órában is {cap} volt. Nem valamelyik átlag, hanem ez a plafon teszi egyetlen pillantással olvashatóvá az éghajlatot: nincs olyan változata az évnek, amelyben a délután igazán hideggé válna, és ez egyszerre rendez el jó néhány gyakorlati kérdést mind a tizenkét hónapra.",
    fitClear:
      "{years} év alatt a melegedési egyenes körülbelül {r2} determinációs együtthatót ér el – egyetlen helyszínhez képest magas érték, hiszen ott egyetlen vulkáni nyár vagy egyetlen blokkoló tél is meghatározhat egy egész évtizedet. {city} idősora ehhez a léptékhez képest szokatlanul rendezett: a jelet itt nem a zajból kell kihámozni.",
    fitNoisy:
      "{years} év alatt a trendvonal determinációs együtthatója mindössze {r2} körül marad. Ez nem a trend ellen szól – azt jelenti, hogy {city} egyes éveit sokkal inkább a légköri áramlás alakítja, mint a lassú háttéreltolódás, így két egymást követő év egymáshoz mérve szinte semmit nem mond.",
  },
  da: {
    rainConcentrated:
      "Regnen kommer i en sæson og ikke fordelt over året: de tre vådeste måneder i træk står for omkring {share} af årssummen, hvor en jævn fordeling ville give en fjerdedel. Den praktiske følge er, at årsgennemsnittet beskriver de fleste enkeltmåneder i {city} dårligt – resten af året er tørrere, end det tal antyder.",
    rainEven:
      "Nedbøren fordeler sig så jævnt, som et år tillader – de tre vådeste måneder i træk rummer kun omkring {share} af summen mod den fjerdedel, som et helt fladt år ville give. Der er ingen tørtid i {city} at planlægge efter og ingen regntid at undgå, og årsværdien beskriver næsten enhver måned retvisende.",
    swingWide:
      "Det døgn i hele måleserien, der svingede videst, bevægede sig {swing} mellem sin koldeste og sin varmeste time. Et sådant spænd er signaturen for tør luft under klar himmel: der er kun lidt fugt til at holde på eftermiddagens varme, så jorden stråler den ud igen efter solnedgang, og en enkelt dato ender med at bære to årstiders temperatur.",
    swingNarrow:
      "Selv det mest ekstreme døgn i måleserien bevægede sig kun {swing} fra sin koldeste til sin varmeste time. Det er vandet, der gør det – et hav i nærheden eller en konstant fugtig luftmasse gemmer dagens varme og giver den tilbage om natten – og derfor holder døgnrytmen i {city} sig inden for et bånd, som de fleste indlandssteder aldrig når.",
    cappedFreezing:
      "I måleserien findes et døgn, hvis højeste temperatur var {cap}: ikke en kold nat, men et helt døgn, der aldrig kom over frysepunktet. Det er en anden måling end den laveste temperatur, der nogensinde er nået. Den beskriver, hvor længe kulden holdt, og ikke hvor dyb den blev, og det er tallet, der afgør, om sneen bliver liggende eller smelter.",
    cappedMild:
      "Det koldeste døgn, der nogensinde er målt i {city}, nåede stadig {cap}, da det var varmest. Netop det loft, og ikke noget gennemsnit, gør klimaet læsbart ved et enkelt blik: der findes ingen udgave af året, hvor eftermiddagen bliver rigtig kold, og det afklarer en lang række praktiske spørgsmål for alle tolv måneder på én gang.",
    fitClear:
      "Set over {years} år når opvarmningslinjen en forklaringsgrad på omkring {r2} – et højt tal for en enkelt lokalitet, hvor en vulkansommer eller en blokeret vinter alene kan præge et årti. Måleserien i {city} er usædvanlig velordnet i den størrelsesorden: signalet behøver ikke først at blive læst ud af støjen.",
    fitNoisy:
      "Set over {years} år stopper trendlinjens forklaringsgrad ved omkring {r2}. Det taler ikke imod trenden – det betyder, at de enkelte år i {city} styres langt mere af cirkulationen end af den langsomme baggrundsforskydning, og to år i træk siger derfor næsten ingenting om hinanden.",
  },
  sl: {
    rainConcentrated:
      "Dež tu prihaja v enem letnem času in ne razporejen čez vse leto: trije najbolj namočeni zaporedni meseci nosijo približno {share} letne vsote tam, kjer bi enakomerna razporeditev dala četrtino. V praksi to pomeni, da letno povprečje posamezne mesece opisuje slabo – preostanek leta {city} dobi občutno manj, kot ta številka obeta.",
    rainEven:
      "Padavine so razporejene tako enakomerno, kot leto sploh dopušča – na tri najbolj namočene zaporedne mesece odpade le okoli {share} vsote, proti četrtini, ki bi jo dalo povsem ravno leto. {city} nima sušne dobe, ki bi jo bilo treba upoštevati pri načrtih, niti deževne, ki bi se ji dalo izogniti, letna vrednost pa pošteno opiše skoraj kateri koli mesec.",
    swingWide:
      "Dan z največjim razponom v celotnem nizu se je med svojo najhladnejšo in najtoplejšo uro premaknil za {swing}. Tak razpon je rokopis suhega zraka pod jasnim nebom: vlage, ki bi popoldansko toploto zadržala, skorajda ni, zato jo tla po sončnem zahodu izsevajo nazaj, en sam datum pa na koncu nosi temperaturo dveh letnih časov.",
    swingNarrow:
      "Tudi najbolj ekstremen dan niza se je od najhladnejše do najtoplejše ure premaknil le za {swing}. To dela voda – bližnje morje ali zanesljivo vlažna zračna masa shrani dnevno toploto in jo čez noč vrne – zato {city} drži dnevni hod v ozkem pasu, ki ga večina celinskih krajev nikoli ne doseže.",
    cappedFreezing:
      "V nizu je dan, katerega najvišja temperatura je bila {cap}: ne mrzla noč, ampak cel dan, ko se temperatura niti enkrat ni dvignila nad ledišče. To je drugačna meritev kot najnižja kdaj koli izmerjena temperatura – pove, kako dolgo se je mraz držal, in ne kako globoko je segel, prav ona pa odloča, ali sneg obleži ali skopni.",
    cappedMild:
      "Najhladnejši dan celotnega niza je v svoji najtoplejši uri še vedno dosegel {cap}. Prav ta strop, in ne kakršno koli povprečje, naredi podnebje berljivo na prvi pogled: {city} nima različice leta, v kateri bi popoldne postalo zares hladno – kar z enim zamahom reši lepo število praktičnih vprašanj za vseh dvanajst mesecev.",
    fitClear:
      "V {years} letih dosega premica segrevanja determinacijski koeficient R² okoli {r2} – visoka vrednost za posamezen kraj, kjer lahko eno vulkansko poletje ali ena blokirana zima sama zaznamuje celo desetletje. {city} ima za to merilo nenavadno urejen niz: signala tu ni treba mukoma brati iz šuma.",
    fitNoisy:
      "V {years} letih trendna premica pojasni le majhen del medletne razpršenosti – R² okoli {r2}. To ni dokaz proti trendu: {city} je kraj, kjer posamezna leta veliko bolj krmili cirkulacija kot počasen premik ozadja, zato dve zaporedni leti, primerjani med seboj, o smeri razvoja ne povesta skoraj ničesar.",
  },
  lt: {
    rainConcentrated:
      "{city} lietų gauna per vieną sezoną, o ne tolygiai per visus metus: trys drėgniausi mėnesiai iš eilės neša apie {share} metinės sumos, nors tolygiai pasiskirsčius ten atitektų ketvirtis. Praktinė pasekmė ta, kad metinis vidurkis daugumą atskirų mėnesių aprašo prastai – likusi metų dalis yra sausesnė, nei rodo tas skaičius.",
    rainEven:
      "Krituliai pasiskirsto beveik taip tolygiai, kaip metai apskritai leidžia – trys drėgniausi mėnesiai iš eilės surenka tik apie {share} visos sumos, palyginti su ketvirčiu, kurį duotų visiškai lygūs metai. {city} nepažįsta nei sauso sezono, pagal kurį reikėtų planuoti, nei lietingo, kurio vertėtų vengti, ir metinis skaičius sąžiningai aprašo bemaž bet kurį mėnesį.",
    swingWide:
      "Plačiausios dienos visoje stebėjimų eilutėje skirtumas tarp šalčiausios ir šilčiausios valandos siekė {swing}. Toks skirtumas išduoda sausą orą po giedru dangumi: kai drėgmės, kuri išlaikytų popietės šilumą, beveik nėra, žemė ją po saulėlydžio išspinduliuoja atgal, ir viena data galiausiai sutalpina dviejų metų laikų temperatūrą.",
    swingNarrow:
      "Net kraštutiniausios stebėjimų eilutės dienos skirtumas tarp šalčiausios ir šilčiausios valandos siekė vos {swing}. Taip veikia vanduo: netoli esanti jūra ar patikimai drėgna oro masė sukaupia dienos šilumą ir per naktį ją grąžina, todėl {city} savo paros eigą išlaiko juostoje, kurios dauguma žemyno gilumos vietų niekada nepasiekia.",
    cappedFreezing:
      "Stebėjimų eilutėje yra diena, kurios aukščiausia temperatūra buvo {cap}: ne šalta naktis, o ištisa diena, taip ir nepakilusi virš nulio. Tai kitoks matavimas nei žemiausia kada nors pasiekta temperatūra. Jis pasako, kiek ilgai šaltis laikėsi, o ne kaip giliai nusileido, ir būtent jis lemia, ar sniegas išsilaiko, ar ištirpsta.",
    cappedMild:
      "Šalčiausią kada nors užfiksuotą dieną {city} šilčiausią jos valandą vis tiek pasiekė {cap}. Būtent šios lubos, o ne koks nors vidurkis, klimatą padaro įskaitomą iš pirmo žvilgsnio: nėra tokios metų atmainos, kurioje popietė taptų iš tikrųjų šalta, o tai iš karto išsprendžia daugybę praktinių klausimų visiems dvylikai mėnesių.",
    fitClear:
      "Per {years} metus šiltėjimo tiesės determinacijos koeficientas siekia apie {r2} – daug vienai vietai, kur viena vulkaninė vasara ar viena blokuota žiema gali viena nulemti visą dešimtmetį. {city} tokiam masteliui išlaiko neįprastai tvarkingą stebėjimų eilutę: signalo čia nereikia sunkiai išskirti iš triukšmo.",
    fitNoisy:
      "Per {years} metus tendencijos tiesės determinacijos koeficientas siekia vos apie {r2}. Tai nėra argumentas prieš pačią tendenciją – tai reiškia, kad {city} atskirais metais kur kas labiau paklūsta cirkuliacijai nei lėtam foniniam poslinkiui, tad dveji metai iš eilės, palyginti tarpusavyje, nepasako beveik nieko.",
  },
  fa: {
    rainConcentrated:
      "باران در یک فصل می‌آید، نه پخش در سراسر سال: پرباران‌ترین سه ماه پیاپی حدود {share} از مجموع سال را در خود دارند، حال آنکه توزیع یکنواخت یک‌چهارم را آنجا می‌گذاشت. نتیجهٔ عملی این است که میانگین سالانه بیشتر ماه‌های {city} را بد توصیف می‌کند — باقی سال خشک‌تر از چیزی است که این عدد نشان می‌دهد.",
    rainEven:
      "بارش تا آنجا که یک سال اجازه می‌دهد یکنواخت پخش شده است — پرباران‌ترین سه ماه پیاپی تنها حدود {share} از کل را در خود دارند، در برابر یک‌چهارمی که سالی کاملاً هموار می‌داد. در {city} نه فصل خشکی هست که برنامه را بر پایهٔ آن بچینند و نه فصل بارانی که از آن بپرهیزند، و عدد سالانه وصف منصفانه‌ای از تقریباً هر ماه است.",
    swingWide:
      "روزی که در سراسر دورهٔ آماری بیشترین دامنه را داشته، میان سردترین و گرم‌ترین ساعتش به اندازهٔ {swing} جابه‌جا شد. دامنه‌ای از این دست امضای هوای خشک زیر آسمان صاف است: چون رطوبتی نیست که گرمای بعدازظهر را نگه دارد، زمین پس از غروب آن را به بیرون تابش می‌کند و یک تاریخ سرانجام دمای دو فصل را با هم حمل می‌کند.",
    swingNarrow:
      "حتی پرنوسان‌ترین روز دورهٔ آماری هم از سردترین تا گرم‌ترین ساعتش تنها به اندازهٔ {swing} جابه‌جا شد. کار آب است — دریایی نزدیک یا تودهٔ هوایی که همیشه مرطوب می‌ماند گرمای روز را ذخیره می‌کند و شبانه پس می‌دهد — و به همین سبب آهنگ شبانه‌روزی در {city} در نواری می‌ماند که بیشتر جاهای دور از دریا هرگز به آن نمی‌رسند.",
    cappedFreezing:
      "در دورهٔ آماری روزی هست که بیشینهٔ دمایش {cap} بوده است: نه یک شب سرد، بلکه یک روز تمام که هرگز از نقطهٔ انجماد بالاتر نرفت. این سنجه‌ای دیگر است، نه پایین‌ترین دمایی که تا کنون ثبت شده. می‌گوید سرما چه مدت دوام آورد، نه چقدر ژرف رفت، و همین است که تعیین می‌کند برف می‌ماند یا آب می‌شود.",
    cappedMild:
      "سردترین روزی که تا کنون در {city} ثبت شده، در گرم‌ترین ساعتش باز هم به {cap} رسید. همین سقف — و نه هیچ میانگینی — است که اقلیم را در یک نگاه خواندنی می‌کند: هیچ روایتی از سال نیست که در آن بعدازظهر واقعاً سرد شود، و این یک‌جا تکلیف انبوهی از پرسش‌های عملی را برای هر دوازده ماه روشن می‌کند.",
    fitClear:
      "در طول {years} سال، ضریب تعیین خط روند گرم‌شدن به حدود {r2} می‌رسد — رقمی بالا برای یک نقطهٔ منفرد، جایی که یک تابستان آتشفشانی یا یک زمستانِ زیر پرفشار مسدودکننده می‌تواند به‌تنهایی بر یک دهه چیره شود. آمار بلندمدت {city} برای این مقیاس به‌طرز نامعمولی منظم است: سیگنال را اینجا به زحمت از دل نوفه بیرون نمی‌کشند.",
    fitNoisy:
      "در طول {years} سال، خط روند تنها ضریب تعیینی نزدیک به {r2} به دست می‌دهد. این دلیلی بر ضدِ خودِ روند نیست — یعنی سال‌های منفرد در {city} به‌مراتب بیشتر تابع گردش جوّی‌اند تا آن جابه‌جایی کند و زمینه‌ای، و از این رو دو سال پیاپی، وقتی با هم سنجیده شوند، تقریباً هیچ نمی‌گویند.",
  },
  ja: {
    rainConcentrated:
      "雨は一年に散らばるのではなく、季節としてまとまって訪れます。最も雨の多い連続3か月が年間量のおよそ{share}を占め、均等に配られていればそこに入るのは四分の一のはずです。その結果、年平均は{city}の個々の月をうまく言い表しません——残りの季節は、その数字が思わせるより乾いています。",
    rainEven:
      "降水は一年が許すかぎり均等に配られています——最も雨の多い連続3か月でも全体のわずか{share}にとどまり、完全に平らな一年なら四分の一になるところです。{city}には計画の軸に据えるべき乾季も、避けるべき雨季もありません。年間の数字は、ほとんどどの月についても妥当な説明になります。",
    swingWide:
      "記録のなかで振れ幅が最も大きかった一日は、最も寒い時刻から最も暖かい時刻までで{swing}動きました。この幅は、晴れた空の下の乾いた空気が残すしるしです。午後の熱を抱えておく水蒸気が乏しいため、日没後に地面がそれを放射で手放し、たった一つの日付が二つの季節分の温度を背負うことになります。",
    swingNarrow:
      "記録のなかで最も極端な一日でさえ、最も寒い時刻から最も暖かい時刻まで{swing}しか動きませんでした。これは水のはたらきです——近くの海や、いつも湿った気団が日中の熱をため込み、夜のあいだに返します——そのため{city}の一日の振れ幅は、内陸の多くの土地では望めない狭さに収まります。",
    cappedFreezing:
      "記録には、最高気温が{cap}どまりだった日があります。寒い夜のことではなく、一日を通して氷点を上回らなかった一日のことです。これは観測史上の最低気温とは別の測り方で、寒さがどこまで深く届いたかではなく、どれだけ長く居座ったかを表します。雪が根雪になるか解けるかを決めるのは、この数字のほうです。",
    cappedMild:
      "{city}で記録された最も寒い日でさえ、最も暖かい時刻には{cap}まで上がりました。この気候をひと目で読み解けるものにしているのは、どの平均値でもなく、この天井です。午後が本当に冷え込む年の姿は存在せず、それだけで実際的な問いの多くが、十二か月分まとめて片づきます。",
    fitClear:
      "{years}年にわたる温暖化の直線は、決定係数R²でおよそ{r2}に達します——一地点としては高い値です。単一の地点では、火山の影響を受けた一夏や、ブロッキングに閉じ込められた一冬が、それだけで十年を左右しうるからです。{city}の記録はこの規模にしては珍しく整っており、信号を雑音のなかから拾い出しているわけではありません。",
    fitNoisy:
      "{years}年を通して、トレンドの直線が説明できるのは決定係数R²でおよそ{r2}にすぎません。これはトレンドを否定する材料ではありません——{city}の個々の年を左右しているのが、ゆっくりした背景の移り変わりよりも大気の循環のほうだ、ということです。だから連続する二つの年を並べて比べても、そこからはほとんど何も読み取れません。",
  },
  zh: {
    rainConcentrated:
      "雨是按季节来的，而不是摊在整年里：最湿的连续三个月就占了全年总量的 {share}，若均匀铺开，那里本该只有四分之一。实际的影响是，年平均值并不能描述{city}的大多数月份——一年中其余的时候，比这个数字给人的印象更干。",
    rainEven:
      "降水的分布几乎均匀到了一年所能允许的极限——最湿的连续三个月也只占总量的 {share}，而完全平摊的一年会给出四分之一。{city}没有需要围着安排的旱季，也没有需要避开的雨季，年值几乎可以拿来描述任何一个月。",
    swingWide:
      "记录里摆幅最大的那一天，从最冷的时刻到最暖的时刻走了 {swing}。这样的幅度是晴空下干空气留下的印记：没有多少水汽留住午后的热量，日落之后地面便把它辐射回去，于是一个日期最终扛下了两个季节的温度。",
    swingNarrow:
      "即便是记录里最极端的一天，从最冷的时刻到最暖的时刻也只走了 {swing}。这是水做的事——近旁的海，或者一团稳定潮湿的气团，白天把热存下，夜里再交还——所以{city}一天之内的起伏，始终待在多数内陆地方够不着的那条窄带里。",
    cappedFreezing:
      "记录里有这样一天，它的最高气温是 {cap}：不是一个冷夜，而是整整一天都没能升到冰点以上。这与有史以来的最低气温是两种不同的测量。它说的不是冷得有多深，而是冷得有多久，也正是这个数字决定了雪是留得住还是化掉。",
    cappedMild:
      "{city}有记录以来最冷的一天，在最暖的时候仍到了 {cap}。让这里的气候一眼就读得懂的，是这个天花板，而不是任何平均值：不存在下午会真正冷下来的年份，单是这一条，就一口气替十二个月回答了许多实际问题。",
    fitClear:
      "在 {years} 年的跨度上，这条变暖直线的决定系数 R² 约为 {r2}——对单个站点而言这是个高值，因为在一个地点上，一个火山之夏或一个阻塞形势的冬天，就足以独自左右整整十年。{city}的记录以这个尺度来说异常规整：这里的信号并不是从噪声里勉强读出来的。",
    fitNoisy:
      "在 {years} 年的跨度上，趋势线能解释的那一份，以决定系数 R² 计只有约 {r2}。这并不构成反对趋势的理由——它说明{city}逐年的高低更多由环流做主，而不是那道缓慢的背景位移，因此把相邻的两年拿来互相比较，几乎说明不了任何事情。",
  },
  ko: {
    rainConcentrated:
      "비는 한 해에 고루 퍼지지 않고 계절로 뭉쳐 옵니다. 가장 비가 많은 연속 세 달이 연간 총량의 약 {share}를 차지하는데, 고르게 퍼진다면 그 자리에는 4분의 1이 놓일 것입니다. 실질적인 결과는 연평균값이 {city}의 개별 달들을 제대로 설명하지 못한다는 것입니다 — 나머지 계절은 그 숫자에서 짐작하는 것보다 건조합니다.",
    rainEven:
      "강수는 한 해가 허락하는 만큼 고르게 나뉘어 있습니다 — 가장 비가 많은 연속 세 달조차 총량의 {share} 정도만 담고, 완전히 평평한 한 해라면 4분의 1이 될 몫입니다. {city}에는 일정을 맞춰 둘 건기도, 피해 다닐 우기도 없으며, 연간 수치는 거의 어느 달에나 들어맞는 설명이 됩니다.",
    swingWide:
      "기록에서 진폭이 가장 컸던 하루는 가장 추운 시각에서 가장 더운 시각까지 {swing} 움직였습니다. 이만한 폭은 맑은 하늘 아래 마른 공기가 남기는 흔적입니다. 오후의 열을 붙들어 둘 수증기가 적어 해가 진 뒤 지면이 그 열을 복사로 도로 내보내고, 그렇게 단 하루가 두 계절 몫의 기온을 떠안게 됩니다.",
    swingNarrow:
      "기록에서 가장 극단적이었던 하루조차 가장 추운 시각에서 가장 더운 시각까지 {swing}밖에 움직이지 않았습니다. 이것은 물이 하는 일입니다 — 가까운 바다나 늘 습한 기단이 낮의 열을 저장했다가 밤사이 돌려줍니다 — 그래서 {city}의 하루 진폭은 내륙의 여느 곳은 좀처럼 이르지 못하는 좁은 띠 안에 머뭅니다.",
    cappedFreezing:
      "기록에는 하루 최고기온이 {cap}에 그친 날이 있습니다. 추운 밤이 아니라, 하루 내내 어는점 위로 올라서지 못한 하루입니다. 이는 관측 사상 가장 낮았던 기온과는 다른 측정입니다. 추위가 얼마나 깊이 내려갔는지가 아니라 얼마나 오래 버텼는지를 말해 주며, 눈이 쌓인 채 남을지 녹을지를 가르는 수치도 이쪽입니다.",
    cappedMild:
      "{city}에서 기록된 가장 추운 날조차 가장 따뜻한 시각에는 {cap}까지 올라갔습니다. 이 기후를 한눈에 읽히게 하는 것은 어떤 평균값도 아니고 바로 이 천장입니다. 오후가 정말로 추워지는 해의 모습은 존재하지 않으며, 그 한 가지가 실질적인 물음 여럿을 열두 달 전체에 대해 한꺼번에 정리해 줍니다.",
    fitClear:
      "{years}년에 걸쳐 온난화 직선의 결정계수 R² 값은 약 {r2}에 이릅니다 — 단일 지점치고는 높은 값입니다. 한 지점에서는 화산의 영향을 받은 여름 하나, 블로킹에 갇힌 겨울 하나가 십 년을 홀로 좌우하기도 하기 때문입니다. {city}의 기록은 이 규모에서 보기 드물게 정연해서, 신호를 잡음 속에서 겨우 읽어 내는 상황이 아닙니다.",
    fitNoisy:
      "{years}년을 통틀어 추세선이 설명해 내는 몫은 결정계수 R² 값으로 약 {r2}에 그칩니다. 이것이 추세를 반박하는 근거는 아닙니다 — {city}의 개별 연도를 좌우하는 것은 느린 배경 이동보다 대기 순환 쪽이라는 뜻입니다. 그러니 잇닿은 두 해를 서로 견주어 보아도 거기서 읽어 낼 것은 거의 없습니다.",
  },
  vi: {
    rainConcentrated:
      "Mưa đến thành mùa chứ không rải đều cả năm: ba tháng liên tiếp mưa nhiều nhất mang khoảng {share} tổng lượng cả năm, trong khi một phân bố đều sẽ chỉ đặt vào đó một phần tư. Hệ quả thực tế là con số trung bình năm mô tả rất tệ phần lớn các tháng riêng lẻ ở {city} — quãng còn lại của năm khô hơn những gì con số ấy gợi ra.",
    rainEven:
      "Lượng mưa được rải đều gần như hết mức một năm cho phép — ba tháng liên tiếp mưa nhiều nhất cũng chỉ giữ chừng {share} tổng lượng, so với một phần tư của một năm rải hoàn toàn đều. Ở {city} không có mùa khô nào để tính trước, cũng không có mùa mưa nào để tránh, và con số cả năm mô tả khá đúng gần như bất kỳ tháng nào.",
    swingWide:
      "Ngày có biên độ rộng nhất trong toàn bộ chuỗi quan trắc đã dịch chuyển {swing} giữa giờ lạnh nhất và giờ nóng nhất của chính nó. Một biên độ như thế là dấu ấn của không khí khô dưới bầu trời quang: vì gần như không có hơi ẩm nào giữ lại hơi nóng buổi chiều, mặt đất bức xạ nó trở lại sau khi mặt trời lặn, và một ngày rốt cuộc mang trong mình nhiệt độ của hai mùa.",
    swingNarrow:
      "Ngay cả ngày cực đoan nhất trong chuỗi quan trắc cũng chỉ dịch chuyển {swing} từ giờ lạnh nhất đến giờ nóng nhất của nó. Nước làm điều đó — một vùng biển gần hoặc một khối khí ẩm ổn định tích lấy hơi nóng ban ngày rồi trả lại trong đêm — nên nhịp ngày đêm ở {city} luôn nằm trong một dải mà phần lớn các nơi sâu trong lục địa không bao giờ đạt tới.",
    cappedFreezing:
      "Trong chuỗi quan trắc có một ngày mà nhiệt độ cao nhất chỉ là {cap}: không phải một đêm lạnh, mà là trọn một ngày chưa từng vượt quá điểm đóng băng. Đó là một phép đo khác với nhiệt độ thấp nhất từng ghi được. Nó nói cái lạnh kéo dài bao lâu chứ không phải xuống sâu tới đâu, và chính nó quyết định tuyết nằm lại hay tan đi.",
    cappedMild:
      "Ngày lạnh nhất từng ghi được ở {city} vẫn đạt tới {cap} vào lúc ấm nhất của nó. Chính cái trần đó, chứ không phải một giá trị trung bình nào, mới làm khí hậu nơi này đọc được chỉ trong một cái nhìn: không có phiên bản nào của năm mà buổi chiều trở nên thật sự lạnh, và điều đó giải quyết một loạt câu hỏi thực tế cho cả mười hai tháng cùng một lúc.",
    fitClear:
      "Qua {years} năm, đường xu thế ấm lên đạt hệ số xác định khoảng {r2} — một con số cao đối với một địa điểm đơn lẻ, nơi chỉ một mùa hè núi lửa hay một mùa đông bị áp cao chặn cũng đủ chi phối cả một thập kỷ. Chuỗi quan trắc ở {city} có trật tự một cách bất thường ở quy mô này: ở đây không phải chật vật gạn tín hiệu ra khỏi nhiễu.",
    fitNoisy:
      "Qua {years} năm, đường xu thế chỉ đạt hệ số xác định chừng {r2}. Đó không phải là lập luận chống lại bản thân xu thế — nó có nghĩa là từng năm riêng lẻ ở {city} bị hoàn lưu khí quyển chi phối nhiều hơn hẳn so với chuyển dịch nền chậm chạp, nên hai năm liền kề đem so với nhau thì hầu như không nói lên điều gì.",
  },
};
