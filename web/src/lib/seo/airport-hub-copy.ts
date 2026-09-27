import type { PageLang } from "@/lib/seo/i18n-seo";
import { frInterpolate } from "./fr-liaison";

/**
 * ── Prosa fuer den /airport-weather HUB ────────────────────────────────────────────────────
 *
 * Befund 18.09.2026, live gemessen: die Hub-Seite trug 78 Woerter — und zwar ausschliesslich
 * die nackte Laenderliste („Afghanistan 33 · Aegypten 26 · …"). Kein Einleitungsabsatz, keine
 * Erklaerung, kein einziger Messwert, und das auf einer Seite, die in der Navigation steht.
 * Fuer einen AdSense-Pruefer ist das ein Verzeichnis ohne Inhalt.
 *
 * Diese Datei traegt NUR die neue, handgeschriebene Prosa. Alles, was der Hub sonst braucht,
 * steht schon lokalisiert nebenan und wird wiederverwendet statt ein 35. Mal uebersetzt:
 *   · airport-locales (apStr): nearbyAirports, factVisibility/-Wind/-Cloud/-Ceiling,
 *     flightCategory, estimateNote, faqCatsQ/A, faqMetarQ/A, faqTitle, home
 *   · airport-hub-locales: hubMetaTitle/-Desc (Titel + Lead der Seite)
 *   · hub-i18n: beach.byCountry („Nach Land")
 *
 * Titel und Beschreibungen bleiben in airport-hub-locales.ts — die werden vom SERP-Budget
 * gemessen, diese hier nicht; zwei Dateien mit zwei Vertraegen statt einer mit beiden.
 *
 * Luftfahrt-Abkuerzungen (VFR/MVFR/IFR/LIFR, METAR, TAF) sind ICAO-Standards und bleiben in
 * jeder Sprache woertlich, genau wie in den Tabellen nebenan. Knoten/Fuss stehen neben km/h,
 * weil die Zulassungsgrenzen der Flugzeuge in Knoten veroeffentlicht sind.
 */

export const AIRPORT_HUB_COPY_EN: Record<string, string> = {
  intro1:
    "Aviation weather answers a different question from a city forecast: not whether you need a jacket, but whether an aircraft can take off, approach and land. Four values decide it — how far a pilot can see along the runway, how low the cloud base sits above it, how much of the wind blows across the runway instead of down it, and whether temperature and dew point are close enough for fog or airframe icing to form.",
  intro2:
    "That matters to private and glider pilots planning a flight, to drone operators bound by visual line of sight, and to travellers with a tight connection who want to know why departures are stacking up. Every airport page runs the leading global forecast models for the field's own coordinates, turns the result into the flight category (VFR/MVFR/IFR/LIFR) and a coded METAR-style line, and refreshes every half hour. It is planning material, not an official briefing — the authoritative METAR and TAF come from your aviation authority.",
  popularTitle: "Most searched airports",
  directoryTitle: "All airports by country",
  directoryNote:
    "{airports} airports in {countries} countries. Open a country to see every field it holds, each with its own live conditions page.",
  faqCeilQ: "What does cloud ceiling mean?",
  faqCeilA:
    "The ceiling is the height above the runway of the lowest cloud layer that covers more than half the sky, given in feet. It decides how late on the approach a pilot first sees the runway: above 3,000 feet the field is VFR, between 1,000 and 3,000 feet it is MVFR, and below 1,000 feet instrument procedures apply. We estimate it from the spread between temperature and dew point together with cloud cover, so it is a model value rather than an observed one.",
  faqXwindQ: "At what crosswind does it get critical?",
  faqXwindA:
    "Only the share of the wind that blows at right angles to the runway counts. Light training aircraft are typically certified for around 25 km/h (15 knots) of crosswind, airliners for 65–100 km/h (35–55 knots) depending on the type and on whether the runway is wet or icy. A 40 km/h wind 30 degrees off the runway heading leaves a 20 km/h crosswind; the same wind straight across leaves all 40. Each airport page splits the current wind into head-, cross- and tailwind for every runway.",
};

export const AIRPORT_HUB_COPY: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    intro1:
      "Flugwetter beantwortet eine andere Frage als eine Stadtvorhersage: nicht, ob man eine Jacke braucht, sondern ob ein Flugzeug starten, anfliegen und landen kann. Vier Werte entscheiden das – wie weit eine Pilotin die Piste entlangsieht, wie tief die Wolkenuntergrenze darüber hängt, wie viel vom Wind quer über die Bahn statt die Bahn entlang weht, und ob Temperatur und Taupunkt nahe genug beieinanderliegen für Nebel oder Vereisung.",
    intro2:
      "Das betrifft Privat- und Segelflieger bei der Flugvorbereitung, Drohnenpiloten, die auf Sichtverbindung angewiesen sind, und Reisende mit knapper Umsteigeverbindung, die wissen wollen, warum sich die Abflüge stauen. Jede Flughafenseite rechnet für die Koordinaten des Flugplatzes selbst die führenden globalen Vorhersagemodelle durch, übersetzt sie in die Flugkategorie (VFR/MVFR/IFR/LIFR) und eine METAR-artige Codezeile und aktualisiert sich alle dreißig Minuten. Das ist Planungsmaterial, kein amtliches Briefing – das verbindliche METAR und das TAF kommen von deiner Luftfahrtbehörde.",
    popularTitle: "Meistgesuchte Flughäfen",
    directoryTitle: "Alle Flughäfen nach Land",
    directoryNote:
      "{airports} Flughäfen in {countries} Ländern. Öffne ein Land, um jeden Flugplatz darin zu sehen – jeder mit eigener Seite für die aktuellen Bedingungen.",
    faqCeilQ: "Was bedeutet die Wolkenuntergrenze?",
    faqCeilA:
      "Die Wolkenuntergrenze ist die Höhe über der Piste, in der die unterste Wolkenschicht liegt, die mehr als die Hälfte des Himmels bedeckt – angegeben in Fuß. Sie entscheidet, wann im Anflug die Bahn erstmals sichtbar wird: über 3.000 Fuß ist der Platz VFR, zwischen 1.000 und 3.000 Fuß MVFR, unter 1.000 Fuß gelten Instrumentenverfahren. Wir schätzen sie aus dem Abstand zwischen Temperatur und Taupunkt zusammen mit der Bewölkung – es ist also ein Modellwert, kein gemessener.",
    faqXwindQ: "Ab welcher Seitenwindkomponente wird es kritisch?",
    faqXwindA:
      "Es zählt nur der Anteil des Windes, der im rechten Winkel zur Piste weht. Leichte Schulflugzeuge sind typischerweise für rund 25 km/h (15 Knoten) Seitenwind zugelassen, Verkehrsflugzeuge je nach Muster und Bahnzustand für 65–100 km/h (35–55 Knoten). Ein Wind von 40 km/h, der in einem Winkel von 30 Grad zur Bahnrichtung weht, ergibt 20 km/h Seitenwind; derselbe Wind genau quer ergibt volle 40. Jede Flughafenseite zerlegt den aktuellen Wind für jede Piste in Gegen-, Seiten- und Rückenwind.",
  },
  es: {
    intro1:
      "La meteorología aeronáutica responde a una pregunta distinta de la del tiempo urbano: no si hace falta abrigo, sino si un avión puede despegar, aproximarse y aterrizar. Cuatro valores lo deciden: hasta dónde ve el piloto a lo largo de la pista, a qué altura está el techo de nubes sobre ella, cuánto viento cruza la pista en lugar de recorrerla, y si temperatura y punto de rocío están lo bastante cerca para formar niebla o engelamiento.",
    intro2:
      "Interesa a pilotos privados y de planeador que preparan un vuelo, a operadores de dron obligados a mantener el contacto visual y a viajeros con una conexión ajustada que quieren saber por qué se acumulan las salidas. Cada página de aeropuerto calcula con los principales modelos globales el tiempo en las coordenadas del propio campo, lo traduce a la categoría de vuelo (VFR/MVFR/IFR/LIFR) y a una línea codificada tipo METAR, y se actualiza cada media hora. Es material de planificación, no un briefing oficial: el METAR y el TAF vinculantes los publica tu autoridad aeronáutica.",
    popularTitle: "Aeropuertos más buscados",
    directoryTitle: "Todos los aeropuertos por país",
    directoryNote:
      "{airports} aeropuertos en {countries} países. Abre un país para ver todos sus campos, cada uno con su propia página de condiciones en directo.",
    faqCeilQ: "¿Qué significa el techo de nubes?",
    faqCeilA:
      "El techo es la altura sobre la pista de la capa de nubes más baja que cubre más de la mitad del cielo, expresada en pies. Determina cuándo aparece la pista durante la aproximación: por encima de 3.000 pies el campo es VFR, entre 1.000 y 3.000 pies es MVFR y por debajo de 1.000 pies rigen los procedimientos instrumentales. Lo estimamos a partir de la diferencia entre temperatura y punto de rocío junto con la nubosidad, así que es un valor de modelo, no observado.",
    faqXwindQ: "¿A partir de qué viento cruzado se complica?",
    faqXwindA:
      "Solo cuenta la componente del viento perpendicular a la pista. Las avionetas de escuela suelen estar certificadas para unos 25 km/h (15 nudos) de viento cruzado; los aviones comerciales, para 65–100 km/h (35–55 nudos) según el modelo y si la pista está mojada o helada. Un viento de 40 km/h a 30 grados del eje de pista deja 20 km/h de componente cruzada; el mismo viento totalmente de través deja los 40. Cada página de aeropuerto descompone el viento actual en componente de cara, cruzada y de cola para cada pista.",
  },
  fr: {
    intro1:
      "La météo aéronautique répond à une autre question que la météo d'une ville : non pas s'il faut une veste, mais si un avion peut décoller, approcher et atterrir. Quatre valeurs en décident — jusqu'où le pilote voit le long de la piste, à quelle hauteur le plafond nuageux s'installe au-dessus de la piste, quelle part du vent traverse la piste au lieu de la suivre, et si température et point de rosée sont assez proches pour former du brouillard ou du givrage.",
    intro2:
      "Cela concerne les pilotes privés et vélivoles qui préparent un vol, les télépilotes de drone tenus à la vue directe, et les voyageurs en correspondance serrée qui veulent comprendre pourquoi les départs s'accumulent. Chaque page d'aéroport calcule les conditions aux coordonnées mêmes du terrain à partir des principaux modèles mondiaux, les traduit en catégorie de vol (VFR/MVFR/IFR/LIFR) et en une ligne codée de type METAR, et se rafraîchit toutes les trente minutes. C'est un support de planification, pas un briefing officiel : le METAR et le TAF qui font foi viennent de votre autorité de l'aviation civile.",
    popularTitle: "Aéroports les plus recherchés",
    directoryTitle: "Tous les aéroports par pays",
    directoryNote:
      "{airports} aéroports dans {countries} pays. Ouvrez un pays pour voir chacun de ses terrains, chacun avec sa page de conditions en direct.",
    faqCeilQ: "Que signifie le plafond nuageux ?",
    faqCeilA:
      "Le plafond est la hauteur, au-dessus de la piste, de la couche nuageuse la plus basse qui couvre plus de la moitié du ciel, exprimée en pieds. Il décide à quel moment de l'approche la piste devient visible : au-dessus de 3 000 pieds le terrain est VFR, entre 1 000 et 3 000 pieds MVFR, et sous 1 000 pieds les procédures aux instruments s'appliquent. Nous l'estimons à partir de l'écart entre température et point de rosée combiné à la nébulosité : c'est donc une valeur de modèle, pas une observation.",
    faqXwindQ: "À partir de quel vent traversier cela devient-il critique ?",
    faqXwindA:
      "Seule compte la composante du vent perpendiculaire à la piste. Les avions-écoles légers sont en général certifiés pour environ 25 km/h (15 nœuds) de vent traversier, les avions de ligne pour 65 à 100 km/h (35 à 55 nœuds) selon le type et selon que la piste est mouillée ou verglacée. Un vent de 40 km/h à 30 degrés de l'axe laisse 20 km/h de composante traversière ; le même vent plein travers en laisse 40. Chaque page d'aéroport décompose le vent actuel en vent de face, traversier et arrière pour chaque piste.",
  },
  it: {
    intro1:
      "La meteorologia aeronautica risponde a una domanda diversa da quella del meteo cittadino: non se serve una giacca, ma se un aereo può decollare, avvicinarsi alla pista e atterrare. Lo decidono quattro valori — fin dove il pilota vede lungo la pista, quanto è basso il plafond delle nubi sopra di essa, quanta parte del vento attraversa la pista invece di percorrerla, e se temperatura e punto di rugiada sono abbastanza vicini da formare nebbia o ghiaccio.",
    intro2:
      "Riguarda i piloti privati e di aliante che preparano un volo, gli operatori di droni vincolati al contatto visivo e i viaggiatori con una coincidenza stretta che vogliono capire perché le partenze si accumulano. Ogni pagina di aeroporto calcola le previsioni per le coordinate del campo stesso con i principali modelli globali, le traduce nella categoria di volo (VFR/MVFR/IFR/LIFR) e in una riga codificata in stile METAR, e si aggiorna ogni mezz'ora. È materiale di pianificazione, non un briefing ufficiale: il METAR e il TAF che fanno fede li pubblica la tua autorità aeronautica.",
    popularTitle: "Aeroporti più cercati",
    directoryTitle: "Tutti gli aeroporti per Paese",
    directoryNote:
      "{airports} aeroporti in {countries} Paesi. Apri un Paese per vedere ogni suo campo, ciascuno con la propria pagina di condizioni in tempo reale.",
    faqCeilQ: "Che cos'è il plafond delle nubi?",
    faqCeilA:
      "Il plafond è l'altezza sulla pista dello strato di nubi più basso che copre più di metà del cielo, espressa in piedi. Decide quanto tardi, in avvicinamento, il pilota vede la pista: sopra i 3.000 piedi il campo è VFR, tra 1.000 e 3.000 piedi è MVFR, sotto i 1.000 piedi valgono le procedure strumentali. Lo stimiamo dalla differenza tra temperatura e punto di rugiada insieme alla copertura nuvolosa: è quindi un valore di modello, non osservato.",
    faqXwindQ: "Quando diventa critico il vento al traverso?",
    faqXwindA:
      "Conta solo la componente del vento perpendicolare alla pista. Gli aerei leggeri da scuola sono in genere certificati per circa 25 km/h (15 nodi) di vento al traverso, gli aerei di linea per 65–100 km/h (35–55 nodi) a seconda del tipo e del fatto che la pista sia bagnata o ghiacciata. Un vento di 40 km/h a 30 gradi dall'asse pista lascia 20 km/h al traverso; lo stesso vento perfettamente di traverso li lascia tutti e 40. Ogni pagina di aeroporto scompone il vento attuale in frontale, al traverso e in coda per ciascuna pista.",
  },
  pt: {
    intro1:
      "A meteorologia aeronáutica responde a uma pergunta diferente da do tempo urbano: não se é preciso casaco, mas se uma aeronave consegue descolar, aproximar-se e aterrar. Quatro valores decidem — até onde o piloto vê ao longo da pista, a que altura está o teto de nuvens sobre ela, quanto do vento atravessa a pista em vez de a percorrer, e se temperatura e ponto de orvalho estão suficientemente próximos para formar nevoeiro ou gelo.",
    intro2:
      "Interessa a pilotos privados e de planador que preparam um voo, a operadores de drone obrigados a manter contacto visual e a viajantes com ligação apertada que querem saber por que as partidas se acumulam. Cada página de aeroporto aplica os principais modelos globais às coordenadas do próprio campo, traduz o resultado na categoria de voo (VFR/MVFR/IFR/LIFR) e numa linha codificada ao estilo METAR, e atualiza-se a cada meia hora. É material de planeamento, não um briefing oficial: o METAR e o TAF que fazem fé vêm da sua autoridade aeronáutica.",
    popularTitle: "Aeroportos mais procurados",
    directoryTitle: "Todos os aeroportos por país",
    directoryNote:
      "{airports} aeroportos em {countries} países. Abra um país para ver todos os seus campos, cada um com a sua página de condições em direto.",
    faqCeilQ: "O que significa teto de nuvens?",
    faqCeilA:
      "O teto é a altura sobre a pista da camada de nuvens mais baixa que cobre mais de metade do céu, dada em pés. Decide quão tarde, na aproximação, o piloto vê a pista: acima de 3.000 pés o campo é VFR, entre 1.000 e 3.000 pés é MVFR e abaixo de 1.000 pés aplicam-se procedimentos por instrumentos. Estimamo-lo a partir da diferença entre temperatura e ponto de orvalho em conjunto com a nebulosidade — é, portanto, um valor de modelo e não observado.",
    faqXwindQ: "A partir de que intensidade o vento cruzado se torna crítico?",
    faqXwindA:
      "Só conta a componente do vento perpendicular à pista. Os aviões ligeiros de escola estão normalmente certificados para cerca de 25 km/h (15 nós) de vento cruzado, os aviões de linha para 65–100 km/h (35–55 nós) consoante o tipo e o facto de a pista estar molhada ou gelada. Um vento de 40 km/h a 30 graus do eixo da pista deixa 20 km/h de componente cruzada; o mesmo vento totalmente de través deixa os 40. Cada página de aeroporto decompõe o vento atual em vento de proa, cruzado e de cauda para cada pista.",
  },
  nl: {
    intro1:
      "Luchtvaartweer beantwoordt een andere vraag dan een stadsverwachting: niet of je een jas nodig hebt, maar of een vliegtuig kan opstijgen, naderen en landen. Vier waarden bepalen dat – hoe ver een piloot langs de baan kijkt, hoe laag de wolkenbasis erboven hangt, hoeveel van de wind dwars over de baan waait in plaats van erlangs, en of temperatuur en dauwpunt dicht genoeg bij elkaar liggen voor mist of ijsafzetting.",
    intro2:
      "Dat is van belang voor privé- en zweefvliegers die een vlucht voorbereiden, voor dronevliegers die zicht op hun toestel moeten houden, en voor reizigers met een krappe overstap die willen weten waarom de vertrekken zich opstapelen. Elke luchthavenpagina rekent de coördinaten van het veld zelf door met de toonaangevende mondiale modellen, vertaalt ze naar de vluchtcategorie (VFR/MVFR/IFR/LIFR) en een gecodeerde METAR-achtige regel, en ververst elk half uur. Het is planningsmateriaal, geen officiële briefing: de bindende METAR en TAF komen van je luchtvaartautoriteit.",
    popularTitle: "Meest gezochte luchthavens",
    directoryTitle: "Alle luchthavens per land",
    directoryNote:
      "{airports} luchthavens in {countries} landen. Open een land om elk veld te zien, elk met een eigen pagina met actuele omstandigheden.",
    faqCeilQ: "Wat betekent wolkenbasis?",
    faqCeilA:
      "De wolkenbasis is de hoogte boven de baan van de laagste wolkenlaag die meer dan de helft van de hemel bedekt, in voet. Ze bepaalt op welk moment in de nadering een piloot de baan ziet: boven 3.000 voet is het veld VFR, tussen 1.000 en 3.000 voet MVFR, onder 1.000 voet gelden instrumentprocedures. We schatten die uit het verschil tussen temperatuur en dauwpunt samen met de bewolking – het is dus een modelwaarde, geen waarneming.",
    faqXwindQ: "Vanaf welke dwarswind wordt het kritiek?",
    faqXwindA:
      "Alleen het deel van de wind dat haaks op de baan staat telt. Lichte lesvliegtuigen zijn doorgaans gecertificeerd voor ongeveer 25 km/u (15 knopen) dwarswind, verkeersvliegtuigen voor 65–100 km/u (35–55 knopen), afhankelijk van het type en of de baan nat of ijzig is. Een wind van 40 km/u onder een hoek van 30 graden met de baanrichting levert 20 km/u dwarswind op; dezelfde wind recht dwars levert de volle 40 op. Elke luchthavenpagina splitst de actuele wind per baan in tegen-, dwars- en rugwind.",
  },
  pl: {
    intro1:
      "Meteorologia lotnicza odpowiada na inne pytanie niż prognoza dla miasta: nie czy przyda się kurtka, lecz czy samolot może wystartować, podejść i wylądować. Decydują cztery wartości – jak daleko pilot widzi wzdłuż drogi startowej, jak nisko wisi nad nią podstawa chmur, jaka część wiatru wieje w poprzek pasa zamiast wzdłuż niego oraz czy temperatura i punkt rosy są na tyle blisko siebie, by powstała mgła lub oblodzenie.",
    intro2:
      "Ma to znaczenie dla pilotów prywatnych i szybowcowych planujących lot, dla operatorów dronów zobowiązanych do lotu w zasięgu wzroku oraz dla podróżnych z krótką przesiadką, którzy chcą wiedzieć, dlaczego odloty się piętrzą. Każda strona lotniska liczy współrzędne samego lotniska na podstawie czołowych modeli globalnych, przelicza je na kategorię lotu (VFR/MVFR/IFR/LIFR) oraz zakodowaną linię w stylu METAR i odświeża się co pół godziny. To materiał planistyczny, nie oficjalny briefing – wiążące METAR i TAF wydaje twój urząd lotnictwa cywilnego.",
    popularTitle: "Najczęściej wyszukiwane lotniska",
    directoryTitle: "Wszystkie lotniska według kraju",
    directoryNote:
      "{airports} lotnisk w {countries} krajach. Otwórz kraj, aby zobaczyć każde lotnisko – każde z własną stroną z bieżącymi warunkami.",
    faqCeilQ: "Co oznacza podstawa chmur?",
    faqCeilA:
      "Podstawa chmur to wysokość nad drogą startową, na jakiej zalega najniższa warstwa chmur zakrywająca ponad połowę nieba, podawana w stopach. Decyduje, jak późno na podejściu pilot zobaczy pas: powyżej 3000 stóp lotnisko jest VFR, między 1000 a 3000 stóp MVFR, poniżej 1000 stóp obowiązują procedury przyrządowe. Szacujemy ją z różnicy między temperaturą a punktem rosy w połączeniu z zachmurzeniem – to wartość modelowa, nie obserwowana.",
    faqXwindQ: "Przy jakim wietrze bocznym robi się krytycznie?",
    faqXwindA:
      "Liczy się wyłącznie składowa wiatru prostopadła do pasa. Lekkie samoloty szkolne są zwykle certyfikowane na około 25 km/h (15 węzłów) wiatru bocznego, samoloty komunikacyjne na 65–100 km/h (35–55 węzłów) zależnie od typu oraz tego, czy pas jest mokry lub oblodzony. Wiatr 40 km/h pod kątem 30 stopni do osi pasa daje 20 km/h składowej bocznej; ten sam wiatr dokładnie w poprzek daje pełne 40. Każda strona lotniska rozkłada bieżący wiatr na czołowy, boczny i tylny dla każdej drogi startowej.",
  },
  ru: {
    intro1:
      "Авиационная погода отвечает на другой вопрос, чем городской прогноз: не нужна ли куртка, а сможет ли самолёт взлететь, зайти на посадку и приземлиться. Решают четыре величины — как далеко пилот видит вдоль полосы, насколько низко над ней лежит нижняя граница облаков, какая часть ветра дует поперёк полосы, а не вдоль неё, и достаточно ли близки температура и точка росы, чтобы образовался туман или обледенение.",
    intro2:
      "Это важно частным и планерным пилотам при подготовке полёта, операторам дронов, обязанным держать аппарат в поле зрения, и пассажирам с короткой стыковкой, которые хотят понять, почему вылеты задерживаются. Каждая страница аэропорта рассчитывает погоду для координат самого аэродрома по ведущим глобальным моделям, переводит её в категорию полёта (VFR/MVFR/IFR/LIFR) и закодированную строку в стиле METAR и обновляется каждые полчаса. Это материал для планирования, а не официальный брифинг: обязательные METAR и TAF выпускает ваше авиационное ведомство.",
    popularTitle: "Самые популярные аэропорты",
    directoryTitle: "Все аэропорты по странам",
    directoryNote:
      "Аэропортов: {airports}, стран: {countries}. Откройте страну, чтобы увидеть каждый аэродром — у каждого своя страница с текущими условиями.",
    faqCeilQ: "Что означает нижняя граница облаков?",
    faqCeilA:
      "Нижняя граница облаков — это высота над полосой, на которой лежит самый нижний слой облаков, закрывающий более половины неба; её указывают в футах. Она определяет, насколько поздно на заходе пилот увидит полосу: выше 3000 футов аэродром работает по VFR, между 1000 и 3000 футов — MVFR, ниже 1000 футов действуют приборные процедуры. Мы оцениваем её по разнице между температурой и точкой росы вместе с облачностью, то есть это модельная, а не измеренная величина.",
    faqXwindQ: "При каком боковом ветре становится критично?",
    faqXwindA:
      "Считается только составляющая ветра, перпендикулярная полосе. Лёгкие учебные самолёты обычно сертифицированы примерно на 25 км/ч (15 узлов) бокового ветра, магистральные — на 65–100 км/ч (35–55 узлов) в зависимости от типа и от того, мокрая полоса или обледенелая. Ветер 40 км/ч под углом 30 градусов к оси полосы даёт 20 км/ч боковой составляющей; тот же ветер точно поперёк даёт все 40. Каждая страница аэропорта раскладывает текущий ветер на встречный, боковой и попутный для каждой полосы.",
  },
  uk: {
    intro1:
      "Авіаційна погода відповідає на інше питання, ніж міський прогноз: не чи потрібна куртка, а чи зможе літак злетіти, зайти на посадку й приземлитися. Вирішують чотири величини — як далеко пілот бачить уздовж смуги, як низько над нею лежить нижня межа хмар, яка частка вітру дме впоперек смуги, а не вздовж неї, і чи достатньо близькі температура та точка роси, щоб утворився туман або обледеніння.",
    intro2:
      "Це важливо приватним і планерним пілотам під час підготовки польоту, операторам дронів, які мусять тримати апарат у полі зору, і мандрівникам із короткою пересадкою, що хочуть знати, чому вильоти затримуються. Кожна сторінка аеропорту розраховує погоду для координат самого аеродрому за провідними глобальними моделями, переводить її в категорію польоту (VFR/MVFR/IFR/LIFR) та закодований рядок у стилі METAR і оновлюється щопівгодини. Це матеріал для планування, а не офіційний брифінг: обов'язкові METAR і TAF видає ваше авіаційне відомство.",
    popularTitle: "Найпопулярніші аеропорти",
    directoryTitle: "Усі аеропорти за країнами",
    directoryNote:
      "Аеропортів: {airports}, країн: {countries}. Відкрийте країну, щоб побачити кожен аеродром — у кожного власна сторінка з поточними умовами.",
    faqCeilQ: "Що означає нижня межа хмар?",
    faqCeilA:
      "Нижня межа — це висота над смугою, на якій лежить найнижчий шар хмар, що вкриває понад половину неба; її подають у футах. Вона визначає, як пізно під час заходу на посадку пілот побачить смугу: вище 3000 футів аеродром працює за VFR, між 1000 і 3000 футів — MVFR, нижче 1000 футів діють приладові процедури. Ми оцінюємо її з різниці між температурою й точкою роси разом із хмарністю, тож це модельна, а не спостережена величина.",
    faqXwindQ: "За якого бічного вітру стає критично?",
    faqXwindA:
      "Рахується лише складова вітру, перпендикулярна до смуги. Легкі навчальні літаки зазвичай сертифіковані приблизно на 25 км/год (15 вузлів) бічного вітру, магістральні — на 65–100 км/год (35–55 вузлів) залежно від типу та від того, мокра смуга чи обледеніла. Вітер 40 км/год під кутом 30 градусів до осі смуги дає 20 км/год бічної складової; той самий вітер точно впоперек дає всі 40. Кожна сторінка аеропорту розкладає поточний вітер на зустрічний, бічний і попутний для кожної смуги.",
  },
  ro: {
    intro1:
      "Meteorologia aeronautică răspunde altei întrebări decât prognoza unui oraș: nu dacă îți trebuie o jachetă, ci dacă un avion poate decola, se poate apropia și poate ateriza. Patru valori decid — cât de departe vede pilotul de-a lungul pistei, cât de jos stă plafonul de nori deasupra ei, cât din vânt bate de-a curmezișul pistei în loc să o urmeze și dacă temperatura și punctul de rouă sunt destul de apropiate pentru ceață sau givraj.",
    intro2:
      "Contează pentru piloții privați și de planor care pregătesc un zbor, pentru operatorii de drone obligați să păstreze contactul vizual și pentru călătorii cu o conexiune strânsă care vor să știe de ce se acumulează întârzieri la plecări. Fiecare pagină de aeroport calculează vremea pentru coordonatele aerodromului însuși din principalele modele globale, le traduce în categoria de zbor (VFR/MVFR/IFR/LIFR) și într-o linie codificată în stil METAR și se reîmprospătează la fiecare jumătate de oră. Este material de planificare, nu un briefing oficial: METAR-ul și TAF-ul oficiale vin de la autoritatea ta aeronautică.",
    popularTitle: "Cele mai căutate aeroporturi",
    directoryTitle: "Toate aeroporturile după țară",
    directoryNote:
      "{airports} de aeroporturi în {countries} de țări. Deschide o țară pentru a vedea fiecare teren, fiecare cu propria pagină de condiții în timp real.",
    faqCeilQ: "Ce înseamnă plafonul de nori?",
    faqCeilA:
      "Plafonul este înălțimea deasupra pistei la care se află cel mai jos strat de nori ce acoperă mai mult de jumătate din cer, exprimată în picioare. Decide cât de târziu în timpul apropierii vede pilotul pista: peste 3.000 de picioare terenul este VFR, între 1.000 și 3.000 de picioare este MVFR, iar sub 1.000 de picioare se aplică procedurile instrumentale. Îl estimăm din diferența dintre temperatură și punctul de rouă împreună cu nebulozitatea — este deci o valoare de model, nu una observată.",
    faqXwindQ: "De la ce vânt lateral devine critic?",
    faqXwindA:
      "Contează doar componenta vântului perpendiculară pe pistă. Avioanele ușoare de școală sunt de obicei certificate pentru circa 25 km/h (15 noduri) de vânt lateral, iar avioanele de linie pentru 65–100 km/h (35–55 de noduri), în funcție de tip și de faptul că pista este udă sau înghețată. Un vânt de 40 km/h la 30 de grade față de axul pistei lasă 20 km/h componentă laterală; același vânt perfect transversal lasă tot cei 40. Fiecare pagină de aeroport descompune vântul actual în vânt de față, lateral și de spate pentru fiecare pistă.",
  },
  el: {
    intro1:
      "Η αεροπορική μετεωρολογία απαντά σε άλλο ερώτημα από την πρόγνωση μιας πόλης: όχι αν χρειάζεστε μπουφάν, αλλά αν ένα αεροσκάφος μπορεί να απογειωθεί, να προσεγγίσει και να προσγειωθεί. Το κρίνουν τέσσερα μεγέθη — πόσο μακριά βλέπει ο πιλότος κατά μήκος του διαδρόμου, πόσο χαμηλά βρίσκεται η βάση των νεφών από πάνω του, πόσος άνεμος πνέει εγκάρσια στον διάδρομο αντί κατά μήκος του, και αν θερμοκρασία και σημείο δρόσου είναι αρκετά κοντά ώστε να σχηματιστεί ομίχλη ή παγοποίηση.",
    intro2:
      "Αυτό αφορά ιδιώτες πιλότους και ανεμοπόρους που προετοιμάζουν πτήση, χειριστές drone που οφείλουν να έχουν οπτική επαφή και ταξιδιώτες με στενή ανταπόκριση που θέλουν να καταλάβουν γιατί συσσωρεύονται οι αναχωρήσεις. Κάθε σελίδα αεροδρομίου υπολογίζει τιμές για τις συντεταγμένες του ίδιου του αεροδρομίου από τα κορυφαία παγκόσμια μοντέλα, τις μεταφράζει σε κατηγορία πτήσης (VFR/MVFR/IFR/LIFR) και σε κωδικοποιημένη γραμμή τύπου METAR και ανανεώνεται κάθε μισή ώρα. Είναι υλικό σχεδιασμού, όχι επίσημη ενημέρωση: το δεσμευτικό METAR και TAF το εκδίδει η αρχή πολιτικής αεροπορίας της χώρας σας.",
    popularTitle: "Τα πιο αναζητούμενα αεροδρόμια",
    directoryTitle: "Όλα τα αεροδρόμια ανά χώρα",
    directoryNote:
      "{airports} αεροδρόμια σε {countries} χώρες. Ανοίξτε μια χώρα για να δείτε κάθε αεροδρόμιο, καθένα με τη δική του σελίδα ζωντανών συνθηκών.",
    faqCeilQ: "Τι σημαίνει βάση νεφών;",
    faqCeilA:
      "Η βάση των νεφών είναι το ύψος πάνω από τον διάδρομο στο οποίο βρίσκεται το χαμηλότερο στρώμα νεφών που καλύπτει πάνω από το μισό του ουρανού, σε πόδια. Καθορίζει σε ποιο σημείο της προσέγγισης θα δει ο πιλότος τον διάδρομο: πάνω από 3.000 πόδια το πεδίο είναι VFR, μεταξύ 1.000 και 3.000 ποδιών MVFR, και κάτω από 1.000 πόδια ισχύουν οι διαδικασίες οργάνων. Την εκτιμούμε από τη διαφορά θερμοκρασίας και σημείου δρόσου μαζί με τη νέφωση — είναι δηλαδή τιμή μοντέλου, όχι παρατήρησης.",
    faqXwindQ: "Πόσο ισχυρός πλάγιος άνεμος θεωρείται κρίσιμος;",
    faqXwindA:
      "Μετράει μόνο η συνιστώσα του ανέμου που είναι κάθετη στον διάδρομο. Τα ελαφρά εκπαιδευτικά αεροσκάφη πιστοποιούνται συνήθως για περίπου 25 km/h (15 κόμβους) πλάγιου ανέμου, τα επιβατικά για 65–100 km/h (35–55 κόμβους) ανάλογα με τον τύπο και με το αν ο διάδρομος είναι βρεγμένος ή παγωμένος. Άνεμος 40 km/h υπό γωνία 30 μοιρών ως προς τον άξονα αφήνει 20 km/h πλάγια συνιστώσα· ο ίδιος άνεμος κάθετα αφήνει και τα 40. Κάθε σελίδα αεροδρομίου αναλύει τον τρέχοντα άνεμο σε μετωπικό, πλάγιο και ουραίο για κάθε διάδρομο.",
  },
  sk: {
    intro1:
      "Letecké počasie odpovedá na inú otázku než mestská predpoveď: nie či treba bundu, ale či lietadlo môže vzlietnuť, priblížiť sa a pristáť. Rozhodujú štyri veličiny – ako ďaleko pilot dovidí pozdĺž dráhy, ako nízko nad ňou leží základňa oblačnosti, koľko vetra fúka naprieč dráhou namiesto pozdĺž nej a či sú teplota a rosný bod dosť blízko na vznik hmly alebo námrazy.",
    intro2:
      "Týka sa to súkromných pilotov a pilotov vetroňov pri príprave letu, operátorov dronov viazaných na vizuálny kontakt a cestujúcich s tesným prestupom, ktorí chcú vedieť, prečo sa odlety hromadia. Každá stránka letiska počíta predpoveď pre súradnice samotného letiska z popredných globálnych modelov, prevádza ju na kategóriu letu (VFR/MVFR/IFR/LIFR) a do kódovaného riadku v štýle METAR a obnovuje sa každú polhodinu. Je to podklad na plánovanie, nie oficiálny briefing: záväzný METAR a TAF vydáva váš letecký úrad.",
    popularTitle: "Najhľadanejšie letiská",
    directoryTitle: "Všetky letiská podľa krajiny",
    directoryNote:
      "{airports} letísk v {countries} krajinách. Otvorte krajinu a uvidíte každé letisko – každé má vlastnú stránku s aktuálnymi podmienkami.",
    faqCeilQ: "Čo znamená základňa oblačnosti?",
    faqCeilA:
      "Základňa oblačnosti je výška nad dráhou, v ktorej leží najnižšia vrstva oblakov pokrývajúca viac než polovicu oblohy, udáva sa v stopách. Rozhoduje, ako neskoro pri priblížení pilot uvidí dráhu: nad 3 000 stôp je letisko VFR, medzi 1 000 a 3 000 stopami MVFR a pod 1 000 stôp platia prístrojové postupy. Odhadujeme ju z rozdielu medzi teplotou a rosným bodom spolu s oblačnosťou – ide teda o modelovú, nie meranú hodnotu.",
    faqXwindQ: "Od akého bočného vetra je to kritické?",
    faqXwindA:
      "Počíta sa len zložka vetra kolmá na dráhu. Ľahké školské lietadlá bývajú certifikované asi na 25 km/h (15 uzlov) bočného vetra, dopravné na 65 – 100 km/h (35 – 55 uzlov) podľa typu a podľa toho, či je dráha mokrá alebo zľadovatená. Vietor 40 km/h pod uhlom 30 stupňov k osi dráhy dá 20 km/h bočnej zložky; ten istý vietor priamo naprieč dá všetkých 40. Každá stránka letiska rozkladá aktuálny vietor na protivietor, bočný a zadný pre každú dráhu.",
  },
  sv: {
    intro1:
      "Flygväder svarar på en annan fråga än en stadsprognos: inte om du behöver jacka, utan om ett flygplan kan starta, gå in för landning och landa. Fyra värden avgör – hur långt piloten ser längs banan, hur lågt molnbasen ligger över den, hur mycket av vinden som blåser tvärs över banan i stället för längs den, och om temperatur och daggpunkt ligger tillräckligt nära varandra för dimma eller isbildning.",
    intro2:
      "Det angår privat- och segelflygare som planerar en flygning, drönarpiloter som måste ha fri sikt till farkosten, och resenärer med snäv anslutning som vill veta varför avgångarna hopar sig. Varje flygplatssida räknar fram värden för fältets egna koordinater ur de ledande globala modellerna, översätter dem till flygkategori (VFR/MVFR/IFR/LIFR) och en kodad METAR-liknande rad, och uppdateras varje halvtimme. Det är planeringsunderlag, inte en officiell briefing: bindande METAR och TAF kommer från din luftfartsmyndighet.",
    popularTitle: "Mest sökta flygplatser",
    directoryTitle: "Alla flygplatser efter land",
    directoryNote:
      "{airports} flygplatser i {countries} länder. Öppna ett land för att se varje fält, vart och ett med en egen sida för aktuella förhållanden.",
    faqCeilQ: "Vad betyder molnbas?",
    faqCeilA:
      "Molnbasen är höjden över banan där det lägsta molnlagret som täcker mer än halva himlen ligger, angiven i fot. Den avgör hur sent under inflygningen piloten ser banan: över 3 000 fot är fältet VFR, mellan 1 000 och 3 000 fot MVFR, och under 1 000 fot gäller instrumentprocedurer. Vi uppskattar den ur skillnaden mellan temperatur och daggpunkt tillsammans med molnmängden – det är alltså ett modellvärde, inte en observation.",
    faqXwindQ: "Vid vilken sidvind blir det kritiskt?",
    faqXwindA:
      "Bara den del av vinden som står vinkelrätt mot banan räknas. Lätta skolflygplan är vanligen certifierade för omkring 25 km/h (15 knop) sidvind, trafikflygplan för 65–100 km/h (35–55 knop) beroende på typ och på om banan är våt eller isig. En vind på 40 km/h 30 grader från banriktningen ger 20 km/h sidvind; samma vind rakt tvärs ger hela 40. Varje flygplatssida delar upp den aktuella vinden i mot-, sid- och medvind för varje bana.",
  },
  fi: {
    intro1:
      "Lentosää vastaa eri kysymykseen kuin kaupungin ennuste: ei siihen, tarvitaanko takkia, vaan siihen, voiko lentokone nousta, tulla lähestymiseen ja laskeutua. Neljä suuretta ratkaisee – kuinka kauas lentäjä näkee kiitotietä pitkin, kuinka matalalla pilvenpohja sen yllä on, kuinka suuri osa tuulesta puhaltaa kiitotien poikki eikä sen suuntaisesti, ja ovatko lämpötila ja kastepiste tarpeeksi lähellä toisiaan sumun tai jäätämisen syntyyn.",
    intro2:
      "Tämä koskee yksityis- ja purjelentäjiä lennon valmistelussa, dronelentäjiä, joiden on pidettävä laite näkyvissä, ja matkustajia, joilla on tiukka jatkoyhteys ja jotka haluavat tietää, miksi lähdöt ruuhkautuvat. Jokainen lentoasemasivu laskee arvot kentän omille koordinaateille johtavista maailmanlaajuisista malleista, kääntää ne lentoluokaksi (VFR/MVFR/IFR/LIFR) ja METAR-tyyliseksi koodiriviksi ja päivittyy puolen tunnin välein. Se on suunnittelumateriaalia, ei virallinen sääselvitys: sitovan METARin ja TAFin julkaisee ilmailuviranomaisesi.",
    popularTitle: "Haetuimmat lentoasemat",
    directoryTitle: "Kaikki lentoasemat maittain",
    directoryNote:
      "{airports} lentoasemaa {countries} maassa. Avaa maa nähdäksesi jokaisen kentän – jokaisella on oma sivunsa ajantasaisista olosuhteista.",
    faqCeilQ: "Mitä pilvenpohja tarkoittaa?",
    faqCeilA:
      "Pilvenpohja on korkeus kiitotien yläpuolella, jolla sijaitsee alin pilvikerros, joka peittää yli puolet taivaasta; se ilmoitetaan jalkoina. Se ratkaisee, kuinka myöhään lähestymisessä lentäjä näkee kiitotien: yli 3 000 jalan pilvenpohjalla kenttä on VFR, 1 000–3 000 jalan välillä MVFR ja alle 1 000 jalan korkeudella noudatetaan mittarilentomenetelmiä. Arvioimme sen lämpötilan ja kastepisteen erosta yhdessä pilvisyyden kanssa – se on siis mallin arvo, ei havainto.",
    faqXwindQ: "Millä sivutuulella tilanne muuttuu kriittiseksi?",
    faqXwindA:
      "Vain kiitotiehen nähden kohtisuora tuulen osuus ratkaisee. Kevyet koulukoneet on tyypillisesti hyväksytty noin 25 km/h (15 solmun) sivutuulelle, liikennekoneet 65–100 km/h (35–55 solmun) tuulelle tyypistä ja kiitotien märkyydestä tai jäisyydestä riippuen. 40 km/h:n tuuli 30 asteen kulmassa kiitotien suuntaan jättää 20 km/h sivutuulta; sama tuuli suoraan poikittain jättää kaikki 40. Jokainen lentoasemasivu jakaa nykyisen tuulen vasta-, sivu- ja myötätuuleksi jokaiselle kiitotielle.",
  },
  nb: {
    intro1:
      "Flyvær svarer på et annet spørsmål enn et byvarsel: ikke om du trenger jakke, men om et fly kan ta av, gå inn for landing og lande. Fire verdier avgjør det – hvor langt flygeren ser langs rullebanen, hvor lavt skybasen ligger over den, hvor mye av vinden som blåser på tvers av banen i stedet for langs den, og om temperatur og duggpunkt ligger nær nok til at tåke eller ising kan oppstå.",
    intro2:
      "Det angår privat- og seilflygere som planlegger en tur, droneoperatører som må ha fri sikt til farkosten, og reisende med kort overgang som vil vite hvorfor avgangene hoper seg opp. Hver flyplasside kjører de ledende globale modellene for flyplassens egne koordinater, oversetter resultatet til flykategori (VFR/MVFR/IFR/LIFR) og en kodet METAR-lignende linje, og oppdateres hver halvtime. Det er planleggingsmateriale, ikke en offisiell briefing: bindende METAR og TAF kommer fra luftfartsmyndigheten din.",
    popularTitle: "Mest søkte flyplasser",
    directoryTitle: "Alle flyplasser etter land",
    directoryNote:
      "{airports} flyplasser i {countries} land. Åpne et land for å se hver eneste plass – hver med sin egen side med sanntidsforhold.",
    faqCeilQ: "Hva betyr skybase?",
    faqCeilA:
      "Skybasen er høyden over rullebanen der det laveste skylaget som dekker mer enn halve himmelen ligger, oppgitt i fot. Den avgjør hvor sent i innflygingen flygeren ser banen: over 3 000 fot er plassen VFR, mellom 1 000 og 3 000 fot MVFR, og under 1 000 fot gjelder instrumentprosedyrer. Vi anslår den ut fra forskjellen mellom temperatur og duggpunkt sammen med skydekket – altså en modellverdi, ikke en observasjon.",
    faqXwindQ: "Ved hvilken sidevind blir det kritisk?",
    faqXwindA:
      "Bare den delen av vinden som står vinkelrett på banen teller. Lette skolefly er vanligvis sertifisert for rundt 25 km/t (15 knop) sidevind, rutefly for 65–100 km/t (35–55 knop) avhengig av type og av om banen er våt eller isete. En vind på 40 km/t som står 30 grader på baneretningen gir 20 km/t sidevind; samme vind rett på tvers gir hele 40. Hver flyplasside deler dagens vind i mot-, side- og medvind for hver rullebane.",
  },
  bg: {
    intro1:
      "Авиационната метеорология отговаря на друг въпрос, различен от градската прогноза: не дали ви трябва яке, а дали самолет може да излети, да направи заход за кацане и да кацне. Решават четири величини – докъде вижда пилотът по пистата, колко ниско е разположена долната граница на облаците над нея, каква част от вятъра духа напречно на пистата вместо по нея и дали температурата и точката на оросяване са достатъчно близо, за да се образува мъгла или обледеняване.",
    intro2:
      "Това има значение за частните и планерните пилоти при подготовка на полет, за операторите на дронове, задължени да поддържат визуален контакт, и за пътниците с кратко време за прекачване, които искат да знаят защо заминаванията се трупат. Всяка страница на летище изчислява времето за координатите на самото летище по водещите глобални модели, превежда го в категория на полета (VFR/MVFR/IFR/LIFR) и в кодиран ред в стил METAR и се обновява на всеки половин час. Това е материал за планиране, а не официален брифинг: задължителните METAR и TAF идват от вашата авиационна администрация.",
    popularTitle: "Най-търсени летища",
    directoryTitle: "Всички летища по държави",
    directoryNote:
      "{airports} летища в {countries} държави. Отворете държава, за да видите всяко летище – всяко със собствена страница с текущи условия.",
    faqCeilQ: "Какво означава долна граница на облаците?",
    faqCeilA:
      "Долната граница е височината над пистата, на която лежи най-ниският облачен слой, покриващ повече от половината небе, и се дава във футове. Тя определя колко късно при захода пилотът вижда пистата: над 3000 фута летището е VFR, между 1000 и 3000 фута е MVFR, а под 1000 фута важат инструменталните процедури. Оценяваме я от разликата между температурата и точката на оросяване заедно с облачността – тоест моделна, а не измерена стойност.",
    faqXwindQ: "При какъв страничен вятър става критично?",
    faqXwindA:
      "Брои се само съставящата на вятъра, перпендикулярна на пистата. Леките учебни самолети обикновено са сертифицирани за около 25 км/ч (15 възела) страничен вятър, пътническите – за 65–100 км/ч (35–55 възела) според типа и дали пистата е мокра или заледена. Вятър от 40 км/ч под ъгъл 30 градуса спрямо оста на пистата оставя 20 км/ч странична съставяща; същият вятър точно напречно оставя всичките 40. Всяка страница на летище разлага текущия вятър на насрещен, страничен и попътен за всяка писта.",
  },
  hr: {
    intro1:
      "Zrakoplovna meteorologija odgovara na drugo pitanje nego gradska prognoza: ne treba li vam jakna, nego može li zrakoplov poletjeti, prići i sletjeti. Odlučuju četiri veličine – koliko daleko pilot vidi uzduž uzletno-sletne staze, koliko je nisko iznad nje baza oblaka, koliko vjetra puše poprijeko staze umjesto uzduž nje i jesu li temperatura i rosište dovoljno blizu da nastane magla ili zaleđivanje.",
    intro2:
      "To je važno privatnim i jedriličarskim pilotima pri pripremi leta, operaterima dronova koji moraju držati letjelicu na vidiku i putnicima s kratkim presjedanjem koji žele znati zašto se polasci gomilaju. Svaka stranica zračne luke računa za koordinate same zračne luke iz vodećih globalnih modela, pretvara ih u kategoriju leta (VFR/MVFR/IFR/LIFR) i kodirani redak u stilu METAR-a te se osvježava svakih pola sata. To je materijal za planiranje, a ne službeni briefing: obvezujući METAR i TAF izdaje nadležna agencija za civilno zrakoplovstvo.",
    popularTitle: "Najtraženije zračne luke",
    directoryTitle: "Sve zračne luke po državama",
    directoryNote:
      "Broj zračnih luka: {airports}, broj država: {countries}. Otvorite državu i pogledajte svaku zračnu luku – svaka ima vlastitu stranicu s trenutačnim uvjetima.",
    faqCeilQ: "Što znači baza oblaka?",
    faqCeilA:
      "Baza oblaka je visina iznad staze na kojoj leži najniži sloj oblaka koji pokriva više od polovice neba, izražena u stopama. Odlučuje koliko kasno u prilazu pilot ugleda stazu: iznad 3.000 stopa zračna luka je VFR, između 1.000 i 3.000 stopa MVFR, a ispod 1.000 stopa vrijede instrumentalni postupci. Procjenjujemo je iz razlike između temperature i rosišta zajedno s naoblakom – dakle modelska, a ne izmjerena vrijednost.",
    faqXwindQ: "Pri kojem bočnom vjetru postaje kritično?",
    faqXwindA:
      "Računa se samo komponenta vjetra okomita na stazu. Laki školski zrakoplovi obično su certificirani za oko 25 km/h (15 čvorova) bočnog vjetra, putnički za 65–100 km/h (35–55 čvorova), ovisno o tipu i o tome je li staza mokra ili zaleđena. Vjetar od 40 km/h pod kutom od 30 stupnjeva prema osi staze ostavlja 20 km/h bočne komponente; isti vjetar točno poprijeko ostavlja svih 40. Svaka stranica zračne luke razlaže trenutačni vjetar na čeoni, bočni i leđni za svaku stazu.",
  },
  lv: {
    intro1:
      "Aviācijas laikapstākļi atbild uz citu jautājumu nekā pilsētas prognoze: ne to, vai vajadzēs jaku, bet to, vai lidmašīna var pacelties, veikt pieeju un nosēsties. To izšķir četri lielumi – cik tālu pilots redz gar skrejceļu, cik zemu virs tā ir mākoņu apakšējā robeža, cik liela daļa vēja pūš šķērsām skrejceļam, nevis gar to, un vai temperatūra un rasas punkts ir pietiekami tuvu, lai veidotos migla vai apledojums.",
    intro2:
      "Tas ir svarīgi privātpilotiem un planieristiem, gatavojot lidojumu, dronu operatoriem, kuriem jāsaglabā vizuāls kontakts, un ceļotājiem ar īsu pārsēšanos, kuri vēlas saprast, kāpēc izlidošanas uzkrājas. Katra lidostas lapa aprēķina prognozi tieši lidlauka koordinātām pēc vadošajiem globālajiem modeļiem, pārvērš to lidojuma kategorijā (VFR/MVFR/IFR/LIFR) un METAR stila kodētā rindā un atjaunojas ik pusstundu. Tas ir plānošanas materiāls, nevis oficiāls brīfings: saistošo METAR un TAF izdod tava aviācijas iestāde.",
    popularTitle: "Visbiežāk meklētās lidostas",
    directoryTitle: "Visas lidostas pa valstīm",
    directoryNote:
      "{airports} lidostas {countries} valstīs. Atver valsti, lai redzētu katru lidlauku – katram ir sava lapa ar pašreizējiem apstākļiem.",
    faqCeilQ: "Ko nozīmē mākoņu apakšējā robeža?",
    faqCeilA:
      "Mākoņu apakšējā robeža ir augstums virs skrejceļa, kurā atrodas zemākais mākoņu slānis, kas sedz vairāk nekā pusi debesu; to norāda pēdās. Tā nosaka, cik vēlu pieejā pilots ierauga skrejceļu: virs 3000 pēdām lidlauks ir VFR, no 1000 līdz 3000 pēdām MVFR, bet zem 1000 pēdām spēkā ir instrumentālās procedūras. Mēs to novērtējam no temperatūras un rasas punkta starpības kopā ar mākoņainību – tātad tā ir modeļa, nevis novērota vērtība.",
    faqXwindQ: "Pie kāda sānvēja kļūst kritiski?",
    faqXwindA:
      "Nozīme ir tikai tai vēja komponentei, kas ir perpendikulāra skrejceļam. Vieglās mācību lidmašīnas parasti ir sertificētas aptuveni 25 km/h (15 mezglu) sānvējam, pasažieru lidmašīnas – 65–100 km/h (35–55 mezgliem) atkarībā no tipa un no tā, vai skrejceļš ir slapjš vai apledojis. Vējš 40 km/h 30 grādu leņķī pret skrejceļa asi dod 20 km/h sānkomponenti; tas pats vējš tieši šķērsām dod visus 40. Katra lidostas lapa sadala pašreizējo vēju pretvējā, sānvējā un aizmugures vējā katram skrejceļam.",
  },
  et: {
    intro1:
      "Lennuilm vastab teistsugusele küsimusele kui linna prognoos: mitte sellele, kas on vaja jopet, vaid sellele, kas lennuk saab õhku tõusta, lähenemisele tulla ja maanduda. Otsustavad neli suurust – kui kaugele piloot mööda rada näeb, kui madalal on pilvede alumine piir selle kohal, kui suur osa tuulest puhub risti üle raja, mitte piki rada, ning kas temperatuur ja kastepunkt on piisavalt lähestikku, et tekiks udu või jäide.",
    intro2:
      "See puudutab era- ja purilennukipiloote lennu ettevalmistamisel, droonioperaatoreid, kes peavad drooni otsenähtavuses hoidma, ja reisijaid, kellel on napp ümberistumine ja kes tahavad teada, miks väljumised kuhjuvad. Iga lennujaama leht arvutab prognoosi lennuvälja enda koordinaatide kohta juhtivate globaalsete mudelite põhjal ja teisendab selle lennukategooriaks (VFR/MVFR/IFR/LIFR) ja METAR-laadseks koodireaks ning uueneb iga poole tunni tagant. See on planeerimismaterjal, mitte ametlik lennueelne ilmaülevaade: siduva METAR-i ja TAF-i annab välja sinu lennuamet.",
    popularTitle: "Enim otsitud lennujaamad",
    directoryTitle: "Kõik lennujaamad riigiti",
    directoryNote:
      "{airports} lennujaama {countries} riigis. Ava riik, et näha iga lennuvälja – igal on oma leht praeguste tingimustega.",
    faqCeilQ: "Mida tähendab pilvede alumine piir?",
    faqCeilA:
      "Pilvede alumine piir on kõrgus raja kohal, kus asub madalaim pilvekiht, mis katab üle poole taevast; see antakse jalgades. See otsustab, kui hilja lähenemisel piloot raja näeb: üle 3000 jala on lennuväli VFR, 1000 kuni 3000 jala vahel MVFR ja alla 1000 jala kehtivad instrumentaalprotseduurid. Hindame seda temperatuuri ja kastepunkti vahe ning pilvisuse põhjal – see on seega mudeli, mitte vaadeldud väärtus.",
    faqXwindQ: "Millise külgtuule juures läheb kriitiliseks?",
    faqXwindA:
      "Arvesse läheb ainult rajaga risti puhuv tuule komponent. Kerged õppelennukid on tavaliselt sertifitseeritud umbes 25 km/h (15 sõlme) külgtuulele, reisilennukid 65–100 km/h (35–55 sõlme) sõltuvalt tüübist ja sellest, kas rada on märg või jäine. Tuul 40 km/h 30-kraadise nurga all raja suuna suhtes jätab 20 km/h külgkomponenti; sama tuul täpselt risti jätab kõik 40. Iga lennujaama leht jagab praeguse tuule iga raja kohta vastu-, külg- ja pärituuleks.",
  },
  ca: {
    intro1:
      "La meteorologia aeronàutica respon una pregunta diferent de la del temps d'una ciutat: no si et cal jaqueta, sinó si un avió pot enlairar-se, aproximar-se i aterrar. Ho decideixen quatre valors — fins on veu el pilot al llarg de la pista, a quina alçada hi ha el sostre de núvols per damunt de la pista, quant de vent creua la pista en lloc de recórrer-la, i si temperatura i punt de rosada són prou a prop per formar boira o gel.",
    intro2:
      "Això importa als pilots privats i de planador que preparen un vol, als operadors de dron obligats a mantenir contacte visual i als viatgers amb una connexió justa que volen saber per què s'acumulen les sortides. Cada pàgina d'aeroport calcula les condicions a les coordenades mateixes del camp amb els principals models globals, les tradueix en categoria de vol (VFR/MVFR/IFR/LIFR) i en una línia codificada a l'estil METAR, i es refresca cada mitja hora. És material de planificació, no un briefing oficial: el METAR i el TAF vinculants els publica la teva autoritat aeronàutica.",
    popularTitle: "Aeroports més cercats",
    directoryTitle: "Tots els aeroports per país",
    directoryNote:
      "{airports} aeroports a {countries} països. Obre un país per veure'n tots els camps, cadascun amb la seva pàgina de condicions en directe.",
    faqCeilQ: "Què vol dir sostre de núvols?",
    faqCeilA:
      "El sostre és l'alçada sobre la pista de la capa de núvols més baixa que cobreix més de la meitat del cel, expressada en peus. Decideix quan apareix la pista durant l'aproximació: per damunt de 3.000 peus el camp és VFR, entre 1.000 i 3.000 peus és MVFR i per sota de 1.000 peus regeixen els procediments instrumentals. L'estimem a partir de la diferència entre temperatura i punt de rosada juntament amb la nuvolositat: és, doncs, un valor de model i no observat.",
    faqXwindQ: "A partir de quin vent creuat es complica?",
    faqXwindA:
      "Només compta la component del vent perpendicular a la pista. Les avionetes d'escola solen estar certificades per uns 25 km/h (15 nusos) de vent creuat; els avions comercials, per 65–100 km/h (35–55 nusos) segons el model i si la pista és mullada o gelada. Un vent de 40 km/h a 30 graus de l'eix de pista deixa 20 km/h de component creuada; el mateix vent totalment de través en deixa 40. Cada pàgina d'aeroport descompon el vent actual en component de cara, creuada i de cua per a cada pista.",
  },
  is: {
    intro1:
      "Flugveður svarar annarri spurningu en borgarspá: ekki hvort þú þurfir jakka, heldur hvort flugvél geti tekið á loft, komið inn til lendingar og lent. Fjögur gildi ráða því – hversu langt flugmaður sér eftir flugbrautinni, hversu lágt skýjahæðin liggur yfir henni, hversu mikið af vindinum blæs þvert á brautina í stað þess að fylgja henni, og hvort hiti og daggarmark séu nógu nálægt hvort öðru til að þoka eða ísing myndist.",
    intro2:
      "Þetta skiptir máli fyrir einka- og svifflugmenn sem undirbúa flug, fyrir drónaflugmenn sem verða að halda sjónlínu og fyrir farþega með þröngt tengiflug sem vilja vita hvers vegna brottfarir hrannast upp. Hver flugvallarsíða reiknar gildi fyrir hnit vallarins út frá fremstu heimslíkönum, þýðir þau í flugflokk (VFR/MVFR/IFR/LIFR) og kóðaða METAR-línu og uppfærist á hálftíma fresti. Þetta er skipulagsefni, ekki opinber flugveðurlýsing: bindandi METAR og TAF koma frá flugmálayfirvöldum þínum.",
    popularTitle: "Mest leituðu flugvellirnir",
    directoryTitle: "Allir flugvellir eftir löndum",
    directoryNote:
      "{airports} flugvellir í {countries} löndum. Opnaðu land til að sjá hvern völl – hver með sína eigin síðu með rauntímaaðstæðum.",
    faqCeilQ: "Hvað þýðir skýjahæð?",
    faqCeilA:
      "Skýjahæð er hæðin yfir flugbrautinni þar sem lægsta skýjalagið sem hylur meira en hálfan himininn liggur, gefin í fetum. Hún ræður því hversu seint í aðflugi flugmaður sér brautina: yfir 3.000 fetum er völlurinn VFR, milli 1.000 og 3.000 feta MVFR og undir 1.000 fetum gilda blindflugsaðferðir. Við metum hana út frá mismun hita og daggarmarks ásamt skýjahulu – þetta er því líkangildi en ekki mæling.",
    faqXwindQ: "Við hvaða hliðarvind verður þetta tvísýnt?",
    faqXwindA:
      "Aðeins sá hluti vindsins sem stendur hornrétt á brautina telur. Léttar kennsluflugvélar eru yfirleitt vottaðar fyrir um 25 km/klst (15 hnúta) hliðarvind, farþegaþotur fyrir 65–100 km/klst (35–55 hnúta) eftir gerð og eftir því hvort brautin er blaut eða ísuð. Vindur upp á 40 km/klst sem stendur 30 gráður af brautarstefnu gefur 20 km/klst hliðarvind; sami vindur þvert á brautina gefur alla 40. Hver flugvallarsíða skiptir núverandi vindi í mótvind, hliðarvind og meðvind fyrir hverja braut.",
  },
  tr: {
    intro1:
      "Havacılık meteorolojisi, şehir tahmininden başka bir soruya yanıt verir: ceket gerekip gerekmediğine değil, bir uçağın kalkıp kalkamayacağına, yaklaşıp inip inemeyeceğine. Bunu dört değer belirler – pilotun pist boyunca ne kadar uzağı gördüğü, bulut tavanının pistin üstünde ne kadar alçakta durduğu, rüzgârın ne kadarının pist boyunca değil piste dik estiği ve sıcaklık ile çiy noktasının sis veya buzlanma oluşturacak kadar yakın olup olmadığı.",
    intro2:
      "Bu, uçuş hazırlığı yapan özel ve planör pilotlarını, görüş hattı zorunluluğu olan drone operatörlerini ve kalkışların neden yığıldığını merak eden kısa aktarmalı yolcuları ilgilendirir. Her havalimanı sayfası, hava durumunu meydanın kendi koordinatları için önde gelen küresel modellerden hesaplar, bunları uçuş kategorisine (VFR/MVFR/IFR/LIFR) ve METAR tarzı kodlu bir satıra çevirir ve yarım saatte bir yenilenir. Bu, planlama malzemesidir, resmî bir brifing değil: bağlayıcı METAR ve TAF, sivil havacılık otoritesinden gelir.",
    popularTitle: "En çok aranan havalimanları",
    directoryTitle: "Ülkeye göre tüm havalimanları",
    directoryNote:
      "{countries} ülkede {airports} havalimanı. Bir ülkeyi açarak içindeki her meydanı görebilirsiniz – her birinin kendi canlı koşullar sayfası var.",
    faqCeilQ: "Bulut tavanı ne anlama gelir?",
    faqCeilA:
      "Bulut tavanı, gökyüzünün yarısından fazlasını kaplayan en alçak bulut katmanının pist üzerindeki yüksekliğidir ve fit cinsinden verilir. Pilotun yaklaşmada pisti ne kadar geç göreceğini belirler: 3.000 fitin üzerinde meydan VFR, 1.000 ile 3.000 fit arasında MVFR, 1.000 fitin altında ise aletli usuller geçerlidir. Bunu sıcaklık ile çiy noktası arasındaki farktan ve bulutluluktan kestiriyoruz; yani gözlem değil, model değeridir.",
    faqXwindQ: "Yan rüzgâr hangi değerden sonra kritikleşir?",
    faqXwindA:
      "Yalnızca rüzgârın piste dik bileşeni sayılır. Hafif eğitim uçakları genellikle yaklaşık 25 km/sa (15 knot) yan rüzgâr için sertifikalıdır; yolcu uçakları ise tipe ve pistin ıslak ya da buzlu olmasına göre 65–100 km/sa (35–55 knot) için sertifikalıdır. Pist eksenine 30 derece açıyla esen 40 km/sa rüzgâr 20 km/sa yan bileşen bırakır; aynı rüzgâr tam çaprazdan estiğinde 40'ın tamamı kalır. Her havalimanı sayfası, güncel rüzgârı her pist için karşı, yan ve arka rüzgâr olarak ayırır.",
  },
  ar: {
    intro1:
      "طقس الطيران يجيب عن سؤال مختلف عن سؤال توقعات المدينة: ليس هل تحتاج إلى معطف، بل هل تستطيع الطائرة الإقلاع والاقتراب والهبوط. تحسم ذلك أربع قيم — إلى أي مدى يرى الطيار على امتداد المدرج، وكم تنخفض قاعدة السحب فوقه، وكم من الرياح يهب عرضيًا على المدرج بدل أن يسير بمحاذاته، وهل تقترب درجة الحرارة من نقطة الندى بما يكفي لتكوّن الضباب أو التجمد.",
    intro2:
      "يهم ذلك طياري الطيران الخاص والشراعي عند تحضير الرحلة، ومشغلي الطائرات المسيّرة الملزمين بالرؤية المباشرة، والمسافرين ذوي الترانزيت الضيق الذين يريدون معرفة سبب تراكم الرحلات المغادرة. تحسب كل صفحة مطار إحداثيات المطار نفسه من أبرز النماذج العالمية، وتترجمها إلى فئة الطيران (VFR/MVFR/IFR/LIFR) وإلى سطر مشفَّر على نمط METAR، وتُحدَّث كل نصف ساعة. هذه مادة للتخطيط لا إحاطة رسمية: أما METAR وTAF المُلزمان فيصدران عن هيئة الطيران المدني لديك.",
    popularTitle: "أكثر المطارات بحثًا",
    directoryTitle: "كل المطارات حسب الدولة",
    directoryNote:
      "{airports} من المطارات في {countries} من الدول. افتح دولة لترى كل مطار فيها، ولكل واحد صفحته الخاصة بالأحوال المباشرة.",
    faqCeilQ: "ماذا تعني قاعدة السحب؟",
    faqCeilA:
      "قاعدة السحب هي ارتفاع أدنى طبقة سحابية تغطي أكثر من نصف السماء فوق المدرج، ويُعطى بالأقدام. وهو يحدد متى يرى الطيار المدرج أثناء الاقتراب: فوق 3000 قدم يكون المطار VFR، وبين 1000 و3000 قدم MVFR، ودون 1000 قدم تُطبَّق الإجراءات الآلية. نقدّره من الفارق بين درجة الحرارة ونقطة الندى مع كمية السحب، فهو قيمة نموذجية لا رصد مباشر.",
    faqXwindQ: "عند أي رياح جانبية يصبح الأمر حرجًا؟",
    faqXwindA:
      "لا يُحتسب إلا مركّب الرياح العمودي على المدرج. الطائرات التدريبية الخفيفة معتمدة عادةً لنحو 25 كم/س (15 عقدة) من الرياح الجانبية، وطائرات الركاب لـ65–100 كم/س (35–55 عقدة) بحسب الطراز وبحسب كون المدرج مبتلًّا أو متجمدًا. رياح بسرعة 40 كم/س بزاوية 30 درجة عن محور المدرج تترك 20 كم/س مركّبًا جانبيًا، والرياح نفسها عمودية تمامًا تترك الأربعين كاملة. تفصل كل صفحة مطار الرياح الحالية إلى أمامية وجانبية وخلفية لكل مدرج.",
  },
  cs: {
    intro1:
      "Letecké počasí odpovídá na jinou otázku než městská předpověď: ne zda potřebuješ bundu, ale zda letadlo může vzlétnout, přiblížit se a přistát. Rozhodují čtyři veličiny – jak daleko pilot dohlédne podél dráhy, jak nízko nad ní leží základna oblačnosti, kolik větru fouká napříč dráhou místo podél ní a zda jsou teplota a rosný bod dost blízko na vznik mlhy nebo námrazy.",
    intro2:
      "Týká se to soukromých a větroňových pilotů při přípravě letu, operátorů dronů vázaných na vizuální kontakt a cestujících s těsným přestupem, kteří chtějí vědět, proč se odlety hromadí. Každá stránka letiště počítá počasí přímo pro souřadnice letiště z předních globálních modelů, převádí ho na kategorii letu (VFR/MVFR/IFR/LIFR) a na kódovaný řádek ve stylu METAR a obnovuje se každou půlhodinu. Je to podklad pro plánování, ne oficiální briefing: závazný METAR a TAF vydává tvůj letecký úřad.",
    popularTitle: "Nejhledanější letiště",
    directoryTitle: "Všechna letiště podle zemí",
    directoryNote:
      "{airports} letišť v {countries} zemích. Otevři zemi a uvidíš každé letiště – každé má vlastní stránku s aktuálními podmínkami.",
    faqCeilQ: "Co znamená základna oblačnosti?",
    faqCeilA:
      "Základna oblačnosti je výška nad dráhou, ve které leží nejnižší vrstva oblaků pokrývající více než polovinu oblohy, udávaná ve stopách. Rozhoduje, jak pozdě při přiblížení pilot uvidí dráhu: nad 3 000 stop je letiště VFR, mezi 1 000 a 3 000 stopami MVFR a pod 1 000 stop platí přístrojové postupy. Odhadujeme ji z rozdílu mezi teplotou a rosným bodem spolu s oblačností – jde tedy o modelovou, nikoli měřenou hodnotu.",
    faqXwindQ: "Od jakého bočního větru je to kritické?",
    faqXwindA:
      "Počítá se jen složka větru kolmá na dráhu. Lehká školní letadla bývají certifikována zhruba na 25 km/h (15 uzlů) bočního větru, dopravní na 65–100 km/h (35–55 uzlů) podle typu a podle toho, zda je dráha mokrá nebo zledovatělá. Vítr 40 km/h pod úhlem 30 stupňů k ose dráhy dá 20 km/h boční složky; týž vítr přesně napříč dá všech 40. Každá stránka letiště rozkládá aktuální vítr na protivítr, boční a zadní pro každou dráhu.",
  },
  hu: {
    intro1:
      "A repülési meteorológia más kérdésre válaszol, mint egy városi előrejelzés: nem arra, kell-e kabát, hanem arra, fel tud-e szállni, végre tud-e hajtani egy megközelítést és le tud-e szállni egy repülőgép. Négy érték dönti el – meddig lát a pilóta a futópálya mentén, milyen alacsonyan ül fölötte a felhőalap, a szél mekkora része fúj keresztbe a pályán ahelyett, hogy végig fújna rajta, és elég közel van-e a hőmérséklet a harmatponthoz ahhoz, hogy köd vagy jegesedés alakuljon ki.",
    intro2:
      "Ez fontos a repülést tervező magán- és vitorlázó pilótáknak, a látótávolságon belüli repülésre kötelezett drónpilótáknak, és a szűk átszállással utazóknak, akik tudni szeretnék, miért torlódnak az indulások. Minden repülőtéri oldal a repülőtér saját koordinátáira számol a vezető globális modellekből, ezt repülési kategóriává (VFR/MVFR/IFR/LIFR) és METAR-stílusú kódolt sorrá alakítja, és félóránként frissül. Ez tervezési anyag, nem hivatalos eligazítás: a kötelező érvényű METAR és TAF a légiközlekedési hatóságodtól származik.",
    popularTitle: "Legkeresettebb repülőterek",
    directoryTitle: "Minden repülőtér ország szerint",
    directoryNote:
      "{airports} repülőtér {countries} országban. Nyiss meg egy országot, és látod minden repülőterét – mindegyiknek saját oldala van az aktuális körülményekkel.",
    faqCeilQ: "Mit jelent a felhőalap?",
    faqCeilA:
      "A felhőalap annak a legalacsonyabb felhőrétegnek a futópálya feletti magassága, amely az égbolt több mint felét fedi; lábban adják meg. Ez dönti el, milyen későn látja meg a pilóta a pályát a megközelítés során: 3000 láb fölött a repülőtér VFR, 1000 és 3000 láb között MVFR, 1000 láb alatt pedig műszeres eljárások érvényesek. A hőmérséklet és a harmatpont különbségéből, a felhőzettel együtt becsüljük – tehát modellérték, nem mérés.",
    faqXwindQ: "Mekkora oldalszél számít már kritikusnak?",
    faqXwindA:
      "Csak a szél futópályára merőleges összetevője számít. A könnyű oktatógépek jellemzően körülbelül 25 km/h (15 csomó) oldalszélre vannak tanúsítva, az utasszállítók 65–100 km/h (35–55 csomó) értékre, típustól és a pálya nedves vagy jeges állapotától függően. Egy 40 km/h-s szél a pályairányhoz képest 30 fokos szögben 20 km/h-s oldalösszetevőt ad; ugyanez a szél pontosan keresztben mind a 40-et. Minden repülőtéri oldal szembe-, oldal- és hátszélre bontja az aktuális szelet minden futópályára.",
  },
  da: {
    intro1:
      "Flyvevejr svarer på et andet spørgsmål end en byprognose: ikke om du skal have jakke på, men om et fly kan lette, gå ind til landing og lande. Fire værdier afgør det – hvor langt piloten ser langs banen, hvor lavt skybasen ligger over den, hvor meget af vinden der blæser på tværs af banen i stedet for langs den, og om temperatur og dugpunkt ligger tæt nok på hinanden til, at der dannes tåge eller overisning.",
    intro2:
      "Det angår privat- og svæveflyvere, der forbereder en flyvning, droneoperatører, der skal holde fri sigt til deres fartøj, og rejsende med en stram forbindelse, som vil vide, hvorfor afgangene hober sig op. Hver lufthavnsside beregner værdier for flyvepladsens egne koordinater ud fra de førende globale modeller, oversætter dem til flyvekategori (VFR/MVFR/IFR/LIFR) og en kodet METAR-lignende linje, og opdateres hver halve time. Det er planlægningsmateriale, ikke en officiel briefing: den bindende METAR og TAF kommer fra din luftfartsmyndighed.",
    popularTitle: "Mest søgte lufthavne",
    directoryTitle: "Alle lufthavne efter land",
    directoryNote:
      "{airports} lufthavne i {countries} lande. Åbn et land for at se hver eneste plads – hver med sin egen side med aktuelle forhold.",
    faqCeilQ: "Hvad betyder skybase?",
    faqCeilA:
      "Skybasen er højden over banen, hvor det laveste skylag, der dækker mere end halvdelen af himlen, ligger, angivet i fod. Den afgør, hvor sent i indflyvningen piloten ser banen: over 3.000 fod er pladsen VFR, mellem 1.000 og 3.000 fod MVFR, og under 1.000 fod gælder instrumentprocedurer. Vi anslår den ud fra forskellen mellem temperatur og dugpunkt sammen med skydækket – altså en modelværdi, ikke en observation.",
    faqXwindQ: "Ved hvilken sidevind bliver det kritisk?",
    faqXwindA:
      "Kun den del af vinden, der står vinkelret på banen, tæller. Lette skolefly er typisk certificeret til omkring 25 km/t (15 knob) sidevind, rutefly til 65–100 km/t (35–55 knob) afhængigt af type og af, om banen er våd eller iset. En vind på 40 km/t, der står 30 grader på baneretningen, giver 20 km/t sidevind; samme vind lige på tværs giver alle 40. Hver lufthavnsside deler den aktuelle vind i mod-, side- og medvind for hver bane.",
  },
  sl: {
    intro1:
      "Letalska meteorologija odgovarja na drugo vprašanje kot mestna napoved: ne ali potrebuješ jakno, ampak ali lahko letalo vzleti, opravi prilet in pristane. Odločajo štiri količine – kako daleč pilot vidi vzdolž steze, kako nizko nad njo leži baza oblakov, koliko vetra piha prečno na stezo namesto vzdolž nje in ali sta temperatura in rosišče dovolj blizu za nastanek megle ali zaledenitve.",
    intro2:
      "To je pomembno za zasebne in jadralne pilote pri pripravi leta, za operaterje dronov, ki morajo ohranjati vidni stik, in za potnike s tesno povezavo, ki želijo vedeti, zakaj se odhodi kopičijo. Vsaka stran letališča izračuna koordinate samega letališča iz vodilnih globalnih modelov, jih pretvori v kategorijo leta (VFR/MVFR/IFR/LIFR) in kodirano vrstico v slogu METAR ter se osveži vsake pol ure. To je gradivo za načrtovanje, ne uradni briefing: zavezujoča METAR in TAF izdaja tvoja uprava za civilno letalstvo.",
    popularTitle: "Najbolj iskana letališča",
    directoryTitle: "Vsa letališča po državah",
    directoryNote:
      "{airports} letališč v {countries} državah. Odpri državo in si oglej vsako letališče – vsako ima svojo stran s trenutnimi razmerami.",
    faqCeilQ: "Kaj pomeni baza oblakov?",
    faqCeilA:
      "Baza oblakov je višina nad stezo, na kateri leži najnižja plast oblakov, ki pokriva več kot polovico neba, podana v čevljih. Odloča, kako pozno med priletom pilot zagleda stezo: nad 3.000 čevlji je letališče VFR, med 1.000 in 3.000 čevlji MVFR, pod 1.000 čevlji pa veljajo instrumentalni postopki. Ocenimo jo iz razlike med temperaturo in rosiščem skupaj z oblačnostjo – gre torej za modelsko, ne izmerjeno vrednost.",
    faqXwindQ: "Pri kakšnem bočnem vetru postane kritično?",
    faqXwindA:
      "Šteje samo komponenta vetra, pravokotna na stezo. Lahka šolska letala so običajno certificirana za približno 25 km/h (15 vozlov) bočnega vetra, potniška za 65–100 km/h (35–55 vozlov), odvisno od tipa in od tega, ali je steza mokra ali poledenela. Veter 40 km/h pod kotom 30 stopinj glede na os steze pusti 20 km/h bočne komponente; isti veter povsem prečno pusti vseh 40. Vsaka stran letališča razčleni trenutni veter na čelni, bočni in hrbtni za vsako stezo.",
  },
  lt: {
    intro1:
      "Aviacijos orai atsako į kitą klausimą nei miesto prognozė: ne ar reikia striukės, o ar lėktuvas gali pakilti, atlikti artėjimą ir nutūpti. Tai lemia keturi dydžiai – kaip toli pilotas mato palei kilimo ir tūpimo taką, kaip žemai virš jo yra debesų apatinė riba, kokia vėjo dalis pučia skersai tako, o ne palei jį, ir ar temperatūra su rasos tašku pakankamai arti, kad susidarytų rūkas ar apledėjimas.",
    intro2:
      "Tai svarbu privatiems ir sklandytuvų pilotams ruošiantis skrydžiui, dronų operatoriams, privalantiems išlaikyti regimąjį ryšį, ir keleiviams su trumpa persėdimo pauze, norintiems suprasti, kodėl kaupiasi išvykimai. Kiekvienas oro uosto puslapis skaičiuoja prognozę paties aerodromo koordinatėms pagal pirmaujančius pasaulinius modelius, verčia ją į skrydžio kategoriją (VFR/MVFR/IFR/LIFR) ir METAR stiliaus koduotą eilutę bei atsinaujina kas pusvalandį. Tai planavimo medžiaga, o ne oficialus instruktažas: privalomus METAR ir TAF skelbia jūsų šalies aviacijos administracija.",
    popularTitle: "Dažniausiai ieškomi oro uostai",
    directoryTitle: "Visi oro uostai pagal šalis",
    directoryNote:
      "{airports} oro uostų {countries} šalyse. Atverkite šalį ir pamatysite kiekvieną aerodromą – kiekvienas turi savo puslapį su dabartinėmis sąlygomis.",
    faqCeilQ: "Ką reiškia debesų apatinė riba?",
    faqCeilA:
      "Debesų apatinė riba – tai aukštis virš tako, kuriame slūgso žemiausias debesų sluoksnis, dengiantis daugiau nei pusę dangaus; nurodoma pėdomis. Ji lemia, kaip vėlai artėjant pilotas pamatys taką: virš 3000 pėdų aerodromas yra VFR, nuo 1000 iki 3000 pėdų – MVFR, žemiau 1000 pėdų galioja skrydžio pagal prietaisus procedūros. Ją vertiname iš temperatūros ir rasos taško skirtumo kartu su debesuotumu – taigi tai modelio, o ne stebėta vertė.",
    faqXwindQ: "Nuo kokio šoninio vėjo tampa kritiška?",
    faqXwindA:
      "Skaičiuojama tik ta vėjo dedamoji, kuri statmena takui. Lengvi mokomieji lėktuvai paprastai sertifikuoti apie 25 km/h (15 mazgų) šoniniam vėjui, keleiviniai – 65–100 km/h (35–55 mazgams), priklausomai nuo tipo ir nuo to, ar takas šlapias, ar apledėjęs. 40 km/h vėjas 30 laipsnių kampu tako ašiai palieka 20 km/h šoninės dedamosios; tas pats vėjas tiksliai skersai palieka visus 40. Kiekvienas oro uosto puslapis kiekvienam takui išskaido dabartinį vėją į priešpriešinį, šoninį ir pavėjinį.",
  },
  fa: {
    intro1:
      "هواشناسی هوانوردی به پرسشی متفاوت از پیش‌بینی شهری پاسخ می‌دهد: نه اینکه آیا به کاپشن نیاز داری، بلکه اینکه آیا هواپیما می‌تواند برخیزد، نزدیک شود و بنشیند. چهار مقدار این را تعیین می‌کنند — خلبان تا کجا در امتداد باند می‌بیند، سقف ابر چقدر پایین است، چه اندازه از باد به‌جای امتداد باند از عرض آن می‌وزد، و آیا دما و نقطهٔ شبنم آن‌قدر به هم نزدیک‌اند که مه یا یخ‌زدگی شکل بگیرد.",
    intro2:
      "این برای خلبانان شخصی و گلایدر در آماده‌سازی پرواز، برای اپراتورهای پهپاد که موظف به دید مستقیم‌اند، و برای مسافرانی با اتصال کوتاه که می‌خواهند بدانند چرا پروازهای خروجی انباشته می‌شوند اهمیت دارد. هر صفحهٔ فرودگاه مختصات خودِ فرودگاه را از پیشروترین مدل‌های جهانی محاسبه می‌کند، آن را به ردهٔ پرواز (VFR/MVFR/IFR/LIFR) و یک سطر رمزی به سبک METAR ترجمه می‌کند و هر نیم‌ساعت به‌روز می‌شود. این مادهٔ برنامه‌ریزی است، نه توجیه رسمی: METAR و TAF الزام‌آور را سازمان هواپیمایی کشوری‌ات منتشر می‌کند.",
    popularTitle: "پرجست‌وجوترین فرودگاه‌ها",
    directoryTitle: "همهٔ فرودگاه‌ها بر پایهٔ کشور",
    directoryNote:
      "{airports} فرودگاه در {countries} کشور. یک کشور را باز کن تا هر فرودگاه آن را ببینی؛ هر کدام صفحهٔ شرایط زندهٔ خود را دارد.",
    faqCeilQ: "سقف ابر یعنی چه؟",
    faqCeilA:
      "سقف ابر ارتفاع پایین‌ترین لایهٔ ابری بالای باند است که بیش از نیمی از آسمان را می‌پوشاند و بر حسب فوت داده می‌شود. تعیین می‌کند خلبان در نزدیک‌شدن چقدر دیر باند را می‌بیند: بالای 3000 فوت فرودگاه VFR است، میان 1000 تا 3000 فوت MVFR، و زیر 1000 فوت روش‌های پروازی با ابزار حاکم است. ما آن را از اختلاف دما و نقطهٔ شبنم به‌همراه پوشش ابر برآورد می‌کنیم؛ پس مقداری مدلی است، نه دیده‌بانی‌شده.",
    faqXwindQ: "از چه باد جانبی به بعد بحرانی می‌شود؟",
    faqXwindA:
      "تنها مؤلفهٔ عمود بر باند به‌حساب می‌آید. هواپیماهای سبک آموزشی معمولاً برای حدود 25 کیلومتر بر ساعت (15 گره) باد جانبی گواهی شده‌اند و هواپیماهای مسافربری بسته به نوع و خیس یا یخ‌زده بودن باند برای 65 تا 100 کیلومتر بر ساعت (35 تا 55 گره). بادی با سرعت 40 کیلومتر بر ساعت که 30 درجه با محور باند زاویه دارد، 20 کیلومتر بر ساعت مؤلفهٔ جانبی باقی می‌گذارد؛ همان باد اگر کاملاً عرضی بوزد، تمام 40 را باقی می‌گذارد. هر صفحهٔ فرودگاه باد کنونی را برای هر باند به مؤلفه‌های روبه‌رو، جانبی و پشتی تجزیه می‌کند.",
  },
  ja: {
    intro1:
      "航空気象が答えるのは、街の天気予報とは別の問いです。上着が要るかどうかではなく、航空機が離陸し、進入し、着陸できるかどうか。それを決めるのは四つの値です。滑走路に沿ってどこまで見通せるか、その上に雲底がどれだけ低く垂れているか、風のうちどれだけが滑走路方向ではなく横から吹いているか、そして気温と露点が霧や着氷を生むほど近づいているか。",
    intro2:
      "飛行を準備する自家用・滑空機のパイロット、目視内飛行が義務づけられたドローン運航者、そして乗り継ぎ時間が短く出発が滞る理由を知りたい旅行者に関わる情報です。各空港ページは、主要な全球予報モデルを空港自身の座標で計算し、飛行カテゴリ（VFR/MVFR/IFR/LIFR）とMETAR形式のコード行に変換して、30分ごとに更新します。これは計画のための資料であり、公式ブリーフィングではありません。拘束力を持つMETARとTAFは各国の航空当局が発行します。",
    popularTitle: "よく検索される空港",
    directoryTitle: "国別のすべての空港",
    directoryNote:
      "{countries}か国の空港{airports}か所。国を開くとその国のすべての飛行場が並び、いずれにも現況のページがあります。",
    faqCeilQ: "シーリング（雲底高度）とは何ですか？",
    faqCeilA:
      "シーリングとは、空の半分以上を覆う最も低い雲層の滑走路上の高さで、フィートで表します。進入中にどれだけ遅く滑走路が見えるかを左右し、3,000フィートを超えればVFR、1,000〜3,000フィートならMVFR、1,000フィート未満では計器進入方式が適用されます。当サイトは気温と露点の差に雲量を合わせて推定しているため、観測値ではなくモデル値です。",
    faqXwindQ: "横風成分はどれくらいから厳しくなりますか？",
    faqXwindA:
      "滑走路に直角に吹く成分だけが問題になります。軽飛行機（訓練機）はおおむね25km/h（15ノット）の横風に対して認定され、旅客機は機種と滑走路が濡れているか凍結しているかによって65〜100km/h（35〜55ノット）です。滑走路方位から30度ずれた40km/hの風は横風成分20km/hですが、真横から吹けば40km/hがそのまま横風になります。各空港ページでは、現在の風を滑走路ごとに向かい風・横風・追い風へ分解して示します。",
  },
  zh: {
    intro1:
      "航空气象回答的问题与城市天气预报不同：不是要不要加件外套，而是飞机能否起飞、进近和落地。决定它的是四个量——飞行员沿跑道能看多远、云底在跑道上方有多低、风有多少是横切跑道而不是顺着跑道吹，以及气温与露点是否近到足以生成雾或积冰。",
    intro2:
      "这关系到准备飞行的私人飞行员与滑翔机飞行员、必须保持目视的无人机操作者，以及中转时间紧张、想知道为何出港航班积压的旅客。每个机场页面都用主流全球预报模式针对机场自身坐标进行计算，转换成飞行类别（VFR/MVFR/IFR/LIFR）和一行METAR格式的编码，每半小时刷新一次。这是规划参考，不是官方简报：具有约束力的METAR与TAF由你所在国的民航当局发布。",
    popularTitle: "搜索最多的机场",
    directoryTitle: "按国家浏览全部机场",
    directoryNote:
      "{countries}个国家的{airports}座机场。展开一个国家即可看到其中每一处机场，每处都有自己的实时天气状况页面。",
    faqCeilQ: "云底高（ceiling）是什么意思？",
    faqCeilA:
      "云底高是指覆盖超过一半天空的最低云层在跑道之上的高度，以英尺表示。它决定飞行员在进近中多晚才能看见跑道：高于3000英尺属VFR，介于1000至3000英尺为MVFR，低于1000英尺则须采用仪表程序。我们由气温与露点之差结合云量推算，因此这是模式值而非观测值。",
    faqXwindQ: "侧风多大才算临界？",
    faqXwindA:
      "只有与跑道垂直的那部分风分量才算数。轻型教练机通常按约25公里/小时（15节）侧风取证，客机则视机型以及跑道是否湿滑或结冰，为65至100公里/小时（35至55节）。40公里/小时的风若与跑道方向成30度角，侧风分量为20公里/小时；同样的风若正横吹来，40公里/小时全是侧风。每个机场页面都会把当前风按跑道分解为逆风、侧风与顺风。",
  },
  ko: {
    intro1:
      "항공 기상은 도시 예보와 다른 질문에 답합니다. 외투가 필요한지가 아니라, 항공기가 이륙하고 접근하여 착륙할 수 있는지입니다. 이를 결정하는 값은 네 가지입니다. 조종사가 활주로를 따라 얼마나 멀리 볼 수 있는지, 그 위로 운고가 얼마나 낮게 깔려 있는지, 바람 가운데 얼마가 활주로를 따라가지 않고 가로질러 부는지, 그리고 기온과 이슬점이 안개나 착빙이 생길 만큼 가까운지입니다.",
    intro2:
      "비행을 준비하는 자가용·활공기 조종사, 가시권 비행이 의무인 드론 운용자, 그리고 환승 시간이 빠듯해 출발편이 왜 밀리는지 알고 싶은 여행자에게 중요한 정보입니다. 각 공항 페이지는 공항 자체 좌표를 주요 전 지구 예보 모델로 계산해 비행 등급(VFR/MVFR/IFR/LIFR)과 METAR 형식의 부호 한 줄로 옮기고, 30분마다 갱신합니다. 이는 계획용 자료이지 공식 브리핑이 아닙니다. 구속력 있는 METAR와 TAF는 해당 국가의 항공 당국이 발행합니다.",
    popularTitle: "가장 많이 찾는 공항",
    directoryTitle: "국가별 전체 공항",
    directoryNote:
      "{countries}개국 {airports}개 공항. 국가를 열면 그 안의 모든 비행장이 나오고, 각각 실시간 상태 페이지가 있습니다.",
    faqCeilQ: "운고(실링)는 무엇을 뜻하나요?",
    faqCeilA:
      "운고는 하늘의 절반 이상을 덮는 가장 낮은 구름층의 활주로 위 높이로, 피트로 표시합니다. 접근 중 조종사가 활주로를 얼마나 늦게 보게 되는지를 좌우하며, 3,000피트를 넘으면 VFR, 1,000~3,000피트는 MVFR, 1,000피트 미만이면 계기 절차가 적용됩니다. 저희는 기온과 이슬점의 차이에 운량을 더해 추정하므로 관측값이 아니라 모델값입니다.",
    faqXwindQ: "측풍은 어느 정도부터 위험한가요?",
    faqXwindA:
      "활주로에 직각으로 부는 성분만 계산합니다. 경량 훈련기는 대개 측풍 약 25km/h(15노트)로 인증되고, 여객기는 기종과 활주로가 젖었는지 얼었는지에 따라 65~100km/h(35~55노트)입니다. 활주로 방위에서 30도 벗어난 40km/h 바람은 측풍 성분이 20km/h이지만, 같은 바람이 정확히 옆에서 불면 40km/h 전부가 측풍입니다. 각 공항 페이지는 현재 바람을 활주로마다 정풍·측풍·배풍으로 나누어 보여 줍니다.",
  },
  vi: {
    intro1:
      "Thời tiết hàng không trả lời một câu hỏi khác với dự báo cho thành phố: không phải bạn có cần áo khoác hay không, mà là máy bay có thể cất cánh, tiếp cận và hạ cánh hay không. Bốn đại lượng quyết định điều đó — phi công nhìn được bao xa dọc đường băng, trần mây nằm thấp đến đâu phía trên nó, bao nhiêu phần của gió thổi cắt ngang đường băng thay vì dọc theo, và nhiệt độ cùng điểm sương đã đủ gần để sinh sương mù hay đóng băng chưa.",
    intro2:
      "Điều đó quan trọng với phi công tư nhân và tàu lượn khi chuẩn bị chuyến bay, với người lái drone buộc phải giữ tầm nhìn trực tiếp, và với hành khách nối chuyến sát giờ muốn biết vì sao các chuyến khởi hành bị dồn ứ. Mỗi trang sân bay tính toán tọa độ của chính sân bay từ các mô hình dự báo toàn cầu hàng đầu, chuyển thành hạng bay (VFR/MVFR/IFR/LIFR) và một dòng mã theo kiểu METAR, cập nhật mỗi nửa giờ. Đây là tài liệu để lập kế hoạch, không phải bản tin khí tượng chính thức: METAR và TAF có giá trị ràng buộc do nhà chức trách hàng không của bạn phát hành.",
    popularTitle: "Sân bay được tìm nhiều nhất",
    directoryTitle: "Tất cả sân bay theo quốc gia",
    directoryNote:
      "{airports} sân bay tại {countries} quốc gia. Mở một quốc gia để xem mọi sân bay ở đó, mỗi nơi đều có trang thời tiết trực tiếp riêng.",
    faqCeilQ: "Trần mây nghĩa là gì?",
    faqCeilA:
      "Trần mây là độ cao trên đường băng của lớp mây thấp nhất che phủ hơn một nửa bầu trời, tính bằng foot. Nó quyết định phi công nhìn thấy đường băng muộn đến mức nào khi tiếp cận: trên 3.000 foot, sân bay ở hạng VFR, từ 1.000 đến 3.000 foot là MVFR, dưới 1.000 foot phải dùng quy trình bay bằng thiết bị. Chúng tôi ước tính từ chênh lệch giữa nhiệt độ và điểm sương cùng với lượng mây, nên đây là giá trị mô hình chứ không phải quan trắc.",
    faqXwindQ: "Gió cạnh bao nhiêu thì trở nên nguy hiểm?",
    faqXwindA:
      "Chỉ thành phần gió vuông góc với đường băng mới được tính. Máy bay huấn luyện hạng nhẹ thường được chứng nhận cho khoảng 25 km/h (15 hải lý/giờ) gió cạnh, máy bay chở khách cho 65–100 km/h (35–55 hải lý/giờ) tùy loại và tùy đường băng ướt hay đóng băng. Gió 40 km/h lệch 30 độ so với trục đường băng cho thành phần cạnh 20 km/h; chính cơn gió ấy thổi vuông góc thì cả 40 đều là gió cạnh. Mỗi trang sân bay tách gió hiện tại thành gió ngược, gió cạnh và gió xuôi cho từng đường băng.",
  },
};

/** Lokalisierte Hub-Prosa mit `{platzhalter}`-Einsetzung; Englisch, wo keine Uebersetzung steht. */
export function airportHubCopy(lang: string, key: string, vars?: Record<string, string>): string {
  let out = AIRPORT_HUB_COPY[lang as PageLang]?.[key] ?? AIRPORT_HUB_COPY_EN[key] ?? "";
  if (vars && lang === "fr") out = frInterpolate(out, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}
