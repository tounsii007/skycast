// AUTO-GENERATED — native translations of the /fire-weather hub intro + FAQ in 32 languages.
// Regenerate with scratchpad/i18n-src/fire/assemble.mjs. EN + DE stay inline in view-seo.ts.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";
export const FIRE_VIEW_LOCALES: Record<string, { intro: ViewIntroContent; faq: ViewFaqItem[] }> = {
  "fr": {
    "intro": {
      "lead": "Les incendies se déclenchent et se propagent lorsque quatre éléments se combinent\u00a0: la chaleur, l'air sec, le vent et une végétation qui n'a pas vu de pluie depuis un moment. Il n'existe pas d'indice unique tout prêt pour cela, aussi cette vue combine-t-elle ces facteurs en un indice de danger d'incendie interprétable de 0–100 pour tout lieu, montre chaque facteur qui le compose et projette le danger sur la semaine à venir. C'est un guidage modélisé pour comprendre les conditions — pas un avertissement d'incendie officiel. Trois choses à vérifier\u00a0:",
      "groups": [
        {
          "label": "Indice de danger d'incendie",
          "text": "Un indice de 0–100 avec des catégories nommées, du faible à l'extrême, construit à partir de la chaleur, de la faible humidité, du vent et de la sécheresse qui déterminent le comportement du feu — un seul chiffre vous dit à quel point les conditions sont propices aujourd'hui."
        },
        {
          "label": "Les facteurs",
          "text": "Les valeurs derrière l'indice\u00a0: la température, l'humidité minimale du jour, le vent maximal, le déficit de pression de vapeur (à quel point l'air est assoiffé) et le nombre de jours écoulés depuis une pluie significative."
        },
        {
          "label": "Prévisions sur 7 jours",
          "text": "L'indice de danger d'incendie projeté sur la semaine à venir, avec la sécheresse reportée, de sorte qu'un épisode de météo des feux en formation soit visible avant son pic."
        }
      ]
    },
    "faq": [
      {
        "q": "Comment l'indice de danger d'incendie est-il calculé\u00a0?",
        "a": "Il combine les facteurs qui déterminent le comportement des incendies en un indice de 0–100\u00a0: faible humidité relative, vent fort, température élevée et sécheresse antérieure (jours depuis une pluie significative), une journée pluvieuse le faisant fortement baisser. C'est une mesure transparente et interprétable — davantage de poids sur l'humidité et le vent — plutôt qu'un indice officiel d'agence."
      },
      {
        "q": "Est-ce un avertissement d'incendie officiel\u00a0?",
        "a": "Non. Il s'agit d'un guidage modélisé, dérivé des données de prévision d'Open-Meteo pour vous aider à comprendre les conditions de météo des feux. Les cotes et interdictions officielles de danger d'incendie relèvent des agences nationales (par exemple un service d'incendie ou une autorité forestière) et prévalent toujours. Ne prenez jamais de décisions de sécurité ou de brûlage à partir de cette seule page."
      },
      {
        "q": "Pourquoi «\u00a0les jours sans pluie\u00a0» comptent-ils autant\u00a0?",
        "a": "L'humidité des combustibles est ce qui détermine si la végétation s'enflamme et propage le feu. Une longue période sèche assèche l'herbe, les broussailles et la litière quel que soit le temps du jour, si bien que le danger continue de croître même par temps calme — c'est pourquoi l'indice reporte la sécheresse (jours sans pluie) tout au long des prévisions."
      }
    ]
  },
  "es": {
    "intro": {
      "lead": "Los incendios se inician y se propagan cuando coinciden cuatro cosas: calor, aire seco, viento y vegetación que lleva un tiempo sin lluvia. No existe un único índice ya hecho para ello, así que esta vista combina esos ingredientes en un índice de peligro de incendio interpretable de 0–100 para cualquier lugar, muestra cada ingrediente que hay detrás y proyecta el peligro para la próxima semana. Es una orientación de modelo para entender las condiciones — no un aviso oficial de incendio. Tres cosas que comprobar:",
      "groups": [
        {
          "label": "Índice de peligro de incendio",
          "text": "Un índice de 0–100 con categorías con nombre, de bajo a extremo, construido a partir del calor, la baja humedad, el viento y la sequedad que gobiernan el comportamiento del fuego — así un solo número te dice cómo de propicias son las condiciones hoy."
        },
        {
          "label": "Los ingredientes",
          "text": "Los valores detrás del índice: la temperatura, la humedad mínima del día, el viento máximo, el déficit de presión de vapor (cuánta sed tiene el aire) y cuántos días han pasado desde una lluvia significativa."
        },
        {
          "label": "Pronóstico a 7 días",
          "text": "El índice de peligro de incendio proyectado a lo largo de la próxima semana, con la sequedad arrastrada, de modo que un episodio de meteorología de incendios en formación se ve antes de su punto máximo."
        }
      ]
    },
    "faq": [
      {
        "q": "¿Cómo se calcula el índice de peligro de incendio?",
        "a": "Combina los ingredientes que gobiernan el comportamiento de los incendios en un índice de 0–100: baja humedad relativa, viento fuerte, temperatura alta y sequedad previa (días desde una lluvia significativa), con un día lluvioso que lo reduce con fuerza. Es una medida transparente e interpretable — con mayor peso sobre la humedad y el viento — más que un índice oficial de una agencia."
      },
      {
        "q": "¿Es un aviso oficial de incendio?",
        "a": "No. Es una orientación de modelo derivada de los datos de pronóstico de Open-Meteo para ayudarte a entender las condiciones de meteorología de incendios. Las categorías y prohibiciones oficiales de peligro de incendio provienen de las agencias nacionales (por ejemplo, un servicio de bomberos o una autoridad forestal) y siempre prevalecen. Nunca tomes decisiones de seguridad o de quema basándote solo en esta página."
      },
      {
        "q": "¿Por qué importan tanto los «días sin lluvia»?",
        "a": "La humedad del combustible es lo que decide si la vegetación se enciende y propaga el fuego. Un período seco prolongado reseca la hierba, la maleza y la hojarasca sin importar el tiempo del día, de modo que el peligro sigue subiendo incluso en un día en calma — por eso el índice arrastra la sequedad (días sin lluvia) a lo largo del pronóstico."
      }
    ]
  },
  "it": {
    "intro": {
      "lead": "Gli incendi si innescano e si propagano quando quattro elementi coincidono: calore, aria secca, vento e vegetazione che non vede pioggia da un po'. Non esiste un unico indice già pronto per questo, così questa vista combina quegli ingredienti in un indice di pericolo d'incendio interpretabile da 0 a 100 per qualsiasi località, mostra ogni ingrediente che vi sta dietro e proietta il pericolo sulla settimana a venire. Sono indicazioni del modello per comprendere le condizioni — non un'allerta incendi ufficiale. Tre cose da controllare:",
      "groups": [
        {
          "label": "Indice di pericolo d'incendio",
          "text": "Un indice da 0 a 100 con livelli denominati, dal basso all'estremo, costruito a partire dal calore, dalla bassa umidità, dal vento e dalla siccità che governano il comportamento del fuoco — così un solo numero ti dice quanto sono predisposte le condizioni oggi."
        },
        {
          "label": "Gli ingredienti",
          "text": "I valori dietro l'indice: la temperatura, l'umidità minima del giorno, il vento massimo, il deficit di pressione di vapore (quanto l'aria è assetata) e quanti giorni sono passati dall'ultima pioggia significativa."
        },
        {
          "label": "Previsioni a 7 giorni",
          "text": "L'indice di pericolo d'incendio proiettato sull'arco della settimana a venire, tenendo conto della siccità accumulata, così che una fase di pericolo crescente sia visibile prima del suo picco."
        }
      ]
    },
    "faq": [
      {
        "q": "Come viene calcolato l'indice di pericolo d'incendio?",
        "a": "Combina gli ingredienti che governano il comportamento degli incendi in un indice da 0 a 100: bassa umidità relativa, vento forte, temperatura elevata e siccità pregressa (giorni dall'ultima pioggia significativa), con una giornata piovosa che lo abbassa nettamente. È una misura trasparente e interpretabile — con maggior peso su umidità e vento — piuttosto che un indice ufficiale di un'agenzia."
      },
      {
        "q": "È un'allerta incendi ufficiale?",
        "a": "No. Sono indicazioni del modello, ricavate dai dati di previsione di Open-Meteo, per aiutarti a comprendere le condizioni meteo legate agli incendi. Le classificazioni e i divieti ufficiali di pericolo d'incendio provengono dalle agenzie nazionali (per esempio un servizio antincendio o un'autorità forestale) e hanno sempre la precedenza. Non prendere mai decisioni di sicurezza o di abbruciamento basandoti solo su questa pagina."
      },
      {
        "q": "Perché i «giorni senza pioggia» contano così tanto?",
        "a": "L'umidità del combustibile è ciò che decide se la vegetazione si incendia e propaga il fuoco. Un lungo periodo secco dissecca erba, sterpaglia e lettiera a prescindere dal meteo della giornata, così il pericolo continua a salire anche in una giornata calma — ecco perché l'indice tiene conto della siccità accumulata (giorni senza pioggia) per tutto il periodo di previsione."
      }
    ]
  },
  "pt": {
    "intro": {
      "lead": "Os incêndios deflagram e propagam-se quando quatro coisas se alinham: calor, ar seco, vento e vegetação que não vê chuva há algum tempo. Não existe um único índice já feito para isso, por isso esta vista combina esses ingredientes num índice de perigo de incêndio interpretável de 0–100 para qualquer local, mostra cada ingrediente que está por trás dele e projeta o perigo ao longo da próxima semana. É uma orientação de modelo para compreender as condições — não um aviso oficial de incêndio. Três coisas a verificar:",
      "groups": [
        {
          "label": "Índice de perigo de incêndio",
          "text": "Um índice de 0–100 com níveis nomeados, do baixo ao extremo, construído a partir do calor, da baixa humidade, do vento e da secura que governam o comportamento do fogo — assim um único número diz-lhe quão propícias estão as condições hoje."
        },
        {
          "label": "Os ingredientes",
          "text": "Os valores por trás do índice: a temperatura, a humidade mínima do dia, o vento máximo, o défice de pressão de vapor (quanta sede o ar tem) e quantos dias passaram desde uma chuva significativa."
        },
        {
          "label": "Previsão a 7 dias",
          "text": "O índice de perigo de incêndio projetado ao longo da próxima semana, com a secura arrastada, de modo que um episódio de meteorologia de incêndios em formação se torna visível antes do seu pico."
        }
      ]
    },
    "faq": [
      {
        "q": "Como é calculado o índice de perigo de incêndio?",
        "a": "Combina os ingredientes que governam o comportamento dos incêndios num índice de 0–100: baixa humidade relativa, vento forte, temperatura elevada e secura antecedente (dias desde uma chuva significativa), com um dia chuvoso a baixá-lo acentuadamente. É uma medida transparente e interpretável — com maior peso na humidade e no vento — e não um índice oficial de uma agência."
      },
      {
        "q": "Isto é um aviso oficial de incêndio?",
        "a": "Não. É uma orientação de modelo derivada dos dados de previsão da Open-Meteo para o ajudar a compreender as condições da meteorologia de incêndios. As classificações e proibições oficiais de perigo de incêndio provêm das agências nacionais (por exemplo, um serviço de bombeiros ou uma autoridade florestal) e têm sempre precedência. Nunca tome decisões de segurança ou de queima apenas a partir desta página."
      },
      {
        "q": "Porque é que os «dias sem chuva» importam tanto?",
        "a": "A humidade do combustível é o que decide se a vegetação se inflama e propaga o fogo. Um longo período seco resseca a erva, o mato e a manta morta independentemente do tempo do dia, pelo que o perigo continua a subir mesmo num dia calmo — é por isso que o índice arrasta a secura (dias sem chuva) ao longo de toda a previsão."
      }
    ]
  },
  "nl": {
    "intro": {
      "lead": "Natuurbranden ontstaan en verspreiden zich wanneer vier dingen samenvallen: hitte, droge lucht, wind en vegetatie die al een tijd geen regen heeft gezien. Er is geen enkele kant-en-klare index voor, dus deze weergave combineert die ingrediënten tot een interpreteerbare index voor natuurbrandgevaar van 0–100 voor elke locatie, toont elk ingrediënt erachter en projecteert het gevaar over de komende week. Het is een modelindicatie om de omstandigheden te begrijpen – geen officiële brandwaarschuwing. Drie punten om op te letten:",
      "groups": [
        {
          "label": "Index voor natuurbrandgevaar",
          "text": "Een index van 0–100 met benoemde categorieën, van laag tot extreem, opgebouwd uit de hitte, lage luchtvochtigheid, wind en droogte die het brandgedrag bepalen – zo vertelt één getal je hoe vatbaar de omstandigheden vandaag zijn."
        },
        {
          "label": "De ingrediënten",
          "text": "De waarden achter de index: de temperatuur, de laagste luchtvochtigheid van de dag, de piekwind, het dampdrukdeficit (hoe dorstig de lucht is) en hoeveel dagen het geleden is dat er noemenswaardige regen viel."
        },
        {
          "label": "Vooruitzicht voor 7 dagen",
          "text": "De verwachte index voor natuurbrandgevaar voor de komende week, met de droogte meegenomen, zodat een opbouwende periode van brandgevaarlijk weer zichtbaar is voordat die piekt."
        }
      ]
    },
    "faq": [
      {
        "q": "Hoe wordt de index voor natuurbrandgevaar berekend?",
        "a": "Hij combineert de ingrediënten die het gedrag van natuurbranden bepalen tot een index van 0–100: lage relatieve luchtvochtigheid, sterke wind, hoge temperatuur en voorafgaande droogte (dagen sinds noemenswaardige regen), waarbij een natte dag hem sterk verlaagt. Het is een transparante, interpreteerbare maat – met meer gewicht op luchtvochtigheid en wind – en geen officiële index van een instantie."
      },
      {
        "q": "Is dit een officiële brandwaarschuwing?",
        "a": "Nee. Het is een modelindicatie afgeleid van de voorspellingsgegevens van Open-Meteo om je te helpen de omstandigheden rond natuurbrandgevaar te begrijpen. Officiële klasseringen en verboden rond natuurbrandgevaar komen van nationale instanties (bijvoorbeeld een brandweerdienst of een bosbeheersautoriteit) en hebben altijd voorrang. Neem nooit beslissingen over veiligheid of stoken op basis van deze pagina alleen."
      },
      {
        "q": "Waarom zijn “dagen zonder regen” zo belangrijk?",
        "a": "De vochtigheid van de brandstof bepaalt of de vegetatie ontvlamt en het vuur voortdraagt. Een lange droge periode droogt gras, struikgewas en strooisel uit, ongeacht het weer van de dag, zodat het gevaar blijft stijgen zelfs op een windstille dag – daarom draagt de index de droogte (dagen zonder regen) mee door het hele vooruitzicht."
      }
    ]
  },
  "pl": {
    "intro": {
      "lead": "Pożary powstają i rozprzestrzeniają się, gdy zbiegają się cztery czynniki: upał, suche powietrze, wiatr i roślinność, która od jakiegoś czasu nie widziała deszczu. Nie istnieje jeden gotowy wskaźnik, który by to ujmował, więc ten widok łączy te składniki w czytelny wskaźnik zagrożenia pożarowego 0–100 dla dowolnego miejsca, pokazuje każdy z jego składników i rzutuje zagrożenie na nadchodzący tydzień. To wskazówki modelowe do zrozumienia warunków – a nie oficjalne ostrzeżenie przed pożarem. Trzy rzeczy, które warto sprawdzić:",
      "groups": [
        {
          "label": "Wskaźnik zagrożenia pożarowego",
          "text": "Wskaźnik 0–100 z nazwanymi przedziałami od niskiego do ekstremalnego, zbudowany z upału, niskiej wilgotności, wiatru i suszy, które napędzają zachowanie ognia – tak że jedna liczba mówi, jak bardzo warunki sprzyjają dziś pożarowi."
        },
        {
          "label": "Składniki",
          "text": "Wartości stojące za wskaźnikiem: temperatura, dzienne minimum wilgotności, maksymalny wiatr, niedosyt ciśnienia pary wodnej (jak bardzo powietrze jest spragnione wilgoci) oraz liczba dni, jakie minęły od znaczącego deszczu."
        },
        {
          "label": "Prognoza na 7 dni",
          "text": "Wskaźnik zagrożenia pożarowego rzutowany na nadchodzący tydzień, z przeniesieniem suszy do przodu, tak aby narastający okres pogody pożarowej był widoczny, zanim osiągnie szczyt."
        }
      ]
    },
    "faq": [
      {
        "q": "Jak wyliczany jest wskaźnik zagrożenia pożarowego?",
        "a": "Łączy on składniki napędzające zachowanie pożarów we wskaźnik 0–100: niską wilgotność względną, silny wiatr, wysoką temperaturę i wcześniejszą suszę (dni od znaczącego deszczu), przy czym dzień z opadem gwałtownie go obniża. To przejrzysta, czytelna miara – z większą wagą dla wilgotności i wiatru – a nie oficjalny indeks jakiejkolwiek służby."
      },
      {
        "q": "Czy to oficjalne ostrzeżenie przed pożarem?",
        "a": "Nie. To wskazówki modelowe wyliczone z danych prognostycznych Open-Meteo, które mają pomóc zrozumieć warunki pogody pożarowej. Oficjalne oceny zagrożenia pożarowego i zakazy pochodzą od krajowych służb (na przykład straży pożarnej lub służby leśnej) i zawsze mają pierwszeństwo. Nigdy nie podejmuj decyzji dotyczących bezpieczeństwa ani rozpalania ognia wyłącznie na podstawie tej strony."
      },
      {
        "q": "Dlaczego „dni od deszczu” mają tak duże znaczenie?",
        "a": "To wilgotność materiału palnego decyduje o tym, czy roślinność się zapali i podtrzyma ogień. Długa susza wysusza trawę, zarośla i ściółkę niezależnie od pogody danego dnia, więc zagrożenie rośnie nawet w spokojny dzień – dlatego wskaźnik przenosi suszę mierzoną dniami od deszczu przez całą prognozę."
      }
    ]
  },
  "ru": {
    "intro": {
      "lead": "Лесные пожары возникают и распространяются, когда совпадают четыре условия: жара, сухой воздух, ветер и растительность, которую давно не поливал дождь. Единого готового индекса для этого нет, поэтому этот раздел объединяет эти составляющие в понятный индекс пожарной опасности 0–100 для любого места, показывает каждую его составляющую и прогнозирует опасность на предстоящую неделю. Это модельные рекомендации для понимания условий, а не официальное пожарное предупреждение. Три вещи, которые стоит проверить:",
      "groups": [
        {
          "label": "Индекс пожарной опасности",
          "text": "Индекс 0–100 с градациями от низкой до экстремальной опасности, построенный из жары, низкой влажности, ветра и сухости, которые определяют поведение огня, — так что одно число говорит, насколько высока угроза пожара сегодня."
        },
        {
          "label": "Составляющие",
          "text": "Из чего складывается индекс: температура, дневной минимум влажности, максимальный ветер, дефицит давления водяного пара (насколько воздух жаждет влаги) и сколько дней прошло с последнего заметного дождя."
        },
        {
          "label": "Прогноз на 7 дней",
          "text": "Прогноз индекса пожарной опасности на предстоящую неделю с учётом накапливающейся сухости: так нарастающий период пожарной погоды виден ещё до пика."
        }
      ]
    },
    "faq": [
      {
        "q": "Как рассчитывается индекс пожарной опасности?",
        "a": "Он объединяет составляющие, определяющие поведение лесных пожаров, в индекс 0–100: низкую относительную влажность, сильный ветер, высокую температуру и предшествующую сухость (дни с последнего заметного дождя), причём дождливый день резко его снижает. Это прозрачный, понятный показатель — с большим весом влажности и ветра, — а не официальный индекс какой-либо службы."
      },
      {
        "q": "Это официальное пожарное предупреждение?",
        "a": "Нет. Это модельные рекомендации, полученные из прогнозных данных Open-Meteo, чтобы помочь вам понять условия пожарной погоды. Официальные оценки пожарной опасности и запреты исходят от национальных служб (например, пожарной охраны или лесного ведомства) и всегда имеют приоритет. Никогда не принимайте решения о безопасности или выжигании только на основе этой страницы."
      },
      {
        "q": "Почему «дни без дождя» так важны?",
        "a": "Именно влажность горючих материалов решает, воспламенится ли растительность и будет ли распространяться огонь. Долгая засуха высушивает траву, кустарник и подстилку независимо от погоды дня, поэтому опасность продолжает расти даже в спокойный день — вот почему индекс учитывает накопленную сухость (дни без дождя) на протяжении всего прогноза."
      }
    ]
  },
  "uk": {
    "intro": {
      "lead": "Лісові пожежі виникають і поширюються, коли збігаються чотири умови: спека, сухе повітря, вітер і рослинність, яку давно не поливав дощ. Єдиного готового індексу для цього немає, тож цей розділ поєднує ці складові в зрозумілий індекс пожежної небезпеки 0–100 для будь-якого місця, показує кожну його складову й прогнозує небезпеку на прийдешній тиждень. Це модельна оцінка для розуміння умов, а не офіційне пожежне попередження. Три речі, які варто перевірити:",
      "groups": [
        {
          "label": "Індекс пожежної небезпеки",
          "text": "Індекс 0–100 з діапазонами від низької до екстремальної небезпеки, побудований зі спеки, низької вологості, вітру й сухості, які визначають поведінку вогню, — тож одне число каже, наскільки умови готові до пожежі сьогодні."
        },
        {
          "label": "Складові",
          "text": "Що стоїть за індексом: температура, денний мінімум вологості, максимальний вітер, дефіцит тиску водяної пари (наскільки повітря спрагле вологи) і скільки днів минуло з останнього відчутного дощу."
        },
        {
          "label": "Прогноз на 7 днів",
          "text": "Індекс пожежної небезпеки, розрахований на прийдешній тиждень з урахуванням накопиченої сухості, щоб наростаючий період пожежної погоди був помітний ще до піку."
        }
      ]
    },
    "faq": [
      {
        "q": "Як розраховується індекс пожежної небезпеки?",
        "a": "Він поєднує складові, що визначають поведінку лісових пожеж, в індекс 0–100: низьку відносну вологість, сильний вітер, високу температуру й попередню сухість (дні від останнього відчутного дощу), причому дощовий день різко його знижує. Це прозорий, зрозумілий показник — з більшою вагою вологості й вітру, — а не офіційний індекс якоїсь служби."
      },
      {
        "q": "Це офіційне пожежне попередження?",
        "a": "Ні. Це модельна оцінка, отримана з прогнозних даних Open-Meteo, щоб допомогти вам зрозуміти умови пожежної погоди. Офіційні оцінки пожежної небезпеки та заборони надають національні служби (наприклад, пожежна охорона чи лісове відомство), і вони завжди мають пріоритет. Ніколи не ухвалюйте рішення щодо безпеки чи випалювання лише на основі цієї сторінки."
      },
      {
        "q": "Чому «дні без дощу» такі важливі?",
        "a": "Саме вологість горючих матеріалів вирішує, чи займеться рослинність і чи поширюватиме вогонь. Тривала посуха висушує траву, чагарник і підстилку незалежно від погоди дня, тож небезпека продовжує зростати навіть спокійного дня — ось чому індекс ураховує накопичену сухість (дні без дощу) на всьому горизонті прогнозу."
      }
    ]
  },
  "ro": {
    "intro": {
      "lead": "Incendiile izbucnesc și se propagă atunci când se aliniază patru lucruri: căldura, aerul uscat, vântul și vegetația care nu a văzut ploaie de ceva vreme. Nu există un singur indice gata făcut pentru asta, așa că această vizualizare combină aceste ingrediente într-un indice de pericol de incendiu interpretabil, de 0–100, pentru orice loc, arată fiecare ingredient din spatele lui și proiectează pericolul de-a lungul săptămânii care vine. Este o orientare din model pentru a înțelege condițiile — nu o avertizare oficială de incendiu. Trei lucruri de verificat:",
      "groups": [
        {
          "label": "Indice de pericol de incendiu",
          "text": "Un indice de 0–100 cu niveluri denumite, de la scăzut la extrem, construit din căldura, umiditatea scăzută, vântul și uscăciunea care guvernează comportamentul focului — astfel un singur număr îți spune cât de pregătite sunt condițiile astăzi."
        },
        {
          "label": "Ingredientele",
          "text": "Valorile din spatele indicelui: temperatura, umiditatea minimă a zilei, vântul maxim, deficitul de presiune a vaporilor (cât de însetat este aerul) și câte zile au trecut de la ultima ploaie semnificativă."
        },
        {
          "label": "Prognoză pe 7 zile",
          "text": "Indicele de pericol de incendiu proiectat de-a lungul săptămânii care vine, ținând cont de uscăciunea acumulată, astfel încât un episod de vreme favorabilă incendiilor în formare să fie vizibil înainte de a atinge vârful."
        }
      ]
    },
    "faq": [
      {
        "q": "Cum se calculează indicele de pericol de incendiu?",
        "a": "Combină ingredientele care guvernează comportamentul incendiilor într-un indice de 0–100: umiditate relativă scăzută, vânt puternic, temperatură ridicată și uscăciune anterioară (zile de la ultima ploaie semnificativă), o zi ploioasă coborându-l brusc. Este o măsură transparentă și interpretabilă — cu pondere mai mare pe umiditate și vânt — mai degrabă decât un indice oficial al unei agenții."
      },
      {
        "q": "Este aceasta o avertizare oficială de incendiu?",
        "a": "Nu. Este o orientare din model derivată din datele de prognoză Open-Meteo pentru a te ajuta să înțelegi condițiile meteo pentru incendii. Clasificările și interdicțiile oficiale privind pericolul de incendiu provin de la agențiile naționale (de exemplu, un serviciu de pompieri sau o autoritate forestieră) și au întotdeauna prioritate. Nu lua niciodată decizii de siguranță sau de ardere doar pe baza acestei pagini."
      },
      {
        "q": "De ce contează atât de mult „zilele fără ploaie”?",
        "a": "Umiditatea combustibilului este cea care decide dacă vegetația se aprinde și propagă focul. O perioadă lungă de secetă usucă iarba, tufișurile și așternutul vegetal indiferent de vremea zilei, așa că pericolul continuă să crească chiar și într-o zi liniștită — de aceea indicele ține cont de uscăciunea acumulată (zilele fără ploaie) pe tot parcursul prognozei."
      }
    ]
  },
  "el": {
    "intro": {
      "lead": "Οι πυρκαγιές ξεκινούν και εξαπλώνονται όταν συμπίπτουν τέσσερα πράγματα: ζέστη, ξηρός αέρας, άνεμος και βλάστηση που έχει καιρό να δει βροχή. Επειδή δεν υπάρχει ένας ενιαίος έτοιμος δείκτης γι' αυτό, αυτή η προβολή συνδυάζει αυτά τα συστατικά σε έναν ερμηνεύσιμο δείκτη κινδύνου πυρκαγιάς 0–100 για οποιαδήποτε τοποθεσία, δείχνει κάθε συστατικό πίσω από αυτόν και προβάλλει τον κίνδυνο για την ερχόμενη εβδομάδα. Είναι ενδεικτική εκτίμηση μοντέλου για την κατανόηση των συνθηκών — όχι επίσημη προειδοποίηση πυρκαγιάς. Τρία πράγματα να ελέγξετε:",
      "groups": [
        {
          "label": "Δείκτης κινδύνου πυρκαγιάς",
          "text": "Ένας δείκτης 0–100 με ονομασμένες κατηγορίες, από τη χαμηλή έως την ακραία, χτισμένος από τη ζέστη, τη χαμηλή υγρασία, τον άνεμο και την ξηρασία που καθορίζουν τη συμπεριφορά της φωτιάς — έτσι ένας μόνο αριθμός σας λέει πόσο ευνοϊκές για πυρκαγιά είναι οι συνθήκες σήμερα."
        },
        {
          "label": "Τα συστατικά",
          "text": "Οι τιμές πίσω από τον δείκτη: η θερμοκρασία, η ελάχιστη υγρασία της ημέρας, ο μέγιστος άνεμος, το έλλειμμα τάσης ατμών (πόσο διψασμένος είναι ο αέρας) και πόσες ημέρες πέρασαν από την τελευταία αξιόλογη βροχή."
        },
        {
          "label": "Προοπτική 7 ημερών",
          "text": "Η εκτιμώμενη πορεία του δείκτη κινδύνου πυρκαγιάς μέσα στην ερχόμενη εβδομάδα, με συνυπολογισμό της ξηρασίας που συσσωρεύεται, ώστε μια περίοδος αυξανόμενου κινδύνου να φαίνεται πριν κορυφωθεί."
        }
      ]
    },
    "faq": [
      {
        "q": "Πώς υπολογίζεται ο δείκτης κινδύνου πυρκαγιάς;",
        "a": "Συνδυάζει τα συστατικά που καθορίζουν τη συμπεριφορά των πυρκαγιών σε έναν δείκτη 0–100: χαμηλή σχετική υγρασία, ισχυρός άνεμος, υψηλή θερμοκρασία και προϋπάρχουσα ξηρασία (ημέρες από την τελευταία αξιόλογη βροχή), ενώ μια βροχερή ημέρα τον μειώνει απότομα. Είναι ένα διαφανές, ερμηνεύσιμο μέτρο — με μεγαλύτερη βαρύτητα στην υγρασία και τον άνεμο — και όχι επίσημος δείκτης κάποιας υπηρεσίας."
      },
      {
        "q": "Είναι αυτή επίσημη προειδοποίηση πυρκαγιάς;",
        "a": "Όχι. Είναι ενδεικτική εκτίμηση μοντέλου που προκύπτει από τα δεδομένα πρόγνωσης του Open-Meteo για να σας βοηθήσει να κατανοήσετε τις συνθήκες μετεωρολογίας πυρκαγιών. Οι επίσημες διαβαθμίσεις κινδύνου πυρκαγιάς και οι απαγορεύσεις προέρχονται από τις εθνικές υπηρεσίες (για παράδειγμα μια πυροσβεστική υπηρεσία ή μια δασική αρχή) και υπερισχύουν πάντοτε. Μην παίρνετε ποτέ αποφάσεις ασφάλειας ή καύσης μόνο από αυτή τη σελίδα."
      },
      {
        "q": "Γιατί έχουν τόση σημασία οι «ημέρες χωρίς βροχή»;",
        "a": "Η υγρασία της καύσιμης ύλης είναι αυτή που καθορίζει αν η βλάστηση αναφλέγεται και μεταδίδει τη φωτιά. Μια παρατεταμένη ξηρή περίοδος ξηραίνει τα χόρτα, τους θάμνους και το φυλλόστρωμα ανεξάρτητα από τον καιρό της ημέρας, έτσι ο κίνδυνος συνεχίζει να ανεβαίνει ακόμη και σε μια ήρεμη ημέρα — γι' αυτό ο δείκτης συνυπολογίζει την ξηρασία (ημέρες χωρίς βροχή) σε όλη την προοπτική."
      }
    ]
  },
  "cs": {
    "intro": {
      "lead": "Lesní požáry vznikají a šíří se, když se sejdou čtyři věci: horko, suchý vzduch, vítr a vegetace, kterou už delší dobu nesmočil déšť. Neexistuje pro to jediný hotový index, a tak tento pohled spojuje tyto složky do srozumitelného indexu požárního nebezpečí 0–100 pro libovolné místo, ukazuje každou složku za ním a promítá nebezpečí do nadcházejícího týdne. Je to modelové vodítko k pochopení podmínek – nikoli oficiální požární výstraha. Tři věci, které stojí za kontrolu:",
      "groups": [
        {
          "label": "Index požárního nebezpečí",
          "text": "Skóre 0–100 s pojmenovanými pásmy od nízkého po extrémní, sestavené z horka, nízké vlhkosti, větru a sucha, které řídí chování ohně – takže jediné číslo vám řekne, jak jsou dnes podmínky připravené na požár."
        },
        {
          "label": "Složky",
          "text": "Hodnoty, ze kterých skóre vychází: teplota, denní minimum vlhkosti, nejsilnější vítr, sytostní doplněk vodní páry (jak moc je vzduch žíznivý) a kolik dní uplynulo od posledního vydatnějšího deště."
        },
        {
          "label": "Výhled na 7 dní",
          "text": "Index požárního nebezpečí promítnutý do nadcházejícího týdne s přenosem sucha dopředu, takže sílící epizoda požárního počasí je vidět dřív, než vyvrcholí."
        }
      ]
    },
    "faq": [
      {
        "q": "Jak se index požárního nebezpečí počítá?",
        "a": "Spojuje složky, které řídí chování lesních požárů, do skóre 0–100: nízkou relativní vlhkost, silný vítr, vysokou teplotu a předchozí sucho (dny od posledního vydatnějšího deště), přičemž deštivý den ho prudce snižuje. Je to průhledné, srozumitelné měřítko – s větší váhou na vlhkost a vítr – nikoli oficiální index nějakého úřadu."
      },
      {
        "q": "Je to oficiální požární výstraha?",
        "a": "Ne. Je to modelové vodítko odvozené z předpovědních dat Open-Meteo, které vám má pomoci pochopit podmínky požárního počasí. Oficiální hodnocení požárního nebezpečí a zákazy vydávají národní úřady (například hasičský sbor nebo lesní správa) a vždy mají přednost. Nikdy nerozhodujte o bezpečnosti ani o vypalování jen na základě této stránky."
      },
      {
        "q": "Proč tolik záleží na „dnech bez deště“?",
        "a": "Právě vlhkost hořlavého materiálu rozhoduje, zda vegetace vzplane a bude šířit oheň. Dlouhé sucho vysušuje trávu, křoví a hrabanku bez ohledu na počasí daného dne, takže nebezpečí stále stoupá i za klidného dne – proto index přenáší sucho měřené počtem dní bez deště skrz celý výhled."
      }
    ]
  },
  "sk": {
    "intro": {
      "lead": "Lesné požiare vznikajú a šíria sa, keď sa zídu štyri veci: horúčava, suchý vzduch, vietor a vegetácia, ktorú už dlhší čas nezmáčal dážď. Neexistuje na to jediný hotový index, a tak tento pohľad spája tieto zložky do zrozumiteľného indexu požiarneho nebezpečenstva 0–100 pre ľubovoľné miesto, ukazuje každú zložku za ním a premieta nebezpečenstvo do nadchádzajúceho týždňa. Je to modelové usmernenie na pochopenie podmienok – nie oficiálna požiarna výstraha. Tri veci, ktoré stojí za to skontrolovať:",
      "groups": [
        {
          "label": "Index požiarneho nebezpečenstva",
          "text": "Skóre 0–100 s pomenovanými pásmami od nízkeho po extrémne, zostavené z horúčavy, nízkej vlhkosti, vetra a sucha, ktoré riadia správanie ohňa – takže jediné číslo vám povie, ako sú dnes podmienky pripravené na požiar."
        },
        {
          "label": "Zložky",
          "text": "Hodnoty za skóre: teplota, denné minimum vlhkosti, najsilnejší vietor, sýtostný doplnok vodnej pary (ako veľmi je vzduch smädný) a koľko dní uplynulo od posledného výdatnejšieho dažďa."
        },
        {
          "label": "Výhľad na 7 dní",
          "text": "Index požiarneho nebezpečenstva premietnutý do nadchádzajúceho týždňa s prenosom sucha dopredu, takže silnejúca epizóda požiarneho počasia je viditeľná skôr, než vyvrcholí."
        }
      ]
    },
    "faq": [
      {
        "q": "Ako sa index požiarneho nebezpečenstva počíta?",
        "a": "Spája zložky, ktoré riadia správanie lesných požiarov, do skóre 0–100: nízku relatívnu vlhkosť, silný vietor, vysokú teplotu a predchádzajúce sucho (dni od posledného výdatnejšieho dažďa), pričom daždivý deň ho prudko znižuje. Je to priehľadné, zrozumiteľné meradlo – s väčšou váhou na vlhkosť a vietor – nie oficiálny index nejakého úradu."
      },
      {
        "q": "Je to oficiálna požiarna výstraha?",
        "a": "Nie. Je to orientačný odhad modelu odvodený z predpovedných údajov Open-Meteo, ktorý vám má pomôcť pochopiť podmienky požiarneho počasia. Oficiálne hodnotenia požiarneho nebezpečenstva a zákazy vydávajú národné úrady (napríklad hasičský zbor alebo lesná správa) a vždy majú prednosť. Nikdy nerozhodujte o bezpečnosti ani o vypaľovaní len na základe tejto stránky."
      },
      {
        "q": "Prečo tak veľmi záleží na „dňoch bez dažďa“?",
        "a": "Práve vlhkosť horľavého materiálu rozhoduje, či vegetácia vzplanie a oheň sa po nej bude šíriť. Dlhé sucho vysušuje trávu, kroviny a lístie bez ohľadu na počasie daného dňa, takže nebezpečenstvo stále stúpa aj za pokojného dňa – preto index prenáša sucho merané počtom dní bez dažďa cez celý výhľad."
      }
    ]
  },
  "hu": {
    "intro": {
      "lead": "A vegetációtüzek akkor keletkeznek és terjednek, amikor négy dolog egybeesik: hőség, száraz levegő, szél és olyan növényzet, amely egy ideje nem látott esőt. Erre nincs egyetlen kész index, ezért ez a nézet ezeket az összetevőket egyetlen értelmezhető, 0–100 pontos tűzveszélyességi pontszámmá vonja össze bármely helyre, megmutatja a mögötte álló összes összetevőt, és a következő hétre vetíti a veszélyt. Ez modellalapú tájékoztatás a körülmények megértéséhez – nem hivatalos tűzveszély-figyelmeztetés. Három dolgot érdemes ellenőrizni:",
      "groups": [
        {
          "label": "Tűzveszélyességi pontszám",
          "text": "0–100 közötti pontszám elnevezett sávokkal az alacsonytól a szélsőségesig, a tűz viselkedését hajtó hőség, alacsony páratartalom, szél és szárazság alapján – így egyetlen szám elárulja, mennyire kedveznek ma a körülmények a tűznek."
        },
        {
          "label": "Az összetevők",
          "text": "A pontszám mögötti értékek: a hőmérséklet, a nap legalacsonyabb páratartalma, a csúcsszél, a telítési hiány (mennyire szomjas a levegő) és hogy hány nap telt el az érdemi eső óta."
        },
        {
          "label": "7 napos kilátás",
          "text": "A tűzveszélyességi pontszám a következő hétre vetítve, a szárazság halmozódását is figyelembe véve, így az erősödő tűzveszélyes időszak láthatóvá válik, mielőtt tetőzne."
        }
      ]
    },
    "faq": [
      {
        "q": "Hogyan számítjuk ki a tűzveszélyességi pontszámot?",
        "a": "A vegetációtűz viselkedését befolyásoló összetevőket egyetlen 0–100 pontos pontszámmá vonjuk össze: alacsony relatív páratartalom, erős szél, magas hőmérséklet és megelőző szárazság (az érdemi eső óta eltelt napok), miközben egy csapadékos nap élesen csökkenti. Ez átlátható, értelmezhető mérőszám – nagyobb súllyal a páratartalmon és a szélen –, nem pedig hivatalos hatósági index."
      },
      {
        "q": "Ez hivatalos tűzveszély-figyelmeztetés?",
        "a": "Nem. Ez az Open-Meteo előrejelzési adataiból származtatott modellalapú tájékoztatás, amely a tűzveszélyes időjárási körülmények megértését segíti. A hivatalos tűzveszélyességi minősítéseket és tűzgyújtási tilalmakat nemzeti hatóságok adják ki (például egy tűzoltóság vagy erdészeti hatóság), és azok mindig elsőbbséget élveznek. Soha ne hozzon biztonsági vagy tűzgyújtási döntést kizárólag ezen oldal alapján."
      },
      {
        "q": "Miért számít ennyire az »utolsó eső óta eltelt napok«?",
        "a": "Az éghető anyag nedvességtartalma dönti el, hogy a növényzet meggyullad-e és tovább viszi-e a tüzet. A hosszú száraz időszak a nap időjárásától függetlenül kiszárítja a füvet, a bozótot és az avart, így a veszély még nyugodt napon is tovább nő – ezért a pontszám a kilátás minden napjára továbbszámolja az utolsó eső óta eltelt napokat."
      }
    ]
  },
  "sv": {
    "intro": {
      "lead": "Skogsbränder uppstår och sprids när fyra saker sammanfaller: värme, torr luft, vind och vegetation som inte sett regn på ett tag. Det finns inget enskilt färdigt index för det, så den här vyn kombinerar ingredienserna till en tolkbar brandriskpoäng 0–100 för valfri plats, visar varje ingrediens bakom den och projicerar faran över den kommande veckan. Det är modellvägledning för att förstå förhållandena – inte en officiell brandvarning. Tre saker att kontrollera:",
      "groups": [
        {
          "label": "Brandriskpoäng",
          "text": "En poäng 0–100 med namngivna nivåer från låg till extrem, byggd på värme, låg luftfuktighet, vind och torka som driver brandbeteendet – så att en enda siffra talar om hur laddade förhållandena är idag."
        },
        {
          "label": "Ingredienserna",
          "text": "Värdena bakom poängen: temperatur, dagens lägsta luftfuktighet, toppvinden, ångtrycksdeficitet (hur törstig luften är) och hur många dagar det har gått sedan nämnvärt regn."
        },
        {
          "label": "7-dygnsprognos",
          "text": "Brandriskpoängen projicerad över den kommande veckan, med torkan förd vidare, så att en tilltagande brandväderperiod syns innan den kulminerar."
        }
      ]
    },
    "faq": [
      {
        "q": "Hur beräknas brandriskpoängen?",
        "a": "Den kombinerar ingredienserna som driver skogsbrandsbeteende till en poäng 0–100: låg relativ luftfuktighet, stark vind, hög temperatur och föregående torka (dagar sedan nämnvärt regn), där en blöt dag sänker den kraftigt. Det är ett transparent, tolkbart mått – med tyngre vikt på luftfuktighet och vind – snarare än ett officiellt myndighetsindex."
      },
      {
        "q": "Är detta en officiell brandvarning?",
        "a": "Nej. Det är modellvägledning härledd från Open-Meteos prognosdata för att hjälpa dig förstå brandväderförhållanden. Officiella brandriskklassificeringar och eldningsförbud kommer från nationella myndigheter (till exempel en räddningstjänst eller skogsmyndighet) och har alltid företräde. Fatta aldrig beslut om säkerhet eller eldning enbart utifrån denna sida."
      },
      {
        "q": "Varför spelar ”dagar sedan regn” så stor roll?",
        "a": "Bränslefukten avgör om vegetationen antänds och bär elden vidare. En lång torrperiod torkar ut gräs, sly och förna oavsett dagens väder, så faran fortsätter att stiga även en lugn dag – och det är därför poängen bär torkan i form av dagar sedan regn vidare genom prognosen."
      }
    ]
  },
  "da": {
    "intro": {
      "lead": "Naturbrande opstår og spreder sig, når fire ting falder sammen: varme, tør luft, vind og vegetation, der ikke har set regn i et stykke tid. Der findes ikke ét enkelt færdigt indeks for det, så denne visning kombinerer ingredienserne til en fortolkelig brandfarescore på 0–100 for ethvert sted, viser hver ingrediens bag den og fremskriver faren over den kommende uge. Det er modelvejledning til at forstå forholdene – ikke et officielt brandvarsel. Tre ting at tjekke:",
      "groups": [
        {
          "label": "Brandfarescore",
          "text": "En score på 0–100 med navngivne niveauer fra lav til ekstrem, baseret på varme, lav luftfugtighed, vind og tørke, der driver brandadfærden – så ét tal fortæller dig, hvor brandfarlige forholdene er i dag."
        },
        {
          "label": "Ingredienserne",
          "text": "Værdierne bag scoren: temperatur, dagens laveste luftfugtighed, spidsvinden, damptryksdeficittet (hvor tørstig luften er) og hvor mange dage der er gået siden nævneværdig regn."
        },
        {
          "label": "7-dages udsigt",
          "text": "Brandfarescoren fremskrevet over den kommende uge, med tørken ført videre, så en tiltagende brandvejrperiode er synlig, før den topper."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvordan beregnes brandfarescoren?",
        "a": "Den kombinerer de ingredienser, der driver naturbrandadfærd, til en score på 0–100: lav relativ luftfugtighed, stærk vind, høj temperatur og forudgående tørke (dage siden nævneværdig regn), hvor en våd dag sænker den markant. Det er et gennemsigtigt, fortolkeligt mål – med større vægt på luftfugtighed og vind – snarere end et officielt myndighedsindeks."
      },
      {
        "q": "Er dette et officielt brandvarsel?",
        "a": "Nej. Det er modelvejledning afledt af Open-Meteos prognosedata for at hjælpe dig med at forstå brandvejrforhold. Officielle brandfarevurderinger og afbrændingsforbud kommer fra nationale myndigheder (for eksempel et beredskab eller en skovmyndighed) og har altid forrang. Træf aldrig beslutninger om sikkerhed eller afbrænding alene ud fra denne side."
      },
      {
        "q": "Hvorfor betyder „dage siden regn“ så meget?",
        "a": "Brændselsfugten afgør, om vegetationen antændes og fører ilden videre. En lang tør periode udtørrer græs, krat og førne uanset dagens vejr, så faren bliver ved med at stige selv på en rolig dag – hvilket er grunden til, at scoren fører tørken i form af dage siden regn videre gennem udsigten."
      }
    ]
  },
  "fi": {
    "intro": {
      "lead": "Maastopalot syttyvät ja leviävät, kun neljä asiaa osuu yhteen: kuumuus, kuiva ilma, tuuli ja kasvillisuus, joka ei ole nähnyt sadetta hetkeen. Tälle ei ole yhtä valmista indeksiä, joten tämä näkymä yhdistää nämä tekijät tulkittavaksi palovaaran pistemääräksi 0–100 mille tahansa paikalle, näyttää jokaisen sen taustalla olevan tekijän ja ennustaa vaaran kehityksen tulevalle viikolle. Se on mallipohjainen arvio olosuhteiden ymmärtämiseen – ei virallinen palovaroitus. Kolme tarkistettavaa asiaa:",
      "groups": [
        {
          "label": "Palovaaran pistemäärä",
          "text": "Pistemäärä 0–100 nimetyin luokin vähäisestä äärimmäiseen, muodostettuna kuumuudesta, matalasta kosteudesta, tuulesta ja kuivuudesta, jotka vaikuttavat palon käyttäytymiseen – niin että yksi luku kertoo, kuinka altistavat olosuhteet tänään ovat."
        },
        {
          "label": "Tekijät",
          "text": "Pistemäärän taustalla olevat arvot: lämpötila, päivän matalin kosteus, huipputuuli, vesihöyryn kyllästysvajaus (kuinka janoista ilma on) ja kuinka monta päivää merkittävästä sateesta on kulunut."
        },
        {
          "label": "7 vuorokauden ennuste",
          "text": "Palovaaran pistemäärä ennustettuna tulevalle viikolle niin, että kuivuuden kertymä otetaan huomioon, jolloin kehittyvä maastopalosään jakso näkyy ennen huippuaan."
        }
      ]
    },
    "faq": [
      {
        "q": "Miten palovaaran pistemäärä lasketaan?",
        "a": "Se yhdistää maastopalon käyttäytymiseen vaikuttavat tekijät pistemääräksi 0–100: matala suhteellinen kosteus, voimakas tuuli, korkea lämpötila ja edeltävä kuivuus (päiviä merkittävästä sateesta), ja sateinen päivä laskee sitä jyrkästi. Se on läpinäkyvä, tulkittava mittari – kosteudella ja tuulella on suurempi paino – eikä virallinen viranomaisindeksi."
      },
      {
        "q": "Onko tämä virallinen palovaroitus?",
        "a": "Ei. Se on Open-Meteon ennustetiedoista johdettu mallipohjainen arvio, joka auttaa sinua ymmärtämään maastopalosään olosuhteita. Viralliset palovaaraluokitukset ja avotulen teon kiellot tulevat kansallisilta viranomaisilta (esimerkiksi pelastuslaitokselta tai metsäviranomaiselta) ja ovat aina ensisijaisia. Älä koskaan tee turvallisuutta tai avotulen tekoa koskevia päätöksiä pelkästään tämän sivun perusteella."
      },
      {
        "q": "Miksi ”päiviä sateesta” on niin tärkeää?",
        "a": "Palavan aineksen kosteus ratkaisee, syttyykö kasvillisuus ja leviääkö palo siinä. Pitkä kuiva jakso kuivattaa ruohon, pensaikon ja karikkeen päivän säästä riippumatta, joten vaara jatkaa nousuaan jopa tyynenä päivänä – siksi pistemäärä ottaa sateettomien päivien kertymän huomioon koko ennustejakson ajan."
      }
    ]
  },
  "nb": {
    "intro": {
      "lead": "Skogbranner starter og sprer seg når fire ting faller sammen: varme, tørr luft, vind og vegetasjon som ikke har sett regn på en stund. Det finnes ingen enkelt ferdig indeks for det, så denne visningen kombinerer ingrediensene til en tolkbar brannfarescore på 0–100 for et hvilket som helst sted, viser hver ingrediens bak den og fremskriver faren over den kommende uken. Det er modellveiledning for å forstå forholdene – ikke et offisielt farevarsel. Tre ting å sjekke:",
      "groups": [
        {
          "label": "Brannfarescore",
          "text": "En score på 0–100 med navngitte nivåer fra lav til ekstrem, bygget på varmen, den lave luftfuktigheten, vinden og tørken som driver brannatferden – slik at ett tall forteller deg hvor brannutsatt terrenget er i dag."
        },
        {
          "label": "Ingrediensene",
          "text": "Verdiene bak scoren: temperatur, dagens laveste luftfuktighet, toppvinden, damptrykksdefisitten (hvor tørst luften er) og hvor mange dager det er siden nevneverdig regn."
        },
        {
          "label": "Utsikter for 7 dager",
          "text": "Brannfarescoren fremskrevet gjennom den kommende uken, med tørken ført videre, slik at en tiltakende brannværperiode blir synlig før den topper seg."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvordan beregnes brannfarescoren?",
        "a": "Den kombinerer ingrediensene som driver skogbrannatferd til en score på 0–100: lav relativ luftfuktighet, sterk vind, høy temperatur og forutgående tørke (dager siden nevneverdig regn), der en våt dag senker den kraftig. Det er et transparent, tolkbart mål – med tyngre vekt på luftfuktighet og vind – snarere enn en offisiell myndighetsindeks."
      },
      {
        "q": "Er dette et offisielt farevarsel om skogbrannfare?",
        "a": "Nei. Det er modellveiledning avledet fra Open-Meteos prognosedata for å hjelpe deg med å forstå brannværforhold. Offisielle brannfarevurderinger og bålforbud kommer fra nasjonale myndigheter (for eksempel et brannvesen eller en skogmyndighet) og har alltid forrang. Ta aldri beslutninger om sikkerhet eller bålbrenning ut fra denne siden alene."
      },
      {
        "q": "Hvorfor betyr «dager siden regn» så mye?",
        "a": "Brenselfuktigheten avgjør om vegetasjonen antenner og fører ilden videre. En lang tørkeperiode tørker ut gress, kratt og strøfall uansett dagens vær, så faren fortsetter å stige selv på en rolig dag – som er grunnen til at scoren fører tørken i form av dager siden regn videre gjennom hele varselperioden."
      }
    ]
  },
  "bg": {
    "intro": {
      "lead": "Горските пожари възникват и се разпространяват, когато съвпаднат четири неща: жега, сух въздух, вятър и растителност, която отдавна не е виждала дъжд. Няма единен готов индекс за това, затова този изглед обединява тези съставки в разбираем индекс на пожарна опасност 0–100 за всяко място, показва всяка съставка зад него и проектира опасността за идната седмица. Това е моделно указание за разбиране на условията – а не официално предупреждение за пожар. Три неща, които си струва да проверите:",
      "groups": [
        {
          "label": "Индекс на пожарна опасност",
          "text": "Оценка 0–100 с именувани диапазони от ниска до екстремна, изградена от жегата, ниската влажност, вятъра и сушата, които определят поведението на огъня – така че едно число ви казва колко подготвени за пожар са условията днес."
        },
        {
          "label": "Съставките",
          "text": "Стойностите зад оценката: температура, дневният минимум на влажността, максималният вятър, дефицитът на налягането на водните пари (колко жаден е въздухът) и колко дни са минали от последния значим дъжд."
        },
        {
          "label": "Прогноза за 7 дни",
          "text": "Индексът на пожарна опасност, проектиран за идната седмица, с пренасяне на сушата напред, така че нарастващ период на пожароопасно време да се вижда, преди да достигне върха си."
        }
      ]
    },
    "faq": [
      {
        "q": "Как се изчислява индексът на пожарна опасност?",
        "a": "Той обединява съставките, които определят поведението на горските пожари, в оценка 0–100: ниска относителна влажност, силен вятър, висока температура и предшестваща суша (дни от последния значим дъжд), като дъждовен ден рязко я понижава. Това е прозрачна, разбираема мярка – с по-голяма тежест върху влажността и вятъра – а не официален индекс на някоя служба."
      },
      {
        "q": "Това официално предупреждение за пожар ли е?",
        "a": "Не. Това е моделно указание, изведено от прогнозните данни на Open-Meteo, за да ви помогне да разберете условията на пожароопасното време. Официалните оценки на пожарната опасност и забраните идват от националните служби (например пожарна служба или горско ведомство) и винаги имат предимство. Никога не вземайте решения за безопасност или палене само въз основа на тази страница."
      },
      {
        "q": "Защо „дните без дъжд“ са толкова важни?",
        "a": "Именно влажността на горимия материал решава дали растителността ще се възпламени и ще пренесе огъня. Продължителното засушаване изсушава тревата, храстите и постелята независимо от времето през деня, така че опасността продължава да расте дори в спокоен ден – затова индексът пренася сушата, измерена в дни без дъжд, през цялата прогноза."
      }
    ]
  },
  "hr": {
    "intro": {
      "lead": "Šumski požari nastaju i šire se kad se poklope četiri stvari: vrućina, suh zrak, vjetar i vegetacija koju već neko vrijeme nije smočila kiša. Za to ne postoji jedinstven gotov indeks, pa ovaj prikaz spaja te čimbenike u razumljiv indeks opasnosti od požara 0–100 za bilo koje mjesto, prikazuje svaki od njih zasebno i projicira opasnost za nadolazeći tjedan. To je modelska smjernica za razumijevanje uvjeta – a ne službeno upozorenje na požar. Tri stvari koje vrijedi provjeriti:",
      "groups": [
        {
          "label": "Indeks opasnosti od požara",
          "text": "Ocjena 0–100 s imenovanim razredima od niske do ekstremne, sastavljena od vrućine, niske vlage, vjetra i suše koji pokreću ponašanje vatre – pa vam jedan broj govori koliko su uvjeti danas spremni za požar."
        },
        {
          "label": "Čimbenici",
          "text": "Vrijednosti od kojih se ocjena sastoji: temperatura, dnevni minimum vlage, najjači vjetar, manjak tlaka vodene pare (koliko je zrak žedan) i koliko je dana prošlo od posljednje značajnije kiše."
        },
        {
          "label": "Prognoza za 7 dana",
          "text": "Indeks opasnosti od požara projiciran na nadolazeći tjedan, uz prijenos suše unaprijed, tako da se rastuće razdoblje požarnog vremena vidi prije nego dosegne vrhunac."
        }
      ]
    },
    "faq": [
      {
        "q": "Kako se izračunava indeks opasnosti od požara?",
        "a": "Spaja čimbenike koji pokreću ponašanje šumskih požara u ocjenu 0–100: nisku relativnu vlažnost, jak vjetar, visoku temperaturu i prethodnu sušu (dani od posljednje značajnije kiše), pri čemu je kišni dan naglo snižava. To je transparentna, razumljiva mjera – s većom težinom na vlazi i vjetru – a ne službeni indeks neke službe."
      },
      {
        "q": "Je li ovo službeno upozorenje na požar?",
        "a": "Ne. Ovo je modelska smjernica izvedena iz prognostičkih podataka Open-Meteo koja vam pomaže razumjeti uvjete požarnog vremena. Službene ocjene opasnosti od požara i zabrane izdaju nacionalne službe (primjerice vatrogasna služba ili šumarska uprava) i uvijek imaju prednost. Nikada ne donosite odluke o sigurnosti ili paljenju samo na temelju ove stranice."
      },
      {
        "q": "Zašto su „dani bez kiše“ toliko važni?",
        "a": "Upravo vlažnost gorivog materijala odlučuje hoće li se vegetacija zapaliti i prenijeti vatru. Duga suša isušuje travu, grmlje i listinac bez obzira na vrijeme toga dana, pa opasnost i dalje raste čak i mirnog dana – zato indeks prenosi sušu mjerenu danima bez kiše kroz cijelu prognozu."
      }
    ]
  },
  "sl": {
    "intro": {
      "lead": "Gozdni požari nastanejo in se širijo, ko se ujamejo štiri stvari: vročina, suh zrak, veter in rastlinje, ki ga že nekaj časa ni zmočil dež. Za to ni enotnega že pripravljenega indeksa, zato ta pogled združi te sestavine v razumljiv indeks požarne nevarnosti 0–100 za katero koli mesto, prikaže vsako sestavino za njim in projicira nevarnost za prihajajoči teden. To je modelsko vodilo za razumevanje razmer – ne uradno požarno opozorilo. Tri stvari, ki jih velja preveriti:",
      "groups": [
        {
          "label": "Indeks požarne nevarnosti",
          "text": "Ocena 0–100 s poimenovanimi razredi od nizke do ekstremne, sestavljena iz vročine, nizke vlage, vetra in suše, ki poganjajo vedenje ognja – tako da vam eno število pove, kako pripravljene na požar so razmere danes."
        },
        {
          "label": "Sestavine",
          "text": "Vrednosti za oceno: temperatura, dnevni minimum vlage, najmočnejši veter, primanjkljaj parnega tlaka (kako žejen je zrak) in koliko dni je minilo od zadnjega izdatnejšega dežja."
        },
        {
          "label": "Napoved za 7 dni",
          "text": "Indeks požarne nevarnosti, projiciran čez prihajajoči teden, s prenosom suše naprej, tako da je naraščajoče obdobje požarnega vremena vidno, preden doseže vrh."
        }
      ]
    },
    "faq": [
      {
        "q": "Kako se izračuna indeks požarne nevarnosti?",
        "a": "Združi sestavine, ki poganjajo vedenje gozdnih požarov, v oceno 0–100: nizko relativno vlažnost, močan veter, visoko temperaturo in predhodno sušo (dni od zadnjega izdatnejšega dežja), pri čemer jo deževen dan močno zniža. To je pregledna, razumljiva mera – z večjo težo na vlagi in vetru – ne uradni indeks kake službe."
      },
      {
        "q": "Ali je to uradno požarno opozorilo?",
        "a": "Ne. To je modelsko vodilo, izpeljano iz napovednih podatkov Open-Meteo, ki vam pomaga razumeti razmere požarnega vremena. Uradne ocene požarne nevarnosti in prepovedi izdajajo nacionalne službe (na primer gasilska služba ali gozdarska uprava) in imajo vedno prednost. Nikoli ne sprejemajte odločitev o varnosti ali kurjenju le na podlagi te strani."
      },
      {
        "q": "Zakaj so „dnevi brez dežja“ tako pomembni?",
        "a": "Prav vlažnost gorljivega materiala odloča, ali se rastlinje vname in ponese ogenj. Dolga suša izsuši travo, grmovje in listje ne glede na vreme tistega dne, zato nevarnost še naprej narašča tudi ob mirnem dnevu – zato indeks prenaša sušo, merjeno v dneh brez dežja, skozi vso napoved."
      }
    ]
  },
  "lt": {
    "intro": {
      "lead": "Miško gaisrai kyla ir plinta, kai sutampa keturi dalykai: karštis, sausas oras, vėjas ir augalija, kuri ilgą laiką nematė lietaus. Vieno paruošto indekso tam nėra, todėl šis rodinys sujungia šiuos veiksnius į interpretuojamą 0–100 gaisro pavojaus balą bet kuriai vietai, parodo kiekvieną už jo esantį veiksnį ir prognozuoja pavojų ateinančiai savaitei. Tai modelio gairės sąlygoms suprasti – ne oficialus gaisro įspėjimas. Trys dalykai, kuriuos verta patikrinti:",
      "groups": [
        {
          "label": "Gaisro pavojaus balas",
          "text": "0–100 balas su įvardytomis juostomis nuo mažo iki ekstremalaus, sudarytas iš karščio, mažos drėgmės, vėjo ir sausumo, kurie lemia gaisro elgseną – kad vienas skaičius pasakytų, kiek sąlygos paruoštos gaisrui šiandien."
        },
        {
          "label": "Veiksniai",
          "text": "Vertės už balo: temperatūra, dienos mažiausia drėgmė, didžiausias vėjas, garų slėgio deficitas (kiek oras ištroškęs) ir kiek dienų praėjo nuo reikšmingo lietaus."
        },
        {
          "label": "7 dienų prognozė",
          "text": "Gaisro pavojaus balas, prognozuojamas visai ateinančiai savaitei, perkeliant sausumą į priekį, kad kylantis gaisrinis oro laikotarpis būtų matomas dar prieš piką."
        }
      ]
    },
    "faq": [
      {
        "q": "Kaip apskaičiuojamas gaisro pavojaus balas?",
        "a": "Jis sujungia veiksnius, lemiančius miško gaisrų elgseną, į 0–100 balą: mažą santykinį drėgnį, stiprų vėją, aukštą temperatūrą ir ankstesnį sausumą (dienos nuo reikšmingo lietaus), o lietinga diena jį smarkiai sumažina. Tai skaidrus, interpretuojamas matas – didesnis svoris drėgmei ir vėjui – o ne oficialus agentūros indeksas."
      },
      {
        "q": "Ar tai oficialus gaisro įspėjimas?",
        "a": "Ne. Tai modelio gairės, gautos iš Open-Meteo prognozės duomenų, padedančios suprasti gaisrinio oro sąlygas. Oficialūs gaisro pavojaus įvertinimai ir draudimai kyla iš nacionalinių tarnybų (pavyzdžiui, priešgaisrinės tarnybos ar miškų valdybos) ir visada turi pirmenybę. Niekada nepriimkite saugumo ar deginimo sprendimų vien pagal šį puslapį."
      },
      {
        "q": "Kodėl „dienos nuo lietaus“ tokios svarbios?",
        "a": "Degiųjų medžiagų drėgnis lemia, ar augalija užsidegs ir palaikys gaisrą. Ilga sausra išdžiovina žolę, krūmus ir nuokritas nepriklausomai nuo dienos oro, todėl pavojus vis auga net ir ramią dieną – štai kodėl balas per visą prognozę perkelia dienų nuo lietaus sausumą."
      }
    ]
  },
  "lv": {
    "intro": {
      "lead": "Dabas ugunsgrēki izceļas un izplatās, kad sakrīt četras lietas: karstums, sauss gaiss, vējš un veģetācija, kas kādu laiku nav redzējusi lietu. Tam nav viena gatava indeksa, tāpēc šis skats apvieno šīs sastāvdaļas interpretējamā ugunsbīstamības rādītājā 0–100 jebkurai vietai, parāda katru aiz tā esošo sastāvdaļu un prognozē bīstamību nākamajai nedēļai. Tā ir modeļa norāde apstākļu izpratnei – nevis oficiāls ugunsgrēka brīdinājums. Trīs lietas, ko pārbaudīt:",
      "groups": [
        {
          "label": "Ugunsbīstamības rādītājs",
          "text": "Rādītājs 0–100 ar nosauktām joslām no zema līdz ekstremālam, veidots no karstuma, zema mitruma, vēja un sausuma, kas virza uguns uzvedību – tā viens skaitlis pasaka, cik sagatavoti apstākļi ir šodien."
        },
        {
          "label": "Sastāvdaļas",
          "text": "Vērtības aiz rādītāja: temperatūra, dienas zemākais mitrums, maksimālais vējš, ūdens tvaika spiediena deficīts (cik izslāpis ir gaiss) un cik dienas pagājušas kopš nozīmīga lietus."
        },
        {
          "label": "7 dienu prognoze",
          "text": "Ugunsbīstamības rādītājs, prognozēts nākamajai nedēļai, pārnesot sausumu uz priekšu, lai augošs ugunsbīstamu laikapstākļu periods būtu redzams pirms tā maksimuma."
        }
      ]
    },
    "faq": [
      {
        "q": "Kā tiek aprēķināts ugunsbīstamības rādītājs?",
        "a": "Tas apvieno sastāvdaļas, kas virza dabas ugunsgrēku uzvedību, vienā rādītājā 0–100: zems relatīvais mitrums, stiprs vējš, augsta temperatūra un iepriekšējais sausums (dienas kopš nozīmīga lietus), turklāt lietaina diena to strauji pazemina. Tas ir caurskatāms, interpretējams mērs – ar lielāku svaru mitrumam un vējam –, nevis oficiāls iestādes indekss."
      },
      {
        "q": "Vai šis ir oficiāls ugunsgrēka brīdinājums?",
        "a": "Nē. Tā ir no Open-Meteo prognozes datiem atvasināta modeļa norāde, kas palīdz izprast ugunsbīstamos laikapstākļus. Oficiālos ugunsbīstamības novērtējumus un ugunskuru kurināšanas aizliegumus izdod valsts iestādes (piemēram, ugunsdzēsības dienests vai mežsaimniecības iestāde), un tiem vienmēr ir priekšroka. Nekad nepieņemiet lēmumus par drošību vai ugunskura kurināšanu, balstoties tikai uz šo lapu."
      },
      {
        "q": "Kāpēc „dienas kopš lietus“ ir tik būtiskas?",
        "a": "Degmateriāla mitrums nosaka, vai veģetācija aizdegas un pārnes uguni. Ilgs sauss periods izžāvē zāli, krūmājus un nobiras neatkarīgi no dienas laikapstākļiem, tāpēc bīstamība turpina augt pat mierīgā dienā – tieši tāpēc rādītājs pārnes dienu kopš lietus sausumu uz priekšu cauri prognozei."
      }
    ]
  },
  "et": {
    "intro": {
      "lead": "Maastikupõlengud saavad alguse ja levivad, kui neli asja langeb kokku: kuumus, kuiv õhk, tuul ja taimestik, mis pole tükk aega vihma näinud. Selleks pole ühtainsat valmis indeksit, seega ühendab see vaade need koostisosad tõlgendatavaks tuleohu skooriks 0–100 mis tahes asukohale, näitab iga selle taga olevat koostisosa ja prognoosib ohtu üle tuleva nädala. See on mudelipõhine juhis tingimuste mõistmiseks – mitte ametlik tuleohu hoiatus. Kolm asja, mida kontrollida:",
      "groups": [
        {
          "label": "Tuleohu skoor",
          "text": "Skoor 0–100 nimetatud vahemikega väikesest äärmuslikuni, koostatuna kuumusest, madalast õhuniiskusest, tuulest ja kuivusest, mis juhivad tule käitumist – nii et üksainus arv ütleb, kui valmis on tingimused täna."
        },
        {
          "label": "Koostisosad",
          "text": "Skoori taga olevad väärtused: temperatuur, päeva madalaim õhuniiskus, tipptuul, veeauru rõhudefitsiit (kui janune õhk on) ja mitu päeva on möödunud märkimisväärsest vihmast."
        },
        {
          "label": "7 päeva väljavaade",
          "text": "Tuleohu skoor prognoosituna üle tuleva nädala, kandes kuivust edasi, nii et süvenev tuleohtliku ilma periood on näha enne tippu jõudmist."
        }
      ]
    },
    "faq": [
      {
        "q": "Kuidas tuleohu skoor välja arvutatakse?",
        "a": "See ühendab maastikupõlengu käitumist juhtivad koostisosad skooriks 0–100: madal suhteline õhuniiskus, tugev tuul, kõrge temperatuur ja eelnev kuivus (päevi märkimisväärsest vihmast), kusjuures vihmane päev langetab seda järsult. See on läbipaistev, tõlgendatav näitaja – suurema kaaluga õhuniiskusel ja tuulel – mitte ametlik asutuse indeks."
      },
      {
        "q": "Kas see on ametlik tuleohu hoiatus?",
        "a": "Ei. See on Open-Meteo prognoosiandmetest tuletatud mudelipõhine juhis, mis aitab sul mõista tuleohtliku ilma tingimusi. Ametlikud tuleohu hinnangud ja tuletegemise keelud tulevad riiklikelt asutustelt (näiteks päästeametilt või metsandusametilt) ja on alati ülimuslikud. Ära kunagi tee ohutus- ega tuletegemise otsuseid ainuüksi selle lehe põhjal."
      },
      {
        "q": "Miks on „päevi vihmast“ nii oluline?",
        "a": "Põlevmaterjali niiskus otsustab, kas taimestik süttib ja kannab tuld edasi. Pikk kuiv periood kuivatab rohu, võsa ja varise olenemata päeva ilmast, nii et oht kasvab isegi vaiksel päeval – seepärast kannab skoor vihmast möödunud päevade kuivust edasi läbi väljavaate."
      }
    ]
  },
  "ca": {
    "intro": {
      "lead": "Els incendis s'inicien i es propaguen quan s'alineen quatre coses: calor, aire sec, vent i vegetació que fa temps que no veu la pluja. No hi ha cap índex únic ja fet per a això, així que aquesta vista combina aquests ingredients en un índex de perill d'incendi interpretable de 0–100 per a qualsevol lloc, mostra cada ingredient que hi ha al darrere i projecta el perill al llarg de la setmana vinent. És una orientació de model per entendre les condicions — no un avís oficial d'incendi. Tres coses a comprovar:",
      "groups": [
        {
          "label": "Índex de perill d'incendi",
          "text": "Un índex de 0–100 amb nivells amb nom, del baix a l'extrem, construït a partir de la calor, la baixa humitat, el vent i la sequedat que governen el comportament del foc — així un sol nombre et diu com de propícies són les condicions avui."
        },
        {
          "label": "Els ingredients",
          "text": "Els valors darrere de l'índex: la temperatura, la humitat mínima del dia, el vent màxim, el dèficit de pressió de vapor (com d'assedegat està l'aire) i quants dies han passat des d'una pluja significativa."
        },
        {
          "label": "Previsió a 7 dies",
          "text": "L'índex de perill d'incendi projectat al llarg de la setmana vinent, amb la sequedat arrossegada, de manera que un episodi de meteorologia d'incendis en formació és visible abans del seu punt màxim."
        }
      ]
    },
    "faq": [
      {
        "q": "Com es calcula l'índex de perill d'incendi?",
        "a": "Combina els ingredients que governen el comportament dels incendis en un índex de 0–100: baixa humitat relativa, vent fort, temperatura elevada i sequedat prèvia (dies des d'una pluja significativa), amb un dia plujós que el fa baixar amb força. És una mesura transparent i interpretable — amb més pes sobre la humitat i el vent — més que no pas un índex oficial d'una agència."
      },
      {
        "q": "Això és un avís oficial d'incendi?",
        "a": "No. És una orientació de model derivada de les dades de previsió d'Open-Meteo per ajudar-te a entendre les condicions de la meteorologia d'incendis. Les classificacions i prohibicions oficials de perill d'incendi provenen de les agències nacionals (per exemple, un servei de bombers o una autoritat forestal) i sempre tenen prioritat. No prenguis mai decisions de seguretat o de crema només a partir d'aquesta pàgina."
      },
      {
        "q": "Per què els «dies sense pluja» importen tant?",
        "a": "La humitat del combustible és el que decideix si la vegetació s'inflama i propaga el foc. Un període sec llarg asseca l'herba, la brossa i la fullaraca independentment del temps del dia, de manera que el perill continua pujant fins i tot en un dia calmat — per això l'índex arrossega la sequedat (dies sense pluja) al llarg de tota la previsió."
      }
    ]
  },
  "is": {
    "intro": {
      "lead": "Gróðureldar kvikna og breiðast út þegar fjórir þættir falla saman: hiti, þurrt loft, vindur og gróður sem hefur ekki séð rigningu um hríð. Enginn einn tilbúinn stuðull er til fyrir þetta, svo þessi sýn sameinar þættina í túlkanlegt gróðureldahættustig á kvarðanum 0–100 fyrir hvaða stað sem er, sýnir hvern þátt að baki því og varpar hættunni yfir komandi viku. Þetta er líkanleiðsögn til að skilja aðstæður – ekki opinber gróðureldaviðvörun. Þrennt til að athuga:",
      "groups": [
        {
          "label": "Gróðureldahættustig",
          "text": "Kvarði 0–100 með nefndum flokkum frá lítilli upp í gífurlega, byggður á hita, lágum raka, vindi og þurrki sem knýja hegðun eldsins – svo ein tala segir þér hversu tilbúnar aðstæðurnar eru í dag."
        },
        {
          "label": "Þættirnir",
          "text": "Gildin að baki stiginu: hitastig, lægsti raki dagsins, hámarksvindur, gufuþrýstingshallinn (hversu þyrst loftið er) og hversu margir dagar eru liðnir frá merkjanlegri rigningu."
        },
        {
          "label": "7 daga horfur",
          "text": "Gróðureldahættustigið varpað yfir komandi viku, þar sem þurrkurinn er borinn áfram, svo að vaxandi gróðureldaveðurkafli sést áður en hann nær hámarki."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvernig er gróðureldahættustigið reiknað?",
        "a": "Það sameinar þættina sem knýja hegðun gróðurelda í stig á kvarðanum 0–100: lágan hlutfallslegan raka, sterkan vind, háan hita og undanfarandi þurrk (daga frá merkjanlegri rigningu), þar sem votur dagur lækkar það verulega. Þetta er gagnsær, túlkanlegur mælikvarði – með meiri vægi á raka og vind – frekar en opinber stuðull yfirvalda."
      },
      {
        "q": "Er þetta opinber gróðureldaviðvörun?",
        "a": "Nei. Þetta er líkanleiðsögn unnin úr spágögnum Open-Meteo til að hjálpa þér að skilja aðstæður gróðureldaveðurs. Opinbert mat á gróðureldahættu og bálbönn koma frá landsyfirvöldum (til dæmis slökkviliði eða skógræktaryfirvöldum) og hafa ávallt forgang. Taktu aldrei ákvarðanir um öryggi eða bálkyndingu eingöngu út frá þessari síðu."
      },
      {
        "q": "Hvers vegna skiptir „dagar frá rigningu“ svona miklu máli?",
        "a": "Raki eldsmatarins ræður því hvort gróður kviknar og ber eldinn áfram. Langur þurrkakafli þurrkar gras, kjarr og sinu óháð veðri dagsins, svo hættan heldur áfram að aukast jafnvel á lygnum degi – og þess vegna ber stigið þurrkinn í formi daga frá rigningu áfram í gegnum horfurnar."
      }
    ]
  },
  "tr": {
    "intro": {
      "lead": "Orman yangınları dört şey bir araya geldiğinde çıkar ve yayılır: sıcaklık, kuru hava, rüzgâr ve bir süredir yağmur görmemiş bitki örtüsü. Bunun için tek bir hazır endeks yoktur; bu nedenle bu görünüm, söz konusu bileşenleri herhangi bir konum için yorumlanabilir bir 0–100 yangın tehlike puanında birleştirir, arkasındaki her bileşeni gösterir ve tehlikeyi önümüzdeki hafta boyunca öngörür. Bu, koşulları anlamaya yönelik bir model değerlendirmesidir – resmî bir yangın uyarısı değildir. Kontrol edilecek üç şey:",
      "groups": [
        {
          "label": "Yangın tehlike puanı",
          "text": "Düşükten aşırıya kadar adlandırılmış bantlara sahip 0–100 puan; yangın davranışını yönlendiren sıcaklık, düşük nem, rüzgâr ve kuruluktan oluşturulur – böylece tek bir sayı bugün koşulların yangına ne kadar elverişli olduğunu söyler."
        },
        {
          "label": "Bileşenler",
          "text": "Puanın ardındaki değerler: sıcaklık, günün en düşük nemi, en yüksek rüzgâr, buhar basıncı açığı (havanın ne kadar susamış olduğu) ve kayda değer yağmurdan bu yana kaç gün geçtiği."
        },
        {
          "label": "7 günlük görünüm",
          "text": "Kuraklığı ileri taşıyarak önümüzdeki hafta boyunca öngörülen yangın tehlike puanı; böylece oluşmakta olan bir yangına elverişli hava dönemi zirveye ulaşmadan önce görünür hale gelir."
        }
      ]
    },
    "faq": [
      {
        "q": "Yangın tehlike puanı nasıl hesaplanır?",
        "a": "Orman yangını davranışını yönlendiren bileşenleri 0–100 puanda birleştirir: düşük bağıl nem, güçlü rüzgâr, yüksek sıcaklık ve önceki kuruluk (kayda değer yağmurdan bu yana geçen günler); yağışlı bir gün puanı belirgin şekilde düşürür. Bu, resmî bir kurum endeksinden çok şeffaf, yorumlanabilir bir ölçüdür – nem ve rüzgâra daha fazla ağırlık verir."
      },
      {
        "q": "Bu resmî bir yangın uyarısı mı?",
        "a": "Hayır. Bu, yangına elverişli hava koşullarını anlamanıza yardımcı olmak için Open-Meteo tahmin verilerinden türetilmiş bir model değerlendirmesidir. Resmî yangın tehlike derecelendirmeleri ve yasaklar ulusal kurumlardan (örneğin bir itfaiye veya orman idaresi) gelir ve her zaman önceliklidir. Güvenlik veya ateş yakma kararlarını asla yalnızca bu sayfaya dayanarak vermeyin."
      },
      {
        "q": "“Yağmurdan bu yana geçen gün” neden bu kadar önemli?",
        "a": "Bitki örtüsünün tutuşup tutuşmayacağını ve yangını taşıyıp taşımayacağını yakıt nemi belirler. Uzun bir kurak dönem, günün havasından bağımsız olarak otu, çalıyı ve ölü örtüyü kurutur; bu yüzden tehlike sakin bir günde bile artmaya devam eder – puanın yağmurdan bu yana geçen gün kuruluğunu görünüm boyunca taşımasının nedeni budur."
      }
    ]
  },
  "ar": {
    "intro": {
      "lead": "تندلع حرائق الغابات وتنتشر حين تتوافق أربعة عوامل: الحرارة، والهواء الجاف، والرياح، وغطاء نباتي لم ير المطر منذ فترة. لا يوجد مؤشر جاهز واحد لذلك، لذا يجمع هذا العرض تلك المكوّنات في درجة خطر حرائق قابلة للتفسير من 0–100 لأي موقع، ويُظهر كل مكوّن وراءها، ويتوقّع الخطر على مدى الأسبوع القادم. إنه إرشاد نموذجي لفهم الظروف — وليس تحذيرًا رسميًا من الحرائق. ثلاثة أمور ينبغي فحصها:",
      "groups": [
        {
          "label": "درجة خطر الحرائق",
          "text": "درجة من 0–100 بنطاقات مُسمّاة من منخفض إلى شديد، تُبنى من الحرارة وانخفاض الرطوبة والرياح والجفاف التي تحكم سلوك الحريق — فيخبرك رقم واحد بمدى تهيّؤ الظروف اليوم."
        },
        {
          "label": "المكوّنات",
          "text": "القيم وراء الدرجة: درجة الحرارة، وأدنى رطوبة في اليوم، وأقصى رياح، وعجز ضغط البخار (مدى عطش الهواء)، وعدد الأيام منذ آخر مطر معتبر."
        },
        {
          "label": "توقعات سبعة أيام",
          "text": "درجة خطر الحرائق متوقَّعة على مدى الأسبوع القادم مع ترحيل الجفاف إلى الأمام، بحيث تظهر فترة طقس الحرائق المتصاعدة قبل بلوغها ذروتها."
        }
      ]
    },
    "faq": [
      {
        "q": "كيف تُحتسب درجة خطر الحرائق؟",
        "a": "تجمع المكوّنات التي تحكم سلوك حرائق الغابات في درجة من 0–100: انخفاض الرطوبة النسبية، والرياح القوية، وارتفاع الحرارة، والجفاف السابق (الأيام منذ آخر مطر معتبر)، مع خفضها بشدة في يوم ماطر. إنها مقياس شفّاف وقابل للتفسير — بوزن أكبر للرطوبة والرياح — وليست مؤشرًا رسميًا صادرًا عن هيئة."
      },
      {
        "q": "هل هذا تحذير رسمي من الحرائق؟",
        "a": "لا. إنه إرشاد نموذجي مشتقّ من بيانات توقعات Open-Meteo لمساعدتك على فهم ظروف طقس الحرائق. تصنيفات خطر الحرائق الرسمية وقرارات الحظر تصدر عن الهيئات الوطنية (مثل جهاز الإطفاء أو هيئة الغابات) ولها الأولوية دائمًا. لا تتّخذ أبدًا قرارات تتعلق بالسلامة أو إشعال النار استنادًا إلى هذه الصفحة وحدها."
      },
      {
        "q": "لماذا تُعدّ «الأيام منذ آخر مطر» بالغة الأهمية؟",
        "a": "رطوبة الوقود النباتي هي ما يحدّد إن كان الغطاء النباتي سيشتعل ويحمل الحريق. فترة جفاف طويلة تُجفّف العشب والشجيرات والفُتات بصرف النظر عن طقس اليوم، فيظل الخطر يتصاعد حتى في يوم هادئ — ولهذا تحمل الدرجة جفاف الأيام منذ آخر مطر عبر التوقعات."
      }
    ]
  },
  "fa": {
    "intro": {
      "lead": "آتش‌سوزی‌های طبیعی زمانی آغاز می‌شوند و گسترش می‌یابند که چهار چیز کنار هم قرار گیرند: گرما، هوای خشک، باد و پوششی گیاهی که مدتی است بارش ندیده است. شاخص آماده‌ای یگانه برای آن وجود ندارد، از این‌رو این نما این اجزا را برای هر مکانی در یک امتیاز خطر آتش‌سوزی قابل‌تفسیر 0–100 ترکیب می‌کند، هر جزء پشت آن را نشان می‌دهد و خطر را در هفته پیش‌رو پیش‌بینی می‌کند. این راهنمای مدل برای درک شرایط است — نه هشدار رسمی آتش‌سوزی. سه چیز که باید بررسی شوند:",
      "groups": [
        {
          "label": "امتیاز خطر آتش‌سوزی",
          "text": "امتیازی 0–100 با رده‌های نام‌گذاری‌شده از کم تا بحرانی، برآمده از گرما، رطوبت پایین، باد و خشکی که رفتار آتش را رقم می‌زنند — تا یک عدد بگوید شرایط امروز چقدر آماده است."
        },
        {
          "label": "اجزا",
          "text": "مقادیر پشت امتیاز: دما، کمینه رطوبت روز، بیشینه باد، کمبود فشار بخار (میزان تشنگی هوا) و اینکه چند روز از آخرین بارش قابل‌توجه گذشته است."
        },
        {
          "label": "چشم‌انداز 7 روزه",
          "text": "امتیاز خطر آتش‌سوزی که در سراسر هفته پیش‌رو پیش‌بینی می‌شود و خشکی را به جلو منتقل می‌کند، تا یک دوره روبه‌رشد هوای آتش‌سوزی پیش از رسیدن به اوج آشکار شود."
        }
      ]
    },
    "faq": [
      {
        "q": "امتیاز خطر آتش‌سوزی چگونه محاسبه می‌شود؟",
        "a": "اجزایی را که رفتار آتش‌سوزی طبیعی را رقم می‌زنند در امتیازی 0–100 ترکیب می‌کند: رطوبت نسبی پایین، باد شدید، دمای بالا و خشکی پیشین (روزهای گذشته از آخرین بارش قابل‌توجه)، در حالی که یک روز بارانی آن را به‌شدت پایین می‌آورد. این سنجه‌ای شفاف و قابل‌تفسیر است — با وزن بیشتر بر رطوبت و باد — و نه شاخصی رسمی از یک سازمان."
      },
      {
        "q": "آیا این یک هشدار رسمی آتش‌سوزی است؟",
        "a": "نه. این راهنمای مدل است که از داده‌های پیش‌بینی Open-Meteo مشتق شده تا به شما در درک شرایط هوای آتش‌سوزی کمک کند. رتبه‌بندی‌های رسمی خطر آتش‌سوزی و ممنوعیت‌ها از سوی سازمان‌های ملی (برای مثال سازمان آتش‌نشانی یا اداره جنگل‌ها) صادر می‌شوند و همیشه اولویت دارند. هرگز تصمیم‌های ایمنی یا روشن‌کردن آتش را تنها بر پایه این صفحه نگیرید."
      },
      {
        "q": "چرا «روزهای گذشته از بارش» این‌قدر مهم است؟",
        "a": "رطوبت سوخت گیاهی تعیین می‌کند که آیا پوشش گیاهی مشتعل می‌شود و آتش را حمل می‌کند یا نه. دوره خشکی طولانی، علف و بوته و خاشاک را فارغ از هوای آن روز خشک می‌کند، بنابراین خطر حتی در روزی آرام هم بالا می‌رود — و به همین دلیل امتیاز، خشکی روزهای گذشته از بارش را در سراسر چشم‌انداز حمل می‌کند."
      }
    ]
  },
  "ja": {
    "intro": {
      "lead": "山火事は四つの要素がそろったときに発生し、広がります。暑さ、乾いた空気、風、そしてしばらく雨が降っていない植生です。そのための既製の単一指標は存在しないため、この画面はこれらの構成要素をあらゆる地点向けの解釈しやすい0〜100の火災危険度スコアにまとめ、その背後の各要素を示し、危険度を今後1週間にわたって投影します。これは状況を理解するためのモデルの目安であり、公式の火災警報ではありません。確認すべき三点：",
      "groups": [
        {
          "label": "火災危険度スコア",
          "text": "低いから極めて高いまで名前付きの区分を持つ0〜100のスコア。火の挙動を左右する暑さ・低い湿度・風・乾燥から構成され、一つの数値で今日の条件がどれほど整っているかを示します。"
        },
        {
          "label": "構成要素",
          "text": "スコアの背後にある値：気温、その日の最低湿度、最大風、飽差（空気がどれだけ水分を欲しているか）、そしてまとまった降雨から何日が経過したか。"
        },
        {
          "label": "7日間の見通し",
          "text": "乾燥を先へと引き継ぎながら今後1週間にわたって投影した火災危険度スコア。高まりつつある火災気象の局面がピークに達する前に見えるようにします。"
        }
      ]
    },
    "faq": [
      {
        "q": "火災危険度スコアはどのように算出されますか？",
        "a": "山火事の挙動を左右する構成要素を0〜100のスコアにまとめます。低い相対湿度、強い風、高い気温、そして先行する乾燥（まとまった降雨からの経過日数）で、雨の日は大きく引き下げます。公式機関の指標ではなく、湿度と風に重みを置いた透明で解釈しやすい指標です。"
      },
      {
        "q": "これは公式の火災警報ですか？",
        "a": "いいえ。これは火災気象の状況を理解できるよう、Open-Meteoの予報データから導いたモデルの目安です。公式の火災危険度評価や禁止措置は各国の機関（例えば消防機関や森林当局）から発表され、常に優先されます。安全や火入れの判断をこのページだけで決して行わないでください。"
      },
      {
        "q": "「降雨からの経過日数」がこれほど重要なのはなぜですか？",
        "a": "植生が発火し火を広げるかを決めるのは燃料水分です。長い乾燥期はその日の天気に関わらず草・低木・落ち葉を乾かすため、穏やかな日でも危険度は上がり続けます。だからこそスコアは降雨からの経過日数による乾燥を見通し全体へ引き継ぎます。"
      }
    ]
  },
  "zh": {
    "intro": {
      "lead": "当四个条件同时具备时，野火便会发生并蔓延：高温、干燥空气、风力，以及一段时间未见降雨的植被。目前没有单一的现成指数，因此本视图将这些要素综合为适用于任意地点的可解读0–100火险评分，展示其背后的每一项要素，并预测未来一周的火险。它是用于理解状况的模型参考，并非官方火灾预警。需查看三点：",
      "groups": [
        {
          "label": "火险评分",
          "text": "分为从低到极高各等级的0–100评分，由驱动火行为的高温、低湿度、风力和干旱综合而成——用一个数字告诉你今天的条件已经积聚到何种程度。"
        },
        {
          "label": "构成要素",
          "text": "评分背后的数值：气温、当日最低湿度、最大风速、饱和水汽压差（空气“吸水”的强烈程度），以及距上次有效降雨已有多少天。"
        },
        {
          "label": "7天展望",
          "text": "将干旱程度向后延续，预测未来一周的火险评分，使正在积聚的火险天气过程在达到峰值前就能显现。"
        }
      ]
    },
    "faq": [
      {
        "q": "火险评分是如何计算的？",
        "a": "它把驱动野火行为的各项要素综合为0–100评分：低相对湿度、强风、高气温以及前期干旱（距上次有效降雨的天数），而下雨的一天会大幅拉低评分。它是一项透明、可解读的度量——对湿度和风力赋予更高权重——而非官方机构的指数。"
      },
      {
        "q": "这是官方火灾预警吗？",
        "a": "不是。这是由Open-Meteo预报数据推导出的模型参考，用于帮助你理解火险天气状况。官方火险等级和禁令由国家机构（例如消防部门或林业主管部门）发布，始终具有优先地位。切勿仅凭本页面做出任何安全或用火决策。"
      },
      {
        "q": "“距上次降雨天数”为何如此重要？",
        "a": "可燃物含水率决定着植被是否会起火并让火势蔓延。长期干旱会使草、灌木和枯落物变干，无论当日天气如何，因此即便在无风的日子火险也会持续攀升——这正是评分将距上次降雨天数所代表的干旱贯穿至整个展望的原因。"
      }
    ]
  },
  "ko": {
    "intro": {
      "lead": "산불은 네 가지가 맞물릴 때 발생하고 번집니다: 더위, 건조한 공기, 바람, 그리고 한동안 비를 보지 못한 식생입니다. 이를 위한 단일한 기성 지수는 없으므로, 이 화면은 그 구성 요소들을 어느 지점에나 적용되는 해석 가능한 0–100 화재 위험 점수로 결합하고, 그 뒤의 각 요소를 보여 주며, 다가오는 한 주 동안의 위험을 내다봅니다. 이는 상황을 이해하기 위한 모델 참고 지표이며 공식 화재 경보가 아닙니다. 확인할 세 가지:",
      "groups": [
        {
          "label": "화재 위험 점수",
          "text": "낮음부터 극심까지 이름 붙은 구간을 가진 0–100 점수로, 화재 거동을 좌우하는 더위, 낮은 습도, 바람, 건조로 구성되어 하나의 숫자로 오늘 조건이 얼마나 무르익었는지 알려 줍니다."
        },
        {
          "label": "구성 요소",
          "text": "점수 뒤의 값들: 기온, 그날의 최저 습도, 최대 바람, 증기압 부족(공기가 수분을 얼마나 갈구하는지), 그리고 의미 있는 강우 이후 며칠이 지났는지."
        },
        {
          "label": "7일 전망",
          "text": "건조도를 앞으로 이어가며 다가오는 한 주에 걸쳐 내다본 화재 위험 점수로, 형성 중인 화재 기상 국면이 정점에 이르기 전에 드러나도록 합니다."
        }
      ]
    },
    "faq": [
      {
        "q": "화재 위험 점수는 어떻게 산출되나요?",
        "a": "산불 거동을 좌우하는 구성 요소들을 0–100 점수로 결합합니다: 낮은 상대습도, 강한 바람, 높은 기온, 그리고 선행 건조(의미 있는 강우 이후 경과 일수)이며, 비 오는 날은 점수를 크게 낮춥니다. 이는 공식 기관 지수가 아니라 습도와 바람에 더 큰 가중치를 둔 투명하고 해석 가능한 척도입니다."
      },
      {
        "q": "이것은 공식 화재 경보인가요?",
        "a": "아니요. 이는 화재 기상 상황을 이해하도록 돕기 위해 Open-Meteo 예보 데이터에서 도출한 모델 참고 지표입니다. 공식 화재 위험 등급과 금지 조치는 국가 기관(예: 소방 기관이나 산림 당국)에서 발표하며 언제나 우선합니다. 안전이나 소각에 관한 결정을 이 페이지만으로 절대 내리지 마세요."
      },
      {
        "q": "'강우 후 경과 일수'가 왜 그렇게 중요한가요?",
        "a": "식생이 발화하여 불을 옮길지를 결정하는 것은 연료 습도입니다. 긴 건조기는 그날의 날씨와 무관하게 풀, 덤불, 낙엽을 말리므로, 잔잔한 날에도 위험은 계속 높아집니다. 그래서 점수는 강우 후 경과 일수에 따른 건조를 전망 전체로 이어갑니다."
      }
    ]
  },
  "vi": {
    "intro": {
      "lead": "Cháy rừng bùng phát và lan rộng khi bốn yếu tố hội tụ: nắng nóng, không khí khô, gió và thảm thực vật đã lâu chưa gặp mưa. Không có một chỉ số làm sẵn duy nhất cho điều này, nên khung nhìn này kết hợp những thành phần đó thành một điểm nguy cơ cháy 0–100 có thể diễn giải cho bất kỳ nơi nào, hiển thị từng thành phần đằng sau nó và chiếu nguy cơ trong tuần tới. Đây là tham chiếu từ mô hình để hiểu điều kiện — không phải cảnh báo cháy chính thức. Ba điều cần kiểm tra:",
      "groups": [
        {
          "label": "Điểm nguy cơ cháy",
          "text": "Một điểm 0–100 với các mức có tên gọi từ thấp đến cực kỳ cao, được tạo từ nắng nóng, độ ẩm thấp, gió và độ khô chi phối cách đám cháy diễn biến — để một con số cho biết điều kiện hôm nay đã sẵn sàng đến mức nào."
        },
        {
          "label": "Các thành phần",
          "text": "Những giá trị đằng sau điểm số: nhiệt độ, độ ẩm thấp nhất trong ngày, gió mạnh nhất, thâm hụt áp suất hơi nước (mức độ khát của không khí) và đã bao nhiêu ngày kể từ trận mưa đáng kể."
        },
        {
          "label": "Dự báo 7 ngày",
          "text": "Điểm nguy cơ cháy được chiếu suốt tuần tới, mang độ khô tiến về phía trước, để một đợt thời tiết cháy rừng đang hình thành hiện rõ trước khi lên đỉnh."
        }
      ]
    },
    "faq": [
      {
        "q": "Điểm nguy cơ cháy được tính như thế nào?",
        "a": "Nó kết hợp các thành phần chi phối diễn biến cháy rừng thành một điểm 0–100: độ ẩm tương đối thấp, gió mạnh, nhiệt độ cao và độ khô trước đó (số ngày kể từ trận mưa đáng kể), với một ngày mưa sẽ hạ điểm mạnh. Đây là một thước đo minh bạch, có thể diễn giải — nghiêng trọng số về độ ẩm và gió — chứ không phải chỉ số chính thức của cơ quan."
      },
      {
        "q": "Đây có phải cảnh báo cháy chính thức không?",
        "a": "Không. Đây là tham chiếu từ mô hình được suy ra từ dữ liệu dự báo Open-Meteo nhằm giúp bạn hiểu điều kiện thời tiết cháy rừng. Các xếp hạng nguy cơ cháy và lệnh cấm chính thức đến từ cơ quan quốc gia (ví dụ lực lượng cứu hỏa hay cơ quan kiểm lâm) và luôn được ưu tiên. Đừng bao giờ đưa ra quyết định về an toàn hay đốt lửa chỉ dựa vào trang này."
      },
      {
        "q": "Vì sao “số ngày kể từ khi mưa” lại quan trọng đến vậy?",
        "a": "Độ ẩm vật liệu cháy là yếu tố quyết định thảm thực vật có bắt lửa và duy trì đám cháy hay không. Một đợt khô kéo dài làm khô cỏ, cây bụi và lớp lá rụng bất kể thời tiết trong ngày, nên nguy cơ vẫn tăng ngay cả trong ngày lặng gió — đó là lý do điểm số mang độ khô theo số ngày kể từ khi mưa xuyên suốt dự báo."
      }
    ]
  }
};
