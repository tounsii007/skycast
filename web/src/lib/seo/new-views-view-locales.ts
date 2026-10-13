// AUTO-GENERATED — native translations of the 6 new views' hub intro + FAQ in 32 languages.
// Regenerate with scratchpad/i18n-src/assemble.mjs. EN + DE stay inline in view-seo.ts.
// SERVER-ONLY. Dieses Korpus ist ein mehrsprachiges Textwerk und darf das Client-Buendel NICHT
// erreichen. Es stand bis zum 12.10.2026 ueber `view-seo.ts` an den Client-Komponenten
// `ViewIntro`/`ViewFaq` und ging als geteiltes Chunk von 616 KiB brotli / 1.927 KiB roh in das HTML
// JEDER Ansichtsseite (docs/pagespeed-plan-2026-10-12.md, B3/B13). Der Waechter dagegen ist
// zweiteilig: dieses `import "server-only"` bricht den BUILD, sobald ein Client-Modul es zieht,
// und `view-seo-leak.guard.test.ts` verfolgt den Importgraphen rueckwaerts bis zum naechsten
// "use client" und besteht auf NULL Pfaden.
import "server-only";

import type { ViewIntroContent, ViewFaqItem } from "./view-seo-types";
export const NEW_VIEWS_VIEW_LOCALES: Record<string, Record<string, { intro: ViewIntroContent; faq: ViewFaqItem[] }>> = {
  "fr": {
    "mountain": {
      "intro": {
        "lead": "La météo montagne est avant tout une affaire d'altitude\u00a0: une vallée peut être douce alors qu'une tempête de neige balaie le sommet. Cette vue lit l'altitude de l'isotherme 0 °C, une limite pluie-neige modélisée, ainsi que la température et le vent à chaque tranche d'altitude au-dessus du lieu — la hauteur de chaque tranche étant tirée de l'altitude géopotentielle du modèle, c'est donc le niveau réel et non une estimation figée par gradient thermique. Le tout depuis Open-Meteo, partout dans le monde. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Isotherme 0 °C et limite pluie-neige",
            "text": "L'altitude de l'isotherme 0 °C et l'altitude à laquelle les précipitations passent à la neige — les deux chiffres qui décident s'il pleut ou neige en altitude, et où se situe la limite pluie-neige aujourd'hui."
          },
          {
            "label": "Conditions par altitude",
            "text": "Température et vent à chaque tranche, de l'altitude même du lieu jusqu'aux niveaux de haute montagne, pour que vous puissiez lire les conditions à la hauteur où vous vous rendez réellement."
          },
          {
            "label": "Prévision des chutes de neige",
            "text": "Une prévision des chutes de neige et des températures sur 7 jours, afin que la neige à venir et les coups de froid soient visibles d'un coup d'œil."
          }
        ]
      },
      "faq": [
        {
          "q": "Qu'est-ce que l'isotherme 0 °C et pourquoi est-il important\u00a0?",
          "a": "L'isotherme 0 °C est l'altitude à laquelle la température atteint 0 °C. Au-dessus, les températures sont négatives et les précipitations tombent en neige\u00a0; en dessous, il pleut. En montagne, il décide de la limite pluie-neige, des conditions d'avalanche et du verglas sur un sentier — c'est donc souvent le chiffre le plus utile à lui seul."
        },
        {
          "q": "Comment la température en altitude est-elle calculée\u00a0?",
          "a": "Elle provient des champs de niveaux de pression du modèle météorologique, et la hauteur exacte de chaque tranche correspond à l'altitude géopotentielle du modèle pour ce niveau de pression — l'altitude réelle de ce niveau aujourd'hui, et non une hypothèse de gradient thermique figée. C'est pourquoi la hauteur des tranches varie légèrement d'un jour à l'autre."
        },
        {
          "q": "S'agit-il d'une prévision pour un sommet précis\u00a0?",
          "a": "C'est le profil d'altitude au-dessus du lieu\u00a0: les conditions à l'altitude même de l'endroit ainsi qu'à chaque tranche supérieure. Pour un sommet précis, lisez la tranche la plus proche de sa hauteur. Le tout est une estimation issue du modèle Open-Meteo, mise à jour au fil de la journée."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Une prévision de pluie immédiate répond à une question très concrète\u00a0: ai-je besoin d'un parapluie dans la prochaine heure ou deux\u00a0? Cette vue lit la série de précipitations à 15 minutes d'Open-Meteo pour vous dire s'il pleut en ce moment, à peu près quand la pluie devrait commencer ou s'arrêter, quelle intensité elle atteint et la probabilité de pluie heure par heure ensuite. Partout dans le monde, avec un repli sur les prévisions horaires là où les données fines ne sont pas publiées. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Pleut-il maintenant\u00a0?",
            "text": "Un état clair pour l'instant présent, avec l'intensité actuelle — faible, modérée ou forte — et le taux de précipitations en mm/h."
          },
          {
            "label": "Calage du début et de la fin",
            "text": "La chronologie à 15 minutes indique quand la prochaine pluie devrait commencer et quand elle devrait faiblir, avec des repères sur les barres pour que le calage soit évident d'un coup d'œil."
          },
          {
            "label": "Probabilité de pluie horaire",
            "text": "Une prévision de probabilité de pluie heure par heure qui prolonge le tableau plus avant dans la journée, une fois la fenêtre de prévision immédiate de 2 heures écoulée."
          }
        ]
      },
      "faq": [
        {
          "q": "Va-t-il pleuvoir dans la prochaine heure\u00a0?",
          "a": "C'est exactement à cela que sert une prévision immédiate. La vignette d'état vous indique s'il pleut en ce moment et, s'il fait sec, la chronologie estime dans combien de minutes la pluie est attendue. Au-delà de deux heures, utilisez les barres de probabilité de pluie horaire."
        },
        {
          "q": "Quelle est la précision du calage\u00a0?",
          "a": "Le calage à court terme est généralement bon à 10-20 minutes près, mais peut varier, surtout avec les averses convectives et les orages qui se forment et se dissipent rapidement. Considérez les heures de début et de fin comme une meilleure estimation et vérifiez à nouveau à l'approche de l'échéance."
        },
        {
          "q": "Pourquoi affiche-t-elle parfois une vue horaire au lieu de pas de 15 minutes\u00a0?",
          "a": "La série de précipitations à 15 minutes n'est pas publiée pour chaque modèle ou région. Là où elle manque, la vue bascule proprement vers les prévisions de précipitations horaires afin que vous obteniez tout de même une prévision immédiate exploitable."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Le vol à voile, c'est avant tout l'air qui monte. Cette vue lit la hauteur de la couche limite convective — jusqu'où les thermiques peuvent porter un planeur ou un parapente avant que l'ascendance ne s'éteigne — ainsi que l'instabilité de l'air (CAPE et indice de soulèvement), la base des cumulus qui plafonne la bande utile et le vent aux niveaux où vous volez réellement. Tout est calculé en direct depuis Open-Meteo, partout dans le monde. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Plafond et force des thermiques",
            "text": "La hauteur de la couche limite est le plafond que les thermiques atteignent\u00a0; associée à l'instabilité, elle donne une appréciation rapide, de faible à fort, de la hauteur et de la vigueur de l'ascendance du jour."
          },
          {
            "label": "Meilleure fenêtre",
            "text": "Les thermiques se développent avec le réchauffement du sol et faiblissent en soirée — la page dégage la meilleure fenêtre continue de la journée et sa hauteur maximale, pour vous aider à planifier le décollage."
          },
          {
            "label": "Vent en altitude",
            "text": "Le vent en surface et aux niveaux 925 et 850 hPa, pour juger de la dérive et déterminer si la journée est exploitable ou trop ventée en altitude."
          }
        ]
      },
      "faq": [
        {
          "q": "Qu'est-ce qui fait une bonne journée de vol à voile\u00a0?",
          "a": "Une couche limite convective épaisse (plafond thermique élevé) associée à une instabilité suffisante pour que les thermiques soient porteurs, des vents modérés qui ne les déchirent pas, et une base des nuages assez haute pour offrir une bande de travail utile. Cette vue montre ces quatre éléments pour juger la journée d'un coup d'œil."
        },
        {
          "q": "Qu'est-ce que la hauteur de la couche limite et pourquoi est-elle importante\u00a0?",
          "a": "C'est l'épaisseur d'air brassée par les thermiques ascendants — en pratique, le plafond jusqu'auquel un thermique peut vous porter avant que l'ascendance ne s'éteigne. Une couche limite plus haute signifie des montées plus hautes et plus de marge de transition entre les thermiques\u00a0: c'est pourquoi c'est le chiffre phare du vol à voile."
        },
        {
          "q": "D'où proviennent les données de vol à voile\u00a0?",
          "a": "La hauteur de la couche limite, le CAPE, l'indice de soulèvement et les vents en altitude sont calculés à partir de modèles numériques de prévision via Open-Meteo, dans le monde entier. C'est une estimation issue du modèle, mise à jour au fil de la journée — vérifiez toujours la prévision aéronautique et de site officielle avant de voler."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "La chaleur est dangereuse moins à cause du chiffre sur le thermomètre qu'à cause de ce qu'elle fait au corps — et cela dépend de l'humidité. Cette vue lit la température apparente (ressentie) et la température du thermomètre mouillé, le chiffre qui détermine dans quelle mesure la transpiration peut encore vous refroidir, et les fusionne en un niveau de stress thermique proche du WBGT, d'aucun à extrême. Le tout depuis Open-Meteo, partout dans le monde. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Ressenti vs thermomètre mouillé",
            "text": "La température apparente intègre l'humidité, le vent et le soleil\u00a0; la température du thermomètre mouillé est la limite physiologique dure — le point au-delà duquel la transpiration ne peut plus refroidir le corps. Ensemble, elles disent comment la chaleur se ressent réellement et à quel point elle est risquée."
          },
          {
            "label": "Niveau heure par heure",
            "text": "Un niveau de stress thermique en code couleur pour chaque heure de la journée, pour voir quand il passe de modéré à élevé ou extrême et caler l'activité autour des fenêtres plus fraîches."
          },
          {
            "label": "Prévision et conseils",
            "text": "Une prévision sur 5 jours du pic quotidien de stress thermique ainsi que des conseils de santé adaptés à chaque niveau — hydratation, ombre et quand rester à l'intérieur."
          }
        ]
      },
      "faq": [
        {
          "q": "Quelle est la différence entre température ressentie et température du thermomètre mouillé\u00a0?",
          "a": "La température ressentie (apparente) est la chaleur perçue une fois l'humidité, le vent et le soleil intégrés — un indicateur de confort. La température du thermomètre mouillé est une limite physique\u00a0: la température la plus basse que le corps peut atteindre par la transpiration dans l'humidité ambiante. Une forte humidité fait grimper le thermomètre mouillé et paralyse le refroidissement par la sueur, c'est pourquoi c'est elle, et non la température de l'air, qui détermine le vrai danger de la chaleur."
        },
        {
          "q": "Que signifie le niveau de stress thermique\u00a0?",
          "a": "C'est une échelle proche du WBGT allant d'aucun à extrême en passant par modéré, élevé et très élevé, dérivée principalement de la température du thermomètre mouillé (ou de la température ressentie lorsque le thermomètre mouillé est indisponible). Des niveaux plus élevés signifient que le corps évacue la chaleur moins efficacement, si bien que l'effort devient risqué plus tôt — chaque niveau s'accompagne de conseils de santé correspondants."
        },
        {
          "q": "D'où proviennent les données de stress thermique\u00a0?",
          "a": "Les températures apparente et du thermomètre mouillé, l'humidité et l'UV sont calculées à partir de modèles numériques de prévision via Open-Meteo, dans le monde entier, et le niveau de stress thermique en est dérivé. Le tout est une estimation issue du modèle, mise à jour au fil de la journée, et ne remplace pas les alertes de chaleur officielles."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "La météo agricole concerne la zone racinaire, pas seulement le ciel\u00a0: la chaleur et l'humidité du sol, et le fait que la pluie suive ou non ce que la culture transpire. Cette vue lit la température et l'humidité du sol à plusieurs profondeurs, l'évapotranspiration de référence (ET0, la demande en eau de la culture) et les précipitations, puis calcule le bilan hydrique sur 7 jours — le tout depuis Open-Meteo, partout dans le monde. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Profil du sol",
            "text": "Température et humidité du sol de la surface jusqu'à 81 cm, pour voir si le lit de semence est assez chaud pour semer et à quel point la zone racinaire est chargée en eau."
          },
          {
            "label": "Bilan hydrique",
            "text": "ET0 de référence contre pluie sur les 7 prochains jours — le bilan pluie-moins-demande qui décide si le sol s'assèche et si l'irrigation est nécessaire, ou si les champs restent détrempés."
          },
          {
            "label": "Pulvérisation et gel",
            "text": "Une fenêtre approximative de pulvérisation et de travail au champ à partir du vent et de la pluie, plus une veille gel pour les nuits à venir, afin que la dérive, le lessivage et les dégâts du froid soient visibles d'un coup d'œil."
          }
        ]
      },
      "faq": [
        {
          "q": "Que m'apprennent la température et l'humidité du sol par profondeur\u00a0?",
          "a": "Les couches de surface réagissent vite au soleil et à la pluie, tandis que les couches profondes (jusqu'à 81 cm) évoluent lentement et révèlent la vraie réserve en eau de la zone racinaire. La température du sol à la profondeur de semis décide de la germination\u00a0; l'humidité profonde vous dit de quelle marge la culture dispose avant de ressentir la sécheresse."
        },
        {
          "q": "Comment le bilan hydrique est-il calculé\u00a0?",
          "a": "C'est le total des précipitations moins l'évapotranspiration de référence (ET0 FAO), cumulé sur la période de prévision de 7 jours. L'ET0 est la demande en eau de la culture issue du modèle météorologique\u00a0; quand la pluie reste en deçà, le bilan est négatif et le sol s'assèche, quand la pluie la dépasse, le bilan est positif et les champs se rechargent."
        },
        {
          "q": "Cela remplace-t-il l'observation de mes propres champs\u00a0?",
          "a": "Non. C'est une estimation issue du modèle Open-Meteo — sol, ET0 et pluie pour la maille de grille du lieu, mise à jour au fil de la journée. Le type de sol local, la pente, le drainage et le stade de la culture modifient l'image réelle\u00a0: servez-vous-en pour planifier et confirmez toujours sur le terrain."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "La prévision surf lit le modèle marin pour un littoral et sépare les composantes de la mer qui comptent pour un surfeur\u00a0: la houle propre à longue période qui forme des vagues rideables, le clapot de mer du vent posé par-dessus, et la température de l'eau qui détermine votre combinaison. Chaque valeur provient en direct du modèle marin d'Open-Meteo, dans le monde entier le long des côtes. Trois choses à vérifier\u00a0:",
        "groups": [
          {
            "label": "Vagues et qualité",
            "text": "Hauteur significative et période des vagues ainsi qu'une appréciation grossière de la qualité du surf — une houle à longue période et de hauteur modérée obtient la meilleure note, l'eau plate ou le clapot de vent court une note basse."
          },
          {
            "label": "Houle vs mer du vent",
            "text": "La hauteur et la période de la houle, séparées de la vague localement soulevée par le vent, pour distinguer d'un coup d'œil un surf propre d'un clapot éventé."
          },
          {
            "label": "Direction et température",
            "text": "La direction des vagues sur un compas et la température de surface de la mer, plus une prévision des vagues sur 5 jours pour que la houle à venir soit visible à l'avance."
          }
        ]
      },
      "faq": [
        {
          "q": "Qu'est-ce qui fait une bonne lecture de prévision surf\u00a0?",
          "a": "Recherchez une hauteur de vague correcte associée à une longue période. Une houle de 1,5 m à 14 secondes donne un surf propre et puissant\u00a0; la même hauteur à 5 secondes est une mer du vent courte et désordonnée. La répartition houle contre mer du vent montre quelle part de la mer est de la houle organisée."
        },
        {
          "q": "Quelle est la différence entre houle et mer du vent\u00a0?",
          "a": "La houle est une énergie à longue période qui a voyagé depuis des tempêtes lointaines et arrive sous forme de vagues propres et ordonnées — le bon surf. La mer du vent est un clapot courte période soulevé par le vent local par-dessus. Une part de houle plus élevée signifie des vagues plus propres et plus surfables."
        },
        {
          "q": "D'où proviennent les données de surf\u00a0?",
          "a": "La hauteur des vagues, la période, la houle, la mer du vent, la direction et la température de surface de la mer proviennent du modèle marin Open-Meteo, mis à jour au fil de la journée. Il couvre les littoraux et le large\u00a0: les points à l'intérieur des terres n'affichent donc aucune donnée."
        }
      ]
    }
  },
  "es": {
    "mountain": {
      "intro": {
        "lead": "La meteorología de montaña es, en realidad, una cuestión de altitud: un valle puede estar templado mientras en la cumbre azota una ventisca. Esta vista lee la altura de la isocero (la isoterma de 0 °C), una cota de nieve modelizada y la temperatura y el viento en cada banda de altitud sobre la ubicación — la altura de cada banda se toma de la altura geopotencial del modelo, así que es el nivel real y no una suposición fija de gradiente térmico. Todo desde Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "Isocero y cota de nieve",
            "text": "La altura del nivel de 0 °C y la altitud a la que la precipitación pasa a nieve — las dos cifras que deciden si arriba llueve o nieva, y dónde se sitúa hoy la cota de nieve."
          },
          {
            "label": "Condiciones por altitud",
            "text": "Temperatura y viento en cada banda, desde la propia altitud de la ubicación hasta los niveles de alta montaña, para que puedas leer las condiciones a la altura a la que realmente te diriges."
          },
          {
            "label": "Previsión de nevadas",
            "text": "Una previsión de nevadas y temperatura a 7 días para ver de un vistazo las próximas nevadas y las olas de frío."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Qué es la isocero y por qué importa?",
          "a": "La isocero es la altitud de la isoterma de 0 °C. Por encima, las temperaturas están bajo cero y la precipitación que cae es nieve; por debajo, es lluvia. En la montaña decide la cota de nieve, las condiciones de aludes y si un sendero está helado — por eso suele ser la cifra más útil de todas."
        },
        {
          "q": "¿Cómo se calcula la temperatura en altura?",
          "a": "Procede de los campos en niveles de presión del modelo meteorológico, y la altura exacta de cada banda es la altura geopotencial del modelo para ese nivel de presión — la altitud real de ese nivel hoy, no una suposición fija de gradiente térmico. Por eso las alturas de las bandas varían un poco de un día a otro."
        },
        {
          "q": "¿Es una previsión para una cumbre concreta?",
          "a": "Es el perfil de altitud sobre la ubicación: las condiciones a la propia altitud del lugar más cada banda superior. Para una cima concreta, consulta la banda más próxima a su altura de cumbre. Todo es orientación del modelo de Open-Meteo, actualizada a lo largo del día."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Un nowcast de lluvia responde a una pregunta muy práctica: ¿necesito paraguas en las próximas una o dos horas? Esta vista lee la serie de precipitación de 15 minutos de Open-Meteo para decirte si está lloviendo ahora mismo, aproximadamente cuándo se espera que la lluvia empiece o pare, cómo de intensa se vuelve y la probabilidad de lluvia hora a hora a continuación. Funciona en todo el mundo y recurre a la previsión horaria allí donde no se publican los datos más detallados. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "¿Está lloviendo ahora?",
            "text": "Una lectura de estado clara para este momento, con la intensidad actual — débil, moderada o fuerte — y la intensidad de precipitación en mm/h."
          },
          {
            "label": "Momento de inicio y fin",
            "text": "La cronología de 15 minutos muestra cuándo se espera que empiece la próxima lluvia y cuándo debería amainar, con marcadores en las barras para que el momento sea obvio de un vistazo."
          },
          {
            "label": "Probabilidad horaria de lluvia",
            "text": "Una previsión de probabilidad de lluvia hora a hora que prolonga el panorama hacia el resto del día una vez que se agota la ventana de nowcast de 2 horas."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Lloverá en la próxima hora?",
          "a": "Para eso sirve justamente un nowcast. La ficha de estado te dice si llueve ahora mismo y, si está seco, la línea de tiempo estima cuántos minutos faltan, previsiblemente, para que empiece a llover. Más allá de dos horas, usa las barras horarias de probabilidad de lluvia."
        },
        {
          "q": "¿Qué fiabilidad tiene la cronología?",
          "a": "Los horarios previstos a corto plazo suelen acertar con un margen de 10–20 minutos, pero pueden desplazarse, sobre todo con chubascos convectivos y tormentas que se forman y disipan con rapidez. Toma las horas de inicio y fin como una estimación aproximada y vuelve a comprobarlas al acercarse el momento."
        },
        {
          "q": "¿Por qué a veces muestra una vista horaria en lugar de pasos de 15 minutos?",
          "a": "La serie de precipitación de 15 minutos no se publica para todos los modelos o regiones. Donde falta, la vista recurre automáticamente a la previsión horaria de precipitación para que sigas teniendo un nowcast útil."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "El vuelo a vela va del aire que asciende. Esta vista lee la altura de la capa límite convectiva — hasta qué altura pueden llevar las térmicas a un velero o parapente antes de que se agote el ascenso — junto con lo inestable que está el aire (CAPE e índice de elevación), la base de los cúmulos que limita la banda útil y el viento en los niveles a los que realmente vuelas. Todo se calcula en directo desde Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "Techo térmico y fuerza",
            "text": "La altura de la capa límite es el techo al que suben las térmicas; combinada con la inestabilidad, ofrece una valoración rápida, de débil a fuerte, de la altura y el vigor que tendrá hoy el ascenso."
          },
          {
            "label": "Mejor ventana",
            "text": "Las térmicas se forman al calentarse el suelo y se debilitan hacia el atardecer — la página selecciona la mejor ventana continua del día y su altura máxima para que planifiques cuándo despegar."
          },
          {
            "label": "Viento en altura",
            "text": "Viento en superficie y en los niveles de 925 y 850 hPa, para que juzgues la deriva y si el día es volable o está demasiado ventoso en altura."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Qué hace bueno un día de vuelo a vela?",
          "a": "Una capa límite convectiva profunda (techo térmico alto) combinada con suficiente inestabilidad para que las térmicas tengan flotabilidad, vientos moderados que no las desgarren y una base de nubes lo bastante alta para dar una banda de trabajo útil. Esta vista muestra los cuatro factores para que juzgues el día de un vistazo."
        },
        {
          "q": "¿Qué es la altura de la capa límite y por qué importa?",
          "a": "Es el espesor de aire que remueven las térmicas ascendentes — en la práctica, el techo hasta el que una térmica puede llevarte antes de que se agote el ascenso. Una capa límite más alta significa ascensos más altos y más reserva de planeo entre térmicas, por eso es la cifra principal del vuelo a vela."
        },
        {
          "q": "¿De dónde proceden los datos de vuelo a vela?",
          "a": "La altura de la capa límite, el CAPE, el índice de elevación y el viento en altura se calculan a partir de modelos numéricos de predicción a través de Open-Meteo, en todo el mundo. Es orientación del modelo actualizada a lo largo del día — comprueba siempre la previsión aeronáutica oficial y la del lugar antes de volar."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "El calor es peligroso menos por la cifra del termómetro que por lo que le hace al cuerpo — y eso depende de la humedad. Esta vista lee la temperatura aparente (sensación térmica) y la temperatura de bulbo húmedo, la cifra que decide cómo de bien puede aún enfriarte el sudor, y las fusiona en un nivel de estrés por calor cercano al WBGT, de ninguno a extremo. Todo desde Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "Sensación térmica frente a bulbo húmedo",
            "text": "La temperatura aparente incorpora humedad, viento y sol; la temperatura de bulbo húmedo es el límite fisiológico estricto — el punto a partir del cual el sudor ya no puede enfriar el cuerpo. Juntas indican cómo se siente realmente el calor y cómo de arriesgado es."
          },
          {
            "label": "Nivel hora a hora",
            "text": "Un nivel de estrés por calor codificado por colores para cada hora del día, para que veas cuándo pasa de moderado a alto o extremo y planifiques la actividad en torno a las horas más frescas."
          },
          {
            "label": "Previsión y consejos",
            "text": "Una previsión a 5 días del estrés por calor máximo diario más consejos de salud ajustados a cada nivel — hidratación, sombra y cuándo quedarse dentro."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Cuál es la diferencia entre sensación térmica y temperatura de bulbo húmedo?",
          "a": "La sensación térmica (temperatura aparente) es cómo de caluroso parece una vez incorporados humedad, viento y sol — una cifra de confort. La temperatura de bulbo húmedo es un límite físico: lo más que el cuerpo puede refrescarse sudando con la humedad actual. La humedad alta eleva el bulbo húmedo y anula el enfriamiento por sudor, por eso es ella, y no la temperatura del aire, la que determina el peligro real del calor."
        },
        {
          "q": "¿Qué significa el nivel de estrés por calor?",
          "a": "Es una escala cercana al WBGT que va de ninguno a extremo, pasando por moderado, alto y muy alto, derivada principalmente de la temperatura de bulbo húmedo (o de la sensación térmica cuando no hay bulbo húmedo disponible). Los niveles más altos significan que el cuerpo disipa el calor con menos eficacia, así que el esfuerzo se vuelve arriesgado antes — cada nivel viene con sus consejos de salud."
        },
        {
          "q": "¿De dónde proceden los datos de estrés por calor?",
          "a": "La temperatura aparente y la de bulbo húmedo, la humedad y el UV se calculan a partir de modelos numéricos de predicción a través de Open-Meteo, en todo el mundo, y el nivel de estrés por calor se deriva de ellos. Todo es orientación del modelo actualizada a lo largo del día, no un sustituto de los avisos oficiales de calor."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "La meteorología agrícola va de la zona radicular, no solo del cielo: cómo de cálido y de húmedo está el suelo, y si la lluvia sigue el ritmo de lo que transpira el cultivo. Esta vista lee la temperatura y la humedad del suelo a varias profundidades, la evapotranspiración de referencia (ET0, la demanda hídrica del cultivo) y la precipitación, y luego calcula el balance hídrico a 7 días — todo desde Open-Meteo, en todo el mundo. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "Perfil del suelo",
            "text": "Temperatura y humedad del suelo desde la superficie hasta los 81 cm, para que veas si el lecho de siembra está lo bastante cálido para sembrar y cómo de cargada de agua está la zona radicular."
          },
          {
            "label": "Balance hídrico",
            "text": "ET0 de referencia frente a la lluvia en los próximos 7 días — el balance de lluvia menos demanda que decide si el suelo se está secando y hace falta riego, o si los campos se mantienen mojados."
          },
          {
            "label": "Aplicación y heladas",
            "text": "Una ventana aproximada de aplicación y labores a partir del viento y la lluvia, más una vigilancia de heladas para las noches venideras, para ver de un vistazo la deriva, el lavado y los daños por frío."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Qué me dicen la temperatura y la humedad del suelo por profundidad?",
          "a": "Las capas superficiales reaccionan rápido al sol y a la lluvia, mientras que las capas más profundas (hasta 81 cm) cambian despacio y muestran la reserva real de agua en la zona radicular. La temperatura del suelo a la profundidad de siembra decide si las semillas germinan; la humedad profunda te dice cuánto colchón tiene el cultivo antes de acusar la sequía."
        },
        {
          "q": "¿Cómo se calcula el balance hídrico?",
          "a": "Es la precipitación total menos la evapotranspiración de referencia (ET0 FAO) sumada a lo largo de la previsión de 7 días. La ET0 es la demanda hídrica del cultivo según el modelo meteorológico; cuando la lluvia se queda por debajo, el balance es negativo y el suelo se seca; cuando la lluvia lo supera, el balance es positivo y los campos se recargan."
        },
        {
          "q": "¿Sustituye esto a inspeccionar mis propios campos?",
          "a": "No. Es orientación del modelo de Open-Meteo — suelo, ET0 y lluvia para la celda de la retícula de la ubicación, actualizada a lo largo del día. El tipo de suelo local, la pendiente, el drenaje y el estado del cultivo cambian el panorama real, así que úsalo para planificar y confirma siempre sobre el terreno."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "La previsión de surf lee el modelo marino para un litoral y separa las partes del mar que le importan a un surfista: el mar de fondo limpio y de periodo largo que crea olas surfeables, el cabrilleo del mar de viento local que se sitúa encima y la temperatura del agua que decide tu neopreno. Cada cifra viene en directo del modelo marino de Open-Meteo, en todo el mundo a lo largo de las costas. Tres cosas que comprobar:",
        "groups": [
          {
            "label": "Olas y calidad",
            "text": "Altura significativa y periodo de la ola más una lectura aproximada de la calidad del surf — el mar de fondo de periodo largo y altura moderada puntúa mejor; el agua plana o el cabrilleo corto de viento puntúan bajo."
          },
          {
            "label": "Mar de fondo frente a mar de viento",
            "text": "La altura y el periodo del mar de fondo separados de la ola generada por el viento local, para que distingas de un vistazo el surf limpio del cabrilleo batido por el viento."
          },
          {
            "label": "Dirección y temperatura",
            "text": "Dirección de la ola en una rosa de los vientos y la temperatura de la superficie del mar, más una previsión de oleaje a 5 días para que el mar de fondo entrante sea visible con antelación."
          }
        ]
      },
      "faq": [
        {
          "q": "¿Qué datos de la previsión indican buen surf?",
          "a": "Busca una altura de ola decente combinada con un periodo largo. Un mar de fondo de 1,5 m a 14 segundos es surf limpio y potente; la misma altura a 5 segundos es mar de viento corto y desordenado. El desglose de mar de fondo frente a mar de viento muestra qué parte del mar es mar de fondo organizado."
        },
        {
          "q": "¿Cuál es la diferencia entre mar de fondo y mar de viento?",
          "a": "El mar de fondo es energía de periodo largo que ha viajado desde tormentas lejanas y llega como olas limpias y ordenadas — el buen surf. El mar de viento es el cabrilleo de periodo corto que levanta el viento local por encima. Una mayor proporción de mar de fondo significa olas más limpias y surfeables."
        },
        {
          "q": "¿De dónde proceden los datos de surf?",
          "a": "La altura de ola, el periodo, el mar de fondo, el mar de viento, la dirección y la temperatura de la superficie del mar proceden del modelo marino de Open-Meteo, actualizado a lo largo del día. Cubre litorales y mar abierto, así que los puntos de interior no muestran datos."
        }
      ]
    }
  },
  "it": {
    "mountain": {
      "intro": {
        "lead": "Il meteo in montagna è in realtà una questione di quota: una valle può essere mite mentre in vetta infuria una bufera di neve. Questa vista legge la quota dello zero termico (l'isoterma di 0 °C), un limite delle nevicate modellato, e la temperatura e il vento a ogni fascia di altitudine sopra la località — l'altezza di ogni fascia è presa dall'altezza geopotenziale del modello, quindi è il livello reale e non un'ipotesi di gradiente termico fisso. Tutto da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
        "groups": [
          {
            "label": "Zero termico e limite delle nevicate",
            "text": "L'altezza dello zero termico e la quota alla quale la precipitazione diventa neve — i due numeri che decidono se in alto piove o nevica, e dove si trova oggi il limite delle nevicate."
          },
          {
            "label": "Condizioni per altitudine",
            "text": "Temperatura e vento a ogni fascia, dalla quota stessa della località fino ai livelli d'alta montagna, così puoi leggere le condizioni all'altezza verso cui sei effettivamente diretto."
          },
          {
            "label": "Tendenza nevosa",
            "text": "Una tendenza nevosa e termica a 7 giorni, così le nevicate in arrivo e le ondate di freddo sono visibili a colpo d'occhio."
          }
        ]
      },
      "faq": [
        {
          "q": "Cos'è lo zero termico e perché è importante?",
          "a": "Lo zero termico è la quota dell'isoterma di 0 °C. Sopra di essa le temperature sono sotto lo zero e la precipitazione cade come neve; sotto, come pioggia. In montagna decide il limite delle nevicate, le condizioni valanghive e se un sentiero è ghiacciato — spesso è il singolo dato più utile."
        },
        {
          "q": "Come si ricava la temperatura in quota?",
          "a": "Proviene dai campi ai livelli di pressione del modello meteorologico, e la quota esatta di ogni fascia è l'altezza geopotenziale del modello per quel livello di pressione — l'altitudine reale di quel livello oggi, non un'ipotesi di gradiente termico fisso. Ecco perché le quote delle fasce si spostano leggermente di giorno in giorno."
        },
        {
          "q": "È una previsione per una vetta specifica?",
          "a": "È il profilo altitudinale sopra la località: le condizioni alla quota stessa del luogo più ogni fascia superiore. Per una cima specifica, leggi la fascia più vicina alla sua quota. Tutto è un'indicazione del modello Open-Meteo, aggiornata nel corso della giornata."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Un nowcast pioggia risponde a una domanda molto pratica: mi serve l'ombrello nella prossima ora o nelle prossime due? Questa vista legge la serie di precipitazioni a 15 minuti di Open-Meteo per dirti se sta piovendo proprio ora, all'incirca quando la pioggia dovrebbe iniziare o finire, quanto diventa intensa e la probabilità di pioggia ora per ora dopo di ciò. In tutto il mondo, e ripiega sulla previsione oraria dove il dato ad alta risoluzione non è disponibile. Tre cose da controllare:",
        "groups": [
          {
            "label": "Sta piovendo ora?",
            "text": "Uno stato chiaro per questo momento, con l'intensità attuale — debole, moderata o forte — e l'intensità di precipitazione in mm/h."
          },
          {
            "label": "Tempistica di inizio e fine",
            "text": "La sequenza a 15 minuti mostra quando dovrebbe iniziare la prossima pioggia e quando dovrebbe attenuarsi, con marcatori sulle barre così la tempistica è ovvia a colpo d'occhio."
          },
          {
            "label": "Probabilità oraria di pioggia",
            "text": "Una tendenza della probabilità di pioggia ora per ora che estende il quadro più avanti nella giornata, una volta esaurita la finestra del nowcast a 2 ore."
          }
        ]
      },
      "faq": [
        {
          "q": "Pioverà nella prossima ora?",
          "a": "È esattamente lo scopo di un nowcast. La scheda di stato ti dice se la pioggia sta cadendo proprio ora e, se è asciutto, la sequenza stima tra quanti minuti dovrebbe iniziare la pioggia. Oltre le due ore, usa le barre della probabilità oraria di pioggia."
        },
        {
          "q": "Quanto è accurata la tempistica?",
          "a": "La tempistica a brevissimo termine è di solito accurata entro 10–20 minuti ma può spostarsi, soprattutto con rovesci convettivi e temporali che si formano e si dissolvono rapidamente. Considera gli orari di inizio e fine come la stima più probabile e ricontrolla man mano che il momento si avvicina."
        },
        {
          "q": "Perché a volte mostra una vista oraria invece degli intervalli di 15 minuti?",
          "a": "La serie di precipitazioni a 15 minuti non è pubblicata per ogni modello o regione. Dove manca, la vista ripiega automaticamente sulla previsione oraria delle precipitazioni, così ottieni comunque un nowcast utilizzabile."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Nel volo a vela tutto dipende dall'aria che sale. Questa vista legge l'altezza dello strato limite convettivo — quanto in alto le termiche possono portare un aliante o un parapendio prima che l'ascendenza svanisca — insieme a quanto è instabile l'aria (CAPE e lifted index), alla base dei cumuli che limita la fascia utile e al vento ai livelli a cui si vola effettivamente. Tutto è calcolato in tempo reale da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
        "groups": [
          {
            "label": "Cima e intensità delle termiche",
            "text": "L'altezza dello strato limite è il tetto a cui salgono le termiche; abbinata all'instabilità dà una rapida valutazione da debole a forte di quanto in alto e quanto vigorosa sarà oggi l'ascendenza."
          },
          {
            "label": "Migliore finestra",
            "text": "Le termiche si sviluppano man mano che il suolo si riscalda e si affievoliscono verso sera — la pagina individua la migliore finestra continua della giornata e la sua quota massima, così puoi pianificare quando decollare."
          },
          {
            "label": "Vento in quota",
            "text": "Vento alla superficie e ai livelli 925 e 850 hPa, così puoi valutare la deriva e se la giornata è volabile o troppo ventosa in quota."
          }
        ]
      },
      "faq": [
        {
          "q": "Cosa rende buona una giornata di volo a vela?",
          "a": "Uno strato limite convettivo profondo (cima delle termiche alta) abbinato a sufficiente instabilità perché le termiche siano vigorose, venti moderati che non le disgreghino e una base delle nubi abbastanza alta da offrire una fascia di lavoro utile. Questa vista mostra tutti e quattro gli elementi, così puoi valutare la giornata a colpo d'occhio."
        },
        {
          "q": "Cos'è l'altezza dello strato limite e perché è importante?",
          "a": "È lo spessore d'aria rimescolato dalle termiche ascendenti — in pratica il tetto a cui una termica può portarti prima che l'ascendenza svanisca. Uno strato limite più alto significa salite più alte e più margine di planata tra le termiche, per questo è il numero di riferimento del volo a vela."
        },
        {
          "q": "Da dove provengono i dati per il volo a vela?",
          "a": "L'altezza dello strato limite, CAPE, lifted index e i venti in quota sono calcolati da modelli meteorologici numerici tramite Open-Meteo, in tutto il mondo. È un'indicazione del modello aggiornata nel corso della giornata — verifica sempre le previsioni aeronautiche e del sito di volo ufficiali prima di volare."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Il caldo è pericoloso meno per il numero sul termometro che per ciò che fa al corpo — e questo dipende dall'umidità. Questa vista legge la temperatura percepita e la temperatura di bulbo umido, il valore che decide quanto la sudorazione riesca ancora a raffreddarti, e le fonde in un livello di stress da caldo prossimo al WBGT, da nessuno a estremo. Tutto da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
        "groups": [
          {
            "label": "Percepita vs bulbo umido",
            "text": "La temperatura percepita incorpora umidità, vento e sole; la temperatura di bulbo umido è il limite fisiologico invalicabile — il punto oltre il quale la sudorazione non può più raffreddare il corpo. Insieme dicono come si sente davvero il caldo e quanto è rischioso."
          },
          {
            "label": "Livello ora per ora",
            "text": "Un livello di stress da caldo a codice colore per ogni ora della giornata, così puoi vedere quando passa da moderato ad alto o estremo e concentrare le attività nelle ore più fresche."
          },
          {
            "label": "Tendenza e consigli",
            "text": "Una tendenza a 5 giorni del picco giornaliero di stress da caldo, più consigli per la salute calibrati su ciascun livello — idratazione, ombra e quando restare al chiuso."
          }
        ]
      },
      "faq": [
        {
          "q": "Qual è la differenza tra temperatura percepita e di bulbo umido?",
          "a": "La temperatura percepita è quanto caldo sembra fare una volta considerati umidità, vento e sole — un valore di comfort. La temperatura di bulbo umido è un limite fisico: la temperatura più bassa che il corpo può raggiungere sudando con l'umidità attuale. Un'umidità elevata fa salire il bulbo umido e paralizza il raffreddamento per sudorazione, ecco perché è il bulbo umido, e non la temperatura dell'aria, a determinare il vero pericolo da caldo."
        },
        {
          "q": "Cosa significa il livello di stress da caldo?",
          "a": "È una scala simile al WBGT che va da nessuno a moderato, alto, molto alto ed estremo, derivata principalmente dalla temperatura di bulbo umido (o dalla percepita dove il bulbo umido non è disponibile). Livelli più alti significano che il corpo dissipa il calore meno efficacemente, perciò lo sforzo diventa rischioso prima — a ogni livello corrispondono appositi consigli per la salute."
        },
        {
          "q": "Da dove provengono i dati sullo stress da caldo?",
          "a": "Temperatura percepita e di bulbo umido, umidità e UV sono calcolati da modelli meteorologici numerici tramite Open-Meteo, in tutto il mondo, e il livello di stress da caldo ne viene derivato. Tutto è un'indicazione del modello aggiornata nel corso della giornata, non un sostituto degli avvisi ufficiali di ondata di calore."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Il meteo agricolo riguarda la zona radicale, non solo il cielo: quanto è caldo e quanto è umido il suolo, e se la pioggia tiene il passo con ciò che la coltura traspira. Questa vista legge la temperatura e l'umidità del suolo a diverse profondità, l'evapotraspirazione di riferimento (ET0, il fabbisogno idrico della coltura) e la precipitazione, poi calcola il bilancio idrico a 7 giorni — tutto da Open-Meteo, in tutto il mondo. Tre cose da controllare:",
        "groups": [
          {
            "label": "Profilo del suolo",
            "text": "Temperatura e umidità del suolo dalla superficie fino a 81 cm, così puoi vedere se il letto di semina è abbastanza caldo per seminare e quanta acqua è disponibile nella zona radicale."
          },
          {
            "label": "Bilancio idrico",
            "text": "ET0 di riferimento rispetto alla pioggia nei prossimi 7 giorni — il bilancio pioggia meno fabbisogno che decide se il suolo si sta asciugando e serve irrigazione, oppure se i campi restano bagnati."
          },
          {
            "label": "Trattamenti e gelo",
            "text": "Una finestra approssimativa per trattamenti e lavori in campo basata su vento e pioggia, più un monitoraggio del gelo per le notti a venire, così deriva, dilavamento e danni da freddo sono visibili a colpo d'occhio."
          }
        ]
      },
      "faq": [
        {
          "q": "Cosa mi dicono la temperatura e l'umidità del suolo per profondità?",
          "a": "Gli strati superficiali reagiscono in fretta a sole e pioggia, mentre gli strati più profondi (fino a 81 cm) cambiano lentamente e mostrano la vera riserva idrica nella zona radicale. La temperatura del suolo alla profondità di semina decide se i semi germinano; l'umidità in profondità ti dice quanto margine ha la coltura prima di risentire della siccità."
        },
        {
          "q": "Come si calcola il bilancio idrico?",
          "a": "È la precipitazione totale meno l'evapotraspirazione di riferimento (ET0 FAO) sommata sull'arco della previsione a 7 giorni. L'ET0 è il fabbisogno idrico della coltura dal modello meteorologico; quando la pioggia è inferiore, il bilancio è negativo e il suolo si asciuga, quando la pioggia lo supera il bilancio è positivo e i campi si ricaricano."
        },
        {
          "q": "Sostituisce l'ispezione dei miei campi?",
          "a": "No. È un'indicazione del modello Open-Meteo — suolo, ET0 e pioggia per la cella di griglia della località, aggiornati nel corso della giornata. Il tipo di suolo locale, la pendenza, il drenaggio e lo stadio colturale cambiano il quadro reale, perciò usala per pianificare e conferma sempre sul campo."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "La previsione surf si basa sul modello marino per un tratto di costa e separa le parti del mare che contano per un surfista: il mare lungo pulito di periodo lungo che genera onde cavalcabili, l'increspatura del mare da vento locale che vi si sovrappone e la temperatura dell'acqua che decide la muta. Tutti i valori arrivano in tempo reale dal modello marino di Open-Meteo, per le coste di tutto il mondo. Tre cose da controllare:",
        "groups": [
          {
            "label": "Onde e qualità",
            "text": "Altezza significativa e periodo delle onde più una valutazione approssimativa della qualità del surf — un mare lungo di periodo lungo e altezza moderata è il migliore, l'acqua piatta o la breve increspatura da vento vale poco."
          },
          {
            "label": "Mare lungo vs mare da vento",
            "text": "Altezza e periodo del mare lungo, separati dall'onda generata localmente dal vento, così distingui a colpo d'occhio il surf pulito dall'increspatura battuta dal vento."
          },
          {
            "label": "Direzione e temperatura",
            "text": "Direzione delle onde sulla bussola e temperatura della superficie del mare, più una tendenza delle onde a 5 giorni così il mare lungo in arrivo è visibile in anticipo."
          }
        ]
      },
      "faq": [
        {
          "q": "Quando una previsione surf promette bene?",
          "a": "Cerca un'altezza d'onda discreta abbinata a un periodo lungo. Un mare lungo di 1,5 m a 14 secondi è surf pulito e potente; la stessa altezza a 5 secondi è mare da vento breve e disordinato. La ripartizione tra mare lungo e mare da vento mostra quanta parte del mare è mare lungo organizzato."
        },
        {
          "q": "Qual è la differenza tra mare lungo e mare da vento?",
          "a": "Il mare lungo è energia di periodo lungo che ha viaggiato da tempeste lontane e arriva come onde pulite e ordinate — il surf buono. Il mare da vento è increspatura di periodo breve sollevata dal vento locale, che si sovrappone al mare lungo. Una quota di mare lungo maggiore significa onde più pulite e surfabili."
        },
        {
          "q": "Da dove provengono i dati sul surf?",
          "a": "Altezza delle onde, periodo, mare lungo, mare da vento, direzione e temperatura della superficie del mare provengono dal modello marino Open-Meteo, aggiornato nel corso della giornata. Copre le coste e l'alto mare, perciò le località dell'entroterra non mostrano dati."
        }
      ]
    }
  },
  "pt": {
    "mountain": {
      "intro": {
        "lead": "A meteorologia de montanha é, no fundo, uma questão de altitude: um vale pode estar ameno enquanto o cume enfrenta uma tempestade de neve. Esta vista lê a altitude do nível de congelação (a isotérmica de 0 °C), uma cota de neve modelada e a temperatura e o vento em cada faixa de altitude acima do local — a altura de cada faixa provém da altura geopotencial do modelo, sendo o nível real e não uma estimativa de gradiente térmico fixo. Tudo do Open-Meteo, em todo o mundo. Três coisas a verificar:",
        "groups": [
          {
            "label": "Congelação e cota de neve",
            "text": "A altitude do nível de 0 °C e a altura a que a precipitação passa a cair em forma de neve — os dois números que decidem se, lá em cima, chove ou neva, e onde se situa hoje a cota de neve."
          },
          {
            "label": "Condições por altitude",
            "text": "Temperatura e vento em cada faixa, desde a altitude do próprio local até aos níveis de alta montanha, para que possa ler as condições exatamente à altura para que se dirige."
          },
          {
            "label": "Previsão de queda de neve",
            "text": "Uma previsão de queda de neve e temperatura a 7 dias, para que a neve a caminho e as vagas de frio sejam visíveis num relance."
          }
        ]
      },
      "faq": [
        {
          "q": "O que é o nível de congelação e porque é importante?",
          "a": "O nível de congelação é a altitude da isotérmica de 0 °C. Acima dele, as temperaturas estão abaixo de zero e a precipitação cai em forma de neve; abaixo, é chuva. Na montanha, decide a cota de neve, as condições de avalanche e se um trilho está gelado — pelo que é muitas vezes o número isolado mais útil."
        },
        {
          "q": "Como se determina a temperatura em altitude?",
          "a": "Provém dos campos de níveis de pressão do modelo meteorológico, e a altura exata de cada faixa é a altura geopotencial do modelo para esse nível de pressão — a altitude real desse nível hoje, e não uma suposição de gradiente térmico fixo. É por isso que as alturas das faixas variam ligeiramente de dia para dia."
        },
        {
          "q": "Isto é uma previsão para um cume específico?",
          "a": "É o perfil de altitude acima do local: as condições à altitude do próprio lugar mais cada faixa superior. Para um pico específico, consulte a faixa mais próxima da altura do seu cume. Tudo é orientação de modelo do Open-Meteo, atualizada ao longo do dia."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Uma previsão imediata de chuva responde a uma pergunta muito prática: preciso de guarda-chuva na próxima hora ou duas? Esta vista lê a série de precipitação de 15 minutos do Open-Meteo para lhe dizer se está a chover agora, aproximadamente quando se prevê que a chuva comece ou pare, quão forte fica e a probabilidade de chuva hora a hora depois disso. Em todo o mundo, recorrendo à previsão horária onde os dados de maior granularidade não são publicados. Três coisas a verificar:",
        "groups": [
          {
            "label": "Está a chover agora?",
            "text": "Uma leitura clara do estado neste momento, com a intensidade atual — fraca, moderada ou forte — e a taxa de precipitação em mm/h."
          },
          {
            "label": "Início e fim",
            "text": "A linha de tempo de 15 minutos mostra quando se prevê que a próxima chuva comece e quando deverá abrandar, com marcadores nas barras para que a cronologia seja óbvia num relance."
          },
          {
            "label": "Probabilidade horária de chuva",
            "text": "Uma previsão de probabilidade de chuva hora a hora que estende o quadro pelo resto do dia, assim que a janela de previsão imediata de 2 horas termina."
          }
        ]
      },
      "faq": [
        {
          "q": "Vai chover na próxima hora?",
          "a": "É exatamente para isso que serve uma previsão imediata. O mosaico de estado indica-lhe se está a chover neste momento e, caso esteja seco, a linha de tempo estima quantos minutos faltam até se prever o início da chuva. Para além das duas horas, use as barras de probabilidade horária de chuva."
        },
        {
          "q": "Qual é o rigor da cronologia?",
          "a": "A cronologia de curto prazo costuma ser boa até 10 a 20 minutos, mas pode variar, sobretudo com aguaceiros convectivos e trovoadas que se formam e dissipam depressa. Encare as horas de início e fim como a melhor estimativa e volte a verificar à medida que o momento se aproxima."
        },
        {
          "q": "Porque é que por vezes mostra uma vista horária em vez de intervalos de 15 minutos?",
          "a": "A série de precipitação de 15 minutos não é publicada para todos os modelos ou regiões. Onde falta, a vista recorre de forma limpa à previsão horária de precipitação, para que ainda obtenha uma previsão imediata útil."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "O voo à vela gira todo em torno do ar que sobe. Esta vista lê a altura da camada limite convectiva — até que altura as térmicas conseguem levar um planador ou parapente antes de a sustentação se esgotar — juntamente com a instabilidade do ar (CAPE e o índice de levantamento), a base dos cúmulos que limita a faixa útil e o vento nos níveis em que realmente se voa. Tudo é calculado em direto a partir do Open-Meteo, em todo o mundo. Três coisas a verificar:",
        "groups": [
          {
            "label": "Topo e força das térmicas",
            "text": "A altura da camada limite é o teto a que as térmicas sobem; combinada com a instabilidade, dá uma leitura rápida de fraca a forte de quão alta e vigorosa será hoje a sustentação."
          },
          {
            "label": "Melhor janela",
            "text": "As térmicas formam-se à medida que o solo aquece e desvanecem-se ao fim da tarde — a página seleciona a melhor janela contínua do dia e a sua altura máxima para que possa planear quando descolar."
          },
          {
            "label": "Vento em altitude",
            "text": "Vento à superfície e nos níveis de 925 e 850 hPa, para que possa avaliar a deriva e se o dia é aproveitável ou demasiado ventoso em altitude."
          }
        ]
      },
      "faq": [
        {
          "q": "O que faz um bom dia de voo à vela?",
          "a": "Uma camada limite convectiva profunda (topo das térmicas elevado) combinada com instabilidade suficiente para que as térmicas sejam flutuantes, ventos moderados que não as desfaçam e uma base das nuvens alta o bastante para dar uma faixa de trabalho útil. Esta vista mostra os quatro fatores para que possa avaliar o dia num relance."
        },
        {
          "q": "O que é a altura da camada limite e porque é importante?",
          "a": "É a espessura de ar que está a ser agitada pelas térmicas ascendentes — na prática, o teto a que uma térmica o consegue levar antes de a sustentação se esgotar. Uma camada limite mais alta significa subidas mais altas e mais planeio entre térmicas, razão pela qual é o número de destaque no voo à vela."
        },
        {
          "q": "De onde vêm os dados de voo à vela?",
          "a": "A altura da camada limite, o CAPE, o índice de levantamento e os ventos em altitude são calculados a partir de modelos numéricos de previsão do tempo via Open-Meteo, em todo o mundo. É uma orientação de modelo atualizada ao longo do dia — confirme sempre a previsão aeronáutica oficial e a do local antes de voar."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "O calor é perigoso menos pelo número no termómetro do que pelo que provoca no corpo — e isso depende da humidade. Esta vista lê a temperatura aparente (sensação térmica) e a temperatura do termómetro molhado, o valor que decide até que ponto a transpiração ainda o consegue arrefecer, e funde-as num nível de stress térmico próximo do WBGT, de nenhum a extremo. Tudo do Open-Meteo, em todo o mundo. Três coisas a verificar:",
        "groups": [
          {
            "label": "Sensação térmica vs. termómetro molhado",
            "text": "A temperatura aparente incorpora a humidade, o vento e o sol; a temperatura do termómetro molhado é o limite fisiológico rígido — o ponto a partir do qual a transpiração já não consegue arrefecer o corpo. Juntas, dizem como o calor realmente se sente e quão arriscado é."
          },
          {
            "label": "Nível hora a hora",
            "text": "Um nível de stress térmico codificado por cores para cada hora do dia, para que possa ver quando passa de moderado para elevado ou extremo e organizar a atividade em torno dos períodos mais frescos."
          },
          {
            "label": "Previsão e conselhos",
            "text": "Uma previsão a 5 dias do stress térmico máximo diário, mais conselhos de saúde ajustados a cada nível — hidratação, sombra e quando ficar dentro de casa."
          }
        ]
      },
      "faq": [
        {
          "q": "Qual é a diferença entre a sensação térmica e a temperatura do termómetro molhado?",
          "a": "A temperatura de sensação térmica (aparente) é o quão quente parece depois de incorporadas a humidade, o vento e o sol — um valor de conforto. A temperatura do termómetro molhado é um limite físico: a temperatura mais baixa que o corpo consegue atingir através da transpiração na humidade atual. A humidade elevada faz subir a temperatura do termómetro molhado e inutiliza o arrefecimento por transpiração, razão pela qual é ela, e não a temperatura do ar, que determina o verdadeiro perigo do calor."
        },
        {
          "q": "O que significa o nível de stress térmico?",
          "a": "É uma escala próxima do WBGT que vai de nenhum, passando por moderado, elevado e muito elevado, até extremo, derivada sobretudo da temperatura do termómetro molhado (ou da sensação térmica quando o termómetro molhado não está disponível). Níveis mais altos significam que o corpo liberta calor de forma menos eficaz, pelo que o esforço se torna arriscado mais cedo — cada nível traz conselhos de saúde correspondentes."
        },
        {
          "q": "De onde vêm os dados de stress térmico?",
          "a": "As temperaturas aparente e de termómetro molhado, a humidade e o UV são calculados a partir de modelos numéricos de previsão do tempo via Open-Meteo, em todo o mundo, e o nível de stress térmico é derivado deles. Tudo é orientação de modelo atualizada ao longo do dia, não um substituto dos avisos oficiais de calor."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "A meteorologia agrícola diz respeito à zona radicular, e não apenas ao céu: quão quente e quão húmido está o solo, e se a chuva acompanha o que a cultura transpira. Esta vista lê a temperatura e a humidade do solo a várias profundidades, a evapotranspiração de referência (ET0, a procura de água da cultura) e a precipitação, e depois calcula o balanço hídrico a 7 dias — tudo do Open-Meteo, em todo o mundo. Três coisas a verificar:",
        "groups": [
          {
            "label": "Perfil do solo",
            "text": "Temperatura e humidade do solo desde a superfície até aos 81 cm, para que possa ver se a cama de sementeira está quente o suficiente para semear e quão bem carregada de água está a zona radicular."
          },
          {
            "label": "Balanço hídrico",
            "text": "ET0 de referência versus precipitação ao longo dos próximos 7 dias — o balanço entre a chuva e a procura que decide se o solo está a secar e é necessária rega, ou se os campos se mantêm húmidos."
          },
          {
            "label": "Pulverização e geada",
            "text": "Uma janela aproximada de pulverização e trabalho de campo a partir do vento e da chuva, mais uma vigilância de geada para as noites que se avizinham, para que a deriva, a lavagem pela chuva e os danos por frio sejam visíveis num relance."
          }
        ]
      },
      "faq": [
        {
          "q": "O que me dizem a temperatura e a humidade do solo por profundidade?",
          "a": "As camadas superficiais reagem depressa ao sol e à chuva, enquanto as camadas mais profundas (até aos 81 cm) mudam lentamente e mostram a verdadeira reserva de água na zona radicular. A temperatura do solo à profundidade de sementeira decide se as sementes germinam; a humidade profunda diz-lhe quanta margem a cultura tem antes de sentir a seca."
        },
        {
          "q": "Como é calculado o balanço hídrico?",
          "a": "É a precipitação total menos a evapotranspiração de referência (ET0 FAO), somada ao longo da previsão de 7 dias. A ET0 é a procura de água da cultura a partir do modelo meteorológico; quando a chuva fica aquém dela, o balanço é negativo e o solo seca; quando a chuva a excede, o balanço é positivo e o solo repõe as suas reservas de água."
        },
        {
          "q": "Isto substitui a inspeção dos meus próprios campos?",
          "a": "Não. É uma orientação de modelo do Open-Meteo — solo, ET0 e chuva para a célula da grelha do local, atualizada ao longo do dia. O tipo de solo local, o declive, a drenagem e o estádio da cultura alteram o quadro real, pelo que deve usá-la para planear e confirmar sempre no terreno."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "A previsão de surf lê o modelo marítimo para uma costa e separa as partes do mar que interessam a um surfista: a ondulação limpa de longo período que gera ondas surfáveis, o marulho da vaga de vento local por cima dela e a temperatura da água que determina o fato isotérmico a usar. Todos os valores são obtidos em direto a partir do modelo marítimo do Open-Meteo, em todo o mundo ao longo das costas. Três coisas a verificar:",
        "groups": [
          {
            "label": "Ondas e qualidade",
            "text": "Altura significativa e período das ondas, mais uma leitura aproximada da qualidade do surf — uma ondulação de longo período e altura moderada pontua melhor; água sem ondas ou marulho de vento curto pontua baixo."
          },
          {
            "label": "Ondulação vs. vaga de vento",
            "text": "A altura e o período da ondulação de fundo, separados da vaga gerada localmente pelo vento, para que possa distinguir surf limpo de marulho batido pelo vento num relance."
          },
          {
            "label": "Direção e temperatura",
            "text": "A direção das ondas numa bússola e a temperatura da superfície do mar, mais uma previsão de ondas a 5 dias, para que a ondulação a caminho seja visível com antecedência."
          }
        ]
      },
      "faq": [
        {
          "q": "Como se reconhece uma boa previsão de surf?",
          "a": "Procure uma altura de ondas decente combinada com um período longo. Uma ondulação de 1,5 m a 14 segundos é surf limpo e potente; a mesma altura a 5 segundos é vaga de vento curta e desorganizada. A divisão entre ondulação e vaga de vento mostra que parte do mar é ondulação de fundo organizada."
        },
        {
          "q": "Qual é a diferença entre ondulação e vaga de vento?",
          "a": "A ondulação é energia de longo período que viajou desde tempestades distantes e chega como ondas limpas e ordenadas — o bom surf. A vaga de vento é o marulho de curto período levantado pelo vento local por cima dela. Uma maior parcela de ondulação significa ondas mais limpas e surfáveis."
        },
        {
          "q": "De onde vêm os dados de surf?",
          "a": "A altura das ondas, o período, a ondulação, a vaga de vento, a direção e a temperatura da superfície do mar provêm do modelo marítimo do Open-Meteo, atualizado ao longo do dia. Abrange costas e mar aberto, pelo que os pontos interiores não mostram dados."
        }
      ]
    }
  },
  "nl": {
    "mountain": {
      "intro": {
        "lead": "Bergweer draait eigenlijk om hoogte: een dal kan mild zijn terwijl op de top een sneeuwstorm woedt. Deze weergave toont de hoogte van de nulgradengrens (de 0 °C-isotherm), een gemodelleerde sneeuwgrens, en de temperatuur en wind in elke hoogtelaag boven de locatie – de hoogte van elke laag komt uit de geopotentiële hoogte van het model, dus het is het werkelijke niveau in plaats van een vaste temperatuurgradiënt-schatting. Alles van Open-Meteo, wereldwijd. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Nulgraden- & sneeuwgrens",
            "text": "De hoogte van de 0 °C-grens en de hoogte waarop vallende neerslag in sneeuw overgaat – de twee cijfers die bepalen of het boven regent of sneeuwt, en waar de sneeuwgrens vandaag ligt."
          },
          {
            "label": "Omstandigheden per hoogte",
            "text": "Temperatuur en wind in elke laag, van de eigen hoogte van de locatie tot hoog in het gebergte, zodat je de omstandigheden kunt aflezen op de hoogte waar je daadwerkelijk naartoe gaat."
          },
          {
            "label": "Sneeuwvalverwachting",
            "text": "Een 7-daagse sneeuwval- en temperatuurverwachting, zodat aankomende sneeuw en koudeperiodes in één oogopslag zichtbaar zijn."
          }
        ]
      },
      "faq": [
        {
          "q": "Wat is de nulgradengrens en waarom is die belangrijk?",
          "a": "De nulgradengrens is de hoogte van de 0 °C-isotherm. Daarboven liggen de temperaturen onder het vriespunt en valt neerslag als sneeuw; daaronder regent het. In de bergen bepaalt die de sneeuwgrens, de lawinesituatie en of een pad beijzeld is – vaak het allerbelangrijkste getal."
        },
        {
          "q": "Hoe wordt de temperatuur op hoogte bepaald?",
          "a": "Die komt uit de drukvlakvelden van het weermodel, en de exacte hoogte van elke laag is de geopotentiële hoogte van het model voor dat drukniveau – de werkelijke hoogte van dat niveau vandaag, geen vaste temperatuurgradiënt-aanname. Daarom verschuiven de hoogtes van de lagen van dag tot dag een beetje."
        },
        {
          "q": "Is dit een verwachting voor een specifieke top?",
          "a": "Het is het hoogteprofiel boven de locatie: omstandigheden op de eigen hoogte van de plaats plus elke hogere laag. Lees voor een specifieke top de laag die het dichtst bij de tophoogte ligt. Alles is een modelindicatie van Open-Meteo, gedurende de dag bijgewerkt."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Een regen-nowcast beantwoordt één heel praktische vraag: heb ik de komende één à twee uur een paraplu nodig? Deze weergave gebruikt de 15-minuten-neerslagreeks van Open-Meteo om je te vertellen of het nu regent, ongeveer wanneer regen naar verwachting begint of stopt, hoe zwaar het wordt, en de kans op regen per uur daarna. Wereldwijd, en het valt terug op de uurverwachting waar de fijnmazige gegevens niet worden gepubliceerd. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Regent het nu?",
            "text": "Een duidelijke status voor dit moment, met de huidige intensiteit – licht, matig of zwaar – en de neerslagintensiteit in mm/u."
          },
          {
            "label": "Begin & einde",
            "text": "De 15-minutentijdlijn toont wanneer de volgende regen naar verwachting begint en wanneer die zou moeten afnemen, met markeringen op de balken zodat de timing in één oogopslag duidelijk is."
          },
          {
            "label": "Kans op regen per uur",
            "text": "Een uurlijkse regenkansverwachting die het beeld verder de dag in verlengt zodra de nowcast van 2 uur afloopt."
          }
        ]
      },
      "faq": [
        {
          "q": "Gaat het het komende uur regenen?",
          "a": "Daar is een nowcast precies voor. De statustegel vertelt je of er nu regen valt, en als het droog is, schat de tijdlijn hoeveel minuten tot de verwachte start van de regen. Voorbij twee uur gebruik je de uurbalken met kans op regen."
        },
        {
          "q": "Hoe nauwkeurig is de timing?",
          "a": "Kortetermijntiming is meestal tot op 10–20 minuten nauwkeurig, maar kan verschuiven, vooral bij convectieve buien en onweer die snel ontstaan en weer oplossen. Beschouw de start- en stoptijden als een zo goed mogelijke schatting en controleer opnieuw naarmate het moment nadert."
        },
        {
          "q": "Waarom wordt soms een uurweergave getoond in plaats van stappen van 15 minuten?",
          "a": "De 15-minuten-neerslagreeks wordt niet voor elk model of elke regio gepubliceerd. Waar die ontbreekt, valt de weergave netjes terug op de uurneerslagverwachting, zodat je toch een bruikbare nowcast krijgt."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Bij zweefvliegen draait alles om de opstijgende lucht. Deze weergave toont de hoogte van de convectieve grenslaag – hoe hoog thermiek een zweefvliegtuig of paraglider kan dragen voordat de stijgwind wegvalt – samen met hoe instabiel de lucht is (CAPE en de lifted index), de cumulus-wolkenbasis die de bruikbare hoogte begrenst, en de wind op de niveaus waarop je daadwerkelijk vliegt. Alles wordt live berekend uit Open-Meteo, wereldwijd. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Thermiektop & sterkte",
            "text": "De grenslaaghoogte is het plafond tot waar thermiek klimt; samen met de instabiliteit geeft die een snelle inschatting van zwak tot sterk over hoe hoog en hoe krachtig de stijgwind vandaag wordt."
          },
          {
            "label": "Beste periode",
            "text": "Thermiek ontwikkelt zich naarmate de grond opwarmt en neemt tegen de avond af – de pagina kiest de beste aaneengesloten periode van de dag en de piekhoogte daarin, zodat je kunt plannen wanneer je start."
          },
          {
            "label": "Hoogtewind",
            "text": "Wind aan de grond en op de niveaus 925 en 850 hPa, zodat je de afdrift kunt inschatten en of de dag werkbaar of op hoogte te winderig is."
          }
        ]
      },
      "faq": [
        {
          "q": "Wat maakt een goede zweefvliegdag?",
          "a": "Een diepe convectieve grenslaag (hoge thermiektop) samen met voldoende instabiliteit zodat de thermiek stijgkrachtig is, matige wind zodat ze niet uit elkaar wordt gescheurd, en een wolkenbasis die hoog genoeg is voor een bruikbare werkhoogte. Deze weergave toont alle vier, zodat je de dag in één oogopslag kunt beoordelen."
        },
        {
          "q": "Wat is de grenslaaghoogte en waarom is die belangrijk?",
          "a": "Het is de dikte van de lucht die door opstijgende thermiek wordt omgewoeld – in de praktijk het plafond waar een thermiekbel je tot kan dragen voordat de stijgwind wegvalt. Een hogere grenslaag betekent hogere klimmen en meer glijruimte tussen thermiekbellen, en daarom is het het kerngetal voor zweefvliegen."
        },
        {
          "q": "Waar komen de zweefvlieggegevens vandaan?",
          "a": "De grenslaaghoogte, CAPE, lifted index en hoogtewind worden berekend uit numerieke weermodellen via Open-Meteo, wereldwijd. Het is een modelindicatie die gedurende de dag wordt bijgewerkt – controleer altijd de officiële luchtvaart- en locatieverwachting voordat je vliegt."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Hitte is niet zozeer gevaarlijk door het getal op de thermometer als wel door wat ze met het lichaam doet – en dat hangt af van de luchtvochtigheid. Deze weergave gebruikt de gevoelstemperatuur en de natteboltemperatuur, het cijfer dat bepaalt hoe goed transpireren je nog kan koelen, en combineert ze tot een hittestressniveau van geen tot extreem dat de WBGT benadert. Alles van Open-Meteo, wereldwijd. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Gevoels- vs. natteboltemperatuur",
            "text": "De gevoelstemperatuur verrekent luchtvochtigheid, wind en zon; de natteboltemperatuur is de harde fysiologische grens – het punt waarboven transpireren het lichaam niet meer kan koelen. Samen zeggen ze hoe de hitte werkelijk aanvoelt en hoe riskant die is."
          },
          {
            "label": "Niveau per uur",
            "text": "Een kleurgecodeerd hittestressniveau voor elk uur van de dag, zodat je kunt zien wanneer het van matig naar hoog of extreem gaat en activiteiten rond de koelere uren kunt plannen."
          },
          {
            "label": "Verwachting & advies",
            "text": "Een 5-daagse verwachting van de dagelijkse piekhittestress plus gezondheidsadvies afgestemd op elk niveau – hydratatie, schaduw en wanneer je binnen moet blijven."
          }
        ]
      },
      "faq": [
        {
          "q": "Wat is het verschil tussen gevoels- en natteboltemperatuur?",
          "a": "De gevoelstemperatuur is hoe heet het lijkt zodra luchtvochtigheid, wind en zon zijn meegerekend – een comfortwaarde. De natteboltemperatuur is een fysieke grens: de laagste temperatuur die het lichaam kan bereiken door te transpireren bij de huidige luchtvochtigheid. Hoge luchtvochtigheid drijft de nattebol omhoog en verlamt de zweetkoeling – daarom bepaalt die, niet de luchttemperatuur, het werkelijke hittegevaar."
        },
        {
          "q": "Wat betekent het hittestressniveau?",
          "a": "Het is een schaal die de WBGT benadert, van geen via matig, hoog en zeer hoog tot extreem, hoofdzakelijk afgeleid van de natteboltemperatuur (of de gevoelstemperatuur waar de nattebol niet beschikbaar is). Hogere niveaus betekenen dat het lichaam warmte minder effectief afgeeft, dus inspanning wordt eerder riskant – bij elk niveau hoort passend gezondheidsadvies."
        },
        {
          "q": "Waar komen de hittestressgegevens vandaan?",
          "a": "Gevoels- en natteboltemperatuur, luchtvochtigheid en UV worden berekend uit numerieke weermodellen via Open-Meteo, wereldwijd, en het hittestressniveau wordt daaruit afgeleid. Alles is een modelindicatie die gedurende de dag wordt bijgewerkt, geen vervanging voor officiële hittewaarschuwingen."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Landbouwweer draait om de wortelzone, niet alleen om de lucht: hoe warm en hoe nat de bodem is, en of de regen bijhoudt wat het gewas verdampt. Deze weergave toont bodemtemperatuur en -vocht op meerdere dieptes, de referentieverdamping (ET0, de gewaswatervraag) en de neerslag, en berekent daaruit de 7-daagse waterbalans – alles van Open-Meteo, wereldwijd. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Bodemprofiel",
            "text": "Bodemtemperatuur en -vocht van het oppervlak tot 81 cm diep, zodat je kunt zien of het zaaibed warm genoeg is om te zaaien en hoe goed de wortelzone van water is voorzien."
          },
          {
            "label": "Waterbalans",
            "text": "Referentie-ET0 versus regenval over de komende 7 dagen – de balans van regen minus vraag die bepaalt of de bodem uitdroogt en irrigatie nodig is, of dat de velden nat blijven."
          },
          {
            "label": "Spuiten & vorst",
            "text": "Een globaal spuit- en veldwerkvenster op basis van wind en regen, plus vorstbewaking voor de komende nachten, zodat afdrift, afspoeling en koudeschade in één oogopslag zichtbaar zijn."
          }
        ]
      },
      "faq": [
        {
          "q": "Wat vertellen bodemtemperatuur en -vocht per diepte mij?",
          "a": "Oppervlaktelagen reageren snel op zon en regen, terwijl diepere lagen (tot 81 cm) langzaam veranderen en de werkelijke waterreserve in de wortelzone tonen. De bodemtemperatuur op zaaidiepte bepaalt of zaden kiemen; het diepe vocht vertelt je hoeveel buffer het gewas heeft voordat het last krijgt van droogte."
        },
        {
          "q": "Hoe wordt de waterbalans berekend?",
          "a": "Het is de totale neerslag minus de referentieverdamping (ET0 FAO), gesommeerd over de 7-daagse verwachting. ET0 is de gewaswatervraag uit het weermodel; blijft de regen daarachter, dan is de balans negatief en droogt de bodem uit; overtreft de regen die, dan is de balans positief en laden de velden zich op."
        },
        {
          "q": "Vervangt dit het inspecteren van mijn eigen velden?",
          "a": "Nee. Het is een modelindicatie van Open-Meteo – bodem, ET0 en regen voor de rastercel van de locatie, gedurende de dag bijgewerkt. Lokaal bodemtype, hellingsgraad, drainage en gewasstadium veranderen het werkelijke beeld, dus gebruik het om te plannen en bevestig altijd ter plaatse."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "De surfverwachting gebruikt het zeemodel voor een kustlijn en scheidt de delen van de zee die er voor een surfer toe doen: de zuivere langperiodige deining die berijdbare golven maakt, de onrustige lokale windgolven die erbovenop liggen, en de watertemperatuur die je wetsuit bepaalt. Elk cijfer komt live uit het zeemodel van Open-Meteo, wereldwijd langs de kusten. Drie punten om op te letten:",
        "groups": [
          {
            "label": "Golven & kwaliteit",
            "text": "Significante golfhoogte en -periode plus een grove inschatting van de surfkwaliteit – langperiodige deining van gemiddelde hoogte scoort het best, vlak water of korte, onrustige windgolven scoren laag."
          },
          {
            "label": "Deining vs. windgolf",
            "text": "De hoogte en periode van de grondzee, gescheiden van de lokaal door de wind opgewekte golf, zodat je zuivere surf in één oogopslag van onrustige windgolven kunt onderscheiden."
          },
          {
            "label": "Richting & temperatuur",
            "text": "Golfrichting op een kompas en de zeewatertemperatuur, plus een 5-daagse golfverwachting zodat de aankomende deining vooraf zichtbaar is."
          }
        ]
      },
      "faq": [
        {
          "q": "Wat maakt een goede surfverwachting?",
          "a": "Let op een behoorlijke golfhoogte in combinatie met een lange periode. Een deining van 1,5 m bij 14 seconden is zuivere, krachtige surf; dezelfde hoogte bij 5 seconden is korte, rommelige windgolf. De uitsplitsing van deining versus windgolf toont hoeveel van de zee geordende grondzee is."
        },
        {
          "q": "Wat is het verschil tussen deining en windgolf?",
          "a": "Deining is langperiodige energie die van verre stormen heeft gereisd en aankomt als zuivere, geordende golven – de goede surf. Windgolf is kortperiodige, onrustige golfslag die de lokale wind erbovenop opwekt. Een groter deiningsaandeel betekent zuiverdere, beter surfbare golven."
        },
        {
          "q": "Waar komen de surfgegevens vandaan?",
          "a": "Golfhoogte, periode, deining, windgolf, richting en zeewatertemperatuur komen uit het zeemodel van Open-Meteo, gedurende de dag bijgewerkt. Het dekt kustlijnen en de open oceaan, dus voor punten in het binnenland zijn er geen gegevens."
        }
      ]
    }
  },
  "pl": {
    "mountain": {
      "intro": {
        "lead": "Pogoda górska to tak naprawdę kwestia wysokości: w dolinie może być łagodnie, podczas gdy na szczycie szaleje zamieć. Ten widok odczytuje wysokość poziomu zera (izoterma 0 °C), modelowaną granicę śniegu oraz temperaturę i wiatr w każdym piętrze wysokościowym nad danym miejscem – wysokość każdego piętra pochodzi z geopotencjału modelu, więc jest to rzeczywisty poziom, a nie stałe założenie gradientu temperatury. Wszystko z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Poziom zera i granica śniegu",
            "text": "Wysokość poziomu 0 °C oraz wysokość, na której opad przechodzi w śnieg – dwie liczby decydujące o tym, czy wysoko pada deszcz, czy śnieg, i gdzie dziś leży granica śniegu."
          },
          {
            "label": "Warunki według wysokości",
            "text": "Temperatura i wiatr w każdym piętrze, od wysokości samego miejsca aż po poziomy wysokogórskie, dzięki czemu odczytasz warunki na wysokości, na którą faktycznie się wybierasz."
          },
          {
            "label": "Prognoza opadów śniegu",
            "text": "7-dniowa prognoza opadów śniegu i temperatury, tak by nadchodzący śnieg i fale chłodu były widoczne na pierwszy rzut oka."
          }
        ]
      },
      "faq": [
        {
          "q": "Czym jest poziom zera i dlaczego ma znaczenie?",
          "a": "Poziom zera to wysokość izotermy 0 °C. Powyżej niej temperatura jest ujemna, a opad pada jako śnieg; poniżej – jako deszcz. W górach decyduje o granicy śniegu, warunkach lawinowych i o tym, czy szlak jest oblodzony – dlatego często jest to najbardziej przydatna pojedyncza liczba."
        },
        {
          "q": "Jak obliczana jest temperatura na wysokości?",
          "a": "Pochodzi z pól modelu pogodowego na poziomach ciśnienia, a dokładna wysokość każdego piętra to geopotencjał modelu dla danego poziomu ciśnienia – rzeczywista wysokość tego poziomu dziś, a nie stałe założenie gradientu temperatury. Dlatego wysokości pięter nieco zmieniają się z dnia na dzień."
        },
        {
          "q": "Czy to prognoza dla konkretnego szczytu?",
          "a": "To profil wysokościowy nad danym miejscem: warunki na wysokości samego miejsca oraz w każdym wyższym piętrze. Dla konkretnego szczytu odczytaj piętro najbliższe jego wysokości. Wszystko jest wskazaniem modelu Open-Meteo, aktualizowanym w ciągu dnia."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Prognoza opadów odpowiada na jedno bardzo praktyczne pytanie: czy w ciągu najbliższej godziny lub dwóch będę potrzebować parasola? Ten widok odczytuje 15-minutową serię opadów Open-Meteo, by powiedzieć, czy pada w tej chwili, mniej więcej kiedy spodziewany jest początek lub koniec deszczu, jak silny się robi oraz jaka jest godzinowa szansa na deszcz później. Na całym świecie, a tam, gdzie drobnoziarniste dane nie są publikowane, przechodzi na prognozę godzinową. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Czy pada teraz?",
            "text": "Jasny odczyt statusu na tę chwilę, z aktualnym natężeniem – słabe, umiarkowane lub silne – oraz natężeniem opadu w mm/h."
          },
          {
            "label": "Czas początku i końca",
            "text": "15-minutowa oś czasu pokazuje, kiedy spodziewany jest początek następnego deszczu i kiedy powinien zelżeć, ze znacznikami na słupkach, by czas był oczywisty na pierwszy rzut oka."
          },
          {
            "label": "Godzinowa szansa na deszcz",
            "text": "Godzinowa prognoza prawdopodobieństwa deszczu, która rozszerza obraz na dalszą część dnia, gdy 2-godzinne okno prognozy się wyczerpie."
          }
        ]
      },
      "faq": [
        {
          "q": "Czy w ciągu najbliższej godziny będzie padać?",
          "a": "Właśnie do tego służy prognoza opadów. Kafelek statusu mówi, czy pada w tej chwili, a jeśli jest sucho, oś czasu szacuje, za ile minut spodziewany jest początek deszczu. Powyżej dwóch godzin skorzystaj z godzinowych słupków szansy na deszcz."
        },
        {
          "q": "Jak dokładny jest czas?",
          "a": "Krótkoterminowy czas jest zwykle trafny z dokładnością do 10–20 minut, ale może się przesunąć, zwłaszcza przy konwekcyjnych przelotnych opadach i burzach, które szybko się tworzą i zanikają. Traktuj czas początku i końca jako najlepsze oszacowanie i sprawdzaj ponownie w miarę zbliżania się chwili."
        },
        {
          "q": "Dlaczego czasem pokazuje widok godzinowy zamiast kroków 15-minutowych?",
          "a": "15-minutowa seria opadów nie jest publikowana dla każdego modelu ani regionu. Tam, gdzie jej brakuje, widok płynnie przechodzi do godzinowej prognozy opadów, więc nadal otrzymujesz użyteczną prognozę."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Szybownictwo to sztuka wykorzystania wznoszącego się powietrza. Ten widok odczytuje wysokość konwekcyjnej warstwy granicznej – jak wysoko kominy mogą wynieść szybowiec lub paralotnię, zanim wznoszenie zaniknie – wraz z niestabilnością powietrza (CAPE i wskaźnik podniesienia), podstawą chmur cumulus, która ogranicza użyteczne pasmo, oraz wiatrem na poziomach, na których faktycznie latasz. Wszystko obliczane na żywo z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Pułap i siła kominów",
            "text": "Wysokość warstwy granicznej to pułap, do którego wznoszą się kominy; w połączeniu z niestabilnością daje szybki odczyt od słabej do silnej termiki – jak wysoko i jak mocno będzie dziś nosić."
          },
          {
            "label": "Najlepsze okno",
            "text": "Kominy budują się wraz z nagrzewaniem gruntu i słabną ku wieczorowi – strona wybiera najlepsze ciągłe okno dnia i jego szczytową wysokość, byś mógł zaplanować, kiedy wystartować."
          },
          {
            "label": "Wiatr na wysokości",
            "text": "Wiatr przy powierzchni oraz na poziomach 925 i 850 hPa, byś mógł ocenić znoszenie i czy dzień jest do latania, czy rozwiany na wysokości."
          }
        ]
      },
      "faq": [
        {
          "q": "Co składa się na dobry dzień szybowcowy?",
          "a": "Głęboka konwekcyjna warstwa graniczna (wysoki pułap kominów) w połączeniu z wystarczającą niestabilnością, by kominy były wyporne, umiarkowanym wiatrem, by nie były rozrywane, oraz podstawą chmur na tyle wysoką, by dać użyteczne pasmo robocze. Ten widok pokazuje wszystkie cztery elementy, byś mógł ocenić dzień na pierwszy rzut oka."
        },
        {
          "q": "Czym jest wysokość warstwy granicznej i dlaczego ma znaczenie?",
          "a": "To grubość powietrza mieszanego przez wznoszące się kominy – w praktyce pułap, do którego komin może cię wynieść, zanim wznoszenie zaniknie. Wyższa warstwa graniczna oznacza wyższe wznoszenia i więcej przeskoku między kominami, dlatego jest to najważniejsza liczba w szybownictwie."
        },
        {
          "q": "Skąd pochodzą dane szybowcowe?",
          "a": "Wysokość warstwy granicznej, CAPE, wskaźnik podniesienia i wiatr na wysokości są obliczane na podstawie numerycznych modeli pogody przez Open-Meteo, na całym świecie. To wskazanie modelu aktualizowane w ciągu dnia – zawsze przed lotem sprawdzaj oficjalną prognozę lotniczą i prognozę dla danego miejsca."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Upał jest niebezpieczny nie tyle z powodu liczby na termometrze, ile z powodu tego, co robi z organizmem – a to zależy od wilgotności. Ten widok odczytuje temperaturę odczuwalną i temperaturę termometru mokrego, wartość decydującą o tym, jak dobrze pocenie wciąż może cię schłodzić, i łączy je w poziom stresu cieplnego zbliżony do WBGT, od braku po ekstremalny. Wszystko z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Odczuwalna a termometr mokry",
            "text": "Temperatura odczuwalna łączy wilgotność, wiatr i słońce; temperatura termometru mokrego to twarda granica fizjologiczna – punkt, po przekroczeniu którego pocenie nie jest już w stanie schłodzić organizmu. Razem mówią, jak upał faktycznie się odczuwa i jak jest ryzykowny."
          },
          {
            "label": "Poziom godzina po godzinie",
            "text": "Kolorowo oznaczony poziom stresu cieplnego dla każdej godziny dnia, byś widział, kiedy przechodzi z umiarkowanego w wysoki lub ekstremalny, i mógł zaplanować aktywność wokół chłodniejszych okien."
          },
          {
            "label": "Prognoza i porady",
            "text": "5-dniowa prognoza dziennego szczytu stresu cieplnego wraz z poradami zdrowotnymi dostosowanymi do każdego poziomu – nawodnienie, cień i kiedy pozostać w pomieszczeniu."
          }
        ]
      },
      "faq": [
        {
          "q": "Jaka jest różnica między temperaturą odczuwalną a termometru mokrego?",
          "a": "Temperatura odczuwalna to to, jak gorąco się wydaje po uwzględnieniu wilgotności, wiatru i słońca – wartość komfortu. Temperatura termometru mokrego to granica fizyczna: najniższa temperatura, jaką organizm może osiągnąć przez pocenie przy obecnej wilgotności. Wysoka wilgotność podnosi termometr mokry i paraliżuje chłodzenie przez pot, dlatego to ona, a nie temperatura powietrza, decyduje o realnym zagrożeniu upałem."
        },
        {
          "q": "Co oznacza poziom stresu cieplnego?",
          "a": "To skala zbliżona do WBGT, od braku przez umiarkowany, wysoki i bardzo wysoki aż po ekstremalny, wyprowadzona głównie z temperatury termometru mokrego (lub odczuwalnej tam, gdzie termometr mokry jest niedostępny). Wyższe poziomy oznaczają, że organizm mniej skutecznie oddaje ciepło, więc wysiłek szybciej staje się ryzykowny – każdy poziom ma dopasowaną poradę zdrowotną."
        },
        {
          "q": "Skąd pochodzą dane o stresie cieplnym?",
          "a": "Temperatura odczuwalna i termometru mokrego, wilgotność oraz UV są obliczane na podstawie numerycznych modeli pogody przez Open-Meteo, na całym świecie, a poziom stresu cieplnego jest z nich wyprowadzany. Wszystko jest wskazaniem modelu aktualizowanym w ciągu dnia, a nie zamiennikiem oficjalnych ostrzeżeń przed upałem."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Pogoda dla rolnictwa dotyczy strefy korzeniowej, nie tylko nieba: jak ciepła i jak wilgotna jest gleba oraz czy opad nadąża za tym, co uprawa transpiruje. Ten widok odczytuje temperaturę i wilgotność gleby na kilku głębokościach, referencyjną ewapotranspirację (ET0, zapotrzebowanie wodne upraw) i opad, a następnie wylicza 7-dniowy bilans wodny – wszystko z Open-Meteo, na całym świecie. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Profil gleby",
            "text": "Temperatura i wilgotność gleby od powierzchni w dół do 81 cm, byś widział, czy łoże siewne jest wystarczająco ciepłe do siewu i jak dobrze strefa korzeniowa jest naładowana wodą."
          },
          {
            "label": "Bilans wodny",
            "text": "Referencyjne ET0 wobec opadu w ciągu najbliższych 7 dni – bilans opad minus zapotrzebowanie, który decyduje, czy gleba wysycha i potrzebne jest nawadnianie, czy pola pozostają mokre."
          },
          {
            "label": "Oprysk i przymrozki",
            "text": "Przybliżone okno na oprysk i prace polowe na podstawie wiatru i opadu, wraz z monitoringiem przymrozków na nadchodzące noce, tak by znoszenie, spłukiwanie i szkody mrozowe były widoczne na pierwszy rzut oka."
          }
        ]
      },
      "faq": [
        {
          "q": "Co mówi mi temperatura i wilgotność gleby według głębokości?",
          "a": "Warstwy powierzchniowe szybko reagują na słońce i deszcz, podczas gdy głębsze warstwy (w dół do 81 cm) zmieniają się wolno i pokazują rzeczywistą rezerwę wody w strefie korzeniowej. Temperatura gleby na głębokości siewu decyduje, czy nasiona wykiełkują; głęboka wilgotność mówi, jaki bufor ma uprawa, zanim odczuje suszę."
        },
        {
          "q": "Jak obliczany jest bilans wodny?",
          "a": "To całkowity opad minus referencyjna ewapotranspiracja (ET0 FAO) zsumowane w 7-dniowej prognozie. ET0 to zapotrzebowanie wodne upraw z modelu pogodowego; gdy opad go nie pokrywa, bilans jest ujemny i gleba wysycha, gdy opad go przewyższa, bilans jest dodatni i pola się doładowują."
        },
        {
          "q": "Czy to zastępuje lustrację własnych pól?",
          "a": "Nie. To wskazanie modelu Open-Meteo – gleba, ET0 i opad dla komórki siatki danego miejsca, aktualizowane w ciągu dnia. Lokalny rodzaj gleby, nachylenie, drenaż i faza rozwoju uprawy zmieniają rzeczywisty obraz, więc używaj tego do planowania i zawsze potwierdzaj w terenie."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Prognoza surfingowa odczytuje model morski dla linii brzegowej i rozdziela te części morza, które mają znaczenie dla surfera: czystą długookresową martwą falę tworzącą fale do jazdy, lokalną chlupotaninę fali wiatrowej na jej wierzchu oraz temperaturę wody, która decyduje o twojej piance. Każda wartość jest na żywo z morskiego modelu Open-Meteo, na całym świecie wzdłuż wybrzeży. Trzy rzeczy do sprawdzenia:",
        "groups": [
          {
            "label": "Fale i jakość",
            "text": "Znacząca wysokość i okres fali oraz zgrubny odczyt jakości surfingu – długookresowa martwa fala o umiarkowanej wysokości wypada najlepiej, płaska woda lub krótka chlupotanina wiatrowa wypada nisko."
          },
          {
            "label": "Martwa fala a fala wiatrowa",
            "text": "Wysokość i okres martwej fali oddzielone od lokalnie napędzanej wiatrem fali, byś na pierwszy rzut oka odróżnił czysty surfing od rozwianej chlupotaniny."
          },
          {
            "label": "Kierunek i temperatura",
            "text": "Kierunek fali na kompasie i temperatura powierzchni morza, wraz z 5-dniową prognozą falowania, tak by nadchodząca martwa fala była widoczna z wyprzedzeniem."
          }
        ]
      },
      "faq": [
        {
          "q": "Co świadczy o dobrej prognozie surfingowej?",
          "a": "Szukaj przyzwoitej wysokości fali w połączeniu z długim okresem. Martwa fala 1,5 m przy 14 sekundach to czysty, potężny surfing; ta sama wysokość przy 5 sekundach to krótka, nieuporządkowana fala wiatrowa. Podział na martwą falę i falę wiatrową pokazuje, jaka część morza to uporządkowana martwa fala."
        },
        {
          "q": "Jaka jest różnica między martwą falą a falą wiatrową?",
          "a": "Martwa fala to długookresowa energia, która przywędrowała z odległych sztormów i dociera jako czyste, uporządkowane fale – dobry surfing. Fala wiatrowa to krótkookresowe, nieuporządkowane falowanie wzbudzone przez lokalny wiatr, nakładające się na nią. Większy udział martwej fali oznacza czystsze, bardziej surfingowe fale."
        },
        {
          "q": "Skąd pochodzą dane surfingowe?",
          "a": "Wysokość fali, okres, martwa fala, fala wiatrowa, kierunek i temperatura powierzchni morza pochodzą z morskiego modelu Open-Meteo, aktualizowanego w ciągu dnia. Obejmuje wybrzeża i otwarty ocean, więc punkty w głębi lądu nie pokazują danych."
        }
      ]
    }
  },
  "ru": {
    "mountain": {
      "intro": {
        "lead": "Горная погода — это прежде всего про высоту: в долине может быть мягко, а на вершине бушует метель. Этот раздел показывает высоту нулевой изотермы (изотерма 0 °C), модельную снеговую линию, а также температуру и ветер на каждом высотном ярусе над точкой — высота каждого яруса берётся из геопотенциальной высоты модели, поэтому это реальный уровень, а не фиксированное допущение о вертикальном градиенте. Всё из Open-Meteo, по всему миру. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Нулевая изотерма и снеговая линия",
            "text": "Высота уровня 0 °C и высота, на которой выпадающие осадки переходят в снег — два числа, решающие, будет ли наверху дождь или снег, и где сегодня проходит снеговая линия."
          },
          {
            "label": "Условия по высоте",
            "text": "Температура и ветер на каждом ярусе от собственной высоты точки до высокогорных уровней, чтобы вы могли прочитать условия на той высоте, куда действительно направляетесь."
          },
          {
            "label": "Прогноз снегопадов",
            "text": "7-дневный прогноз снегопадов и температуры, чтобы приближающийся снег и похолодания были видны с одного взгляда."
          }
        ]
      },
      "faq": [
        {
          "q": "Что такое нулевая изотерма и почему она важна?",
          "a": "Нулевая изотерма — это высота изотермы 0 °C. Выше неё температура ниже нуля, и выпадающие осадки — это снег; ниже — дождь. В горах она определяет снеговую линию, лавинную обстановку и то, обледенела ли тропа, — поэтому это часто самый полезный показатель."
        },
        {
          "q": "Как определяется температура на высоте?",
          "a": "Она берётся из полей погодной модели на изобарических поверхностях, а точная высота каждого яруса — это геопотенциальная высота модели для данного уровня давления, реальная высота этого уровня сегодня, а не фиксированное допущение о вертикальном градиенте. Поэтому высоты ярусов немного смещаются день ото дня."
        },
        {
          "q": "Это прогноз для конкретной вершины?",
          "a": "Это высотный профиль над точкой: условия на собственной высоте места плюс каждый вышележащий ярус. Для конкретного пика смотрите ярус, ближайший к его высоте. Всё — это ориентир модели от Open-Meteo, обновляемый в течение дня."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Наукастинг дождя отвечает на один очень практичный вопрос: нужен ли мне зонт в ближайший час-два? Этот раздел использует 15-минутный ряд осадков Open-Meteo, чтобы сказать вам, идёт ли дождь прямо сейчас, примерно когда он начнётся или закончится, насколько сильным станет и какова почасовая вероятность дождя после этого. По всему миру, с переходом на почасовой прогноз там, где детальные данные не публикуются. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Идёт ли дождь сейчас?",
            "text": "Чёткий статус на данный момент с текущей интенсивностью — слабый, умеренный или сильный — и интенсивностью осадков в мм/ч."
          },
          {
            "label": "Время начала и окончания",
            "text": "15-минутная шкала показывает, когда ожидается начало следующего дождя и когда он должен ослабнуть, с метками на столбиках, чтобы сроки были очевидны с одного взгляда."
          },
          {
            "label": "Почасовая вероятность дождя",
            "text": "Почасовой прогноз вероятности дождя, продлевающий картину дальше в течение дня после того, как 2-часовое окно наукастинга исчерпается."
          }
        ]
      },
      "faq": [
        {
          "q": "Пойдёт ли дождь в ближайший час?",
          "a": "Именно для этого и существует наукастинг. Блок статуса сообщает, идёт ли дождь прямо сейчас, а если сухо — шкала оценивает, через сколько минут ожидается начало дождя. За пределами двух часов используйте столбики почасовой вероятности дождя."
        },
        {
          "q": "Насколько точны сроки?",
          "a": "Краткосрочные сроки обычно хороши в пределах 10–20 минут, но могут сдвигаться, особенно при конвективных ливнях и грозах, которые быстро формируются и рассеиваются. Считайте время начала и окончания наилучшей оценкой и перепроверяйте по мере приближения момента."
        },
        {
          "q": "Почему иногда показывается почасовой прогноз вместо 15-минутного шага?",
          "a": "15-минутный ряд осадков публикуется не для каждой модели или региона. Там, где он отсутствует, раздел автоматически переходит на почасовой прогноз осадков, чтобы вы всё равно получили пригодный наукастинг."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "В парении всё решает восходящий воздух. Этот раздел показывает высоту конвективного пограничного слоя — как высоко термики могут поднять планер или параплан, прежде чем подъём иссякнет, — вместе с тем, насколько неустойчив воздух (CAPE и индекс подъёма), основание кучевых облаков, ограничивающее полезную полосу, и ветер на уровнях, на которых вы фактически летаете. Всё рассчитывается в реальном времени по данным Open-Meteo, по всему миру. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Верх и сила термиков",
            "text": "Высота пограничного слоя — это потолок, до которого поднимаются термики; вместе с неустойчивостью она даёт быструю оценку (от слабой до сильной) того, насколько высоко и мощно будут работать термики сегодня."
          },
          {
            "label": "Лучшее окно",
            "text": "Термики нарастают по мере прогрева земли и затухают к вечеру — страница выделяет лучшее непрерывное окно дня и его пиковую высоту, чтобы вы могли спланировать, когда стартовать."
          },
          {
            "label": "Ветер на высоте",
            "text": "Ветер у поверхности и на уровнях 925 и 850 гПа, чтобы вы могли оценить снос и то, рабочий ли день или на высоте всё раздуло."
          }
        ]
      },
      "faq": [
        {
          "q": "Что делает день хорошим для парения?",
          "a": "Глубокий конвективный пограничный слой (высокий верх термиков) в паре с достаточной неустойчивостью, чтобы термики были мощными, умеренный ветер, чтобы их не рвало, и достаточно высокое основание облаков, чтобы дать полезную рабочую полосу. Этот раздел показывает все четыре, чтобы вы могли оценить день с одного взгляда."
        },
        {
          "q": "Что такое высота пограничного слоя и почему она важна?",
          "a": "Это толща воздуха, перемешиваемая восходящими термиками — на практике потолок, до которого термик может вас поднять, прежде чем подъём иссякнет. Более высокий пограничный слой означает более высокий набор и больше запаса высоты для перехода между термиками, поэтому это ключевое число для парения."
        },
        {
          "q": "Откуда берутся данные для парения?",
          "a": "Высота пограничного слоя, CAPE, индекс подъёма и ветер на высоте рассчитываются по численным моделям погоды через Open-Meteo, по всему миру. Это ориентир модели, обновляемый в течение дня — всегда сверяйтесь с официальным авиационным и местным прогнозом перед полётом."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Жара опасна не столько числом на термометре, сколько тем, что она делает с телом, — а это зависит от влажности. Этот раздел показывает ощущаемую температуру и температуру влажного термометра — показатель, решающий, насколько хорошо потоотделение ещё может вас охладить, — и объединяет их в уровень тепловой нагрузки, близкий к WBGT, от «отсутствует» до «экстремальная». Всё из Open-Meteo, по всему миру. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Ощущаемая температура против влажного термометра",
            "text": "Ощущаемая температура учитывает влажность, ветер и солнце; температура влажного термометра — это жёсткий физиологический предел, точка, за которой потоотделение уже не может охладить тело. Вместе они говорят, как жара действительно ощущается и насколько она рискованна."
          },
          {
            "label": "Почасовой уровень",
            "text": "Уровень тепловой нагрузки с цветовой маркировкой для каждого часа дня, чтобы вы видели, когда он переходит от умеренного к высокому или экстремальному, и переносили активность на более прохладные часы."
          },
          {
            "label": "Прогноз и советы",
            "text": "5-дневный прогноз ежедневного пика тепловой нагрузки плюс советы по здоровью, подобранные для каждого уровня — питьевой режим, тень и когда оставаться в помещении."
          }
        ]
      },
      "faq": [
        {
          "q": "В чём разница между ощущаемой температурой и температурой влажного термометра?",
          "a": "Ощущаемая температура — это то, насколько жарко кажется с учётом влажности, ветра и солнца, показатель комфорта. Температура влажного термометра — это физический предел: самое прохладное состояние, которого тело может достичь потоотделением при текущей влажности. Высокая влажность повышает температуру влажного термометра и снижает эффективность охлаждения за счёт пота, поэтому именно она, а не температура воздуха, определяет реальную опасность жары."
        },
        {
          "q": "Что означает уровень тепловой нагрузки?",
          "a": "Это шкала, близкая к WBGT, от «отсутствует» через умеренную, высокую и очень высокую до экстремальной, выведенная главным образом из температуры влажного термометра (или ощущаемой температуры, когда влажный термометр недоступен). Более высокие уровни означают, что тело менее эффективно отдаёт тепло, поэтому нагрузка становится рискованной раньше — каждому уровню сопутствуют соответствующие советы по здоровью."
        },
        {
          "q": "Откуда берутся данные о тепловой нагрузке?",
          "a": "Ощущаемая температура и температура влажного термометра, влажность и УФ рассчитываются по численным моделям погоды через Open-Meteo, по всему миру, а уровень тепловой нагрузки выводится из них. Всё — это ориентир модели, обновляемый в течение дня, а не замена официальным предупреждениям о жаре."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Погода для сельского хозяйства — это про корнеобитаемый слой, а не только про небо: насколько тёплая и насколько влажная почва и успевают ли осадки за тем, что испаряет культура. Этот раздел показывает температуру и влажность почвы на нескольких глубинах, эталонную эвапотранспирацию (ET0, водопотребность культуры) и осадки, а затем рассчитывает 7-дневный водный баланс — всё из Open-Meteo, по всему миру. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Профиль почвы",
            "text": "Температура и влажность почвы от поверхности до 81 см, чтобы вы видели, достаточно ли тёплый посевной слой для сева и насколько хорошо корнеобитаемый слой заряжен влагой."
          },
          {
            "label": "Водный баланс",
            "text": "Эталонная ET0 против осадков за ближайшие 7 дней — баланс «осадки минус потребность», решающий, высыхает ли почва и нужен ли полив, или поля остаются мокрыми."
          },
          {
            "label": "Опрыскивание и заморозки",
            "text": "Приблизительное окно для опрыскивания и полевых работ по ветру и осадкам плюс контроль заморозков на ближайшие ночи, чтобы снос, смыв и повреждение холодом были видны с одного взгляда."
          }
        ]
      },
      "faq": [
        {
          "q": "Что говорит температура и влажность почвы по глубине?",
          "a": "Поверхностные слои быстро реагируют на солнце и осадки, тогда как более глубокие слои (до 81 см) меняются медленно и показывают истинный запас воды в корнеобитаемом слое. Температура почвы на глубине посева решает, прорастут ли семена; глубинная влажность говорит, какой запас у культуры до того, как она почувствует засуху."
        },
        {
          "q": "Как рассчитывается водный баланс?",
          "a": "Это суммарные осадки минус эталонная эвапотранспирация (ET0 ФАО) за 7-дневный прогнозный период. ET0 — это водопотребность культуры из погодной модели; когда осадков не хватает, баланс отрицательный и почва высыхает, когда осадки его превышают, баланс положительный и поля пополняются."
        },
        {
          "q": "Заменяет ли это осмотр собственных полей?",
          "a": "Нет. Это ориентир модели от Open-Meteo — почва, ET0 и осадки для ячейки сетки данной точки, обновляемые в течение дня. Местный тип почвы, уклон, дренаж и фаза культуры меняют реальную картину, поэтому используйте это для планирования и всегда проверяйте на месте."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Прогноз сёрфинга считывает морскую модель для береговой линии и разделяет части моря, важные для сёрфера: чистую длиннопериодную зыбь, создающую пригодные для катания волны, местную ветровую рябь поверх неё и температуру воды, определяющую ваш гидрокостюм. Каждый показатель — вживую из морской модели Open-Meteo, по всему миру вдоль побережий. Три вещи, на которые стоит посмотреть:",
        "groups": [
          {
            "label": "Волны и качество",
            "text": "Значимая высота и период волны плюс грубая оценка качества сёрфинга — длиннопериодная зыбь умеренной высоты набирает больше всего, штиль или короткая ветровая рябь — мало."
          },
          {
            "label": "Зыбь против ветровой волны",
            "text": "Высота и период зыби отделены от местной ветровой волны, чтобы вы могли отличить чистый сёрф от вздутой ряби с одного взгляда."
          },
          {
            "label": "Направление и температура",
            "text": "Направление волны по компасу и температура поверхности моря плюс 5-дневный прогноз волнения, чтобы приближающаяся зыбь была видна заранее."
          }
        ]
      },
      "faq": [
        {
          "q": "Что делает прочтение прогноза сёрфинга хорошим?",
          "a": "Ищите приличную высоту волны в паре с длинным периодом. Зыбь 1,5 м при 14 секундах — это чистый, мощный сёрф; та же высота при 5 секундах — короткая, беспорядочная ветровая волна. Разбивка зыби против ветровой волны показывает, какая часть моря — организованная зыбь."
        },
        {
          "q": "В чём разница между зыбью и ветровой волной?",
          "a": "Зыбь — это длиннопериодная энергия, пришедшая от далёких штормов и приходящая чистыми, упорядоченными волнами — хороший сёрф. Ветровая волна — это короткопериодная рябь, поднятая местным ветром поверх неё. Более высокая доля зыби означает более чистые, пригодные для сёрфинга волны."
        },
        {
          "q": "Откуда берутся данные сёрфинга?",
          "a": "Высота, период, зыбь, ветровая волна, направление и температура поверхности моря берутся из морской модели Open-Meteo, обновляемой в течение дня. Она охватывает береговые линии и открытый океан, поэтому по точкам вдали от моря данных нет."
        }
      ]
    }
  },
  "uk": {
    "mountain": {
      "intro": {
        "lead": "Гірська погода — це насправді про висоту: у долині може бути м'яко, тоді як на вершині лютує хуртовина. Цей вид зчитує висоту рівня нульової ізотерми (ізотерми 0 °C), модельовану снігову лінію, а також температуру й вітер на кожному висотному ярусі над точкою — висота кожного ярусу взята з геопотенційної висоти моделі, тож це реальний рівень, а не фіксоване припущення про вертикальний градієнт. Усе від Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Нульова ізотерма та снігова лінія",
            "text": "Висота рівня 0 °C і висота, на якій опади переходять у сніг — два числа, що вирішують, дощ це чи сніг угорі, і де сьогодні пролягає снігова лінія."
          },
          {
            "label": "Умови за висотою",
            "text": "Температура й вітер на кожному ярусі від власної висоти точки до високогірних рівнів, тож ви можете прочитати умови на тій висоті, куди насправді прямуєте."
          },
          {
            "label": "Прогноз снігопадів",
            "text": "7-денний прогноз снігопадів і температури, щоб снігопади й похолодання, що насуваються, були помітні з першого погляду."
          }
        ]
      },
      "faq": [
        {
          "q": "Що таке рівень нульової ізотерми і чому він важливий?",
          "a": "Рівень нульової ізотерми — це висота ізотерми 0 °C. Вище неї температура нижча за нуль, а опади випадають у вигляді снігу; нижче — це дощ. У горах вона визначає снігову лінію, лавинну обстановку й те, чи буде стежка обледенілою — тож це часто найкорисніше окреме число."
        },
        {
          "q": "Як визначається температура на висоті?",
          "a": "Вона береться з полів моделі на ізобаричних рівнях, а точна висота кожного ярусу — це геопотенційна висота моделі для відповідного тиску, тобто реальна висота цього рівня сьогодні, а не фіксоване припущення про вертикальний градієнт. Саме тому висоти ярусів трохи змінюються день у день."
        },
        {
          "q": "Це прогноз для конкретної вершини?",
          "a": "Це висотний профіль над точкою: умови на власній висоті місця плюс кожен вищий ярус. Для конкретної вершини читайте ярус, найближчий до її висоти. Усе є орієнтовним прогнозом моделі від Open-Meteo, що оновлюється протягом дня."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Наукаст дощу відповідає на одне дуже практичне питання: чи потрібна мені парасолька в найближчу годину-дві? Цей вид зчитує 15-хвилинний ряд опадів Open-Meteo, щоб сказати, чи йде дощ прямо зараз, приблизно коли він має початися чи припинитися, наскільки сильним стане, і яка погодинна ймовірність дощу після цього. По всьому світу, а там, де детальніші дані не публікуються, він переходить на погодинний прогноз. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Чи йде дощ зараз?",
            "text": "Чіткий статус на цю мить, з поточною інтенсивністю — слабкий, помірний чи сильний — та інтенсивністю опадів у мм/год."
          },
          {
            "label": "Час початку й кінця",
            "text": "15-хвилинна шкала часу показує, коли має початися наступний дощ і коли він має вщухнути, з маркерами на стовпцях, щоб час був очевидним з першого погляду."
          },
          {
            "label": "Погодинна ймовірність дощу",
            "text": "Погодинний прогноз ймовірності дощу, що подовжує картину далі в день, коли 2-годинний горизонт наукасту вичерпується."
          }
        ]
      },
      "faq": [
        {
          "q": "Чи піде дощ у найближчу годину?",
          "a": "Саме для цього й потрібен наукаст. Картка стану каже, чи йде дощ прямо зараз, а якщо сухо, шкала часу оцінює, за скільки хвилин дощ має початися. Далі ніж на дві години вперед користуйтеся стовпцями погодинної ймовірності дощу."
        },
        {
          "q": "Наскільки точний час?",
          "a": "Короткостроковий час зазвичай точний у межах 10–20 хвилин, але може зміщуватися, особливо для конвективних злив і гроз, що швидко утворюються й розсіюються. Сприймайте час початку й кінця як найкращу оцінку та перевіряйте знову з наближенням моменту."
        },
        {
          "q": "Чому іноді показується погодинний прогноз замість 15-хвилинних кроків?",
          "a": "15-хвилинний ряд опадів публікується не для кожної моделі чи регіону. Там, де його немає, сторінка автоматично переходить на погодинний прогноз опадів, тож ви все одно отримуєте придатний наукаст."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "У планеризмі все вирішує повітря, що піднімається. Цей вид зчитує висоту конвективного примежового шару — наскільки високо термічні потоки можуть підняти планер чи параплан, перш ніж підняття згасне — разом із тим, наскільки нестійке повітря (CAPE та індекс підняття), основу купчастих хмар, що обмежує корисний діапазон, і вітер на рівнях, де ви фактично літаєте. Усе обчислюється наживо від Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Стеля термічних потоків і сила",
            "text": "Висота примежового шару — це стеля, до якої піднімаються термічні потоки; у поєднанні з нестійкістю вона дає швидку оцінку від слабкої до сильної того, наскільки високо й наскільки енергійним буде підняття сьогодні."
          },
          {
            "label": "Найкраще вікно",
            "text": "Термічні потоки посилюються з прогріванням землі й згасають до вечора — сторінка виділяє найкраще неперервне вікно дня та його пікову висоту, щоб ви могли спланувати, коли стартувати."
          },
          {
            "label": "Вітер на висоті",
            "text": "Вітер біля поверхні та на рівнях 925 і 850 гПа, щоб ви могли оцінити знос і те, чи день льотний, чи на висоті надто сильно дме."
          }
        ]
      },
      "faq": [
        {
          "q": "Що робить день добрим для планеризму?",
          "a": "Глибокий конвективний примежовий шар (висока стеля термічних потоків) у поєднанні з достатньою нестійкістю, щоб потоки були потужними, помірний вітер, щоб їх не розривало, і основа хмар достатньо висока, щоб дати корисний робочий діапазон. Цей вид показує всі чотири, тож ви можете оцінити день з першого погляду."
        },
        {
          "q": "Що таке висота примежового шару і чому вона важлива?",
          "a": "Це товща повітря, що перемішується висхідними термічними потоками — на практиці стеля, до якої термічний потік може вас підняти, перш ніж підняття згасне. Вищий примежовий шар означає вищі підйоми й більше планування між потоками, тому це головне число для планеризму."
        },
        {
          "q": "Звідки беруться дані для планеризму?",
          "a": "Висота примежового шару, CAPE, індекс підняття й вітер на висоті обчислюються за числовими моделями погоди через Open-Meteo, по всьому світу. Це орієнтовний прогноз моделі, що оновлюється протягом дня — завжди звіряйтеся з офіційним авіаційним прогнозом і прогнозом для майданчика перед польотом."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Спека небезпечна не так через число на термометрі, як через те, що вона робить із тілом — а це залежить від вологості. Цей вид зчитує відчутну температуру й температуру за вологим термометром, показник, що вирішує, наскільки добре потовиділення ще може вас охолодити, і поєднує їх у рівень теплового навантаження, наближений до WBGT, від «немає» до «екстремального». Усе від Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Відчутна проти вологого термометра",
            "text": "Відчутна температура враховує вологість, вітер і сонце; температура за вологим термометром — це жорстка фізіологічна межа — точка, за якою потовиділення вже не може охолодити тіло. Разом вони кажуть, як спека насправді відчувається і наскільки вона ризикована."
          },
          {
            "label": "Погодинний рівень",
            "text": "Позначений кольором рівень теплового навантаження на кожну годину дня, тож ви бачите, коли він переходить із помірного у високий чи екстремальний, і можете планувати активність на прохолодніші години."
          },
          {
            "label": "Прогноз і поради",
            "text": "5-денний прогноз щоденного пікового теплового навантаження плюс поради для здоров'я, налаштовані під кожен рівень — пиття води, тінь і коли залишатися в приміщенні."
          }
        ]
      },
      "faq": [
        {
          "q": "У чому різниця між відчутною температурою й температурою за вологим термометром?",
          "a": "Відчутна температура — це наскільки жарко здається з урахуванням вологості, вітру й сонця — показник комфорту. Температура за вологим термометром — це фізична межа: найнижча температура, якої тіло може досягти потовиділенням за поточної вологості. Висока вологість піднімає вологий термометр і паралізує охолодження потом, тому саме він, а не температура повітря, визначає справжню теплову небезпеку."
        },
        {
          "q": "Що означає рівень теплового навантаження?",
          "a": "Це шкала, наближена до WBGT, від «немає» через «помірне», «високе» й «дуже високе» до «екстремального», виведена головно з температури за вологим термометром (або з відчутної температури там, де вологий термометр недоступний). Вищі рівні означають, що тіло гірше віддає тепло, тож навантаження стає ризикованим раніше — кожен рівень супроводжується відповідними порадами для здоров'я."
        },
        {
          "q": "Звідки беруться дані теплового навантаження?",
          "a": "Відчутна температура й температура за вологим термометром, вологість і УФ обчислюються за числовими моделями погоди через Open-Meteo, по всьому світу, а рівень теплового навантаження виводиться з них. Усе є орієнтовним прогнозом моделі, що оновлюється протягом дня, а не заміною офіційних попереджень про спеку."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Погода для сільського господарства — це про кореневу зону, а не лише про небо: наскільки теплий і наскільки вологий ґрунт, і чи встигає дощ за тим, що транспірує культура. Цей вид зчитує температуру й вологість ґрунту на кількох глибинах, еталонну евапотранспірацію (ET0, потребу культури у воді) та опади, а тоді обчислює 7-денний водний баланс — усе від Open-Meteo, по всьому світу. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Профіль ґрунту",
            "text": "Температура й вологість ґрунту від поверхні до глибини 81 см, тож ви бачите, чи достатньо теплий посівний шар для сівби і наскільки добре коренева зона зволожена."
          },
          {
            "label": "Водний баланс",
            "text": "Еталонна ET0 проти опадів за наступні 7 днів — баланс «дощ мінус потреба», що вирішує, чи ґрунт висихає й потрібне зрошення, чи поля залишаються мокрими."
          },
          {
            "label": "Обприскування та заморозки",
            "text": "Орієнтовне вікно для обприскування й польових робіт за вітром і дощем, а також спостереження за заморозками на найближчі ночі, щоб знесення розчину, змивання й пошкодження холодом були помітні з першого погляду."
          }
        ]
      },
      "faq": [
        {
          "q": "Що мені каже температура й вологість ґрунту за глибиною?",
          "a": "Поверхневі шари швидко реагують на сонце й дощ, тоді як глибші шари (до 81 см) змінюються повільно й показують справжній запас води в кореневій зоні. Температура ґрунту на глибині сівби вирішує, чи проростуть насінини; глибока вологість каже, який буфер має культура, перш ніж відчує посуху."
        },
        {
          "q": "Як обчислюється водний баланс?",
          "a": "Це загальні опади мінус еталонна евапотранспірація (ET0 ФАО), підсумовані за 7-денний період прогнозу. ET0 — це потреба культури у воді з моделі погоди; коли дощу менше за неї, баланс від'ємний і ґрунт висихає, коли дощу більше — баланс додатний і поля поповнюються."
        },
        {
          "q": "Чи замінює це обстеження власних полів?",
          "a": "Ні. Це орієнтовний прогноз від Open-Meteo — ґрунт, ET0 і дощ для сіткової комірки точки, що оновлюється протягом дня. Місцевий тип ґрунту, схил, дренаж і стадія культури змінюють реальну картину, тож використовуйте це для планування й завжди перевіряйте на місці."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Прогноз серфінгу зчитує морську модель для узбережжя й розділяє частини моря, що важливі для серфера: чисту довгоперіодну зиб, що робить хвилі придатними для катання, місцеве вітрове хвилювання поверх неї і температуру води, що вирішує ваш гідрокостюм. Кожен показник наживо з морської моделі Open-Meteo, по всьому світу вздовж узбереж. Три речі, які варто перевірити:",
        "groups": [
          {
            "label": "Хвилі та якість",
            "text": "Значна висота й період хвиль плюс груба оцінка якості серфінгу — довгоперіодна зиб помірної висоти отримує найкращу оцінку, штиль або коротке вітрове хвилювання — низьку."
          },
          {
            "label": "Зиб проти вітрової хвилі",
            "text": "Висота й період мертвої зибі, відділені від локальної вітрової хвилі, тож ви можете відрізнити чистий серфінг від збитих вітром хвиль з першого погляду."
          },
          {
            "label": "Напрямок і температура",
            "text": "Напрямок хвиль за компасом і температура поверхні моря, а також 5-денний прогноз хвиль, щоб брижі, що насуваються, були помітні заздалегідь."
          }
        ]
      },
      "faq": [
        {
          "q": "За якими ознаками прогноз обіцяє добрий серфінг?",
          "a": "Шукайте пристойну висоту хвиль у поєднанні з довгим періодом. Брижі 1,5 м за 14 секунд — це чистий, потужний серфінг; та сама висота за 5 секунд — це коротка, безладна вітрова хвиля. Розподіл «брижі проти вітрової хвилі» показує, яка частина моря є впорядкованими мертвими брижами."
        },
        {
          "q": "Чим зиб відрізняється від вітрової хвилі?",
          "a": "Зиб — це довгоперіодна енергія, що подолала шлях від віддалених штормів і приходить як чисті, впорядковані хвилі — добрий серфінг. Вітрова хвиля — це короткоперіодне хаотичне хвилювання, здійняте місцевим вітром поверх неї. Вища частка зибі означає чистіші, придатніші для серфінгу хвилі."
        },
        {
          "q": "Звідки беруться дані серфінгу?",
          "a": "Висота, період, брижі, вітрова хвиля, напрямок і температура поверхні моря беруться з морської моделі Open-Meteo, що оновлюється протягом дня. Вона охоплює узбережжя й відкритий океан, тож для точок у глибині суходолу даних немає."
        }
      ]
    }
  },
  "ro": {
    "mountain": {
      "intro": {
        "lead": "Vremea la munte ține de fapt de altitudine: o vale poate fi blândă în timp ce vârful este într-un viscol. Această pagină citește înălțimea nivelului de îngheț (izoterma de 0 °C), o limită a zăpezii modelată, precum și temperatura și vântul pe fiecare bandă de altitudine deasupra locului — înălțimea fiecărei benzi este preluată din înălțimea geopotențială a modelului, deci este nivelul real, nu o presupunere fixă a gradientului termic vertical. Totul de la Open-Meteo, în întreaga lume. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Nivelul de îngheț și limita zăpezii",
            "text": "Înălțimea nivelului de 0 °C și altitudinea la care precipitațiile se transformă în ninsoare — cele două cifre care decid dacă sus plouă sau ninge și unde se află astăzi limita zăpezii."
          },
          {
            "label": "Condițiile pe altitudini",
            "text": "Temperatura și vântul pe fiecare bandă, de la altitudinea proprie a locului până la nivelurile de mare altitudine, ca să poți citi condițiile chiar la înălțimea către care te îndrepți efectiv."
          },
          {
            "label": "Prognoza ninsorilor",
            "text": "O prognoză a ninsorilor și a temperaturii pe 7 zile, astfel încât zăpada care se apropie și valurile de frig să fie vizibile dintr-o privire."
          }
        ]
      },
      "faq": [
        {
          "q": "Ce este nivelul de îngheț și de ce contează?",
          "a": "Nivelul de îngheț este altitudinea izotermei de 0 °C. Deasupra lui, temperaturile sunt sub punctul de îngheț și precipitațiile cad ca ninsoare; sub el, plouă. La munte, el decide limita zăpezii, condițiile de avalanșă și dacă un traseu este înghețat — deci este adesea cea mai utilă cifră."
        },
        {
          "q": "Cum se determină temperatura la altitudine?",
          "a": "Provine din câmpurile pe niveluri barice ale modelului de vreme, iar înălțimea exactă a fiecărei benzi este înălțimea geopotențială a modelului pentru acel nivel baric — altitudinea reală a acelui nivel astăzi, nu o valoare fixă presupusă a gradientului termic vertical. De aceea înălțimile benzilor se deplasează ușor de la o zi la alta."
        },
        {
          "q": "Este aceasta o prognoză pentru un vârf anume?",
          "a": "Este profilul de altitudine deasupra locului: condițiile la altitudinea proprie a locului plus fiecare bandă superioară. Pentru un vârf anume, citiți banda cea mai apropiată de înălțimea sa. Totul este orientare din model de la Open-Meteo, actualizată pe parcursul zilei."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Un nowcast de ploaie răspunde la o întrebare foarte practică: am nevoie de umbrelă în următoarea oră sau două? Această pagină citește seria de precipitații la 15 minute de la Open-Meteo pentru a-ți spune dacă plouă chiar acum, aproximativ când se așteaptă să înceapă sau să se oprească ploaia, cât de puternic devine și șansa de ploaie oră de oră după aceea. La nivel mondial, și revine la prognoza orară acolo unde datele detaliate nu sunt publicate. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Plouă acum?",
            "text": "O stare clară pentru acest moment, cu intensitatea actuală — slabă, moderată sau puternică — și rata precipitațiilor în mm/h."
          },
          {
            "label": "Momentul de început și oprire",
            "text": "Cronologia la 15 minute arată când se așteaptă să înceapă următoarea ploaie și când ar trebui să se domolească, cu marcaje pe bare astfel încât momentul să fie evident dintr-o privire."
          },
          {
            "label": "Șansa orară de ploaie",
            "text": "O prognoză a probabilității de ploaie oră de oră care extinde imaginea mai departe în cursul zilei, odată ce fereastra nowcast de 2 ore se epuizează."
          }
        ]
      },
      "faq": [
        {
          "q": "Va ploua în următoarea oră?",
          "a": "Exact pentru asta există un nowcast. Caseta de stare îți spune dacă plouă chiar acum și, dacă este uscat, cronologia estimează câte minute până când se așteaptă să înceapă ploaia. Dincolo de două ore, folosiți barele orare de șansă de ploaie."
        },
        {
          "q": "Cât de exactă este sincronizarea?",
          "a": "Sincronizarea pe termen scurt este de obicei bună cu o precizie de 10–20 de minute, dar se poate deplasa, mai ales la aversele convective și furtunile care se formează și se disipează rapid. Tratați momentele de început și oprire ca pe cea mai bună estimare și verificați din nou pe măsură ce se apropie momentul."
        },
        {
          "q": "De ce afișează uneori o vedere orară în loc de pași de 15 minute?",
          "a": "Seria de precipitații la 15 minute nu este publicată pentru fiecare model sau regiune. Acolo unde lipsește, pagina trece automat la prognoza orară a precipitațiilor, astfel încât să obții totuși un nowcast utilizabil."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Zborul termic ține în întregime de aerul care se ridică. Această pagină citește înălțimea stratului limită convectiv — cât de sus pot purta termicele un planor sau o parapantă înainte ca portanța să dispară — împreună cu cât de instabil este aerul (CAPE și indicele de ridicare), baza norilor cumulus care limitează banda utilă și vântul la nivelurile la care zbori efectiv. Totul este calculat în timp real de la Open-Meteo, în întreaga lume. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Plafonul și intensitatea termicii",
            "text": "Înălțimea stratului limită este plafonul până la care urcă termicele; împreună cu instabilitatea, oferă o evaluare rapidă de la slab la puternic a cât de sus și cât de viguroasă va fi portanța astăzi."
          },
          {
            "label": "Cea mai bună fereastră",
            "text": "Termicele se dezvoltă pe măsură ce solul se încălzește și se sting spre seară — pagina alege cea mai bună fereastră continuă a zilei și înălțimea sa maximă, ca să poți planifica când să decolezi."
          },
          {
            "label": "Vântul la înălțime",
            "text": "Vântul la suprafață și la nivelurile de 925 și 850 hPa, ca să poți aprecia deriva și dacă ziua este bună de zbor sau prea vântoasă la înălțime."
          }
        ]
      },
      "faq": [
        {
          "q": "Ce înseamnă o zi bună de zbor termic?",
          "a": "Un strat limită convectiv gros (plafon termic înalt) împreună cu suficientă instabilitate pentru ca termicele să fie portante, vânturi moderate care să nu le destrame și o bază a norilor suficient de înaltă pentru a oferi o bandă de lucru utilă. Această pagină arată toate cele patru elemente, ca să poți aprecia ziua dintr-o privire."
        },
        {
          "q": "Ce este înălțimea stratului limită și de ce contează?",
          "a": "Este grosimea stratului de aer amestecat de termicele ascendente — în practică plafonul până la care o termică te poate purta înainte ca portanța să dispară. Un strat limită mai înalt înseamnă urcări mai mari și mai multă rezervă de planare între termice, de aceea este cifra de căpătâi pentru zborul termic."
        },
        {
          "q": "De unde provin datele pentru zbor termic?",
          "a": "Înălțimea stratului limită, CAPE, indicele de ridicare și vântul la înălțime sunt calculate din modele numerice de prognoză a vremii prin Open-Meteo, în întreaga lume. Este orientare din model actualizată pe parcursul zilei — verificați întotdeauna prognoza oficială aviatică și a zonei de zbor înainte de a decola."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Căldura este periculoasă mai puțin din cauza cifrei de pe termometru, cât din cauza a ceea ce îi face corpului — și asta depinde de umiditate. Această pagină citește temperatura aparentă (resimțită) și temperatura la termometrul umed, cifra care decide cât de bine te mai poate răci transpirația, și le combină într-un nivel de stres termic apropiat de WBGT, de la inexistent la extrem. Totul de la Open-Meteo, în întreaga lume. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Resimțit vs. termometru umed",
            "text": "Temperatura aparentă include umiditatea, vântul și soarele; temperatura la termometrul umed este limita fiziologică dură — punctul dincolo de care transpirația nu mai poate răci corpul. Împreună arată cum se resimte cu adevărat căldura și cât de riscantă este."
          },
          {
            "label": "Nivel oră de oră",
            "text": "Un nivel de stres termic codificat prin culori pentru fiecare oră a zilei, ca să poți vedea când trece de la moderat la ridicat sau extrem și să îți programezi activitatea în jurul ferestrelor mai răcoroase."
          },
          {
            "label": "Prognoză și sfaturi",
            "text": "O prognoză pe 5 zile a stresului termic maxim zilnic plus sfaturi pentru sănătate adaptate fiecărui nivel — hidratare, umbră și când să rămâi în interior."
          }
        ]
      },
      "faq": [
        {
          "q": "Care este diferența dintre temperatura resimțită și cea la termometrul umed?",
          "a": "Temperatura resimțită (aparentă) arată cât de cald pare odată incluse umiditatea, vântul și soarele — o cifră de confort. Temperatura la termometrul umed este o limită fizică: cea mai scăzută temperatură pe care corpul o poate atinge prin transpirație la umiditatea actuală. Umiditatea ridicată împinge termometrul umed în sus și paralizează răcirea prin transpirație, de aceea ea, nu temperatura aerului, determină pericolul real al căldurii."
        },
        {
          "q": "Ce înseamnă nivelul de stres termic?",
          "a": "Este o scală apropiată de WBGT, de la inexistent, prin moderat, ridicat și foarte ridicat, până la extrem, derivată în principal din temperatura la termometrul umed (sau din temperatura resimțită, unde termometrul umed nu este disponibil). Nivelurile mai ridicate înseamnă că organismul elimină căldura mai puțin eficient, deci efortul devine riscant mai devreme — fiecare nivel vine cu sfaturi de sănătate potrivite."
        },
        {
          "q": "De unde provin datele despre stresul termic?",
          "a": "Temperaturile aparentă și la termometrul umed, umiditatea și UV sunt calculate din modele numerice de prognoză a vremii prin Open-Meteo, în întreaga lume, iar nivelul de stres termic este derivat din ele. Totul este orientare din model actualizată pe parcursul zilei, nu un înlocuitor pentru avertizările oficiale de caniculă."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Vremea agricolă ține de zona radiculară, nu doar de cer: cât de cald și cât de umed este solul și dacă ploaia ține pasul cu ceea ce transpiră cultura. Această pagină citește temperatura și umiditatea solului la mai multe adâncimi, evapotranspirația de referință (ET0, cererea de apă a culturii) și precipitațiile, apoi calculează bilanțul hidric pe 7 zile — totul de la Open-Meteo, în întreaga lume. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Profilul solului",
            "text": "Temperatura și umiditatea solului de la suprafață până la 81 cm, ca să poți vedea dacă patul germinativ este suficient de cald pentru semănat și cât de bine este încărcată cu apă zona radiculară."
          },
          {
            "label": "Bilanțul hidric",
            "text": "ET0 de referință față de precipitații în următoarele 7 zile — bilanțul ploaie-minus-cerere care decide dacă solul se usucă și este nevoie de irigare sau terenurile rămân umede."
          },
          {
            "label": "Stropit și îngheț",
            "text": "O fereastră aproximativă de stropit și lucrări de câmp din vânt și ploaie, plus o supraveghere a înghețului pentru nopțile ce vin, astfel încât deriva, spălarea și daunele de la frig să fie vizibile dintr-o privire."
          }
        ]
      },
      "faq": [
        {
          "q": "Ce îmi spun temperatura și umiditatea solului pe adâncimi?",
          "a": "Straturile de suprafață reacționează rapid la soare și ploaie, în timp ce straturile mai adânci (până la 81 cm) se schimbă lent și arată adevărata rezervă de apă din zona radiculară. Temperatura solului la adâncimea de semănat decide dacă semințele germinează; umiditatea de adâncime îți spune cât tampon are cultura înainte de a resimți seceta."
        },
        {
          "q": "Cum se calculează bilanțul hidric?",
          "a": "Este totalul precipitațiilor minus evapotranspirația de referință (ET0 FAO), însumat pe prognoza de 7 zile. ET0 este cererea de apă a culturii din modelul de vreme; când ploaia rămâne sub aceasta, bilanțul este negativ și solul se usucă, iar când ploaia o depășește, bilanțul este pozitiv și terenurile se reîncarcă."
        },
        {
          "q": "Înlocuiește aceasta inspecția propriilor terenuri?",
          "a": "Nu. Este orientare din model de la Open-Meteo — sol, ET0 și ploaie pentru celula de grilă a locului, actualizată pe parcursul zilei. Tipul local de sol, panta, drenajul și stadiul culturii schimbă imaginea reală, deci folosiți-o pentru planificare și confirmați întotdeauna pe teren."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Prognoza de surf citește modelul marin pentru o coastă și separă părțile mării care contează pentru un surfer: hula curată cu perioadă lungă care face valurile propice surfului, clipoceala valului de vânt care stă deasupra ei și temperatura apei care decide costumul de neopren. Fiecare cifră este în timp real din modelul marin Open-Meteo, în întreaga lume de-a lungul coastelor. Trei lucruri de verificat:",
        "groups": [
          {
            "label": "Valuri și calitate",
            "text": "Înălțimea și perioada semnificativă a valurilor plus o evaluare aproximativă a calității surfului — hula cu perioadă lungă și înălțime moderată punctează cel mai bine, apa plată sau clipoceala scurtă de vânt punctează scăzut."
          },
          {
            "label": "Hulă vs. val de vânt",
            "text": "Înălțimea și perioada hulei de fond, separate de valul generat local de vânt, ca să poți distinge surful curat de clipoceala bătută de vânt dintr-o privire."
          },
          {
            "label": "Direcție și temperatură",
            "text": "Direcția valurilor pe busolă și temperatura la suprafața mării, plus o prognoză a valurilor pe 5 zile, astfel încât hula care se apropie să fie vizibilă din timp."
          }
        ]
      },
      "faq": [
        {
          "q": "Cum arată o prognoză de surf bună?",
          "a": "Căutați o înălțime decentă a valurilor împreună cu o perioadă lungă. O hulă de 1,5 m la 14 secunde este surf curat și puternic; aceeași înălțime la 5 secunde este val de vânt scurt și dezordonat. Raportul dintre hulă și valul de vânt arată cât din mare este hulă de fond organizată."
        },
        {
          "q": "Care este diferența dintre hulă și valul de vânt?",
          "a": "Hula este energie cu perioadă lungă care a călătorit de la furtuni îndepărtate și sosește ca valuri curate, ordonate — surful bun. Valul de vânt este clipoceala cu perioadă scurtă ridicată de vântul local deasupra ei. O pondere mai mare a hulei înseamnă valuri mai curate și mai propice surfului."
        },
        {
          "q": "De unde provin datele de surf?",
          "a": "Înălțimea valurilor, perioada, hula, valul de vânt, direcția și temperatura la suprafața mării provin din modelul marin Open-Meteo, actualizat pe parcursul zilei. Acoperă coastele și oceanul deschis, deci punctele din interiorul uscatului nu afișează date."
        }
      ]
    }
  },
  "el": {
    "mountain": {
      "intro": {
        "lead": "Ο καιρός του βουνού αφορά ουσιαστικά το υψόμετρο: μια κοιλάδα μπορεί να είναι ήπια ενώ στην κορυφή μαίνεται χιονοθύελλα. Αυτή η όψη διαβάζει το ύψος του μηδενικού ισοθέρμου (του ισοθέρμου των 0 °C), μια μοντελοποιημένη χιονογραμμή, καθώς και τη θερμοκρασία και τον άνεμο σε κάθε υψομετρική ζώνη πάνω από την τοποθεσία — το ύψος κάθε ζώνης λαμβάνεται από το γεωδυναμικό ύψος του μοντέλου, επομένως είναι το πραγματικό επίπεδο και όχι μια σταθερή εκτίμηση θερμοβαθμίδας. Όλα από το Open-Meteo, παγκοσμίως. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Μηδενικό ισόθερμο & χιονογραμμή",
            "text": "Το ύψος του ισοθέρμου των 0 °C και το υψόμετρο στο οποίο ο πίπτων υετός μετατρέπεται σε χιόνι — οι δύο αριθμοί που κρίνουν αν βρέχει ή χιονίζει ψηλά, και πού βρίσκεται σήμερα η χιονογραμμή."
          },
          {
            "label": "Συνθήκες κατά υψόμετρο",
            "text": "Θερμοκρασία και άνεμος σε κάθε ζώνη, από το υψόμετρο της ίδιας της τοποθεσίας έως τα υψηλά αλπικά επίπεδα, ώστε να διαβάζετε τις συνθήκες στο ύψος στο οποίο πραγματικά κατευθύνεστε."
          },
          {
            "label": "Πρόγνωση χιονόπτωσης",
            "text": "Μια 7ήμερη πρόγνωση χιονόπτωσης και θερμοκρασίας, ώστε το επερχόμενο χιόνι και τα ψυχρά κύματα να είναι ορατά με μια ματιά."
          }
        ]
      },
      "faq": [
        {
          "q": "Τι είναι το μηδενικό ισόθερμο και γιατί έχει σημασία;",
          "a": "Το μηδενικό ισόθερμο είναι το υψόμετρο στο οποίο η θερμοκρασία του αέρα πέφτει στους 0 °C. Πάνω από αυτό, οι θερμοκρασίες είναι κάτω από το μηδέν και ο πίπτων υετός είναι χιόνι· κάτω από αυτό, είναι βροχή. Στα βουνά κρίνει τη χιονογραμμή, τις συνθήκες χιονοστιβάδας και το αν ένα μονοπάτι είναι παγωμένο — γι' αυτό είναι συχνά ο πιο χρήσιμος μεμονωμένος αριθμός."
        },
        {
          "q": "Πώς υπολογίζεται η θερμοκρασία στο υψόμετρο;",
          "a": "Προέρχεται από τα πεδία ισοβαρικών επιφανειών του μετεωρολογικού μοντέλου, και το ακριβές ύψος κάθε ζώνης είναι το γεωδυναμικό ύψος του μοντέλου για τη συγκεκριμένη ισοβαρική επιφάνεια — το πραγματικό υψόμετρο αυτού του επιπέδου σήμερα, όχι μια σταθερή παραδοχή θερμοβαθμίδας. Γι' αυτό τα ύψη των ζωνών μετατοπίζονται ελαφρά από ημέρα σε ημέρα."
        },
        {
          "q": "Είναι αυτή πρόγνωση για μια συγκεκριμένη κορυφή;",
          "a": "Είναι το υψομετρικό προφίλ πάνω από την τοποθεσία: συνθήκες στο υψόμετρο του ίδιου του τόπου συν κάθε υψηλότερη ζώνη. Για μια συγκεκριμένη κορυφή, διαβάστε τη ζώνη που πλησιάζει περισσότερο το ύψος της. Όλα είναι ενδεικτικές εκτιμήσεις μοντέλου από το Open-Meteo και ενημερώνονται μέσα στην ημέρα."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Μια άμεση πρόγνωση βροχής απαντά σε ένα πολύ πρακτικό ερώτημα: χρειάζομαι ομπρέλα την επόμενη μία ή δύο ώρες; Αυτή η όψη διαβάζει τη σειρά υετού 15 λεπτών του Open-Meteo για να σας πει αν βρέχει τώρα, περίπου πότε αναμένεται να αρχίσει ή να σταματήσει η βροχή, πόσο έντονη γίνεται, και την ωριαία πιθανότητα βροχής στη συνέχεια. Παγκοσμίως, με εναλλακτική την ωριαία πρόγνωση όπου δεν δημοσιεύονται τα λεπτομερή δεδομένα. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Βρέχει τώρα;",
            "text": "Μια σαφής ένδειξη κατάστασης για αυτήν τη στιγμή, με την τρέχουσα ένταση — ασθενής, μέτρια ή ισχυρή — και τον ρυθμό υετού σε mm/h."
          },
          {
            "label": "Χρονισμός έναρξης & λήξης",
            "text": "Η χρονογραμμή 15 λεπτών δείχνει πότε αναμένεται να αρχίσει η επόμενη βροχή και πότε θα κοπάσει, με δείκτες στις μπάρες ώστε ο χρονισμός να είναι προφανής με μια ματιά."
          },
          {
            "label": "Ωριαία πιθανότητα βροχής",
            "text": "Μια ωριαία πρόγνωση πιθανότητας βροχής που επεκτείνει την εικόνα περαιτέρω μέσα στην ημέρα, μόλις εξαντληθεί το 2ωρο παράθυρο της άμεσης πρόγνωσης."
          }
        ]
      },
      "faq": [
        {
          "q": "Θα βρέξει την επόμενη ώρα;",
          "a": "Ακριβώς γι' αυτό είναι η άμεση πρόγνωση. Η ένδειξη κατάστασης σας λέει αν πέφτει βροχή αυτή τη στιγμή, και αν είναι στεγνά, η χρονογραμμή εκτιμά σε πόσα λεπτά αναμένεται να αρχίσει η βροχή. Πέρα από τις δύο ώρες, χρησιμοποιήστε τις μπάρες ωριαίας πιθανότητας βροχής."
        },
        {
          "q": "Πόσο ακριβής είναι ο χρονισμός;",
          "a": "Ο βραχυπρόθεσμος χρονισμός είναι συνήθως ακριβής εντός 10–20 λεπτών, αλλά μπορεί να μετατοπιστεί, ιδίως με συναγωγικές μπόρες και καταιγίδες που σχηματίζονται και διαλύονται γρήγορα. Αντιμετωπίστε τους χρόνους έναρξης και λήξης ως καλύτερη εκτίμηση και ελέγξτε ξανά καθώς πλησιάζει η στιγμή."
        },
        {
          "q": "Γιατί ορισμένες φορές εμφανίζεται ωριαία όψη αντί για βήματα 15 λεπτών;",
          "a": "Η σειρά υετού 15 λεπτών δεν δημοσιεύεται για κάθε μοντέλο ή περιοχή. Όπου λείπει, η σελίδα περνά αυτόματα στην ωριαία πρόγνωση υετού ώστε να έχετε και πάλι μια χρήσιμη άμεση πρόγνωση."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Η ανεμοπορία αφορά αποκλειστικά τον αέρα που ανέρχεται. Αυτή η όψη διαβάζει το ύψος του συναγωγικού οριακού στρώματος — πόσο ψηλά μπορούν τα θερμικά να ανεβάσουν ένα ανεμοπλάνο ή αλεξίπτωτο πλαγιάς πριν σβήσει η άνωση — μαζί με το πόσο ασταθής είναι ο αέρας (CAPE και δείκτης ανύψωσης), τη βάση των σωρειτών που περιορίζει την ωφέλιμη ζώνη, και τον άνεμο στα επίπεδα όπου πραγματικά πετάτε. Όλα υπολογίζονται ζωντανά από το Open-Meteo, παγκοσμίως. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Οροφή & ισχύς θερμικών",
            "text": "Το ύψος του οριακού στρώματος είναι η οροφή στην οποία ανεβαίνουν τα θερμικά· σε συνδυασμό με την αστάθεια δίνει μια γρήγορη εκτίμηση, από ασθενή έως ισχυρή, για το πόσο ψηλά και πόσο δυναμική θα είναι η άνωση σήμερα."
          },
          {
            "label": "Καλύτερο παράθυρο",
            "text": "Τα θερμικά αναπτύσσονται καθώς ζεσταίνεται το έδαφος και εξασθενούν προς το βράδυ — η σελίδα εντοπίζει το καλύτερο συνεχόμενο παράθυρο της ημέρας και το μέγιστο ύψος του, ώστε να προγραμματίσετε πότε θα απογειωθείτε."
          },
          {
            "label": "Άνεμος υψηλά",
            "text": "Άνεμος στην επιφάνεια και στα επίπεδα 925 και 850 hPa, ώστε να κρίνετε τη μετατόπιση και το αν η ημέρα είναι αξιοποιήσιμη ή πολύ ανεμώδης στο ύψος."
          }
        ]
      },
      "faq": [
        {
          "q": "Τι κάνει μια καλή ημέρα ανεμοπορίας;",
          "a": "Ένα βαθύ συναγωγικό οριακό στρώμα (υψηλή οροφή θερμικών) σε συνδυασμό με αρκετή αστάθεια ώστε τα θερμικά να έχουν καλή άνωση, μέτριους ανέμους ώστε να μη διαλύονται, και μια βάση νεφών αρκετά υψηλή για μια χρήσιμη ζώνη εργασίας. Αυτή η όψη δείχνει και τα τέσσερα, ώστε να κρίνετε την ημέρα με μια ματιά."
        },
        {
          "q": "Τι είναι το ύψος του οριακού στρώματος και γιατί έχει σημασία;",
          "a": "Είναι το βάθος του αέρα που αναταράσσεται από τα ανερχόμενα θερμικά — στην πράξη η οροφή στην οποία μπορεί να σας ανεβάσει ένα θερμικό πριν σβήσει η άνωση. Ένα υψηλότερο οριακό στρώμα σημαίνει ψηλότερες ανόδους και περισσότερη ολίσθηση μεταξύ των θερμικών, γι' αυτό είναι το κύριο μέγεθος για την ανεμοπορία."
        },
        {
          "q": "Από πού προέρχονται τα δεδομένα ανεμοπορίας;",
          "a": "Το ύψος του οριακού στρώματος, το CAPE, ο δείκτης ανύψωσης και οι άνεμοι υψηλά υπολογίζονται από αριθμητικά μετεωρολογικά μοντέλα μέσω του Open-Meteo, παγκοσμίως. Είναι ενδεικτική εκτίμηση μοντέλου που ενημερώνεται μέσα στην ημέρα — ελέγχετε πάντα την επίσημη αεροπορική πρόγνωση και την πρόγνωση του πεδίου πριν την πτήση."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Η ζέστη είναι επικίνδυνη λιγότερο εξαιτίας του αριθμού στο θερμόμετρο και περισσότερο εξαιτίας του τι κάνει στο σώμα — και αυτό εξαρτάται από την υγρασία. Αυτή η όψη διαβάζει την αισθητή θερμοκρασία και τη θερμοκρασία υγρού βολβού, το μέγεθος που κρίνει πόσο καλά μπορεί ακόμη να σας δροσίσει η εφίδρωση, και τα συνθέτει σε ένα επίπεδο θερμικής καταπόνησης κοντά στο WBGT, από καμία έως ακραία. Όλα από το Open-Meteo, παγκοσμίως. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Αισθητή έναντι υγρού βολβού",
            "text": "Η αισθητή θερμοκρασία ενσωματώνει υγρασία, άνεμο και ήλιο· η θερμοκρασία υγρού βολβού είναι το σκληρό φυσιολογικό όριο — το σημείο πέρα από το οποίο η εφίδρωση δεν μπορεί πλέον να δροσίσει το σώμα. Μαζί δείχνουν πώς αισθάνεται πραγματικά η ζέστη και πόσο επικίνδυνη είναι."
          },
          {
            "label": "Επίπεδο ώρα με την ώρα",
            "text": "Ένα χρωματικά κωδικοποιημένο επίπεδο θερμικής καταπόνησης για κάθε ώρα της ημέρας, ώστε να βλέπετε πότε περνά από μέτριο σε υψηλό ή ακραίο και να προγραμματίζετε τη δραστηριότητα στα δροσερότερα διαστήματα."
          },
          {
            "label": "Πρόγνωση & συμβουλές",
            "text": "Μια 5ήμερη πρόγνωση της ημερήσιας αιχμής θερμικής καταπόνησης, συν συμβουλές υγείας προσαρμοσμένες σε κάθε επίπεδο — ενυδάτωση, σκιά και πότε να μείνετε σε εσωτερικό χώρο."
          }
        ]
      },
      "faq": [
        {
          "q": "Ποια είναι η διαφορά μεταξύ αισθητής θερμοκρασίας και θερμοκρασίας υγρού βολβού;",
          "a": "Η αισθητή θερμοκρασία είναι το πόσο ζεστό φαίνεται μόλις ενσωματωθούν υγρασία, άνεμος και ήλιος — ένα μέγεθος άνεσης. Η θερμοκρασία υγρού βολβού είναι ένα φυσικό όριο: η χαμηλότερη θερμοκρασία που μπορεί να φτάσει το σώμα με την εφίδρωση στην τρέχουσα υγρασία. Η υψηλή υγρασία ανεβάζει τον υγρό βολβό και εξουδετερώνει τη δροσιστική δράση της εφίδρωσης, γι' αυτό αυτή, και όχι η θερμοκρασία αέρα, καθορίζει τον πραγματικό κίνδυνο της ζέστης."
        },
        {
          "q": "Τι σημαίνει το επίπεδο θερμικής καταπόνησης;",
          "a": "Είναι μια κλίμακα κοντά στο WBGT με πέντε βαθμίδες («καμία», «μέτρια», «υψηλή», «πολύ υψηλή» και «ακραία»), που προκύπτει κυρίως από τη θερμοκρασία υγρού βολβού (ή την αισθητή θερμοκρασία όπου ο υγρός βολβός δεν είναι διαθέσιμος). Τα υψηλότερα επίπεδα σημαίνουν ότι το σώμα αποβάλλει θερμότητα λιγότερο αποτελεσματικά, οπότε η προσπάθεια γίνεται επικίνδυνη νωρίτερα — κάθε επίπεδο συνοδεύεται από αντίστοιχες συμβουλές υγείας."
        },
        {
          "q": "Από πού προέρχονται τα δεδομένα θερμικής καταπόνησης;",
          "a": "Η αισθητή θερμοκρασία και η θερμοκρασία υγρού βολβού, η υγρασία και η υπεριώδης ακτινοβολία υπολογίζονται από αριθμητικά μετεωρολογικά μοντέλα μέσω του Open-Meteo, παγκοσμίως, και το επίπεδο θερμικής καταπόνησης προκύπτει από αυτά. Όλα είναι ενδεικτικές εκτιμήσεις μοντέλου που ενημερώνονται μέσα στην ημέρα, όχι υποκατάστατο των επίσημων προειδοποιήσεων καύσωνα."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Ο αγροτικός καιρός αφορά το ριζόστρωμα, όχι μόνο τον ουρανό: πόσο ζεστό και πόσο υγρό είναι το έδαφος, και αν η βροχή συμβαδίζει με ό,τι διαπνέει η καλλιέργεια. Αυτή η όψη διαβάζει τη θερμοκρασία και την υγρασία εδάφους σε διάφορα βάθη, την εξατμισοδιαπνοή αναφοράς (ET0, την υδατική ζήτηση της καλλιέργειας) και τον υετό, και στη συνέχεια υπολογίζει το 7ήμερο υδατικό ισοζύγιο — όλα από το Open-Meteo, παγκοσμίως. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Προφίλ εδάφους",
            "text": "Θερμοκρασία και υγρασία εδάφους από την επιφάνεια έως τα 81 cm, ώστε να βλέπετε αν η σποροκλίνη είναι αρκετά ζεστή για σπορά και πόσο καλά είναι φορτισμένο με νερό το ριζόστρωμα."
          },
          {
            "label": "Υδατικό ισοζύγιο",
            "text": "Η ET0 αναφοράς έναντι της βροχόπτωσης στις επόμενες 7 ημέρες — το ισοζύγιο βροχής μείον ζήτησης που κρίνει αν το έδαφος ξηραίνεται και χρειάζεται άρδευση, ή αν οι αγροί παραμένουν υγροί."
          },
          {
            "label": "Ψεκασμός & παγετός",
            "text": "Ένα κατά προσέγγιση παράθυρο ψεκασμού και εργασιών αγρού από τον άνεμο και τη βροχή, συν επιτήρηση παγετού για τις νύχτες που έρχονται, ώστε η παράσυρση του ψεκαστικού νέφους, το ξέπλυμα και οι ζημιές από ψύχος να είναι ορατά με μια ματιά."
          }
        ]
      },
      "faq": [
        {
          "q": "Τι μου λέει η θερμοκρασία και η υγρασία εδάφους κατά βάθος;",
          "a": "Τα επιφανειακά στρώματα αντιδρούν γρήγορα στον ήλιο και τη βροχή, ενώ τα βαθύτερα στρώματα (έως τα 81 cm) μεταβάλλονται αργά και δείχνουν το πραγματικό υδατικό απόθεμα στο ριζόστρωμα. Η θερμοκρασία εδάφους στο βάθος σποράς κρίνει αν οι σπόροι θα βλαστήσουν· η υγρασία σε βάθος σας λέει πόσο περιθώριο έχει η καλλιέργεια πριν νιώσει την ξηρασία."
        },
        {
          "q": "Πώς υπολογίζεται το υδατικό ισοζύγιο;",
          "a": "Είναι ο συνολικός υετός μείον την εξατμισοδιαπνοή αναφοράς (ET0 FAO), αθροισμένος στο 7ήμερο διάστημα της πρόγνωσης. Το ET0 είναι η υδατική ζήτηση της καλλιέργειας από το μετεωρολογικό μοντέλο· όταν η βροχή υπολείπεται, το ισοζύγιο είναι αρνητικό και το έδαφος ξηραίνεται, όταν η βροχή το υπερβαίνει, το ισοζύγιο είναι θετικό και οι αγροί αναπληρώνονται."
        },
        {
          "q": "Υποκαθιστά αυτό την επιτόπια επιθεώρηση των δικών μου αγρών;",
          "a": "Όχι. Είναι καθοδήγηση μοντέλου από το Open-Meteo — έδαφος, ET0 και βροχή για το κελί πλέγματος της τοποθεσίας, που ενημερώνεται μέσα στην ημέρα. Ο τοπικός τύπος εδάφους, η κλίση, η αποστράγγιση και το στάδιο της καλλιέργειας αλλάζουν την πραγματική εικόνα, οπότε χρησιμοποιήστε το για προγραμματισμό και επιβεβαιώνετε πάντα επιτόπου."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Η πρόγνωση σέρφινγκ διαβάζει το θαλάσσιο μοντέλο για μια ακτογραμμή και διαχωρίζει τα μέρη της θάλασσας που έχουν σημασία για έναν σέρφερ: την καθαρή αποθαλασσία μεγάλης περιόδου που δημιουργεί κύματα κατάλληλα για σέρφινγκ, τον τοπικό ανεμογενή κυματισμό που κάθεται από πάνω, και τη θερμοκρασία του νερού που κρίνει τη στολή σας. Κάθε τιμή είναι ζωντανή από το θαλάσσιο μοντέλο του Open-Meteo, παγκοσμίως κατά μήκος των ακτών. Τρία πράγματα να ελέγξετε:",
        "groups": [
          {
            "label": "Κύματα & ποιότητα",
            "text": "Σημαντικό ύψος και περίοδος κύματος συν μια κατά προσέγγιση εκτίμηση ποιότητας σέρφινγκ — η αποθαλασσία μεγάλης περιόδου και μέτριου ύψους βαθμολογείται καλύτερα, ενώ τα ήρεμα νερά ή ο κοντός ανεμογενής κυματισμός χαμηλά."
          },
          {
            "label": "Αποθαλασσία έναντι ανεμογενούς κύματος",
            "text": "Το ύψος και η περίοδος της αποθαλασσίας, διαχωρισμένα από το τοπικά ανεμογενές κύμα, ώστε να ξεχωρίζετε το καθαρό σέρφινγκ από τον ανεμοδαρμένο κυματισμό με μια ματιά."
          },
          {
            "label": "Διεύθυνση & θερμοκρασία",
            "text": "Διεύθυνση κύματος σε πυξίδα και η θερμοκρασία επιφάνειας θάλασσας, συν μια 5ήμερη πρόγνωση κύματος ώστε η επερχόμενη αποθαλασσία να είναι ορατή εγκαίρως."
          }
        ]
      },
      "faq": [
        {
          "q": "Τι κάνει καλή μια ανάγνωση πρόγνωσης σέρφινγκ;",
          "a": "Αναζητήστε ένα αξιοπρεπές ύψος κύματος σε συνδυασμό με μεγάλη περίοδο. Μια αποθαλασσία 1,5 m στα 14 δευτερόλεπτα είναι καθαρό, ισχυρό σέρφινγκ· το ίδιο ύψος στα 5 δευτερόλεπτα είναι κοντό, ανομοιόμορφο ανεμογενές κύμα. Η ανάλυση αποθαλασσίας έναντι ανεμογενούς κύματος δείχνει πόσο από τη θάλασσα είναι οργανωμένη αποθαλασσία."
        },
        {
          "q": "Ποια είναι η διαφορά μεταξύ αποθαλασσίας και ανεμογενούς κύματος;",
          "a": "Η αποθαλασσία είναι ενέργεια μεγάλης περιόδου που έχει ταξιδέψει από μακρινές καταιγίδες και φτάνει ως καθαρά, τακτοποιημένα κύματα — το καλό σέρφινγκ. Το ανεμογενές κύμα είναι κυματισμός μικρής περιόδου που σηκώνει ο τοπικός άνεμος από πάνω. Ένα μεγαλύτερο μερίδιο αποθαλασσίας σημαίνει καθαρότερα κύματα, πιο κατάλληλα για σέρφινγκ."
        },
        {
          "q": "Από πού προέρχονται τα δεδομένα σέρφινγκ;",
          "a": "Το ύψος κύματος, η περίοδος, η αποθαλασσία, το ανεμογενές κύμα, η διεύθυνση και η θερμοκρασία επιφάνειας θάλασσας προέρχονται από το θαλάσσιο μοντέλο του Open-Meteo, που ενημερώνεται μέσα στην ημέρα. Καλύπτει ακτογραμμές και τον ανοιχτό ωκεανό, οπότε τα σημεία της ενδοχώρας δεν εμφανίζουν δεδομένα."
        }
      ]
    }
  },
  "cs": {
    "mountain": {
      "intro": {
        "lead": "Horské počasí je vlastně o nadmořské výšce: v údolí může být mírno, zatímco na vrcholu zuří vánice. Tento pohled ukazuje výšku nulové izotermy (izoterma 0 °C), modelovanou sněhovou čáru a teplotu a vítr v jednotlivých výškových pásmech nad daným místem – výška každého pásma je převzata z geopotenciální výšky modelu, takže jde o skutečnou hladinu, nikoli o pevný odhad teplotního gradientu. Vše z Open-Meteo, po celém světě. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Nulová izoterma a sněhová čára",
            "text": "Výška hladiny 0 °C a nadmořská výška, ve které padající srážky přecházejí ve sníh – dvě čísla, která rozhodují, zda je vysoko déšť, nebo sníh, a kde dnes leží sněhová čára."
          },
          {
            "label": "Podmínky podle nadmořské výšky",
            "text": "Teplota a vítr v každém pásmu od vlastní nadmořské výšky místa až po vysokohorské hladiny, abyste si mohli přečíst podmínky ve výšce, kam skutečně míříte."
          },
          {
            "label": "Výhled sněžení",
            "text": "Sedmidenní výhled sněžení a teploty, takže přicházející sníh a chladné periody jsou vidět na první pohled."
          }
        ]
      },
      "faq": [
        {
          "q": "Co je nulová izoterma a proč na ní záleží?",
          "a": "Nulová izoterma je nadmořská výška izotermy 0 °C. Nad ní jsou teploty pod bodem mrazu a padající srážky jsou sníh; pod ní je déšť. V horách rozhoduje o sněhové čáře, lavinových podmínkách a o tom, zda je stezka namrzlá – proto je často tím jediným nejužitečnějším číslem."
        },
        {
          "q": "Jak se zjišťuje teplota ve výšce?",
          "a": "Pochází z tlakových hladin předpovědního modelu a přesná výška každého pásma je geopotenciální výška modelu pro danou tlakovou hladinu – skutečná dnešní nadmořská výška té hladiny, nikoli pevný předpoklad teplotního gradientu. Proto se výšky pásem den ode dne mírně mění."
        },
        {
          "q": "Jde o předpověď pro konkrétní vrchol?",
          "a": "Jde o výškový profil nad daným místem: podmínky ve vlastní nadmořské výšce místa plus v každém vyšším pásmu. Pro konkrétní vrchol si přečtěte pásmo nejbližší jeho výšce. Vše je modelové vodítko z Open-Meteo, aktualizované v průběhu dne."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Nowcast srážek odpovídá na jednu velmi praktickou otázku: budu v příští hodině či dvou potřebovat deštník? Tento pohled vychází z 15minutové řady srážek Open-Meteo a řekne vám, zda právě teď prší, zhruba kdy se očekává začátek nebo konec deště, jak silný bude a jaká je poté hodinová pravděpodobnost deště. Po celém světě, a tam, kde se jemná data nezveřejňují, se vrací k hodinové předpovědi. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Prší právě teď?",
            "text": "Jasné určení stavu pro tuto chvíli, s aktuální intenzitou – slabý, mírný nebo silný – a intenzitou srážek v mm/h."
          },
          {
            "label": "Načasování začátku a konce",
            "text": "15minutová časová osa ukazuje, kdy se očekává začátek dalšího deště a kdy by měl polevit, se značkami na sloupcích, takže načasování je zřejmé na první pohled."
          },
          {
            "label": "Hodinová pravděpodobnost deště",
            "text": "Hodinový výhled pravděpodobnosti deště, který rozšiřuje obraz dále do dne poté, co dvouhodinové okno nowcastu vyprší."
          }
        ]
      },
      "faq": [
        {
          "q": "Bude v příští hodině pršet?",
          "a": "Přesně na to nowcast slouží. Stavová dlaždice vám řekne, zda právě teď prší, a pokud je sucho, časová osa odhaduje, za kolik minut se očekává začátek deště. Za hranicí dvou hodin použijte hodinové sloupce pravděpodobnosti deště."
        },
        {
          "q": "Jak přesné je načasování?",
          "a": "Krátkodobé načasování je obvykle přesné s tolerancí 10–20 minut, ale může se posunout, zejména u konvektivních přeháněk a bouřek, které rychle vznikají a zanikají. Časy začátku a konce berte jako nejlepší odhad a s blížícím se okamžikem je znovu ověřte."
        },
        {
          "q": "Proč se někdy místo 15minutových kroků zobrazuje hodinový pohled?",
          "a": "15minutová řada srážek se nezveřejňuje pro každý model nebo region. Tam, kde chybí, pohled automaticky přejde na hodinovou předpověď srážek, takže stále dostanete použitelný nowcast."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Při plachtění jde především o stoupající vzduch. Tento pohled ukazuje výšku konvektivní mezní vrstvy – jak vysoko může termika vynést kluzák nebo padákový kluzák, než stoupání ustane – spolu s tím, jak nestabilní je vzduch (CAPE a lifted index), základnou kupovité oblačnosti, která uzavírá užitečné pásmo, a větrem na hladinách, na kterých skutečně létáte. Vše se počítá živě z Open-Meteo, po celém světě. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Strop a síla termiky",
            "text": "Výška mezní vrstvy je strop, do kterého termika vystoupá; ve spojení s instabilitou dává rychlý odhad (od slabé po silnou termiku), jak vysoko a jak rázně se dnes bude stoupat."
          },
          {
            "label": "Nejlepší okno",
            "text": "Termika se buduje s prohříváním země a k večeru slábne – stránka vybírá nejlepší souvislé okno dne a jeho vrcholovou výšku, abyste mohli naplánovat, kdy odstartovat."
          },
          {
            "label": "Vítr ve výšce",
            "text": "Vítr u země a na hladinách 925 a 850 hPa, abyste mohli posoudit snos a zda je den vhodný k létání, nebo ve výšce rozfoukaný."
          }
        ]
      },
      "faq": [
        {
          "q": "Co dělá dobrý den pro plachtění?",
          "a": "Mocná konvektivní mezní vrstva (vysoký strop termiky) ve spojení s dostatečnou instabilitou, aby byla termika vztlaková, mírný vítr, aby ji netrhal, a základna oblačnosti dostatečně vysoká, aby dala užitečné pracovní pásmo. Tento pohled ukazuje všechny čtyři, takže den posoudíte na první pohled."
        },
        {
          "q": "Co je výška mezní vrstvy a proč na ní záleží?",
          "a": "Je to mocnost vzduchu promíchávaného stoupající termikou – v praxi strop, kam vás termika může vynést, než stoupání ustane. Vyšší mezní vrstva znamená vyšší stoupání a delší přeskoky mezi termikami, proto je pro plachtění hlavním číslem."
        },
        {
          "q": "Odkud pocházejí data pro plachtění?",
          "a": "Výška mezní vrstvy, CAPE, lifted index a vítr ve výšce se počítají z numerických předpovědních modelů prostřednictvím Open-Meteo, po celém světě. Jde o modelové vodítko aktualizované v průběhu dne – před letem vždy porovnejte s oficiální leteckou a místní předpovědí."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Horko je nebezpečné méně kvůli číslu na teploměru než kvůli tomu, co dělá s tělem – a to závisí na vlhkosti. Tento pohled ukazuje pocitovou teplotu a teplotu vlhkého teploměru, tedy hodnotu, která rozhoduje, jak dobře vás ještě dokáže pocení ochladit, a spojuje je do úrovně tepelné zátěže blízké WBGT od žádné po extrémní. Vše z Open-Meteo, po celém světě. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Pocitová teplota vs. vlhký teploměr",
            "text": "Pocitová teplota zahrnuje vlhkost, vítr a slunce; teplota vlhkého teploměru je tvrdá fyziologická hranice – bod, za nímž už pocení nedokáže tělo ochladit. Společně říkají, jak horko skutečně působí a jak je rizikové."
          },
          {
            "label": "Úroveň hodinu po hodině",
            "text": "Barevně kódovaná úroveň tepelné zátěže pro každou hodinu dne, takže vidíte, kdy přejde z mírné do vysoké nebo extrémní, a můžete naplánovat aktivitu na chladnější část dne."
          },
          {
            "label": "Výhled a doporučení",
            "text": "Pětidenní výhled denní špičkové tepelné zátěže plus zdravotní doporučení přizpůsobená každé úrovni – hydratace, stín a kdy zůstat uvnitř."
          }
        ]
      },
      "faq": [
        {
          "q": "Jaký je rozdíl mezi pocitovou teplotou a teplotou vlhkého teploměru?",
          "a": "Pocitová teplota je to, jak horko se zdá po zahrnutí vlhkosti, větru a slunce – údaj o komfortu. Teplota vlhkého teploměru je fyzikální hranice: nejnižší teplota, které tělo může dosáhnout pocením při aktuální vlhkosti. Vysoká vlhkost zvyšuje teplotu vlhkého teploměru a ochromuje ochlazování pocením, proto právě ona, nikoli teplota vzduchu, řídí skutečné nebezpečí horka."
        },
        {
          "q": "Co znamená úroveň tepelné zátěže?",
          "a": "Je to škála blízká WBGT od žádné přes mírnou, vysokou a velmi vysokou až po extrémní, odvozená hlavně z teploty vlhkého teploměru (nebo z pocitové teploty tam, kde vlhký teploměr není dostupný). Vyšší úrovně znamenají, že tělo hůře odvádí teplo, takže námaha se stává riskantní dříve – každá úroveň má odpovídající zdravotní doporučení."
        },
        {
          "q": "Odkud pocházejí data o tepelné zátěži?",
          "a": "Pocitová teplota a teplota vlhkého teploměru, vlhkost a UV se počítají z numerických předpovědních modelů prostřednictvím Open-Meteo, po celém světě, a z nich se odvozuje úroveň tepelné zátěže. Vše je modelové vodítko aktualizované v průběhu dne, nikoli náhrada oficiálních výstrah před horkem."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Zemědělské počasí je o kořenové zóně, nejen o obloze: jak teplá a jak mokrá je půda a zda déšť stačí tomu, co plodina transpiruje. Tento pohled ukazuje teplotu a vlhkost půdy v několika hloubkách, referenční evapotranspiraci (ET0, potřebu vody plodin) a srážky a poté vypočítá sedmidenní vodní bilanci – vše z Open-Meteo, po celém světě. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Půdní profil",
            "text": "Teplota a vlhkost půdy od povrchu až do 81 cm, takže vidíte, zda je seťové lůžko dostatečně teplé k setí a jak dobře je kořenová zóna zásobená vodou."
          },
          {
            "label": "Vodní bilance",
            "text": "Referenční ET0 versus srážky za příštích 7 dní – bilance déšť minus potřeba vody, která rozhoduje, zda půda vysychá a je nutná závlaha, nebo zda pole zůstávají mokrá."
          },
          {
            "label": "Postřik a mráz",
            "text": "Orientační podmínky pro postřik a polní práce podle větru a deště, plus upozornění na mráz v nadcházejících nocích, takže snos, splach a poškození chladem jsou vidět na první pohled."
          }
        ]
      },
      "faq": [
        {
          "q": "Co mi říká teplota a vlhkost půdy podle hloubky?",
          "a": "Povrchové vrstvy reagují rychle na slunce a déšť, zatímco hlubší vrstvy (až do 81 cm) se mění pomalu a ukazují skutečnou zásobu vody v kořenové zóně. Teplota půdy v hloubce setí rozhoduje, zda semena vyklíčí; hluboká vlhkost vám řekne, jakou má plodina rezervu, než pocítí sucho."
        },
        {
          "q": "Jak se počítá vodní bilance?",
          "a": "Jsou to celkové srážky minus referenční evapotranspirace (ET0 FAO) sečtené za sedmidenní výhled. ET0 je potřeba vody plodin z předpovědního modelu; když déšť zaostává za ní, je bilance záporná a půda vysychá, když ji déšť překročí, je bilance kladná a pole se doplňují."
        },
        {
          "q": "Nahrazuje to obchůzku vlastních polí?",
          "a": "Ne. Je to modelové vodítko z Open-Meteo – půda, ET0 a déšť pro mřížkovou buňku daného místa, aktualizované v průběhu dne. Místní typ půdy, sklon, odvodnění a fáze plodiny mění skutečný obraz, takže jej používejte k plánování a vždy ověřte v terénu."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Předpověď surfu vychází z mořského modelu pro pobřeží a odděluje části moře, na kterých surfařům záleží: čisté dlouhoperiodické vlnění, které tvoří surfovatelné vlny, místní vlnku větrné vlny, která se přes něj vrství, a teplotu vody, která rozhoduje o vašem neoprenu. Každý údaj je živě z mořského modelu Open-Meteo, po celém světě podél pobřeží. Tři věci, které je dobré zkontrolovat:",
        "groups": [
          {
            "label": "Vlny a kvalita",
            "text": "Signifikantní výška a perioda vln plus hrubý odhad kvality surfu – dlouhoperiodické vlnění o střední výšce boduje nejlépe, klidná voda nebo krátká větrná vlnka boduje nízko."
          },
          {
            "label": "Dlouhé vlnění vs. větrná vlna",
            "text": "Výška a perioda mrtvého vlnění oddělené od místně větrem hnané vlny, takže na první pohled rozeznáte čistý surf od rozfoukané vlnky."
          },
          {
            "label": "Směr a teplota",
            "text": "Směr vln na kompasu a teplota mořské hladiny, plus pětidenní výhled vln, takže přicházející vlnění je vidět s předstihem."
          }
        ]
      },
      "faq": [
        {
          "q": "Podle čeho v předpovědi poznat dobrý surf?",
          "a": "Hledejte slušnou výšku vln ve spojení s dlouhou periodou. Vlnění 1,5 m při 14 sekundách je čistý, silný surf; stejná výška při 5 sekundách je krátká, neuspořádaná větrná vlna. Rozdělení na dlouhé vlnění a větrnou vlnu ukazuje, jak velkou část moře tvoří organizované mrtvé vlnění."
        },
        {
          "q": "Jaký je rozdíl mezi dlouhým vlněním a větrnou vlnou?",
          "a": "Dlouhé vlnění je dlouhoperiodická energie, která doputovala od vzdálených bouří a přichází jako čisté, uspořádané vlny – dobrý surf. Větrná vlna je krátkoperiodická vlnka zvedaná místním větrem na povrchu dlouhého vlnění. Vyšší podíl dlouhého vlnění znamená čistší, lépe surfovatelné vlny."
        },
        {
          "q": "Odkud pocházejí data o surfu?",
          "a": "Výška, perioda, dlouhé vlnění, větrná vlna, směr vln a teplota mořské hladiny pocházejí z mořského modelu Open-Meteo, aktualizovaného v průběhu dne. Pokrývá pobřeží a otevřený oceán, takže vnitrozemské body žádná data nezobrazí."
        }
      ]
    }
  },
  "sk": {
    "mountain": {
      "intro": {
        "lead": "Horské počasie je v skutočnosti o nadmorskej výške: v údolí môže byť mierne, kým na vrchole zúri fujavica. Táto stránka sleduje výšku nulovej izotermy (izoterma 0 °C), modelovú snehovú hranicu a teplotu a vietor v každom výškovom pásme nad daným miestom – výška každého pásma je prevzatá z geopotenciálnej výšky modelu, takže je to skutočná hladina, a nie pevný odhad teplotného gradientu. Všetko z Open-Meteo, po celom svete. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Nulová izoterma a snehová hranica",
            "text": "Výška hladiny 0 °C a nadmorská výška, v ktorej padajúce zrážky prechádzajú na sneh – dve čísla, ktoré rozhodujú o tom, či vo výškach prší alebo sneží a kde dnes leží snehová hranica."
          },
          {
            "label": "Podmienky podľa nadmorskej výšky",
            "text": "Teplota a vietor v každom pásme od vlastnej nadmorskej výšky miesta až po vysokohorské hladiny, takže si prečítate podmienky vo výške, do ktorej sa skutočne chystáte."
          },
          {
            "label": "Výhľad sneženia",
            "text": "7-dňový výhľad sneženia a teploty, aby prichádzajúci sneh a chladné obdobia boli viditeľné na prvý pohľad."
          }
        ]
      },
      "faq": [
        {
          "q": "Čo je nulová izoterma a prečo na nej záleží?",
          "a": "Nulová izoterma je nadmorská výška izotermy 0 °C. Nad ňou sú teploty pod bodom mrazu a padajúce zrážky sú sneh; pod ňou je to dážď. V horách rozhoduje o snehovej hranici, lavínových podmienkach a o tom, či je chodník zľadovatený – preto je často tým najužitočnejším jediným číslom."
        },
        {
          "q": "Ako sa vypočíta teplota vo výške?",
          "a": "Pochádza z tlakových hladín modelu počasia a presná výška každého pásma je geopotenciálna výška modelu pre danú tlakovú hladinu – skutočná nadmorská výška tejto hladiny dnes, nie pevný predpoklad teplotného gradientu. Preto sa výšky pásiem zo dňa na deň mierne posúvajú."
        },
        {
          "q": "Je toto predpoveď pre konkrétny vrchol?",
          "a": "Je to výškový profil nad daným miestom: podmienky vo vlastnej nadmorskej výške miesta plus každé vyššie pásmo. Pre konkrétny vrchol si prečítajte pásmo najbližšie jeho výške. Všetko sú orientačné modelové hodnoty z Open-Meteo, aktualizované počas dňa."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Zrážkový nowcast odpovedá na jednu veľmi praktickú otázku: budem v najbližšej hodine či dvoch potrebovať dáždnik? Táto stránka vychádza z 15-minútovej série zrážok Open-Meteo, aby vám povedala, či práve teraz prší, približne kedy sa očakáva začiatok alebo koniec dažďa, ako silný bude a hodinovú pravdepodobnosť dažďa potom. Po celom svete, a tam, kde jemné údaje nie sú publikované, prechádza na hodinovú predpoveď. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Prší práve teraz?",
            "text": "Jasný stavový údaj pre tento moment, s aktuálnou intenzitou – slabý, mierny alebo silný – a intenzitou zrážok v mm/h."
          },
          {
            "label": "Načasovanie začiatku a konca",
            "text": "15-minútová časová os ukazuje, kedy sa očakáva začiatok najbližšieho dažďa a kedy by mal poľaviť, so značkami na stĺpcoch, takže načasovanie je zrejmé na prvý pohľad."
          },
          {
            "label": "Hodinová pravdepodobnosť dažďa",
            "text": "Výhľad pravdepodobnosti dažďa hodinu po hodine, ktorý rozširuje obraz ďalej do dňa, keď 2-hodinové okno nowcastu skončí."
          }
        ]
      },
      "faq": [
        {
          "q": "Bude v najbližšej hodine pršať?",
          "a": "Presne na to nowcast slúži. Stavová dlaždica vám povie, či práve teraz padá dážď, a ak je sucho, časová os odhadne, za koľko minút sa očakáva začiatok dažďa. Nad dve hodiny použite stĺpce hodinovej pravdepodobnosti dažďa."
        },
        {
          "q": "Aké presné je načasovanie?",
          "a": "Krátkodobé načasovanie je zvyčajne dobré s presnosťou 10 – 20 minút, ale môže sa posunúť, najmä pri konvektívnych prehánkach a búrkach, ktoré rýchlo vznikajú a zanikajú. Časy začiatku a konca berte ako najlepší odhad a s blížiacim sa momentom ich prekontrolujte."
        },
        {
          "q": "Prečo sa niekedy namiesto 15-minútových krokov zobrazuje hodinový pohľad?",
          "a": "15-minútová séria zrážok nie je publikovaná pre každý model alebo región. Tam, kde chýba, stránka automaticky prejde na hodinovú predpoveď zrážok, takže stále dostanete použiteľný nowcast."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Pri plachtení ide predovšetkým o vzduch, ktorý stúpa. Táto stránka sleduje výšku konvektívnej hraničnej vrstvy – ako vysoko môžu termiky vyniesť vetroň alebo padákový klzák, kým stúpanie neustane – spolu s tým, aký instabilný je vzduch (CAPE a lifted index), základňu kumulov, ktorá uzatvára využiteľné pásmo, a vietor na hladinách, na ktorých skutočne letíte. Všetko sa počíta naživo z Open-Meteo, po celom svete. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Strop termiky a sila",
            "text": "Výška hraničnej vrstvy je strop, do ktorého termiky stúpajú; v spojení s instabilitou dáva rýchly odhad od slabého po silné, ako vysoké a ako výrazné dnes stúpanie bude."
          },
          {
            "label": "Najlepšie okno",
            "text": "Termika vzniká, keď sa zem ohrieva, a k večeru slabne – stránka vyberá najlepšie súvislé okno dňa a jeho vrcholovú výšku, aby ste si mohli naplánovať, kedy štartovať."
          },
          {
            "label": "Vietor vo výške",
            "text": "Vietor pri povrchu a na hladinách 925 a 850 hPa, takže posúdite unášanie vetrom a to, či je deň vhodný na lietanie, alebo je vo výške príliš veterno."
          }
        ]
      },
      "faq": [
        {
          "q": "Čo robí dobrý deň na plachtenie?",
          "a": "Hlboká konvektívna hraničná vrstva (vysoký strop termiky) v spojení s dostatočnou instabilitou, aby termiky mali dostatočný vztlak, mierny vietor, aby ich neroztrhal, a základňa oblačnosti dostatočne vysoko, aby poskytla využiteľné pracovné pásmo. Tento pohľad zobrazuje všetky štyri, takže deň posúdite na prvý pohľad."
        },
        {
          "q": "Čo je výška hraničnej vrstvy a prečo na nej záleží?",
          "a": "Je to hrúbka vzduchu, ktorý premiešavajú stúpajúce termiky – v praxi strop, do ktorého vás termika môže vyniesť, kým stúpanie neustane. Vyššia hraničná vrstva znamená vyššie výstupy a viac kĺzania medzi termikami, preto je to hlavné číslo pre plachtenie."
        },
        {
          "q": "Odkiaľ pochádzajú údaje pre plachtenie?",
          "a": "Výška hraničnej vrstvy, CAPE, lifted index a vietor vo výške sa počítajú z numerických modelov počasia cez Open-Meteo, po celom svete. Ide o orientačné modelové hodnoty aktualizované počas dňa – pred letom vždy overte oficiálnu leteckú a lokálnu predpoveď."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Horúčava je nebezpečná menej pre číslo na teplomere než pre to, čo robí telu – a to závisí od vlhkosti. Táto stránka sleduje pocitovú teplotu a teplotu mokrého teplomera, hodnotu, ktorá rozhoduje o tom, ako dobre vás potenie ešte dokáže ochladiť, a spája ich do úrovne tepelnej záťaže blízkej WBGT od žiadnej po extrémnu. Všetko z Open-Meteo, po celom svete. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Pocitovo vs. mokrý teplomer",
            "text": "Pocitová teplota zahŕňa vlhkosť, vietor a slnko; teplota mokrého teplomera je tvrdá fyziologická hranica – bod, za ktorým už potenie nedokáže telo ochladiť. Spolu hovoria, ako horúčavu skutočne vnímame a aká je riziková."
          },
          {
            "label": "Úroveň hodinu po hodine",
            "text": "Farebne kódovaná úroveň tepelnej záťaže pre každú hodinu dňa, takže vidíte, kedy prechádza z miernej do vysokej alebo extrémnej, a aktivity si naplánujete na chladnejšie časti dňa."
          },
          {
            "label": "Výhľad a odporúčania",
            "text": "5-dňový výhľad denného maxima tepelnej záťaže plus zdravotné odporúčania prispôsobené každej úrovni – hydratácia, tieň a kedy zostať vnútri."
          }
        ]
      },
      "faq": [
        {
          "q": "Aký je rozdiel medzi pocitovou teplotou a teplotou mokrého teplomera?",
          "a": "Pocitová teplota je to, ako horúco sa zdá po zahrnutí vlhkosti, vetra a slnka – komfortná hodnota. Teplota mokrého teplomera je fyzikálna hranica: najchladnejšie, na čo sa telo dokáže dostať potením pri aktuálnej vlhkosti. Vysoká vlhkosť tlačí mokrý teplomer nahor a ochromuje ochladzovanie potom, preto práve ona, a nie teplota vzduchu, určuje skutočné nebezpečenstvo horúčavy."
        },
        {
          "q": "Čo znamená úroveň tepelnej záťaže?",
          "a": "Je to škála blízka WBGT od žiadnej cez miernu, vysokú a veľmi vysokú po extrémnu, odvodená najmä z teploty mokrého teplomera (alebo z pocitovej teploty tam, kde mokrý teplomer nie je dostupný). Vyššie úrovne znamenajú, že telo odvádza teplo menej účinne, takže námaha sa stáva riskantnou skôr – každá úroveň prichádza so zodpovedajúcimi zdravotnými odporúčaniami."
        },
        {
          "q": "Odkiaľ pochádzajú údaje o tepelnej záťaži?",
          "a": "Pocitová teplota a teplota mokrého teplomera, vlhkosť a UV sa počítajú z numerických modelov počasia cez Open-Meteo, po celom svete, a úroveň tepelnej záťaže je z nich odvodená. Všetko sú orientačné modelové hodnoty aktualizované počas dňa, nie náhrada za oficiálne výstrahy pred horúčavou."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Poľnohospodárske počasie je o koreňovej zóne, nielen o oblohe: aká teplá a aká vlhká je pôda a či dážď stačí nahrádzať vodu, ktorú plodina vyparí. Táto stránka sleduje teplotu a vlhkosť pôdy vo viacerých hĺbkach, referenčnú evapotranspiráciu (ET0, potreba vody plodín) a zrážky, a potom vypočíta 7-dňovú vodnú bilanciu – všetko z Open-Meteo, po celom svete. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Pôdny profil",
            "text": "Teplota a vlhkosť pôdy od povrchu až do hĺbky 81 cm, takže vidíte, či je sejbové lôžko dostatočne teplé na sejbu a ako dobre je koreňová zóna zásobená vodou."
          },
          {
            "label": "Vodná bilancia",
            "text": "Referenčná ET0 oproti zrážkam počas nasledujúcich 7 dní – bilancia zrážok mínus potreba, ktorá rozhoduje o tom, či pôda vysychá a je potrebné zavlažovanie, alebo polia zostávajú mokré."
          },
          {
            "label": "Postrek a mráz",
            "text": "Približné okno na postrek a poľné práce z vetra a dažďa, plus sledovanie mrazu na nadchádzajúce noci, aby úlet postreku, splach a mrazové poškodenie boli viditeľné na prvý pohľad."
          }
        ]
      },
      "faq": [
        {
          "q": "Čo mi hovorí teplota a vlhkosť pôdy podľa hĺbky?",
          "a": "Povrchové vrstvy rýchlo reagujú na slnko a dážď, kým hlbšie vrstvy (až do 81 cm) sa menia pomaly a ukazujú skutočnú vodnú zásobu v koreňovej zóne. Teplota pôdy v sejbovej hĺbke rozhoduje o tom, či semená vyklíčia; hlboká vlhkosť vám povie, akú rezervu má plodina, kým pocíti sucho."
        },
        {
          "q": "Ako sa počíta vodná bilancia?",
          "a": "Sú to celkové zrážky mínus referenčná evapotranspirácia (ET0 FAO) sčítané za 7-dňový výhľad. ET0 je potreba vody plodín z modelu počasia; keď dážď zaostáva za ňou, bilancia je záporná a pôda vysychá, keď ju dážď prekračuje, bilancia je kladná a polia sa dopĺňajú."
        },
        {
          "q": "Je toto náhrada za obhliadku vlastných polí?",
          "a": "Nie. Sú to orientačné modelové hodnoty z Open-Meteo – pôda, ET0 a dážď pre mriežkovú bunku daného miesta, aktualizované počas dňa. Miestny typ pôdy, sklon, drenáž a fáza plodiny menia skutočný obraz, preto ho použite na plánovanie a vždy overte na mieste."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Predpoveď surfovania vychádza z morského modelu pre pobrežie a oddeľuje časti mora, na ktorých surferovi záleží: čisté dlhoperiodické mŕtve vlnenie, ktoré vytvára vlny vhodné na surfovanie, miestne čerenie veternej vlny sediace na jeho vrchu a teplotu vody, ktorá rozhoduje o vašom neopréne. Každá hodnota je naživo z morského modelu Open-Meteo, po celom svete pozdĺž pobreží. Tri veci, ktoré si treba všimnúť:",
        "groups": [
          {
            "label": "Vlny a kvalita",
            "text": "Signifikantná výška a perióda vĺn plus hrubý odhad kvality surfu – dlhoperiodické mŕtve vlnenie s miernou výškou dostáva najlepšie hodnotenie, hladká voda alebo krátke veterné čerenie dostávajú nízke hodnotenie."
          },
          {
            "label": "Mŕtve vlnenie vs. veterná vlna",
            "text": "Výška a perióda mŕtveho vlnenia oddelená od miestne vetrom hnanej vlny, takže rozlíšite čistý surf od prefúknutého čerenia na prvý pohľad."
          },
          {
            "label": "Smer a teplota",
            "text": "Smer vĺn na kompase a teplota morskej hladiny, plus 5-dňový výhľad vĺn, aby prichádzajúce mŕtve vlnenie bolo viditeľné s predstihom."
          }
        ]
      },
      "faq": [
        {
          "q": "Podľa čoho v predpovedi spoznať dobrý surf?",
          "a": "Hľadajte dostatočnú výšku vĺn v spojení s dlhou periódou. Mŕtve vlnenie 1,5 m pri 14 sekundách je čistý, silný surf; rovnaká výška pri 5 sekundách je krátka, neusporiadaná veterná vlna. Rozdelenie na mŕtve vlnenie a veternú vlnu ukazuje, aká časť mora je usporiadané mŕtve vlnenie."
        },
        {
          "q": "Aký je rozdiel medzi mŕtvym vlnením a veternou vlnou?",
          "a": "Mŕtve vlnenie je dlhoperiodická energia, ktorá precestovala od vzdialených búrok a prichádza ako čisté, usporiadané vlny – dobrý surf. Veterná vlna je krátkoperiodické čerenie, ktoré miestny vietor zdvíha navrchu mŕtveho vlnenia. Vyšší podiel mŕtveho vlnenia znamená čistejšie, lepšie surfovateľné vlny."
        },
        {
          "q": "Odkiaľ pochádzajú údaje o surfe?",
          "a": "Výška vĺn, perióda, mŕtve vlnenie, veterná vlna, smer a teplota morskej hladiny pochádzajú z morského modelu Open-Meteo, aktualizovaného počas dňa. Pokrýva pobrežia a otvorený oceán, takže pre vnútrozemské body sa žiadne údaje nezobrazujú."
        }
      ]
    }
  },
  "hu": {
    "mountain": {
      "intro": {
        "lead": "A hegyi időjárás valójában a magasságról szól: egy völgy enyhe lehet, miközben a csúcson hóvihar tombol. Ez a nézet megmutatja a fagyási szint magasságát (a 0 °C-os izotermát), egy modellezett hóhatárt, valamint a hőmérsékletet és a szelet a helyszín feletti egyes magassági sávokban – minden sáv magassága a modell geopotenciál-magasságából származik, így a valós szint, nem egy rögzített hőmérsékletgradiens-becslés. Mind az Open-Meteótól, világszerte. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Fagyási szint és hóhatár",
            "text": "A 0 °C-os szint magassága és az a magasság, amelyen a hulló csapadék hóba vált – a két szám, amely eldönti, hogy odafent eső vagy hó esik-e, és hogy hol húzódik ma a hóhatár."
          },
          {
            "label": "Viszonyok magasság szerint",
            "text": "Hőmérséklet és szél az egyes sávokban a helyszín saját magasságától a magashegyi szintekig, így leolvashatja a viszonyokat abban a magasságban, ahová ténylegesen tart."
          },
          {
            "label": "Havazási előrejelzés",
            "text": "Egy 7 napos havazási és hőmérsékleti előrejelzés, hogy a közeledő havazás és a hidegbetörések egy pillantással láthatók legyenek."
          }
        ]
      },
      "faq": [
        {
          "q": "Mi a fagyási szint, és miért fontos?",
          "a": "A fagyási szint a 0 °C-os izoterma magassága. Felette a hőmérséklet fagypont alatti, és a hulló csapadék hó; alatta eső. A hegyekben ez dönti el a hóhatárt, a lavinaviszonyokat és azt, hogy egy ösvény jeges-e – így gyakran ez a leghasznosabb adat."
        },
        {
          "q": "Hogyan határozzák meg a magassági hőmérsékletet?",
          "a": "Az időjárási modell nyomásiszint-mezőiből származik, és minden sáv pontos magassága a modell geopotenciál-magassága az adott nyomásszinthez – az adott szint mai valós magassága, nem egy rögzített hőmérsékletgradiens-feltételezés. Ezért tolódnak el a sávok magasságai kissé napról napra."
        },
        {
          "q": "Ez egy adott csúcsra vonatkozó előrejelzés?",
          "a": "Ez a helyszín feletti magassági profil: a hely saját magasságán uralkodó viszonyok, plusz minden magasabb sáv. Egy adott csúcshoz olvassa le a csúcsmagasságához legközelebbi sávot. Minden modellalapú iránymutatás az Open-Meteótól, a nap folyamán frissül."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Az eső-nowcast egyetlen nagyon gyakorlati kérdésre válaszol: kell-e esernyő a következő egy-két órában? Ez a nézet az Open-Meteo 15 perces csapadéksorozata alapján megmondja, esik-e épp most, nagyjából mikor várható az eső kezdete vagy elállása, mennyire erősödik, és hogy mekkora óráról órára az eső esélye ezután. Világszerte működik, és ahol a finom felbontású adat nem elérhető, az óránkénti előrejelzést használja. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Esik most?",
            "text": "Egyértelmű állapotjelzés erre a pillanatra, az aktuális intenzitással – gyenge, mérsékelt vagy erős – és a csapadékintenzitással mm/h-ban."
          },
          {
            "label": "Kezdés és elállás időzítése",
            "text": "A 15 perces idővonal megmutatja, mikor várható a következő eső kezdete és mikor hagy várhatóan alább, jelölőkkel az oszlopokon, hogy az időzítés egy pillantással nyilvánvaló legyen."
          },
          {
            "label": "Az eső óránkénti esélye",
            "text": "Egy óráról órára megadott esővalószínűség-előrejelzés, amely a nap későbbi részére is kitekintést ad, miután a 2 órás nowcast-időablak lejár."
          }
        ]
      },
      "faq": [
        {
          "q": "Fog-e esni a következő órában?",
          "a": "Pontosan erre való a nowcast. Az állapotjelző megmondja, hogy esik-e épp most, és ha száraz, az idővonal megbecsüli, hány perc múlva várható az eső kezdete. Két órán túl használja az óránkénti esővalószínűség-oszlopokat."
        },
        {
          "q": "Mennyire pontos az időzítés?",
          "a": "A rövid távú időzítés általában 10–20 percen belül jó, de eltolódhat, különösen a gyorsan kialakuló és feloszló konvektív záporok és zivatarok esetén. Tekintse a kezdés és elállás időpontokat legjobb becslésnek, és ellenőrizze újra, ahogy a pillanat közeledik."
        },
        {
          "q": "Miért mutat néha óránkénti nézetet a 15 perces lépések helyett?",
          "a": "A 15 perces csapadéksorozat nem minden modellhez vagy régióhoz elérhető. Ahol hiányzik, a nézet elegánsan visszalép az óránkénti csapadék-előrejelzésre, így továbbra is használható nowcastot kap."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "A vitorlázórepülés a felszálló levegőről szól. Ez a nézet megmutatja a konvektív határréteg magasságát – hogy milyen magasra vihetik a termikek egy vitorlázógépet vagy siklóernyőt, mielőtt az emelés megszűnik –, valamint azt, hogy mennyire instabil a levegő (CAPE és az emelt index), a gomolyfelhő-alapot, amely lezárja a hasznos sávot, és a szelet azokon a szinteken, ahol ténylegesen repül. Minden értéket élőben számítunk az Open-Meteo adataiból, világszerte. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Termikcsúcs és erősség",
            "text": "A határréteg magassága az a plafon, ameddig a termikek felkúsznak; az instabilitással párosítva gyors, gyenge-erős becslést ad arról, milyen magasra juthat és milyen erős emelésre számíthat ma."
          },
          {
            "label": "Legjobb időablak",
            "text": "A termikek a talaj melegedésével épülnek fel, és este felé elhalnak – az oldal kiválasztja a nap legjobb összefüggő időablakát és annak csúcsmagasságát, hogy megtervezhesse, mikor szálljon fel."
          },
          {
            "label": "Magassági szél",
            "text": "Szél a felszínen, valamint a 925 és 850 hPa szinteken, hogy megítélhesse az elsodródást, és hogy a nap repülhető-e, vagy magasban túl szeles."
          }
        ]
      },
      "faq": [
        {
          "q": "Mitől lesz jó egy vitorlázórepülési nap?",
          "a": "Egy mély konvektív határréteg (magas termikcsúcs) elegendő instabilitással párosulva, hogy a termikek elég erősek legyenek, mérsékelt szelekkel, hogy ne szakadjanak szét, és elég magas felhőalappal, hogy hasznos munkasávot adjon. Ez a nézet mind a négyet megmutatja, így egy pillantással megítélheti a napot."
        },
        {
          "q": "Mi a határréteg magassága, és miért fontos?",
          "a": "Ez annak a levegőrétegnek a vastagsága, amelyet a felszálló termikek kevernek – a gyakorlatban az a plafon, ameddig egy termik felvihet, mielőtt az emelés megszűnik. A magasabb határréteg nagyobb magasságnyerést és több siklást jelent a termikek között, ezért ez a vitorlázórepülés meghatározó száma."
        },
        {
          "q": "Honnan származnak a vitorlázórepülési adatok?",
          "a": "A határréteg magasságát, a CAPE-t, az emelt indexet és a magassági szeleket numerikus időjárási modellekből, az Open-Meteo révén számítjuk ki, világszerte. Ez a nap folyamán frissülő modellalapú iránymutatás – repülés előtt mindig vesse össze a hivatalos repülési és helyi előrejelzéssel."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "A hőség nem annyira a hőmérőn látható szám miatt veszélyes, hanem amiatt, amit a szervezettel tesz – és ez a páratartalomtól függ. Ez a nézet megmutatja a hőérzet szerinti hőmérsékletet és a nedves hőmérő szerinti hőmérsékletet, azt az értéket, amely eldönti, mennyire tud még hűteni az izzadás, és ezeket egy WBGT-közeli hőterhelési szintté olvasztja össze az elhanyagolhatótól a szélsőségesig. Mind az Open-Meteótól, világszerte. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Hőérzet a nedves hőmérővel szemben",
            "text": "A hőérzet szerinti hőmérséklet beleszámítja a páratartalmat, szelet és napsütést; a nedves hőmérő szerinti hőmérséklet a kemény élettani határ – az a pont, amelyen túl az izzadás már nem tudja hűteni a testet. Együtt megmondják, hogyan érződik valójában a hőség, és mennyire kockázatos."
          },
          {
            "label": "Óráról órára megadott szint",
            "text": "Színkóddal jelölt hőterhelési szint a nap minden órájára, így láthatja, mikor lép át mérsékeltből magasba vagy szélsőségesbe, és a hűvösebb időablakok köré időzítheti a tevékenységet."
          },
          {
            "label": "Előrejelzés és tanácsok",
            "text": "Egy 5 napos előrejelzés a napi csúcshőterhelésről, plusz az egyes szintekhez igazított egészségügyi tanácsok – hidratálás, árnyék és hogy mikor maradjon beltéren."
          }
        ]
      },
      "faq": [
        {
          "q": "Mi a különbség a hőérzet és a nedves hőmérő szerinti hőmérséklet között?",
          "a": "A hőérzet szerinti hőmérséklet azt fejezi ki, mennyire tűnik forrónak, ha a páratartalmat, szelet és napsütést beleszámítjuk – egy komfortérték. A nedves hőmérő szerinti hőmérséklet fizikai határ: a leghűvösebb, amit a test az adott páratartalom mellett izzadással elérhet. A magas páratartalom felnyomja a nedves hőmérőt, és megbénítja az izzadásos hűtést, ezért ez határozza meg a valódi hőségveszélyt, nem a léghőmérséklet."
        },
        {
          "q": "Mit jelent a hőterhelési szint?",
          "a": "Ez egy WBGT-közeli skála az elhanyagolhatótól a mérsékelten, magason és nagyon magason át a szélsőségesig, amely főként a nedves hőmérő szerinti hőmérsékletből származik (vagy a hőérzet szerinti hőmérsékletből, ahol a nedves hőmérő nem elérhető). A magasabb szintek azt jelentik, hogy a test kevésbé hatékonyan adja le a hőt, így a megterhelés hamarabb válik kockázatossá – minden szinthez illő egészségügyi tanács tartozik."
        },
        {
          "q": "Honnan származnak a hőterhelési adatok?",
          "a": "A hőérzet szerinti és a nedves hőmérő szerinti hőmérsékletet, a páratartalmat és az UV-t numerikus időjárási modellekből, az Open-Meteo révén számítjuk ki, világszerte, és a hőterhelési szint ezekből származik. Minden a nap folyamán frissülő modellalapú iránymutatás, nem helyettesíti a hivatalos hőségriasztásokat."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "A mezőgazdasági időjárás a gyökérzónáról szól, nem csak az égboltról: hogy mennyire meleg és mennyire nedves a talaj, és hogy az eső lépést tart-e azzal, amit a növény elpárologtat. Ez a nézet megmutatja a talajhőmérsékletet és -nedvességet több mélységben, a referencia-párolgást (ET0, a növény vízigénye) és a csapadékot, majd kiszámítja a 7 napos vízmérleget – mind az Open-Meteótól, világszerte. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Talajprofil",
            "text": "Talajhőmérséklet és -nedvesség a felszíntől 81 cm mélységig, így láthatja, hogy a magágy elég meleg-e a vetéshez, és mennyire feltöltött vízzel a gyökérzóna."
          },
          {
            "label": "Vízmérleg",
            "text": "Referencia-ET0 a csapadék ellenében a következő 7 napban – a csapadék és a vízigény különbsége, amely eldönti, hogy a talaj kiszárad-e és öntözésre van szükség, vagy a táblák nedvesek maradnak."
          },
          {
            "label": "Permetezés és fagy",
            "text": "Egy hozzávetőleges, permetezésre és szántóföldi munkákra alkalmas időablak a szélből és esőből, plusz egy fagyfigyelő az előttünk álló éjszakákra, hogy az elsodródás, lemosódás és fagykár egy pillantással látható legyen."
          }
        ]
      },
      "faq": [
        {
          "q": "Mit árul el a talajhőmérséklet és -nedvesség mélység szerint?",
          "a": "A felszíni rétegek gyorsan reagálnak a napra és az esőre, míg a mélyebb rétegek (81 cm mélységig) lassan változnak, és a gyökérzóna valódi víztartalékát mutatják. A vetési mélységben mért talajhőmérséklet dönti el, hogy a magvak kicsíráznak-e; a mély nedvesség megmondja, mennyi tartaléka van a növénynek, mielőtt aszályt érezne."
        },
        {
          "q": "Hogyan számítják ki a vízmérleget?",
          "a": "Ez az összes csapadék mínusz a referencia-párolgás (ET0 FAO), összegezve a 7 napos előrejelzési időszakra. Az ET0 a növény vízigénye az időjárási modellből; amikor az eső elmarad tőle, az egyenleg negatív és a talaj kiszárad, amikor az eső meghaladja, az egyenleg pozitív és a táblák feltöltődnek."
        },
        {
          "q": "Ez helyettesíti a saját táblák bejárását?",
          "a": "Nem. Ez modellalapú iránymutatás az Open-Meteótól – talaj, ET0 és eső a helyszín rácscellájára, a nap folyamán frissül. A helyi talajtípus, lejtés, vízelvezetés és növényi fejlődési stádium megváltoztatja a valós képet, ezért használja tervezésre, és mindig erősítse meg a helyszínen."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "A szörf-előrejelzés a tengeri modell adatait dolgozza fel egy partszakaszra, és szétválasztja a tenger azon részeit, amelyek egy szörfös számára számítanak: a tiszta, hosszú periódusú alaphullámzást, amely lovagolható hullámokat teremt, a tetején ülő helyi szélhullám-fodrozódást, és a vízhőmérsékletet, amelytől a neoprénruha vastagsága függ. Minden érték élőben az Open-Meteo tengeri modelljéből, világszerte a partok mentén. Három dolgot érdemes megnézni:",
        "groups": [
          {
            "label": "Hullámok és minőség",
            "text": "Szignifikáns hullámmagasság és -periódus, plusz egy durva szörfminőség-becslés – a hosszú periódusú, mérsékelt magasságú alaphullámzás a legjobb, a sima víz vagy a rövid szélfodrozódás a legrosszabb."
          },
          {
            "label": "Alaphullámzás a szélhullám ellenében",
            "text": "Az alaphullámzás magassága és periódusa a helyileg szél keltette hullámtól elkülönítve, így egy pillantással megkülönböztetheti a tiszta szörföt a szélzilálta fodrozódástól."
          },
          {
            "label": "Irány és hőmérséklet",
            "text": "Hullámirány iránytűn és a tengerfelszín-hőmérséklet, plusz egy 5 napos hullám-előrejelzés, hogy a közeledő hullámzás előre látható legyen."
          }
        ]
      },
      "faq": [
        {
          "q": "Milyen értékek ígérnek jó szörföt?",
          "a": "Keressen tisztes hullámmagasságot hosszú periódussal párosítva. Egy 1,5 m-es alaphullámzás 14 másodpercnél tiszta, erőteljes szörf; ugyanaz a magasság 5 másodpercnél rövid, kusza szélhullám. Az alaphullámzás és a szélhullám aránya megmutatja, mennyire rendezett a tenger."
        },
        {
          "q": "Mi a különbség az alaphullámzás és a szélhullám között?",
          "a": "Az alaphullámzás hosszú periódusú energia, amely távoli viharokból utazott, és tiszta, rendezett hullámokként érkezik – ez a jó szörf. A szélhullám rövid periódusú fodrozódás, amelyet a helyi szél kelt a tetején. A nagyobb alaphullámzás-arány tisztább, szörfölhetőbb hullámokat jelent."
        },
        {
          "q": "Honnan származnak a szörf-adatok?",
          "a": "A hullámmagasság, periódus, alaphullámzás, szélhullám, irány és tengerfelszín-hőmérséklet az Open-Meteo tengeri modelljéből származik, a nap folyamán frissül. A partvonalakat és a nyílt óceánt fedi le, így a szárazföldi pontok nem mutatnak adatot."
        }
      ]
    }
  },
  "sv": {
    "mountain": {
      "intro": {
        "lead": "Bergsväder handlar egentligen om höjd: en dal kan vara mild medan toppen ligger i snöstorm. Den här vyn visar nollgradersnivåns höjd (0 °C-isotermen), en modellerad snögräns samt temperatur och vind i varje höjdskikt ovanför platsen – varje skikts höjd hämtad från modellens geopotentialhöjd, så det är den verkliga nivån snarare än en gissning utifrån en fast temperaturgradient. Allt från Open-Meteo, över hela världen. Tre saker att kolla:",
        "groups": [
          {
            "label": "Nollgrader och snögräns",
            "text": "Höjden på 0 °C-nivån och höjden där nederbörd övergår i snö – de två tal som avgör om det är regn eller snö uppe på höjden, och var snögränsen ligger idag."
          },
          {
            "label": "Förhållanden per höjd",
            "text": "Temperatur och vind i varje skikt från platsens egen höjd upp till högalpina nivåer, så att du kan läsa förhållandena på den höjd du faktiskt är på väg till."
          },
          {
            "label": "Snöfallsprognos",
            "text": "En 7-dygnsprognos för snöfall och temperatur så att inkommande snö och köldperioder syns med en blick."
          }
        ]
      },
      "faq": [
        {
          "q": "Vad är nollgradersnivån och varför spelar den roll?",
          "a": "Nollgradersnivån är höjden på 0 °C-isotermen. Ovanför den är temperaturen under noll och fallande nederbörd är snö; nedanför den är det regn. I bergen avgör den snögränsen, lavinförhållandena och om en led är isig – därför är den ofta det allra mest användbara talet."
        },
        {
          "q": "Hur räknas temperaturen på höjd ut?",
          "a": "Den kommer från vädermodellens trycknivåfält, och varje skikts exakta höjd är modellens geopotentialhöjd för den trycknivån – den verkliga höjden för den nivån idag, inte ett fast antagande om temperaturgradient. Det är därför skiktens höjder skiftar en aning från dag till dag."
        },
        {
          "q": "Är detta en prognos för en specifik topp?",
          "a": "Det är höjdprofilen ovanför platsen: förhållanden vid platsens egen höjd plus varje högre skikt. För en specifik topp, läs skiktet närmast dess topphöjd. Allt är modellvägledning från Open-Meteo som uppdateras under dagen."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "En regnprognos i realtid svarar på en mycket praktisk fråga: behöver jag ett paraply den närmaste timmen eller två? Den här vyn använder Open-Meteos 15-minutersserie för nederbörd för att tala om huruvida det regnar just nu, ungefär när regnet väntas börja eller sluta, hur kraftigt det blir och timvis regnrisk därefter. Över hela världen, och använder timprognosen där de mer detaljerade data inte publiceras. Tre saker att kolla:",
        "groups": [
          {
            "label": "Regnar det nu?",
            "text": "En tydlig statusavläsning för det här ögonblicket, med aktuell intensitet – lätt, måttlig eller kraftig – och nederbördsintensiteten i mm/h."
          },
          {
            "label": "Start- och sluttider",
            "text": "15-minuterstidslinjen visar när nästa regn väntas börja och när det bör avta, med markörer på staplarna så att tidpunkten är uppenbar med en blick."
          },
          {
            "label": "Timvis regnrisk",
            "text": "En regnsannolikhetsprognos timme för timme som utökar bilden längre in på dagen när 2-timmarsfönstret tar slut."
          }
        ]
      },
      "faq": [
        {
          "q": "Kommer det att regna den närmaste timmen?",
          "a": "Det är precis vad en realtidsprognos är till för. Statusrutan talar om huruvida regn faller just nu, och om det är uppehåll uppskattar tidslinjen hur många minuter tills regn väntas börja. För tiden efter två timmar använder du staplarna för timvis regnrisk."
        },
        {
          "q": "Hur träffsäker är tidsangivelsen?",
          "a": "Kortsiktig tidsangivelse är oftast bra inom 10–20 minuter men kan förskjutas, särskilt vid konvektiva skurar och åska som bildas och löser upp sig snabbt. Betrakta start- och sluttiderna som en bästa uppskattning och kontrollera igen när ögonblicket närmar sig."
        },
        {
          "q": "Varför visas ibland en timvis vy i stället för 15-minuterssteg?",
          "a": "15-minutersserien för nederbörd publiceras inte för varje modell eller region. Där den saknas går vyn smidigt över till den timvisa nederbördsprognosen så att du fortfarande får en användbar realtidsprognos."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Segelflyg handlar helt om luften som stiger. Den här vyn visar det konvektiva gränsskiktets höjd – hur högt termik kan bära ett segelflygplan eller en skärm innan lyftkraften avtar – tillsammans med hur instabil luften är (CAPE och lyftindex), cumulusmolnbasen som begränsar det användbara höjdintervallet och vinden på de nivåer du faktiskt flyger. Allt beräknas i realtid från Open-Meteo, över hela världen. Tre saker att kolla:",
        "groups": [
          {
            "label": "Termiktak och styrka",
            "text": "Gränsskiktets höjd är taket termiken stiger till; parad med instabilitet ger den en snabb bedömning från svag till stark av hur högt termiken når och hur kraftig den blir idag."
          },
          {
            "label": "Bästa fönstret",
            "text": "Termik byggs upp när marken värms och avtar mot kvällen – sidan plockar ut dagens bästa sammanhängande fönster och dess topphöjd så att du kan planera när du ska starta."
          },
          {
            "label": "Vind på höjd",
            "text": "Vind vid marken och på nivåerna 925 och 850 hPa, så att du kan bedöma avdrift och om dagen är flygbar eller bortblåst på höjden."
          }
        ]
      },
      "faq": [
        {
          "q": "Vad gör en bra segelflygdag?",
          "a": "Ett djupt konvektivt gränsskikt (högt termiktak) parat med tillräcklig instabilitet så att termiken är bärig, måttliga vindar så att den inte slits sönder, och en molnbas hög nog att ge ett användbart höjdintervall att flyga i. Den här vyn visar alla fyra så att du kan bedöma dagen med en blick."
        },
        {
          "q": "Vad är gränsskiktets höjd och varför spelar den roll?",
          "a": "Det är djupet av luft som rörs om av stigande termik – i praktiken taket en termikbubbla kan bära dig till innan lyftkraften avtar. Ett högre gränsskikt betyder högre stigningar och mer glidflygning mellan bubblorna, och därför är det nyckeltalet för segelflyg."
        },
        {
          "q": "Varifrån kommer segelflygdatan?",
          "a": "Gränsskiktets höjd, CAPE, lyftindex och vindar på höjd beräknas ur numeriska vädermodeller via Open-Meteo, över hela världen. Det är modellvägledning som uppdateras under dagen – dubbelkolla alltid den officiella flyg- och platsprognosen före flygning."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Värme är farlig mindre på grund av talet på termometern än på grund av vad den gör med kroppen – och det beror på luftfuktigheten. Den här vyn visar den upplevda temperaturen och våttemperaturen, det tal som avgör hur väl svettning fortfarande kan kyla dig, och smälter samman dem till en WBGT-nära värmestressnivå från ingen till extrem. Allt från Open-Meteo, över hela världen. Tre saker att kolla:",
        "groups": [
          {
            "label": "Känns som mot våttemperatur",
            "text": "Den upplevda temperaturen väger in luftfuktighet, vind och sol; våttemperaturen är den hårda fysiologiska gränsen – punkten bortom vilken svettning inte längre kan kyla kroppen. Tillsammans säger de hur värmen faktiskt känns och hur riskabel den är."
          },
          {
            "label": "Nivå timme för timme",
            "text": "En färgkodad värmestressnivå för varje timme på dygnet, så att du ser när den går från måttlig till hög eller extrem och kan förlägga aktiviteter till de svalare timmarna."
          },
          {
            "label": "Prognos och råd",
            "text": "En 5-dygnsprognos för dygnets högsta värmestress plus hälsoråd anpassade till varje nivå – vätska, skugga och när man bör hålla sig inomhus."
          }
        ]
      },
      "faq": [
        {
          "q": "Vad är skillnaden mellan upplevd temperatur och våttemperatur?",
          "a": "Upplevd temperatur är hur varmt det känns när luftfuktighet, vind och sol vägts in – ett komfortmått. Våttemperaturen är en fysisk gräns: det svalaste kroppen kan bli genom att svettas i den aktuella luftfuktigheten. Hög luftfuktighet driver upp våttemperaturen och lamslår svettkylningen, och det är därför den, inte lufttemperaturen, styr den verkliga värmefaran."
        },
        {
          "q": "Vad betyder värmestressnivån?",
          "a": "Det är en WBGT-nära skala från ingen via måttlig, hög och mycket hög till extrem, härledd huvudsakligen ur våttemperaturen (eller den upplevda temperaturen där våttemperatur saknas). Högre nivåer betyder att kroppen gör sig av med värme mindre effektivt, så ansträngning blir riskabel tidigare – varje nivå kommer med matchande hälsoråd."
        },
        {
          "q": "Varifrån kommer värmestressdatan?",
          "a": "Upplevd temperatur och våttemperatur, luftfuktighet och UV beräknas ur numeriska vädermodeller via Open-Meteo, över hela världen, och värmestressnivån härleds ur dem. Allt är modellvägledning som uppdateras under dagen, inte en ersättning för officiella värmevarningar."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Jordbruksväder handlar om rotzonen, inte bara himlen: hur varm och hur blöt jorden är, och om regnet håller jämna steg med vad grödan transpirerar. Den här vyn visar jordtemperatur och markfuktighet på flera djup, referensevapotranspirationen (ET0, grödans vattenbehov) och nederbörden, och räknar sedan ut vattenbalansen för 7 dygn – allt från Open-Meteo, över hela världen. Tre saker att kolla:",
        "groups": [
          {
            "label": "Jordprofil",
            "text": "Jordtemperatur och markfuktighet från ytan ner till 81 cm, så att du kan se om såbädden är varm nog att så i och hur väl rotzonen är laddad med vatten."
          },
          {
            "label": "Vattenbalans",
            "text": "Referens-ET0 mot nederbörd över de närmaste 7 dagarna – balansen regn minus behov som avgör om jorden torkar ut och bevattning behövs, eller om fälten förblir blöta."
          },
          {
            "label": "Sprutning och frost",
            "text": "Ett ungefärligt fönster för sprutning och fältarbete utifrån vind och nederbörd, plus en frostbevakning för nätterna framöver, så att avdrift, avspolning och köldskador syns med en blick."
          }
        ]
      },
      "faq": [
        {
          "q": "Vad säger jordtemperatur och markfuktighet per djup mig?",
          "a": "Ytlagren reagerar snabbt på sol och regn, medan djupare lager (ner till 81 cm) förändras långsamt och visar den verkliga vattenreserven i rotzonen. Jordtemperatur på sådjup avgör om fröna gror; djup fuktighet talar om hur mycket buffert grödan har innan den känner av torka."
        },
        {
          "q": "Hur beräknas vattenbalansen?",
          "a": "Det är total nederbörd minus referensevapotranspiration (ET0 FAO) summerad över 7-dygnsprognosen. ET0 är grödans vattenbehov från vädermodellen; när regnet inte räcker till blir balansen negativ och jorden torkar, när regnet överstiger den blir balansen positiv och markens vattenförråd fylls på."
        },
        {
          "q": "Är detta en ersättning för att inspektera mina egna fält?",
          "a": "Nej. Det är modellvägledning från Open-Meteo – jord, ET0 och regn för platsens rutcell, uppdaterat under dagen. Lokal jordart, lutning, dränering och grödans utvecklingsstadium ändrar den verkliga bilden, så använd det för att planera och bekräfta alltid på plats."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Surfprognosen läser marinmodellen för en kustlinje och skiljer ut de delar av sjön som betyder något för en surfare: den rena långperiodiga dyningen som skapar surfbara vågor, den lokala vindgenererade krabbsjön som ligger ovanpå den, och vattentemperaturen som avgör din våtdräkt. Alla värden kommer i realtid från Open-Meteos marinmodell och täcker kuster över hela världen. Tre saker att kolla:",
        "groups": [
          {
            "label": "Vågor och kvalitet",
            "text": "Signifikant våghöjd och period plus en grov bedömning av surfkvalitet – långperiodig dyning av måttlig höjd får högst betyg, spegelblankt vatten eller kort vindkrabbsjö får lågt."
          },
          {
            "label": "Dyning mot vindvåg",
            "text": "Grunddyningens höjd och period skild från den lokalt vinddrivna vågen, så att du kan skilja ren surf från sönderblåst krabbsjö med en blick."
          },
          {
            "label": "Riktning och temperatur",
            "text": "Vågriktning på en kompass och havsytetemperaturen, plus en 5-dygnsprognos för vågor så att den inkommande dyningen syns i förväg."
          }
        ]
      },
      "faq": [
        {
          "q": "Vad kännetecknar en bra surfprognos?",
          "a": "Leta efter en hyfsad våghöjd i kombination med en lång period. En dyning på 1,5 m med 14 sekunders period ger ren, kraftfull surf; samma höjd med 5 sekunders period är kort, rörig vindvåg. Uppdelningen dyning mot vindvåg visar hur mycket av sjön som är organiserad grunddyning."
        },
        {
          "q": "Vad är skillnaden mellan dyning och vindvåg?",
          "a": "Dyning är långperiodig energi som har färdats från avlägsna stormar och anländer som rena, ordnade vågor – den goda surfen. Vindvåg är kortperiodig krabbsjö som den lokala vinden reser ovanpå den. En högre andel dyning betyder renare, mer surfbara vågor."
        },
        {
          "q": "Varifrån kommer surfdatan?",
          "a": "Våghöjd, period, dyning, vindvåg, riktning och havsytetemperatur kommer från Open-Meteos marinmodell och uppdateras under dagen. Den täcker kustlinjer och öppet hav, så punkter inåt land visar inga data."
        }
      ]
    }
  },
  "da": {
    "mountain": {
      "intro": {
        "lead": "Bjergvejr handler i virkeligheden om højde: en dal kan være mild, mens toppen er i en snestorm. Denne visning aflæser frysepunktshøjden (0 °C-isotermen), en modelleret snegrænse samt temperatur og vind i hvert højdelag over stedet – hvert lags højde er taget fra modellens geopotentielle højde, så det er det reelle niveau frem for et fast gæt om temperaturens aftagen. Alt fra Open-Meteo, verden over. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Frysepunkt & snegrænse",
            "text": "Højden af 0 °C-niveauet og den højde, hvor faldende nedbør bliver til sne – de to tal, der afgør, om det er regn eller sne højt oppe, og hvor snegrænsen ligger i dag."
          },
          {
            "label": "Forhold efter højde",
            "text": "Temperatur og vind i hvert lag fra stedets egen højde op til højalpine niveauer, så du kan aflæse forholdene i den højde, du faktisk er på vej til."
          },
          {
            "label": "Snefaldsudsigt",
            "text": "En 7-dages sne- og temperaturudsigt, så indkommende sne og kuldeperioder er synlige med et enkelt blik."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvad er frysepunktshøjden, og hvorfor er den vigtig?",
          "a": "Frysepunktshøjden er højden af 0 °C-isotermen. Over den er temperaturen under frysepunktet, og faldende nedbør er sne; under den er det regn. I bjergene afgør den snegrænsen, lavineforholdene og om en sti er isglat – så det er ofte det allermest nyttige tal."
        },
        {
          "q": "Hvordan udregnes temperaturen i højden?",
          "a": "Den stammer fra vejrmodellens trykniveaufelter, og hvert lags præcise højde er modellens geopotentielle højde for det pågældende trykniveau – den reelle højde af det niveau i dag, ikke en fast antagelse om temperaturens aftagen. Derfor forskyder lagenes højder sig en smule fra dag til dag."
        },
        {
          "q": "Er dette en udsigt for en bestemt bjergtop?",
          "a": "Det er højdeprofilen over stedet: forhold i stedets egen højde plus hvert højere lag. For en bestemt top skal du læse det lag, der ligger nærmest dens tophøjde. Alt er modelvejledning fra Open-Meteo, opdateret gennem dagen."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "En regn-nowcast besvarer ét meget praktisk spørgsmål: skal jeg bruge en paraply i den næste time eller to? Denne visning aflæser Open-Meteos 15-minutters nedbørsserie for at fortælle dig, om det regner lige nu, cirka hvornår regn ventes at starte eller stoppe, hvor kraftig den bliver, og den timevise regnsandsynlighed derefter. Verden over, og den falder tilbage på timeudsigten, hvor de finkornede data ikke udgives. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Regner det nu?",
            "text": "En klar statusaflæsning for dette øjeblik, med den aktuelle intensitet – let, moderat eller kraftig – og nedbørsintensiteten i mm/h."
          },
          {
            "label": "Start- & stoptiming",
            "text": "15-minutters-tidslinjen viser, hvornår den næste regn ventes at begynde, og hvornår den ventes at aftage, med markører på søjlerne, så timingen er tydelig med et enkelt blik."
          },
          {
            "label": "Timevis regnsandsynlighed",
            "text": "En time-for-time regnsandsynlighedsudsigt, der forlænger billedet længere ind i dagen, når det 2-timers nowcast-vindue løber ud."
          }
        ]
      },
      "faq": [
        {
          "q": "Kommer der regn i den næste time?",
          "a": "Det er præcis, hvad en nowcast er til. Statusfeltet fortæller dig, om der falder regn lige nu, og hvis det er tørt, estimerer tidslinjen, hvor mange minutter der går, før regnen ventes at starte. Ud over to timer skal du bruge de timevise regnsandsynlighedssøjler."
        },
        {
          "q": "Hvor præcis er timingen?",
          "a": "Timingen på kort sigt rammer som regel inden for 10-20 minutter, men kan ændre sig, især ved konvektive byger og tordenvejr, der dannes og opløses hurtigt. Betragt start- og stoptidspunkterne som et bedste bud, og tjek igen, når øjeblikket nærmer sig."
        },
        {
          "q": "Hvorfor viser den nogle gange en timevisning i stedet for 15-minutters trin?",
          "a": "15-minutters nedbørsserien udgives ikke for hver model eller region. Hvor den mangler, skifter visningen automatisk til den timevise nedbørsudsigt, så du stadig får en brugbar nowcast."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Svæveflyvning handler helt og holdent om den luft, der stiger. Denne visning aflæser den konvektive grænselagshøjde – hvor højt termikken kan bære et svævefly eller en paraglider, før løftet dør ud – sammen med hvor ustabil luften er (CAPE og lifted index), den cumulus-skybase, der sætter loft for det brugbare bånd, og vinden i de niveauer, du faktisk flyver i. Alt beregnes live fra Open-Meteo, verden over. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Termiktop & styrke",
            "text": "Grænselagshøjden er loftet, termikken stiger til; parret med instabilitet giver den en hurtig svag-til-stærk-aflæsning af, hvor højt og hvor kraftfuldt løftet bliver i dag."
          },
          {
            "label": "Bedste vindue",
            "text": "Termikken bygger sig op, efterhånden som jorden varmes op, og aftager mod aften – siden finder dagens bedste sammenhængende vindue og dets spidshøjde, så du kan planlægge, hvornår du skal starte."
          },
          {
            "label": "Vind i højden",
            "text": "Vind ved overfladen og i niveauerne 925 og 850 hPa, så du kan vurdere afdrift, og om dagen er brugbar eller blæst væk i højden."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvad gør en god svæveflyvningsdag?",
          "a": "Et dybt konvektivt grænselag (høj termiktop) parret med nok instabilitet, så termikken har god opdrift, moderate vinde, så den ikke rives fra hinanden, og en skybase høj nok til at give et brugbart arbejdsbånd. Denne visning viser alle fire, så du kan vurdere dagen med et enkelt blik."
        },
        {
          "q": "Hvad er grænselagshøjden, og hvorfor er den vigtig?",
          "a": "Det er dybden af luft, der omrøres af stigende termik – i praksis loftet, som en termikboble kan bære dig op til, før løftet dør ud. Et højere grænselag betyder højere stigninger og mere glid mellem termikbobler, og det er derfor, det er det vigtigste tal for svæveflyvning."
        },
        {
          "q": "Hvor kommer svæveflyvningsdataene fra?",
          "a": "Grænselagshøjden, CAPE, lifted index og vindene i højden beregnes ud fra numeriske vejrmodeller via Open-Meteo, verden over. Det er modelvejledning opdateret gennem dagen – krydstjek altid den officielle luftfarts- og lokaludsigt før flyvning."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Varme er farlig, mindre på grund af tallet på termometeret end på grund af det, den gør ved kroppen – og det afhænger af luftfugtigheden. Denne visning aflæser den følte temperatur og vådtemperaturen, det tal, der afgør, hvor godt sved stadig kan køle dig, og smelter dem sammen til et WBGT-nært varmebelastningsniveau fra ingen til ekstrem. Alt fra Open-Meteo, verden over. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Følt temperatur vs. vådtemperatur",
            "text": "Den tilsyneladende temperatur indregner luftfugtighed, vind og sol; vådtemperaturen er den hårde fysiologiske grænse – punktet, hvorefter sved ikke længere kan køle kroppen. Sammen fortæller de, hvordan varmen faktisk føles, og hvor risikabel den er."
          },
          {
            "label": "Time-for-time niveau",
            "text": "Et farvekodet varmebelastningsniveau for hver time af dagen, så du kan se, hvornår den krydser fra moderat over i høj eller ekstrem, og planlægge aktivitet omkring de køligere vinduer."
          },
          {
            "label": "Udsigt & råd",
            "text": "En 5-dages udsigt over daglig spidsvarmebelastning plus sundhedsråd tilpasset hvert niveau – hydrering, skygge og hvornår man skal blive indendørs."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvad er forskellen på følt temperatur og vådtemperatur?",
          "a": "Den følte temperatur er, hvor varmt det virker, når luftfugtighed, vind og sol er regnet med – et komforttal. Vådtemperaturen er en fysisk grænse: det køligste, kroppen kan blive ved at svede i den aktuelle luftfugtighed. Høj luftfugtighed skubber vådtemperaturen op og lammer svedkølingen, og det er derfor, at det er den, ikke lufttemperaturen, der driver den reelle varmefare."
        },
        {
          "q": "Hvad betyder varmebelastningsniveauet?",
          "a": "Det er en WBGT-nær skala fra ingen over moderat, høj og meget høj til ekstrem, hovedsageligt afledt af vådtemperaturen (eller den følte temperatur, hvor vådtemperatur ikke er tilgængelig). Højere niveauer betyder, at kroppen afgiver varme mindre effektivt, så anstrengelse bliver risikabel hurtigere – hvert niveau følges af matchende sundhedsråd."
        },
        {
          "q": "Hvor kommer varmebelastningsdataene fra?",
          "a": "Tilsyneladende temperatur og vådtemperatur, luftfugtighed og UV beregnes ud fra numeriske vejrmodeller via Open-Meteo, verden over, og varmebelastningsniveauet er afledt af dem. Alt er modelvejledning opdateret gennem dagen, ikke en erstatning for officielle varmevarslinger."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Landbrugsvejr handler om rodzonen, ikke kun himlen: hvor varm og hvor våd jorden er, og om regnen holder trit med det, afgrøden fordamper. Denne visning aflæser jordtemperatur og jordfugt i flere dybder, referencefordampningen (ET0, afgrødens vandbehov) og nedbøren og udregner så 7-dages vandbalancen – alt fra Open-Meteo, verden over. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Jordprofil",
            "text": "Jordtemperatur og jordfugt fra overfladen ned til 81 cm, så du kan se, om såbedet er varmt nok til at så, og hvor godt rodzonen er forsynet med vand."
          },
          {
            "label": "Vandbalance",
            "text": "Reference-ET0 versus nedbør over de næste 7 dage – balancen mellem regn og behov, der afgør, om jorden tørrer ud, og vanding er nødvendig, eller markerne forbliver våde."
          },
          {
            "label": "Sprøjtning & frost",
            "text": "Et groft sprøjte- og markarbejdsvindue ud fra vind og regn, plus en frostvagt for nætterne forude, så afdrift, afvaskning og kuldeskade er synlige med et enkelt blik."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvad fortæller jordtemperatur og jordfugt efter dybde mig?",
          "a": "Overfladelag reagerer hurtigt på sol og regn, mens dybere lag (ned til 81 cm) ændrer sig langsomt og viser den reelle vandreserve i rodzonen. Jordtemperaturen i sådybde afgør, om frøene spirer; dyb fugt fortæller dig, hvor meget buffer afgrøden har, før den mærker tørke."
        },
        {
          "q": "Hvordan beregnes vandbalancen?",
          "a": "Det er den samlede nedbør minus referencefordampning (ET0 FAO) summeret over 7-dagesudsigten. ET0 er afgrødens vandbehov fra vejrmodellen; når regnen kommer til kort, er balancen negativ, og jorden tørrer ud, og når regnen overstiger den, er balancen positiv, og jordens vandreserve fyldes op igen."
        },
        {
          "q": "Er dette en erstatning for at inspicere mine egne marker?",
          "a": "Nej. Det er modelvejledning fra Open-Meteo – jord, ET0 og regn for stedets gittercelle, opdateret gennem dagen. Lokal jordtype, hældning, dræning og afgrødestadie ændrer det reelle billede, så brug det til at planlægge, og tjek altid forholdene ude i marken."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Surfudsigten aflæser havmodellen for en kystlinje og adskiller de dele af søgangen, der betyder noget for en surfer: den rene langperiodiske dønning, der skaber surfbare bølger, den lokale krappe vindsø, der ligger oven på den, og vandtemperaturen, der afgør valget af våddragt. Hvert tal er live fra Open-Meteos havmodel, verden over langs kysterne. Tre ting at tjekke:",
        "groups": [
          {
            "label": "Bølger & kvalitet",
            "text": "Signifikant bølgehøjde og -periode plus en grov vurdering af surfkvaliteten – langperiodisk dønning med moderat højde scorer bedst, fladt vand eller kort vindkrap scorer lavt."
          },
          {
            "label": "Dønning vs. vindbølge",
            "text": "Grunddønningens højde og periode adskilt fra den lokalt vinddrevne bølge, så du kan skelne ren surf fra vindpisket krap sø med et enkelt blik."
          },
          {
            "label": "Retning & temperatur",
            "text": "Bølgeretning på et kompas og havoverfladetemperaturen, plus en 5-dages bølgeudsigt, så den indkommende dønning er synlig i forvejen."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvad kendetegner en god surfudsigt?",
          "a": "Kig efter en pæn bølgehøjde kombineret med en lang periode. En 1,5 m dønning ved 14 sekunder er ren, kraftfuld surf; samme højde ved 5 sekunder er kort, rodet vindbølge. Opdelingen mellem dønning og vindbølge viser, hvor meget af søgangen der er organiseret grunddønning."
        },
        {
          "q": "Hvad er forskellen på dønning og vindbølge?",
          "a": "Dønning er langperiodisk energi, der har rejst fra fjerne storme og ankommer som rene, ordnede bølger – den gode surf. Vindbølge er kortperiodisk krap, som den lokale vind rejser oven på den. En højere dønningsandel betyder renere, mere surfbare bølger."
        },
        {
          "q": "Hvor kommer surfdataene fra?",
          "a": "Bølgehøjde, periode, dønning, vindbølge, retning og havoverfladetemperatur stammer fra Open-Meteos havmodel, opdateret gennem dagen. Den dækker kystlinjer og det åbne hav, så steder inde i landet viser ingen data."
        }
      ]
    }
  },
  "fi": {
    "mountain": {
      "intro": {
        "lead": "Vuoristosäässä on pohjimmiltaan kyse korkeudesta: laaksossa voi olla leutoa samalla kun huipulla riehuu lumimyrsky. Tämä näkymä lukee nollarajan korkeuden (0 °C:n isotermin), mallinnetun lumirajan sekä lämpötilan ja tuulen kullakin korkeusvyöhykkeellä paikan yläpuolella – kunkin vyöhykkeen korkeus on otettu mallin geopotentiaalikorkeudesta, joten se on todellinen taso eikä kiinteä lämpötilagradienttiarvaus. Kaikki Open-Meteosta, maailmanlaajuisesti. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Nollaraja ja lumiraja",
            "text": "0 °C:n tason korkeus ja korkeus, jolla sade muuttuu lumeksi – kaksi lukua, jotka ratkaisevat, sataako ylhäällä vettä vai lunta, ja missä lumiraja tänään on."
          },
          {
            "label": "Olosuhteet korkeuden mukaan",
            "text": "Lämpötila ja tuuli kullakin vyöhykkeellä paikan omalta korkeudelta korkea-alpiinisille tasoille asti, jotta voit lukea olosuhteet siltä korkeudelta, jonne olet todella menossa."
          },
          {
            "label": "Lumisadeennuste",
            "text": "7 vuorokauden lumisade- ja lämpötilaennuste, jotta tuleva lumi ja kylmät jaksot näkyvät yhdellä silmäyksellä."
          }
        ]
      },
      "faq": [
        {
          "q": "Mikä nollaraja on ja miksi sillä on merkitystä?",
          "a": "Nollaraja on 0 °C:n isotermin korkeus. Sen yläpuolella lämpötilat ovat pakkasen puolella ja sade tulee lumena; sen alapuolella se on vettä. Vuoristossa se ratkaisee lumirajan, lumivyöryolosuhteet ja sen, onko polku jäinen – joten se on usein yksittäinen hyödyllisin luku."
        },
        {
          "q": "Miten korkeuden lämpötila selvitetään?",
          "a": "Se tulee säämallin painepintakentistä, ja kunkin vyöhykkeen tarkka korkeus on mallin geopotentiaalikorkeus kyseiselle painepinnalle – kyseisen tason todellinen korkeus tänään, eikä kiinteä lämpötilagradienttioletus. Siksi vyöhykkeiden korkeudet siirtyvät hieman päivästä toiseen."
        },
        {
          "q": "Onko tämä ennuste tietylle huipulle?",
          "a": "Se on korkeusprofiili paikan yläpuolella: olosuhteet paikan omalla korkeudella sekä kullakin ylemmällä vyöhykkeellä. Tietylle huipulle valitse sen huippukorkeutta lähinnä oleva vyöhyke. Kaikki luvut ovat Open-Meteon mallipohjaisia arvioita, jotka päivittyvät päivän mittaan."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Sadeennuste vastaa yhteen hyvin käytännölliseen kysymykseen: tarvitsenko sateenvarjoa seuraavan tunnin tai kahden aikana? Tämä näkymä lukee Open-Meteon 15 minuutin sadeaikasarjan kertoakseen, sataako juuri nyt, suunnilleen milloin sateen odotetaan alkavan tai loppuvan, kuinka voimakkaaksi se yltyy, ja tunnittaisen sateen todennäköisyyden sen jälkeen. Maailmanlaajuisesti, ja se käyttää tunnittaista ennustetta siellä, missä hienojakoista tietoa ei julkaista. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Sataako nyt?",
            "text": "Selkeä tilalukema tälle hetkelle, mukana nykyinen voimakkuus – heikko, kohtalainen tai voimakas – ja sateen voimakkuus yksikössä mm/h."
          },
          {
            "label": "Alkamis- ja loppumisajoitus",
            "text": "15 minuutin aikajana näyttää, milloin seuraavan sateen odotetaan alkavan ja milloin sen pitäisi hellittää, merkein palkeissa, jotta ajoitus näkyy yhdellä silmäyksellä."
          },
          {
            "label": "Tunnittainen sateen todennäköisyys",
            "text": "Tunnittainen sateen todennäköisyysennuste, joka jatkaa kuvaa pidemmälle päivään, kun 2 tunnin jakso päättyy."
          }
        ]
      },
      "faq": [
        {
          "q": "Sataako seuraavan tunnin aikana?",
          "a": "Juuri sitä varten sadeennuste on. Tilaruutu kertoo, sataako juuri nyt, ja jos on poutaa, aikajana arvioi, kuinka monen minuutin kuluttua sateen odotetaan alkavan. Kahta tuntia pidemmälle käytä tunnittaisia sateen todennäköisyyspalkkeja."
        },
        {
          "q": "Kuinka tarkka ajoitus on?",
          "a": "Lyhyen aikavälin ajoitus on yleensä hyvä 10–20 minuutin tarkkuudella mutta voi siirtyä, erityisesti konvektiivisten kuurojen ja ukkosten kohdalla, jotka muodostuvat ja hajoavat nopeasti. Käsittele alkamis- ja loppumisaikoja parhaana arviona ja tarkista uudelleen, kun hetki lähestyy."
        },
        {
          "q": "Miksi se joskus näyttää tunnittaisen näkymän 15 minuutin askelten sijaan?",
          "a": "15 minuutin sadeaikasarjaa ei julkaista jokaiselle mallille tai alueelle. Siellä, missä se puuttuu, näkymä siirtyy hallitusti tunnittaiseen sadeennusteeseen, jotta saat silti käyttökelpoisen sadeennusteen."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Liidossa on kyse nousevasta ilmasta. Tämä näkymä lukee konvektiivisen rajakerroksen korkeuden – kuinka korkealle termiikit voivat kantaa purje- tai varjoliitimen ennen kuin nosto loppuu – yhdessä ilman epävakauden (CAPE ja lifted index), hyödyllistä vyöhykettä rajaavan kumpupilven pohjan ja niiden tasojen tuulen kanssa, joilla todella lennät. Kaikki lasketaan reaaliaikaisesti Open-Meteosta, maailmanlaajuisesti. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Termiikin katto ja voimakkuus",
            "text": "Rajakerroksen korkeus on katto, johon termiikit nousevat; yhdessä epävakauden kanssa se antaa nopean heikosta voimakkaaseen -lukeman siitä, kuinka korkeaksi ja voimakkaaksi nosto tänään yltää."
          },
          {
            "label": "Paras ikkuna",
            "text": "Termiikit kehittyvät maan lämmetessä ja hiipuvat iltaa kohti – sivu poimii päivän parhaan yhtenäisen ikkunan ja sen huippukorkeuden, jotta voit suunnitella lähtöajan."
          },
          {
            "label": "Ylätuuli",
            "text": "Tuuli pinnalla sekä 925 ja 850 hPa:n tasoilla, jotta voit arvioida ajautumisen ja sen, onko päivä lennettävissä vai puhaltaako korkealla liikaa."
          }
        ]
      },
      "faq": [
        {
          "q": "Mikä tekee hyvän liitopäivän?",
          "a": "Syvä konvektiivinen rajakerros (korkea termiikin katto) yhdistettynä riittävään epävakauteen, jotta termiikit nostavat, kohtalaisiin tuuliin, jotta ne eivät repeydy, ja riittävän korkealla olevaan pilvenpohjaan, jotta työskentelyvyöhyke on käyttökelpoinen. Tämä näkymä esittää kaikki neljä, jotta voit arvioida päivän yhdellä silmäyksellä."
        },
        {
          "q": "Mikä on rajakerroksen korkeus ja miksi sillä on merkitystä?",
          "a": "Se on sen ilmakerroksen paksuus, jota nousevat termiikit sekoittavat – käytännössä katto, johon termiikki voi kantaa sinut ennen kuin nosto loppuu. Korkeampi rajakerros tarkoittaa korkeampia nousuja ja enemmän liitoa termiikkien välillä, minkä vuoksi se on liidon tärkein luku."
        },
        {
          "q": "Mistä liitodata tulee?",
          "a": "Rajakerroksen korkeus, CAPE, lifted index ja ylätuulet lasketaan numeerisista säämalleista Open-Meteon kautta, maailmanlaajuisesti. Se on mallipohjainen arvio, joka päivittyy päivän mittaan – tarkista aina virallinen ilmailu- ja paikkaennuste ennen lentoa."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Kuumuus on vaarallista vähemmän lämpömittarin luvun takia kuin sen vuoksi, mitä se tekee keholle – ja se riippuu kosteudesta. Tämä näkymä lukee tuntuu kuin -lämpötilan ja märkälämpötilan, luvun, joka ratkaisee, kuinka hyvin hikoilu vielä viilentää sinua, ja yhdistää ne WBGT-tyyppiseksi lämpörasitustasoksi ei rasitusta -tasolta äärimmäiseen. Kaikki Open-Meteosta, maailmanlaajuisesti. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Tuntuu kuin vs. märkälämpötila",
            "text": "Tuntolämpötila sisällyttää kosteuden, tuulen ja auringon; märkälämpötila on ehdoton fysiologinen raja – piste, jonka jälkeen hikoilu ei enää pysty viilentämään kehoa. Yhdessä ne kertovat, miltä kuumuus todella tuntuu ja kuinka riskialtista se on."
          },
          {
            "label": "Tunnittainen taso",
            "text": "Väritetty lämpörasitustaso jokaiselle päivän tunnille, jotta näet, milloin se nousee kohtalaisesta korkeaksi tai äärimmäiseksi, ja voit ajoittaa toiminnan viileämpiin ajankohtiin."
          },
          {
            "label": "Ennuste ja ohjeet",
            "text": "5 vuorokauden ennuste päivittäisestä lämpörasituksen huipusta sekä kullekin tasolle sovitetut terveysohjeet – nesteytys, varjo ja milloin pysyä sisällä."
          }
        ]
      },
      "faq": [
        {
          "q": "Mikä ero on tuntuu kuin -lämpötilalla ja märkälämpötilalla?",
          "a": "Tuntuu kuin -lämpötila (tuntolämpötila) on se, kuinka kuumalta tuntuu, kun kosteus, tuuli ja aurinko on sisällytetty – mukavuusluku. Märkälämpötila on fysikaalinen raja: viilein, minkä keho voi hikoilemalla saavuttaa vallitsevassa kosteudessa. Korkea kosteus nostaa märkälämpötilaa ja lamauttaa hikiviilennyksen, minkä vuoksi juuri se, ei ilman lämpötila, ratkaisee todellisen kuumuusvaaran."
        },
        {
          "q": "Mitä lämpörasitustaso tarkoittaa?",
          "a": "Se on WBGT-tyyppinen asteikko ei rasitusta -tasolta kohtalaisen, korkean ja hyvin korkean kautta äärimmäiseen, joka johdetaan pääosin märkälämpötilasta (tai tuntolämpötilasta silloin, kun märkälämpötila ei ole saatavilla). Korkeammat tasot tarkoittavat, että keho luovuttaa lämpöä tehottomammin, joten rasituksesta tulee riskialtista aiemmin – jokaisella tasolla on siihen sovitetut terveysohjeet."
        },
        {
          "q": "Mistä lämpörasitusdata tulee?",
          "a": "Tunto- ja märkälämpötilat, kosteus ja UV lasketaan numeerisista säämalleista Open-Meteon kautta, maailmanlaajuisesti, ja lämpörasitustaso johdetaan niistä. Kaikki luvut ovat mallipohjaisia arvioita, jotka päivittyvät päivän mittaan eivätkä korvaa virallisia hellevaroituksia."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Maatalouden säässä on kyse juuristovyöhykkeestä, ei vain taivaasta: kuinka lämmin ja kuinka märkä maa on, ja pysyykö sade mukana siinä, mitä kasvi haihduttaa. Tämä näkymä lukee maan lämpötilan ja kosteuden useilta syvyyksiltä, referenssihaihdunnan (ET0, kasvin vedentarve) ja sateen, ja laskee sitten 7 vuorokauden vesitaseen – kaikki Open-Meteosta, maailmanlaajuisesti. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Maaprofiili",
            "text": "Maan lämpötila ja kosteus pinnalta 81 cm:iin, jotta näet, onko kylvöalusta riittävän lämmin kylvöön ja kuinka paljon vettä juuristovyöhykkeessä on."
          },
          {
            "label": "Vesitase",
            "text": "Referenssi-ET0 ja sade seuraavien 7 vuorokauden ajalta – sade miinus tarve -tase, joka ratkaisee, kuivuuko maa ja tarvitaanko kastelua, vai pysyvätkö pellot märkinä."
          },
          {
            "label": "Ruiskutus ja halla",
            "text": "Karkea ruiskutus- ja peltotyöikkuna tuulesta ja sateesta, sekä hallavaroitus tuleville öille, jotta tuulikulkeuma, huuhtoutuminen ja kylmävahingot näkyvät yhdellä silmäyksellä."
          }
        ]
      },
      "faq": [
        {
          "q": "Mitä maan lämpötila ja kosteus syvyyden mukaan kertovat minulle?",
          "a": "Pintakerrokset reagoivat nopeasti aurinkoon ja sateeseen, kun taas syvemmät kerrokset (81 cm:iin asti) muuttuvat hitaasti ja osoittavat todellisen vesivaraston juuristovyöhykkeessä. Maan lämpötila kylvösyvyydellä ratkaisee, itävätkö siemenet; syvä kosteus kertoo, kuinka paljon puskuria kasvilla on ennen kuin se kokee kuivuutta."
        },
        {
          "q": "Miten vesitase lasketaan?",
          "a": "Se on kokonaissademäärä miinus referenssihaihdunta (ET0 FAO) laskettuna yhteen 7 vuorokauden ennustejaksolla. ET0 on kasvin vedentarve säämallista; kun sade jää sen alle, tase on negatiivinen ja maa kuivuu, kun sade ylittää sen, tase on positiivinen ja pelloille kertyy vettä."
        },
        {
          "q": "Korvaako tämä omien peltojeni tarkkailun?",
          "a": "Ei. Se on Open-Meteon mallipohjainen arvio – maa, ET0 ja sade paikan hilaruudulle, päivittyen päivän mittaan. Paikallinen maalaji, rinne, ojitus ja kasvin kehitysvaihe muuttavat todellista kuvaa, joten käytä sitä suunnitteluun ja varmista aina maastossa."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Surffiennuste lukee merimallin rannikolle ja erottaa meren osat, joilla on surffaajalle merkitystä: puhtaan pitkäjaksoisen mainingin, joka tekee surffattavia aaltoja, sen päälle nousevan paikallisen tuuliaallokon, ja veden lämpötilan, joka ratkaisee märkäpuvun valinnan. Jokainen luku on reaaliaikainen Open-Meteon merimallista, maailmanlaajuisesti rannikoita pitkin. Kolme asiaa tarkistettavaksi:",
        "groups": [
          {
            "label": "Aallot ja laatu",
            "text": "Merkitsevä aallonkorkeus ja jakso sekä karkea surffin laadun lukema – pitkäjaksoinen, kohtalaisen korkea maininki saa parhaan pisteytyksen, tyyni vesi tai lyhyt tuulipoiske matalan."
          },
          {
            "label": "Maininki vs. tuuliaalto",
            "text": "Pohjamainingin korkeus ja jakso erotettuna paikallisen tuulen nostamasta aallosta, jotta erotat puhtaan surffin sekaisesta aallokosta yhdellä silmäyksellä."
          },
          {
            "label": "Suunta ja lämpötila",
            "text": "Aallon suunta kompassilla ja meriveden pintalämpötila sekä 5 vuorokauden aaltoennuste, jotta tuleva maininki näkyy etukäteen."
          }
        ]
      },
      "faq": [
        {
          "q": "Millainen on hyvä surffiennuste?",
          "a": "Etsi kunnollista aallonkorkeutta yhdistettynä pitkään jaksoon. 1,5 metrin maininki 14 sekunnin jaksolla on puhdasta, voimakasta surffia; sama korkeus 5 sekunnin jaksolla on lyhyttä, sekavaa tuuliaaltoa. Mainingin ja tuuliaallon jako osoittaa, kuinka suuri osa merestä on järjestäytynyttä pohjamaininkia."
        },
        {
          "q": "Mikä ero mainingilla ja tuuliaallolla on?",
          "a": "Maininki on pitkäjaksoista energiaa, joka on matkannut kaukaisista myrskyistä ja saapuu puhtaina, järjestäytyneinä aaltoina – hyvää surffia. Tuuliaalto on lyhytjaksoista poisketta, jonka paikallinen tuuli nostaa sen päälle. Suurempi mainingin osuus tarkoittaa puhtaampia, paremmin surffattavia aaltoja."
        },
        {
          "q": "Mistä surffidata tulee?",
          "a": "Aallonkorkeus, jakso, maininki, tuuliaalto, suunta ja meriveden pintalämpötila tulevat Open-Meteon merimallista, joka päivittyy päivän mittaan. Se kattaa rannikot ja avomeren, joten sisämaan kohdat eivät näytä tietoja."
        }
      ]
    }
  },
  "nb": {
    "mountain": {
      "intro": {
        "lead": "Fjellvær handler egentlig om høyde: en dal kan være mild mens toppen ligger i snøstorm. Denne visningen leser frysenivåets høyde (0 °C-isotermen), en modellert snøgrense, og temperatur og vind i hvert høydebelte over stedet – hvert beltes høyde hentet fra modellens geopotensielle høyde, så det er det reelle nivået framfor en fast antakelse om temperaturgradient. Alt fra Open-Meteo, over hele verden. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Frysenivå og snøgrense",
            "text": "Høyden på 0 °C-nivået og høyden der nedbør går over til snø – de to tallene som avgjør om det er regn eller snø høyt oppe, og hvor snøgrensen ligger i dag."
          },
          {
            "label": "Forhold etter høyde",
            "text": "Temperatur og vind i hvert belte fra stedets egen høyde og opp til høyalpine nivåer, så du kan lese forholdene i den høyden du faktisk skal til."
          },
          {
            "label": "Snøvarsel",
            "text": "Et 7-dagers snø- og temperaturvarsel så innkommende snø og kuldeperioder er synlige ved et raskt blikk."
          }
        ]
      },
      "faq": [
        {
          "q": "Hva er frysenivået og hvorfor er det viktig?",
          "a": "Frysenivået er høyden på 0 °C-isotermen. Over det er temperaturen under frysepunktet og nedbør faller som snø; under det er det regn. I fjellet avgjør det snøgrensen, skredforholdene og om en sti er isete – så det er ofte det aller nyttigste tallet."
        },
        {
          "q": "Hvordan regnes temperaturen i høyden ut?",
          "a": "Den kommer fra værmodellens trykknivåfelt, og hvert beltes nøyaktige høyde er modellens geopotensielle høyde for det trykknivået – den reelle høyden på det nivået i dag, ikke en fast antakelse om temperaturgradient. Derfor forskyver beltenes høyder seg litt fra dag til dag."
        },
        {
          "q": "Er dette et varsel for en bestemt topp?",
          "a": "Det er høydeprofilen over stedet: forholdene i stedets egen høyde pluss hvert høyere belte. For en bestemt topp leser du beltet nærmest dens topphøyde. Alt er modellveiledning fra Open-Meteo, oppdatert gjennom dagen."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Et regnvarsel nå svarer på ett svært praktisk spørsmål: trenger jeg paraply den neste timen eller to? Denne visningen leser Open-Meteos 15-minutters nedbørsserie for å fortelle deg om det regner akkurat nå, om lag når regnet ventes å starte eller stoppe, hvor kraftig det blir, og den timevise sjansen for regn deretter. Over hele verden, og den faller tilbake på timevarselet der de finkornede dataene ikke publiseres. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Regner det nå?",
            "text": "En tydelig statusavlesning for dette øyeblikket, med gjeldende intensitet – lett, moderat eller kraftig – og nedbørsmengden i mm/t."
          },
          {
            "label": "Start- og stopptiming",
            "text": "15-minutterstidslinjen viser når neste regn ventes å begynne og når det bør avta, med markører på søylene så timingen er tydelig ved et raskt blikk."
          },
          {
            "label": "Timevis sjanse for regn",
            "text": "Regnsannsynligheten time for time, som utvider bildet utover dagen når regnvarselet for de neste to timene tar slutt."
          }
        ]
      },
      "faq": [
        {
          "q": "Kommer det til å regne den neste timen?",
          "a": "Det er nettopp det et regnvarsel nå er til for. Statusruten forteller deg om det faller regn akkurat nå, og hvis det er tørt, anslår tidslinjen hvor mange minutter til regnet ventes å starte. Utover to timer bruker du søylene med timevis regnsjanse."
        },
        {
          "q": "Hvor nøyaktig er timingen?",
          "a": "Korttidstiming er som regel god til innen 10–20 minutter, men kan endre seg, særlig ved konvektive byger og tordenvær som dannes og løses opp raskt. Behandle start- og stopptidene som et beste anslag og sjekk på nytt når øyeblikket nærmer seg."
        },
        {
          "q": "Hvorfor viser den noen ganger en timevis visning i stedet for 15-minutters steg?",
          "a": "15-minutters nedbørsserien publiseres ikke for hver modell eller region. Der den mangler, går visningen automatisk over til det timevise nedbørsvarselet så du fortsatt får et brukbart regnvarsel nå."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Termikkflyging handler helt om lufta som stiger. Denne visningen leser høyden på det konvektive grensesjiktet – hvor høyt termikken kan bære et seilfly eller en paraglider før løftet dør ut – sammen med hvor ustabil lufta er (CAPE og lifted index), cumulus-skybasen som setter tak på det brukbare beltet, og vinden i nivåene du faktisk flyr. Alt beregnes i sanntid fra Open-Meteo, over hele verden. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Termikktopp og styrke",
            "text": "Grensesjiktets høyde er taket termikken stiger til; sammen med ustabiliteten gir det en rask vurdering fra svak til sterk av hvor høyt og hvor kraftig løftet blir i dag."
          },
          {
            "label": "Beste vindu",
            "text": "Termikk bygger seg opp når bakken varmes opp og avtar mot kvelden – siden plukker ut dagens beste sammenhengende vindu og dets topphøyde så du kan planlegge når du skal starte."
          },
          {
            "label": "Vind i høyden",
            "text": "Vind ved bakken og i nivåene 925 og 850 hPa, så du kan vurdere drift og om dagen er brukbar eller blåst ut i høyden."
          }
        ]
      },
      "faq": [
        {
          "q": "Hva gjør en god termikkdag?",
          "a": "Et dypt konvektivt grensesjikt (høy termikktopp) sammen med nok ustabilitet til at termikken har oppdrift, moderat vind så den ikke rives i stykker, og en skybase høy nok til å gi et brukbart arbeidsbelte. Denne visningen viser alle fire så du kan vurdere dagen ved et raskt blikk."
        },
        {
          "q": "Hva er grensesjiktets høyde og hvorfor er den viktig?",
          "a": "Det er tykkelsen på lufta som røres opp av stigende termikk – i praksis taket en termikk kan bære deg til før løftet dør ut. Et høyere grensesjikt betyr høyere stigning og mer glid mellom termikkbobler, og det er derfor det er det viktigste tallet for termikkflyging."
        },
        {
          "q": "Hvor kommer termikkdataene fra?",
          "a": "Grensesjiktets høyde, CAPE, lifted index og vind i høyden beregnes fra numeriske værmodeller via Open-Meteo, over hele verden. Det er modellveiledning oppdatert gjennom dagen – kontroller alltid mot det offisielle luftfarts- og stedsvarselet før flyging."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Varme er farlig mindre på grunn av tallet på termometeret enn på grunn av hva den gjør med kroppen – og det avhenger av luftfuktigheten. Denne visningen leser den følte temperaturen og våttemperaturen, tallet som avgjør hvor godt svette fortsatt kan kjøle deg, og smelter dem sammen til et WBGT-nært varmestressnivå fra ingen til ekstremt. Alt fra Open-Meteo, over hele verden. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Følt temperatur mot våttemperatur",
            "text": "Den opplevde temperaturen tar med luftfuktighet, vind og sol; våttemperaturen er den harde fysiologiske grensen – punktet der svette ikke lenger kan kjøle kroppen. Sammen sier de hvordan varmen faktisk føles og hvor risikabel den er."
          },
          {
            "label": "Time-for-time-nivå",
            "text": "Et fargekodet varmestressnivå for hver time i døgnet, så du kan se når det krysser fra moderat til høyt eller ekstremt og legge aktivitetene til de kjøligere periodene."
          },
          {
            "label": "Varsel og råd",
            "text": "Et 5-dagers varsel for det høyeste varmestresset hver dag pluss helseråd tilpasset hvert nivå – hydrering, skygge og når du bør holde deg innendørs."
          }
        ]
      },
      "faq": [
        {
          "q": "Hva er forskjellen på følt temperatur og våttemperatur?",
          "a": "Den følte temperaturen er hvor varmt det kjennes når luftfuktighet, vind og sol er tatt med – et komforttall. Våttemperaturen er en fysisk grense: det kaldeste kroppen kan komme ned til ved å svette i den rådende luftfuktigheten. Høy luftfuktighet driver våttemperaturen opp og lammer svettekjølingen, og det er derfor den, ikke lufttemperaturen, driver den reelle varmefaren."
        },
        {
          "q": "Hva betyr varmestressnivået?",
          "a": "Det er en WBGT-nær skala fra ingen via moderat, høyt og svært høyt til ekstremt, hovedsakelig avledet fra våttemperaturen (eller den følte temperaturen der våttemperatur er utilgjengelig). Høyere nivåer betyr at kroppen kvitter seg med varme mindre effektivt, så anstrengelse blir risikabelt tidligere – hvert nivå kommer med tilhørende helseråd."
        },
        {
          "q": "Hvor kommer varmestressdataene fra?",
          "a": "Følt temperatur, våttemperatur, luftfuktighet og UV beregnes fra numeriske værmodeller via Open-Meteo, over hele verden, og varmestressnivået avledes fra dem. Alt er modellveiledning oppdatert gjennom dagen, ikke en erstatning for offisielle varmevarsler."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Landbruksvær handler om rotsonen, ikke bare himmelen: hvor varm og hvor våt jorda er, og om regnet holder tritt med det avlingen transpirerer. Denne visningen leser jordtemperatur og jordfuktighet i flere dybder, referanse-fordampingen (ET0, avlingens vannbehov) og nedbøren, og regner så ut vannbalansen for 7 dager – alt fra Open-Meteo, over hele verden. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Jordprofil",
            "text": "Jordtemperatur og jordfuktighet fra overflaten og ned til 81 cm, så du kan se om såbedet er varmt nok til å så og hvor godt rotsonen er ladet med vann."
          },
          {
            "label": "Vannbalanse",
            "text": "Referanse-ET0 mot nedbør de neste 7 dagene – balansen regn minus behov som avgjør om jorda tørker ut og vanning er nødvendig, eller om markene holder seg våte."
          },
          {
            "label": "Sprøyting og frost",
            "text": "Et grovt værvindu for sprøyting og markarbeid ut fra vind og regn, pluss en frostvakt for nettene framover, så avdrift, avrenning og kuldeskade er synlige ved et raskt blikk."
          }
        ]
      },
      "faq": [
        {
          "q": "Hva forteller jordtemperatur og jordfuktighet i ulike dybder meg?",
          "a": "Overflatelag reagerer raskt på sol og regn, mens dypere lag (ned til 81 cm) endrer seg langsomt og viser den reelle vannreserven i rotsonen. Jordtemperatur i sådybde avgjør om frøene spirer; dyp fuktighet forteller deg hvor mye buffer avlingen har før den får tørkestress."
        },
        {
          "q": "Hvordan beregnes vannbalansen?",
          "a": "Det er total nedbør minus referansefordamping (ET0 FAO) summert over 7-dagersvarselet. ET0 er avlingens vannbehov fra værmodellen; når regnet ikke rekker opp til det, er balansen negativ og jorda tørker, når regnet overstiger det, er balansen positiv og markene fylles opp igjen."
        },
        {
          "q": "Er dette en erstatning for å inspisere mine egne marker?",
          "a": "Nei. Det er modellveiledning fra Open-Meteo – jord, ET0 og regn for stedets rutecelle, oppdatert gjennom dagen. Lokal jordtype, helning, drenering og avlingens stadium endrer det reelle bildet, så bruk det til å planlegge og kontroller alltid ute i felt."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Surfevarselet leser den maritime modellen for en kystlinje og skiller ut de delene av sjøen som betyr noe for en surfer: den rene langperiodiske dønningen som gir ridbare bølger, den lokale vindbølge-krappen som ligger oppå den, og vanntemperaturen som avgjør våtdrakten din. Hvert tall er i sanntid fra Open-Meteos maritime modell, over hele verden langs kystene. Tre ting å sjekke:",
        "groups": [
          {
            "label": "Bølger og kvalitet",
            "text": "Signifikant bølgehøyde og periode pluss en grov vurdering av surfekvalitet – langperiodisk dønning med moderat høyde skårer best, flatt vann eller kort vindkrapp skårer lavt."
          },
          {
            "label": "Dønning mot vindbølge",
            "text": "Dønningens høyde og periode skilt fra den lokalt vinddrevne bølgen, så du kan skille ren surf fra utblåst krapp ved et raskt blikk."
          },
          {
            "label": "Retning og temperatur",
            "text": "Bølgeretning på et kompass og sjøoverflatetemperaturen, pluss et 5-dagers bølgevarsel så innkommende dønning er synlig i forkant."
          }
        ]
      },
      "faq": [
        {
          "q": "Hva kjennetegner gode surfeforhold i varselet?",
          "a": "Se etter en anstendig bølgehøyde sammen med en lang periode. En dønning på 1,5 m ved 14 sekunder er ren, kraftig surf; samme høyde ved 5 sekunder er kort, rotete vindbølge. Fordelingen dønning mot vindbølge viser hvor mye av sjøen som er organisert dønning."
        },
        {
          "q": "Hva er forskjellen på dønning og vindbølge?",
          "a": "Dønning er langperiodisk energi som har reist fra fjerne stormer og ankommer som rene, ordnede bølger – den gode surfen. Vindbølge er kortperiodisk krapp sjø bygd opp av den lokale vinden oppå dønningen. En høyere dønningsandel betyr renere og mer surfbare bølger."
        },
        {
          "q": "Hvor kommer surfedataene fra?",
          "a": "Bølgehøyde, periode, dønning, vindbølge, retning og sjøoverflatetemperatur kommer fra Open-Meteos maritime modell, oppdatert gjennom dagen. Den dekker kystlinjer og åpent hav, så innlandspunkter viser ingen data."
        }
      ]
    }
  },
  "bg": {
    "mountain": {
      "intro": {
        "lead": "Планинското време всъщност опира до височината: една долина може да е мека, докато на върха бушува виелица. Този изглед разчита височината на нулевата изотерма (изотермата 0 °C), моделирана снежна граница, както и температурата и вятъра във всеки височинен пояс над мястото – височината на всеки пояс е взета от геопотенциалната височина на модела, така че това е реалното ниво, а не фиксирано допускане за вертикалния градиент. Всичко от Open-Meteo, за целия свят. Три неща за проверка:",
        "groups": [
          {
            "label": "Нулева изотерма и снежна граница",
            "text": "Височината на нивото 0 °C и височината, на която падащият валеж преминава в сняг – двете числа, които решават дали горе вали дъжд или сняг, и къде минава снежната граница днес."
          },
          {
            "label": "Условия по височина",
            "text": "Температура и вятър във всеки пояс от собствената надморска височина на мястото до високопланинските нива, така че да разчетете условията на височината, към която реално се отправяте."
          },
          {
            "label": "Прогноза за снеговалеж",
            "text": "7-дневна прогноза за снеговалеж и температура, така че приближаващият сняг и застудяванията да се виждат с един поглед."
          }
        ]
      },
      "faq": [
        {
          "q": "Какво е нулевата изотерма и защо е важна?",
          "a": "Нулевата изотерма е височината на изотермата 0 °C. Над нея температурите са под нулата и падащият валеж е сняг; под нея е дъжд. В планината тя определя снежната граница, лавинните условия и дали пътеката е заледена – затова често е единственото най-полезно число."
        },
        {
          "q": "Как се определя температурата на височина?",
          "a": "Тя идва от полетата на метеорологичния модел по изобарни нива, а точната височина на всеки пояс е геопотенциалната височина на модела за съответното изобарно ниво – реалната надморска височина на това ниво днес, а не фиксирано допускане за вертикалния градиент. Затова височините на поясите се изместват малко от ден на ден."
        },
        {
          "q": "Това прогноза ли е за конкретен връх?",
          "a": "Това е височинният профил над мястото: условията на собствената надморска височина на мястото плюс всеки по-висок пояс. За конкретен връх разгледайте пояса, най-близък до неговата височина. Всичко е ориентировъчно от модела на Open-Meteo, обновявано през деня."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Кратката прогноза за дъжд отговаря на един много практичен въпрос: трябва ли ми чадър през следващия час-два? Този изглед разчита 15-минутните серии за валеж на Open-Meteo, за да ви каже дали вали точно сега, приблизително кога се очаква дъждът да започне или спре, колко силен става и часовата вероятност за дъжд след това. За целия свят, като се връща към часовата прогноза там, където по-детайлните данни не са публикувани. Три неща за проверка:",
        "groups": [
          {
            "label": "Вали ли сега?",
            "text": "Ясен прочит на състоянието за този момент, с текущата интензивност – слаб, умерен или силен – и интензивността на валежа в mm/h."
          },
          {
            "label": "Време на започване и спиране",
            "text": "15-минутната графика показва кога се очаква да започне следващият дъжд и кога трябва да отслабне, с маркери върху стълбчетата, така че времето да е очевидно с един поглед."
          },
          {
            "label": "Часова вероятност за дъжд",
            "text": "Часова прогноза за вероятността от дъжд, която разширява картината по-нататък в деня, след като 2-часовият прозорец на кратката прогноза изтече."
          }
        ]
      },
      "faq": [
        {
          "q": "Ще вали ли през следващия час?",
          "a": "Точно за това служи кратката прогноза. Плочката за състоянието ви казва дали вали точно сега, а ако е сухо, графиката оценява след колко минути се очаква да започне дъждът. Отвъд два часа използвайте стълбчетата за часовата вероятност за дъжд."
        },
        {
          "q": "Колко точно е времето на започване?",
          "a": "Краткосрочното време на започване обикновено е точно до 10–20 минути, но може да се измести, особено при конвективни превалявания и гръмотевични бури, които се образуват и разсейват бързо. Приемайте времената на започване и спиране като най-добра оценка и проверявайте отново с приближаването на момента."
        },
        {
          "q": "Защо понякога се показва часов изглед вместо 15-минутни стъпки?",
          "a": "15-минутните серии за валеж не се публикуват за всеки модел или регион. Там, където липсват, изгледът плавно преминава към часовата прогноза за валеж, така че пак получавате използваема кратка прогноза."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Реенето изцяло опира до въздуха, който се издига. Този изглед разчита височината на конвективния граничен слой – колко високо термиките могат да отнесат планер или парапланер, преди издигането да замре – заедно с това колко нестабилен е въздухът (CAPE и lifted index), базата на купестите облаци, която ограничава полезния пояс, и вятъра на нивата, на които реално летите. Всичко се изчислява на живо от Open-Meteo, за целия свят. Три неща за проверка:",
        "groups": [
          {
            "label": "Връх и сила на термиките",
            "text": "Височината на граничния слой е таванът, до който се качват термиките; съчетана с нестабилността, тя дава бърз прочит от слабо до силно колко високо и колко мощно ще е издигането днес."
          },
          {
            "label": "Най-добър прозорец",
            "text": "Термиките се развиват, докато земята се затопля, и заглъхват към вечерта – страницата откроява най-добрия непрекъснат прозорец на деня и неговата пикова височина, за да планирате кога да стартирате."
          },
          {
            "label": "Вятър във височина",
            "text": "Вятър на повърхността и на нивата 925 и 850 hPa, за да прецените отнасянето и дали денят е работен, или издухан на височина."
          }
        ]
      },
      "faq": [
        {
          "q": "Какво прави един ден добър за реене?",
          "a": "Дълбок конвективен граничен слой (висок връх на термиките), съчетан с достатъчно нестабилност, така че термиките да имат добра плаваемост, умерени ветрове, за да не се разкъсват, и достатъчно висока база на облаците, за да даде полезен работен пояс. Този изглед показва и четирите, за да прецените деня с един поглед."
        },
        {
          "q": "Какво е височината на граничния слой и защо е важна?",
          "a": "Това е дебелината на въздуха, разбъркван от издигащите се термики – на практика таванът, до който термик може да ви отнесе, преди издигането да замре. По-висок граничен слой означава по-високи изкачвания и повече планиране между термиките, затова това е водещото число за реенето."
        },
        {
          "q": "Откъде идват данните за реене?",
          "a": "Височината на граничния слой, CAPE, lifted index и вятърът във височина се изчисляват от числени метеорологични модели чрез Open-Meteo, за целия свят. Това е ориентировъчно от модела, обновявано през деня – винаги проверявайте официалната авиационна и местна прогноза преди летене."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Горещината е опасна не толкова заради числото на термометъра, колкото заради това, което прави на тялото – а то зависи от влажността. Този изглед разчита усещаната (feels-like) температура и температурата по влажен термометър, стойността, която решава колко добре потенето все още може да ви охлажда, и ги обединява в ниво на топлинен стрес, близко до WBGT, от няма до екстремно. Всичко от Open-Meteo, за целия свят. Три неща за проверка:",
        "groups": [
          {
            "label": "Усещане спрямо влажен термометър",
            "text": "Усещаната температура включва влажността, вятъра и слънцето; температурата по влажен термометър е твърдата физиологична граница – точката, отвъд която потенето вече не може да охлажда тялото. Заедно те казват как реално се усеща горещината и колко е рискована."
          },
          {
            "label": "Ниво час по час",
            "text": "Цветово кодирано ниво на топлинен стрес за всеки час на деня, така че да видите кога преминава от умерено във високо или екстремно и да планирате дейностите около по-прохладните часове."
          },
          {
            "label": "Прогноза и съвети",
            "text": "5-дневна прогноза за дневния пик на топлинния стрес плюс здравни съвети, съобразени с всяко ниво – хидратация, сянка и кога да останете на закрито."
          }
        ]
      },
      "faq": [
        {
          "q": "Каква е разликата между усещана температура и температура по влажен термометър?",
          "a": "Усещаната (feels-like) температура е колко горещо се усеща, след като се вземат предвид влажността, вятърът и слънцето – стойност за комфорт. Температурата по влажен термометър е физическа граница: най-хладното, което тялото може да достигне чрез потене при текущата влажност. Високата влажност качва влажния термометър и затруднява охлаждането чрез изпотяване, затова именно тя, а не температурата на въздуха, определя реалната опасност от горещина."
        },
        {
          "q": "Какво означава нивото на топлинен стрес?",
          "a": "Това е скала, близка до WBGT, от няма през умерено, високо и много високо до екстремно, изведена главно от температурата по влажен термометър (или от усещаната температура, където влажният термометър не е наличен). По-високите нива означават, че тялото отделя топлина по-неефективно, така че натоварването става рисково по-рано – всяко ниво идва със съответстващи здравни съвети."
        },
        {
          "q": "Откъде идват данните за топлинен стрес?",
          "a": "Усещаната температура и температурата по влажен термометър, влажността и UV се изчисляват от числени метеорологични модели чрез Open-Meteo, за целия свят, а нивото на топлинен стрес се извежда от тях. Всичко е ориентировъчно от модела, обновявано през деня, а не заместител на официалните предупреждения за горещини."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Земеделското време опира до кореновата зона, а не само до небето: колко топла и колко влажна е почвата и дали дъждът насмогва на това, което културата транспирира. Този изглед разчита температурата и влагата на почвата на няколко дълбочини, референтната евапотранспирация (ET0, потреблението на вода от културата) и валежа, след което изчислява 7-дневния воден баланс – всичко от Open-Meteo, за целия свят. Три неща за проверка:",
        "groups": [
          {
            "label": "Почвен профил",
            "text": "Температура и влага на почвата от повърхността надолу до 81 см, за да видите дали семенното легло е достатъчно топло за сеитба и колко добре е заредена с вода кореновата зона."
          },
          {
            "label": "Воден баланс",
            "text": "Референтен ET0 спрямо валежа през следващите 7 дни – балансът дъжд минус потребление, който решава дали почвата изсъхва и е нужно напояване, или нивите остават мокри."
          },
          {
            "label": "Пръскане и слана",
            "text": "Груб прозорец за пръскане и полска работа от вятъра и дъжда, плюс наблюдение за слана за предстоящите нощи, така че отнасянето, отмиването и студовите щети да се виждат с един поглед."
          }
        ]
      },
      "faq": [
        {
          "q": "Какво ми казват температурата и влагата на почвата по дълбочина?",
          "a": "Повърхностните слоеве реагират бързо на слънце и дъжд, докато по-дълбоките слоеве (до 81 см) се променят бавно и показват истинския воден запас в кореновата зона. Температурата на почвата на дълбочина на сеитбата решава дали семената поникват; дълбоката влага ви казва колко буфер има културата, преди да усети засушаване."
        },
        {
          "q": "Как се изчислява водният баланс?",
          "a": "Това е общият валеж минус референтната евапотранспирация (ET0 FAO), сумирани за 7-дневния период на прогнозата. ET0 е потреблението на вода от културата според метеорологичния модел; когато дъждът не му достига, балансът е отрицателен и почвата изсъхва, а когато дъждът го надвишава, балансът е положителен и нивите се презареждат."
        },
        {
          "q": "Това заместител ли е на обхождането на собствените ми ниви?",
          "a": "Не. Това е ориентировъчно от модела на Open-Meteo – почва, ET0 и дъжд за клетката от мрежата на мястото, обновявани през деня. Местният тип почва, наклонът, дренажът и фазата на културата променят реалната картина, така че използвайте го за планиране и винаги потвърждавайте на място."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Прогнозата за сърф разчита на морския модел за дадена брегова линия и разделя частите на морето, които имат значение за сърфиста: чистото дълговълново мъртво вълнение, което създава подходящи за яздене вълни, местното вятърно вълнение, което стои върху него, и температурата на водата, която решава неопрена ви. Всяка стойност е на живо от морския модел на Open-Meteo, за целия свят по крайбрежията. Три неща за проверка:",
        "groups": [
          {
            "label": "Вълни и качество",
            "text": "Значителна височина и период на вълните плюс груб прочит на качеството на сърфа – дълговълновото мъртво вълнение с умерена височина се оценява най-добре, равната вода или късото вятърно вълнение – ниско."
          },
          {
            "label": "Мъртво спрямо вятърно вълнение",
            "text": "Височината и периодът на мъртвото вълнение, отделени от местното вятърно вълнение, за да различите чистия сърф от издухания на един поглед."
          },
          {
            "label": "Посока и температура",
            "text": "Посока на вълните по компас и температура на морската повърхност, плюс 5-дневна прогноза за вълнението, така че приближаващото мъртво вълнение да се вижда предварително."
          }
        ]
      },
      "faq": [
        {
          "q": "Какво прави един прочит на прогнозата за сърф добър?",
          "a": "Търсете прилична височина на вълните, съчетана с дълъг период. Мъртво вълнение от 1,5 м при 14 секунди е чист, мощен сърф; същата височина при 5 секунди е късо, хаотично вятърно вълнение. Разбивката мъртво спрямо вятърно вълнение показва каква част от морето е подредено мъртво вълнение."
        },
        {
          "q": "Каква е разликата между мъртво вълнение и вятърно вълнение?",
          "a": "Мъртвото вълнение е дългопериодна вълнова енергия, пътувала от далечни бури и пристигаща като чисти, подредени вълни – добрият сърф. Вятърното вълнение е късопериодното вълнение, което местният вятър вдига отгоре. По-голям дял мъртво вълнение означава по-чисти, по-подходящи за сърф вълни."
        },
        {
          "q": "Откъде идват данните за сърфа?",
          "a": "Височината, периодът, мъртвото вълнение, вятърното вълнение, посоката и температурата на морската повърхност идват от морския модел на Open-Meteo, обновяван през деня. Той покрива бреговите линии и открития океан, така че точките във вътрешността не показват данни."
        }
      ]
    }
  },
  "hr": {
    "mountain": {
      "intro": {
        "lead": "Planinsko vrijeme zapravo je stvar visine: dolina može biti blaga dok je na vrhu mećava. Ovaj prikaz očitava visinu razine smrzavanja (izoterma 0 °C), modeliranu snježnu granicu te temperaturu i vjetar u svakom visinskom pojasu iznad lokacije – visina svakog pojasa uzeta je iz modelske geopotencijalne visine, pa je to stvarna razina, a ne fiksna pretpostavka vertikalnog gradijenta. Sve iz Open-Meteo, diljem svijeta. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Smrzavanje i snježna granica",
            "text": "Visina razine 0 °C i visina na kojoj oborina u padu prelazi u snijeg – dva broja koja odlučuju hoće li u visini biti kiša ili snijeg i gdje se danas nalazi snježna granica."
          },
          {
            "label": "Uvjeti po visini",
            "text": "Temperatura i vjetar u svakom pojasu, od vlastite nadmorske visine lokacije do visokoalpskih razina, kako biste mogli očitati uvjete na visini na koju se zapravo zaputite."
          },
          {
            "label": "Prognoza snijega",
            "text": "7-dnevna prognoza snijega i temperature, tako da su nadolazeći snijeg i hladni valovi vidljivi na prvi pogled."
          }
        ]
      },
      "faq": [
        {
          "q": "Što je razina smrzavanja i zašto je važna?",
          "a": "Razina smrzavanja visina je izoterme 0 °C. Iznad nje temperature su ispod ništice i oborina u padu je snijeg; ispod nje je kiša. U planinama ona odlučuje o snježnoj granici, uvjetima za lavine i tome je li staza zaleđena – pa je često najkorisniji pojedinačni podatak."
        },
        {
          "q": "Kako se izračunava temperatura na visini?",
          "a": "Dolazi iz polja tlačnih razina meteorološkog modela, a točna visina svakog pojasa jest modelska geopotencijalna visina za tu tlačnu razinu – stvarna visina te razine danas, a ne fiksna pretpostavka vertikalnog gradijenta. Zato se visine pojaseva ponešto pomiču iz dana u dan."
        },
        {
          "q": "Je li ovo prognoza za određeni vrh?",
          "a": "Riječ je o visinskom profilu iznad lokacije: uvjeti na vlastitoj nadmorskoj visini mjesta uz svaki viši pojas. Za određeni vrh pročitajte pojas najbliži njegovoj visini. Sve je modelska smjernica iz Open-Meteo, ažurirana tijekom dana."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Kratkoročna prognoza kiše odgovara na jedno vrlo praktično pitanje: trebam li kišobran u sljedeći sat ili dva? Ovaj prikaz očitava Open-Meteo 15-minutne nizove oborine da vam kaže pada li kiša upravo sada, otprilike kada se očekuje njezin početak ili prestanak, koliko postaje jaka te vjerojatnost kiše iz sata u sat nakon toga. Diljem svijeta, a ondje gdje 15-minutni podaci nisu objavljeni oslanja se na satnu prognozu. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Pada li kiša sada?",
            "text": "Jasno očitanje statusa za ovaj trenutak, s trenutačnim intenzitetom – slabim, umjerenim ili jakim – i intenzitetom oborine u mm/h."
          },
          {
            "label": "Vrijeme početka i prestanka",
            "text": "15-minutna vremenska crta pokazuje kada se očekuje početak sljedeće kiše i kada bi trebala oslabiti, s oznakama na stupcima tako da je vrijeme očito na prvi pogled."
          },
          {
            "label": "Vjerojatnost kiše po satu",
            "text": "Prognoza vjerojatnosti kiše iz sata u sat koja proširuje sliku dalje u dan kada istekne 2-satno razdoblje kratkoročne prognoze."
          }
        ]
      },
      "faq": [
        {
          "q": "Hoće li padati kiša u sljedećem satu?",
          "a": "Upravo za to služi kratkoročna prognoza. Statusna pločica govori vam pada li kiša upravo sada, a ako je suho, vremenska crta procjenjuje za koliko se minuta očekuje njezin početak. Za razdoblje dulje od dva sata koristite stupce satne vjerojatnosti kiše."
        },
        {
          "q": "Koliko je točna procjena početka i prestanka kiše?",
          "a": "Procjena početka i prestanka kiše obično je točna na 10–20 minuta, ali može odstupati, osobito kod konvektivnih pljuskova i grmljavinskih oluja koje se brzo stvaraju i raspadaju. Vrijeme početka i prestanka shvatite kao najbolju procjenu i ponovno provjerite kako se trenutak približava."
        },
        {
          "q": "Zašto se ponekad prikazuju satni koraci umjesto 15-minutnih?",
          "a": "15-minutni niz oborine nije objavljen za svaki model ili regiju. Ondje gdje ga nema, prikaz se elegantno svodi na satnu prognozu oborine, pa i dalje dobivate upotrebljivu kratkoročnu prognozu."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Kod termičkog jedrenja sve se vrti oko zraka koji se diže. Ovaj prikaz očitava visinu konvektivnog graničnog sloja – koliko visoko termika može ponijeti jedrilicu ili paraglajder prije nego što dizanje zamre – zajedno s time koliko je zrak nestabilan (CAPE i lifted index), bazu kumulusa koja zatvara koristan pojas te vjetar na razinama na kojima stvarno letite. Sve se izračunava uživo iz Open-Meteo, diljem svijeta. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Vrh i jačina termike",
            "text": "Visina graničnog sloja strop je do kojeg se termika penje; u paru s nestabilnošću daje brzu procjenu od slabe do jake za to koliko će dizanje danas biti visoko i snažno."
          },
          {
            "label": "Najbolji period",
            "text": "Termika se razvija kako se tlo zagrijava i slabi prema večeri – stranica izdvaja najbolji povezani period dana i njegovu vršnu visinu, kako biste mogli isplanirati kada polijetati."
          },
          {
            "label": "Vjetar u visini",
            "text": "Vjetar na površini te na razinama 925 i 850 hPa, kako biste procijenili zanošenje i je li dan letiv ili je vjetar u visini prejak."
          }
        ]
      },
      "faq": [
        {
          "q": "Što čini dobar dan za jedrenje?",
          "a": "Dubok konvektivni granični sloj (visok vrh termike) u paru s dovoljno nestabilnosti da termika bude uzgonska, umjeren vjetar da je ne razdere te baza oblaka dovoljno visoka da pruži koristan radni pojas. Ovaj prikaz pokazuje sva četiri elementa kako biste dan mogli procijeniti na prvi pogled."
        },
        {
          "q": "Što je visina graničnog sloja i zašto je važna?",
          "a": "To je debljina zraka koji miješa termika u dizanju – u praksi strop do kojeg vas termika može ponijeti prije nego što dizanje zamre. Viši granični sloj znači više uspone i više klizanja između termika, zbog čega je to ključni broj za jedrenje."
        },
        {
          "q": "Odakle dolaze podaci za jedrenje?",
          "a": "Visina graničnog sloja, CAPE, lifted index i vjetrovi u visini izračunavaju se iz numeričkih meteoroloških modela putem Open-Meteo, diljem svijeta. Riječ je o modelskoj smjernici ažuriranoj tijekom dana – prije leta uvijek unakrsno provjerite službenu zrakoplovnu i lokacijsku prognozu."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Vrućina je opasna manje zbog broja na termometru, a više zbog onoga što čini tijelu – a to ovisi o vlažnosti. Ovaj prikaz očitava prividnu (osjetnu) temperaturu i temperaturu vlažnog termometra, brojku koja odlučuje koliko dobro znojenje još može hladiti tijelo, te ih spaja u razinu toplinskog opterećenja blisku WBGT-u, na ljestvici od „nema“ do „ekstremno“. Sve iz Open-Meteo, diljem svijeta. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Osjećaj topline naspram vlažnog termometra",
            "text": "Prividna temperatura obuhvaća vlažnost, vjetar i sunce; temperatura vlažnog termometra tvrda je fiziološka granica – točka nakon koje znojenje više ne može hladiti tijelo. Zajedno govore kako se vrućina zapravo osjeća i koliko je rizična."
          },
          {
            "label": "Razina iz sata u sat",
            "text": "Bojom kodirana razina toplinskog opterećenja za svaki sat dana, kako biste vidjeli kada prelazi iz umjerene u visoku ili ekstremnu i aktivnosti prilagodili hladnijim razdobljima."
          },
          {
            "label": "Prognoza i savjeti",
            "text": "5-dnevna prognoza dnevnog vršnog toplinskog opterećenja uz zdravstvene savjete prilagođene svakoj razini – hidracija, hlad i kada ostati u zatvorenom."
          }
        ]
      },
      "faq": [
        {
          "q": "Koja je razlika između osjećaja topline i temperature vlažnog termometra?",
          "a": "Osjećaj topline (prividna temperatura) jest koliko se čini vruće kada se uračunaju vlažnost, vjetar i sunce – brojka udobnosti. Temperatura vlažnog termometra fizička je granica: najhladnije što tijelo može postići znojenjem pri trenutačnoj vlažnosti. Visoka vlažnost podiže vlažni termometar i onesposobljava hlađenje znojenjem, zbog čega upravo ona, a ne temperatura zraka, pokreće stvarnu opasnost od vrućine."
        },
        {
          "q": "Što znači razina toplinskog opterećenja?",
          "a": "To je skala bliska WBGT-u s razinama nema, umjereno, visoko, vrlo visoko i ekstremno, izvedena uglavnom iz temperature vlažnog termometra (ili osjećaja topline gdje vlažni termometar nije dostupan). Više razine znače da tijelo manje učinkovito odaje toplinu, pa napor postaje rizičan ranije – svaka razina dolazi s odgovarajućim zdravstvenim savjetom."
        },
        {
          "q": "Odakle dolaze podaci o toplinskom opterećenju?",
          "a": "Prividna temperatura i temperatura vlažnog termometra, vlažnost i UV izračunavaju se iz numeričkih meteoroloških modela putem Open-Meteo, diljem svijeta, a razina toplinskog opterećenja izvedena je iz njih. Sve je modelska smjernica ažurirana tijekom dana, a ne zamjena za službena upozorenja na vrućinu."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Poljoprivredno vrijeme tiče se zone korijena, a ne samo neba: koliko je tlo toplo i mokro te drži li kiša korak s onim što usjev evapotranspiracijom gubi. Ovaj prikaz očitava temperaturu i vlažnost tla na nekoliko dubina, referentnu evapotranspiraciju (ET0, potreba usjeva za vodom) i oborinu, a zatim izračunava 7-dnevnu vodnu bilancu – sve iz Open-Meteo, diljem svijeta. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Profil tla",
            "text": "Temperatura i vlažnost tla od površine do 81 cm, kako biste vidjeli je li sjetveni sloj dovoljno topao za sjetvu i koliko je dobro zona korijena napunjena vodom."
          },
          {
            "label": "Vodna bilanca",
            "text": "Referentni ET0 naspram oborine tijekom sljedećih 7 dana – bilanca kiše umanjene za potrebe usjeva koja odlučuje isušuje li se tlo i je li potrebno navodnjavanje ili polja ostaju mokra."
          },
          {
            "label": "Prskanje i mraz",
            "text": "Okvirni period za prskanje i poljske radove na temelju vjetra i kiše, uz nadzor mraza za nadolazeće noći, tako da su zanošenje, ispiranje i šteta od hladnoće vidljivi na prvi pogled."
          }
        ]
      },
      "faq": [
        {
          "q": "Što mi govore temperatura i vlažnost tla po dubini?",
          "a": "Površinski slojevi brzo reagiraju na sunce i kišu, dok se dublji slojevi (do 81 cm) mijenjaju sporo i pokazuju stvarnu zalihu vode u zoni korijena. Temperatura tla na dubini sjetve odlučuje hoće li sjeme proklijati; duboka vlažnost govori koliko rezerve usjev ima prije nego što osjeti sušu."
        },
        {
          "q": "Kako se izračunava vodna bilanca?",
          "a": "To je ukupna oborina umanjena za referentnu evapotranspiraciju (ET0 FAO) zbrojena tijekom 7-dnevnog prognostičkog razdoblja. ET0 je potreba usjeva za vodom iz meteorološkog modela; kada kiša zaostaje za njom, bilanca je negativna i tlo se isušuje, a kada je kiša premašuje, bilanca je pozitivna i polja se nadopunjuju."
        },
        {
          "q": "Je li ovo zamjena za obilazak vlastitih polja?",
          "a": "Ne. Riječ je o modelskoj smjernici iz Open-Meteo – tlo, ET0 i kiša za mrežnu ćeliju lokacije, ažurirani tijekom dana. Lokalni tip tla, nagib, dreniranost i faza usjeva mijenjaju stvarnu sliku, pa je koristite za planiranje i uvijek potvrdite na terenu."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Prognoza za surfanje temelji se na pomorskom modelu za određenu obalu i razdvaja dijelove mora koji su bitni surferu: čisto dugoperiodično mrtvo more koje stvara valove za jahanje, lokalno vjetrovno valovlje koje se stvara povrh njega te temperaturu vode o kojoj ovisi izbor neoprenskog odijela. Sve brojke dolaze uživo iz pomorskog modela Open-Meteo, za obale diljem svijeta. Tri stvari koje treba provjeriti:",
        "groups": [
          {
            "label": "Valovi i kvaliteta",
            "text": "Značajna visina i period valova uz grubu procjenu kvalitete surfanja – dugoperiodično mrtvo more umjerene visine postiže najbolju ocjenu, dok mirno more ili kratko vjetrovno valovlje dobiva nisku."
          },
          {
            "label": "Mrtvo more naspram vjetrovnog vala",
            "text": "Visina i period mrtvog mora razdvojeni od lokalno vjetrom podignutog vala, kako biste na prvi pogled razlučili čiste, uredne valove od neurednog vjetrovnog valovlja."
          },
          {
            "label": "Smjer i temperatura",
            "text": "Smjer valova na kompasu i temperatura površine mora, uz 5-dnevnu prognozu valova kako bi nadolazeće mrtvo more bilo vidljivo unaprijed."
          }
        ]
      },
      "faq": [
        {
          "q": "Kako prepoznati dobru prognozu za surfanje?",
          "a": "Tražite solidnu visinu valova uz dug period. Mrtvo more od 1,5 m pri 14 sekundi daje čiste, snažne valove; ista visina pri 5 sekundi znači kratko, neuredno vjetrovno valovlje. Podjela na mrtvo more i vjetrovni val pokazuje koliki je udio uređenog mrtvog mora."
        },
        {
          "q": "Koja je razlika između mrtvog mora i vjetrovnog vala?",
          "a": "Mrtvo more dugoperiodična je energija koja je doputovala od udaljenih oluja i stiže kao čisti, uređeni valovi – dobri za surfanje. Vjetrovni val kratkoperiodično je valovlje koje lokalni vjetar podiže povrh njega. Veći udio mrtvog mora znači čišće i za surfanje pogodnije valove."
        },
        {
          "q": "Odakle dolaze podaci za surfanje?",
          "a": "Visina valova, period, mrtvo more, vjetrovni val, smjer i temperatura površine mora dolaze iz Open-Meteo pomorskog modela, ažuriranog tijekom dana. Pokriva obale i otvoreni ocean, pa točke u unutrašnjosti ne prikazuju podatke."
        }
      ]
    }
  },
  "sl": {
    "mountain": {
      "intro": {
        "lead": "Gorsko vreme je pravzaprav vprašanje višine: v dolini je lahko milo, medtem ko na vrhu divja snežni metež. Ta pogled odčita višino ničte izoterme (izoterma 0 °C), modelirano snežno mejo ter temperaturo in veter v posameznih višinskih pasovih nad lokacijo – višina vsakega pasu je vzeta iz modelske geopotencialne višine, zato je to dejanski nivo in ne fiksna ocena temperaturnega gradienta. Vse iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Ničta izoterma in snežna meja",
            "text": "Višina nivoja 0 °C in višina, na kateri se padavine spremenijo v sneg – dve številki, ki odločata, ali visoko zgoraj dežuje ali sneži in kje danes leži snežna meja."
          },
          {
            "label": "Razmere po višini",
            "text": "Temperatura in veter v vsakem pasu od nadmorske višine lokacije do visokogorskih nivojev, tako da lahko odčitate razmere na višini, kamor se dejansko odpravljate."
          },
          {
            "label": "Napoved snežnih padavin",
            "text": "7-dnevna napoved snežnih padavin in temperature, tako da so prihajajoči sneg in hladna obdobja vidni na prvi pogled."
          }
        ]
      },
      "faq": [
        {
          "q": "Kaj je ničta izoterma in zakaj je pomembna?",
          "a": "Ničta izoterma je višina izoterme 0 °C. Nad njo so temperature pod ničlo in padavine so sneg; pod njo je dež. V gorah odloča o snežni meji, plazovnih razmerah in o tem, ali je pot poledenela – zato je pogosto najkoristnejša posamezna številka."
        },
        {
          "q": "Kako se izračuna temperatura na višini?",
          "a": "Izhaja iz polj tlačnih nivojev vremenskega modela, natančna višina vsakega pasu pa je modelska geopotencialna višina za ta tlačni nivo – dejanska nadmorska višina tega nivoja danes, in ne fiksna predpostavka o temperaturnem gradientu. Zato se višine pasov iz dneva v dan nekoliko premikajo."
        },
        {
          "q": "Ali je to napoved za določen vrh?",
          "a": "To je višinski profil nad lokacijo: razmere na nadmorski višini kraja in v vsakem višjem pasu. Za določen vrh preberite pas, ki je najbližje njegovi višini. Vse je modelska usmeritev Open-Meteo, posodobljena čez dan."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Kratkoročna napoved dežja odgovarja na eno zelo praktično vprašanje: ali v naslednji uri ali dveh potrebujem dežnik? Ta pogled odčita 15-minutno serijo padavin Open-Meteo in vam pove, ali dežuje prav zdaj, približno kdaj naj bi se dež začel ali prenehal, kako močan bo in kakšna je verjetnost dežja iz ure v uro po tem. Po vsem svetu, in kjer podrobni podatki niso objavljeni, se opre na urno napoved. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Ali zdaj dežuje?",
            "text": "Jasen odčitek stanja za ta trenutek, s trenutno intenzivnostjo – rahel, zmeren ali močan dež – in intenzivnostjo padavin v mm/h."
          },
          {
            "label": "Čas začetka in konca",
            "text": "15-minutna časovnica kaže, kdaj naj bi se naslednji dež začel in kdaj naj bi popustil, z oznakami na stolpcih, tako da je čas očiten na prvi pogled."
          },
          {
            "label": "Urna verjetnost dežja",
            "text": "Napoved verjetnosti dežja iz ure v uro, ki razširi sliko dlje v dan, ko poteče 2-urno okno kratkoročne napovedi."
          }
        ]
      },
      "faq": [
        {
          "q": "Bo v naslednji uri deževalo?",
          "a": "Prav za to je kratkoročna napoved. Statusna ploščica vam pove, ali dež pada prav zdaj, in če je suho, časovnica oceni, čez koliko minut naj bi se dež začel. Onkraj dveh ur uporabite urne stolpce verjetnosti dežja."
        },
        {
          "q": "Kako natančen je čas?",
          "a": "Kratkoročno časovno ujemanje je običajno dobro na 10–20 minut natančno, a se lahko premakne, zlasti ob konvektivnih plohah in nevihtah, ki hitro nastanejo in razpadejo. Čase začetka in konca obravnavajte kot najboljšo oceno in jih preverite, ko se trenutek približuje."
        },
        {
          "q": "Zakaj se včasih namesto 15-minutnih korakov prikaže urni pogled?",
          "a": "15-minutna serija padavin ni objavljena za vsak model ali regijo. Kjer je ni, se pogled elegantno prilagodi na urno napoved padavin, tako da še vedno dobite uporabno kratkoročno napoved."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Pri jadralnem letenju gre za zrak, ki se dviga. Ta pogled odčita višino konvektivnega mejnega sloja – kako visoko lahko termika ponese jadralno letalo ali jadralnega padalca, preden vzgon zamre – skupaj s tem, kako nestabilen je zrak (CAPE in lifted index), bazo kumulusov, ki omeji uporabni pas, ter veter na nivojih, kjer dejansko letite. Vse se izračuna sproti iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Vrh termike in moč",
            "text": "Višina mejnega sloja je strop, do katerega se dviga termika; skupaj z nestabilnostjo daje hitro oceno od šibkega do močnega, kako visok in kako silovit bo danes vzgon."
          },
          {
            "label": "Najboljše okno",
            "text": "Termika se razvije, ko se tla ogrejejo, in proti večeru zamre – stran izbere najboljše zvezno okno dneva in njegovo vršno višino, tako da lahko načrtujete, kdaj vzleteti."
          },
          {
            "label": "Veter v višinah",
            "text": "Veter pri tleh ter na nivojih 925 in 850 hPa, tako da lahko presodite zanašanje in ali je dan izvedljiv ali prevetren v višinah."
          }
        ]
      },
      "faq": [
        {
          "q": "Kaj naredi dober dan za jadralno letenje?",
          "a": "Globok konvektivni mejni sloj (visok vrh termike) v paru z dovolj nestabilnosti, da so termike vzgonske, zmerni vetrovi, da jih ne raztrga, in dovolj visoka baza oblakov, da daje uporaben delovni pas. Ta pogled prikazuje vse štiri, tako da lahko dan presodite na prvi pogled."
        },
        {
          "q": "Kaj je višina mejnega sloja in zakaj je pomembna?",
          "a": "To je debelina zraka, ki ga premešavajo vzhajajoče termike – v praksi strop, do katerega vas termika lahko ponese, preden vzgon zamre. Višji mejni sloj pomeni višje dvige in več preleta med termikami, zato je to osrednja številka za jadralno letenje."
        },
        {
          "q": "Od kod izvirajo podatki za jadralno letenje?",
          "a": "Višina mejnega sloja, CAPE, lifted index in vetrovi v višinah so izračunani iz numeričnih vremenskih modelov prek Open-Meteo, po vsem svetu. To je modelska usmeritev, posodobljena čez dan – pred letenjem vedno preverite uradno letalsko in lokalno napoved."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Vročina ni nevarna toliko zaradi številke na termometru, kolikor zaradi tega, kar naredi telesu – to pa je odvisno od vlažnosti. Ta pogled odčita navidezno (občuteno) temperaturo in temperaturo mokrega termometra, tisto vrednost, ki odloča, kako dobro vas potenje še lahko hladi, ter ju združi v stopnjo vročinske obremenitve, blizu WBGT, od brez do skrajne. Vse iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Občutena proti mokremu termometru",
            "text": "Navidezna temperatura upošteva vlažnost, veter in sonce; temperatura mokrega termometra je trda fiziološka meja – točka, onkraj katere potenje telesa ne more več hladiti. Skupaj povesta, kako se vročina dejansko občuti in kako tvegana je."
          },
          {
            "label": "Stopnja iz ure v uro",
            "text": "Barvno označena stopnja vročinske obremenitve za vsako uro dneva, tako da vidite, kdaj prestopi iz zmerne v visoko ali skrajno, in dejavnosti prilagodite hladnejšim oknom."
          },
          {
            "label": "Napoved in nasveti",
            "text": "5-dnevna napoved dnevne vršne vročinske obremenitve ter zdravstveni nasveti, prilagojeni vsaki stopnji – hidracija, senca in kdaj ostati v zaprtih prostorih."
          }
        ]
      },
      "faq": [
        {
          "q": "Kakšna je razlika med občuteno temperaturo in temperaturo mokrega termometra?",
          "a": "Občutena (navidezna) temperatura je to, kako vroče se zdi, ko upoštevamo vlažnost, veter in sonce – vrednost udobja. Temperatura mokrega termometra je fizikalna meja: najhladneje, kolikor se telo lahko ohladi s potenjem pri trenutni vlažnosti. Visoka vlažnost dvigne mokri termometer in ohromi hlajenje s potenjem, zato prav ta, in ne temperatura zraka, poganja resnično nevarnost vročine."
        },
        {
          "q": "Kaj pomeni stopnja vročinske obremenitve?",
          "a": "To je lestvica, blizu WBGT, od brez prek zmerne, visoke in zelo visoke do skrajne, izpeljana predvsem iz temperature mokrega termometra (ali občutene temperature, kjer mokri termometer ni na voljo). Višje stopnje pomenijo, da telo manj učinkovito oddaja toploto, zato napor prej postane tvegan – vsaka stopnja ima ustrezen zdravstveni nasvet."
        },
        {
          "q": "Od kod izvirajo podatki o vročinski obremenitvi?",
          "a": "Navidezna temperatura in temperatura mokrega termometra, vlažnost in UV so izračunani iz numeričnih vremenskih modelov prek Open-Meteo, po vsem svetu, stopnja vročinske obremenitve pa je izpeljana iz njih. Vse je modelska usmeritev, posodobljena čez dan, in ne nadomestilo za uradna vročinska opozorila."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Kmetijsko vreme je vprašanje koreninske cone, ne le neba: kako topla in kako mokra so tla ter ali dež dohaja to, kar rastlina prevaja. Ta pogled odčita temperaturo in vlažnost tal na več globinah, referenčno evapotranspiracijo (ET0, poraba vode rastlin) in padavine, nato pa izračuna 7-dnevno vodno bilanco – vse iz Open-Meteo, po vsem svetu. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Talni profil",
            "text": "Temperatura in vlažnost tal od površine do 81 cm globine, tako da vidite, ali je setvišče dovolj toplo za setev in kako dobro je koreninska cona napolnjena z vodo."
          },
          {
            "label": "Vodna bilanca",
            "text": "Referenčni ET0 proti padavinam v naslednjih 7 dneh – bilanca dež minus poraba, ki odloča, ali se tla sušijo in je namakanje potrebno ali pa polja ostajajo mokra."
          },
          {
            "label": "Škropljenje in pozeba",
            "text": "Groba ocena okna za škropljenje in delo na polju iz vetra in dežja, poleg opozorila o pozebi za prihodnje noči, tako da so zanašanje, spiranje in mrazna škoda vidni na prvi pogled."
          }
        ]
      },
      "faq": [
        {
          "q": "Kaj mi pove temperatura in vlažnost tal po globini?",
          "a": "Površinske plasti se hitro odzivajo na sonce in dež, medtem ko se globlje plasti (do 81 cm) spreminjajo počasi in kažejo pravo vodno rezervo v koreninski coni. Temperatura tal na globini setve odloča, ali seme vzkali; globinska vlažnost pove, koliko rezerve ima posevek, preden občuti sušo."
        },
        {
          "q": "Kako se izračuna vodna bilanca?",
          "a": "To so skupne padavine minus referenčna evapotranspiracija (ET0 FAO), seštete čez 7-dnevno obdobje napovedi. ET0 je poraba vode rastlin iz vremenskega modela; ko dež zaostaja za njo, je bilanca negativna in tla se sušijo, ko dež presega ET0, je bilanca pozitivna in polja se napolnijo."
        },
        {
          "q": "Ali to nadomešča pregled mojih lastnih polj?",
          "a": "Ne. To je modelska usmeritev Open-Meteo – tla, ET0 in dež za mrežno celico lokacije, posodobljeno čez dan. Lokalni tip tal, naklon, drenaža in razvojni stadij posevka spremenijo pravo sliko, zato jo uporabite za načrtovanje in vedno potrdite na terenu."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Napoved za deskanje odčita morski model za obalo in loči dele morja, ki so pomembni za deskarja: čisto dolgoperiodno mrtvo valovanje, ki ustvarja valove za deskanje, lokalno vetrno vzvalovanje nad njim in temperaturo vode, ki odloča o vašem neoprenu. Vsaka vrednost je aktualna iz morskega modela Open-Meteo, po vsem svetu vzdolž obal. Tri stvari, ki jih velja preveriti:",
        "groups": [
          {
            "label": "Valovi in kakovost",
            "text": "Signifikantna višina in perioda valov ter groba ocena kakovosti deskanja – dolgoperiodno mrtvo valovanje zmerne višine je najbolje ocenjeno, mirna voda ali kratko vetrno vzvalovanje pa nizko."
          },
          {
            "label": "Mrtvo proti vetrnemu valovanju",
            "text": "Višina in perioda mrtvega valovanja, ločeni od lokalno vetrom gnanega vala, tako da na prvi pogled ločite čisto deskanje od prevetrenega vzvalovanja."
          },
          {
            "label": "Smer in temperatura",
            "text": "Smer valov na kompasu in temperatura morske površine, poleg 5-dnevne napovedi valov, tako da je prihajajoče mrtvo valovanje vidno vnaprej."
          }
        ]
      },
      "faq": [
        {
          "q": "Kaj naredi dober odčitek napovedi za deskanje?",
          "a": "Poiščite spodobno višino valov v paru z dolgo periodo. Mrtvo valovanje 1,5 m pri 14 sekundah je čisto, močno deskanje; enaka višina pri 5 sekundah je kratko, razgibano vetrno valovanje. Razmerje med mrtvim in vetrnim valovanjem kaže, kolikšen del morja je urejeno mrtvo valovanje."
        },
        {
          "q": "Kakšna je razlika med mrtvim in vetrnim valovanjem?",
          "a": "Mrtvo valovanje je dolgoperiodna energija, ki je pripotovala iz oddaljenih neviht in prispe kot čisti, urejeni valovi – dobro deskanje. Vetrno valovanje je kratkoperiodno vzvalovanje, ki ga nad njim dviguje lokalni veter. Večji delež mrtvega valovanja pomeni čistejše valove, primernejše za deskanje."
        },
        {
          "q": "Od kod izvirajo podatki za deskanje?",
          "a": "Višina, perioda in smer valov, mrtvo valovanje, vetrno valovanje ter temperatura morske površine izvirajo iz morskega modela Open-Meteo, posodobljenega čez dan. Zajema obale in odprto morje, zato točke v notranjosti ne prikazujejo podatkov."
        }
      ]
    }
  },
  "lt": {
    "mountain": {
      "intro": {
        "lead": "Kalnų orai iš esmės priklauso nuo aukščio: slėnyje gali būti švelnu, o viršukalnėje siausti pūga. Šis rodinys nuskaito nulinės izotermos aukštį (0 °C izotermą), modeliuotą sniego ribą bei temperatūrą ir vėją kiekvienoje aukščio juostoje virš vietovės – kiekvienos juostos aukštis paimtas iš modelio geopotencialinio aukščio, todėl tai realus lygis, o ne fiksuota temperatūros gradiento prielaida. Viskas iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Nulinė izoterma ir sniego riba",
            "text": "0 °C lygio aukštis ir aukštis, kuriame krituliai virsta sniegu – du skaičiai, lemiantys, ar aukštumose lyja, ar sninga, ir kur šiandien yra sniego riba."
          },
          {
            "label": "Sąlygos pagal aukštį",
            "text": "Temperatūra ir vėjas kiekvienoje juostoje nuo vietovės aukščio iki aukštakalnių lygių, kad galėtumėte matyti sąlygas tame aukštyje, į kurį iš tikrųjų kylate."
          },
          {
            "label": "Snygio prognozė",
            "text": "7 dienų snygio ir temperatūros prognozė, kad artėjantis sniegas ir šalčiai būtų matomi iš pirmo žvilgsnio."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas yra nulinė izoterma ir kodėl ji svarbi?",
          "a": "Nulinė izoterma yra 0 °C izotermos aukštis. Virš jos temperatūra žemiau nulio ir krituliai iškrenta kaip sniegas; žemiau jos – kaip lietus. Kalnuose ji lemia sniego ribą, sniego griūčių sąlygas ir tai, ar takas apledėjęs – todėl tai dažnai vienas naudingiausių skaičių."
        },
        {
          "q": "Kaip apskaičiuojama temperatūra aukštumoje?",
          "a": "Ji gaunama iš orų modelio slėgio lygių laukų, o tikslus kiekvienos juostos aukštis yra to slėgio lygio modelio geopotencialinis aukštis – realus to lygio aukštis šiandien, o ne fiksuota temperatūros gradiento prielaida. Būtent todėl juostų aukščiai kasdien šiek tiek keičiasi."
        },
        {
          "q": "Ar tai konkrečios viršukalnės prognozė?",
          "a": "Tai aukščio profilis virš vietovės: sąlygos vietovės aukštyje ir kiekvienoje aukštesnėje juostoje. Konkrečiai viršukalnei skaitykite juostą, artimiausią jos aukščiui. Viskas yra modelio orientacinės reikšmės iš Open-Meteo, atnaujinamos per dieną."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Lietaus trumpaprognozė atsako į vieną labai praktišką klausimą: ar per artimiausią valandą ar dvi man reikės skėčio? Šis rodinys nuskaito Open-Meteo 15 minučių kritulių eilutę ir pasako, ar dabar lyja, maždaug kada lietus turėtų prasidėti ar baigtis, koks jis stiprus ir kokia valandinė lietaus tikimybė po to. Visame pasaulyje, o kur smulkūs duomenys nepublikuojami – grįžtama prie valandinės prognozės. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Ar dabar lyja?",
            "text": "Aiškus šio momento būsenos rodmuo su esamu intensyvumu – silpnas, vidutinis ar smarkus – ir kritulių intensyvumu mm/h."
          },
          {
            "label": "Pradžios ir pabaigos laikas",
            "text": "15 minučių laiko juosta rodo, kada tikimasi artimiausio lietaus pradžios ir kada jis turėtų liautis, su žymekliais ant stulpelių, kad laikas būtų aiškus iš pirmo žvilgsnio."
          },
          {
            "label": "Valandinė lietaus tikimybė",
            "text": "Valandinė lietaus tikimybės prognozė, kuri pratęsia vaizdą toliau į dieną, pasibaigus 2 valandų trumpaprognozės langui."
          }
        ]
      },
      "faq": [
        {
          "q": "Ar lis per artimiausią valandą?",
          "a": "Būtent tam ir skirta trumpaprognozė. Būsenos plytelė pasako, ar dabar lyja, o jei sausa – laiko juosta įvertina, po kiek minučių lietus turėtų prasidėti. Ilgiau nei dviem valandoms naudokite valandinius lietaus tikimybės stulpelius."
        },
        {
          "q": "Kiek tikslus laikas?",
          "a": "Trumpalaikės prognozės laikas paprastai tikslus iki 10–20 minučių, bet gali pasislinkti, ypač su konvekcinėmis liūtimis ir perkūnijomis, kurios greitai susidaro ir išsisklaido. Vertinkite pradžios ir pabaigos laikus kaip geriausią įvertį ir pasitikrinkite artėjant momentui."
        },
        {
          "q": "Kodėl kartais rodomas valandinis rodinys vietoj 15 minučių žingsnių?",
          "a": "15 minučių kritulių eilutė publikuojama ne kiekvienam modeliui ar regionui. Kur jos nėra, rodinys sklandžiai pereina prie valandinės kritulių prognozės, kad vis tiek gautumėte naudingą trumpaprognozę."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Sklandymas priklauso nuo kylančio oro. Šis rodinys nuskaito konvekcinio ribinio sluoksnio aukštį – kaip aukštai termikai gali pakelti sklandytuvą ar parasparnį, kol išnyksta kėlimas – kartu su oro nestabilumu (CAPE ir pakelto sluoksnio indeksas), kamuolinių debesų pagrindu, ribojančiu naudingą juostą, ir vėju tuose lygiuose, kuriuose iš tikrųjų skrendate. Viskas apskaičiuojama tiesiogiai iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Termikų viršus ir stiprumas",
            "text": "Ribinio sluoksnio aukštis yra lubos, iki kurių kyla termikai; kartu su nestabilumu jis iš karto parodo – nuo silpno iki stipraus – kaip aukštai ir kaip energingai šiandien kils oras."
          },
          {
            "label": "Geriausias metas",
            "text": "Termikai stiprėja žemei įšilus ir silpsta link vakaro – puslapis parenka geriausią ištisinį dienos tarpsnį ir jo didžiausią aukštį, kad galėtumėte suplanuoti, kada startuoti."
          },
          {
            "label": "Vėjas aukštumose",
            "text": "Vėjas prie paviršiaus ir 925 bei 850 hPa lygiuose, kad galėtumėte įvertinti dreifą ir ar diena tinkama, ar aukštumose per vėjuota."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas sudaro gerą sklandymo dieną?",
          "a": "Gilus konvekcinis ribinis sluoksnis (aukštas termikų viršus) kartu su pakankamu nestabilumu, kad termikai stipriai keltų, vidutinis vėjas, kad jų neišardytų, ir debesų pagrindas, pakankamai aukštas, kad suteiktų naudingą darbinę juostą. Šis rodinys parodo visus keturis, kad galėtumėte įvertinti dieną iš pirmo žvilgsnio."
        },
        {
          "q": "Kas yra ribinio sluoksnio aukštis ir kodėl jis svarbus?",
          "a": "Tai oro sluoksnio, kurį maišo kylantys termikai, storis – praktiškai lubos, iki kurių termikas gali jus pakelti prieš išnykstant kėlimui. Aukštesnis ribinis sluoksnis reiškia aukštesnius pakilimus ir daugiau sklendimo tarp termikų, todėl tai pagrindinis sklandymo skaičius."
        },
        {
          "q": "Iš kur gaunami sklandymo duomenys?",
          "a": "Ribinio sluoksnio aukštis, CAPE, pakelto sluoksnio indeksas ir vėjas aukštumose apskaičiuoti iš skaitinių orų modelių per Open-Meteo, visame pasaulyje. Tai modelio orientacinės reikšmės, atnaujinamos per dieną – prieš skrisdami visada pasitikrinkite oficialią aviacijos ir vietovės prognozę."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Karštis pavojingas ne tiek dėl skaičiaus termometre, kiek dėl to, ką jis daro kūnui – o tai priklauso nuo drėgnumo. Šis rodinys nuskaito juntamąją temperatūrą ir šlapio termometro temperatūrą, rodiklį, lemiantį, kaip gerai prakaitavimas dar gali jus atvėsinti, ir sulieja jas į prie WBGT artimą karščio streso lygį nuo „nėra“ iki ekstremalaus. Viskas iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Juntamoji prieš šlapio termometro",
            "text": "Juntamoji temperatūra apima drėgnumą, vėją ir saulę; šlapio termometro temperatūra yra griežta fiziologinė riba – taškas, kurį peržengus prakaitavimas nebegali atvėsinti kūno. Kartu jos parodo, kaip karštis iš tikrųjų juntamas ir kiek jis rizikingas."
          },
          {
            "label": "Valandinis lygis",
            "text": "Spalvomis pažymėtas karščio streso lygis kiekvienai dienos valandai, kad matytumėte, kada jis pereina iš vidutinio į aukštą ar ekstremalų, ir suplanuotumėte veiklą pagal vėsesnius tarpsnius."
          },
          {
            "label": "Prognozė ir patarimai",
            "text": "5 dienų dienos didžiausio karščio streso prognozė bei kiekvienam lygiui pritaikyti sveikatos patarimai – skysčių papildymas, pavėsis ir kada likti patalpose."
          }
        ]
      },
      "faq": [
        {
          "q": "Kuo skiriasi juntamoji ir šlapio termometro temperatūra?",
          "a": "Juntamoji temperatūra yra tai, kaip karšta juntama, kai įtraukiami drėgnumas, vėjas ir saulė – komforto rodiklis. Šlapio termometro temperatūra yra fizinė riba: vėsiausia, kiek kūnas gali atvėsti prakaituodamas esamame drėgnume. Didelis drėgnumas kelia šlapio termometro temperatūrą ir stabdo prakaito vėsinimą, todėl būtent ji, o ne oro temperatūra, lemia tikrą karščio pavojų."
        },
        {
          "q": "Ką reiškia karščio streso lygis?",
          "a": "Tai prie WBGT artima skalė nuo „nėra“ per vidutinį, aukštą ir labai aukštą iki ekstremalaus, išvedama daugiausia iš šlapio termometro temperatūros (arba juntamosios temperatūros, kai šlapio termometro nėra). Aukštesni lygiai reiškia, kad kūnas prasčiau šalina šilumą, todėl krūvis tampa rizikingas anksčiau – kiekvienas lygis lydimas atitinkamų sveikatos patarimų."
        },
        {
          "q": "Iš kur gaunami karščio streso duomenys?",
          "a": "Juntamoji ir šlapio termometro temperatūros, drėgnumas ir UV apskaičiuoti iš skaitinių orų modelių per Open-Meteo, visame pasaulyje, o karščio streso lygis išvedamas iš jų. Viskas yra modelio orientacinės reikšmės, atnaujinamos per dieną, o ne oficialių karščio įspėjimų pakaitalas."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Žemės ūkio orams svarbi šaknų zona, o ne vien dangus: kaip šiltas ir kaip drėgnas dirvožemis ir ar lietus neatsilieka nuo to, ką augalas išgarina. Šis rodinys nuskaito dirvožemio temperatūrą ir drėgnumą keliuose gyliuose, etaloninę evapotranspiraciją (ET0, augalų vandens poreikį) ir kritulius, tada apskaičiuoja 7 dienų vandens balansą – viskas iš Open-Meteo, visame pasaulyje. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Dirvožemio profilis",
            "text": "Dirvožemio temperatūra ir drėgnumas nuo paviršiaus iki 81 cm, kad matytumėte, ar sėklovietė pakankamai šilta sėti ir kaip gerai šaknų zona prisotinta vandens."
          },
          {
            "label": "Vandens balansas",
            "text": "Etaloninis ET0 prieš kritulius per artimiausias 7 dienas – lietaus-minus-poreikio balansas, lemiantis, ar dirvožemis džiūsta ir reikia drėkinimo, ar laukai lieka šlapi."
          },
          {
            "label": "Purškimas ir šalnos",
            "text": "Apytikslis purškimo ir lauko darbų tarpsnis pagal vėją ir lietų bei šalnų stebėsena artimiausioms naktims, kad dreifas, išplovimas ir šalčio žala būtų matomi iš pirmo žvilgsnio."
          }
        ]
      },
      "faq": [
        {
          "q": "Ką man pasako dirvožemio temperatūra ir drėgnumas pagal gylį?",
          "a": "Paviršiniai sluoksniai greitai reaguoja į saulę ir lietų, o gilesni sluoksniai (iki 81 cm) kinta lėtai ir rodo tikrąjį vandens rezervą šaknų zonoje. Dirvožemio temperatūra sėjos gylyje lemia, ar sėklos sudygs; gilus drėgnumas pasako, kiek atsargos turi augalas, kol pajus sausrą."
        },
        {
          "q": "Kaip apskaičiuojamas vandens balansas?",
          "a": "Tai bendras kritulių kiekis minus etaloninė evapotranspiracija (ET0 FAO), susumuoti per 7 dienų prognozės laikotarpį. ET0 yra augalų vandens poreikis iš orų modelio; kai lietaus mažiau nei jo, balansas neigiamas ir dirvožemis džiūsta, o kai lietaus daugiau – balansas teigiamas ir laukai papildomi."
        },
        {
          "q": "Ar tai pakeičia mano paties laukų apžiūrą?",
          "a": "Ne. Tai modelio orientacinės reikšmės iš Open-Meteo – dirvožemis, ET0 ir lietus vietovės tinklelio langelyje, atnaujinami per dieną. Vietinis dirvožemio tipas, šlaitas, drenažas ir augalo tarpsnis keičia tikrąjį vaizdą, todėl naudokite tai planuodami ir visada patikrinkite vietoje."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Banglenčių prognozė nuskaito jūros modelį pakrantei ir atskiria banglentininkui svarbias jūros dalis: švarią ilgo periodo mūšą, sukuriančią banglentėms tinkamas bangas, vietinę smulkią vėjo bangą virš jos ir vandens temperatūrą, lemiančią jūsų hidrokostiumą. Kiekvienas rodiklis tiesiogiai iš Open-Meteo jūros modelio, visame pasaulyje palei pakrantes. Trys dalykai, kuriuos verta pasitikrinti:",
        "groups": [
          {
            "label": "Bangos ir kokybė",
            "text": "Reikšmingas bangų aukštis ir periodas bei apytikslis banglenčių kokybės rodmuo – ilgo periodo, vidutinio aukščio mūša vertinama geriausiai, ramus vanduo ar trumpa smulki vėjo banga – žemai."
          },
          {
            "label": "Mūša prieš vėjo bangą",
            "text": "Giliosios mūšos aukštis ir periodas, atskirti nuo vietinio vėjo sukeltos bangos, kad iš pirmo žvilgsnio atskirtumėte švarias banglenčių sąlygas nuo išpūstos smulkios bangos."
          },
          {
            "label": "Kryptis ir temperatūra",
            "text": "Bangų kryptis kompaso rodmenimis ir jūros paviršiaus temperatūra bei 5 dienų bangų prognozė, kad artėjanti mūša būtų matoma iš anksto."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas sudaro gerą banglenčių prognozės rodmenį?",
          "a": "Ieškokite padoraus bangų aukščio kartu su ilgu periodu. 1,5 m mūša su 14 sekundžių periodu yra švarios, galingos banglenčių sąlygos; tas pats aukštis su 5 sekundžių periodu yra trumpa, nelygi vėjo banga. Mūšos ir vėjo bangos pasiskirstymas rodo, kiek jūros yra organizuota gilioji mūša."
        },
        {
          "q": "Kuo skiriasi mūša ir vėjo banga?",
          "a": "Mūša yra ilgo periodo energija, atkeliavusi iš tolimų audrų ir atplaukianti kaip švarios, tvarkingos bangos – gerosios banglenčių sąlygos. Vėjo banga yra trumpo periodo smulki banga, kurią virš jos kelia vietinis vėjas. Didesnė mūšos dalis reiškia švaresnes, banglentėms tinkamesnes bangas."
        },
        {
          "q": "Iš kur gaunami banglenčių duomenys?",
          "a": "Bangų aukštis, periodas, mūša, vėjo banga, kryptis ir jūros paviršiaus temperatūra gaunami iš Open-Meteo jūros modelio, atnaujinamo per dieną. Jis apima pakrantes ir atvirą vandenyną, todėl sausumos taškuose duomenų nerodoma."
        }
      ]
    }
  },
  "lv": {
    "mountain": {
      "intro": {
        "lead": "Kalnu laikapstākļi patiesībā ir par augstumu: ielejā var būt maigi, kamēr virsotnē plosās sniega vētra. Šis skats nolasa sasalšanas līmeņa augstumu (0 °C izotermu), modelētu sniega robežu, kā arī temperatūru un vēju katrā augstuma joslā virs vietas – katras joslas augstums ņemts no modeļa ģeopotenciālā augstuma, tāpēc tas ir reālais līmenis, nevis fiksēts temperatūras krituma pieņēmums. Viss no Open-Meteo, visā pasaulē. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Sasalšanas un sniega robeža",
            "text": "0 °C līmeņa augstums un augstums, kurā nokrišņi pārvēršas sniegā – divi skaitļi, kas izšķir, vai augšā ir lietus vai sniegs, un kur šodien atrodas sniega robeža."
          },
          {
            "label": "Apstākļi pa augstumiem",
            "text": "Temperatūra un vējš katrā joslā no vietas paša augstuma līdz augstkalnu līmeņiem, lai jūs varētu nolasīt apstākļus tajā augstumā, uz kuru patiešām dodaties."
          },
          {
            "label": "Snigšanas prognoze",
            "text": "7 dienu snigšanas un temperatūras prognoze, lai gaidāmā snigšana un aukstuma periodi būtu redzami vienā acu uzmetienā."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas ir sasalšanas līmenis un kāpēc tas ir svarīgs?",
          "a": "Sasalšanas līmenis ir 0 °C izotermas augstums. Virs tā temperatūra ir zem nulles un nokrišņi ir sniegs; zem tā tas ir lietus. Kalnos tas izšķir sniega robežu, lavīnu apstākļus un to, vai taka ir apledojusi – tāpēc tas bieži ir viens no noderīgākajiem skaitļiem."
        },
        {
          "q": "Kā tiek noteikta temperatūra augstumā?",
          "a": "Tā nāk no laika modeļa spiediena līmeņu laukiem, un katras joslas precīzais augstums ir modeļa ģeopotenciālais augstums attiecīgajam spiediena līmenim – šī līmeņa reālais augstums šodien, nevis fiksēts temperatūras krituma pieņēmums. Tāpēc joslu augstumi no dienas uz dienu nedaudz mainās."
        },
        {
          "q": "Vai šī ir prognoze konkrētai virsotnei?",
          "a": "Tas ir augstuma profils virs vietas: apstākļi vietas paša augstumā plus katrā augstākajā joslā. Konkrētai virsotnei nolasiet joslu, kas ir vistuvāk tās virsotnes augstumam. Viss ir modeļa vadlīnijas no Open-Meteo, kas tiek atjauninātas visas dienas garumā."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Lietus tuvprognoze atbild uz vienu ļoti praktisku jautājumu: vai tuvākajā stundā vai divās man vajadzēs lietussargu? Šis skats nolasa Open-Meteo 15 minūšu nokrišņu rindu, lai pateiktu, vai līst tieši tagad, aptuveni kad lietus gaidāms sākties vai beigties, cik stiprs tas kļūst, un lietus iespējamību stundu pa stundai pēc tam. Visā pasaulē, un tas atgriežas pie stundas prognozes, kur smalkie dati nav publicēti. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Vai tagad līst?",
            "text": "Skaidrs statusa rādījums šim brīdim ar pašreizējo intensitāti – neliels, mērens vai stiprs – un nokrišņu intensitāti mm/h."
          },
          {
            "label": "Sākuma un beigu laiks",
            "text": "15 minūšu laika ass rāda, kad nākamais lietus gaidāms sākties un kad tam vajadzētu norimt, ar marķieriem uz joslām, lai laiks būtu acīmredzams vienā acu uzmetienā."
          },
          {
            "label": "Lietus iespējamība pa stundām",
            "text": "Lietus varbūtības prognoze stundu pa stundai, kas paplašina ainu tālāk dienā, kad 2 stundu tuvprognozes logs beidzas."
          }
        ]
      },
      "faq": [
        {
          "q": "Vai tuvākajā stundā līs?",
          "a": "Tieši tam ir paredzēta tuvprognoze. Statusa lauks pasaka, vai lietus līst tieši tagad, un, ja ir sauss, laika ass aplēš, cik minūtes līdz brīdim, kad lietus gaidāms sākties. Tālāk par divām stundām izmantojiet stundas lietus iespējamības joslas."
        },
        {
          "q": "Cik precīzs ir laiks?",
          "a": "Īstermiņa laiks parasti ir precīzs līdz 10–20 minūtēm, taču var mainīties, īpaši konvektīvo lietusgāžu un pērkona negaisu gadījumā, kas veidojas un izklīst ātri. Uztveriet sākuma un beigu laikus kā labāko aplēsi un pārbaudiet vēlreiz, tuvojoties attiecīgajam brīdim."
        },
        {
          "q": "Kāpēc dažreiz tiek rādīts stundas skats, nevis 15 minūšu soļi?",
          "a": "15 minūšu nokrišņu rinda netiek publicēta katram modelim vai reģionam. Kur tās nav, skats gludi pāriet uz stundas nokrišņu prognozi, lai jūs joprojām saņemtu izmantojamu tuvprognozi."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Lidošana ir par gaisu, kas paceļas. Šis skats nolasa konvektīvā robežslāņa augstumu – cik augstu termiki var aiznest planieri vai deltaplānu, pirms kāpums izbeidzas – kopā ar to, cik nestabils ir gaiss (CAPE un pacēluma indekss), gubu mākoņu pamatni, kas ierobežo noderīgo joslu, un vēju līmeņos, kuros jūs patiešām lidojat. Viss tiek aprēķināts tiešsaistē no Open-Meteo, visā pasaulē. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Termiku augšējā robeža un spēks",
            "text": "Robežslāņa augstums ir griesti, līdz kuriem termiki paceļas; kopā ar nestabilitāti tas dod ātru vājš-līdz-spēcīgs vērtējumu tam, cik augstu un cik spēcīgs būs kāpums šodien."
          },
          {
            "label": "Labākais logs",
            "text": "Termiki veidojas, zemei sasilstot, un noplok vakara pusē – lapa izceļ dienas labāko nepārtraukto logu un tā maksimālo augstumu, lai jūs varētu plānot, kad startēt."
          },
          {
            "label": "Augšējais vējš",
            "text": "Vējš pie zemes un 925 un 850 hPa līmeņos, lai jūs varētu novērtēt novirzīšanos un to, vai diena ir izmantojama vai augstumā pārpūsta."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas veido labu lidošanas dienu?",
          "a": "Dziļš konvektīvais robežslānis (augsta termiku augšējā robeža) kopā ar pietiekamu nestabilitāti, lai termiki būtu peldoši, mērens vējš, lai tos nesaplosītu, un pietiekami augsta mākoņu pamatne, lai dotu noderīgu darba joslu. Šis skats rāda visus četrus, lai jūs varētu novērtēt dienu vienā acu uzmetienā."
        },
        {
          "q": "Kas ir robežslāņa augstums un kāpēc tas ir svarīgs?",
          "a": "Tas ir gaisa slāņa dziļums, ko sajauc augšupejošie termiki – praksē griesti, līdz kuriem termiks var tevi aiznest, pirms kāpums izbeidzas. Augstāks robežslānis nozīmē augstākus kāpumus un vairāk planēšanas starp termikiem, tāpēc tas ir galvenais skaitlis lidošanā."
        },
        {
          "q": "No kurienes nāk lidošanas dati?",
          "a": "Robežslāņa augstums, CAPE, pacēluma indekss un augšējie vēji tiek aprēķināti no skaitliskajiem laika modeļiem, izmantojot Open-Meteo, visā pasaulē. Tā ir modeļa vadlīnija, kas tiek atjaunināta visas dienas garumā – vienmēr pirms lidošanas pārbaudiet oficiālo aviācijas un vietas prognozi."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Karstums ir bīstams mazāk termometra skaitļa dēļ, bet vairāk tā dēļ, ko tas dara ar ķermeni – un tas ir atkarīgs no mitruma. Šis skats nolasa šķietamo (sajūtu) temperatūru un mitrā termometra temperatūru, rādītāju, kas izšķir, cik labi svīšana vēl spēj tevi atdzesēt, un apvieno tos WBGT tuvā karstuma slodzes līmenī no nav līdz ekstrēmam. Viss no Open-Meteo, visā pasaulē. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Sajūtas pret mitro termometru",
            "text": "Šķietamā temperatūra ietver mitrumu, vēju un sauli; mitrā termometra temperatūra ir stingrā fizioloģiskā robeža – punkts, aiz kura svīšana vairs nespēj atdzesēt ķermeni. Kopā tie pasaka, kā karstums patiešām jūtams un cik tas ir riskants."
          },
          {
            "label": "Līmenis stundu pa stundai",
            "text": "Krāsā kodēts karstuma slodzes līmenis katrai dienas stundai, lai jūs varētu redzēt, kad tas šķērso robežu no mērena uz augstu vai ekstrēmu, un plānot aktivitātes ap vēsākajiem logiem."
          },
          {
            "label": "Prognoze un ieteikumi",
            "text": "5 dienu prognoze dienas maksimālajai karstuma slodzei plus veselības ieteikumi, pielāgoti katram līmenim – ūdens uzņemšana, ēna un kad palikt telpās."
          }
        ]
      },
      "faq": [
        {
          "q": "Kāda ir atšķirība starp sajūtu un mitrā termometra temperatūru?",
          "a": "Sajūtu (šķietamā) temperatūra ir tas, cik karsts šķiet, kad mitrums, vējš un saule ir iekļauti – komforta rādītājs. Mitrā termometra temperatūra ir fizikāla robeža: vēsākais, kādu ķermenis var sasniegt svīstot pašreizējā mitrumā. Augsts mitrums paceļ mitro termometru un sagrauj svīšanas atdzesēšanu, tāpēc tieši tas, nevis gaisa temperatūra, nosaka reālo karstuma bīstamību."
        },
        {
          "q": "Ko nozīmē karstuma slodzes līmenis?",
          "a": "Tā ir WBGT tuva skala no nav caur mērenu, augstu un ļoti augstu līdz ekstrēmam, iegūta galvenokārt no mitrā termometra temperatūras (vai sajūtu temperatūras, kur mitrais termometrs nav pieejams). Augstāki līmeņi nozīmē, ka ķermenis mazāk efektīvi atbrīvojas no karstuma, tāpēc slodze kļūst riskanta ātrāk – katrs līmenis nāk ar atbilstošu veselības ieteikumu."
        },
        {
          "q": "No kurienes nāk karstuma slodzes dati?",
          "a": "Šķietamā un mitrā termometra temperatūra, mitrums un UV tiek aprēķināti no skaitliskajiem laika modeļiem, izmantojot Open-Meteo, visā pasaulē, un karstuma slodzes līmenis tiek iegūts no tiem. Viss ir modeļa vadlīnija, kas tiek atjaunināta visas dienas garumā, nevis aizstājējs oficiāliem karstuma brīdinājumiem."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Lauksaimniecības laikapstākļi ir par sakņu zonu, ne tikai par debesīm: cik silta un cik slapja ir augsne, un vai lietus iet kopsolī ar to, ko kultūraugs transpirē. Šis skats nolasa augsnes temperatūru un mitrumu vairākos dziļumos, references evapotranspirāciju (ET0, kultūraugu ūdens pieprasījums) un nokrišņus, tad aprēķina 7 dienu ūdens bilanci – viss no Open-Meteo, visā pasaulē. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Augsnes profils",
            "text": "Augsnes temperatūra un mitrums no virsmas līdz 81 cm dziļumam, lai jūs varētu redzēt, vai sējas gulta ir pietiekami silta sējai un cik labi sakņu zona ir uzkrājusi ūdeni."
          },
          {
            "label": "Ūdens bilance",
            "text": "References ET0 pret nokrišņiem nākamo 7 dienu laikā – lietus mīnus pieprasījums bilance, kas izšķir, vai augsne izžūst un nepieciešama apūdeņošana, vai lauki paliek slapji."
          },
          {
            "label": "Smidzināšana un salna",
            "text": "Aptuvens smidzināšanas un lauka darbu logs no vēja un lietus, plus salnu novērošana tuvākajām naktīm, lai novirzīšanās, noskalošana un aukstuma bojājumi būtu redzami vienā acu uzmetienā."
          }
        ]
      },
      "faq": [
        {
          "q": "Ko man pasaka augsnes temperatūra un mitrums pa dziļumiem?",
          "a": "Virskārtas slāņi ātri reaģē uz sauli un lietu, kamēr dziļākie slāņi (līdz 81 cm) mainās lēni un rāda patieso ūdens rezervi sakņu zonā. Augsnes temperatūra sējas dziļumā izšķir, vai sēklas dīgst; dziļš mitrums pasaka, cik daudz bufera kultūraugam ir, pirms tas izjūt sausumu."
        },
        {
          "q": "Kā tiek aprēķināta ūdens bilance?",
          "a": "Tā ir kopējie nokrišņi mīnus references evapotranspirācija (ET0 FAO), summēta 7 dienu prognozes periodā. ET0 ir kultūraugu ūdens pieprasījums no laika modeļa; kad lietus ir mazāks par to, bilance ir negatīva un augsne izžūst, kad lietus to pārsniedz, bilance ir pozitīva un lauki uzkrāj ūdeni."
        },
        {
          "q": "Vai tas aizstāj manu lauku pārbaudi klātienē?",
          "a": "Nē. Tā ir modeļa vadlīnija no Open-Meteo – augsne, ET0 un lietus vietas režģa šūnai, kas tiek atjaunināta visas dienas garumā. Vietējais augsnes tips, nogāze, drenāža un kultūrauga stadija maina reālo ainu, tāpēc izmantojiet to plānošanai un vienmēr apstipriniet klātienē."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Sērfošanas prognoze nolasa jūras modeli piekrastei un atdala tās jūras daļas, kas svarīgas sērfotājam: tīros gara perioda brāzmu viļņus, kas veido braucamus viļņus, vietējo vēja viļņu vilnīti virs tiem un ūdens temperatūru, kas izšķir jūsu hidrotērpu. Katrs rādītājs ir tiešsaistē no Open-Meteo jūras modeļa, visā pasaulē gar piekrastēm. Trīs lietas, kas jāpārbauda:",
        "groups": [
          {
            "label": "Viļņi un kvalitāte",
            "text": "Nozīmīgais viļņu augstums un periods plus aptuvens sērfošanas kvalitātes vērtējums – gara perioda, mērena augstuma brāzmu viļņi vērtējami vislabāk, gluds ūdens vai īss vēja vilnītis vērtējami zemu."
          },
          {
            "label": "Brāzmu viļņi pret vēja viļņiem",
            "text": "Brāzmu viļņu augstums un periods, atdalīts no vietēja vēja radītā viļņa, lai jūs varētu atšķirt tīru sērfošanu no pārpūsta vilnīša vienā acu uzmetienā."
          },
          {
            "label": "Virziens un temperatūra",
            "text": "Viļņu virziens uz kompasa un jūras virsmas temperatūra, plus 5 dienu viļņu prognoze, lai gaidāmie brāzmu viļņi būtu redzami jau iepriekš."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas veido labu sērfošanas prognozes rādījumu?",
          "a": "Meklējiet pienācīgu viļņu augstumu kopā ar garu periodu. 1,5 m brāzmu viļņi ar 14 sekundēm ir tīra, jaudīga sērfošana; tāds pats augstums ar 5 sekundēm ir īss, netīrs vēja vilnītis. Brāzmu viļņu pret vēja viļņiem sadalījums rāda, cik daudz jūras ir sakārtoti brāzmu viļņi."
        },
        {
          "q": "Kāda ir atšķirība starp brāzmu viļņiem un vēja viļņiem?",
          "a": "Brāzmu viļņi ir gara perioda enerģija, kas atceļojusi no attālām vētrām un ierodas kā tīri, sakārtoti viļņi – labā sērfošana. Vēja viļņi ir īsa perioda vilnītis, ko virs tiem paceļ vietējais vējš. Lielāka brāzmu viļņu daļa nozīmē tīrākus, sērfojamākus viļņus."
        },
        {
          "q": "No kurienes nāk sērfošanas dati?",
          "a": "Viļņu augstums, periods, brāzmu viļņi, vēja viļņi, virziens un jūras virsmas temperatūra nāk no Open-Meteo jūras modeļa, kas tiek atjaunināts visas dienas garumā. Tas aptver piekrastes un atklāto okeānu, tāpēc iekšzemes punktos dati netiek rādīti."
        }
      ]
    }
  },
  "et": {
    "mountain": {
      "intro": {
        "lead": "Mägiilm käib tegelikult kõrguse kohta: org võib olla leebe, samal ajal kui tipus möllab tuisk. See vaade loeb nulliisotermi kõrguse (0 °C isoterm), modelleeritud lumepiiri ning temperatuuri ja tuule igas kõrgusvahemikus asukoha kohal – iga vahemiku kõrgus on võetud mudeli geopotentsiaalkõrgusest, seega on see tegelik tase, mitte fikseeritud temperatuurigradiendi hinnang. Kõik Open-Meteost, kogu maailmas. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Nulliisoterm ja lumepiir",
            "text": "0 °C taseme kõrgus ja kõrgus, kus langev sade muutub lumeks – kaks arvu, mis otsustavad, kas kõrgemal on vihm või lumi ning kus lumepiir täna asub."
          },
          {
            "label": "Tingimused kõrguse järgi",
            "text": "Temperatuur ja tuul igas vahemikus asukoha enda kõrgusest kuni kõrgmägede tasemeteni, et saaksid lugeda tingimusi täpselt sellel kõrgusel, kuhu tegelikult suundud."
          },
          {
            "label": "Lumesaju prognoos",
            "text": "7-päevane lumesaju ja temperatuuri prognoos, et saabuv lumi ja külmalained oleksid ühe pilguga näha."
          }
        ]
      },
      "faq": [
        {
          "q": "Mis on nulliisoterm ja miks see oluline on?",
          "a": "Nulliisoterm on 0 °C isotermi kõrgus. Sellest kõrgemal on temperatuur alla nulli ja langev sade on lumi; allpool on see vihm. Mägedes otsustab see lumepiiri, laviiniohu ning selle, kas rada on jäine – seepärast on see sageli üksikult kõige kasulikum arv."
        },
        {
          "q": "Kuidas arvutatakse temperatuur kõrgustes?",
          "a": "See tuleb ilmamudeli rõhutasandite väljadest ning iga vahemiku täpne kõrgus on selle rõhutasandi geopotentsiaalkõrgus mudelis – selle taseme tegelik kõrgus täna, mitte fikseeritud temperatuurigradiendi eeldus. Seepärast vahemike kõrgused päevast päeva veidi nihkuvad."
        },
        {
          "q": "Kas see on prognoos konkreetsele tipule?",
          "a": "See on kõrgusprofiil asukoha kohal: tingimused koha enda kõrgusel pluss iga kõrgem vahemik. Konkreetse tipu jaoks loe selle tipu kõrgusele lähimat vahemikku. Kõik on mudeli suunis Open-Meteost, mida uuendatakse päeva jooksul."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Vihma lähiprognoos vastab ühele väga praktilisele küsimusele: kas mul on järgmise tunni või kahe jooksul vihmavarju vaja? See vaade loeb Open-Meteo 15-minutilist sademerida, et öelda, kas praegu sajab, ligikaudu millal vihm eeldatavasti algab või lõpeb, kui tugevaks see läheb ning tunnine vihmatõenäosus pärast seda. Kogu maailmas, ja see taandub tunnisele prognoosile seal, kus peeneteralisi andmeid ei avaldata. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Kas praegu sajab?",
            "text": "Selge oleku näit selle hetke kohta, koos praeguse intensiivsusega – nõrk, mõõdukas või tugev – ja sademete intensiivsusega mm/h."
          },
          {
            "label": "Alguse ja lõpu ajastus",
            "text": "15-minutiline ajajoon näitab, millal järgmine vihm eeldatavasti algab ja millal see peaks vaibuma, koos markeritega tulpadel, et ajastus oleks ühe pilguga selge."
          },
          {
            "label": "Tunnine vihmatõenäosus",
            "text": "Tunnitäpne vihmatõenäosuse prognoos, mis laiendab pilti päeva sisse, kui 2-tunnine lähiprognoosi aken otsa saab."
          }
        ]
      },
      "faq": [
        {
          "q": "Kas järgmise tunni jooksul sajab?",
          "a": "Just selleks lähiprognoos ongi. Olekukaart ütleb sulle, kas vihm sajab praegu, ning kui on kuiv, hindab ajajoon, mitme minuti pärast vihm eeldatavasti algab. Kahest tunnist kaugemale kasuta tunniseid vihmatõenäosuse tulpasid."
        },
        {
          "q": "Kui täpne on ajastus?",
          "a": "Lühiajaline ajastus on tavaliselt hea 10–20 minuti täpsusega, kuid võib nihkuda, eriti konvektiivsete hoogsademete ja äikese korral, mis tekivad ja hajuvad kiiresti. Käsitle algus- ja lõpuaegu parima hinnanguna ning kontrolli hetke lähenedes uuesti."
        },
        {
          "q": "Miks kuvatakse mõnikord tunnist vaadet 15-minutiliste sammude asemel?",
          "a": "15-minutilist sademerida ei avaldata iga mudeli või piirkonna jaoks. Seal, kus see puudub, taandub vaade sujuvalt tunnisele sademete prognoosile, et saaksid ikkagi kasutuskõlbliku lähiprognoosi."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Purilend sõltub täielikult õhust, mis tõuseb. See vaade loeb konvektiivse piirikihi kõrguse – kui kõrgele termikud saavad purilennuki või varjulennuki kanda, enne kui tõus vaibub – koos sellega, kui ebastabiilne õhk on (CAPE ja tõusuindeks), rünkpilvede alusega, mis kasuliku vahemiku ülalt piirab, ning tuulega tasanditel, kus tegelikult lennatakse. Kõik arvutatakse reaalajas Open-Meteost, kogu maailmas. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Termiku ülempiir ja tugevus",
            "text": "Piirikihi kõrgus on lagi, milleni termikud tõusevad; koos ebastabiilsusega annab see kiire nõrk-kuni-tugev näidu selle kohta, kui kõrgele ja kui jõuliseks tõus täna läheb."
          },
          {
            "label": "Parim aken",
            "text": "Termikud tekivad maapinna soojenedes ja vaibuvad õhtu poole – leht valib välja päeva parima järjestikuse akna ja selle tipukõrguse, et saaksid planeerida, millal startida."
          },
          {
            "label": "Tuul kõrgustes",
            "text": "Tuul maapinnal ning 925 ja 850 hPa tasanditel, et saaksid hinnata triivi ja seda, kas päev on töökõlblik või kõrgustes läbi puhutud."
          }
        ]
      },
      "faq": [
        {
          "q": "Mis teeb hea purilennupäeva?",
          "a": "Sügav konvektiivne piirikiht (kõrge termiku ülempiir) koos piisava ebastabiilsusega, et termikud oleksid kandvad, mõõdukad tuuled, et need laiali ei rebeneks, ning piisavalt kõrge pilvealus, et anda kasulik töövahemik. See vaade näitab kõiki nelja, et saaksid päeva ühe pilguga hinnata."
        },
        {
          "q": "Mis on piirikihi kõrgus ja miks see oluline on?",
          "a": "See on õhukihi paksus, mida tõusvad termikud segavad – praktikas lagi, milleni termik sind kanda saab, enne kui tõus vaibub. Kõrgem piirikiht tähendab kõrgemat tõusu ja rohkem liuglemist termikute vahel, seepärast on see purilennu peamine arv."
        },
        {
          "q": "Kust pärinevad purilennu andmed?",
          "a": "Piirikihi kõrgus, CAPE, tõusuindeks ja tuuled kõrgustes arvutatakse numbriliste ilmamudelite põhjal Open-Meteo kaudu, kogu maailmas. See on mudeli suunis, mida uuendatakse päeva jooksul – enne lendamist kontrolli alati ametlikku lennundus- ja kohaprognoosi."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Kuumus pole ohtlik niivõrd termomeetri arvu tõttu, kuivõrd selle tõttu, mida see kehaga teeb – ja see sõltub õhuniiskusest. See vaade loeb tajutava (tunnetusliku) temperatuuri ja märgtermomeetri temperatuuri, näitaja, mis otsustab, kui hästi higistamine sind veel jahutada suudab, ning ühendab need WBGT-lähedaseks kuumastressi tasemeks puuduvast kuni ekstreemseni. Kõik Open-Meteost, kogu maailmas. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Tajutav vs märgtermomeeter",
            "text": "Tajutav temperatuur arvestab õhuniiskust, tuult ja päikest; märgtermomeetri temperatuur on karm füsioloogiline piir – punkt, millest edasi ei suuda higistamine enam keha jahutada. Koos ütlevad need, kuidas kuumus tegelikult tundub ja kui riskantne see on."
          },
          {
            "label": "Tunnitäpne tase",
            "text": "Värvikoodiga kuumastressi tase iga päevatunni jaoks, et saaksid näha, millal see tõuseb mõõdukast kõrgeks või ekstreemseks, ning ajastada tegevuse jahedamate akende ümber."
          },
          {
            "label": "Prognoos ja nõuanded",
            "text": "5-päevane igapäevase kuumastressi tipu prognoos pluss igale tasemele kohandatud tervisenõuanded – hüdratsioon, vari ja millal siseruumides püsida."
          }
        ]
      },
      "faq": [
        {
          "q": "Mis vahe on tajutaval ja märgtermomeetri temperatuuril?",
          "a": "Tajutav (tunnetuslik) temperatuur on see, kui kuum tundub, kui õhuniiskus, tuul ja päike on arvesse võetud – mugavusnäitaja. Märgtermomeetri temperatuur on füüsiline piir: kõige jahedam, milleni keha saab praeguses õhuniiskuses higistades jõuda. Kõrge õhuniiskus tõukab märgtermomeetri üles ja halvab higijahutuse, seepärast juhib just see, mitte õhutemperatuur, tegelikku kuumaohtu."
        },
        {
          "q": "Mida kuumastressi tase tähendab?",
          "a": "See on WBGT-lähedane skaala puuduvast läbi mõõduka, kõrge ja väga kõrge kuni ekstreemseni, mis tuletatakse peamiselt märgtermomeetri temperatuurist (või tajutavast temperatuurist, kui märgtermomeeter pole saadaval). Kõrgemad tasemed tähendavad, et keha eritab soojust vähem tõhusalt, seega muutub pingutus varem riskantseks – iga tasemega käib kaasas sobiv tervisenõuanne."
        },
        {
          "q": "Kust pärinevad kuumastressi andmed?",
          "a": "Tajutav ja märgtermomeetri temperatuur, õhuniiskus ja UV arvutatakse numbriliste ilmamudelite põhjal Open-Meteo kaudu, kogu maailmas, ning kuumastressi tase tuletatakse neist. Kõik on mudeli suunis, mida uuendatakse päeva jooksul, mitte ametlike kuumahoiatuste asendaja."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Põlluilm käib juurekihi, mitte üksnes taeva kohta: kui soe ja kui märg on muld ning kas vihm peab sammu sellega, mida taim aurustab. See vaade loeb mullatemperatuuri ja -niiskust mitmel sügavusel, referents-evapotranspiratsiooni (ET0, taimede veenõudlus) ja sadet, seejärel arvutab välja 7-päevase veebilansi – kõik Open-Meteost, kogu maailmas. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Mullaprofiil",
            "text": "Mullatemperatuur ja -niiskus pinnast kuni 81 cm sügavuseni, et saaksid näha, kas seemnepeenar on külviks piisavalt soe ja kui hästi on juurekiht veega täidetud."
          },
          {
            "label": "Veebilanss",
            "text": "Referents-ET0 vs sademed järgmise 7 päeva jooksul – vihm-miinus-nõudlus bilanss, mis otsustab, kas muld kuivab ja kastmine on vajalik või põllud püsivad märjad."
          },
          {
            "label": "Pihustus ja külm",
            "text": "Ligikaudne pihustus- ja põllutööde aken tuule ja vihma põhjal, pluss külmavalve eelolevateks öödeks, et triiv, mahapesu ja külmakahjustus oleksid ühe pilguga näha."
          }
        ]
      },
      "faq": [
        {
          "q": "Mida ütleb mullatemperatuur ja -niiskus sügavuse järgi?",
          "a": "Pindmised kihid reageerivad kiiresti päikesele ja vihmale, samas kui sügavamad kihid (kuni 81 cm) muutuvad aeglaselt ja näitavad tegelikku veevaru juurekihis. Mullatemperatuur külvisügavusel otsustab, kas seemned idanevad; sügav niiskus ütleb, kui palju puhvrit taimel on, enne kui ta põuda tunneb."
        },
        {
          "q": "Kuidas arvutatakse veebilanss?",
          "a": "See on kogusademed miinus referents-evapotranspiratsioon (ET0 FAO), summeerituna 7-päevase prognoosiperioodi kohta. ET0 on taimede veenõudlus ilmamudelist; kui vihma jääb sellest väheks, on bilanss negatiivne ja muld kuivab, kui vihm ületab selle, on bilanss positiivne ja põllud saavad vett juurde."
        },
        {
          "q": "Kas see asendab enda põldude vaatlust?",
          "a": "Ei. See on mudeli suunis Open-Meteost – muld, ET0 ja vihm asukoha ruudukoordinaadi jaoks, mida uuendatakse päeva jooksul. Kohalik mullatüüp, kalle, drenaaž ja kultuuri kasvufaas muudavad tegelikku pilti, seega kasuta seda planeerimiseks ja kinnita alati kohapeal."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Surfiprognoos loeb rannajoone jaoks meremudelit ja eraldab mereosad, mis surfarile olulised on: puhta pika perioodiga põhjalaine, mis loob sõidetavaid laineid, kohaliku tuulelaine lainetuse selle peal ning vee temperatuuri, mis otsustab su kalipso. Iga näitaja on reaalajas Open-Meteo meremudelist, kogu maailmas mööda rannikuid. Kolm asja, mida vaadata:",
        "groups": [
          {
            "label": "Lained ja kvaliteet",
            "text": "Oluline lainekõrgus ja periood pluss ligikaudne surfikvaliteedi näit – pika perioodiga, mõõduka kõrgusega põhjalaine saab parima hinde, vaikne vesi või lühike tuulelainetus madala."
          },
          {
            "label": "Põhjalaine vs tuulelaine",
            "text": "Põhjalaine kõrgus ja periood eraldatuna kohalikust tuulest tekitatud lainest, et saaksid ühe pilguga eristada puhast surfi läbipuhutud lainetusest."
          },
          {
            "label": "Suund ja temperatuur",
            "text": "Laine suund kompassil ja merepinna temperatuur, pluss 5-päevane laineprognoos, et saabuv põhjalaine oleks ette näha."
          }
        ]
      },
      "faq": [
        {
          "q": "Mis teeb hea surfiprognoosi näidu?",
          "a": "Otsi korralikku lainekõrgust koos pika perioodiga. 1,5 m põhjalaine 14 sekundiga on puhas, võimas surf; sama kõrgus 5 sekundiga on lühike, sasine tuulelaine. Põhjalaine vs tuulelaine jaotus näitab, kui suur osa merest on korrastatud põhjalaine."
        },
        {
          "q": "Mis vahe on põhjalainel ja tuulelainel?",
          "a": "Põhjalaine on pika perioodiga energia, mis on kaugetelt tormidelt kohale jõudnud ning saabub puhaste, korrastatud lainetena – hea surf. Tuulelaine on lühikese perioodiga lainetus, mille kohalik tuul selle peal tekitab. Suurem põhjalaine osakaal tähendab puhtamaid, surfitavamaid laineid."
        },
        {
          "q": "Kust pärinevad surfi andmed?",
          "a": "Lainekõrgus, periood, põhjalaine, tuulelaine, suund ja merepinna temperatuur tulevad Open-Meteo meremudelist, mida uuendatakse päeva jooksul. See katab rannajooni ja avaookeani, seega sisemaa punktid andmeid ei näita."
        }
      ]
    }
  },
  "ca": {
    "mountain": {
      "intro": {
        "lead": "La meteorologia de muntanya és, en realitat, una qüestió d'altitud: una vall pot ser suau mentre al cim hi ha una tempesta de neu. Aquesta vista llegeix l'altura de la cota de gel (la isoterma dels 0 °C), una cota de neu modelada i la temperatura i el vent a cada franja d'altitud per sobre de l'indret — l'alçada de cada franja es pren de l'altura geopotencial del model, de manera que és el nivell real i no una suposició fixa de gradient tèrmic. Tot d'Open-Meteo, arreu del món. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Cota de gel i cota de neu",
            "text": "L'altura de la cota dels 0 °C i l'altitud a la qual la precipitació que cau es converteix en neu — les dues xifres que decideixen si a dalt plou o neva, i on se situa avui la cota de neu."
          },
          {
            "label": "Condicions per altitud",
            "text": "Temperatura i vent a cada franja des de l'altitud pròpia de l'indret fins als nivells d'alta muntanya, perquè puguis llegir les condicions a l'alçada on realment vas."
          },
          {
            "label": "Previsió de nevades",
            "text": "Una previsió de nevades i temperatura a 7 dies perquè la neu i les onades de fred que arriben siguin visibles d'un cop d'ull."
          }
        ]
      },
      "faq": [
        {
          "q": "Què és la cota de gel i per què és important?",
          "a": "La cota de gel és l'altitud de la isoterma dels 0 °C. Per sobre, les temperatures són sota zero i la precipitació que cau és neu; per sota, és pluja. A la muntanya decideix la cota de neu, les condicions d'allaus i si un camí està gelat — així que sovint és la xifra més útil de totes."
        },
        {
          "q": "Com es determina la temperatura en alçada?",
          "a": "Prové dels camps de nivells de pressió del model meteorològic, i l'alçada exacta de cada franja és l'altura geopotencial del model per a aquell nivell de pressió — l'altitud real d'aquell nivell avui, i no una suposició fixa de gradient tèrmic. Per això les alçades de les franges varien lleugerament d'un dia a l'altre."
        },
        {
          "q": "És una previsió per a un cim concret?",
          "a": "És el perfil d'altitud sobre l'indret: les condicions a l'altitud pròpia del lloc més cada franja superior. Per a un cim concret, llegeix la franja més propera a la seva alçada. Tot plegat és una orientació del model d'Open-Meteo, actualitzada al llarg del dia."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Una predicció immediata de pluja respon una pregunta molt pràctica: necessito paraigua d'aquí a una hora o dues? Aquesta vista llegeix la sèrie de precipitació de 15 minuts d'Open-Meteo per dir-te si ara plou, aproximadament quan s'espera que la pluja comenci o pari, com d'intensa esdevé i la probabilitat de pluja hora a hora després. Arreu del món, i recorre a la previsió horària allà on no es publiquen les dades de gra fi. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Plou ara?",
            "text": "Una lectura clara de l'estat en aquest moment, amb la intensitat actual — feble, moderada o forta — i la intensitat de precipitació en mm/h."
          },
          {
            "label": "Moment d'inici i final",
            "text": "La línia de temps de 15 minuts mostra quan s'espera que comenci la propera pluja i quan hauria d'afluixar, amb marcadors a les barres perquè el moment sigui evident d'un cop d'ull."
          },
          {
            "label": "Probabilitat de pluja horària",
            "text": "Una previsió de probabilitat de pluja hora a hora que allarga la previsió a la resta del dia un cop s'esgota la finestra de predicció immediata de 2 hores."
          }
        ]
      },
      "faq": [
        {
          "q": "Plourà en la propera hora?",
          "a": "Exactament per a això serveix una predicció immediata. El plafó d'estat et diu si ara plou i, si està sec, la línia de temps estima quants minuts falten perquè s'esperi que comenci la pluja. Més enllà de dues hores, fes servir les barres de probabilitat de pluja horària."
        },
        {
          "q": "Com és de fiable el moment previst?",
          "a": "El moment a curt termini sol ser bo amb un marge de 10–20 minuts, però pot variar, especialment amb ruixats convectius i tempestes que es formen i es dissipen ràpidament. Pren els horaris d'inici i final com una estimació aproximada i torna-los a consultar a mesura que s'acosti el moment."
        },
        {
          "q": "Per què de vegades mostra una vista horària en lloc d'intervals de 15 minuts?",
          "a": "La sèrie de precipitació de 15 minuts no es publica per a tots els models o regions. Allà on falta, la vista passa automàticament a la previsió de precipitació horària perquè tot i així obtinguis una predicció immediata útil."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "En el vol a vela, tot gira al voltant de l'aire que puja. Aquesta vista llegeix l'altura de la capa límit convectiva — fins on les tèrmiques poden dur un planejador o parapent abans que s'esgoti l'ascendència — juntament amb com d'inestable és l'aire (CAPE i l'índex d'aixecament), la base dels cúmuls que limita la banda útil i el vent als nivells on realment voles. Tot es calcula en directe des d'Open-Meteo, arreu del món. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Sostre i força tèrmica",
            "text": "L'altura de la capa límit és el sostre fins on pugen les tèrmiques; combinada amb la inestabilitat, dona una lectura ràpida de feble a fort de fins on arribarà i com de vigorosa serà l'ascendència avui."
          },
          {
            "label": "Millor finestra",
            "text": "Les tèrmiques es formen a mesura que el terra s'escalfa i s'esvaeixen cap al vespre — la pàgina destaca la millor finestra contínua del dia i la seva alçada màxima perquè puguis planificar quan enlairar-te."
          },
          {
            "label": "Vent en alçada",
            "text": "Vent a la superfície i als nivells de 925 i 850 hPa, perquè puguis jutjar la deriva i si el dia és aprofitable o massa ventós en alçada."
          }
        ]
      },
      "faq": [
        {
          "q": "Què fa que un dia sigui bo per al vol a vela?",
          "a": "Una capa límit convectiva profunda (sostre tèrmic alt) combinada amb prou inestabilitat perquè les tèrmiques tinguin flotabilitat, vents moderats perquè no es desfacin, i una base dels núvols prou alta per donar una banda de treball útil. Aquesta vista mostra les quatre coses perquè puguis jutjar el dia d'un cop d'ull."
        },
        {
          "q": "Què és l'altura de la capa límit i per què és important?",
          "a": "És el gruix d'aire que les tèrmiques ascendents remouen — a la pràctica, el sostre fins on una tèrmica et pot dur abans que s'esgoti l'ascendència. Una capa límit més alta significa ascensos més alts i més marge de planatge entre tèrmiques, per això és la xifra principal per al vol a vela."
        },
        {
          "q": "D'on provenen les dades de vol a vela?",
          "a": "L'altura de la capa límit, el CAPE, l'índex d'aixecament i el vent en alçada es calculen a partir de models meteorològics numèrics mitjançant Open-Meteo, arreu del món. És una orientació del model actualitzada al llarg del dia — comprova sempre les previsions oficials, aeronàutiques i de l'indret, abans de volar."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "La calor és perillosa no tant per la xifra del termòmetre com pel que li fa al cos — i això depèn de la humitat. Aquesta vista llegeix la temperatura aparent (sensació tèrmica) i la temperatura de bulb humit, la xifra que decideix com de bé et pot refrigerar encara la suor, i les fusiona en un nivell d'estrès per calor proper al WBGT, de cap a extrem. Tot d'Open-Meteo, arreu del món. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Sensació tèrmica contra bulb humit",
            "text": "La temperatura aparent incorpora la humitat, el vent i el sol; la temperatura de bulb humit és el límit fisiològic dur — el punt a partir del qual la suor ja no pot refrigerar el cos. Juntes indiquen com es percep realment la calor i com d'arriscada és."
          },
          {
            "label": "Nivell hora a hora",
            "text": "Un nivell d'estrès per calor codificat per colors per a cada hora del dia, perquè puguis veure quan passa de moderat a alt o extrem i organitzar l'activitat en les franges més fresques."
          },
          {
            "label": "Previsió i consells",
            "text": "Una previsió a 5 dies de l'estrès per calor màxim diari, més consells de salut ajustats a cada nivell — hidratació, ombra i quan quedar-se a l'interior."
          }
        ]
      },
      "faq": [
        {
          "q": "Quina diferència hi ha entre la sensació tèrmica i la temperatura de bulb humit?",
          "a": "La sensació tèrmica (temperatura aparent) és com de calorós sembla un cop s'incorporen la humitat, el vent i el sol — una xifra de confort. La temperatura de bulb humit és un límit físic: la temperatura més baixa que el cos pot assolir suant amb la humitat actual. La humitat alta empeny el bulb humit cap amunt i inutilitza la refrigeració per suor, per això és ella, i no la temperatura de l'aire, la que determina el perill real de la calor."
        },
        {
          "q": "Què vol dir el nivell d'estrès per calor?",
          "a": "És una escala propera al WBGT que va de cap, passant per moderat, alt i molt alt, fins a extrem, derivada principalment de la temperatura de bulb humit (o de la sensació tèrmica quan el bulb humit no està disponible). Els nivells més alts signifiquen que el cos dissipa la calor menys eficaçment, així que l'esforç esdevé arriscat abans — cada nivell ve acompanyat dels consells de salut corresponents."
        },
        {
          "q": "D'on provenen les dades d'estrès per calor?",
          "a": "La temperatura aparent i de bulb humit, la humitat i l'UV es calculen a partir de models meteorològics numèrics mitjançant Open-Meteo, arreu del món, i el nivell d'estrès per calor se'n deriva. Tot plegat és una orientació del model actualitzada al llarg del dia, no un substitut de les alertes de calor oficials."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "La meteorologia agrària tracta de la zona radicular, no només del cel: com de calent i com d'humit està el sòl, i si la pluja segueix el ritme del que transpira el cultiu. Aquesta vista llegeix la temperatura i la humitat del sòl a diverses fondàries, l'evapotranspiració de referència (ET0, la demanda hídrica del cultiu) i la precipitació, i després en calcula el balanç hídric a 7 dies — tot d'Open-Meteo, arreu del món. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Perfil del sòl",
            "text": "Temperatura i humitat del sòl des de la superfície fins als 81 cm, perquè puguis veure si el llit de sembra és prou calent per sembrar i com de ben carregada d'aigua està la zona radicular."
          },
          {
            "label": "Balanç hídric",
            "text": "ET0 de referència contra pluja durant els propers 7 dies — el balanç de pluja menys demanda que decideix si el sòl s'asseca i cal reg, o si els camps es mantenen xops."
          },
          {
            "label": "Polvorització i gelades",
            "text": "Una finestra aproximada per polvoritzar i treballar el camp a partir del vent i la pluja, més una vigilància de gelades per a les nits vinents, perquè la deriva, el rentat i els danys per fred siguin visibles d'un cop d'ull."
          }
        ]
      },
      "faq": [
        {
          "q": "Què m'indiquen la temperatura i la humitat del sòl per fondària?",
          "a": "Les capes superficials reaccionen ràpidament al sol i la pluja, mentre que les capes més profundes (fins als 81 cm) canvien a poc a poc i mostren la reserva d'aigua real de la zona radicular. La temperatura del sòl a la fondària de sembra decideix si les llavors germinen; la humitat profunda et diu quant marge té el cultiu abans de patir sequera."
        },
        {
          "q": "Com es calcula el balanç hídric?",
          "a": "És la precipitació total menys l'evapotranspiració de referència (ET0 FAO) sumades al llarg de la previsió a 7 dies. L'ET0 és la demanda hídrica del cultiu segons el model meteorològic; quan la pluja no hi arriba, el balanç és negatiu i el sòl s'asseca, i quan la pluja el supera, el balanç és positiu i els camps es recarreguen."
        },
        {
          "q": "Això substitueix inspeccionar els meus propis camps?",
          "a": "No. És una orientació del model d'Open-Meteo — sòl, ET0 i pluja per a la cel·la de graella de l'indret, actualitzada al llarg del dia. El tipus de sòl local, el pendent, el drenatge i l'estadi del cultiu canvien la imatge real, així que fes-la servir per planificar i confirma-la sempre sobre el terreny."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "La previsió de surf llegeix el model marí per a un litoral i separa les parts del mar que importen a un surfista: el mar de fons net de període llarg que fa onades surfejables, el marejol de mar de vent que s'hi superposa i la temperatura de l'aigua que decideix el neoprè. Cada xifra ve en directe del model marí d'Open-Meteo, arreu del món al llarg de les costes. Tres coses a comprovar:",
        "groups": [
          {
            "label": "Onades i qualitat",
            "text": "Alçada significativa i període de les onades més una lectura aproximada de la qualitat del surf — el mar de fons de període llarg i alçada moderada puntua millor, l'aigua plana o el marejol curt de vent puntua baix."
          },
          {
            "label": "Mar de fons contra mar de vent",
            "text": "L'alçada i el període del mar de fons separats de l'onada generada localment pel vent, perquè puguis distingir el surf net del marejol esvalotat d'un cop d'ull."
          },
          {
            "label": "Direcció i temperatura",
            "text": "Direcció de les onades a la rosa dels vents i la temperatura de la superfície del mar, més una previsió d'onatge a 5 dies perquè el mar de fons que arriba sigui visible per endavant."
          }
        ]
      },
      "faq": [
        {
          "q": "Què cal buscar en una previsió de surf?",
          "a": "Busca una alçada d'onada decent combinada amb un període llarg. Un mar de fons d'1,5 m a 14 segons és surf net i potent; la mateixa alçada a 5 segons és mar de vent curt i desordenat. El desglossament de mar de fons contra mar de vent mostra quina part del mar és mar de fons organitzat."
        },
        {
          "q": "Quina diferència hi ha entre mar de fons i mar de vent?",
          "a": "El mar de fons és energia de període llarg que ha viatjat des de tempestes llunyanes i arriba com a onades netes i ordenades — el bon surf. El mar de vent és marejol de període curt aixecat pel vent local per sobre. Una proporció més gran de mar de fons vol dir onades més netes i surfejables."
        },
        {
          "q": "D'on provenen les dades de surf?",
          "a": "L'alçada, el període, el mar de fons, el mar de vent, la direcció de les onades i la temperatura de la superfície del mar provenen del model marí d'Open-Meteo, actualitzat al llarg del dia. Cobreix els litorals i l'oceà obert, així que els punts de l'interior no mostren dades."
        }
      ]
    }
  },
  "is": {
    "mountain": {
      "intro": {
        "lead": "Fjallaveður snýst í raun um hæð: dalur getur verið mildur meðan tindurinn er í stórhríð. Þessi sýn les hæð frostlínunnar (0 °C jafnhitalínuna), líkanareiknaða snælínu og hita og vind í hverju hæðarbili fyrir ofan staðinn – hæð hvers bils tekin úr mættishæð líkansins, svo það er raunveruleg hæð frekar en föst ágiskun um hitafall. Allt frá Open-Meteo, um allan heim. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Frost- og snælína",
            "text": "Hæð 0 °C marksins og hæðin þar sem úrkoma sem fellur breytist í snjó – tvær tölurnar sem ráða því hvort það er rigning eða snjór ofar, og hvar snælínan liggur í dag."
          },
          {
            "label": "Aðstæður eftir hæð",
            "text": "Hiti og vindur í hverju bili frá hæð staðarins sjálfs upp í háfjallahæðir, svo þú getir lesið aðstæður í hæðinni sem þú stefnir raunverulega á."
          },
          {
            "label": "Snjókomuspá",
            "text": "7 daga snjókomu- og hitaspá svo væntanleg snjókoma og kuldaköst séu sýnileg í einu vetfangi."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvað er frostlínan og hvers vegna skiptir hún máli?",
          "a": "Frostlínan er hæð 0 °C jafnhitalínunnar. Ofan hennar er hiti undir frostmarki og úrkoma sem fellur er snjór; neðan hennar er hún rigning. Í fjöllum ræður hún snælínunni, snjóflóðaaðstæðum og hvort stígur er ísaður – svo hún er oft eina gagnlegasta talan."
        },
        {
          "q": "Hvernig er hiti í hæð fundinn út?",
          "a": "Hann kemur úr þrýstiflatarsviðum veðurlíkansins og nákvæm hæð hvers bils er mættishæð líkansins fyrir þann þrýstiflöt – raunveruleg hæð þess flatar í dag, ekki föst forsenda um hitafall. Þess vegna færast hæðir bilanna örlítið til dag frá degi."
        },
        {
          "q": "Er þetta spá fyrir tiltekinn tind?",
          "a": "Þetta er hæðarsniðið fyrir ofan staðinn: aðstæður í hæð staðarins sjálfs auk hvers hærra bils. Fyrir tiltekinn tind, lestu bilið næst hæð hans. Allt eru þetta leiðbeiningar úr líkani frá Open-Meteo, uppfærðar yfir daginn."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Rigningarspá svarar einni mjög hagnýtri spurningu: þarf ég regnhlíf næstu klukkustund eða tvær? Þessi sýn les 15 mínútna úrkomuröð Open-Meteo til að segja þér hvort það rignir núna, um það bil hvenær rigning er væntanleg að byrja eða hætta, hversu mikil hún verður og líkurnar á rigningu klukkustund fyrir klukkustund eftir það. Um allan heim, og hún grípur til klukkustundarlöngu spárinnar þar sem fínkornuðu gögnin eru ekki birt. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Rignir núna?",
            "text": "Skýr stöðulesning fyrir þessa stund, með núverandi ákefð – vægri, meðalmikilli eða mikilli – og úrkomuákefð í mm/klst."
          },
          {
            "label": "Upphafs- og lokatímasetning",
            "text": "15 mínútna tímalínan sýnir hvenær næsta rigning er væntanleg að byrja og hvenær hún ætti að draga úr, með merkjum á súlunum svo tímasetningin sé augljós í einu vetfangi."
          },
          {
            "label": "Líkur á rigningu hverja klukkustund",
            "text": "Klukkustundarleg rigningarlíkindaspá sem framlengir myndina lengra inn í daginn þegar 2 klukkustunda spárglugginn rennur út."
          }
        ]
      },
      "faq": [
        {
          "q": "Mun rigna næstu klukkustund?",
          "a": "Það er einmitt til þess sem rigningarspá er. Stöðureiturinn segir þér hvort rigning fellur núna, og ef þurrt er, metur tímalínan hversu margar mínútur þar til rigning er væntanleg að byrja. Umfram tvær klukkustundir, notaðu klukkustundarlöngu súlurnar um líkur á rigningu."
        },
        {
          "q": "Hversu nákvæm er tímasetningin?",
          "a": "Skammtímatímasetning er yfirleitt góð upp á 10–20 mínútur en getur breyst, sérstaklega með iðuskúrum og þrumuveðri sem myndast og hjaðnar hratt. Líttu á upphafs- og lokatímana sem besta mat og athugaðu aftur þegar stundin nálgast."
        },
        {
          "q": "Hvers vegna sýnir hún stundum klukkustundarsýn í stað 15 mínútna skrefa?",
          "a": "15 mínútna úrkomuröðin er ekki birt fyrir hvert líkan eða svæði. Þar sem hana vantar fer sýnin snyrtilega yfir í klukkustundarlöngu úrkomuspána svo þú fáir enn nothæfa rigningarspá."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Sviffluga snýst um loftið sem rís. Þessi sýn les hæð iðumarklagsins – hversu hátt uppstreymi getur borið sviffluga eða svifdreka áður en lyftið deyr út – ásamt því hversu óstöðugt loftið er (CAPE og lyftistuðullinn), botn bólstraskýja sem lokar nýtanlega bilinu, og vindinn á hæðunum sem þú raunverulega flýgur. Allt er reiknað í rauntíma frá Open-Meteo, um allan heim. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Topp uppstreymis og styrkur",
            "text": "Hæð marklagsins er loftið sem uppstreymi rís í; ásamt óstöðugleika gefur hún fljótlega veikt-til-sterkt mat á því hversu hátt og kröftugt lyftið verður í dag."
          },
          {
            "label": "Besti glugginn",
            "text": "Uppstreymi byggist upp þegar jörðin hitnar og fjarar út undir kvöld – síðan dregur fram besta samfellda glugga dagsins og hámarkshæð hans svo þú getir skipulagt hvenær á að taka á loft."
          },
          {
            "label": "Vindur ofar",
            "text": "Vindur við yfirborð og á 925 og 850 hPa hæðunum, svo þú getir metið rek og hvort dagurinn er nothæfur eða of vindasamur ofar."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvað gerir góðan svifflugsdag?",
          "a": "Djúpt iðumarklag (hátt topp uppstreymis) ásamt nægum óstöðugleika svo uppstreymi sé kröftugt, hóflegur vindur svo það rifni ekki í sundur, og skýjabotn nógu hár til að gefa nothæft vinnubil. Þessi sýn sýnir öll fjögur svo þú getir metið daginn í einu vetfangi."
        },
        {
          "q": "Hvað er hæð marklagsins og hvers vegna skiptir hún máli?",
          "a": "Það er dýpt loftsins sem er hrært af rísandi uppstreymi – í reynd loftið sem uppstreymi getur borið þig í áður en lyftið deyr út. Hærra marklag þýðir hærra klifur og meira svif á milli uppstreyma, sem er ástæðan fyrir því að það er aðaltalan fyrir svifflugu."
        },
        {
          "q": "Hvaðan koma svifflugsgögnin?",
          "a": "Hæð marklagsins, CAPE, lyftistuðull og vindur ofar eru reiknuð úr tölulegum veðurlíkönum í gegnum Open-Meteo, um allan heim. Það er leiðbeining úr líkani uppfærð yfir daginn – athugaðu ávallt opinberu flug- og staðarspána áður en þú flýgur."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Hiti er hættulegur síður vegna tölunnar á hitamælinum en vegna þess sem hann gerir líkamanum – og það ræðst af raka. Þessi sýn les hitakennd (upplifaðan) hita og votkúluhitann, töluna sem ræður því hversu vel sviti getur enn kælt þig, og bræðir þau saman í WBGT-nálægt hitaálagsstig frá engu til öfgakennds. Allt frá Open-Meteo, um allan heim. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Hitakennd á móti votkúlu",
            "text": "Upplifaði hitinn felur í sér raka, vind og sól; votkúluhitinn er hin hörðu lífeðlisfræðilegu mörk – punkturinn þar sem sviti getur ekki lengur kælt líkamann. Saman segja þau hvernig hitinn finnst raunverulega og hversu áhættusamur hann er."
          },
          {
            "label": "Klukkustundarlegt stig",
            "text": "Litakóðað hitaálagsstig fyrir hverja klukkustund dagsins, svo þú getir séð hvenær það fer úr meðal upp í hátt eða öfgakennt og tímasett athafnir í kringum svalari gluggana."
          },
          {
            "label": "Spá og ráð",
            "text": "5 daga spá um daglegt hámarkshitaálag auk heilsuráða sniðin að hverju stigi – vökvun, skuggi og hvenær á að halda sig innandyra."
          }
        ]
      },
      "faq": [
        {
          "q": "Hver er munurinn á hitakennd og votkúluhita?",
          "a": "Hitakennd (upplifaður) hiti er hversu heitt virðist þegar raki, vindur og sól hafa verið tekin með – þægindatala. Votkúluhitinn er eðlisfræðileg mörk: það svalasta sem líkaminn getur orðið með svita við núverandi rakastig. Hár raki ýtir votkúlunni upp og lamar svitakælingu, sem er ástæðan fyrir því að hann, ekki lofthitinn, knýr raunverulega hitahættu."
        },
        {
          "q": "Hvað þýðir hitaálagsstigið?",
          "a": "Það er WBGT-nálægur kvarði frá engu í gegnum meðal, hátt og mjög hátt upp í öfgakennt, leiddur aðallega af votkúluhitanum (eða hitakennd þar sem votkúla er ófáanleg). Hærri stig þýða að líkaminn losar sig síður við hita, svo áreynsla verður áhættusöm fyrr – hverju stigi fylgja viðeigandi heilsuráð."
        },
        {
          "q": "Hvaðan koma hitaálagsgögnin?",
          "a": "Hitakennd og votkúluhiti, rakastig og UV eru reiknuð úr tölulegum veðurlíkönum í gegnum Open-Meteo, um allan heim, og hitaálagsstigið er leitt af þeim. Allt er leiðbeining úr líkani uppfærð yfir daginn, ekki staðgengill opinberra hitaviðvarana."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Landbúnaðarveður snýst um rótarsvæðið, ekki bara himininn: hversu hlýr og hversu blautur jarðvegurinn er, og hvort rigning heldur í við það sem ræktunin gufar frá sér. Þessi sýn les jarðvegshita og raka á nokkrum dýptum, viðmiðunaruppgufunina (ET0, vatnsþörf ræktunar) og úrkomu, og reiknar síðan út 7 daga vatnsjafnvægið – allt frá Open-Meteo, um allan heim. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Jarðvegssnið",
            "text": "Jarðvegshiti og raki frá yfirborði niður á 81 cm, svo þú getir séð hvort sáðbeðið er nógu hlýtt til að sá og hversu vel rótarsvæðið er hlaðið vatni."
          },
          {
            "label": "Vatnsjafnvægi",
            "text": "Viðmiðunar-ET0 á móti úrkomu næstu 7 daga – jafnvægið rigning að frádreginni eftirspurn sem ræður því hvort jarðvegurinn er að þorna og vökvunar er þörf, eða akrar haldast blautir."
          },
          {
            "label": "Úðun og frost",
            "text": "Grófur úðunar- og akurvinnugluggi út frá vindi og rigningu, auk frostvöktunar fyrir næturnar framundan, svo rek, útskolun og kuldaskemmdir séu sýnileg í einu vetfangi."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvað segir jarðvegshiti og raki eftir dýpt mér?",
          "a": "Yfirborðslög bregðast fljótt við sól og rigningu, meðan dýpri lög (niður á 81 cm) breytast hægt og sýna raunverulegan vatnsforða í rótarsvæðinu. Jarðvegshiti á sáðdýpt ræður því hvort fræ spíra; djúpur raki segir þér hversu mikinn varasjóð ræktunin hefur áður en hún finnur fyrir þurrki."
        },
        {
          "q": "Hvernig er vatnsjafnvægið reiknað?",
          "a": "Það er heildarúrkoma að frádreginni viðmiðunaruppgufun (ET0 FAO) lögð saman yfir 7 daga spátímabilið. ET0 er vatnsþörf ræktunar úr veðurlíkaninu; þegar rigning nær ekki því er jafnvægið neikvætt og jarðvegurinn þornar, þegar rigning fer fram úr því er jafnvægið jákvætt og akrar hlaðast á ný."
        },
        {
          "q": "Kemur þetta í staðinn fyrir að skoða mína eigin akra?",
          "a": "Nei. Það er leiðbeining úr líkani frá Open-Meteo – jarðvegur, ET0 og rigning fyrir netreit staðarins, uppfært yfir daginn. Staðbundin jarðvegsgerð, halli, framræsla og vaxtarstig breyta raunverulegu myndinni, svo notaðu það til að skipuleggja og staðfestu ávallt á vettvangi."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Brimspáin les sjávarlíkanið fyrir strandlengju og aðgreinir þá hluta sjávarins sem skipta brimara máli: hreinu langlotu undirölduna sem gerir öldur reiðanlegar, staðbundnu vindölduna sem situr ofan á henni, og vatnshitann sem ræður blautbúningnum þínum. Hver tala er í rauntíma frá sjávarlíkani Open-Meteo, um allan heim meðfram ströndum. Þrennt til að athuga:",
        "groups": [
          {
            "label": "Öldur og gæði",
            "text": "Kennihæð og lota öldu auk grófs brimgæðamats – langlota, meðalhá undiralda skorar best, slétt vatn eða stutt vindgára skorar lágt."
          },
          {
            "label": "Undiralda á móti vindöldu",
            "text": "Hæð og lota grunnöldunnar skilin frá staðbundnu vindknúnu öldunni, svo þú getir greint hreint brim frá vindblásinni gáru í einu vetfangi."
          },
          {
            "label": "Stefna og hiti",
            "text": "Öldustefna á áttavita og sjávaryfirborðshiti, auk 5 daga ölduspár svo væntanleg undiralda sé sýnileg fyrir fram."
          }
        ]
      },
      "faq": [
        {
          "q": "Hvað gerir góða brimspárlesningu?",
          "a": "Leitaðu að þokkalegri ölduhæð ásamt langri lotu. 1,5 m undiralda á 14 sekúndum er hreint, kraftmikið brim; sama hæð á 5 sekúndum er stutt, sóðaleg vindalda. Undiralda-á-móti-vindöldu skiptingin sýnir hversu mikið af sjónum er skipulögð grunnalda."
        },
        {
          "q": "Hver er munurinn á undiröldu og vindöldu?",
          "a": "Undiralda er langlota orka sem hefur ferðast frá fjarlægum stormum og berst sem hreinar, reglulegar öldur – góða brimið. Vindalda er stuttlota gára sem staðbundinn vindur vekur ofan á henni. Hærri hlutur undiröldu þýðir hreinni, brimhæfari öldur."
        },
        {
          "q": "Hvaðan koma brimgögnin?",
          "a": "Ölduhæð, lota, undiralda, vindalda, stefna og sjávaryfirborðshiti koma úr sjávarlíkani Open-Meteo, uppfærð yfir daginn. Það nær yfir strandsvæði og opið haf, svo staðir inn til landsins sýna engin gögn."
        }
      ]
    }
  },
  "tr": {
    "mountain": {
      "intro": {
        "lead": "Dağlarda hava durumu aslında yükseklikle ilgilidir: bir vadi ılıman olabilirken zirvede tipi hüküm sürebilir. Bu görünüm, donma seviyesi yüksekliğini (0 °C izotermi), modellenmiş bir kar sınırını ve konumun üzerindeki her yükseklik bandındaki sıcaklık ile rüzgârı okur – her bandın yüksekliği modelin jeopotansiyel yüksekliğinden alınır, yani sabit bir sıcaklık düşüş oranı tahmini değil, gerçek seviyedir. Hepsi Open-Meteo'dan, dünya genelinde. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Donma ve kar sınırı",
            "text": "0 °C seviyesinin yüksekliği ve düşen yağışın kara döndüğü yükseklik – yukarıda yağmurun mu yoksa karın mı olacağını ve kar sınırının bugün nerede olduğunu belirleyen iki sayı."
          },
          {
            "label": "Yüksekliğe göre koşullar",
            "text": "Konumun kendi yüksekliğinden yüksek dağ seviyelerine kadar her bantta sıcaklık ve rüzgâr, böylece gerçekten gittiğiniz yükseklikteki koşulları okuyabilirsiniz."
          },
          {
            "label": "Kar yağışı görünümü",
            "text": "Yaklaşan kar ve soğuk dalgalarının bir bakışta görünmesi için 7 günlük bir kar yağışı ve sıcaklık görünümü."
          }
        ]
      },
      "faq": [
        {
          "q": "Donma seviyesi nedir ve neden önemlidir?",
          "a": "Donma seviyesi, 0 °C izoterminin yüksekliğidir. Üzerinde sıcaklıklar donma noktasının altındadır ve düşen yağış kardır; altında ise yağmurdur. Dağlarda kar sınırını, çığ koşullarını ve bir patikanın buzlu olup olmadığını belirler – bu yüzden çoğu zaman en yararlı tek sayıdır."
        },
        {
          "q": "Yükseklikteki sıcaklık nasıl belirlenir?",
          "a": "Hava modelinin basınç seviyesi alanlarından gelir ve her bandın tam yüksekliği o basınç seviyesi için modelin jeopotansiyel yüksekliğidir – sabit bir sıcaklık düşüş oranı varsayımı değil, o seviyenin bugünkü gerçek yüksekliği. Bant yükseklikleri de bu yüzden günden güne biraz kayar."
        },
        {
          "q": "Bu, belirli bir zirve için mi bir tahmin?",
          "a": "Bu, konumun üzerindeki yükseklik profilidir: yerin kendi yüksekliğindeki koşullar ile her bir üst bant. Belirli bir tepe için zirve yüksekliğine en yakın bandı okuyun. Tüm değerler Open-Meteo verilerine dayalı model tahminleridir, gün boyunca güncellenir."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Anlık yağmur tahmini çok pratik bir soruyu yanıtlar: önümüzdeki bir iki saat içinde şemsiyeye ihtiyacım var mı? Bu görünüm, Open-Meteo'nun 15 dakikalık yağış serisini okuyarak şu anda yağmur yağıp yağmadığını, yağmurun kabaca ne zaman başlayıp duracağını, ne kadar şiddetleneceğini ve sonrasında saat saat yağmur olasılığını söyler. Dünya genelinde ve ince ayrıntılı verilerin yayınlanmadığı yerlerde saatlik tahmine geçer. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Şu anda yağmur yağıyor mu?",
            "text": "Bu an için net bir durum bilgisi, mevcut şiddet – hafif, orta ya da şiddetli – ve mm/h cinsinden yağış şiddetiyle birlikte."
          },
          {
            "label": "Başlangıç ve bitiş zamanlaması",
            "text": "15 dakikalık zaman çizelgesi, bir sonraki yağmurun ne zaman başlayacağını ve ne zaman hafifleyeceğini gösterir; çubuklardaki işaretçiler zamanlamayı bir bakışta belirginleştirir."
          },
          {
            "label": "Saatlik yağmur olasılığı",
            "text": "2 saatlik anlık tahmin süresi bittiğinde tabloyu günün ilerisine taşıyan saat saat bir yağmur olasılığı görünümü."
          }
        ]
      },
      "faq": [
        {
          "q": "Önümüzdeki saatte yağmur yağacak mı?",
          "a": "Anlık yağmur tahmini tam olarak bunun içindir. Durum kartı şu anda yağmur yağıp yağmadığını söyler ve kuruysa zaman çizelgesi yağmurun başlaması için kaç dakika kaldığını tahmin eder. İki saatin ötesinde saatlik yağmur olasılığı çubuklarını kullanın."
        },
        {
          "q": "Zamanlama ne kadar doğru?",
          "a": "Kısa vadeli zamanlama genellikle 10–20 dakikaya kadar doğrudur ancak özellikle hızlı oluşup dağılan konvektif sağanaklar ve gök gürültülü fırtınalarda kayabilir. Başlangıç ve bitiş zamanlarını en iyi tahmin olarak alın ve an yaklaştıkça yeniden kontrol edin."
        },
        {
          "q": "Neden bazen 15 dakikalık adımlar yerine saatlik bir görünüm gösteriyor?",
          "a": "15 dakikalık yağış serisi her model veya bölge için yayınlanmaz. Eksik olduğu yerde görünüm otomatik olarak saatlik yağış tahminine geçer, böylece yine de kullanışlı bir anlık tahmin alırsınız."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Termik uçuşun tamamı yükselen havayla ilgilidir. Bu görünüm, konvektif sınır tabakası yüksekliğini – termiklerin kaldırma kuvveti sönmeden önce bir planör veya yamaç paraşütünü ne kadar yükseğe taşıyabileceğini – havanın ne kadar kararsız olduğuyla (CAPE ve lifted index), kullanışlı bandı sınırlayan kümülüs bulut tabanıyla ve gerçekte uçtuğunuz seviyelerdeki rüzgârla birlikte okur. Her şey Open-Meteo'dan canlı hesaplanır, dünya genelinde. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Termik tavanı ve kuvveti",
            "text": "Sınır tabakası yüksekliği, termiklerin çıktığı tavandır; kararsızlıkla birleştiğinde bugün kaldırma kuvvetinin ne kadar yüksek ve güçlü olacağına dair zayıftan güçlüye hızlı bir okuma verir."
          },
          {
            "label": "En iyi pencere",
            "text": "Termikler yer ısındıkça oluşur ve akşama doğru söner – sayfa günün en iyi bitişik penceresini ve zirve yüksekliğini seçer, böylece ne zaman kalkacağınızı planlayabilirsiniz."
          },
          {
            "label": "Yüksekteki rüzgâr",
            "text": "Yüzeydeki ve 925 ile 850 hPa seviyelerindeki rüzgâr, böylece sürüklenmeyi ve günün uçulabilir mi yoksa yükseklikte fazla rüzgârlı mı olduğunu değerlendirebilirsiniz."
          }
        ]
      },
      "faq": [
        {
          "q": "İyi bir termik günü ne yapar?",
          "a": "Derin bir konvektif sınır tabakası (yüksek termik tavanı), termiklerin kaldırıcı olması için yeterli kararsızlıkla, onları parçalamayacak ölçülü rüzgârlarla ve kullanışlı bir çalışma bandı verecek kadar yüksek bir bulut tabanıyla birleşir. Bu görünüm dördünü de gösterir, böylece günü bir bakışta değerlendirebilirsiniz."
        },
        {
          "q": "Sınır tabakası yüksekliği nedir ve neden önemlidir?",
          "a": "Bu, yükselen termiklerle karıştırılan hava katmanının derinliğidir – pratikte kaldırma kuvveti sönmeden önce bir termiğin sizi taşıyabileceği tavan. Daha yüksek bir sınır tabakası daha yüksek tırmanışlar ve termikler arasında daha fazla süzülme demektir; bu yüzden termik uçuşta en önemli sayıdır."
        },
        {
          "q": "Termik verileri nereden geliyor?",
          "a": "Sınır tabakası yüksekliği, CAPE, lifted index ve yüksekteki rüzgârlar, Open-Meteo aracılığıyla sayısal hava modellerinden dünya genelinde hesaplanır. Bu, gün boyunca güncellenen bir model tahminidir – uçmadan önce daima resmî havacılık ve uçuş sahası tahminlerini kontrol edin."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Sıcak, termometredeki sayıdan çok vücuda yaptıklarından ötürü tehlikelidir – ve bu neme bağlıdır. Bu görünüm, hissedilen sıcaklığı ve terlemenin sizi hâlâ ne kadar iyi soğutabileceğini belirleyen ıslak termometre sıcaklığını okur ve bunları yoktan aşırıya kadar WBGT'ye yakın bir sıcaklık stresi düzeyine birleştirir. Hepsi Open-Meteo'dan, dünya genelinde. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Hissedilen ve ıslak termometre",
            "text": "Hissedilen sıcaklık nemi, rüzgârı ve güneşi içerir; ıslak termometre sıcaklığı ise katı fizyolojik sınırdır – terlemenin vücudu artık soğutamadığı nokta. Birlikte, sıcağın gerçekte nasıl hissettirdiğini ve ne kadar riskli olduğunu söylerler."
          },
          {
            "label": "Saat saat düzey",
            "text": "Günün her saati için renk kodlu bir sıcaklık stresi düzeyi, böylece ortadan yükseğe ya da aşırıya ne zaman geçtiğini görebilir ve etkinliği daha serin pencerelere göre zamanlayabilirsiniz."
          },
          {
            "label": "Görünüm ve öneri",
            "text": "Günlük en yüksek sıcaklık stresine dair 5 günlük bir görünüm ve her düzeye göre ayarlanmış sağlık önerileri – su tüketimi, gölge ve ne zaman içeride kalınacağı."
          }
        ]
      },
      "faq": [
        {
          "q": "Hissedilen ile ıslak termometre sıcaklığı arasındaki fark nedir?",
          "a": "Hissedilen sıcaklık, nem, rüzgâr ve güneş içerildiğinde ne kadar sıcak göründüğüdür – bir konfor değeri. Islak termometre sıcaklığı bir fiziksel sınırdır: vücudun mevcut nemde terleyerek ulaşabileceği en serin sıcaklık. Yüksek nem ıslak termometreyi yukarı iter ve ter soğutmasını felç eder; bu yüzden gerçek sıcak tehlikesini, hava sıcaklığı değil, o belirler."
        },
        {
          "q": "Sıcaklık stresi düzeyi ne anlama gelir?",
          "a": "Bu, yoktan orta, yüksek ve çok yükseğe, oradan da aşırıya kadar giden WBGT'ye yakın bir ölçektir ve esas olarak ıslak termometre sıcaklığından (ya da bunun olmadığı yerde hissedilen sıcaklıktan) türetilir. Daha yüksek düzeyler vücudun ısıyı daha az etkili attığı, dolayısıyla eforun daha erken riskli hale geldiği anlamına gelir – her düzeye uygun sağlık önerileri eşlik eder."
        },
        {
          "q": "Sıcaklık stresi verileri nereden geliyor?",
          "a": "Hissedilen ve ıslak termometre sıcaklıkları, nem ve UV, Open-Meteo aracılığıyla sayısal hava modellerinden dünya genelinde hesaplanır ve sıcaklık stresi düzeyi bunlardan türetilir. Tüm değerler gün boyunca güncellenen model tahminleridir, resmî sıcaklık uyarılarının yerini tutmaz."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Tarımda hava durumu yalnızca gökyüzüyle değil, kök bölgesiyle ilgilidir: toprağın ne kadar sıcak ve ne kadar ıslak olduğu ve yağmurun ürünün terlettiği suyla ayak uydurup uydurmadığı. Bu görünüm, birkaç derinlikte toprak sıcaklığını ve nemini, referans evapotranspirasyonu (ET0, bitkinin su ihtiyacı) ve yağışı okur, ardından 7 günlük su dengesini hesaplar – hepsi Open-Meteo'dan, dünya genelinde. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Toprak profili",
            "text": "Yüzeyden 81 cm'ye kadar toprak sıcaklığı ve nemi, böylece tohum yatağının ekim için yeterince sıcak olup olmadığını ve kök bölgesinin suyla ne kadar dolu olduğunu görebilirsiniz."
          },
          {
            "label": "Su dengesi",
            "text": "Önümüzdeki 7 gün boyunca referans ET0'ye karşı yağış – toprağın kuruyup sulamanın gerekip gerekmediğine ya da tarlaların ıslak kalıp kalmadığına karar veren yağmur eksi talep dengesi."
          },
          {
            "label": "İlaçlama ve don",
            "text": "Rüzgâr ve yağmura göre ilaçlama ve tarla işi için kaba bir uygunluk değerlendirmesi ile önümüzdeki geceler için don takibi, böylece sürüklenme, yıkanma ve soğuk hasarı bir bakışta görünür."
          }
        ]
      },
      "faq": [
        {
          "q": "Derinliğe göre toprak sıcaklığı ve nemi bana ne söyler?",
          "a": "Yüzey katmanları güneşe ve yağmura hızla tepki verir, daha derin katmanlar (81 cm'ye kadar) ise yavaş değişir ve kök bölgesindeki gerçek su rezervini gösterir. Ekim derinliğindeki toprak sıcaklığı tohumların çimlenip çimlenmeyeceğine karar verir; derin nem, ürünün kuraklığı hissetmeden önce ne kadar tamponu olduğunu söyler."
        },
        {
          "q": "Su dengesi nasıl hesaplanır?",
          "a": "7 günlük görünüm boyunca toplanmış toplam yağış eksi referans evapotranspirasyondur (ET0 FAO). ET0, hava modelinden alınan bitki su ihtiyacıdır; yağmur bunun altında kaldığında denge negatif olur ve toprak kurur, yağmur onu aştığında denge pozitif olur ve topraktaki su rezervi yenilenir."
        },
        {
          "q": "Bu, kendi tarlalarımı kontrol etmenin yerini tutar mı?",
          "a": "Hayır. Bu, Open-Meteo verilerine dayanan model tabanlı bir öngörüdür – konumun ızgara hücresi için toprak, ET0 ve yağmur, gün boyunca güncellenir. Yerel toprak tipi, eğim, drenaj ve ürün gelişim evresi gerçek tabloyu değiştirir, bu yüzden planlamak için kullanın ve daima sahada doğrulayın."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Sörf tahmini, bir kıyı şeridi için deniz modelini okur ve denizin bir sörfçüyü ilgilendiren parçalarını ayırır: sörf yapılabilir dalgaları oluşturan temiz uzun periyotlu kabarma, onun üzerindeki yerel rüzgâr dalgası çırpıntısı ve dalgıç kıyafetinizi belirleyen su sıcaklığı. Tüm değerler, dünya genelindeki kıyılar için canlı olarak Open-Meteo'nun deniz modelinden gelir. Kontrol edilecek üç şey:",
        "groups": [
          {
            "label": "Dalgalar ve kalite",
            "text": "Belirgin dalga yüksekliği ve periyodu ile kabaca bir sörf kalitesi değerlendirmesi – uzun periyotlu, orta yükseklikli kabarma en yüksek puanı alır, düz su ya da kısa rüzgâr çırpıntısı düşük puan alır."
          },
          {
            "label": "Kabarma ve rüzgâr dalgası",
            "text": "Dip kabarmasının yüksekliği ve periyodu, yerel rüzgârla oluşan dalgadan ayrılır, böylece temiz sörfü rüzgârın bozduğu çırpıntıdan bir bakışta ayırt edebilirsiniz."
          },
          {
            "label": "Yön ve sıcaklık",
            "text": "Pusula üzerinde dalga yönü ve deniz yüzeyi sıcaklığı ile 5 günlük bir dalga görünümü, böylece yaklaşan kabarma önceden görünür."
          }
        ]
      },
      "faq": [
        {
          "q": "Sörf tahmininde iyi dalgayı ne gösterir?",
          "a": "İyi bir dalga yüksekliğini uzun bir periyotla birlikte arayın. 14 saniye periyotlu 1,5 m'lik bir kabarma temiz, güçlü sörftür; aynı yükseklik 5 saniye periyotta kısa, dağınık rüzgâr dalgasıdır. Kabarma ile rüzgâr dalgası ayrımı denizin ne kadarının düzenli dip kabarması olduğunu gösterir."
        },
        {
          "q": "Kabarma ile rüzgâr dalgası arasındaki fark nedir?",
          "a": "Kabarma, uzak fırtınalardan yol almış ve temiz, düzenli dalgalar olarak gelen uzun periyotlu enerjidir – iyi sörf. Rüzgâr dalgası, bunun üzerinde yerel rüzgârın kaldırdığı kısa periyotlu çırpıntıdır. Daha yüksek bir kabarma payı daha temiz, daha sörf yapılabilir dalgalar demektir."
        },
        {
          "q": "Sörf verileri nereden geliyor?",
          "a": "Dalga yüksekliği, periyot, kabarma, rüzgâr dalgası, yön ve deniz yüzeyi sıcaklığı Open-Meteo deniz modelinden gelir, gün boyunca güncellenir. Kıyı şeritlerini ve açık okyanusu kapsar, bu yüzden iç kesim noktalarında veri gösterilmez."
        }
      ]
    }
  },
  "ar": {
    "mountain": {
      "intro": {
        "lead": "طقس الجبال هو في جوهره مسألة ارتفاع: قد يكون الوادي معتدلًا بينما تعصف بالقمة زوبعة ثلجية. يقرأ هذا العرض ارتفاع مستوى التجمد (خط التساوي الحراري 0 °C)، وخط ثلج مُنمذَج، ودرجة الحرارة والرياح عند كل نطاق ارتفاع فوق الموقع — ويُؤخذ ارتفاع كل نطاق من الارتفاع الجهدي الجغرافي للنموذج، فيكون المستوى الحقيقي لا تخمينًا بمعدل انخفاض حراري ثابت. كل ذلك من Open-Meteo، على مستوى العالم. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "التجمد وخط الثلج",
            "text": "ارتفاع مستوى الـ 0 °C والارتفاع الذي تتحول عنده الهطولات إلى ثلج — الرقمان اللذان يحدّدان ما إن كان المطر مطرًا أم ثلجًا في الأعالي، وأين يقع خط الثلج اليوم."
          },
          {
            "label": "الأحوال حسب الارتفاع",
            "text": "درجة الحرارة والرياح عند كل نطاق من ارتفاع الموقع نفسه صعودًا إلى مستويات الألب العالية، لتقرأ الأحوال عند الارتفاع الذي تقصده فعلًا."
          },
          {
            "label": "توقعات تساقط الثلوج",
            "text": "توقعات تساقط ثلوج ودرجة حرارة لسبعة أيام حتى تظهر الثلوج القادمة وموجات البرد في لمحة."
          }
        ]
      },
      "faq": [
        {
          "q": "ما مستوى التجمد ولماذا يهمّ؟",
          "a": "مستوى التجمد هو ارتفاع خط التساوي الحراري 0 °C. فوقه تكون الحرارة دون التجمد ويتساقط الهطول على هيئة ثلج؛ ودونه تكون مطرًا. في الجبال يحدّد خط الثلج، وأحوال الانهيارات الثلجية، وما إن كان المسار مُجمّدًا — لذا كثيرًا ما يكون الرقم الأنفع على الإطلاق."
        },
        {
          "q": "كيف تُحسب درجة الحرارة عند الارتفاع؟",
          "a": "تأتي من حقول مستويات الضغط في نموذج الطقس، وارتفاع كل نطاق تحديدًا هو الارتفاع الجهدي للنموذج عند مستوى الضغط ذاك — الارتفاع الحقيقي لذلك المستوى اليوم، لا افتراض معدل انخفاض حراري ثابت. لهذا تتغير ارتفاعات النطاقات قليلًا من يوم إلى آخر."
        },
        {
          "q": "هل هذه توقعات لقمة محددة؟",
          "a": "إنها المقطع الرأسي للارتفاعات فوق الموقع: الأحوال عند ارتفاع المكان نفسه إضافة إلى كل نطاق أعلى. لقمة محددة، اقرأ النطاق الأقرب إلى ارتفاع قمتها. كل شيء إرشاد نموذجي من Open-Meteo، يُحدَّث على مدار اليوم."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "تُجيب التوقعات الآنية للمطر عن سؤال عملي جدًا: هل أحتاج إلى مظلة خلال الساعة أو الساعتين القادمتين؟ يقرأ هذا العرض سلسلة الهطول ذات الدقة الربع-ساعية لدى Open-Meteo ليخبرك هل تمطر الآن، ومتى يُتوقع بدء المطر أو توقفه تقريبًا، وكم يشتد، ثم الاحتمال الساعي لهطول المطر بعد ذلك. وذلك على مستوى العالم، مع الرجوع إلى التوقعات الساعية حيث لا تُنشر البيانات عالية الدقة. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "هل تمطر الآن؟",
            "text": "قراءة واضحة لحالة هذه اللحظة، مع الشدة الحالية — خفيفة أو معتدلة أو غزيرة — ومعدل الهطول بـ mm/h."
          },
          {
            "label": "توقيت البدء والتوقف",
            "text": "يبيّن الخط الزمني ذو الدقة الربع-ساعية متى يُتوقع بدء المطر التالي ومتى يُفترض أن يخف، مع علامات على الأعمدة ليكون التوقيت واضحًا في لمحة."
          },
          {
            "label": "الاحتمال الساعي للمطر",
            "text": "توقعات لاحتمال المطر ساعةً بساعة تمدّ الصورة إلى وقت أبعد في اليوم بعد انقضاء نافذة الساعتين الآنية."
          }
        ]
      },
      "faq": [
        {
          "q": "هل ستمطر خلال الساعة القادمة؟",
          "a": "هذا بالضبط ما وُجدت له التوقعات الآنية. تخبرك بطاقة الحالة هل يهطل المطر الآن، وإن كان الجو جافًا، يقدّر الخط الزمني كم دقيقة تبقى حتى يُتوقع بدء المطر. وبعد الساعتين، استعن بأعمدة الاحتمال الساعي لهطول المطر."
        },
        {
          "q": "ما مدى دقة التوقيت؟",
          "a": "توقيت المدى القصير جيد عادةً في حدود 10–20 دقيقة لكنه قد يتغير، خصوصًا مع الزخات الحملية والعواصف الرعدية التي تتكوّن وتتلاشى بسرعة. تعامل مع أوقات البدء والتوقف كأفضل تقدير وأعد التحقق مع اقتراب اللحظة."
        },
        {
          "q": "لماذا يُظهر أحيانًا عرضًا ساعيًا بدل خطوات الـ 15 دقيقة؟",
          "a": "سلسلة الهطول ذات الدقة الربع-ساعية غير منشورة لكل نموذج أو منطقة. وحيث تغيب، يتحوّل العرض بسلاسة إلى توقعات الهطول الساعية لتبقى لديك توقعات آنية صالحة للاستعمال."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "يقوم التحليق الشراعي كله على الهواء الصاعد. يقرأ هذا العرض ارتفاع الطبقة الحدّية الحملية — إلى أي ارتفاع تستطيع التيارات الحرارية أن تحمل طائرة شراعية أو مظلة شراعية قبل أن يخبو الرفع — مع مدى عدم استقرار الهواء (CAPE ومؤشر الرفع)، وقاعدة السحب الركامي التي تحدّ النطاق المفيد، والرياح عند المستويات التي تطير فيها فعلًا. يُحسب كل ذلك مباشرةً من Open-Meteo، على مستوى العالم. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "قمة التيار الصاعد وقوته",
            "text": "ارتفاع الطبقة الحدّية هو السقف الذي تصعد إليه التيارات الحرارية؛ ومقرونًا بعدم الاستقرار يعطي قراءة سريعة من ضعيف إلى قوي لمدى ارتفاع الرفع اليوم وشدته."
          },
          {
            "label": "أفضل نافذة",
            "text": "تتكوّن التيارات الحرارية مع تسخّن الأرض وتخبو نحو المساء — تختار الصفحة أفضل نافذة متصلة في اليوم وذروة ارتفاعها لتخطط لموعد الإقلاع."
          },
          {
            "label": "الرياح العلوية",
            "text": "الرياح عند السطح وعند مستويي 925 و850 hPa، لتقدّر الانجراف وما إن كان اليوم قابلًا للعمل أم عاصفًا عند الارتفاع."
          }
        ]
      },
      "faq": [
        {
          "q": "ما الذي يصنع يوم تحليق جيدًا؟",
          "a": "طبقة حدّية حملية عميقة (قمة تيار صاعد مرتفعة) مقرونة بعدم استقرار كافٍ لتكون التيارات الحرارية طافية، ورياح معتدلة كي لا تتمزق، وقاعدة سحب مرتفعة بما يكفي لإتاحة نطاق عمل مفيد. يُظهر هذا العرض العناصر الأربعة كلها لتحكم على اليوم في لمحة."
        },
        {
          "q": "ما ارتفاع الطبقة الحدّية ولماذا يهمّ؟",
          "a": "إنه عمق الهواء الذي تحرّكه التيارات الصاعدة — عمليًا السقف الذي يمكن لتيار صاعد أن يحملك إليه قبل أن يخبو الرفع. الطبقة الحدّية الأعلى تعني صعودًا أعلى ومجال انزلاق أوسع بين التيارات، ولهذا فهو الرقم الرئيسي للتحليق."
        },
        {
          "q": "من أين تأتي بيانات التحليق؟",
          "a": "يُحسب ارتفاع الطبقة الحدّية وCAPE ومؤشر الرفع والرياح العلوية من نماذج الطقس العددية عبر Open-Meteo، على مستوى العالم. إنه إرشاد نموذجي يُحدَّث على مدار اليوم — تحقق دائمًا من توقعات الطيران الرسمية وتوقعات الموقع قبل الطيران."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "خطر الحرارة لا ينبع من الرقم على المحرار بقدر ما ينبع مما تفعله بالجسم — وذلك يتوقف على الرطوبة. يقرأ هذا العرض درجة الحرارة الظاهرية (المحسوسة) وحرارة البصيلة الرطبة، وهي الرقم الذي يحدّد مدى قدرة التعرّق على تبريدك، ويدمجهما في مستوى إجهاد حراري قريب من WBGT من لا شيء إلى شديد. كل ذلك من Open-Meteo، على مستوى العالم. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "المحسوسة مقابل البصيلة الرطبة",
            "text": "الحرارة الظاهرية تدمج الرطوبة والرياح والشمس؛ أما حرارة البصيلة الرطبة فهي الحد الفسيولوجي الصارم — النقطة التي لم يعد التعرّق بعدها قادرًا على تبريد الجسم. معًا يبيّنان كيف تُحس الحرارة فعلًا وما مقدار خطورتها."
          },
          {
            "label": "المستوى ساعةً بساعة",
            "text": "مستوى إجهاد حراري مُرمَّز بالألوان لكل ساعة من اليوم، لترى متى يتجاوز من معتدل إلى مرتفع أو شديد وتنظّم نشاطك حول النوافذ الأبرد."
          },
          {
            "label": "التوقعات والنصائح",
            "text": "توقعات لخمسة أيام لذروة الإجهاد الحراري اليومية إضافة إلى نصائح صحية موائمة لكل مستوى — الترطيب والظل ومتى تبقى في الداخل."
          }
        ]
      },
      "faq": [
        {
          "q": "ما الفرق بين الحرارة المحسوسة وحرارة البصيلة الرطبة؟",
          "a": "الحرارة المحسوسة (الظاهرية) هي مدى ما تبدو عليه الحرارة بعد دمج الرطوبة والرياح والشمس — رقم راحة. أما حرارة البصيلة الرطبة فهي حد فيزيائي: أبرد ما يمكن أن يبلغه الجسم بالتعرّق في ظل الرطوبة الحالية. الرطوبة العالية ترفع البصيلة الرطبة وتشلّ تبريد التعرّق، ولهذا هي، لا حرارة الهواء، ما يقود خطر الحرارة الحقيقي."
        },
        {
          "q": "ماذا يعني مستوى الإجهاد الحراري؟",
          "a": "إنه مقياس قريب من WBGT من لا شيء مرورًا بمعتدل ومرتفع ومرتفع جدًا وصولًا إلى شديد، مستمد أساسًا من حرارة البصيلة الرطبة (أو الحرارة المحسوسة حيث تتعذر حرارة البصيلة الرطبة). المستويات الأعلى تعني أن الجسم يتخلص من الحرارة بفعالية أقل، فيصبح بذل الجهد خطِرًا أسرع — ويأتي كل مستوى بنصيحة صحية موائمة."
        },
        {
          "q": "من أين تأتي بيانات الإجهاد الحراري؟",
          "a": "تُحسب الحرارة الظاهرية وحرارة البصيلة الرطبة والرطوبة والأشعة فوق البنفسجية من نماذج الطقس العددية عبر Open-Meteo، على مستوى العالم، ويُشتق مستوى الإجهاد الحراري منها. كل شيء إرشاد نموذجي يُحدَّث على مدار اليوم، وليس بديلًا عن التحذيرات الحرارية الرسمية."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "طقس الزراعة يتعلق بمنطقة الجذور لا بالسماء وحدها: مدى دفء التربة ورطوبتها، وما إن كان المطر يواكب ما ينتحه المحصول. يقرأ هذا العرض حرارة التربة ورطوبتها عند أعماق عدة، والبَخر-النتح المرجعي (ET0، طلب المحصول من المياه) والهطول، ثم يحسب الموازنة المائية لسبعة أيام — كل ذلك من Open-Meteo، على مستوى العالم. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "مقطع التربة",
            "text": "حرارة التربة ورطوبتها من السطح حتى 81 cm، لترى ما إن كان مهد البذور دافئًا بما يكفي للبذر ومدى شحن منطقة الجذور بالماء."
          },
          {
            "label": "الموازنة المائية",
            "text": "البَخر-النتح المرجعي ET0 مقابل المطر خلال الأيام السبعة القادمة — موازنة المطر ناقص الطلب التي تحدّد ما إن كانت التربة تجف ويُحتاج إلى الري، أم أن الحقول تبقى مشبعة."
          },
          {
            "label": "الرش والصقيع",
            "text": "نافذة تقريبية للرش والعمل الحقلي من الرياح والمطر، إضافة إلى مراقبة الصقيع لليالي القادمة، ليظهر انجراف الرش والغسل والضرر البارد في لمحة."
          }
        ]
      },
      "faq": [
        {
          "q": "ماذا تخبرني حرارة التربة ورطوبتها حسب العمق؟",
          "a": "تتفاعل الطبقات السطحية بسرعة مع الشمس والمطر، بينما تتغير الطبقات الأعمق (حتى 81 cm) ببطء وتُظهر الاحتياطي المائي الحقيقي في منطقة الجذور. حرارة التربة عند عمق البذر تحدّد ما إن كانت البذور ستنبت؛ والرطوبة العميقة تخبرك بحجم الهامش الذي يملكه المحصول قبل أن يشعر بالجفاف."
        },
        {
          "q": "كيف تُحسب الموازنة المائية؟",
          "a": "هي إجمالي الهطول ناقص البَخر-النتح المرجعي (ET0 وفق الفاو) مجموعًا على مدى توقعات الأيام السبعة. ET0 هو طلب المحصول من المياه من نموذج الطقس؛ فحين يقصر المطر عنه تكون الموازنة سالبة وتجف التربة، وحين يتجاوزه المطر تكون الموازنة موجبة وتُعاد شحن الحقول."
        },
        {
          "q": "هل هذا بديل عن تفقّد حقولي بنفسي؟",
          "a": "لا. إنه إرشاد نموذجي من Open-Meteo — تربة وET0 ومطر لخلية الشبكة الخاصة بالموقع، تُحدَّث على مدار اليوم. نوع التربة المحلي والانحدار والتصريف ومرحلة المحصول تغيّر الصورة الحقيقية، فاستعمله للتخطيط وتحقق دائمًا على الأرض."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "تقرأ توقعات الأمواج النموذج البحري لساحل ما وتفصل أجزاء البحر المهمة لراكب الأمواج: الموج القادم النظيف طويل الدورة الذي يصنع أمواجًا قابلة للركوب، وتموّج موج الرياح المحلي المستقر فوقه، وحرارة الماء التي تحدّد بدلة غطسك. كل رقم مباشر من نموذج Open-Meteo البحري، على مستوى العالم على طول السواحل. ثلاثة أمور جديرة بالتحقق:",
        "groups": [
          {
            "label": "الأمواج والجودة",
            "text": "الارتفاع المُعتَدّ به للموج ودورته إضافة إلى قراءة تقريبية لجودة الأمواج — الموج القادم طويل الدورة معتدل الارتفاع يسجّل الأفضل، والماء الهادئ أو تموّج الرياح القصير يسجّل الأدنى."
          },
          {
            "label": "الموج القادم مقابل موج الرياح",
            "text": "ارتفاع الموج القادم ودورته منفصلين عن الموج المحلي الذي تحدثه الرياح، لتميّز الركوب النظيف من التموّج العاصف في لمحة."
          },
          {
            "label": "الاتجاه والحرارة",
            "text": "اتجاه الموج على البوصلة وحرارة سطح البحر، إضافة إلى توقعات موج لخمسة أيام حتى يظهر الموج القادم مسبقًا."
          }
        ]
      },
      "faq": [
        {
          "q": "ما الذي يصنع قراءة جيدة لتوقعات الأمواج؟",
          "a": "ابحث عن ارتفاع موج معقول مقرون بدورة طويلة. موج قادم بارتفاع 1.5 m عند 14 ثانية ركوب نظيف وقوي؛ والارتفاع نفسه عند 5 ثوانٍ موج رياح قصير فوضوي. يبيّن تقسيم الموج القادم مقابل موج الرياح مقدار ما هو منظّم من الموج القادم في البحر."
        },
        {
          "q": "ما الفرق بين الموج القادم وموج الرياح؟",
          "a": "الموج القادم طاقة طويلة الدورة قطعت مسافات من عواصف بعيدة ووصلت أمواجًا نظيفة منتظمة — الركوب الجيد. أما موج الرياح فهو تموّج قصير الدورة تثيره الرياح المحلية فوقه. وزيادة نصيب الموج القادم تعني أمواجًا أنظف وأصلح للركوب."
        },
        {
          "q": "من أين تأتي بيانات الأمواج؟",
          "a": "يأتي ارتفاع الموج ودورته والموج القادم وموج الرياح والاتجاه وحرارة سطح البحر من نموذج Open-Meteo البحري، ويُحدَّث على مدار اليوم. يغطي السواحل والمحيط المفتوح، لذا لا تُظهر النقاط الداخلية بيانات."
        }
      ]
    }
  },
  "fa": {
    "mountain": {
      "intro": {
        "lead": "آب‌وهوای کوهستانی را در واقع ارتفاع تعیین می‌کند: یک دره می‌تواند ملایم باشد در حالی که قله در کولاک فرو رفته است. این نما ارتفاع تراز انجماد (همدمای 0 °C)، یک خط برف مدل‌شده، و دما و باد در هر لایه ارتفاعی بالای مکان را می‌خواند — ارتفاع هر لایه از ارتفاع ژئوپتانسیل مدل گرفته شده، پس سطح واقعی است نه یک حدس بر پایه آهنگ افت دمای ثابت. همه از Open-Meteo، در سراسر جهان. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "تراز انجماد و خط برف",
            "text": "ارتفاع تراز 0 °C و ارتفاعی که در آن بارش در حال ریزش به برف تبدیل می‌شود — دو عددی که تعیین می‌کنند بالای کوه باران است یا برف، و اینکه خط برف امروز کجا قرار دارد."
          },
          {
            "label": "شرایط بر حسب ارتفاع",
            "text": "دما و باد در هر لایه از ارتفاع خودِ مکان تا سطوح مرتفع کوهستانی، تا بتوانید شرایط را در همان ارتفاعی که واقعاً به سویش می‌روید بخوانید."
          },
          {
            "label": "چشم‌انداز بارش برف",
            "text": "چشم‌انداز 7 روزه بارش برف و دما تا برف در راه و دوره‌های سرما در یک نگاه پیدا باشند."
          }
        ]
      },
      "faq": [
        {
          "q": "تراز انجماد چیست و چرا اهمیت دارد؟",
          "a": "تراز انجماد ارتفاع همدمای 0 °C است. بالای آن، دما زیر صفر است و بارش در حال ریزش برف است؛ پایین آن، باران است. در کوهستان تعیین‌کننده خط برف، شرایط بهمن و یخ‌زده‌بودن مسیر است — پس اغلب مفیدترین عدد به‌تنهایی است."
        },
        {
          "q": "دمای ارتفاع چگونه به‌دست می‌آید؟",
          "a": "از میدان‌های سطح‌فشار مدل هوا می‌آید، و ارتفاع دقیق هر لایه همان ارتفاع ژئوپتانسیل مدل برای آن سطح فشار است — ارتفاع واقعی آن سطح در امروز، نه یک فرض ثابت آهنگ افت دما. به همین دلیل است که ارتفاع لایه‌ها روزبه‌روز کمی جابه‌جا می‌شود."
        },
        {
          "q": "آیا این پیش‌بینی برای یک قله مشخص است؟",
          "a": "این نمایه ارتفاعی بالای مکان است: شرایط در ارتفاع خودِ محل به‌علاوه هر لایه بالاتر. برای یک قله مشخص، لایه نزدیک به ارتفاع قله آن را بخوانید. همه‌چیز راهنمای مدل از Open-Meteo است که در طول روز به‌روزرسانی می‌شود."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "پیش‌بینی لحظه‌ای باران به یک پرسش بسیار کاربردی پاسخ می‌دهد: آیا در یکی دو ساعت آینده به چتر نیاز دارم؟ این نما سری بارش 15 دقیقه‌ای Open-Meteo را می‌خواند تا به شما بگوید آیا هم‌اکنون باران می‌بارد، تقریباً چه زمانی انتظار آغاز یا توقف باران می‌رود، چقدر سنگین می‌شود، و پس از آن احتمال ساعت‌به‌ساعت باران چقدر است. در سراسر جهان، و در جایی که داده‌های ریزدانه منتشر نشده باشد به پیش‌بینی ساعتی بازمی‌گردد. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "آیا اکنون باران می‌بارد؟",
            "text": "یک برداشت روشن از وضعیت برای این لحظه، با شدت کنونی — سبک، متوسط یا سنگین — و نرخ بارش بر حسب mm/h."
          },
          {
            "label": "زمان‌بندی آغاز و توقف",
            "text": "نمودار زمانی 15 دقیقه‌ای نشان می‌دهد باران بعدی چه زمانی انتظار می‌رود آغاز شود و چه زمانی باید فروکش کند، با نشانگرهایی روی میله‌ها تا زمان‌بندی در یک نگاه آشکار باشد."
          },
          {
            "label": "احتمال ساعتی باران",
            "text": "یک چشم‌انداز احتمال باران ساعت‌به‌ساعت که پس از پایان بازه 2 ساعته پیش‌بینی لحظه‌ای، تصویر را در طول روز گسترده‌تر می‌کند."
          }
        ]
      },
      "faq": [
        {
          "q": "آیا در ساعت آینده باران می‌بارد؟",
          "a": "پیش‌بینی لحظه‌ای دقیقاً برای همین است. کارت وضعیت به شما می‌گوید آیا هم‌اکنون باران می‌بارد، و اگر هوا خشک باشد، نمودار زمانی برآورد می‌کند چند دقیقه تا آغاز باران مانده است. برای فراتر از دو ساعت، از میله‌های احتمال ساعتی باران استفاده کنید."
        },
        {
          "q": "زمان‌بندی چقدر دقیق است؟",
          "a": "زمان‌بندی کوتاه‌برد معمولاً تا حدود 10 تا 20 دقیقه خوب است اما می‌تواند تغییر کند، به‌ویژه با رگبارهای همرفتی و رعدوبرق‌هایی که به‌سرعت شکل می‌گیرند و از میان می‌روند. زمان‌های آغاز و توقف را بهترین برآورد در نظر بگیرید و با نزدیک‌شدن به آن لحظه دوباره بررسی کنید."
        },
        {
          "q": "چرا گاهی به‌جای گام‌های 15 دقیقه‌ای، نمای ساعتی نشان داده می‌شود؟",
          "a": "سری بارش 15 دقیقه‌ای برای هر مدل یا منطقه‌ای منتشر نمی‌شود. در جایی که موجود نباشد، این نما به‌نرمی به پیش‌بینی ساعتی بارش بازمی‌گردد تا همچنان یک پیش‌بینی لحظه‌ای کاربردی داشته باشید."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "در پرواز بادی همه‌چیز به هوایی بستگی دارد که بالا می‌رود. این نما ارتفاع لایه مرزی همرفتی را می‌خواند — اینکه گرماآب‌ها تا چه ارتفاعی می‌توانند یک گلایدر یا پاراگلایدر را پیش از خاموش‌شدن بالابرندگی حمل کنند — به‌همراه میزان ناپایداری هوا (CAPE و شاخص بالابرده)، پایه ابر کومولوس که باند مفید را می‌پوشاند، و باد در ترازهایی که واقعاً در آن پرواز می‌کنید. همه‌چیز زنده از Open-Meteo، در سراسر جهان، محاسبه می‌شود. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "سقف و نیروی گرماآب",
            "text": "ارتفاع لایه مرزی سقفی است که گرماآب‌ها تا آن صعود می‌کنند؛ در کنار ناپایداری، یک برداشت سریع ضعیف تا قوی از اینکه بالابرندگی امروز چقدر بلند و چقدر پرقدرت خواهد بود می‌دهد."
          },
          {
            "label": "بهترین بازه",
            "text": "گرماآب‌ها با گرم‌شدن زمین شکل می‌گیرند و به‌سوی عصر محو می‌شوند — این صفحه بهترین بازه پیوسته روز و ارتفاع اوج آن را برمی‌گزیند تا بتوانید زمان برخاست را برنامه‌ریزی کنید."
          },
          {
            "label": "باد فوقانی",
            "text": "باد در سطح زمین و در ترازهای 925 و 850 hPa، تا بتوانید رانش را بسنجید و دریابید که آیا روز کارآمد است یا در ارتفاع بادزده و ناکارآمد."
          }
        ]
      },
      "faq": [
        {
          "q": "چه چیزی یک روز خوب برای پرواز بادی می‌سازد؟",
          "a": "یک لایه مرزی همرفتی ژرف (سقف گرماآب بالا) همراه با ناپایداری کافی تا گرماآب‌ها شناور باشند، بادهای متوسط تا از هم نپاشند، و پایه ابری به‌قدر کافی بلند تا یک باند کاری مفید بدهد. این نما هر چهار را نشان می‌دهد تا بتوانید روز را در یک نگاه بسنجید."
        },
        {
          "q": "ارتفاع لایه مرزی چیست و چرا اهمیت دارد؟",
          "a": "این ژرفای هوایی است که گرماآب‌های صعودی آن را به‌هم می‌آمیزند — در عمل سقفی که یک گرماآب می‌تواند شما را تا آن حمل کند پیش از آنکه بالابرندگی خاموش شود. لایه مرزی بالاتر به معنای صعودهای بلندتر و گلاید بیشتر میان گرماآب‌ها است، به همین دلیل عددِ سرخط برای پرواز بادی است."
        },
        {
          "q": "داده‌های پرواز بادی از کجا می‌آید؟",
          "a": "ارتفاع لایه مرزی، CAPE، شاخص بالابرده و بادهای فوقانی از مدل‌های عددی پیش‌بینی هوا از طریق Open-Meteo، در سراسر جهان، محاسبه می‌شوند. راهنمای مدل است که در طول روز به‌روزرسانی می‌شود — پیش از پرواز همیشه با پیش‌بینی رسمی هوانوردی و سایت مقایسه کنید."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "گرما نه چندان به‌خاطر عددِ روی دماسنج، بلکه به‌خاطر تأثیری که بر بدن می‌گذارد خطرناک است — و این به رطوبت بستگی دارد. این نما دمای محسوس (احساس‌شده) و دمای تر را می‌خواند، همان رقمی که تعیین می‌کند عرق‌کردن هنوز چقدر می‌تواند شما را خنک کند، و آن‌ها را در یک سطح تنش گرمایی نزدیک به WBGT از هیچ تا شدید تلفیق می‌کند. همه از Open-Meteo، در سراسر جهان. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "محسوس در برابر تر",
            "text": "دمای محسوس رطوبت، باد و آفتاب را در خود جای می‌دهد؛ دمای تر مرز فیزیولوژیک سخت است — نقطه‌ای که پس از آن عرق‌کردن دیگر نمی‌تواند بدن را خنک کند. با هم می‌گویند گرما واقعاً چگونه احساس می‌شود و چقدر پرخطر است."
          },
          {
            "label": "سطح ساعت‌به‌ساعت",
            "text": "یک سطح تنش گرمایی رنگ‌بندی‌شده برای هر ساعت روز، تا ببینید چه زمانی از متوسط به بالا یا شدید عبور می‌کند و فعالیت را حول بازه‌های خنک‌تر زمان‌بندی کنید."
          },
          {
            "label": "چشم‌انداز و توصیه",
            "text": "یک چشم‌انداز 5 روزه از اوج روزانه تنش گرمایی به‌همراه توصیه‌های سلامتی متناسب با هر سطح — آب‌رسانی، سایه و اینکه چه زمانی در فضای بسته بمانید."
          }
        ]
      },
      "faq": [
        {
          "q": "تفاوت میان دمای محسوس و دمای تر چیست؟",
          "a": "دمای محسوس (احساس‌شده) این است که هوا با در نظر گرفتن رطوبت، باد و آفتاب چقدر گرم به‌نظر می‌رسد — رقمی برای آسایش. دمای تر یک مرز فیزیکی است: خنک‌ترین حالتی که بدن می‌تواند با عرق‌کردن در رطوبت کنونی به آن برسد. رطوبت بالا دمای تر را بالا می‌برد و خنک‌کنندگی عرق را از کار می‌اندازد، و همین است — نه دمای هوا — که خطر واقعی گرما را رقم می‌زند."
        },
        {
          "q": "سطح تنش گرمایی چه معنایی دارد؟",
          "a": "این یک مقیاس نزدیک به WBGT از هیچ تا متوسط، بالا و بسیار بالا تا شدید است که عمدتاً از دمای تر (یا دمای محسوس در جایی که دمای تر در دسترس نباشد) استخراج می‌شود. سطوح بالاتر به معنای آن است که بدن گرما را کمتر مؤثر دفع می‌کند، پس فعالیت بدنی زودتر پرخطر می‌شود — هر سطح با توصیه سلامتی متناسب همراه است."
        },
        {
          "q": "داده‌های تنش گرمایی از کجا می‌آید؟",
          "a": "دمای محسوس و دمای تر، رطوبت و UV از مدل‌های عددی پیش‌بینی هوا از طریق Open-Meteo، در سراسر جهان، محاسبه می‌شوند و سطح تنش گرمایی از آن‌ها استخراج می‌شود. همه‌چیز راهنمای مدل است که در طول روز به‌روزرسانی می‌شود، نه جایگزینی برای هشدارهای رسمی گرما."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "در آب‌وهوای کشاورزی آنچه اهمیت دارد منطقه ریشه است، نه فقط آسمان: اینکه خاک چقدر گرم و چقدر خیس است، و اینکه آیا بارش با آنچه محصول تعرق می‌کند همگام است. این نما دما و رطوبت خاک را در چند عمق، تبخیر-تعرق مرجع (ET0، نیاز آبی محصول) و بارش را می‌خواند، سپس تراز آبی 7 روزه را محاسبه می‌کند — همه از Open-Meteo، در سراسر جهان. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "نمایه خاک",
            "text": "دما و رطوبت خاک از سطح تا عمق 81 cm، تا ببینید آیا بستر بذر برای کاشت به‌اندازه کافی گرم است و منطقه ریشه چقدر با آب پُر شده است."
          },
          {
            "label": "تراز آبی",
            "text": "ET0 مرجع در برابر بارش طی 7 روز آینده — تراز بارش منهای نیاز که تعیین می‌کند آیا خاک در حال خشک‌شدن است و آبیاری لازم است، یا مزارع خیس می‌مانند."
          },
          {
            "label": "سم‌پاشی و یخبندان",
            "text": "یک بازه تقریبی سم‌پاشی و کار مزرعه‌ای بر پایه باد و بارش، به‌همراه پایش یخبندان برای شب‌های پیشِ‌رو، تا رانش، شست‌وشو و آسیب سرما در یک نگاه پیدا باشند."
          }
        ]
      },
      "faq": [
        {
          "q": "دما و رطوبت خاک بر حسب عمق چه چیزی به من می‌گوید؟",
          "a": "لایه‌های سطحی به‌سرعت به آفتاب و باران واکنش نشان می‌دهند، در حالی که لایه‌های ژرف‌تر (تا عمق 81 cm) کند تغییر می‌کنند و ذخیره واقعی آب در منطقه ریشه را نشان می‌دهند. دمای خاک در عمق کاشت تعیین می‌کند که بذرها جوانه می‌زنند یا نه؛ رطوبت عمقی می‌گوید محصول پیش از احساس خشکی چه اندازه ذخیرهٔ آب پشتیبان دارد."
        },
        {
          "q": "تراز آبی چگونه محاسبه می‌شود؟",
          "a": "این کل بارش منهای تبخیر-تعرق مرجع (ET0 FAO) است که در طول چشم‌انداز 7 روزه جمع زده می‌شود. ET0 نیاز آبی محصول از مدل هوا است؛ وقتی بارش کمتر از آن باشد تراز منفی است و خاک خشک می‌شود، وقتی بارش از آن فراتر رود تراز مثبت است و مزارع دوباره آبگیری می‌شوند."
        },
        {
          "q": "آیا این جایگزین بازدید از مزارع خودم است؟",
          "a": "خیر. این راهنمای مدل از Open-Meteo است — خاک، ET0 و بارش برای یاختهٔ شبکهٔ این مکان، که در طول روز به‌روزرسانی می‌شود. نوع خاک محلی، شیب، زهکشی و مرحله رشد محصول تصویر واقعی را تغییر می‌دهند، پس از آن برای برنامه‌ریزی استفاده کنید و همیشه در محل تأیید کنید."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "پیش‌بینی موج‌سواری مدل دریایی را برای یک خط ساحلی می‌خواند و بخش‌هایی از دریا را که برای موج‌سوار مهم‌اند جدا می‌کند: خیزآب تمیز بلنددوره که موج‌های قابل‌سواری می‌سازد، موج بادی محلی که رویش نشسته، و دمای آب که لباس غواصی شما را تعیین می‌کند. هر رقم زنده از مدل دریایی Open-Meteo است، در سراسر جهان در امتداد سواحل. سه چیز برای بررسی:",
        "groups": [
          {
            "label": "موج‌ها و کیفیت",
            "text": "ارتفاع معنادار موج و دوره آن به‌همراه یک برداشت درشت از کیفیت موج‌سواری — خیزآب بلنددوره با ارتفاع متوسط بهترین امتیاز را می‌گیرد، آب آرام یا موج‌های کوتاه و بادزده امتیاز پایین می‌گیرد."
          },
          {
            "label": "خیزآب در برابر موج بادی",
            "text": "ارتفاع و دوره خیزآب زمینی جدا از موج محلی برخاسته از باد، تا بتوانید موج‌سواری تمیز را از موج بادزدهٔ کوتاه در یک نگاه تشخیص دهید."
          },
          {
            "label": "جهت و دما",
            "text": "جهت موج روی قطب‌نما و دمای سطح دریا، به‌همراه چشم‌انداز 5 روزه موج تا خیزآب در راه از پیش پیدا باشد."
          }
        ]
      },
      "faq": [
        {
          "q": "چه چیزی یک برداشت خوب از پیش‌بینی موج‌سواری می‌سازد؟",
          "a": "به‌دنبال ارتفاع موج مناسب همراه با دوره‌ای بلند باشید. یک خیزآب 1.5 m با دوره 14 ثانیه، موج‌سواری تمیز و پرقدرت است؛ همان ارتفاع با دوره 5 ثانیه، موج بادی کوتاه و آشفته است. تفکیک خیزآب در برابر موج بادی نشان می‌دهد چه بخشی از دریا خیزآب زمینی منظم است."
        },
        {
          "q": "تفاوت میان خیزآب و موج بادی چیست؟",
          "a": "خیزآب انرژی بلنددوره‌ای است که از توفان‌های دوردست سفر کرده و به‌صورت موج‌های تمیز و منظم می‌رسد — موج‌سواری خوب. موج بادی، موج کوتاه‌دوره‌ای است که باد محلی آن را برمی‌انگیزد. سهم بیشتر خیزآب به معنای موج‌های تمیزتر و قابل‌سواری‌تر است."
        },
        {
          "q": "داده‌های موج‌سواری از کجا می‌آید؟",
          "a": "ارتفاع موج، دوره، خیزآب، موج بادی، جهت و دمای سطح دریا از مدل دریایی Open-Meteo می‌آید که در طول روز به‌روزرسانی می‌شود. این مدل نواحی ساحلی و اقیانوس باز را پوشش می‌دهد، پس نقاط خشکی داده‌ای نشان نمی‌دهند."
        }
      ]
    }
  },
  "ja": {
    "mountain": {
      "intro": {
        "lead": "山の天気とは、つまるところ高度の問題です。谷は穏やかでも山頂は吹雪、ということがあります。このビューは、0 °C高度（0 °C等温線）、モデル化した雪線、そして地点上空の各高度帯の気温と風を読み取ります。各帯の高度はモデルのジオポテンシャル高度から取っているため、固定の気温減率による推測ではなく実際の高度です。すべてOpen-Meteoから、世界中で。確認すべき3点：",
        "groups": [
          {
            "label": "0 °C高度と雪線",
            "text": "0 °C高度と、降水が雪に変わる高度：高所で雨か雪かを決める2つの数値と、今日の雪線がどこにあるかがわかります。"
          },
          {
            "label": "高度別の状況",
            "text": "地点自体の標高から高山帯までの各帯の気温と風。実際に向かう高さでの状況を読み取れます。"
          },
          {
            "label": "降雪見通し",
            "text": "7日間の降雪・気温見通しで、これから来る雪や寒気が一目でわかります。"
          }
        ]
      },
      "faq": [
        {
          "q": "0 °C高度とは何ですか、なぜ重要なのですか？",
          "a": "0 °C高度は0 °C等温線の高さです。それより上では気温が氷点下となり降水は雪、下では雨になります。山では雪線、雪崩の状況、登山道が凍結しているかを左右するため、しばしば最も役立つ単一の数値となります。"
        },
        {
          "q": "高度別の気温はどのように求めていますか？",
          "a": "気象モデルの気圧面データから得ており、各帯の正確な高度はその気圧面に対するモデルのジオポテンシャル高度：固定の気温減率の仮定ではなく、今日のその面の実際の高度です。だからこそ各帯の高度は日ごとに少し変わります。"
        },
        {
          "q": "これは特定の山頂の予報ですか？",
          "a": "これは地点上空の高度プロファイルです。その場所自体の標高に加え、より高い各帯の状況を示します。特定の山頂については、その山頂の高さに最も近い帯をご覧ください。すべてOpen-Meteoによるモデル指針で、一日を通して更新されます。"
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "雨のナウキャストは、ごく実用的な一つの問いに答えます。今後1〜2時間に傘は必要か？このビューはOpen-Meteoの15分降水系列を読み取り、今まさに雨が降っているか、雨がおよそいつ降り始めまたは止むと予想されるか、どのくらい強まるか、その後の1時間ごとの降水確率を示します。世界中に対応し、細かいデータが公開されていない地域では1時間予報に切り替えます。確認すべき3点：",
        "groups": [
          {
            "label": "今、雨は降っている？",
            "text": "現在の状態を明確に示し、現在の強度（弱い・並・強い）と降水強度をmm/hで表します。"
          },
          {
            "label": "降り始めと止むタイミング",
            "text": "15分タイムラインは次の雨がいつ降り始め、いつ弱まると予想されるかを示します。棒にマーカーが付くのでタイミングが一目でわかります。"
          },
          {
            "label": "1時間ごとの降水確率",
            "text": "2時間のナウキャストの範囲が尽きた後、その先の時間帯まで見通しを広げる1時間ごとの降水確率の見通しです。"
          }
        ]
      },
      "faq": [
        {
          "q": "今後1時間に雨は降りますか？",
          "a": "まさにそれがナウキャストの目的です。ステータスタイルが今まさに雨が降っているかを示し、降っていない場合はタイムラインが雨が降り始めるまでおよそ何分かを推定します。2時間より先については1時間ごとの降水確率の棒をご利用ください。"
        },
        {
          "q": "タイミングの精度はどのくらいですか？",
          "a": "短時間のタイミングはおおむね10〜20分以内の精度ですが、特に急速に発生・消滅する対流性のにわか雨や雷雨ではずれることがあります。降り始めと止む時刻は目安ととらえ、その時刻が近づいたら再確認してください。"
        },
        {
          "q": "なぜ15分刻みではなく1時間表示になることがあるのですか？",
          "a": "15分降水系列はすべてのモデルや地域で公開されているわけではありません。ない場合、このビューは1時間降水予報へと段階的に切り替わるため、引き続き使えるナウキャストが得られます。"
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "ソアリングは上昇する空気がすべてです。このビューは対流境界層高度（上昇風が消える前にグライダーやパラグライダーをどこまで運べるか）に加え、大気の不安定さ（CAPEと持ち上げ指数）、有効な帯に蓋をする積雲の雲底、そして実際に飛ぶ高度の風を読み取ります。すべてOpen-Meteoからリアルタイムで計算し、世界中に対応します。確認すべき3点：",
        "groups": [
          {
            "label": "サーマル上限と強さ",
            "text": "境界層高度はサーマルが上昇する上限です。不安定度と組み合わせることで、今日の上昇風がどれだけ高く力強いかを弱〜強で手早く読み取れます。"
          },
          {
            "label": "最良の時間帯",
            "text": "サーマルは地面が暖まるにつれ発達し、夕方に向けて弱まります。このページはその日の最良の連続した時間帯とそのピーク高度を選び出し、いつ離陸するか計画できるようにします。"
          },
          {
            "label": "上空の風",
            "text": "地表、および925・850 hPa面の風。流されやすさや、その日が高度で活用できるか吹き荒れているかを判断できます。"
          }
        ]
      },
      "faq": [
        {
          "q": "良いソアリング日和とは？",
          "a": "厚い対流境界層（高いサーマル上限）に、サーマルが浮力を持つ十分な不安定度、サーマルがちぎれない程度の適度な風、そして有効な作業帯を与える十分に高い雲底が組み合わさった日です。このビューはその4つすべてを示すため、その日を一目で判断できます。"
        },
        {
          "q": "境界層高度とは何ですか、なぜ重要なのですか？",
          "a": "上昇するサーマルによってかき混ぜられている大気層の厚さ：実際には上昇風が消える前にサーマルが運んでくれる上限です。境界層が高いほど高く上昇でき、サーマル間の滑空も長くなります。だからこそソアリングにおける最重要の数値なのです。"
        },
        {
          "q": "ソアリングのデータはどこから来ていますか？",
          "a": "境界層高度、CAPE、持ち上げ指数、上空の風はOpen-Meteo経由の数値気象モデルから世界中で計算しています。一日を通して更新されるモデル指針です。飛行前には必ず公式の航空・現地予報も併せてご確認ください。"
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "暑さが危険なのは温度計の数字そのものよりも、それが体に及ぼす作用のためであり、それは湿度に左右されます。このビューは体感温度と、発汗がどれだけ体を冷やせるかを決める湿球温度を読み取り、それらを融合してなしから極端までのWBGTに近い暑熱ストレスレベルを算出します。すべてOpen-Meteoから、世界中で。確認すべき3点：",
        "groups": [
          {
            "label": "体感と湿球温度",
            "text": "体感温度は湿度、風、日射を織り込んだもの。湿球温度は発汗ではもはや体を冷やせなくなる生理的な限界です。この2つが、暑さが実際にどう感じられ、どれだけ危険かを示します。"
          },
          {
            "label": "1時間ごとのレベル",
            "text": "一日の各時刻を色分けした暑熱ストレスレベルで、いつ中程度から高いまたは極端へと切り替わるかを見て、涼しい時間帯に合わせて活動を計画できます。"
          },
          {
            "label": "見通しとアドバイス",
            "text": "日ごとの最大暑熱ストレスの5日間見通しに加え、各レベルに合わせた健康アドバイス：水分補給、日陰、いつ屋内にとどまるべきか。"
          }
        ]
      },
      "faq": [
        {
          "q": "体感温度と湿球温度の違いは何ですか？",
          "a": "体感温度は湿度、風、日射を織り込んだうえでどれだけ暑く感じるか：快適さの指標です。湿球温度は物理的な限界で、現在の湿度の下で発汗によって体が到達できる最も低い温度です。高湿度は湿球温度を押し上げて発汗による冷却を損なうため、気温ではなくこれが本当の暑さの危険を左右します。"
        },
        {
          "q": "暑熱ストレスレベルは何を意味しますか？",
          "a": "なしから、中程度、高い、非常に高い、極端までのWBGTに近い尺度で、主に湿球温度（湿球温度が得られない場合は体感温度）から導きます。レベルが高いほど体は熱を放散しにくくなり、運動が早い段階で危険になります。各レベルには対応する健康アドバイスが付きます。"
        },
        {
          "q": "暑熱ストレスのデータはどこから来ていますか？",
          "a": "体感温度と湿球温度、湿度、UVはOpen-Meteo経由の数値気象モデルから世界中で計算し、暑熱ストレスレベルはそれらから導いています。すべて一日を通して更新されるモデル指針であり、公式の高温警報に代わるものではありません。"
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "農業気象は空だけでなく根圏の問題です。土壌がどれだけ暖かく湿っているか、そして降水が作物の蒸散に追いついているかどうか。このビューは複数の深さの地温と土壌水分、基準蒸発散量（ET0、作物の水需要）、降水を読み取り、7日間の水収支を算出します。すべてOpen-Meteoから、世界中で。確認すべき3点：",
        "groups": [
          {
            "label": "土壌プロファイル",
            "text": "表面から81 cmまでの地温と土壌水分。苗床が播種に十分な暖かさか、根圏にどれだけ水が蓄えられているかを見られます。"
          },
          {
            "label": "水収支",
            "text": "今後7日間の基準ET0と降水の比較：土壌が乾いて灌漑が必要か、それとも圃場が湿ったままかを決める降水マイナス需要の収支です。"
          },
          {
            "label": "散布と霜",
            "text": "風と降水から求めたおおまかな散布・圃場作業の適否に加え、今後の夜の霜の監視。ドリフト、洗い流し、寒害が一目でわかります。"
          }
        ]
      },
      "faq": [
        {
          "q": "深さ別の地温と土壌水分から何がわかりますか？",
          "a": "表層は日射や降水に素早く反応する一方、深い層（81 cmまで）はゆっくり変化し、根圏の真の水の蓄えを示します。播種深さの地温は種子が発芽するかを左右し、深部の水分は作物が干ばつを感じるまでの余裕がどれだけあるかを教えます。"
        },
        {
          "q": "水収支はどのように計算していますか？",
          "a": "7日間の見通しにわたる総降水量から基準蒸発散量（ET0 FAO）を差し引いて合計したものです。ET0は気象モデルによる作物の水需要で、降水がそれに満たないと収支はマイナスとなり土壌は乾き、降水がそれを上回ると収支はプラスとなり圃場は水を蓄えます。"
        },
        {
          "q": "これは自分の圃場を見回る代わりになりますか？",
          "a": "いいえ。これはOpen-Meteoによるモデル指針です。その地点の格子点の土壌、ET0、降水を、一日を通して更新します。現地の土壌の種類、傾斜、排水、作物の生育段階が実際の状況を変えるため、計画に用いたうえで必ず現場で確認してください。"
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "サーフィン予報は海岸線について海洋モデルを読み取り、サーファーにとって重要な海の要素を分けて示します。乗れる波を生む澄んだ長周期のうねり、その上に立つ局地的な風波の波立ち、そしてウェットスーツを決める海水温です。どの数値もOpen-Meteoの海洋モデルからリアルタイムで、世界中の海岸沿いに対応します。確認すべき3点：",
        "groups": [
          {
            "label": "波と質",
            "text": "有義波高と周期に加え、おおまかなサーフィンの質の評価：長周期で適度な高さのうねりが最高評価、凪や短周期の風波の波立ちは低評価です。"
          },
          {
            "label": "うねりと風波",
            "text": "グラウンドスウェルの高さと周期を、局地的な風による波と分けて示すため、澄んだサーフと吹き荒れた波立ちを一目で見分けられます。"
          },
          {
            "label": "向きと海水温",
            "text": "方位磁針上の波の向きと海面水温、さらに5日間の波の見通しで、これから来るうねりを事前に把握できます。"
          }
        ]
      },
      "faq": [
        {
          "q": "良いサーフィン予報の読み方とは？",
          "a": "そこそこの波高が長い周期と組み合わさっているかを見ます。14秒の1.5 mのうねりは澄んだ力強いサーフですが、同じ高さでも5秒なら短く乱れた風波です。うねりと風波の内訳が、海のどれだけが整ったグラウンドスウェルかを示します。"
        },
        {
          "q": "うねりと風波の違いは何ですか？",
          "a": "うねりは遠くの嵐から伝わってきた長周期のエネルギーで、澄んだ整った波として到達します。良いサーフです。風波はその上に局地的な風が立てる短周期の波立ちです。うねりの割合が高いほど、澄んだ乗りやすい波になります。"
        },
        {
          "q": "サーフィンのデータはどこから来ていますか？",
          "a": "波高、周期、うねり、風波、向き、海面水温はOpen-Meteoの海洋モデルから得ており、一日を通して更新されます。対象は海岸線と外洋のため、内陸の地点ではデータが表示されません。"
        }
      ]
    }
  },
  "zh": {
    "mountain": {
      "intro": {
        "lead": "山地天气本质上关乎海拔：山谷可能温和，山顶却是暴风雪。本视图读取零度层高度（0 °C等温线）、模拟雪线，以及地点上空各海拔层的气温和风力——每一层的高度都取自模式的位势高度，因此是真实层次，而非固定递减率的猜测。全部来自Open-Meteo，覆盖全球。三点值得查看：",
        "groups": [
          {
            "label": "零度层与雪线",
            "text": "0 °C层的高度和降水转为降雪的海拔——这两个数字决定高处是雨还是雪，以及今天雪线所在的位置。"
          },
          {
            "label": "各海拔实况",
            "text": "从地点自身海拔向上直至高山层的各层气温和风力，让你了解实际要到达的高度上的状况。"
          },
          {
            "label": "降雪展望",
            "text": "7天降雪和气温展望，让即将到来的降雪和寒潮一目了然。"
          }
        ]
      },
      "faq": [
        {
          "q": "什么是零度层，为何重要？",
          "a": "零度层是0 °C等温线的海拔。其上气温低于冰点，降水为雪；其下则为雨。在山区它决定雪线、雪崩条件以及步道是否结冰——因此往往是最有用的单一数字。"
        },
        {
          "q": "高空气温是如何得出的？",
          "a": "它来自天气模式的气压层数据，每一层的确切高度即该气压层的模式位势高度——是该层今天的真实海拔，而非固定的递减率假设。这也是为何各层高度会逐日略有变化。"
        },
        {
          "q": "这是针对某一具体山顶的预报吗？",
          "a": "这是地点上空的海拔剖面：地点自身高度及各更高层的状况。若针对某座山峰，请查看最接近其山顶高度的层次。一切均为来自Open-Meteo的模式指引，全天更新。"
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "降雨临近预报回答一个非常实际的问题：未来一两小时我需要带伞吗？本视图读取Open-Meteo的15分钟降水序列，告诉你现在是否在下雨、雨大约何时开始或停止、下得多大，以及此后逐小时的降雨概率。覆盖全球，在未发布细粒度数据处回退到逐小时预报。三点值得查看：",
        "groups": [
          {
            "label": "现在在下雨吗？",
            "text": "对此刻的明确状态判读，附当前强度——小、中或大——以及以mm/h为单位的降水强度。"
          },
          {
            "label": "开始与停止时间",
            "text": "15分钟时间线显示下一场雨预计何时开始、何时应减弱，柱上带有标记，让时间一目了然。"
          },
          {
            "label": "逐小时降雨概率",
            "text": "逐小时降雨概率展望，在2小时临近预报窗口用尽后，将画面延伸至当天更晚时段。"
          }
        ]
      },
      "faq": [
        {
          "q": "未来一小时会下雨吗？",
          "a": "这正是临近预报的用途。状态卡片告诉你现在是否在下雨，若无雨，时间线会估算大约还有几分钟预计开始降雨。两小时之外，请使用逐小时降雨概率柱状图。"
        },
        {
          "q": "时间有多准确？",
          "a": "短时时间通常准至10–20分钟内，但可能变动，尤其是快速生成和消散的对流阵雨和雷暴。请将开始和停止时间视为最佳估计，并在临近时再次查看。"
        },
        {
          "q": "为何有时显示逐小时视图而非15分钟步长？",
          "a": "并非每个模式或地区都发布15分钟降水序列。在缺失处，视图会自动改用逐小时降水预报，使你仍能获得可用的临近预报。"
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "翱翔的关键在于上升的气流。本视图读取对流边界层高度——热气流在升力消失前能把滑翔机或滑翔伞带到多高——以及空气的不稳定度（CAPE和抬升指数）、决定可用飞行高度上限的积云云底，还有你实际飞行高度的风力。一切由Open-Meteo实时计算，覆盖全球。三点值得查看：",
        "groups": [
          {
            "label": "热气流顶与强度",
            "text": "边界层高度是热气流爬升的上限；配合不稳定度，可快速给出从弱到强的判读，说明今天升力有多高、多强劲。"
          },
          {
            "label": "最佳时段",
            "text": "热气流随地面升温而形成，傍晚渐弱——本页挑出当天最佳的连续时段及其峰值高度，便于规划何时起飞。"
          },
          {
            "label": "高空风",
            "text": "地面以及925和850 hPa高度的风，让你判断漂移，以及当天高处是可飞还是风大难飞。"
          }
        ]
      },
      "faq": [
        {
          "q": "什么造就良好的翱翔日？",
          "a": "深厚的对流边界层（高热气流顶）配合足够的不稳定度使热气流具浮力、适中的风使其不被撕散，以及足够高的云底提供有用的工作带。本视图展示全部四项，让你一眼判断当天状况。"
        },
        {
          "q": "什么是边界层高度，为何重要？",
          "a": "它是被上升热气流搅动的气层厚度——实际上就是热气流在升力消失前能把你带到的上限。更高的边界层意味着爬升更高、热气流之间的滑翔更多，这正是它成为翱翔最关键指标的原因。"
        },
        {
          "q": "翱翔数据来自哪里？",
          "a": "边界层高度、CAPE、抬升指数和高空风由数值天气模式经Open-Meteo计算得出，覆盖全球。它是全天更新的模式指引——飞行前请务必对照官方航空和站点预报。"
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "高温之所以危险，与其说是温度计上的数字，不如说是它对身体的作用——而这取决于湿度。本视图读取体感（表观）温度和湿球温度，后者决定出汗还能多有效地为你降温，并将二者融合为从无到极端的近WBGT热应激等级。全部来自Open-Meteo，覆盖全球。三点值得查看：",
        "groups": [
          {
            "label": "体感对湿球",
            "text": "表观温度综合了湿度、风和日照；湿球温度则是生理硬极限——出汗已无法再为身体降温的临界点。两者共同说明高温实际的感受和风险。"
          },
          {
            "label": "逐小时等级",
            "text": "为一天中每个小时给出彩色编码的热应激等级，让你看到它何时从中度跨入高或极端，并围绕较凉时段安排活动。"
          },
          {
            "label": "展望与建议",
            "text": "5天每日峰值热应激展望，加上针对各等级量身定制的健康建议——补水、遮阴以及何时应待在室内。"
          }
        ]
      },
      "faq": [
        {
          "q": "体感温度和湿球温度有何区别？",
          "a": "体感（表观）温度是综合湿度、风和日照后感觉有多热——一个舒适度数字。湿球温度则是物理极限：身体在当前湿度下通过出汗所能达到的最低温度。高湿度推高湿球并削弱出汗降温，这正是为何真正的高温危险由它而非气温驱动。"
        },
        {
          "q": "热应激等级意味着什么？",
          "a": "它是一个从无、经中度、高、很高直至极端的近WBGT尺度，主要由湿球温度导出（湿球不可用时用体感温度）。等级越高，身体散热越低效，体力活动也就越早变得危险——每个等级都附有相应的健康建议。"
        },
        {
          "q": "热应激数据来自哪里？",
          "a": "表观和湿球温度、湿度及紫外线由数值天气模式经Open-Meteo计算得出，覆盖全球，热应激等级由它们导出。一切均为全天更新的模式指引，并非官方高温预警的替代品。"
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "农业天气关乎根区，而不仅是天空：土壤有多暖、多湿，以及降雨是否跟得上作物的蒸腾。本视图读取多个深度的土壤温度和湿度、参考蒸散量（ET0，作物需水量）和降水，然后算出7天水分平衡——全部来自Open-Meteo，覆盖全球。三点值得查看：",
        "groups": [
          {
            "label": "土壤剖面",
            "text": "从地表向下至81 cm的土壤温度和湿度，让你看清苗床是否暖得足以播种，以及根区蓄水情况如何。"
          },
          {
            "label": "水分平衡",
            "text": "未来7天参考ET0对降雨——这一降雨减需求的平衡决定土壤是否正在变干、需要灌溉，还是田地保持潮湿。"
          },
          {
            "label": "喷药与霜情",
            "text": "依据风和雨的粗略喷药与田间作业时段，加上对未来夜晚的霜情监测，让飘移、冲刷和冻害一目了然。"
          }
        ]
      },
      "faq": [
        {
          "q": "分深度的土壤温度和湿度能告诉我什么？",
          "a": "表层对日照和降雨反应迅速，而较深层（向下至81 cm）变化缓慢，显示根区真正的水分储备。播种深度的土壤温度决定种子是否发芽；深层湿度告诉你作物在感受干旱前还有多少缓冲。"
        },
        {
          "q": "水分平衡是如何计算的？",
          "a": "它是7天展望期内总降水减去参考蒸散量（ET0 FAO）的累加。ET0是天气模式给出的作物需水量；当降雨不足时平衡为负、土壤变干，当降雨超出时平衡为正、田地补水。"
        },
        {
          "q": "这能替代我亲自巡查田地吗？",
          "a": "不能。它是来自Open-Meteo的模式指引——地点所在网格单元的土壤、ET0和降雨，全天更新。当地土壤类型、坡度、排水和作物生育期会改变实际情况，因此请用它来规划，并始终在田间确认。"
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "冲浪预报读取某海岸线的海洋模式，并区分对冲浪者重要的海面成分：造就可乘之浪的洁净长周期涌浪、叠加在其上的局地风浪碎浪，以及决定你潜水服的水温。每一项数据都来自Open-Meteo海洋模式的实时数据，沿全球海岸覆盖。三点值得查看：",
        "groups": [
          {
            "label": "浪况与质量",
            "text": "有效波高和周期，加上粗略的冲浪质量判读——长周期、中等浪高的涌浪评分最高，平静水面或短促风浪碎浪评分低。"
          },
          {
            "label": "涌浪对风浪",
            "text": "将地涌的浪高和周期从局地风驱动的浪中分离出来，让你一眼分辨洁净冲浪与被风吹散的碎浪。"
          },
          {
            "label": "方向与温度",
            "text": "罗盘上的浪向和海表温度，加上5天浪况展望，让即将到来的涌浪提前可见。"
          }
        ]
      },
      "faq": [
        {
          "q": "如何判读一份好的冲浪预报？",
          "a": "要看浪高适中、周期够长。14秒的1.5 m涌浪是洁净、有力的冲浪；同样浪高但5秒则是短促、杂乱的风浪。涌浪对风浪的分解显示海面中有多少是有序的地涌。"
        },
        {
          "q": "涌浪和风浪有何区别？",
          "a": "涌浪是从远处风暴传来的长周期能量，以洁净、有序的波浪抵达——即优质冲浪。风浪是局地风在其上激起的短周期碎浪。涌浪占比越高，波浪越洁净、越可冲浪。"
        },
        {
          "q": "冲浪数据来自哪里？",
          "a": "浪高、周期、涌浪、风浪、浪向和海表温度来自Open-Meteo海洋模式，全天更新。它覆盖海岸线和开阔海域，因此内陆点显示无数据。"
        }
      ]
    }
  },
  "ko": {
    "mountain": {
      "intro": {
        "lead": "산악 날씨는 결국 고도에 관한 것입니다: 계곡은 온화한데 정상은 눈보라에 휩싸일 수 있습니다. 이 화면은 어는점 고도(0 °C 등온선), 모델로 산출한 설선, 그리고 지점 상공의 고도대별 기온과 바람을 읽어냅니다. 각 고도대의 높이는 모델의 지위고도에서 가져오므로 고정된 기온감률 추정이 아닌 실제 고도입니다. 모두 Open-Meteo 데이터로 전 세계를 다룹니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "어는점과 설선",
            "text": "0 °C 고도의 높이와 내리는 강수가 눈으로 바뀌는 고도: 높은 곳에서 비인지 눈인지, 그리고 오늘 설선이 어디에 위치하는지를 결정하는 두 숫자입니다."
          },
          {
            "label": "고도별 조건",
            "text": "지점 자체 고도부터 고산대까지 각 고도대의 기온과 바람으로, 실제로 향하는 높이의 조건을 읽을 수 있습니다."
          },
          {
            "label": "강설 전망",
            "text": "7일 강설·기온 전망으로 다가오는 눈과 한파를 한눈에 볼 수 있습니다."
          }
        ]
      },
      "faq": [
        {
          "q": "어는점 고도란 무엇이며 왜 중요한가요?",
          "a": "어는점 고도는 0 °C 등온선의 높이입니다. 그 위에서는 기온이 영하이고 내리는 강수가 눈이며, 그 아래에서는 비입니다. 산에서는 설선, 눈사태 조건, 그리고 등산로가 결빙되었는지를 결정하므로 종종 가장 유용한 단 하나의 숫자입니다."
        },
        {
          "q": "고도별 기온은 어떻게 산출하나요?",
          "a": "기상 모델의 기압면 필드에서 나오며, 각 고도대의 정확한 높이는 해당 기압면의 모델 지위고도, 즉 고정된 기온감률 가정이 아닌 오늘 그 면의 실제 고도입니다. 그래서 고도대의 높이가 날마다 조금씩 달라집니다."
        },
        {
          "q": "이것이 특정 정상에 대한 예보인가요?",
          "a": "이것은 지점 상공의 고도 프로파일입니다: 지점 자체 고도의 조건에 더해 각 상위 고도대의 조건입니다. 특정 봉우리에 대해서는 그 정상 고도에 가장 가까운 고도대를 참고하세요. 모든 것은 하루 동안 갱신되는 Open-Meteo의 모델 가이던스입니다."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "비 초단기예보는 아주 실용적인 질문 하나에 답합니다: 앞으로 한두 시간 안에 우산이 필요할까? 이 화면은 Open-Meteo의 15분 강수 시계열을 읽어 지금 비가 오는지, 비가 대략 언제 시작하거나 그칠 것으로 예상되는지, 얼마나 강해지는지, 그 이후 시간별 강수 확률을 알려줍니다. 전 세계를 대상으로 하며, 세밀한 데이터가 제공되지 않는 곳에서는 시간별 예보로 대체합니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "지금 비가 오나요?",
            "text": "이 순간에 대한 명확한 상태 판독과 현재 강도(약함, 보통 또는 강함), 그리고 mm/h 단위의 강수 강도입니다."
          },
          {
            "label": "시작·종료 시각",
            "text": "15분 타임라인은 다음 비가 언제 시작될 것으로 예상되고 언제 그칠지를 보여주며, 막대 위의 표식으로 시각을 한눈에 알 수 있습니다."
          },
          {
            "label": "시간별 강수 확률",
            "text": "2시간 초단기예보 창이 끝난 뒤 그날 늦은 시간까지 전망을 넓혀 주는 시간별 강수 확률 전망입니다."
          }
        ]
      },
      "faq": [
        {
          "q": "앞으로 한 시간 안에 비가 올까요?",
          "a": "바로 그것이 초단기예보의 목적입니다. 상태 타일은 지금 비가 내리는지 알려주고, 비가 오지 않으면 타임라인이 비가 시작될 것으로 예상되기까지 몇 분이 남았는지 추정합니다. 두 시간을 넘어서면 시간별 강수 확률 막대를 사용하세요."
        },
        {
          "q": "시각은 얼마나 정확한가요?",
          "a": "단기 시각은 보통 10~20분 이내로 정확하지만 변동될 수 있으며, 특히 빠르게 생성·소멸하는 대류성 소나기와 뇌우에서 그렇습니다. 시작·종료 시각은 최선의 추정치로 여기고 시점이 다가오면 다시 확인하세요."
        },
        {
          "q": "왜 때때로 15분 간격 대신 시간별 화면이 표시되나요?",
          "a": "15분 강수 시계열은 모든 모델이나 지역에서 제공되지는 않습니다. 없는 곳에서는 화면이 시간별 강수 예보로 매끄럽게 전환되어 여전히 쓸 만한 초단기예보를 제공합니다."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "활공은 오로지 상승하는 공기에 달려 있습니다. 이 화면은 대류 경계층 고도(상승력이 소멸되기 전 열상승기류가 글라이더나 패러글라이더를 얼마나 높이 데려갈 수 있는지)와 함께 공기가 얼마나 불안정한지(CAPE와 리프티드 지수), 활공에 쓸 수 있는 고도 폭의 상한이 되는 적운 운저, 그리고 실제로 비행하는 고도의 바람을 읽어냅니다. 모든 것이 Open-Meteo에서 전 세계로 실시간 계산됩니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "열상승 상한과 강도",
            "text": "경계층 고도는 열상승기류가 오르는 상한입니다. 불안정도와 함께 보면 오늘 상승력이 얼마나 높고 얼마나 강력할지를 약함에서 강함까지 빠르게 판단할 수 있습니다."
          },
          {
            "label": "최적 시간대",
            "text": "열상승기류는 지면이 데워지면서 발달했다가 저녁 무렵 소멸합니다. 이 페이지는 하루 중 최적의 연속 시간대와 그 정점 고도를 골라내어 언제 이륙할지 계획할 수 있게 합니다."
          },
          {
            "label": "상층 바람",
            "text": "지면과 925, 850 hPa 고도의 바람으로, 흐름과 표류를 판단하고 그날이 높은 고도에서 비행 가능한지 아니면 바람이 너무 강해 비행이 어려운지 가늠할 수 있습니다."
          }
        ]
      },
      "faq": [
        {
          "q": "좋은 활공 날은 무엇으로 결정되나요?",
          "a": "깊은 대류 경계층(높은 열상승 상한)에 열상승기류가 부력을 갖기에 충분한 불안정도, 열상승기류가 찢기지 않을 만한 적당한 바람, 그리고 활공할 고도 폭이 충분히 나올 만큼 높은 운저가 결합되어야 합니다. 이 화면은 이 네 가지를 모두 보여주어 그날을 한눈에 판단할 수 있게 합니다."
        },
        {
          "q": "경계층 고도란 무엇이며 왜 중요한가요?",
          "a": "상승하는 열상승기류로 뒤섞이는 공기층의 두께로, 실제로는 상승력이 소멸되기 전 열상승기류가 여러분을 데려갈 수 있는 상한입니다. 경계층이 높을수록 더 높이 오르고 열상승기류 사이를 더 많이 활공할 수 있으므로, 활공의 대표 숫자입니다."
        },
        {
          "q": "활공 데이터는 어디에서 오나요?",
          "a": "경계층 고도, CAPE, 리프티드 지수, 상층 바람은 Open-Meteo를 통해 수치예보모델로 전 세계에 걸쳐 계산됩니다. 하루 동안 갱신되는 모델 가이던스이니, 비행 전에 항상 공식 항공 및 이륙장 예보를 교차 확인하세요."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "더위가 위험한 것은 온도계의 숫자 때문이라기보다 그것이 몸에 하는 작용 때문이며, 그것은 습도에 달려 있습니다. 이 화면은 체감온도와 습구온도(땀이 여전히 얼마나 몸을 식힐 수 있는지를 결정하는 값)를 읽어 없음에서 극심까지 WBGT 근사 열 스트레스 등급으로 융합합니다. 모두 Open-Meteo 데이터로 전 세계를 다룹니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "체감온도 대 습구온도",
            "text": "체감온도는 습도, 바람, 햇볕을 아우르며, 습구온도는 냉엄한 생리적 한계, 즉 땀이 더 이상 몸을 식힐 수 없는 지점입니다. 둘을 함께 보면 더위가 실제로 어떻게 느껴지고 얼마나 위험한지를 알 수 있습니다."
          },
          {
            "label": "시간별 등급",
            "text": "하루 매 시간의 색상으로 구분된 열 스트레스 등급으로, 보통에서 높음이나 극심으로 넘어가는 시점을 확인하고 서늘한 시간대에 맞춰 활동을 조절할 수 있습니다."
          },
          {
            "label": "전망과 조언",
            "text": "일별 최고 열 스트레스의 5일 전망에 더해 각 등급에 맞춘 건강 조언: 수분 섭취, 그늘, 언제 실내에 머물러야 하는지."
          }
        ]
      },
      "faq": [
        {
          "q": "체감온도와 습구온도의 차이는 무엇인가요?",
          "a": "체감온도는 습도, 바람, 햇볕을 아울렀을 때 얼마나 덥게 느껴지는지를 나타내는 쾌적 지표입니다. 습구온도는 물리적 한계입니다: 현재 습도에서 몸이 땀을 흘려 도달할 수 있는 가장 낮은 온도. 높은 습도는 습구온도를 끌어올리고 땀 냉각을 무력화하며, 그래서 기온이 아니라 습구온도가 실제 더위의 위험을 좌우합니다."
        },
        {
          "q": "열 스트레스 등급은 무엇을 뜻하나요?",
          "a": "없음에서 보통, 높음, 매우 높음을 거쳐 극심까지 이어지는 WBGT 근사 척도로, 주로 습구온도(습구온도를 이용할 수 없는 경우 체감온도)에서 도출됩니다. 등급이 높을수록 몸이 열을 덜 효과적으로 방출하므로 활동이 더 일찍 위험해집니다. 각 등급에는 그에 맞는 건강 조언이 함께합니다."
        },
        {
          "q": "열 스트레스 데이터는 어디에서 오나요?",
          "a": "체감온도와 습구온도, 습도, 자외선은 Open-Meteo를 통해 수치예보모델로 전 세계에 걸쳐 계산되며, 열 스트레스 등급은 이로부터 도출됩니다. 모든 것은 하루 동안 갱신되는 모델 가이던스이며 공식 폭염 경보를 대체하지 않습니다."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "농업 날씨는 하늘만이 아니라 근권에 관한 것입니다: 토양이 얼마나 따뜻하고 얼마나 습한지, 그리고 강우가 작물이 증산하는 양을 따라잡고 있는지. 이 화면은 여러 깊이의 토양 온도와 수분, 기준 증발산량(ET0, 작물의 물 수요), 강수를 읽어 7일 물 수지를 산출합니다. 모두 Open-Meteo 데이터로 전 세계를 다룹니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "토양 프로파일",
            "text": "지표에서 81 cm 깊이까지의 토양 온도와 수분으로, 파종할 만큼 상토가 따뜻한지 그리고 근권이 물을 얼마나 머금고 있는지를 확인할 수 있습니다."
          },
          {
            "label": "물 수지",
            "text": "향후 7일 동안의 기준 ET0 대 강우량: 토양이 말라가고 관개가 필요한지, 아니면 포장이 계속 습윤한지를 결정하는 강우 대비 수요 수지입니다."
          },
          {
            "label": "방제와 서리",
            "text": "바람과 강우로부터 산출한 대략적인 방제·포장 작업 시간대에 더해 앞으로의 밤을 위한 서리 감시로, 약제 비산, 빗물 유실, 냉해를 한눈에 볼 수 있습니다."
          }
        ]
      },
      "faq": [
        {
          "q": "깊이별 토양 온도와 수분은 무엇을 알려주나요?",
          "a": "지표층은 햇볕과 비에 빠르게 반응하는 반면, 깊은 층(81 cm 깊이까지)은 천천히 변하며 근권의 실제 수분 저장량을 보여줍니다. 파종 깊이의 토양 온도는 종자가 발아할지를 결정하며, 깊은 곳의 수분은 작물이 가뭄을 느끼기까지 얼마나 여유가 있는지를 알려줍니다."
        },
        {
          "q": "물 수지는 어떻게 계산되나요?",
          "a": "7일 전망 기간 동안 합산한 총 강수량에서 기준 증발산량(ET0 FAO)을 뺀 값입니다. ET0는 기상 모델에서 나오는 작물의 물 수요이며, 강우가 그에 못 미치면 수지가 음이 되어 토양이 마르고, 강우가 그것을 넘어서면 수지가 양이 되어 토양이 물을 다시 채웁니다."
        },
        {
          "q": "이것이 직접 포장을 살펴보는 것을 대체하나요?",
          "a": "아닙니다. 이것은 Open-Meteo의 모델 가이던스로, 지점의 격자 셀에 대한 토양, ET0, 강우이며 하루 동안 갱신됩니다. 국지적 토양 유형, 경사, 배수, 작물 생육 단계가 실제 상황을 바꾸므로, 계획을 세우는 데 활용하되 항상 현장에서 확인하세요."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "서핑 예보는 해안선에 대한 해양 모델을 읽어 서퍼에게 중요한 바다의 요소를 분리합니다: 탈 만한 파도를 만드는 깨끗한 장주기 너울, 그 위에 얹히는 국지적 풍파 잔물결, 그리고 웨트슈트를 결정하는 수온. 모든 수치는 Open-Meteo 해양 모델에서 해안을 따라 전 세계로 실시간 제공됩니다. 확인할 세 가지:",
        "groups": [
          {
            "label": "파도와 품질",
            "text": "유의 파고와 주기에 더해 대략적인 서핑 품질 판독: 장주기의 적당한 파고 너울이 가장 높은 점수를 받고, 잔잔한 물이나 짧은 풍파 잔물결은 낮은 점수를 받습니다."
          },
          {
            "label": "너울 대 풍파",
            "text": "국지적 바람으로 생긴 파도에서 장주기 너울의 파고와 주기를 분리하여, 깨끗한 서핑과 바람에 흐트러진 잔물결을 한눈에 구별할 수 있습니다."
          },
          {
            "label": "방향과 온도",
            "text": "나침반 상의 파향과 해수면 온도에 더해 5일 파도 전망으로, 다가오는 너울을 미리 볼 수 있습니다."
          }
        ]
      },
      "faq": [
        {
          "q": "좋은 서핑 조건은 무엇으로 판단하나요?",
          "a": "적당한 파고에 긴 주기가 결합된 것을 찾으세요. 14초 주기의 1.5 m 너울은 깨끗하고 강력한 서핑이며, 같은 높이라도 5초 주기는 짧고 지저분한 풍파입니다. 너울 대 풍파 비중은 바다가 정돈된 장주기 너울로 얼마나 이루어졌는지를 보여줍니다."
        },
        {
          "q": "너울과 풍파의 차이는 무엇인가요?",
          "a": "너울은 먼 폭풍에서 이동해 와 깨끗하고 정돈된 파도로 도착하는 장주기 에너지로, 좋은 서핑을 만듭니다. 풍파는 그 위에 국지적 바람이 일으키는 단주기 잔물결입니다. 너울 비중이 클수록 더 깨끗하고 서핑하기 좋은 파도를 의미합니다."
        },
        {
          "q": "서핑 데이터는 어디에서 오나요?",
          "a": "파고, 주기, 너울, 풍파, 방향, 해수면 온도는 Open-Meteo 해양 모델에서 오며 하루 동안 갱신됩니다. 해안선과 외해를 포괄하므로 내륙 지점에는 데이터가 표시되지 않습니다."
        }
      ]
    }
  },
  "vi": {
    "mountain": {
      "intro": {
        "lead": "Thời tiết núi thực chất là chuyện độ cao: một thung lũng có thể ôn hòa trong khi đỉnh núi đang có bão tuyết. Chế độ xem này đọc độ cao mực đóng băng (đường đẳng nhiệt 0 °C), một ranh giới tuyết được mô hình hóa, cùng nhiệt độ và gió ở từng dải độ cao phía trên vị trí — độ cao của mỗi dải lấy từ độ cao địa thế vị của mô hình, nên là mực thực chứ không phải một phỏng đoán gradient nhiệt cố định. Tất cả từ Open-Meteo, trên toàn cầu. Ba điều cần xem:",
        "groups": [
          {
            "label": "Mực đóng băng & ranh giới tuyết",
            "text": "Độ cao của mực 0 °C và độ cao mà mưa rơi chuyển thành tuyết — hai con số quyết định trên cao là mưa hay tuyết, và ranh giới tuyết hôm nay nằm ở đâu."
          },
          {
            "label": "Điều kiện theo độ cao",
            "text": "Nhiệt độ và gió ở từng dải từ chính độ cao của vị trí lên đến các mực núi cao, để bạn đọc được điều kiện ở đúng độ cao mình định đến."
          },
          {
            "label": "Dự báo tuyết rơi",
            "text": "Dự báo tuyết rơi và nhiệt độ 7 ngày để tuyết sắp tới và các đợt lạnh hiện rõ chỉ trong một cái nhìn."
          }
        ]
      },
      "faq": [
        {
          "q": "Mực đóng băng là gì và tại sao quan trọng?",
          "a": "Mực đóng băng là độ cao của đường đẳng nhiệt 0 °C. Bên trên nó, nhiệt độ dưới điểm đóng băng và mưa rơi là tuyết; bên dưới là mưa. Trên núi, nó quyết định ranh giới tuyết, điều kiện tuyết lở và một lối mòn có đóng băng hay không — nên thường là con số hữu ích nhất."
        },
        {
          "q": "Nhiệt độ ở độ cao được xác định thế nào?",
          "a": "Nó đến từ các trường mực áp suất của mô hình thời tiết, và độ cao chính xác của mỗi dải là độ cao địa thế vị của mô hình cho mực áp suất đó — độ cao thực của mực đó hôm nay, không phải một giả định gradient nhiệt cố định. Đó là lý do độ cao các dải xê dịch chút ít mỗi ngày."
        },
        {
          "q": "Đây có phải dự báo cho một đỉnh núi cụ thể không?",
          "a": "Đây là mặt cắt độ cao phía trên vị trí: điều kiện ở chính độ cao của nơi đó cộng với từng dải cao hơn. Với một đỉnh cụ thể, hãy đọc dải gần nhất với độ cao đỉnh của nó. Mọi thứ là hướng dẫn từ mô hình Open-Meteo, cập nhật trong ngày."
        }
      ]
    },
    "nowcast": {
      "intro": {
        "lead": "Dự báo mưa cực ngắn trả lời một câu hỏi rất thực tế: một hai giờ tới tôi có cần ô không? Chế độ xem này đọc chuỗi giáng thủy 15 phút của Open-Meteo để cho biết hiện có mưa không, mưa dự kiến bắt đầu hoặc ngừng khi nào, mưa to đến đâu, và xác suất mưa theo giờ sau đó. Trên toàn cầu, và lùi về dự báo theo giờ ở nơi dữ liệu chi tiết không được công bố. Ba điều cần xem:",
        "groups": [
          {
            "label": "Hiện có mưa không?",
            "text": "Một trạng thái rõ ràng cho thời điểm này, kèm cường độ hiện tại — nhỏ, vừa hay to — và cường độ giáng thủy tính bằng mm/h."
          },
          {
            "label": "Thời điểm bắt đầu & ngừng",
            "text": "Dòng thời gian 15 phút cho thấy khi nào dự kiến mưa tới bắt đầu và khi nào sẽ giảm bớt, với các dấu trên cột để thời điểm hiện rõ trong một cái nhìn."
          },
          {
            "label": "Xác suất mưa theo giờ",
            "text": "Một dự báo xác suất mưa theo từng giờ mở rộng bức tranh xa hơn vào trong ngày khi cửa sổ dự báo cực ngắn 2 giờ kết thúc."
          }
        ]
      },
      "faq": [
        {
          "q": "Giờ tới có mưa không?",
          "a": "Đó chính là mục đích của dự báo cực ngắn. Ô trạng thái cho biết hiện có mưa không, và nếu khô ráo, dòng thời gian ước tính còn bao nhiêu phút nữa mưa dự kiến bắt đầu. Ngoài hai giờ, hãy dùng các cột xác suất mưa theo giờ."
        },
        {
          "q": "Thời điểm chính xác đến mức nào?",
          "a": "Thời điểm ngắn hạn thường sai lệch trong khoảng 10–20 phút nhưng có thể xê dịch, nhất là với mưa rào đối lưu và dông hình thành và tan nhanh. Hãy coi thời điểm bắt đầu và ngừng là ước tính tốt nhất và kiểm tra lại khi thời điểm đến gần."
        },
        {
          "q": "Vì sao đôi khi hiển thị chế độ xem theo giờ thay vì bước 15 phút?",
          "a": "Chuỗi giáng thủy 15 phút không được công bố cho mọi mô hình hoặc khu vực. Ở nơi thiếu, chế độ xem hạ xuống nhẹ nhàng thành dự báo giáng thủy theo giờ để bạn vẫn có một dự báo cực ngắn dùng được."
        }
      ]
    },
    "soaring": {
      "intro": {
        "lead": "Bay lượn cốt ở không khí bốc lên. Chế độ xem này đọc độ cao lớp biên đối lưu — dòng thăng có thể đưa một tàu lượn hoặc dù lượn lên cao đến đâu trước khi lực nâng tắt — cùng với mức bất ổn định của không khí (CAPE và chỉ số nâng), chân mây tích giới hạn dải hữu dụng, và gió ở các mực bạn thực sự bay. Mọi thứ được tính trực tiếp từ Open-Meteo, trên toàn cầu. Ba điều cần xem:",
        "groups": [
          {
            "label": "Đỉnh & cường độ dòng thăng",
            "text": "Độ cao lớp biên là trần mà dòng thăng vươn tới; kết hợp với bất ổn định, nó cho một đánh giá nhanh từ yếu đến mạnh về việc lực nâng hôm nay cao và mạnh ra sao."
          },
          {
            "label": "Khoảng thời gian tốt nhất",
            "text": "Dòng thăng hình thành khi mặt đất ấm lên và tắt dần về chiều tối — trang này chọn ra khoảng thời gian liên tục tốt nhất trong ngày và độ cao đỉnh của nó để bạn lên kế hoạch cất cánh."
          },
          {
            "label": "Gió trên cao",
            "text": "Gió ở mặt đất và ở các mực 925 và 850 hPa, để bạn đánh giá độ trôi dạt và ngày hôm nay có bay được hay bị gió thổi mạnh trên cao."
          }
        ]
      },
      "faq": [
        {
          "q": "Điều gì tạo nên một ngày bay lượn tốt?",
          "a": "Một lớp biên đối lưu dày (đỉnh dòng thăng cao) kết hợp với đủ bất ổn định để dòng thăng nổi lên, gió vừa phải để chúng không bị xé toạc, và chân mây đủ cao để cho một dải làm việc hữu ích. Chế độ xem này thể hiện cả bốn yếu tố để bạn đánh giá ngày trong một cái nhìn."
        },
        {
          "q": "Độ cao lớp biên là gì và tại sao quan trọng?",
          "a": "Đó là bề dày lớp không khí đang bị các dòng thăng khuấy động — trên thực tế là trần mà một dòng thăng có thể đưa bạn lên trước khi lực nâng tắt. Lớp biên cao hơn nghĩa là lên cao hơn và lượn được nhiều hơn giữa các dòng thăng, đó là lý do nó là con số hàng đầu của bay lượn."
        },
        {
          "q": "Dữ liệu bay lượn đến từ đâu?",
          "a": "Độ cao lớp biên, CAPE, chỉ số nâng và gió trên cao được tính từ các mô hình thời tiết số qua Open-Meteo, trên toàn cầu. Đây là hướng dẫn từ mô hình cập nhật trong ngày — luôn đối chiếu dự báo hàng không và tại điểm bay chính thức trước khi bay."
        }
      ]
    },
    "heatstress": {
      "intro": {
        "lead": "Cái nóng nguy hiểm không phải vì con số trên nhiệt kế mà vì tác động của nó lên cơ thể — và điều đó phụ thuộc vào độ ẩm. Chế độ xem này đọc nhiệt độ cảm nhận (apparent) và nhiệt độ bầu ướt, con số quyết định việc đổ mồ hôi còn làm mát bạn tốt đến đâu, rồi hợp nhất chúng thành một mức căng thẳng nhiệt gần WBGT từ không có đến cực đoan. Tất cả từ Open-Meteo, trên toàn cầu. Ba điều cần xem:",
        "groups": [
          {
            "label": "Cảm nhận so với bầu ướt",
            "text": "Nhiệt độ cảm nhận gộp cả độ ẩm, gió và nắng; nhiệt độ bầu ướt là giới hạn sinh lý cứng — điểm mà sau đó việc đổ mồ hôi không còn làm mát cơ thể. Cùng nhau, chúng cho biết cái nóng thực sự cảm thấy thế nào và rủi ro ra sao."
          },
          {
            "label": "Mức theo từng giờ",
            "text": "Một mức căng thẳng nhiệt được tô màu cho mỗi giờ trong ngày, để bạn thấy khi nào nó vượt từ trung bình sang cao hoặc cực đoan và bố trí hoạt động quanh các khung giờ mát hơn."
          },
          {
            "label": "Dự báo & lời khuyên",
            "text": "Dự báo 5 ngày về căng thẳng nhiệt đỉnh hằng ngày cùng lời khuyên sức khỏe điều chỉnh theo từng mức — uống nước, tìm bóng râm và khi nào nên ở trong nhà."
          }
        ]
      },
      "faq": [
        {
          "q": "Nhiệt độ cảm nhận và nhiệt độ bầu ướt khác nhau thế nào?",
          "a": "Nhiệt độ cảm nhận (apparent) là mức nóng cảm thấy khi đã gộp độ ẩm, gió và nắng — một con số tiện nghi. Nhiệt độ bầu ướt là một giới hạn vật lý: mức mát nhất cơ thể có thể đạt được bằng cách đổ mồ hôi trong độ ẩm hiện tại. Độ ẩm cao đẩy bầu ướt lên và làm tê liệt sự làm mát bằng mồ hôi, đó là lý do chính nó, chứ không phải nhiệt độ không khí, chi phối mối nguy nóng thực sự."
        },
        {
          "q": "Mức căng thẳng nhiệt có ý nghĩa gì?",
          "a": "Đó là một thang gần WBGT từ không có qua trung bình, cao và rất cao đến cực đoan, chủ yếu suy ra từ nhiệt độ bầu ướt (hoặc nhiệt độ cảm nhận khi không có bầu ướt). Mức càng cao thì cơ thể càng thải nhiệt kém hiệu quả, nên gắng sức trở nên rủi ro sớm hơn — mỗi mức đi kèm lời khuyên sức khỏe tương ứng."
        },
        {
          "q": "Dữ liệu căng thẳng nhiệt đến từ đâu?",
          "a": "Nhiệt độ cảm nhận và bầu ướt, độ ẩm và UV được tính từ các mô hình thời tiết số qua Open-Meteo, trên toàn cầu, và mức căng thẳng nhiệt được suy ra từ chúng. Mọi thứ là hướng dẫn từ mô hình cập nhật trong ngày, không thay thế cho các cảnh báo nắng nóng chính thức."
        }
      ]
    },
    "farming": {
      "intro": {
        "lead": "Thời tiết nông nghiệp là về vùng rễ, chứ không chỉ bầu trời: đất ấm và ẩm đến đâu, và mưa có theo kịp lượng nước cây trồng thoát hơi hay không. Chế độ xem này đọc nhiệt độ và độ ẩm đất ở nhiều độ sâu, bốc thoát hơi tham chiếu (ET0, nhu cầu nước của cây trồng) và giáng thủy, rồi tính ra cân bằng nước 7 ngày — tất cả từ Open-Meteo, trên toàn cầu. Ba điều cần xem:",
        "groups": [
          {
            "label": "Mặt cắt đất",
            "text": "Nhiệt độ và độ ẩm đất từ bề mặt xuống 81 cm, để bạn thấy luống gieo có đủ ấm để gieo hay không và vùng rễ được nạp nước tốt ra sao."
          },
          {
            "label": "Cân bằng nước",
            "text": "ET0 tham chiếu so với lượng mưa trong 7 ngày tới — cân bằng mưa-trừ-nhu-cầu quyết định đất có đang khô đi và cần tưới hay không, hay đồng ruộng vẫn giữ ẩm."
          },
          {
            "label": "Phun thuốc & sương giá",
            "text": "Một khoảng thời gian phun thuốc và làm đồng ước lệ từ gió và mưa, cùng theo dõi sương giá cho những đêm tới, để trôi thuốc, rửa trôi và thiệt hại do lạnh hiện rõ trong một cái nhìn."
          }
        ]
      },
      "faq": [
        {
          "q": "Nhiệt độ và độ ẩm đất theo độ sâu cho tôi biết điều gì?",
          "a": "Các lớp bề mặt phản ứng nhanh với nắng và mưa, trong khi các lớp sâu hơn (xuống 81 cm) thay đổi chậm và cho thấy lượng nước dự trữ thực trong vùng rễ. Nhiệt độ đất ở độ sâu gieo hạt quyết định hạt có nảy mầm hay không; độ ẩm sâu cho biết cây có bao nhiêu dự trữ đệm trước khi cảm nhận hạn hán."
        },
        {
          "q": "Cân bằng nước được tính thế nào?",
          "a": "Đó là tổng giáng thủy trừ bốc thoát hơi tham chiếu (ET0 FAO) cộng dồn trong dự báo 7 ngày. ET0 là nhu cầu nước của cây trồng từ mô hình thời tiết; khi mưa không đủ, cân bằng âm và đất khô, khi mưa vượt quá, cân bằng dương và đồng ruộng được nạp lại nước."
        },
        {
          "q": "Cái này có thay thế việc tự kiểm tra đồng ruộng của tôi không?",
          "a": "Không. Đây là hướng dẫn từ mô hình Open-Meteo — đất, ET0 và mưa cho ô lưới của vị trí, cập nhật trong ngày. Loại đất, độ dốc, thoát nước tại chỗ và giai đoạn sinh trưởng của cây thay đổi bức tranh thực, nên hãy dùng nó để lên kế hoạch và luôn xác nhận tại thực địa."
        }
      ]
    },
    "surf": {
      "intro": {
        "lead": "Dự báo lướt sóng đọc mô hình biển cho một đường bờ và tách ra những phần của biển có ý nghĩa với người lướt sóng: sóng lừng chu kỳ dài sạch tạo nên các con sóng lướt được, sóng gió lăn tăn tại chỗ nằm trên đó, và nhiệt độ nước quyết định bộ đồ lặn của bạn. Mọi con số đều trực tiếp từ mô hình biển của Open-Meteo, trên toàn cầu dọc các bờ biển. Ba điều cần xem:",
        "groups": [
          {
            "label": "Sóng & chất lượng",
            "text": "Độ cao đáng kể và chu kỳ sóng cùng một đánh giá chất lượng sóng lướt ước lệ — sóng lừng chu kỳ dài, độ cao vừa phải được điểm cao nhất, mặt nước lặng hoặc sóng gió ngắn được điểm thấp."
          },
          {
            "label": "Sóng lừng so với sóng gió",
            "text": "Độ cao và chu kỳ của sóng lừng nền được tách khỏi sóng do gió tại chỗ, để bạn phân biệt sóng lướt sạch với sóng lăn tăn bị gió thổi lộn xộn trong một cái nhìn."
          },
          {
            "label": "Hướng & nhiệt độ",
            "text": "Hướng sóng trên la bàn và nhiệt độ mặt biển, cùng dự báo sóng 5 ngày để sóng lừng sắp tới hiện rõ trước."
          }
        ]
      },
      "faq": [
        {
          "q": "Điều gì tạo nên một bản dự báo lướt sóng tốt?",
          "a": "Hãy tìm độ cao sóng khá kết hợp với chu kỳ dài. Sóng lừng 1,5 m ở 14 giây là sóng lướt sạch, mạnh; cùng độ cao đó ở 5 giây là sóng gió ngắn, lộn xộn. Phân tách sóng lừng so với sóng gió cho thấy bao nhiêu phần của biển là sóng lừng nền có tổ chức."
        },
        {
          "q": "Sóng lừng và sóng gió khác nhau thế nào?",
          "a": "Sóng lừng là năng lượng chu kỳ dài đã đi từ những cơn bão xa và đến dưới dạng sóng sạch, có trật tự — sóng lướt tốt. Sóng gió là sóng lăn tăn chu kỳ ngắn do gió tại chỗ dựng lên trên đó. Tỷ lệ sóng lừng càng cao thì sóng càng sạch, càng lướt được."
        },
        {
          "q": "Dữ liệu lướt sóng đến từ đâu?",
          "a": "Độ cao sóng, chu kỳ, sóng lừng, sóng gió, hướng và nhiệt độ mặt biển đến từ mô hình biển Open-Meteo, cập nhật trong ngày. Nó bao phủ các đường bờ biển và đại dương khơi, nên các điểm trong đất liền không hiển thị dữ liệu."
        }
      ]
    }
  }
};
