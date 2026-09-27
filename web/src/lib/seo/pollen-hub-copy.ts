import type { PageLang } from "@/lib/seo/i18n-seo";
import { frInterpolate } from "./fr-liaison";

/**
 * ── Prosa fuer den /pollen HUB ─────────────────────────────────────────────────────────────
 *
 * Befund 18.09.2026: der Hub trug rund 200 Woerter und keinen einzigen Messwert. Woertlich
 * stand dort „Drei Dinge zum Pruefen: Welcher Pollen ist hoch / Heutige Risikostufe / Die
 * naechsten Tage" — und keines dieser drei Dinge war auf der Seite zu sehen. Eine Seite, die
 * beschreibt, was eine ANDERE Seite zeigt.
 *
 * Zwei Sorten Text stehen hier, und nur diese zwei:
 *  1. Die Satzbausteine fuer die LIVE-Zeile am Besucherort (hub-place-block.ts setzt sie
 *     zusammen). Fliesstext, weil ein Pruefer Saetze liest und ein Snippet Saetze zitiert —
 *     Kacheln allein sind fuer beide unsichtbar.
 *  2. Der SAISONKALENDER: der einzige Absatz der Seite, der ohne Messung auskommt und
 *     trotzdem etwas sagt, das nirgends sonst auf der Website steht.
 *
 * Alles andere ist schon uebersetzt und wird wiederverwendet: die Allergennamen und
 * Risikostufen (ps „pollen.type.*" / „pollen.risk.*"), die Ampel- und Kachelbeschriftungen
 * (pp), „4-Tage-Ausblick"/„Weltweit" (pollenUi). Der Kalender nennt deshalb genau die SECHS
 * Allergene, die diese Seiten messen — kein siebtes, fuer das es keine Namenszeile gaebe.
 */

export const POLLEN_HUB_COPY_EN: Record<string, string> = {
  sentActive: "In {city}, {active} of {total} tracked allergens are in the air today.",
  sentWorst: "The strongest load comes from {type} ({value} pollen/m³, level {level}).",
  sentWorstNone: "None of them is above the low threshold right now.",
  sentRain: "From {t} rain washes pollen out of the air.",
  sentPeak: "The heaviest hours are {range}.",
  sentOutlook: "From {from} to {to} the forecast stays at level {level} for {type}.",
  nowTitle: "Pollen right now where you are",
  allValues: "All pollen values for {city}",
  seasonTitle: "Pollen season calendar",
  seasonLead:
    "Every allergen has its own weeks in the year. The months below are the European average for the six allergens these pages measure — northern Europe runs two to three weeks behind the Mediterranean, and every 200 metres of altitude adds roughly another week.",
  seasonNote:
    "The dates move with the year: a mild February pulls alder and birch forward by a fortnight, a cold spring holds the grasses back. That is why the calendar is the frame and the live forecast on each city page is the answer for today.",
};

export const POLLEN_HUB_COPY: Partial<Record<PageLang, Record<string, string>>> = {
  de: {
    sentActive: "In {city}: heute {active} von {total} erfassten Allergenen in der Luft.",
    sentWorst: "Die stärkste Belastung geht von {type} aus ({value} Pollen/m³, Stufe {level}).",
    sentWorstNone: "Keines davon liegt derzeit über der Schwelle zur geringen Belastung.",
    sentRain: "Ab {t} wäscht Regen die Pollen aus der Luft.",
    sentPeak: "Am stärksten belastet sind die Stunden {range}.",
    sentOutlook: "Von {from} bis {to} bleibt die Vorhersage bei {type} auf Stufe {level}.",
    nowTitle: "Pollenflug an deinem Standort",
    allValues: "Alle Pollenwerte für {city}",
    seasonTitle: "Saisonkalender Pollenflug",
    seasonLead:
      "Jedes Allergen hat seine eigenen Wochen im Jahr. Die Monate unten sind der europäische Mittelwert für die sechs Allergene, die diese Seiten messen – Nordeuropa liegt zwei bis drei Wochen hinter dem Mittelmeerraum, und je 200 Höhenmeter kommt rund eine weitere Woche dazu.",
    seasonNote:
      "Die Termine wandern mit dem Jahr: ein milder Februar zieht Erle und Birke um zwei Wochen vor, ein kaltes Frühjahr hält die Gräser zurück. Deshalb ist der Kalender der Rahmen und die Live-Vorhersage auf der jeweiligen Stadtseite die Antwort für heute.",
  },
  es: {
    sentActive: "En {city} hay hoy {active} de {total} alérgenos registrados en el aire.",
    sentWorst: "La mayor carga — {type}: {value} granos/m³, nivel {level}.",
    sentWorstNone: "Ninguno supera ahora mismo el umbral de carga baja.",
    sentRain: "A partir de las {t} la lluvia limpia el aire de polen.",
    sentPeak: "Las horas de mayor carga son {range}.",
    sentOutlook: "De {from} a {to} la previsión se mantiene en nivel {level} para {type}.",
    nowTitle: "El polen ahora mismo donde estás",
    allValues: "Todos los valores de polen de {city}",
    seasonTitle: "Calendario de la temporada de polen",
    seasonLead:
      "Cada alérgeno tiene sus semanas del año. Los meses que siguen son la media europea de los seis alérgenos que miden estas páginas: el norte de Europa va dos o tres semanas por detrás del Mediterráneo y cada 200 metros de altitud añade otra semana aproximadamente.",
    seasonNote:
      "Las fechas se mueven con el año: un febrero suave adelanta quince días al aliso y al abedul, y una primavera fría retrasa las gramíneas. Por eso el calendario es el marco y la previsión en directo de cada ciudad es la respuesta para hoy.",
  },
  fr: {
    sentActive: "À {city} : {active} des {total} allergènes suivis dans l'air aujourd'hui.",
    sentWorst: "La charge la plus forte vient du pollen de {type} ({value} grains/m³, niveau {level}).",
    sentWorstNone: "Aucun ne dépasse actuellement le seuil de charge faible.",
    sentRain: "À partir de {t}, la pluie lessive le pollen présent dans l'air.",
    sentPeak: "Les heures les plus chargées sont {range}.",
    sentOutlook: "De {from} à {to}, la prévision reste au niveau {level} pour {type}.",
    nowTitle: "Le pollen en ce moment là où vous êtes",
    allValues: "Toutes les valeurs de pollen pour {city}",
    seasonTitle: "Calendrier de la saison pollinique",
    seasonLead:
      "Chaque allergène a ses semaines dans l'année. Les mois ci-dessous sont la moyenne européenne pour les six allergènes que mesurent ces pages : le nord de l'Europe accuse deux à trois semaines de retard sur la Méditerranée, et tous les 200 mètres d'altitude ajoutent environ une semaine.",
    seasonNote:
      "Les dates bougent avec l'année : un février doux avance l'aulne et le bouleau de quinze jours, un printemps froid retient les graminées. Le calendrier donne le cadre ; la prévision en direct de chaque ville donne la réponse du jour.",
  },
  it: {
    sentActive: "Allergeni monitorati presenti oggi nell'aria a {city}: {active} su {total}.",
    sentWorst: "Il carico maggiore — {type}: {value} granuli/m³, livello {level}.",
    sentWorstNone: "Nessuno di essi supera al momento la soglia di carico basso.",
    sentRain: "Dalle {t} la pioggia ripulisce l'aria dai pollini.",
    sentPeak: "Le ore più cariche sono {range}.",
    sentOutlook: "Da {from} a {to} la previsione resta al livello {level} per {type}.",
    nowTitle: "I pollini adesso, dove sei tu",
    allValues: "Tutti i valori dei pollini per {city}",
    seasonTitle: "Calendario della stagione pollinica",
    seasonLead:
      "Ogni allergene ha le sue settimane nell'anno. I mesi qui sotto sono la media europea per i sei allergeni che queste pagine misurano: il nord Europa è due o tre settimane indietro rispetto al Mediterraneo e ogni 200 metri di quota aggiungono all'incirca un'altra settimana.",
    seasonNote:
      "Le date si spostano con l'annata: un febbraio mite anticipa ontano e betulla di due settimane, una primavera fredda trattiene le graminacee. Per questo il calendario è la cornice e la previsione in tempo reale di ogni città è la risposta per oggi.",
  },
  pt: {
    sentActive: "{city}: há hoje no ar {active} de {total} alergénios monitorizados.",
    sentWorst: "A maior carga — {type}: {value} grãos/m³, nível {level}.",
    sentWorstNone: "Nenhum deles está acima do limiar de carga baixa neste momento.",
    sentRain: "A partir das {t} a chuva lava o pólen do ar.",
    sentPeak: "As horas de maior carga são {range}.",
    sentOutlook: "De {from} a {to} a previsão mantém-se no nível {level} para {type}.",
    nowTitle: "O pólen agora na sua zona",
    allValues: "Todos os valores de pólen de {city}",
    seasonTitle: "Calendário da época polínica",
    seasonLead:
      "Cada alergénio tem as suas semanas no ano. Os meses abaixo são a média europeia dos seis alergénios que estas páginas medem: o norte da Europa está duas a três semanas atrasado em relação ao Mediterrâneo e cada 200 metros de altitude acrescentam cerca de mais uma semana.",
    seasonNote:
      "As datas deslocam-se com o ano: um fevereiro ameno adianta o amieiro e a bétula em quinze dias, uma primavera fria atrasa as gramíneas. Por isso o calendário é o enquadramento e a previsão em direto de cada cidade é a resposta para hoje.",
  },
  nl: {
    sentActive: "In {city}: vandaag {active} van de {total} gevolgde allergenen in de lucht.",
    sentWorst: "De zwaarste belasting komt van {type} ({value} korrels/m³, niveau {level}).",
    sentWorstNone: "Geen daarvan ligt op dit moment boven de drempel voor lichte belasting.",
    sentRain: "Vanaf {t} wast regen de pollen uit de lucht.",
    sentPeak: "De zwaarste uren zijn {range}.",
    sentOutlook: "Van {from} tot {to} blijft de verwachting voor {type} op niveau {level}.",
    nowTitle: "Pollen op dit moment waar jij bent",
    allValues: "Alle pollenwaarden voor {city}",
    seasonTitle: "Seizoenskalender pollen",
    seasonLead:
      "Elk allergeen heeft zijn eigen weken in het jaar. De maanden hieronder zijn het Europese gemiddelde voor de zes allergenen die deze pagina's meten – Noord-Europa loopt twee tot drie weken achter op het Middellandse Zeegebied, en elke 200 hoogtemeter voegt ongeveer een week toe.",
    seasonNote:
      "De datums schuiven met het jaar mee: een zachte februari haalt els en berk twee weken naar voren, een koud voorjaar houdt de grassen tegen. Daarom is de kalender het kader en is de live verwachting op elke stadspagina het antwoord voor vandaag.",
  },
  pl: {
    sentActive: "{city}: dziś w powietrzu {active} z {total} monitorowanych alergenów.",
    sentWorst: "Największe stężenie – {type}: {value} ziaren/m³, poziom {level}.",
    sentWorstNone: "Żaden z nich nie przekracza obecnie progu niskiego stężenia.",
    sentRain: "Od {t} deszcz wypłukuje pyłki z powietrza.",
    sentPeak: "Najbardziej obciążone godziny to {range}.",
    sentOutlook: "Od {from} do {to} prognoza dla {type} pozostaje na poziomie {level}.",
    nowTitle: "Pyłki właśnie teraz tam, gdzie jesteś",
    allValues: "Wszystkie wartości pyłków dla {city}",
    seasonTitle: "Kalendarz sezonu pylenia",
    seasonLead:
      "Każdy alergen ma swoje tygodnie w roku. Poniższe miesiące to europejska średnia dla sześciu alergenów mierzonych na tych stronach – Europa Północna jest opóźniona o dwa–trzy tygodnie względem basenu Morza Śródziemnego, a każde 200 metrów wysokości dokłada mniej więcej kolejny tydzień.",
    seasonNote:
      "Terminy przesuwają się wraz z rokiem: łagodny luty przyspiesza olchę i brzozę o dwa tygodnie, zimna wiosna opóźnia pylenie traw. Dlatego kalendarz jest ramą, a odpowiedzią na dziś jest prognoza na stronie konkretnego miasta.",
  },
  ru: {
    sentActive: "В городе {city} сегодня в воздухе {active} из {total} отслеживаемых аллергенов.",
    sentWorst: "Наибольшая нагрузка – {type}: {value} зёрен/м³, уровень {level}.",
    sentWorstNone: "Ни один из них сейчас не превышает порога низкой нагрузки.",
    sentRain: "С {t} дождь вымывает пыльцу из воздуха.",
    sentPeak: "Самые тяжёлые часы — {range}.",
    sentOutlook: "С {from} по {to} прогноз для аллергена «{type}» остаётся на уровне {level}.",
    nowTitle: "Пыльца прямо сейчас там, где вы находитесь",
    allValues: "Все значения пыльцы для города {city}",
    seasonTitle: "Календарь сезона пыления",
    seasonLead:
      "У каждого аллергена свои недели в году. Месяцы ниже — среднее по Европе для шести аллергенов, которые измеряют эти страницы: север Европы отстаёт от Средиземноморья на две-три недели, а каждые 200 метров высоты добавляют примерно ещё неделю.",
    seasonNote:
      "Даты смещаются вместе с погодой года: мягкий февраль сдвигает ольху и берёзу на две недели вперёд, холодная весна задерживает травы. Поэтому календарь — это рамка, а ответ на сегодня даёт живой прогноз на странице конкретного города.",
  },
  uk: {
    sentActive: "У місті {city} сьогодні в повітрі {active} з {total} відстежуваних алергенів.",
    sentWorst: "Найбільше навантаження – {type}: {value} зерен/м³, рівень {level}.",
    sentWorstNone: "Жоден із них зараз не перевищує порога низького навантаження.",
    sentRain: "З {t} дощ вимиває пилок із повітря.",
    sentPeak: "Найважчі години — {range}.",
    sentOutlook: "Від {from} до {to} прогноз ({type}) лишається на рівні {level}.",
    nowTitle: "Пилок просто зараз там, де ви є",
    allValues: "Усі значення пилку для міста {city}",
    seasonTitle: "Календар сезону пилкування",
    seasonLead:
      "У кожного алергену свої тижні в році. Місяці нижче — середнє по Європі для шести алергенів, які вимірюють ці сторінки: північ Європи відстає від Середземномор'я на два-три тижні, а кожні 200 метрів висоти додають приблизно ще тиждень.",
    seasonNote:
      "Дати зсуваються залежно від погоди конкретного року: м'який лютий зсуває вільху й березу на два тижні вперед, холодна весна затримує трави. Тому календар — це рамка, а відповідь на сьогодні дає актуальний прогноз на сторінці конкретного міста.",
  },
  ro: {
    sentActive: "{city}: astăzi {active} din {total} alergeni monitorizați în aer.",
    sentWorst: "Cea mai mare încărcătură vine de la {type} ({value} grăunțe/m³, nivel {level}).",
    sentWorstNone: "Niciunul dintre ei nu depășește acum pragul de încărcătură scăzută.",
    sentRain: "De la {t} ploaia spală polenul din aer.",
    sentPeak: "Cele mai încărcate ore sunt {range}.",
    sentOutlook: "De la {from} până la {to} prognoza pentru {type} rămâne la nivelul {level}.",
    nowTitle: "Polenul chiar acum, acolo unde ești",
    allValues: "Toate valorile de polen pentru {city}",
    seasonTitle: "Calendarul sezonului polinic",
    seasonLead:
      "Fiecare alergen are săptămânile lui din an. Lunile de mai jos sunt media europeană pentru cei șase alergeni pe care îi măsoară aceste pagini — nordul Europei rămâne cu două-trei săptămâni în urma Mediteranei, iar fiecare 200 de metri altitudine mai adaugă aproximativ o săptămână.",
    seasonNote:
      "Datele calendaristice se deplasează de la an la an: un februarie blând aduce arinul și mesteacănul cu două săptămâni mai devreme, o primăvară rece ține gramineele pe loc. De aceea calendarul este cadrul, iar prognoza live de pe pagina fiecărui oraș este răspunsul pentru azi.",
  },
  el: {
    sentActive: "{city}: σήμερα στον αέρα {active} από τα {total} καταγραφόμενα αλλεργιογόνα.",
    sentWorst: "Το μεγαλύτερο φορτίο – {type}: {value} κόκκοι/m³, επίπεδο {level}.",
    sentWorstNone: "Κανένα τους δεν ξεπερνά αυτή τη στιγμή το όριο του χαμηλού φορτίου.",
    sentRain: "Από τις {t} η βροχή ξεπλένει τη γύρη από τον αέρα.",
    sentPeak: "Οι πιο επιβαρυμένες ώρες είναι {range}.",
    sentOutlook: "Από {from} έως {to} η πρόγνωση για {type} παραμένει στο επίπεδο {level}.",
    nowTitle: "Η γύρη αυτή τη στιγμή εκεί που βρίσκεστε",
    allValues: "Όλες οι τιμές γύρης για την πόλη {city}",
    seasonTitle: "Ημερολόγιο περιόδου γύρης",
    seasonLead:
      "Κάθε αλλεργιογόνο έχει τις δικές του εβδομάδες μέσα στη χρονιά. Οι μήνες παρακάτω είναι ο ευρωπαϊκός μέσος όρος για τα έξι αλλεργιογόνα που μετρούν αυτές οι σελίδες: η βόρεια Ευρώπη καθυστερεί δύο με τρεις εβδομάδες σε σχέση με τη Μεσόγειο και κάθε 200 μέτρα υψομέτρου προσθέτουν περίπου άλλη μία εβδομάδα.",
    seasonNote:
      "Οι ημερομηνίες μετακινούνται με τη χρονιά: ένας ήπιος Φεβρουάριος φέρνει σκλήθρα και σημύδα δύο εβδομάδες νωρίτερα, μια κρύα άνοιξη κρατά πίσω τα αγρωστώδη. Γι' αυτό το ημερολόγιο είναι το πλαίσιο και η ζωντανή πρόγνωση κάθε πόλης η απάντηση για σήμερα.",
  },
  sk: {
    sentActive: "{city}: dnes vo vzduchu {active} z {total} sledovaných alergénov.",
    sentWorst: "Najväčšia záťaž – {type}: {value} zŕn/m³, stupeň {level}.",
    sentWorstNone: "Ani jeden z nich teraz neprekračuje prah nízkej záťaže.",
    sentRain: "Od {t} dážď vymýva peľ zo vzduchu.",
    sentPeak: "Najzaťaženejšie hodiny sú {range}.",
    sentOutlook: "Od {from} do {to} zostáva predpoveď pre {type} na stupni {level}.",
    nowTitle: "Peľ práve teraz tam, kde ste",
    allValues: "Všetky peľové hodnoty pre {city}",
    seasonTitle: "Kalendár peľovej sezóny",
    seasonLead:
      "Každý alergén má v roku svoje týždne. Mesiace nižšie sú európsky priemer pre šesť alergénov, ktoré tieto stránky merajú – severná Európa je dva až tri týždne za Stredomorím a každých 200 výškových metrov pridá zhruba ďalší týždeň.",
    seasonNote:
      "Termíny sa každý rok posúvajú: mierny február predsunie jelšu a brezu o dva týždne, studená jar zadrží trávy. Kalendár je preto len orientačný rámec – pre dnešok platí aktuálna predpoveď na stránke konkrétneho mesta.",
  },
  sv: {
    sentActive: "I {city} finns i dag {active} av {total} bevakade allergener i luften.",
    sentWorst: "Den tyngsta belastningen kommer från {type} ({value} korn/m³, nivå {level}).",
    sentWorstNone: "Ingen av dem ligger just nu över tröskeln för låg belastning.",
    sentRain: "Från {t} tvättar regnet pollenet ur luften.",
    sentPeak: "De tyngsta timmarna är {range}.",
    sentOutlook: "Från {from} till {to} ligger prognosen för {type} kvar på nivå {level}.",
    nowTitle: "Pollen just nu där du är",
    allValues: "Alla pollenvärden för {city}",
    seasonTitle: "Säsongskalender för pollen",
    seasonLead:
      "Varje allergen har sina egna veckor på året. Månaderna nedan är det europeiska genomsnittet för de sex allergener som de här sidorna mäter – norra Europa ligger två till tre veckor efter Medelhavet, och var 200:e höjdmeter lägger till ungefär ytterligare en vecka.",
    seasonNote:
      "Datumen flyttar sig med året: en mild februari tidigarelägger al och björk med fjorton dagar, en kall vår håller tillbaka gräsen. Därför är kalendern ramen och den aktuella prognosen på varje stadssida svaret för i dag.",
  },
  fi: {
    sentActive: "Paikkakunnalla {city} ilmassa on tänään {active} / {total} seuratusta allergeenista.",
    sentWorst: "Suurin kuormitus tulee allergeenista {type} ({value} hiukkasta/m³, taso {level}).",
    sentWorstNone: "Yksikään niistä ei ylitä juuri nyt matalan kuormituksen rajaa.",
    sentRain: "Kello {t} sade alkaa huuhtoa siitepölyn ilmasta.",
    sentPeak: "Raskaimmat tunnit ovat {range}.",
    sentOutlook: "Välillä {from}–{to} ennuste pysyy allergeenin {type} osalta tasolla {level}.",
    nowTitle: "Siitepöly juuri nyt siellä, missä olet",
    allValues: "Kaikki siitepölyarvot paikkakunnalle {city}",
    seasonTitle: "Siitepölykauden kalenteri",
    seasonLead:
      "Jokaisella allergeenilla on omat viikkonsa vuodessa. Alla olevat kuukaudet ovat eurooppalainen keskiarvo niille kuudelle allergeenille, joita nämä sivut mittaavat: Pohjois-Eurooppa on kaksi–kolme viikkoa Välimerta jäljessä, ja jokainen 200 korkeusmetriä lisää noin viikon.",
    seasonNote:
      "Ajankohdat liikkuvat vuoden mukana: leuto helmikuu aikaistaa leppää ja koivua kahdella viikolla, kylmä kevät pidättelee heiniä. Siksi kalenteri on kehys ja kunkin kaupunkisivun reaaliaikainen ennuste on vastaus tälle päivälle.",
  },
  nb: {
    sentActive: "I {city} er {active} av {total} overvåkede allergener i lufta i dag.",
    sentWorst: "Den tyngste belastningen kommer fra {type} ({value} korn/m³, nivå {level}).",
    sentWorstNone: "Ingen av dem ligger akkurat nå over terskelen for lav belastning.",
    sentRain: "Fra {t} vasker regnet pollenet ut av lufta.",
    sentPeak: "De tyngste timene er {range}.",
    sentOutlook: "Fra {from} til {to} holder varselet for {type} seg på nivå {level}.",
    nowTitle: "Pollen akkurat nå der du er",
    allValues: "Alle pollenverdier for {city}",
    seasonTitle: "Sesongkalender for pollen",
    seasonLead:
      "Hvert allergen har sine egne uker i året. Månedene under er det europeiske gjennomsnittet for de seks allergenene disse sidene måler – Nord-Europa ligger to til tre uker etter Middelhavet, og for hver 200 høydemeter legges det til omtrent en uke.",
    seasonNote:
      "Datoene flytter seg med året: en mild februar trekker or og bjørk fram to uker, en kald vår holder gresset tilbake. Derfor er kalenderen rammen, og sanntidsvarselet på hver byside er svaret for i dag.",
  },
  bg: {
    sentActive: "В град {city} днес във въздуха има {active} от общо {total} проследявани алергена.",
    sentWorst: "Най-голямото натоварване идва от {type} ({value} зърна/m³, ниво {level}).",
    sentWorstNone: "Нито един от тях в момента не надхвърля прага на ниско натоварване.",
    sentRain: "От {t} дъждът отмива полена от въздуха.",
    sentPeak: "Най-натоварените часове са {range}.",
    sentOutlook: "От {from} до {to} прогнозата за {type} остава на ниво {level}.",
    nowTitle: "Полен точно сега там, където сте",
    allValues: "Всички стойности на полена за {city}",
    seasonTitle: "Календар на сезона на прашене",
    seasonLead:
      "Всеки алерген има своите седмици в годината. Месеците по-долу са европейската средна стойност за шестте алергена, които тези страници измерват – Северна Европа изостава с две до три седмици от Средиземноморието, а на всеки 200 метра надморска височина се добавя още около седмица.",
    seasonNote:
      "Датите се местят с годината: мек февруари изтегля елшата и брезата с две седмици напред, студена пролет задържа тревите. Затова календарът е рамката, а отговорът за днес е актуалната прогноза на страницата на съответния град.",
  },
  hr: {
    sentActive: "{city}: danas u zraku {active} od {total} praćenih alergena.",
    sentWorst: "Najveće opterećenje – {type}: {value} zrnaca/m³, razina: {level}.",
    sentWorstNone: "Nijedan od njih trenutačno ne prelazi prag niskog opterećenja.",
    sentRain: "Od {t} kiša ispire pelud iz zraka.",
    sentPeak: "Najveće je opterećenje u razdoblju {range}.",
    sentOutlook: "Prognoza od {from} do {to} – {type}, razina: {level}.",
    nowTitle: "Pelud upravo sada na vašoj lokaciji",
    allValues: "Sve vrijednosti peluda za grad {city}",
    seasonTitle: "Kalendar peludne sezone",
    seasonLead:
      "Svaki alergen ima svoje tjedne u godini. Mjeseci u nastavku europski su prosjek za šest alergena koje ove stranice mjere – sjeverna Europa kasni dva do tri tjedna za Sredozemljem, a svakih 200 metara nadmorske visine dodaje otprilike još tjedan.",
    seasonNote:
      "Datumi se mijenjaju iz godine u godinu: blaga veljača pomakne cvatnju johe i breze dva tjedna ranije, a hladno proljeće odgodi cvatnju trava. Zato je kalendar okvir, a odgovor za danas daje prognoza uživo na stranici pojedinog grada.",
  },
  lv: {
    sentActive: "Vietā {city} šodien gaisā ir {active} no {total} novērotajiem alergēniem.",
    sentWorst: "Lielāko slodzi rada {type} ({value} graudi/m³, līmenis {level}).",
    sentWorstNone: "Neviens no tiem pašlaik nepārsniedz zemas slodzes slieksni.",
    sentRain: "No {t} lietus izskalo ziedputekšņus no gaisa.",
    sentPeak: "Vislielākā slodze ir laikā {range}.",
    sentOutlook: "No {from} līdz {to} prognoze alergēnam {type} paliek {level} līmenī.",
    nowTitle: "Ziedputekšņi tieši tagad tur, kur esi",
    allValues: "Visas ziedputekšņu vērtības vietai {city}",
    seasonTitle: "Ziedputekšņu sezonas kalendārs",
    seasonLead:
      "Katram alergēnam gadā ir savas nedēļas. Zemāk norādītie mēneši ir Eiropas vidējais rādītājs sešiem alergēniem, ko šīs lapas mēra: Ziemeļeiropa atpaliek no Vidusjūras reģiona par divām trim nedēļām, un ik 200 augstuma metri pievieno vēl aptuveni nedēļu.",
    seasonNote:
      "Datumi pārvietojas līdzi gadam: silts februāris alksni un bērzu pavirza par divām nedēļām uz priekšu, auksts pavasaris aiztur graudzāles. Tāpēc kalendārs ir ietvars, bet atbilde šodienai ir katras pilsētas lapas tiešā prognoze.",
  },
  et: {
    sentActive: "Kohas {city} on täna õhus {active} {total}-st jälgitavast allergeenist.",
    sentWorst: "Suurima koormuse annab {type} ({value} tera/m³, tase {level}).",
    sentWorstNone: "Ükski neist ei ületa praegu madala koormuse läve.",
    sentRain: "Alates kellaajast {t} peseb vihm õietolmu õhust välja.",
    sentPeak: "Kõige koormatumad tunnid on {range}.",
    sentOutlook: "Ajavahemikus {from}–{to} püsib prognoos allergeenile {type} tasemel {level}.",
    nowTitle: "Õietolm just praegu seal, kus sa oled",
    allValues: "Kõik õietolmu näidud asukohas {city}",
    seasonTitle: "Õietolmuhooaja kalender",
    seasonLead:
      "Igal allergeenil on aastas omad nädalad. Allolevad kuud on Euroopa keskmine kuue allergeeni kohta, mida need lehed mõõdavad: Põhja-Euroopa on Vahemere piirkonnast kaks kuni kolm nädalat maas ja iga 200 kõrgusmeetrit lisab umbes veel nädala.",
    seasonNote:
      "Kuupäevad liiguvad aastaga kaasa: pehme veebruar toob lepa ja kase kaks nädalat ettepoole, külm kevad hoiab kõrrelisi tagasi. Seepärast on kalender raamistik ja tänase vastuse annab iga linnalehe reaalajas prognoos.",
  },
  ca: {
    sentActive: "A {city} hi ha avui {active} de {total} al·lèrgens registrats a l'aire.",
    sentWorst: "La càrrega més forta — {type}: {value} grans/m³, nivell {level}.",
    sentWorstNone: "Cap d'ells no supera ara mateix el llindar de càrrega baixa.",
    sentRain: "A partir de les {t}, la pluja arrossega el pol·len de l'aire.",
    sentPeak: "Les hores de més càrrega són {range}.",
    sentOutlook: "De {from} a {to} la previsió es manté al nivell {level} per a {type}.",
    nowTitle: "El pol·len ara mateix on ets",
    allValues: "{city}: tots els valors de pol·len",
    seasonTitle: "Calendari de la temporada de pol·len",
    seasonLead:
      "Cada al·lergen té les seves setmanes de l'any. Els mesos següents són la mitjana europea dels sis al·lèrgens que mesuren aquestes pàgines: el nord d'Europa va dues o tres setmanes per darrere del Mediterrani i cada 200 metres d'altitud hi afegeix aproximadament una setmana.",
    seasonNote:
      "Les dates es mouen amb l'any: un febrer suau avança el vern i el bedoll quinze dies, i una primavera freda reté les gramínies. Per això el calendari és el marc i la previsió en directe de cada ciutat és la resposta d'avui.",
  },
  is: {
    sentActive: "{city}: í dag {active} af {total} vöktuðum ofnæmisvöldum í loftinu.",
    sentWorst: "Mesta álagið – {type}: {value} korn/m³, stig {level}.",
    sentWorstNone: "Enginn þeirra fer sem stendur yfir mörk lítils álags.",
    sentRain: "Frá {t} skolar rigningin frjókornunum úr loftinu.",
    sentPeak: "Þyngstu stundirnar eru {range}.",
    sentOutlook: "Frá {from} til {to} helst spáin fyrir {type} á stigi {level}.",
    nowTitle: "Frjókorn núna þar sem þú ert",
    allValues: "Öll frjókornagildi fyrir {city}",
    seasonTitle: "Árstíðadagatal frjókorna",
    seasonLead:
      "Hver ofnæmisvaldur á sínar vikur í árinu. Mánuðirnir hér að neðan eru evrópskt meðaltal fyrir þá sex ofnæmisvalda sem þessar síður mæla – Norður-Evrópa er tveimur til þremur vikum á eftir Miðjarðarhafinu og hverjir 200 hæðarmetrar bæta við um það bil einni viku.",
    seasonNote:
      "Dagsetningarnar færast með árinu: mildur febrúar flýtir elri og birki um hálfan mánuð, kalt vor heldur grösunum aftur. Þess vegna er dagatalið ramminn og rauntímaspáin á síðu hverrar borgar svarið fyrir daginn í dag.",
  },
  tr: {
    sentActive: "{city} şehrinde bugün izlediğimiz {total} alerjenden {active} tanesi havada.",
    sentWorst: "En yüksek yükü {type} oluşturuyor ({value} tane/m³, düzey {level}).",
    sentWorstNone: "Şu anda hiçbiri düşük yük eşiğinin üzerinde değil.",
    sentRain: "Saat {t} itibarıyla yağmur poleni havadan yıkar.",
    sentPeak: "En yoğun saatler {range}.",
    sentOutlook: "{from} ile {to} arasında {type} için tahmin {level} düzeyinde kalıyor.",
    nowTitle: "Bulunduğunuz yerde polen şu anda",
    allValues: "{city} için tüm polen değerleri",
    seasonTitle: "Polen sezonu takvimi",
    seasonLead:
      "Her alerjenin yılda kendi haftaları vardır. Aşağıdaki aylar, bu sayfaların ölçtüğü altı alerjen için Avrupa ortalamasıdır: Kuzey Avrupa, Akdeniz'in iki ila üç hafta gerisindedir ve her 200 metre rakım yaklaşık bir hafta daha ekler.",
    seasonNote:
      "Tarihler yıla göre kayar: ılık bir şubat kızılağaç ile huşu iki hafta öne çeker, soğuk bir ilkbahar çayır otlarını geciktirir. Bu yüzden takvim yalnızca genel bir çerçevedir; bugünün yanıtı ilgili şehir sayfasındaki canlı tahmindir.",
  },
  ar: {
    sentActive: "في {city} يوجد اليوم في الهواء {active} من {total} من المواد المسببة للحساسية التي نرصدها.",
    sentWorst: "أكبر حِمل يأتي من {type} ({value} حبة/م³، المستوى {level}).",
    sentWorstNone: "لا يتجاوز أي منها الآن عتبة الحِمل المنخفض.",
    sentRain: "ابتداءً من الساعة {t} يغسل المطر حبوب اللقاح من الهواء.",
    sentPeak: "أشد الساعات حِملًا هي {range}.",
    sentOutlook: "من {from} إلى {to} تبقى التوقعات عند المستوى {level} بالنسبة إلى {type}.",
    nowTitle: "حبوب اللقاح الآن حيث أنت",
    allValues: "كل قيم حبوب اللقاح في {city}",
    seasonTitle: "روزنامة موسم حبوب اللقاح",
    seasonLead:
      "لكل مادة مسببة للحساسية أسابيعها من السنة. الأشهر أدناه هي المتوسط الأوروبي للمواد الست التي تقيسها هذه الصفحات: شمال أوروبا يتأخر عن حوض المتوسط بأسبوعين إلى ثلاثة، وكل 200 متر ارتفاع يضيف نحو أسبوع آخر.",
    seasonNote:
      "تتحرك المواعيد مع طقس السنة: فبراير الدافئ يقدّم الأَلْنَس والبتولا أسبوعين، والربيع البارد يؤخر النجيليات. لذلك فالروزنامة إطارٌ، أما جواب اليوم فهو التوقع المباشر في صفحة المدينة نفسها.",
  },
  cs: {
    sentActive: "{city}: dnes ve vzduchu {active} z {total} sledovaných alergenů.",
    sentWorst: "Největší zátěž – {type}: {value} zrn/m³, stupeň {level}.",
    sentWorstNone: "Ani jeden z nich teď nepřekračuje práh nízké zátěže.",
    sentRain: "Od {t} déšť vymývá pyl ze vzduchu.",
    sentPeak: "Nejzatíženější hodiny jsou {range}.",
    sentOutlook: "Od {from} do {to} zůstává předpověď pro {type} na stupni {level}.",
    nowTitle: "Pyl právě teď tam, kde jste",
    allValues: "Všechny hodnoty pylu pro město {city}",
    seasonTitle: "Kalendář pylové sezony",
    seasonLead:
      "Každý alergen má v roce své týdny. Měsíce níže jsou evropský průměr pro šest alergenů, které tyto stránky měří – severní Evropa je dva až tři týdny za Středomořím a každých 200 výškových metrů přidá zhruba další týden.",
    seasonNote:
      "Termíny se posouvají rok od roku: mírný únor předsune olši a břízu o dva týdny, studené jaro zadrží trávy. Proto je kalendář rámec a odpovědí na dnešek je živá předpověď na stránce konkrétního města.",
  },
  hu: {
    sentActive: "{city} térségében ma {active} van a levegőben a {total} figyelt allergén közül.",
    sentWorst: "A legnagyobb terhelést a(z) {type} adja ({value} szem/m³, {level} szint).",
    sentWorstNone: "Egyik sem lépi át jelenleg az alacsony terhelés küszöbét.",
    sentRain: "{t} után az eső kimossa a pollent a levegőből.",
    sentPeak: "A legterheltebb órák: {range}.",
    sentOutlook: "{from} és {to} között az előrejelzés a(z) {type} esetében {level} szinten marad.",
    nowTitle: "Pollen éppen most ott, ahol vagy",
    allValues: "{city} összes pollenértéke",
    seasonTitle: "Pollenszezon-naptár",
    seasonLead:
      "Minden allergénnek megvannak a maga hetei az évben. Az alábbi hónapok az európai átlagot mutatják arra a hat allergénre, amelyet ezek az oldalak mérnek: Észak-Európa két-három héttel a mediterrán térség mögött jár, és minden 200 méter tengerszint feletti magasság nagyjából egy további hetet tesz hozzá.",
    seasonNote:
      "A dátumok az évvel együtt mozognak: az enyhe február két héttel előrehozza az égert és a nyírt, a hideg tavasz visszatartja a füveket. Ezért a naptár a keret, a mai napra pedig az adott város oldalán futó élő előrejelzés a válasz.",
  },
  da: {
    sentActive: "I {city} er {active} af {total} overvågede allergener i luften i dag.",
    sentWorst: "Den største belastning kommer fra {type} ({value} korn/m³, niveau {level}).",
    sentWorstNone: "Ingen af dem ligger lige nu over tærsklen for lav belastning.",
    sentRain: "Fra {t} vasker regnen pollenet ud af luften.",
    sentPeak: "De værste timer er {range}.",
    sentOutlook: "Fra {from} til {to} bliver prognosen for {type} liggende på niveau {level}.",
    nowTitle: "Pollen lige nu der, hvor du er",
    allValues: "Alle pollenværdier for {city}",
    seasonTitle: "Sæsonkalender for pollen",
    seasonLead:
      "Hvert allergen har sine egne uger på året. Månederne nedenfor er det europæiske gennemsnit for de seks allergener, disse sider måler – Nordeuropa ligger to til tre uger efter Middelhavet, og for hver 200 højdemeter lægges der cirka en uge til.",
    seasonNote:
      "Datoerne flytter sig fra år til år: en mild februar rykker el og birk fjorten dage frem, et koldt forår holder græsserne tilbage. Derfor er kalenderen rammen, og den aktuelle prognose på den enkelte byside er svaret for i dag.",
  },
  sl: {
    sentActive: "{city}: danes v zraku {active} od {total} spremljanih alergenov.",
    sentWorst: "Največja obremenitev – {type}: {value} zrn/m³, stopnja: {level}.",
    sentWorstNone: "Nobeden od njih trenutno ne presega praga nizke obremenitve.",
    sentRain: "Od {t} dež spere cvetni prah iz zraka.",
    sentPeak: "Najbolj obremenjene ure so {range}.",
    sentOutlook: "Od {from} do {to} napoved za {type} ostaja na stopnji {level}.",
    nowTitle: "Cvetni prah prav zdaj tam, kjer si",
    allValues: "Vse vrednosti cvetnega prahu za {city}",
    seasonTitle: "Koledar sezone cvetnega prahu",
    seasonLead:
      "Vsak alergen ima v letu svoje tedne. Spodnji meseci so evropsko povprečje za šest alergenov, ki jih merijo te strani – severna Evropa za Sredozemljem zaostaja dva do tri tedne, vsakih 200 višinskih metrov pa doda približno še teden.",
    seasonNote:
      "Datumi se premikajo iz leta v leto: mil februar jelšo in brezo premakne za dva tedna naprej, hladna pomlad zadrži trave. Zato je koledar okvir, odgovor za danes pa je napoved v živo na strani posameznega mesta.",
  },
  lt: {
    sentActive: "Vietovėje {city} šiandien ore yra {active} iš {total} stebimų alergenų.",
    sentWorst: "Didžiausią apkrovą sukelia {type} ({value} grūdelių/m³, lygis {level}).",
    sentWorstNone: "Nė vienas iš jų šiuo metu neviršija mažos apkrovos ribos.",
    sentRain: "Nuo {t} lietus išplaus žiedadulkes iš oro.",
    sentPeak: "Labiausiai apkrautos valandos – {range}.",
    sentOutlook: "Nuo {from} iki {to} prognozė alergenui {type} lieka {level} lygio.",
    nowTitle: "Žiedadulkės dabar ten, kur esi",
    allValues: "Visos žiedadulkių reikšmės vietovei {city}",
    seasonTitle: "Žydėjimo sezono kalendorius",
    seasonLead:
      "Kiekvienas alergenas turi savo savaites metuose. Toliau pateikti mėnesiai yra Europos vidurkis šešiems alergenams, kuriuos matuoja šie puslapiai: Šiaurės Europa nuo Viduržemio jūros regiono atsilieka dviem trimis savaitėmis, o kas 200 aukščio metrų prideda maždaug dar savaitę.",
    seasonNote:
      "Datos slenka kartu su metais: švelnus vasaris alksnį ir beržą pastumia dviem savaitėmis anksčiau, šaltas pavasaris sulaiko žoles. Todėl kalendorius yra rėmas, o atsakymą šiandienai duoda konkretaus miesto puslapio tiesioginė prognozė.",
  },
  fa: {
    sentActive: "در {city} امروز {active} از {total} آلرژن پایش‌شده در هوا هستند.",
    sentWorst: "بیشترین بار از {type} می‌آید ({value} دانه در مترمکعب، سطح {level}).",
    sentWorstNone: "هیچ‌کدام از آن‌ها اکنون از آستانهٔ بار کم فراتر نمی‌رود.",
    sentRain: "از ساعت {t} باران گرده را از هوا می‌شوید.",
    sentPeak: "سنگین‌ترین ساعت‌ها {range} است.",
    sentOutlook: "از {from} تا {to} پیش‌بینی برای {type} در سطح {level} می‌ماند.",
    nowTitle: "گرده همین حالا، همان‌جا که هستی",
    allValues: "همهٔ مقادیر گرده برای {city}",
    seasonTitle: "گاه‌شمار فصل گرده",
    seasonLead:
      "هر آلرژن هفته‌های خودش را در سال دارد. ماه‌های زیر میانگین اروپایی برای شش آلرژنی است که این صفحه‌ها اندازه می‌گیرند: شمال اروپا دو تا سه هفته از مدیترانه عقب‌تر است و هر 200 متر ارتفاع حدود یک هفتهٔ دیگر به آن می‌افزاید.",
    seasonNote:
      "تاریخ‌ها با سال جابه‌جا می‌شوند: فوریهٔ ملایم توسکا و توس را دو هفته جلو می‌اندازد و بهار سرد علف‌ها را عقب می‌اندازد. به همین دلیل گاه‌شمار چارچوب است و پاسخ امروز، پیش‌بینی زندهٔ صفحهٔ همان شهر.",
  },
  ja: {
    sentActive: "{city}では本日、監視対象{total}種の花粉のうち{active}種が大気中にあります。",
    sentWorst: "最も強い負荷は{type}によるもので、{value}個/m³、レベルは{level}です。",
    sentWorstNone: "現時点ではいずれも「少ない」のしきい値を超えていません。",
    sentRain: "{t}以降は雨が花粉を洗い流します。",
    sentPeak: "最も負荷が高い時間帯は{range}です。",
    sentOutlook: "{from}から{to}まで、{type}の予報はレベル{level}のままです。",
    nowTitle: "今いる場所の花粉の状況",
    allValues: "{city}の花粉値をすべて見る",
    seasonTitle: "花粉シーズンカレンダー",
    seasonLead:
      "花粉にはそれぞれの季節があります。以下の月は、このページが計測する6種類の花粉についてのヨーロッパ平均です。北欧は地中海沿岸より2〜3週間遅れ、標高が200メートル上がるごとにさらに約1週間ずれます。",
    seasonNote:
      "時期は年ごとに動きます。暖かい2月はハンノキとカバノキを2週間早め、寒い春はイネ科を遅らせます。カレンダーは枠組みであり、今日の答えは各都市ページの実況予報です。",
  },
  zh: {
    sentActive: "{city}今天所监测的{total}种花粉中，有{active}种出现在空气中。",
    sentWorst: "负荷最高的是{type}（{value} 粒/m³，等级{level}）。",
    sentWorstNone: "目前没有一种超过“低”的阈值。",
    sentRain: "{t}起降雨会把空气中的花粉冲刷掉。",
    sentPeak: "负荷最重的时段是{range}。",
    sentOutlook: "{from}至{to}，{type}的预报维持在{level}等级。",
    nowTitle: "你所在位置此刻的花粉",
    allValues: "查看{city}的全部花粉数值",
    seasonTitle: "花粉季节日历",
    seasonLead:
      "每种花粉都有属于自己的花期。下面的月份是本站所测六种花粉的欧洲平均值：北欧比地中海沿岸晚两到三周，海拔每升高200米大约再推迟一周。",
    seasonNote:
      "日期随年份而移动：温暖的二月能把桤木和桦树提前两周，寒冷的春天则拖住草类。所以日历给的是框架，今天的答案在各城市页的实时预报里。",
  },
  ko: {
    sentActive: "{city}에서는 오늘 관측 대상 {total}종 중 {active}종의 꽃가루가 공기 중에 있습니다.",
    sentWorst: "가장 높은 농도는 {type}에서 나타나며 {value}개/m³, 등급은 {level}입니다.",
    sentWorstNone: "현재 어느 것도 ‘낮음’ 기준을 넘지 않았습니다.",
    sentRain: "{t}부터 비가 꽃가루를 씻어 냅니다.",
    sentPeak: "농도가 가장 높은 시간대는 {range}입니다.",
    sentOutlook: "{from}부터 {to}까지 {type} 예보는 {level} 등급을 유지합니다.",
    nowTitle: "지금 내 위치의 꽃가루",
    allValues: "{city}의 모든 꽃가루 수치 보기",
    seasonTitle: "꽃가루 시즌 달력",
    seasonLead:
      "꽃가루마다 한 해 중 자기만의 시기가 있습니다. 아래 달력은 이 페이지들이 측정하는 여섯 가지 꽃가루의 유럽 평균으로, 북유럽은 지중해보다 2~3주 늦고 고도가 200미터 올라갈 때마다 다시 한 주쯤 밀립니다.",
    seasonNote:
      "시기는 해마다 움직입니다. 포근한 2월은 오리나무와 자작나무를 2주 앞당기고, 추운 봄은 풀 꽃가루를 늦춥니다. 그래서 달력은 틀이고, 오늘의 답은 각 도시 페이지의 실시간 예보입니다.",
  },
  vi: {
    sentActive: "Tại {city} hôm nay có {active} trong {total} loại phấn hoa được theo dõi ở trong không khí.",
    sentWorst: "Mức cao nhất đến từ {type} ({value} hạt/m³, mức {level}).",
    sentWorstNone: "Hiện chưa loại nào vượt ngưỡng thấp.",
    sentRain: "Từ {t} mưa sẽ rửa trôi phấn hoa khỏi không khí.",
    sentPeak: "Những giờ nặng nhất là {range}.",
    sentOutlook: "Từ {from} đến {to}, dự báo cho {type} vẫn ở mức {level}.",
    nowTitle: "Phấn hoa ngay lúc này ở nơi bạn đang đứng",
    allValues: "Tất cả chỉ số phấn hoa của {city}",
    seasonTitle: "Lịch mùa phấn hoa",
    seasonLead:
      "Mỗi loại phấn hoa có những tuần riêng trong năm. Các tháng dưới đây là mức trung bình châu Âu cho sáu loại mà những trang này đo: Bắc Âu chậm hơn vùng Địa Trung Hải hai đến ba tuần, và cứ mỗi 200 mét độ cao lại lùi thêm khoảng một tuần.",
    seasonNote:
      "Thời điểm dịch chuyển theo từng năm: tháng Hai ấm làm tống quán sủi và bạch dương nở sớm hơn hai tuần, mùa xuân lạnh giữ cỏ lại. Vì vậy lịch chỉ là khung, còn câu trả lời cho hôm nay nằm ở dự báo trực tiếp trên trang của từng thành phố.",
  },
};

/** Lokalisierte Hub-Prosa mit `{platzhalter}`-Einsetzung; Englisch, wo keine Uebersetzung steht. */
export function pollenHubCopy(lang: string, key: string, vars?: Record<string, string>): string {
  let out = POLLEN_HUB_COPY[lang as PageLang]?.[key] ?? POLLEN_HUB_COPY_EN[key] ?? "";
  if (vars && lang === "fr") out = frInterpolate(out, vars);
  else if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}

/**
 * Der Saisonkalender selbst — Monatsspannen (1 = Januar) fuer genau die SECHS Allergene, die
 * diese Seiten messen. Die Namen kommen aus ps("pollen.type.*"), die Monatsnamen aus Intl:
 * der Kalender braucht deshalb in 34 Sprachen keine einzige zusaetzliche Zeichenkette.
 *
 * Die Spannen sind der europaeische Mittelwert (CAMS-Domaene). Erle/Birke sind die
 * Fruehblueher, Graeser tragen den Sommer, Beifuss und Ambrosia den Spaetsommer; Olive ist
 * mediterran und deshalb kurz und frueh.
 */
export const POLLEN_SEASON: Array<{ key: string; from: number; to: number }> = [
  { key: "alder", from: 1, to: 4 },
  { key: "birch", from: 3, to: 5 },
  { key: "olive", from: 4, to: 6 },
  { key: "grass", from: 5, to: 8 },
  { key: "mugwort", from: 7, to: 9 },
  { key: "ragweed", from: 8, to: 10 },
];
