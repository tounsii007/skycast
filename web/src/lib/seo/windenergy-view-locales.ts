// AUTO-GENERATED — native translations of the /wind-energy hub intro + FAQ in 32 languages.
// Regenerate with scratchpad/i18n-src/we/assemble.mjs. EN + DE stay inline in view-seo.ts.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";
export const WINDENERGY_VIEW_LOCALES: Record<string, { intro: ViewIntroContent; faq: ViewFaqItem[] }> = {
  "fr": {
    "intro": {
      "lead": "L'énergie éolienne dépend avant tout du vent à hauteur de moyeu, et non au sol\u00a0: le rotor d'une éolienne moderne se trouve à 100–180 m de hauteur, là où le vent est plus fort et plus régulier que la brise que l'on ressent. Cette vue lit la vitesse et la direction du vent à 10, 80, 120 et 180 m, puis fait passer le vent à hauteur de moyeu par la courbe de puissance d'une éolienne terrestre générique pour estimer un facteur de charge. Chaque valeur provient en direct d'Open-Meteo, partout dans le monde. Trois choses à vérifier\u00a0:",
      "groups": [
        {
          "label": "Profil du vent selon l'altitude",
          "text": "Vitesse du vent à chaque niveau, de 10 m à 180 m — le cisaillement vertical qui montre pourquoi les éoliennes sont hautes et à quel point le vent est plus fort au rotor qu'en surface."
        },
        {
          "label": "Courbe de puissance et facteur de charge",
          "text": "Position du vent actuel à hauteur de moyeu sur la courbe de puissance d'une éolienne\u00a0: rien en dessous de la vitesse de démarrage, une montée cubique abrupte jusqu'à la puissance nominale, la pleine puissance sur le plateau, et un arrêt au-delà de la vitesse de coupure."
        },
        {
          "label": "Prévision de production",
          "text": "Une prévision sur 7 jours du facteur de charge moyen quotidien et du vent au moyeu, pour repérer d'un coup d'œil les périodes venteuses et productives comme les accalmies."
        }
      ]
    },
    "faq": [
      {
        "q": "Qu'est-ce qu'un facteur de charge\u00a0?",
        "a": "C'est la part de la puissance nominale d'une éolienne qu'elle produit réellement, compte tenu du vent. À 40 %, l'éolienne génère 40 % de son maximum. Il s'obtient en faisant passer le vent à hauteur de moyeu par une courbe de puissance générique\u00a0: en dessous de ~3 m/s il n'y a rien, la production monte fortement jusqu'à la puissance nominale vers ~12 m/s, et au-delà de ~25 m/s l'éolienne s'arrête pour se protéger."
      },
      {
        "q": "Pourquoi utiliser le vent à 120 m plutôt qu'en surface\u00a0?",
        "a": "Le rotor d'une éolienne balaie environ 100 à 180 m de hauteur, là où le vent est nettement plus fort qu'au niveau de 10 m qu'affiche habituellement une application météo — car le frottement avec le sol ralentit le vent de surface. La puissance éolienne varie comme le cube de la vitesse, cette différence est donc décisive, c'est pourquoi cette vue lit le vent à hauteur de moyeu."
      },
      {
        "q": "Est-ce lié à un parc éolien précis\u00a0?",
        "a": "Non — il s'agit de la courbe de puissance d'une éolienne terrestre moderne générique appliquée au vent modélisé à cet endroit, c'est donc un facteur de charge indicatif, et non la production d'une machine précise. Les éoliennes, la hauteur de moyeu et l'implantation d'un parc réel modifieraient les chiffres, mais le profil et la prévision montrent tout de même quand le vent est favorable."
      }
    ]
  },
  "es": {
    "intro": {
      "lead": "La energía eólica depende sobre todo del viento a altura de buje, no del que sopla a ras de suelo: el rotor de un aerogenerador moderno se sitúa a 100–180 m de altura, donde el viento es más fuerte y constante que la brisa que se percibe. Esta vista lee la velocidad y la dirección del viento a 10, 80, 120 y 180 m, y luego hace pasar el viento a altura de buje por la curva de potencia de un aerogenerador terrestre genérico para estimar un factor de capacidad. Cada dato procede en directo de Open-Meteo, en todo el mundo. Tres cosas que conviene comprobar:",
      "groups": [
        {
          "label": "Perfil del viento por altura",
          "text": "Velocidad del viento en cada nivel, de 10 m hasta 180 m — la cizalladura vertical que muestra por qué los aerogeneradores son altos y cuánto más fuerte es el viento en el rotor que en la superficie."
        },
        {
          "label": "Curva de potencia y factor de capacidad",
          "text": "Dónde se sitúa el viento actual a altura de buje en la curva de potencia de un aerogenerador: nada por debajo de la velocidad de arranque, un ascenso cúbico pronunciado hasta la potencia nominal, plena potencia en la meseta y una parada por encima de la velocidad de corte."
        },
        {
          "label": "Previsión de generación",
          "text": "Una previsión a 7 días del factor de capacidad medio diario y del viento a altura de buje, para ver de un vistazo los periodos ventosos y de alta producción y las calmas."
        }
      ]
    },
    "faq": [
      {
        "q": "¿Qué es un factor de capacidad?",
        "a": "Es la proporción de la potencia nominal de un aerogenerador que realmente produce con el viento reinante. Al 40 %, el aerogenerador genera el 40 % de su máximo. Se obtiene haciendo pasar el viento a altura de buje por una curva de potencia genérica: por debajo de ~3 m/s no hay nada, la generación asciende con fuerza hasta la potencia nominal en torno a ~12 m/s, y por encima de ~25 m/s el aerogenerador se detiene para protegerse."
      },
      {
        "q": "¿Por qué usar el viento a 120 m en lugar del de superficie?",
        "a": "El rotor de un aerogenerador barre aproximadamente de 100 a 180 m de altura, donde el viento es notablemente más fuerte que en el nivel de 10 m que suele mostrar una aplicación del tiempo — porque la fricción con el suelo frena el viento de superficie. La potencia eólica varía con el cubo de la velocidad, así que esa diferencia es decisiva, y por eso esta vista lee el viento a altura de buje."
      },
      {
        "q": "¿Esto está vinculado a un parque eólico concreto?",
        "a": "No — es la curva de potencia de un aerogenerador terrestre moderno genérico aplicada al viento modelizado en esta ubicación, por lo que es un factor de capacidad orientativo y no la generación de una máquina concreta. Los aerogeneradores, la altura de buje y el emplazamiento de un parque real modificarían las cifras, pero el perfil y la previsión siguen mostrando cuándo el viento es favorable."
      }
    ]
  },
  "it": {
    "intro": {
      "lead": "L'energia eolica dipende soprattutto dal vento all'altezza del mozzo, non da quello al suolo: il rotore di un aerogeneratore moderno si trova a 100–180 m di altezza, dove il vento è più forte e più costante della brezza che si percepisce. Questa vista mostra la velocità e la direzione del vento a 10, 80, 120 e 180 m, poi fa passare il vento all'altezza del mozzo attraverso la curva di potenza di un aerogeneratore onshore generico per stimare un fattore di capacità. Ogni dato arriva in tempo reale da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
      "groups": [
        {
          "label": "Profilo del vento per altezza",
          "text": "Velocità del vento a ciascun livello, da 10 m fino a 180 m — il gradiente verticale che mostra perché gli aerogeneratori sono alti e quanto è più forte il vento al rotore rispetto alla superficie."
        },
        {
          "label": "Curva di potenza e fattore di capacità",
          "text": "Dove si colloca il vento attuale all'altezza del mozzo sulla curva di potenza di un aerogeneratore: nulla sotto la velocità di avvio, una ripida salita cubica fino alla potenza nominale, piena potenza sul plateau e lo spegnimento oltre la velocità di arresto."
        },
        {
          "label": "Previsione di produzione",
          "text": "Una previsione a 7 giorni del fattore di capacità medio giornaliero e del vento al mozzo, così da individuare a colpo d'occhio i periodi ventosi e ad alta resa e le fasi di calma."
        }
      ]
    },
    "faq": [
      {
        "q": "Che cos'è il fattore di capacità?",
        "a": "È la quota della potenza nominale di un aerogeneratore che effettivamente produce, dato il vento. Al 40 % l'aerogeneratore genera il 40 % del suo massimo. Si ottiene facendo passare il vento all'altezza del mozzo attraverso una curva di potenza generica: sotto ~3 m/s non c'è nulla, la produzione sale ripidamente fino alla potenza nominale intorno ai ~12 m/s e oltre i ~25 m/s l'aerogeneratore si arresta per proteggersi."
      },
      {
        "q": "Perché usare il vento a 120 m anziché quello in superficie?",
        "a": "Il rotore di un aerogeneratore spazza all'incirca da 100 a 180 m di altezza, dove il vento è nettamente più forte rispetto al livello di 10 m che di solito mostra un'app meteo — perché l'attrito col suolo rallenta il vento in superficie. La potenza eolica varia con il cubo della velocità, perciò quella differenza è decisiva, ed è per questo che questa vista usa il vento all'altezza del mozzo."
      },
      {
        "q": "Tutto questo è legato a un parco eolico specifico?",
        "a": "No — è la curva di potenza di un moderno aerogeneratore onshore generico applicata al vento modellato in questa località, quindi è un fattore di capacità indicativo e non la produzione di una macchina specifica. Gli aerogeneratori, l'altezza del mozzo e l'ubicazione di un parco reale sposterebbero i numeri, ma il profilo e la previsione mostrano comunque quando il vento è favorevole."
      }
    ]
  },
  "pt": {
    "intro": {
      "lead": "A energia eólica depende sobretudo do vento à altura do cubo, e não junto ao solo: o rotor de uma turbina moderna situa-se a 100–180 m de altura, onde o vento é mais forte e mais constante do que a brisa que se sente. Esta vista lê a velocidade e a direção do vento a 10, 80, 120 e 180 m e, em seguida, faz passar o vento à altura do cubo pela curva de potência de uma turbina eólica terrestre genérica para estimar um fator de capacidade. Todos os valores chegam em tempo real do Open-Meteo, em todo o mundo. Três coisas a verificar:",
      "groups": [
        {
          "label": "Perfil do vento por altura",
          "text": "Velocidade do vento em cada nível, de 10 m até 180 m — o cisalhamento vertical que mostra porque é que as turbinas são altas e quanto mais forte é o vento no rotor do que à superfície."
        },
        {
          "label": "Curva de potência e fator de capacidade",
          "text": "Onde o vento atual à altura do cubo se situa na curva de potência de uma turbina: nada abaixo da velocidade de arranque, uma subida cúbica acentuada até à potência nominal, potência máxima no patamar e uma paragem acima da velocidade de corte."
        },
        {
          "label": "Previsão de produção",
          "text": "Uma previsão a 7 dias do fator de capacidade médio diário e do vento à altura do cubo, para ver num relance os períodos ventosos e de elevada produção, bem como as acalmias."
        }
      ]
    },
    "faq": [
      {
        "q": "O que é um fator de capacidade?",
        "a": "É a fração da potência nominal de uma turbina que ela efetivamente produz, dado o vento. A 40 %, a turbina gera 40 % do seu máximo. Obtém-se fazendo passar o vento à altura do cubo por uma curva de potência genérica: abaixo de ~3 m/s não há nada, a produção sobe acentuadamente até à potência nominal por volta dos ~12 m/s e, acima de ~25 m/s, a turbina para para se proteger."
      },
      {
        "q": "Porquê usar o vento a 120 m em vez do vento à superfície?",
        "a": "O rotor de uma turbina varre sensivelmente de 100 a 180 m de altura, onde o vento é bastante mais forte do que no nível de 10 m que uma aplicação meteorológica costuma mostrar — porque o atrito com o solo trava o vento à superfície. A potência eólica varia com o cubo da velocidade, por isso essa diferença é decisiva, e é por isso que esta vista lê o vento à altura do cubo."
      },
      {
        "q": "Isto está associado a um parque eólico específico?",
        "a": "Não — é a curva de potência de uma turbina eólica terrestre moderna genérica aplicada ao vento modelado neste local, pelo que é um fator de capacidade indicativo e não a produção de uma máquina específica. As turbinas, a altura do cubo e a localização de um parque real alterariam os valores, mas o perfil e a previsão continuam a mostrar quando o vento é favorável."
      }
    ]
  },
  "nl": {
    "intro": {
      "lead": "Bij windenergie draait het vooral om de wind op ashoogte, niet om die aan de grond: de rotor van een moderne turbine bevindt zich op 100–180 m hoogte, waar de wind sterker en gelijkmatiger is dan de bries die je voelt. Deze weergave toont de windsnelheid en -richting op 10, 80, 120 en 180 m en voert de wind op ashoogte vervolgens door de vermogenscurve van een generieke onshore windturbine om een capaciteitsfactor te schatten. Elk cijfer komt live van Open-Meteo, wereldwijd. Drie punten om op te letten:",
      "groups": [
        {
          "label": "Windprofiel per hoogte",
          "text": "Windsnelheid op elk niveau, van 10 m tot 180 m – de verticale windschering die laat zien waarom turbines hoog zijn en hoeveel sterker de wind bij de rotor is dan op grondniveau."
        },
        {
          "label": "Vermogenscurve en capaciteitsfactor",
          "text": "Waar de huidige wind op ashoogte op de vermogenscurve van een turbine ligt: niets onder de aanloopsnelheid, een steile kubische stijging tot het nominale vermogen, vol vermogen op het plateau en stilstand boven de afslagsnelheid."
        },
        {
          "label": "Opwekkingsverwachting",
          "text": "Een verwachting voor 7 dagen van de gemiddelde dagelijkse capaciteitsfactor en de wind op ashoogte, zodat winderige, productieve periodes en windstiltes in één oogopslag zichtbaar zijn."
        }
      ]
    },
    "faq": [
      {
        "q": "Wat is een capaciteitsfactor?",
        "a": "Het is het aandeel van het nominale vermogen van een turbine dat deze bij de gegeven wind daadwerkelijk levert. Bij 40 % wekt de turbine 40 % van haar maximum op. Hij ontstaat door de wind op ashoogte door een generieke vermogenscurve te voeren: onder ~3 m/s is er niets, de opwekking stijgt steil tot het nominale vermogen bij ~12 m/s, en boven ~25 m/s valt de turbine stil om zichzelf te beschermen."
      },
      {
        "q": "Waarom de wind op 120 m gebruiken in plaats van op grondniveau?",
        "a": "De rotor van een turbine bestrijkt ruwweg 100–180 m hoogte, waar de wind duidelijk sterker is dan op het niveau van 10 m dat een weerapp meestal toont – omdat wrijving met de grond de wind op grondniveau afremt. Windvermogen schaalt met de derde macht van de snelheid, dus dat verschil is doorslaggevend, en daarom leest deze weergave de wind op ashoogte."
      },
      {
        "q": "Is dit gekoppeld aan een specifiek windpark?",
        "a": "Nee – het is de vermogenscurve van een generieke moderne onshore windturbine, toegepast op de gemodelleerde wind op deze locatie, dus het is een indicatieve capaciteitsfactor en niet de opwekking van een specifieke machine. De turbines, de ashoogte en de locatie van een echt park zouden de cijfers verschuiven, maar het profiel en de verwachting laten nog steeds zien wanneer de wind goed is."
      }
    ]
  },
  "pl": {
    "intro": {
      "lead": "Energetyka wiatrowa opiera się na wietrze na wysokości piasty, a nie przy gruncie: wirnik nowoczesnej turbiny znajduje się 100–180 m nad ziemią, gdzie wiatr jest silniejszy i bardziej stały niż podmuch, który czujemy. Ten widok odczytuje prędkość i kierunek wiatru na 10, 80, 120 i 180 m, a następnie przepuszcza wiatr na wysokości piasty przez krzywą mocy typowej turbiny lądowej, aby oszacować współczynnik wykorzystania mocy. Każda wartość pochodzi na żywo z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
      "groups": [
        {
          "label": "Profil wiatru według wysokości",
          "text": "Prędkość wiatru na każdym poziomie od 10 m aż do 180 m – pionowy uskok wiatru, który pokazuje, dlaczego turbiny są wysokie i o ile silniejszy jest wiatr przy wirniku niż przy powierzchni."
        },
        {
          "label": "Krzywa mocy i współczynnik wykorzystania mocy",
          "text": "Gdzie obecny wiatr na wysokości piasty leży na krzywej mocy turbiny: nic poniżej prędkości startowej, stromy sześcienny wzrost do mocy znamionowej, pełna moc na plateau oraz wyłączenie powyżej prędkości wyłączenia."
        },
        {
          "label": "Prognoza produkcji",
          "text": "7-dniowa prognoza średniego dobowego współczynnika wykorzystania mocy i wiatru na wysokości piasty, dzięki czemu wietrzne okresy o wysokim uzysku i cisze są widoczne od razu."
        }
      ]
    },
    "faq": [
      {
        "q": "Czym jest współczynnik wykorzystania mocy?",
        "a": "To udział mocy znamionowej turbiny, jaki faktycznie wytwarza przy danym wietrze. Przy 40 % turbina generuje 40 % swojej maksymalnej mocy. Wynika on z przepuszczenia wiatru na wysokości piasty przez typową krzywą mocy: poniżej ~3 m/s nie ma nic, moc rośnie stromo do znamionowej przy ~12 m/s, a powyżej ~25 m/s turbina wyłącza się, aby się chronić."
      },
      {
        "q": "Dlaczego używa się wiatru na 120 m zamiast przy powierzchni?",
        "a": "Wirnik turbiny zakreśla obszar mniej więcej 100–180 m nad ziemią, gdzie wiatr jest wyraźnie silniejszy niż na poziomie 10 m, który zwykle pokazuje aplikacja pogodowa – ponieważ tarcie o podłoże spowalnia wiatr przy powierzchni. Moc wiatru rośnie z sześcianem prędkości, więc ta różnica jest decydująca i dlatego ten widok odczytuje wiatr na wysokości piasty."
      },
      {
        "q": "Czy jest to powiązane z konkretną farmą wiatrową?",
        "a": "Nie – to typowa krzywa mocy nowoczesnej turbiny lądowej zastosowana do modelowego wiatru w tej lokalizacji, więc jest to orientacyjny współczynnik wykorzystania mocy, a nie produkcja konkretnej maszyny. Typ turbiny, wysokość piasty i lokalizacja rzeczywistej farmy zmieniłyby te liczby, ale profil i prognoza wciąż pokazują, kiedy wiatr jest dobry."
      }
    ]
  },
  "ru": {
    "intro": {
      "lead": "Ветроэнергетика — это прежде всего ветер на высоте ступицы, а не у земли: ротор современной турбины расположен на 100–180 м вверх, где ветер сильнее и устойчивее, чем ощущаемый нами порыв. Это представление считывает скорость и направление ветра на 10, 80, 120 и 180 м, затем прогоняет ветер на высоте ступицы через кривую мощности типовой наземной турбины, чтобы оценить коэффициент использования мощности. Каждая цифра — в реальном времени из Open-Meteo, по всему миру. Три вещи, которые стоит проверить:",
      "groups": [
        {
          "label": "Профиль ветра по высоте",
          "text": "Скорость ветра на каждом уровне от 10 м до 180 м — вертикальный сдвиг ветра, который показывает, почему турбины высокие и насколько сильнее ветер у ротора, чем у поверхности."
        },
        {
          "label": "Кривая мощности и коэффициент использования мощности",
          "text": "Где текущий ветер на высоте ступицы находится на кривой мощности турбины: ничего ниже скорости включения, крутой кубический подъём до номинальной мощности, полная мощность на плато и отключение выше скорости отключения."
        },
        {
          "label": "Прогноз выработки",
          "text": "7-дневный прогноз среднесуточного коэффициента использования мощности и ветра на высоте ступицы, чтобы ветреные периоды высокой выработки и затишья были видны с первого взгляда."
        }
      ]
    },
    "faq": [
      {
        "q": "Что такое коэффициент использования мощности?",
        "a": "Это доля номинальной мощности турбины, которую она фактически вырабатывает при данном ветре. При 40 % турбина выдаёт 40 % своего максимума. Он получается прогоном ветра на высоте ступицы через типовую кривую мощности: ниже ~3 м/с нет ничего, мощность круто растёт до номинальной при ~12 м/с, а выше ~25 м/с турбина отключается, чтобы защитить себя."
      },
      {
        "q": "Почему используется ветер на 120 м, а не у поверхности?",
        "a": "Ротор турбины ометает пространство примерно на 100–180 м вверх, где ветер заметно сильнее, чем на уровне 10 м, который обычно показывает погодное приложение — потому что трение о землю тормозит приземный ветер. Мощность ветра растёт пропорционально кубу скорости, поэтому эта разница решающая, вот почему это представление считывает ветер на высоте ступицы."
      },
      {
        "q": "Привязано ли это к конкретной ветроэлектростанции?",
        "a": "Нет — это типовая кривая мощности современной наземной турбины, применённая к модельному ветру в этой точке, поэтому это ориентировочный коэффициент использования мощности, а не выработка конкретной машины. Турбины, высота ступицы и размещение реальной станции сдвинули бы цифры, но профиль и прогноз всё равно показывают, когда ветер хорош."
      }
    ]
  },
  "uk": {
    "intro": {
      "lead": "Вітроенергетика — це передусім вітер на висоті маточини, а не біля землі: ротор сучасної турбіни розташований на 100–180 м угору, де вітер сильніший і стійкіший за той порив, який ми відчуваємо. Цей розділ показує швидкість і напрямок вітру на 10, 80, 120 та 180 м, а потім проганяє вітер на висоті маточини через криву потужності типової наземної турбіни, щоб оцінити коефіцієнт використання потужності. Кожна цифра — у реальному часі з Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
      "groups": [
        {
          "label": "Профіль вітру за висотою",
          "text": "Швидкість вітру на кожному рівні від 10 м до 180 м — вертикальний зсув вітру, який показує, чому турбіни високі та наскільки сильніший вітер біля ротора, ніж біля поверхні."
        },
        {
          "label": "Крива потужності та коефіцієнт використання потужності",
          "text": "Де поточний вітер на висоті маточини розташований на кривій потужності турбіни: нічого нижче швидкості вмикання, крутий кубічний підйом до номінальної потужності, повна потужність на плато та вимкнення вище швидкості вимикання."
        },
        {
          "label": "Прогноз виробітку",
          "text": "7-денний прогноз середньодобового коефіцієнта використання потужності та вітру на висоті маточини, щоб вітряні періоди високого виробітку й затишшя були помітні з першого погляду."
        }
      ]
    },
    "faq": [
      {
        "q": "Що таке коефіцієнт використання потужності?",
        "a": "Це частка номінальної потужності турбіни, яку вона фактично виробляє за даного вітру. За 40 % турбіна видає 40 % свого максимуму. Він отримується проганянням вітру на висоті маточини через типову криву потужності: нижче ~3 м/с немає нічого, потужність круто зростає до номінальної за ~12 м/с, а вище ~25 м/с турбіна вимикається, щоб захистити себе."
      },
      {
        "q": "Чому використовується вітер на 120 м, а не біля поверхні?",
        "a": "Ротор турбіни працює на висоті приблизно 100–180 м, де вітер помітно сильніший, ніж на рівні 10 м, який зазвичай показує погодний застосунок — бо тертя об землю гальмує приземний вітер. Потужність вітру зростає пропорційно кубу швидкості, тож ця різниця вирішальна, саме тому цей розділ показує вітер на висоті маточини."
      },
      {
        "q": "Чи прив'язано це до конкретної вітроелектростанції?",
        "a": "Ні — це типова крива потужності сучасної наземної турбіни, застосована до модельного вітру в цій точці, тож це орієнтовний коефіцієнт використання потужності, а не виробіток конкретної машини. Тип турбіни, висота маточини та розміщення реальної станції зсунули б цифри, але профіль і прогноз усе одно показують, коли вітер добрий."
      }
    ]
  },
  "ro": {
    "intro": {
      "lead": "Energia eoliană ține în primul rând de vântul la înălțimea butucului, nu de cel de la sol: rotorul unei turbine moderne se află la 100–180 m înălțime, unde vântul este mai puternic și mai constant decât adierea pe care o simți. Această vizualizare citește viteza și direcția vântului la 10, 80, 120 și 180 m, apoi trece vântul de la înălțimea butucului prin curba de putere a unei turbine eoliene terestre generice pentru a estima un factor de capacitate. Fiecare valoare vine în timp real de la Open-Meteo, din întreaga lume. Trei lucruri de verificat:",
      "groups": [
        {
          "label": "Profilul vântului în funcție de înălțime",
          "text": "Viteza vântului la fiecare nivel, de la 10 m până la 180 m — forfecarea verticală care arată de ce turbinele sunt înalte și cu cât este mai puternic vântul la rotor decât la suprafață."
        },
        {
          "label": "Curba de putere și factorul de capacitate",
          "text": "Unde se situează vântul actual la înălțimea butucului pe curba de putere a unei turbine: nimic sub viteza de pornire, o urcare cubică abruptă până la puterea nominală, putere maximă pe platou și o oprire peste viteza de deconectare."
        },
        {
          "label": "Prognoză de producție",
          "text": "O prognoză pe 7 zile a factorului de capacitate mediu zilnic și a vântului la butuc, ca să vezi dintr-o privire perioadele cu vânt și producție ridicată, precum și acalmiile."
        }
      ]
    },
    "faq": [
      {
        "q": "Ce este un factor de capacitate?",
        "a": "Este cota din puterea nominală a unei turbine pe care aceasta o produce efectiv, în funcție de vânt. La 40 %, turbina generează 40 % din maximul său. Se obține trecând vântul de la înălțimea butucului printr-o curbă de putere generică: sub ~3 m/s nu există nimic, producția urcă abrupt până la puterea nominală în jur de ~12 m/s, iar peste ~25 m/s turbina se oprește pentru a se proteja."
      },
      {
        "q": "De ce să folosim vântul la 120 m în loc de cel de la suprafață?",
        "a": "Rotorul unei turbine mătură aproximativ între 100 și 180 m înălțime, unde vântul este considerabil mai puternic decât la nivelul de 10 m pe care îl arată de obicei o aplicație meteo — pentru că frecarea cu solul încetinește vântul de suprafață. Puterea eoliană variază cu cubul vitezei, deci acea diferență este decisivă, motiv pentru care această vizualizare citește vântul la înălțimea butucului."
      },
      {
        "q": "Este legat acest lucru de un parc eolian anume?",
        "a": "Nu — este curba de putere a unei turbine eoliene terestre moderne generice aplicată vântului modelat în această locație, deci este un factor de capacitate orientativ, nu producția unei mașini anume. Turbinele, înălțimea butucului și amplasamentul unui parc real ar modifica cifrele, dar profilul și prognoza tot arată când vântul este favorabil."
      }
    ]
  },
  "el": {
    "intro": {
      "lead": "Η αιολική ενέργεια εξαρτάται κυρίως από τον άνεμο στο ύψος πλήμνης και όχι στο έδαφος: ο ρότορας μιας σύγχρονης ανεμογεννήτριας βρίσκεται στα 100–180 m ύψος, όπου ο άνεμος είναι ισχυρότερος και σταθερότερος από το αεράκι που νιώθετε. Η προβολή αυτή διαβάζει την ταχύτητα και τη διεύθυνση του ανέμου στα 10, 80, 120 και 180 m, και στη συνέχεια περνά τον άνεμο του ύψους πλήμνης μέσα από την καμπύλη ισχύος μιας τυπικής χερσαίας ανεμογεννήτριας για να εκτιμήσει έναν συντελεστή δυναμικότητας. Κάθε τιμή προέρχεται σε πραγματικό χρόνο από το Open-Meteo, παγκοσμίως. Τρία πράγματα για έλεγχο:",
      "groups": [
        {
          "label": "Προφίλ ανέμου κατά ύψος",
          "text": "Ταχύτητα ανέμου σε κάθε επίπεδο, από τα 10 m έως τα 180 m — η κατακόρυφη διάτμηση που δείχνει γιατί οι ανεμογεννήτριες είναι ψηλές και πόσο ισχυρότερος είναι ο άνεμος στον ρότορα απ' ό,τι στην επιφάνεια."
        },
        {
          "label": "Καμπύλη ισχύος και συντελεστής δυναμικότητας",
          "text": "Πού βρίσκεται ο τρέχων άνεμος στο ύψος πλήμνης στην καμπύλη ισχύος μιας ανεμογεννήτριας: τίποτα κάτω από την ταχύτητα εκκίνησης, μια απότομη κυβική άνοδος έως την ονομαστική ισχύ, πλήρης ισχύς στο πλατό και διακοπή πάνω από την ταχύτητα αποκοπής."
        },
        {
          "label": "Πρόγνωση παραγωγής",
          "text": "Μια πρόγνωση 7 ημερών του μέσου ημερήσιου συντελεστή δυναμικότητας και του ανέμου στο ύψος πλήμνης, ώστε οι περίοδοι με άνεμο και υψηλή απόδοση καθώς και οι νηνεμίες να φαίνονται με μια ματιά."
        }
      ]
    },
    "faq": [
      {
        "q": "Τι είναι ο συντελεστής δυναμικότητας;",
        "a": "Είναι το ποσοστό της ονομαστικής ισχύος μιας ανεμογεννήτριας που πράγματι παράγει, με δεδομένο τον άνεμο. Στο 40 % η ανεμογεννήτρια παράγει το 40 % του μεγίστου της. Προκύπτει περνώντας τον άνεμο του ύψους πλήμνης μέσα από μια τυπική καμπύλη ισχύος: κάτω από ~3 m/s δεν υπάρχει τίποτα, η παραγωγή ανεβαίνει απότομα έως την ονομαστική ισχύ γύρω στα ~12 m/s, και πάνω από ~25 m/s η ανεμογεννήτρια σταματά για να προστατευθεί."
      },
      {
        "q": "Γιατί να χρησιμοποιείται ο άνεμος στα 120 m αντί για τον άνεμο στην επιφάνεια;",
        "a": "Ο ρότορας μιας ανεμογεννήτριας σαρώνει περίπου από 100 έως 180 m ύψος, όπου ο άνεμος είναι αισθητά ισχυρότερος απ' ό,τι στο επίπεδο των 10 m που συνήθως δείχνει μια εφαρμογή καιρού — επειδή η τριβή με το έδαφος επιβραδύνει τον άνεμο στην επιφάνεια. Η αιολική ισχύς κλιμακώνεται με τον κύβο της ταχύτητας, οπότε αυτή η διαφορά είναι καθοριστική, γι' αυτό η προβολή αυτή διαβάζει τον άνεμο στο ύψος πλήμνης."
      },
      {
        "q": "Συνδέεται αυτό με συγκεκριμένο αιολικό πάρκο;",
        "a": "Όχι — είναι η καμπύλη ισχύος μιας τυπικής σύγχρονης χερσαίας ανεμογεννήτριας εφαρμοσμένη στον μοντελοποιημένο άνεμο σε αυτήν την τοποθεσία, οπότε είναι ένας ενδεικτικός συντελεστής δυναμικότητας και όχι η παραγωγή συγκεκριμένης μηχανής. Οι ανεμογεννήτριες, το ύψος πλήμνης και η χωροθέτηση ενός πραγματικού πάρκου θα μετατόπιζαν τα νούμερα, αλλά το προφίλ και η πρόγνωση εξακολουθούν να δείχνουν πότε ο άνεμος είναι καλός."
      }
    ]
  },
  "cs": {
    "intro": {
      "lead": "Větrná energetika stojí především na větru ve výšce náboje, nikoli u země: rotor moderní turbíny je 100–180 m vysoko, kde je vítr silnější a vyrovnanější než vánek, který cítíte. Tento pohled zobrazuje rychlost a směr větru v 10, 80, 120 a 180 m a z větru ve výšce náboje pak podle výkonové křivky běžné pevninské turbíny odhaduje kapacitní faktor. Všechny údaje přicházejí průběžně z Open-Meteo a jsou k dispozici pro celý svět. Tři věci ke kontrole:",
      "groups": [
        {
          "label": "Profil větru podle výšky",
          "text": "Rychlost větru na každé úrovni od 10 m až do 180 m – vertikální střih větru, který ukazuje, proč jsou turbíny vysoké a o kolik silnější je vítr u rotoru než u povrchu."
        },
        {
          "label": "Výkonová křivka a kapacitní faktor",
          "text": "Kde aktuální vítr ve výšce náboje leží na výkonové křivce turbíny: nic pod náběhovou rychlostí, strmý kubický nárůst k jmenovitému výkonu, plný výkon na plató a odstavení nad vypínací rychlostí."
        },
        {
          "label": "Výhled výroby",
          "text": "7denní výhled průměrného denního kapacitního faktoru a větru ve výšce náboje, aby byla větrná období s vysokým výnosem i bezvětří vidět na první pohled."
        }
      ]
    },
    "faq": [
      {
        "q": "Co je to kapacitní faktor?",
        "a": "Je to podíl jmenovitého výkonu, který turbína při daném větru skutečně vyrobí. Při 40 % turbína vyrábí 40 % svého maxima. Počítá se dosazením rychlosti větru ve výšce náboje do běžné výkonové křivky: pod ~3 m/s není nic, výkon strmě roste k jmenovitému při ~12 m/s a nad ~25 m/s se turbína odstaví, aby se chránila."
      },
      {
        "q": "Proč se používá vítr ve 120 m místo u povrchu?",
        "a": "Rotor turbíny opisuje plochu zhruba 100–180 m vysoko, kde je vítr výrazně silnější než na úrovni 10 m, kterou obvykle ukazuje aplikace počasí – protože tření o zem zpomaluje přízemní vítr. Výkon větru roste s třetí mocninou rychlosti, takže tento rozdíl je rozhodující, a proto tento pohled vychází z větru ve výšce náboje."
      },
      {
        "q": "Je to vázáno na konkrétní větrnou farmu?",
        "a": "Ne – jde o běžnou výkonovou křivku moderní pevninské turbíny použitou na modelový vítr v tomto místě, takže je to orientační kapacitní faktor, nikoli výkon konkrétního stroje. Turbíny, výška náboje a umístění skutečné farmy by čísla posunuly, ale profil a výhled přesto ukazují, kdy je vítr dobrý."
      }
    ]
  },
  "sk": {
    "intro": {
      "lead": "Veterná energetika stojí predovšetkým na vetre vo výške náboja, nie pri zemi: rotor modernej turbíny je 100–180 m vysoko, kde je vietor silnejší a vyrovnanejší než vánok, ktorý cítite. Táto stránka zobrazuje rýchlosť a smer vetra v 10, 80, 120 a 180 m a potom dosadí vietor vo výške náboja do výkonovej krivky bežnej pevninskej turbíny, aby odhadla kapacitný faktor. Všetky údaje prichádzajú priebežne z Open-Meteo, po celom svete. Tri veci na kontrolu:",
      "groups": [
        {
          "label": "Profil vetra podľa výšky",
          "text": "Rýchlosť vetra na každej úrovni od 10 m až do 180 m – vertikálny strih vetra, ktorý ukazuje, prečo sú turbíny vysoké a o koľko silnejší je vietor pri rotore než pri povrchu."
        },
        {
          "label": "Výkonová krivka a kapacitný faktor",
          "text": "Kde aktuálny vietor vo výške náboja leží na výkonovej krivke turbíny: nič pod nábehovou rýchlosťou, strmý kubický nárast k menovitému výkonu, plný výkon na plató a odstavenie nad vypínacou rýchlosťou."
        },
        {
          "label": "Výhľad výroby",
          "text": "7-dňový výhľad priemerného denného kapacitného faktora a vetra vo výške náboja, aby boli veterné obdobia s vysokým výnosom aj bezvetrie vidieť na prvý pohľad."
        }
      ]
    },
    "faq": [
      {
        "q": "Čo je to kapacitný faktor?",
        "a": "Je to podiel menovitého výkonu turbíny, ktorý pri danom vetre skutočne vyrobí. Pri 40 % turbína vyrába 40 % svojho maxima. Vypočíta sa dosadením vetra vo výške náboja do bežnej výkonovej krivky: pod ~3 m/s nie je nič, výkon strmo rastie k menovitému pri ~12 m/s a nad ~25 m/s sa turbína odstaví, aby sa chránila."
      },
      {
        "q": "Prečo sa používa vietor v 120 m namiesto pri povrchu?",
        "a": "Rotor turbíny opisuje plochu zhruba 100–180 m vysoko, kde je vietor výrazne silnejší než na úrovni 10 m, ktorú zvyčajne ukazuje aplikácia počasia – pretože trenie o zem spomaľuje prízemný vietor. Výkon vetra rastie s treťou mocninou rýchlosti, takže tento rozdiel je rozhodujúci, a preto táto stránka pracuje s vetrom vo výške náboja."
      },
      {
        "q": "Je to viazané na konkrétnu veternú farmu?",
        "a": "Nie – ide o bežnú výkonovú krivku modernej pevninskej turbíny použitú na modelový vietor v tomto mieste, takže je to orientačný kapacitný faktor, nie výkon konkrétneho stroja. Typ turbín, výška náboja a umiestnenie skutočnej farmy by čísla posunuli, ale profil a výhľad napriek tomu ukazujú, kedy je vietor dobrý."
      }
    ]
  },
  "hu": {
    "intro": {
      "lead": "A szélenergia az agymagasságban fújó szélről szól, nem a talaj közelében: egy modern turbina rotorja 100–180 m magasan helyezkedik el, ahol a szél erősebb és egyenletesebb, mint a felszínen érzett szellő. Ez a nézet leolvassa a szél sebességét és irányát 10, 80, 120 és 180 m magasságban, majd az agymagasságú szelet egy általános szárazföldi turbina teljesítménygörbéjén futtatja át a kapacitástényező becsléséhez. Minden érték élőben az Open-Meteótól származik, világszerte. Három dolgot érdemes megnézni:",
      "groups": [
        {
          "label": "Szélprofil magasság szerint",
          "text": "Szélsebesség minden szinten 10 m-től 180 m-ig – a függőleges szélnyírás, amely megmutatja, miért magasak a turbinák, és mennyivel erősebb a szél a rotornál, mint a felszínen."
        },
        {
          "label": "Teljesítménygörbe és kapacitástényező",
          "text": "Hol helyezkedik el a jelenlegi agymagasságú szél egy turbina teljesítménygörbéjén: semmi a bekapcsolási sebesség alatt, meredek köbös emelkedés a névleges teljesítményig, teljes teljesítmény a görbe vízszintes szakaszán, majd leállás a kikapcsolási sebesség felett."
        },
        {
          "label": "Termelési előrejelzés",
          "text": "7 napos előrejelzés a napi átlagos kapacitástényezőről és az agymagasságú szélről, hogy a szeles, magas hozamú időszakok és a szélcsendek egyetlen pillantással láthatók legyenek."
        }
      ]
    },
    "faq": [
      {
        "q": "Mi az a kapacitástényező?",
        "a": "Ez a turbina névleges teljesítményének azon hányada, amelyet az adott szélnél valójában termel. 40 %-nál a turbina a maximumának 40 %-át termeli. Úgy adódik, hogy az agymagasságú szelet egy általános teljesítménygörbén futtatjuk át: ~3 m/s alatt semmi, a teljesítmény meredeken emelkedik a névleges értékig ~12 m/s-nál, és ~25 m/s felett a turbina leáll, hogy megvédje magát."
      },
      {
        "q": "Miért a 120 m-es szelet használjuk a felszín helyett?",
        "a": "Egy turbina rotorja nagyjából 100–180 m magasan söpör, ahol a szél érezhetően erősebb, mint a 10 m-es szinten, amelyet egy időjárás-alkalmazás általában mutat – mert a talajjal való súrlódás lelassítja a felszíni szelet. A szélteljesítmény a sebesség köbével arányos, ezért ez a különbség döntő, és ezért olvassa ez a nézet a szelet agymagasságban."
      },
      {
        "q": "Egy konkrét szélparkhoz kötődik ez?",
        "a": "Nem – ez egy általános, modern szárazföldi turbina teljesítménygörbéje, amelyet az ezen a helyen modellezett szélre alkalmazunk, így tájékoztató jellegű kapacitástényező, nem egy konkrét gép teljesítménye. Egy valódi park turbinái, agymagassága és elhelyezése módosítanák a számokat, de a profil és az előrejelzés így is megmutatja, mikor jó a szél."
      }
    ]
  },
  "sv": {
    "intro": {
      "lead": "Vindenergi handlar om vinden på navhöjd, inte vid marken: en modern turbins rotor sitter 100–180 m upp, där vinden är starkare och jämnare än den bris du känner. Den här vyn läser vindhastighet och riktning på 10, 80, 120 och 180 m och kör sedan vinden på navhöjd genom en generisk landbaserad turbins effektkurva för att uppskatta en kapacitetsfaktor. Alla siffror kommer i realtid från Open-Meteo, världen över. Tre saker att kontrollera:",
      "groups": [
        {
          "label": "Vindprofil efter höjd",
          "text": "Vindhastighet på varje nivå från 10 m upp till 180 m – den vertikala vindskjuvning som visar varför turbiner är höga och hur mycket starkare vinden är vid rotorn än vid marken."
        },
        {
          "label": "Effektkurva och kapacitetsfaktor",
          "text": "Var den aktuella vinden på navhöjd ligger på en turbins effektkurva: ingenting under inkopplingshastigheten, en brant kubisk stigning till märkeffekt, full effekt på platån och en avstängning över urkopplingshastigheten."
        },
        {
          "label": "Produktionsprognos",
          "text": "En 7-dagars prognos över den dagliga genomsnittliga kapacitetsfaktorn och navvinden, så att blåsiga perioder med hög produktion och vindstilla syns med en blick."
        }
      ]
    },
    "faq": [
      {
        "q": "Vad är en kapacitetsfaktor?",
        "a": "Det är den andel av en turbins märkeffekt som den faktiskt producerar, givet vinden. Vid 40 % genererar turbinen 40 % av sitt maximum. Den kommer från att köra vinden på navhöjd genom en generisk effektkurva: under ~3 m/s finns ingenting, effekten stiger brant till märkeffekt vid ~12 m/s, och över ~25 m/s stänger turbinen av sig själv för att skydda sig."
      },
      {
        "q": "Varför använda vinden på 120 m i stället för vid marken?",
        "a": "En turbins rotor sveper ungefär 100–180 m upp, där vinden är märkbart starkare än på 10 m-nivån som en väderapp vanligtvis visar – eftersom friktionen mot marken bromsar ytvinden. Vindeffekten skalar med hastigheten i kubik, så den skillnaden är avgörande, och därför läser den här vyn av vinden på navhöjd."
      },
      {
        "q": "Är detta kopplat till en specifik vindkraftpark?",
        "a": "Nej – det är en generisk modern landbaserad turbineffektkurva tillämpad på modellvinden på denna plats, så det är en vägledande kapacitetsfaktor, inte effekten från en viss maskin. En verklig parks turbiner, navhöjd och placering skulle förskjuta siffrorna, men profilen och prognosen visar ändå när vinden är bra."
      }
    ]
  },
  "da": {
    "intro": {
      "lead": "Vindenergi handler om vinden i navhøjde, ikke ved jorden: en moderne turbines rotor sidder 100–180 m oppe, hvor vinden er stærkere og mere jævn end den brise, du mærker. Denne visning aflæser vindhastighed og retning i 10, 80, 120 og 180 m og kører derefter vinden i navhøjde gennem en generisk landbaseret turbines effektkurve for at anslå en kapacitetsfaktor. Hvert tal er live fra Open-Meteo, verden over. Tre ting at tjekke:",
      "groups": [
        {
          "label": "Vindprofil efter højde",
          "text": "Vindhastighed på hvert niveau fra 10 m op til 180 m – den vertikale vindforskydning, der viser, hvorfor turbiner er høje, og hvor meget stærkere vinden er ved rotoren end ved jordoverfladen."
        },
        {
          "label": "Effektkurve og kapacitetsfaktor",
          "text": "Hvor den aktuelle vind i navhøjde ligger på en turbines effektkurve: intet under indkoblingshastigheden, en stejl kubisk stigning til mærkeeffekt, fuld effekt på plateauet og en nedlukning over udkoblingshastigheden."
        },
        {
          "label": "Produktionsudsigt",
          "text": "En 7-dages udsigt over den daglige gennemsnitlige kapacitetsfaktor og navvind, så blæsende perioder med højt udbytte og vindstille kan ses med et enkelt blik."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvad er en kapacitetsfaktor?",
        "a": "Det er den andel af en turbines mærkeeffekt, den faktisk producerer, givet vinden. Ved 40 % genererer turbinen 40 % af sit maksimum. Den fremkommer ved at køre vinden i navhøjde gennem en generisk effektkurve: under ~3 m/s er der intet, effekten stiger stejlt til mærkeeffekt ved ~12 m/s, og over ~25 m/s lukker turbinen ned for at beskytte sig selv."
      },
      {
        "q": "Hvorfor bruge vinden i 120 m frem for ved jordoverfladen?",
        "a": "En turbines rotor fejer cirka 100–180 m op, hvor vinden er markant stærkere end i de 10 m, en vejrapp normalt viser – fordi friktionen med jorden bremser overfladevinden. Vindeffekten skalerer med hastigheden i tredje potens, så den forskel er afgørende, og derfor aflæser denne visning vinden i navhøjde."
      },
      {
        "q": "Er dette knyttet til en bestemt vindmøllepark?",
        "a": "Nej – det er en generisk moderne landbaseret turbineeffektkurve anvendt på modelvinden på dette sted, så det er en vejledende kapacitetsfaktor, ikke effekten fra en bestemt maskine. En rigtig parks turbiner, navhøjde og placering ville rykke tallene, men profilen og udsigten viser stadig, hvornår vinden er god."
      }
    ]
  },
  "fi": {
    "intro": {
      "lead": "Tuulienergiassa on kyse tuulesta napakorkeudella, ei maanpinnalla: modernin turbiinin roottori on 100–180 m ylhäällä, missä tuuli on voimakkaampaa ja tasaisempaa kuin tuntemasi tuulenvire. Tämä näkymä näyttää tuulen nopeuden ja suunnan korkeuksilla 10, 80, 120 ja 180 m ja arvioi kapasiteettikertoimen soveltamalla napakorkeuden tuuleen yleisen maatuuliturbiinin tehokäyrää. Jokainen luku on reaaliaikainen Open-Meteosta, maailmanlaajuisesti. Kolme tarkistettavaa asiaa:",
      "groups": [
        {
          "label": "Tuuliprofiili korkeuden mukaan",
          "text": "Tuulen nopeus kullakin tasolla 10 m:stä 180 m:iin – pystysuuntainen tuuligradientti, joka näyttää, miksi turbiinit ovat korkeita ja kuinka paljon voimakkaampaa tuuli on roottorilla kuin maanpinnalla."
        },
        {
          "label": "Tehokäyrä ja kapasiteettikerroin",
          "text": "Missä kohtaa nykyinen napakorkeuden tuuli on turbiinin tehokäyrällä: ei mitään käynnistysnopeuden alapuolella, jyrkkä kuutiollinen nousu nimellistehoon, täysi teho tasanteella ja pysäytys pysäytysnopeuden yläpuolella."
        },
        {
          "label": "Tuotantoennuste",
          "text": "7 päivän ennuste päivittäisestä keskimääräisestä kapasiteettikertoimesta ja napakorkeuden tuulesta, jotta tuuliset, korkean tuoton jaksot ja tyynet erottuvat yhdellä silmäyksellä."
        }
      ]
    },
    "faq": [
      {
        "q": "Mikä on kapasiteettikerroin?",
        "a": "Se on osuus turbiinin nimellistehosta, jonka se tosiasiassa tuottaa vallitsevalla tuulella. 40 %:ssa turbiini tuottaa 40 % maksimistaan. Se saadaan ajamalla napakorkeuden tuuli yleisen tehokäyrän läpi: alle ~3 m/s ei mitään, teho nousee jyrkästi nimellistehoon ~12 m/s:ssä, ja yli ~25 m/s turbiini pysähtyy suojatakseen itseään."
      },
      {
        "q": "Miksi käyttää tuulta 120 m:ssä eikä maanpinnalla?",
        "a": "Turbiinin roottori pyyhkii noin 100–180 m ylhäällä, missä tuuli on selvästi voimakkaampaa kuin 10 m:n tasolla, jonka sääsovellus yleensä näyttää – koska kitka maan kanssa hidastaa maanpinnan tuulta. Tuuliteho kasvaa nopeuden kolmannessa potenssissa, joten tuo ero on ratkaiseva, minkä vuoksi tämä näkymä näyttää tuulen napakorkeudella."
      },
      {
        "q": "Onko tämä sidottu tiettyyn tuulipuistoon?",
        "a": "Ei – se on yleinen modernin maatuuliturbiinin tehokäyrä, jota sovelletaan mallituuleen tässä paikassa, joten se on suuntaa antava kapasiteettikerroin, ei tietyn koneen tuotanto. Todellisen puiston turbiinit, napakorkeus ja sijoitus muuttaisivat lukuja, mutta profiili ja ennuste näyttävät silti, milloin tuuli on hyvä."
      }
    ]
  },
  "nb": {
    "intro": {
      "lead": "Vindenergi handler om vinden i navhøyde, ikke ved bakken: en moderne turbins rotor sitter 100–180 m oppe, der vinden er sterkere og jevnere enn brisen du kjenner. Denne visningen leser vindhastighet og retning i 10, 80, 120 og 180 m, og kjører deretter vinden i navhøyde gjennom en generisk landbasert turbins effektkurve for å estimere en kapasitetsfaktor. Alle tall kommer i sanntid fra Open-Meteo, verden over. Tre ting å sjekke:",
      "groups": [
        {
          "label": "Vindprofil etter høyde",
          "text": "Vindhastighet på hvert nivå fra 10 m opp til 180 m – det vertikale vindskjæret som viser hvorfor turbiner er høye og hvor mye sterkere vinden er ved rotoren enn ved bakken."
        },
        {
          "label": "Effektkurve og kapasitetsfaktor",
          "text": "Hvor den aktuelle vinden i navhøyde ligger på en turbins effektkurve: ingenting under innkoblingshastigheten, en bratt kubisk stigning til merkeeffekt, full effekt på platået, og en stans over utkoblingshastigheten."
        },
        {
          "label": "Produksjonsprognose",
          "text": "En 7-dagers prognose for daglig gjennomsnittlig kapasitetsfaktor og navhøydevind, slik at vindfulle perioder med høyt utbytte og vindstille synes med et blikk."
        }
      ]
    },
    "faq": [
      {
        "q": "Hva er en kapasitetsfaktor?",
        "a": "Det er andelen av en turbins merkeeffekt den faktisk produserer, gitt vinden. Ved 40 % genererer turbinen 40 % av maksimum. Den kommer fra å kjøre vinden i navhøyde gjennom en generisk effektkurve: under ~3 m/s er det ingenting, effekten stiger bratt til merkeeffekt ved ~12 m/s, og over ~25 m/s stanser turbinen for å beskytte seg selv."
      },
      {
        "q": "Hvorfor bruke vinden i 120 m i stedet for ved bakken?",
        "a": "En turbins rotor feier omtrent 100–180 m opp, der vinden er merkbart sterkere enn i 10 m-nivået en værapp vanligvis viser – fordi friksjonen mot bakken bremser bakkevinden. Vindeffekten skalerer med hastigheten i tredje potens, så den forskjellen er avgjørende, og derfor leser denne visningen vinden i navhøyde."
      },
      {
        "q": "Er dette knyttet til en bestemt vindpark?",
        "a": "Nei – det er en generisk moderne landbasert turbineffektkurve brukt på modellvinden på dette stedet, så det er en veiledende kapasitetsfaktor, ikke effekten fra en bestemt maskin. I en ekte vindpark ville turbiner, navhøyde og plassering flyttet tallene, men profilen og prognosen viser fortsatt når vinden er god."
      }
    ]
  },
  "bg": {
    "intro": {
      "lead": "Вятърната енергетика зависи преди всичко от вятъра на височина на главината, а не при земята: роторът на модерна турбина е на 100–180 м нагоре, където вятърът е по-силен и по-постоянен от полъха, който усещате. Този изглед отчита скоростта и посоката на вятъра на 10, 80, 120 и 180 м, след което прекарва вятъра на височина на главината през кривата на мощността на стандартна сухоземна турбина, за да оцени коефициента на използване на мощността. Всяка стойност е на живо от Open-Meteo, по целия свят. Три неща за проверка:",
      "groups": [
        {
          "label": "Профил на вятъра по височина",
          "text": "Скорост на вятъра на всяко ниво от 10 м до 180 м – вертикалният срез на вятъра, който показва защо турбините са високи и колко по-силен е вятърът при ротора, отколкото при повърхността."
        },
        {
          "label": "Крива на мощността и коефициент на използване на мощността",
          "text": "Къде текущият вятър на височина на главината се намира на кривата на мощността на турбината: нищо под скоростта на включване, стръмно кубично изкачване до номиналната мощност, пълна мощност на платото и спиране над скоростта на изключване."
        },
        {
          "label": "Прогноза за производство",
          "text": "7-дневна прогноза за средния дневен коефициент на използване на мощността и вятъра на височина на главината, така че ветровитите периоди с висок добив и затишията да се виждат с един поглед."
        }
      ]
    },
    "faq": [
      {
        "q": "Какво е коефициент на използване на мощността?",
        "a": "Това е делът от номиналната мощност на турбината, който тя действително произвежда при дадения вятър. При 40 % турбината генерира 40 % от максимума си. Той се получава чрез прекарване на вятъра на височина на главината през стандартна крива на мощността: под ~3 м/с няма нищо, мощността нараства стръмно до номиналната при ~12 м/с, а над ~25 м/с турбината спира, за да се предпази."
      },
      {
        "q": "Защо се използва вятърът на 120 м вместо при повърхността?",
        "a": "Роторът на турбината обхваща площ приблизително на 100–180 м нагоре, където вятърът е значително по-силен, отколкото на нивото от 10 м, което обикновено показва приложение за времето – защото триенето в земята забавя приземния вятър. Мощността на вятъра нараства с куба на скоростта, така че тази разлика е решаваща, затова този изглед отчита вятъра на височина на главината."
      },
      {
        "q": "Свързано ли е това с конкретен вятърен парк?",
        "a": "Не – това е стандартна крива на мощността на модерна сухоземна турбина, приложена към моделния вятър на това място, така че е ориентировъчен коефициент на използване на мощността, а не производството на конкретна машина. Турбините, височината на главината и разположението на реален парк биха изместили числата, но профилът и прогнозата все пак показват кога вятърът е добър."
      }
    ]
  },
  "hr": {
    "intro": {
      "lead": "Energija vjetra ponajprije ovisi o vjetru na visini glavčine, a ne pri tlu: rotor moderne turbine nalazi se 100–180 m u vis, gdje je vjetar jači i postojaniji od povjetarca koji osjećate. Ovaj prikaz očitava brzinu i smjer vjetra na 10, 80, 120 i 180 m, a zatim provlači vjetar na visini glavčine kroz krivulju snage tipične kopnene turbine kako bi procijenio faktor kapaciteta. Svaka je brojka uživo s Open-Meteo, diljem svijeta. Tri stvari za provjeru:",
      "groups": [
        {
          "label": "Profil vjetra po visini",
          "text": "Brzina vjetra na svakoj razini od 10 m do 180 m – vertikalno smicanje vjetra koje pokazuje zašto su turbine visoke i koliko je vjetar jači na rotoru nego pri tlu."
        },
        {
          "label": "Krivulja snage i faktor kapaciteta",
          "text": "Gdje se trenutačni vjetar na visini glavčine nalazi na krivulji snage turbine: ništa ispod brzine uključivanja, strmi kubični uspon do nazivne snage, puna snaga na platou i isključivanje iznad brzine isključivanja."
        },
        {
          "label": "Izgledi proizvodnje",
          "text": "7-dnevni izgledi prosječnog dnevnog faktora kapaciteta i vjetra na glavčini, tako da su vjetrovita razdoblja s visokim prinosom i zatišja vidljiva na prvi pogled."
        }
      ]
    },
    "faq": [
      {
        "q": "Što je faktor kapaciteta?",
        "a": "To je udio nazivne snage turbine koji ona stvarno proizvodi pri danom vjetru. Pri 40 % turbina proizvodi 40 % svog maksimuma. Dobiva se provlačenjem vjetra na visini glavčine kroz tipičnu krivulju snage: ispod ~3 m/s nema ničega, snaga strmo raste do nazivne pri ~12 m/s, a iznad ~25 m/s turbina se isključuje kako bi se zaštitila."
      },
      {
        "q": "Zašto se koristi vjetar na 120 m umjesto pri tlu?",
        "a": "Rotor turbine opisuje površinu otprilike 100–180 m u vis, gdje je vjetar znatno jači nego na razini od 10 m koju vremenska aplikacija obično prikazuje – jer trenje o tlo usporava prizemni vjetar. Snaga vjetra raste s trećom potencijom brzine, pa je ta razlika presudna, zbog čega ovaj prikaz očitava vjetar na visini glavčine."
      },
      {
        "q": "Je li ovo vezano uz određenu vjetroelektranu?",
        "a": "Ne – riječ je o tipičnoj krivulji snage moderne kopnene turbine primijenjenoj na modelski vjetar na ovoj lokaciji, pa je to okvirni faktor kapaciteta, a ne proizvodnja određenog stroja. Turbine, visina glavčine i smještaj stvarne elektrane pomaknuli bi brojke, ali profil i izgledi i dalje pokazuju kada je vjetar dobar."
      }
    ]
  },
  "sl": {
    "intro": {
      "lead": "Pri vetrni energiji gre predvsem za veter na višini pesta, ne pri tleh: rotor sodobne turbine je 100–180 m visoko, kjer je veter močnejši in enakomernejši od sape, ki jo občutite. Ta pogled bere hitrost in smer vetra na 10, 80, 120 in 180 m ter nato veter na višini pesta požene skozi krivuljo moči tipične kopenske turbine, da oceni faktor izkoriščenosti. Vsaka številka je v živo iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
      "groups": [
        {
          "label": "Profil vetra po višini",
          "text": "Hitrost vetra na vsaki ravni od 10 m do 180 m – vertikalno striženje vetra, ki kaže, zakaj so turbine visoke in koliko močnejši je veter pri rotorju kot pri tleh."
        },
        {
          "label": "Krivulja moči in faktor izkoriščenosti",
          "text": "Kje trenutni veter na višini pesta leži na krivulji moči turbine: nič pod vklopno hitrostjo, strm kubični vzpon do nazivne moči, polna moč na platoju in zaustavitev nad izklopno hitrostjo."
        },
        {
          "label": "Napoved proizvodnje",
          "text": "7-dnevna napoved povprečnega dnevnega faktorja izkoriščenosti in vetra na pestu, da so vetrovna obdobja z visokim donosom in zatišja vidna na prvi pogled."
        }
      ]
    },
    "faq": [
      {
        "q": "Kaj je faktor izkoriščenosti?",
        "a": "To je delež nazivne moči turbine, ki ga ta pri danem vetru dejansko proizvede. Pri 40 % turbina proizvaja 40 % svojega maksimuma. Dobimo ga s pošiljanjem vetra na višini pesta skozi tipično krivuljo moči: pod ~3 m/s ni ničesar, moč strmo naraste do nazivne pri ~12 m/s, nad ~25 m/s pa se turbina zaustavi, da se zaščiti."
      },
      {
        "q": "Zakaj se uporablja veter na 120 m namesto pri tleh?",
        "a": "Rotor turbine opiše površino približno 100–180 m visoko, kjer je veter znatno močnejši kot na ravni 10 m, ki jo vremenska aplikacija običajno prikazuje – ker trenje ob tla zavira prizemni veter. Moč vetra narašča s tretjo potenco hitrosti, zato je ta razlika odločilna, in prav zato ta pogled bere veter na višini pesta."
      },
      {
        "q": "Je to vezano na določeno vetrno elektrarno?",
        "a": "Ne – gre za tipično krivuljo moči sodobne kopenske turbine, uporabljeno na modelskem vetru na tej lokaciji, zato je to okvirni faktor izkoriščenosti, ne pa proizvodnja določenega stroja. Turbine, višina pesta in umestitev resnične elektrarne bi premaknili številke, a profil in napoved še vedno kažeta, kdaj je veter dober."
      }
    ]
  },
  "lt": {
    "intro": {
      "lead": "Vėjo energijoje svarbiausia yra vėjas stebulės aukštyje, o ne prie žemės: modernios turbinos rotorius yra 100–180 m aukštyje, kur vėjas stipresnis ir pastovesnis nei tas, kurį jaučiate. Šiame rodinyje nuskaitomas vėjo greitis ir kryptis 10, 80, 120 ir 180 m aukštyje, o tada vėjas stebulės aukštyje paleidžiamas per tipinės sausumos turbinos galios kreivę, kad būtų įvertintas apkrovos koeficientas. Visi rodikliai – tiesiogiai iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta patikrinti:",
      "groups": [
        {
          "label": "Vėjo profilis pagal aukštį",
          "text": "Vėjo greitis kiekviename lygyje nuo 10 m iki 180 m – vertikalus vėjo poslinkis, parodantis, kodėl turbinos yra aukštos ir kiek stipresnis vėjas prie rotoriaus nei prie žemės."
        },
        {
          "label": "Galios kreivė ir apkrovos koeficientas",
          "text": "Kur dabartinis vėjas stebulės aukštyje yra turbinos galios kreivėje: iki įsijungimo greičio – nieko, tada status kubinis kilimas iki vardinės galios, visa galia kreivės plokščiojoje dalyje ir sustabdymas virš išsijungimo greičio."
        },
        {
          "label": "Gamybos prognozė",
          "text": "7 dienų dienos vidutinio apkrovos koeficiento ir vėjo stebulės aukštyje prognozė, kad vėjuoti, didelio našumo laikotarpiai ir štiliai būtų matomi iš pirmo žvilgsnio."
        }
      ]
    },
    "faq": [
      {
        "q": "Kas yra apkrovos koeficientas?",
        "a": "Tai vardinės turbinos galios dalis, kurią ji faktiškai pagamina esant tam tikram vėjui. Esant 40 %, turbina gamina 40 % savo maksimalios galios. Jis gaunamas vėją stebulės aukštyje paleidžiant per tipinę galios kreivę: žemiau ~3 m/s – nieko, tada galia status kyla iki vardinės ties ~12 m/s, o virš ~25 m/s turbina išsijungia, kad apsisaugotų."
      },
      {
        "q": "Kodėl imamas vėjas 120 m aukštyje, o ne prie žemės?",
        "a": "Turbinos rotorius apima maždaug 100–180 m aukštį, kur vėjas pastebimai stipresnis nei 10 m lygyje, kurį paprastai rodo orų programėlės – nes trintis su žeme stabdo paviršinį vėją. Vėjo galia proporcinga greičio kubui, todėl šis skirtumas lemiamas, dėl to šiame rodinyje vėjas nuskaitomas stebulės aukštyje."
      },
      {
        "q": "Ar tai susieta su konkrečiu vėjo parku?",
        "a": "Ne – tai tipinės modernios sausumos turbinos galios kreivė, pritaikyta modeliuojamam vėjui šioje vietoje, todėl tai orientacinis apkrovos koeficientas, o ne konkrečios mašinos gamyba. Realaus parko turbinos, stebulės aukštis ir vieta pakeistų skaičius, tačiau profilis ir prognozė vis tiek parodo, kada vėjas geras."
      }
    ]
  },
  "lv": {
    "intro": {
      "lead": "Vēja enerģija ir saistīta ar vēju rumbas augstumā, nevis pie zemes: mūsdienu turbīnas rotors atrodas 100–180 m augstumā, kur vējš ir spēcīgāks un vienmērīgāks nekā vēsma, ko tu jūti. Šis skats nolasa vēja ātrumu un virzienu 10, 80, 120 un 180 m augstumā un pēc tam laiž rumbas augstuma vēju caur parastas sauszemes turbīnas jaudas līkni, lai aplēstu jaudas koeficientu. Katrs skaitlis ir tiešsaistē no Open-Meteo, visā pasaulē. Trīs lietas, ko pārbaudīt:",
      "groups": [
        {
          "label": "Vēja profils pēc augstuma",
          "text": "Vēja ātrums katrā līmenī no 10 m līdz 180 m – vertikālā vēja bīde, kas parāda, kāpēc turbīnas ir augstas un cik daudz spēcīgāks ir vējš pie rotora nekā pie zemes virsmas."
        },
        {
          "label": "Jaudas līkne un jaudas koeficients",
          "text": "Kur pašreizējais rumbas augstuma vējš atrodas uz turbīnas jaudas līknes: nekā zem ieslēgšanās ātruma, straujš kubisks kāpums līdz nominālajai jaudai, pilna jauda plato posmā un apstāšanās virs izslēgšanās ātruma."
        },
        {
          "label": "Ražošanas prognoze",
          "text": "7 dienu prognoze par dienas vidējo jaudas koeficientu un rumbas augstuma vēju, lai vējaini, augstas izstrādes periodi un bezvējš būtu redzami ar vienu acu uzmetienu."
        }
      ]
    },
    "faq": [
      {
        "q": "Kas ir jaudas koeficients?",
        "a": "Tā ir daļa no turbīnas nominālās jaudas, ko tā faktiski saražo pie dotā vēja. Pie 40 % turbīna saražo 40 % no sava maksimuma. To iegūst, laižot rumbas augstuma vēju caur parastu jaudas līkni: zem ~3 m/s nav nekā, jauda strauji kāpj līdz nominālajai pie ~12 m/s, un virs ~25 m/s turbīna apstājas, lai sevi pasargātu."
      },
      {
        "q": "Kāpēc izmantot vēju 120 m augstumā, nevis pie virsmas?",
        "a": "Turbīnas rotors aptver aptuveni 100–180 m augstumā, kur vējš ir jūtami spēcīgāks nekā 10 m līmenī, ko laikapstākļu lietotne parasti rāda – jo berze ar zemi palēnina virsmas vēju. Vēja jauda pieaug proporcionāli ātruma kubam, tāpēc šī atšķirība ir izšķiroša, un tāpēc šis skats nolasa vēju rumbas augstumā."
      },
      {
        "q": "Vai tas ir saistīts ar konkrētu vēja parku?",
        "a": "Nē – tā ir parasta mūsdienu sauszemes turbīnas jaudas līkne, kas piemērota modeļa vējam šajā vietā, tāpēc tas ir orientējošs jaudas koeficients, nevis konkrētas iekārtas izstrāde. Reāla parka turbīnas, rumbas augstums un izvietojums mainītu skaitļus, taču profils un prognoze joprojām parāda, kad vējš ir labs."
      }
    ]
  },
  "et": {
    "intro": {
      "lead": "Tuuleenergias on kõik seotud tuulega rummukõrgusel, mitte maapinnal: kaasaegse turbiini rootor asub 100–180 m kõrgusel, kus tuul on tugevam ja ühtlasem kui tuuleõhk, mida sa tunned. See vaade loeb tuule kiirust ja suunda kõrgustel 10, 80, 120 ja 180 m ning laseb seejärel rummukõrguse tuule läbi üldise maismaaturbiini võimsuskõvera, et hinnata võimsustegurit. Iga näit on reaalajas Open-Meteost, üle maailma. Kolm asja, mida vaadata:",
      "groups": [
        {
          "label": "Tuuleprofiil kõrguse järgi",
          "text": "Tuule kiirus igal tasandil 10 m-st kuni 180 m-ni – vertikaalne tuulenihe, mis näitab, miks turbiinid on kõrged ja kui palju tugevam on tuul rootori juures kui maapinnal."
        },
        {
          "label": "Võimsuskõver ja võimsustegur",
          "text": "Kus praegune rummukõrguse tuul asub turbiini võimsuskõveral: mitte midagi allpool käivituskiirust, järsk kuupfunktsiooniline tõus nimivõimsuseni, täisvõimsus platool ja seiskamine väljalülituskiirusest kõrgemal."
        },
        {
          "label": "Tootmisprognoos",
          "text": "7 päeva prognoos päevasest keskmisest võimsustegurist ja rummukõrguse tuulest, nii et tuulised, suure toodanguga perioodid ja vaikused on ühe pilguga näha."
        }
      ]
    },
    "faq": [
      {
        "q": "Mis on võimsustegur?",
        "a": "See on osa turbiini nimivõimsusest, mida ta antud tuulel tegelikult toodab. 40 % juures toodab turbiin 40 % oma maksimumist. See saadakse, lastes rummukõrguse tuule läbi üldise võimsuskõvera: alla ~3 m/s pole midagi, väljundvõimsus tõuseb järsult nimivõimsuseni ~12 m/s juures ja üle ~25 m/s seiskub turbiin enda kaitsmiseks."
      },
      {
        "q": "Miks kasutada tuult 120 m kõrgusel, mitte maapinnal?",
        "a": "Turbiini rootor pühib umbes 100–180 m kõrgusel, kus tuul on märgatavalt tugevam kui 10 m tasandil, mida ilmarakendus tavaliselt näitab – sest hõõrdumine maapinnaga aeglustab maapinna tuult. Tuule võimsus kasvab kiiruse kuubis, seega on see erinevus otsustav, mistõttu loeb see vaade tuult rummukõrgusel."
      },
      {
        "q": "Kas see on seotud konkreetse tuulepargiga?",
        "a": "Ei – see on üldise kaasaegse maismaaturbiini võimsuskõver, mida rakendatakse selle asukoha mudeltuulele, seega on see soovituslik võimsustegur, mitte konkreetse masina väljund. Reaalse pargi turbiinid, rummukõrgus ja paigutus muudaksid numbreid, kuid profiil ja prognoos näitavad ikkagi, millal tuul on hea."
      }
    ]
  },
  "ca": {
    "intro": {
      "lead": "L'energia eòlica depèn sobretot del vent a l'alçada de la boixa, no del que bufa arran de terra: el rotor d'un aerogenerador modern se situa a 100–180 m d'alçada, on el vent és més fort i més constant que la brisa que es percep. Aquesta vista llegeix la velocitat i la direcció del vent a 10, 80, 120 i 180 m, i després fa passar el vent a l'alçada de la boixa per la corba de potència d'un aerogenerador terrestre genèric per estimar un factor de capacitat. Cada dada arriba en directe d'Open-Meteo, arreu del món. Tres coses a comprovar:",
      "groups": [
        {
          "label": "Perfil del vent per alçada",
          "text": "Velocitat del vent a cada nivell, de 10 m fins a 180 m — el cisallament vertical que mostra per què els aerogeneradors són alts i com de més fort és el vent al rotor que a la superfície."
        },
        {
          "label": "Corba de potència i factor de capacitat",
          "text": "On se situa el vent actual a l'alçada de la boixa a la corba de potència d'un aerogenerador: res per sota de la velocitat d'arrencada, una pujada cúbica pronunciada fins a la potència nominal, plena potència al plató i una aturada per damunt de la velocitat de tall."
        },
        {
          "label": "Previsió de generació",
          "text": "Una previsió a 7 dies del factor de capacitat mitjà diari i del vent a la boixa, per veure d'un cop d'ull els períodes ventosos i de generació alta i també les calmes."
        }
      ]
    },
    "faq": [
      {
        "q": "Què és un factor de capacitat?",
        "a": "És la proporció de la potència nominal d'un aerogenerador que realment produeix, tenint en compte el vent. Al 40 %, l'aerogenerador genera el 40 % del seu màxim. S'obté fent passar el vent a l'alçada de la boixa per una corba de potència genèrica: per sota de ~3 m/s no hi ha res, la generació puja amb força fins a la potència nominal cap als ~12 m/s i, per damunt de ~25 m/s, l'aerogenerador s'atura per protegir-se."
      },
      {
        "q": "Per què usar el vent a 120 m en lloc del de superfície?",
        "a": "El rotor d'un aerogenerador escombra aproximadament de 100 a 180 m d'alçada, on el vent és força més fort que al nivell de 10 m que una aplicació del temps sol mostrar — perquè el fregament amb el terra frena el vent de superfície. La potència eòlica varia amb el cub de la velocitat, així que aquesta diferència és decisiva, i per això aquesta vista llegeix el vent a l'alçada de la boixa."
      },
      {
        "q": "Això està lligat a un parc eòlic concret?",
        "a": "No — és la corba de potència d'un aerogenerador terrestre modern genèric aplicada al vent modelitzat en aquest lloc, de manera que és un factor de capacitat orientatiu i no la generació d'una màquina concreta. Els aerogeneradors, l'alçada de la boixa i la ubicació d'un parc real desplaçarien les xifres, però el perfil i la previsió segueixen mostrant quan el vent és favorable."
      }
    ]
  },
  "is": {
    "intro": {
      "lead": "Vindorka snýst um vindinn í nafhæð, ekki við jörðu: spaðar nútímavindmyllu sitja 100–180 m uppi, þar sem vindurinn er sterkari og jafnari en golan sem þú finnur. Þessi sýn les vindhraða og stefnu í 10, 80, 120 og 180 m, og keyrir svo vindinn í nafhæð í gegnum aflferil almennrar landvindmyllu til að áætla nýtingarstuðul. Hver tala er í rauntíma frá Open-Meteo, um allan heim. Þrennt til að skoða:",
      "groups": [
        {
          "label": "Vindsnið eftir hæð",
          "text": "Vindhraði á hverju stigi frá 10 m upp í 180 m – lóðrétta vindsniðið sem sýnir hvers vegna vindmyllur eru háar og hversu miklu sterkari vindurinn er við spaðana en við yfirborðið."
        },
        {
          "label": "Aflferill og nýtingarstuðull",
          "text": "Hvar núverandi vindur í nafhæð situr á aflferli vindmyllu: ekkert undir ræsihraða, brött þriðja veldis hækkun upp í nafnafl, fullt afl á sléttunni og stöðvun yfir stöðvunarhraða."
        },
        {
          "label": "Framleiðsluspá",
          "text": "7 daga spá um daglegan meðalnýtingarstuðul og nafhæðarvind, svo að vindasöm tímabil með mikilli framleiðslu og logn sjáist með einu augnabliki."
        }
      ]
    },
    "faq": [
      {
        "q": "Hvað er nýtingarstuðull?",
        "a": "Það er hlutfallið af nafnafli vindmyllu sem hún framleiðir í raun, miðað við vindinn. Við 40 % framleiðir vindmyllan 40 % af hámarki sínu. Hann fæst með því að keyra nafhæðarvindinn í gegnum almennan aflferil: undir ~3 m/s er ekkert, aflið hækkar bratt upp í nafnafl við ~12 m/s, og yfir ~25 m/s stöðvast vindmyllan til að vernda sig."
      },
      {
        "q": "Hvers vegna nota vindinn í 120 m frekar en við yfirborð?",
        "a": "Spaðar vindmyllu sópa um það bil 100–180 m upp, þar sem vindurinn er umtalsvert sterkari en í 10 m sem veðurapp sýnir venjulega – því núningur við jörðu hægir á yfirborðsvindinum. Vindafl vex með þriðja veldi hraðans, svo sá munur er afgerandi, og þess vegna les þessi sýn vindinn í nafhæð."
      },
      {
        "q": "Er þetta tengt tilteknum vindorkugarði?",
        "a": "Nei – þetta er almennur aflferill nútíma landvindmyllu sem beitt er á líkanvindinn á þessum stað, svo það er nýtingarstuðull til viðmiðunar, ekki afköst tiltekinnar vélar. Vindmyllur raunverulegs garðs, nafhæð og staðsetning myndu breyta tölunum, en sniðið og spáin sýna samt hvenær vindurinn er góður."
      }
    ]
  },
  "tr": {
    "intro": {
      "lead": "Rüzgâr enerjisinin tamamı yer seviyesindeki değil, göbek yüksekliğindeki rüzgârla ilgilidir: modern bir türbinin rotoru, hissettiğiniz esintiden daha güçlü ve daha kararlı rüzgârın olduğu 100–180 m yükseklikte durur. Bu görünüm, 10, 80, 120 ve 180 m'de rüzgâr hızını ve yönünü okur, ardından göbek yüksekliğindeki rüzgârı tipik bir kara türbininin güç eğrisinden geçirerek bir kapasite faktörü tahmin eder. Her değer, dünya genelinde Open-Meteo'dan canlı olarak gelir. Kontrol edilecek üç şey:",
      "groups": [
        {
          "label": "Yüksekliğe göre rüzgâr profili",
          "text": "10 m'den 180 m'ye kadar her seviyedeki rüzgâr hızı – türbinlerin neden yüksek olduğunu ve rüzgârın rotorda yüzeydekine göre ne kadar güçlü olduğunu gösteren dikey rüzgâr kesmesi."
        },
        {
          "label": "Güç eğrisi ve kapasite faktörü",
          "text": "Mevcut göbek yüksekliğindeki rüzgârın bir türbinin güç eğrisindeki yeri: devreye girme hızının altında hiçbir şey, anma çıkışına dik bir kübik tırmanış, platoda tam çıkış ve durdurma hızının üzerinde durdurma."
        },
        {
          "label": "Üretim görünümü",
          "text": "Günlük ortalama kapasite faktörü ve göbek rüzgârının 7 günlük görünümü; böylece rüzgârlı, yüksek verimli dönemler ve durgunluklar bir bakışta görülür."
        }
      ]
    },
    "faq": [
      {
        "q": "Kapasite faktörü nedir?",
        "a": "Bu, bir türbinin belirli bir rüzgârda gerçekte ürettiği miktarın anma gücüne oranıdır. %40'ta türbin maksimumunun %40'ını üretir. Göbek yüksekliğindeki rüzgârın tipik bir güç eğrisinden geçirilmesiyle elde edilir: ~3 m/s'nin altında hiçbir şey yoktur, çıkış ~12 m/s'de nominal değere dik biçimde tırmanır ve ~25 m/s'nin üzerinde türbin kendini korumak için durur."
      },
      {
        "q": "Neden yüzey yerine 120 m'deki rüzgâr kullanılıyor?",
        "a": "Bir türbinin rotoru kabaca 100–180 m yükseğe kadar süpürür; burada rüzgâr, bir hava durumu uygulamasının genellikle gösterdiği 10 m seviyesindekinden belirgin biçimde güçlüdür – çünkü yerle sürtünme yüzey rüzgârını yavaşlatır. Rüzgâr gücü hızın küpüyle ölçeklenir, dolayısıyla bu fark belirleyicidir; bu yüzden bu görünüm rüzgârı göbek yüksekliğinde okur."
      },
      {
        "q": "Bu, belirli bir rüzgâr santraline mi bağlı?",
        "a": "Hayır – bu, bu konumdaki model rüzgârına uygulanan tipik bir modern kara türbini güç eğrisidir, dolayısıyla belirli bir makinenin çıkışı değil, gösterge niteliğinde bir kapasite faktörüdür. Gerçek bir santralin türbinleri, göbek yüksekliği ve konumlandırması sayıları değiştirir, ancak profil ve görünüm rüzgârın ne zaman iyi olduğunu yine de gösterir."
      }
    ]
  },
  "ar": {
    "intro": {
      "lead": "طاقة الرياح تدور كلها حول الرياح عند ارتفاع المحور لا عند الأرض: يقع دوّار التوربين الحديث على ارتفاع 100–180 m، حيث تكون الرياح أقوى وأكثر ثباتًا من النسيم الذي تشعر به. يقرأ هذا العرض سرعة الرياح واتجاهها عند 10 و80 و120 و180 m، ثم يمرّر الرياح عند ارتفاع المحور عبر منحنى قدرة توربين بري نموذجي لتقدير معامل القدرة. كل رقم مباشر من Open-Meteo وحول العالم. ثلاثة أمور ينبغي التحقق منها:",
      "groups": [
        {
          "label": "مقطع الرياح حسب الارتفاع",
          "text": "سرعة الرياح عند كل مستوى من 10 m حتى 180 m — القص العمودي للرياح الذي يبيّن سبب ارتفاع التوربينات ومدى قوة الرياح عند الدوّار مقارنةً بالسطح."
        },
        {
          "label": "منحنى القدرة ومعامل القدرة",
          "text": "موضع الرياح الحالية عند ارتفاع المحور على منحنى قدرة التوربين: لا شيء دون سرعة البدء، ثم صعود تكعيبي حاد إلى القدرة المقدرة، وقدرة كاملة عند الهضبة المستوية، ثم توقف فوق سرعة الإيقاف."
        },
        {
          "label": "توقعات التوليد",
          "text": "توقعات لمدة 7 أيام لمتوسط معامل القدرة اليومي والرياح عند المحور، بحيث تظهر فترات الرياح عالية المردود وفترات السكون في لمحة واحدة."
        }
      ]
    },
    "faq": [
      {
        "q": "ما معامل القدرة؟",
        "a": "هو نسبة القدرة الاسمية للتوربين التي يُنتجها فعليًا وفق الرياح. عند 40% يُولّد التوربين 40% من أقصى طاقته. ويُستمد من تمرير الرياح عند ارتفاع المحور عبر منحنى قدرة نموذجي: دون نحو 3 m/s لا شيء، ثم تصعد القدرة بحدة إلى المقدرة عند نحو 12 m/s، وفوق نحو 25 m/s يتوقف التوربين لحماية نفسه."
      },
      {
        "q": "لماذا نستخدم الرياح عند 120 m بدلًا من السطح؟",
        "a": "يمسح دوّار التوربين نحو 100–180 m ارتفاعًا، حيث تكون الرياح أقوى بوضوح من مستوى 10 m الذي يعرضه تطبيق الطقس عادةً — لأن الاحتكاك بالأرض يُبطئ رياح السطح. تتناسب قدرة الرياح مع مكعّب السرعة، لذا فهذا الفرق حاسم، ولهذا يقرأ هذا العرض الرياح عند ارتفاع المحور."
      },
      {
        "q": "هل هذا مرتبط بمزرعة رياح بعينها؟",
        "a": "لا — إنه منحنى قدرة توربين بري حديث نموذجي مُطبّق على رياح النموذج في هذا الموقع، فهو معامل قدرة استرشادي وليس ناتج آلة بعينها. ستؤدي توربينات مزرعة حقيقية وارتفاع محورها وموقعها إلى تغيير الأرقام، لكن المقطع والتوقعات يبيّنان متى تكون الرياح جيدة."
      }
    ]
  },
  "fa": {
    "intro": {
      "lead": "انرژی بادی همه‌اش به باد در ارتفاع توپی بستگی دارد، نه باد نزدیک زمین: روتور یک توربین مدرن در ارتفاع 100–180 m قرار می‌گیرد، جایی که باد قوی‌تر و پایدارتر از نسیمی است که حس می‌کنید. این نما سرعت و جهت باد را در 10، 80، 120 و 180 m می‌خواند، سپس باد ارتفاع توپی را از منحنی توان یک توربین خشکی معمولی می‌گذراند تا ضریب ظرفیت را تخمین بزند. هر عدد به‌صورت زنده از Open-Meteo و در سراسر جهان است. سه چیز برای بررسی:",
      "groups": [
        {
          "label": "نیم‌رخ باد بر پایهٔ ارتفاع",
          "text": "سرعت باد در هر تراز از 10 m تا 180 m — برش باد عمودی که نشان می‌دهد چرا توربین‌ها بلندند و باد در روتور چقدر از سطح زمین قوی‌تر است."
        },
        {
          "label": "منحنی توان و ضریب ظرفیت",
          "text": "جای باد کنونی در ارتفاع توپی روی منحنی توان یک توربین: زیر سرعت راه‌اندازی هیچ، سپس صعود مکعبی تند تا توان نامی، توان کامل در فلات، و توقف بالای سرعت قطع."
        },
        {
          "label": "چشم‌انداز تولید",
          "text": "چشم‌اندازی 7 روزه از میانگین روزانهٔ ضریب ظرفیت و باد توپی، تا دوره‌های بادخیز و پربازده و آرام در یک نگاه دیده شوند."
        }
      ]
    },
    "faq": [
      {
        "q": "ضریب ظرفیت چیست؟",
        "a": "سهمی از توان اسمی توربین است که با توجه به باد واقعاً تولید می‌کند. در 40٪ توربین 40٪ بیشینهٔ خود را تولید می‌کند. از گذراندن باد ارتفاع توپی از یک منحنی توان معمولی به دست می‌آید: زیر ~3 m/s هیچ، توان به‌تندی تا نامی در ~12 m/s بالا می‌رود، و بالای ~25 m/s توربین برای حفاظت از خود متوقف می‌شود."
      },
      {
        "q": "چرا باد در 120 m به‌جای سطح استفاده می‌شود؟",
        "a": "روتور یک توربین حدود 100–180 m ارتفاع را می‌پیماید، جایی که باد به‌طور محسوسی از تراز 10 m که یک برنامهٔ هواشناسی معمولاً نشان می‌دهد قوی‌تر است — چون اصطکاک با زمین باد سطحی را کند می‌کند. توان باد با توان سوم سرعت مقیاس می‌گیرد، پس این تفاوت تعیین‌کننده است، و به همین دلیل این نما باد را در ارتفاع توپی می‌خواند."
      },
      {
        "q": "آیا این به یک مزرعهٔ بادی خاص گره خورده است؟",
        "a": "خیر — این منحنی توان یک توربین خشکی مدرن معمولی است که بر باد مدل در این مکان اعمال شده، پس ضریب ظرفیتی شاخص است نه خروجی یک ماشین خاص. توربین‌ها، ارتفاع توپی و مکان‌یابی یک مزرعهٔ واقعی اعداد را جابه‌جا می‌کند، اما نیم‌رخ و چشم‌انداز همچنان نشان می‌دهند چه زمانی باد خوب است."
      }
    ]
  },
  "ja": {
    "intro": {
      "lead": "風力エネルギーで肝心なのは地表の風ではなく、ハブ高さの風です。現代の風車のローターは100〜180 mの高さにあり、そこでは体感する風よりも強く安定した風が吹いています。このビューは10、80、120、180 mでの風速と風向を読み取り、ハブ高さの風を標準的な陸上風車のパワーカーブに通して設備利用率を推定します。すべての数値はOpen-Meteoから世界中でリアルタイムに取得しています。確認すべき3点：",
      "groups": [
        {
          "label": "高さ別の風のプロファイル",
          "text": "10 mから180 mまで各高度での風速：風車が高い理由と、ローターでの風が地表よりどれだけ強いかを示す鉛直ウインドシア。"
        },
        {
          "label": "パワーカーブと設備利用率",
          "text": "現在のハブ高さの風が風車のパワーカーブ上のどこにあるか：カットイン未満では出力なし、定格出力まで三乗で急上昇、プラトーで定格出力、そしてカットアウトを超えると停止。"
        },
        {
          "label": "発電見通し",
          "text": "日平均の設備利用率とハブ高さの風の7日間見通し。風が強く発電量の多い期間や、穏やかな期間が一目でわかります。"
        }
      ]
    },
    "faq": [
      {
        "q": "設備利用率とは何ですか？",
        "a": "風の条件のもとで、風車が定格出力のうち実際に発電する割合です。40%であれば風車は最大の40%を発電しています。ハブ高さの風を標準的なパワーカーブに通して求めます：約3 m/s未満では出力なし、約12 m/sで定格まで急上昇し、約25 m/sを超えると風車は自らを守るために停止します。"
      },
      {
        "q": "なぜ地表ではなく120 mの風を使うのですか？",
        "a": "風車のローターはおよそ100〜180 mの高さを掃過し、そこでは天気アプリが通常表示する10 mより風が明らかに強くなります。地面との摩擦が地表付近の風を減速させるためです。風力は風速の三乗に比例するため、この差は決定的であり、だからこそこのビューはハブ高さの風を読み取ります。"
      },
      {
        "q": "これは特定の風力発電所に基づいていますか？",
        "a": "いいえ：この地点のモデル風に標準的な現代の陸上風車のパワーカーブを適用したもので、特定の機種の出力ではなく目安としての設備利用率です。実際の発電所の風車、ハブ高さ、立地条件によって数値は変わりますが、プロファイルと見通しは風が良好になる時期を示します。"
      }
    ]
  },
  "zh": {
    "intro": {
      "lead": "风能的关键在于轮毂高度的风，而非地面的风：现代风机的叶轮位于 100–180 m 高处，那里的风比你所感受到的微风更强、更稳定。本视图读取 10、80、120 和 180 m 处的风速与风向，再将轮毂高度的风代入通用陆上风机的功率曲线以估算容量系数。所有数值均由 Open-Meteo 实时提供，覆盖全球。需要关注三点：",
      "groups": [
        {
          "label": "按高度的风廓线",
          "text": "从 10 m 到 180 m 各层的风速——这一垂直风切变说明了风机为何要建得高，以及叶轮处的风比地表强多少。"
        },
        {
          "label": "功率曲线与容量系数",
          "text": "当前轮毂高度风速在风机功率曲线上的位置：切入风速以下无输出，随后按三次方陡升至额定输出，在平台段保持满功率，超过切出风速则停机。"
        },
        {
          "label": "发电展望",
          "text": "对日平均容量系数与轮毂风速的 7 天展望，让多风高产的时段与静风时段一目了然。"
        }
      ]
    },
    "faq": [
      {
        "q": "什么是容量系数？",
        "a": "它是指在给定风况下，风机实际发出的功率占其额定功率的比例。为 40% 时，风机正在输出其最大功率的 40%。它由将轮毂高度的风代入通用功率曲线得出：约 3 m/s 以下无输出，约 12 m/s 时陡升至额定，超过约 25 m/s 时风机会停机以保护自身。"
      },
      {
        "q": "为什么使用 120 m 处的风速而不是地表风速？",
        "a": "风机叶轮扫掠约 100–180 m 的高度，那里的风明显强于天气应用通常显示的 10 m 高度——因为与地面的摩擦会减慢地表风。风功率与风速的三次方成正比，因此这一差异至关重要，这正是本视图读取轮毂高度风速的原因。"
      },
      {
        "q": "这与某个特定风电场挂钩吗？",
        "a": "不——它是将通用现代陆上风机的功率曲线应用于该地点的模式风速，因此是一个参考性的容量系数，而非某台特定机组的输出。真实风电场的风机、轮毂高度与选址会改变数值，但风廓线与展望仍能显示何时风况良好。"
      }
    ]
  },
  "ko": {
    "intro": {
      "lead": "풍력 에너지는 지면이 아니라 허브 높이의 바람이 관건입니다. 최신 터빈의 로터는 100–180 m 높이에 있으며, 그곳의 바람은 여러분이 느끼는 산들바람보다 더 강하고 안정적입니다. 이 화면은 10, 80, 120, 180 m의 풍속과 풍향을 읽은 뒤, 허브 높이의 바람을 일반적인 육상 터빈 출력 곡선에 통과시켜 이용률을 추정합니다. 모든 수치는 전 세계에 걸쳐 Open-Meteo에서 실시간으로 제공됩니다. 확인할 세 가지:",
      "groups": [
        {
          "label": "높이별 바람 분포",
          "text": "10 m에서 180 m까지 각 고도의 풍속: 터빈이 왜 높은지, 그리고 로터에서의 바람이 지표보다 얼마나 강한지를 보여주는 연직 바람 시어."
        },
        {
          "label": "출력 곡선과 이용률",
          "text": "현재 허브 높이 바람이 터빈 출력 곡선 위 어디에 있는지: 시동 풍속 아래에서는 출력 없음, 정격 출력까지 세제곱으로 가파르게 상승, 평탄 구간에서 최대 출력, 그리고 정지 풍속을 넘으면 정지."
        },
        {
          "label": "발전 전망",
          "text": "일평균 이용률과 허브 바람의 7일 전망으로, 바람이 강해 발전량이 많은 시기와 잔잔한 시기를 한눈에 볼 수 있습니다."
        }
      ]
    },
    "faq": [
      {
        "q": "이용률이란 무엇인가요?",
        "a": "주어진 바람에서 터빈이 정격 출력 대비 실제로 생산하는 비율입니다. 40%이면 터빈이 최대치의 40%를 발전하고 있는 것입니다. 허브 높이의 바람을 일반적인 출력 곡선에 통과시켜 구합니다: 약 3 m/s 미만에서는 출력이 없고, 약 12 m/s에서 정격까지 가파르게 상승하며, 약 25 m/s를 넘으면 터빈이 자신을 보호하기 위해 정지합니다."
      },
      {
        "q": "왜 지표가 아니라 120 m의 바람을 사용하나요?",
        "a": "터빈 로터는 약 100–180 m 높이를 쓸며 도는데, 그곳의 바람은 날씨 앱이 보통 표시하는 10 m 높이보다 뚜렷하게 강합니다. 지면과의 마찰이 지표 바람을 늦추기 때문입니다. 풍력은 풍속의 세제곱에 비례하므로 이 차이는 결정적이며, 그래서 이 화면은 허브 높이의 바람을 읽습니다."
      },
      {
        "q": "이것은 특정 풍력 발전 단지와 연결되어 있나요?",
        "a": "아니요. 이 지점의 모델 바람에 일반적인 최신 육상 터빈 출력 곡선을 적용한 것이므로, 특정 기종의 출력이 아니라 참고용 이용률입니다. 실제 단지의 터빈, 허브 높이, 입지에 따라 수치는 달라지지만, 분포와 전망은 언제 바람이 좋은지를 여전히 보여줍니다."
      }
    ]
  },
  "vi": {
    "intro": {
      "lead": "Năng lượng gió xoay quanh gió ở độ cao trục chứ không phải ở mặt đất: rotor của một tuabin hiện đại nằm ở độ cao 100–180 m, nơi gió mạnh hơn và ổn định hơn làn gió mà bạn cảm nhận. Chế độ xem này đọc tốc độ và hướng gió ở 10, 80, 120 và 180 m, rồi đưa gió độ cao trục qua đường cong công suất của một tuabin trên bờ thông thường để ước tính hệ số công suất. Mọi con số đều trực tiếp từ Open-Meteo, trên toàn thế giới. Ba điều cần kiểm tra:",
      "groups": [
        {
          "label": "Trắc diện gió theo độ cao",
          "text": "Tốc độ gió ở từng tầng từ 10 m lên đến 180 m — độ đứt gió thẳng đứng cho thấy vì sao tuabin phải cao và gió ở rotor mạnh hơn ở mặt đất bao nhiêu."
        },
        {
          "label": "Đường cong công suất và hệ số công suất",
          "text": "Vị trí của gió độ cao trục hiện tại trên đường cong công suất của tuabin: dưới tốc độ khởi động thì không có gì, tăng dốc theo hàm bậc ba đến công suất định mức, đạt công suất tối đa trên đoạn bằng, rồi dừng khi vượt tốc độ ngắt."
        },
        {
          "label": "Dự báo phát điện",
          "text": "Dự báo 7 ngày về hệ số công suất trung bình ngày và gió độ cao trục, để những đợt lộng gió, sản lượng cao và những lúc lặng gió hiện rõ trong nháy mắt."
        }
      ]
    },
    "faq": [
      {
        "q": "Hệ số công suất là gì?",
        "a": "Đó là tỷ lệ công suất định mức mà một tuabin thực sự tạo ra ứng với gió hiện có. Ở mức 40 %, tuabin đang phát 40 % công suất tối đa. Nó được tính bằng cách đưa gió độ cao trục qua một đường cong công suất thông thường: dưới ~3 m/s thì không có gì, công suất tăng dốc đến định mức ở ~12 m/s, và trên ~25 m/s tuabin dừng lại để tự bảo vệ."
      },
      {
        "q": "Vì sao dùng gió ở 120 m thay vì ở mặt đất?",
        "a": "Rotor của tuabin quét khoảng 100–180 m độ cao, nơi gió mạnh hơn rõ rệt so với mức 10 m mà một ứng dụng thời tiết thường hiển thị — vì ma sát với mặt đất làm chậm gió bề mặt. Công suất gió tỷ lệ với lập phương của tốc độ, nên khác biệt đó có tính quyết định, đó là lý do chế độ xem này đọc gió ở độ cao trục."
      },
      {
        "q": "Điều này có gắn với một trang trại gió cụ thể không?",
        "a": "Không — đây là đường cong công suất của một tuabin trên bờ hiện đại thông thường áp dụng cho gió mô hình tại vị trí này, nên đó là hệ số công suất tham khảo, không phải công suất của một máy cụ thể. Các tuabin, độ cao trục và cách bố trí của một trang trại thực tế sẽ làm thay đổi các con số, nhưng trắc diện và dự báo vẫn cho thấy khi nào gió tốt."
      }
    ]
  }
};
