// Per-language localisation of the app-view intros + FAQs. English and German are the
// source/primary copy and live inline in view-seo.ts; every OTHER language lives here as
// one contiguous per-language block so a new language is a single, self-contained edit.
// All copy is native, professionally-worded prose (NOT raw machine translation), kept
// consistent with the established terminology in pro-faq.ts. Any (lang, view) not present
// falls back to English via the accessors in view-seo.ts.
import type { ViewIntroContent, ViewFaqItem } from "./view-seo";

export const VIEW_INTRO_L10N: Record<string, Record<string, ViewIntroContent>> = {
  fr: {
    aviation: {
      lead: "La vue météo aviation condense la prévision pour un aérodrome ou n'importe quelle coordonnée en signaux qu'un pilote consulte avant un vol : la catégorie de vol, ce qui la détermine et le vent dans lequel vous vous poserez réellement. Chaque valeur est calculée en direct à partir du dernier cycle de modèle via Open-Meteo et regroupée en trois thèmes :",
      groups: [
        { label: "Catégorie de vol", text: "VFR, MVFR, IFR ou LIFR d'après le plafond nuageux estimé et la visibilité — le tableau affiche toujours la plus contraignante des deux." },
        { label: "Plafond et visibilité", text: "Hauteur de la base des nuages et visibilité horizontale, les deux paramètres qui décident si un vol reste à vue ou passe aux instruments." },
        { label: "Vent et pression", text: "Vent de surface et rafales avec un contexte de vent traversier pour la piste, ainsi que la pression QNH pour le calage altimétrique." },
      ],
    },
    climate: {
      lead: "La vue climat présente les moyennes de longue durée d'un lieu — à quoi ressemble un mois typique, et pas seulement les prochains jours. C'est la toile de fond qui indique si aujourd'hui est anormalement chaud, humide ou calme, construite à partir de décennies de données de réanalyse. Trois thèmes :",
      groups: [
        { label: "Normales de température", text: "Températures maximales et minimales moyennes mois par mois sur l'année, pour saisir d'un coup d'œil la forme saisonnière d'un lieu." },
        { label: "Précipitations et mois humides", text: "Précipitations typiques par mois et les mois les plus secs et les plus humides — essentiel pour planifier voyages et travaux en extérieur." },
        { label: "Meilleurs mois", text: "Les mois les plus chauds, les plus froids et les plus pluvieux mis en avant directement, pour que les extrêmes de l'année sautent aux yeux sans lire un graphique." },
      ],
    },
    history: {
      lead: "La vue historique revient sur les dernières semaines de météo d'un lieu — les maximales, minimales et précipitations quotidiennes réellement observées, avec les journées les plus chaudes, les plus froides et les plus humides mises en avant. C'est le contexte qui indique si la période écoulée a été inhabituelle et sur quoi s'appuie la prévision. Trois thèmes :",
      groups: [
        { label: "Maximales et minimales", text: "La série récente des températures maximales et minimales quotidiennes pour votre position exacte — les dernières semaines d'un coup d'œil." },
        { label: "Précipitations", text: "La quantité de pluie réellement tombée sur la période, pour juger d'une phase humide ou sèche." },
        { label: "Journées marquantes", text: "Les journées les plus chaudes, les plus froides et les plus humides de la période mises en avant directement, sans fouiller un graphique." },
      ],
    },
    hourly: {
      lead: "La vue horaire détaille les 48 prochaines heures, heure par heure — la résolution nécessaire pour caler un trajet, une course ou un travail en extérieur autour de la pluie et du vent. Une bande compacte ouvre la marche pour un survol rapide ; un tableau complet et exportable suit, avec tous les champs. Trois thèmes :",
      groups: [
        { label: "Température par heure", text: "Température réelle et ressentie pour chacune des 48 prochaines heures, pour voir exactement quand il se réchauffe ou se rafraîchit." },
        { label: "Moment de la pluie", text: "Probabilité et quantité de pluie heure par heure — la différence entre se faire surprendre et attendre dix minutes." },
        { label: "Vent et export", text: "Vitesse du vent, rafales et direction par heure, ainsi qu'un export CSV du tableau complet pour vos propres analyses." },
      ],
    },
    longrange: {
      lead: "La vue long terme prolonge les perspectives à 35 jours pour votre lieu à l'aide d'un ensemble — de nombreux cycles de modèle à la fois — et, surtout, indique son degré de confiance. Un cône de confiance qui s'élargit montre clairement que l'échéance lointaine est un signal, pas une promesse, pour planifier sans trop se fier aux dernières semaines. Trois thèmes :",
      groups: [
        { label: "Tendance à 35 jours", text: "Tendance de température d'ensemble jusqu'à 35 jours, pour saisir la forme des semaines à venir plutôt qu'une seule courbe déterministe." },
        { label: "Perspectives de précipitations", text: "La tendance humide/sèche sur la période, pour repérer tôt les épisodes pluvieux ou calmes prolongés." },
        { label: "Confiance", text: "Un cône qui s'élargit avec l'échéance, montrant honnêtement où les perspectives sont solides et où elles ne sont qu'une tendance." },
      ],
    },
    map: {
      lead: "La carte météo place le radar de précipitations animé ainsi que des couches de vent, de température et de nuages sur un fond de carte mondial interactif que vous pouvez déplacer et zoomer. Le style de fond et la couche météo sont indépendants, et chaque vue est un lien partageable — envoyez à quelqu'un exactement la carte que vous regardez. Trois thèmes :",
      groups: [
        { label: "Couches", text: "Radar de précipitations animé ainsi que des couches de vent, de température et de nuages, à activer sur n'importe quelle région pour voir la structure, et pas seulement un point." },
        { label: "Villes", text: "Des repères de villes avec conditions en direct, si bien que la carte fait aussi office de coup d'œil multi-villes." },
        { label: "Vues partageables", text: "Le style, la couche et les villes mises en évidence sont encodés dans l'URL, de sorte que tout état de la carte peut être mis en favori ou partagé." },
      ],
    },
    outlook: {
      lead: "La vue perspectives présente les 16 prochains jours d'un pays entier d'un coup d'œil — une carte thermique des maximales, minimales, conditions et probabilité de pluie quotidiennes, avec une URL partageable pour chaque pays et chaque jour. C'est la vue pour décider quand et où un voyage fonctionne, et pas seulement ce que réserve aujourd'hui. Trois thèmes :",
      groups: [
        { label: "Carte thermique à 16 jours", text: "La quinzaine à venir présentée en carte thermique colorée, pour que les épisodes chauds et froids à travers le pays ressortent immédiatement." },
        { label: "Détail quotidien", text: "Maximales, minimales, conditions et probabilité de pluie pour chaque jour, sans perdre la vue d'ensemble." },
        { label: "Liens partageables", text: "Chaque pays et chaque jour possède sa propre URL (par exemple /outlook/<pays>/tomorrow), de sorte qu'une perspective précise peut être mise en favori ou envoyée." },
      ],
    },
    severe: {
      lead: "La vue phénomènes violents réunit les avertissements officiels des services météorologiques nationaux et une lecture du risque fondée sur les modèles pour votre lieu, de sorte qu'un seul coup d'œil indique si les heures à venir demandent de l'attention. Elle ouvre sur les alertes actives, puis le risque sous-jacent d'orage, de vent et de chaleur. Trois thèmes :",
      groups: [
        { label: "Alertes officielles", text: "Avertissements actifs issus des services nationaux (DWD, NWS, JMA et MeteoAlarm à travers l'Europe), avec leur gravité et la fenêtre temporelle qu'ils couvrent." },
        { label: "Risque d'orage et de vent", text: "Une lecture, fondée sur les modèles, de l'énergie orageuse et du potentiel de vents dommageables, pour voir le risque grandir avant l'émission d'un avertissement." },
        { label: "Chaleur et plus", text: "Le stress thermique et d'autres signaux de danger qui complètent les alertes officielles pour une image plus complète." },
      ],
    },
    travel: {
      lead: "La vue voyage répond à une autre question qu'une prévision classique : non pas quel temps il fait ici, mais où il fait bon en ce moment. Elle classe villes, plages et stations de ski selon les conditions en direct et vous laisse comparer des candidats, de sorte que la destination vient à vous. Trois thèmes :",
      groups: [
        { label: "Le meilleur en ce moment", text: "Sélections rapides « meilleur temps aujourd'hui » en direct, parmi villes, plages et stations de ski, pour qu'une destination ensoleillée ressorte instantanément." },
        { label: "Comparer", text: "Placez des destinations candidates côte à côte sur les critères qui comptent pour un voyage — chaleur, ensoleillement et pluie." },
        { label: "À proximité et exploration", text: "Découvrez des lieux proches d'un point d'intérêt, classés selon l'agrément du temps pour les activités de plein air." },
      ],
    },
    copilot: {
      lead: "Le copilote météo vous permet de poser des questions sur la prévision en langage courant — « ai-je besoin d'un parapluie cet après-midi ? », « quel est le meilleur jour cette semaine pour peindre la clôture ? » — et répond à partir de données de modèle en direct au lieu de vous faire lire un graphique. À côté des réponses, il propose des recommandations pratiques pour votre journée. Trois thèmes :",
      groups: [
        { label: "Demandez tout", text: "Des questions en langage courant sur la température, la pluie, le vent ou le meilleur moment pour une activité, auxquelles il répond directement." },
        { label: "Réponses fondées", text: "Les réponses reposent sur les mêmes données de modèles météo en direct que le reste de l'application, et non sur des suppositions." },
        { label: "Recommandations", text: "Des suggestions pratiques pour la journée — quand sortir, quoi emporter — déduites de la prévision actuelle." },
      ],
    },
  },
  es: {
    aviation: {
      lead: "La vista de meteorología aeronáutica resume el pronóstico para un aeródromo o cualquier coordenada en las señales que un piloto consulta antes de volar: la categoría de vuelo, qué la determina y el viento con el que realmente aterrizará. Cada valor se calcula en directo a partir de la última pasada del modelo vía Open-Meteo y se agrupa en tres temas:",
      groups: [
        { label: "Categoría de vuelo", text: "VFR, MVFR, IFR o LIFR según el techo de nubes estimado y la visibilidad; el panel muestra siempre la más limitante de las dos." },
        { label: "Techo y visibilidad", text: "Altura de la base de las nubes y visibilidad horizontal, los dos parámetros que deciden si un vuelo sigue siendo visual o pasa a instrumentos." },
        { label: "Viento y presión", text: "Viento en superficie y rachas con un contexto de viento cruzado para la pista, además de la presión QNH para el reglaje altimétrico." },
      ],
    },
    climate: {
      lead: "La vista de clima muestra los promedios de largo plazo de un lugar: cómo es un mes típico, y no solo los próximos días. Es el telón de fondo que indica si hoy es inusualmente cálido, húmedo o tranquilo, y se construye a partir de décadas de datos de reanálisis. Tres temas:",
      groups: [
        { label: "Normales de temperatura", text: "Temperaturas máximas y mínimas medias mes a mes a lo largo del año, para captar de un vistazo la forma estacional de un lugar." },
        { label: "Lluvia y meses húmedos", text: "Precipitación típica por mes y qué meses son los más secos y los más húmedos: clave para planificar viajes y trabajos al aire libre." },
        { label: "Mejores meses", text: "Los meses más cálidos, más fríos y más lluviosos destacados directamente, para que los extremos del año salten a la vista sin leer un gráfico." },
      ],
    },
    history: {
      lead: "La vista de historial repasa las últimas semanas de tiempo de un lugar: las máximas, mínimas y precipitaciones diarias que realmente ocurrieron, con los días más cálidos, más fríos y más húmedos destacados. Es el contexto que indica si el período reciente fue inusual y sobre qué se apoya el pronóstico. Tres temas:",
      groups: [
        { label: "Máximas y mínimas", text: "La serie reciente de temperaturas máximas y mínimas diarias para tu ubicación exacta: las últimas semanas de un vistazo." },
        { label: "Precipitación", text: "Cuánta lluvia cayó realmente en el período, para juzgar si ha sido una fase húmeda o seca." },
        { label: "Días destacados", text: "Los días más cálidos, más fríos y más húmedos del período destacados directamente, sin rebuscar en un gráfico." },
      ],
    },
    hourly: {
      lead: "La vista por horas desglosa las próximas 48 horas, hora a hora: la resolución que necesitas para encajar un trayecto, una carrera o un trabajo al aire libre en torno a la lluvia y el viento. Una franja compacta abre paso para una ojeada rápida; una tabla completa y exportable sigue, con todos los campos. Tres temas:",
      groups: [
        { label: "Temperatura por hora", text: "Temperatura real y sensación térmica para cada una de las próximas 48 horas, para ver exactamente cuándo sube o baja." },
        { label: "Momento de la lluvia", text: "Probabilidad y cantidad de lluvia hora a hora: la diferencia entre que te pille fuera y esperar diez minutos." },
        { label: "Viento y exportación", text: "Velocidad del viento, rachas y dirección por hora, además de una exportación CSV de la tabla completa para tus propios análisis." },
      ],
    },
    longrange: {
      lead: "La vista de largo plazo extiende las perspectivas a 35 días para tu lugar mediante un conjunto (ensemble) —muchas pasadas de modelo a la vez— y, sobre todo, muestra su grado de confianza. Un cono de confianza que se ensancha deja claro que el plazo lejano es una señal, no una promesa, para planificar sin fiarte en exceso de las últimas semanas. Tres temas:",
      groups: [
        { label: "Tendencia a 35 días", text: "Tendencia de temperatura del conjunto hasta 35 días, para captar la forma de las semanas venideras en lugar de una única curva determinista." },
        { label: "Perspectiva de precipitación", text: "La tendencia húmeda/seca a lo largo del período, para detectar pronto episodios lluviosos o estables prolongados." },
        { label: "Confianza", text: "Un cono que se ensancha con el plazo, mostrando con honestidad dónde la perspectiva es firme y dónde es solo una tendencia." },
      ],
    },
    map: {
      lead: "El mapa meteorológico coloca el radar de precipitación animado junto con capas de viento, temperatura y nubes sobre un mapa base mundial e interactivo que puedes desplazar y ampliar. El estilo del mapa base y la capa meteorológica son independientes, y cada vista es un enlace que se puede compartir: envía a alguien exactamente el mapa que estás viendo. Tres temas:",
      groups: [
        { label: "Capas", text: "Radar de precipitación animado junto con capas de viento, temperatura y nubes que puedes activar sobre cualquier región para ver el patrón, no solo un punto." },
        { label: "Ciudades", text: "Marcadores de ciudades con condiciones en directo, de modo que el mapa sirve también como una ojeada a varias ciudades." },
        { label: "Vistas compartibles", text: "El estilo, la capa y las ciudades resaltadas se codifican en la URL, de modo que cualquier estado del mapa se puede guardar o compartir." },
      ],
    },
    outlook: {
      lead: "La vista de perspectivas muestra los próximos 16 días de un país entero de un vistazo: un mapa de calor de máximas, mínimas, condiciones y probabilidad de lluvia diarias, con una URL compartible para cada país y día. Es la vista para decidir cuándo y dónde funciona un viaje, y no solo lo que depara hoy. Tres temas:",
      groups: [
        { label: "Mapa de calor a 16 días", text: "La quincena venidera dispuesta como un mapa de calor de color, para que los episodios cálidos y fríos de todo el país resalten de inmediato." },
        { label: "Detalle diario", text: "Máximas, mínimas, condiciones y probabilidad de lluvia para cada día, sin perder la visión de conjunto." },
        { label: "Enlaces compartibles", text: "Cada país y día tiene su propia URL (por ejemplo, /outlook/<país>/tomorrow), de modo que una perspectiva concreta se puede guardar o enviar." },
      ],
    },
    severe: {
      lead: "La vista de fenómenos severos reúne los avisos oficiales de los servicios meteorológicos nacionales y una lectura del riesgo basada en modelos para tu lugar, de modo que un solo vistazo indica si las próximas horas requieren atención. Encabeza con las alertas activas y luego el riesgo subyacente de tormenta, viento y calor. Tres temas:",
      groups: [
        { label: "Alertas oficiales", text: "Avisos activos procedentes de los servicios nacionales (DWD, NWS, JMA y MeteoAlarm en toda Europa), con su gravedad y la ventana temporal que cubren." },
        { label: "Riesgo de tormenta y viento", text: "Una lectura, basada en modelos, de la energía tormentosa y el potencial de vientos dañinos, para ver crecer el riesgo antes de que se emita un aviso." },
        { label: "Calor y más", text: "El estrés por calor y otras señales de peligro que complementan las alertas oficiales para una imagen más completa." },
      ],
    },
    travel: {
      lead: "La vista de viajes responde a una pregunta distinta de la de un pronóstico normal: no qué tiempo hace aquí, sino dónde hace bueno ahora mismo. Clasifica ciudades, playas y estaciones de esquí según las condiciones en directo y te deja comparar candidatos, de modo que el destino viene a ti. Tres temas:",
      groups: [
        { label: "Lo mejor ahora mismo", text: "Selecciones rápidas de «mejor tiempo hoy» en directo, entre ciudades, playas y estaciones de esquí, para que un destino soleado aparezca al instante." },
        { label: "Comparar", text: "Coloca destinos candidatos uno al lado del otro según lo que importa para un viaje: calor, sol y lluvia." },
        { label: "Cerca y explorar", text: "Descubre lugares próximos a un punto de interés, clasificados según lo agradable que sea el tiempo para estar al aire libre." },
      ],
    },
    copilot: {
      lead: "El copiloto meteorológico te permite preguntar sobre el pronóstico en lenguaje natural —«¿necesito paraguas esta tarde?», «¿el mejor día esta semana para pintar la valla?»— y responde a partir de datos de modelo en directo en lugar de hacerte leer un gráfico. Junto a las respuestas, ofrece recomendaciones prácticas para tu día. Tres temas:",
      groups: [
        { label: "Pregunta lo que sea", text: "Preguntas en lenguaje natural sobre temperatura, lluvia, viento o el mejor momento para una actividad, respondidas directamente." },
        { label: "Respuestas fundamentadas", text: "Las respuestas se basan en los mismos datos de modelos meteorológicos en directo que el resto de la aplicación, no en conjeturas." },
        { label: "Recomendaciones", text: "Sugerencias prácticas para el día —cuándo salir, qué llevar— derivadas del pronóstico actual." },
      ],
    },
  },
};

export const VIEW_FAQ_L10N: Record<string, Record<string, ViewFaqItem[]>> = {
  fr: {
    aviation: [
      { q: "Que signifient les catégories de vol VFR, MVFR, IFR et LIFR ?", a: "Elles classent les conditions de vol d'après le plafond nuageux estimé et la visibilité : VFR est dégagé, MVFR marginal, IFR exige les instruments et LIFR est le plus restrictif. Le tableau affiche toujours la plus contraignante des deux." },
      { q: "Comment le plafond et la visibilité sont-ils estimés ?", a: "Ils proviennent des sorties de modèles météo numériques via Open-Meteo — hauteur de la base des nuages et visibilité horizontale pour votre position exacte. Ce sont des estimations de modèle destinées à la planification, pas un METAR observé à l'aérodrome." },
      { q: "Cela remplace-t-il un briefing météo aéronautique officiel ?", a: "Non. C'est une aide à la planification calculée à partir de modèles de prévision. Obtenez toujours le briefing officiel METAR, TAF et NOTAM auprès de votre autorité aéronautique avant le vol." },
      { q: "D'où proviennent les données et à quelle fréquence sont-elles mises à jour ?", a: "Elles sont calculées à partir de données de modèles météo numériques via Open-Meteo et se mettent à jour automatiquement, reflétant le dernier cycle de modèle disponible pour le lieu choisi." },
    ],
    climate: [
      { q: "Que sont les normales climatiques ?", a: "Les normales climatiques sont des moyennes de longue durée — généralement sur une trentaine d'années — de la température, des précipitations et d'autres variables pour un lieu. Elles décrivent les conditions habituelles de chaque mois, par opposition à une prévision précise." },
      { q: "En quoi est-ce différent de la prévision ?", a: "La prévision annonce le temps réel des prochains jours ; la vue climat montre les conditions typiques et moyennées de chaque mois. Utilisez la vue climat pour planifier des mois à l'avance et la prévision pour les jours à venir." },
      { q: "D'où proviennent les données climatiques ?", a: "Elles sont dérivées des données de réanalyse (ERA5) via Open-Meteo, qui combinent des décennies d'observations et de sorties de modèles en un enregistrement de longue durée cohérent pour n'importe quelle coordonnée." },
    ],
    history: [
      { q: "Jusqu'où remonte l'historique météo ?", a: "Cette vue se concentre sur les dernières semaines de météo quotidienne pour votre lieu, en mettant en avant les journées les plus chaudes, les plus froides et les plus humides de cette période, afin de voir comment la période récente s'est déroulée." },
      { q: "S'agit-il de données mesurées ou modélisées ?", a: "Les valeurs proviennent de la réanalyse — un mélange d'observations et d'un modèle météo qui produit un enregistrement cohérent pour n'importe quelle coordonnée, même là où aucune station n'existait. C'est la meilleure estimation disponible de ce qui s'est réellement passé." },
      { q: "D'où proviennent les données ?", a: "Les valeurs historiques sont fournies via l'archive de réanalyse d'Open-Meteo pour votre position exacte." },
    ],
    hourly: [
      { q: "Combien d'heures la prévision horaire couvre-t-elle ?", a: "Elle couvre les 48 prochaines heures par pas d'une heure, avec la température, le ressenti, la probabilité et la quantité de pluie, le vent, les rafales et la direction pour chaque heure." },
      { q: "Puis-je exporter les données horaires ?", a: "Oui. Le tableau horaire complet propose un export CSV pour ouvrir les valeurs dans un tableur ou les intégrer à vos propres analyses." },
      { q: "À quelle fréquence est-ce mis à jour ?", a: "La vue se met à jour automatiquement à partir du dernier cycle de modèle météo numérique via Open-Meteo pour votre position exacte." },
    ],
    longrange: [
      { q: "Quelle est la fiabilité d'une prévision à 35 jours ?", a: "Les premiers jours sont les plus fiables ; la précision diminue avec l'échéance. C'est pourquoi la vue montre un ensemble avec un cône de confiance qui s'élargit vers le 35e jour — traitez l'échéance lointaine comme une tendance, pas comme une prévision précise." },
      { q: "Que signifie le cône de confiance ?", a: "Il visualise l'incertitude de la prévision : une bande étroite signifie que les membres de l'ensemble s'accordent largement, une bande large qu'ils divergent. La bande s'élargit naturellement à mesure que l'échéance s'éloigne." },
      { q: "D'où proviennent les données ?", a: "La tendance d'ensemble est calculée à partir de données de modèles météo numériques via Open-Meteo et se met à jour automatiquement pour votre position exacte." },
    ],
    map: [
      { q: "Quelles couches la carte météo peut-elle afficher ?", a: "Elle superpose un radar de précipitations animé ainsi que des couches de vent, de température et de nuages sur un fond de carte mondial interactif, avec des repères de villes pour les conditions en direct. Le style de fond et la couche météo sont des axes indépendants que vous pouvez combiner librement." },
      { q: "Puis-je partager une vue précise de la carte ?", a: "Oui. Le style, la couche et les villes mises en évidence sont enregistrés dans l'URL, de sorte que vous pouvez mettre en favori ou envoyer un lien qui rouvre exactement la même carte." },
      { q: "D'où proviennent les données de la carte ?", a: "Les couches météo et les conditions des villes sont calculées à partir de données de modèles météo numériques via Open-Meteo ; le fond de carte est une carte vectorielle standard." },
    ],
    outlook: [
      { q: "Qu'affiche la perspective à 16 jours ?", a: "Elle affiche une carte thermique à l'échelle d'un pays des 16 prochains jours — maximales, minimales, conditions et probabilité de pluie quotidiennes — pour comparer jours et régions d'un coup d'œil plutôt qu'un seul lieu à la fois." },
      { q: "Puis-je créer un lien vers un pays et un jour précis ?", a: "Oui. La perspective utilise des URL partageables comme /outlook/<pays> et /outlook/<pays>/tomorrow, de sorte que toute vue pays-et-jour peut être mise en favori ou partagée." },
      { q: "Quelle est la fiabilité de l'échéance lointaine de la perspective ?", a: "Comme pour toute prévision étendue, les premiers jours sont les plus fiables et la confiance diminue vers le 16e jour. Traitez les jours plus lointains comme une tendance de planification plutôt que comme une prévision précise." },
    ],
    severe: [
      { q: "D'où proviennent les avertissements météo officiels ?", a: "Les alertes proviennent des services nationaux — DWD (Allemagne), NWS (États-Unis), JMA (Japon) et MeteoAlarm à travers l'Europe — avec des signaux dérivés ailleurs. Chaque alerte indique sa gravité et la fenêtre temporelle qu'elle couvre." },
      { q: "S'agit-il d'un service d'avertissement officiel ?", a: "Il agrège et affiche les avertissements officiels aux côtés d'une lecture du risque fondée sur les modèles, par commodité, mais pour les décisions vitales, suivez toujours les consignes de votre service météo national et des autorités locales." },
      { q: "À quelle fréquence est-ce mis à jour ?", a: "La vue se met à jour automatiquement pour votre lieu, en récupérant les dernières alertes et en recalculant le risque fondé sur les modèles à partir du cycle de modèle le plus récent." },
    ],
    travel: [
      { q: "Comment la vue voyage détermine-t-elle où le temps est le meilleur ?", a: "Elle classe villes, plages et stations de ski selon les conditions en direct — chaleur, ensoleillement, pluie et vent — à l'aide des mêmes modèles météo numériques que la prévision, si bien que le classement reflète la situation actuelle et non des moyennes." },
      { q: "Puis-je comparer des destinations ?", a: "Oui. Vous pouvez placer des destinations candidates côte à côte sur les critères qui comptent pour un voyage et voir des lieux proches classés selon leur agrément actuel." },
      { q: "D'où proviennent les données ?", a: "Toutes les conditions et tous les classements sont calculés à partir de données de modèles météo numériques via Open-Meteo et se mettent à jour automatiquement." },
    ],
    copilot: [
      { q: "Que puis-je demander au copilote météo ?", a: "Posez toute question sur la prévision en langage courant — s'il vous faut un parapluie, le meilleur jour pour une tâche en extérieur, quand le vent faiblit — et il répond directement à partir de données de modèle en direct pour votre lieu." },
      { q: "Les réponses reposent-elles sur de vraies données de prévision ?", a: "Oui. Le copilote s'appuie sur les mêmes données de modèles météo numériques (via Open-Meteo) que le reste de l'application, de sorte que les réponses reflètent la prévision actuelle réelle et non des suppositions génériques." },
      { q: "Donne-t-il aussi des recommandations ?", a: "À côté des réponses directes, il propose des recommandations pratiques pour votre journée — comme le meilleur créneau pour sortir — déduites de la prévision actuelle." },
    ],
  },
  es: {
    aviation: [
      { q: "¿Qué significan las categorías de vuelo VFR, MVFR, IFR y LIFR?", a: "Clasifican las condiciones de vuelo según el techo de nubes estimado y la visibilidad: VFR es despejado, MVFR marginal, IFR exige instrumentos y LIFR es el más restrictivo. El panel muestra siempre la más limitante de las dos." },
      { q: "¿Cómo se estiman el techo y la visibilidad?", a: "Proceden de las salidas de modelos meteorológicos numéricos vía Open-Meteo: altura de la base de las nubes y visibilidad horizontal para tu ubicación exacta. Son estimaciones de modelo para planificar, no un METAR observado en el aeródromo." },
      { q: "¿Sustituye esto a un briefing meteorológico aeronáutico oficial?", a: "No. Es una ayuda a la planificación calculada a partir de modelos de pronóstico. Obtén siempre el briefing oficial METAR, TAF y NOTAM de tu autoridad aeronáutica antes de volar." },
      { q: "¿De dónde proceden los datos y con qué frecuencia se actualizan?", a: "Se calculan a partir de datos de modelos meteorológicos numéricos vía Open-Meteo y se actualizan automáticamente, reflejando la última pasada de modelo disponible para el lugar elegido." },
    ],
    climate: [
      { q: "¿Qué son las normales climáticas?", a: "Las normales climáticas son promedios de largo plazo —normalmente de unos 30 años— de temperatura, precipitación y otras variables de un lugar. Describen las condiciones habituales de cada mes, a diferencia de un pronóstico concreto." },
      { q: "¿En qué se diferencia esto del pronóstico?", a: "El pronóstico predice el tiempo real de los próximos días; la vista de clima muestra las condiciones típicas y promediadas de cada mes. Usa la vista de clima para planificar con meses de antelación y el pronóstico para los días venideros." },
      { q: "¿De dónde proceden los datos climáticos?", a: "Se derivan de datos de reanálisis (ERA5) vía Open-Meteo, que combinan décadas de observaciones y salidas de modelos en un registro de largo plazo coherente para cualquier coordenada." },
    ],
    history: [
      { q: "¿Hasta cuándo se remonta el historial meteorológico?", a: "Esta vista se centra en las últimas semanas de tiempo diario de tu lugar, destacando los días más cálidos, más fríos y más húmedos de ese período para que veas cómo se desarrolló la etapa reciente." },
      { q: "¿Son datos medidos o modelados?", a: "Los valores proceden del reanálisis: una combinación de observaciones y un modelo meteorológico que produce un registro coherente para cualquier coordenada, incluso donde no había estación. Es la mejor estimación disponible de lo que realmente ocurrió." },
      { q: "¿De dónde proceden los datos?", a: "Los valores históricos se proporcionan a través del archivo de reanálisis de Open-Meteo para tu ubicación exacta." },
    ],
    hourly: [
      { q: "¿Cuántas horas cubre el pronóstico por horas?", a: "Cubre las próximas 48 horas en pasos de una hora, con temperatura, sensación térmica, probabilidad y cantidad de lluvia, viento, rachas y dirección para cada hora." },
      { q: "¿Puedo exportar los datos por horas?", a: "Sí. La tabla horaria completa incluye una exportación CSV para abrir los valores en una hoja de cálculo o incorporarlos a tus propios análisis." },
      { q: "¿Con qué frecuencia se actualiza?", a: "Se actualiza automáticamente a partir de la última pasada de modelo meteorológico numérico vía Open-Meteo para tu ubicación exacta." },
    ],
    longrange: [
      { q: "¿Qué fiabilidad tiene un pronóstico a 35 días?", a: "Los primeros días son los más fiables; la precisión disminuye con el plazo. Por eso la vista muestra un conjunto con un cono de confianza que se ensancha hacia el día 35: trata el plazo lejano como una tendencia, no como un pronóstico preciso." },
      { q: "¿Qué significa el cono de confianza?", a: "Visualiza la incertidumbre del pronóstico: una banda estrecha significa que los miembros del conjunto coinciden en gran medida, una banda ancha que divergen. La banda se ensancha de forma natural cuanto más lejano es el plazo." },
      { q: "¿De dónde proceden los datos?", a: "La tendencia del conjunto se calcula a partir de datos de modelos meteorológicos numéricos vía Open-Meteo y se actualiza automáticamente para tu ubicación exacta." },
    ],
    map: [
      { q: "¿Qué capas puede mostrar el mapa meteorológico?", a: "Superpone un radar de precipitación animado junto con capas de viento, temperatura y nubes sobre un mapa base mundial e interactivo, con marcadores de ciudades para las condiciones en directo. El estilo del mapa base y la capa meteorológica son ejes independientes que puedes combinar libremente." },
      { q: "¿Puedo compartir una vista concreta del mapa?", a: "Sí. El estilo, la capa y las ciudades resaltadas se guardan en la URL, de modo que puedes guardar o enviar un enlace que reabre exactamente el mismo mapa." },
      { q: "¿De dónde proceden los datos del mapa?", a: "Las capas meteorológicas y las condiciones de las ciudades se calculan a partir de datos de modelos meteorológicos numéricos vía Open-Meteo; el mapa base es un mapa vectorial estándar." },
    ],
    outlook: [
      { q: "¿Qué muestra la perspectiva a 16 días?", a: "Muestra un mapa de calor a escala de país de los próximos 16 días —máximas, mínimas, condiciones y probabilidad de lluvia diarias— para comparar días y regiones de un vistazo en lugar de un solo lugar cada vez." },
      { q: "¿Puedo enlazar a un país y un día concretos?", a: "Sí. La perspectiva usa URL compartibles como /outlook/<país> y /outlook/<país>/tomorrow, de modo que cualquier vista de país y día se puede guardar o compartir." },
      { q: "¿Qué fiabilidad tiene el plazo lejano de la perspectiva?", a: "Como en cualquier pronóstico extendido, los primeros días son los más fiables y la confianza disminuye hacia el día 16. Trata los días más lejanos como una tendencia para planificar y no como un pronóstico preciso." },
    ],
    severe: [
      { q: "¿De dónde proceden los avisos meteorológicos oficiales?", a: "Las alertas proceden de los servicios nacionales —DWD (Alemania), NWS (EE. UU.), JMA (Japón) y MeteoAlarm en toda Europa— con señales derivadas en otros lugares. Cada alerta indica su gravedad y la ventana temporal que cubre." },
      { q: "¿Es este un servicio de avisos oficial?", a: "Agrega y muestra los avisos oficiales junto a una lectura del riesgo basada en modelos por comodidad, pero para decisiones de seguridad vital sigue siempre las indicaciones de tu servicio meteorológico nacional y de las autoridades locales." },
      { q: "¿Con qué frecuencia se actualiza?", a: "Se actualiza automáticamente para tu lugar, recuperando las últimas alertas y recalculando el riesgo basado en modelos a partir de la pasada de modelo más reciente." },
    ],
    travel: [
      { q: "¿Cómo decide la vista de viajes dónde hace mejor tiempo?", a: "Clasifica ciudades, playas y estaciones de esquí según las condiciones en directo —calor, sol, lluvia y viento— usando los mismos modelos meteorológicos numéricos que el pronóstico, de modo que la clasificación refleja la situación actual y no promedios." },
      { q: "¿Puedo comparar destinos?", a: "Sí. Puedes colocar destinos candidatos uno al lado del otro según lo que importa para un viaje y ver lugares cercanos clasificados según lo agradables que son ahora mismo." },
      { q: "¿De dónde proceden los datos?", a: "Todas las condiciones y clasificaciones se calculan a partir de datos de modelos meteorológicos numéricos vía Open-Meteo y se actualizan automáticamente." },
    ],
    copilot: [
      { q: "¿Qué puedo preguntarle al copiloto meteorológico?", a: "Pregunta lo que quieras sobre el pronóstico en lenguaje natural —si necesitas paraguas, el mejor día para una tarea al aire libre, cuándo amaina el viento— y responde directamente a partir de datos de modelo en directo para tu lugar." },
      { q: "¿Las respuestas se basan en datos de pronóstico reales?", a: "Sí. El copiloto se apoya en los mismos datos de modelos meteorológicos numéricos (vía Open-Meteo) que el resto de la aplicación, de modo que las respuestas reflejan el pronóstico actual real y no conjeturas genéricas." },
      { q: "¿También da recomendaciones?", a: "Junto a las respuestas directas, ofrece recomendaciones prácticas para tu día —como la mejor franja para salir— derivadas del pronóstico actual." },
    ],
  },
};
