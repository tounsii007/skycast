/**
 * Title, description, heading and FAQ for the localized countries hub (/<lang>/weather-countries).
 *
 * Kept separate from the UI string table on purpose (same reasoning as event-hub-i18n): that
 * table's coverage gate requires every English key in all 34 languages, which is right for
 * interface text but wrong for page copy — a language with no entry here should fall back to
 * English rather than block the gate. countriesHubStrings() does that per language.
 *
 * Load-bearing facts that MUST survive translation: ~200 countries, a 16-day forecast, and the
 * data sources (Open-Meteo, MET Norway). The countries-hub-i18n.test guard pins them.
 */
export interface CountriesFaqItem {
  q: string;
  a: string;
}
export interface CountriesHubStrings {
  metaTitle: string;
  metaDesc: string;
  heading: string;
  faq: CountriesFaqItem[];
}

const EN: CountriesHubStrings = {
  metaTitle: "Weather by Country — Every Country Worldwide",
  metaDesc:
    "Browse the live weather and 16-day forecast by country — every country worldwide, with its major cities, regions and airports.",
  heading: "Weather by country",
  faq: [
    { q: "How many countries have weather forecasts here?", a: "Every country in the world has its own live weather hub — around 200 in total — each linking to its major cities, regions and airports, all with a full hourly and 16-day forecast." },
    { q: "How do I find the weather for a specific country?", a: "Search by name or filter by continent above, then open any country for its city grid and forecasts. From there every city has its own live weather, air quality and pollen page." },
    { q: "Should I use the country list or the cities directory?", a: "Use this country list to start from a nation and drill down to its cities, regions and airports. If you already know the city you want, the cities directory jumps straight to it — the two are complementary entry points into the same forecasts." },
    { q: "Where does the weather data come from?", a: "Conditions and forecasts are computed from numerical weather models via Open-Meteo and MET Norway and refresh continuously, so every country and city reflects the current situation." },
  ],
};

const L10N: Record<string, CountriesHubStrings> = {
  de: {
    metaTitle: "Wetter nach Ländern – jedes Land weltweit",
    metaDesc: "Wetter und 16-Tage-Vorhersage nach Land durchsuchen – jedes Land weltweit, mit seinen wichtigsten Städten, Regionen und Flughäfen.",
    heading: "Wetter nach Ländern",
    faq: [
      { q: "Für wie viele Länder gibt es hier Wettervorhersagen?", a: "Jedes Land der Welt hat einen eigenen Live-Wetter-Hub – rund 200 insgesamt –, jeweils mit Links zu seinen wichtigsten Städten, Regionen und Flughäfen und einer vollständigen Stunden- und 16-Tage-Vorhersage." },
      { q: "Wie finde ich das Wetter für ein bestimmtes Land?", a: "Oben nach Namen suchen oder nach Kontinent filtern und dann ein Land für sein Städteraster und die Vorhersagen öffnen. Von dort hat jede Stadt ihre eigene Seite für Live-Wetter, Luftqualität und Pollenflug." },
      { q: "Soll ich die Länderliste oder das Städteverzeichnis nutzen?", a: "Nutze diese Länderliste, um von einem Land aus zu seinen Städten, Regionen und Flughäfen vorzudringen. Kennst du die Stadt schon, springt das Städteverzeichnis direkt dorthin – beide sind ergänzende Einstiege in dieselben Vorhersagen." },
      { q: "Woher stammen die Wetterdaten?", a: "Bedingungen und Vorhersagen werden aus numerischen Wettermodellen über Open-Meteo und MET Norway berechnet und laufend aktualisiert, sodass jedes Land und jede Stadt die aktuelle Lage zeigt." },
    ],
  },
  fr: {
    metaTitle: "Météo par pays — chaque pays du monde",
    metaDesc: "Parcourez la météo en direct et les prévisions à 16 jours par pays — chaque pays du monde, avec ses grandes villes, ses régions et ses aéroports.",
    heading: "Météo par pays",
    faq: [
      { q: "Pour combien de pays trouve-t-on des prévisions ici\u00a0?", a: "Chaque pays du monde a son propre portail météo en direct — environ 200 au total —, chacun renvoyant à ses grandes villes, régions et aéroports, avec des prévisions horaires et à 16 jours complètes." },
      { q: "Comment trouver la météo d'un pays précis\u00a0?", a: "Cherchez par nom ou filtrez par continent ci-dessus, puis ouvrez un pays pour sa grille de villes et ses prévisions. De là, chaque ville a sa propre page de météo en direct, de qualité de l'air et de pollens." },
      { q: "Dois-je utiliser la liste des pays ou l'annuaire des villes\u00a0?", a: "Utilisez cette liste de pays pour partir d'une nation et descendre vers ses villes, régions et aéroports. Si vous connaissez déjà la ville, l'annuaire des villes y mène directement — les deux sont des entrées complémentaires vers les mêmes prévisions." },
      { q: "D'où proviennent les données météo\u00a0?", a: "Les conditions et prévisions sont calculées à partir de modèles météorologiques numériques via Open-Meteo et MET Norway et actualisées en continu, si bien que chaque pays et chaque ville reflète la situation actuelle." },
    ],
  },
  es: {
    metaTitle: "El tiempo por país — todos los países del mundo",
    metaDesc: "Consulta el tiempo en directo y la previsión a 16 días por país — todos los países del mundo, con sus principales ciudades, regiones y aeropuertos.",
    heading: "El tiempo por país",
    faq: [
      { q: "¿Para cuántos países hay previsiones aquí?", a: "Cada país del mundo tiene su propio portal del tiempo en directo —unos 200 en total—, cada uno con enlaces a sus principales ciudades, regiones y aeropuertos, con previsión horaria y a 16 días completa." },
      { q: "¿Cómo encuentro el tiempo de un país concreto?", a: "Busca por nombre o filtra por continente arriba y abre cualquier país para ver su cuadrícula de ciudades y sus previsiones. Desde ahí, cada ciudad tiene su propia página de tiempo en directo, calidad del aire y polen." },
      { q: "¿Uso la lista de países o el directorio de ciudades?", a: "Usa esta lista de países para partir de una nación y bajar hasta sus ciudades, regiones y aeropuertos. Si ya sabes qué ciudad quieres, el directorio de ciudades va directo a ella — son entradas complementarias a las mismas previsiones." },
      { q: "¿De dónde proceden los datos meteorológicos?", a: "Las condiciones y previsiones se calculan a partir de modelos meteorológicos numéricos mediante Open-Meteo y MET Norway y se actualizan de forma continua, de modo que cada país y ciudad refleja la situación actual." },
    ],
  },
  it: {
    metaTitle: "Meteo per paese — ogni paese del mondo",
    metaDesc: "Sfoglia il meteo in tempo reale e le previsioni a 16 giorni per paese — ogni paese del mondo, con le sue città principali, regioni e aeroporti.",
    heading: "Meteo per paese",
    faq: [
      { q: "Per quanti paesi ci sono previsioni qui?", a: "Ogni paese del mondo ha il proprio portale meteo in tempo reale — circa 200 in tutto —, ciascuno con collegamenti alle sue città principali, regioni e aeroporti, con previsioni orarie e a 16 giorni complete." },
      { q: "Come trovo il meteo di un paese specifico?", a: "Cerca per nome o filtra per continente qui sopra, poi apri un paese per la sua griglia di città e le previsioni. Da lì ogni città ha la propria pagina di meteo in tempo reale, qualità dell'aria e pollini." },
      { q: "Meglio la lista dei paesi o l'elenco delle città?", a: "Usa questa lista di paesi per partire da una nazione e scendere alle sue città, regioni e aeroporti. Se sai già quale città vuoi, l'elenco delle città ti porta dritto — sono punti di accesso complementari alle stesse previsioni." },
      { q: "Da dove provengono i dati meteo?", a: "Condizioni e previsioni sono calcolate da modelli meteorologici numerici tramite Open-Meteo e MET Norway e aggiornate di continuo, così ogni paese e città riflette la situazione attuale." },
    ],
  },
  pt: {
    metaTitle: "Tempo por país — todos os países do mundo",
    metaDesc: "Consulte o tempo em direto e a previsão a 16 dias por país — todos os países do mundo, com as suas principais cidades, regiões e aeroportos.",
    heading: "Tempo por país",
    faq: [
      { q: "Para quantos países há previsões aqui?", a: "Cada país do mundo tem o seu próprio portal de tempo em direto — cerca de 200 no total —, cada um com ligações às suas principais cidades, regiões e aeroportos, com previsão horária e a 16 dias completa." },
      { q: "Como encontro o tempo de um país específico?", a: "Pesquise por nome ou filtre por continente acima e abra qualquer país para ver a sua grelha de cidades e previsões. A partir daí, cada cidade tem a sua própria página de tempo em direto, qualidade do ar e pólen." },
      { q: "Devo usar a lista de países ou o diretório de cidades?", a: "Use esta lista de países para partir de uma nação e descer até às suas cidades, regiões e aeroportos. Se já sabe a cidade, o diretório de cidades vai direto a ela — são entradas complementares para as mesmas previsões." },
      { q: "De onde vêm os dados meteorológicos?", a: "As condições e previsões são calculadas a partir de modelos meteorológicos numéricos via Open-Meteo e MET Norway e atualizadas continuamente, pelo que cada país e cidade reflete a situação atual." },
    ],
  },
  nl: {
    metaTitle: "Weer per land – elk land ter wereld",
    metaDesc: "Blader door het actuele weer en de 16-daagse verwachting per land – elk land ter wereld, met zijn grote steden, regio's en luchthavens.",
    heading: "Weer per land",
    faq: [
      { q: "Voor hoeveel landen zijn er hier verwachtingen?", a: "Elk land ter wereld heeft zijn eigen live-weerpagina (zo'n 200 in totaal), elk met links naar zijn grote steden, regio's en luchthavens, met een volledige uur- en 16-daagse verwachting." },
      { q: "Hoe vind ik het weer voor een specifiek land?", a: "Zoek op naam of filter hierboven op continent en open een land voor zijn stedenraster en verwachtingen. Van daaruit heeft elke stad een eigen pagina met live weer, luchtkwaliteit en pollen." },
      { q: "Gebruik ik de landenlijst of de stedengids?", a: "Gebruik deze landenlijst om vanuit een land door te klikken naar zijn steden, regio's en luchthavens. Ken je de stad al, dan gaat de stedengids er direct heen – beide zijn aanvullende ingangen tot dezelfde verwachtingen." },
      { q: "Waar komen de weergegevens vandaan?", a: "Omstandigheden en verwachtingen worden berekend uit numerieke weermodellen via Open-Meteo en MET Norway en doorlopend bijgewerkt, zodat elk land en elke stad de actuele situatie toont." },
    ],
  },
  pl: {
    metaTitle: "Pogoda według krajów – każdy kraj świata",
    metaDesc: "Przeglądaj pogodę na żywo i prognozę na 16 dni według kraju – każdy kraj świata, z jego głównymi miastami, regionami i lotniskami.",
    heading: "Pogoda według krajów",
    faq: [
      { q: "Dla ilu krajów są tu prognozy?", a: "Każdy kraj świata ma własny portal pogody na żywo – łącznie około 200 –, każdy z odnośnikami do głównych miast, regionów i lotnisk oraz pełną prognozą godzinową i na 16 dni." },
      { q: "Jak znaleźć pogodę dla konkretnego kraju?", a: "Wyszukaj po nazwie lub filtruj powyżej według kontynentu, a następnie otwórz kraj, by zobaczyć jego siatkę miast i prognozy. Stamtąd każde miasto ma własną stronę pogody na żywo, jakości powietrza i pyłków." },
      { q: "Lista krajów czy katalog miast?", a: "Użyj tej listy krajów, aby zacząć od państwa i zejść do jego miast, regionów i lotnisk. Jeśli znasz już miasto, katalog miast prowadzi wprost do niego – to uzupełniające się wejścia do tych samych prognoz." },
      { q: "Skąd pochodzą dane pogodowe?", a: "Warunki i prognozy są obliczane z numerycznych modeli pogody przez Open-Meteo i MET Norway oraz na bieżąco aktualizowane, więc każdy kraj i miasto odzwierciedla bieżącą sytuację." },
    ],
  },
  ru: {
    metaTitle: "Погода по странам — каждая страна мира",
    metaDesc: "Смотрите погоду в реальном времени и прогноз на 16 дней по странам — каждая страна мира, с её крупными городами, регионами и аэропортами.",
    heading: "Погода по странам",
    faq: [
      { q: "Для скольких стран здесь есть прогнозы?", a: "У каждой страны мира есть собственный портал погоды в реальном времени — всего около 200 — каждый со ссылками на крупные города, регионы и аэропорты и полным почасовым и 16-дневным прогнозом." },
      { q: "Как найти погоду в конкретной стране?", a: "Выше найдите по названию или отфильтруйте по континенту, затем откройте страну, чтобы увидеть её сетку городов и прогнозы. Оттуда у каждого города есть своя страница погоды, качества воздуха и пыльцы." },
      { q: "Что выбрать — список стран или каталог городов?", a: "Используйте этот список стран, чтобы от государства спуститься к его городам, регионам и аэропортам. Если город уже известен, каталог городов ведёт прямо к нему — это взаимодополняющие входы к одним и тем же прогнозам." },
      { q: "Откуда берутся данные о погоде?", a: "Условия и прогнозы рассчитываются по численным моделям погоды через Open-Meteo и MET Norway и обновляются непрерывно, поэтому каждая страна и город отражают текущую обстановку." },
    ],
  },
  uk: {
    metaTitle: "Погода за країнами — кожна країна світу",
    metaDesc: "Переглядайте погоду в реальному часі та прогноз на 16 днів за країнами — кожна країна світу, з її великими містами, регіонами й аеропортами.",
    heading: "Погода за країнами",
    faq: [
      { q: "Для скількох країн тут є прогнози?", a: "Кожна країна світу має власний портал погоди в реальному часі — загалом близько 200 — кожен із посиланнями на великі міста, регіони й аеропорти та повним погодинним і 16-денним прогнозом." },
      { q: "Як знайти погоду в конкретній країні?", a: "Вище знайдіть за назвою або відфільтруйте за континентом, потім відкрийте країну, щоб побачити її сітку міст і прогнози. Звідти кожне місто має власну сторінку погоди, якості повітря та пилку." },
      { q: "Що обрати — список країн чи каталог міст?", a: "Скористайтеся цим списком країн, щоб від держави спуститися до її міст, регіонів і аеропортів. Якщо місто вже відоме, каталог міст веде прямо до нього — це взаємодоповняльні входи до тих самих прогнозів." },
      { q: "Звідки беруться дані про погоду?", a: "Умови та прогнози обчислюються за чисельними моделями погоди через Open-Meteo і MET Norway та оновлюються безперервно, тож кожна країна й місто відображають поточну ситуацію." },
    ],
  },
  ro: {
    metaTitle: "Vremea pe țări — fiecare țară din lume",
    metaDesc: "Răsfoiește vremea în timp real și prognoza pe 16 zile pe țări — fiecare țară din lume, cu orașele sale principale, regiunile și aeroporturile.",
    heading: "Vremea pe țări",
    faq: [
      { q: "Pentru câte țări există prognoze aici?", a: "Fiecare țară din lume are propriul portal de vreme în timp real — în total aproximativ 200 —, fiecare cu legături către orașele principale, regiunile și aeroporturile sale, cu prognoză orară și pe 16 zile completă." },
      { q: "Cum găsesc vremea pentru o anumită țară?", a: "Caută după nume sau filtrează după continent mai sus, apoi deschide o țară pentru grila sa de orașe și prognoze. De acolo, fiecare oraș are propria pagină de vreme în timp real, calitatea aerului și polen." },
      { q: "Folosesc lista de țări sau directorul de orașe?", a: "Folosește această listă de țări pentru a porni de la o națiune și a coborî la orașele, regiunile și aeroporturile sale. Dacă știi deja orașul, directorul de orașe duce direct la el — sunt intrări complementare către aceleași prognoze." },
      { q: "De unde provin datele meteo?", a: "Condițiile și prognozele sunt calculate din modele meteorologice numerice prin Open-Meteo și MET Norway și actualizate continuu, așa că fiecare țară și oraș reflectă situația curentă." },
    ],
  },
  el: {
    metaTitle: "Καιρός ανά χώρα — κάθε χώρα του κόσμου",
    metaDesc: "Δείτε τον καιρό σε πραγματικό χρόνο και την πρόγνωση 16 ημερών ανά χώρα — κάθε χώρα του κόσμου, με τις μεγάλες πόλεις, τις περιφέρειες και τα αεροδρόμιά της.",
    heading: "Καιρός ανά χώρα",
    faq: [
      { q: "Για πόσες χώρες υπάρχουν προγνώσεις εδώ;", a: "Κάθε χώρα του κόσμου έχει τον δικό της ζωντανό κόμβο καιρού — περίπου 200 συνολικά —, καθένας με συνδέσμους προς τις μεγάλες πόλεις, τις περιφέρειες και τα αεροδρόμιά της, με πλήρη ωριαία και 16ήμερη πρόγνωση." },
      { q: "Πώς βρίσκω τον καιρό για μια συγκεκριμένη χώρα;", a: "Αναζητήστε με όνομα ή φιλτράρετε ανά ήπειρο παραπάνω και ανοίξτε μια χώρα για το πλέγμα πόλεων και τις προγνώσεις της. Από εκεί, κάθε πόλη έχει τη δική της σελίδα ζωντανού καιρού, ποιότητας αέρα και γύρης." },
      { q: "Να χρησιμοποιήσω τη λίστα χωρών ή τον κατάλογο πόλεων;", a: "Χρησιμοποιήστε αυτή τη λίστα χωρών για να ξεκινήσετε από ένα κράτος και να κατεβείτε στις πόλεις, τις περιφέρειες και τα αεροδρόμιά του. Αν ξέρετε ήδη την πόλη, ο κατάλογος πόλεων οδηγεί κατευθείαν εκεί — είναι συμπληρωματικές είσοδοι στις ίδιες προγνώσεις." },
      { q: "Από πού προέρχονται τα δεδομένα καιρού;", a: "Οι συνθήκες και οι προγνώσεις υπολογίζονται από αριθμητικά μοντέλα καιρού μέσω Open-Meteo και MET Norway και ανανεώνονται συνεχώς, ώστε κάθε χώρα και πόλη να αποτυπώνει την τρέχουσα κατάσταση." },
    ],
  },
  cs: {
    metaTitle: "Počasí podle zemí – každá země světa",
    metaDesc: "Procházejte počasí v reálném čase a předpověď na 16 dní podle zemí – každá země světa, s jejími velkými městy, regiony a letišti.",
    heading: "Počasí podle zemí",
    faq: [
      { q: "Pro kolik zemí jsou zde předpovědi?", a: "Každá země světa má vlastní portál počasí v reálném čase – celkem asi 200 –, každý s odkazy na svá velká města, regiony a letiště a s úplnou hodinovou a 16denní předpovědí." },
      { q: "Jak najdu počasí pro konkrétní zemi?", a: "Nahoře vyhledejte podle názvu nebo filtrujte podle kontinentu a otevřením země zobrazíte její města a předpovědi. Odtud má každé město vlastní stránku počasí, kvality ovzduší a pylu." },
      { q: "Mám použít seznam zemí, nebo katalog měst?", a: "Tímto seznamem zemí začnete od státu a sestoupíte k jeho městům, regionům a letištím. Pokud město už znáte, katalog měst vede rovnou k němu – jsou to doplňující se vstupy ke stejným předpovědím." },
      { q: "Odkud pocházejí data o počasí?", a: "Podmínky a předpovědi se počítají z numerických modelů počasí přes Open-Meteo a MET Norway a průběžně se aktualizují, takže každá země i město odráží aktuální situaci." },
    ],
  },
  sk: {
    metaTitle: "Počasie podľa krajín – každá krajina sveta",
    metaDesc: "Prezerajte počasie v reálnom čase a predpoveď na 16 dní podľa krajín – každá krajina sveta, s jej veľkými mestami, regiónmi a letiskami.",
    heading: "Počasie podľa krajín",
    faq: [
      { q: "Pre koľko krajín sú tu predpovede?", a: "Každá krajina sveta má vlastný portál počasia v reálnom čase – spolu približne 200 –, každý s odkazmi na svoje veľké mestá, regióny a letiská a s úplnou hodinovou a 16-dňovou predpoveďou." },
      { q: "Ako nájdem počasie pre konkrétnu krajinu?", a: "Hore vyhľadajte podľa názvu alebo filtrujte podľa kontinentu a otvorte krajinu, kde nájdete prehľad jej miest a predpovede. Odtiaľ má každé mesto vlastnú stránku počasia, kvality ovzdušia a peľu." },
      { q: "Mám použiť zoznam krajín, alebo katalóg miest?", a: "Týmto zoznamom krajín začnete od štátu a zídete k jeho mestám, regiónom a letiskám. Ak mesto už poznáte, katalóg miest vedie priamo k nemu – sú to doplňujúce sa vstupy k tým istým predpovediam." },
      { q: "Odkiaľ pochádzajú údaje o počasí?", a: "Podmienky a predpovede sa počítajú z numerických modelov počasia cez Open-Meteo a MET Norway a priebežne sa aktualizujú, takže každá krajina aj mesto odráža aktuálnu situáciu." },
    ],
  },
  hu: {
    metaTitle: "Időjárás országonként – a világ minden országa",
    metaDesc: "Böngéssz valós idejű időjárást és 16 napos előrejelzést országonként – a világ minden országa, nagyvárosaival, régióival és repülőtereivel.",
    heading: "Időjárás országonként",
    faq: [
      { q: "Hány országra van itt előrejelzés?", a: "A világ minden országának saját élő időjárási portálja van – összesen körülbelül 200 –, mindegyik a nagyvárosaira, régióira és repülőtereire mutató hivatkozásokkal, teljes órás és 16 napos előrejelzéssel." },
      { q: "Hogyan találom meg egy adott ország időjárását?", a: "Fent keress név szerint vagy szűrj kontinensre, majd nyiss meg egy országot a városrácsához és előrejelzéseihez. Onnan minden városnak saját élő időjárás-, levegőminőség- és pollenoldala van." },
      { q: "Az országlistát vagy a városjegyzéket használjam?", a: "Ezzel az országlistával egy nemzettől indulsz, és lejutsz a városaihoz, régióihoz és repülőtereihez. Ha már tudod a várost, a városjegyzék egyenesen odavisz – a kettő ugyanazon előrejelzések egymást kiegészítő bejáratai." },
      { q: "Honnan származnak az időjárási adatok?", a: "A körülményeket és előrejelzéseket numerikus időjárási modellekből számítjuk az Open-Meteo és a MET Norway révén, és folyamatosan frissítjük, így minden ország és város a jelenlegi helyzetet tükrözi." },
    ],
  },
  sv: {
    metaTitle: "Väder per land – varje land i världen",
    metaDesc: "Bläddra bland väder i realtid och 16-dygnsprognos per land – varje land i världen, med dess stora städer, regioner och flygplatser.",
    heading: "Väder per land",
    faq: [
      { q: "För hur många länder finns prognoser här?", a: "Varje land i världen har en egen live-vädersida – omkring 200 totalt – och var och en har länkar till sina stora städer, regioner och flygplatser, med fullständig tim- och 16-dygnsprognos." },
      { q: "Hur hittar jag vädret för ett visst land?", a: "Sök på namn eller filtrera på kontinent ovan och öppna ett land för dess stadsrutnät och prognoser. Därifrån har varje stad en egen sida för liveväder, luftkvalitet och pollen." },
      { q: "Ska jag använda landlistan eller stadskatalogen?", a: "Använd den här landlistan för att utgå från en nation och gå ner till dess städer, regioner och flygplatser. Om du redan vet vilken stad du söker tar stadskatalogen dig rakt dit – de är kompletterande ingångar till samma prognoser." },
      { q: "Varifrån kommer väderdatan?", a: "Förhållanden och prognoser beräknas från numeriska vädermodeller via Open-Meteo och MET Norway och uppdateras löpande, så att varje land och stad speglar det aktuella läget." },
    ],
  },
  da: {
    metaTitle: "Vejr efter land – hvert land i verden",
    metaDesc: "Gennemse vejret i realtid og 16-dages prognosen efter land – hvert land i verden, med dets store byer, regioner og lufthavne.",
    heading: "Vejr efter land",
    faq: [
      { q: "For hvor mange lande er der prognoser her?", a: "Hvert land i verden har sin egen live-vejrside – omkring 200 i alt –, hver med links til sine store byer, regioner og lufthavne, med fuld time- og 16-dages prognose." },
      { q: "Hvordan finder jeg vejret for et bestemt land?", a: "Søg på navn eller filtrér på kontinent ovenfor, og åbn et land for dets bygitter og prognoser. Derfra har hver by sin egen side med live-vejr, luftkvalitet og pollen." },
      { q: "Skal jeg bruge landelisten eller bykataloget?", a: "Brug denne landeliste til at tage udgangspunkt i en nation og gå ned til dens byer, regioner og lufthavne. Kender du allerede byen, går bykataloget direkte dertil – de er supplerende indgange til de samme prognoser." },
      { q: "Hvor kommer vejrdataene fra?", a: "Forhold og prognoser beregnes ud fra numeriske vejrmodeller via Open-Meteo og MET Norway og opdateres løbende, så hvert land og hver by afspejler den aktuelle situation." },
    ],
  },
  fi: {
    metaTitle: "Sää maittain – jokainen maailman maa",
    metaDesc: "Selaa reaaliaikaista säätä ja 16 vuorokauden ennustetta maittain – jokainen maailman maa, sen suurine kaupunkeineen, alueineen ja lentoasemineen.",
    heading: "Sää maittain",
    faq: [
      { q: "Kuinka monelle maalle täällä on ennusteita?", a: "Jokaisella maailman maalla on oma reaaliaikainen sääportaali – yhteensä noin 200 –, kukin linkittää suuriin kaupunkeihinsa, alueisiinsa ja lentoasemiinsa, täydellä tunti- ja 16 vuorokauden ennusteella." },
      { q: "Miten löydän tietyn maan sään?", a: "Hae nimellä tai suodata maanosan mukaan yllä ja avaa maa nähdäksesi sen kaupunkiruudukon ja ennusteet. Sieltä jokaisella kaupungilla on oma reaaliaikaisen sään, ilmanlaadun ja siitepölyn sivunsa." },
      { q: "Käytänkö maaluetteloa vai kaupunkihakemistoa?", a: "Käytä tätä maaluetteloa aloittaaksesi valtiosta ja laskeutuaksesi sen kaupunkeihin, alueisiin ja lentoasemiin. Jos tiedät kaupungin jo, kaupunkihakemisto vie suoraan sinne – ne ovat täydentäviä sisäänkäyntejä samoihin ennusteisiin." },
      { q: "Mistä säädata on peräisin?", a: "Olosuhteet ja ennusteet lasketaan numeerisista säämalleista Open-Meteon ja MET Norwayn kautta ja päivitetään jatkuvasti, joten jokainen maa ja kaupunki heijastaa nykytilannetta." },
    ],
  },
  nb: {
    metaTitle: "Vær etter land – hvert land i verden",
    metaDesc: "Bla gjennom sanntidsvær og 16-dagersvarsel etter land – hvert land i verden, med sine store byer, regioner og flyplasser.",
    heading: "Vær etter land",
    faq: [
      { q: "For hvor mange land finnes det varsler her?", a: "Hvert land i verden har sin egen sanntidsværside – rundt 200 til sammen – hver med lenker til sine store byer, regioner og flyplasser, med fullt time- og 16-dagersvarsel." },
      { q: "Hvordan finner jeg været for et bestemt land?", a: "Søk på navn eller filtrer på verdensdel ovenfor, og åpne et land for byrutenettet og varslene. Derfra har hver by sin egen side for sanntidsvær, luftkvalitet og pollen." },
      { q: "Bør jeg bruke landlisten eller bykatalogen?", a: "Bruk denne landlisten til å ta utgangspunkt i en nasjon og gå ned til byene, regionene og flyplassene. Vet du byen allerede, går bykatalogen rett dit – de er to veier inn til de samme varslene." },
      { q: "Hvor kommer værdataene fra?", a: "Forhold og varsler beregnes fra numeriske værmodeller via Open-Meteo og MET Norway og oppdateres fortløpende, så hvert land og hver by gjenspeiler situasjonen akkurat nå." },
    ],
  },
  bg: {
    metaTitle: "Времето по държави – всяка държава в света",
    metaDesc: "Разгледайте времето в реално време и прогнозата за 16 дни по държави – всяка държава в света, с големите ѝ градове, региони и летища.",
    heading: "Времето по държави",
    faq: [
      { q: "За колко държави има прогнози тук?", a: "Всяка държава в света има собствен портал за време в реално време – около 200 общо –, всеки с връзки към големите ѝ градове, региони и летища, с пълна почасова и 16-дневна прогноза." },
      { q: "Как да намеря времето за конкретна държава?", a: "Потърсете по име или филтрирайте по континент горе и отворете държава за нейната мрежа от градове и прогнози. Оттам всеки град има собствена страница за време в реално време, качество на въздуха и полен." },
      { q: "Списъка с държави ли да ползвам, или указателя с градове?", a: "Използвайте този списък с държави, за да тръгнете от държава и да слезете до градовете, регионите и летищата ѝ. Ако вече знаете града, указателят с градове води право към него – това са допълващи се входове към същите прогнози." },
      { q: "Откъде идват данните за времето?", a: "Условията и прогнозите се изчисляват от числени модели на времето чрез Open-Meteo и MET Norway и се обновяват непрекъснато, така че всяка държава и град отразяват текущата обстановка." },
    ],
  },
  hr: {
    metaTitle: "Vrijeme po državama – svaka država svijeta",
    metaDesc: "Pregledavajte vrijeme uživo i 16-dnevnu prognozu po državama – svaka država svijeta, s njezinim velikim gradovima, regijama i zračnim lukama.",
    heading: "Vrijeme po državama",
    faq: [
      { q: "Za koliko država ovdje ima prognoza?", a: "Svaka država svijeta ima vlastiti portal vremena uživo – ukupno oko 200 –, svaki s poveznicama na svoje velike gradove, regije i zračne luke, s potpunom satnom i 16-dnevnom prognozom." },
      { q: "Kako pronaći vrijeme za određenu državu?", a: "Pretražite po nazivu ili filtrirajte po kontinentu gore i otvorite državu za njezinu mrežu gradova i prognoze. Odatle svaki grad ima vlastitu stranicu vremena uživo, kvalitete zraka i peludi." },
      { q: "Trebam li koristiti popis država ili imenik gradova?", a: "Ovim popisom država krećete od države i silazite do njezinih gradova, regija i zračnih luka. Ako grad već znate, imenik gradova vodi ravno do njega – to su dopunski ulazi u iste prognoze." },
      { q: "Odakle dolaze podaci o vremenu?", a: "Uvjeti i prognoze računaju se iz numeričkih vremenskih modela putem Open-Meteo i MET Norway te se neprekidno osvježavaju, pa svaka država i grad odražavaju trenutačno stanje." },
    ],
  },
  sl: {
    metaTitle: "Vreme po državah – vsaka država na svetu",
    metaDesc: "Brskajte po vremenu v živo in 16-dnevni napovedi po državah – vsaka država na svetu, z njenimi velikimi mesti, regijami in letališči.",
    heading: "Vreme po državah",
    faq: [
      { q: "Za koliko držav so tu napovedi?", a: "Vsaka država na svetu ima svoj portal vremena v živo – skupaj približno 200 –, vsak s povezavami do svojih velikih mest, regij in letališč, s polno urno in 16-dnevno napovedjo." },
      { q: "Kako najdem vreme za določeno državo?", a: "Zgoraj poiščite po imenu ali filtrirajte po celini in odprite državo za njeno mrežo mest in napovedi. Od tam ima vsako mesto svojo stran za vreme v živo, kakovost zraka in cvetni prah." },
      { q: "Naj uporabim seznam držav ali imenik mest?", a: "S tem seznamom držav začnete pri državi in se spustite do njenih mest, regij in letališč. Če mesto že poznate, vas imenik mest pripelje naravnost tja – sta dopolnjujoča se vhoda do istih napovedi." },
      { q: "Od kod prihajajo vremenski podatki?", a: "Razmere in napovedi se izračunavajo iz numeričnih vremenskih modelov prek Open-Meteo in MET Norway ter se sproti posodabljajo, tako da vsaka država in mesto odražata trenutne razmere." },
    ],
  },
  lt: {
    metaTitle: "Orai pagal šalis – kiekviena pasaulio šalis",
    metaDesc: "Naršykite tikralaikius orus ir 16 dienų prognozę pagal šalis – kiekviena pasaulio šalis su jos didžiaisiais miestais, regionais ir oro uostais.",
    heading: "Orai pagal šalis",
    faq: [
      { q: "Kiek šalių čia turi prognozes?", a: "Kiekviena pasaulio šalis turi savo tikralaikį orų portalą – iš viso apie 200 –, kiekvienas su nuorodomis į savo didžiuosius miestus, regionus ir oro uostus, su pilna valandine ir 16 dienų prognoze." },
      { q: "Kaip rasti konkrečios šalies orus?", a: "Viršuje ieškokite pagal pavadinimą arba filtruokite pagal žemyną ir atverkite šalį, kad pamatytumėte jos miestų tinklelį ir prognozes. Iš ten kiekvienas miestas turi savo tikralaikių orų, oro kokybės ir žiedadulkių puslapį." },
      { q: "Naudoti šalių sąrašą ar miestų katalogą?", a: "Šiuo šalių sąrašu pradedate nuo valstybės ir leidžiatės iki jos miestų, regionų ir oro uostų. Jei miestą jau žinote, miestų katalogas veda tiesiai į jį – tai vienas kitą papildantys įėjimai į tas pačias prognozes." },
      { q: "Iš kur gaunami orų duomenys?", a: "Sąlygos ir prognozės skaičiuojamos iš skaitinių orų modelių per Open-Meteo ir MET Norway ir nuolat atnaujinamos, todėl kiekviena šalis ir miestas atspindi dabartinę padėtį." },
    ],
  },
  lv: {
    metaTitle: "Laikapstākļi pa valstīm – katra pasaules valsts",
    metaDesc: "Pārlūkojiet tiešraides laikapstākļus un 16 dienu prognozi pa valstīm – katra pasaules valsts ar tās lielajām pilsētām, reģioniem un lidostām.",
    heading: "Laikapstākļi pa valstīm",
    faq: [
      { q: "Cik valstīm šeit ir prognozes?", a: "Katrai pasaules valstij ir savs tiešraides laikapstākļu portāls – kopā ap 200 –, katrs ar saitēm uz tās lielajām pilsētām, reģioniem un lidostām, ar pilnu stundu un 16 dienu prognozi." },
      { q: "Kā atrast konkrētas valsts laikapstākļus?", a: "Augšā meklējiet pēc nosaukuma vai filtrējiet pēc kontinenta un atveriet valsti, lai redzētu tās pilsētu režģi un prognozes. No turienes katrai pilsētai ir savs tiešraides laikapstākļu, gaisa kvalitātes un ziedputekšņu lapa." },
      { q: "Vai izmantot valstu sarakstu vai pilsētu katalogu?", a: "Ar šo valstu sarakstu sākat no valsts un nokāpjat līdz tās pilsētām, reģioniem un lidostām. Ja pilsētu jau zināt, pilsētu katalogs ved tieši uz to – tie ir papildinoši ieejas ceļi uz vienām un tām pašām prognozēm." },
      { q: "No kurienes nāk laikapstākļu dati?", a: "Apstākļus un prognozes aprēķina no skaitliskajiem laikapstākļu modeļiem, izmantojot Open-Meteo un MET Norway, un tos nepārtraukti atjaunina, tāpēc katra valsts un pilsēta atspoguļo pašreizējo situāciju." },
    ],
  },
  et: {
    metaTitle: "Ilm riikide kaupa – iga maailma riik",
    metaDesc: "Sirvige reaalajas ilma ja 16 päeva prognoosi riikide kaupa – iga maailma riik oma suurte linnade, piirkondade ja lennujaamadega.",
    heading: "Ilm riikide kaupa",
    faq: [
      { q: "Mitmele riigile on siin prognoosid?", a: "Igal maailma riigil on oma reaalajas ilmaportaal – kokku umbes 200 –, igaüks lingitud oma suurte linnade, piirkondade ja lennujaamadega, täieliku tunni- ja 16 päeva prognoosiga." },
      { q: "Kuidas leian kindla riigi ilma?", a: "Otsige ülal nime järgi või filtreerige maailmajao järgi ja avage riik selle linnade ruudustiku ja prognooside jaoks. Sealt on igal linnal oma reaalajas ilma, õhukvaliteedi ja õietolmu leht." },
      { q: "Kas kasutada riikide loendit või linnade kataloogi?", a: "Selle riikide loendiga alustate riigist ja laskute selle linnade, piirkondade ja lennujaamadeni. Kui linn on juba teada, viib linnade kataloog otse sinna – need on üksteist täiendavad sissepääsud samadesse prognoosidesse." },
      { q: "Kust pärinevad ilmaandmed?", a: "Tingimused ja prognoosid arvutatakse numbrilistest ilmamudelitest Open-Meteo ja MET Norway kaudu ning uuendatakse pidevalt, nii et iga riik ja linn peegeldab praegust olukorda." },
    ],
  },
  ca: {
    metaTitle: "El temps per país — tots els països del món",
    metaDesc: "Explora el temps en directe i la previsió a 16 dies per país — tots els països del món, amb les seves ciutats principals, regions i aeroports.",
    heading: "El temps per país",
    faq: [
      { q: "Per a quants països hi ha previsions aquí?", a: "Cada país del món té el seu propi portal del temps en directe —uns 200 en total—, cadascun amb enllaços a les seves ciutats principals, regions i aeroports, amb previsió horària i a 16 dies completa." },
      { q: "Com trobo el temps d'un país concret?", a: "Cerca per nom o filtra per continent a dalt i obre qualsevol país per veure'n la graella de ciutats i les previsions. Des d'allà, cada ciutat té la seva pàgina de temps en directe, qualitat de l'aire i pol·len." },
      { q: "Faig servir la llista de països o el directori de ciutats?", a: "Fes servir aquesta llista de països per partir d'una nació i baixar fins a les seves ciutats, regions i aeroports. Si ja saps la ciutat, el directori de ciutats hi va directe — són entrades complementàries a les mateixes previsions." },
      { q: "D'on provenen les dades meteorològiques?", a: "Les condicions i previsions es calculen a partir de models meteorològics numèrics mitjançant Open-Meteo i MET Norway i s'actualitzen contínuament, de manera que cada país i ciutat reflecteix la situació actual." },
    ],
  },
  is: {
    metaTitle: "Veður eftir löndum – sérhvert land heims",
    metaDesc: "Skoðaðu rauntímaveður og 16 daga spá eftir löndum – sérhvert land heims, með helstu borgum, svæðum og flugvöllum.",
    heading: "Veður eftir löndum",
    faq: [
      { q: "Fyrir hversu mörg lönd eru spár hér?", a: "Sérhvert land heims er með eigin rauntíma veðurgátt – um 200 alls –, hver með tenglum á helstu borgir, svæði og flugvelli, með fullri klukkustundar- og 16 daga spá." },
      { q: "Hvernig finn ég veðrið fyrir tiltekið land?", a: "Leitaðu eftir nafni eða síaðu eftir heimsálfu að ofan og opnaðu land til að sjá borganet þess og spár. Þaðan er hver borg með eigin síðu fyrir rauntímaveður, loftgæði og frjókorn." },
      { q: "Á ég að nota landalistann eða borgaskrána?", a: "Notaðu þennan landalista til að byrja á þjóð og fara niður í borgir hennar, svæði og flugvelli. Ef þú veist borgina nú þegar fer borgaskráin beint þangað – þau eru tveir inngangar að sömu spám sem bæta hvort annað upp." },
      { q: "Hvaðan koma veðurgögnin?", a: "Aðstæður og spár eru reiknaðar úr tölulegum veðurlíkönum í gegnum Open-Meteo og MET Norway og uppfærast jafnóðum, svo að hvert land og borg endurspeglar núverandi stöðu." },
    ],
  },
  tr: {
    metaTitle: "Ülkeye göre hava durumu – dünyadaki her ülke",
    metaDesc: "Ülkeye göre canlı hava durumunu ve 16 günlük tahmini inceleyin – dünyadaki her ülke, büyük şehirleri, bölgeleri ve havalimanlarıyla.",
    heading: "Ülkeye göre hava durumu",
    faq: [
      { q: "Burada kaç ülke için tahmin var?", a: "Dünyadaki her ülkenin kendi canlı hava durumu portalı var – toplam yaklaşık 200 –, her biri büyük şehirlerine, bölgelerine ve havalimanlarına bağlantılarla, tam saatlik ve 16 günlük tahminle." },
      { q: "Belirli bir ülkenin hava durumunu nasıl bulurum?", a: "Yukarıda ada göre arayın veya kıtaya göre süzün, ardından bir ülkeyi şehir ızgarası ve tahminleri için açın. Oradan her şehrin kendi canlı hava durumu, hava kalitesi ve polen sayfası vardır." },
      { q: "Ülke listesini mi yoksa şehir dizinini mi kullanmalıyım?", a: "Bir ulustan başlayıp şehirlerine, bölgelerine ve havalimanlarına inmek için bu ülke listesini kullanın. Şehri zaten biliyorsanız şehir dizini doğrudan oraya gider – ikisi aynı tahminlere tamamlayıcı girişlerdir." },
      { q: "Hava durumu verileri nereden geliyor?", a: "Koşullar ve tahminler, Open-Meteo ve MET Norway aracılığıyla sayısal hava modellerinden hesaplanır ve sürekli güncellenir, böylece her ülke ve şehir güncel durumu yansıtır." },
    ],
  },
  ar: {
    metaTitle: "الطقس حسب الدولة — كل دولة في العالم",
    metaDesc: "تصفّح الطقس المباشر وتوقعات 16 يومًا حسب الدولة — كل دولة في العالم، مع مدنها الكبرى ومناطقها ومطاراتها.",
    heading: "الطقس حسب الدولة",
    faq: [
      { q: "كم عدد الدول التي تتوفر لها توقعات هنا؟", a: "لكل دولة في العالم بوابة طقس مباشرة خاصة بها — نحو 200 دولة إجمالًا — كل منها يربط بمدنها الكبرى ومناطقها ومطاراتها، مع توقعات ساعية وعلى 16 يومًا كاملة." },
      { q: "كيف أجد طقس دولة محددة؟", a: "ابحث بالاسم أو صفِّ حسب القارة في الأعلى، ثم افتح أي دولة لعرض شبكة مدنها وتوقعاتها. ومن هناك لكل مدينة صفحتها الخاصة للطقس المباشر وجودة الهواء وحبوب اللقاح." },
      { q: "هل أستخدم قائمة الدول أم دليل المدن؟", a: "استخدم قائمة الدول هذه للانطلاق من دولة والنزول إلى مدنها ومناطقها ومطاراتها. وإذا كنت تعرف المدينة سلفًا، فدليل المدن يأخذك إليها مباشرة — وكلاهما مدخلان متكاملان إلى التوقعات نفسها." },
      { q: "من أين تأتي بيانات الطقس؟", a: "تُحسب الأحوال والتوقعات من نماذج الطقس العددية عبر Open-Meteo وMET Norway وتُحدَّث باستمرار، فتعكس كل دولة ومدينة الوضع الراهن." },
    ],
  },
  fa: {
    metaTitle: "آب‌وهوا بر پایهٔ کشور — هر کشور جهان",
    metaDesc: "آب‌وهوای زنده و پیش‌بینی 16 روزه را بر پایهٔ کشور مرور کنید — هر کشور جهان، با شهرهای بزرگ، مناطق و فرودگاه‌هایش.",
    heading: "آب‌وهوا بر پایهٔ کشور",
    faq: [
      { q: "برای چند کشور اینجا پیش‌بینی هست؟", a: "هر کشور جهان درگاه آب‌وهوای زندهٔ خود را دارد — روی‌هم حدود 200 کشور —، هر یک با پیوند به شهرهای بزرگ، مناطق و فرودگاه‌هایش، با پیش‌بینی ساعتی و 16 روزهٔ کامل." },
      { q: "آب‌وهوای یک کشور مشخص را چگونه بیابم؟", a: "بالا با نام جست‌وجو کنید یا بر پایهٔ قاره صافی بزنید، سپس کشوری را برای شبکهٔ شهرها و پیش‌بینی‌هایش باز کنید. از آنجا هر شهر صفحهٔ آب‌وهوای زنده، کیفیت هوا و گرده‌افشانی خود را دارد." },
      { q: "فهرست کشورها را به کار ببرم یا فهرست شهرها را؟", a: "با این فهرست کشورها از یک کشور آغاز می‌کنید و به شهرها، مناطق و فرودگاه‌هایش می‌رسید. اگر شهر را از پیش می‌دانید، فهرست شهرها یکراست شما را به آن می‌برد — این دو ورودی مکمل به همان پیش‌بینی‌ها هستند." },
      { q: "داده‌های آب‌وهوا از کجا می‌آیند؟", a: "شرایط و پیش‌بینی‌ها از مدل‌های عددی آب‌وهوا از طریق Open-Meteo و MET Norway محاسبه و پیوسته به‌روز می‌شوند، پس هر کشور و شهر وضعیت کنونی را نشان می‌دهد." },
    ],
  },
  ja: {
    metaTitle: "国別の天気：世界のすべての国",
    metaDesc: "国別にリアルタイムの天気と16日間予報を見られます。世界のおよそ200か国を、主要都市・地域・空港とともに。国名で検索したり大陸で絞り込んだりでき、各国の最高・最低気温と天気マークもひと目で確認できます。",
    heading: "国別の天気",
    faq: [
      { q: "ここでは何か国の予報がありますか。", a: "世界のすべての国に専用のリアルタイム天気ハブがあり、合計でおよそ200か国。いずれも主要都市・地域・空港へのリンクを備え、1時間ごと・16日先までの予報が揃います。" },
      { q: "特定の国の天気はどう探しますか。", a: "上部で名前で検索するか大陸で絞り込み、国を開くと都市一覧と予報が表示されます。そこから各都市には、リアルタイム天気・大気質・花粉の専用ページがあります。" },
      { q: "国の一覧と都市一覧のどちらを使うべきですか。", a: "この国一覧は、国から都市・地域・空港へと下りていく入口です。都市がすでに分かっているなら都市一覧が直接そこへ導きます。両者は同じ予報への補完的な入口です。" },
      { q: "天気データはどこから来ていますか。", a: "実況と予報は Open-Meteo と MET Norway を通じて数値予報モデルから計算し、絶えず更新しているため、どの国も都市も現在の状況を反映します。" },
    ],
  },
  zh: {
    metaTitle: "按国家查看天气——全球每个国家",
    metaDesc: "按国家浏览实时天气和 16 天预报——全球约 200 个国家，各附今日最高与最低气温，可按名称搜索或按大洲筛选，再进入其主要城市、地区和机场。数据来自 Open-Meteo 和 MET Norway 的数值天气模型，持续更新。",
    heading: "按国家查看天气",
    faq: [
      { q: "这里有多少个国家的预报？", a: "全球每个国家都有自己的实时天气入口——总共约 200 个——各自链接到其主要城市、地区和机场，并提供完整的逐小时和 16 天预报。" },
      { q: "如何查找某个国家的天气？", a: "在上方按名称搜索或按大洲筛选，然后打开任一国家查看其城市网格和预报。由此，每个城市都有自己的实时天气、空气质量和花粉页面。" },
      { q: "该用国家列表还是城市目录？", a: "用这份国家列表从一个国家出发，逐级深入到它的城市、地区和机场。如果你已知道城市，城市目录会直达那里——两者是通往同一预报的互补入口。" },
      { q: "天气数据来自哪里？", a: "天气状况与预报通过 Open-Meteo 和 MET Norway 由数值天气模型计算，并持续更新，因此每个国家和城市都反映当前状况。" },
    ],
  },
  ko: {
    metaTitle: "국가별 날씨: 세계 모든 나라",
    metaDesc: "국가별로 실시간 날씨와 16일 예보를 살펴보세요. 세계 약 200개 나라를 주요 도시, 지역, 공항과 함께 다루며, 이름으로 검색하거나 대륙별로 걸러 원하는 나라를 바로 찾을 수 있습니다.",
    heading: "국가별 날씨",
    faq: [
      { q: "여기에는 몇 개국의 예보가 있나요?", a: "세계 모든 나라에 자체 실시간 날씨 허브가 있으며 모두 합해 약 200개국입니다. 각 허브는 주요 도시, 지역, 공항으로 연결되며 시간별·16일 예보를 온전히 제공합니다." },
      { q: "특정 국가의 날씨는 어떻게 찾나요?", a: "위에서 이름으로 검색하거나 대륙으로 거른 뒤 나라를 열면 도시 격자와 예보가 나옵니다. 거기서 각 도시는 실시간 날씨, 대기질, 꽃가루 페이지를 따로 갖습니다." },
      { q: "국가 목록을 쓸까요, 도시 디렉터리를 쓸까요?", a: "이 국가 목록으로 한 나라에서 출발해 그 도시, 지역, 공항까지 내려갑니다. 도시를 이미 안다면 도시 디렉터리가 곧장 그곳으로 데려갑니다. 둘은 같은 예보로 가는 보완적 입구입니다." },
      { q: "날씨 데이터는 어디서 오나요?", a: "상태와 예보는 Open-Meteo와 MET Norway를 통해 수치 예보 모델로 계산되고 계속 갱신되므로, 모든 나라와 도시가 현재 상황을 반영합니다." },
    ],
  },
  vi: {
    metaTitle: "Thời tiết theo quốc gia trên toàn thế giới",
    metaDesc: "Duyệt thời tiết trực tiếp và dự báo 16 ngày theo quốc gia — mọi quốc gia trên thế giới, cùng các thành phố lớn, vùng và sân bay của nó.",
    heading: "Thời tiết theo quốc gia",
    faq: [
      { q: "Ở đây có dự báo cho bao nhiêu quốc gia?", a: "Mỗi quốc gia trên thế giới đều có cổng thời tiết trực tiếp riêng — tổng cộng khoảng 200 —, mỗi cổng liên kết tới các thành phố lớn, vùng và sân bay của nó, với dự báo theo giờ và 16 ngày đầy đủ." },
      { q: "Làm sao tìm thời tiết cho một quốc gia cụ thể?", a: "Tìm theo tên hoặc lọc theo châu lục ở trên, rồi mở một quốc gia để xem lưới thành phố và dự báo của nó. Từ đó, mỗi thành phố có trang riêng về thời tiết trực tiếp, chất lượng không khí và phấn hoa." },
      { q: "Nên dùng danh sách quốc gia hay danh mục thành phố?", a: "Dùng danh sách quốc gia này để bắt đầu từ một quốc gia và đi xuống các thành phố, vùng và sân bay của nó. Nếu đã biết thành phố, danh mục thành phố đưa thẳng tới đó — cả hai là lối vào bổ trợ cho cùng những dự báo." },
      { q: "Dữ liệu thời tiết đến từ đâu?", a: "Điều kiện và dự báo được tính từ các mô hình thời tiết số qua Open-Meteo và MET Norway và cập nhật liên tục, nên mỗi quốc gia và thành phố phản ánh tình hình hiện tại." },
    ],
  },
};

/** Countries-hub copy for a language, falling back to English where a language has no entry. */
export function countriesHubStrings(lang: string): CountriesHubStrings {
  return L10N[lang] ?? L10N[lang.split("-")[0]] ?? EN;
}

export const COUNTRIES_HUB_L10N = L10N;
export const COUNTRIES_HUB_EN = EN;
