// AUTO-GENERATED — native translations of the /forecast-confidence hub intro + FAQ in 32 languages.
// Regenerate with scratchpad/i18n-src/cf/assemble.mjs. EN + DE stay inline in view-seo.ts.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";
export const CONFIDENCE_VIEW_LOCALES: Record<string, { intro: ViewIntroContent; faq: ViewFaqItem[] }> = {
  "fr": {
    "intro": {
      "lead": "Toute prévision est une meilleure estimation, et certains jours cette estimation est plus sûre que d'autres. Au lieu d'un seul passage du modèle, cette vue lit tout un ensemble de membres — des points de départ légèrement différents exécutés en parallèle — et mesure à quel point ils s'accordent. Quand les membres se regroupent étroitement, la prévision est fiable\u00a0; quand ils s'éparpillent, prenez-la avec prudence. Le tout à partir de l'ensemble GEFS d'Open-Meteo, dans le monde entier. Trois choses à vérifier\u00a0:",
      "groups": [
        {
          "label": "Fiabilité et dispersion",
          "text": "Une lecture de fiabilité élevée/moyenne/faible pour les prochains jours, à partir de la dispersion entre les membres de l'ensemble — la plage p10–p90 du maximum quotidien. Une plage étroite signifie que les modèles s'accordent\u00a0; une plage large signifie une réelle incertitude."
        },
        {
          "label": "Cône d'incertitude de température",
          "text": "Le maximum et le minimum quotidiens médians avec une bande ombrée montrant la plage p10–p90 des membres, pour voir exactement quels jours sont bien cernés et lesquels restent incertains."
        },
        {
          "label": "Accord sur la pluie",
          "text": "La proportion de membres qui produisent un jour pluvieux — une probabilité directement issue de l'accord des modèles plutôt que d'un seul passage, avec les précipitations médianes attendues par l'ensemble."
        }
      ]
    },
    "faq": [
      {
        "q": "Qu'est-ce qu'un ensemble météorologique\u00a0?",
        "a": "Au lieu d'exécuter le modèle de prévision une seule fois, un ensemble l'exécute de nombreuses fois à partir de conditions initiales légèrement différentes, donnant un jeu de résultats plausibles (les membres). Si les membres s'accordent, l'atmosphère est prévisible et la fiabilité est élevée\u00a0; s'ils divergent, de petites différences s'amplifient vite et la prévision est réellement incertaine. Cette vue utilise l'ensemble GEFS via Open-Meteo."
      },
      {
        "q": "Comment interpréter le niveau de fiabilité\u00a0?",
        "a": "Il provient de la dispersion du maximum quotidien entre les membres de l'ensemble — la plage p10–p90. Une dispersion inférieure à environ 2,5 °C correspond à une fiabilité élevée, jusqu'à environ 5 °C à une fiabilité moyenne, et au-delà à une fiabilité faible. Une fiabilité élevée signifie que le chiffre est digne de confiance\u00a0; une fiabilité faible signifie qu'il faut considérer la prévision principale comme l'un de plusieurs résultats plausibles."
      },
      {
        "q": "La probabilité de pluie est-elle la même que sur une prévision classique\u00a0?",
        "a": "Elle est calculée de façon honnête\u00a0: la proportion de membres de l'ensemble qui produisent un jour pluvieux à cet endroit. Une probabilité de 70 % signifie qu'environ 7 membres sur 10 donnent de la pluie — une mesure directe de l'accord des modèles, et non le oui/non d'un seul passage. Les précipitations médianes attendues sont affichées à côté."
      }
    ]
  },
  "es": {
    "intro": {
      "lead": "Todo pronóstico es la mejor estimación posible, y algunos días esa estimación es más segura que otros. En lugar de una sola pasada del modelo, esta vista lee todo un ensemble de miembros — puntos de partida ligeramente distintos ejecutados en paralelo — y mide hasta qué punto coinciden. Cuando los miembros se agrupan estrechamente, el pronóstico es fiable; cuando se abren en abanico, tómalo con cautela. Todo a partir del ensemble GEFS de Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
      "groups": [
        {
          "label": "Fiabilidad y dispersión",
          "text": "Una lectura de fiabilidad alta/media/baja para los próximos días, a partir de la dispersión entre los miembros del ensemble — el rango p10–p90 de la máxima diaria. Un rango estrecho significa que los modelos coinciden; uno amplio significa incertidumbre real."
        },
        {
          "label": "Cono de incertidumbre de temperatura",
          "text": "La máxima y la mínima diarias medianas con una banda sombreada que muestra el rango p10–p90 de los miembros, para que veas exactamente qué días están bien definidos y cuáles siguen abiertos."
        },
        {
          "label": "Acuerdo sobre la lluvia",
          "text": "La proporción de miembros que producen un día lluvioso — una probabilidad obtenida directamente del acuerdo de los modelos en lugar de una sola pasada, más la precipitación mediana que espera el ensemble."
        }
      ]
    },
    "faq": [
      {
        "q": "¿Qué es un ensemble meteorológico?",
        "a": "En lugar de ejecutar el modelo de pronóstico una sola vez, un ensemble lo ejecuta muchas veces desde condiciones iniciales ligeramente distintas, dando un conjunto de resultados plausibles (los miembros). Si los miembros coinciden, la atmósfera es predecible y la fiabilidad es alta; si divergen, pequeñas diferencias crecen rápido y el pronóstico es realmente incierto. Esta vista usa el ensemble GEFS mediante Open-Meteo."
      },
      {
        "q": "¿Cómo debo interpretar el nivel de fiabilidad?",
        "a": "Proviene de la dispersión de la máxima diaria entre los miembros del ensemble — el rango p10–p90. Una dispersión por debajo de unos 2,5 °C es fiabilidad alta, hasta unos 5 °C es media, y por encima de eso es baja. Una fiabilidad alta significa que la cifra es de fiar; una baja significa que hay que tratar el pronóstico principal como uno de varios resultados plausibles."
      },
      {
        "q": "¿Es la probabilidad de lluvia la misma que en un pronóstico normal?",
        "a": "Se deriva de la forma honesta: la proporción de miembros del ensemble que producen un día lluvioso en este lugar. Una probabilidad del 70 % significa que aproximadamente 7 de cada 10 miembros dan lluvia — una medida directa del acuerdo entre modelos, no el sí/no de una sola pasada. La precipitación mediana esperada se muestra junto a ella."
      }
    ]
  },
  "it": {
    "intro": {
      "lead": "Ogni previsione è la stima migliore, e in certi giorni è una stima più sicura che in altri. Invece di una singola esecuzione del modello, questa vista legge un intero ensemble di membri — punti di partenza leggermente diversi eseguiti in parallelo — e misura quanto concordano. Quando i membri si raggruppano strettamente la previsione è affidabile; quando si aprono a ventaglio, prendila con cautela. Tutto dall'ensemble GEFS di Open-Meteo, in tutto il mondo. Tre cose da controllare:",
      "groups": [
        {
          "label": "Affidabilità e dispersione",
          "text": "Una lettura di affidabilità alta/media/bassa per i prossimi giorni, dalla dispersione tra i membri dell'ensemble — l'intervallo p10–p90 della massima giornaliera. Un intervallo stretto significa che i modelli concordano; uno largo significa reale incertezza."
        },
        {
          "label": "Cono di incertezza della temperatura",
          "text": "La massima e la minima giornaliere mediane con una banda ombreggiata che mostra l'intervallo p10–p90 dei membri, così puoi vedere esattamente quali giorni sono ben definiti e quali sono ancora incerti."
        },
        {
          "label": "Accordo sulla pioggia",
          "text": "La quota di membri che producono una giornata piovosa — una probabilità direttamente dall'accordo dei modelli anziché da una singola esecuzione, oltre alla precipitazione mediana attesa dall'ensemble."
        }
      ]
    },
    "faq": [
      {
        "q": "Che cos'è un ensemble meteorologico?",
        "a": "Invece di eseguire il modello di previsione una sola volta, un ensemble lo esegue molte volte da condizioni iniziali leggermente diverse, dando un insieme di esiti plausibili (i membri). Se i membri concordano, l'atmosfera è prevedibile e l'affidabilità è alta; se divergono, piccole differenze crescono rapidamente e la previsione è realmente incerta. Questa vista usa l'ensemble GEFS tramite Open-Meteo."
      },
      {
        "q": "Come devo leggere il livello di affidabilità?",
        "a": "Deriva dalla dispersione della massima giornaliera tra i membri dell'ensemble — l'intervallo p10–p90. Una dispersione inferiore a circa 2,5 °C corrisponde a un'affidabilità alta, fino a circa 5 °C a una media e oltre a una bassa. Un'affidabilità alta significa che il valore è attendibile; una bassa significa trattare la previsione principale come uno di diversi esiti plausibili."
      },
      {
        "q": "La probabilità di pioggia è la stessa di una previsione normale?",
        "a": "È ricavata in modo trasparente: la quota di membri dell'ensemble che producono una giornata piovosa in questo luogo. Una probabilità del 70 % significa che circa 7 membri su 10 danno pioggia — una misura diretta dell'accordo dei modelli, non il sì/no di una singola esecuzione. La precipitazione mediana attesa è mostrata accanto."
      }
    ]
  },
  "pt": {
    "intro": {
      "lead": "Qualquer previsão é apenas a melhor estimativa possível, e em alguns dias é uma estimativa mais segura do que noutros. Em vez de uma única execução do modelo, esta vista lê todo um ensemble de membros — pontos de partida ligeiramente diferentes executados em paralelo — e mede o quanto concordam. Quando os membros ficam próximos uns dos outros a previsão é fiável; quando se abrem em leque, considere-a com cautela. Tudo a partir do ensemble GEFS da Open-Meteo, em todo o mundo. Três coisas a verificar:",
      "groups": [
        {
          "label": "Fiabilidade e dispersão",
          "text": "Uma leitura de fiabilidade alta/média/baixa para os próximos dias, a partir da dispersão entre os membros do ensemble — o intervalo p10–p90 da máxima diária. Um intervalo estreito significa que os modelos concordam; um largo significa incerteza real."
        },
        {
          "label": "Cone de incerteza de temperatura",
          "text": "A máxima e a mínima diárias medianas com uma faixa sombreada que mostra o intervalo p10–p90 dos membros, para que veja exatamente que dias estão bem definidos e quais ainda estão em aberto."
        },
        {
          "label": "Concordância sobre a chuva",
          "text": "A proporção de membros que produzem um dia chuvoso — uma probabilidade obtida diretamente da concordância dos modelos em vez de uma única execução, além da precipitação mediana que o ensemble espera."
        }
      ]
    },
    "faq": [
      {
        "q": "O que é um ensemble meteorológico?",
        "a": "Em vez de executar o modelo de previsão uma única vez, um ensemble executa-o muitas vezes a partir de condições iniciais ligeiramente diferentes, dando um conjunto de resultados plausíveis (os membros). Se os membros concordam, a atmosfera é previsível e a fiabilidade é alta; se divergem, pequenas diferenças crescem depressa e a previsão é genuinamente incerta. Esta vista usa o ensemble GEFS através da Open-Meteo."
      },
      {
        "q": "Como devo interpretar o nível de fiabilidade?",
        "a": "Vem da dispersão da máxima diária entre os membros do ensemble — o intervalo p10–p90. Uma dispersão abaixo de cerca de 2,5 °C é fiabilidade alta, até cerca de 5 °C é média, e acima disso é baixa. Fiabilidade alta significa que o valor é de confiança; baixa significa tratar a previsão principal como um de vários resultados plausíveis."
      },
      {
        "q": "A probabilidade de chuva é a mesma que numa previsão normal?",
        "a": "É obtida da forma honesta: a proporção de membros do ensemble que produzem um dia chuvoso neste local. Uma probabilidade de 70 % significa que cerca de 7 em cada 10 membros dão chuva — uma medida direta da concordância dos modelos, não o sim/não de uma única execução. A precipitação mediana esperada é mostrada ao lado."
      }
    ]
  },
  "nl": {
    "intro": {
      "lead": "Elke verwachting is een zo goed mogelijke schatting, en op de ene dag is die schatting zekerder dan op de andere. In plaats van één modelrun leest deze weergave een heel ensemble van leden – iets verschillende beginpunten die parallel worden gedraaid – en meet hoezeer ze het eens zijn. Als de leden dicht bij elkaar liggen, is de verwachting betrouwbaar; als ze uitwaaieren, behandel haar dan met voorzichtigheid. Alles uit het GEFS-ensemble van Open-Meteo, wereldwijd. Drie dingen om te controleren:",
      "groups": [
        {
          "label": "Betrouwbaarheid en spreiding",
          "text": "Een betrouwbaarheidsbeoordeling hoog/gemiddeld/laag voor de komende dagen, op basis van de spreiding tussen de ensembleleden – het p10–p90-bereik van de dagelijkse maximumtemperatuur. Een smal bereik betekent dat de modellen het eens zijn; een breed bereik betekent echte onzekerheid."
        },
        {
          "label": "Onzekerheidskegel voor temperatuur",
          "text": "De mediane dagelijkse maximum- en minimumtemperatuur met een gearceerde band die het p10–p90-bereik van de leden toont, zodat je precies ziet welke dagen vaststaan en welke nog onzeker zijn."
        },
        {
          "label": "Overeenstemming over regen",
          "text": "Het aandeel leden dat een natte dag oplevert – een kans rechtstreeks uit de overeenstemming tussen de modellen in plaats van uit één enkele run, plus de mediane neerslag die het ensemble verwacht."
        }
      ]
    },
    "faq": [
      {
        "q": "Wat is een weerensemble?",
        "a": "In plaats van het verwachtingsmodel één keer te draaien, draait een ensemble het vele keren vanuit iets verschillende begincondities, wat een reeks plausibele uitkomsten (leden) oplevert. Als de leden het eens zijn, is de atmosfeer voorspelbaar en is de betrouwbaarheid hoog; als ze uiteenlopen, groeien kleine verschillen snel en is de verwachting werkelijk onzeker. Deze weergave gebruikt het GEFS-ensemble via Open-Meteo."
      },
      {
        "q": "Hoe moet ik de betrouwbaarheidsscore lezen?",
        "a": "Hij komt uit de spreiding van de dagelijkse maximumtemperatuur tussen de ensembleleden – het p10–p90-bereik. Een spreiding onder ongeveer 2,5 °C is hoge betrouwbaarheid, tot ongeveer 5 °C is gemiddeld, en breder dan dat is laag. Een hoge betrouwbaarheid betekent dat het cijfer te vertrouwen is; een lage betekent dat je de hoofdverwachting als een van meerdere plausibele uitkomsten moet behandelen."
      },
      {
        "q": "Is de regenkans hetzelfde als op een normale verwachting?",
        "a": "Hij wordt op de eerlijke manier afgeleid: het aandeel ensembleleden dat een natte dag oplevert op deze locatie. Een kans van 70 % betekent dat ongeveer 7 op de 10 leden regen geven – een directe maat voor de overeenstemming tussen de modellen, niet het ja/nee van één enkele run. De mediane verwachte neerslag wordt ernaast getoond."
      }
    ]
  },
  "pl": {
    "intro": {
      "lead": "Każda prognoza to najlepsze przypuszczenie, a w niektóre dni jest ono pewniejsze niż w inne. Zamiast jednego przebiegu modelu ten widok odczytuje cały zespół członków – nieco różne punkty startowe uruchamiane równolegle – i mierzy, na ile są ze sobą zgodni. Gdy członkowie skupiają się ciasno, prognoza jest wiarygodna; gdy się rozchodzą, traktuj ją ostrożnie. Wszystko z zespołu GEFS od Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
      "groups": [
        {
          "label": "Wiarygodność i rozrzut",
          "text": "Odczyt wiarygodności – wysoka, średnia lub niska – na najbliższe dni, na podstawie rozrzutu między członkami zespołu, czyli zakresu p10–p90 dziennej temperatury maksymalnej. Wąski zakres oznacza zgodność modeli; szeroki – realną niepewność."
        },
        {
          "label": "Stożek niepewności temperatury",
          "text": "Mediana dziennej temperatury maksymalnej i minimalnej z zacieniowanym pasmem pokazującym zakres p10–p90 między członkami, dzięki czemu widać dokładnie, które dni są przesądzone, a które wciąż otwarte."
        },
        {
          "label": "Zgodność co do opadów",
          "text": "Odsetek członków, u których wypada dzień z opadem – prawdopodobieństwo wprost ze zgodności modeli, a nie z pojedynczego przebiegu, plus mediana opadów, jakich spodziewa się zespół."
        }
      ]
    },
    "faq": [
      {
        "q": "Czym jest zespół prognostyczny?",
        "a": "Zamiast uruchamiać model prognostyczny raz, zespół uruchamia go wielokrotnie z nieco różnych warunków początkowych, dając zbiór prawdopodobnych wyników (członków). Jeśli członkowie są zgodni, atmosfera jest przewidywalna, a wiarygodność wysoka; jeśli się rozchodzą, drobne różnice szybko rosną i prognoza jest naprawdę niepewna. Ten widok korzysta z zespołu GEFS przez Open-Meteo."
      },
      {
        "q": "Jak odczytywać ocenę wiarygodności?",
        "a": "Wynika ona z rozrzutu dziennej temperatury maksymalnej między członkami zespołu – zakresu p10–p90. Rozrzut poniżej ~2,5 °C to wysoka wiarygodność, do ~5 °C – średnia, a większy – niska. Wysoka wiarygodność oznacza, że liczbie można ufać; niska – że główną prognozę należy traktować jako jeden z kilku prawdopodobnych wyników."
      },
      {
        "q": "Czy prawdopodobieństwo opadów jest takie samo jak w zwykłej prognozie?",
        "a": "Jest wyliczane uczciwie: to odsetek członków zespołu, u których w danym miejscu wypada dzień z opadem. Prawdopodobieństwo 70 % oznacza, że opady występują u mniej więcej 7 na 10 członków – bezpośrednia miara zgodności modeli, a nie odpowiedź „tak/nie” pojedynczego przebiegu. Obok pokazana jest mediana spodziewanych opadów."
      }
    ]
  },
  "ru": {
    "intro": {
      "lead": "Любой прогноз — это лучшая догадка, и в одни дни она вернее, чем в другие. Вместо одного прогона модели этот раздел читает целый ансамбль членов — параллельные прогоны из слегка различающихся начальных условий, — и измеряет, насколько они согласны. Когда члены тесно группируются, прогноз надёжен; когда расходятся — относитесь к нему с осторожностью. Всё это из ансамбля GEFS от Open-Meteo, по всему миру. Три вещи, которые стоит проверить:",
      "groups": [
        {
          "label": "Достоверность и разброс",
          "text": "Оценка достоверности — высокая, средняя или низкая — на ближайшие дни по разбросу между членами ансамбля, то есть диапазону p10–p90 дневного максимума. Узкий диапазон означает согласие моделей; широкий — реальную неопределённость."
        },
        {
          "label": "Конус неопределённости температуры",
          "text": "Медиана дневного максимума и минимума с затенённой полосой, показывающей диапазон p10–p90 между членами, так что видно, какие дни определены, а какие ещё открыты."
        },
        {
          "label": "Согласие по осадкам",
          "text": "Доля членов, у которых выпадает день с осадками, — вероятность прямо из согласия моделей, а не из одного прогона, плюс медиана осадков, которую ожидает ансамбль."
        }
      ]
    },
    "faq": [
      {
        "q": "Что такое ансамблевый прогноз?",
        "a": "Вместо однократного запуска модели прогноза ансамбль запускает её многократно из слегка разных начальных условий, давая набор правдоподобных исходов (членов). Если члены согласны, атмосфера предсказуема и достоверность высокая; если расходятся, малые различия быстро растут и прогноз действительно неопределён. Этот раздел использует ансамбль GEFS через Open-Meteo."
      },
      {
        "q": "Как читать оценку достоверности?",
        "a": "Она берётся из разброса дневного максимума между членами ансамбля — диапазона p10–p90. Разброс меньше ~2,5 °C — высокая достоверность, до ~5 °C — средняя, а шире — низкая. Высокая достоверность означает, что числу можно доверять; низкая — что основной прогноз стоит воспринимать как один из нескольких правдоподобных исходов."
      },
      {
        "q": "Совпадает ли вероятность осадков с обычным прогнозом?",
        "a": "Она получена честным способом: это доля членов ансамбля, у которых в этом месте выпадает день с осадками. Вероятность 70 % означает, что осадки идут примерно у 7 из 10 членов — прямая мера согласия моделей, а не ответ «да/нет» одного прогона. Рядом показана медиана ожидаемых осадков."
      }
    ]
  },
  "uk": {
    "intro": {
      "lead": "Будь-який прогноз — це найкраще припущення, і в одні дні воно певніше, ніж в інші. Замість одного прогону моделі цей розділ читає цілий ансамбль членів — трохи різні початкові точки, запущені паралельно, — і вимірює, наскільки вони узгоджені. Коли члени тісно групуються, прогноз надійний; коли розходяться — ставтеся до нього обережно. Усе це з ансамблю GEFS від Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
      "groups": [
        {
          "label": "Достовірність і розкид",
          "text": "Оцінка достовірності — висока, середня чи низька — на найближчі дні за розкидом між членами ансамблю, тобто діапазоном p10–p90 денного максимуму. Вузький діапазон означає узгодженість моделей; широкий — реальну невизначеність."
        },
        {
          "label": "Конус невизначеності температури",
          "text": "Медіана денного максимуму й мінімуму із затіненою смугою, що показує діапазон p10–p90 між членами, тож видно, які дні визначені, а які ще відкриті."
        },
        {
          "label": "Узгодженість щодо опадів",
          "text": "Частка членів, у яких випадає день з опадами, — ймовірність прямо з узгодженості моделей, а не з одного прогону, плюс медіана опадів, яку очікує ансамбль."
        }
      ]
    },
    "faq": [
      {
        "q": "Що таке ансамблевий прогноз?",
        "a": "Замість одноразового запуску моделі прогнозу ансамбль запускає її багато разів із трохи різних початкових умов, даючи набір правдоподібних результатів (членів). Якщо члени узгоджені, атмосфера передбачувана й достовірність висока; якщо розходяться, малі відмінності швидко зростають і прогноз справді невизначений. Цей розділ використовує ансамбль GEFS через Open-Meteo."
      },
      {
        "q": "Як читати оцінку достовірності?",
        "a": "Вона береться з розкиду денного максимуму між членами ансамблю — діапазону p10–p90. Розкид менше ~2,5 °C — висока достовірність, до ~5 °C — середня, а ширше — низька. Висока достовірність означає, що числу можна довіряти; низька — що основний прогноз варто сприймати як один із кількох правдоподібних результатів."
      },
      {
        "q": "Чи збігається ймовірність опадів зі звичайним прогнозом?",
        "a": "Вона отримана чесним способом: це частка членів ансамблю, у яких у цьому місці випадає день з опадами. Імовірність 70 % означає, що опади йдуть приблизно у 7 з 10 членів — пряма міра узгодженості моделей, а не відповідь «так/ні» одного прогону. Поряд показано медіану очікуваних опадів."
      }
    ]
  },
  "ro": {
    "intro": {
      "lead": "Orice prognoză este cea mai bună estimare, iar în unele zile este o estimare mai sigură decât în altele. În loc de o singură rulare a modelului, această vizualizare citește un întreg ansamblu de membri — puncte de pornire ușor diferite rulate în paralel — și măsoară cât de mult sunt de acord. Când membrii se grupează strâns, prognoza este fiabilă; când se răsfiră, tratează-o cu prudență. Totul din ansamblul GEFS de la Open-Meteo, în întreaga lume. Trei lucruri de verificat:",
      "groups": [
        {
          "label": "Fiabilitate și dispersie",
          "text": "O evaluare a fiabilității ridicată/medie/scăzută pentru zilele următoare, din dispersia între membrii ansamblului — intervalul p10–p90 al maximei zilnice. Un interval strâns înseamnă că modelele sunt de acord; unul larg înseamnă incertitudine reală."
        },
        {
          "label": "Conul de incertitudine al temperaturii",
          "text": "Maxima și minima zilnice mediane cu o bandă umbrită care arată intervalul p10–p90 al membrilor, ca să vezi exact care zile sunt bine stabilite și care sunt încă incerte."
        },
        {
          "label": "Acord privind ploaia",
          "text": "Proporția membrilor care produc o zi ploioasă — o probabilitate direct din acordul modelelor, nu dintr-o singură rulare, plus precipitațiile mediane pe care le așteaptă ansamblul."
        }
      ]
    },
    "faq": [
      {
        "q": "Ce este un ansamblu meteorologic?",
        "a": "În loc să ruleze modelul de prognoză o singură dată, un ansamblu îl rulează de multe ori din condiții inițiale ușor diferite, oferind un set de rezultate plauzibile (membrii). Dacă membrii sunt de acord, atmosfera este predictibilă și fiabilitatea este ridicată; dacă diverg, diferențe mici cresc rapid și prognoza este cu adevărat incertă. Această vizualizare folosește ansamblul GEFS prin Open-Meteo."
      },
      {
        "q": "Cum ar trebui să interpretez nivelul de fiabilitate?",
        "a": "Provine din dispersia maximei zilnice între membrii ansamblului — intervalul p10–p90. O dispersie sub aproximativ 2,5 °C este fiabilitate ridicată, până la aproximativ 5 °C este medie, iar peste aceasta este scăzută. O fiabilitate ridicată înseamnă că cifra este de încredere; una scăzută înseamnă să tratezi prognoza principală ca pe unul dintre mai multe rezultate plauzibile."
      },
      {
        "q": "Este probabilitatea de ploaie aceeași ca la o prognoză normală?",
        "a": "Este derivată în mod onest: proporția membrilor ansamblului care produc o zi ploioasă în acest loc. O probabilitate de 70 % înseamnă că aproximativ 7 din 10 membri dau ploaie — o măsură directă a acordului modelelor, nu răspunsul da/nu al unei singure rulări. Precipitațiile mediane așteptate sunt afișate alături."
      }
    ]
  },
  "el": {
    "intro": {
      "lead": "Κάθε πρόγνωση είναι η καλύτερη δυνατή εκτίμηση, και κάποιες μέρες είναι πιο σίγουρη εκτίμηση από άλλες. Αντί για μία μόνο εκτέλεση του μοντέλου, αυτή η προβολή διαβάζει ένα ολόκληρο σύνολο (ensemble) μελών — ελαφρώς διαφορετικά σημεία εκκίνησης που εκτελούνται παράλληλα — και μετρά πόσο συμφωνούν. Όταν τα μέλη συγκεντρώνονται στενά, η πρόγνωση είναι αξιόπιστη· όταν ανοίγουν σαν βεντάλια, αντιμετωπίστε την με επιφύλαξη. Όλα από το σύνολο GEFS του Open-Meteo, παγκοσμίως. Τρία πράγματα να ελέγξετε:",
      "groups": [
        {
          "label": "Αξιοπιστία και διασπορά",
          "text": "Μια ένδειξη αξιοπιστίας υψηλή/μέτρια/χαμηλή για τις επόμενες μέρες, από τη διασπορά μεταξύ των μελών του συνόλου — το εύρος p10–p90 της μέγιστης ημερήσιας θερμοκρασίας. Ένα στενό εύρος σημαίνει ότι τα μοντέλα συμφωνούν· ένα ευρύ σημαίνει πραγματική αβεβαιότητα."
        },
        {
          "label": "Κώνος αβεβαιότητας θερμοκρασίας",
          "text": "Η διάμεση μέγιστη και ελάχιστη ημερήσια θερμοκρασία με μια σκιασμένη ζώνη που δείχνει το εύρος p10–p90 των μελών, ώστε να δείτε ακριβώς ποιες μέρες έχουν ξεκαθαρίσει και ποιες παραμένουν αβέβαιες."
        },
        {
          "label": "Συμφωνία για τη βροχή",
          "text": "Το ποσοστό των μελών που δίνουν βροχερή μέρα — μια πιθανότητα απευθείας από τη συμφωνία των μοντέλων αντί από μία μεμονωμένη εκτέλεση, μαζί με το διάμεσο ύψος βροχής που αναμένει το σύνολο."
        }
      ]
    },
    "faq": [
      {
        "q": "Τι είναι ένα μετεωρολογικό σύνολο (ensemble);",
        "a": "Αντί να εκτελεί το μοντέλο πρόγνωσης μία φορά, ένα σύνολο το εκτελεί πολλές φορές από ελαφρώς διαφορετικές αρχικές συνθήκες, δίνοντας ένα σύνολο πιθανών εκβάσεων (μέλη). Αν τα μέλη συμφωνούν, η ατμόσφαιρα είναι προβλέψιμη και η αξιοπιστία είναι υψηλή· αν αποκλίνουν, μικρές διαφορές μεγαλώνουν γρήγορα και η πρόγνωση είναι πραγματικά αβέβαιη. Αυτή η προβολή χρησιμοποιεί το σύνολο GEFS μέσω του Open-Meteo."
      },
      {
        "q": "Πώς πρέπει να διαβάσω τη βαθμολογία αξιοπιστίας;",
        "a": "Προκύπτει από τη διασπορά της μέγιστης ημερήσιας θερμοκρασίας μεταξύ των μελών του συνόλου — το εύρος p10–p90. Μια διασπορά κάτω από περίπου 2,5 °C είναι υψηλή αξιοπιστία, έως περίπου 5 °C είναι μέτρια, και ευρύτερη από αυτό είναι χαμηλή. Η υψηλή αξιοπιστία σημαίνει ότι ο αριθμός είναι αξιόπιστος· η χαμηλή σημαίνει να αντιμετωπίσετε την κύρια πρόγνωση ως μία από αρκετές πιθανές εκβάσεις."
      },
      {
        "q": "Είναι η πιθανότητα βροχής η ίδια όπως σε μια κανονική πρόγνωση;",
        "a": "Υπολογίζεται με τον πιο απλό τρόπο: το ποσοστό των μελών του συνόλου που δίνουν βροχερή μέρα σε αυτή την τοποθεσία. Μια πιθανότητα 70 % σημαίνει ότι περίπου 7 στα 10 μέλη δίνουν βροχή — ένα άμεσο μέτρο της συμφωνίας των μοντέλων, όχι το ναι/όχι μιας μεμονωμένης εκτέλεσης. Το διάμεσο αναμενόμενο ύψος βροχής εμφανίζεται δίπλα."
      }
    ]
  },
  "cs": {
    "intro": {
      "lead": "Každá předpověď je nejlepší odhad a v některé dny je jistější než jindy. Místo jediného běhu modelu tento pohled čte celý ansámbl členů – paralelní běhy z mírně odlišných počátečních podmínek – a měří, nakolik se shodují. Když se členové těsně shlukují, předpověď je spolehlivá; když se rozbíhají, berte ji s opatrností. Vše z ansámblu GEFS od Open-Meteo, po celém světě. Tři věci ke kontrole:",
      "groups": [
        {
          "label": "Spolehlivost a rozptyl",
          "text": "Odhad spolehlivosti – vysoká, střední, nebo nízká – pro nadcházející dny podle rozptylu mezi členy ansámblu, tedy rozsahu p10–p90 denního maxima. Úzký rozsah znamená shodu modelů; široký reálnou nejistotu."
        },
        {
          "label": "Kužel nejistoty teploty",
          "text": "Medián denního maxima a minima se stínovaným pásem, který ukazuje rozsah p10–p90 mezi členy, takže přesně vidíte, které dny jsou jisté a u kterých je vývoj ještě nejistý."
        },
        {
          "label": "Shoda ohledně srážek",
          "text": "Podíl členů, u nichž vychází den se srážkami – pravděpodobnost přímo ze shody modelů, nikoli z jediného běhu, plus medián srážek, který ansámbl očekává."
        }
      ]
    },
    "faq": [
      {
        "q": "Co je to meteorologický ansámbl?",
        "a": "Místo jediného spuštění model předpovědi v ansámblu běží mnohokrát z mírně odlišných počátečních podmínek a dává soubor pravděpodobných výsledků (členů). Pokud se členové shodují, atmosféra je předvídatelná a spolehlivost vysoká; pokud se rozcházejí, malé rozdíly rychle rostou a předpověď je opravdu nejistá. Tento pohled používá ansámbl GEFS přes Open-Meteo."
      },
      {
        "q": "Jak číst hodnocení spolehlivosti?",
        "a": "Vychází z rozptylu denního maxima mezi členy ansámblu – rozsahu p10–p90. Rozptyl pod ~2,5 °C znamená vysokou spolehlivost, do ~5 °C střední a širší nízkou. Vysoká spolehlivost znamená, že číslu lze věřit; nízká, že hlavní předpověď je třeba brát jako jeden z několika pravděpodobných výsledků."
      },
      {
        "q": "Je pravděpodobnost srážek stejná jako u běžné předpovědi?",
        "a": "Je odvozena poctivě: je to podíl členů ansámblu, u nichž v daném místě vychází den se srážkami. Pravděpodobnost 70 % znamená, že prší zhruba u 7 z 10 členů – přímá míra shody modelů, nikoli odpověď „ano/ne“ jediného běhu. Vedle je zobrazen medián očekávaných srážek."
      }
    ]
  },
  "sk": {
    "intro": {
      "lead": "Každá predpoveď je najlepší odhad a v niektoré dni je istejšia než inokedy. Namiesto jediného behu modelu tento pohľad číta celý ansámbel členov – paralelné behy z mierne odlišných počiatočných podmienok – a meria, nakoľko sa zhodujú. Keď sa členovia tesne zhlukujú, predpoveď je spoľahlivá; keď sa rozbiehajú, berte ju s opatrnosťou. Všetko z ansámblu GEFS od Open-Meteo, po celom svete. Tri veci na kontrolu:",
      "groups": [
        {
          "label": "Spoľahlivosť a rozptyl",
          "text": "Odhad spoľahlivosti – vysoká, stredná alebo nízka – na nadchádzajúce dni podľa rozptylu medzi členmi ansámblu, teda rozsahu p10–p90 denného maxima. Úzky rozsah znamená zhodu modelov; široký reálnu neistotu."
        },
        {
          "label": "Kužeľ neistoty teploty",
          "text": "Medián denného maxima a minima so zatieneným pásom, ktorý ukazuje rozsah p10–p90 medzi členmi, takže presne vidíte, ktoré dni sú isté a ktoré ešte neisté."
        },
        {
          "label": "Zhoda v predpovedi zrážok",
          "text": "Podiel členov, u ktorých vychádza deň so zrážkami – pravdepodobnosť priamo zo zhody modelov, nie z jediného behu, plus medián zrážok, ktorý ansámbel očakáva."
        }
      ]
    },
    "faq": [
      {
        "q": "Čo je to meteorologický ansámbel?",
        "a": "Namiesto jediného spustenia model predpovede v ansámbli beží mnohokrát z mierne odlišných počiatočných podmienok a dáva súbor pravdepodobných výsledkov (členov). Ak sa členovia zhodujú, atmosféra je predvídateľná a spoľahlivosť vysoká; ak sa rozchádzajú, malé rozdiely rýchlo rastú a predpoveď je naozaj neistá. Tento pohľad používa ansámbel GEFS cez Open-Meteo."
      },
      {
        "q": "Ako čítať hodnotenie spoľahlivosti?",
        "a": "Vychádza z rozptylu denného maxima medzi členmi ansámblu – rozsahu p10–p90. Rozptyl pod ~2,5 °C je vysoká spoľahlivosť, do ~5 °C stredná a širší nízka. Vysoká spoľahlivosť znamená, že číslu možno veriť; nízka, že hlavnú predpoveď treba brať ako jeden z niekoľkých pravdepodobných výsledkov."
      },
      {
        "q": "Je pravdepodobnosť zrážok rovnaká ako pri bežnej predpovedi?",
        "a": "Je odvodená poctivo: je to podiel členov ansámblu, u ktorých v danom mieste vychádza deň so zrážkami. Pravdepodobnosť 70 % znamená, že prší zhruba u 7 z 10 členov – priama miera zhody modelov, nie odpoveď „áno/nie“ jediného behu. Vedľa je zobrazený medián očakávaných zrážok."
      }
    ]
  },
  "hu": {
    "intro": {
      "lead": "Minden előrejelzés egy megalapozott tipp, és egyes napokon biztosabb, mint máskor. Egyetlen modellfuttatás helyett ez a nézet egy egész ensemble-t olvas be tagokból – kissé eltérő kiindulási pontokat párhuzamosan futtatva –, és megméri, mennyire értenek egyet. Amikor a tagok szorosan összetömörülnek, az előrejelzés megbízható; amikor szétterülnek, kezeld óvatosan. Mindezt az Open-Meteo GEFS ensemble-ből, világszerte. Három dolgot érdemes megnézni:",
      "groups": [
        {
          "label": "Megbízhatóság és szórás",
          "text": "Magas/közepes/alacsony megbízhatósági értékelés a következő napokra, az ensemble tagjai közötti szórásból – a napi maximum p10–p90 tartományából. A szűk tartomány azt jelenti, hogy a modellek egyetértenek; a széles valódi bizonytalanságot jelent."
        },
        {
          "label": "Hőmérsékleti bizonytalansági tölcsér",
          "text": "A napi maximum és minimum mediánja árnyékolt sávval, amely a tagok p10–p90 tartományát mutatja, így pontosan látod, mely napok rögzültek és melyek még nyitottak."
        },
        {
          "label": "Csapadék-egyetértés",
          "text": "Azon tagok aránya, amelyek csapadékos napot adnak – valószínűség közvetlenül a modellek egyetértéséből, nem egyetlen futtatásból, valamint az ensemble által várt medián csapadék."
        }
      ]
    },
    "faq": [
      {
        "q": "Mi az az időjárási ensemble?",
        "a": "Ahelyett, hogy az előrejelző modellt egyszer futtatnánk, egy ensemble sokszor futtatja kissé eltérő kiindulási feltételekből, így egy sor lehetséges kimenetet (tagot) ad. Ha a tagok egyetértenek, a légkör kiszámítható és a megbízhatóság magas; ha szétválnak, a kis különbségek gyorsan nőnek, és az előrejelzés valóban bizonytalan. Ez a nézet a GEFS ensemble-t használja az Open-Meteón keresztül."
      },
      {
        "q": "Hogyan értelmezzem a megbízhatósági besorolást?",
        "a": "A napi maximum ensemble tagok közötti szórásából származik – a p10–p90 tartományból. A körülbelül 2,5 °C alatti szórás magas megbízhatóság, körülbelül 5 °C-ig közepes, ennél szélesebb alacsony. A magas megbízhatóság azt jelenti, hogy a szám megbízható; az alacsony azt, hogy a fő előrejelzést tekintsd több lehetséges kimenet egyikének."
      },
      {
        "q": "A csapadékvalószínűség ugyanaz, mint egy normál előrejelzésen?",
        "a": "Közvetlenül a modellekből származtatjuk: azon ensemble tagok aránya, amelyek csapadékos napot adnak ezen a helyen. A 70 %-os valószínűség azt jelenti, hogy nagyjából 10 tagból 7 ad esőt – a modellek egyetértésének közvetlen mértéke, nem egyetlen futtatás igen/nem válasza. A várható medián csapadék mellette látható."
      }
    ]
  },
  "sv": {
    "intro": {
      "lead": "Varje prognos är en kvalificerad gissning, och vissa dagar är gissningen säkrare än andra. I stället för en enda modellkörning läser den här vyn en hel ensemble av medlemmar – något olika utgångspunkter körda parallellt – och mäter hur mycket de är överens. När medlemmarna samlas tätt är prognosen tillförlitlig; när de sprider ut sig bör den tolkas med försiktighet. Allt från Open-Meteo GEFS-ensemblen, världen över. Tre saker att kontrollera:",
      "groups": [
        {
          "label": "Säkerhet och spridning",
          "text": "En säkerhetsbedömning hög/medel/låg för de kommande dagarna, från spridningen mellan ensemblemedlemmarna – p10–p90-intervallet av dygnets högsta. Ett smalt intervall betyder att modellerna är överens; ett brett betyder verklig osäkerhet."
        },
        {
          "label": "Osäkerhetskon för temperaturen",
          "text": "Medianen för dygnets högsta och lägsta med ett skuggat band som visar p10–p90-intervallet mellan medlemmarna, så att du exakt kan se vilka dagar som är fastställda och vilka som fortfarande är öppna."
        },
        {
          "label": "Regnöverensstämmelse",
          "text": "Andelen medlemmar som ger en regndag – en sannolikhet direkt från modellöverensstämmelse snarare än en enda körning, plus mediannederbörden som ensemblen förväntar sig."
        }
      ]
    },
    "faq": [
      {
        "q": "Vad är en väderensemble?",
        "a": "I stället för att köra prognosmodellen en gång kör en ensemble den många gånger från något olika utgångsförhållanden och ger en uppsättning rimliga utfall (medlemmar). Om medlemmarna är överens är atmosfären förutsägbar och säkerheten är hög; om de divergerar växer små skillnader snabbt och prognosen är genuint osäker. Den här vyn använder GEFS-ensemblen via Open-Meteo."
      },
      {
        "q": "Hur ska jag tolka säkerhetsbedömningen?",
        "a": "Den kommer från spridningen av dygnets högsta mellan ensemblemedlemmarna – p10–p90-intervallet. En spridning under ~2,5 °C är hög säkerhet, upp till ~5 °C är medel, och bredare än så är låg. Hög säkerhet betyder att siffran är pålitlig; låg betyder att du bör betrakta huvudprognosen som ett av flera rimliga utfall."
      },
      {
        "q": "Är regnsannolikheten densamma som på en vanlig prognos?",
        "a": "Den härleds på det ärliga sättet: andelen ensemblemedlemmar som ger en regndag på den här platsen. En sannolikhet på 70 % betyder att ungefär 7 av 10 medlemmar ger regn – ett direkt mått på modellöverensstämmelse, inte en enda körnings ja/nej. Den förväntade mediannederbörden visas bredvid."
      }
    ]
  },
  "da": {
    "intro": {
      "lead": "Enhver prognose er et kvalificeret gæt, og nogle dage er gættet mere sikkert end andre. I stedet for én modelkørsel læser denne visning et helt ensemble af medlemmer – lidt forskellige udgangspunkter kørt parallelt – og måler, hvor meget de er enige. Når medlemmerne samler sig tæt, er prognosen pålidelig; når de spreder sig, skal den behandles med forsigtighed. Alt sammen fra Open-Meteo GEFS-ensemblet, verden over. Tre ting at tjekke:",
      "groups": [
        {
          "label": "Sikkerhed og spredning",
          "text": "En sikkerhedsvurdering høj/middel/lav for de kommende dage, ud fra spredningen mellem ensemblemedlemmerne – p10–p90-intervallet af dagens højeste. Et smalt interval betyder, at modellerne er enige; et bredt betyder reel usikkerhed."
        },
        {
          "label": "Usikkerhedskegle for temperaturen",
          "text": "Medianen for dagens højeste og laveste med et skraveret bånd, der viser p10–p90-medlemsintervallet, så du præcist kan se, hvilke dage der ligger fast, og hvilke der stadig er åbne."
        },
        {
          "label": "Regnenighed",
          "text": "Andelen af medlemmer, der giver en regndag – en sandsynlighed direkte fra modelenighed frem for en enkelt kørsel, plus den mediannedbør, ensemblet forventer."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvad er et vejrensemble?",
        "a": "I stedet for at køre prognosemodellen én gang kører et ensemble den mange gange fra lidt forskellige udgangsbetingelser og giver et sæt sandsynlige udfald (medlemmer). Hvis medlemmerne er enige, er atmosfæren forudsigelig, og sikkerheden er høj; hvis de divergerer, vokser små forskelle hurtigt, og prognosen er reelt usikker. Denne visning bruger GEFS-ensemblet via Open-Meteo."
      },
      {
        "q": "Hvordan skal jeg læse sikkerhedsvurderingen?",
        "a": "Den stammer fra spredningen af dagens højeste mellem ensemblemedlemmerne – p10–p90-intervallet. En spredning under ~2,5 °C er høj sikkerhed, op til ~5 °C er middel, og bredere end det er lav. Høj sikkerhed betyder, at tallet er troværdigt; lav betyder, at du skal betragte hovedprognosen som ét af flere sandsynlige udfald."
      },
      {
        "q": "Er regnsandsynligheden den samme som på en normal prognose?",
        "a": "Den udledes på den ærlige måde: andelen af ensemblemedlemmer, der giver en regndag på dette sted. En sandsynlighed på 70 % betyder, at cirka 7 ud af 10 medlemmer giver regn – et direkte mål for modelenighed, ikke en enkelt kørsels ja/nej. Den forventede mediannedbør vises ved siden af."
      }
    ]
  },
  "fi": {
    "intro": {
      "lead": "Jokainen ennuste on valistunut arvaus, ja joinakin päivinä arvaus on varmempi kuin toisina. Yhden malliajon sijaan tämä näkymä lukee kokonaisen parvellisen jäseniä – hieman erilaisista lähtökohdista rinnakkain ajettuina – ja mittaa, kuinka yksimielisiä ne ovat. Kun jäsenet keskittyvät tiiviisti, ennuste on luotettava; kun ne hajaantuvat, suhtaudu siihen varauksella. Kaikki Open-Meteon GEFS-parviennusteesta, maailmanlaajuisesti. Kolme tarkistettavaa asiaa:",
      "groups": [
        {
          "label": "Varmuus ja hajonta",
          "text": "Korkea/kohtalainen/matala varmuusarvio tuleville päiville, joka perustuu parvijäsenten väliseen hajontaan – päivän ylimmän lämpötilan p10–p90-vaihteluväliin. Kapea väli tarkoittaa, että mallit ovat yksimielisiä; leveä tarkoittaa todellista epävarmuutta."
        },
        {
          "label": "Lämpötilan epävarmuuskeila",
          "text": "Päivän ylimmän ja alimman lämpötilan mediaani sekä varjostettu vyöhyke, joka näyttää jäsenten p10–p90-vaihteluvälin, jotta näet tarkalleen, mitkä päivät ovat varmoja ja mitkä vielä avoimia."
        },
        {
          "label": "Sateen yksimielisyys",
          "text": "Niiden jäsenten osuus, jotka tuottavat sadepäivän – todennäköisyys suoraan mallien yksimielisyydestä yhden ajon sijaan, sekä parviennusteen odottama sademäärän mediaani."
        }
      ]
    },
    "faq": [
      {
        "q": "Mikä on sääparviennuste?",
        "a": "Sen sijaan, että ennustemalli ajettaisiin kerran, parviennuste ajaa sen monta kertaa hieman erilaisista lähtötilanteista ja tuottaa joukon mahdollisia lopputuloksia (jäseniä). Jos jäsenet ovat yksimielisiä, ilmakehä on ennustettavissa ja varmuus on korkea; jos ne eroavat, pienet erot kasvavat nopeasti ja ennuste on aidosti epävarma. Tämä näkymä käyttää GEFS-parviennustetta Open-Meteon kautta."
      },
      {
        "q": "Miten varmuusluokitusta tulkitaan?",
        "a": "Se perustuu päivän ylimmän lämpötilan hajontaan parvijäsenten kesken – p10–p90-vaihteluväliin. Alle noin 2,5 °C:n hajonta on korkea varmuus, noin 5 °C:seen asti keskitaso, ja sitä leveämpi on matala. Korkea varmuus tarkoittaa, että luku on luotettava; matala tarkoittaa, että päällimmäistä ennustetta kannattaa pitää yhtenä useasta mahdollisesta lopputuloksesta."
      },
      {
        "q": "Onko sateen todennäköisyys sama kuin tavallisessa ennusteessa?",
        "a": "Se johdetaan rehellisellä tavalla: niiden parvijäsenten osuutena, jotka tuottavat sadepäivän tässä paikassa. 70 %:n todennäköisyys tarkoittaa, että noin 7 jäsentä 10:stä tuottaa sadetta – suora mallien yksimielisyyden mittari, ei yhden ajon kyllä/ei. Odotettu sademäärän mediaani näytetään vieressä."
      }
    ]
  },
  "nb": {
    "intro": {
      "lead": "Enhver prognose er et kvalifisert gjett, og noen dager er gjettet sikrere enn andre. I stedet for én modellkjøring leser denne visningen et helt ensemble av medlemmer – litt ulike utgangspunkter kjørt parallelt – og måler hvor enige de er. Når medlemmene samler seg tett, er prognosen pålitelig; når de sprer seg, bør den behandles med forsiktighet. Alt fra Open-Meteo GEFS-ensemblet, verden over. Tre ting å sjekke:",
      "groups": [
        {
          "label": "Sikkerhet og spredning",
          "text": "En sikkerhetsvurdering høy/middels/lav for de kommende dagene, ut fra spredningen mellom ensemblemedlemmene – p10–p90-intervallet for døgnmaksimum. Et smalt intervall betyr at modellene er enige; et bredt betyr reell usikkerhet."
        },
        {
          "label": "Usikkerhetskjegle for temperaturen",
          "text": "Medianen for døgnmaksimum og døgnminimum med et skyggelagt bånd som viser p10–p90-medlemsintervallet, slik at du ser nøyaktig hvilke dager som er fastlagt og hvilke som fortsatt er åpne."
        },
        {
          "label": "Nedbørsenighet",
          "text": "Andelen medlemmer som gir en nedbørsdag – en sannsynlighet direkte fra modellenighet i stedet for en enkelt kjøring, pluss mediannedbøren ensemblet forventer."
        }
      ]
    },
    "faq": [
      {
        "q": "Hva er et værensemble?",
        "a": "I stedet for å kjøre prognosemodellen én gang kjører et ensemble den mange ganger fra litt ulike utgangsforhold, og gir et sett med sannsynlige utfall (medlemmer). Hvis medlemmene er enige, er atmosfæren forutsigbar og sikkerheten høy; hvis de divergerer, vokser små forskjeller raskt og prognosen er virkelig usikker. Denne visningen bruker GEFS-ensemblet via Open-Meteo."
      },
      {
        "q": "Hvordan skal jeg lese sikkerhetsvurderingen?",
        "a": "Den kommer fra spredningen i døgnmaksimum mellom ensemblemedlemmene – p10–p90-intervallet. En spredning under ~2,5 °C er høy sikkerhet, opptil ~5 °C er middels, og bredere enn det er lav. Høy sikkerhet betyr at tallet er til å stole på; lav betyr at du bør se på hovedprognosen som ett av flere sannsynlige utfall."
      },
      {
        "q": "Er nedbørssannsynligheten den samme som på en vanlig prognose?",
        "a": "Den utledes på den ærlige måten: andelen ensemblemedlemmer som gir en nedbørsdag på dette stedet. En sannsynlighet på 70 % betyr at rundt 7 av 10 medlemmer gir nedbør – et direkte mål på modellenighet, ikke en enkelt kjørings ja/nei. Den forventede mediannedbøren vises ved siden av."
      }
    ]
  },
  "bg": {
    "intro": {
      "lead": "Всяка прогноза е най-доброто предположение, а в някои дни е по-сигурно, отколкото в други. Вместо едно изпълнение на модела този изглед чете цял ансамбъл от членове – леко различни начални точки, изпълнени паралелно – и измерва доколко са съгласни. Когато членовете се струпват плътно, прогнозата е надеждна; когато се разпръскват, приемайте я предпазливо. Всичко от ансамбъла GEFS на Open-Meteo, по целия свят. Три неща за проверка:",
      "groups": [
        {
          "label": "Надеждност и разсейване",
          "text": "Оценка на надеждността – висока, средна или ниска – за следващите дни според разсейването между членовете на ансамбъла, тоест диапазона p10–p90 на дневния максимум. Тесен диапазон означава съгласие на моделите; широк – реална неопределеност."
        },
        {
          "label": "Конус на неопределеност на температурата",
          "text": "Медианата на дневния максимум и минимум с оцветена лента, показваща диапазона p10–p90 между членовете, така че се вижда точно кои дни са сигурни и кои все още са несигурни."
        },
        {
          "label": "Съгласие за валежите",
          "text": "Делът на членовете, при които се получава ден с валеж – вероятност направо от съгласието на моделите, а не от едно изпълнение, плюс медианата на валежа, който ансамбълът очаква."
        }
      ]
    },
    "faq": [
      {
        "q": "Какво е метеорологичен ансамбъл?",
        "a": "Вместо еднократно изпълнение на модела за прогноза, ансамбълът го изпълнява многократно от леко различни начални условия, давайки набор от правдоподобни резултати (членове). Ако членовете са съгласни, атмосферата е предсказуема и надеждността е висока; ако се разминават, малките разлики бързо нарастват и прогнозата е наистина несигурна. Този изглед използва ансамбъла GEFS чрез Open-Meteo."
      },
      {
        "q": "Как да разчитам оценката за надеждност?",
        "a": "Тя идва от разсейването на дневния максимум между членовете на ансамбъла – диапазона p10–p90. Разсейване под ~2,5 °C е висока надеждност, до ~5 °C – средна, а по-широко – ниска. Висока надеждност означава, че на числото може да се вярва; ниска – че основната прогноза трябва да се приема като един от няколко правдоподобни резултата."
      },
      {
        "q": "Същата ли е вероятността за валеж като при обикновена прогноза?",
        "a": "Тя е изчислена по пряк начин: това е делът на членовете на ансамбъла, при които на това място се получава ден с валеж. Вероятност от 70 % означава, че вали при приблизително 7 от 10 членове – пряка мярка за съгласието на моделите, а не отговор „да/не“ на едно изпълнение. До нея е показана медианата на очаквания валеж."
      }
    ]
  },
  "hr": {
    "intro": {
      "lead": "Svaka je prognoza najbolja procjena, a nekih je dana sigurnija nego drugih. Umjesto jednog prolaza modela, ovaj prikaz čita cijeli ansambl članova – malo drukčije početne točke pokrenute paralelno – i mjeri koliko se slažu. Kada se članovi usko grupiraju, prognoza je pouzdana; kada se razilaze, uzmite je s oprezom. Sve iz ansambla GEFS putem Open-Meteo, diljem svijeta. Tri stvari za provjeru:",
      "groups": [
        {
          "label": "Pouzdanost i rasap",
          "text": "Procjena pouzdanosti – visoka, srednja ili niska – za nadolazeće dane prema rasapu među članovima ansambla, odnosno rasponu p10–p90 dnevnog maksimuma. Uski raspon znači slaganje modela; široki stvarnu nesigurnost."
        },
        {
          "label": "Stožac nesigurnosti temperature",
          "text": "Medijan dnevnog maksimuma i minimuma sa sjenčanim pojasom koji prikazuje raspon p10–p90 među članovima, tako da točno vidite koji su dani sigurni, a koji još otvoreni."
        },
        {
          "label": "Slaganje o oborini",
          "text": "Udio članova kod kojih ispada kišni dan – vjerojatnost izravno iz slaganja modela, a ne iz jednog prolaza, plus medijan oborine koji ansambl očekuje."
        }
      ]
    },
    "faq": [
      {
        "q": "Što je meteorološki ansambl?",
        "a": "Umjesto jednog pokretanja modela prognoze, ansambl ga pokreće mnogo puta iz malo drukčijih početnih uvjeta, dajući skup vjerojatnih ishoda (članova). Ako se članovi slažu, atmosfera je predvidljiva i pouzdanost je visoka; ako se razilaze, male razlike brzo rastu i prognoza je uistinu nesigurna. Ovaj prikaz koristi ansambl GEFS putem Open-Meteo."
      },
      {
        "q": "Kako čitati ocjenu pouzdanosti?",
        "a": "Proizlazi iz rasapa dnevnog maksimuma među članovima ansambla – raspona p10–p90. Rasap ispod ~2,5 °C visoka je pouzdanost, do ~5 °C srednja, a širi niska. Visoka pouzdanost znači da se broju može vjerovati; niska da glavnu prognozu treba shvatiti kao jedan od nekoliko vjerojatnih ishoda."
      },
      {
        "q": "Je li vjerojatnost oborine ista kao u uobičajenoj prognozi?",
        "a": "Izvedena je pošteno: to je udio članova ansambla kod kojih na ovom mjestu ispada kišni dan. Vjerojatnost od 70 % znači da kiša pada kod otprilike 7 od 10 članova – izravna mjera slaganja modela, a ne odgovor „da/ne“ jednog prolaza. Uz nju je prikazan medijan očekivane oborine."
      }
    ]
  },
  "sl": {
    "intro": {
      "lead": "Vsaka napoved je najboljša ocena, nekatere dni pa je zanesljivejša kot druge. Namesto enega samega zagona modela ta pogled bere celoten ansambel članov – nekoliko različne začetne točke, izvedene vzporedno – in meri, koliko se ujemajo. Ko se člani tesno združijo, je napoved zanesljiva; ko se razpršijo, jo jemljite previdno. Vse iz ansambla GEFS prek Open-Meteo, po vsem svetu. Tri stvari za preverjanje:",
      "groups": [
        {
          "label": "Zanesljivost in razpršenost",
          "text": "Ocena zanesljivosti – visoka, srednja ali nizka – za prihodnje dni glede na razpršenost med člani ansambla, torej razpon p10–p90 dnevnega maksimuma. Ozek razpon pomeni ujemanje modelov; širok resnično negotovost."
        },
        {
          "label": "Stožec negotovosti temperature",
          "text": "Mediana dnevnega maksimuma in minimuma z osenčenim pasom, ki prikazuje razpon p10–p90 med člani, tako da natančno vidite, kateri dnevi so zanesljivi in kateri še odprti."
        },
        {
          "label": "Ujemanje glede padavin",
          "text": "Delež članov, pri katerih nastopi dan s padavinami – verjetnost neposredno iz ujemanja modelov, ne iz enega samega zagona, poleg tega mediana padavin, ki jih pričakuje ansambel."
        }
      ]
    },
    "faq": [
      {
        "q": "Kaj je vremenski ansambel?",
        "a": "Namesto enkratnega zagona modela napovedi ga ansambel izvede večkrat iz nekoliko različnih začetnih pogojev in tako poda nabor verjetnih izidov (članov). Če se člani ujemajo, je ozračje predvidljivo in zanesljivost visoka; če se razhajajo, majhne razlike hitro rastejo in napoved je resnično negotova. Ta pogled uporablja ansambel GEFS prek Open-Meteo."
      },
      {
        "q": "Kako naj berem oceno zanesljivosti?",
        "a": "Izhaja iz razpršenosti dnevnega maksimuma med člani ansambla – razpona p10–p90. Razpršenost pod ~2,5 °C je visoka zanesljivost, do ~5 °C srednja, širša pa nizka. Visoka zanesljivost pomeni, da je številki mogoče zaupati; nizka, da je treba glavno napoved razumeti kot enega od več verjetnih izidov."
      },
      {
        "q": "Je verjetnost padavin enaka kot pri običajni napovedi?",
        "a": "Izpeljana je pošteno: je delež članov ansambla, pri katerih na tem mestu nastopi dan s padavinami. Verjetnost 70 % pomeni, da dežuje pri približno 7 od 10 članov – neposredna mera ujemanja modelov, ne odgovor „da/ne“ enega samega zagona. Ob njej je prikazana mediana pričakovanih padavin."
      }
    ]
  },
  "lt": {
    "intro": {
      "lead": "Kiekviena prognozė yra geriausias spėjimas, o kai kuriomis dienomis tas spėjimas tikresnis nei kitomis. Užuot rėmusis vienu modelio paleidimu, šis rodinys skaito visą narių ansamblį – šiek tiek skirtingus pradinius taškus, paleistus lygiagrečiai – ir matuoja, kiek jie sutaria. Kai nariai glaudžiai susitelkia, prognozė patikima; kai jie išsiskiria, vertinkite ją atsargiai. Viskas iš Open-Meteo GEFS ansamblio, visame pasaulyje. Trys dalykai, kuriuos verta patikrinti:",
      "groups": [
        {
          "label": "Patikimumas ir sklaida",
          "text": "Aukšto/vidutinio/žemo patikimumo įvertis artimiausioms dienoms pagal sklaidą tarp ansamblio narių – dienos maksimumo p10–p90 diapazoną. Siauras diapazonas reiškia, kad modeliai sutaria; platus – tikrą neapibrėžtumą."
        },
        {
          "label": "Temperatūros neapibrėžtumo kūgis",
          "text": "Dienos maksimumo ir minimumo mediana su šešėliuota juosta, rodančia p10–p90 narių diapazoną, kad tiksliai matytumėte, kurios dienos tvirtai nustatytos, o kurios dar neaiškios."
        },
        {
          "label": "Lietaus sutarimas",
          "text": "Narių, prognozuojančių lietingą dieną, dalis – tikimybė tiesiai iš modelių sutarimo, o ne iš vieno paleidimo, plius kritulių, kurių tikisi ansamblis, mediana."
        }
      ]
    },
    "faq": [
      {
        "q": "Kas yra orų ansamblis?",
        "a": "Užuot paleidęs prognozės modelį vieną kartą, ansamblis jį paleidžia daug kartų iš šiek tiek skirtingų pradinių sąlygų, gaudamas tikėtinų baigčių rinkinį (narius). Jei nariai sutaria, atmosfera nuspėjama ir patikimumas aukštas; jei jie skiriasi, maži skirtumai greitai auga ir prognozė tikrai neapibrėžta. Šis rodinys naudoja GEFS ansamblį per Open-Meteo."
      },
      {
        "q": "Kaip skaityti patikimumo įvertį?",
        "a": "Jis kyla iš dienos maksimumo sklaidos tarp ansamblio narių – p10–p90 diapazono. Sklaida iki maždaug 2,5 °C yra aukštas patikimumas, iki maždaug 5 °C – vidutinis, o platesnė už tai – žemas. Aukštas patikimumas reiškia, kad skaičius patikimas; žemas – kad pagrindinę prognozę vertinkite kaip vieną iš kelių tikėtinų baigčių."
      },
      {
        "q": "Ar lietaus tikimybė yra tokia pati kaip įprastoje prognozėje?",
        "a": "Ji išvesta sąžiningu būdu: kaip ansamblio narių, prognozuojančių lietingą dieną šioje vietoje, dalis. 70 % tikimybė reiškia, kad maždaug 7 iš 10 narių prognozuoja lietų – tiesioginis modelių sutarimo matas, o ne vieno paleidimo taip/ne. Greta parodoma tikėtinų kritulių mediana."
      }
    ]
  },
  "lv": {
    "intro": {
      "lead": "Katra prognoze ir pamatots minējums, un dažās dienās minējums ir drošāks nekā citās. Viena modeļa palaidiena vietā šis skats nolasa veselu ansambli no locekļiem – nedaudz atšķirīgus sākumpunktus, kas palaisti paralēli – un mēra, cik lielā mērā tie saskan. Kad locekļi cieši sakopojas, prognoze ir uzticama; kad tie izkliedējas, izturieties pret to piesardzīgi. Viss no Open-Meteo GEFS ansambļa, visā pasaulē. Trīs lietas, ko pārbaudīt:",
      "groups": [
        {
          "label": "Ticamība un izkliede",
          "text": "Augstas/vidējas/zemas ticamības novērtējums tuvākajām dienām, no izkliedes starp ansambļa locekļiem – dienas maksimuma p10–p90 diapazona. Šaurs diapazons nozīmē, ka modeļi saskan; plats nozīmē reālu nenoteiktību."
        },
        {
          "label": "Temperatūras nenoteiktības konuss",
          "text": "Dienas maksimuma un minimuma mediāna ar iekrāsotu joslu, kas parāda locekļu p10–p90 diapazonu, lai jūs precīzi redzētu, kuras dienas ir noteiktas un kuras vēl atvērtas."
        },
        {
          "label": "Lietus saskaņa",
          "text": "To locekļu īpatsvars, kas dod lietainu dienu – varbūtība tieši no modeļu saskaņas, nevis no viena palaidiena, kā arī nokrišņu mediāna, ko ansamblis sagaida."
        }
      ]
    },
    "faq": [
      {
        "q": "Kas ir laikapstākļu ansamblis?",
        "a": "Tā vietā, lai prognozes modeli palaistu vienreiz, ansamblis to palaiž daudzas reizes no nedaudz atšķirīgiem sākuma nosacījumiem, dodot iespējamo iznākumu kopu (locekļus). Ja locekļi saskan, atmosfēra ir prognozējama un ticamība ir augsta; ja tie atšķiras, mazās atšķirības strauji pieaug un prognoze ir patiesi nenoteikta. Šis skats izmanto GEFS ansambli, izmantojot Open-Meteo."
      },
      {
        "q": "Kā man vajadzētu interpretēt ticamības vērtējumu?",
        "a": "Tas nāk no dienas maksimuma izkliedes starp ansambļa locekļiem – p10–p90 diapazona. Izkliede zem aptuveni 2,5 °C ir augsta ticamība, līdz aptuveni 5 °C ir vidēja, bet plašāka par to ir zema. Augsta ticamība nozīmē, ka skaitlis ir uzticams; zema nozīmē, ka galveno prognozi vajadzētu uzskatīt par vienu no vairākiem iespējamiem iznākumiem."
      },
      {
        "q": "Vai lietus varbūtība ir tāda pati kā parastā prognozē?",
        "a": "Tā tiek atvasināta godīgā veidā: to ansambļa locekļu īpatsvars, kas dod lietainu dienu šajā vietā. 70 % varbūtība nozīmē, ka aptuveni 7 no 10 locekļiem dod lietu – tiešs modeļu saskaņas mērs, nevis viena palaidiena jā/nē. Sagaidāmā nokrišņu mediāna ir parādīta blakus."
      }
    ]
  },
  "et": {
    "intro": {
      "lead": "Iga prognoos on põhjendatud oletus ja mõnel päeval on oletus kindlam kui teisel. Ühe mudelijooksu asemel loeb see vaade terve ansambli liikmeid – veidi erinevad lähtepunktid, mis jooksevad paralleelselt – ja mõõdab, kui üksmeelsed nad on. Kui liikmed koonduvad tihedalt, on prognoos usaldusväärne; kui nad hajuvad, suhtu sellesse ettevaatusega. Kõik Open-Meteo GEFS-ansamblist, üle maailma. Kolm asja, mida vaadata:",
      "groups": [
        {
          "label": "Kindlus ja hajuvus",
          "text": "Kõrge/keskmise/madala kindluse hinnang lähipäevadeks, ansambli liikmete vahelisest hajuvusest – päeva maksimumi p10–p90 vahemikust. Kitsas vahemik tähendab, et mudelid on üksmeelsed; lai tähendab tõelist ebakindlust."
        },
        {
          "label": "Temperatuuri ebakindluse koonus",
          "text": "Päeva maksimumi ja miinimumi mediaan koos varjutatud vööndiga, mis näitab liikmete p10–p90 vahemikku, nii et näed täpselt, millised päevad on paigas ja millised veel lahtised."
        },
        {
          "label": "Saju üksmeel",
          "text": "Nende liikmete osakaal, mis annavad sajuse päeva – tõenäosus otse mudelite üksmeelest, mitte üksikjooksust, pluss mediaansademed, mida ansambel ootab."
        }
      ]
    },
    "faq": [
      {
        "q": "Mis on ilmaansambel?",
        "a": "Selle asemel et prognoosimudelit üks kord jooksutada, jooksutab ansambel seda palju kordi veidi erinevatest lähtetingimustest, andes rea tõenäolisi tulemusi (liikmeid). Kui liikmed on üksmeelsed, on atmosfäär ennustatav ja kindlus kõrge; kui nad lahknevad, kasvavad väikesed erinevused kiiresti ja prognoos on tõeliselt ebakindel. See vaade kasutab GEFS-ansamblit Open-Meteo kaudu."
      },
      {
        "q": "Kuidas peaksin kindluse hinnangut lugema?",
        "a": "See tuleneb päeva maksimumi hajuvusest ansambli liikmete lõikes – p10–p90 vahemikust. Hajuvus alla umbes 2,5 °C on kõrge kindlus, kuni umbes 5 °C on keskmine ja sellest laiem on madal. Kõrge kindlus tähendab, et arv on usaldusväärne; madal tähendab, et põhiprognoos on vaid üks mitmest tõenäolisest tulemusest."
      },
      {
        "q": "Kas saju tõenäosus on sama mis tavalisel prognoosil?",
        "a": "See tuletatakse ausal viisil: nende ansambli liikmete osakaaluna, mis annavad selles kohas sajuse päeva. 70 % tõenäosus tähendab, et ligikaudu 7 liiget 10-st annab vihma – mudelite üksmeele otsene mõõt, mitte üksikjooksu jah/ei. Oodatav mediaansademe hulk on näidatud kõrval."
      }
    ]
  },
  "ca": {
    "intro": {
      "lead": "Tota previsió és una estimació aproximada, i alguns dies és una estimació més segura que d'altres. En lloc d'una única execució del model, aquesta vista llegeix tot un ensemble de membres — punts de partida lleugerament diferents executats en paral·lel — i mesura fins a quin punt coincideixen. Quan els membres s'agrupen estretament la previsió és fiable; quan s'obren en ventall, tracta-la amb cautela. Tot a partir de l'ensemble GEFS d'Open-Meteo, arreu del món. Tres coses a comprovar:",
      "groups": [
        {
          "label": "Fiabilitat i dispersió",
          "text": "Una lectura de fiabilitat alta/mitjana/baixa per als propers dies, a partir de la dispersió entre els membres de l'ensemble — el rang p10–p90 de la màxima diària. Un rang estret significa que els models coincideixen; un d'ampli significa incertesa real."
        },
        {
          "label": "Con d'incertesa de temperatura",
          "text": "La màxima i la mínima diàries medianes amb una franja ombrejada que mostra el rang p10–p90 dels membres, perquè vegis exactament quins dies estan ben definits i quins encara són oberts."
        },
        {
          "label": "Acord sobre la pluja",
          "text": "La proporció de membres que produeixen un dia plujós — una probabilitat directament de l'acord dels models en lloc d'una única execució, més la precipitació mediana que espera l'ensemble."
        }
      ]
    },
    "faq": [
      {
        "q": "Què és un ensemble meteorològic?",
        "a": "En lloc d'executar el model de previsió una sola vegada, un ensemble l'executa moltes vegades des de condicions inicials lleugerament diferents, donant un conjunt de resultats plausibles (els membres). Si els membres coincideixen, l'atmosfera és predictible i la fiabilitat és alta; si divergeixen, petites diferències creixen ràpidament i la previsió és realment incerta. Aquesta vista utilitza l'ensemble GEFS mitjançant Open-Meteo."
      },
      {
        "q": "Com he d'interpretar el nivell de fiabilitat?",
        "a": "Prové de la dispersió de la màxima diària entre els membres de l'ensemble — el rang p10–p90. Una dispersió per sota d'uns 2,5 °C és fiabilitat alta, fins a uns 5 °C és mitjana, i per sobre d'això és baixa. Una fiabilitat alta significa que la xifra és de confiança; una de baixa significa tractar la previsió principal com un de diversos resultats plausibles."
      },
      {
        "q": "La probabilitat de pluja és la mateixa que en una previsió normal?",
        "a": "S'obté de la manera honesta: la proporció de membres de l'ensemble que produeixen un dia plujós en aquest lloc. Una probabilitat del 70 % significa que aproximadament 7 de cada 10 membres donen pluja — una mesura directa de l'acord dels models, no el sí/no d'una única execució. La precipitació mediana esperada es mostra al costat."
      }
    ]
  },
  "is": {
    "intro": {
      "lead": "Sérhver spá er upplýst ágiskun, og suma daga er ágiskunin öruggari en aðra. Í stað einnar líkanakeyrslu les þessi sýn heila safnspá af stökum – örlítið ólíka upphafsstaði keyrða samhliða – og mælir hversu sammála þau eru. Þegar stökin þjappast þétt saman er spáin áreiðanleg; þegar þau dreifast skaltu taka henni með varúð. Allt úr Open-Meteo GEFS-safnspánni, um allan heim. Þrennt til að skoða:",
      "groups": [
        {
          "label": "Vissa og dreifing",
          "text": "Mat á vissu – mikil/miðlungs/lítil – fyrir næstu daga, út frá dreifingunni milli spástakanna – p10–p90-bili hámarkshita dagsins. Þröngt bil þýðir að líkönin eru sammála; breitt þýðir raunverulega óvissu."
        },
        {
          "label": "Óvissukeila fyrir hita",
          "text": "Miðgildi hámarks- og lágmarkshita dagsins ásamt skyggðu belti sem sýnir p10–p90-bil stakanna, svo þú sjáir nákvæmlega hvaða dagar eru negldir niður og hvaða eru enn opnir."
        },
        {
          "label": "Úrkomusamræmi",
          "text": "Hlutfall stakanna sem gefa úrkomudag – líkur beint út frá samræmi líkana frekar en einni keyrslu, auk miðgildis úrkomu sem safnspáin gerir ráð fyrir."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvað er veðursafnspá?",
        "a": "Í stað þess að keyra spálíkanið einu sinni keyrir safnspá það mörgum sinnum frá örlítið ólíkum upphafsskilyrðum og gefur safn af líklegum niðurstöðum (stökum). Ef stökin eru sammála er lofthjúpurinn fyrirsjáanlegur og vissan mikil; ef þau greinir á vaxa litlir munir hratt og spáin er raunverulega óviss. Þessi sýn notar GEFS-safnspána gegnum Open-Meteo."
      },
      {
        "q": "Hvernig á ég að lesa vissumatið?",
        "a": "Það kemur frá dreifingu hámarkshita dagsins milli spástakanna – p10–p90-bilinu. Dreifing undir um 2,5 °C er mikil vissa, allt að um 5 °C er miðlungs, og breiðari en það er lítil. Mikil vissa þýðir að talan er traust; lítil þýðir að þú ættir að líta á aðalspána sem eina af nokkrum líklegum niðurstöðum."
      },
      {
        "q": "Eru líkur á úrkomu þær sömu og á venjulegri spá?",
        "a": "Þær eru leiddar á heiðarlegan hátt: hlutfall spástaka sem gefa úrkomudag á þessum stað. 70 % líkur þýða að um það bil 7 af hverjum 10 stökum gefa úrkomu – bein mæling á samræmi líkana, ekki já/nei einnar keyrslu. Væntanlegt miðgildi úrkomu er sýnt við hliðina."
      }
    ]
  },
  "tr": {
    "intro": {
      "lead": "Her tahmin bir en iyi tahmindir ve bazı günler bu tahmin diğerlerinden daha kesindir. Bu görünüm, tek bir model çalıştırması yerine tüm bir üye kümesini – paralel çalıştırılan, biraz farklı başlangıç noktalarını – okur ve bunların ne kadar uyuştuğunu ölçer. Üyeler sıkıca kümelendiğinde tahmin güvenilirdir; ayrıştıklarında temkinli yaklaşın. Tümü Open-Meteo GEFS kümesinden, dünya genelinde. Kontrol edilecek üç şey:",
      "groups": [
        {
          "label": "Güvenilirlik ve yayılım",
          "text": "Önümüzdeki günler için, küme üyeleri arasındaki yayılımdan – günlük en yüksek sıcaklığın p10–p90 aralığından – gelen yüksek/orta/düşük bir güvenilirlik değeri. Dar bir aralık modellerin uyuştuğu, geniş bir aralık ise gerçek belirsizlik anlamına gelir."
        },
        {
          "label": "Sıcaklık belirsizlik konisi",
          "text": "Günlük en yüksek ve en düşük sıcaklığın medyanı ile p10–p90 üye aralığını gösteren gölgeli bir bant; böylece hangi günlerin net biçimde belirlendiğini, hangilerinin hâlâ belirsiz olduğunu tam olarak görebilirsiniz."
        },
        {
          "label": "Yağmur uyumu",
          "text": "Yağmurlu bir gün üreten üyelerin oranı – tek bir çalıştırmadan değil, doğrudan model uyumundan gelen bir olasılık, ayrıca kümenin beklediği medyan yağış."
        }
      ]
    },
    "faq": [
      {
        "q": "Hava kümesi (ensemble) nedir?",
        "a": "Tahmin modelini bir kez çalıştırmak yerine küme, onu biraz farklı başlangıç koşullarından birçok kez çalıştırır ve olası sonuçlardan oluşan bir küme (üyeler) verir. Üyeler uyuşuyorsa atmosfer öngörülebilirdir ve güvenilirlik yüksektir; ayrışıyorlarsa küçük farklar hızla büyür ve tahmin gerçekten belirsizdir. Bu görünüm, Open-Meteo aracılığıyla GEFS kümesini kullanır."
      },
      {
        "q": "Güvenilirlik derecesini nasıl okumalıyım?",
        "a": "Günlük en yüksek sıcaklığın küme üyeleri arasındaki yayılımından – p10–p90 aralığından – gelir. Yaklaşık 2,5 °C altındaki bir yayılım yüksek güvenilirlik, yaklaşık 5 °C'ye kadar orta, bundan daha geniş olan ise düşüktür. Yüksek güvenilirlik sayının güvenilir olduğu, düşük ise ana tahmini birkaç olası sonuçtan biri olarak değerlendirmeniz gerektiği anlamına gelir."
      },
      {
        "q": "Yağmur olasılığı normal bir tahmindekiyle aynı mı?",
        "a": "Dürüst yolla türetilir: bu konumda yağmurlu bir gün üreten küme üyelerinin oranı. %70 olasılık, kabaca 10 üyeden 7'sinin yağmur ürettiği anlamına gelir – tek bir çalıştırmanın evet/hayır'ı değil, doğrudan model uyumunun bir ölçüsü. Beklenen medyan yağış yanında gösterilir."
      }
    ]
  },
  "ar": {
    "intro": {
      "lead": "كل تنبؤ هو أفضل تخمين، وفي بعض الأيام يكون التخمين أكثر يقينًا منه في غيرها. بدلًا من تشغيل نموذج واحد، تقرأ هذه الواجهة تجميعًا كاملًا من الأعضاء — نقاط بداية مختلفة قليلًا تُشغَّل بالتوازي — وتقيس مدى توافقها. حين تتجمّع الأعضاء بإحكام يكون التنبؤ موثوقًا؛ وحين تتباعد تعامل معه بحذر. كل ذلك من تجميع GEFS عبر Open-Meteo، حول العالم. ثلاثة أمور للتحقق منها:",
      "groups": [
        {
          "label": "الموثوقية والتشتّت",
          "text": "قراءة موثوقية عالية/متوسطة/منخفضة للأيام القادمة، من التشتّت بين أعضاء التجميع — مدى p10–p90 للعظمى اليومية. المدى الضيّق يعني توافق النماذج؛ والواسع يعني عدم يقين حقيقي."
        },
        {
          "label": "مخروط عدم اليقين للحرارة",
          "text": "وسيط العظمى والصغرى اليومية مع نطاق مظلّل يُظهر مدى p10–p90 للأعضاء، لترى بدقة أي الأيام محسومة وأيها لا يزال مفتوحًا."
        },
        {
          "label": "توافق المطر",
          "text": "نسبة الأعضاء التي تُنتج يومًا ممطرًا — احتمال مباشر من توافق النماذج بدلًا من تشغيل واحد، إضافة إلى وسيط الهطول الذي يتوقعه التجميع."
        }
      ]
    },
    "faq": [
      {
        "q": "ما هو التجميع الجوي (ensemble)؟",
        "a": "بدلًا من تشغيل نموذج التنبؤ مرة واحدة، يشغّله التجميع مرات عديدة من ظروف بداية مختلفة قليلًا، ما يعطي مجموعة من النتائج المحتملة (الأعضاء). إذا توافقت الأعضاء كان الغلاف الجوي قابلًا للتنبؤ والموثوقية عالية؛ وإذا تباعدت نمت الفروق الصغيرة بسرعة وصار التنبؤ غير مؤكد فعلًا. تستخدم هذه الواجهة تجميع GEFS عبر Open-Meteo."
      },
      {
        "q": "كيف ينبغي أن أقرأ تقييم الموثوقية؟",
        "a": "يأتي من تشتّت العظمى اليومية عبر أعضاء التجميع — مدى p10–p90. تشتّت أقل من نحو 2.5 °C هو موثوقية عالية، وحتى نحو 5 °C متوسطة، وأوسع من ذلك منخفضة. تعني الموثوقية العالية أن الرقم جدير بالثقة؛ وتعني المنخفضة أن تتعامل مع التنبؤ الرئيسي كواحد من عدة نتائج محتملة."
      },
      {
        "q": "هل احتمال المطر هو نفسه في التنبؤ العادي؟",
        "a": "يُشتق بالطريقة الأمينة: نسبة أعضاء التجميع التي تُنتج يومًا ممطرًا في هذا الموقع. احتمال 70% يعني أن نحو 7 من كل 10 أعضاء تُمطر — قياس مباشر لتوافق النماذج، وليس نعم/لا لتشغيل واحد. ويُعرض وسيط الهطول المتوقع بجانبه."
      }
    ]
  },
  "fa": {
    "intro": {
      "lead": "هر پیش‌بینی یک بهترین حدس است و برخی روزها این حدس مطمئن‌تر از روزهای دیگر است. این نما به‌جای یک اجرای مدل، یک گروه کامل از اعضا را می‌خواند — نقاط آغازین اندکی متفاوت که به‌صورت موازی اجرا شده‌اند — و می‌سنجد چقدر با هم توافق دارند. وقتی اعضا به‌طور فشرده گرد هم می‌آیند پیش‌بینی قابل‌اعتماد است؛ وقتی از هم باز می‌شوند با احتیاط با آن برخورد کنید. همه از گروه GEFS از طریق Open-Meteo، در سراسر جهان. سه چیز برای بررسی:",
      "groups": [
        {
          "label": "اطمینان و پراکندگی",
          "text": "یک خوانش اطمینان بالا/متوسط/پایین برای روزهای پیش‌رو، از پراکندگی میان اعضای گروه — بازهٔ p10–p90 بیشینهٔ روزانه. بازهٔ باریک یعنی مدل‌ها توافق دارند؛ بازهٔ پهن یعنی عدم‌قطعیت واقعی."
        },
        {
          "label": "مخروط عدم‌قطعیت دما",
          "text": "میانهٔ بیشینه و کمینهٔ روزانه با نواری سایه‌دار که بازهٔ p10–p90 اعضا را نشان می‌دهد، تا دقیقاً ببینید کدام روزها قطعی‌اند و کدام هنوز نامعلوم."
        },
        {
          "label": "توافق باران",
          "text": "سهم اعضایی که روزی بارانی تولید می‌کنند — احتمالی مستقیم از توافق مدل‌ها به‌جای یک اجرای واحد، به‌علاوهٔ میانهٔ بارشی که گروه انتظار دارد."
        }
      ]
    },
    "faq": [
      {
        "q": "گروه هواشناسی (ensemble) چیست؟",
        "a": "به‌جای اجرای یک‌بارهٔ مدل پیش‌بینی، گروه آن را بارها از شرایط آغازین اندکی متفاوت اجرا می‌کند و مجموعه‌ای از نتایج محتمل (اعضا) می‌دهد. اگر اعضا توافق داشته باشند جوّ پیش‌بینی‌پذیر است و اطمینان بالاست؛ اگر واگرا شوند تفاوت‌های کوچک به‌سرعت رشد می‌کنند و پیش‌بینی واقعاً نامطمئن است. این نما از گروه GEFS از طریق Open-Meteo استفاده می‌کند."
      },
      {
        "q": "درجهٔ اطمینان را چگونه بخوانم؟",
        "a": "این از پراکندگی بیشینهٔ روزانه در میان اعضای گروه — بازهٔ p10–p90 — می‌آید. پراکندگی کمتر از حدود 2.5 °C اطمینان بالا، تا حدود 5 °C متوسط، و پهن‌تر از آن پایین است. اطمینان بالا یعنی عدد قابل‌اعتماد است؛ اطمینان پایین یعنی پیش‌بینی اصلی را یکی از چند نتیجهٔ محتمل در نظر بگیرید."
      },
      {
        "q": "آیا احتمال باران با پیش‌بینی معمولی یکسان است؟",
        "a": "به شیوهٔ صادقانه به‌دست می‌آید: سهم اعضای گروه که روزی بارانی در این مکان تولید می‌کنند. احتمال 70٪ یعنی تقریباً 7 عضو از هر 10 عضو باران دارند — سنجه‌ای مستقیم از توافق مدل‌ها، نه بلی/خیرِ یک اجرای واحد. میانهٔ بارش موردانتظار در کنارش نمایش داده می‌شود."
      }
    ]
  },
  "ja": {
    "intro": {
      "lead": "どの予報も最善の推測であり、日によって推測の確からしさは変わります。このビューは1回のモデル実行ではなく、わずかに異なる初期条件で並列に実行したメンバーからなるアンサンブル全体を読み取り、それらがどれだけ一致するかを測ります。メンバーが密に集まれば予報は信頼でき、広がれば慎重に扱うべきです。いずれもOpen-Meteo経由のGEFSアンサンブルに基づき、世界中を対象としています。確認すべき3点：",
      "groups": [
        {
          "label": "信頼度とばらつき",
          "text": "今後数日の高／中／低の信頼度を、アンサンブルメンバー間のばらつき（日最高気温のp10–p90範囲）から算出。範囲が狭いほどモデルが一致し、広いほど実際の不確実性を意味します。"
        },
        {
          "label": "気温の不確実性コーン",
          "text": "日最高気温と最低気温の中央値に、p10–p90のメンバー範囲を示す網掛け帯を重ね、どの日が確定していてどの日がまだ不確定かを正確に見られます。"
        },
        {
          "label": "降水一致度",
          "text": "雨の日を予測するメンバーの割合：単一実行ではなくモデル一致度から直接得た確率に加え、アンサンブルが見込む降水量の中央値。"
        }
      ]
    },
    "faq": [
      {
        "q": "気象アンサンブルとは何ですか？",
        "a": "予報モデルを1回実行する代わりに、アンサンブルはわずかに異なる初期条件から何度も実行し、起こりうる結果の集合（メンバー）を得ます。メンバーが一致すれば大気は予測可能で信頼度は高く、分岐すれば小さな差が急速に拡大し予報は本当に不確実になります。このビューはOpen-Meteo経由のGEFSアンサンブルを使用しています。"
      },
      {
        "q": "信頼度の評価はどう読めばよいですか？",
        "a": "これは日最高気温のアンサンブルメンバー間のばらつき（p10–p90範囲）から得られます。ばらつきが約2.5 °C未満なら信頼度は高、約5 °Cまでなら中、それより広ければ低です。信頼度が高いとは数値が信頼できること、低いとは主予報を複数のありうる結果の一つとして扱うべきことを意味します。"
      },
      {
        "q": "降水確率は通常の予報と同じですか？",
        "a": "誠実な方法で導かれます：この地点で雨の日を予測するアンサンブルメンバーの割合です。70%の確率はおよそ10メンバーのうち7つが雨になることを意味します。単一実行のイエス／ノーではなく、モデル一致度の直接的な指標です。予想降水量の中央値を隣に表示しています。"
      }
    ]
  },
  "zh": {
    "intro": {
      "lead": "每一次预报都是最佳猜测，而有些天的猜测比其他天更有把握。本视图不依赖单次模式运行，而是读取由成员组成的整个集合——略有不同的初始点并行运行——并衡量它们的一致程度。成员紧密聚拢时预报可靠；发散时则应谨慎看待。全部来自Open-Meteo的GEFS集合，覆盖全球。三点值得查看：",
      "groups": [
        {
          "label": "可信度与离散度",
          "text": "根据集合成员之间的离散度——日最高气温的p10–p90范围——给出未来几天的高／中／低可信度读数。范围窄表示模式一致；范围宽则表示存在真实的不确定性。"
        },
        {
          "label": "气温不确定性锥",
          "text": "日最高与最低气温的中位数，配以显示p10–p90成员范围的阴影带，让你准确看出哪些天已经确定，哪些天仍未确定。"
        },
        {
          "label": "降水一致度",
          "text": "预测出现雨天的成员占比——直接源自模式一致度而非单次运行的概率，另附集合预期的降水量中位数。"
        }
      ]
    },
    "faq": [
      {
        "q": "什么是天气集合预报（ensemble）？",
        "a": "集合预报不是只运行一次预报模式，而是从略有不同的初始条件多次运行，得到一组可能的结果（成员）。若成员一致，大气是可预测的，可信度高；若发散，微小差异会迅速增长，预报确实不确定。本视图通过Open-Meteo使用GEFS集合。"
      },
      {
        "q": "应如何解读可信度等级？",
        "a": "它来自日最高气温在集合成员之间的离散度——p10–p90范围。离散度低于约2.5 °C为高可信度，至约5 °C为中，更宽则为低。高可信度意味着数值可信；低可信度意味着应将主要预报视为多种可能结果之一。"
      },
      {
        "q": "降水概率与普通预报中的相同吗？",
        "a": "它的算法很直接：在该地点预测出现雨天的集合成员占比。70%的概率意味着约每10个成员中有7个下雨——这是模式一致度的直接度量，而非单次运行的是／否。预期降水量的中位数显示在旁边。"
      }
    ]
  },
  "ko": {
    "intro": {
      "lead": "모든 예보는 최선의 추측이며, 어떤 날의 추측은 다른 날보다 더 확실합니다. 이 화면은 단일 모델 실행 대신 전체 앙상블 멤버(약간씩 다른 시작점에서 병렬로 돌린 실행들)를 읽어 이들이 얼마나 일치하는지 측정합니다. 멤버가 촘촘히 모이면 예보는 신뢰할 만하고, 흩어지면 신중히 다루어야 합니다. 모두 Open-Meteo GEFS 앙상블에서, 전 세계에 걸쳐 제공됩니다. 확인할 세 가지:",
      "groups": [
        {
          "label": "신뢰도와 퍼짐",
          "text": "앙상블 멤버 간의 퍼짐(일 최고기온의 p10–p90 범위)에서 얻은 앞으로 며칠간의 높음/보통/낮음 신뢰도. 범위가 좁으면 모델이 일치하고, 넓으면 실제 불확실성을 뜻합니다."
        },
        {
          "label": "기온 불확실성 범위",
          "text": "일 최고·최저기온의 중앙값에 p10–p90 멤버 범위를 나타내는 음영 띠를 더해, 어느 날이 확정되었고 어느 날이 아직 열려 있는지 정확히 볼 수 있습니다."
        },
        {
          "label": "강수 일치도",
          "text": "비 오는 날을 예측하는 멤버의 비율: 단일 실행이 아니라 모델 일치도에서 곧바로 얻은 확률에, 앙상블이 예상하는 강수량 중앙값을 더했습니다."
        }
      ]
    },
    "faq": [
      {
        "q": "기상 앙상블이란 무엇인가요?",
        "a": "예보 모델을 한 번 실행하는 대신, 앙상블은 약간씩 다른 초기 조건에서 여러 번 실행하여 가능한 결과의 집합(멤버)을 얻습니다. 멤버가 일치하면 대기는 예측 가능하고 신뢰도가 높으며, 갈라지면 작은 차이가 빠르게 커져 예보가 실제로 불확실해집니다. 이 화면은 Open-Meteo를 통해 GEFS 앙상블을 사용합니다."
      },
      {
        "q": "신뢰도 등급은 어떻게 읽어야 하나요?",
        "a": "이는 일 최고기온이 앙상블 멤버 전체에서 퍼진 정도(p10–p90 범위)에서 나옵니다. 퍼짐이 약 2.5 °C 미만이면 높음, 약 5 °C까지면 보통, 그보다 넓으면 낮음입니다. 높은 신뢰도는 수치가 믿을 만하다는 뜻이고, 낮음은 대표 예보를 여러 가능한 결과 중 하나로 다루라는 뜻입니다."
      },
      {
        "q": "강수 확률은 일반 예보의 것과 같나요?",
        "a": "정직한 방식으로 도출됩니다: 이 지점에서 비 오는 날을 예측하는 앙상블 멤버의 비율입니다. 70% 확률은 약 10개 멤버 중 7개가 비를 예측한다는 뜻으로, 단일 실행의 예/아니오가 아니라 모델 일치도의 직접적인 척도입니다. 예상 강수량 중앙값이 옆에 함께 표시됩니다."
      }
    ]
  },
  "vi": {
    "intro": {
      "lead": "Mọi dự báo đều là phỏng đoán tốt nhất, và có những ngày phỏng đoán chắc chắn hơn ngày khác. Thay vì một lần chạy mô hình, khung nhìn này đọc cả một tổ hợp thành viên — những điểm khởi đầu hơi khác nhau chạy song song — và đo mức độ đồng thuận của chúng. Khi các thành viên tụ lại chặt chẽ, dự báo đáng tin cậy; khi chúng tỏa ra, hãy xem xét thận trọng. Tất cả từ tổ hợp GEFS qua Open-Meteo, trên toàn thế giới. Ba điều cần kiểm tra:",
      "groups": [
        {
          "label": "Độ tin cậy & độ tản mát",
          "text": "Một chỉ số độ tin cậy cao/trung bình/thấp cho những ngày tới, từ độ tản mát giữa các thành viên tổ hợp — khoảng p10–p90 của nhiệt độ cao nhất trong ngày. Khoảng hẹp nghĩa là các mô hình đồng thuận; khoảng rộng nghĩa là bất định thực sự."
        },
        {
          "label": "Nón bất định nhiệt độ",
          "text": "Trung vị nhiệt độ cao nhất và thấp nhất trong ngày với dải tô bóng thể hiện khoảng p10–p90 của các thành viên, để bạn thấy chính xác ngày nào đã chắc chắn và ngày nào vẫn còn chưa ngã ngũ."
        },
        {
          "label": "Mức đồng thuận về mưa",
          "text": "Tỷ lệ thành viên cho ra một ngày mưa — xác suất lấy thẳng từ mức đồng thuận của các mô hình thay vì một lần chạy đơn lẻ, cùng với trung vị lượng mưa mà tổ hợp dự kiến."
        }
      ]
    },
    "faq": [
      {
        "q": "Tổ hợp thời tiết (ensemble) là gì?",
        "a": "Thay vì chạy mô hình dự báo một lần, tổ hợp chạy nó nhiều lần từ những điều kiện khởi đầu hơi khác nhau, cho ra một tập các kết quả khả dĩ (các thành viên). Nếu các thành viên đồng thuận, khí quyển dễ dự đoán và độ tin cậy cao; nếu phân kỳ, những khác biệt nhỏ tăng nhanh và dự báo thực sự bất định. Khung nhìn này dùng tổ hợp GEFS qua Open-Meteo."
      },
      {
        "q": "Nên đọc mức độ tin cậy như thế nào?",
        "a": "Nó đến từ độ tản mát của nhiệt độ cao nhất trong ngày giữa các thành viên tổ hợp — khoảng p10–p90. Độ tản mát dưới khoảng 2,5 °C là độ tin cậy cao, đến khoảng 5 °C là trung bình, rộng hơn thế là thấp. Độ tin cậy cao nghĩa là con số đáng tin; thấp nghĩa là hãy coi dự báo chính là một trong nhiều kết quả khả dĩ."
      },
      {
        "q": "Xác suất mưa có giống như trong dự báo thông thường không?",
        "a": "Nó được suy ra theo cách trung thực: tỷ lệ thành viên tổ hợp cho ra một ngày mưa tại địa điểm này. Xác suất 70 % nghĩa là khoảng 7 trong 10 thành viên có mưa — một thước đo trực tiếp về mức đồng thuận của các mô hình, không phải câu có/không của một lần chạy. Trung vị lượng mưa dự kiến được hiển thị bên cạnh."
      }
    ]
  }
};
