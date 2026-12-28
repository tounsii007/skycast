// AUTO-GENERATED — native translations of the /uv-index hub intro + FAQ in 32 languages.
// Regenerate with scratchpad/i18n-src/uv/assemble.mjs. EN + DE stay inline in view-seo.ts.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";
export const UV_VIEW_LOCALES: Record<string, { intro: ViewIntroContent; faq: ViewFaqItem[] }> = {
  "fr": {
    "intro": {
      "lead": "L'indice UV indique la puissance du rayonnement ultraviolet du soleil — la part qui brûle la peau et les yeux — sur une échelle où 3 et plus justifie déjà une protection et où 8 et plus est intense. Cette vue lit l'indice UV actuel, la référence par ciel clair, le pic du jour et son heure, les heures où protéger votre peau, ainsi que les maximums quotidiens de la semaine à venir, le tout sur l'échelle de couleur de l'OMS. Le tout depuis Open-Meteo, dans le monde entier. Trois choses à vérifier\u00a0:",
      "groups": [
        {
          "label": "UV actuel et catégorie",
          "text": "L'indice UV du moment avec sa catégorie OMS (de faible à extrême) et le conseil de protection solaire correspondant, plus la valeur par ciel clair pour voir la part que les nuages retirent actuellement."
        },
        {
          "label": "Pic et fenêtre de protection",
          "text": "L'UV le plus élevé du jour et l'heure locale à laquelle il est atteint, ainsi que la fenêtre de protection — la plage d'heures où l'UV atteint 3 ou plus, quand l'ombre, la crème solaire, un chapeau et des lunettes de soleil valent la peine."
        },
        {
          "label": "Prévision sur 7 jours",
          "text": "L'UV maximal quotidien pour la semaine à venir sur l'échelle de couleur, afin de planifier facilement une série de journées de fort ensoleillement."
        }
      ]
    },
    "faq": [
      {
        "q": "À partir de quel indice UV faut-il se protéger du soleil\u00a0?",
        "a": "À partir d'un UV de 3 (modéré), l'OMS conseille de se protéger\u00a0: ombre en milieu de journée, crème solaire, chapeau et lunettes de soleil. À 6–7 (élevé) et surtout à 8+ (très élevé à extrême), la peau non protégée peut brûler vite, il faut donc limiter le soleil de midi. La page marque la fenêtre de protection — les heures où l'UV atteint 3 ou plus aujourd'hui."
      },
      {
        "q": "Pourquoi l'indice UV est-il élevé même quand il fait frais\u00a0?",
        "a": "L'UV dépend de la hauteur du soleil et de la couche d'ozone, et non de la température. Une journée fraîche et claire en altitude ou sur la côte peut afficher un indice UV plus élevé qu'un après-midi chaud et voilé — c'est pourquoi c'est l'UV, et non la chaleur, qui guide la protection solaire. La neige, le sable et l'eau réfléchissent aussi l'UV et augmentent l'exposition."
      },
      {
        "q": "Qu'est-ce que la valeur UV par ciel clair\u00a0?",
        "a": "C'est l'indice UV que le ciel donnerait sans aucun nuage. En la comparant à l'UV réel, on voit la part que les nuages retirent actuellement — un grand écart signifie que les nuages atténuent le rayonnement, tandis que par ciel clair les deux coïncident et tout l'UV atteint le sol."
      }
    ]
  },
  "es": {
    "intro": {
      "lead": "El índice UV indica cómo de intensa es la radiación ultravioleta del sol —la parte que quema la piel y los ojos— en una escala en la que 3 o más ya exige protección y 8 o más es intensa. Esta vista muestra el índice UV actual, la referencia con cielo despejado, el pico de hoy y cuándo se alcanza, las horas en que conviene proteger la piel y los máximos diarios de la próxima semana, todo en la escala de color de la OMS. Todo desde Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
      "groups": [
        {
          "label": "UV actual y categoría",
          "text": "El índice UV del momento con su categoría de la OMS (de bajo a extremo) y el consejo de protección solar correspondiente, más el valor con cielo despejado para ver cuánto están rebajando las nubes ahora mismo."
        },
        {
          "label": "Pico y franja de protección",
          "text": "El UV más alto de hoy y la hora local a la que se alcanza, y la franja de protección: el tramo de horas en que el UV se sitúa en 3 o más, cuando merecen la pena la sombra, la crema solar, el sombrero y las gafas de sol."
        },
        {
          "label": "Previsión a 7 días",
          "text": "El UV máximo diario de la próxima semana en la escala de color, para planificar con facilidad una racha de días de sol intenso."
        }
      ]
    },
    "faq": [
      {
        "q": "¿A partir de qué índice UV necesito protección solar?",
        "a": "A partir de un UV de 3 (moderado), la OMS aconseja protegerse: sombra en torno al mediodía, crema solar, sombrero y gafas de sol. A 6–7 (alto) y sobre todo a 8+ (muy alto a extremo) la piel sin protección puede quemarse deprisa, así que limita el sol del mediodía. La página marca la franja de protección: las horas en que el UV se sitúa en 3 o más hoy."
      },
      {
        "q": "¿Por qué el índice UV es alto aunque haga fresco?",
        "a": "El UV depende del ángulo del sol y de la capa de ozono, no de la temperatura. Un día fresco y despejado en altitud o en la costa puede registrar un índice UV más alto que una tarde calurosa con calima, por lo que es el UV, y no el calor, la guía adecuada para la protección solar. La nieve, la arena y el agua también reflejan el UV y aumentan la exposición."
      },
      {
        "q": "¿Qué es el valor UV con cielo despejado?",
        "a": "Es el índice UV que daría el cielo sin ninguna nube. Compararlo con el UV real muestra cuánto lo están reduciendo las nubes ahora mismo: una gran diferencia significa que las nubes atenúan la radiación, mientras que en un día despejado ambos coinciden y todo el UV llega al suelo."
      }
    ]
  },
  "it": {
    "intro": {
      "lead": "L'indice UV indica quanto è intensa la radiazione ultravioletta del sole — la parte che scotta pelle e occhi — su una scala in cui 3 e oltre richiede già protezione e da 8 in su è molto alto. Questa vista mostra l'indice UV attuale, il riferimento a cielo sereno, il picco di oggi e quando si verifica, le ore in cui proteggere la pelle e i massimi giornalieri della settimana a venire, tutto sulla scala di colore OMS. Il tutto da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
      "groups": [
        {
          "label": "UV attuale e categoria",
          "text": "L'indice UV del momento con la sua categoria OMS (da basso a estremo) e il relativo consiglio di protezione solare, più il valore a cielo sereno per vedere quanto le nuvole stanno togliendo in questo momento."
        },
        {
          "label": "Picco e finestra di protezione",
          "text": "L'UV più alto di oggi e l'ora locale in cui viene raggiunto, e la finestra di protezione: l'arco di ore in cui l'UV è a 3 o più, quando conviene ricorrere a ombra, crema solare, cappello e occhiali da sole."
        },
        {
          "label": "Previsione a 7 giorni",
          "text": "L'UV massimo giornaliero della settimana a venire sulla scala di colore, così una serie di giornate di sole intenso è facile da pianificare."
        }
      ]
    },
    "faq": [
      {
        "q": "Quale indice UV significa che serve la protezione solare?",
        "a": "A partire da un UV di 3 (moderato), l'OMS consiglia la protezione: ombra intorno a mezzogiorno, crema solare, cappello e occhiali da sole. A 6–7 (alto) e soprattutto a 8+ (da molto alto a estremo) la pelle non protetta può scottarsi in fretta, quindi limita il sole di mezzogiorno. La pagina segna la finestra di protezione: le ore in cui oggi l'UV è a 3 o più."
      },
      {
        "q": "Perché l'indice UV è alto anche quando fa fresco?",
        "a": "L'UV dipende dall'altezza del sole e dallo strato di ozono, non dalla temperatura. Una giornata fresca e limpida in quota o sulla costa può avere un indice UV più alto di un pomeriggio caldo e velato: ecco perché è l'UV, non il caldo, la guida giusta per la protezione solare. Anche neve, sabbia e acqua riflettono l'UV e aumentano l'esposizione."
      },
      {
        "q": "Che cos'è il valore UV a cielo sereno?",
        "a": "È l'indice UV che il cielo darebbe senza alcuna nuvola. Confrontarlo con l'UV reale mostra quanto le nuvole lo stanno riducendo in questo momento: un divario ampio significa che le nuvole attenuano la radiazione, mentre in una giornata serena i due coincidono e tutto l'UV raggiunge il suolo."
      }
    ]
  },
  "pt": {
    "intro": {
      "lead": "O índice UV indica a intensidade da radiação ultravioleta do sol — a parte que queima a pele e os olhos — numa escala em que 3 ou mais já exige proteção e 8 ou mais é intenso. Esta vista lê o índice UV atual, a referência com céu limpo, o pico de hoje e quando ocorre, as horas em que deve proteger a pele e os máximos diários dos próximos sete dias, tudo na escala de cor da OMS. Tudo a partir do Open-Meteo, em todo o mundo. Três coisas a verificar:",
      "groups": [
        {
          "label": "UV atual e categoria",
          "text": "O índice UV do momento com a sua categoria da OMS (de baixo a extremo) e o conselho de proteção solar correspondente, mais o valor com céu limpo para ver quanto as nuvens estão a retirar neste momento."
        },
        {
          "label": "Pico e janela de proteção",
          "text": "O UV mais elevado de hoje e a hora local a que é atingido, e a janela de proteção — o intervalo de horas em que o UV está em 3 ou mais, quando compensam a sombra, o protetor solar, o chapéu e os óculos de sol."
        },
        {
          "label": "Previsão a 7 dias",
          "text": "O UV máximo diário dos próximos sete dias na escala de cor, para planear facilmente uma sequência de dias de sol intenso."
        }
      ]
    },
    "faq": [
      {
        "q": "Que índice UV significa que preciso de proteção solar?",
        "a": "A partir de um UV de 3 (moderado), a OMS aconselha proteção: sombra por volta do meio-dia, protetor solar, chapéu e óculos de sol. A 6–7 (elevado) e sobretudo a 8+ (muito elevado a extremo) a pele desprotegida pode queimar depressa, por isso limite o sol do meio-dia. A página marca a janela de proteção — as horas em que o UV está em 3 ou mais hoje."
      },
      {
        "q": "Porque é que o índice UV é elevado mesmo quando está fresco?",
        "a": "O UV depende do ângulo do sol e da camada de ozono, não da temperatura. Um dia fresco e limpo em altitude ou na costa pode ter um índice UV mais elevado do que uma tarde quente e enevoada — razão pela qual é o UV, e não o calor, o guia certo para a proteção solar. A neve, a areia e a água também refletem o UV e aumentam a exposição."
      },
      {
        "q": "O que é o valor UV com céu limpo?",
        "a": "É o índice UV que o céu daria sem qualquer nuvem. Compará-lo com o UV real mostra quanto as nuvens o estão a reduzir neste momento — uma grande diferença significa que as nuvens atenuam a radiação, enquanto num dia limpo os dois coincidem e todo o UV chega ao solo."
      }
    ]
  },
  "nl": {
    "intro": {
      "lead": "De UV-index geeft aan hoe sterk de ultraviolette straling van de zon is – het deel dat huid en ogen verbrandt – op een schaal waarop 3 en hoger al bescherming vraagt en 8 en hoger intens is. Deze weergave toont de UV-index nu, de referentie bij heldere hemel, de piek van vandaag en wanneer die valt, de uren waarop je je huid moet beschermen, en de dagmaxima van de komende week, alles op de WHO-kleurschaal. Alles van Open-Meteo, wereldwijd. Drie punten om op te letten:",
      "groups": [
        {
          "label": "UV nu en categorie",
          "text": "De huidige UV-index met de WHO-categorie (laag → extreem) en het bijbehorende zonbeschermingsadvies, plus de waarde bij heldere hemel zodat je ziet hoeveel de bewolking er nu afhaalt."
        },
        {
          "label": "Piek en beschermingsvenster",
          "text": "De hoogste UV van vandaag en het lokale tijdstip waarop die wordt bereikt, en het beschermingsvenster – de reeks uren waarin de UV op 3 of hoger zit, wanneer schaduw, zonnebrandcrème, een hoed en een zonnebril de moeite waard zijn."
        },
        {
          "label": "7-daagse verwachting",
          "text": "De dagelijkse maximale UV voor de komende week op de kleurschaal, zodat een reeks dagen met intense zon makkelijk in te plannen is."
        }
      ]
    },
    "faq": [
      {
        "q": "Bij welke UV-index heb ik zonbescherming nodig?",
        "a": "Vanaf UV 3 (matig) adviseert de WHO bescherming: schaduw rond het middaguur, zonnebrandcrème, een hoed en een zonnebril. Bij 6–7 (hoog) en zeker bij 8+ (zeer hoog tot extreem) kan onbeschermde huid snel verbranden, dus beperk de middagzon. De pagina markeert het beschermingsvenster – de uren waarop de UV vandaag 3 of hoger is."
      },
      {
        "q": "Waarom is de UV-index hoog terwijl het koel aanvoelt?",
        "a": "UV hangt af van de zonshoogte en de ozonlaag, niet van de temperatuur. Een koele, heldere lentedag in de bergen of aan de kust kan een hogere UV-index hebben dan een warme, heiige middag – daarom is UV, en niet de warmte, de juiste maatstaf voor zonbescherming. Ook sneeuw, zand en water weerkaatsen UV en verhogen de blootstelling."
      },
      {
        "q": "Wat is de UV-waarde bij heldere hemel?",
        "a": "Dat is de UV-index die de hemel zou geven zonder enige bewolking. Door die te vergelijken met de werkelijke UV zie je hoeveel de bewolking hem nu vermindert – een groot verschil betekent dat de bewolking de scherpte eraf haalt, terwijl op een heldere dag beide gelijk zijn en de volledige UV de grond bereikt."
      }
    ]
  },
  "pl": {
    "intro": {
      "lead": "Indeks UV mówi, jak silne jest promieniowanie ultrafioletowe słońca – ta jego część, która parzy skórę i oczy – w skali, w której wartość 3+ już wymaga ochrony, a 8+ jest intensywna. Ten widok odczytuje indeks UV teraz, wartość przy bezchmurnym niebie, dzisiejszy szczyt i godzinę jego wystąpienia, godziny, w których warto chronić skórę, oraz dobowe maksima na nadchodzący tydzień, wszystko w barwnej skali WHO. Wszystko z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
      "groups": [
        {
          "label": "UV teraz i pasmo",
          "text": "Bieżący indeks UV wraz z jego pasmem WHO (od niskiego do ekstremalnego) i odpowiadającą mu poradą przeciwsłoneczną, a także wartość przy bezchmurnym niebie, dzięki której widać, ile zabierają obecnie chmury."
        },
        {
          "label": "Szczyt i okno ochrony",
          "text": "Dzisiejsza najwyższa wartość UV i godzina lokalna, o której zostaje osiągnięta, oraz okno ochrony – przedział godzin, w których UV wynosi 3 lub więcej, gdy warto sięgnąć po cień, krem z filtrem, kapelusz i okulary przeciwsłoneczne."
        },
        {
          "label": "Prognoza na 7 dni",
          "text": "Dobowe maksimum UV na nadchodzący tydzień w barwnej skali, aby łatwo zaplanować działania wokół serii dni z intensywnym słońcem."
        }
      ]
    },
    "faq": [
      {
        "q": "Przy jakim indeksie UV potrzebna jest ochrona przeciwsłoneczna?",
        "a": "Od UV 3 (umiarkowany) wzwyż WHO zaleca ochronę: cień w okolicach południa, krem z filtrem, kapelusz i okulary przeciwsłoneczne. Przy 6–7 (wysoki), a zwłaszcza 8+ (od bardzo wysokiego do ekstremalnego) nieosłonięta skóra może szybko ulec oparzeniu, więc ogranicz przebywanie na słońcu w południe. Strona zaznacza okno ochrony – godziny, w których UV wynosi dziś 3 lub więcej."
      },
      {
        "q": "Dlaczego indeks UV jest wysoki, nawet gdy jest chłodno?",
        "a": "UV zależy od kąta padania słońca i warstwy ozonowej, a nie od temperatury. Chłodny, bezchmurny wiosenny dzień w górach lub nad morzem może nieść wyższy indeks UV niż zamglone, gorące popołudnie – dlatego to UV, a nie ciepło, jest właściwym wyznacznikiem ochrony przeciwsłonecznej. Śnieg, piasek i woda również odbijają UV i zwiększają ekspozycję."
      },
      {
        "q": "Czym jest wartość UV przy bezchmurnym niebie?",
        "a": "To indeks UV, jaki dałoby niebo całkowicie pozbawione chmur. Porównanie go z rzeczywistym UV pokazuje, ile chmury obecnie go obniżają – duża różnica oznacza, że chmury zbijają jego siłę, natomiast w bezchmurny dzień obie wartości są zgodne i pełne UV dociera do ziemi."
      }
    ]
  },
  "ru": {
    "intro": {
      "lead": "УФ-индекс показывает, насколько сильно ультрафиолетовое излучение солнца — та его часть, что обжигает кожу и глаза — по шкале, где 3+ уже требует защиты, а 8+ интенсивно. Этот раздел считывает УФ-индекс сейчас, эталон при ясном небе, сегодняшний пик и время его наступления, часы, когда стоит защищать кожу, и суточные максимумы на предстоящую неделю — всё по цветовой шкале ВОЗ. Всё из Open-Meteo, по всему миру. Три вещи, которые стоит проверить:",
      "groups": [
        {
          "label": "УФ-индекс сейчас и диапазон",
          "text": "Текущий УФ-индекс с его диапазоном ВОЗ (от низкого до экстремального) и соответствующим советом по защите от солнца, а также значение при ясном небе, чтобы видеть, сколько сейчас забирают облака."
        },
        {
          "label": "Пик и окно защиты",
          "text": "Сегодняшний наивысший УФ-индекс и местное время, когда он достигается, и окно защиты — промежуток часов, когда УФ-индекс держится на 3 или выше, когда стоит искать тень, наносить крем, надевать головной убор и очки."
        },
        {
          "label": "Прогноз на 7 дней",
          "text": "Суточный максимум УФ на предстоящую неделю по цветовой шкале, чтобы серию дней с интенсивным солнцем было легко учесть в планах."
        }
      ]
    },
    "faq": [
      {
        "q": "Какой УФ-индекс означает, что нужна защита от солнца?",
        "a": "Начиная с УФ-индекса 3 (умеренный) и выше ВОЗ советует защиту: тень около полудня, солнцезащитный крем, головной убор и очки. При 6–7 (высокий) и особенно 8+ (от очень высокого до экстремального) незащищённая кожа может обгореть быстро, поэтому ограничьте пребывание на солнце в полдень. Страница отмечает окно защиты — часы, когда УФ-индекс держится сегодня на 3 или выше."
      },
      {
        "q": "Почему УФ-индекс высокий, даже когда прохладно?",
        "a": "УФ-индекс зависит от угла солнца и озонового слоя, а не от температуры. Прохладный ясный весенний день в горах или на побережье может нести более высокий УФ-индекс, чем знойный туманный полдень, — вот почему УФ-индекс, а не тепло, служит верным ориентиром для защиты от солнца. Снег, песок и вода тоже отражают УФ и повышают воздействие."
      },
      {
        "q": "Что такое значение УФ при ясном небе?",
        "a": "Это УФ-индекс, который дало бы небо совсем без облаков. Сравнение его с фактическим УФ-индексом показывает, насколько облака сейчас его снижают: большой разрыв означает, что облака ослабляют его, а в ясный день оба значения совпадают и полный УФ достигает земли."
      }
    ]
  },
  "uk": {
    "intro": {
      "lead": "UV-індекс показує, наскільки сильне ультрафіолетове випромінювання сонця — та його частина, що обпікає шкіру й очі — за шкалою, де 3+ уже потребує захисту, а 8+ інтенсивне. Цей розділ зчитує UV-індекс зараз, еталон за ясного неба, сьогоднішній пік і час його настання, години, коли варто захищати шкіру, та добові максимуми на прийдешній тиждень — усе за кольоровою шкалою ВООЗ. Усе з Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
      "groups": [
        {
          "label": "UV зараз і діапазон",
          "text": "Поточний UV-індекс з його діапазоном ВООЗ (від низького до екстремального) та відповідною порадою щодо захисту від сонця, а також значення за ясного неба, щоб бачити, скільки зараз забирають хмари."
        },
        {
          "label": "Пік і вікно захисту",
          "text": "Сьогоднішній найвищий UV і місцевий час, коли його досягнуто, та вікно захисту — проміжок годин, коли UV тримається на 3 або вище, коли варто шукати тінь, наносити крем, надягати капелюх та окуляри."
        },
        {
          "label": "Прогноз на 7 днів",
          "text": "Добовий максимум UV на прийдешній тиждень за кольоровою шкалою, щоб низку днів з інтенсивним сонцем було легко врахувати в планах."
        }
      ]
    },
    "faq": [
      {
        "q": "Який UV-індекс означає, що потрібен захист від сонця?",
        "a": "Починаючи з UV 3 (помірний) і вище ВООЗ радить захист: тінь близько полудня, сонцезахисний крем, капелюх та окуляри. За 6–7 (високий) і особливо 8+ (від дуже високого до екстремального) незахищена шкіра може згоріти швидко, тож обмежте перебування на сонці опівдні. Сторінка позначає вікно захисту — години, коли UV тримається сьогодні на 3 або вище."
      },
      {
        "q": "Чому UV-індекс високий, навіть коли прохолодно?",
        "a": "UV залежить від кута сонця та озонового шару, а не від температури. Прохолодний ясний весняний день у горах чи на узбережжі може нести вищий UV-індекс, ніж спекотний імлистий день, — саме тому UV, а не тепло, є правильним орієнтиром для захисту від сонця. Сніг, пісок і вода теж відбивають UV та підвищують вплив."
      },
      {
        "q": "Що таке значення UV за ясного неба?",
        "a": "Це UV-індекс, який дало б небо зовсім без хмар. Порівняння його з фактичним UV показує, наскільки хмари зараз його знижують: велика різниця означає, що хмари послаблюють його, а ясного дня обидва значення збігаються і повний UV досягає землі."
      }
    ]
  },
  "ro": {
    "intro": {
      "lead": "Indicele UV arată cât de puternică este radiația ultravioletă a soarelui — partea care arde pielea și ochii — pe o scală în care 3 sau mai mult impune deja protecție, iar 8 sau mai mult este intens. Această vizualizare arată indicele UV actual, referința pe cer senin, vârful de azi și când survine, orele în care ar trebui să-ți protejezi pielea și maximele zilnice ale săptămânii care vine, totul pe scala de culoare OMS. Totul de la Open-Meteo, la nivel mondial. Trei lucruri de verificat:",
      "groups": [
        {
          "label": "UV acum și categoria",
          "text": "Indicele UV al momentului cu categoria sa OMS (de la scăzut la extrem) și sfatul de protecție solară corespunzător, plus valoarea pe cer senin ca să vezi cât reduc norii în acest moment."
        },
        {
          "label": "Vârf și fereastră de protecție",
          "text": "Cel mai ridicat UV de azi și ora locală la care este atins, precum și fereastra de protecție — intervalul de ore în care UV se menține la 3 sau mai mult, când merită umbra, crema solară, o pălărie și ochelarii de soare."
        },
        {
          "label": "Prognoză pe 7 zile",
          "text": "UV maxim zilnic pentru săptămâna care vine pe scala de culoare, astfel încât o serie de zile cu soare intens să fie ușor de planificat."
        }
      ]
    },
    "faq": [
      {
        "q": "Ce indice UV înseamnă că am nevoie de protecție solară?",
        "a": "De la un UV de 3 (moderat) în sus, OMS recomandă protecție: umbră în jurul prânzului, cremă solară, o pălărie și ochelari de soare. La 6–7 (ridicat) și mai ales la 8+ (foarte ridicat până la extrem) pielea neprotejată se poate arde repede, așa că evită soarele de la prânz. Pagina marchează fereastra de protecție — orele în care UV se menține la 3 sau mai mult astăzi."
      },
      {
        "q": "De ce este indicele UV ridicat chiar și când este răcoare?",
        "a": "UV depinde de unghiul soarelui și de stratul de ozon, nu de temperatură. O zi răcoroasă și senină la altitudine sau pe litoral poate avea un indice UV mai ridicat decât o după-amiază caldă și cețoasă — de aceea UV, nu căldura, este ghidul potrivit pentru protecția solară. Zăpada, nisipul și apa reflectă și ele UV și cresc expunerea."
      },
      {
        "q": "Ce este valoarea UV pe cer senin?",
        "a": "Este indicele UV pe care l-ar da cerul fără niciun nor. Comparând-o cu UV-ul real se vede cât îl reduc norii în acest moment — o diferență mare înseamnă că norii atenuează radiația, în timp ce într-o zi senină cele două coincid și tot UV-ul ajunge la sol."
      }
    ]
  },
  "el": {
    "intro": {
      "lead": "Ο δείκτης UV δείχνει πόσο ισχυρή είναι η υπεριώδης ακτινοβολία του ήλιου — το μέρος που καίει το δέρμα και τα μάτια — σε μια κλίμακα όπου το 3 και πάνω απαιτεί ήδη προστασία και το 8 και πάνω είναι έντονο. Αυτή η προβολή διαβάζει τον δείκτη UV τώρα, την τιμή αναφοράς καθαρού ουρανού, τη σημερινή κορύφωση και πότε συμβαίνει, τις ώρες που πρέπει να προστατεύσετε το δέρμα σας και τα ημερήσια μέγιστα της εβδομάδας που έρχεται, όλα στη χρωματική κλίμακα WHO. Όλα από το Open-Meteo, παγκοσμίως. Τρία πράγματα για έλεγχο:",
      "groups": [
        {
          "label": "UV τώρα και κατηγορία",
          "text": "Ο τρέχων δείκτης UV με την κατηγορία WHO (από χαμηλό έως ακραίο) και την αντίστοιχη συμβουλή αντηλιακής προστασίας, καθώς και η τιμή καθαρού ουρανού για να δείτε πόσο αφαιρεί αυτή τη στιγμή η νέφωση."
        },
        {
          "label": "Κορύφωση και παράθυρο προστασίας",
          "text": "Το υψηλότερο UV της ημέρας και η τοπική ώρα που το φτάνει, και το παράθυρο προστασίας — το διάστημα των ωρών που το UV παραμένει στο 3 ή πάνω, όταν αξίζουν η σκιά, το αντηλιακό, το καπέλο και τα γυαλιά ηλίου."
        },
        {
          "label": "Πρόγνωση 7 ημερών",
          "text": "Το ημερήσιο μέγιστο UV της εβδομάδας που έρχεται στη χρωματική κλίμακα, ώστε μια σειρά ημερών με έντονο ήλιο να προγραμματίζεται εύκολα."
        }
      ]
    },
    "faq": [
      {
        "q": "Ποιος δείκτης UV σημαίνει ότι χρειάζομαι αντηλιακή προστασία;",
        "a": "Από UV 3 (μέτριος) και πάνω ο WHO συνιστά προστασία: σκιά γύρω στο μεσημέρι, αντηλιακό, καπέλο και γυαλιά ηλίου. Στο 6–7 (υψηλός) και ιδίως στο 8+ (πολύ υψηλός έως ακραίος) το απροστάτευτο δέρμα μπορεί να καεί γρήγορα, γι' αυτό περιορίστε τον μεσημεριανό ήλιο. Η σελίδα σημειώνει το παράθυρο προστασίας — τις ώρες που το UV είναι στο 3 ή πάνω σήμερα."
      },
      {
        "q": "Γιατί ο δείκτης UV είναι υψηλός ακόμη κι όταν κάνει δροσιά;",
        "a": "Το UV εξαρτάται από τη γωνία του ήλιου και τη στιβάδα του όζοντος, όχι από τη θερμοκρασία. Μια δροσερή, καθαρή ανοιξιάτικη ημέρα σε υψόμετρο ή στην ακτή μπορεί να έχει υψηλότερο δείκτη UV από ένα ζεστό, θολό απόγευμα — γι' αυτό το UV, και όχι η ζέστη, είναι ο σωστός οδηγός για την αντηλιακή προστασία. Το χιόνι, η άμμος και το νερό ανακλούν επίσης το UV και αυξάνουν την έκθεση."
      },
      {
        "q": "Τι είναι η τιμή UV καθαρού ουρανού;",
        "a": "Είναι ο δείκτης UV που θα έδινε ο ουρανός χωρίς κανένα σύννεφο. Συγκρίνοντάς τον με το πραγματικό UV φαίνεται πόσο τον μειώνει αυτή τη στιγμή η νέφωση — μια μεγάλη διαφορά σημαίνει ότι τα σύννεφα αμβλύνουν την ακτινοβολία, ενώ σε μια καθαρή ημέρα οι δύο τιμές συμπίπτουν και όλο το UV φτάνει στο έδαφος."
      }
    ]
  },
  "cs": {
    "intro": {
      "lead": "UV index vám říká, jak silné je ultrafialové záření slunce – ta jeho část, která spaluje kůži a oči – na škále, kde 3+ už vyžaduje ochranu a 8+ je intenzivní. Tento pohled načítá UV index nyní, referenci za jasné oblohy, dnešní vrchol a čas, kdy nastává, hodiny, kdy byste měli chránit pokožku, a denní maxima na nadcházející týden, vše na barevné škále WHO. Vše z Open-Meteo, po celém světě. Tři věci ke kontrole:",
      "groups": [
        {
          "label": "UV nyní a pásmo",
          "text": "Aktuální UV index s jeho pásmem WHO (od nízkého po extrémní) a odpovídající radou k ochraně před sluncem, plus hodnota za jasné oblohy, abyste viděli, kolik nyní ubírá oblačnost."
        },
        {
          "label": "Vrchol a okno ochrany",
          "text": "Dnešní nejvyšší UV a místní čas, kdy je dosažen, a okno ochrany – rozpětí hodin, kdy UV drží na 3 nebo výše, kdy se vyplatí stín, opalovací krém, klobouk a sluneční brýle."
        },
        {
          "label": "Předpověď na 7 dní",
          "text": "Denní maximum UV na nadcházející týden na barevné škále, aby se dala řada dní s intenzivním sluncem snadno naplánovat."
        }
      ]
    },
    "faq": [
      {
        "q": "Jaký UV index znamená, že potřebuji ochranu před sluncem?",
        "a": "Od UV 3 (střední) výše WHO doporučuje ochranu: stín kolem poledne, opalovací krém, klobouk a sluneční brýle. Při 6–7 (vysoký) a zejména 8+ (velmi vysoký až extrémní) se nechráněná pokožka může rychle spálit, proto omezte polední slunce. Stránka označuje okno ochrany – hodiny, kdy UV drží dnes na 3 nebo výše."
      },
      {
        "q": "Proč je UV index vysoký, i když je chladno?",
        "a": "UV závisí na úhlu slunce a ozonové vrstvě, nikoli na teplotě. Chladný jasný jarní den ve výškách nebo na pobřeží může nést vyšší UV index než zamlžené horké odpoledne – proto je UV, nikoli teplo, správným vodítkem pro ochranu před sluncem. Sníh, písek a voda rovněž odrážejí UV a zvyšují expozici."
      },
      {
        "q": "Co je hodnota UV za jasné oblohy?",
        "a": "Je to UV index, který by obloha dala zcela bez oblačnosti. Jeho porovnání se skutečným UV ukazuje, o kolik jej oblačnost nyní snižuje – velký rozdíl znamená, že oblačnost UV výrazně tlumí, zatímco za jasného dne se obě hodnoty shodují a plné UV dopadá na zem."
      }
    ]
  },
  "sk": {
    "intro": {
      "lead": "UV index vám hovorí, aké silné je ultrafialové žiarenie slnka – tá jeho časť, ktorá spaľuje kožu a oči – na škále, kde 3+ už vyžaduje ochranu a 8+ je intenzívne. Táto stránka zobrazuje aktuálny UV index, hodnotu za jasnej oblohy, dnešný vrchol a čas, kedy nastáva, hodiny, kedy by ste mali chrániť pokožku, a denné maximá na nadchádzajúci týždeň, všetko na farebnej škále WHO. Všetko z Open-Meteo, na celom svete. Tri veci na kontrolu:",
      "groups": [
        {
          "label": "UV teraz a pásmo",
          "text": "Aktuálny UV index s jeho pásmom WHO (od nízkeho po extrémny) a zodpovedajúcou radou na ochranu pred slnkom, plus hodnota za jasnej oblohy, aby ste videli, koľko teraz uberá oblačnosť."
        },
        {
          "label": "Vrchol a okno ochrany",
          "text": "Dnešné najvyššie UV a miestny čas, kedy je dosiahnuté, a okno ochrany – rozpätie hodín, keď UV drží na 3 alebo vyššie, kedy sa oplatí tieň, opaľovací krém, klobúk a slnečné okuliare."
        },
        {
          "label": "Predpoveď na 7 dní",
          "text": "Denné maximum UV na nadchádzajúci týždeň na farebnej škále, aby sa dala séria dní s intenzívnym slnkom ľahko naplánovať."
        }
      ]
    },
    "faq": [
      {
        "q": "Aký UV index znamená, že potrebujem ochranu pred slnkom?",
        "a": "Od UV 3 (stredný) vyššie WHO odporúča ochranu: tieň okolo poludnia, opaľovací krém, klobúk a slnečné okuliare. Pri 6–7 (vysoký) a najmä 8+ (veľmi vysoký až extrémny) sa nechránená pokožka môže rýchlo spáliť, preto obmedzte poludňajšie slnko. Stránka označuje okno ochrany – hodiny, keď UV drží dnes na 3 alebo vyššie."
      },
      {
        "q": "Prečo je UV index vysoký, aj keď je chladno?",
        "a": "UV závisí od uhla slnka a ozónovej vrstvy, nie od teploty. Chladný jasný jarný deň vo výškach alebo na pobreží môže niesť vyšší UV index než zahmlené horúce popoludnie – preto je UV, nie teplo, správnym ukazovateľom pri ochrane pred slnkom. Sneh, piesok a voda tiež odrážajú UV a zvyšujú expozíciu."
      },
      {
        "q": "Čo je hodnota UV za jasnej oblohy?",
        "a": "Je to UV index, ktorý by obloha dala úplne bez oblačnosti. Jeho porovnanie so skutočným UV ukazuje, o koľko ho oblačnosť teraz znižuje – veľký rozdiel znamená, že oblačnosť uberá na sile, zatiaľ čo za jasného dňa sa obe hodnoty zhodujú a plné UV dopadá na zem."
      }
    ]
  },
  "hu": {
    "intro": {
      "lead": "Az UV-index megmutatja, milyen erős a nap ultraibolya sugárzása – az a rész, amely megégeti a bőrt és a szemet – egy olyan skálán, ahol a 3+ már védelmet igényel, a 8+ pedig intenzív. Ez a nézet megmutatja a mostani UV-indexet, a derült égbolti referenciaértéket, a mai csúcsot és annak időpontját, azokat az órákat, amikor védenie kell a bőrét, valamint a következő hét napi maximumait, mindezt a WHO színskáláján. Mindez az Open-Meteótól, világszerte. Három dolog, amit érdemes ellenőrizni:",
      "groups": [
        {
          "label": "UV most és sáv",
          "text": "Az aktuális UV-index a WHO-sávjával (alacsony → extrém) és a hozzá tartozó napvédelmi tanáccsal, valamint a derült égbolti érték, hogy lássa, mennyit fog vissza éppen a felhőzet."
        },
        {
          "label": "Csúcs és védelmi idősáv",
          "text": "A mai legmagasabb UV és a helyi időpont, amikor eléri, valamint a védelmi idősáv – azok az órák, amikor az UV 3 vagy annál magasabb, amikor megéri az árnyék, a fényvédő, a kalap és a napszemüveg."
        },
        {
          "label": "7 napos kitekintés",
          "text": "A következő hét napi UV-maximuma a színskálán, hogy az erős napsütésű időszakokat könnyű legyen előre tervezni."
        }
      ]
    },
    "faq": [
      {
        "q": "Milyen UV-indexnél van szükségem napvédelemre?",
        "a": "UV 3-tól (mérsékelt) felfelé a WHO védelmet ajánl: árnyékot dél körül, fényvédőt, kalapot és napszemüveget. 6–7 (magas) és különösen 8+ (nagyon magas – extrém) esetén a védtelen bőr gyorsan leéghet, ezért korlátozza a déli napozást. Az oldal megjelöli a védelmi idősávot – azokat az órákat, amikor az UV ma 3 vagy annál magasabb."
      },
      {
        "q": "Miért magas az UV-index akkor is, amikor hűvös van?",
        "a": "Az UV a nap magasságától és az ózonrétegtől függ, nem a hőmérséklettől. Egy hűvös, derült tavaszi nap a hegyekben vagy a tengerparton magasabb UV-indexet hordozhat, mint egy párás, forró délután – ezért az UV, nem a meleg a helyes iránymutató a napvédelemhez. A hó, a homok és a víz szintén visszaveri az UV-t, és növeli a sugárterhelést."
      },
      {
        "q": "Mi a derült égbolti UV-érték?",
        "a": "Ez az az UV-index, amelyet az ég teljesen felhőtlenül adna. Az aktuális UV-vel összehasonlítva látható, mennyit csökkent belőle éppen a felhőzet – a nagy különbség azt jelenti, hogy a felhők tompítják, míg derült napon a kettő megegyezik, és a teljes UV-sugárzás eléri a talajt."
      }
    ]
  },
  "sv": {
    "intro": {
      "lead": "UV-indexet visar hur stark solens ultravioletta strålning är – den del som bränner hud och ögon – på en skala där 3+ redan motiverar skydd och 8+ är intensivt. Den här vyn läser av UV-indexet just nu, referensen vid klar himmel, dagens topp och när den inträffar, timmarna då du bör skydda huden och den kommande veckans dagliga maxvärden, allt på WHO:s färgskala. Allt från Open-Meteo, världen över. Tre saker att kontrollera:",
      "groups": [
        {
          "label": "UV nu och band",
          "text": "Det aktuella UV-indexet med sitt WHO-band (lågt → extremt) och tillhörande solsäkerhetsråd, plus värdet vid klar himmel så att du ser hur mycket molnen just nu drar av."
        },
        {
          "label": "Topp och skyddsfönster",
          "text": "Dagens högsta UV och den lokala tid då det nås, samt skyddsfönstret – de timmar då UV ligger på 3 eller högre, då skugga, solskyddsmedel, hatt och solglasögon är värda besväret."
        },
        {
          "label": "7-dygnsprognos",
          "text": "Det dagliga maximala UV-värdet för veckan framöver på färgskalan, så att en period med intensiv sol är lätt att planera kring."
        }
      ]
    },
    "faq": [
      {
        "q": "Vilket UV-index betyder att jag behöver solskydd?",
        "a": "Från UV 3 (måttligt) och uppåt rekommenderar WHO skydd: skugga mitt på dagen, solskyddsmedel, hatt och solglasögon. Vid 6–7 (högt) och särskilt 8+ (mycket högt till extremt) kan oskyddad hud brännas snabbt, så begränsa tiden i solen mitt på dagen. Sidan markerar skyddsfönstret – de timmar då UV ligger på 3 eller högre idag."
      },
      {
        "q": "Varför är UV-indexet högt även när det känns svalt?",
        "a": "UV beror på solens höjd och ozonlagret, inte på temperaturen. En sval, klar vårdag på hög höjd eller vid kusten kan ha ett högre UV-index än en disig, het eftermiddag – därför är UV, inte värmen, rätt vägledning för solskydd. Snö, sand och vatten reflekterar dessutom UV och ökar exponeringen."
      },
      {
        "q": "Vad är UV-värdet vid klar himmel?",
        "a": "Det är det UV-index som himlen skulle ge helt utan moln. Att jämföra det med det faktiska UV-värdet visar hur mycket molnen just nu dämpar det – en stor skillnad betyder att molnen tar udden av strålningen, medan de två på en klar dag stämmer överens och hela UV-strålningen når marken."
      }
    ]
  },
  "da": {
    "intro": {
      "lead": "UV-indekset fortæller, hvor stærk solens ultraviolette stråling er – den del, der forbrænder hud og øjne – på en skala, hvor 3+ allerede kræver beskyttelse, og 8+ er intenst. Denne visning aflæser UV-indekset nu, referencen ved klar himmel, dagens top og hvornår den indtræffer, de timer hvor du bør beskytte huden, og den kommende uges daglige maksima, alt sammen på WHO's farveskala. Alt fra Open-Meteo, verden over. Tre ting at tjekke:",
      "groups": [
        {
          "label": "UV nu og bånd",
          "text": "Det aktuelle UV-indeks med sit WHO-bånd (lavt → ekstremt) og det tilhørende solbeskyttelsesråd, plus værdien ved klar himmel, så du kan se, hvor meget skyerne i øjeblikket tager af."
        },
        {
          "label": "Top og beskyttelsesvindue",
          "text": "Dagens højeste UV og det lokale tidspunkt, det nås, samt beskyttelsesvinduet – de timer hvor UV ligger på 3 eller derover, hvor skygge, solcreme, hat og solbriller er umagen værd."
        },
        {
          "label": "7-dages udsigt",
          "text": "Det daglige maksimale UV for den kommende uge på farveskalaen, så en periode med intens sol er nem at planlægge efter."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvilket UV-indeks betyder, at jeg har brug for solbeskyttelse?",
        "a": "Fra UV 3 (moderat) og opefter anbefaler WHO beskyttelse: skygge midt på dagen, solcreme, hat og solbriller. Ved 6–7 (højt) og især 8+ (meget højt til ekstremt) kan ubeskyttet hud hurtigt blive forbrændt, så begræns solen midt på dagen. Siden markerer beskyttelsesvinduet – de timer hvor UV ligger på 3 eller derover i dag."
      },
      {
        "q": "Hvorfor er UV-indekset højt, selv når det føles køligt?",
        "a": "UV afhænger af solens højde og ozonlaget, ikke af temperaturen. En kølig, klar forårsdag i højden eller ved kysten kan have et højere UV-indeks end en diset, varm eftermiddag – derfor er UV, ikke varmen, den bedste rettesnor for solbeskyttelse. Sne, sand og vand reflekterer også UV og øger eksponeringen."
      },
      {
        "q": "Hvad er UV-værdien ved klar himmel?",
        "a": "Det er det UV-indeks, himlen ville give helt uden skyer. Ved at sammenligne det med det faktiske UV ses, hvor meget skyerne i øjeblikket reducerer det – en stor forskel betyder, at skyerne tager toppen af, mens de to på en klar dag stemmer overens, og hele UV-strålingen når jorden."
      }
    ]
  },
  "fi": {
    "intro": {
      "lead": "UV-indeksi kertoo, kuinka voimakasta auringon ultraviolettisäteily on – se osa, joka polttaa ihoa ja silmiä – asteikolla, jolla 3+ vaatii jo suojausta ja 8+ on voimakas. Tämä näkymä näyttää UV-indeksin juuri nyt, pilvettömän taivaan vertailuarvon, päivän huipun ja sen ajankohdan, tunnit, joina ihoa kannattaa suojata, sekä tulevan viikon päivittäiset maksimit, kaikki WHO:n väriasteikolla. Kaikki Open-Meteosta, maailmanlaajuisesti. Kolme tarkistettavaa asiaa:",
      "groups": [
        {
          "label": "UV nyt ja luokka",
          "text": "Nykyinen UV-indeksi WHO-luokkineen (matala → erittäin korkea) ja siihen sopiva auringonsuojausohje sekä pilvettömän taivaan arvo, josta näet, kuinka paljon pilvet parhaillaan vaimentavat säteilyä."
        },
        {
          "label": "Huippu ja suojausikkuna",
          "text": "Päivän korkein UV ja paikallinen kellonaika, jolloin se saavutetaan, sekä suojausikkuna – ne tunnit, joina UV on 3 tai enemmän ja jolloin varjo, aurinkovoide, hattu ja aurinkolasit kannattavat."
        },
        {
          "label": "7 päivän ennuste",
          "text": "Tulevan viikon päivittäinen UV-maksimi väriasteikolla, jotta voimakkaan auringon päivät on helppo ottaa huomioon suunnitelmissa."
        }
      ]
    },
    "faq": [
      {
        "q": "Mikä UV-indeksi tarkoittaa, että tarvitsen auringonsuojausta?",
        "a": "Arvosta UV 3 (kohtalainen) ylöspäin WHO suosittelee suojausta: varjoa keskipäivällä, aurinkovoidetta, hattua ja aurinkolaseja. Arvoilla 6–7 (korkea) ja etenkin 8+ (hyvin korkea – erittäin korkea) suojaamaton iho voi palaa nopeasti, joten rajoita oleskelua keskipäivän auringossa. Sivu merkitsee suojausikkunan – ne tunnit, joina UV on tänään 3 tai enemmän."
      },
      {
        "q": "Miksi UV-indeksi on korkea, vaikka tuntuu viileältä?",
        "a": "UV riippuu auringon korkeudesta ja otsonikerroksesta, ei lämpötilasta. Viileä ja kirkas kevätpäivä vuoristossa tai rannikolla voi sisältää korkeamman UV-indeksin kuin utuinen ja kuuma iltapäivä – siksi juuri UV, ei lämpö, on oikea opas auringonsuojaukseen. Myös lumi, hiekka ja vesi heijastavat UV-säteilyä ja lisäävät altistumista."
      },
      {
        "q": "Mikä on pilvettömän taivaan UV-arvo?",
        "a": "Se on UV-indeksi, jonka taivas antaisi täysin ilman pilviä. Vertaamalla sitä todelliseen UV-arvoon näkee, kuinka paljon pilvet parhaillaan sitä vähentävät – suuri ero tarkoittaa, että pilvet vaimentavat säteilyä, kun taas kirkkaana päivänä nämä kaksi vastaavat toisiaan ja koko UV-säteily yltää maahan."
      }
    ]
  },
  "nb": {
    "intro": {
      "lead": "UV-indeksen forteller hvor sterk solens ultrafiolette stråling er – den delen som brenner hud og øyne – på en skala der 3+ allerede krever beskyttelse og 8+ er intenst. Denne visningen leser av UV-indeksen nå, referansen ved klar himmel, dagens topp og når den inntreffer, timene du bør beskytte huden, og den kommende ukens daglige maksima, alt på WHOs fargeskala. Alt fra Open-Meteo, verden over. Tre ting å sjekke:",
      "groups": [
        {
          "label": "UV nå og bånd",
          "text": "Den gjeldende UV-indeksen med sitt WHO-bånd (lav → ekstrem) og det tilhørende solbeskyttelsesrådet, pluss verdien ved klar himmel så du kan se hvor mye skyene for øyeblikket demper."
        },
        {
          "label": "Topp og beskyttelsesvindu",
          "text": "Dagens høyeste UV og det lokale tidspunktet den nås, samt beskyttelsesvinduet – de timene UV ligger på 3 eller høyere, når skygge, solkrem, hatt og solbriller er verdt det."
        },
        {
          "label": "7-dagersvarsel",
          "text": "Den daglige maksimale UV-en for uken som kommer på fargeskalaen, slik at en periode med intens sol er lett å planlegge rundt."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvilken UV-indeks betyr at jeg trenger solbeskyttelse?",
        "a": "Fra UV 3 (moderat) og oppover anbefaler WHO beskyttelse: skygge midt på dagen, solkrem, hatt og solbriller. Ved 6–7 (høy) og særlig 8+ (svært høy til ekstrem) kan ubeskyttet hud raskt bli solbrent, så begrens soling midt på dagen. Siden markerer beskyttelsesvinduet – timene UV ligger på 3 eller høyere i dag."
      },
      {
        "q": "Hvorfor er UV-indeksen høy selv når det føles kjølig?",
        "a": "UV avhenger av solens høyde og ozonlaget, ikke av temperaturen. En kjølig, klar vårdag i høyden eller ved kysten kan ha en høyere UV-indeks enn en disig, varm ettermiddag – derfor er UV, ikke varmen, den riktige rettesnoren for solbeskyttelse. Snø, sand og vann reflekterer også UV og øker eksponeringen."
      },
      {
        "q": "Hva er UV-verdien ved klar himmel?",
        "a": "Det er UV-indeksen himmelen ville gitt helt uten skyer. Ved å sammenligne den med den faktiske UV-en ser man hvor mye skyene for øyeblikket reduserer den – en stor forskjell betyr at skyene tar av for det verste, mens de to på en klar dag stemmer overens og hele UV-strålingen når bakken."
      }
    ]
  },
  "bg": {
    "intro": {
      "lead": "UV индексът показва колко силно е ултравиолетовото лъчение на слънцето – онази негова част, която изгаря кожата и очите – по скала, в която 3+ вече изисква защита, а 8+ е силно. Този изглед отчита UV индекса сега, еталона при ясно небе, днешния пик и часа, в който настъпва, часовете, в които трябва да пазите кожата си, и дневните максимуми за идната седмица – всичко по цветовата скала на СЗО. Всичко от Open-Meteo, по целия свят. Три неща за проверка:",
      "groups": [
        {
          "label": "UV сега и диапазон",
          "text": "Текущият UV индекс с неговия диапазон по СЗО (от нисък до екстремен) и съответния съвет за защита от слънцето, плюс стойността при ясно небе, за да виждате колко отнемат в момента облаците."
        },
        {
          "label": "Пик и прозорец за защита",
          "text": "Днешният най-висок UV и местното време, когато се достига, и прозорецът за защита – интервалът от часове, в които UV е 3 или повече, когато си струват сянка, слънцезащитен крем, шапка и очила."
        },
        {
          "label": "Прогноза за 7 дни",
          "text": "Дневният максимум на UV за идната седмица по цветовата скала, за да се планира лесно поредица от дни със силно слънце."
        }
      ]
    },
    "faq": [
      {
        "q": "Какъв UV индекс означава, че се нуждая от защита от слънцето?",
        "a": "От UV 3 (умерен) нагоре СЗО съветва защита: сянка около обяд, слънцезащитен крем, шапка и очила. При 6–7 (висок) и особено 8+ (от много висок до екстремен) незащитената кожа може да изгори бързо, затова ограничете обедното слънце. Страницата отбелязва прозореца за защита – часовете, в които UV днес е 3 или повече."
      },
      {
        "q": "Защо UV индексът е висок, дори когато е прохладно?",
        "a": "UV зависи от ъгъла на слънцето и озоновия слой, а не от температурата. Прохладен ясен пролетен ден във височините или на брега може да носи по-висок UV индекс от мъглив горещ следобед – затова UV, а не топлината, е правилният ориентир за защита от слънцето. Снегът, пясъкът и водата също отразяват UV и повишават излагането."
      },
      {
        "q": "Каква е стойността на UV при ясно небе?",
        "a": "Това е UV индексът, който небето би дало съвсем без облаци. Сравнението му с реалния UV показва колко го намаляват облаците в момента – голямата разлика означава, че облаците смекчават силата му, докато в ясен ден двете стойности съвпадат и пълният UV достига земята."
      }
    ]
  },
  "hr": {
    "intro": {
      "lead": "UV indeks govori vam koliko je jako ultraljubičasto zračenje sunca – onaj dio koji peče kožu i oči – na ljestvici na kojoj 3+ već zahtijeva zaštitu, a 8+ je intenzivno. Ovaj prikaz donosi trenutačni UV indeks, vrijednost pri vedrom nebu, današnji vrhunac i vrijeme kada nastupa, sate u kojima biste trebali štititi kožu te dnevne maksimume za nadolazeći tjedan, sve na ljestvici boja WHO-a. Sve iz Open-Meteo, diljem svijeta. Tri stvari koje treba provjeriti:",
      "groups": [
        {
          "label": "UV sada i pojas",
          "text": "Trenutačni UV indeks s njegovim pojasom WHO-a (od niskog do ekstremnog) i pripadajućim savjetom o zaštiti od sunca, uz vrijednost pri vedrom nebu kako biste vidjeli koliko oblaci trenutačno oduzimaju."
        },
        {
          "label": "Vrhunac i razdoblje zaštite",
          "text": "Današnji najviši UV i lokalno vrijeme kada se dostiže te razdoblje zaštite – raspon sati u kojima je UV 3 ili više, kada se isplate hlad, krema za sunčanje, šešir i sunčane naočale."
        },
        {
          "label": "Prognoza za 7 dana",
          "text": "Dnevni maksimum UV-a za nadolazeći tjedan na ljestvici boja, kako biste niz dana s intenzivnim suncem lako uklopili u planove."
        }
      ]
    },
    "faq": [
      {
        "q": "Koji UV indeks znači da mi je potrebna zaštita od sunca?",
        "a": "Od UV 3 (umjeren) naviše WHO savjetuje zaštitu: hlad oko podneva, kremu za sunčanje, šešir i sunčane naočale. Pri 6–7 (visok), a osobito 8+ (od vrlo visokog do ekstremnog) nezaštićena koža može brzo izgorjeti, pa ograničite podnevno sunce. Stranica označava razdoblje zaštite – sate u kojima je UV danas 3 ili više."
      },
      {
        "q": "Zašto je UV indeks visok čak i kad je svježe?",
        "a": "UV ovisi o kutu sunca i ozonskom sloju, a ne o temperaturi. Svjež, vedar proljetni dan u planinama ili na obali može nositi viši UV indeks od sumaglicom prekrivenog vrućeg poslijepodneva – zato je UV, a ne toplina, pravi vodič za zaštitu od sunca. Snijeg, pijesak i voda također odbijaju UV i povećavaju izloženost."
      },
      {
        "q": "Što je vrijednost UV-a pri vedrom nebu?",
        "a": "To je UV indeks koji bi nebo dalo posve bez oblaka. Usporedba sa stvarnim UV-om pokazuje koliko ga oblaci trenutačno smanjuju – velika razlika znači da oblaci ublažavaju njegovu jačinu, dok se za vedra dana obje vrijednosti podudaraju i puni UV dopire do tla."
      }
    ]
  },
  "sl": {
    "intro": {
      "lead": "UV indeks pove, kako močno je ultravijolično sevanje sonca – tisti del, ki ožge kožo in oči – na lestvici, kjer 3+ že zahteva zaščito, 8+ pa je močno. Ta pogled prebere UV indeks zdaj, referenco pri jasnem nebu, današnji vrh in čas, ko nastopi, ure, ko bi morali zaščititi kožo, ter dnevne maksimume za prihodnji teden, vse na barvni lestvici WHO. Vse iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
      "groups": [
        {
          "label": "UV zdaj in pas",
          "text": "Trenutni UV indeks z njegovim pasom WHO (od nizkega do ekstremnega) in ustreznim nasvetom za zaščito pred soncem, poleg tega vrednost pri jasnem nebu, da vidite, koliko trenutno odvzamejo oblaki."
        },
        {
          "label": "Vrh in okno zaščite",
          "text": "Današnji najvišji UV in lokalni čas, ko je dosežen, ter okno zaščite – razpon ur, ko je UV 3 ali več, ko se splačajo senca, krema za sončenje, klobuk in sončna očala."
        },
        {
          "label": "7-dnevna napoved",
          "text": "Dnevni maksimum UV za prihodnji teden na barvni lestvici, da je niz dni z močnim soncem lahko vključiti v načrte."
        }
      ]
    },
    "faq": [
      {
        "q": "Kateri UV indeks pomeni, da potrebujem zaščito pred soncem?",
        "a": "Od UV 3 (zmeren) navzgor WHO svetuje zaščito: senco okoli poldneva, kremo za sončenje, klobuk in sončna očala. Pri 6–7 (visok) in zlasti 8+ (od zelo visokega do ekstremnega) lahko nezaščitena koža hitro zgori, zato omejite opoldansko sonce. Stran označi okno zaščite – ure, ko je UV danes 3 ali več."
      },
      {
        "q": "Zakaj je UV indeks visok, tudi kadar je hladno?",
        "a": "UV je odvisen od kota sonca in ozonske plasti, ne od temperature. Hladen, jasen pomladni dan v gorah ali na obali lahko nosi višji UV indeks kot soparno vroče popoldne – zato je UV, ne toplota, pravo vodilo za zaščito pred soncem. Sneg, pesek in voda prav tako odbijajo UV in povečujejo izpostavljenost."
      },
      {
        "q": "Kaj je vrednost UV pri jasnem nebu?",
        "a": "To je UV indeks, ki bi ga nebo dalo povsem brez oblakov. Primerjava z dejanskim UV pokaže, koliko ga oblaki trenutno znižujejo – velika razlika pomeni, da oblaki blažijo njegovo moč, medtem ko se ob jasnem dnevu obe vrednosti ujemata in poln UV doseže tla."
      }
    ]
  },
  "lt": {
    "intro": {
      "lead": "UV indeksas nurodo, kokia stipri saulės ultravioletinė spinduliuotė – ta dalis, kuri degina odą ir akis – skalėje, kurioje jau 3+ verčia saugotis, o 8+ yra intensyvu. Šis rodinys pateikia UV indeksą dabar, giedro dangaus atskaitą, šiandienos piką ir jo laiką, valandas, kada reikia saugoti odą, bei ateinančios savaitės paros maksimumus – viską PSO spalvų skalėje. Visi duomenys iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta pasitikrinti:",
      "groups": [
        {
          "label": "UV dabar ir juosta",
          "text": "Dabartinis UV indeksas su savo PSO juosta (nuo žemo iki ekstremalaus) ir atitinkamu apsaugos nuo saulės patarimu, taip pat giedro dangaus reikšmė, kad matytumėte, kiek šiuo metu nuima debesys."
        },
        {
          "label": "Pikas ir apsaugos laikas",
          "text": "Šiandienos aukščiausias UV ir vietinis laikas, kada jis pasiekiamas, bei apsaugos laikas – valandų tarpsnis, kai UV yra 3 arba daugiau ir verta ieškoti pavėsio, teptis kremu nuo saulės, dėvėti skrybėlę ir akinius nuo saulės."
        },
        {
          "label": "7 dienų apžvalga",
          "text": "Ateinančios savaitės paros maksimalus UV spalvų skalėje, kad intensyvios saulės dienų virtinę būtų lengva suplanuoti."
        }
      ]
    },
    "faq": [
      {
        "q": "Koks UV indeksas reiškia, kad reikia apsaugos nuo saulės?",
        "a": "Nuo UV 3 (vidutinis) ir aukščiau PSO pataria saugotis: pavėsis apie vidurdienį, kremas nuo saulės, skrybėlė ir akiniai nuo saulės. Esant 6–7 (aukštas) ir ypač 8+ (labai aukštas iki ekstremalaus) neapsaugota oda gali greitai nudegti, todėl venkite vidurdienio saulės. Puslapyje pažymėtas apsaugos laikas – valandos, kai UV šiandien yra 3 arba daugiau."
      },
      {
        "q": "Kodėl UV indeksas aukštas net kai vėsu?",
        "a": "UV priklauso nuo saulės kampo ir ozono sluoksnio, o ne nuo temperatūros. Vėsi giedra pavasario diena kalnuose ar pajūryje gali turėti aukštesnį UV indeksą nei drėgna karšta popietė – todėl apsaugą nuo saulės teisingiau lemia UV, o ne šiluma. Sniegas, smėlis ir vanduo taip pat atspindi UV ir didina apšvitą."
      },
      {
        "q": "Kas yra giedro dangaus UV reikšmė?",
        "a": "Tai UV indeksas, kurį dangus duotų visiškai be debesų. Palyginus jį su tikruoju UV, matyti, kiek debesys šiuo metu jį mažina – didelis skirtumas reiškia, kad debesys slopina saulę, o giedrą dieną abi reikšmės sutampa ir visas UV pasiekia žemę."
      }
    ]
  },
  "lv": {
    "intro": {
      "lead": "UV indekss norāda, cik spēcīgs ir saules ultravioletais starojums – tā daļa, kas apdedzina ādu un acis – skalā, kur 3+ jau prasa aizsardzību, bet 8+ ir intensīvs. Šis skats nolasa UV indeksu tagad, skaidru debesu atsauces vērtību, šodienas maksimumu un kad tas iestājas, stundas, kad jāaizsargā āda, un nākamās nedēļas dienas maksimumus, visu WHO krāsu skalā. Viss no Open-Meteo, visā pasaulē. Trīs lietas, ko pārbaudīt:",
      "groups": [
        {
          "label": "UV tagad un josla",
          "text": "Pašreizējais UV indekss ar tā WHO joslu (zems → ekstremāls) un atbilstošo ieteikumu aizsardzībai pret sauli, kā arī skaidru debesu vērtība, lai redzētu, cik daudz mākoņi pašlaik to samazina."
        },
        {
          "label": "Maksimums un aizsardzības logs",
          "text": "Šodienas augstākais UV un vietējais laiks, kad tas tiek sasniegts, kā arī aizsardzības logs – tās stundas, kad UV ir 3 vai augstāks un kad ēna, pretiedeguma krēms, cepure un saulesbrilles ir tā vērtas."
        },
        {
          "label": "7 dienu pārskats",
          "text": "Nākamās nedēļas dienas maksimālais UV krāsu skalā, lai intensīvas saules periodu būtu viegli ieplānot."
        }
      ]
    },
    "faq": [
      {
        "q": "Kāds UV indekss nozīmē, ka man nepieciešama aizsardzība pret sauli?",
        "a": "No UV 3 (mērens) un augstāk WHO iesaka aizsardzību: ēnu ap pusdienlaiku, pretiedeguma krēmu, cepuri un saulesbrilles. Pie 6–7 (augsts) un īpaši 8+ (ļoti augsts līdz ekstremāls) neaizsargāta āda var ātri apdegt, tāpēc ierobežojiet pusdienlaika sauli. Lapa atzīmē aizsardzības logu – stundas, kad UV šodien ir 3 vai augstāks."
      },
      {
        "q": "Kāpēc UV indekss ir augsts pat tad, kad ir vēss?",
        "a": "UV ir atkarīgs no saules augstuma un ozona slāņa, nevis no temperatūras. Vēsa, skaidra pavasara diena kalnos vai piekrastē var nest augstāku UV indeksu nekā dūmakaina, karsta pēcpusdiena – tāpēc tieši UV, nevis siltums ir pareizais orientieris aizsardzībai pret sauli. Arī sniegs, smiltis un ūdens atstaro UV un palielina starojuma devu."
      },
      {
        "q": "Kas ir UV vērtība skaidrās debesīs?",
        "a": "Tas ir UV indekss, ko debesis dotu pilnīgi bez mākoņiem. Salīdzinot to ar faktisko UV, redzams, cik daudz mākoņi to pašlaik samazina – liela starpība nozīmē, ka mākoņi noņem asumu, savukārt skaidrā dienā abas vērtības sakrīt un viss UV starojums sasniedz zemi."
      }
    ]
  },
  "et": {
    "intro": {
      "lead": "UV-indeks näitab, kui tugev on päikese ultraviolettkiirgus – see osa, mis põletab nahka ja silmi – skaalal, kus 3+ nõuab juba kaitset ja 8+ on tugev. See vaade loeb UV-indeksi praegu, selge taeva võrdlusväärtuse, tänase tipu ja selle kellaaja, tunnid, mil peaksid nahka kaitsma, ning eelseisva nädala päevased maksimumid, kõik WHO värviskaalal. Kõik Open-Meteost, üle kogu maailma. Kolm asja, mida vaadata:",
      "groups": [
        {
          "label": "UV praegu ja vahemik",
          "text": "Praegune UV-indeks oma WHO vahemikuga (madal → ekstreemne) ja sobiva päikesekaitse nõuandega, samuti selge taeva väärtus, et näeksid, kui palju pilved parasjagu maha võtavad."
        },
        {
          "label": "Tipp ja kaitseaken",
          "text": "Tänane kõrgeim UV ja kohalik kellaaeg, mil see saavutatakse, ning kaitseaken – need tunnid, mil UV on 3 või kõrgem ja mil vari, päikesekaitsekreem, müts ja päikeseprillid end õigustavad."
        },
        {
          "label": "7 päeva ülevaade",
          "text": "Eelseisva nädala päevane maksimaalne UV värviskaalal, nii et tugeva päikesega perioodi on lihtne ette planeerida."
        }
      ]
    },
    "faq": [
      {
        "q": "Milline UV-indeks tähendab, et vajan päikesekaitset?",
        "a": "Alates UV 3-st (mõõdukas) soovitab WHO kaitset: varju keskpäeval, päikesekaitsekreemi, mütsi ja päikeseprille. 6–7 (kõrge) ja eriti 8+ (väga kõrge kuni ekstreemne) korral võib kaitsmata nahk kiiresti põleda, seega piira keskpäevast päikest. Leht märgib kaitseakna – tunnid, mil UV on täna 3 või kõrgem."
      },
      {
        "q": "Miks on UV-indeks kõrge isegi siis, kui tundub jahe?",
        "a": "UV sõltub päikese kõrgusest ja osoonikihist, mitte temperatuurist. Jahe ja selge kevadpäev mägedes või rannikul võib kanda kõrgemat UV-indeksit kui udune ja kuum pärastlõuna – seepärast on õige juhis päikesekaitseks UV, mitte soojus. Ka lumi, liiv ja vesi peegeldavad UV-kiirgust ja suurendavad kiirgusdoosi."
      },
      {
        "q": "Mis on selge taeva UV-väärtus?",
        "a": "See on UV-indeks, mille taevas annaks täiesti pilvedeta. Selle võrdlemine tegeliku UV-ga näitab, kui palju pilved seda praegu vähendavad – suur vahe tähendab, et pilved võtavad teravuse maha, samas kui selgel päeval need kaks langevad kokku ja kogu UV-kiirgus jõuab maapinnale."
      }
    ]
  },
  "ca": {
    "intro": {
      "lead": "L'índex UV indica com d'intensa és la radiació ultraviolada del sol —la part que crema la pell i els ulls— en una escala on 3 o més ja demana protecció i 8 o més és intens. Aquesta vista llegeix l'índex UV actual, la referència amb cel serè, el pic d'avui i quan s'assoleix, les hores en què has de protegir la pell i els màxims diaris de la setmana vinent, tot a l'escala de color de l'OMS. Tot des d'Open-Meteo, a tot el món. Tres coses a comprovar:",
      "groups": [
        {
          "label": "UV actual i categoria",
          "text": "L'índex UV del moment amb la seva categoria de l'OMS (de baix a extrem) i el consell de protecció solar corresponent, més el valor amb cel serè per veure quant estan reduint els núvols ara mateix."
        },
        {
          "label": "Pic i finestra de protecció",
          "text": "L'UV més alt d'avui i l'hora local en què s'assoleix, i la finestra de protecció: la franja d'hores en què l'UV es manté a 3 o més, quan valen la pena l'ombra, la crema solar, el barret i les ulleres de sol."
        },
        {
          "label": "Previsió a 7 dies",
          "text": "L'UV màxim diari de la setmana vinent a l'escala de color, per planificar fàcilment una ratxa de dies de sol intens."
        }
      ]
    },
    "faq": [
      {
        "q": "Quin índex UV vol dir que necessito protecció solar?",
        "a": "A partir d'un UV de 3 (moderat), l'OMS aconsella protegir-se: ombra cap al migdia, crema solar, barret i ulleres de sol. A 6–7 (alt) i sobretot a 8+ (molt alt a extrem) la pell desprotegida es pot cremar de pressa, així que limita el sol del migdia. La pàgina marca la finestra de protecció: les hores en què l'UV es manté a 3 o més avui."
      },
      {
        "q": "Per què l'índex UV és alt fins i tot quan fa fresca?",
        "a": "L'UV depèn de l'angle del sol i de la capa d'ozó, no de la temperatura. Un dia fresc i clar en altitud o a la costa pot tenir un índex UV més alt que una tarda calorosa i emboirada, per això és l'UV, i no la calor, la guia adequada per a la protecció solar. La neu, la sorra i l'aigua també reflecteixen l'UV i n'augmenten l'exposició."
      },
      {
        "q": "Què és el valor UV amb cel serè?",
        "a": "És l'índex UV que donaria el cel sense cap núvol. Comparar-lo amb l'UV real mostra quant l'estan reduint els núvols ara mateix: una gran diferència vol dir que els núvols n'atenuen la radiació, mentre que en un dia serè tots dos coincideixen i tot l'UV arriba a terra."
      }
    ]
  },
  "is": {
    "intro": {
      "lead": "UV-vísitalan segir til um hversu sterk útfjólublá geislun sólar er – sá hluti sem brennir húð og augu – á kvarða þar sem 3+ kallar þegar á vörn og 8+ er sterk. Þessi sýn les UV-vísitöluna núna, viðmiðið við heiðskíran himin, hámark dagsins og hvenær það verður, klukkustundirnar sem þú ættir að verja húðina, og daglegt hámark komandi viku, allt á WHO-litakvarðanum. Allt frá Open-Meteo, um allan heim. Þrennt til að athuga:",
      "groups": [
        {
          "label": "UV núna og flokkur",
          "text": "Núverandi UV-vísitala með sínum WHO-flokki (lág → öfgahá) og viðeigandi sólarvarnarráði, auk gildisins við heiðskíran himin svo þú sjáir hversu mikið skýin draga úr núna."
        },
        {
          "label": "Hámark og varnargluggi",
          "text": "Hæsta UV dagsins og staðartíminn þegar því er náð, ásamt varnarglugganum – þeim klukkustundum þegar UV er 3 eða hærra, þegar skuggi, sólarvörn, hattur og sólgleraugu borga sig."
        },
        {
          "label": "7 daga spá",
          "text": "Daglegt hámark UV fyrir komandi viku á litakvarðanum, svo auðvelt er að skipuleggja í kringum tímabil með sterkri sól."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvaða UV-vísitala þýðir að ég þurfi sólarvörn?",
        "a": "Frá UV 3 (miðlungs) og upp úr mælir WHO með vörn: skugga um miðjan dag, sólarvörn, hatt og sólgleraugu. Við 6–7 (há) og einkum 8+ (mjög há til öfgahá) getur óvarin húð brunnið fljótt, svo takmarkaðu sól um miðjan dag. Síðan merkir varnargluggann – þær klukkustundir þegar UV er 3 eða hærra í dag."
      },
      {
        "q": "Af hverju er UV-vísitalan há jafnvel þegar það er svalt?",
        "a": "UV veltur á hæð sólar og ósonlaginu, ekki hitastigi. Svalur, heiðskír vordagur í hæð eða við ströndina getur borið hærri UV-vísitölu en móðukennt, heitt síðdegi – þess vegna er UV, ekki hlýindin, rétta viðmiðið fyrir sólarvörn. Snjór, sandur og vatn endurkasta einnig UV og auka geislun."
      },
      {
        "q": "Hvað er UV-gildið við heiðskíran himin?",
        "a": "Það er UV-vísitalan sem himinninn myndi gefa alveg án skýja. Með því að bera það saman við raunverulegt UV sést hversu mikið skýin draga úr því núna – mikill munur þýðir að skýin taka mesta broddinn af, en á heiðskírum degi falla gildin tvö saman og öll UV-geislunin nær til jarðar."
      }
    ]
  },
  "tr": {
    "intro": {
      "lead": "UV indeksi, güneşin ultraviyole ışınımının – cildi ve gözleri yakan kısmının – ne kadar güçlü olduğunu, 3+ değerin bile korunmayı gerektirdiği ve 8+ değerin şiddetli olduğu bir ölçekte gösterir. Bu görünüm şu anki UV indeksini, açık gökyüzü referansını, bugünün zirvesini ve saatini, cildinizi korumanız gereken saatleri ve önümüzdeki haftanın günlük en yüksek değerlerini DSÖ renk ölçeğinde okur. Tümü Open-Meteo'dan, dünya genelinde. Bakılacak üç şey:",
      "groups": [
        {
          "label": "Şu anki UV ve bant",
          "text": "Mevcut UV indeksi, DSÖ bandı (düşük → aşırı) ve buna uygun güneşten korunma tavsiyesiyle birlikte; ayrıca açık gökyüzü değeri, böylece bulutların şu anda ne kadarını düşürdüğünü görebilirsiniz."
        },
        {
          "label": "Zirve ve korunma penceresi",
          "text": "Bugünün en yüksek UV'si ve ulaşıldığı yerel saat ile korunma penceresi – UV'nin 3 ve üzerinde olduğu, gölge, güneş kremi, şapka ve güneş gözlüğünün gerekli olduğu saat aralığı."
        },
        {
          "label": "7 günlük görünüm",
          "text": "Önümüzdeki hafta için günlük en yüksek UV, renk ölçeğinde; böylece güneşin şiddetli olduğu günlerin peş peşe geldiği dönemleri planlamak kolaydır."
        }
      ]
    },
    "faq": [
      {
        "q": "Hangi UV indeksi güneşten korunmam gerektiği anlamına gelir?",
        "a": "UV 3 (orta) ve üzerinden itibaren DSÖ korunmayı önerir: öğle saatlerinde gölge, güneş kremi, şapka ve güneş gözlüğü. 6–7 (yüksek) ve özellikle 8+ (çok yüksekten aşırıya) değerlerde korunmasız cilt çabucak yanabilir, bu yüzden öğle güneşini sınırlayın. Sayfa korunma penceresini işaretler – bugün UV'nin 3 ve üzerinde olduğu saatler."
      },
      {
        "q": "Hava serin hissettirse bile UV indeksi neden yüksek?",
        "a": "UV, sıcaklığa değil güneşin açısına ve ozon tabakasına bağlıdır. Yüksek rakımda ya da kıyıda serin, açık bir bahar günü, puslu sıcak bir öğleden sonradan daha yüksek bir UV indeksi taşıyabilir – işte bu yüzden güneşten korunma için doğru rehber sıcaklık değil UV'dir. Kar, kum ve su da UV'yi yansıtarak maruziyeti artırır."
      },
      {
        "q": "Açık gökyüzü UV değeri nedir?",
        "a": "Gökyüzünün hiç bulut olmadan vereceği UV indeksidir. Gerçek UV ile karşılaştırıldığında, bulutların şu anda onu ne kadar azalttığını gösterir – büyük bir fark bulutların güneşin şiddetini kırdığı, açık bir günde ise ikisinin eşleştiği ve UV'nin tamamının yere ulaştığı anlamına gelir."
      }
    ]
  },
  "ar": {
    "intro": {
      "lead": "يخبرك مؤشر الأشعة فوق البنفسجية بمدى قوة إشعاع الشمس فوق البنفسجي — الجزء الذي يحرق البشرة والعينين — على مقياس تستوجب فيه القيمة 3+ الحماية بالفعل وتكون فيه القيمة 8+ شديدة. تعرض هذه الصفحة المؤشر الآن، والقيمة المرجعية تحت سماء صافية، وذروة اليوم ووقت حدوثها، والساعات التي ينبغي فيها حماية بشرتك، والحدود القصوى اليومية للأسبوع المقبل، كلها على المقياس اللوني لمنظمة الصحة العالمية. جميعها من Open-Meteo، حول العالم. ثلاثة أمور ينبغي التحقق منها:",
      "groups": [
        {
          "label": "المؤشر الآن ونطاقه",
          "text": "المؤشر الحالي مع نطاقه وفق منظمة الصحة العالمية (من المنخفض إلى شديد الخطورة) ونصيحة الحماية من الشمس المناسبة له، إضافة إلى قيمة السماء الصافية لترى مقدار ما تحجبه الغيوم حاليًا."
        },
        {
          "label": "الذروة ونافذة الحماية",
          "text": "أعلى قيمة للمؤشر اليوم والوقت المحلي الذي تُبلغ عنده، ونافذة الحماية — الفترة الزمنية التي يكون فيها المؤشر 3 أو أعلى، حين يجدر اللجوء إلى الظل وواقي الشمس والقبعة والنظارة الشمسية."
        },
        {
          "label": "نظرة 7 أيام",
          "text": "الحد الأقصى اليومي للمؤشر للأسبوع المقبل على المقياس اللوني، بحيث يسهل التخطيط لتفادي سلسلة من أيام الشمس الشديدة."
        }
      ]
    },
    "faq": [
      {
        "q": "أي قيمة للمؤشر تعني أنني بحاجة إلى الحماية من الشمس؟",
        "a": "من القيمة UV 3 (معتدل) فصاعدًا تنصح منظمة الصحة العالمية بالحماية: الظل قرب الظهيرة، وواقي الشمس، وقبعة، ونظارة شمسية. وعند 6–7 (مرتفع) وخصوصًا 8+ (مرتفع جدًا إلى شديد الخطورة) قد تحترق البشرة غير المحمية بسرعة، لذا قلّل التعرض لشمس الظهيرة. تحدّد الصفحة نافذة الحماية — الساعات التي يكون فيها المؤشر 3 أو أعلى اليوم."
      },
      {
        "q": "لماذا يكون المؤشر مرتفعًا حتى عندما يكون الجو باردًا؟",
        "a": "يعتمد المؤشر على زاوية الشمس وطبقة الأوزون، لا على درجة الحرارة. فقد يحمل يوم ربيعي بارد صافٍ في المرتفعات أو على الساحل مؤشرًا أعلى من ظهيرة حارة ضبابية — ولهذا يكون المؤشر، لا الدفء، هو الدليل الصحيح للحماية من الشمس. كما يعكس الثلج والرمل والماء الأشعة فوق البنفسجية ويزيد التعرض لها."
      },
      {
        "q": "ما قيمة المؤشر تحت سماء صافية؟",
        "a": "هي قيمة المؤشر التي ستمنحها السماء من دون أي غيوم على الإطلاق. ومقارنتها بالمؤشر الفعلي تُظهر مقدار ما تخفضه الغيوم حاليًا — فالفارق الكبير يعني أن الغيوم تلطّف حدّة الشمس، بينما في يوم صافٍ تتطابق القيمتان ويصل المؤشر كاملًا إلى الأرض."
      }
    ]
  },
  "fa": {
    "intro": {
      "lead": "شاخص UV به شما می‌گوید تابش فرابنفش خورشید — همان بخشی که پوست و چشم را می‌سوزاند — چقدر قوی است، روی مقیاسی که در آن از همان مقدار 3 به بالا محافظت لازم است و 8+ شدید است. این نما شاخص UV هم‌اکنون، مرجع آسمان صاف، اوج امروز و زمان رسیدن به آن، ساعت‌هایی که باید از پوست خود محافظت کنید و بیشینه‌های روزانهٔ هفتهٔ پیش‌رو را می‌خواند، همه روی مقیاس رنگی سازمان جهانی بهداشت. همه از Open-Meteo، در سراسر جهان. سه چیز برای بررسی:",
      "groups": [
        {
          "label": "UV اکنون و نوار آن",
          "text": "شاخص UV کنونی همراه با نوار سازمان جهانی بهداشت (از کم تا بسیار خطرناک) و توصیهٔ ایمنی متناسب با آن، به‌علاوهٔ مقدار آسمان صاف تا ببینید ابر هم‌اکنون چه مقدار از آن را می‌کاهد."
        },
        {
          "label": "اوج و بازهٔ محافظت",
          "text": "بالاترین UV امروز و زمان محلی رسیدن به آن، و بازهٔ محافظت — بازهٔ ساعت‌هایی که UV در 3 یا بالاتر است و سایه، ضدآفتاب، کلاه و عینک آفتابی ارزش دارند."
        },
        {
          "label": "نمای 7 روزه",
          "text": "بیشینهٔ روزانهٔ UV برای هفتهٔ پیش‌رو روی مقیاس رنگی، تا برنامه‌ریزی برای رشته‌ای از روزهای آفتاب شدید آسان شود."
        }
      ]
    },
    "faq": [
      {
        "q": "کدام شاخص UV یعنی به محافظت در برابر آفتاب نیاز دارم؟",
        "a": "از UV 3 (متوسط) به بالا سازمان جهانی بهداشت محافظت را توصیه می‌کند: سایه نزدیک ظهر، ضدآفتاب، کلاه و عینک آفتابی. در 6–7 (زیاد) و به‌ویژه 8+ (خیلی زیاد تا بسیار خطرناک) پوست بدون محافظت می‌تواند به‌سرعت بسوزد، پس آفتاب ظهر را محدود کنید. صفحه بازهٔ محافظت را مشخص می‌کند — ساعت‌هایی که UV امروز در 3 یا بالاتر است."
      },
      {
        "q": "چرا شاخص UV حتی وقتی هوا خنک است بالا می‌ماند؟",
        "a": "UV به زاویهٔ خورشید و لایهٔ ازن بستگی دارد، نه به دما. یک روز بهاری خنک و صاف در ارتفاعات یا کنار ساحل می‌تواند شاخص UV بالاتری از یک بعدازظهر گرم و مه‌آلود داشته باشد — و به همین دلیل UV، نه گرما، راهنمای درست برای محافظت در برابر آفتاب است. برف و شن و آب نیز UV را بازتاب می‌دهند و تماس را افزایش می‌دهند."
      },
      {
        "q": "مقدار UV آسمان صاف چیست؟",
        "a": "این همان شاخص UV است که آسمان بدون هیچ ابری می‌داد. مقایسهٔ آن با UV واقعی نشان می‌دهد ابر هم‌اکنون چه مقدار آن را کاهش می‌دهد — فاصلهٔ زیاد یعنی ابر از شدت آفتاب می‌کاهد، حال آنکه در روز صاف این دو با هم برابرند و UV کامل به زمین می‌رسد."
      }
    ]
  },
  "ja": {
    "intro": {
      "lead": "紫外線指数は、肌や目を焼く太陽の紫外線がどれだけ強いかを、3+で既に対策が必要、8+で非常に強い、という尺度で示します。このビューでは、現在の紫外線指数、快晴時の基準値、本日のピークとその時刻、肌を守るべき時間帯、そして今後1週間の日最大値を、すべてWHOのカラースケールで読み取ります。すべてOpen-Meteo提供、世界全域対応。確認すべき3点：",
      "groups": [
        {
          "label": "現在の紫外線とバンド",
          "text": "現在の紫外線指数と、そのWHOバンド（弱い→極端に強い）、対応する日焼け対策のアドバイス。あわせて快晴時の値も示すので、今どれだけ雲が差し引いているかがわかります。"
        },
        {
          "label": "ピークと保護時間帯",
          "text": "本日の最も高い紫外線と、それに達する現地時刻。そして保護時間帯：紫外線指数が3以上になり、日陰・日焼け止め・帽子・サングラスが役立つ時間の幅。"
        },
        {
          "label": "7日間の見通し",
          "text": "今後1週間の日最大の紫外線をカラースケールで表示するので、強い日差しの日が続く時期を見越して計画しやすくなります。"
        }
      ]
    },
    "faq": [
      {
        "q": "日焼け対策が必要なのは紫外線指数がいくつからですか？",
        "a": "UV 3（中程度）以上からWHOは対策を推奨しています：正午前後の日陰、日焼け止め、帽子、サングラス。6〜7（強い）、とりわけ8以上（非常に強い〜極端に強い）では無防備な肌がすぐに日焼けするため、正午の日差しを控えましょう。このページは、本日紫外線指数が3以上になる時間帯を保護時間帯として示します。"
      },
      {
        "q": "涼しく感じても紫外線指数が高いのはなぜ？",
        "a": "紫外線は気温ではなく太陽の高度とオゾン層で決まります。高地や海岸の涼しく晴れた春の日は、かすんだ暑い午後よりも紫外線指数が高くなることがあります。だからこそ日焼け対策の正しい目安は暖かさではなく紫外線なのです。雪・砂・水も紫外線を反射して、浴びる紫外線量を増やします。"
      },
      {
        "q": "快晴時の紫外線の値とは何ですか？",
        "a": "雲がまったくない空が届ける紫外線指数のことです。実際の紫外線と比べると、今どれだけ雲がそれを弱めているかがわかります。差が大きいほど雲が日差しを和らげており、快晴の日には両者が一致して紫外線がそのまま地上に届きます。"
      }
    ]
  },
  "zh": {
    "intro": {
      "lead": "紫外线指数告诉你太阳紫外线辐射——即灼伤皮肤和眼睛的那部分——有多强，其刻度中3+即已需要防护，8+则十分强烈。本视图读取当前紫外线指数、晴空参考值、今日峰值及其出现时刻、你应防护皮肤的时段，以及未来一周的每日最高值，全部呈现在WHO色带上。数据均来自Open-Meteo，覆盖全球。三件值得留意的事：",
      "groups": [
        {
          "label": "当前紫外线及等级",
          "text": "当前紫外线指数及其WHO等级（低→极高）和相应的防晒建议，另附晴空数值，让你看出此刻云层削减了多少。"
        },
        {
          "label": "峰值与防护时段",
          "text": "今日最高紫外线及其出现的当地时刻，以及防护时段——紫外线指数达到3或以上、值得寻求阴凉并使用防晒霜、帽子和太阳镜的那段时间。"
        },
        {
          "label": "7天展望",
          "text": "未来一周每日最高紫外线，以色带呈现，便于对连续多日强日照的时段提前规划。"
        }
      ]
    },
    "faq": [
      {
        "q": "紫外线指数达到多少才需要防晒？",
        "a": "从UV 3（中等）起，WHO即建议防护：正午前后到阴凉处，使用防晒霜、戴帽子和太阳镜。在6–7（高），尤其是8+（很高至极高）时，无防护的皮肤会很快晒伤，因此应减少正午日晒。本页会标出防护时段——今日紫外线指数达到3或以上的时段。"
      },
      {
        "q": "为什么即便天气凉爽紫外线指数仍然很高？",
        "a": "紫外线取决于太阳高度角和臭氧层，而非气温。高海拔或海岸边凉爽晴朗的春日，紫外线指数可能比闷热有霾的午后更高——正因如此，防晒的正确依据是紫外线而非气温。雪、沙和水也会反射紫外线、增加照射量。"
      },
      {
        "q": "晴空紫外线数值是什么？",
        "a": "它是天空在完全无云时会给出的紫外线指数。将它与实际紫外线相比较，就能看出此刻云层削减了多少——差距大意味着云层减弱了日照，而在晴天两者一致，紫外线会完整抵达地面。"
      }
    ]
  },
  "ko": {
    "intro": {
      "lead": "자외선 지수는 태양 자외선 복사(피부와 눈을 태우는 성분)가 얼마나 강한지 알려 주는 척도로, 3 이상이면 이미 차단이 필요하고 8 이상이면 매우 강합니다. 이 화면은 현재 자외선 지수, 맑은 하늘 기준값, 오늘의 최고치와 그 시각, 피부를 보호해야 할 시간대, 그리고 다가올 한 주의 일 최대치를 모두 WHO 색상 등급으로 보여줍니다. 모두 Open-Meteo에서, 전 세계 대상. 확인할 세 가지:",
      "groups": [
        {
          "label": "현재 자외선과 등급",
          "text": "현재 자외선 지수와 그 WHO 등급(낮음 → 위험), 그에 맞는 자외선 안전 조언, 그리고 맑은 하늘 값까지 함께 보여줘 지금 구름이 얼마나 깎아내고 있는지 알 수 있습니다."
        },
        {
          "label": "최고치와 차단 시간대",
          "text": "오늘 가장 높은 자외선과 그에 이르는 현지 시각, 그리고 차단 시간대: 자외선 지수가 3 이상이어서 그늘, 자외선 차단제, 모자, 선글라스가 필요한 시간의 폭."
        },
        {
          "label": "7일 전망",
          "text": "다가올 한 주의 일 최대 자외선을 색상 등급으로 보여줘, 햇볕 강한 날이 이어지는 시기를 미리 계획하기 쉽습니다."
        }
      ]
    },
    "faq": [
      {
        "q": "자외선 차단이 필요한 자외선 지수는 얼마인가요?",
        "a": "UV 3(보통) 이상부터 WHO는 차단을 권장합니다: 한낮의 그늘, 자외선 차단제, 모자, 선글라스. 6–7(높음), 특히 8+(매우 높음~위험)에서는 보호하지 않은 피부가 빠르게 화상을 입을 수 있으므로 한낮 햇볕을 줄이세요. 이 페이지는 차단 시간대(오늘 자외선 지수가 3 이상인 시간대)를 표시합니다."
      },
      {
        "q": "선선하게 느껴져도 자외선 지수가 높은 이유는?",
        "a": "자외선은 기온이 아니라 태양의 고도와 오존층에 좌우됩니다. 고지대나 해안의 선선하고 맑은 봄날이 흐릿하고 무더운 오후보다 자외선 지수가 더 높을 수 있습니다. 그래서 자외선 차단의 올바른 기준은 온기가 아니라 자외선입니다. 눈, 모래, 물도 자외선을 반사해 노출을 높입니다."
      },
      {
        "q": "맑은 하늘 자외선 값이란 무엇인가요?",
        "a": "구름이 전혀 없을 때 하늘이 전해줄 자외선 지수입니다. 실제 자외선과 비교하면 지금 구름이 그것을 얼마나 줄이고 있는지 알 수 있습니다. 차이가 크면 구름이 햇볕의 기세를 꺾고 있다는 뜻이고, 맑은 날에는 둘이 일치해 자외선이 온전히 지면에 도달합니다."
      }
    ]
  },
  "vi": {
    "intro": {
      "lead": "Chỉ số UV cho bạn biết bức xạ tử ngoại của mặt trời — phần làm bỏng da và mắt — mạnh đến đâu, trên thang đo mà mức 3+ đã cần bảo vệ và 8+ là gay gắt. Khung nhìn này đọc chỉ số UV hiện tại, giá trị tham chiếu trời quang, đỉnh trong ngày và thời điểm đạt đỉnh, những giờ bạn nên bảo vệ làn da, cùng cực đại hằng ngày của tuần tới, tất cả trên thang màu của WHO. Đều từ Open-Meteo, trên toàn thế giới. Ba điều cần xem:",
      "groups": [
        {
          "label": "UV hiện tại & mức",
          "text": "Chỉ số UV hiện tại cùng mức WHO của nó (thấp → cực cao) và lời khuyên chống nắng tương ứng, kèm giá trị trời quang để bạn thấy mây đang làm giảm đi bao nhiêu."
        },
        {
          "label": "Đỉnh & khung giờ bảo vệ",
          "text": "Mức UV cao nhất hôm nay và giờ địa phương đạt được, cùng khung giờ bảo vệ — khoảng thời gian UV ở mức 3 trở lên, khi bóng râm, kem chống nắng, mũ và kính râm là đáng dùng."
        },
        {
          "label": "Triển vọng 7 ngày",
          "text": "Chỉ số UV cực đại hằng ngày cho tuần tới trên thang màu, để dễ lên kế hoạch tránh một chuỗi những ngày nắng gắt."
        }
      ]
    },
    "faq": [
      {
        "q": "Chỉ số UV bao nhiêu thì tôi cần chống nắng?",
        "a": "Từ UV 3 (trung bình) trở lên, WHO khuyến nghị bảo vệ: bóng râm quanh giữa trưa, kem chống nắng, mũ và kính râm. Ở mức 6–7 (cao) và nhất là 8+ (rất cao đến cực cao), da không được bảo vệ có thể bỏng nhanh, vì vậy hãy hạn chế nắng giữa trưa. Trang này đánh dấu khung giờ bảo vệ — những giờ UV ở mức 3 trở lên hôm nay."
      },
      {
        "q": "Vì sao chỉ số UV vẫn cao ngay cả khi trời se lạnh?",
        "a": "UV phụ thuộc vào góc của mặt trời và tầng ozon, chứ không phải nhiệt độ. Một ngày xuân mát mẻ, quang đãng ở vùng cao hay ven biển có thể mang chỉ số UV cao hơn một buổi chiều nóng mù — đó là lý do UV, chứ không phải hơi ấm, mới là chỉ dẫn đúng cho việc chống nắng. Tuyết, cát và nước cũng phản chiếu UV và làm tăng mức phơi nhiễm."
      },
      {
        "q": "Giá trị UV trời quang là gì?",
        "a": "Đó là chỉ số UV mà bầu trời sẽ tạo ra nếu hoàn toàn không có mây. So sánh nó với UV thực tế cho thấy mây đang làm giảm bao nhiêu ngay lúc này — chênh lệch lớn nghĩa là mây đang làm dịu bớt nắng, còn vào ngày quang thì hai giá trị trùng khớp và toàn bộ UV chạm tới mặt đất."
      }
    ]
  }
};
