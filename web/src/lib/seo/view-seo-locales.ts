// Per-language localisation of the app-view intros + FAQs. English and German are the
// source/primary copy and live inline in view-seo.ts; every OTHER language lives here as
// one contiguous per-language block so a new language is a single, self-contained edit.
// All copy is native, professionally-worded prose (NOT raw machine translation), kept
// consistent with the established terminology in pro-faq.ts. Any (lang, view) not present
// falls back to English via the accessors in view-seo.ts.
import type { ViewIntroContent, ViewFaqItem } from "./view-seo";

export const VIEW_INTRO_L10N: Record<string, Record<string, ViewIntroContent>> = {
  fr: {
    "air-quality": {
      lead: "La vue qualité de l'air transforme des mesures brutes de polluants en un indice unique orienté santé, pour décider d'un coup d'œil s'il faut aérer, aller courir ou garder à l'intérieur les personnes sensibles. Elle affiche d'abord l'indice global, puis le polluant qui le détermine. Trois points à vérifier\u00a0:",
      groups: [
        { label: "L'indice global", text: "L'indice européen de qualité de l'air classe l'air de bon à extrêmement mauvais, en combinant les principaux polluants en un seul chiffre exploitable." },
        { label: "Le polluant dominant", text: "Le polluant qui tire l'indice vers le haut — le plus souvent les PM2,5, l'ozone ou le dioxyde d'azote — pour savoir ce que vous respirez réellement." },
        { label: "La tendance sur 24 h", text: "L'évolution de l'air sur la dernière journée, pour distinguer une amélioration d'une dégradation en cours." },
      ],
    },
    pollen: {
      lead: "Le taux de pollen indique la quantité de pollen des principales plantes allergisantes présente dans l'air, afin que les personnes souffrant de rhume des foins organisent leur journée en fonction des concentrations plutôt que d'être prises au dépourvu. La couverture porte sur l'Europe via le modèle de qualité de l'air CAMS. Trois points à vérifier\u00a0:",
      groups: [
        { label: "Quel pollen est élevé", text: "Les pollens de graminées, bouleau, aulne, armoise, ambroisie et olivier sont suivis séparément\u00a0: vous voyez précisément quel allergène déclenche vos symptômes aujourd'hui." },
        { label: "Le niveau de risque du jour", text: "Chaque type de pollen est classé de faible à très élevé, ce qui transforme des concentrations brutes en un risque allergique immédiatement exploitable." },
        { label: "Les jours à venir", text: "Une prévision sur plusieurs jours montre si les concentrations montent ou refluent, de quoi planifier traitement, lessive et sorties." },
      ],
    },
    aviation: {
      lead: "La vue météo aviation condense la prévision pour un aérodrome ou n'importe quelle coordonnée en signaux qu'un pilote consulte avant un vol\u00a0: la catégorie de vol, ce qui la détermine et le vent dans lequel vous vous poserez réellement. Chaque valeur est calculée en direct à partir du dernier cycle de modèle via Open-Meteo et regroupée en trois thèmes\u00a0:",
      groups: [
        { label: "Catégorie de vol", text: "VFR, MVFR, IFR ou LIFR d'après le plafond nuageux estimé et la visibilité — le tableau affiche toujours la plus contraignante des deux." },
        { label: "Plafond et visibilité", text: "Hauteur de la base des nuages et visibilité horizontale, les deux paramètres qui décident si un vol reste à vue ou passe aux instruments." },
        { label: "Vent et pression", text: "Vent de surface et rafales avec un contexte de vent traversier pour la piste, ainsi que la pression QNH pour le calage altimétrique." },
      ],
    },
    climate: {
      lead: "La vue climat présente les moyennes de longue durée d'un lieu — à quoi ressemble un mois typique, et pas seulement les prochains jours. C'est la toile de fond qui indique si aujourd'hui est anormalement chaud, humide ou calme, construite à partir de décennies de données de réanalyse. Trois thèmes\u00a0:",
      groups: [
        { label: "Normales de température", text: "La température moyenne de chaque mois sur l'année, pour saisir d'un coup d'œil la forme saisonnière d'un lieu." },
        { label: "Précipitations et mois humides", text: "Précipitations typiques mois par mois, pour que la partie humide et la partie sèche de l'année ressortent — essentiel pour planifier voyages et travaux en extérieur." },
        { label: "Records et jours caractéristiques", text: "La journée la plus chaude, la plus froide et la plus pluvieuse de la période de référence, et combien de jours de forte chaleur, de jours de gel et de nuits tropicales compte une année typique." },
      ],
    },
    history: {
      lead: "La vue historique revient sur les dernières semaines de météo d'un lieu — les maximales, minimales et précipitations quotidiennes réellement observées, avec les journées les plus chaudes, les plus froides et les plus humides mises en avant. C'est le contexte qui indique si la période écoulée a été inhabituelle et sur quoi s'appuie la prévision. Trois thèmes\u00a0:",
      groups: [
        { label: "Maximales et minimales", text: "La série récente des températures maximales et minimales quotidiennes pour votre position exacte — les dernières semaines d'un coup d'œil." },
        { label: "Précipitations", text: "La quantité de pluie réellement tombée sur la période, pour juger d'une phase humide ou sèche." },
        { label: "Journées marquantes", text: "Les journées les plus chaudes, les plus froides et les plus humides de la période mises en avant directement, sans fouiller un graphique." },
      ],
    },
    hourly: {
      lead: "La vue horaire détaille les 48 prochaines heures, heure par heure — la résolution nécessaire pour caler un trajet, une course ou un travail en extérieur autour de la pluie et du vent. Une bande compacte ouvre la marche pour un survol rapide\u00a0; un tableau complet et exportable suit, avec tous les champs. Trois thèmes\u00a0:",
      groups: [
        { label: "Température par heure", text: "Température réelle et ressentie pour chacune des 48 prochaines heures, pour voir exactement quand il se réchauffe ou se rafraîchit." },
        { label: "Moment de la pluie", text: "Probabilité et quantité de pluie heure par heure — la différence entre se faire surprendre et attendre dix minutes." },
        { label: "Vent et export", text: "Vitesse du vent et rafales par heure, ainsi que la pression, l'humidité, les nuages, la visibilité et l'indice UV dans le tableau complet — exportable en CSV, JSON, XML ou PDF pour vos propres analyses." },
      ],
    },
    longrange: {
      lead: "La vue à long terme prolonge les perspectives à 35 jours pour votre lieu à l'aide d'un ensemble — de nombreux cycles de modèle à la fois — et, surtout, indique son degré de confiance. Un cône de confiance qui s'élargit montre clairement que l'échéance lointaine est un signal, pas une promesse, pour planifier sans trop se fier aux dernières semaines. Trois thèmes\u00a0:",
      groups: [
        { label: "Tendance à 35 jours", text: "Tendance de température d'ensemble jusqu'à 35 jours, pour saisir la forme des semaines à venir plutôt qu'une seule courbe déterministe." },
        { label: "Perspectives de précipitations", text: "La tendance humide/sèche sur la période, pour repérer tôt les épisodes pluvieux ou calmes prolongés." },
        { label: "Confiance", text: "Un cône qui s'élargit avec l'échéance, montrant honnêtement où les perspectives sont solides et où elles ne sont qu'une tendance." },
      ],
    },
    map: {
      lead: "La carte météo place le radar de précipitations animé ainsi que des couches de vent, de température et de nuages sur un fond de carte mondial interactif que vous pouvez déplacer et zoomer. Le style de fond et la couche météo sont indépendants, et chaque vue est un lien partageable — envoyez à quelqu'un exactement la carte que vous regardez. Trois thèmes\u00a0:",
      groups: [
        { label: "Couches", text: "Radar de précipitations animé ainsi que des couches de vent, de température et de nuages, à activer sur n'importe quelle région pour voir la structure, et pas seulement un point." },
        { label: "Villes", text: "Des repères de villes avec conditions en direct, si bien que la carte fait aussi office de coup d'œil multi-villes." },
        { label: "Vues partageables", text: "Le style, la couche et les villes mises en évidence sont encodés dans l'URL, de sorte que tout état de la carte peut être mis en favori ou partagé." },
      ],
    },
    outlook: {
      lead: "La vue carte de prévision présente le temps d'un pays entier sur une seule carte interactive — basculez entre température, précipitations, nuages et vent, parcourez aujourd'hui, demain et après-demain, et lisez en dessous une prévision à trois jours pour le pays. Chaque pays et chaque jour possède sa propre URL partageable. Trois thèmes\u00a0:",
      groups: [
        { label: "Carte du pays et calques", text: "Le pays entier sur une seule carte, avec des calques de température, de pluie, de nuages et de vent que vous pouvez basculer pour saisir la configuration d'un coup d'œil." },
        { label: "Prévision à trois jours", text: "Maximales, minimales, conditions et probabilité de pluie pour aujourd'hui, demain et après-demain — la carte et les tuiles évoluent ensemble lorsque vous changez de jour." },
        { label: "Liens partageables", text: "Chaque pays et chaque jour possède sa propre URL (par exemple /weather-map-forecast/<pays>/tomorrow), de sorte qu'une carte précise peut être mise en favori ou envoyée." },
      ],
    },
    severe: {
      lead: "La vue phénomènes dangereux réunit les avertissements officiels des services météorologiques nationaux et une lecture du risque fondée sur les modèles pour votre lieu, de sorte qu'un seul coup d'œil indique si les heures à venir demandent de l'attention. Elle ouvre sur les alertes actives, puis le risque sous-jacent d'orage, de vent et de chaleur. Trois thèmes\u00a0:",
      groups: [
        { label: "Alertes officielles", text: "Avertissements actifs issus des services nationaux (DWD, NWS, JMA et MeteoAlarm à travers l'Europe), avec leur gravité et la fenêtre temporelle qu'ils couvrent." },
        { label: "Risque d'orage et de vent", text: "Une lecture, fondée sur les modèles, de l'énergie orageuse et du potentiel de vents dommageables, pour voir le risque grandir avant l'émission d'un avertissement." },
        { label: "Chaleur et plus", text: "Le stress thermique et d'autres signaux de danger qui complètent les alertes officielles pour une image plus complète." },
      ],
    },
    travel: {
      lead: "La vue voyage répond à une autre question qu'une prévision classique\u00a0: non pas quel temps il fait ici, mais où il fait bon en ce moment. Elle classe villes, plages et stations de ski selon les conditions en direct et vous laisse comparer des candidats, de sorte que la destination vient à vous. Trois thèmes\u00a0:",
      groups: [
        { label: "Le meilleur en ce moment", text: "Sélections rapides «\u00a0meilleur temps aujourd'hui\u00a0» en direct, parmi villes, plages et stations de ski, pour qu'une destination ensoleillée ressorte instantanément." },
        { label: "Comparer", text: "Placez des destinations candidates côte à côte sur les critères qui comptent pour un voyage — chaleur, ensoleillement et pluie." },
        { label: "À proximité et exploration", text: "Découvrez des lieux proches d'un point d'intérêt, classés selon l'agrément du temps pour les activités de plein air." },
      ],
    },
    copilot: {
      lead: "Le copilote météo vous permet de poser des questions sur la prévision en langage courant — «\u00a0ai-je besoin d'un parapluie cet après-midi\u00a0?\u00a0», «\u00a0quel est le meilleur jour cette semaine pour peindre la clôture\u00a0?\u00a0» — et répond à partir de données de modèle en direct au lieu de vous faire lire un graphique. À côté des réponses, il propose des recommandations pratiques pour votre journée. Trois thèmes\u00a0:",
      groups: [
        { label: "Demandez tout", text: "Des questions en langage courant sur la température, la pluie, le vent ou le meilleur moment pour une activité, auxquelles il répond directement." },
        { label: "Réponses fondées", text: "Les réponses reposent sur les mêmes données de modèles météo en direct que le reste de l'application, et non sur des suppositions." },
        { label: "Recommandations", text: "Des suggestions pratiques pour la journée — quand sortir, quoi emporter — déduites de la prévision actuelle." },
      ],
    },
  },
  es: {
    "air-quality": {
      lead: "La vista de calidad del aire convierte lecturas brutas de contaminantes en un único índice orientado a la salud, para decidir de un vistazo si conviene ventilar, salir a correr o mantener dentro a las personas sensibles. Muestra primero el índice global y después el contaminante que lo determina. Tres cosas que comprobar:",
      groups: [
        { label: "El índice global", text: "El Índice Europeo de Calidad del Aire clasifica el aire de bueno a extremadamente malo, combinando los principales contaminantes en una sola cifra útil para decidir." },
        { label: "El contaminante dominante", text: "El contaminante que más eleva el índice —normalmente PM2,5, ozono o dióxido de nitrógeno— para saber qué estás respirando en realidad." },
        { label: "La tendencia de 24 horas", text: "Cómo ha cambiado el aire en el último día, para distinguir si la situación mejora o empeora." },
      ],
    },
    pollen: {
      lead: "El nivel de polen muestra cuánto polen de las principales plantas alergénicas hay en el aire, para que quienes sufren fiebre del heno planifiquen el día según las concentraciones en lugar de llevarse una sorpresa. Cubre Europa mediante el modelo de calidad del aire CAMS. Tres cosas que comprobar:",
      groups: [
        { label: "Qué pólenes abundan", text: "Los pólenes de gramíneas, abedul, aliso, artemisa, ambrosía y olivo se registran por separado, así que ves exactamente qué alérgeno provoca tus síntomas hoy." },
        { label: "El nivel de riesgo de hoy", text: "Cada tipo de polen se clasifica de bajo a muy alto, convirtiendo recuentos brutos en un riesgo alérgico que puedes usar de inmediato." },
        { label: "Los próximos días", text: "Una previsión de varios días indica si las concentraciones suben o remiten, útil para ajustar la medicación, la colada y los planes al aire libre." },
      ],
    },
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
        { label: "Normales de temperatura", text: "La temperatura media de cada mes a lo largo del año, para captar de un vistazo la forma estacional de un lugar." },
        { label: "Lluvia y meses húmedos", text: "Precipitación típica mes a mes, para que la parte húmeda y la seca del año destaquen: clave para planificar viajes y trabajos al aire libre." },
        { label: "Récords y días característicos", text: "El día más cálido, el más frío y el más lluvioso del periodo de referencia, y cuántos días cálidos, días de helada y noches tropicales registra un año típico." },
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
      lead: "La vista por horas desglosa las próximas 48 horas, hora a hora: la resolución que necesitas para encajar un trayecto, una carrera o un trabajo al aire libre en torno a la lluvia y el viento. Primero, una franja compacta para una ojeada rápida; después, una tabla completa y exportable con todos los campos. Tres temas:",
      groups: [
        { label: "Temperatura por hora", text: "Temperatura real y sensación térmica para cada una de las próximas 48 horas, para ver exactamente cuándo sube o baja." },
        { label: "Momento de la lluvia", text: "Probabilidad y cantidad de lluvia hora a hora: la diferencia entre que te pille fuera y esperar diez minutos." },
        { label: "Viento y exportación", text: "Velocidad del viento y rachas por hora, además de presión, humedad, nubes, visibilidad e índice UV en la tabla completa: exportable a CSV, JSON, XML o PDF para tus propios análisis." },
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
      lead: "La vista de mapa de pronóstico muestra el tiempo de un país entero en un único mapa interactivo: cambia entre temperatura, precipitación, nubes y viento, recorre hoy, mañana y pasado mañana, y lee debajo un pronóstico a tres días para el país. Cada país y día tiene su propia URL compartible. Tres temas:",
      groups: [
        { label: "Mapa del país y capas", text: "El país entero como un solo mapa, con capas de temperatura, lluvia, nubes y viento que puedes alternar para ver el patrón de un vistazo." },
        { label: "Pronóstico a tres días", text: "Máximas, mínimas, condiciones y probabilidad de lluvia para hoy, mañana y pasado mañana: el mapa y las tarjetas cambian a la vez cuando cambias de día." },
        { label: "Enlaces compartibles", text: "Cada país y día tiene su propia URL (por ejemplo, /weather-map-forecast/<país>/tomorrow), de modo que un mapa concreto se puede guardar o enviar." },
      ],
    },
    severe: {
      lead: "La vista de fenómenos adversos reúne los avisos oficiales de los servicios meteorológicos nacionales y una lectura del riesgo basada en modelos para tu lugar, de modo que un solo vistazo indica si las próximas horas requieren atención. Muestra primero las alertas activas y luego el riesgo subyacente de tormenta, viento y calor. Tres temas:",
      groups: [
        { label: "Alertas oficiales", text: "Avisos activos procedentes de los servicios nacionales (DWD, NWS, JMA y MeteoAlarm en toda Europa), con su gravedad y el periodo que cubren." },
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
  it: {
    "air-quality": {
      lead: "La vista qualità dell'aria trasforma le misure grezze degli inquinanti in un unico indice orientato alla salute, per decidere a colpo d'occhio se arieggiare, andare a correre o tenere in casa le persone sensibili. Apre con l'indice complessivo, poi con l'inquinante che lo determina. Tre cose da controllare:",
      groups: [
        { label: "L'indice complessivo", text: "L'Indice europeo di qualità dell'aria classifica l'aria da buona a estremamente scadente, combinando i principali inquinanti in un solo numero utilizzabile." },
        { label: "L'inquinante dominante", text: "L'inquinante che spinge più in alto l'indice — di solito PM2,5, ozono o biossido di azoto — così sai davvero cosa stai respirando." },
        { label: "L'andamento nelle 24 ore", text: "Come è cambiata l'aria nell'ultimo giorno, per capire se la situazione sta migliorando o peggiorando." },
      ],
    },
    pollen: {
      lead: "Le previsioni pollini mostrano quanto polline delle principali piante allergeniche è presente nell'aria, così chi soffre di raffreddore da fieno organizza la giornata in base alle concentrazioni invece di essere colto di sorpresa. La copertura riguarda l'Europa tramite il modello di qualità dell'aria CAMS. Tre cose da controllare:",
      groups: [
        { label: "Quali pollini sono a livelli alti", text: "Graminacee, betulla, ontano, artemisia, ambrosia e olivo sono rilevati separatamente: vedi esattamente quale allergene sta causando i sintomi di oggi." },
        { label: "Il livello di rischio odierno", text: "Ogni tipo di polline è classificato da basso a molto alto, trasformando conteggi grezzi in un rischio allergico immediatamente utilizzabile." },
        { label: "I prossimi giorni", text: "Una previsione su più giorni indica se le concentrazioni sono in aumento o in calo, utile per organizzare terapie, bucato e attività all'aperto." },
      ],
    },
    aviation: {
      lead: "La vista meteo aviazione condensa le previsioni per un aeroporto o qualsiasi coordinata nei segnali che un pilota consulta prima di un volo: la categoria di volo, ciò che la determina e il vento con cui atterrerà davvero. Ogni valore è calcolato in tempo reale dall'ultima corsa del modello via Open-Meteo e raggruppato in tre temi:",
      groups: [
        { label: "Categoria di volo", text: "VFR, MVFR, IFR o LIFR in base al ceiling nuvoloso stimato e alla visibilità; il pannello mostra sempre la più limitante delle due." },
        { label: "Ceiling e visibilità", text: "Altezza della base delle nubi e visibilità orizzontale, i due parametri che decidono se un volo resta a vista o passa agli strumenti." },
        { label: "Vento e pressione", text: "Vento al suolo e raffiche con la componente di vento al traverso per la pista, oltre alla pressione QNH per la regolazione altimetrica." },
      ],
    },
    climate: {
      lead: "La vista clima mostra le medie di lungo periodo di un luogo: com'è un mese tipico, non solo i prossimi giorni. È lo sfondo che indica se oggi è insolitamente caldo, piovoso o calmo, ed è costruita su decenni di dati di rianalisi. Tre temi:",
      groups: [
        { label: "Normali di temperatura", text: "La temperatura media di ogni mese lungo l'anno, per cogliere a colpo d'occhio la forma stagionale di un luogo." },
        { label: "Pioggia e mesi umidi", text: "Precipitazioni tipiche per ogni mese, così da far risaltare la parte umida e quella secca dell'anno: fondamentale per pianificare viaggi e lavori all'aperto." },
        { label: "Record e giorni caratteristici", text: "Il giorno più caldo, più freddo e più piovoso del periodo di riferimento, e quanti giorni caldi, giorni di gelo e notti tropicali conta un anno tipico." },
      ],
    },
    history: {
      lead: "La vista storico ripercorre le ultime settimane di meteo di un luogo: massime, minime e precipitazioni giornaliere realmente avvenute, con le giornate più calde, più fredde e più piovose in evidenza. È il contesto che indica se il periodo trascorso è stato insolito e su cosa si basano le previsioni. Tre temi:",
      groups: [
        { label: "Massime e minime", text: "La serie recente delle temperature massime e minime giornaliere per la tua posizione esatta: le ultime settimane a colpo d'occhio." },
        { label: "Precipitazioni", text: "Quanta pioggia è caduta davvero nel periodo, per giudicare se è stata una fase umida o secca." },
        { label: "Giornate di rilievo", text: "Le giornate più calde, più fredde e più piovose del periodo messe in evidenza direttamente, senza frugare in un grafico." },
      ],
    },
    hourly: {
      lead: "La vista oraria scompone le prossime 48 ore, ora per ora: la risoluzione che serve per incastrare uno spostamento, una corsa o un lavoro all'aperto tra pioggia e vento. Si apre con una striscia compatta per una consultazione rapida; segue una tabella completa ed esportabile, con tutti i campi. Tre temi:",
      groups: [
        { label: "Temperatura per ora", text: "Temperatura reale e percepita per ciascuna delle prossime 48 ore, per vedere esattamente quando si scalda o si raffredda." },
        { label: "Tempistica della pioggia", text: "Probabilità e quantità di pioggia ora per ora: la differenza tra farsi cogliere impreparati e aspettare dieci minuti." },
        { label: "Vento ed esportazione", text: "Velocità del vento e raffiche per ora, oltre a pressione, umidità, nuvolosità, visibilità e indice UV nella tabella completa: esportabile in CSV, JSON, XML o PDF per le tue analisi." },
      ],
    },
    longrange: {
      lead: "La vista lungo termine estende la previsione a 35 giorni per il tuo luogo tramite un ensemble — molte corse del modello insieme — e, soprattutto, mostra quanto è affidabile. Un cono di confidenza che si allarga chiarisce che la scadenza lontana è un segnale, non una promessa, per pianificare senza affidarti troppo alle ultime settimane. Tre temi:",
      groups: [
        { label: "Tendenza a 35 giorni", text: "Tendenza di temperatura dell'ensemble fino a 35 giorni, per cogliere la forma delle settimane a venire anziché una singola curva deterministica." },
        { label: "Tendenza delle precipitazioni", text: "La tendenza umido/secco lungo il periodo, per individuare presto fasi piovose o stabili prolungate." },
        { label: "Confidenza", text: "Un cono che si allarga con la scadenza, mostrando onestamente dove la previsione è solida e dove è solo una tendenza." },
      ],
    },
    map: {
      lead: "La mappa meteo dispone il radar delle precipitazioni animato insieme a livelli di vento, temperatura e nuvole su una mappa di base mondiale e interattiva che puoi spostare e ingrandire. Lo stile della mappa di base e il livello meteo sono indipendenti, e ogni vista è un link condivisibile: invia a qualcuno esattamente la mappa che stai guardando. Tre temi:",
      groups: [
        { label: "Livelli", text: "Radar delle precipitazioni animato insieme a livelli di vento, temperatura e nuvole, da attivare su qualsiasi regione per vedere la struttura, non solo un punto." },
        { label: "Città", text: "Segnaposto di città con condizioni in tempo reale, così la mappa funge anche da colpo d'occhio su più città." },
        { label: "Viste condivisibili", text: "Stile, livello e città evidenziate sono codificati nell'URL, così qualsiasi stato della mappa può essere salvato tra i preferiti o condiviso." },
      ],
    },
    outlook: {
      lead: "La vista mappa di previsione mostra il meteo di un intero Paese su un'unica mappa interattiva: passa tra temperatura, precipitazioni, nuvole e vento, scorri oggi, domani e dopodomani e leggi sotto una previsione a tre giorni per il Paese. Ogni Paese e giorno ha un proprio URL condivisibile. Tre temi:",
      groups: [
        { label: "Mappa del Paese e livelli", text: "L'intero Paese come un'unica mappa, con livelli di temperatura, pioggia, nuvole e vento che puoi alternare per cogliere lo schema a colpo d'occhio." },
        { label: "Previsione a tre giorni", text: "Massime, minime, condizioni e probabilità di pioggia per oggi, domani e dopodomani: la mappa e le schede cambiano insieme quando cambi giorno." },
        { label: "Link condivisibili", text: "Ogni Paese e giorno ha un proprio URL (ad esempio /weather-map-forecast/<paese>/tomorrow), così una mappa specifica può essere salvata o inviata." },
      ],
    },
    severe: {
      lead: "La vista fenomeni intensi riunisce gli avvisi ufficiali dei servizi meteorologici nazionali e una lettura del rischio basata sui modelli per il tuo luogo, così un solo sguardo indica se le ore a venire richiedono attenzione. Apre con gli avvisi attivi, poi il rischio sottostante di temporali, vento e caldo. Tre temi:",
      groups: [
        { label: "Avvisi ufficiali", text: "Avvisi attivi provenienti dai servizi nazionali (DWD, NWS, JMA e MeteoAlarm in tutta Europa), con la loro gravità e la finestra temporale che coprono." },
        { label: "Rischio temporali e vento", text: "Una lettura, basata sui modelli, dell'energia temporalesca e del potenziale di venti dannosi, per vedere il rischio crescere prima che venga emesso un avviso." },
        { label: "Caldo e altro", text: "Lo stress da calore e altri segnali di pericolo che completano gli avvisi ufficiali per un quadro più completo." },
      ],
    },
    travel: {
      lead: "La vista viaggi risponde a una domanda diversa da una normale previsione: non che tempo fa qui, ma dove si sta bene proprio ora. Classifica città, spiagge e stazioni sciistiche in base alle condizioni in tempo reale e ti lascia confrontare le alternative, così la destinazione viene da te. Tre temi:",
      groups: [
        { label: "Il meglio proprio ora", text: "Selezioni rapide «miglior tempo oggi» in tempo reale, tra città, spiagge e stazioni sciistiche, così una destinazione soleggiata emerge all'istante." },
        { label: "Confronta", text: "Metti destinazioni candidate fianco a fianco sui criteri che contano per un viaggio: caldo, sole e pioggia." },
        { label: "Dintorni ed esplorazione", text: "Scopri luoghi vicini a un punto d'interesse, classificati in base a quanto è piacevole il tempo per stare all'aperto." },
      ],
    },
    copilot: {
      lead: "Il copilota meteo ti permette di chiedere delle previsioni in linguaggio naturale — «mi serve l'ombrello questo pomeriggio?», «qual è il giorno migliore questa settimana per verniciare la recinzione?» — e risponde a partire da dati di modello in tempo reale invece di farti leggere un grafico. Accanto alle risposte, propone consigli pratici per la tua giornata. Tre temi:",
      groups: [
        { label: "Chiedi qualsiasi cosa", text: "Domande in linguaggio naturale su temperatura, pioggia, vento o il momento migliore per un'attività, con risposta diretta." },
        { label: "Risposte fondate", text: "Le risposte si basano sugli stessi dati di modelli meteo in tempo reale del resto dell'app, non su congetture." },
        { label: "Consigli", text: "Suggerimenti pratici per la giornata — quando uscire, cosa portare — ricavati dalle previsioni attuali." },
      ],
    },
  },
  pt: {
    "air-quality": {
      lead: "A vista de qualidade do ar transforma leituras brutas de poluentes num único índice orientado para a saúde, para decidir num relance se deve arejar, ir correr ou manter pessoas sensíveis dentro de casa. Começa pelo índice global e depois pelo poluente que o determina. Três coisas a verificar:",
      groups: [
        { label: "O índice global", text: "O Índice Europeu de Qualidade do Ar classifica o ar de bom a extremamente mau, combinando os principais poluentes num único número acionável." },
        { label: "O poluente dominante", text: "O poluente que mais eleva o índice — normalmente PM2,5, ozono ou dióxido de azoto — para saber o que está realmente a respirar." },
        { label: "A tendência de 24 horas", text: "Como o ar mudou no último dia, para perceber se a situação está a melhorar ou a piorar." },
      ],
    },
    pollen: {
      lead: "A previsão de pólen mostra quanto pólen das principais plantas alergénicas está no ar, para que quem sofre de febre dos fenos planeie o dia pelas concentrações em vez de ser apanhado desprevenido. Abrange a Europa através do modelo de qualidade do ar CAMS. Três coisas a verificar:",
      groups: [
        { label: "Que pólen está alto", text: "Gramíneas, bétula, amieiro, artemísia, ambrósia e oliveira são registados em separado, por isso vê exatamente que alergénio está a causar os sintomas de hoje." },
        { label: "O nível de risco de hoje", text: "Cada tipo de pólen é classificado de baixo a muito alto, transformando contagens brutas num risco alérgico imediatamente utilizável." },
        { label: "Os próximos dias", text: "Uma previsão de vários dias mostra se as concentrações sobem ou aliviam, útil para ajustar a medicação, a secagem da roupa e os planos ao ar livre." },
      ],
    },
    aviation: {
      lead: "A vista de meteorologia de aviação condensa a previsão para um aeródromo ou qualquer coordenada nos sinais que um piloto consulta antes de um voo: a categoria de voo, o que a determina e o vento com que vai realmente aterrar. Cada valor é calculado em direto a partir da última execução do modelo via Open-Meteo e agrupado em três temas:",
      groups: [
        { label: "Categoria de voo", text: "VFR, MVFR, IFR ou LIFR consoante o teto de nuvens estimado e a visibilidade; o painel mostra sempre a mais limitativa das duas." },
        { label: "Teto e visibilidade", text: "Altura da base das nuvens e visibilidade horizontal, os dois parâmetros que decidem se um voo se mantém visual ou passa a instrumentos." },
        { label: "Vento e pressão", text: "Vento à superfície e rajadas com a componente de vento cruzado na pista, além da pressão QNH para o acerto altimétrico." },
      ],
    },
    climate: {
      lead: "A vista de clima mostra as médias de longo prazo de um local: como é um mês típico, e não apenas os próximos dias. É o pano de fundo que indica se hoje está invulgarmente quente, húmido ou calmo, e assenta em décadas de dados de reanálise. Três temas:",
      groups: [
        { label: "Normais de temperatura", text: "A temperatura média de cada mês ao longo do ano, para perceber num relance a forma sazonal de um local." },
        { label: "Chuva e meses húmidos", text: "Precipitação típica para cada mês, para que a parte húmida e a parte seca do ano se destaquem — essencial para planear viagens e trabalhos ao ar livre." },
        { label: "Recordes e dias característicos", text: "O dia mais quente, o mais frio e o mais chuvoso do período de referência, e quantos dias quentes, dias de geada e noites tropicais regista um ano típico." },
      ],
    },
    history: {
      lead: "A vista de histórico revê as últimas semanas de tempo de um local: as máximas, mínimas e precipitações diárias que realmente ocorreram, com os dias mais quentes, mais frios e mais húmidos em destaque. É o contexto que indica se o período decorrido foi invulgar e em que assenta a previsão. Três temas:",
      groups: [
        { label: "Máximas e mínimas", text: "A série recente das temperaturas máximas e mínimas diárias para a sua localização exata: as últimas semanas num relance." },
        { label: "Precipitação", text: "Quanta chuva caiu realmente no período, para avaliar se foi uma fase húmida ou seca." },
        { label: "Dias marcantes", text: "Os dias mais quentes, mais frios e mais húmidos do período destacados diretamente, sem vasculhar um gráfico." },
      ],
    },
    hourly: {
      lead: "A vista horária desdobra as próximas 48 horas, hora a hora: a resolução necessária para encaixar uma deslocação, uma corrida ou um trabalho ao ar livre entre a chuva e o vento. Primeiro, uma faixa compacta para uma consulta rápida; segue-se uma tabela completa e exportável, com todos os campos. Três temas:",
      groups: [
        { label: "Temperatura por hora", text: "Temperatura real e sensação térmica para cada uma das próximas 48 horas, para ver exatamente quando aquece ou arrefece." },
        { label: "Momento da chuva", text: "Probabilidade e quantidade de chuva hora a hora — a diferença entre ser apanhado pela chuva e esperar dez minutos." },
        { label: "Vento e exportação", text: "Velocidade do vento e rajadas por hora, além de pressão, humidade, nuvens, visibilidade e índice UV na tabela completa — exportável em CSV, JSON, XML ou PDF para as suas análises." },
      ],
    },
    longrange: {
      lead: "A vista de longo prazo estende as perspetivas a 35 dias para o seu local através de um conjunto (ensemble) — muitas execuções do modelo em simultâneo — e, sobretudo, mostra o seu grau de confiança. Um cone de confiança que se alarga deixa claro que o prazo distante é um sinal, não uma promessa, para planear sem confiar demasiado nas últimas semanas. Três temas:",
      groups: [
        { label: "Tendência a 35 dias", text: "Tendência de temperatura do conjunto até 35 dias, para perceber a forma das semanas seguintes em vez de uma única curva determinista." },
        { label: "Perspetiva de precipitação", text: "A tendência húmida/seca ao longo do período, para detetar cedo episódios chuvosos ou estáveis prolongados." },
        { label: "Confiança", text: "Um cone que se alarga com o prazo, mostrando honestamente onde a perspetiva é sólida e onde é apenas uma tendência." },
      ],
    },
    map: {
      lead: "O mapa meteorológico coloca o radar de precipitação animado, além de camadas de vento, temperatura e nuvens, sobre um mapa base mundial e interativo que pode deslocar e ampliar. O estilo do mapa base e a camada meteorológica são independentes, e cada vista é uma ligação partilhável — envie a alguém exatamente o mapa que está a ver. Três temas:",
      groups: [
        { label: "Camadas", text: "Radar de precipitação animado, além de camadas de vento, temperatura e nuvens, que pode ativar sobre qualquer região para ver o padrão, e não apenas um ponto." },
        { label: "Cidades", text: "Marcadores de cidades com condições em direto, pelo que o mapa serve também de vista rápida a várias cidades." },
        { label: "Vistas partilháveis", text: "O estilo, a camada e as cidades destacadas são codificados no URL, pelo que qualquer estado do mapa pode ser guardado nos favoritos ou partilhado." },
      ],
    },
    outlook: {
      lead: "A vista de mapa de previsão mostra o tempo de um país inteiro num único mapa interativo: alterne entre temperatura, precipitação, nuvens e vento, percorra hoje, amanhã e depois de amanhã e leia abaixo uma previsão a três dias para o país. Cada país e dia tem o seu próprio URL partilhável. Três temas:",
      groups: [
        { label: "Mapa do país e camadas", text: "O país inteiro como um só mapa, com camadas de temperatura, chuva, nuvens e vento que pode alternar para ver o padrão num relance." },
        { label: "Previsão a três dias", text: "Máximas, mínimas, condições e probabilidade de chuva para hoje, amanhã e depois de amanhã — o mapa e os cartões mudam em conjunto quando muda o dia." },
        { label: "Ligações partilháveis", text: "Cada país e dia tem o seu próprio URL (por exemplo, /weather-map-forecast/<país>/tomorrow), pelo que um mapa específico pode ser guardado ou enviado." },
      ],
    },
    severe: {
      lead: "A vista de fenómenos severos reúne os avisos oficiais dos serviços meteorológicos nacionais e uma leitura do risco baseada em modelos para o seu local, de modo que um só relance indica se as horas seguintes exigem atenção. Começa pelos alertas ativos e depois pelo risco subjacente de trovoada, vento e calor. Três temas:",
      groups: [
        { label: "Alertas oficiais", text: "Avisos ativos provenientes dos serviços nacionais (DWD, NWS, JMA e MeteoAlarm em toda a Europa), com a sua gravidade e a janela temporal que cobrem." },
        { label: "Risco de trovoada e vento", text: "Uma leitura, baseada em modelos, da energia das trovoadas e do potencial de ventos danosos, para ver o risco crescer antes de ser emitido um aviso." },
        { label: "Calor e mais", text: "O stress térmico e outros sinais de perigo que complementam os alertas oficiais para uma imagem mais completa." },
      ],
    },
    travel: {
      lead: "A vista de viagens responde a uma pergunta diferente da de uma previsão normal: não que tempo faz aqui, mas onde está bom neste momento. Classifica cidades, praias e estâncias de esqui segundo as condições em direto e permite comparar candidatos, de modo que o destino vem ter consigo. Três temas:",
      groups: [
        { label: "O melhor neste momento", text: "Seleções rápidas de «melhor tempo hoje» em direto, entre cidades, praias e estâncias de esqui, para que um destino soalheiro surja num instante." },
        { label: "Comparar", text: "Coloque destinos candidatos lado a lado nos critérios que importam para uma viagem — calor, sol e chuva." },
        { label: "Por perto e explorar", text: "Descubra locais próximos de um ponto de interesse, classificados segundo o quão agradável está o tempo para estar ao ar livre." },
      ],
    },
    copilot: {
      lead: "O copiloto meteorológico permite-lhe perguntar sobre a previsão em linguagem corrente — «preciso de guarda-chuva esta tarde?», «qual o melhor dia esta semana para pintar a vedação?» — e responde a partir de dados de modelo em direto em vez de o obrigar a ler um gráfico. A par das respostas, apresenta recomendações práticas para o seu dia. Três temas:",
      groups: [
        { label: "Pergunte o que quiser", text: "Perguntas em linguagem corrente sobre temperatura, chuva, vento ou o melhor momento para uma atividade, respondidas diretamente." },
        { label: "Respostas fundamentadas", text: "As respostas assentam nos mesmos dados de modelos meteorológicos em direto que o resto da aplicação, e não em suposições." },
        { label: "Recomendações", text: "Sugestões práticas para o dia — quando sair, o que levar — deduzidas da previsão atual." },
      ],
    },
  },
  nl: {
    "air-quality": {
      lead: "De luchtkwaliteitsweergave maakt van ruwe meetwaarden van verontreinigende stoffen één gezondheidsgerichte index, zodat je in één oogopslag beslist of je gaat luchten, hardlopen of gevoelige gezinsleden binnenhoudt. Ze begint met de totaalindex en daarna met de bepalende stof. Drie punten om op te letten:",
      groups: [
        { label: "De totaalindex", text: "De Europese luchtkwaliteitsindex deelt de lucht in van goed tot extreem slecht en vat de belangrijkste stoffen samen in één bruikbaar getal." },
        { label: "De dominante stof", text: "De stof die de index het sterkst opdrijft – meestal PM2,5, ozon of stikstofdioxide – zodat je weet wat je werkelijk inademt." },
        { label: "De trend over 24 uur", text: "Hoe de lucht in het afgelopen etmaal is veranderd, zodat je ziet of de lucht schoner wordt of juist verslechtert." },
      ],
    },
    pollen: {
      lead: "De pollenverwachting laat zien hoeveel pollen van de belangrijkste allergene planten in de lucht zit, zodat hooikoortspatiënten hun dag op de concentraties afstemmen in plaats van overvallen te worden. De dekking betreft Europa via het CAMS-luchtkwaliteitsmodel. Drie dingen om te checken:",
      groups: [
        { label: "Welke pollen hoog zijn", text: "Gras-, berken-, elzen-, bijvoet-, ambrosia- en olijfpollen worden apart bijgehouden, zodat je precies ziet welk allergeen vandaag je klachten veroorzaakt." },
        { label: "Het risiconiveau van vandaag", text: "Elk pollentype wordt ingedeeld van laag tot zeer hoog, waarmee ruwe tellingen een direct bruikbaar allergierisico worden." },
        { label: "De komende dagen", text: "Een meerdaagse vooruitblik toont of de concentraties oplopen of afnemen – handig voor medicatie, was buiten hangen en buitenplannen." },
      ],
    },
    aviation: {
      lead: "De luchtvaartweer-weergave verdicht de verwachting voor een vliegveld of willekeurige coördinaat tot de signalen die een piloot vóór een vlucht doorneemt: de vliegcategorie, wat die bepaalt en de wind waarin je daadwerkelijk landt. Elke waarde wordt live berekend uit de nieuwste modelrun via Open-Meteo en gegroepeerd in drie thema's:",
      groups: [
        { label: "Vliegcategorie", text: "VFR, MVFR, IFR of LIFR op basis van het geschatte wolkenplafond en het zicht; het overzicht toont altijd de meest beperkende van de twee." },
        { label: "Plafond en zicht", text: "Wolkenbasishoogte en horizontaal zicht, de twee grootheden die bepalen of een vlucht op zicht blijft of op instrumenten overgaat." },
        { label: "Wind en druk", text: "Grondwind en windstoten met een dwarswindcontext voor de baan, plus de QNH-druk voor de hoogtemeterinstelling." },
      ],
    },
    climate: {
      lead: "De klimaatweergave toont de langjarige gemiddelden van een plaats: hoe een typische maand eruitziet, niet alleen de komende dagen. Het is de achtergrond die aangeeft of vandaag ongewoon warm, nat of rustig is, opgebouwd uit decennia aan heranalysegegevens. Drie thema's:",
      groups: [
        { label: "Temperatuurnormalen", text: "De gemiddelde temperatuur van elke maand over het jaar, om in één oogopslag de seizoensvorm van een plaats te zien." },
        { label: "Regen en natte maanden", text: "Typische neerslag voor elke maand, zodat het natte en het droge deel van het jaar opvallen – essentieel voor het plannen van reizen en werk buiten." },
        { label: "Records en karakteristieke dagen", text: "De warmste, koudste en natste afzonderlijke dagen van de referentieperiode, plus hoeveel tropische dagen, vorstdagen en tropische nachten een gemiddeld jaar telt." },
      ],
    },
    history: {
      lead: "De historieweergave blikt terug op het weer van de afgelopen weken in een plaats: de dagelijkse maxima, minima en neerslag die echt optraden, met de warmste, koudste en natste dagen uitgelicht. Het is de context die aangeeft of de afgelopen periode ongewoon was en waarop de verwachting voortbouwt. Drie thema's:",
      groups: [
        { label: "Maxima en minima", text: "De recente reeks dagelijkse maximum- en minimumtemperaturen voor jouw exacte locatie: de afgelopen weken in één oogopslag." },
        { label: "Neerslag", text: "Hoeveel regen er werkelijk viel in de periode, om te beoordelen of het een natte of droge fase was." },
        { label: "Opvallende dagen", text: "De warmste, koudste en natste dagen van de periode rechtstreeks uitgelicht, zonder in een grafiek te zoeken." },
      ],
    },
    hourly: {
      lead: "De uurweergave ontleedt de komende 48 uur, uur voor uur: de resolutie die je nodig hebt om een rit, een hardlooprondje of werk buiten rond regen en wind te plannen. Een compacte strook opent voor een snelle blik; daarna volgt een volledige, exporteerbare tabel met alle velden. Drie thema's:",
      groups: [
        { label: "Temperatuur per uur", text: "Werkelijke en gevoelstemperatuur voor elk van de komende 48 uur, om precies te zien wanneer het warmer of kouder wordt." },
        { label: "Timing van de regen", text: "Regenkans en -hoeveelheid uur voor uur – het verschil tussen verrast worden en tien minuten wachten." },
        { label: "Wind en export", text: "Windsnelheid en windstoten per uur, plus luchtdruk, vochtigheid, bewolking, zicht en UV in de volledige tabel – te exporteren als CSV, JSON, XML of PDF voor je eigen analyses." },
      ],
    },
    longrange: {
      lead: "De langetermijnweergave rekt de verwachting op tot 35 dagen voor jouw plaats met een ensemble – vele modelruns tegelijk – en toont vooral hoe betrouwbaar die is. Een breder wordende betrouwbaarheidskegel maakt duidelijk dat het verre einde een signaal is, geen belofte, zodat je kunt plannen zonder te veel op de laatste weken te vertrouwen. Drie thema's:",
      groups: [
        { label: "Trend tot 35 dagen", text: "Ensemble-temperatuurtrend tot 35 dagen, om de vorm van de komende weken te zien in plaats van één deterministische lijn." },
        { label: "Neerslagvooruitzicht", text: "De natte/droge tendens over de periode, om langdurige regenachtige of stabiele fasen vroeg te herkennen." },
        { label: "Betrouwbaarheid", text: "Een kegel die met de vooruitzichttermijn breder wordt en eerlijk toont waar de verwachting stevig is en waar het slechts een trend is." },
      ],
    },
    map: {
      lead: "De weerkaart legt de geanimeerde neerslagradar plus lagen voor wind, temperatuur en bewolking over een interactieve wereldwijde basiskaart die je kunt verschuiven en zoomen. Basiskaartstijl en weerlaag staan los van elkaar, en elke weergave is een deelbare link – stuur iemand precies de kaart die je bekijkt. Drie thema's:",
      groups: [
        { label: "Lagen", text: "Geanimeerde neerslagradar plus lagen voor wind, temperatuur en bewolking die je over elke regio kunt inschakelen om het patroon te zien, niet slechts één punt." },
        { label: "Steden", text: "Stadsmarkeringen met live-omstandigheden, zodat de kaart tegelijk als een snelle blik op meerdere steden dient." },
        { label: "Deelbare weergaven", text: "Stijl, laag en gemarkeerde steden zijn in de URL gecodeerd, zodat elke kaartstatus kan worden opgeslagen of gedeeld." },
      ],
    },
    outlook: {
      lead: "De weerkaartweergave toont het weer van een heel land op één interactieve kaart: schakel tussen temperatuur, neerslag, bewolking en wind, blader door vandaag, morgen en overmorgen en lees daaronder een driedaagse verwachting voor het land. Elk land en elke dag heeft een eigen deelbare URL. Drie thema's:",
      groups: [
        { label: "Landkaart en lagen", text: "Het hele land als één kaart, met lagen voor temperatuur, regen, bewolking en wind die je kunt omschakelen om het patroon in één oogopslag te zien." },
        { label: "Driedaagse verwachting", text: "Maxima, minima, omstandigheden en regenkans voor vandaag, morgen en overmorgen – de kaart en de tegels veranderen samen wanneer je van dag wisselt." },
        { label: "Deelbare links", text: "Elk land en elke dag heeft een eigen URL (bijvoorbeeld /weather-map-forecast/<land>/tomorrow), zodat een specifieke kaart kan worden opgeslagen of verstuurd." },
      ],
    },
    severe: {
      lead: "De weergave zwaar weer brengt de officiële waarschuwingen van nationale weerdiensten samen met een modelgebaseerde risico-inschatting voor jouw plaats, zodat één blik aangeeft of de komende uren aandacht vragen. Ze opent met de actieve waarschuwingen, daarna het onderliggende risico op onweer, wind en hitte. Drie thema's:",
      groups: [
        { label: "Officiële waarschuwingen", text: "Actieve waarschuwingen afkomstig van nationale diensten (DWD, NWS, JMA en MeteoAlarm in heel Europa), met hun ernst en het tijdvenster dat ze bestrijken." },
        { label: "Onweers- en windrisico", text: "Een modelgebaseerde inschatting van onweersenergie en het potentieel voor schadelijke wind, om het risico te zien groeien voordat een waarschuwing wordt uitgegeven." },
        { label: "Hitte en meer", text: "Hittestress en andere gevaarsignalen die de officiële waarschuwingen aanvullen voor een completer beeld." },
      ],
    },
    travel: {
      lead: "De reisweergave beantwoordt een andere vraag dan een gewone verwachting: niet hoe het weer hier is, maar waar het nu goed is. Ze rangschikt steden, stranden en skigebieden op basis van live-omstandigheden en laat je kandidaten vergelijken, zodat de bestemming naar jou toe komt. Drie thema's:",
      groups: [
        { label: "Nu het beste", text: "Live snelkeuzes voor “beste weer vandaag” onder steden, stranden en skigebieden, zodat een zonnige bestemming meteen naar boven komt." },
        { label: "Vergelijken", text: "Zet kandidaat-bestemmingen naast elkaar op de criteria die voor een reis tellen – warmte, zon en regen." },
        { label: "In de buurt en ontdekken", text: "Ontdek plaatsen dicht bij een interessepunt, gerangschikt naar hoe aangenaam het weer is om buiten te zijn." },
      ],
    },
    copilot: {
      lead: "De weercopiloot laat je in gewone taal naar de verwachting vragen – “heb ik vanmiddag een paraplu nodig?”, “wat is deze week de beste dag om de schutting te schilderen?” – en antwoordt op basis van live-modelgegevens in plaats van je een grafiek te laten lezen. Naast antwoorden reikt hij praktische aanbevelingen voor je dag aan. Drie thema's:",
      groups: [
        { label: "Vraag van alles", text: "Vragen in gewone taal over temperatuur, regen, wind of het beste moment voor een activiteit, direct beantwoord." },
        { label: "Onderbouwde antwoorden", text: "De antwoorden berusten op dezelfde live-weermodelgegevens als de rest van de app, niet op gissingen." },
        { label: "Aanbevelingen", text: "Praktische suggesties voor de dag – wanneer erop uit, wat mee te nemen – afgeleid uit de actuele verwachting." },
      ],
    },
  },
  pl: {
    "air-quality": {
      lead: "Widok jakości powietrza zamienia surowe odczyty zanieczyszczeń w jeden wskaźnik zorientowany na zdrowie, aby jednym rzutem oka zdecydować, czy wietrzyć, iść pobiegać, czy zatrzymać w domu osoby wrażliwe. Zaczyna od wskaźnika ogólnego, a potem przechodzi do zanieczyszczenia, które go wyznacza. Trzy rzeczy do sprawdzenia:",
      groups: [
        { label: "Wskaźnik ogólny", text: "Europejski Indeks Jakości Powietrza klasyfikuje powietrze od dobrego do skrajnie złego, łącząc główne zanieczyszczenia w jedną liczbę, na której można polegać." },
        { label: "Dominujące zanieczyszczenie", text: "Zanieczyszczenie, które najbardziej podnosi wskaźnik – zwykle PM2,5, ozon lub dwutlenek azotu – abyś wiedział, czym naprawdę oddychasz." },
        { label: "Trend 24-godzinny", text: "Jak powietrze zmieniło się w ciągu ostatniej doby, aby odróżnić poprawę od pogarszającej się sytuacji." },
      ],
    },
    pollen: {
      lead: "Prognoza pyłkowa pokazuje, ile pyłku głównych roślin alergennych znajduje się w powietrzu, aby osoby z katarem siennym planowały dzień według stężeń, a nie były zaskakiwane. Obejmuje Europę dzięki modelowi jakości powietrza CAMS. Trzy rzeczy do sprawdzenia:",
      groups: [
        { label: "Który pyłek ma wysokie stężenie", text: "Pyłki traw, brzozy, olszy, bylicy, ambrozji i oliwki są śledzone osobno, więc widzisz dokładnie, który alergen wywołuje dziś objawy." },
        { label: "Dzisiejszy poziom ryzyka", text: "Każdy rodzaj pyłku ma skalę od niskiego do bardzo wysokiego, co zamienia surowe liczby ziaren w ryzyko alergiczne, na które można od razu zareagować." },
        { label: "Najbliższe dni", text: "Kilkudniowa prognoza pokazuje, czy stężenia rosną, czy słabną – pomaga zaplanować leki, pranie i zajęcia na zewnątrz." },
      ],
    },
    aviation: {
      lead: "Widok pogody lotniczej sprowadza prognozę dla lotniska lub dowolnych współrzędnych do sygnałów, które pilot sprawdza przed lotem: kategorii lotu, tego, co ją wyznacza, oraz wiatru, w którym faktycznie wylądujesz. Każda wartość jest obliczana na żywo z najnowszego przebiegu modelu przez Open-Meteo i pogrupowana w trzy tematy:",
      groups: [
        { label: "Kategoria lotu", text: "VFR, MVFR, IFR lub LIFR na podstawie szacowanej podstawy chmur i widzialności; tablica zawsze pokazuje bardziej ograniczającą z dwóch." },
        { label: "Podstawa chmur i widzialność", text: "Wysokość podstawy chmur i widzialność pozioma – dwie wielkości, które decydują, czy lot pozostaje z widocznością, czy przechodzi na przyrządy." },
        { label: "Wiatr i ciśnienie", text: "Wiatr przyziemny i porywy z kontekstem wiatru bocznego dla pasa, a także ciśnienie QNH do nastawienia wysokościomierza." },
      ],
    },
    climate: {
      lead: "Widok klimatu pokazuje wieloletnie średnie danego miejsca: jak wygląda typowy miesiąc, a nie tylko najbliższe dni. To tło, które podpowiada, czy dziś jest nietypowo ciepło, mokro czy spokojnie, zbudowane na dekadach danych reanalizy. Trzy tematy:",
      groups: [
        { label: "Normy temperatury", text: "Średnia temperatura każdego miesiąca w ciągu roku, aby jednym spojrzeniem uchwycić sezonowy kształt miejsca." },
        { label: "Opady i miesiące mokre", text: "Typowe opady w poszczególnych miesiącach, dzięki czemu mokra i sucha część roku od razu się wyróżniają – kluczowe przy planowaniu podróży i prac na zewnątrz." },
        { label: "Rekordy i dni charakterystyczne", text: "Najcieplejszy, najzimniejszy i najbardziej deszczowy pojedynczy dzień okresu referencyjnego, a do tego, ile dni upalnych, dni z przymrozkiem i nocy tropikalnych przynosi typowy rok." },
      ],
    },
    history: {
      lead: "Widok historii spogląda wstecz na ostatnie tygodnie pogody danego miejsca: dobowe maksima, minima i opady, które rzeczywiście wystąpiły, z wyróżnieniem najcieplejszych, najchłodniejszych i najbardziej deszczowych dni. To kontekst, który mówi, czy miniony okres był nietypowy i na czym opiera się prognoza. Trzy tematy:",
      groups: [
        { label: "Maksima i minima", text: "Niedawna seria dobowych temperatur maksymalnych i minimalnych dla twojej dokładnej lokalizacji – ostatnie tygodnie na jednym spojrzeniu." },
        { label: "Opady", text: "Ile deszczu faktycznie spadło w danym okresie, aby ocenić, czy była to faza mokra, czy sucha." },
        { label: "Wyróżniające się dni", text: "Najcieplejsze, najchłodniejsze i najbardziej deszczowe dni okresu wyróżnione wprost, bez przeszukiwania wykresu." },
      ],
    },
    hourly: {
      lead: "Widok godzinowy rozkłada najbliższe 48 godzin, godzina po godzinie: to rozdzielczość potrzebna, by zaplanować dojazd, bieg czy pracę na zewnątrz wokół deszczu i wiatru. Zwarty pasek otwiera do szybkiego przeglądu; dalej następuje pełna, eksportowalna tabela ze wszystkimi polami. Trzy tematy:",
      groups: [
        { label: "Temperatura co godzinę", text: "Temperatura rzeczywista i odczuwalna dla każdej z najbliższych 48 godzin, aby dokładnie zobaczyć, kiedy się ociepla lub ochładza." },
        { label: "Moment deszczu", text: "Prawdopodobieństwo i ilość deszczu godzina po godzinie – różnica między zaskoczeniem a odczekaniem dziesięciu minut." },
        { label: "Wiatr i eksport", text: "Prędkość wiatru i porywy co godzinę, a w pełnej tabeli także ciśnienie, wilgotność, zachmurzenie, widzialność i indeks UV – z eksportem do CSV, JSON, XML lub PDF na potrzeby własnych analiz." },
      ],
    },
    longrange: {
      lead: "Widok długoterminowy wydłuża prognozę do 35 dni dla twojego miejsca za pomocą zespołu (ensemble) – wielu przebiegów modelu naraz – i, co najważniejsze, pokazuje, jak bardzo jest pewna. Poszerzający się stożek pewności jasno pokazuje, że odległy termin to sygnał, a nie obietnica, dzięki czemu można planować, nie ufając nadmiernie ostatnim tygodniom. Trzy tematy:",
      groups: [
        { label: "Trend do 35 dni", text: "Zespołowy trend temperatury do 35 dni, aby uchwycić kształt nadchodzących tygodni zamiast pojedynczej deterministycznej krzywej." },
        { label: "Perspektywa opadów", text: "Tendencja mokro/sucho w całym okresie, aby wcześnie dostrzec przedłużające się fazy deszczowe lub stabilne." },
        { label: "Pewność", text: "Stożek poszerzający się wraz z terminem, uczciwie pokazujący, gdzie prognoza jest pewna, a gdzie to tylko trend." },
      ],
    },
    map: {
      lead: "Mapa pogodowa nakłada animowany radar opadów oraz warstwy wiatru, temperatury i zachmurzenia na interaktywną, ogólnoświatową mapę bazową, którą można przesuwać i przybliżać. Styl mapy bazowej i warstwa pogodowa są niezależne, a każdy widok to link do udostępnienia – wyślij komuś dokładnie tę mapę, którą oglądasz. Trzy tematy:",
      groups: [
        { label: "Warstwy", text: "Animowany radar opadów oraz warstwy wiatru, temperatury i zachmurzenia, które można włączyć nad dowolnym regionem, aby zobaczyć wzorzec, a nie tylko jeden punkt." },
        { label: "Miasta", text: "Znaczniki miast z warunkami na żywo, dzięki czemu mapa służy też jako szybki przegląd wielu miast." },
        { label: "Widoki do udostępnienia", text: "Styl, warstwa i wyróżnione miasta są zakodowane w adresie URL, więc dowolny stan mapy można zapisać lub udostępnić." },
      ],
    },
    outlook: {
      lead: "Widok mapy prognozy pokazuje pogodę całego kraju na jednej interaktywnej mapie: przełączaj między temperaturą, opadami, zachmurzeniem i wiatrem, przechodź przez dzisiaj, jutro i pojutrze oraz odczytaj poniżej trzydniową prognozę dla kraju. Każdy kraj i dzień ma własny adres URL do udostępnienia. Trzy tematy:",
      groups: [
        { label: "Mapa kraju i warstwy", text: "Cały kraj jako jedna mapa, z warstwami temperatury, deszczu, zachmurzenia i wiatru, które możesz przełączać, aby zobaczyć układ jednym spojrzeniem." },
        { label: "Trzydniowa prognoza", text: "Maksima, minima, warunki i szansa na deszcz na dzisiaj, jutro i pojutrze – mapa i kafelki zmieniają się razem, gdy zmieniasz dzień." },
        { label: "Linki do udostępnienia", text: "Każdy kraj i dzień ma własny adres URL (na przykład /weather-map-forecast/<kraj>/tomorrow), więc konkretną mapę można zapisać lub wysłać." },
      ],
    },
    severe: {
      lead: "Widok gwałtownej pogody łączy oficjalne ostrzeżenia krajowych służb meteorologicznych z opartym na modelach odczytem ryzyka dla twojego miejsca, aby jedno spojrzenie mówiło, czy najbliższe godziny wymagają uwagi. Zaczyna od aktywnych ostrzeżeń, a potem przechodzi do leżącego u podstaw ryzyka burz, wiatru i upału. Trzy tematy:",
      groups: [
        { label: "Ostrzeżenia oficjalne", text: "Aktywne ostrzeżenia pochodzące ze służb krajowych (DWD, NWS, JMA oraz MeteoAlarm w całej Europie), z ich stopniem zagrożenia i oknem czasowym, które obejmują." },
        { label: "Ryzyko burz i wiatru", text: "Oparty na modelach odczyt energii burzowej i potencjału szkodliwego wiatru, aby zobaczyć rosnące ryzyko, zanim zostanie wydane ostrzeżenie." },
        { label: "Upał i więcej", text: "Stres cieplny i inne sygnały zagrożenia, które uzupełniają oficjalne ostrzeżenia, dając pełniejszy obraz." },
      ],
    },
    travel: {
      lead: "Widok podróży odpowiada na inne pytanie niż zwykła prognoza: nie jaka pogoda jest tutaj, ale gdzie jest teraz dobrze. Klasyfikuje miasta, plaże i ośrodki narciarskie według warunków na żywo i pozwala porównać kandydatów, tak że cel przychodzi do ciebie. Trzy tematy:",
      groups: [
        { label: "Teraz najlepiej", text: "Szybkie propozycje „najlepsza pogoda dziś” na żywo wśród miast, plaż i ośrodków narciarskich, aby słoneczny cel pojawił się natychmiast." },
        { label: "Porównaj", text: "Zestaw rozważane kierunki obok siebie według kryteriów istotnych dla podróży – ciepła, słońca i deszczu." },
        { label: "W pobliżu i odkrywanie", text: "Odkryj miejsca w pobliżu wybranego punktu, uszeregowane według tego, jak przyjemna jest pogoda do przebywania na zewnątrz." },
      ],
    },
    copilot: {
      lead: "Copilot pogodowy pozwala pytać o prognozę zwykłym językiem – „czy będzie mi po południu potrzebny parasol?”, „który dzień w tym tygodniu jest najlepszy na pomalowanie płotu?” – i odpowiada na podstawie danych modelu na żywo, zamiast kazać ci czytać wykres. Obok odpowiedzi podsuwa praktyczne zalecenia na twój dzień. Trzy tematy:",
      groups: [
        { label: "Pytaj o wszystko", text: "Pytania zwykłym językiem o temperaturę, deszcz, wiatr lub najlepszy moment na aktywność, z bezpośrednią odpowiedzią." },
        { label: "Ugruntowane odpowiedzi", text: "Odpowiedzi opierają się na tych samych danych modeli pogodowych na żywo co reszta aplikacji, a nie na domysłach." },
        { label: "Zalecenia", text: "Praktyczne sugestie na dzień – kiedy wyjść, co zabrać – wyprowadzone z bieżącej prognozy." },
      ],
    },
  },
  ru: {
    "air-quality": {
      lead: "Раздел качества воздуха превращает сырые показатели загрязнителей в единый индекс, ориентированный на здоровье, чтобы с одного взгляда решить, стоит ли проветривать, идти на пробежку или оставить дома тех, кто чувствителен. Сначала общий индекс, затем определяющий его загрязнитель. Три вещи, которые стоит проверить:",
      groups: [
        { label: "Общий индекс", text: "Европейский индекс качества воздуха делит воздух от хорошего до крайне плохого, объединяя основные загрязнители в одно понятное значение." },
        { label: "Преобладающий загрязнитель", text: "Загрязнитель, который сильнее всего поднимает индекс — обычно PM2,5, озон или диоксид азота — чтобы понимать, чем вы действительно дышите." },
        { label: "Динамика за 24 часа", text: "Как воздух изменился за сутки: становится ли чище или наоборот." },
      ],
    },
    pollen: {
      lead: "Прогноз пыльцы показывает, сколько пыльцы основных аллергенных растений содержится в воздухе, чтобы людям с поллинозом планировать день по концентрации, а не сталкиваться с обострением врасплох. Охватывает Европу на основе модели качества воздуха CAMS. Три вещи, которые стоит проверить:",
      groups: [
        { label: "Какая пыльца высока", text: "Пыльца злаков, берёзы, ольхи, полыни, амброзии и оливы отслеживается отдельно, поэтому видно, какой именно аллерген вызывает симптомы сегодня." },
        { label: "Уровень риска на сегодня", text: "Каждый тип пыльцы разбит на уровни от низкого до очень высокого — сырые значения превращаются в понятный аллергический риск." },
        { label: "Ближайшие дни", text: "Многодневный прогноз показывает, растёт концентрация или спадает: удобно планировать приём лекарств, стирку и занятия на улице." },
      ],
    },
    aviation: {
      lead: "Представление авиапогоды сводит прогноз для аэродрома или любых координат к сигналам, которые пилот просматривает перед вылетом: категория полёта, что её определяет и ветер, в котором вы действительно приземлитесь. Каждое значение рассчитывается в реальном времени по последнему прогону модели через Open-Meteo и сгруппировано в три темы:",
      groups: [
        { label: "Категория полёта", text: "VFR, MVFR, IFR или LIFR по оценённой нижней границе облаков и видимости; панель всегда показывает более ограничивающую из двух." },
        { label: "Нижняя граница облаков и видимость", text: "Высота нижней границы облаков и горизонтальная видимость — два параметра, определяющих, остаётся ли полёт визуальным или переходит на приборы." },
        { label: "Ветер и давление", text: "Приземный ветер и порывы с контекстом бокового ветра для полосы, а также давление QNH для установки высотомера." },
      ],
    },
    climate: {
      lead: "Представление климата показывает многолетние средние места: каким выглядит типичный месяц, а не только ближайшие дни. Это фон, который подсказывает, необычно ли сегодня тепло, влажно или спокойно, и строится на десятилетиях данных реанализа. Три темы:",
      groups: [
        { label: "Нормы температуры", text: "Средняя температура каждого месяца в течение года, чтобы одним взглядом уловить сезонную форму места." },
        { label: "Дожди и влажные месяцы", text: "Типичные осадки для каждого месяца, так что влажная и сухая части года сразу заметны — ключ к планированию поездок и работ на открытом воздухе." },
        { label: "Рекорды и характерные дни", text: "Самый тёплый, самый холодный и самый дождливый день базового периода, а также сколько жарких дней, морозных дней и тропических ночей бывает в типичном году." },
      ],
    },
    history: {
      lead: "Представление истории оглядывается на последние недели погоды места: суточные максимумы, минимумы и осадки, которые действительно были, с выделением самых тёплых, самых холодных и самых дождливых дней. Это контекст, который говорит, был ли прошедший период необычным и на чём строится прогноз. Три темы:",
      groups: [
        { label: "Максимумы и минимумы", text: "Недавний ряд суточных максимальных и минимальных температур для вашего точного местоположения — последние недели одним взглядом." },
        { label: "Осадки", text: "Сколько дождя действительно выпало за период, чтобы оценить, была ли это влажная или сухая фаза." },
        { label: "Заметные дни", text: "Самые тёплые, самые холодные и самые дождливые дни периода выделены напрямую, без поиска по графику." },
      ],
    },
    hourly: {
      lead: "Почасовое представление раскладывает ближайшие 48 часов, час за часом: разрешение, необходимое, чтобы вписать поездку, пробежку или работу на улице между дождём и ветром. Компактная полоса открывает для быстрого просмотра; далее следует полная экспортируемая таблица со всеми полями. Три темы:",
      groups: [
        { label: "Температура по часам", text: "Фактическая и ощущаемая температура для каждого из ближайших 48 часов, чтобы точно видеть, когда теплеет или холодает." },
        { label: "Время дождя", text: "Вероятность и количество дождя час за часом — разница между тем, чтобы попасть под дождь и подождать десять минут." },
        { label: "Ветер и экспорт", text: "Скорость ветра и порывы по часам, а также давление, влажность, облачность, видимость и УФ-индекс в полной таблице — с экспортом в CSV, JSON, XML или PDF для собственного анализа." },
      ],
    },
    longrange: {
      lead: "Долгосрочное представление продлевает прогноз до 35 дней для вашего места с помощью ансамбля — множества прогонов модели сразу — и, главное, показывает, насколько он уверен. Расширяющийся конус доверия ясно показывает, что дальний срок — это сигнал, а не обещание, чтобы планировать, не слишком полагаясь на последние недели. Три темы:",
      groups: [
        { label: "Тренд до 35 дней", text: "Ансамблевый тренд температуры до 35 дней, чтобы уловить форму предстоящих недель вместо единственной детерминированной кривой." },
        { label: "Перспектива осадков", text: "Тенденция влажно/сухо на протяжении периода, чтобы рано заметить длительные дождливые или устойчивые фазы." },
        { label: "Доверие", text: "Конус, расширяющийся со сроком, честно показывающий, где прогноз надёжен, а где это лишь тенденция." },
      ],
    },
    map: {
      lead: "Погодная карта накладывает анимированный радар осадков, а также слои ветра, температуры и облачности на интерактивную всемирную базовую карту, которую можно перемещать и приближать. Стиль базовой карты и погодный слой независимы, и каждый вид — это ссылка для обмена: отправьте кому-нибудь именно ту карту, которую вы смотрите. Три темы:",
      groups: [
        { label: "Слои", text: "Анимированный радар осадков, а также слои ветра, температуры и облачности, которые можно включить над любым регионом, чтобы увидеть картину, а не только одну точку." },
        { label: "Города", text: "Маркеры городов с условиями в реальном времени, так что карта служит и быстрым обзором нескольких городов." },
        { label: "Виды для обмена", text: "Стиль, слой и выделенные города закодированы в URL, так что любое состояние карты можно сохранить или отправить." },
      ],
    },
    outlook: {
      lead: "Представление карты прогноза показывает погоду целой страны на одной интерактивной карте: переключайтесь между температурой, осадками, облачностью и ветром, листайте сегодня, завтра и послезавтра и читайте ниже трёхдневный прогноз для страны. У каждой страны и дня свой URL для обмена. Три темы:",
      groups: [
        { label: "Карта страны и слои", text: "Вся страна как одна карта со слоями температуры, дождя, облачности и ветра, которые можно переключать, чтобы увидеть картину одним взглядом." },
        { label: "Трёхдневный прогноз", text: "Максимумы, минимумы, условия и вероятность дождя на сегодня, завтра и послезавтра — карта и карточки меняются вместе, когда вы меняете день." },
        { label: "Ссылки для обмена", text: "У каждой страны и дня свой URL (например, /weather-map-forecast/<страна>/tomorrow), так что конкретную карту можно сохранить или отправить." },
      ],
    },
    severe: {
      lead: "Представление опасной погоды сводит воедино официальные предупреждения национальных метеослужб и модельную оценку риска для вашего места, так что один взгляд говорит, требуют ли ближайшие часы внимания. Оно начинается с активных предупреждений, затем — базовый риск гроз, ветра и жары. Три темы:",
      groups: [
        { label: "Официальные предупреждения", text: "Активные предупреждения от национальных служб (DWD, NWS, JMA и MeteoAlarm по всей Европе), с их серьёзностью и временным окном, которое они охватывают." },
        { label: "Риск гроз и ветра", text: "Модельная оценка энергии гроз и потенциала ущербного ветра, чтобы увидеть растущий риск ещё до выпуска предупреждения." },
        { label: "Жара и другое", text: "Тепловой стресс и другие сигналы опасности, дополняющие официальные предупреждения для более полной картины." },
      ],
    },
    travel: {
      lead: "Представление путешествий отвечает на другой вопрос, чем обычный прогноз: не какая погода здесь, а где хорошо прямо сейчас. Оно ранжирует города, пляжи и горнолыжные курорты по условиям в реальном времени и позволяет сравнивать кандидатов, так что направление приходит к вам. Три темы:",
      groups: [
        { label: "Сейчас лучше всего", text: "Быстрые подборки «лучшая погода сегодня» в реальном времени среди городов, пляжей и горнолыжных курортов, чтобы солнечное направление появилось мгновенно." },
        { label: "Сравнить", text: "Поставьте города-кандидаты рядом по критериям, важным для поездки, — тепло, солнце и дождь." },
        { label: "Рядом и исследование", text: "Откройте места рядом с точкой интереса, ранжированные по тому, насколько приятна погода для пребывания на улице." },
      ],
    },
    copilot: {
      lead: "Погодный копилот позволяет спрашивать о прогнозе обычным языком — «нужен ли мне сегодня днём зонт?», «какой день на этой неделе лучший, чтобы покрасить забор?» — и отвечает по данным модели в реальном времени, вместо того чтобы заставлять читать график. Наряду с ответами он предлагает практические рекомендации на ваш день. Три темы:",
      groups: [
        { label: "Спрашивайте о чём угодно", text: "Вопросы обычным языком о температуре, дожде, ветре или лучшем времени для активности с прямым ответом." },
        { label: "Обоснованные ответы", text: "Ответы опираются на те же данные погодных моделей в реальном времени, что и остальное приложение, а не на догадки." },
        { label: "Рекомендации", text: "Практические подсказки на день — когда выходить, что взять — выведенные из текущего прогноза." },
      ],
    },
  },
  uk: {
    "air-quality": {
      lead: "Розділ якості повітря перетворює сирі показники забруднювачів на єдиний індекс, орієнтований на здоров'я, щоб одним поглядом вирішити, чи провітрювати, чи йти на пробіжку, чи залишити вдома чутливих людей. Спершу загальний індекс, потім забруднювач, що його визначає. Три речі, які варто перевірити:",
      groups: [
        { label: "Загальний індекс", text: "Європейський індекс якості повітря поділяє повітря від доброго до вкрай поганого, поєднуючи основні забруднювачі в одне зрозуміле значення." },
        { label: "Переважний забруднювач", text: "Забруднювач, що найбільше піднімає індекс — зазвичай PM2,5, озон або діоксид азоту — щоб розуміти, чим ви справді дихаєте." },
        { label: "Динаміка за 24 години", text: "Як повітря змінилося за добу: стає чистішим чи навпаки." },
      ],
    },
    pollen: {
      lead: "Прогноз пилку показує, скільки пилку основних алергенних рослин у повітрі, щоб людям з полінозом планувати день за концентрацією, а не стикатися із загостренням зненацька. Охоплює Європу на основі моделі якості повітря CAMS. Три речі, які варто перевірити:",
      groups: [
        { label: "Якого пилку багато", text: "Пилок злаків, берези, вільхи, полину, амброзії та оливи відстежується окремо, тож видно, який саме алерген спричиняє симптоми сьогодні." },
        { label: "Рівень ризику на сьогодні", text: "Кожен тип пилку поділено на рівні від низького до дуже високого — сирі значення стають зрозумілим алергічним ризиком." },
        { label: "Найближчі дні", text: "Багатоденний прогноз показує, зростає концентрація чи спадає: зручно планувати ліки, прання та справи надворі." },
      ],
    },
    aviation: {
      lead: "Подання авіапогоди зводить прогноз для аеродрому чи будь-яких координат до сигналів, які пілот переглядає перед вильотом: категорія польотів, чинник, що її визначає, і вітер, за якого ви справді сідатимете. Кожне значення обчислюється в реальному часі за останнім прогоном моделі через Open-Meteo і згруповане у три теми:",
      groups: [
        { label: "Категорія польоту", text: "VFR, MVFR, IFR або LIFR за оціненою нижньою межею хмар і видимістю; панель завжди показує більш обмежувальну з двох." },
        { label: "Нижня межа хмар і видимість", text: "Висота нижньої межі хмар і горизонтальна видимість — два параметри, що визначають, залишається політ візуальним чи переходить на прилади." },
        { label: "Вітер і тиск", text: "Приземний вітер і пориви з контекстом бічного вітру для смуги, а також тиск QNH для встановлення висотоміра." },
      ],
    },
    climate: {
      lead: "Подання клімату показує багаторічні середні місця: яким є типовий місяць, а не лише найближчі дні. Це тло, що підказує, чи сьогодні незвично тепло, волого чи спокійно, і будується на десятиліттях даних реаналізу. Три теми:",
      groups: [
        { label: "Норми температури", text: "Середня температура кожного місяця протягом року, щоб одним поглядом уловити сезонну форму місця." },
        { label: "Дощі та вологі місяці", text: "Типові опади для кожного місяця, тож вологий і сухий періоди року помітні одразу — ключ до планування подорожей і робіт надворі." },
        { label: "Рекорди та характерні дні", text: "Найтепліший, найхолодніший і найдощовіший день базового періоду, а також скільки спекотних днів, морозних днів і тропічних ночей буває у типовому році." },
      ],
    },
    history: {
      lead: "Подання історії озирається на останні тижні погоди місця: добові максимуми, мінімуми й опади, що справді були, з виділенням найтепліших, найхолодніших і найдощовіших днів. Це контекст, що каже, чи був минулий період незвичним і на чому будується прогноз. Три теми:",
      groups: [
        { label: "Максимуми й мінімуми", text: "Нещодавній ряд добових максимальних і мінімальних температур для вашого точного розташування — останні тижні одним поглядом." },
        { label: "Опади", text: "Скільки дощу справді випало за період, щоб оцінити, була це волога чи суха фаза." },
        { label: "Помітні дні", text: "Найтепліші, найхолодніші та найдощовіші дні періоду виділені прямо, без пошуку по графіку." },
      ],
    },
    hourly: {
      lead: "Погодинне подання розкладає найближчі 48 годин, годину за годиною: роздільність, потрібна, щоб вписати поїздку, пробіжку чи роботу надворі між дощем і вітром. Компактна смуга — для швидкого перегляду; далі йде повна експортована таблиця з усіма полями. Три теми:",
      groups: [
        { label: "Температура за годинами", text: "Фактична й відчутна температура для кожної з найближчих 48 годин, щоб точно бачити, коли теплішає або холоднішає." },
        { label: "Час дощу", text: "Імовірність і кількість дощу година за годиною — різниця між тим, щоб потрапити під дощ і зачекати десять хвилин." },
        { label: "Вітер та експорт", text: "Швидкість вітру та пориви за годинами, а також тиск, вологість, хмарність, видимість і УФ-індекс у повній таблиці — з експортом у CSV, JSON, XML або PDF для власного аналізу." },
      ],
    },
    longrange: {
      lead: "Довгострокове подання продовжує прогноз до 35 днів для вашого місця за допомогою ансамблю — багатьох прогонів моделі водночас — і, головне, показує, наскільки він упевнений. Конус довіри, що розширюється, ясно показує, що далекий строк — це сигнал, а не обіцянка, щоб планувати, не надто покладаючись на віддалені тижні. Три теми:",
      groups: [
        { label: "Тренд до 35 днів", text: "Ансамблевий тренд температури до 35 днів, щоб уловити форму прийдешніх тижнів замість єдиної детермінованої кривої." },
        { label: "Тенденція опадів", text: "Тенденція волого/сухо протягом періоду, щоб рано помітити тривалі дощові або стабільні фази." },
        { label: "Довіра", text: "Конус, що розширюється зі строком, чесно показуючи, де прогноз надійний, а де це лише тенденція." },
      ],
    },
    map: {
      lead: "Погодна карта накладає анімований радар опадів, а також шари вітру, температури й хмарності на інтерактивну всесвітню базову карту, яку можна переміщати та наближати. Стиль базової карти й погодний шар незалежні, і кожен вигляд — це посилання для поширення: надішліть комусь саме ту карту, яку ви дивитеся. Три теми:",
      groups: [
        { label: "Шари", text: "Анімований радар опадів, а також шари вітру, температури й хмарності, які можна ввімкнути над будь-яким регіоном, щоб побачити картину, а не лише одну точку." },
        { label: "Міста", text: "Позначки міст з умовами в реальному часі, тож карта слугує й швидким оглядом кількох міст." },
        { label: "Карти для поширення", text: "Стиль, шар і виділені міста закодовані в URL, тож будь-який стан карти можна зберегти або надіслати." },
      ],
    },
    outlook: {
      lead: "Подання карти прогнозу показує погоду цілої країни на одній інтерактивній карті: перемикайтеся між температурою, опадами, хмарністю та вітром, гортайте сьогодні, завтра й післязавтра та читайте нижче тридобовий прогноз для країни. Кожна країна й день мають власний URL для поширення. Три теми:",
      groups: [
        { label: "Карта країни та шари", text: "Уся країна як одна карта з шарами температури, дощу, хмарності та вітру, які можна перемикати, щоб побачити картину одним поглядом." },
        { label: "Тридобовий прогноз", text: "Максимуми, мінімуми, умови та імовірність дощу на сьогодні, завтра й післязавтра — карта й картки змінюються разом, коли ви змінюєте день." },
        { label: "Посилання для поширення", text: "Кожна країна й день мають власний URL (наприклад, /weather-map-forecast/<країна>/tomorrow), тож конкретну карту можна зберегти або надіслати." },
      ],
    },
    severe: {
      lead: "Подання небезпечної погоди зводить докупи офіційні попередження національних метеослужб і модельну оцінку ризику для вашого місця, тож один погляд каже, чи потребують найближчі години уваги. Воно починається з активних попереджень, потім — базовий ризик гроз, вітру та спеки. Три теми:",
      groups: [
        { label: "Офіційні попередження", text: "Активні попередження від національних служб (DWD, NWS, JMA та MeteoAlarm по всій Європі), з їхнім рівнем небезпеки та строком дії." },
        { label: "Ризик гроз і вітру", text: "Модельна оцінка енергії гроз і потенціалу шкідливого вітру, щоб побачити зростання ризику ще до випуску попередження." },
        { label: "Спека та інше", text: "Тепловий стрес та інші сигнали небезпеки, що доповнюють офіційні попередження для повнішої картини." },
      ],
    },
    travel: {
      lead: "Подання подорожей відповідає на інше питання, ніж звичайний прогноз: не яка погода тут, а де добре просто зараз. Воно ранжує міста, пляжі та гірськолижні курорти за умовами в реальному часі й дає змогу порівнювати кандидатів, тож шукати напрямок самостійно не доводиться. Три теми:",
      groups: [
        { label: "Зараз найкраще", text: "Швидкі добірки «найкраща погода сьогодні» в реальному часі серед міст, пляжів і гірськолижних курортів, щоб сонячний напрямок з'явився миттєво." },
        { label: "Порівняти", text: "Поставте міста-кандидати поряд за критеріями, важливими для подорожі, — тепло, сонце й дощ." },
        { label: "Поруч і дослідження", text: "Відкрийте місця поблизу точки інтересу, ранжовані за тим, наскільки приємна погода для перебування надворі." },
      ],
    },
    copilot: {
      lead: "Погодний копілот дає змогу питати про прогноз звичайною мовою — «чи потрібна мені сьогодні по обіді парасолька?», «який день цього тижня найкращий, щоб пофарбувати паркан?» — і відповідає за даними моделі в реальному часі, замість змушувати читати графік. Поряд із відповідями він пропонує практичні рекомендації на ваш день. Три теми:",
      groups: [
        { label: "Питайте про будь-що", text: "Питання звичайною мовою про температуру, дощ, вітер або найкращий час для активності з прямою відповіддю." },
        { label: "Обґрунтовані відповіді", text: "Відповіді спираються на ті самі дані погодних моделей у реальному часі, що й решта застосунку, а не на здогади." },
        { label: "Рекомендації", text: "Практичні підказки на день — коли виходити, що взяти — виведені з поточного прогнозу." },
      ],
    },
  },
  ro: {
    "air-quality": {
      lead: "Vizualizarea calității aerului transformă valorile brute ale poluanților într-un singur indice orientat spre sănătate, ca să decizi dintr-o privire dacă aerisești, ieși la alergat sau ții în casă persoanele sensibile. Începe cu indicele general, apoi cu poluantul care îl determină. Trei lucruri de verificat:",
      groups: [
        { label: "Indicele general", text: "Indicele european al calității aerului încadrează aerul de la bun la extrem de slab, combinând principalii poluanți într-un singur număr util." },
        { label: "Poluantul dominant", text: "Poluantul care ridică cel mai mult indicele — de obicei PM2,5, ozon sau dioxid de azot — ca să știi ce respiri cu adevărat." },
        { label: "Tendința pe 24 de ore", text: "Cum s-a schimbat aerul în ultima zi, ca să distingi o ameliorare de o înrăutățire." },
      ],
    },
    pollen: {
      lead: "Prognoza de polen arată cât polen provenit de la principalele plante alergene se află în aer, ca persoanele cu febra fânului să își planifice ziua după concentrații, nu să fie luate prin surprindere. Acoperă Europa prin modelul de calitate a aerului CAMS. Trei lucruri de verificat:",
      groups: [
        { label: "Ce polen este ridicat", text: "Polenul de graminee, mesteacăn, arin, pelin, ambrozie și măslin este urmărit separat, așa că vezi exact ce alergen îți provoacă simptomele astăzi." },
        { label: "Nivelul de risc de azi", text: "Fiecare tip de polen este încadrat de la scăzut la foarte ridicat — valorile brute devin un nivel de risc alergic pe care îl poți folosi." },
        { label: "Zilele următoare", text: "O prognoză pe mai multe zile arată dacă valorile cresc sau scad — utilă pentru medicație, rufe și planuri în aer liber." },
      ],
    },
    aviation: {
      lead: "Vizualizarea meteo pentru aviație condensează prognoza pentru un aerodrom sau orice coordonată în semnalele pe care un pilot le verifică înainte de zbor: categoria de zbor, ce o determină și vântul în care vei ateriza de fapt. Fiecare valoare este calculată în timp real din cea mai recentă rulare a modelului prin Open-Meteo și grupată în trei teme:",
      groups: [
        { label: "Categoria de zbor", text: "VFR, MVFR, IFR sau LIFR în funcție de plafonul de nori estimat și vizibilitate; panoul afișează întotdeauna categoria cea mai restrictivă dintre cele două." },
        { label: "Plafon și vizibilitate", text: "Înălțimea bazei norilor și vizibilitatea orizontală, cei doi parametri care decid dacă un zbor rămâne la vedere sau trece pe instrumente." },
        { label: "Vânt și presiune", text: "Vântul la sol și rafalele cu componenta de vânt lateral pentru pistă, plus presiunea QNH pentru reglarea altimetrului." },
      ],
    },
    climate: {
      lead: "Vizualizarea climatică arată mediile de lungă durată ale unui loc: cum arată o lună tipică, nu doar zilele următoare. Este fundalul care indică dacă azi este neobișnuit de cald, umed sau calm și se bazează pe decenii de date de reanaliză. Trei teme:",
      groups: [
        { label: "Normale de temperatură", text: "Temperatura medie a fiecărei luni de-a lungul anului, pentru a surprinde dintr-o privire forma sezonieră a unui loc." },
        { label: "Ploaie și luni umede", text: "Precipitațiile tipice pentru fiecare lună, astfel încât partea umedă și cea secetoasă a anului să iasă în evidență — esențial pentru planificarea călătoriilor și a lucrărilor în aer liber." },
        { label: "Recorduri și zile caracteristice", text: "Cea mai caldă, cea mai rece și cea mai ploioasă zi din perioada de referință, plus câte zile caniculare, zile cu îngheț și nopți tropicale are un an obișnuit." },
      ],
    },
    history: {
      lead: "Vizualizarea istoricului privește înapoi la ultimele săptămâni de vreme ale unui loc: maximele, minimele și precipitațiile zilnice care au avut loc cu adevărat, cu cele mai calde, mai reci și mai ploioase zile evidențiate. Este contextul care spune dacă perioada trecută a fost neobișnuită și pe ce se bazează prognoza. Trei teme:",
      groups: [
        { label: "Maxime și minime", text: "Seria recentă a temperaturilor maxime și minime zilnice pentru locația ta exactă — ultimele săptămâni dintr-o privire." },
        { label: "Precipitații", text: "Cât de multă ploaie a căzut de fapt în perioadă, pentru a aprecia dacă a fost o fază umedă sau uscată." },
        { label: "Zile remarcabile", text: "Cele mai calde, mai reci și mai ploioase zile din perioadă evidențiate direct, fără a scotoci printr-un grafic." },
      ],
    },
    hourly: {
      lead: "Vizualizarea orară descompune următoarele 48 de ore, oră cu oră: rezoluția necesară pentru a potrivi un drum, o alergare sau o muncă în aer liber între ploaie și vânt. Pagina începe cu o bandă compactă, pentru o privire rapidă; urmează un tabel complet și exportabil, cu toate câmpurile. Trei teme:",
      groups: [
        { label: "Temperatura pe ore", text: "Temperatura reală și cea resimțită pentru fiecare dintre următoarele 48 de ore, pentru a vedea exact când se încălzește sau se răcește." },
        { label: "Momentul ploii", text: "Probabilitatea și cantitatea de ploaie oră cu oră — diferența dintre a fi prins pe nepregătite și a aștepta zece minute." },
        { label: "Vânt și export", text: "Viteza vântului și rafalele pe ore, plus presiune, umiditate, nori, vizibilitate și indice UV în tabelul complet — exportabil ca CSV, JSON, XML sau PDF pentru propriile analize." },
      ],
    },
    longrange: {
      lead: "Vizualizarea pe termen lung extinde perspectiva la 35 de zile pentru locul tău printr-un ansamblu — multe rulări ale modelului deodată — și, mai ales, arată cât de sigură este. Un con de încredere care se lărgește clarifică faptul că termenul îndepărtat este un semnal, nu o promisiune, pentru a planifica fără a te baza prea mult pe săptămânile îndepărtate. Trei teme:",
      groups: [
        { label: "Tendință la 35 de zile", text: "Tendința de temperatură a ansamblului până la 35 de zile, pentru a surprinde forma săptămânilor următoare în locul unei singure curbe deterministe." },
        { label: "Tendința precipitațiilor", text: "Tendința umed/uscat pe parcursul perioadei, pentru a observa devreme fazele ploioase sau stabile prelungite." },
        { label: "Încredere", text: "Un con care se lărgește cu termenul, arătând onest unde perspectiva este solidă și unde este doar o tendință." },
      ],
    },
    map: {
      lead: "Harta meteo așază radarul de precipitații animat plus straturile de vânt, temperatură și nori peste o hartă de bază mondială și interactivă pe care o poți deplasa și mări. Stilul hărții de bază și stratul meteo sunt independente, iar fiecare vizualizare este un link ce poate fi partajat — trimite cuiva exact harta pe care o privești. Trei teme:",
      groups: [
        { label: "Straturi", text: "Radar de precipitații animat plus straturi de vânt, temperatură și nori pe care le poți activa peste orice regiune pentru a vedea tiparul, nu doar un punct." },
        { label: "Orașe", text: "Marcatoare de orașe cu condiții în timp real, astfel încât harta servește și ca o privire rapidă asupra mai multor orașe." },
        { label: "Vizualizări partajabile", text: "Stilul, stratul și orașele evidențiate sunt codificate în URL, astfel încât orice stare a hărții poate fi salvată sau partajată." },
      ],
    },
    outlook: {
      lead: "Vizualizarea hărții de prognoză arată vremea unei țări întregi pe o singură hartă interactivă: comută între temperatură, precipitații, nori și vânt, parcurge azi, mâine și poimâine și citește dedesubt o prognoză pe trei zile pentru țară. Fiecare țară și zi are propriul URL partajabil. Trei teme:",
      groups: [
        { label: "Harta țării și straturi", text: "Toată țara ca o singură hartă, cu straturi de temperatură, ploaie, nori și vânt pe care le poți comuta pentru a vedea tiparul dintr-o privire." },
        { label: "Prognoză pe trei zile", text: "Maxime, minime, condiții și șansa de ploaie pentru azi, mâine și poimâine — harta și cardurile se schimbă împreună când schimbi ziua." },
        { label: "Linkuri partajabile", text: "Fiecare țară și zi are propriul URL (de exemplu, /weather-map-forecast/<țară>/tomorrow), astfel încât o hartă anume poate fi salvată sau trimisă." },
      ],
    },
    severe: {
      lead: "Vizualizarea fenomenelor severe reunește avertizările oficiale ale serviciilor meteorologice naționale și o evaluare a riscului bazată pe modele pentru locul tău, astfel încât o singură privire să spună dacă orele următoare cer atenție. Începe cu alertele active, apoi cu riscul de bază de furtună, vânt și caniculă. Trei teme:",
      groups: [
        { label: "Avertizări oficiale", text: "Avertizări active provenite de la serviciile naționale (DWD, NWS, JMA și MeteoAlarm în toată Europa), cu gravitatea și fereastra de timp pe care le acoperă." },
        { label: "Risc de furtună și vânt", text: "O evaluare, bazată pe modele, a energiei furtunilor și a potențialului de vânt distructiv, pentru a vedea riscul crescând înainte de emiterea unei avertizări." },
        { label: "Caniculă și altele", text: "Stresul termic și alte semnale de pericol care completează avertizările oficiale pentru o imagine mai completă." },
      ],
    },
    travel: {
      lead: "Vizualizarea pentru călătorii răspunde la o altă întrebare decât o prognoză obișnuită: nu cum e vremea aici, ci unde e bine chiar acum. Clasează orașe, plaje și stațiuni de schi după condițiile în timp real și îți permite să compari candidați, astfel încât destinația vine la tine. Trei teme:",
      groups: [
        { label: "Cel mai bine acum", text: "Selecții rapide „cea mai bună vreme azi” în timp real printre orașe, plaje și stațiuni de schi, astfel încât o destinație însorită să apară instantaneu." },
        { label: "Compară", text: "Așază destinații candidate una lângă alta după criteriile care contează pentru o călătorie — căldură, soare și ploaie." },
        { label: "În apropiere și explorare", text: "Descoperă locuri aproape de un punct de interes, clasate după cât de plăcută e vremea pentru a fi afară." },
      ],
    },
    copilot: {
      lead: "Copilotul meteo îți permite să întrebi despre prognoză în limbaj obișnuit — „am nevoie de umbrelă în această după-amiază?”, „care e cea mai bună zi din această săptămână pentru a vopsi gardul?” — și răspunde din date de model în timp real, în loc să te pună să citești un grafic. Alături de răspunsuri, oferă recomandări practice pentru ziua ta. Trei teme:",
      groups: [
        { label: "Întreabă orice", text: "Întrebări în limbaj obișnuit despre temperatură, ploaie, vânt sau cel mai bun moment pentru o activitate, cu răspuns direct." },
        { label: "Răspunsuri fundamentate", text: "Răspunsurile se bazează pe aceleași date de model meteo în timp real ca restul aplicației, nu pe presupuneri." },
        { label: "Recomandări", text: "Sugestii practice pentru zi — când să ieși, ce să iei — deduse din prognoza actuală." },
      ],
    },
  },
  sv: {
    "air-quality": {
      lead: "Luftkvalitetsvyn gör om råa föroreningsmätningar till ett enda hälsoinriktat index, så att du med en blick avgör om du ska vädra, ge dig ut och springa eller hålla känsliga familjemedlemmar inomhus. Den inleder med det samlade indexet och sedan det ämne som styr det. Tre saker att kolla:",
      groups: [
        { label: "Det samlade indexet", text: "Det europeiska luftkvalitetsindexet graderar luften från god till extremt dålig och väger samman de viktigaste föroreningarna till ett användbart tal." },
        { label: "Det dominerande ämnet", text: "Ämnet som driver indexet högst – oftast PM2,5, ozon eller kvävedioxid – så att du vet vad du faktiskt andas." },
        { label: "Trenden senaste dygnet", text: "Hur luften har förändrats det senaste dygnet, så du ser om läget klarnar eller försämras." },
      ],
    },
    pollen: {
      lead: "Pollenprognosen visar hur mycket pollen från de viktigaste allergiframkallande växterna som finns i luften, så att den som har hösnuva kan planera dagen efter halterna i stället för att bli överraskad. Den täcker Europa via luftkvalitetsmodellen CAMS. Tre saker att kolla:",
      groups: [
        { label: "Vilka pollen ligger högt", text: "Gräs-, björk-, al-, gråbo-, ambrosia- och olivpollen följs var för sig, så du ser exakt vilket allergen som ger besvär i dag." },
        { label: "Dagens risknivå", text: "Varje pollentyp graderas från låg till mycket hög, vilket gör råa haltvärden till en risknivå du kan rätta dig efter." },
        { label: "Dagarna framöver", text: "En flerdagarsprognos visar om halterna stiger eller avtar – bra för att tajma medicin, tvätt och utomhusplaner." },
      ],
    },
    aviation: {
      lead: "Flygvädervyn kokar ner prognosen för ett flygfält eller vilken koordinat som helst till de signaler en pilot går igenom före en flygning: flygkategorin, vad som styr den och vinden du faktiskt landar i. Varje värde beräknas i realtid från den senaste modellkörningen via Open-Meteo och grupperas i tre teman:",
      groups: [
        { label: "Flygkategori", text: "VFR, MVFR, IFR eller LIFR utifrån uppskattad molnbas och sikt; tavlan visar alltid den mest begränsande av de två." },
        { label: "Molnbas och sikt", text: "Molnbasens höjd och den horisontella sikten, de två storheter som avgör om en flygning förblir visuell eller övergår till instrumentflygning." },
        { label: "Vind och tryck", text: "Markvind och byar med sidvindskomponenten för banan, plus QNH-trycket för höjdmätarinställningen." },
      ],
    },
    climate: {
      lead: "Klimatvyn visar en plats långsiktiga medelvärden: hur en typisk månad ser ut, inte bara de närmaste dagarna. Det är bakgrunden som talar om ifall det är ovanligt varmt, blött eller lugnt idag, och den bygger på decennier av reanalysdata. Tre teman:",
      groups: [
        { label: "Temperaturnormaler", text: "Varje månads medeltemperatur över året, så att du med en blick fångar en plats säsongsform." },
        { label: "Regn och blöta månader", text: "Typisk nederbörd för varje månad, så att årets blöta och torra del framträder – avgörande för att planera resor och arbete utomhus." },
        { label: "Rekord och tröskeldagar", text: "De varmaste, kallaste och blötaste enskilda dagarna i referensperioden, plus hur många varma dagar, frostdagar och tropiska nätter ett typiskt år ger." },
      ],
    },
    history: {
      lead: "Historikvyn blickar tillbaka på vädret de senaste veckorna på en plats: de dygnsvisa max-, min- och nederbördsvärden som faktiskt inträffade, med de varmaste, kallaste och blötaste dagarna framlyfta. Det är sammanhanget som talar om ifall den gångna perioden var ovanlig och vad prognosen bygger vidare på. Tre teman:",
      groups: [
        { label: "Max och min", text: "Den senaste serien av dygnsvisa max- och mintemperaturer för din exakta plats – de senaste veckorna med en blick." },
        { label: "Nederbörd", text: "Hur mycket regn som faktiskt föll under perioden, för att bedöma om det var en blöt eller torr fas." },
        { label: "Utmärkande dagar", text: "Periodens varmaste, kallaste och blötaste dagar lyfts fram direkt, utan att gräva i ett diagram." },
      ],
    },
    hourly: {
      lead: "Timvyn bryter ner de kommande 48 timmarna, timme för timme: den upplösning du behöver för att passa in en resa, ett löppass eller arbete utomhus runt regn och vind. En kompakt remsa ger först en snabb överblick; därefter följer en fullständig, exporterbar tabell med alla fält. Tre teman:",
      groups: [
        { label: "Temperatur per timme", text: "Verklig och upplevd temperatur för var och en av de kommande 48 timmarna, för att exakt se när det blir varmare eller kallare." },
        { label: "Regnets tajmning", text: "Regnsannolikhet och -mängd timme för timme – skillnaden mellan att bli överraskad och att vänta tio minuter." },
        { label: "Vind och export", text: "Vindhastighet och vindbyar per timme, plus lufttryck, luftfuktighet, moln, sikt och UV i hela tabellen – exporterbar som CSV, JSON, XML eller PDF för egna analyser." },
      ],
    },
    longrange: {
      lead: "Långtidsvyn sträcker ut prognosen till 35 dagar för din plats med hjälp av en ensemble – många modellkörningar samtidigt – och visar framför allt hur säker den är. En konfidenskon som vidgas gör tydligt att den avlägsna horisonten är en signal, inte ett löfte, så att du kan planera utan att lita för mycket på de sista veckorna. Tre teman:",
      groups: [
        { label: "35-dagarstrend", text: "Ensemblens temperaturtrend upp till 35 dagar, för att fånga formen på de kommande veckorna i stället för en enda deterministisk linje." },
        { label: "Nederbördsutsikter", text: "Den blöta/torra tendensen över perioden, för att tidigt upptäcka utdragna regniga eller stabila faser." },
        { label: "Konfidens", text: "En kon som vidgas med horisonten och ärligt visar var prognosen är stabil och var den bara är en trend." },
      ],
    },
    map: {
      lead: "Väderkartan lägger den animerade nederbördsradarn plus lager för vind, temperatur och moln över en interaktiv världsomspännande baskarta som du kan panorera och zooma. Baskartans stil och väderlagret är oberoende, och varje vy är en delbar länk – skicka någon exakt den karta du tittar på. Tre teman:",
      groups: [
        { label: "Lager", text: "Animerad nederbördsradar plus lager för vind, temperatur och moln som du kan slå på över vilken region som helst för att se mönstret, inte bara en punkt." },
        { label: "Städer", text: "Stadsmarkörer med förhållanden i realtid, så att kartan även fungerar som en snabb överblick över flera städer." },
        { label: "Delbara vyer", text: "Stil, lager och markerade städer är kodade i URL:en, så att vilket kartläge som helst kan sparas eller delas." },
      ],
    },
    outlook: {
      lead: "Prognoskartvyn visar ett helt lands väder på en enda interaktiv karta: växla mellan temperatur, nederbörd, moln och vind, bläddra genom i dag, i morgon och i övermorgon och läs en tredagarsprognos för landet nedanför. Varje land och dag har en egen delbar URL. Tre teman:",
      groups: [
        { label: "Landskarta och lager", text: "Hela landet som en enda karta, med lager för temperatur, regn, moln och vind som du kan växla mellan för att se mönstret med en blick." },
        { label: "Tredagarsprognos", text: "Max, min, förhållanden och regnrisk för i dag, i morgon och i övermorgon – kartan och korten ändras tillsammans när du byter dag." },
        { label: "Delbara länkar", text: "Varje land och dag har en egen URL (till exempel /weather-map-forecast/<land>/tomorrow), så att en viss karta kan sparas eller skickas." },
      ],
    },
    severe: {
      lead: "Ovädersvyn samlar de officiella varningarna från nationella vädertjänster och en modellbaserad riskavläsning för din plats, så att en enda blick talar om ifall de kommande timmarna kräver uppmärksamhet. Den inleder med de aktiva varningarna, sedan den underliggande risken för åska, vind och värme. Tre teman:",
      groups: [
        { label: "Officiella varningar", text: "Aktiva varningar från nationella tjänster (DWD, NWS, JMA och MeteoAlarm i hela Europa), med deras allvarlighetsgrad och det tidsfönster de omfattar." },
        { label: "Åsk- och vindrisk", text: "En modellbaserad avläsning av åskenergi och potentialen för skadlig vind, för att se risken växa innan en varning utfärdas." },
        { label: "Värme och mer", text: "Värmestress och andra farosignaler som kompletterar de officiella varningarna för en fylligare bild." },
      ],
    },
    travel: {
      lead: "Resvyn besvarar en annan fråga än en vanlig prognos: inte hur vädret är här, utan var det är bra just nu. Den rangordnar städer, stränder och skidorter efter förhållanden i realtid och låter dig jämföra kandidater, så att destinationen kommer till dig. Tre teman:",
      groups: [
        { label: "Bäst just nu", text: "Snabbval för ”bäst väder idag” i realtid bland städer, stränder och skidorter, så att en solig destination dyker upp direkt." },
        { label: "Jämför", text: "Ställ kandidatdestinationer sida vid sida efter det som spelar roll för en resa – värme, sol och regn." },
        { label: "I närheten och utforska", text: "Upptäck platser nära en intressepunkt, rangordnade efter hur behagligt vädret är för att vara ute." },
      ],
    },
    copilot: {
      lead: "Vädercopiloten låter dig fråga om prognosen på vanligt språk – ”behöver jag ett paraply i eftermiddag?”, ”vilken är veckans bästa dag att måla staketet?” – och svarar utifrån modelldata i realtid i stället för att låta dig läsa ett diagram. Vid sidan av svaren ger den praktiska rekommendationer för din dag. Tre teman:",
      groups: [
        { label: "Fråga vad som helst", text: "Frågor på vanligt språk om temperatur, regn, vind eller bästa tidpunkten för en aktivitet, besvarade direkt." },
        { label: "Grundade svar", text: "Svaren bygger på samma väderdata i realtid som resten av appen, inte på gissningar." },
        { label: "Rekommendationer", text: "Praktiska förslag för dagen – när du ska ge dig ut, vad du ska ta med – härledda ur den aktuella prognosen." },
      ],
    },
  },
  el: {
    "air-quality": {
      lead: "Η προβολή ποιότητας αέρα μετατρέπει τις ακατέργαστες μετρήσεις ρύπων σε έναν ενιαίο δείκτη με έμφαση στην υγεία, ώστε να αποφασίζετε με μια ματιά αν θα αερίσετε, θα βγείτε για τρέξιμο ή θα κρατήσετε μέσα τα ευαίσθητα μέλη. Ξεκινά από τον συνολικό δείκτη και μετά από τον ρύπο που τον καθορίζει. Τρία πράγματα να ελέγξετε:",
      groups: [
        { label: "Ο συνολικός δείκτης", text: "Ο Ευρωπαϊκός Δείκτης Ποιότητας Αέρα κατατάσσει τον αέρα από καλό έως εξαιρετικά κακό, συνδυάζοντας τους κύριους ρύπους σε έναν αξιοποιήσιμο αριθμό." },
        { label: "Ο κυρίαρχος ρύπος", text: "Ο ρύπος που ανεβάζει περισσότερο τον δείκτη — συνήθως PM2,5, όζον ή διοξείδιο του αζώτου — για να ξέρετε τι αναπνέετε στην πραγματικότητα." },
        { label: "Η τάση 24 ωρών", text: "Πώς άλλαξε ο αέρας το τελευταίο εικοσιτετράωρο, ώστε να ξεχωρίσετε τη βελτίωση από την επιδείνωση." },
      ],
    },
    pollen: {
      lead: "Η πρόγνωση γύρης δείχνει πόση γύρη από τα βασικά αλλεργιογόνα φυτά υπάρχει στον αέρα, ώστε όσοι έχουν αλλεργική ρινίτιδα να οργανώνουν τη μέρα τους με βάση τις συγκεντρώσεις αντί να αιφνιδιάζονται. Καλύπτει την Ευρώπη μέσω του μοντέλου ποιότητας αέρα CAMS. Τρία πράγματα να ελέγξετε:",
      groups: [
        { label: "Ποια γύρη είναι υψηλή", text: "Η γύρη από αγρωστώδη, σημύδα, σκλήθρα, αρτεμισία, αμβροσία και ελιά καταγράφεται ξεχωριστά, ώστε να βλέπετε ακριβώς ποιο αλλεργιογόνο προκαλεί τα συμπτώματά σας σήμερα." },
        { label: "Το σημερινό επίπεδο κινδύνου", text: "Κάθε είδος γύρης κατατάσσεται από χαμηλό έως πολύ υψηλό, μετατρέποντας τις ακατέργαστες μετρήσεις σε αξιοποιήσιμο αλλεργικό κίνδυνο." },
        { label: "Οι επόμενες ημέρες", text: "Η πολυήμερη πρόγνωση δείχνει αν οι συγκεντρώσεις ανεβαίνουν ή υποχωρούν — χρήσιμο για φάρμακα, μπουγάδα και υπαίθρια σχέδια." },
      ],
    },
    aviation: {
      lead: "Η προβολή αεροπορικού καιρού συμπυκνώνει την πρόγνωση για ένα αεροδρόμιο ή οποιαδήποτε συντεταγμένη στα στοιχεία που ελέγχει ένας πιλότος πριν από μια πτήση: την κατηγορία πτήσης, τι την καθορίζει και τον άνεμο στον οποίο θα προσγειωθείτε πραγματικά. Κάθε τιμή υπολογίζεται ζωντανά από την πιο πρόσφατη εκτέλεση του μοντέλου μέσω Open-Meteo και ομαδοποιείται σε τρία θέματα:",
      groups: [
        { label: "Κατηγορία πτήσης", text: "VFR, MVFR, IFR ή LIFR με βάση την εκτιμώμενη βάση των νεφών και την ορατότητα· ο πίνακας δείχνει πάντα την πιο περιοριστική από τις δύο." },
        { label: "Βάση νεφών και ορατότητα", text: "Το ύψος της βάσης των νεφών και η οριζόντια ορατότητα, τα δύο μεγέθη που καθορίζουν αν μια πτήση παραμένει οπτική ή περνά στα όργανα." },
        { label: "Άνεμος και πίεση", text: "Επιφανειακός άνεμος και ριπές με πλαίσιο πλευρικού ανέμου για τον διάδρομο, καθώς και η πίεση QNH για τη ρύθμιση του υψομέτρου." },
      ],
    },
    climate: {
      lead: "Η προβολή κλίματος δείχνει τους μακροχρόνιους μέσους όρους ενός τόπου: πώς μοιάζει ένας τυπικός μήνας, όχι μόνο οι επόμενες μέρες. Είναι το υπόβαθρο που δείχνει αν σήμερα είναι ασυνήθιστα ζεστά, υγρά ή ήρεμα, και βασίζεται σε δεκαετίες δεδομένων επανανάλυσης. Τρία θέματα:",
      groups: [
        { label: "Κανονικές τιμές θερμοκρασίας", text: "Η μέση θερμοκρασία κάθε μήνα μέσα στο έτος, για να συλλάβετε με μια ματιά την εποχική μορφή ενός τόπου." },
        { label: "Βροχή και υγροί μήνες", text: "Τυπικές βροχοπτώσεις για κάθε μήνα, ώστε να ξεχωρίζει το υγρό και το ξηρό κομμάτι του έτους — καθοριστικό για τον σχεδιασμό ταξιδιών και εργασιών σε εξωτερικό χώρο." },
        { label: "Ρεκόρ και χαρακτηριστικές ημέρες", text: "Η θερμότερη, η ψυχρότερη και η βροχερότερη μεμονωμένη ημέρα της περιόδου αναφοράς, καθώς και πόσες θερμές ημέρες, ημέρες παγετού και τροπικές νύχτες φέρνει ένα τυπικό έτος." },
      ],
    },
    history: {
      lead: "Η προβολή ιστορικού κοιτάζει πίσω στις τελευταίες εβδομάδες καιρού ενός τόπου: τις ημερήσιες μέγιστες, ελάχιστες και βροχοπτώσεις που πράγματι συνέβησαν, με τις πιο ζεστές, πιο ψυχρές και πιο βροχερές ημέρες αναδεδειγμένες. Είναι το πλαίσιο που δείχνει αν η περασμένη περίοδος ήταν ασυνήθιστη και σε τι στηρίζεται η πρόγνωση. Τρία θέματα:",
      groups: [
        { label: "Μέγιστες και ελάχιστες", text: "Η πρόσφατη σειρά ημερήσιων μέγιστων και ελάχιστων θερμοκρασιών για την ακριβή σας τοποθεσία — οι τελευταίες εβδομάδες με μια ματιά." },
        { label: "Βροχόπτωση", text: "Πόση βροχή έπεσε πραγματικά στην περίοδο, για να κρίνετε αν ήταν υγρή ή ξηρή φάση." },
        { label: "Ξεχωριστές ημέρες", text: "Οι πιο ζεστές, πιο ψυχρές και πιο βροχερές ημέρες της περιόδου αναδεικνύονται απευθείας, χωρίς ψάξιμο σε γράφημα." },
      ],
    },
    hourly: {
      lead: "Η ωριαία προβολή αναλύει τις επόμενες 48 ώρες, ώρα με την ώρα: την ανάλυση που χρειάζεστε για να χωρέσετε μια μετακίνηση, ένα τρέξιμο ή μια εργασία σε εξωτερικό χώρο γύρω από βροχή και άνεμο. Μια συμπαγής λωρίδα ανοίγει για γρήγορη ματιά· ακολουθεί ένας πλήρης, εξαγώγιμος πίνακας με όλα τα πεδία. Τρία θέματα:",
      groups: [
        { label: "Θερμοκρασία ανά ώρα", text: "Πραγματική και αισθητή θερμοκρασία για καθεμία από τις επόμενες 48 ώρες, για να δείτε ακριβώς πότε ζεσταίνει ή κρυώνει." },
        { label: "Χρονισμός της βροχής", text: "Πιθανότητα και ποσότητα βροχής ώρα με την ώρα — η διαφορά ανάμεσα στο να σας πιάσει απροετοίμαστους και στο να περιμένετε δέκα λεπτά." },
        { label: "Άνεμος και εξαγωγή", text: "Ταχύτητα ανέμου και ριπές ανά ώρα, μαζί με πίεση, υγρασία, νέφωση, ορατότητα και δείκτη UV στον πλήρη πίνακα — με εξαγωγή σε CSV, JSON, XML ή PDF για τις δικές σας αναλύσεις." },
      ],
    },
    longrange: {
      lead: "Η προβολή μεγάλης εμβέλειας επεκτείνει την προοπτική στις 35 ημέρες για τον τόπο σας μέσω ενός συνόλου (ensemble) — πολλών εκτελέσεων του μοντέλου ταυτόχρονα — και, κυρίως, δείχνει πόσο σίγουρη είναι. Ένας κώνος εμπιστοσύνης που διευρύνεται καθιστά σαφές ότι ο μακρινός ορίζοντας είναι σήμα, όχι υπόσχεση, ώστε να σχεδιάζετε χωρίς να βασίζεστε υπερβολικά στις πιο μακρινές εβδομάδες. Τρία θέματα:",
      groups: [
        { label: "Τάση 35 ημερών", text: "Τάση θερμοκρασίας του συνόλου έως 35 ημέρες, για να συλλάβετε τη μορφή των εβδομάδων που έρχονται αντί για μία μόνο ντετερμινιστική καμπύλη." },
        { label: "Προοπτική βροχοπτώσεων", text: "Η τάση υγρό/ξηρό σε όλη την περίοδο, για να εντοπίσετε νωρίς παρατεταμένες βροχερές ή σταθερές φάσεις." },
        { label: "Εμπιστοσύνη", text: "Ένας κώνος που διευρύνεται με τον ορίζοντα, δείχνοντας ειλικρινά πού η προοπτική είναι στέρεη και πού είναι μόνο μια τάση." },
      ],
    },
    map: {
      lead: "Ο χάρτης καιρού τοποθετεί το κινούμενο ραντάρ βροχόπτωσης καθώς και στρώσεις ανέμου, θερμοκρασίας και νεφών πάνω σε έναν διαδραστικό παγκόσμιο βασικό χάρτη που μπορείτε να μετακινείτε και να μεγεθύνετε. Το στυλ του βασικού χάρτη και η στρώση καιρού είναι ανεξάρτητα, και κάθε προβολή είναι ένας σύνδεσμος προς κοινοποίηση — στείλτε σε κάποιον ακριβώς τον χάρτη που βλέπετε. Τρία θέματα:",
      groups: [
        { label: "Στρώσεις", text: "Κινούμενο ραντάρ βροχόπτωσης καθώς και στρώσεις ανέμου, θερμοκρασίας και νεφών που μπορείτε να ενεργοποιήσετε πάνω από οποιαδήποτε περιοχή για να δείτε το μοτίβο, όχι μόνο ένα σημείο." },
        { label: "Πόλεις", text: "Δείκτες πόλεων με συνθήκες σε πραγματικό χρόνο, ώστε ο χάρτης να λειτουργεί και ως γρήγορη ματιά σε πολλές πόλεις." },
        { label: "Προβολές προς κοινοποίηση", text: "Το στυλ, η στρώση και οι επισημασμένες πόλεις κωδικοποιούνται στη διεύθυνση URL, ώστε οποιαδήποτε κατάσταση του χάρτη να μπορεί να αποθηκευτεί ή να κοινοποιηθεί." },
      ],
    },
    outlook: {
      lead: "Η προβολή χάρτη πρόγνωσης δείχνει τον καιρό μιας ολόκληρης χώρας σε έναν διαδραστικό χάρτη: εναλλάσσεστε ανάμεσα σε θερμοκρασία, βροχόπτωση, νέφωση και άνεμο, ξεφυλλίζετε σήμερα, αύριο και μεθαύριο και διαβάζετε από κάτω μια τριήμερη πρόγνωση για τη χώρα. Κάθε χώρα και ημέρα έχει τη δική της διεύθυνση URL προς κοινοποίηση. Τρία θέματα:",
      groups: [
        { label: "Χάρτης χώρας και επίπεδα", text: "Ολόκληρη η χώρα ως ένας χάρτης, με επίπεδα θερμοκρασίας, βροχής, νέφωσης και ανέμου που μπορείτε να εναλλάσσετε για να δείτε το μοτίβο με μια ματιά." },
        { label: "Τριήμερη πρόγνωση", text: "Μέγιστες, ελάχιστες, συνθήκες και πιθανότητα βροχής για σήμερα, αύριο και μεθαύριο — ο χάρτης και οι κάρτες αλλάζουν μαζί καθώς αλλάζετε ημέρα." },
        { label: "Σύνδεσμοι προς κοινοποίηση", text: "Κάθε χώρα και ημέρα έχει τη δική της διεύθυνση URL (για παράδειγμα /weather-map-forecast/<χώρα>/tomorrow), ώστε ένας συγκεκριμένος χάρτης να μπορεί να αποθηκευτεί ή να σταλεί." },
      ],
    },
    severe: {
      lead: "Η προβολή έντονων φαινομένων συγκεντρώνει τις επίσημες προειδοποιήσεις των εθνικών μετεωρολογικών υπηρεσιών και μια εκτίμηση κινδύνου βασισμένη σε μοντέλα για τον τόπο σας, ώστε μία ματιά να δείχνει αν οι επόμενες ώρες απαιτούν προσοχή. Ξεκινά με τις ενεργές προειδοποιήσεις, έπειτα τον υποκείμενο κίνδυνο καταιγίδας, ανέμου και ζέστης. Τρία θέματα:",
      groups: [
        { label: "Επίσημες προειδοποιήσεις", text: "Ενεργές προειδοποιήσεις από εθνικές υπηρεσίες (DWD, NWS, JMA και MeteoAlarm σε όλη την Ευρώπη), με τη σοβαρότητά τους και το χρονικό παράθυρο που καλύπτουν." },
        { label: "Κίνδυνος καταιγίδας και ανέμου", text: "Μια εκτίμηση, βασισμένη σε μοντέλα, της ενέργειας των καταιγίδων και του δυναμικού για επιζήμιο άνεμο, για να δείτε τον κίνδυνο να αυξάνεται πριν εκδοθεί προειδοποίηση." },
        { label: "Ζέστη και άλλα", text: "Θερμική καταπόνηση και άλλα σήματα κινδύνου που συμπληρώνουν τις επίσημες προειδοποιήσεις για μια πληρέστερη εικόνα." },
      ],
    },
    travel: {
      lead: "Η προβολή ταξιδιών απαντά σε διαφορετικό ερώτημα από μια συνηθισμένη πρόγνωση: όχι πώς είναι ο καιρός εδώ, αλλά πού είναι καλά αυτή τη στιγμή. Κατατάσσει πόλεις, παραλίες και χιονοδρομικά κέντρα με βάση τις συνθήκες σε πραγματικό χρόνο και σας επιτρέπει να συγκρίνετε υποψηφίους, ώστε ο προορισμός να έρχεται σε εσάς. Τρία θέματα:",
      groups: [
        { label: "Καλύτερα τώρα", text: "Γρήγορες επιλογές «καλύτερος καιρός σήμερα» σε πραγματικό χρόνο ανάμεσα σε πόλεις, παραλίες και χιονοδρομικά κέντρα, ώστε ένας ηλιόλουστος προορισμός να εμφανίζεται ακαριαία." },
        { label: "Σύγκριση", text: "Βάλτε υποψήφιους προορισμούς δίπλα δίπλα με βάση τα κριτήρια που μετρούν για ένα ταξίδι — ζέστη, ήλιος και βροχή." },
        { label: "Κοντά και εξερεύνηση", text: "Ανακαλύψτε μέρη κοντά σε ένα σημείο ενδιαφέροντος, κατατεταγμένα με βάση το πόσο ευχάριστος είναι ο καιρός για να είστε έξω." },
      ],
    },
    copilot: {
      lead: "Ο συγκυβερνήτης καιρού σάς επιτρέπει να ρωτάτε για την πρόγνωση σε καθημερινή γλώσσα — «χρειάζομαι ομπρέλα σήμερα το απόγευμα;», «ποια είναι η καλύτερη μέρα αυτή την εβδομάδα για να βάψω τον φράχτη;» — και απαντά από δεδομένα μοντέλου σε πραγματικό χρόνο αντί να σας βάζει να διαβάσετε ένα γράφημα. Δίπλα στις απαντήσεις, προσφέρει πρακτικές συστάσεις για τη μέρα σας. Τρία θέματα:",
      groups: [
        { label: "Ρωτήστε οτιδήποτε", text: "Ερωτήσεις σε καθημερινή γλώσσα για θερμοκρασία, βροχή, άνεμο ή την καλύτερη στιγμή για μια δραστηριότητα, με άμεση απάντηση." },
        { label: "Τεκμηριωμένες απαντήσεις", text: "Οι απαντήσεις στηρίζονται στα ίδια δεδομένα μοντέλων καιρού σε πραγματικό χρόνο με την υπόλοιπη εφαρμογή, όχι σε εικασίες." },
        { label: "Συστάσεις", text: "Πρακτικές προτάσεις για τη μέρα — πότε να βγείτε, τι να πάρετε — που προκύπτουν από την τρέχουσα πρόγνωση." },
      ],
    },
  },
  sk: {
    "air-quality": {
      lead: "Pohľad na kvalitu ovzdušia mení surové hodnoty znečisťujúcich látok na jediný index zameraný na zdravie, aby ste sa na prvý pohľad rozhodli, či vetrať, ísť behať, alebo nechať citlivých členov rodiny doma. Najprv celkový index, potom látka, ktorá ho určuje. Tri veci na kontrolu:",
      groups: [
        { label: "Celkový index", text: "Európsky index kvality ovzdušia radí vzduch od dobrého po extrémne zlý a spája hlavné znečisťujúce látky do jedného použiteľného čísla." },
        { label: "Prevládajúca látka", text: "Látka, ktorá index dvíha najvyššie – zvyčajne PM2,5, ozón alebo oxid dusičitý – aby ste vedeli, čo naozaj dýchate." },
        { label: "Trend za 24 hodín", text: "Ako sa vzduch zmenil za posledný deň, aby bolo vidieť, či sa situácia zlepšuje, alebo zhoršuje." },
      ],
    },
    pollen: {
      lead: "Peľová predpoveď ukazuje, koľko peľu hlavných alergénnych rastlín je vo vzduchu, aby si ľudia so sennou nádchou naplánovali deň podľa koncentrácií a neboli zaskočení. Pokrýva Európu cez model kvality ovzdušia CAMS. Tri veci na kontrolu:",
      groups: [
        { label: "Ktorého peľu je najviac", text: "Peľ tráv, brezy, jelše, paliny, ambrózie a olivovníka sa sleduje zvlášť, takže presne vidíte, ktorý alergén dnes spôsobuje vaše ťažkosti." },
        { label: "Dnešná úroveň rizika", text: "Každý druh peľu je zaradený od nízkeho po veľmi vysoký – surové počty zŕn sa menia na použiteľné alergické riziko." },
        { label: "Nasledujúce dni", text: "Viacdňový výhľad ukazuje, či koncentrácie stúpajú, alebo poľavujú – vhodné na načasovanie liekov, prania aj plánov vonku." },
      ],
    },
    aviation: {
      lead: "Zobrazenie leteckého počasia zhusťuje predpoveď pre letisko alebo ľubovoľné súradnice na signály, ktoré pilot kontroluje pred letom: kategóriu letu, čo ju určuje a vietor, v ktorom skutočne pristanete. Každá hodnota sa počíta naživo z najnovšieho behu modelu cez Open-Meteo a je zoskupená do troch tém:",
      groups: [
        { label: "Kategória letu", text: "VFR, MVFR, IFR alebo LIFR podľa odhadovanej základne oblačnosti a dohľadnosti; panel vždy zobrazuje obmedzujúcejšiu z oboch." },
        { label: "Základňa oblačnosti a dohľadnosť", text: "Výška základne oblakov a horizontálna dohľadnosť, dve veličiny, ktoré rozhodujú, či let zostáva vizuálny, alebo prechádza na prístroje." },
        { label: "Vietor a tlak", text: "Prízemný vietor a nárazy so zložkou bočného vetra vzhľadom na dráhu, ako aj tlak QNH na nastavenie výškomera." },
      ],
    },
    climate: {
      lead: "Zobrazenie klímy ukazuje dlhodobé priemery miesta: ako vyzerá typický mesiac, nielen najbližšie dni. Je to pozadie, ktoré naznačuje, či je dnes nezvyčajne teplo, vlhko alebo pokojne, a stavia na desaťročiach reanalyzovaných údajov. Tri témy:",
      groups: [
        { label: "Teplotné normály", text: "Priemerná teplota každého mesiaca počas roka, aby ste jedným pohľadom zachytili sezónny priebeh na danom mieste." },
        { label: "Dážď a vlhké mesiace", text: "Typické zrážky pre každý mesiac, takže jasne vynikne vlhká aj suchá časť roka – kľúčové pri plánovaní ciest a prác vonku." },
        { label: "Rekordy a charakteristické dni", text: "Najteplejší, najchladnejší a najdaždivejší deň celého referenčného obdobia, k tomu koľko horúcich dní, mrazových dní a tropických nocí prinesie bežný rok." },
      ],
    },
    history: {
      lead: "Zobrazenie histórie sa pozerá späť na posledné týždne počasia miesta: denné maximá, minimá a zrážky, ktoré naozaj nastali, so zvýraznením najteplejších, najchladnejších a najdaždivejších dní. Je to kontext, ktorý hovorí, či bolo uplynulé obdobie nezvyčajné a na čom stavia predpoveď. Tri témy:",
      groups: [
        { label: "Maximá a minimá", text: "Nedávny rad denných maximálnych a minimálnych teplôt pre vašu presnú polohu – posledné týždne jedným pohľadom." },
        { label: "Zrážky", text: "Koľko dažďa v období naozaj spadlo, aby ste posúdili, či išlo o vlhkú, alebo suchú fázu." },
        { label: "Výnimočné dni", text: "Najteplejšie, najchladnejšie a najdaždivejšie dni obdobia priamo zvýraznené, bez prehrabávania sa grafom." },
      ],
    },
    hourly: {
      lead: "Hodinové zobrazenie rozkladá najbližších 48 hodín, hodinu po hodine: rozlíšenie, ktoré potrebujete, aby ste vtesnali presun, beh alebo prácu vonku medzi dážď a vietor. Kompaktný pruh otvára rýchly prehľad; nasleduje úplná, exportovateľná tabuľka so všetkými poľami. Tri témy:",
      groups: [
        { label: "Teplota po hodinách", text: "Skutočná a pocitová teplota pre každú z najbližších 48 hodín, aby ste presne videli, kedy sa otepľuje alebo ochladzuje." },
        { label: "Načasovanie dažďa", text: "Pravdepodobnosť a množstvo dažďa hodinu po hodine – rozdiel medzi tým, či zmoknete, alebo počkáte desať minút." },
        { label: "Vietor a export", text: "Rýchlosť vetra a nárazy po hodinách, k tomu tlak, vlhkosť, oblačnosť, dohľadnosť a UV index v celej tabuľke – s exportom do CSV, JSON, XML alebo PDF pre vlastné analýzy." },
      ],
    },
    longrange: {
      lead: "Dlhodobé zobrazenie predlžuje výhľad na 35 dní pre vaše miesto pomocou ansámblu – mnohých behov modelu naraz – a hlavne ukazuje, aký je istý. Rozširujúci sa kužeľ spoľahlivosti jasne ukazuje, že vzdialený horizont je signál, nie sľub, aby ste plánovali bez prílišného spoliehania sa na vzdialenejšie týždne. Tri témy:",
      groups: [
        { label: "Trend na 35 dní", text: "Teplotný trend ansámblu až do 35 dní, aby ste zachytili tvar nadchádzajúcich týždňov namiesto jedinej deterministickej krivky." },
        { label: "Výhľad zrážok", text: "Tendencia vlhko/sucho počas obdobia, aby ste včas rozpoznali dlhšie daždivé alebo stabilné fázy." },
        { label: "Istota", text: "Kužeľ, ktorý sa s horizontom rozširuje a otvorene ukazuje, kde je výhľad pevný a kde je len trend." },
      ],
    },
    map: {
      lead: "Mapa počasia zobrazuje animovaný zrážkový radar a vrstvy vetra, teploty a oblačnosti na interaktívnej celosvetovej základnej mape, ktorú môžete posúvať a približovať. Štýl základnej mapy a poveternostná vrstva sú nezávislé a každý pohľad je zdieľateľný odkaz – pošlite niekomu presne tú mapu, ktorú pozeráte. Tri témy:",
      groups: [
        { label: "Vrstvy", text: "Animovaný zrážkový radar plus vrstvy vetra, teploty a oblačnosti, ktoré môžete zapnúť nad ľubovoľným regiónom, aby ste videli vzor, nie len jeden bod." },
        { label: "Mestá", text: "Značky miest s podmienkami v reálnom čase, takže mapa slúži aj ako rýchly prehľad viacerých miest." },
        { label: "Zdieľateľné pohľady", text: "Štýl, vrstva a zvýraznené mestá sú zakódované v adrese URL, takže ľubovoľný stav mapy možno uložiť alebo zdieľať." },
      ],
    },
    outlook: {
      lead: "Zobrazenie mapy predpovede ukazuje počasie celej krajiny na jednej interaktívnej mape: prepínajte medzi teplotou, zrážkami, oblačnosťou a vetrom, prechádzajte medzi dneškom, zajtrajškom a pozajtrajškom a čítajte pod tým trojdňovú predpoveď pre krajinu. Každá krajina a deň majú vlastnú zdieľateľnú adresu URL. Tri témy:",
      groups: [
        { label: "Mapa krajiny a vrstvy", text: "Celá krajina ako jedna mapa s vrstvami teploty, dažďa, oblačnosti a vetra, ktoré môžete prepínať, aby ste videli obraz jedným pohľadom." },
        { label: "Trojdňová predpoveď", text: "Maximá, minimá, podmienky a šanca na dážď na dnes, zajtra a pozajtra – mapa a karty sa menia spolu, keď zmeníte deň." },
        { label: "Zdieľateľné odkazy", text: "Každá krajina a deň majú vlastnú adresu URL (napríklad /weather-map-forecast/<krajina>/tomorrow), takže konkrétnu mapu možno uložiť alebo poslať." },
      ],
    },
    severe: {
      lead: "Zobrazenie nebezpečného počasia spája oficiálne výstrahy národných meteorologických služieb s modelovým odhadom rizika pre vaše miesto, takže jediný pohľad povie, či nadchádzajúce hodiny vyžadujú pozornosť. Začína aktívnymi výstrahami, potom základným rizikom búrok, vetra a horúčavy. Tri témy:",
      groups: [
        { label: "Oficiálne výstrahy", text: "Aktívne výstrahy z národných služieb (DWD, NWS, JMA a MeteoAlarm v celej Európe), s ich závažnosťou a obdobím platnosti." },
        { label: "Riziko búrok a vetra", text: "Modelový odhad energie búrok a potenciálu škodlivého vetra, aby ste videli rastúce riziko ešte pred vydaním výstrahy." },
        { label: "Horúčava a ďalšie", text: "Tepelný stres a ďalšie signály nebezpečenstva, ktoré dopĺňajú oficiálne výstrahy pre úplnejší obraz." },
      ],
    },
    travel: {
      lead: "Cestovné zobrazenie odpovedá na inú otázku než bežná predpoveď: nie aké je počasie tu, ale kde je práve teraz dobre. Zoraďuje mestá, pláže a lyžiarske strediská podľa podmienok v reálnom čase a umožňuje porovnávať možné ciele, takže vhodný cieľ nájdete bez hľadania. Tri témy:",
      groups: [
        { label: "Teraz najlepšie", text: "Rýchle výbery „najlepšie počasie dnes“ v reálnom čase medzi mestami, plážami a lyžiarskymi strediskami, aby sa slnečný cieľ objavil okamžite." },
        { label: "Porovnať", text: "Porovnajte zvažované ciele vedľa seba podľa kritérií dôležitých pre cestu – teplo, slnko a dážď." },
        { label: "V okolí a objavovanie", text: "Objavte miesta blízko bodu záujmu, zoradené podľa toho, aké príjemné je počasie na pobyt vonku." },
      ],
    },
    copilot: {
      lead: "Kopilot počasia vám umožňuje pýtať sa na predpoveď bežným jazykom – „budem dnes popoludní potrebovať dáždnik?“, „ktorý deň je tento týždeň najlepší na natretie plota?“ – a odpovedá z údajov modelu v reálnom čase namiesto toho, aby vás nútil čítať graf. Popri odpovediach ponúka praktické odporúčania na váš deň. Tri témy:",
      groups: [
        { label: "Pýtajte sa na čokoľvek", text: "Otázky bežným jazykom o teplote, daždi, vetre alebo najlepšom čase na aktivitu s priamou odpoveďou." },
        { label: "Podložené odpovede", text: "Odpovede sa opierajú o rovnaké údaje poveternostných modelov v reálnom čase ako zvyšok aplikácie, nie o dohady." },
        { label: "Odporúčania", text: "Praktické návrhy na deň – kedy vyraziť, čo si vziať – odvodené z aktuálnej predpovede." },
      ],
    },
  },
  cs: {
    "air-quality": {
      lead: "Pohled na kvalitu ovzduší mění surové hodnoty znečišťujících látek v jediný index zaměřený na zdraví, abyste se na první pohled rozhodli, zda větrat, jít běhat, nebo nechat citlivé členy rodiny doma. Nejprve celkový index, poté látka, která ho určuje. Tři věci ke kontrole:",
      groups: [
        { label: "Celkový index", text: "Evropský index kvality ovzduší řadí vzduch od dobrého po extrémně špatný a spojuje hlavní znečišťující látky do jednoho použitelného čísla." },
        { label: "Převládající látka", text: "Látka, která index zvedá nejvýše – obvykle PM2,5, ozon nebo oxid dusičitý – abyste věděli, co skutečně dýcháte." },
        { label: "Trend za 24 hodin", text: "Jak se vzduch změnil za poslední den, aby bylo poznat, zda se situace lepší, nebo zhoršuje." },
      ],
    },
    pollen: {
      lead: "Pylová předpověď ukazuje, kolik pylu hlavních alergenních rostlin je ve vzduchu, aby si lidé se sennou rýmou naplánovali den podle koncentrací a nebyli zaskočeni. Pokrývá Evropu prostřednictvím modelu kvality ovzduší CAMS. Tři věci ke kontrole:",
      groups: [
        { label: "Kterého pylu je nejvíc", text: "Pyl trav, břízy, olše, pelyňku, ambrózie a olivovníku se sleduje zvlášť, takže přesně vidíte, který alergen dnes vyvolává vaše potíže." },
        { label: "Dnešní úroveň rizika", text: "Každý druh pylu je zařazen od nízkého po velmi vysoký – surové počty zrn se mění v použitelné alergické riziko." },
        { label: "Nadcházející dny", text: "Vícedenní výhled ukazuje, zda koncentrace stoupají, nebo polevují – hodí se pro načasování léků, prádla i venkovních plánů." },
      ],
    },
    aviation: {
      lead: "Zobrazení leteckého počasí zhušťuje předpověď pro letiště nebo libovolné souřadnice na signály, které pilot kontroluje před letem: kategorii letu, co ji určuje a vítr, ve kterém skutečně přistanete. Každá hodnota se počítá naživo z nejnovějšího běhu modelu přes Open-Meteo a je seskupena do tří témat:",
      groups: [
        { label: "Kategorie letu", text: "VFR, MVFR, IFR nebo LIFR podle odhadnuté základny oblačnosti a dohlednosti; panel vždy zobrazuje omezenější ze dvou." },
        { label: "Základna oblačnosti a dohlednost", text: "Výška základny oblaků a horizontální dohlednost, dvě veličiny, které rozhodují, zda let zůstává vizuální, nebo přechází na přístroje." },
        { label: "Vítr a tlak", text: "Přízemní vítr a nárazy s kontextem bočního větru pro dráhu, a také tlak QNH pro nastavení výškoměru." },
      ],
    },
    climate: {
      lead: "Zobrazení klimatu ukazuje dlouhodobé průměry místa: jak vypadá typický měsíc, nejen nejbližší dny. Je to pozadí, které naznačuje, zda je dnes neobvykle teplo, vlhko nebo klidno, a staví na desetiletích reanalyzovaných dat. Tři témata:",
      groups: [
        { label: "Teplotní normály", text: "Průměrná teplota každého měsíce v průběhu roku, abyste jedním pohledem zachytili roční chod teplot." },
        { label: "Déšť a vlhké měsíce", text: "Typické srážky pro každý měsíc, takže jasně vynikne vlhká i suchá část roku – klíčové při plánování cest a prací venku." },
        { label: "Rekordy a charakteristické dny", text: "Nejteplejší, nejchladnější a nejdeštivější den celého referenčního období, k tomu kolik tropických dnů, mrazových dnů a tropických nocí přinese běžný rok." },
      ],
    },
    history: {
      lead: "Zobrazení historie se ohlíží na poslední týdny počasí místa: denní maxima, minima a srážky, které skutečně nastaly, se zvýrazněním nejteplejších, nejchladnějších a nejdeštivějších dnů. Je to kontext, který říká, zda bylo uplynulé období neobvyklé a na čem staví předpověď. Tři témata:",
      groups: [
        { label: "Maxima a minima", text: "Nedávná řada denních maximálních a minimálních teplot pro vaši přesnou polohu – poslední týdny jedním pohledem." },
        { label: "Srážky", text: "Kolik deště v období skutečně spadlo, abyste posoudili, zda šlo o vlhkou, nebo suchou fázi." },
        { label: "Výjimečné dny", text: "Nejteplejší, nejchladnější a nejdeštivější dny období přímo zvýrazněné, bez prohrabávání grafem." },
      ],
    },
    hourly: {
      lead: "Hodinové zobrazení rozkládá nejbližších 48 hodin, hodinu po hodině: rozlišení, které potřebujete, abyste vtěsnali cestu, běh nebo práci venku mezi déšť a vítr. Kompaktní pruh otevírá rychlý přehled; následuje úplná, exportovatelná tabulka se všemi poli. Tři témata:",
      groups: [
        { label: "Teplota po hodinách", text: "Skutečná a pocitová teplota pro každou z nejbližších 48 hodin, abyste přesně viděli, kdy se otepluje nebo ochlazuje." },
        { label: "Načasování deště", text: "Pravděpodobnost a množství deště hodinu po hodině – rozdíl mezi tím, že vás déšť zaskočí, a tím, že prostě deset minut počkáte." },
        { label: "Vítr a export", text: "Rychlost větru a nárazy po hodinách, k tomu tlak, vlhkost, oblačnost, dohlednost a UV index v celé tabulce – s exportem do CSV, JSON, XML nebo PDF pro vlastní analýzy." },
      ],
    },
    longrange: {
      lead: "Dlouhodobé zobrazení prodlužuje výhled na 35 dní pro vaše místo pomocí ansámblu – mnoha běhů modelu najednou – a hlavně ukazuje, jak je jistý. Rozšiřující se kužel spolehlivosti jasně ukazuje, že vzdálený horizont je signál, ne slib, abyste plánovali bez přílišného spoléhání na poslední týdny. Tři témata:",
      groups: [
        { label: "Trend na 35 dní", text: "Teplotní trend ansámblu až do 35 dní, abyste zachytili tvar nadcházejících týdnů namísto jediné deterministické křivky." },
        { label: "Výhled srážek", text: "Tendence vlhko/sucho v průběhu období, abyste včas rozpoznali delší deštivé nebo stabilní fáze." },
        { label: "Jistota", text: "Kužel, který se s horizontem rozšiřuje a poctivě ukazuje, kde je výhled pevný a kde je jen trend." },
      ],
    },
    map: {
      lead: "Mapa počasí pokládá animovaný srážkový radar plus vrstvy větru, teploty a oblačnosti na interaktivní celosvětovou základní mapu, kterou můžete posouvat a přibližovat. Styl základní mapy a povětrnostní vrstva jsou nezávislé a každý pohled je sdílitelný odkaz – pošlete někomu přesně tu mapu, kterou sledujete. Tři témata:",
      groups: [
        { label: "Vrstvy", text: "Animovaný srážkový radar plus vrstvy větru, teploty a oblačnosti, které můžete zapnout nad libovolným regionem, abyste viděli vzor, ne jen jeden bod." },
        { label: "Města", text: "Značky měst s podmínkami v reálném čase, takže mapa slouží i jako rychlý přehled více měst." },
        { label: "Sdílitelné pohledy", text: "Styl, vrstva a zvýrazněná města jsou zakódovány v adrese URL, takže libovolný stav mapy lze uložit nebo sdílet." },
      ],
    },
    outlook: {
      lead: "Zobrazení mapy předpovědi ukazuje počasí celé země na jedné interaktivní mapě: přepínejte mezi teplotou, srážkami, oblačností a větrem, listujte mezi dneškem, zítřkem a pozítřkem a čtěte pod tím třídenní předpověď pro zemi. Každá země a den mají vlastní sdílitelnou adresu URL. Tři témata:",
      groups: [
        { label: "Mapa země a vrstvy", text: "Celá země jako jedna mapa s vrstvami teploty, deště, oblačnosti a větru, které můžete přepínat, abyste viděli obraz jedním pohledem." },
        { label: "Třídenní předpověď", text: "Maxima, minima, podmínky a pravděpodobnost deště na dnes, zítra a pozítří – mapa a karty se mění společně, když změníte den." },
        { label: "Sdílitelné odkazy", text: "Každá země a den mají vlastní adresu URL (například /weather-map-forecast/<země>/tomorrow), takže konkrétní mapu lze uložit nebo poslat." },
      ],
    },
    severe: {
      lead: "Zobrazení nebezpečného počasí spojuje oficiální výstrahy národních meteorologických služeb s modelovým odhadem rizika pro vaše místo, takže jediný pohled řekne, zda nadcházející hodiny vyžadují pozornost. Začíná aktivními výstrahami, poté základním rizikem bouřek, větru a horka. Tři témata:",
      groups: [
        { label: "Oficiální výstrahy", text: "Aktivní výstrahy z národních služeb (DWD, NWS, JMA a MeteoAlarm po celé Evropě), s jejich závažností a časovým oknem, které pokrývají." },
        { label: "Riziko bouřek a větru", text: "Modelový odhad energie bouřek a potenciálu škodlivého větru, abyste viděli rostoucí riziko ještě před vydáním výstrahy." },
        { label: "Horko a další", text: "Tepelný stres a další signály nebezpečí, které doplňují oficiální výstrahy pro úplnější obraz." },
      ],
    },
    travel: {
      lead: "Cestovní zobrazení odpovídá na jinou otázku než běžná předpověď: ne jaké je počasí tady, ale kde je právě teď dobře. Řadí města, pláže a lyžařská střediska podle podmínek v reálném čase a umožňuje porovnávat možné cíle, takže vhodný cíl snadno najdete. Tři témata:",
      groups: [
        { label: "Teď nejlépe", text: "Rychlé výběry „nejlepší počasí dnes“ v reálném čase mezi městy, plážemi a lyžařskými středisky, aby se slunečný cíl objevil okamžitě." },
        { label: "Porovnat", text: "Porovnejte vybrané cíle vedle sebe podle kritérií důležitých pro cestu – teplo, slunce a déšť." },
        { label: "V okolí a objevování", text: "Objevte místa blízko bodu zájmu, seřazená podle toho, jak příjemné je počasí pro pobyt venku." },
      ],
    },
    copilot: {
      lead: "Kopilot počasí vám umožňuje ptát se na předpověď běžným jazykem – „budu dnes odpoledne potřebovat deštník?“, „který den je tento týden nejlepší na natření plotu?“ – a odpovídá z dat modelu v reálném čase namísto toho, aby vás nutil číst graf. Vedle odpovědí nabízí praktická doporučení pro váš den. Tři témata:",
      groups: [
        { label: "Ptejte se na cokoli", text: "Otázky běžným jazykem o teplotě, dešti, větru nebo nejlepším čase pro aktivitu s přímou odpovědí." },
        { label: "Podložené odpovědi", text: "Odpovědi se opírají o stejná data povětrnostních modelů v reálném čase jako zbytek aplikace, ne o dohady." },
        { label: "Doporučení", text: "Praktické návrhy pro den – kdy vyrazit, co si vzít – odvozené z aktuální předpovědi." },
      ],
    },
  },
  da: {
    "air-quality": {
      lead: "Luftkvalitetsvisningen laver rå målinger af forurenende stoffer om til ét sundhedsrettet indeks, så du med et blik afgør, om du skal lufte ud, løbe en tur eller holde følsomme familiemedlemmer indendørs. Den starter med det samlede indeks og derefter det stof, der driver det. Tre ting at tjekke:",
      groups: [
        { label: "Det samlede indeks", text: "Det europæiske luftkvalitetsindeks inddeler luften fra god til ekstremt dårlig og samler de vigtigste stoffer i ét brugbart tal." },
        { label: "Det dominerende stof", text: "Stoffet, der trækker indekset højest – typisk PM2,5, ozon eller kvælstofdioxid – så du ved, hvad du faktisk indånder." },
        { label: "Tendensen over 24 timer", text: "Hvordan luften har ændret sig det seneste døgn, så du kan se, om det klarer op eller forværres." },
      ],
    },
    pollen: {
      lead: "Pollenprognosen viser, hvor meget pollen fra de vigtigste allergifremkaldende planter der er i luften, så høfebersyge kan planlægge dagen efter tallene i stedet for at blive overrumplet. Den dækker Europa via luftkvalitetsmodellen CAMS. Tre ting at tjekke:",
      groups: [
        { label: "Hvilket pollen er højt", text: "Græs-, birke-, elle-, bynke-, ambrosia- og olivenpollen følges hver for sig, så du ser præcis, hvilket allergen der giver gener i dag." },
        { label: "Dagens risikoniveau", text: "Hver pollentype inddeles fra lav til meget høj, så rå kornkoncentrationer bliver til en risiko, du kan handle på." },
        { label: "De kommende dage", text: "En flerdagsprognose viser, om niveauet stiger eller aftager – nyttigt til at time medicin, vasketøj og udendørsplaner." },
      ],
    },
    aviation: {
      lead: "Flyvevejr-visningen koger prognosen for en flyveplads eller en vilkårlig koordinat ned til de signaler, en pilot gennemgår før en flyvning: flyvekategorien, hvad der styrer den, og vinden du faktisk lander i. Hver værdi beregnes live fra den nyeste modelkørsel via Open-Meteo og grupperes i tre temaer:",
      groups: [
        { label: "Flyvekategori", text: "VFR, MVFR, IFR eller LIFR ud fra den anslåede skybase og sigtbarhed; tavlen viser altid den mest begrænsende af de to." },
        { label: "Skybase og sigtbarhed", text: "Skybasens højde og den vandrette sigtbarhed, de to størrelser der afgør, om en flyvning forbliver visuel eller skifter til instrumenter." },
        { label: "Vind og tryk", text: "Overfladevind og vindstød med en sidevindskontekst for banen, samt QNH-trykket til højdemålerindstillingen." },
      ],
    },
    climate: {
      lead: "Klimavisningen viser et steds langsigtede gennemsnit: hvordan en typisk måned ser ud, ikke kun de nærmeste dage. Det er baggrunden, der antyder, om det er usædvanligt varmt, vådt eller roligt i dag, og den bygger på årtiers reanalysedata. Tre temaer:",
      groups: [
        { label: "Temperaturnormaler", text: "Gennemsnitstemperaturen for hver måned hen over året, så du med et blik fanger et steds sæsonform." },
        { label: "Regn og våde måneder", text: "Typisk nedbør for hver måned, så årets våde og tørre del træder frem – afgørende for at planlægge rejser og arbejde udendørs." },
        { label: "Rekorder og tærskeldage", text: "De varmeste, koldeste og vådeste enkeltdage i referenceperioden, samt hvor mange varme dage, frostdage og tropenætter et typisk år giver." },
      ],
    },
    history: {
      lead: "Historikvisningen ser tilbage på et steds seneste ugers vejr: de daglige maksimums-, minimums- og nedbørsværdier, der faktisk indtraf, med de varmeste, koldeste og vådeste dage fremhævet. Det er den kontekst, der fortæller, om den forgangne periode var usædvanlig, og hvad prognosen bygger videre på. Tre temaer:",
      groups: [
        { label: "Maksimum og minimum", text: "Den seneste række af daglige maksimums- og minimumtemperaturer for din nøjagtige placering – de seneste uger med et blik." },
        { label: "Nedbør", text: "Hvor meget regn der faktisk faldt i perioden, så du kan vurdere, om det var en våd eller tør fase." },
        { label: "Bemærkelsesværdige dage", text: "Periodens varmeste, koldeste og vådeste dage fremhæves direkte, uden at grave i en graf." },
      ],
    },
    hourly: {
      lead: "Time-visningen deler de kommende 48 timer op time for time: den opløsning du har brug for til at passe en tur, et løb eller arbejde udendørs ind mellem regn og vind. En kompakt stribe åbner for et hurtigt overblik; derefter følger en fuldstændig, eksporterbar tabel med alle felter. Tre temaer:",
      groups: [
        { label: "Temperatur pr. time", text: "Faktisk og følt temperatur for hver af de kommende 48 timer, så du præcist ser, hvornår det bliver varmere eller koldere." },
        { label: "Regnens timing", text: "Regnsandsynlighed og -mængde time for time – forskellen mellem at blive overrasket og at vente ti minutter." },
        { label: "Vind og eksport", text: "Vindhastighed og vindstød pr. time samt lufttryk, luftfugtighed, skydække, sigtbarhed og UV – hele tabellen kan eksporteres som CSV, JSON, XML eller PDF til dine egne analyser." },
      ],
    },
    longrange: {
      lead: "Langtidsvisningen strækker udsigten til 35 dage for dit sted ved hjælp af et ensemble – mange modelkørsler på én gang – og viser frem for alt, hvor sikker den er. En konfidenskegle, der udvides, gør det klart, at den fjerne horisont er et signal, ikke et løfte, så du kan planlægge uden at stole for meget på de sidste uger. Tre temaer:",
      groups: [
        { label: "35-dages tendens", text: "Ensemblets temperaturtendens op til 35 dage, så du fanger formen på de kommende uger i stedet for en enkelt deterministisk linje." },
        { label: "Nedbørsudsigt", text: "Den våde/tørre tendens hen over perioden, så du tidligt spotter langvarige regnfulde eller stabile faser." },
        { label: "Sikkerhed", text: "En kegle, der udvides med horisonten og ærligt viser, hvor udsigten er solid, og hvor den kun er en tendens." },
      ],
    },
    map: {
      lead: "Vejrkortet lægger den animerede nedbørsradar plus lag for vind, temperatur og skyer over et interaktivt verdensomspændende basiskort, som du kan panorere og zoome. Basiskortets stil og vejrlaget er uafhængige, og hver visning er et delbart link – send nogen præcis det kort, du kigger på. Tre temaer:",
      groups: [
        { label: "Lag", text: "Animeret nedbørsradar plus lag for vind, temperatur og skyer, som du kan slå til over enhver region for at se mønstret, ikke kun ét punkt." },
        { label: "Byer", text: "Bymarkører med forhold i realtid, så kortet også fungerer som et hurtigt overblik over flere byer." },
        { label: "Delbare visninger", text: "Stil, lag og fremhævede byer er kodet i URL'en, så enhver korttilstand kan gemmes eller deles." },
      ],
    },
    outlook: {
      lead: "Prognosekortvisningen viser et helt lands vejr på ét interaktivt kort: skift mellem temperatur, nedbør, skyer og vind, bladr gennem i dag, i morgen og i overmorgen og læs en tredages prognose for landet nedenunder. Hvert land og hver dag har sin egen delbare URL. Tre temaer:",
      groups: [
        { label: "Landskort og lag", text: "Hele landet som ét kort, med lag for temperatur, regn, skyer og vind, som du kan skifte mellem for at se mønstret med et blik." },
        { label: "Tredages prognose", text: "Maksimum, minimum, forhold og regnrisiko for i dag, i morgen og i overmorgen – kortet og felterne ændres sammen, når du skifter dag." },
        { label: "Delbare links", text: "Hvert land og hver dag har sin egen URL (for eksempel /weather-map-forecast/<land>/tomorrow), så et bestemt kort kan gemmes eller sendes." },
      ],
    },
    severe: {
      lead: "Visningen for kraftigt vejr samler de officielle varsler fra nationale vejrtjenester og en modelbaseret risikoaflæsning for dit sted, så et enkelt blik fortæller, om de kommende timer kræver opmærksomhed. Den indleder med de aktive varsler, derefter den underliggende risiko for torden, vind og varme. Tre temaer:",
      groups: [
        { label: "Officielle varsler", text: "Aktive varsler fra nationale tjenester (DWD, NWS, JMA og MeteoAlarm i hele Europa), med deres alvorlighed og det tidsvindue, de dækker." },
        { label: "Torden- og vindrisiko", text: "En modelbaseret aflæsning af tordenenergi og potentialet for skadelig vind, så du ser risikoen vokse, før et varsel udstedes." },
        { label: "Varme og mere", text: "Varmestress og andre faresignaler, der supplerer de officielle varsler for et mere fuldstændigt billede." },
      ],
    },
    travel: {
      lead: "Rejsevisningen besvarer et andet spørgsmål end en almindelig prognose: ikke hvordan vejret er her, men hvor det er godt lige nu. Den rangordner byer, strande og skisportssteder efter forhold i realtid og lader dig sammenligne kandidater, så destinationen kommer til dig. Tre temaer:",
      groups: [
        { label: "Bedst lige nu", text: "Hurtige valg af „bedste vejr i dag“ i realtid blandt byer, strande og skisportssteder, så en solrig destination dukker op med det samme." },
        { label: "Sammenlign", text: "Stil kandidatdestinationer side om side efter det, der betyder noget for en rejse – varme, sol og regn." },
        { label: "I nærheden og udforsk", text: "Opdag steder tæt på et interessepunkt, rangordnet efter hvor behageligt vejret er til at være udenfor." },
      ],
    },
    copilot: {
      lead: "Vejr-copiloten lader dig spørge om prognosen i almindeligt sprog – „har jeg brug for en paraply i eftermiddag?“, „hvilken dag i denne uge er bedst til at male hegnet?“ – og svarer ud fra modeldata i realtid i stedet for at lade dig læse en graf. Ved siden af svarene giver den praktiske anbefalinger til din dag. Tre temaer:",
      groups: [
        { label: "Spørg om alt", text: "Spørgsmål i almindeligt sprog om temperatur, regn, vind eller det bedste tidspunkt for en aktivitet, besvaret direkte." },
        { label: "Underbyggede svar", text: "Svarene bygger på de samme vejrmodeldata i realtid som resten af appen, ikke på gæt." },
        { label: "Anbefalinger", text: "Praktiske forslag til dagen – hvornår du skal af sted, hvad du skal tage med – udledt af den aktuelle prognose." },
      ],
    },
  },
  nb: {
    "air-quality": {
      lead: "Luftkvalitetsvisningen gjør rå målinger av forurensende stoffer om til én helserettet indeks, slik at du med et blikk avgjør om du skal lufte, løpe en tur eller holde følsomme familiemedlemmer inne. Den starter med samleindeksen og deretter stoffet som styrer den. Tre ting å sjekke:",
      groups: [
        { label: "Samleindeksen", text: "Den europeiske luftkvalitetsindeksen graderer lufta fra god til ekstremt dårlig og samler de viktigste stoffene i ett brukbart tall." },
        { label: "Det dominerende stoffet", text: "Stoffet som drar indeksen høyest – som regel PM2,5, ozon eller nitrogendioksid – så du vet hva du faktisk puster inn." },
        { label: "Trenden siste døgn", text: "Hvordan lufta har endret seg det siste døgnet, så du ser om det klarner eller forverres." },
      ],
    },
    pollen: {
      lead: "Pollenvarselet viser hvor mye pollen fra de viktigste allergifremkallende plantene som er i lufta, slik at de med høysnue kan planlegge dagen etter nivåene i stedet for å bli tatt på senga. Det dekker Europa via luftkvalitetsmodellen CAMS. Tre ting å sjekke:",
      groups: [
        { label: "Hvilket pollen er høyt", text: "Gress-, bjørke-, or-, burot-, ambrosia- og olivenpollen følges hver for seg, så du ser nøyaktig hvilket allergen som gir plager i dag." },
        { label: "Dagens risikonivå", text: "Hver pollentype graderes fra lav til svært høy, slik at rå konsentrasjoner blir en risiko du kan handle etter." },
        { label: "Dagene framover", text: "Et flerdagersvarsel viser om nivåene stiger eller avtar – nyttig for å tidfeste medisin, klesvask og planer ute." },
      ],
    },
    aviation: {
      lead: "Flyværvisningen koker ned prognosen for en flyplass eller en vilkårlig koordinat til signalene en pilot går gjennom før en flyging: flykategorien, hva som styrer den, og vinden du faktisk lander i. Hver verdi beregnes i sanntid fra den nyeste modellkjøringen via Open-Meteo og grupperes i tre temaer:",
      groups: [
        { label: "Flykategori", text: "VFR, MVFR, IFR eller LIFR ut fra anslått skybase og sikt; tavlen viser alltid den mest begrensende av de to." },
        { label: "Skybase og sikt", text: "Skybasens høyde og den horisontale sikten, de to størrelsene som avgjør om en flyging forblir visuell eller går over til instrumenter." },
        { label: "Vind og trykk", text: "Bakkevind og vindkast med sidevindskomponenten for rullebanen, samt QNH-trykket for høydemålerinnstillingen." },
      ],
    },
    climate: {
      lead: "Klimavisningen viser et steds langsiktige gjennomsnitt: hvordan en typisk måned ser ut, ikke bare de nærmeste dagene. Det er bakgrunnen som antyder om det er uvanlig varmt, vått eller rolig i dag, og den bygger på tiår med reanalysedata. Tre temaer:",
      groups: [
        { label: "Temperaturnormaler", text: "Gjennomsnittstemperaturen for hver måned gjennom året, så du med et blikk ser et steds årsrytme." },
        { label: "Regn og våte måneder", text: "Typisk nedbør for hver måned, slik at årets våte og tørre del trer fram – avgjørende for å planlegge reiser og arbeid utendørs." },
        { label: "Rekorder og terskeldager", text: "De varmeste, kaldeste og våteste enkeltdagene i referanseperioden, i tillegg til hvor mange varme dager, frostdager og tropenetter et typisk år gir." },
      ],
    },
    history: {
      lead: "Historikkvisningen ser tilbake på et steds siste ukers vær: de daglige maksimums-, minimums- og nedbørsverdiene som faktisk inntraff, med de varmeste, kaldeste og våteste dagene løftet fram. Det er konteksten som forteller om den forgangne perioden var uvanlig, og hva prognosen bygger videre på. Tre temaer:",
      groups: [
        { label: "Maksimum og minimum", text: "Den siste rekken av daglige maksimums- og minimumstemperaturer for din nøyaktige plassering – de siste ukene med et blikk." },
        { label: "Nedbør", text: "Hvor mye regn som faktisk falt i perioden, så du kan vurdere om det var en våt eller tørr fase." },
        { label: "Merkedager", text: "Periodens varmeste, kaldeste og våteste dager løftes fram direkte, uten å grave i en graf." },
      ],
    },
    hourly: {
      lead: "Timevisningen bryter de kommende 48 timene ned, time for time: oppløsningen du trenger for å passe inn en tur, en løpetur eller arbeid utendørs mellom regn og vind. En kompakt stripe åpner for en rask oversikt; deretter følger en fullstendig, eksporterbar tabell med alle felt. Tre temaer:",
      groups: [
        { label: "Temperatur per time", text: "Faktisk og følt temperatur for hver av de kommende 48 timene, så du nøyaktig ser når det blir varmere eller kaldere." },
        { label: "Regnets timing", text: "Regnsannsynlighet og -mengde time for time – forskjellen mellom å bli overrasket og å vente ti minutter." },
        { label: "Vind og eksport", text: "Vindhastighet og vindkast per time, i tillegg til lufttrykk, luftfuktighet, skyer, sikt og UV – hele tabellen kan eksporteres som CSV, JSON, XML eller PDF til dine egne analyser." },
      ],
    },
    longrange: {
      lead: "Langtidsvisningen strekker prognosen ut til 35 dager for stedet ditt ved hjelp av et ensemble – mange modellkjøringer på én gang – og viser fremfor alt hvor sikker den er. En konfidenskjegle som vider seg ut gjør det tydelig at den fjerne horisonten er et signal, ikke et løfte, så du kan planlegge uten å stole for mye på de siste ukene. Tre temaer:",
      groups: [
        { label: "35-dagers trend", text: "Ensemblets temperaturtrend opp til 35 dager, så du fanger formen på de kommende ukene i stedet for én enkelt deterministisk linje." },
        { label: "Nedbørstrend", text: "Den våte/tørre tendensen over perioden, så du tidlig fanger opp langvarige regnfulle eller stabile faser." },
        { label: "Pålitelighet", text: "En kjegle som utvides med horisonten og ærlig viser hvor prognosen er solid og hvor den bare er en trend." },
      ],
    },
    map: {
      lead: "Værkartet legger den animerte nedbørsradaren pluss lag for vind, temperatur og skyer over et interaktivt verdensomspennende grunnkart som du kan panorere og zoome. Grunnkartets stil og værlaget er uavhengige, og hver visning er en delbar lenke – send noen nøyaktig det kartet du ser på. Tre temaer:",
      groups: [
        { label: "Lag", text: "Animert nedbørsradar pluss lag for vind, temperatur og skyer som du kan slå på over enhver region for å se mønsteret, ikke bare ett punkt." },
        { label: "Byer", text: "Bymarkører med forhold i sanntid, så kartet også fungerer som en rask oversikt over flere byer." },
        { label: "Delbare visninger", text: "Stil, lag og uthevede byer er kodet i URL-en, så enhver karttilstand kan lagres eller deles." },
      ],
    },
    outlook: {
      lead: "Prognosekartvisningen viser et helt lands vær på ett interaktivt kart: veksle mellom temperatur, nedbør, skyer og vind, bla gjennom i dag, i morgen og i overmorgen og les en tredagersprognose for landet nedenfor. Hvert land og hver dag har sin egen delbare URL. Tre temaer:",
      groups: [
        { label: "Landskart og lag", text: "Hele landet som ett kart, med lag for temperatur, regn, skyer og vind som du kan veksle mellom for å se mønsteret med et blikk." },
        { label: "Tredagersprognose", text: "Maksimum, minimum, forhold og regnsjanse for i dag, i morgen og i overmorgen – kartet og feltene endres sammen når du bytter dag." },
        { label: "Delbare lenker", text: "Hvert land og hver dag har sin egen URL (for eksempel /weather-map-forecast/<land>/tomorrow), så et bestemt kart kan lagres eller sendes." },
      ],
    },
    severe: {
      lead: "Uværsvisningen samler de offisielle varslene fra nasjonale værtjenester og en modellbasert risikovurdering for stedet ditt, så et enkelt blikk forteller om de kommende timene krever oppmerksomhet. Den innleder med de aktive varslene, deretter den underliggende risikoen for torden, vind og varme. Tre temaer:",
      groups: [
        { label: "Offisielle varsler", text: "Aktive varsler fra nasjonale tjenester (DWD, NWS, JMA og MeteoAlarm i hele Europa), med deres alvorlighetsgrad og tidsvinduet de dekker." },
        { label: "Torden- og vindrisiko", text: "En modellbasert vurdering av tordenenergi og potensialet for skadelig vind, så du ser risikoen vokse før et varsel utstedes." },
        { label: "Varme og mer", text: "Varmestress og andre faresignaler som utfyller de offisielle varslene for et mer fullstendig bilde." },
      ],
    },
    travel: {
      lead: "Reisevisningen svarer på et annet spørsmål enn en vanlig prognose: ikke hvordan været er her, men hvor det er bra akkurat nå. Den rangerer byer, strender og skisteder etter forhold i sanntid og lar deg sammenligne kandidater, så destinasjonen kommer til deg. Tre temaer:",
      groups: [
        { label: "Best akkurat nå", text: "Raske valg av «beste vær i dag» i sanntid blant byer, strender og skisteder, så en solrik destinasjon dukker opp umiddelbart." },
        { label: "Sammenlign", text: "Sett kandidatdestinasjoner side om side etter det som betyr noe for en reise – varme, sol og regn." },
        { label: "I nærheten og utforsk", text: "Oppdag steder nær et interessepunkt, rangert etter hvor behagelig været er for å være ute." },
      ],
    },
    copilot: {
      lead: "Værcopiloten lar deg spørre om prognosen på vanlig språk – «trenger jeg paraply i ettermiddag?», «hvilken dag denne uken er best til å male gjerdet?» – og svarer ut fra modelldata i sanntid i stedet for å la deg lese en graf. Ved siden av svarene gir den praktiske anbefalinger for dagen din. Tre temaer:",
      groups: [
        { label: "Spør om hva som helst", text: "Spørsmål på vanlig språk om temperatur, regn, vind eller det beste tidspunktet for en aktivitet, besvart direkte." },
        { label: "Underbygde svar", text: "Svarene bygger på de samme værmodelldataene i sanntid som resten av appen, ikke på gjetning." },
        { label: "Anbefalinger", text: "Praktiske forslag for dagen – når du bør dra ut, hva du bør ta med – utledet fra den aktuelle prognosen." },
      ],
    },
  },
  fi: {
    "air-quality": {
      lead: "Ilmanlaatunäkymä muuttaa raa'at epäpuhtauslukemat yhdeksi terveyteen keskittyväksi indeksiksi, jotta päätät yhdellä silmäyksellä, kannattaako tuulettaa, lähteä lenkille vai pitää herkät perheenjäsenet sisällä. Se aloittaa kokonaisindeksistä ja sen jälkeen epäpuhtaudesta, joka nostaa sitä eniten. Kolme tarkistettavaa asiaa:",
      groups: [
        { label: "Kokonaisindeksi", text: "Euroopan ilmanlaatuindeksi luokittelee ilman hyvästä erittäin huonoon ja yhdistää tärkeimmät epäpuhtaudet yhdeksi käyttökelpoiseksi luvuksi." },
        { label: "Hallitseva epäpuhtaus", text: "Epäpuhtaus, joka nostaa indeksiä eniten – yleensä PM2,5, otsoni tai typpidioksidi – jotta tiedät, mitä todella hengität." },
        { label: "24 tunnin kehitys", text: "Miten ilma on muuttunut viimeisen vuorokauden aikana, jotta erotat paranemisen huononemisesta." },
      ],
    },
    pollen: {
      lead: "Siitepölyennuste kertoo, kuinka paljon tärkeimpien allergiaa aiheuttavien kasvien siitepölyä on ilmassa, jotta heinänuhaa poteva voi suunnitella päivänsä pitoisuuksien mukaan eikä joudu yllätetyksi. Ennuste kattaa Euroopan ja perustuu CAMS-ilmanlaatumalliin. Kolme tarkistettavaa asiaa:",
      groups: [
        { label: "Mitä siitepölyä on eniten", text: "Heinän, koivun, lepän, pujon, tuoksukin ja oliivin siitepölyä seurataan erikseen, joten näet tarkalleen, mikä allergeeni aiheuttaa oireita tänään." },
        { label: "Tämän päivän riskitaso", text: "Kukin siitepölytyyppi luokitellaan matalasta erittäin korkeaan, jolloin raa'oista pitoisuuksista tulee käyttökelpoinen allergiariski." },
        { label: "Tulevat päivät", text: "Usean päivän ennuste näyttää, nousevatko vai laskevatko pitoisuudet – kätevä lääkityksen, pyykin ja ulkoilun ajoittamiseen." },
      ],
    },
    aviation: {
      lead: "Lentosäänäkymä tiivistää ennusteen lentokentälle tai mille tahansa koordinaatille signaaleiksi, jotka lentäjä käy läpi ennen lentoa: lentoluokan, mikä sen määrää, ja tuulen, johon todella laskeudut. Jokainen arvo lasketaan reaaliaikaisesti uusimmasta malliajosta Open-Meteon kautta ja ryhmitellään kolmeen teemaan:",
      groups: [
        { label: "Lentoluokka", text: "VFR, MVFR, IFR tai LIFR arvioidun pilvikorkeuden ja näkyvyyden perusteella; taulu näyttää aina rajoittavamman kahdesta." },
        { label: "Pilvikorkeus ja näkyvyys", text: "Pilvien alarajan korkeus ja vaakanäkyvyys, kaksi suuretta, jotka ratkaisevat, pysyykö lento näkölentona vai siirtyykö mittarilennolle." },
        { label: "Tuuli ja paine", text: "Pintatuuli ja puuskat sekä sivutuulikomponentti kiitotielle ja QNH-paine korkeusmittarin asetusta varten." },
      ],
    },
    climate: {
      lead: "Ilmastonäkymä näyttää paikan pitkän aikavälin keskiarvot: miltä tyypillinen kuukausi näyttää, ei vain lähipäiviä. Se on tausta, joka kertoo, onko tänään epätavallisen lämmintä, märkää vai tyyntä, ja perustuu vuosikymmenten uusanalyysidataan. Kolme teemaa:",
      groups: [
        { label: "Lämpötilan normaalit", text: "Kunkin kuukauden keskilämpötila vuoden mittaan, jotta hahmotat yhdellä silmäyksellä paikan kausiluonteen." },
        { label: "Sade ja märät kuukaudet", text: "Tyypillinen sademäärä kuukausittain, niin että vuoden märkä ja kuiva jakso erottuvat selvästi – olennaista matkojen ja ulkotöiden suunnittelussa." },
        { label: "Ennätykset ja kynnyspäivät", text: "Viitejakson lämpimin, kylmin ja sateisin yksittäinen päivä sekä se, kuinka monta hellepäivää, pakkaspäivää ja trooppista yötä tyypilliseen vuoteen mahtuu." },
      ],
    },
    history: {
      lead: "Historianäkymä katsoo taaksepäin paikan viime viikkojen säähän: päivittäisiin ylä-, ala- ja sadearvoihin, jotka todella toteutuivat, lämpimimmät, kylmimmät ja märimmät päivät esiin nostettuina. Se on konteksti, joka kertoo, oliko mennyt jakso epätavallinen ja mihin ennuste rakentuu. Kolme teemaa:",
      groups: [
        { label: "Ylä- ja alalämpötilat", text: "Tuore sarja päivittäisiä ylä- ja alalämpötiloja tarkalle sijainnillesi – viime viikot yhdellä silmäyksellä." },
        { label: "Sademäärä", text: "Kuinka paljon sadetta jaksolla todella tuli, jotta voit arvioida, oliko se märkä vai kuiva vaihe." },
        { label: "Erottuvat päivät", text: "Jakson lämpimimmät, kylmimmät ja märimmät päivät nostetaan esiin suoraan, ilman kaavion penkomista." },
      ],
    },
    hourly: {
      lead: "Tuntinäkymä purkaa seuraavat 48 tuntia tunti tunnilta: tarkkuus, jonka tarvitset sovittaaksesi matkan, lenkin tai ulkotyön sateen ja tuulen väliin. Tiivis nauha avaa nopean silmäyksen; sen jälkeen tulee täydellinen, vietävissä oleva taulukko kaikilla kentillä. Kolme teemaa:",
      groups: [
        { label: "Lämpötila tunneittain", text: "Todellinen ja tuntuva lämpötila jokaiselle seuraavalle 48 tunnille, jotta näet tarkalleen, milloin lämpenee tai viilenee." },
        { label: "Sateen ajoitus", text: "Sateen todennäköisyys ja määrä tunti tunnilta – ero sen välillä, että jäät sateeseen, ja että odotat kymmenen minuuttia." },
        { label: "Tuuli ja vienti", text: "Tuulen nopeus ja puuskat tunneittain sekä ilmanpaine, kosteus, pilvisyys, näkyvyys ja UV-indeksi koko taulukossa – vietävissä CSV-, JSON-, XML- tai PDF-muotoon omia analyysejäsi varten." },
      ],
    },
    longrange: {
      lead: "Pitkän aikavälin näkymä ulottaa ennusteen 35 päivään sijainnillesi ensemblen avulla – monta malliajoa kerralla – ja ennen kaikkea näyttää, kuinka varma se on. Levenevä luottamuskartio tekee selväksi, että kaukainen horisontti on signaali, ei lupaus, jotta voit suunnitella luottamatta liikaa viimeisiin viikkoihin. Kolme teemaa:",
      groups: [
        { label: "35 päivän trendi", text: "Ensemblen lämpötilatrendi 35 päivään asti, jotta hahmotat tulevien viikkojen muodon yhden deterministisen käyrän sijaan." },
        { label: "Sateen suuntaus", text: "Märkä/kuiva-taipumus koko jakson ajalta, jotta huomaat ajoissa pitkittyneet sateiset tai vakaat vaiheet." },
        { label: "Luottamus", text: "Kartio, joka levenee horisontin myötä ja näyttää rehellisesti, missä ennuste on vankka ja missä se on vain trendi." },
      ],
    },
    map: {
      lead: "Sääkartta asettaa animoidun sadetutkan sekä tuuli-, lämpötila- ja pilvitasot vuorovaikutteiselle maailmanlaajuiselle peruskartalle, jota voit panoroida ja zoomata. Peruskartan tyyli ja säätaso ovat riippumattomia, ja jokainen näkymä on jaettava linkki – lähetä jollekulle täsmälleen se kartta, jota katsot. Kolme teemaa:",
      groups: [
        { label: "Tasot", text: "Animoitu sadetutka sekä tuuli-, lämpötila- ja pilvitasot, jotka voit kytkeä päälle mille tahansa alueelle nähdäksesi kuvion, et vain yhtä pistettä." },
        { label: "Kaupungit", text: "Kaupunkimerkinnät reaaliaikaisilla oloilla, joten kartta toimii myös nopeana katsauksena useisiin kaupunkeihin." },
        { label: "Jaettavat näkymät", text: "Tyyli, taso ja korostetut kaupungit on koodattu URL-osoitteeseen, joten mikä tahansa kartan tila voidaan tallentaa tai jakaa." },
      ],
    },
    outlook: {
      lead: "Ennustekarttanäkymä näyttää kokonaisen maan sään yhdellä vuorovaikutteisella kartalla: vaihtele lämpötilan, sateen, pilvien ja tuulen välillä, selaa tänään, huomenna ja ylihuomenna ja lue alta maan kolmen päivän ennuste. Kullakin maalla ja päivällä on oma jaettava URL-osoitteensa. Kolme teemaa:",
      groups: [
        { label: "Maan kartta ja tasot", text: "Koko maa yhtenä karttana, jossa on lämpötilan, sateen, pilvien ja tuulen tasot, joita voit vaihdella nähdäksesi kuvion yhdellä silmäyksellä." },
        { label: "Kolmen päivän ennuste", text: "Ylä-, ala-arvot, olot ja sateen mahdollisuus tänään, huomenna ja ylihuomenna – kartta ja ruudut vaihtuvat yhdessä, kun vaihdat päivää." },
        { label: "Jaettavat linkit", text: "Kullakin maalla ja päivällä on oma URL-osoitteensa (esimerkiksi /weather-map-forecast/<maa>/tomorrow), joten tietty kartta voidaan tallentaa tai lähettää." },
      ],
    },
    severe: {
      lead: "Rajuilmanäkymä kokoaa kansallisten sääpalvelujen viralliset varoitukset ja malliperustaisen riskilukeman sijainnillesi, joten yksi silmäys kertoo, vaativatko tulevat tunnit huomiota. Se aloittaa aktiivisista varoituksista, sitten taustalla olevasta ukkosen, tuulen ja helteen riskistä. Kolme teemaa:",
      groups: [
        { label: "Viralliset varoitukset", text: "Aktiiviset varoitukset kansallisilta palveluilta (DWD, NWS, JMA ja MeteoAlarm eri puolilla Eurooppaa), niiden vakavuudella ja aikaikkunalla, jonka ne kattavat." },
        { label: "Ukkos- ja tuuliriski", text: "Malliperustainen lukema ukkosenergiasta ja vahingollisen tuulen mahdollisuudesta, jotta näet riskin kasvavan ennen kuin varoitus annetaan." },
        { label: "Helle ja muut vaarat", text: "Lämpöstressi ja muut vaaran merkit, jotka täydentävät virallisia varoituksia ja antavat kattavamman kuvan." },
      ],
    },
    travel: {
      lead: "Matkanäkymä vastaa eri kysymykseen kuin tavallinen ennuste: ei siihen, millainen sää on täällä, vaan siihen, missä on hyvä juuri nyt. Se järjestää kaupungit, rannat ja hiihtokeskukset reaaliaikaisten olojen mukaan ja antaa vertailla ehdokkaita, joten sinun ei tarvitse etsiä kohdetta itse. Kolme teemaa:",
      groups: [
        { label: "Paras juuri nyt", text: "Reaaliaikaiset pikavalinnat ”paras sää tänään” kaupunkien, rantojen ja hiihtokeskusten joukosta, jotta aurinkoinen kohde nousee esiin heti." },
        { label: "Vertaile", text: "Aseta ehdokaskohteet rinnakkain matkan kannalta tärkeiden kriteerien mukaan – lämpö, aurinko ja sade." },
        { label: "Tutki lähistöä", text: "Löydä paikkoja kiinnostuspisteen läheltä, järjestettynä sen mukaan, kuinka miellyttävä sää on ulkona olemiseen." },
      ],
    },
    copilot: {
      lead: "Sääkopilotti antaa sinun kysyä ennusteesta tavallisella kielellä – ”tarvitsenko sateenvarjon tänä iltapäivänä?”, ”mikä on tämän viikon paras päivä maalata aita?” – ja vastaa reaaliaikaisesta mallidatasta sen sijaan, että sinun pitäisi lukea kaaviota. Vastausten ohella se tarjoaa käytännön suosituksia päivällesi. Kolme teemaa:",
      groups: [
        { label: "Kysy mitä tahansa", text: "Kysymyksiä tavallisella kielellä lämpötilasta, sateesta, tuulesta tai parhaasta ajankohdasta toiminnalle, suoraan vastattuina." },
        { label: "Perustellut vastaukset", text: "Vastaukset nojaavat samaan reaaliaikaiseen säämallidataan kuin muu sovellus, eivät arvauksiin." },
        { label: "Suositukset", text: "Käytännön ehdotuksia päivälle – milloin lähteä ulos, mitä ottaa mukaan – johdettuna nykyisestä ennusteesta." },
      ],
    },
  },
  hu: {
    "air-quality": {
      lead: "A levegőminőségi nézet a nyers szennyezőanyag-értékeket egyetlen, egészségre szabott indexszé alakítja, hogy egy pillantással eldönthesd, szellőztetsz-e, elmész-e futni, vagy bent tartod-e az érzékeny családtagokat. Az összesített indexszel kezd, majd a meghatározó szennyezővel folytatja. Három dolog, amit érdemes megnézni:",
      groups: [
        { label: "Az összesített index", text: "Az Európai Levegőminőségi Index jótól rendkívül rosszig sorolja be a levegőt, a fő szennyezőket egyetlen használható számba vonva össze." },
        { label: "A meghatározó szennyező", text: "Az a szennyező, amely a leginkább felviszi az indexet – általában PM2,5, ózon vagy nitrogén-dioxid –, hogy tudd, mit lélegzel be valójában." },
        { label: "A 24 órás trend", text: "Hogyan változott a levegő az elmúlt napban, hogy megkülönböztesd a javulást a romlástól." },
      ],
    },
    pollen: {
      lead: "A pollenelőrejelzés megmutatja, mennyi pollen van a levegőben a fő allergén növényekből, hogy a szénanáthások a koncentrációk szerint tervezhessék a napot, ne pedig váratlanul érje őket. Európát fedi le a CAMS levegőminőségi modell alapján. Három dolog, amit érdemes megnézni:",
      groups: [
        { label: "Melyik pollen magas", text: "A fűfélék, nyír, éger, üröm, parlagfű és olajfa pollenjét külön követjük, így pontosan látod, melyik allergén okozza ma a tüneteidet." },
        { label: "A mai kockázati szint", text: "Minden pollenfajta alacsonytól nagyon magasig van besorolva, így a nyers szemszámból használható allergiakockázat lesz." },
        { label: "A következő napok", text: "A többnapos kitekintés megmutatja, emelkedik vagy csökken-e a terhelés – hasznos a gyógyszer, a mosás és a szabadtéri tervek időzítéséhez." },
      ],
    },
    aviation: {
      lead: "A repülési időjárás nézet egy repülőtérre vagy bármely koordinátára szóló előrejelzést azokká a jelzésekké sűríti, amelyeket egy pilóta repülés előtt átnéz: a repülési kategóriává, azzá, ami meghatározza, és a széllé, amelyben ténylegesen landolni fog. Minden érték élőben, a legfrissebb modellfutásból, az Open-Meteón keresztül számítódik, és három témába csoportosul:",
      groups: [
        { label: "Repülési kategória", text: "VFR, MVFR, IFR vagy LIFR a becsült felhőalap és a látótávolság alapján; a tábla mindig a kettő közül a korlátozóbbat mutatja." },
        { label: "Felhőalap és látótávolság", text: "A felhőalap magassága és a vízszintes látótávolság, az a két mennyiség, amely eldönti, hogy a repülés látvarepülés marad-e, vagy műszeresre vált." },
        { label: "Szél és nyomás", text: "Felszíni szél és széllökések oldalszél-kontextussal a futópályához, valamint a QNH-nyomás a magasságmérő beállításához." },
      ],
    },
    climate: {
      lead: "Az éghajlat nézet egy hely hosszú távú átlagait mutatja: hogy néz ki egy tipikus hónap, nem csak a következő napok. Ez az a háttér, amely elárulja, hogy a mai idő szokatlanul meleg, csapadékos vagy szélcsendes-e, és évtizedes reanalízis-adatokra épül. Három téma:",
      groups: [
        { label: "Hőmérsékleti normálértékek", text: "Minden hónap átlaghőmérséklete az év során, hogy egy pillantással megragadd egy hely évszakos menetét." },
        { label: "Eső és nedves hónapok", text: "Jellemző csapadék minden hónapra, így kirajzolódik az év nedves és száraz szakasza – kulcsfontosságú utazások és kültéri munkák tervezéséhez." },
        { label: "Rekordok és jellemző napok", text: "A bázisidőszak legmelegebb, leghidegebb és legcsapadékosabb egy-egy napja, valamint hogy hány hőségnapot, fagyos napot és trópusi éjszakát hoz egy átlagos év." },
      ],
    },
    history: {
      lead: "Az előzmények nézet egy hely elmúlt heteinek időjárására tekint vissza: a ténylegesen bekövetkezett napi maximumokra, minimumokra és csapadékra, a legmelegebb, leghidegebb és legesősebb napok kiemelésével. Ez az a kontextus, amely megmondja, hogy az elmúlt időszak szokatlan volt-e, és mire épít az előrejelzés. Három téma:",
      groups: [
        { label: "Maximumok és minimumok", text: "A napi maximum- és minimumhőmérsékletek legutóbbi sora a pontos helyedhez – az elmúlt hetek egy pillantással." },
        { label: "Csapadék", text: "Mennyi eső hullott ténylegesen az időszakban, hogy megítélhesd, nedves vagy száraz szakasz volt-e." },
        { label: "Kiemelkedő napok", text: "Az időszak legmelegebb, leghidegebb és legesősebb napjai közvetlenül kiemelve, grafikonban való keresgélés nélkül." },
      ],
    },
    hourly: {
      lead: "Az óránkénti nézet lebontja a következő 48 órát, óráról órára: azt a felbontást, amelyre szükséged van, hogy egy utat, egy futást vagy egy kültéri munkát az eső és a szél köré illessz. Egy kompakt sáv nyit a gyors áttekintéshez; ezt egy teljes, exportálható táblázat követi minden mezővel. Három téma:",
      groups: [
        { label: "Hőmérséklet óránként", text: "Tényleges és hőérzet szerinti hőmérséklet a következő 48 óra mindegyikére, hogy pontosan lásd, mikor melegszik vagy hűl." },
        { label: "Az eső időzítése", text: "Esővalószínűség és -mennyiség óráról órára – a különbség aközött, hogy elázol, vagy kivársz tíz percet." },
        { label: "Szél és exportálás", text: "Óránkénti szélsebesség és széllökések, mellettük légnyomás, páratartalom, felhőzet, látótávolság és UV-index a teljes táblázatban – CSV-, JSON-, XML- vagy PDF-exporttal a saját elemzéseidhez." },
      ],
    },
    longrange: {
      lead: "A hosszú távú nézet 35 napra nyújtja a kilátást a helyedhez egy ensemble-előrejelzés segítségével – sok modellfutás egyszerre –, és ami a legfontosabb, megmutatja, mennyire biztos. A szélesedő megbízhatósági kúp világossá teszi, hogy a távoli horizont jelzés, nem ígéret, hogy tervezhess anélkül, hogy túlzottan az utolsó hetekre támaszkodnál. Három téma:",
      groups: [
        { label: "35 napos trend", text: "Az ensemble hőmérsékleti trendje 35 napig, hogy a következő hetek alakját ragadd meg egyetlen determinisztikus görbe helyett." },
        { label: "Csapadékkilátás", text: "A nedves/száraz tendencia az időszak során, hogy időben észrevedd az elhúzódó esős vagy stabil szakaszokat." },
        { label: "Megbízhatóság", text: "Egy kúp, amely a horizonttal szélesedik, és őszintén megmutatja, hol szilárd a kilátás, és hol csupán trend." },
      ],
    },
    map: {
      lead: "Az időjárási térkép az animált csapadékradart, valamint a szél-, hőmérséklet- és felhőrétegeket egy interaktív, világméretű alaptérképre helyezi, amelyet pásztázhatsz és nagyíthatsz. Az alaptérkép stílusa és az időjárási réteg független, és minden nézet megosztható link – küldd el valakinek pontosan azt a térképet, amelyet nézel. Három téma:",
      groups: [
        { label: "Rétegek", text: "Animált csapadékradar, valamint szél-, hőmérséklet- és felhőrétegek, amelyeket bármely régió fölött bekapcsolhatsz, hogy a mintázatot lásd, ne csak egyetlen pontot." },
        { label: "Városok", text: "Városjelölők valós idejű viszonyokkal, így a térkép egyben több város gyors áttekintéseként is szolgál." },
        { label: "Megosztható nézetek", text: "A stílus, a réteg és a kiemelt városok az URL-ben vannak kódolva, így a térkép bármely állapota menthető vagy megosztható." },
      ],
    },
    outlook: {
      lead: "Az előrejelzési térkép nézet egy egész ország időjárását mutatja egyetlen interaktív térképen: válts a hőmérséklet, a csapadék, a felhőzet és a szél között, lépkess a mai, a holnapi és a holnaputáni nap között, és olvasd el alatta az ország háromnapos előrejelzését. Minden országnak és napnak saját megosztható URL-je van. Három téma:",
      groups: [
        { label: "Országtérkép és rétegek", text: "Az egész ország egyetlen térképként, hőmérséklet-, eső-, felhőzet- és szélrétegekkel, amelyek között válthatsz, hogy egy pillantással lásd a mintázatot." },
        { label: "Háromnapos előrejelzés", text: "Maximumok, minimumok, viszonyok és esőesély mára, holnapra és holnaputánra – a térkép és a kártyák együtt változnak, amikor napot váltasz." },
        { label: "Megosztható linkek", text: "Minden országnak és napnak saját URL-je van (például /weather-map-forecast/<ország>/tomorrow), így egy adott térkép menthető vagy elküldhető." },
      ],
    },
    severe: {
      lead: "A veszélyes időjárás nézet összegyűjti a nemzeti meteorológiai szolgálatok hivatalos figyelmeztetéseit és egy modellalapú kockázatbecslést a helyedhez, így egyetlen pillantás megmondja, hogy a következő órák figyelmet igényelnek-e. Az aktív figyelmeztetésekkel kezd, majd a mögöttes zivatar-, szél- és hőségkockázattal. Három téma:",
      groups: [
        { label: "Hivatalos figyelmeztetések", text: "Nemzeti szolgálatoktól (DWD, NWS, JMA és MeteoAlarm Európa-szerte) származó aktív figyelmeztetések, súlyosságukkal és az általuk lefedett időablakkal." },
        { label: "Zivatar- és szélkockázat", text: "A zivatarenergia és a káros szél lehetőségének modellalapú becslése, hogy a kockázat növekedését még a figyelmeztetés kiadása előtt lásd." },
        { label: "Hőség és egyebek", text: "Hőstressz és más veszélyjelzések, amelyek kiegészítik a hivatalos figyelmeztetéseket a teljesebb kép érdekében." },
      ],
    },
    travel: {
      lead: "Az utazás nézet más kérdésre válaszol, mint egy szokásos előrejelzés: nem arra, milyen az idő itt, hanem arra, hol jó éppen most. Valós idejű viszonyok szerint rangsorolja a városokat, strandokat és síterepeket, és lehetővé teszi a jelöltek összehasonlítását, így az úti cél jön hozzád. Három téma:",
      groups: [
        { label: "Most a legjobb", text: "Valós idejű „legjobb idő ma” gyorsválasztások városok, strandok és síterepek között, hogy egy napsütéses úti cél azonnal felbukkanjon." },
        { label: "Összehasonlítás", text: "Állítsd egymás mellé a jelölt úti célokat az utazás szempontjából fontos kritériumok szerint – meleg, napsütés és eső." },
        { label: "A közelben és felfedezés", text: "Fedezz fel helyeket egy érdeklődési pont közelében, aszerint rangsorolva, mennyire kellemes az idő a szabadban tartózkodáshoz." },
      ],
    },
    copilot: {
      lead: "Az MI-alapú időjárás-kopilot lehetővé teszi, hogy az előrejelzésről hétköznapi nyelven kérdezz – „kell ma délután esernyő?”, „melyik a hét legjobb napja a kerítés lefestésére?” –, és valós idejű modelladatokból válaszol, ahelyett, hogy grafikont kellene olvasnod. A válaszok mellett gyakorlati ajánlásokat kínál a napodhoz. Három téma:",
      groups: [
        { label: "Kérdezz bármit", text: "Hétköznapi nyelvű kérdések hőmérsékletről, esőről, szélről vagy egy tevékenység legjobb időpontjáról, közvetlen válasszal." },
        { label: "Megalapozott válaszok", text: "A válaszok ugyanazokon a valós idejű időjárási modelladatokon alapulnak, mint az alkalmazás többi része, nem találgatáson." },
        { label: "Ajánlások", text: "Gyakorlati javaslatok a naphoz – mikor indulj el, mit vigyél magaddal –, a jelenlegi előrejelzésből levezetve." },
      ],
    },
  },
  bg: {
    "air-quality": {
      lead: "Изгледът за качество на въздуха превръща суровите стойности на замърсителите в един-единствен индекс, ориентиран към здравето, за да решите с един поглед дали да проветрите, да отидете да тичате или да задържите вкъщи чувствителните близки. Първо общият индекс, после замърсителят, който го определя. Три неща за проверка:",
      groups: [
        { label: "Общият индекс", text: "Европейският индекс за качество на въздуха степенува въздуха от добър до изключително лош, като обединява основните замърсители в едно ясно число." },
        { label: "Преобладаващият замърсител", text: "Замърсителят, който вдига индекса най-високо – обикновено ФПЧ2,5, озон или азотен диоксид – за да знаете какво наистина дишате." },
        { label: "Тенденцията за 24 часа", text: "Как се е променил въздухът през последното денонощие, за да различите подобрение от влошаване." },
      ],
    },
    pollen: {
      lead: "Прогнозата за полени показва колко полен от основните алергенни растения има във въздуха, за да могат хората със сенна хрема да планират деня според концентрациите, вместо да бъдат изненадани. Покрива Европа чрез модела за качество на въздуха CAMS. Три неща за проверка:",
      groups: [
        { label: "Кой полен е висок", text: "Поленът от треви, бреза, елша, пелин, амброзия и маслина се следи поотделно, така че виждате точно кой алерген предизвиква оплакванията ви днес." },
        { label: "Днешното ниво на риск", text: "Всеки вид полен е степенуван от нисък до много висок – суровите стойности се превръщат в ясна оценка на алергичния риск." },
        { label: "Следващите дни", text: "Многодневната прогноза показва дали концентрациите се повишават, или отслабват – удобно за планиране на лекарства, пране и занимания навън." },
      ],
    },
    aviation: {
      lead: "Изгледът за авиационно време свежда прогнозата за летище или произволни координати до сигналите, които пилотът преглежда преди полет: категорията на полета, какво я определя и вятъра, в който наистина ще кацнете. Всяка стойност се изчислява на живо от най-новото изпълнение на модела през Open-Meteo и е групирана в три теми:",
      groups: [
        { label: "Категория на полета", text: "VFR, MVFR, IFR или LIFR според оценената долна граница на облаците и видимостта; таблото винаги показва по-ограничаващата от двете." },
        { label: "Долна граница на облаците и видимост", text: "Височината на долната граница на облаците и хоризонталната видимост – двете величини, които решават дали полетът остава визуален, или преминава на прибори." },
        { label: "Вятър и налягане", text: "Приземен вятър и пориви с контекст на страничен вятър за пистата, както и налягането QNH за настройка на висотомера." },
      ],
    },
    climate: {
      lead: "Изгледът за климат показва дългосрочните средни стойности на дадено място: как изглежда типичен месец, а не само следващите дни. Това е фонът, който подсказва дали днес е необичайно топло, влажно или спокойно, и се основава на десетилетия данни от реанализ. Три теми:",
      groups: [
        { label: "Температурни норми", text: "Средната температура на всеки месец през годината, за да уловите с един поглед сезонната форма на едно място." },
        { label: "Дъжд и влажни месеци", text: "Типични валежи за всеки месец, така че влажната и сухата част от годината да изпъкват – ключово за планиране на пътувания и работа на открито." },
        { label: "Рекорди и характерни дни", text: "Най-топлият, най-студеният и най-дъждовният ден от базовия период, както и колко горещи дни, мразовити дни и тропически нощи носи една типична година." },
      ],
    },
    history: {
      lead: "Изгледът за история се обръща назад към последните седмици време на дадено място: дневните максимуми, минимуми и валежи, които действително настъпиха, с изведени най-топли, най-студени и най-дъждовни дни. Това е контекстът, който казва дали изминалият период е бил необичаен и на какво стъпва прогнозата. Три теми:",
      groups: [
        { label: "Максимуми и минимуми", text: "Скорошната поредица от дневни максимални и минимални температури за точното ви местоположение – последните седмици с един поглед." },
        { label: "Валежи", text: "Колко дъжд действително е паднал през периода, за да прецените дали е била влажна, или суха фаза." },
        { label: "Забележителни дни", text: "Най-топлите, най-студените и най-дъждовните дни от периода, изведени директно, без ровене в графика." },
      ],
    },
    hourly: {
      lead: "Часовият изглед разбива следващите 48 часа, час по час: разделителната способност, която ви е нужна, за да вместите пътуване, бягане или работа на открито между дъжда и вятъра. Започва с компактна лента за бърз преглед, следвана от пълна, експортируема таблица с всички полета. Три теми:",
      groups: [
        { label: "Температура по часове", text: "Реална и усещана температура за всеки от следващите 48 часа, за да видите точно кога се затопля или застудява." },
        { label: "Момент на дъжда", text: "Вероятност и количество на дъжда час по час – разликата между това да ви завари неподготвени и да изчакате десет минути." },
        { label: "Вятър и експорт", text: "Скорост на вятъра и пориви по часове, както и налягане, влажност, облачност, видимост и UV индекс в цялата таблица – с експорт в CSV, JSON, XML или PDF за собствените ви анализи." },
      ],
    },
    longrange: {
      lead: "Дългосрочният изглед удължава прогнозата до 35 дни за вашето място чрез ансамбъл – множество изпълнения на модела наведнъж – и най-важното, показва колко е сигурен. Разширяващ се конус на достоверност изяснява, че далечният хоризонт е сигнал, а не обещание, за да планирате, без да разчитате прекомерно на далечните седмици. Три теми:",
      groups: [
        { label: "Тенденция за 35 дни", text: "Ансамблова температурна тенденция до 35 дни, за да уловите формата на предстоящите седмици вместо една детерминистична крива." },
        { label: "Тенденция за валежите", text: "Тенденцията влажно/сухо през периода, за да забележите рано продължителни дъждовни или устойчиви фази." },
        { label: "Достоверност", text: "Конус, който се разширява с хоризонта и честно показва къде прогнозата е стабилна и къде е само тенденция." },
      ],
    },
    map: {
      lead: "Метеорологичната карта поставя анимирания радар за валежи, както и слоеве за вятър, температура и облачност, върху интерактивна световна базова карта, която можете да местите и мащабирате. Стилът на базовата карта и метеорологичният слой са независими, а всеки изглед е споделяема връзка – изпратете на някого точно картата, която гледате. Три теми:",
      groups: [
        { label: "Слоеве", text: "Анимиран радар за валежи, както и слоеве за вятър, температура и облачност, които можете да включите над всеки регион, за да видите общата картина, а не само една точка." },
        { label: "Градове", text: "Маркери на градове с условия в реално време, така че картата служи и като бърз поглед към няколко града." },
        { label: "Споделяеми изгледи", text: "Стилът, слоят и откроените градове са кодирани в URL адреса, така че всяко състояние на картата може да бъде запазено или споделено." },
      ],
    },
    outlook: {
      lead: "Изгледът с карта на прогнозата показва времето на цяла държава на една интерактивна карта: превключвайте между температура, валежи, облачност и вятър, прелиствайте днес, утре и вдругиден и четете отдолу тридневна прогноза за държавата. Всяка държава и ден имат собствен URL адрес за споделяне. Три теми:",
      groups: [
        { label: "Карта на държавата и слоеве", text: "Цялата държава като една карта, със слоеве за температура, дъжд, облачност и вятър, които можете да превключвате, за да видите картината с един поглед." },
        { label: "Тридневна прогноза", text: "Максимуми, минимуми, условия и вероятност за дъжд за днес, утре и вдругиден – картата и плочките се променят заедно, когато смените деня." },
        { label: "Споделяеми връзки", text: "Всяка държава и ден имат собствен URL адрес (например /weather-map-forecast/<държава>/tomorrow), така че конкретна карта може да бъде запазена или изпратена." },
      ],
    },
    severe: {
      lead: "Изгледът за опасно време обединява официалните предупреждения на националните метеорологични служби и оценка на риска, базирана на модели, за вашето място, така че един поглед да казва дали следващите часове изискват внимание. Започва с активните предупреждения, след това с основния риск от бури, вятър и жега. Три теми:",
      groups: [
        { label: "Официални предупреждения", text: "Активни предупреждения от национални служби (DWD, NWS, JMA и MeteoAlarm в цяла Европа), със степента на опасност и срока на валидност." },
        { label: "Риск от бури и вятър", text: "Базирана на модели оценка на енергията на бурите и потенциала за вреден вятър, за да видите как рискът нараства, преди да бъде издадено предупреждение." },
        { label: "Жега и още", text: "Топлинен стрес и други сигнали за опасност, които допълват официалните предупреждения за по-пълна картина." },
      ],
    },
    travel: {
      lead: "Изгледът за пътуване отговаря на различен въпрос от обикновената прогноза: не какво е времето тук, а къде е добре точно сега. Класира градове, плажове и ски курорти според условия в реално време и ви позволява да сравнявате кандидати, така че дестинацията идва при вас. Три теми:",
      groups: [
        { label: "Най-добре точно сега", text: "Бързи избори „най-добро време днес“ в реално време сред градове, плажове и ски курорти, така че слънчева дестинация да изникне мигновено." },
        { label: "Сравнете", text: "Поставете кандидат-дестинации една до друга по критериите, които имат значение за пътуване – топлина, слънце и дъжд." },
        { label: "Наблизо и проучване", text: "Открийте места близо до точка на интерес, класирани според това колко е приятно времето за престой навън." },
      ],
    },
    copilot: {
      lead: "Метеорологичният копилот ви позволява да питате за прогнозата на обикновен език – „трябва ли ми чадър този следобед?“, „кой е най-добрият ден тази седмица за боядисване на оградата?“ – и отговаря от данни на модел в реално време, вместо да ви кара да четете графика. Наред с отговорите предлага практически препоръки за деня ви. Три теми:",
      groups: [
        { label: "Питайте за всичко", text: "Въпроси на обикновен език за температура, дъжд, вятър или най-доброто време за дадена дейност, с директен отговор." },
        { label: "Обосновани отговори", text: "Отговорите се опират на същите данни от метеорологични модели в реално време като останалата част от приложението, а не на догадки." },
        { label: "Препоръки", text: "Практически предложения за деня – кога да излезете, какво да вземете – изведени от текущата прогноза." },
      ],
    },
  },
  hr: {
    "air-quality": {
      lead: "Prikaz kvalitete zraka sirova očitanja onečišćujućih tvari pretvara u jedan indeks usmjeren na zdravlje, da na prvi pogled odlučite hoćete li prozračiti, otići trčati ili osjetljive članove obitelji zadržati unutra. Prvo ukupni indeks, zatim tvar koja ga određuje. Tri stvari za provjeru:",
      groups: [
        { label: "Ukupni indeks", text: "Europski indeks kvalitete zraka razvrstava zrak od dobrog do iznimno lošeg, spajajući glavne onečišćujuće tvari u jedan upotrebljiv broj." },
        { label: "Prevladavajuća tvar", text: "Tvar koja indeks diže najviše – obično PM2,5, ozon ili dušikov dioksid – da znate što zapravo udišete." },
        { label: "Trend u 24 sata", text: "Kako se zrak promijenio u posljednjem danu, da vidite popravlja li se stanje ili se pogoršava." },
      ],
    },
    pollen: {
      lead: "Peludna prognoza pokazuje koliko peluda glavnih alergenih biljaka ima u zraku, kako bi osobe s peludnom groznicom dan planirale prema koncentracijama umjesto da ih zatekne. Pokriva Europu putem modela kvalitete zraka CAMS. Tri stvari za provjeru:",
      groups: [
        { label: "Kojeg peluda ima najviše", text: "Pelud trava, breze, johe, pelina, ambrozije i masline prati se zasebno, pa točno vidite koji alergen danas izaziva vaše tegobe." },
        { label: "Današnja razina rizika", text: "Svaka vrsta peluda razvrstana je od niske do vrlo visoke – sirovi broj zrnaca postaje upotrebljiv alergijski rizik." },
        { label: "Nadolazeći dani", text: "Višednevna prognoza pokazuje rastu li koncentracije ili popuštaju – zgodno za planiranje lijekova, rublja i aktivnosti na otvorenom." },
      ],
    },
    aviation: {
      lead: "Prikaz zrakoplovnog vremena sažima prognozu za zračnu luku ili bilo koje koordinate u signale koje pilot pregledava prije leta: kategoriju leta, što je određuje i vjetar u kojem ćete zaista sletjeti. Svaka se vrijednost izračunava uživo iz najnovijeg izvođenja modela putem Open-Meteo i grupirana je u tri teme:",
      groups: [
        { label: "Kategorija leta", text: "VFR, MVFR, IFR ili LIFR prema procijenjenoj bazi oblaka i vidljivosti; prikaz uvijek uzima nepovoljniju od tih dviju vrijednosti." },
        { label: "Baza oblaka i vidljivost", text: "Visina baze oblaka i horizontalna vidljivost, dvije veličine koje odlučuju ostaje li let vizualni ili prelazi na instrumente." },
        { label: "Vjetar i tlak", text: "Prizemni vjetar i udari s kontekstom bočnog vjetra za pistu, kao i tlak QNH za postavljanje visinomjera." },
      ],
    },
    climate: {
      lead: "Prikaz klime pokazuje dugoročne prosjeke mjesta: kako izgleda tipičan mjesec, a ne samo idući dani. To je pozadina koja govori je li danas neobično toplo, vlažno ili mirno, a temelji se na desetljećima podataka reanalize. Tri teme:",
      groups: [
        { label: "Temperaturne norme", text: "Prosječna temperatura svakog mjeseca tijekom godine, da jednim pogledom uhvatite sezonski hod temperature." },
        { label: "Kiša i vlažni mjeseci", text: "Tipične oborine za svaki mjesec, tako da se kišni i suhi dio godine jasno izdvajaju – ključno za planiranje putovanja i radova na otvorenom." },
        { label: "Rekordi i karakteristični dani", text: "Najtopliji, najhladniji i najkišovitiji pojedinačni dan referentnog razdoblja, uz to koliko vrućih dana, mraznih dana i tropskih noći donosi tipična godina." },
      ],
    },
    history: {
      lead: "Prikaz povijesti osvrće se na posljednje tjedne vremena mjesta: dnevne maksimume, minimume i oborine koji su se doista dogodili, uz istaknute najtoplije, najhladnije i najkišovitije dane. To je kontekst koji govori je li proteklo razdoblje bilo neobično i na čemu prognoza gradi. Tri teme:",
      groups: [
        { label: "Maksimumi i minimumi", text: "Nedavni niz dnevnih najviših i najnižih temperatura za vašu točnu lokaciju – posljednji tjedni jednim pogledom." },
        { label: "Oborine", text: "Koliko je kiše u razdoblju stvarno palo, da procijenite je li bila vlažna ili suha faza." },
        { label: "Istaknuti dani", text: "Najtopliji, najhladniji i najkišovitiji dani razdoblja istaknuti izravno, bez preturanja po grafikonu." },
      ],
    },
    hourly: {
      lead: "Satni prikaz raščlanjuje idućih 48 sati, sat po sat: razlučivost koja vam treba da uklopite put, trčanje ili rad na otvorenom između kiše i vjetra. Kompaktna traka otvara brzi pregled; slijedi potpuna, izvoziva tablica sa svim poljima. Tri teme:",
      groups: [
        { label: "Temperatura po satima", text: "Stvarna i osjetna temperatura za svaki od idućih 48 sati, da točno vidite kada se zagrijava ili hladi." },
        { label: "Kiša po satima", text: "Vjerojatnost i količina kiše sat po sat – razlika između toga da vas zatekne i da pričekate deset minuta." },
        { label: "Vjetar i izvoz", text: "Brzina vjetra i udari po satu, uz tlak, vlažnost, naoblaku, vidljivost i UV indeks u cijeloj tablici – s izvozom u CSV, JSON, XML ili PDF za vlastite analize." },
      ],
    },
    longrange: {
      lead: "Dugoročni prikaz produžuje prognozu na 35 dana za vaše mjesto pomoću ansambla – mnogo izvođenja modela odjednom – i, što je najvažnije, pokazuje koliko je pouzdana. Šireći se stožac pouzdanosti jasno pokazuje da je daleki horizont signal, a ne obećanje, kako biste planirali bez pretjeranog oslanjanja na udaljenije tjedne. Tri teme:",
      groups: [
        { label: "Trend na 35 dana", text: "Temperaturni trend ansambla do 35 dana, da uhvatite oblik nadolazećih tjedana umjesto jedne determinističke krivulje." },
        { label: "Trend oborina", text: "Tendencija vlažno/suho tijekom razdoblja, da rano uočite dulje kišovite ili stabilne faze." },
        { label: "Pouzdanost", text: "Stožac koji se širi s horizontom i jasno pokazuje gdje je prognoza pouzdana, a gdje je riječ samo o trendu." },
      ],
    },
    map: {
      lead: "Karta vremena postavlja animirani radar oborina te slojeve vjetra, temperature i naoblake preko interaktivne svjetske osnovne karte koju možete pomicati i zumirati. Stil osnovne karte i sloj vremena neovisni su, a svaki je prikaz veza za dijeljenje – pošaljite nekome točno onu kartu koju gledate. Tri teme:",
      groups: [
        { label: "Slojevi", text: "Animirani radar oborina te slojevi vjetra, temperature i naoblake koje možete uključiti nad bilo kojom regijom da vidite obrazac, a ne samo jednu točku." },
        { label: "Gradovi", text: "Oznake gradova s uvjetima u stvarnom vremenu, pa karta služi i kao brz pregled više gradova." },
        { label: "Prikazi za dijeljenje", text: "Stil, sloj i istaknuti gradovi kodirani su u URL-u, pa se svako stanje karte može spremiti ili podijeliti." },
      ],
    },
    outlook: {
      lead: "Prikaz karte prognoze pokazuje vrijeme cijele zemlje na jednoj interaktivnoj karti: prebacujte između temperature, oborine, naoblake i vjetra, listajte danas, sutra i prekosutra i pročitajte ispod trodnevnu prognozu za zemlju. Svaka zemlja i dan imaju vlastiti URL za dijeljenje. Tri teme:",
      groups: [
        { label: "Karta zemlje i slojevi", text: "Cijela zemlja kao jedna karta, sa slojevima temperature, kiše, naoblake i vjetra koje možete prebacivati da uzorak vidite jednim pogledom." },
        { label: "Trodnevna prognoza", text: "Maksimumi, minimumi, uvjeti i vjerojatnost kiše za danas, sutra i prekosutra – karta i pločice mijenjaju se zajedno kad promijenite dan." },
        { label: "Veze za dijeljenje", text: "Svaka zemlja i dan imaju vlastiti URL (na primjer /weather-map-forecast/<zemlja>/tomorrow), pa se određena karta može spremiti ili poslati." },
      ],
    },
    severe: {
      lead: "Prikaz opasnog vremena objedinjuje službena upozorenja nacionalnih meteoroloških službi i procjenu rizika utemeljenu na modelima za vaše mjesto, pa jedan pogled govori zahtijevaju li idući sati pozornost. Počinje aktivnim upozorenjima, zatim temeljnim rizikom od grmljavine, vjetra i vrućine. Tri teme:",
      groups: [
        { label: "Službena upozorenja", text: "Aktivna upozorenja nacionalnih službi (DWD, NWS, JMA i MeteoAlarm diljem Europe), s njihovom ozbiljnošću i razdobljem valjanosti." },
        { label: "Rizik od grmljavine i vjetra", text: "Procjena energije grmljavine i potencijala za štetan vjetar utemeljena na modelima, da vidite kako rizik raste prije nego što se izda upozorenje." },
        { label: "Vrućina i ostalo", text: "Toplinski stres i drugi signali opasnosti koji nadopunjuju službena upozorenja za potpuniju sliku." },
      ],
    },
    travel: {
      lead: "Prikaz putovanja odgovara na drukčije pitanje od uobičajene prognoze: ne kakvo je vrijeme ovdje, nego gdje je dobro upravo sada. Rangira gradove, plaže i skijališta prema uvjetima u stvarnom vremenu i omogućuje usporedbu kandidata, pa odredište ne morate sami tražiti. Tri teme:",
      groups: [
        { label: "Najbolje upravo sada", text: "Brzi izbori „najbolje vrijeme danas“ u stvarnom vremenu među gradovima, plažama i skijalištima, da sunčano odredište iskoči u trenu." },
        { label: "Usporedi", text: "Usporedite odabrana odredišta jedno uz drugo prema kriterijima važnima za putovanje – toplina, sunce i kiša." },
        { label: "U blizini i istraživanje", text: "Otkrijte mjesta blizu točke interesa, rangirana prema tome koliko je vrijeme ugodno za boravak vani." },
      ],
    },
    copilot: {
      lead: "Vremenski kopilot omogućuje vam da o prognozi pitate običnim jezikom – „trebam li kišobran danas poslijepodne?“, „koji je najbolji dan ovaj tjedan za bojenje ograde?“ – i odgovara iz podataka modela u stvarnom vremenu umjesto da vas tjera na čitanje grafikona. Uz odgovore nudi praktične preporuke za vaš dan. Tri teme:",
      groups: [
        { label: "Pitajte bilo što", text: "Pitanja običnim jezikom o temperaturi, kiši, vjetru ili najboljem trenutku za aktivnost, s izravnim odgovorom." },
        { label: "Utemeljeni odgovori", text: "Odgovori se oslanjaju na iste podatke vremenskih modela u stvarnom vremenu kao i ostatak aplikacije, a ne na nagađanja." },
        { label: "Preporuke", text: "Praktični prijedlozi za dan – kada krenuti, što ponijeti – izvedeni iz trenutne prognoze." },
      ],
    },
  },
  sl: {
    "air-quality": {
      lead: "Pogled na kakovost zraka surove meritve onesnaževal spremeni v en sam, zdravju namenjen indeks, da se na prvi pogled odločite, ali prezračiti, iti na tek ali občutljive družinske člane obdržati doma. Najprej skupni indeks, nato onesnaževalo, ki ga določa. Tri stvari za pregled:",
      groups: [
        { label: "Skupni indeks", text: "Evropski indeks kakovosti zraka razvršča zrak od dobrega do izjemno slabega in glavna onesnaževala združi v eno uporabno število." },
        { label: "Prevladujoče onesnaževalo", text: "Onesnaževalo, ki indeks dvigne najvišje – običajno PM2,5, ozon ali dušikov dioksid – da veste, kaj v resnici vdihavate." },
        { label: "Trend zadnjih 24 ur", text: "Kako se je zrak spremenil v zadnjem dnevu, da vidite, ali se razmere izboljšujejo ali slabšajo." },
      ],
    },
    pollen: {
      lead: "Napoved cvetnega prahu pokaže, koliko peloda glavnih alergenih rastlin je v zraku, da lahko ljudje s senenim nahodom dan načrtujejo po koncentracijah in jih ta ne preseneti. Pokriva Evropo prek modela kakovosti zraka CAMS. Tri stvari za pregled:",
      groups: [
        { label: "Kateri pelod je visok", text: "Pelod trav, breze, jelše, pelina, ambrozije in oljke se spremlja ločeno, zato natančno vidite, kateri alergen danes povzroča vaše težave." },
        { label: "Današnja stopnja tveganja", text: "Vsaka vrsta peloda je razvrščena od nizke do zelo visoke – surovo število zrn postane uporabno alergijsko tveganje." },
        { label: "Prihodnji dnevi", text: "Večdnevna napoved pokaže, ali koncentracije naraščajo ali popuščajo – priročno za načrtovanje zdravil, perila in dejavnosti na prostem." },
      ],
    },
    aviation: {
      lead: "Prikaz letalskega vremena strne napoved za letališče ali poljubne koordinate v signale, ki jih pilot pregleda pred letom: kategorijo leta, kaj jo določa in veter, v katerem boste dejansko pristali. Vsaka vrednost se izračuna v živo iz najnovejšega zagona modela prek Open-Meteo in je razvrščena v tri teme:",
      groups: [
        { label: "Kategorija leta", text: "VFR, MVFR, IFR ali LIFR glede na ocenjeno spodnjo mejo oblakov in vidljivost; plošča vedno prikaže bolj omejujočo od obeh." },
        { label: "Spodnja meja oblakov in vidljivost", text: "Višina spodnje meje oblakov in vodoravna vidljivost, dve količini, ki odločata, ali let ostane vizualni ali preide na inštrumente." },
        { label: "Veter in tlak", text: "Prizemni veter in sunki s kontekstom bočnega vetra za stezo ter tlak QNH za nastavitev višinomera." },
      ],
    },
    climate: {
      lead: "Prikaz podnebja prikazuje dolgoročna povprečja kraja: kako je videti tipičen mesec, ne le prihodnji dnevi. To je ozadje, ki pove, ali je danes nenavadno toplo, mokro ali mirno, in temelji na desetletjih podatkov ponovne analize. Tri teme:",
      groups: [
        { label: "Temperaturne norme", text: "Povprečna temperatura vsakega meseca skozi leto, da z enim pogledom ujamete sezonsko obliko kraja." },
        { label: "Dež in mokri meseci", text: "Značilne padavine za vsak mesec, tako da mokri in suhi del leta jasno izstopata – ključno za načrtovanje potovanj in dela na prostem." },
        { label: "Rekordi in značilni dnevi", text: "Najtoplejši, najhladnejši in najbolj deževni dan celotnega referenčnega obdobja, poleg tega koliko vročih dni, mrzlih dni in tropskih noči prinese običajno leto." },
      ],
    },
    history: {
      lead: "Prikaz zgodovine se ozre na zadnje tedne vremena kraja: na dnevne najvišje, najnižje vrednosti in padavine, ki so se dejansko zgodile, z izpostavljenimi najtoplejšimi, najhladnejšimi in najbolj deževnimi dnevi. To je kontekst, ki pove, ali je bilo preteklo obdobje nenavadno in na čem gradi napoved. Tri teme:",
      groups: [
        { label: "Najvišje in najnižje", text: "Nedavni niz dnevnih najvišjih in najnižjih temperatur za vašo natančno lokacijo – zadnji tedni z enim pogledom." },
        { label: "Padavine", text: "Koliko dežja je v obdobju dejansko padlo, da presodite, ali je bila mokra ali suha faza." },
        { label: "Izstopajoči dnevi", text: "Najtoplejši, najhladnejši in najbolj deževni dnevi obdobja neposredno izpostavljeni, brez brskanja po grafu." },
      ],
    },
    hourly: {
      lead: "Urni prikaz razčleni naslednjih 48 ur, uro za uro: ločljivost, ki jo potrebujete, da vključite pot, tek ali delo na prostem med dež in veter. Kompakten trak odpre hiter pregled; sledi popolna, izvozljiva tabela z vsemi polji. Tri teme:",
      groups: [
        { label: "Temperatura po urah", text: "Dejanska in občutena temperatura za vsako od naslednjih 48 ur, da natančno vidite, kdaj se ogreje ali ohladi." },
        { label: "Čas dežja", text: "Verjetnost in količina dežja uro za uro – razlika med tem, da vas ujame, in tem, da počakate deset minut." },
        { label: "Veter in izvoz", text: "Hitrost vetra in sunki po urah, poleg tega tlak, vlažnost, oblačnost, vidnost in UV indeks v celotni tabeli – z izvozom v CSV, JSON, XML ali PDF za lastne analize." },
      ],
    },
    longrange: {
      lead: "Dolgoročni prikaz razširi obete na 35 dni za vaš kraj s pomočjo ansambla – več zagonov modela hkrati – in, kar je najpomembneje, prikaže, kako zanesljiv je. Širječi se stožec zaupanja pojasni, da je daljno obzorje signal, ne obljuba, da lahko načrtujete brez pretiranega zanašanja na zadnje tedne. Tri teme:",
      groups: [
        { label: "Trend za 35 dni", text: "Ansambelski temperaturni trend do 35 dni, da ujamete obliko prihajajočih tednov namesto ene same deterministične krivulje." },
        { label: "Obeti padavin", text: "Težnja mokro/suho skozi obdobje, da zgodaj opazite dolgotrajne deževne ali stabilne faze." },
        { label: "Zaupanje", text: "Stožec, ki se z obzorjem širi in pošteno prikaže, kje so obeti trdni in kje so le trend." },
      ],
    },
    map: {
      lead: "Vremenski zemljevid postavi animirani padavinski radar ter sloje vetra, temperature in oblačnosti na interaktiven svetovni osnovni zemljevid, ki ga lahko premikate in povečujete. Slog osnovnega zemljevida in vremenski sloj sta neodvisna, vsak pogled pa je povezava za deljenje – pošljite komu natanko tisti zemljevid, ki ga gledate. Tri teme:",
      groups: [
        { label: "Sloji", text: "Animirani padavinski radar ter sloji vetra, temperature in oblačnosti, ki jih lahko vklopite nad katero koli regijo, da vidite vzorec, ne le ene točke." },
        { label: "Mesta", text: "Oznake mest s pogoji v realnem času, tako da zemljevid služi tudi kot hiter pregled več mest." },
        { label: "Pogledi za deljenje", text: "Slog, sloj in izpostavljena mesta so zakodirani v URL-ju, tako da je mogoče vsako stanje zemljevida shraniti ali deliti." },
      ],
    },
    outlook: {
      lead: "Pogled zemljevida napovedi prikazuje vreme celotne države na enem interaktivnem zemljevidu: preklapljajte med temperaturo, padavinami, oblačnostjo in vetrom, listajte med danes, jutri in pojutrišnjim ter spodaj preberite trodnevno napoved za državo. Vsaka država in dan imata svoj URL za deljenje. Tri teme:",
      groups: [
        { label: "Zemljevid države in sloji", text: "Celotna država kot en zemljevid, s sloji temperature, dežja, oblačnosti in vetra, ki jih lahko preklapljate, da vzorec vidite z enim pogledom." },
        { label: "Trodnevna napoved", text: "Najvišje, najnižje vrednosti, pogoji in možnost dežja za danes, jutri in pojutrišnjim – zemljevid in ploščice se spremenijo skupaj, ko zamenjate dan." },
        { label: "Povezave za deljenje", text: "Vsaka država in dan imata svoj URL (na primer /weather-map-forecast/<država>/tomorrow), tako da je določen zemljevid mogoče shraniti ali poslati." },
      ],
    },
    severe: {
      lead: "Prikaz nevarnega vremena združi uradna opozorila nacionalnih vremenskih služb in oceno tveganja na podlagi modelov za vaš kraj, tako da en pogled pove, ali prihajajoče ure zahtevajo pozornost. Začne z aktivnimi opozorili, nato z osnovnim tveganjem neviht, vetra in vročine. Tri teme:",
      groups: [
        { label: "Uradna opozorila", text: "Aktivna opozorila nacionalnih služb (DWD, NWS, JMA in MeteoAlarm po vsej Evropi), z njihovo resnostjo in časovnim oknom, ki ga pokrivajo." },
        { label: "Tveganje neviht in vetra", text: "Ocena, na podlagi modelov, energije neviht in možnosti škodljivega vetra, da vidite, kako tveganje narašča, preden je izdano opozorilo." },
        { label: "Vročina in več", text: "Toplotni stres in drugi signali nevarnosti, ki dopolnjujejo uradna opozorila za popolnejšo sliko." },
      ],
    },
    travel: {
      lead: "Prikaz potovanja odgovori na drugačno vprašanje kot običajna napoved: ne kakšno je vreme tukaj, ampak kje je dobro prav zdaj. Razvrsti mesta, plaže in smučišča glede na pogoje v realnem času in omogoča primerjavo kandidatov, tako da cilj pride k vam. Tri teme:",
      groups: [
        { label: "Zdaj najboljše", text: "Hitri izbori „najboljše vreme danes“ v realnem času med mesti, plažami in smučišči, da sončni cilj takoj izskoči." },
        { label: "Primerjaj", text: "Postavite kandidatne cilje enega ob drugega glede na merila, pomembna za potovanje – toplota, sonce in dež." },
        { label: "V bližini in raziskovanje", text: "Odkrijte kraje blizu točke zanimanja, razvrščene glede na to, kako prijetno je vreme za bivanje na prostem." },
      ],
    },
    copilot: {
      lead: "Vremenski sopilot vam omogoča, da o napovedi vprašate v vsakdanjem jeziku – „ali danes popoldne potrebujem dežnik?“, „kateri je najboljši dan ta teden za barvanje ograje?“ – in odgovori iz podatkov modela v realnem času, namesto da bi morali brati graf. Ob odgovorih ponuja praktična priporočila za vaš dan. Tri teme:",
      groups: [
        { label: "Vprašajte karkoli", text: "Vprašanja v vsakdanjem jeziku o temperaturi, dežju, vetru ali najboljšem času za dejavnost, z neposrednim odgovorom." },
        { label: "Utemeljeni odgovori", text: "Odgovori temeljijo na istih podatkih vremenskih modelov v realnem času kot preostanek aplikacije, ne na ugibanju." },
        { label: "Priporočila", text: "Praktični predlogi za dan – kdaj oditi, kaj vzeti s seboj – izpeljani iz trenutne napovedi." },
      ],
    },
  },
  et: {
    "air-quality": {
      lead: "Õhukvaliteedi vaade muudab saasteainete toornäidud üheks tervisele suunatud indeksiks, et otsustaksite ühe pilguga, kas tuulutada, minna jooksma või hoida tundlikud pereliikmed toas. Alustab koondindeksist ja seejärel seda kujundavast saasteainest. Kolm asja, mida vaadata:",
      groups: [
        { label: "Koondindeks", text: "Euroopa õhukvaliteedi indeks liigitab õhu heast äärmiselt halvani, koondades peamised saasteained üheks kasutatavaks numbriks." },
        { label: "Valdav saasteaine", text: "Saasteaine, mis tõstab indeksit kõige rohkem – tavaliselt PM2,5, osoon või lämmastikdioksiid – et teaksite, mida tegelikult hingate." },
        { label: "24 tunni suundumus", text: "Kuidas õhk on viimase ööpäevaga muutunud, et eristada paranemist halvenemisest." },
      ],
    },
    pollen: {
      lead: "Õietolmu prognoos näitab, kui palju peamiste allergeensete taimede õietolmu on õhus, et heinapalavikuga inimesed saaksid päeva sisustada kontsentratsioonide järgi, mitte üllatusena. Katab Euroopat CAMS-i õhukvaliteedi mudeli abil. Kolm asja, mida vaadata:",
      groups: [
        { label: "Milline õietolm on kõrge", text: "Kõrreliste, kase, lepa, puju, ambroosia ja oliivi õietolmu jälgitakse eraldi, nii et näete täpselt, milline allergeen täna vaevusi tekitab." },
        { label: "Tänane riskitase", text: "Iga õietolmuliik jaotatakse madalast väga kõrgeni, muutes toored terade arvud kasutatavaks allergiariskiks." },
        { label: "Lähipäevad", text: "Mitmepäevane prognoos näitab, kas sisaldus kasvab või taandub – mugav ravimite, pesu ja välitegevuste ajastamiseks." },
      ],
    },
    aviation: {
      lead: "Lennuilma vaade koondab prognoosi lennuvälja või mis tahes koordinaadi kohta signaalideks, mida piloot enne lendu üle vaatab: lennukategooria, mis seda määrab, ja tuul, milles te tegelikult maandute. Iga väärtus arvutatakse reaalajas uusimast mudelijooksust Open-Meteo kaudu ja rühmitatakse kolme teemasse:",
      groups: [
        { label: "Lennukategooria", text: "VFR, MVFR, IFR või LIFR hinnatud pilvede alumise piiri ja nähtavuse põhjal; tabel näitab alati kahest piiravamat." },
        { label: "Pilvede alumine piir ja nähtavus", text: "Pilvede alumise piiri kõrgus ja horisontaalne nähtavus, kaks suurust, mis otsustavad, kas lend jääb visuaalseks või läheb üle instrumentidele." },
        { label: "Tuul ja rõhk", text: "Maapinnalähedane tuul ja puhangud koos külgtuule hinnanguga raja suhtes ning QNH-rõhk kõrgusmõõturi seadistamiseks." },
      ],
    },
    climate: {
      lead: "Kliimavaade näitab koha pikaajalisi keskmisi: milline näeb välja tüüpiline kuu, mitte ainult lähipäevad. See on taust, mis annab teada, kas täna on ebatavaliselt soe, märg või vaikne, ja tugineb aastakümnete taasanalüüsi andmetele. Kolm teemat:",
      groups: [
        { label: "Temperatuuri normid", text: "Iga kuu keskmine temperatuur läbi aasta, et haarata ühe pilguga koha hooajaline kuju." },
        { label: "Vihm ja märjad kuud", text: "Tüüpilised sademed iga kuu kohta, nii et aasta märg ja kuiv osa tulevad selgelt esile – oluline reiside ja väliste tööde planeerimisel." },
        { label: "Rekordid ja iseloomulikud päevad", text: "Võrdlusperioodi soojim, külmim ja vihmasim üksikpäev, lisaks see, mitu kuumapäeva, külmapäeva ja troopilist ööd tüüpiline aasta toob." },
      ],
    },
    history: {
      lead: "Ajaloovaade vaatab tagasi koha viimaste nädalate ilmale: päevastele maksimumidele, miinimumidele ja sademetele, mis tegelikult aset leidsid, kõige soojemate, külmemate ja vihmasemate päevadega esile tõstetuna. See on kontekst, mis ütleb, kas möödunud periood oli ebatavaline ja millele prognoos tugineb. Kolm teemat:",
      groups: [
        { label: "Maksimumid ja miinimumid", text: "Hiljutine rida päevaseid maksimum- ja miinimumtemperatuure teie täpse asukoha jaoks – viimased nädalad ühe pilguga." },
        { label: "Sademed", text: "Kui palju vihma perioodil tegelikult sadas, et hinnata, kas oli märg või kuiv faas." },
        { label: "Silmapaistvad päevad", text: "Perioodi kõige soojemad, külmemad ja vihmasemad päevad otse esile tõstetud, ilma graafikus tuhnimata." },
      ],
    },
    hourly: {
      lead: "Tunnivaade jaotab järgmised 48 tundi tund tunni haaval: eraldusvõime, mida vajate, et sobitada sõit, jooks või väline töö vihma ja tuule vahele. Kompaktne riba avab kiire ülevaate; järgneb täielik, eksporditav tabel kõigi väljadega. Kolm teemat:",
      groups: [
        { label: "Temperatuur tundide kaupa", text: "Tegelik ja tajutav temperatuur igaks järgmiseks 48 tunniks, et näha täpselt, millal läheb soojemaks või jahedamaks." },
        { label: "Vihma ajastus", text: "Vihma tõenäosus ja kogus tund tunni haaval – vahe selle vahel, kas jääte vihma kätte või ootate kümme minutit." },
        { label: "Tuul ja eksport", text: "Tuule kiirus ja puhangud tundide kaupa, lisaks rõhk, niiskus, pilvisus, nähtavus ja UV-indeks kogu tabelis, mille saab oma analüüsideks eksportida CSV-, JSON-, XML- või PDF-failina." },
      ],
    },
    longrange: {
      lead: "Pikaajaline vaade venitab väljavaate 35 päevani teie koha jaoks ansambli abil – palju mudelijookse korraga – ja, mis kõige tähtsam, näitab, kui kindel see on. Laienev usalduskoonus teeb selgeks, et kauge horisont on signaal, mitte lubadus, et saaksite planeerida, ilma et toetuksite liialt viimastele nädalatele. Kolm teemat:",
      groups: [
        { label: "35 päeva trend", text: "Ansambli temperatuuritrend kuni 35 päeva, et haarata eelseisvate nädalate kuju ühe deterministliku kõvera asemel." },
        { label: "Sademete väljavaade", text: "Märg/kuiv-kalduvus kogu perioodi vältel, et varakult märgata pikaajalisi vihmaseid või stabiilseid faase." },
        { label: "Usaldus", text: "Koonus, mis laieneb horisondiga ja näitab ausalt, kus on väljavaade kindel ja kus vaid trend." },
      ],
    },
    map: {
      lead: "Ilmakaart asetab animeeritud sademeteradari ning tuule-, temperatuuri- ja pilvekihid interaktiivsele üleilmsele aluskaardile, mida saate liigutada ja suumida. Aluskaardi stiil ja ilmakiht on sõltumatud ning iga vaade on jagatav link – saatke kellelegi täpselt see kaart, mida vaatate. Kolm teemat:",
      groups: [
        { label: "Kihid", text: "Animeeritud sademeteradar ning tuule-, temperatuuri- ja pilvekihid, mille saate sisse lülitada mis tahes piirkonna kohal, et näha mustrit, mitte ainult üht punkti." },
        { label: "Linnad", text: "Linnamärgised reaalajas tingimustega, nii et kaart toimib ka kiire ülevaatena mitmest linnast." },
        { label: "Jagatavad vaated", text: "Stiil, kiht ja esiletõstetud linnad on kodeeritud URL-i, nii et kaardi mis tahes olekut saab salvestada või jagada." },
      ],
    },
    outlook: {
      lead: "Prognoosikaardi vaade näitab terve riigi ilma ühel interaktiivsel kaardil: lülituge temperatuuri, sademete, pilvisuse ja tuule vahel, kerige läbi tänase, homse ja ülehomse ning lugege all riigi kolme päeva prognoosi. Igal riigil ja päeval on oma jagatav URL. Kolm teemat:",
      groups: [
        { label: "Riigi kaart ja kihid", text: "Kogu riik ühe kaardina, temperatuuri, vihma, pilvisuse ja tuule kihtidega, mille vahel saate lülituda, et mustrit ühe pilguga näha." },
        { label: "Kolme päeva prognoos", text: "Maksimumid, miinimumid, tingimused ja vihma tõenäosus tänaseks, homseks ja ülehomseks – kaart ja plaadid muutuvad koos, kui päeva vahetad." },
        { label: "Jagatavad lingid", text: "Igal riigil ja päeval on oma URL (näiteks /weather-map-forecast/<riik>/tomorrow), nii et kindlat kaarti saab salvestada või saata." },
      ],
    },
    severe: {
      lead: "Ohtliku ilma vaade koondab riiklike ilmateenistuste ametlikud hoiatused ja mudelipõhise riskihinnangu teie koha jaoks, nii et üksainus pilk ütleb, kas eelseisvad tunnid nõuavad tähelepanu. See alustab aktiivsetest hoiatustest, seejärel alusriskist äikese, tuule ja kuumuse osas. Kolm teemat:",
      groups: [
        { label: "Ametlikud hoiatused", text: "Aktiivsed hoiatused riiklikelt teenistustelt (DWD, NWS, JMA ja MeteoAlarm üle kogu Euroopa), nende raskusastme ja ajaaknaga, mida need katavad." },
        { label: "Äikese- ja tuulerisk", text: "Mudelipõhine hinnang äikeseenergia ja kahjuliku tuule potentsiaali kohta, et näha riski kasvamas enne hoiatuse väljastamist." },
        { label: "Kuumus ja muu", text: "Kuumastress ja muud ohumärgid, mis täiendavad ametlikke hoiatusi täielikuma pildi saamiseks." },
      ],
    },
    travel: {
      lead: "Reisivaade vastab teistsugusele küsimusele kui tavaline prognoos: mitte milline on ilm siin, vaid kus on praegu hea. See järjestab linnad, rannad ja suusakuurordid reaalajas tingimuste järgi ja laseb kandidaate võrrelda, nii et sihtkoht tuleb teie juurde. Kolm teemat:",
      groups: [
        { label: "Praegu parim", text: "Reaalajas kiirvalikud „parim ilm täna“ linnade, randade ja suusakuurortide seas, nii et päikeseline sihtkoht kerkib kohe esile." },
        { label: "Võrdle", text: "Asetage kandidaatsihtkohad kõrvuti reisi jaoks oluliste kriteeriumide järgi – soojus, päike ja vihm." },
        { label: "Lähedal ja avastamine", text: "Avastage kohti huvipunkti lähedal, järjestatuna selle järgi, kui meeldiv on ilm väljas viibimiseks." },
      ],
    },
    copilot: {
      lead: "Ilmakaaspilot laseb teil prognoosi kohta küsida tavakeeles – „kas mul on täna pärastlõunal vihmavarju vaja?“, „milline on sel nädalal parim päev aia värvimiseks?“ – ja vastab reaalajas mudeliandmetest, selle asemel et sundida teid graafikut lugema. Vastuste kõrval pakub praktilisi soovitusi teie päevaks. Kolm teemat:",
      groups: [
        { label: "Küsige ükskõik mida", text: "Tavakeelsed küsimused temperatuuri, vihma, tuule või tegevuse parima aja kohta, otsese vastusega." },
        { label: "Põhjendatud vastused", text: "Vastused tuginevad samadele reaalajas ilmamudeliandmetele nagu ülejäänud rakendus, mitte oletustele." },
        { label: "Soovitused", text: "Praktilised ettepanekud päevaks – millal välja minna, mida kaasa võtta – tuletatuna praegusest prognoosist." },
      ],
    },
  },
  lv: {
    "air-quality": {
      lead: "Gaisa kvalitātes skats pārvērš neapstrādātus piesārņotāju rādījumus vienā uz veselību vērstā indeksā, lai ar vienu skatienu izlemtu, vai vēdināt, doties skriet vai paturēt mājās jutīgos ģimenes locekļus. Vispirms kopējais indekss, tad piesārņotājs, kas to nosaka. Trīs lietas, ko pārbaudīt:",
      groups: [
        { label: "Kopējais indekss", text: "Eiropas gaisa kvalitātes indekss iedala gaisu no laba līdz ārkārtīgi sliktam, apvienojot galvenos piesārņotājus vienā izmantojamā skaitlī." },
        { label: "Dominējošais piesārņotājs", text: "Piesārņotājs, kas indeksu ceļ visaugstāk – parasti PM2,5, ozons vai slāpekļa dioksīds –, lai zinātu, ko patiesībā ieelpojat." },
        { label: "24 stundu tendence", text: "Kā gaiss mainījies pēdējā diennaktī, lai atšķirtu uzlabošanos no pasliktināšanās." },
      ],
    },
    pollen: {
      lead: "Putekšņu prognoze rāda, cik daudz galveno alergēno augu putekšņu ir gaisā, lai siena drudža slimnieki dienu plānotu pēc koncentrācijas, nevis tiktu pārsteigti. Tā aptver Eiropu, izmantojot CAMS gaisa kvalitātes modeli. Trīs lietas, ko pārbaudīt:",
      groups: [
        { label: "Kuri putekšņi ir augsti", text: "Graudzāļu, bērza, alkšņa, vērmeles, ambrozijas un olīvkoka putekšņus seko atsevišķi, tāpēc redzat, tieši kurš alergēns šodien izraisa simptomus." },
        { label: "Šodienas riska līmenis", text: "Katrs putekšņu veids tiek iedalīts no zema līdz ļoti augstam, pārvēršot neapstrādātus skaitļus izmantojamā alerģijas riskā." },
        { label: "Tuvākās dienas", text: "Vairāku dienu prognoze rāda, vai koncentrācija pieaug vai mazinās – noderīgi zāļu, veļas un āra plānu laikam." },
      ],
    },
    aviation: {
      lead: "Aviācijas laika skats saspiež prognozi lidostai vai jebkurām koordinātām signālos, kurus pilots pārskata pirms lidojuma: lidojuma kategorijā, kas to nosaka, un vējā, kurā jūs patiešām nolaidīsieties. Katra vērtība tiek aprēķināta reāllaikā no jaunākā modeļa palaidiena, izmantojot Open-Meteo, un ir sagrupēta trīs tēmās:",
      groups: [
        { label: "Lidojuma kategorija", text: "VFR, MVFR, IFR vai LIFR pēc aplēstās mākoņu apakšējās robežas un redzamības; panelis vienmēr rāda ierobežojošāko no abām." },
        { label: "Mākoņu apakšējā robeža un redzamība", text: "Mākoņu apakšējās robežas augstums un horizontālā redzamība – divi lielumi, kas izšķir, vai lidojums paliek vizuāls vai pāriet uz instrumentiem." },
        { label: "Vējš un spiediens", text: "Piezemes vējš un brāzmas ar sānvēja kontekstu skrejceļam, kā arī QNH spiediens augstummēra iestatīšanai." },
      ],
    },
    climate: {
      lead: "Klimata skats rāda vietas ilgtermiņa vidējos rādītājus: kā izskatās tipisks mēnesis, ne tikai tuvākās dienas. Tas ir fons, kas norāda, vai šodien ir neparasti silti, mitri vai mierīgi, un balstās uz gadu desmitiem ilgiem atkārtotas analīzes datiem. Trīs tēmas:",
      groups: [
        { label: "Temperatūras normas", text: "Katra mēneša vidējā temperatūra cauri gadam, lai ar vienu skatienu uztvertu vietas sezonālo formu." },
        { label: "Lietus un mitrie mēneši", text: "Tipiskais nokrišņu daudzums katram mēnesim, lai skaidri iezīmētos gada mitrā un sausā daļa – būtiski, plānojot ceļojumus un darbus ārā." },
        { label: "Rekordi un raksturīgās dienas", text: "Atskaites perioda siltākā, aukstākā un lietainākā atsevišķā diena, kā arī tas, cik karsto dienu, salnas dienu un tropisko nakšu ir tipiskā gadā." },
      ],
    },
    history: {
      lead: "Vēstures skats atskatās uz vietas pēdējo nedēļu laikapstākļiem: uz ikdienas maksimumiem, minimumiem un nokrišņiem, kas patiešām notika, ar izceltām vissiltākajām, visaukstākajām un vislietainākajām dienām. Tas ir konteksts, kas norāda, vai pagājušais periods bija neparasts un uz kā balstās prognoze. Trīs tēmas:",
      groups: [
        { label: "Maksimumi un minimumi", text: "Nesenā ikdienas maksimālo un minimālo temperatūru rinda jūsu precīzajai atrašanās vietai – pēdējās nedēļas ar vienu skatienu." },
        { label: "Nokrišņi", text: "Cik daudz lietus periodā patiešām nolija, lai novērtētu, vai tā bija mitra vai sausa fāze." },
        { label: "Izcilas dienas", text: "Perioda vissiltākās, visaukstākās un vislietainākās dienas tieši izceltas, bez rakšanās grafikā." },
      ],
    },
    hourly: {
      lead: "Stundu skats sadala nākamās 48 stundas stundu pa stundai: izšķirtspēju, kas jums nepieciešama, lai iekļautu braucienu, skrējienu vai darbu ārā starp lietu un vēju. Kompakta josla atver ātru pārskatu; tam seko pilna, eksportējama tabula ar visiem laukiem. Trīs tēmas:",
      groups: [
        { label: "Temperatūra pa stundām", text: "Faktiskā un sajustā temperatūra katrai no nākamajām 48 stundām, lai precīzi redzētu, kad kļūst siltāks vai vēsāks." },
        { label: "Lietus laiks", text: "Lietus varbūtība un daudzums stundu pa stundai – atšķirība starp to, ka jūs pārsteidz, un desmit minūšu gaidīšanu." },
        { label: "Vējš un eksports", text: "Vēja ātrums un brāzmas pa stundām, turklāt visā tabulā arī spiediens, mitrums, mākoņainums, redzamība un UV indekss – visu tabulu var eksportēt CSV, JSON, XML vai PDF formātā jūsu pašu analīzēm." },
      ],
    },
    longrange: {
      lead: "Ilgtermiņa skats pagarina perspektīvu līdz 35 dienām jūsu vietai, izmantojot ansambli – daudz modeļa palaidienu vienlaikus – un, kas ir vissvarīgākais, parāda, cik tas ir drošs. Paplašinošs uzticamības konuss skaidri parāda, ka tālais horizonts ir signāls, nevis solījums, lai jūs varētu plānot, pārmērīgi nepaļaujoties uz pēdējām nedēļām. Trīs tēmas:",
      groups: [
        { label: "35 dienu tendence", text: "Ansambļa temperatūras tendence līdz 35 dienām, lai uztvertu gaidāmo nedēļu formu, nevis vienu deterministisku līkni." },
        { label: "Nokrišņu perspektīva", text: "Mitrs/sauss tendence visā periodā, lai laikus pamanītu ilgstošas lietainas vai stabilas fāzes." },
        { label: "Uzticamība", text: "Konuss, kas paplašinās ar horizontu un godīgi parāda, kur perspektīva ir stabila un kur tā ir tikai tendence." },
      ],
    },
    map: {
      lead: "Laika karte novieto animēto nokrišņu radaru, kā arī vēja, temperatūras un mākoņu slāņus uz interaktīvas pasaules bāzes kartes, ko varat pārvietot un tuvināt. Bāzes kartes stils un laika slānis ir neatkarīgi, un katrs skats ir kopīgojama saite – nosūtiet kādam tieši to karti, ko skatāties. Trīs tēmas:",
      groups: [
        { label: "Slāņi", text: "Animēts nokrišņu radars, kā arī vēja, temperatūras un mākoņu slāņi, ko varat ieslēgt virs jebkura reģiona, lai redzētu modeli, nevis tikai vienu punktu." },
        { label: "Pilsētas", text: "Pilsētu marķieri ar apstākļiem reāllaikā, tā ka karte kalpo arī kā ātrs vairāku pilsētu pārskats." },
        { label: "Kopīgojami skati", text: "Stils, slānis un izceltās pilsētas ir kodēti URL, tā ka jebkuru kartes stāvokli var saglabāt vai kopīgot." },
      ],
    },
    outlook: {
      lead: "Prognozes kartes skats rāda veselas valsts laikapstākļus vienā interaktīvā kartē: pārslēdzieties starp temperatūru, nokrišņiem, mākoņainību un vēju, šķirstiet šodienu, rītdienu un parītdienu un lasiet zemāk valsts trīs dienu prognozi. Katrai valstij un dienai ir savs kopīgojams URL. Trīs tēmas:",
      groups: [
        { label: "Valsts karte un slāņi", text: "Visa valsts kā viena karte ar temperatūras, lietus, mākoņainības un vēja slāņiem, kurus var pārslēgt, lai redzētu ainu ar vienu skatienu." },
        { label: "Trīs dienu prognoze", text: "Maksimumi, minimumi, apstākļi un lietus iespējamība šodienai, rītdienai un parītdienai – karte un elementi mainās kopā, kad maināt dienu." },
        { label: "Kopīgojamas saites", text: "Katrai valstij un dienai ir savs URL (piemēram, /weather-map-forecast/<valsts>/tomorrow), tā ka konkrētu karti var saglabāt vai nosūtīt." },
      ],
    },
    severe: {
      lead: "Bīstamo laikapstākļu skats apvieno nacionālo meteoroloģisko dienestu oficiālos brīdinājumus un uz modeļiem balstītu riska novērtējumu jūsu vietai, tā ka viens skatiens norāda, vai nākamās stundas prasa uzmanību. Tas sākas ar aktīvajiem brīdinājumiem, pēc tam ar pamata risku no pērkona negaisiem, vēja un karstuma. Trīs tēmas:",
      groups: [
        { label: "Oficiālie brīdinājumi", text: "Aktīvi brīdinājumi no nacionālajiem dienestiem (DWD, NWS, JMA un MeteoAlarm visā Eiropā), ar to nopietnību un laika logu, ko tie aptver." },
        { label: "Pērkona negaisa un vēja risks", text: "Uz modeļiem balstīts pērkona negaisa enerģijas un kaitīga vēja potenciāla novērtējums, lai redzētu risku augam, pirms tiek izdots brīdinājums." },
        { label: "Karstums un vairāk", text: "Karstuma stress un citi bīstamības signāli, kas papildina oficiālos brīdinājumus pilnīgākai ainai." },
      ],
    },
    travel: {
      lead: "Ceļojumu skats atbild uz citu jautājumu nekā parastā prognoze: ne kādi ir laikapstākļi šeit, bet kur ir labi tieši tagad. Tas sarindo pilsētas, pludmales un slēpošanas kūrortus pēc apstākļiem reāllaikā un ļauj salīdzināt kandidātus, tā ka galamērķis nāk pie jums. Trīs tēmas:",
      groups: [
        { label: "Tagad labākais", text: "Ātrās izvēles „labākais laiks šodien“ reāllaikā starp pilsētām, pludmalēm un slēpošanas kūrortiem, lai saulains galamērķis parādās uzreiz." },
        { label: "Salīdzināt", text: "Nolieciet kandidātgalamērķus blakus pēc ceļojumam svarīgiem kritērijiem – siltums, saule un lietus." },
        { label: "Tuvumā un izpēte", text: "Atklājiet vietas interešu punkta tuvumā, sarindotas pēc tā, cik patīkami ir laikapstākļi atrašanās ārā." },
      ],
    },
    copilot: {
      lead: "Laika kopilots ļauj jums jautāt par prognozi ikdienas valodā – „vai man šopēcpusdien vajadzēs lietussargu?“, „kura ir labākā diena šonedēļ žoga krāsošanai?“ – un atbild no modeļa datiem reāllaikā, nevis liek jums lasīt grafiku. Līdzās atbildēm tas piedāvā praktiskus ieteikumus jūsu dienai. Trīs tēmas:",
      groups: [
        { label: "Jautājiet jebko", text: "Jautājumi ikdienas valodā par temperatūru, lietu, vēju vai labāko laiku aktivitātei, ar tiešu atbildi." },
        { label: "Pamatotas atbildes", text: "Atbildes balstās uz tiem pašiem laika modeļu datiem reāllaikā kā pārējā lietotne, nevis uz minējumiem." },
        { label: "Ieteikumi", text: "Praktiski ieteikumi dienai – kad doties ārā, ko ņemt līdzi – atvasināti no pašreizējās prognozes." },
      ],
    },
  },
  lt: {
    "air-quality": {
      lead: "Oro kokybės rodinys neapdorotus teršalų duomenis paverčia vienu sveikatai skirtu indeksu, kad iš karto nuspręstumėte, ar vėdinti, eiti bėgioti, ar palikti namie jautrius šeimos narius. Pirmiausia bendras indeksas, tada jį lemiantis teršalas. Trys dalykai, kuriuos verta patikrinti:",
      groups: [
        { label: "Bendras indeksas", text: "Europos oro kokybės indeksas skirsto orą nuo gero iki itin blogo, sujungdamas pagrindinius teršalus į vieną naudingą skaičių." },
        { label: "Vyraujantis teršalas", text: "Teršalas, labiausiai keliantis indeksą – dažniausiai KD2,5, ozonas arba azoto dioksidas –, kad žinotumėte, kuo iš tikrųjų kvėpuojate." },
        { label: "24 valandų tendencija", text: "Kaip oras pasikeitė per pastarąją parą, kad atskirtumėte gerėjimą nuo blogėjimo." },
      ],
    },
    pollen: {
      lead: "Žiedadulkių prognozė rodo, kiek pagrindinių alergenų augalų žiedadulkių yra ore, kad šienlige sergantys dieną planuotų pagal koncentracijas, o ne būtų užklupti netikėtai. Ji apima Europą per CAMS oro kokybės modelį. Trys dalykai, kuriuos verta patikrinti:",
      groups: [
        { label: "Kurių žiedadulkių daug", text: "Varpinių, beržo, alksnio, kiečio, ambrozijos ir alyvmedžio žiedadulkės stebimos atskirai, todėl matote, kuris alergenas šiandien kelia simptomus." },
        { label: "Šiandienos rizikos lygis", text: "Kiekviena žiedadulkių rūšis skirstoma nuo mažos iki labai didelės, todėl neapdoroti skaičiai virsta naudinga alergijos rizika." },
        { label: "Artimiausios dienos", text: "Kelių dienų prognozė rodo, ar koncentracija auga, ar slūgsta – patogu planuoti vaistus, skalbinius ir veiklą lauke." },
      ],
    },
    aviation: {
      lead: "Aviacijos oro vaizdas sutraukia prognozę oro uostui ar bet kurioms koordinatėms į signalus, kuriuos pilotas peržiūri prieš skrydį: skrydžio kategoriją, kas ją lemia, ir vėją, kuriame iš tikrųjų nusileisite. Kiekviena vertė apskaičiuojama tikruoju laiku iš naujausio modelio paleidimo per Open-Meteo ir sugrupuota į tris temas:",
      groups: [
        { label: "Skrydžio kategorija", text: "VFR, MVFR, IFR arba LIFR pagal įvertintą debesų apatinę ribą ir matomumą; lenta visada rodo labiau ribojančią iš dviejų." },
        { label: "Debesų apatinė riba ir matomumas", text: "Debesų apatinės ribos aukštis ir horizontalus matomumas – du dydžiai, lemiantys, ar skrydis lieka vizualus, ar pereina prie prietaisų." },
        { label: "Vėjas ir slėgis", text: "Pažemio vėjas ir gūsiai su šoninio vėjo kontekstu takui bei QNH slėgis aukščiamačiui nustatyti." },
      ],
    },
    climate: {
      lead: "Klimato vaizdas rodo vietos ilgalaikius vidurkius: kaip atrodo tipiškas mėnuo, o ne tik artimiausios dienos. Tai fonas, kuris pasako, ar šiandien neįprastai šilta, drėgna ar ramu, ir remiasi dešimtmečių pakartotinės analizės duomenimis. Trys temos:",
      groups: [
        { label: "Temperatūros normos", text: "Kiekvieno mėnesio vidutinė temperatūra per metus, kad vienu žvilgsniu suvoktumėte vietos sezoninę formą." },
        { label: "Lietus ir drėgni mėnesiai", text: "Tipiški krituliai kiekvienam mėnesiui, kad ryškiai išsiskirtų drėgnoji ir sausoji metų dalis – svarbu planuojant keliones ir darbus lauke." },
        { label: "Rekordai ir būdingos dienos", text: "Bazinio laikotarpio šilčiausia, šalčiausia ir lietingiausia atskira diena, taip pat kiek karštų dienų, šalnų dienų ir tropinių naktų būna tipiškais metais." },
      ],
    },
    history: {
      lead: "Istorijos vaizdas žvelgia atgal į vietos pastarųjų savaičių orus: į dienos maksimumus, minimumus ir kritulius, kurie iš tikrųjų įvyko, su išskirtomis šilčiausiomis, šalčiausiomis ir lietingiausiomis dienomis. Tai kontekstas, kuris pasako, ar praėjęs laikotarpis buvo neįprastas ir kuo remiasi prognozė. Trys temos:",
      groups: [
        { label: "Maksimumai ir minimumai", text: "Neseni dienos aukščiausių ir žemiausių temperatūrų eilė jūsų tiksliai vietai – pastarosios savaitės vienu žvilgsniu." },
        { label: "Krituliai", text: "Kiek lietaus per laikotarpį iš tikrųjų iškrito, kad įvertintumėte, ar tai buvo drėgna, ar sausa fazė." },
        { label: "Išskirtinės dienos", text: "Laikotarpio šilčiausios, šalčiausios ir lietingiausios dienos išskirtos tiesiogiai, nereikia jų ieškoti grafike." },
      ],
    },
    hourly: {
      lead: "Valandinis vaizdas išskaido artimiausias 48 valandas valanda po valandos: skiriamąją gebą, kurios reikia, kad įterptumėte kelionę, bėgimą ar darbą lauke tarp lietaus ir vėjo. Kompaktiška juosta atveria greitą apžvalgą; toliau pateikiama pilna, eksportuojama lentelė su visais laukais. Trys temos:",
      groups: [
        { label: "Temperatūra pagal valandas", text: "Tikroji ir juntamoji temperatūra kiekvienai iš artimiausių 48 valandų, kad tiksliai matytumėte, kada šyla ar vėsta." },
        { label: "Lietaus laikas", text: "Lietaus tikimybė ir kiekis valanda po valandos – skirtumas tarp to, kad jus užklups, ir dešimties minučių laukimo." },
        { label: "Vėjas ir eksportas", text: "Vėjo greitis ir gūsiai pagal valandas, o visoje lentelėje dar slėgis, drėgmė, debesuotumas, matomumas ir UV indeksas – ją galima eksportuoti CSV, JSON, XML ar PDF formatu jūsų pačių analizėms." },
      ],
    },
    longrange: {
      lead: "Ilgalaikis vaizdas pratęsia perspektyvą iki 35 dienų jūsų vietai naudodamas ansamblį – daug modelio paleidimų vienu metu – ir, svarbiausia, parodo, koks jis patikimas. Platėjantis patikimumo kūgis aiškiai parodo, kad tolimas horizontas yra signalas, o ne pažadas, kad galėtumėte planuoti pernelyg nepasikliaudami paskutinėmis savaitėmis. Trys temos:",
      groups: [
        { label: "35 dienų tendencija", text: "Ansamblio temperatūros tendencija iki 35 dienų, kad suvoktumėte artėjančių savaičių formą, o ne vieną deterministinę kreivę." },
        { label: "Kritulių perspektyva", text: "Drėgna/sausa tendencija per visą laikotarpį, kad anksti pastebėtumėte užsitęsusias lietingas ar stabilias fazes." },
        { label: "Patikimumas", text: "Kūgis, kuris platėja su horizontu ir sąžiningai parodo, kur perspektyva tvirta, o kur tik tendencija." },
      ],
    },
    map: {
      lead: "Orų žemėlapis uždeda animuotą kritulių radarą bei vėjo, temperatūros ir debesuotumo sluoksnius ant interaktyvaus pasaulinio pagrindinio žemėlapio, kurį galite slinkti ir priartinti. Pagrindinio žemėlapio stilius ir orų sluoksnis yra nepriklausomi, o kiekvienas vaizdas yra bendrinama nuoroda – nusiųskite kam nors būtent tą žemėlapį, kurį žiūrite. Trys temos:",
      groups: [
        { label: "Sluoksniai", text: "Animuotas kritulių radaras bei vėjo, temperatūros ir debesuotumo sluoksniai, kuriuos galite įjungti virš bet kurio regiono, kad matytumėte modelį, o ne tik vieną tašką." },
        { label: "Miestai", text: "Miestų žymekliai su sąlygomis tikruoju laiku, tad žemėlapis tarnauja ir kaip greita kelių miestų apžvalga." },
        { label: "Bendrinami vaizdai", text: "Stilius, sluoksnis ir paryškinti miestai užkoduoti URL, tad bet kokią žemėlapio būseną galima išsaugoti ar bendrinti." },
      ],
    },
    outlook: {
      lead: "Prognozės žemėlapio rodinys rodo visos šalies orus viename interaktyviame žemėlapyje: perjunkite tarp temperatūros, kritulių, debesuotumo ir vėjo, slinkite per šiandieną, rytojų ir poryt ir žemiau skaitykite šalies trijų dienų prognozę. Kiekviena šalis ir diena turi savo bendrinamą URL. Trys temos:",
      groups: [
        { label: "Šalies žemėlapis ir sluoksniai", text: "Visa šalis kaip vienas žemėlapis su temperatūros, lietaus, debesuotumo ir vėjo sluoksniais, kuriuos galite perjungti, kad vaizdą matytumėte vienu žvilgsniu." },
        { label: "Trijų dienų prognozė", text: "Maksimumai, minimumai, sąlygos ir lietaus tikimybė šiandienai, rytojui ir poryt – žemėlapis ir kortelės keičiasi kartu, kai keičiate dieną." },
        { label: "Bendrinamos nuorodos", text: "Kiekviena šalis ir diena turi savo URL (pavyzdžiui, /weather-map-forecast/<šalis>/tomorrow), tad konkretų žemėlapį galima išsaugoti ar išsiųsti." },
      ],
    },
    severe: {
      lead: "Pavojingo oro vaizdas sujungia nacionalinių meteorologijos tarnybų oficialius įspėjimus ir modeliu pagrįstą rizikos vertinimą jūsų vietai, tad vienas žvilgsnis pasako, ar artimiausios valandos reikalauja dėmesio. Jis prasideda aktyviais įspėjimais, tada pagrindine perkūnijos, vėjo ir karščio rizika. Trys temos:",
      groups: [
        { label: "Oficialūs įspėjimai", text: "Aktyvūs įspėjimai iš nacionalinių tarnybų (DWD, NWS, JMA ir MeteoAlarm visoje Europoje) su jų rimtumu ir laiko langu, kurį jie apima." },
        { label: "Perkūnijos ir vėjo rizika", text: "Modeliu pagrįstas perkūnijos energijos ir žalingo vėjo galimybės vertinimas, kad matytumėte augančią riziką dar prieš paskelbiant įspėjimą." },
        { label: "Karštis ir daugiau", text: "Karščio stresas ir kiti pavojaus signalai, papildantys oficialius įspėjimus, kad vaizdas būtų išsamesnis." },
      ],
    },
    travel: {
      lead: "Kelionių vaizdas atsako į kitokį klausimą nei įprasta prognozė: ne koks oras čia, o kur gera būtent dabar. Jis rikiuoja miestus, paplūdimius ir slidinėjimo kurortus pagal sąlygas tikruoju laiku ir leidžia palyginti kandidatus, tad kryptis ateina pas jus. Trys temos:",
      groups: [
        { label: "Dabar geriausia", text: "Greiti pasirinkimai „geriausias oras šiandien“ tikruoju laiku tarp miestų, paplūdimių ir slidinėjimo kurortų, kad saulėta kryptis iškart iškiltų." },
        { label: "Palyginti", text: "Palyginkite kandidatines kryptis greta pagal kelionei svarbius kriterijus – šiluma, saulė ir lietus." },
        { label: "Netoliese ir tyrinėjimas", text: "Atraskite vietas netoli dominančio taško, surikiuotas pagal tai, koks malonus oras būti lauke." },
      ],
    },
    copilot: {
      lead: "Orų kopilotas leidžia klausti apie prognozę įprasta kalba – „ar man šią popietę reikės skėčio?“, „kuri diena šią savaitę geriausia tvorai nudažyti?“ – ir atsako iš modelio duomenų tikruoju laiku, užuot vertęs skaityti grafiką. Šalia atsakymų jis siūlo praktines rekomendacijas jūsų dienai. Trys temos:",
      groups: [
        { label: "Klauskite bet ko", text: "Klausimai įprasta kalba apie temperatūrą, lietų, vėją ar geriausią laiką veiklai, su tiesioginiu atsakymu." },
        { label: "Pagrįsti atsakymai", text: "Atsakymai remiasi tais pačiais orų modelių duomenimis tikruoju laiku kaip ir likusi programėlė, o ne spėjimais." },
        { label: "Rekomendacijos", text: "Praktiniai pasiūlymai dienai – kada išeiti, ką pasiimti – išvesti iš dabartinės prognozės." },
      ],
    },
  },
  ca: {
    "air-quality": {
      lead: "La vista de qualitat de l'aire converteix lectures brutes de contaminants en un únic índex orientat a la salut, per decidir d'un cop d'ull si convé ventilar, sortir a córrer o mantenir a dins les persones sensibles. Comença per l'índex global i després pel contaminant que el determina. Tres coses a comprovar:",
      groups: [
        { label: "L'índex global", text: "L'Índex Europeu de Qualitat de l'Aire classifica l'aire de bo a extremament dolent, combinant els principals contaminants en una sola xifra útil." },
        { label: "El contaminant dominant", text: "El contaminant que més eleva l'índex —normalment PM2,5, ozó o diòxid de nitrogen— per saber què respires realment." },
        { label: "La tendència de 24 hores", text: "Com ha canviat l'aire l'últim dia, per distingir si la situació millora o empitjora." },
      ],
    },
    pollen: {
      lead: "La previsió de pol·len mostra quant pol·len de les principals plantes al·lergògenes hi ha a l'aire, perquè qui pateix febre del fenc planifiqui el dia segons les concentracions en lloc de trobar-s'hi de sobte. Cobreix Europa mitjançant el model de qualitat de l'aire CAMS. Tres coses a comprovar:",
      groups: [
        { label: "Quin pol·len és alt", text: "El pol·len de gramínies, bedoll, vern, artemísia, ambròsia i olivera es registra per separat, així veus exactament quin al·lergen et provoca els símptomes avui." },
        { label: "El nivell de risc d'avui", text: "Cada tipus de pol·len es classifica de baix a molt alt, convertint recomptes bruts en un risc al·lèrgic que pots fer servir de seguida." },
        { label: "Els dies vinents", text: "Una previsió de diversos dies indica si les concentracions pugen o afluixen — útil per ajustar la medicació, la bugada i els plans a l'aire lliure." },
      ],
    },
    aviation: {
      lead: "La vista de meteorologia aeronàutica condensa la previsió per a un aeròdrom o qualsevol coordenada en els senyals que un pilot revisa abans d'un vol: la categoria de vol, què la determina i el vent en què realment aterrarà. Cada valor es calcula en directe a partir de l'última execució del model mitjançant Open-Meteo i s'agrupa en tres temes:",
      groups: [
        { label: "Categoria de vol", text: "VFR, MVFR, IFR o LIFR segons el sostre de núvols estimat i la visibilitat; el tauler mostra sempre la més limitant de les dues." },
        { label: "Sostre i visibilitat", text: "L'altura de la base dels núvols i la visibilitat horitzontal, els dos paràmetres que decideixen si un vol es manté visual o passa a instruments." },
        { label: "Vent i pressió", text: "Vent en superfície i ratxes amb un context de vent creuat per a la pista, a més de la pressió QNH per a l'ajust altimètric." },
      ],
    },
    climate: {
      lead: "La vista de clima mostra les mitjanes a llarg termini d'un lloc: com és un mes típic, no només els dies vinents. És el rerefons que indica si avui fa una calor, humitat o calma inusuals, i es basa en dècades de dades de reanàlisi. Tres temes:",
      groups: [
        { label: "Normals de temperatura", text: "La temperatura mitjana de cada mes al llarg de l'any, per captar d'un cop d'ull la forma estacional d'un lloc." },
        { label: "Pluja i mesos humits", text: "Precipitació típica per a cada mes, perquè la part humida i la seca de l'any destaquin — clau per planificar viatges i feines a l'aire lliure." },
        { label: "Rècords i dies característics", text: "El dia més càlid, el més fred i el més plujós del període de referència, i quants dies calorosos, dies de glaçada i nits tropicals té un any típic." },
      ],
    },
    history: {
      lead: "La vista d'historial repassa les últimes setmanes de temps d'un lloc: els màxims, mínims i precipitacions diaris que realment van passar, amb els dies més càlids, més freds i més plujosos destacats. És el context que indica si el període transcorregut va ser inusual i en què es basa la previsió. Tres temes:",
      groups: [
        { label: "Màxims i mínims", text: "La sèrie recent de temperatures màximes i mínimes diàries per a la teva ubicació exacta — les últimes setmanes d'un cop d'ull." },
        { label: "Precipitació", text: "Quanta pluja va caure realment en el període, per jutjar si va ser una fase humida o seca." },
        { label: "Dies destacats", text: "Els dies més càlids, més freds i més plujosos del període destacats directament, sense burxar en un gràfic." },
      ],
    },
    hourly: {
      lead: "La vista horària desglossa les properes 48 hores, hora a hora: la resolució que necessites per encaixar un desplaçament, una cursa o una feina a l'aire lliure entre la pluja i el vent. Una franja compacta obre camí per a una ullada ràpida; segueix una taula completa i exportable amb tots els camps. Tres temes:",
      groups: [
        { label: "Temperatura per hora", text: "Temperatura real i de sensació per a cadascuna de les properes 48 hores, per veure exactament quan s'escalfa o es refreda." },
        { label: "Moment de la pluja", text: "Probabilitat i quantitat de pluja hora a hora — la diferència entre quedar sorprès i esperar deu minuts." },
        { label: "Vent i exportació", text: "Velocitat del vent i ratxes per hora, a més de pressió, humitat, nuvolositat, visibilitat i índex UV a la taula completa — exportable en CSV, JSON, XML o PDF per a les teves anàlisis." },
      ],
    },
    longrange: {
      lead: "La vista de llarg termini amplia la perspectiva a 35 dies per al teu lloc mitjançant un conjunt (ensemble) — moltes execucions del model alhora — i, sobretot, mostra com de segura és. Un con de confiança que s'eixampla deixa clar que l'horitzó llunyà és un senyal, no una promesa, perquè puguis planificar sense confiar excessivament en les últimes setmanes. Tres temes:",
      groups: [
        { label: "Tendència a 35 dies", text: "Tendència de temperatura del conjunt fins a 35 dies, per captar la forma de les setmanes vinents en lloc d'una única corba determinista." },
        { label: "Perspectiva de precipitació", text: "La tendència humit/sec al llarg del període, per detectar aviat episodis plujosos o estables perllongats." },
        { label: "Confiança", text: "Un con que s'eixampla amb l'horitzó i mostra honestament on la perspectiva és sòlida i on només és una tendència." },
      ],
    },
    map: {
      lead: "El mapa del temps col·loca el radar de precipitació animat i les capes de vent, temperatura i núvols sobre un mapa base mundial i interactiu que pots desplaçar i ampliar. L'estil del mapa base i la capa meteorològica són independents, i cada vista és un enllaç per compartir — envia a algú exactament el mapa que estàs mirant. Tres temes:",
      groups: [
        { label: "Capes", text: "Radar de precipitació animat i capes de vent, temperatura i núvols que pots activar sobre qualsevol regió per veure el patró, no només un punt." },
        { label: "Ciutats", text: "Marcadors de ciutats amb condicions en directe, de manera que el mapa serveix també com una ullada ràpida a diverses ciutats." },
        { label: "Vistes per compartir", text: "L'estil, la capa i les ciutats destacades es codifiquen a l'URL, de manera que qualsevol estat del mapa es pot desar o compartir." },
      ],
    },
    outlook: {
      lead: "La vista de mapa de previsió mostra el temps d'un país sencer en un únic mapa interactiu: canvia entre temperatura, precipitació, núvols i vent, recorre avui, demà i demà passat i llegeix a sota una previsió a tres dies per al país. Cada país i dia té la seva pròpia URL per compartir. Tres temes:",
      groups: [
        { label: "Mapa del país i capes", text: "Tot el país com un sol mapa, amb capes de temperatura, pluja, núvols i vent que pots alternar per veure el patró d'un cop d'ull." },
        { label: "Previsió a tres dies", text: "Màxims, mínims, condicions i probabilitat de pluja per a avui, demà i demà passat — el mapa i les targetes canvien alhora quan canvies de dia." },
        { label: "Enllaços per compartir", text: "Cada país i dia té la seva pròpia URL (per exemple, /weather-map-forecast/<país>/tomorrow), de manera que un mapa concret es pot desar o enviar." },
      ],
    },
    severe: {
      lead: "La vista de temps sever reuneix els avisos oficials dels serveis meteorològics nacionals i una lectura del risc basada en models per al teu lloc, de manera que una sola ullada indica si les hores vinents requereixen atenció. Comença amb els avisos actius, després amb el risc subjacent de tempesta, vent i calor. Tres temes:",
      groups: [
        { label: "Avisos oficials", text: "Avisos actius provinents dels serveis nacionals (DWD, NWS, JMA i MeteoAlarm arreu d'Europa), amb la seva gravetat i la finestra temporal que cobreixen." },
        { label: "Risc de tempesta i vent", text: "Una lectura, basada en models, de l'energia de les tempestes i el potencial de vent perjudicial, per veure el risc créixer abans que s'emeti un avís." },
        { label: "Calor i més", text: "L'estrès per calor i altres senyals de perill que complementen els avisos oficials per a una imatge més completa." },
      ],
    },
    travel: {
      lead: "La vista de viatges respon a una pregunta diferent d'una previsió normal: no quin temps fa aquí, sinó on fa bo ara mateix. Classifica ciutats, platges i estacions d'esquí segons les condicions en directe i et deixa comparar candidats, de manera que la destinació ve a tu. Tres temes:",
      groups: [
        { label: "El millor ara", text: "Seleccions ràpides de «millor temps avui» en directe entre ciutats, platges i estacions d'esquí, perquè una destinació assolellada aparegui a l'instant." },
        { label: "Compara", text: "Posa destinacions candidates una al costat de l'altra segons els criteris que importen per a un viatge — calor, sol i pluja." },
        { label: "A prop i exploració", text: "Descobreix llocs a prop d'un punt d'interès, classificats segons com d'agradable és el temps per ser a fora." },
      ],
    },
    copilot: {
      lead: "El copilot del temps et permet preguntar sobre la previsió en llenguatge natural — «necessito paraigua aquesta tarda?», «quin és el millor dia aquesta setmana per pintar la tanca?» — i respon a partir de dades de model en directe en lloc de fer-te llegir un gràfic. Al costat de les respostes ofereix recomanacions pràctiques per al teu dia. Tres temes:",
      groups: [
        { label: "Pregunta qualsevol cosa", text: "Preguntes en llenguatge natural sobre temperatura, pluja, vent o el millor moment per a una activitat, amb resposta directa." },
        { label: "Respostes fonamentades", text: "Les respostes es basen en les mateixes dades de models meteorològics en directe que la resta de l'aplicació, no en conjectures." },
        { label: "Recomanacions", text: "Suggeriments pràctics per al dia — quan sortir, què endur-se — derivats de la previsió actual." },
      ],
    },
  },
  is: {
    "air-quality": {
      lead: "Loftgæðasýnin breytir hráum mengunarmælingum í eina heilsumiðaða vísitölu, svo þú ákveður með einu augnabliki hvort þú lofttir út, ferð að hlaupa eða heldur viðkvæmum fjölskyldumeðlimum inni. Hún byrjar á heildarvísitölunni og síðan á menguninni sem ræður henni. Þrennt til að athuga:",
      groups: [
        { label: "Heildarvísitalan", text: "Evrópska loftgæðavísitalan flokkar loftið frá góðu í afar slæmt og sameinar helstu mengunarefnin í eina nothæfa tölu." },
        { label: "Ráðandi mengunarefni", text: "Efnið sem lyftir vísitölunni hæst – yfirleitt PM2,5, óson eða köfnunarefnisdíoxíð – svo þú vitir hvað þú andar raunverulega að þér." },
        { label: "Þróun síðasta sólarhrings", text: "Hvernig loftið hefur breyst síðasta sólarhringinn, svo þú sjáir hvort það er að batna eða versna." },
      ],
    },
    pollen: {
      lead: "Frjókornaspáin sýnir hversu mikið frjó helstu ofnæmisvaldandi plantna er í loftinu, svo að þeir sem eru með frjóofnæmi geti skipulagt daginn eftir styrknum í stað þess að vera teknir í bólinu. Hún nær yfir Evrópu með CAMS-loftgæðalíkaninu. Þrennt til að athuga:",
      groups: [
        { label: "Hvaða frjó er hátt", text: "Frjó frá grösum, birki, elri, malurt, ambrósíu og ólífu er rakið hvert fyrir sig, svo þú sérð nákvæmlega hvaða ofnæmisvaldur veldur einkennunum í dag." },
        { label: "Áhættustig dagsins", text: "Hver frjótegund er flokkuð frá lágu upp í mjög hátt, sem breytir hráum kornatölum í nothæfa ofnæmisáhættu." },
        { label: "Næstu dagar", text: "Fjölda daga spá sýnir hvort styrkurinn eykst eða minnkar – hentugt til að tímasetja lyf, þvott og útiplön." },
      ],
    },
    aviation: {
      lead: "Flugveðurssýnin þéttir spána fyrir flugvöll eða hvaða hnit sem er í þau merki sem flugmaður fer yfir fyrir flug: flugflokkinn, hvað ræður honum og vindinn sem þú lendir raunverulega í. Hvert gildi er reiknað í rauntíma úr nýjustu líkankeyrslu gegnum Open-Meteo og flokkað í þrjú þemu:",
      groups: [
        { label: "Flugflokkur", text: "VFR, MVFR, IFR eða LIFR út frá áætluðum skýjabotni og skyggni; taflan sýnir alltaf það takmarkandi af tvennu." },
        { label: "Skýjabotn og skyggni", text: "Hæð skýjabotns og lárétt skyggni, stærðirnar tvær sem ráða hvort flug helst sjónflug eða fer yfir á tæki." },
        { label: "Vindur og þrýstingur", text: "Yfirborðsvindur og hviður með hliðarvindssamhengi fyrir flugbraut, ásamt QNH-þrýstingi fyrir hæðarmælisstillingu." },
      ],
    },
    climate: {
      lead: "Loftslagssýnin sýnir langtímameðaltöl staðar: hvernig dæmigerður mánuður lítur út, ekki bara næstu daga. Það er bakgrunnurinn sem gefur til kynna hvort í dag sé óvenju hlýtt, blautt eða kyrrt, og byggir á áratuga endurgreiningargögnum. Þrjú þemu:",
      groups: [
        { label: "Hitanormar", text: "Meðalhiti hvers mánaðar yfir árið, svo árstíðabundin lögun staðarins sjáist í einni svipan." },
        { label: "Rigning og blautir mánuðir", text: "Dæmigerð úrkoma fyrir hvern mánuð, svo blauti og þurri hluti ársins komi skýrt fram – lykilatriði við skipulagningu ferða og útivinnu." },
        { label: "Met og einkennisdagar", text: "Hlýjasti, kaldasti og blautasti dagur viðmiðunartímabilsins, ásamt því hversu margir hitadagar, frostdagar og hitabeltisnætur eru á dæmigerðu ári." },
      ],
    },
    history: {
      lead: "Sögusýnin lítur til baka á síðustu vikur veðurs á stað: á dagleg hámörk, lágmörk og úrkomu sem raunverulega áttu sér stað, með hlýjustu, köldustu og rigningarsömustu dagana dregna fram. Það er samhengið sem segir hvort liðið tímabil hafi verið óvenjulegt og á hverju spáin byggir. Þrjú þemu:",
      groups: [
        { label: "Hámörk og lágmörk", text: "Nýleg röð daglegra hámarks- og lágmarkshita fyrir nákvæma staðsetningu þína – síðustu vikurnar með einu augnabliki." },
        { label: "Úrkoma", text: "Hversu mikil rigning féll raunverulega á tímabilinu, til að meta hvort um blautan eða þurran fasa hafi verið að ræða." },
        { label: "Áberandi dagar", text: "Hlýjustu, köldustu og rigningarsömustu dagar tímabilsins dregnir fram beint, án þess að grúska í grafi." },
      ],
    },
    hourly: {
      lead: "Klukkustundasýnin brýtur næstu 48 klukkustundir niður, klukkustund fyrir klukkustund: upplausnina sem þú þarft til að fella ferð, hlaup eða útivinnu milli rigningar og vinds. Þétt ræma opnar fyrir fljótlegt yfirlit; svo fylgir heildstæð, útflutningshæf tafla með öllum reitum. Þrjú þemu:",
      groups: [
        { label: "Hiti eftir klukkustundum", text: "Raunverulegur og upplifaður hiti fyrir hverja af næstu 48 klukkustundum, til að sjá nákvæmlega hvenær hlýnar eða kólnar." },
        { label: "Tímasetning rigningar", text: "Rigningarlíkur og magn klukkustund fyrir klukkustund – munurinn á því að vera gripin og að bíða í tíu mínútur." },
        { label: "Vindur og útflutningur", text: "Vindhraði og hviður eftir klukkustundum, ásamt þrýstingi, raka, skýjum, skyggni og UV í allri töflunni – hana má flytja út sem CSV, JSON, XML eða PDF fyrir eigin greiningar." },
      ],
    },
    longrange: {
      lead: "Langtímasýnin teygir horfurnar í 35 daga fyrir stað þinn með safni (ensemble) – mörgum líkankeyrslum í einu – og sýnir umfram allt hversu örugg hún er. Víkkandi öryggiskeila gerir ljóst að fjarlægur sjóndeildarhringur er merki, ekki loforð, svo þú getir skipulagt án þess að treysta um of á síðustu vikurnar. Þrjú þemu:",
      groups: [
        { label: "35 daga þróun", text: "Hitaþróun safnsins allt að 35 daga, til að grípa lögun komandi vikna í stað einnar ákveðni-kúrvu." },
        { label: "Úrkomuhorfur", text: "Blaut/þurr tilhneiging yfir tímabilið, til að greina snemma langvarandi rigningar- eða stöðuga fasa." },
        { label: "Öryggi", text: "Keila sem víkkar með sjóndeildarhringnum og sýnir heiðarlega hvar horfurnar eru traustar og hvar aðeins tilhneiging." },
      ],
    },
    map: {
      lead: "Veðurkortið setur hreyfimyndaða úrkomuratsjá ásamt vind-, hita- og skýjalögum ofan á gagnvirkt heimskort sem þú getur fært til og aðdregið. Stíll grunnkortsins og veðurlagið eru óháð, og hvert sjónarhorn er deilanlegur hlekkur – sendu einhverjum nákvæmlega kortið sem þú ert að skoða. Þrjú þemu:",
      groups: [
        { label: "Lög", text: "Hreyfimynduð úrkomuratsjá ásamt vind-, hita- og skýjalögum sem þú getur kveikt á yfir hvaða svæði sem er til að sjá mynstrið, ekki bara einn punkt." },
        { label: "Borgir", text: "Borgamerki með aðstæðum í rauntíma, svo kortið þjónar líka sem fljótlegt yfirlit yfir margar borgir." },
        { label: "Deilanleg sjónarhorn", text: "Stíll, lag og áberandi borgir eru kóðuð í vefslóðinni, svo hvaða kortastöðu sem er má vista eða deila." },
      ],
    },
    outlook: {
      lead: "Spákortssýnin sýnir veður heils lands á einu gagnvirku korti: skiptu milli hita, úrkomu, skýja og vinds, flettu gegnum í dag, á morgun og hinn og lestu þriggja daga spá fyrir landið fyrir neðan. Hvert land og dagur hefur sína eigin deilanlegu vefslóð. Þrjú þemu:",
      groups: [
        { label: "Landskort og lög", text: "Allt landið sem eitt kort, með lögum fyrir hita, rigningu, ský og vind sem þú getur skipt á milli til að sjá mynstrið með einu augnabliki." },
        { label: "Þriggja daga spá", text: "Hámörk, lágmörk, aðstæður og rigningarlíkur fyrir í dag, á morgun og hinn – kortið og reitirnir breytast saman þegar þú skiptir um dag." },
        { label: "Deilanlegir hlekkir", text: "Hvert land og dagur hefur sína eigin vefslóð (til dæmis /weather-map-forecast/<land>/tomorrow), svo tiltekið kort má vista eða senda." },
      ],
    },
    severe: {
      lead: "Sýnin fyrir hættulegt veður sameinar opinberar viðvaranir frá innlendum veðurstofum og áhættumat byggt á líkönum fyrir stað þinn, svo eitt augnablik segir hvort komandi klukkustundir krefjist athygli. Hún hefst á virkum viðvörunum, síðan undirliggjandi áhættu af þrumuveðri, vindi og hita. Þrjú þemu:",
      groups: [
        { label: "Opinberar viðvaranir", text: "Virkar viðvaranir frá innlendum stofnunum (DWD, NWS, JMA og MeteoAlarm um alla Evrópu), með alvarleika þeirra og tímaglugganum sem þær ná yfir." },
        { label: "Þrumuveðurs- og vindáhætta", text: "Líkanbyggt mat á orku þrumuveðurs og möguleika á skaðlegum vindi, til að sjá áhættuna vaxa áður en viðvörun er gefin út." },
        { label: "Hiti og fleira", text: "Hitaálag og önnur hættumerki sem bæta við opinberar viðvaranir fyrir heildstæðari mynd." },
      ],
    },
    travel: {
      lead: "Ferðasýnin svarar annarri spurningu en venjuleg spá: ekki hvernig veðrið er hér, heldur hvar er gott einmitt núna. Hún raðar borgum, ströndum og skíðasvæðum eftir aðstæðum í rauntíma og leyfir þér að bera saman valkosti, svo áfangastaðurinn kemur til þín. Þrjú þemu:",
      groups: [
        { label: "Best núna", text: "Rauntíma flýtival „besta veðrið í dag“ meðal borga, stranda og skíðasvæða, svo sólríkur áfangastaður birtist samstundis." },
        { label: "Berðu saman", text: "Settu áfangastaði hlið við hlið eftir þeim viðmiðum sem skipta máli fyrir ferð – hiti, sól og rigning." },
        { label: "Í nágrenninu og könnun", text: "Uppgötvaðu staði nálægt áhugastað, raðað eftir því hversu notalegt veðrið er til að vera úti." },
      ],
    },
    copilot: {
      lead: "Veðurmeðflugmaðurinn gerir þér kleift að spyrja um spána á venjulegu máli – „þarf ég regnhlíf í eftirmiðdaginn?“, „hvaða dagur í vikunni er bestur til að mála girðinguna?“ – og svarar út frá líkangögnum í rauntíma í stað þess að láta þig lesa graf. Samhliða svörum býður hann hagnýtar ráðleggingar fyrir daginn þinn. Þrjú þemu:",
      groups: [
        { label: "Spyrðu hvers sem er", text: "Spurningar á venjulegu máli um hita, rigningu, vind eða besta tímann fyrir athöfn, með beinu svari." },
        { label: "Rökstudd svör", text: "Svörin byggja á sömu veðurlíkangögnum í rauntíma og restin af forritinu, ekki á ágiskunum." },
        { label: "Ráðleggingar", text: "Hagnýtar tillögur fyrir daginn – hvenær á að fara út, hvað á að taka með – leiddar af núverandi spá." },
      ],
    },
  },
  tr: {
    "air-quality": {
      lead: "Hava kalitesi görünümü, ham kirletici ölçümlerini sağlığa odaklı tek bir endekse dönüştürür; böylece tek bakışta havalandırmaya, koşuya çıkmaya ya da hassas aile bireylerini içeride tutmaya karar verirsiniz. Önce genel endeks, sonra onu belirleyen kirletici gelir. Kontrol edilecek üç şey:",
      groups: [
        { label: "Genel endeks", text: "Avrupa Hava Kalitesi Endeksi havayı iyiden aşırı kötüye kadar derecelendirir ve başlıca kirleticileri tek bir kullanışlı sayıda birleştirir." },
        { label: "Baskın kirletici", text: "Endeksi en çok yükselten kirletici – genellikle PM2,5, ozon veya azot dioksit – böylece gerçekte ne soluduğunuzu bilirsiniz." },
        { label: "24 saatlik eğilim", text: "Havanın son gün içinde nasıl değiştiği; iyileşmeyi kötüleşmeden ayırt etmenizi sağlar." },
      ],
    },
    pollen: {
      lead: "Polen tahmini, başlıca alerjen bitkilerin havadaki polen miktarını gösterir; böylece saman nezlesi olanlar günü yoğunluğa göre planlar, hazırlıksız yakalanmaz. CAMS hava kalitesi modeliyle Avrupa'yı kapsar. Kontrol edilecek üç şey:",
      groups: [
        { label: "Hangi polen yüksek", text: "Çayır, huş, kızılağaç, pelin, ambrosia ve zeytin poleni ayrı ayrı izlenir; böylece bugün hangi alerjenin şikâyetlerinize yol açtığını tam olarak görürsünüz." },
        { label: "Bugünkü risk düzeyi", text: "Her polen türü düşükten çok yükseğe kadar derecelendirilir; ham tane sayıları anlaşılır bir alerji riski düzeyine dönüşür." },
        { label: "Önümüzdeki günler", text: "Çok günlük görünüm yoğunluğun arttığını mı azaldığını mı gösterir – ilaç, çamaşır ve dışarıdaki planların zamanlaması için elverişli." },
      ],
    },
    aviation: {
      lead: "Havacılık hava durumu görünümü, bir havaalanı veya herhangi bir koordinat için tahmini, pilotun uçuştan önce gözden geçirdiği sinyallere yoğunlaştırır: uçuş kategorisi, onu neyin belirlediği ve iniş sırasında karşılaşacağınız rüzgâr. Her değer, Open-Meteo aracılığıyla en son model çalıştırmasından canlı olarak hesaplanır ve üç temada gruplanır:",
      groups: [
        { label: "Uçuş kategorisi", text: "Tahmini bulut tabanı ve görüş mesafesine göre VFR, MVFR, IFR veya LIFR; pano her zaman ikisinden daha kısıtlayıcı olanı gösterir." },
        { label: "Bulut tabanı ve görüş", text: "Bulut tabanının yüksekliği ve yatay görüş, bir uçuşun görsel mi kaldığını yoksa aletlere mi geçtiğini belirleyen iki büyüklük." },
        { label: "Rüzgâr ve basınç", text: "Pist için yan rüzgâr bileşeniyle birlikte yer rüzgârı ve hamleler, ayrıca altimetre ayarı için QNH basıncı." },
      ],
    },
    climate: {
      lead: "İklim görünümü bir yerin uzun vadeli ortalamalarını gösterir: tipik bir ayın nasıl göründüğünü, yalnızca önümüzdeki günleri değil. Bugünün alışılmadık ölçüde sıcak, yağışlı veya sakin olup olmadığını gösteren arka plandır ve on yıllarca süren yeniden analiz verilerine dayanır. Üç tema:",
      groups: [
        { label: "Sıcaklık normalleri", text: "Yıl boyunca her ayın ortalama sıcaklığı; bir yerin mevsimsel şeklini tek bakışta kavramak için." },
        { label: "Yağış ve yağışlı aylar", text: "Her ay için tipik yağış; böylece yılın yağışlı ve kurak bölümü öne çıkar – seyahat ve açık hava işleri planlamada anahtar." },
        { label: "Rekorlar ve eşik günleri", text: "Referans döneminin en sıcak, en soğuk ve en yağışlı tek günleri; ayrıca tipik bir yılın kaç sıcak gün, don günü ve tropik gece getirdiği." },
      ],
    },
    history: {
      lead: "Geçmiş görünümü bir yerin son haftalarının hava durumuna bakar: gerçekten gerçekleşen günlük en yüksek, en düşük değerlere ve yağışa, en sıcak, en soğuk ve en yağmurlu günler öne çıkarılmış olarak. Geçen dönemin alışılmadık olup olmadığını ve tahminin neye dayandığını gösteren bağlamdır. Üç tema:",
      groups: [
        { label: "En yüksek ve en düşük", text: "Tam konumunuz için günlük en yüksek ve en düşük sıcaklıkların son dizisi – son haftalar tek bakışta." },
        { label: "Yağış", text: "Dönemde gerçekte ne kadar yağmur yağdığı; yağışlı mı yoksa kurak bir dönem mi olduğunu değerlendirmek için." },
        { label: "Öne çıkan günler", text: "Dönemin en sıcak, en soğuk ve en yağmurlu günleri doğrudan öne çıkarılır; grafikte eşelemeden." },
      ],
    },
    hourly: {
      lead: "Saatlik görünüm önümüzdeki 48 saati saat saat ayrıştırır: bir yolculuğu, koşuyu veya açık hava işini yağmur ile rüzgâr arasına sığdırmak için ihtiyaç duyduğunuz çözünürlük. Kompakt bir şerit hızlı bir bakış için açılır; ardından tüm alanları içeren tam, dışa aktarılabilir bir tablo gelir. Üç tema:",
      groups: [
        { label: "Saatlik sıcaklık", text: "Önümüzdeki 48 saatin her biri için gerçek ve hissedilen sıcaklık; tam olarak ne zaman ısındığını veya soğuduğunu görmek için." },
        { label: "Yağmurun zamanlaması", text: "Saat saat yağmur olasılığı ve miktarı – yakalanmakla on dakika beklemek arasındaki fark." },
        { label: "Rüzgâr ve dışa aktarma", text: "Saatlik rüzgâr hızı ve hamleler, ayrıca tam tabloda hava basıncı, nem, bulut, görüş mesafesi ve UV indeksi; tüm tablo kendi analizleriniz için CSV, JSON, XML veya PDF olarak dışa aktarılabilir." },
      ],
    },
    longrange: {
      lead: "Uzun vadeli tahmin görünümü, bir topluluk (ensemble) kullanarak yeriniz için görünümü 35 güne uzatır – aynı anda birçok model çalıştırması – ve en önemlisi, ne kadar emin olduğunu gösterir. Genişleyen bir güven konisi, uzak ufkun bir söz değil bir işaret olduğunu açıkça belirtir; böylece son haftalara aşırı güvenmeden plan yapabilirsiniz. Üç tema:",
      groups: [
        { label: "35 günlük eğilim", text: "Tek bir deterministik eğri yerine önümüzdeki haftaların şeklini kavramak için 35 güne kadar topluluk sıcaklık eğilimi." },
        { label: "Yağış görünümü", text: "Uzun süren yağmurlu veya kararlı evreleri erken fark etmek için dönem boyunca yağışlı/kurak eğilimi." },
        { label: "Güven", text: "Ufukla genişleyen ve görünümün nerede sağlam nerede yalnızca bir eğilim olduğunu dürüstçe gösteren bir koni." },
      ],
    },
    map: {
      lead: "Hava durumu haritası, animasyonlu yağış radarını ve rüzgâr, sıcaklık ve bulut katmanlarını kaydırıp yakınlaştırabileceğiniz etkileşimli, dünya çapında bir taban haritanın üzerine yerleştirir. Taban haritanın stili ile hava katmanı bağımsızdır ve her görünüm paylaşılabilir bir bağlantıdır – birine tam olarak baktığınız haritayı gönderin. Üç tema:",
      groups: [
        { label: "Katmanlar", text: "Yalnızca bir noktayı değil deseni görmek için herhangi bir bölge üzerinde açabileceğiniz animasyonlu yağış radarı ile rüzgâr, sıcaklık ve bulut katmanları." },
        { label: "Şehirler", text: "Gerçek zamanlı koşullarla şehir işaretçileri; böylece harita aynı zamanda birden çok şehre hızlı bir bakış işlevi görür." },
        { label: "Paylaşılabilir görünümler", text: "Stil, katman ve öne çıkarılan şehirler URL'de kodlanmıştır; böylece haritanın herhangi bir durumu kaydedilebilir veya paylaşılabilir." },
      ],
    },
    outlook: {
      lead: "Tahmin haritası görünümü, bir ülkenin tamamının havasını tek bir etkileşimli haritada gösterir: sıcaklık, yağış, bulut ve rüzgâr arasında geçiş yapın, bugün, yarın ve öbür gün arasında ilerleyin ve altta ülke için üç günlük tahmini okuyun. Her ülke ve günün kendi paylaşılabilir URL'si vardır. Üç tema:",
      groups: [
        { label: "Ülke haritası ve katmanlar", text: "Tüm ülke tek bir harita olarak; deseni tek bakışta görmek için geçiş yapabileceğiniz sıcaklık, yağmur, bulut ve rüzgâr katmanlarıyla." },
        { label: "Üç günlük tahmin", text: "Bugün, yarın ve öbür gün için en yüksek, en düşük değerler, koşullar ve yağmur olasılığı – günü değiştirdiğinizde harita ve kartlar birlikte değişir." },
        { label: "Paylaşılabilir bağlantılar", text: "Her ülke ve günün kendi URL'si vardır (örneğin /weather-map-forecast/<ülke>/tomorrow); böylece belirli bir harita kaydedilebilir veya gönderilebilir." },
      ],
    },
    severe: {
      lead: "Şiddetli hava görünümü, ulusal meteoroloji servislerinin resmî uyarılarını ve yeriniz için model tabanlı bir risk okumasını bir araya getirir; böylece tek bir bakış, önümüzdeki saatlerin dikkat gerektirip gerektirmediğini söyler. Etkin uyarılarla başlar, ardından fırtına, rüzgâr ve sıcak için temel riskle. Üç tema:",
      groups: [
        { label: "Resmî uyarılar", text: "Ulusal servislerden (DWD, NWS, JMA ve Avrupa genelinde MeteoAlarm) gelen etkin uyarılar, ciddiyetleri ve kapsadıkları zaman penceresiyle." },
        { label: "Fırtına ve rüzgâr riski", text: "Bir uyarı yayımlanmadan önce riskin büyüdüğünü görmek için fırtına enerjisi ve zararlı rüzgâr potansiyelinin model tabanlı okuması." },
        { label: "Sıcak ve daha fazlası", text: "Daha eksiksiz bir tablo için resmî uyarıları tamamlayan ısı stresi ve diğer tehlike sinyalleri." },
      ],
    },
    travel: {
      lead: "Seyahat görünümü, sıradan bir tahminden farklı bir soruyu yanıtlar: hava burada nasıl değil, şu anda nerede iyi. Şehirleri, plajları ve kayak merkezlerini gerçek zamanlı koşullara göre sıralar ve adayları karşılaştırmanıza olanak tanır; böylece varış noktası size gelir. Üç tema:",
      groups: [
        { label: "Şu anda en iyisi", text: "Şehirler, plajlar ve kayak merkezleri arasında gerçek zamanlı “bugün en iyi hava” hızlı seçimleri; böylece güneşli bir varış noktası anında beliriverir." },
        { label: "Karşılaştır", text: "Aday varış noktalarını bir seyahat için önemli ölçütlere göre yan yana koyun – sıcaklık, güneş ve yağmur." },
        { label: "Yakında ve keşif", text: "Bir ilgi noktasının yakınındaki yerleri, havanın dışarıda olmak için ne kadar hoş olduğuna göre sıralanmış olarak keşfedin." },
      ],
    },
    copilot: {
      lead: "Yapay zekâ hava asistanı, tahmini gündelik dille sormanıza olanak tanır – “bu öğleden sonra şemsiyeye ihtiyacım var mı?”, “bu hafta çiti boyamak için en iyi gün hangisi?” – ve sizi bir grafik okumaya zorlamak yerine gerçek zamanlı model verilerinden yanıtlar. Yanıtların yanı sıra gününüz için pratik öneriler sunar. Üç tema:",
      groups: [
        { label: "Her şeyi sorun", text: "Sıcaklık, yağmur, rüzgâr veya bir etkinlik için en iyi zaman hakkında gündelik dilde sorular, doğrudan yanıtla." },
        { label: "Temellendirilmiş yanıtlar", text: "Yanıtlar, varsayımlara değil, uygulamanın geri kalanıyla aynı gerçek zamanlı hava modeli verilerine dayanır." },
        { label: "Öneriler", text: "Gün için pratik öneriler – ne zaman çıkılacağı, neyin götürüleceği – güncel tahminden türetilmiş." },
      ],
    },
  },
  vi: {
    "air-quality": {
      lead: "Mục chất lượng không khí biến các số đo ô nhiễm thô thành một chỉ số duy nhất hướng đến sức khỏe, để bạn quyết định ngay có nên mở cửa thông gió, đi chạy bộ hay giữ người nhạy cảm ở trong nhà. Bắt đầu bằng chỉ số tổng, rồi đến chất gây ô nhiễm quyết định nó. Ba điều cần xem:",
      groups: [
        { label: "Chỉ số tổng", text: "Chỉ số Chất lượng Không khí châu Âu xếp không khí từ tốt đến cực kém, gộp các chất ô nhiễm chính thành một con số dùng được." },
        { label: "Chất ô nhiễm chủ đạo", text: "Chất đẩy chỉ số lên cao nhất — thường là PM2,5, ozon hoặc nitơ dioxit — để bạn biết mình thực sự đang hít thở gì." },
        { label: "Xu hướng 24 giờ", text: "Không khí đã thay đổi thế nào trong ngày qua, để phân biệt đang cải thiện hay xấu đi." },
      ],
    },
    pollen: {
      lead: "Dự báo phấn hoa cho biết lượng phấn của các loài cây gây dị ứng chính có trong không khí, để người bị viêm mũi dị ứng sắp xếp ngày theo nồng độ thay vì bị bất ngờ. Phạm vi là châu Âu, dựa trên mô hình chất lượng không khí CAMS. Ba điều cần xem:",
      groups: [
        { label: "Loại phấn nào đang cao", text: "Phấn cỏ, bạch dương, tổng quán sủi, ngải cứu, cỏ phấn hương và ô liu được theo dõi riêng, nên bạn thấy chính xác dị nguyên nào gây triệu chứng hôm nay." },
        { label: "Mức rủi ro hôm nay", text: "Mỗi loại phấn được xếp từ thấp đến rất cao, biến số đếm thô thành mức rủi ro dị ứng có thể hành động." },
        { label: "Những ngày tới", text: "Dự báo nhiều ngày cho thấy nồng độ đang tăng hay giảm — tiện để canh thuốc, phơi đồ và kế hoạch ngoài trời." },
      ],
    },
    aviation: {
      lead: "Chế độ xem thời tiết hàng không cô đọng dự báo cho một sân bay hoặc bất kỳ tọa độ nào thành những tín hiệu mà phi công xem xét trước chuyến bay: hạng bay, điều gì quyết định nó và gió mà bạn thực sự sẽ hạ cánh. Mỗi giá trị được tính trực tiếp từ lần chạy mô hình mới nhất qua Open-Meteo và được nhóm thành ba chủ đề:",
      groups: [
        { label: "Hạng bay", text: "VFR, MVFR, IFR hoặc LIFR dựa trên trần mây ước tính và tầm nhìn; bảng luôn hiển thị mức hạn chế hơn trong hai." },
        { label: "Trần mây và tầm nhìn", text: "Độ cao trần mây và tầm nhìn ngang, hai đại lượng quyết định chuyến bay giữ bằng mắt hay chuyển sang thiết bị." },
        { label: "Gió và áp suất", text: "Gió bề mặt và giật với bối cảnh gió cạnh cho đường băng, cùng áp suất QNH để đặt máy đo độ cao." },
      ],
    },
    climate: {
      lead: "Chế độ xem khí hậu cho thấy trung bình dài hạn của một địa điểm: một tháng điển hình trông như thế nào, không chỉ những ngày sắp tới. Đó là nền tảng cho biết hôm nay có ấm, ẩm hay yên tĩnh bất thường không, và dựa trên hàng chục năm dữ liệu tái phân tích. Ba chủ đề:",
      groups: [
        { label: "Chuẩn nhiệt độ", text: "Nhiệt độ trung bình của từng tháng trong năm, để nắm bắt hình dạng mùa của một địa điểm chỉ trong một cái nhìn." },
        { label: "Mưa và tháng ẩm", text: "Lượng mưa điển hình cho từng tháng, để thời kỳ mưa nhiều và thời kỳ khô của năm nổi rõ — then chốt khi lập kế hoạch chuyến đi và công việc ngoài trời." },
        { label: "Kỷ lục và số ngày", text: "Những ngày ấm nhất, lạnh nhất và mưa nhiều nhất của thời kỳ chuẩn, cùng số ngày nóng, ngày sương giá và đêm nhiệt đới trong một năm điển hình." },
      ],
    },
    history: {
      lead: "Chế độ xem lịch sử nhìn lại thời tiết những tuần gần đây của một địa điểm: các mức cao, thấp và lượng mưa hằng ngày đã thực sự xảy ra, với những ngày ấm nhất, lạnh nhất và mưa nhiều nhất được làm nổi bật. Đó là bối cảnh cho biết giai đoạn đã qua có bất thường không và dự báo dựa trên điều gì. Ba chủ đề:",
      groups: [
        { label: "Cao và thấp", text: "Chuỗi gần đây các nhiệt độ cao và thấp hằng ngày cho vị trí chính xác của bạn — những tuần gần đây trong một cái nhìn." },
        { label: "Lượng mưa", text: "Bao nhiêu mưa thực sự đã rơi trong giai đoạn, để đánh giá đó là pha ẩm hay khô." },
        { label: "Ngày nổi bật", text: "Những ngày ấm nhất, lạnh nhất và mưa nhiều nhất của giai đoạn được làm nổi bật trực tiếp, không phải lục lọi biểu đồ." },
      ],
    },
    hourly: {
      lead: "Chế độ xem theo giờ phân tích 48 giờ tới, từng giờ một: độ phân giải bạn cần để sắp xếp một chuyến đi, một buổi chạy hoặc công việc ngoài trời giữa mưa và gió. Một dải gọn mở ra để xem nhanh; tiếp theo là một bảng đầy đủ, có thể xuất với mọi trường. Ba chủ đề:",
      groups: [
        { label: "Nhiệt độ theo giờ", text: "Nhiệt độ thực và cảm nhận cho từng giờ trong 48 giờ tới, để thấy chính xác khi nào ấm lên hay mát đi." },
        { label: "Thời điểm mưa", text: "Xác suất và lượng mưa từng giờ — khác biệt giữa bị mắc mưa và chờ mười phút." },
        { label: "Gió và xuất", text: "Tốc độ gió và gió giật theo giờ, cùng áp suất, độ ẩm, mây, tầm nhìn và chỉ số UV trong bảng đầy đủ — có thể xuất ra CSV, JSON, XML hoặc PDF cho phân tích riêng của bạn." },
      ],
    },
    longrange: {
      lead: "Chế độ xem dài hạn kéo dài triển vọng đến 35 ngày cho địa điểm của bạn bằng một tổ hợp (ensemble) — nhiều lần chạy mô hình cùng lúc — và, quan trọng nhất, cho thấy độ chắc chắn của nó. Một nón tin cậy mở rộng làm rõ rằng chân trời xa là một tín hiệu, không phải lời hứa, để bạn lập kế hoạch mà không quá dựa vào những tuần cuối. Ba chủ đề:",
      groups: [
        { label: "Xu hướng 35 ngày", text: "Xu hướng nhiệt độ của tổ hợp đến 35 ngày, để nắm bắt hình dạng những tuần sắp tới thay vì một đường tất định duy nhất." },
        { label: "Triển vọng mưa", text: "Xu hướng ẩm/khô suốt giai đoạn, để sớm nhận ra các pha mưa hoặc ổn định kéo dài." },
        { label: "Độ tin cậy", text: "Một nón mở rộng theo chân trời và cho thấy trung thực nơi triển vọng vững chắc và nơi chỉ là xu hướng." },
      ],
    },
    map: {
      lead: "Bản đồ thời tiết đặt radar mưa động cùng các lớp gió, nhiệt độ và mây lên một bản đồ nền toàn cầu tương tác mà bạn có thể kéo và thu phóng. Kiểu bản đồ nền và lớp thời tiết là độc lập, và mỗi khung nhìn là một liên kết chia sẻ — gửi cho ai đó đúng bản đồ bạn đang xem. Ba chủ đề:",
      groups: [
        { label: "Các lớp", text: "Radar mưa động cùng các lớp gió, nhiệt độ và mây mà bạn có thể bật trên bất kỳ khu vực nào để thấy mẫu hình, không chỉ một điểm." },
        { label: "Thành phố", text: "Điểm đánh dấu thành phố với điều kiện thời gian thực, nên bản đồ cũng đóng vai trò xem nhanh nhiều thành phố." },
        { label: "Khung nhìn chia sẻ", text: "Kiểu, lớp và các thành phố được làm nổi bật được mã hóa trong URL, nên mọi trạng thái bản đồ đều có thể được lưu hoặc chia sẻ." },
      ],
    },
    outlook: {
      lead: "Chế độ xem bản đồ dự báo cho thấy thời tiết của cả một quốc gia trên một bản đồ tương tác: chuyển giữa nhiệt độ, lượng mưa, mây và gió, lướt qua hôm nay, ngày mai và ngày kia, và đọc bên dưới bản dự báo ba ngày cho quốc gia. Mỗi quốc gia và ngày có URL chia sẻ riêng. Ba chủ đề:",
      groups: [
        { label: "Bản đồ quốc gia và lớp phủ", text: "Toàn bộ quốc gia trên một bản đồ, với các lớp nhiệt độ, mưa, mây và gió mà bạn có thể chuyển đổi để thấy toàn cảnh trong một cái nhìn." },
        { label: "Dự báo ba ngày", text: "Các mức cao, thấp, điều kiện và khả năng mưa cho hôm nay, ngày mai và ngày kia — bản đồ và các thẻ thay đổi cùng nhau khi bạn đổi ngày." },
        { label: "Liên kết chia sẻ", text: "Mỗi quốc gia và ngày có URL riêng (ví dụ /weather-map-forecast/<quốc-gia>/tomorrow), nên một bản đồ cụ thể có thể được lưu hoặc gửi." },
      ],
    },
    severe: {
      lead: "Chế độ xem thời tiết khắc nghiệt tập hợp các cảnh báo chính thức từ cơ quan khí tượng quốc gia và một đánh giá rủi ro dựa trên mô hình cho địa điểm của bạn, nên chỉ một cái nhìn cho biết những giờ tới có cần chú ý không. Nó bắt đầu bằng các cảnh báo đang hoạt động, rồi rủi ro nền của dông, gió và nắng nóng. Ba chủ đề:",
      groups: [
        { label: "Cảnh báo chính thức", text: "Cảnh báo đang hoạt động từ các cơ quan quốc gia (DWD, NWS, JMA và MeteoAlarm khắp châu Âu), với mức nghiêm trọng và khung thời gian mà chúng bao trùm." },
        { label: "Rủi ro dông và gió", text: "Một đánh giá dựa trên mô hình về năng lượng dông và khả năng gió gây hại, để thấy rủi ro tăng lên trước khi một cảnh báo được ban hành." },
        { label: "Nắng nóng và hơn nữa", text: "Căng thẳng nhiệt và các tín hiệu nguy hiểm khác bổ sung cho các cảnh báo chính thức để có bức tranh đầy đủ hơn." },
      ],
    },
    travel: {
      lead: "Chế độ xem du lịch trả lời một câu hỏi khác với dự báo thông thường: không phải thời tiết ở đây thế nào, mà nơi nào đẹp ngay lúc này. Nó xếp hạng các thành phố, bãi biển và khu trượt tuyết theo điều kiện thời gian thực và cho phép bạn so sánh các ứng viên, nên điểm đến đến với bạn. Ba chủ đề:",
      groups: [
        { label: "Tốt nhất ngay bây giờ", text: "Lựa chọn nhanh “thời tiết đẹp nhất hôm nay” theo thời gian thực trong số các thành phố, bãi biển và khu trượt tuyết, để một điểm đến nắng đẹp xuất hiện tức thì." },
        { label: "So sánh", text: "Đặt các điểm đến ứng viên cạnh nhau theo các tiêu chí quan trọng cho một chuyến đi — ấm, nắng và mưa." },
        { label: "Gần đây và khám phá", text: "Khám phá những nơi gần một điểm quan tâm, xếp hạng theo mức độ dễ chịu của thời tiết để ở ngoài trời." },
      ],
    },
    copilot: {
      lead: "Trợ lái thời tiết cho phép bạn hỏi về dự báo bằng ngôn ngữ thường ngày — “chiều nay tôi có cần ô không?”, “ngày nào tuần này tốt nhất để sơn hàng rào?” — và trả lời từ dữ liệu mô hình thời gian thực thay vì bắt bạn đọc biểu đồ. Bên cạnh câu trả lời, nó đưa ra các khuyến nghị thiết thực cho ngày của bạn. Ba chủ đề:",
      groups: [
        { label: "Hỏi bất cứ điều gì", text: "Câu hỏi bằng ngôn ngữ thường ngày về nhiệt độ, mưa, gió hoặc thời điểm tốt nhất cho một hoạt động, với câu trả lời trực tiếp." },
        { label: "Câu trả lời có cơ sở", text: "Câu trả lời dựa trên cùng dữ liệu mô hình thời tiết thời gian thực như phần còn lại của ứng dụng, không phải phỏng đoán." },
        { label: "Khuyến nghị", text: "Gợi ý thiết thực cho ngày — khi nào ra ngoài, mang theo gì — rút ra từ dự báo hiện tại." },
      ],
    },
  },
  ja: {
    "air-quality": {
      lead: "大気質ビューは、汚染物質の生の測定値を健康重視のひとつの指数にまとめ、換気するか、ランニングに出るか、敏感な家族を屋内に留めるかを一目で判断できるようにします。まず総合指数、次にそれを左右する物質を示します。確認したい3点：",
      groups: [
        { label: "総合指数", text: "欧州大気質指数は空気を「良い」から「極めて悪い」まで段階分けし、主要な汚染物質をひとつの使える数値にまとめます。" },
        { label: "支配的な汚染物質", text: "指数を最も押し上げている物質——多くはPM2.5、オゾン、二酸化窒素——が分かり、実際に何を吸っているかを把握できます。" },
        { label: "24時間の推移", text: "この1日で空気がどう変わったかを示し、改善か悪化かを見分けられます。" },
      ],
    },
    pollen: {
      lead: "花粉予報は、主なアレルギー植物の花粉がどれだけ空気中にあるかを示します。花粉症の方が不意を突かれず、飛散量に合わせて一日を組み立てられます。CAMS大気質モデルにより欧州を対象としています。確認したい3点：",
      groups: [
        { label: "どの花粉が多いか", text: "イネ科、シラカバ、ハンノキ、ヨモギ、ブタクサ、オリーブの花粉を個別に追跡するため、今日どのアレルゲンが症状を引き起こしているかが正確に分かります。" },
        { label: "今日のリスク水準", text: "花粉ごとに低〜非常に高いまで段階分けし、生の飛散数を行動に移せるアレルギーリスクに変換します。" },
        { label: "この先の数日", text: "複数日の見通しで飛散量が増えるか収まるかが分かり、服薬・洗濯・外出の計画を立てやすくなります。" },
      ],
    },
    aviation: {
      lead: "航空気象ビューは、空港や任意の座標の予報を、パイロットが飛行前に確認するシグナルに凝縮します。飛行区分、それを左右する要素、そして実際に着陸する風です。各値は Open-Meteo 経由の最新のモデル実行からリアルタイムで計算され、3 つのテーマに分類されます。",
      groups: [
        { label: "飛行区分", text: "推定される雲底と視程に基づく VFR、MVFR、IFR、LIFR。ボードは常に 2 つのうち制限の厳しい方を表示します。" },
        { label: "雲底と視程", text: "雲底の高さと水平視程。飛行が有視界のままか計器へ移るかを決める 2 つの量です。" },
        { label: "風と気圧", text: "滑走路に対する横風の文脈を含む地上風と突風、そして高度計設定用の QNH 気圧。" },
      ],
    },
    climate: {
      lead: "気候ビューは、その地点の長期平均を示します。今後数日だけでなく、典型的な 1 か月がどのようなものかです。今日が異常に暖かい・湿っている・穏やかかを示す背景であり、数十年分の再解析データに基づきます。3 つのテーマ：",
      groups: [
        { label: "気温の平年値", text: "1 年を通じた月ごとの平均気温。地点の季節的な形を一目でつかめます。" },
        { label: "雨と多雨月", text: "月ごとの典型的な降水量。1 年のうち雨の多い時期と乾いた時期が浮かび上がり、旅行や屋外作業の計画に不可欠です。" },
        { label: "記録と日数", text: "基準期間で最も暖かい日・最も寒い日・最も雨が多い日、そして真夏日・冬日・熱帯夜が典型的な 1 年に何日あるか。" },
      ],
    },
    history: {
      lead: "履歴ビューは、その地点の直近数週間の天気を振り返ります。実際に生じた日別の最高・最低・降水量を、最も暖かい・寒い・雨の多い日を強調して示します。過去の期間が異常だったか、予報が何に基づくかを示す文脈です。3 つのテーマ：",
      groups: [
        { label: "最高と最低", text: "現在地における日別最高・最低気温の直近の系列。直近数週間を一目で。" },
        { label: "降水量", text: "期間中に実際にどれだけ雨が降ったか。湿った局面か乾いた局面かを判断できます。" },
        { label: "際立った日", text: "期間中で最も暖かい・寒い・雨の多い日を直接強調。グラフを掘り返す必要はありません。" },
      ],
    },
    hourly: {
      lead: "毎時ビューは、今後 48 時間を 1 時間ごとに分解します。移動・ランニング・屋外作業を雨と風の合間に収めるために必要な解像度です。コンパクトな帯が素早い一覧を開き、続いて全項目を含む完全でエクスポート可能な表が並びます。3 つのテーマ：",
      groups: [
        { label: "時間別気温", text: "今後 48 時間の各時間の実際の気温と体感温度。いつ暖まり、いつ冷えるかを正確に把握できます。" },
        { label: "雨のタイミング", text: "1 時間ごとの降水確率と量。降られるか、10 分待つかの違いです。" },
        { label: "風とエクスポート", text: "表全体には時間ごとの風速と突風に加え、気圧・湿度・雲量・視程・UV指数も。CSV・JSON・XML・PDF でエクスポートして自分の分析に使えます。" },
      ],
    },
    longrange: {
      lead: "長期ビューは、アンサンブル（多数のモデル実行を同時に）を用いて、現在地の見通しを 35 日に延ばし、何より、その確度を示します。広がる信頼円錐は、遠い先が約束ではなくシグナルであることを明確にし、直近の数週間に過度に依存せず計画できるようにします。3 つのテーマ：",
      groups: [
        { label: "35 日トレンド", text: "単一の決定論的な曲線ではなく、来る数週間の形をつかむための、35 日までのアンサンブル気温トレンド。" },
        { label: "降水の見通し", text: "長引く雨や安定した局面を早めに見つけるための、期間全体の湿潤／乾燥の傾向。" },
        { label: "信頼度", text: "見通しとともに広がり、予報が確かな所と単なる傾向にすぎない所を正直に示す円錐。" },
      ],
    },
    map: {
      lead: "気象マップは、アニメーションの降水レーダーに加えて風・気温・雲の各レイヤーを、パンやズームができるインタラクティブな全世界のベースマップ上に配置します。ベースマップのスタイルと気象レイヤーは独立しており、各ビューは共有可能なリンクです。見ているまさにその地図を誰かに送れます。3 つのテーマ：",
      groups: [
        { label: "レイヤー", text: "1 点だけでなくパターンを見るために、任意の地域の上でオンにできるアニメーションの降水レーダーと風・気温・雲のレイヤー。" },
        { label: "都市", text: "リアルタイムの状況を示す都市マーカー。地図は複数都市を素早く一覧する役割も果たします。" },
        { label: "共有可能なビュー", text: "スタイル・レイヤー・強調された都市は URL にエンコードされ、地図のどの状態も保存・共有できます。" },
      ],
    },
    outlook: {
      lead: "予報マップビューは、一国全体の天気を1枚のインタラクティブなマップで表示します。気温・降水・雲・風を切り替え、今日・明日・明後日を順に送り、その下で国の3日間予報を読めます。国と日ごとに、共有可能な独自の URL があります。3 つのテーマ：",
      groups: [
        { label: "国のマップとレイヤー", text: "国全体を1枚のマップで表示。気温・雨・雲・風のレイヤーを切り替えて、パターンを一目で把握できます。" },
        { label: "3日間予報", text: "今日・明日・明後日の最高・最低・状況・降水確率。日を変えると、マップとカードが一緒に切り替わります。" },
        { label: "共有可能なリンク", text: "国と日ごとに独自の URL を持ち（例：/weather-map-forecast/<国>/tomorrow）、特定のマップを保存・送信できます。" },
      ],
    },
    severe: {
      lead: "荒天ビューは、各国気象機関の公式警報と、現在地向けのモデルに基づくリスク評価をまとめます。ひと目で、来る数時間が注意を要するかがわかります。まず有効な警報から始まり、次に雷雨・風・高温の基礎的リスクを示します。3 つのテーマ：",
      groups: [
        { label: "公式警報", text: "各国機関（DWD、NWS、JMA、欧州全域の MeteoAlarm）からの有効な警報。その深刻度と対象とする時間帯を伴います。" },
        { label: "雷雨・風のリスク", text: "警報が発表される前にリスクが高まるのを見るための、雷雨エネルギーと被害をもたらす風の可能性のモデルに基づく評価。" },
        { label: "高温ほか", text: "より完全な全体像のために公式警報を補う、暑熱ストレスなどの危険シグナル。" },
      ],
    },
    travel: {
      lead: "旅行ビューは、通常の予報とは別の問いに答えます。ここの天気ではなく、今どこが良いかです。都市・ビーチ・スキー場をリアルタイムの状況で順位付けし、候補を比較できるので、目的地の方から近づいてきます。3 つのテーマ：",
      groups: [
        { label: "今いちばん", text: "都市・ビーチ・スキー場の中から、リアルタイムの「今日いちばんの天気」クイック選択。晴れた目的地が即座に浮かび上がります。" },
        { label: "比較", text: "旅行に重要な基準——暖かさ・日照・雨——で候補地を並べて比較。" },
        { label: "近くと探索", text: "屋外で過ごすのに天気がどれだけ快適かで順位付けした、関心地点の近くの場所を発見。" },
      ],
    },
    copilot: {
      lead: "気象コパイロットは、予報を普段の言葉で尋ねられます。「今日の午後、傘は要る？」「今週フェンスを塗るのに最適な日は？」といった具合です。グラフを読ませる代わりにリアルタイムのモデルデータから答えます。回答に加えて、その日の実用的な提案を提示します。3 つのテーマ：",
      groups: [
        { label: "何でも聞く", text: "気温・雨・風、または活動に最適な時間についての普段の言葉での質問に、直接回答。" },
        { label: "根拠のある回答", text: "回答は推測ではなく、アプリの他の部分と同じリアルタイムの気象モデルデータに基づきます。" },
        { label: "提案", text: "現在の予報から導かれる、その日の実用的な提案——いつ出かけるか、何を持って行くか。" },
      ],
    },
  },
  zh: {
    "air-quality": {
      lead: "空气质量视图把原始污染物读数汇成一个以健康为导向的指数，让你一眼判断该开窗通风、出门跑步，还是让敏感家人留在室内。先给出综合指数，再给出决定它的污染物。三项要点：",
      groups: [
        { label: "综合指数", text: "欧洲空气质量指数把空气从良好分级到极差，将主要污染物合并为一个可用数值。" },
        { label: "主导污染物", text: "把指数推得最高的污染物——通常是 PM2.5、臭氧或二氧化氮——让你知道自己真正吸入的是什么。" },
        { label: "24 小时趋势", text: "过去一天空气如何变化，用以区分正在好转还是恶化。" },
      ],
    },
    pollen: {
      lead: "花粉预报显示空气中主要致敏植物的花粉量，让花粉症患者按浓度安排一天，而不是措手不及。基于 CAMS 空气质量模型覆盖欧洲。三项要点：",
      groups: [
        { label: "哪种花粉偏高", text: "禾本科、桦树、赤杨、艾蒿、豚草和橄榄花粉分别监测，因此你能准确看出今天是哪种过敏原引发症状。" },
        { label: "今天的风险等级", text: "每种花粉从低到极高分级，把原始颗粒数转化为可据以行动的过敏风险。" },
        { label: "未来几天", text: "多日展望显示浓度是上升还是回落，便于安排用药、晾晒和户外计划。" },
      ],
    },
    aviation: {
      lead: "航空气象视图将机场或任意坐标的预报凝练为飞行员起飞前查看的信号：飞行类别、决定它的因素，以及你实际着陆时的风。每个数值都通过 Open-Meteo 从最新的模式运行实时计算，并归为三个主题：",
      groups: [
        { label: "飞行类别", text: "根据估算的云底和能见度得出 VFR、MVFR、IFR 或 LIFR；面板始终显示两者中限制更严的一个。" },
        { label: "云底与能见度", text: "云底高度和水平能见度，这两个量决定飞行是保持目视还是转为仪表。" },
        { label: "风与气压", text: "含跑道侧风情境的地面风与阵风，以及用于高度表设定的 QNH 气压。" },
      ],
    },
    climate: {
      lead: "气候视图展示一个地点的长期平均：典型的一个月是什么样，而不仅是未来几天。它是判断今天是否异常温暖、潮湿或平静的背景，基于数十年的再分析数据。三个主题：",
      groups: [
        { label: "气温平均值", text: "全年逐月的平均气温，让你一眼把握一个地点的季节形态。" },
        { label: "降雨与潮湿月份", text: "各月的典型降水，让一年中多雨与少雨的时段一目了然——对规划出行和户外作业至关重要。" },
        { label: "记录与天数", text: "基准期内最暖、最冷和最湿的单日，以及典型的一年里有多少炎热日、霜冻日和热带夜。" },
      ],
    },
    history: {
      lead: "历史视图回顾一个地点最近数周的天气：实际出现的每日最高、最低值和降水，并突出最暖、最冷和最多雨的日子。它是判断过去这段时期是否异常、以及预报以何为基础的背景。三个主题：",
      groups: [
        { label: "最高与最低", text: "针对你精确位置的每日最高与最低气温的近期序列——最近数周一目了然。" },
        { label: "降水", text: "这段时期实际降了多少雨，用以判断是潮湿还是干燥阶段。" },
        { label: "突出的日子", text: "直接突出这段时期最暖、最冷和最多雨的日子，无需在图中翻找。" },
      ],
    },
    hourly: {
      lead: "逐时视图将未来 48 小时逐小时拆解：这是你在雨与风之间安排通勤、跑步或户外作业所需的分辨率。紧凑的条带先供快速浏览；随后是包含全部字段、可导出的完整表格。三个主题：",
      groups: [
        { label: "逐时气温", text: "未来 48 小时每一小时的实际气温与体感温度，让你准确看到何时变暖或变凉。" },
        { label: "降雨时机", text: "逐小时的降雨概率和雨量——被淋到与等十分钟之间的差别。" },
        { label: "风与导出", text: "逐小时的风速和阵风，以及整张表中的气压、湿度、云量、能见度和紫外线指数——可导出为 CSV、JSON、XML 或 PDF 供你自行分析。" },
      ],
    },
    longrange: {
      lead: "长期视图借助集合（ensemble，多次模式运行同时进行），将你所在地点的展望延伸到 35 天，最重要的是，它显示自身的把握程度。逐渐变宽的置信锥清楚表明远端是信号而非承诺，让你在不过度依赖最后几周的情况下做计划。三个主题：",
      groups: [
        { label: "35 天趋势", text: "最多 35 天的集合气温趋势，让你把握未来数周的形态，而非单一的确定性曲线。" },
        { label: "降水展望", text: "整段时期的干湿倾向，以便及早发现持续的多雨或稳定阶段。" },
        { label: "置信度", text: "随展望期变宽的锥形，诚实地显示预报在何处稳固、在何处只是趋势。" },
      ],
    },
    map: {
      lead: "气象地图将动画降水雷达以及风、气温和云层图层叠加在可平移、缩放的交互式全球底图上。底图样式与气象图层相互独立，每个视图都是可分享的链接——把你正在看的那张地图原样发给别人。三个主题：",
      groups: [
        { label: "图层", text: "动画降水雷达以及风、气温和云层图层，你可在任意区域上开启，看到的是格局而非仅一个点。" },
        { label: "城市", text: "带实时状况的城市标记，因此地图也可作为多城快速一览。" },
        { label: "可分享的视图", text: "样式、图层和突出显示的城市都编码在网址中，因此任意地图状态都可保存或分享。" },
      ],
    },
    outlook: {
      lead: "预报地图视图在一张交互式地图上呈现整个国家的天气：在气温、降水、云和风之间切换，逐步浏览今天、明天和后天，并在下方查看该国的三天预报。每个国家和日期都有各自可分享的网址。三个主题：",
      groups: [
        { label: "国家地图与图层", text: "整个国家汇于一张地图，可在气温、降雨、云和风图层之间切换，一眼看清态势。" },
        { label: "三天预报", text: "今天、明天和后天的最高、最低值、天气状况和降雨概率——切换日期时，地图与卡片一同变化。" },
        { label: "可分享的链接", text: "每个国家和日期都有各自的网址（例如 /weather-map-forecast/<国家>/tomorrow），因此可保存或发送特定的地图。" },
      ],
    },
    severe: {
      lead: "恶劣天气视图汇集各国气象机构的官方预警，以及针对你所在地点、基于模式的风险解读，一眼即可知道未来数小时是否需要留意。它先从生效中的预警开始，随后是雷暴、大风和高温的底层风险。三个主题：",
      groups: [
        { label: "官方预警", text: "来自各国机构（DWD、NWS、JMA 以及覆盖全欧洲的 MeteoAlarm）的生效预警，附带其严重程度和所覆盖的时间窗。" },
        { label: "雷暴与大风风险", text: "对雷暴能量和致灾大风可能性的基于模式的解读，让你在预警发布前就看到风险上升。" },
        { label: "高温及其他", text: "热应激等其他危险信号，补充官方预警以呈现更完整的图景。" },
      ],
    },
    travel: {
      lead: "出行视图回答与普通预报不同的问题：不是这里天气如何，而是此刻哪里好。它按实时状况对城市、海滩和滑雪场进行排名，并让你比较候选目的地，于是目的地主动来到你面前。三个主题：",
      groups: [
        { label: "此刻最佳", text: "在城市、海滩和滑雪场中进行的实时“今天最佳天气”快速精选，让阳光明媚的目的地即刻浮现。" },
        { label: "比较", text: "按出行看重的标准——温暖、日照和降雨——将候选目的地并排比较。" },
        { label: "附近与探索", text: "发现兴趣点附近的地方，按天气对户外活动的宜人程度排序。" },
      ],
    },
    copilot: {
      lead: "天气助手让你用日常语言询问预报——“今天下午需要带伞吗？”“本周哪天最适合刷篱笆？”——并从实时模式数据作答，而不是让你去读图。在给出答案的同时，它还为你的一天提供实用建议。三个主题：",
      groups: [
        { label: "随便问", text: "用日常语言询问气温、降雨、风或某项活动的最佳时机，直接作答。" },
        { label: "有据可依的回答", text: "回答依据与应用其余部分相同的实时气象模式数据，而非猜测。" },
        { label: "建议", text: "由当前预报得出的、针对当天的实用建议——何时出门、带上什么。" },
      ],
    },
  },
  ko: {
    "air-quality": {
      lead: "대기질 화면은 오염물질의 원시 측정값을 건강 중심의 단일 지수로 바꿔, 환기할지, 달리러 나갈지, 민감한 가족을 실내에 둘지 한눈에 판단하게 합니다. 먼저 종합 지수, 다음으로 이를 좌우하는 오염물질을 보여 줍니다. 확인할 세 가지:",
      groups: [
        { label: "종합 지수", text: "유럽 대기질 지수는 공기를 좋음에서 매우 나쁨까지 나누고, 주요 오염물질을 하나의 실용적인 수치로 묶습니다." },
        { label: "지배적인 오염물질", text: "지수를 가장 크게 끌어올리는 물질(보통 PM2.5, 오존, 이산화질소)을 알려 주어 실제로 무엇을 마시는지 알 수 있습니다." },
        { label: "24시간 추이", text: "지난 하루 공기가 어떻게 변했는지 보여 주어 나아지는지 나빠지는지 구분할 수 있습니다." },
      ],
    },
    pollen: {
      lead: "꽃가루 예보는 주요 알레르기 유발 식물의 꽃가루가 공기 중에 얼마나 있는지 보여 줍니다. 꽃가루 알레르기가 있는 사람이 불시에 당하지 않고 농도에 맞춰 하루를 계획할 수 있습니다. CAMS 대기질 모델로 유럽을 다룹니다. 확인할 세 가지:",
      groups: [
        { label: "어떤 꽃가루가 높은지", text: "벼과, 자작나무, 오리나무, 쑥, 돼지풀, 올리브 꽃가루를 따로 추적하므로 오늘 어떤 알레르겐이 증상을 일으키는지 정확히 알 수 있습니다." },
        { label: "오늘의 위험 수준", text: "꽃가루 종류마다 낮음에서 매우 높음까지 등급을 매겨, 원시 수치를 실제로 활용할 수 있는 알레르기 위험으로 바꿉니다." },
        { label: "앞으로 며칠", text: "여러 날 전망으로 농도가 오르는지 잦아드는지 알 수 있어 약, 빨래, 야외 일정을 맞추기 좋습니다." },
      ],
    },
    aviation: {
      lead: "항공 기상 보기는 공항이나 임의의 좌표에 대한 예보를 조종사가 비행 전 확인하는 신호로 압축합니다. 비행 범주, 그것을 좌우하는 요소, 그리고 실제로 착륙하게 될 바람입니다. 각 값은 Open-Meteo를 통해 최신 모델 실행에서 실시간으로 계산되어 세 가지 주제로 묶입니다.",
      groups: [
        { label: "비행 범주", text: "추정 운저 고도와 시정에 따른 VFR, MVFR, IFR 또는 LIFR; 보드는 항상 둘 중 더 제한적인 값을 표시합니다." },
        { label: "운저 고도와 시정", text: "구름 밑면의 높이와 수평 시정으로, 비행이 시계 비행으로 유지될지 계기로 전환될지를 결정하는 두 요소입니다." },
        { label: "바람과 기압", text: "활주로 기준 측풍 성분을 포함한 지상 바람과 돌풍, 그리고 고도계 설정을 위한 QNH 기압." },
      ],
    },
    climate: {
      lead: "기후 보기는 한 장소의 장기 평균, 즉 앞으로 며칠이 아니라 전형적인 한 달이 어떤지를 보여 줍니다. 오늘이 유난히 따뜻하거나 습하거나 잔잔한지 알려 주는 배경이며, 수십 년의 재분석 데이터에 기반합니다. 세 가지 주제:",
      groups: [
        { label: "기온 평년값", text: "한 해에 걸친 월별 평균 기온으로, 한 장소의 계절적 형태를 한눈에 파악합니다." },
        { label: "비와 습한 달", text: "월별 전형적 강수량으로 한 해에서 비가 많은 시기와 건조한 시기가 드러납니다. 여행과 야외 작업 계획에 핵심입니다." },
        { label: "기록과 일수", text: "기준 기간 중 가장 따뜻한 날, 가장 추운 날, 비가 가장 많은 날, 그리고 전형적인 한 해의 폭염 일수, 서리 일수, 열대야 일수를 보여 줍니다." },
      ],
    },
    history: {
      lead: "기록 보기는 한 장소의 최근 몇 주 날씨를 돌아봅니다. 실제로 발생한 일별 최고·최저값과 강수를, 가장 따뜻하고 춥고 비가 많았던 날을 부각하여 보여 줍니다. 지난 기간이 이례적이었는지, 예보가 무엇에 기반하는지를 알려 주는 맥락입니다. 세 가지 주제:",
      groups: [
        { label: "최고와 최저", text: "정확한 위치에 대한 일별 최고·최저 기온의 최근 시계열: 최근 몇 주를 한눈에." },
        { label: "강수", text: "기간 동안 실제로 얼마나 비가 내렸는지로, 습한 국면이었는지 건조한 국면이었는지 판단합니다." },
        { label: "두드러진 날", text: "기간 중 가장 따뜻하고 춥고 비가 많았던 날을 직접 부각하여, 그래프를 뒤질 필요가 없습니다." },
      ],
    },
    hourly: {
      lead: "시간별 보기는 앞으로 48시간을 한 시간씩 분해합니다. 통근, 달리기 또는 야외 작업을 비와 바람 사이에 끼워 넣는 데 필요한 해상도입니다. 먼저 간결한 띠로 빠르게 훑어보고, 이어서 모든 항목을 담은 표를 확인하거나 내보낼 수 있습니다. 세 가지 주제:",
      groups: [
        { label: "시간별 기온", text: "앞으로 48시간 각 시간의 실제 기온과 체감 온도로, 언제 따뜻해지고 서늘해지는지 정확히 볼 수 있습니다." },
        { label: "비의 타이밍", text: "시간별 강수 확률과 양: 비를 맞는 것과 10분 기다리는 것의 차이입니다." },
        { label: "바람과 내보내기", text: "시간별 풍속·돌풍에 더해 전체 표의 기압, 습도, 구름량, 가시거리, 자외선 지수, 그리고 직접 분석하기 위한 CSV, JSON, XML, PDF 내보내기." },
      ],
    },
    longrange: {
      lead: "장기 보기는 앙상블(여러 모델 실행을 동시에)을 사용해 선택한 위치의 전망을 35일까지 늘리고, 무엇보다 그 확신도를 보여 줍니다. 넓어지는 신뢰 원뿔은 먼 날짜의 예보가 약속이 아니라 신호임을 분명히 하여, 마지막 몇 주에 지나치게 의존하지 않고 계획할 수 있게 합니다. 세 가지 주제:",
      groups: [
        { label: "35일 추세", text: "단일한 결정론적 곡선이 아니라 다가오는 몇 주의 형태를 파악하기 위한, 최대 35일까지의 앙상블 기온 추세." },
        { label: "강수 전망", text: "장기간의 비 또는 안정 국면을 일찍 알아채기 위한, 기간 전반의 습/건 경향." },
        { label: "신뢰도", text: "예보 기간이 길어질수록 넓어지며, 전망이 견고한 곳과 단지 추세일 뿐인 곳을 정직하게 보여 주는 원뿔." },
      ],
    },
    map: {
      lead: "기상 지도는 애니메이션 강수 레이더와 함께 바람·기온·구름 레이어를, 이동하고 확대할 수 있는 인터랙티브 세계 기본 지도 위에 배치합니다. 기본 지도의 스타일과 기상 레이어는 독립적이며, 각 보기는 공유 가능한 링크입니다. 지금 보고 있는 바로 그 지도를 그대로 누군가에게 보낼 수 있습니다. 세 가지 주제:",
      groups: [
        { label: "레이어", text: "한 지점이 아니라 패턴을 보기 위해 어떤 지역 위에서도 켤 수 있는 애니메이션 강수 레이더와 바람·기온·구름 레이어." },
        { label: "도시", text: "실시간 상태를 담은 도시 표시로, 지도가 여러 도시를 빠르게 훑어보는 역할도 합니다." },
        { label: "공유 가능한 보기", text: "스타일, 레이어, 강조된 도시가 URL에 인코딩되어, 지도의 어떤 상태든 저장하거나 공유할 수 있습니다." },
      ],
    },
    outlook: {
      lead: "예보 지도 보기는 한 나라 전체의 날씨를 하나의 인터랙티브 지도에 보여 줍니다. 기온·강수·구름·바람을 전환하고, 오늘·내일·모레를 넘겨 가며, 아래에서 나라의 3일 예보를 읽을 수 있습니다. 나라와 날짜마다 공유 가능한 고유 URL이 있습니다. 세 가지 주제:",
      groups: [
        { label: "나라 지도와 레이어", text: "나라 전체를 하나의 지도로, 기온·비·구름·바람 레이어를 전환해 패턴을 한눈에 볼 수 있습니다." },
        { label: "3일 예보", text: "오늘·내일·모레의 최고·최저값, 상태, 강수 확률: 날짜를 바꾸면 지도와 카드가 함께 바뀝니다." },
        { label: "공유 가능한 링크", text: "나라와 날짜마다 고유한 URL이 있어(예: /weather-map-forecast/<나라>/tomorrow), 특정 지도를 저장하거나 보낼 수 있습니다." },
      ],
    },
    severe: {
      lead: "악천후 보기는 국가 기상 기관의 공식 경보와, 선택한 위치의 모델 기반 위험 분석을 한데 모읍니다. 한눈에 앞으로 몇 시간이 주의를 요하는지 알 수 있습니다. 유효한 경보로 시작하여, 이어서 뇌우·바람·폭염의 기저 위험을 보여 줍니다. 세 가지 주제:",
      groups: [
        { label: "공식 경보", text: "국가 기관(DWD, NWS, JMA 및 유럽 전역의 MeteoAlarm)에서 온 유효한 경보로, 심각도와 유효 시간을 함께 제공합니다." },
        { label: "뇌우·바람 위험", text: "경보가 발표되기 전에 위험이 커지는 것을 보기 위한, 뇌우 에너지와 피해를 주는 바람 가능성의 모델 기반 분석." },
        { label: "폭염 등", text: "더 완전한 그림을 위해 공식 경보를 보완하는 열 스트레스 등 기타 위험 신호." },
      ],
    },
    travel: {
      lead: "여행 보기는 보통의 예보와 다른 질문에 답합니다. 이곳 날씨가 어떤지가 아니라, 지금 어디가 좋은지입니다. 도시, 해변, 스키장을 실시간 상태로 순위 매기고 후보를 비교할 수 있어, 목적지부터 정할 수 있습니다. 세 가지 주제:",
      groups: [
        { label: "지금 최고", text: "도시, 해변, 스키장 가운데 실시간 ‘오늘 최고의 날씨’ 빠른 선택으로, 화창한 목적지가 즉시 떠오릅니다." },
        { label: "비교", text: "여행에 중요한 기준(따뜻함, 햇빛, 비)으로 후보 목적지를 나란히 놓고 비교합니다." },
        { label: "주변과 탐색", text: "관심 지점 근처의 장소를, 야외에 있기에 날씨가 얼마나 쾌적한지로 순위 매겨 발견합니다." },
      ],
    },
    copilot: {
      lead: "날씨 코파일럿은 예보를 일상적인 말로 물어볼 수 있게 합니다(“오늘 오후에 우산이 필요할까?”, “이번 주에 울타리를 칠하기 가장 좋은 날은?”). 그리고 그래프를 읽게 하는 대신 실시간 모델 데이터로 답합니다. 답과 함께 하루를 위한 실용적 추천을 제시합니다. 세 가지 주제:",
      groups: [
        { label: "무엇이든 물어보기", text: "기온, 비, 바람 또는 어떤 활동에 가장 좋은 시간에 대한 일상적인 말의 질문에 직접 답합니다." },
        { label: "근거 있는 답", text: "답은 추측이 아니라, 앱의 나머지와 같은 실시간 기상 모델 데이터에 기반합니다." },
        { label: "추천", text: "현재 예보에서 도출한, 하루를 위한 실용적 제안: 언제 나갈지, 무엇을 가져갈지." },
      ],
    },
  },
  ar: {
    "air-quality": {
      lead: "يحوّل عرض جودة الهواء قراءات الملوثات الخام إلى مؤشر واحد موجَّه نحو الصحة، لتقرر بنظرة واحدة إن كنت ستُهوّي المكان أو تخرج للجري أو تُبقي الأفراد الحساسين في الداخل. يبدأ بالمؤشر العام ثم بالملوث الذي يحدده. ثلاثة أمور يجدر التحقق منها:",
      groups: [
        { label: "المؤشر العام", text: "يصنّف المؤشر الأوروبي لجودة الهواء نوعيةَ الهواء من جيدة إلى سيئة للغاية، جامعًا الملوثات الرئيسية في رقم واحد قابل للاستخدام." },
        { label: "الملوث المهيمن", text: "الملوث الذي يرفع المؤشر أكثر من غيره — غالبًا الجسيمات الدقيقة PM2.5 أو الأوزون أو ثاني أكسيد النيتروجين — لتعرف ما تتنفسه فعلًا." },
        { label: "اتجاه 24 ساعة", text: "كيف تغيّر الهواء خلال اليوم الماضي، لتميّز التحسن من التدهور." },
      ],
    },
    pollen: {
      lead: "تعرض توقعات حبوب اللقاح كمية اللقاح المنبعث من أبرز النباتات المسببة للحساسية في الهواء، ليخطط المصابون بحمى القش يومهم وفق التركيزات بدل أن تفاجئهم. تغطي أوروبا عبر نموذج جودة الهواء CAMS. ثلاثة أمور يجدر التحقق منها:",
      groups: [
        { label: "أي لقاح مرتفع", text: "يُرصد لقاح الأعشاب والبتولا والأَلْنَس والشيح والأمبروسيا والزيتون كل على حدة، فترى تحديدًا أي مسبب للحساسية وراء أعراضك اليوم." },
        { label: "مستوى الخطر اليوم", text: "يُصنَّف كل نوع من اللقاح من منخفض إلى مرتفع جدًا، فتتحول الأعداد الخام إلى خطر تحسسي قابل للتصرف بناءً عليه." },
        { label: "الأيام المقبلة", text: "تُظهر التوقعات متعددة الأيام ما إذا كانت التركيزات ترتفع أو تنحسر، وهو مفيد لتوقيت الدواء والغسيل والخطط في الخارج." },
      ],
    },
    aviation: {
      lead: "يكثّف عرض طقس الطيران التوقعات لمطار أو أي إحداثيات إلى الإشارات التي يراجعها الطيار قبل الرحلة: فئة الطيران، وما يحددها، والرياح التي ستهبط فيها فعليًا. تُحسب كل قيمة مباشرةً من أحدث تشغيل للنموذج عبر Open-Meteo وتُجمَّع في ثلاثة محاور:",
      groups: [
        { label: "فئة الطيران", text: "VFR أو MVFR أو IFR أو LIFR بناءً على قاعدة السحب المقدّرة ومدى الرؤية؛ تعرض اللوحة دائمًا الأكثر تقييدًا من الاثنين." },
        { label: "قاعدة السحب ومدى الرؤية", text: "ارتفاع قاعدة السحب والرؤية الأفقية، وهما الكميتان اللتان تقرران ما إذا كانت الرحلة تظل بصرية أم تتحول إلى الأجهزة." },
        { label: "الرياح والضغط", text: "رياح السطح والهبّات مع سياق الرياح الجانبية للمدرج، بالإضافة إلى ضغط QNH لضبط مقياس الارتفاع." },
      ],
    },
    climate: {
      lead: "يقدّم عرض المناخ المتوسطات طويلة الأمد لمكان ما: كيف يبدو شهر نموذجي، لا الأيام القليلة القادمة فحسب. إنه الخلفية التي تدل على ما إذا كان اليوم دافئًا أو رطبًا أو هادئًا بشكل غير معتاد، ويستند إلى عقود من بيانات إعادة التحليل. ثلاثة محاور:",
      groups: [
        { label: "المعدلات المناخية للحرارة", text: "متوسط درجة الحرارة لكل شهر على مدار السنة، لتدرك الشكل الموسمي لمكان ما بنظرة واحدة." },
        { label: "المطر والأشهر الرطبة", text: "الهطول النموذجي لكل شهر، بحيث يبرز القسم الرطب والقسم الجاف من السنة — أساسي لتخطيط الرحلات والأعمال في الهواء الطلق." },
        { label: "السجلات القياسية وعدد الأيام", text: "أدفأ يوم في فترة الأساس وأبرده وأكثره مطرًا، إضافةً إلى عدد الأيام الحارة وأيام الصقيع والليالي المدارية في سنة نموذجية." },
      ],
    },
    history: {
      lead: "يستعيد عرض السجل طقس الأسابيع الأخيرة لمكان ما: القيم اليومية العظمى والصغرى والهطول التي حدثت فعلًا، مع إبراز أدفأ الأيام وأبردها وأكثرها مطرًا. إنه السياق الذي يخبرك ما إذا كانت الفترة الماضية غير معتادة وعلى ماذا تبني التوقعات. ثلاثة محاور:",
      groups: [
        { label: "العظمى والصغرى", text: "السلسلة الأخيرة لدرجات الحرارة اليومية العظمى والصغرى لموقعك الدقيق — الأسابيع الأخيرة بنظرة واحدة." },
        { label: "الهطول", text: "كمية المطر التي سقطت فعلًا في الفترة، لتقدير ما إذا كانت مرحلة رطبة أم جافة." },
        { label: "الأيام البارزة", text: "أدفأ أيام الفترة وأبردها وأكثرها مطرًا مُبرَزة مباشرةً، دون التنقيب في رسم بياني." },
      ],
    },
    hourly: {
      lead: "يفكّك العرض بالساعة الساعات الـ48 القادمة ساعةً بساعة: الدقة التي تحتاجها لإدراج تنقّل أو جري أو عمل في الهواء الطلق بين المطر والرياح. يفتح شريط مضغوط لنظرة سريعة؛ ثم يتبعه جدول كامل قابل للتصدير بكل الحقول. ثلاثة محاور:",
      groups: [
        { label: "الحرارة بالساعة", text: "درجة الحرارة الفعلية والمحسوسة لكل ساعة من الساعات الـ48 القادمة، لترى بدقة متى يدفأ الجو أو يبرد." },
        { label: "توقيت المطر", text: "احتمال المطر وكميته ساعةً بساعة — الفرق بين أن تُفاجأ وأن تنتظر عشر دقائق." },
        { label: "الرياح والتصدير", text: "سرعة الرياح والهبّات لكل ساعة، مع الضغط الجوي والرطوبة والغيوم والرؤية ومؤشر الأشعة فوق البنفسجية في الجدول الكامل — قابل للتصدير بصيغة CSV أو JSON أو XML أو PDF لتحليلاتك الخاصة." },
      ],
    },
    longrange: {
      lead: "يمدّ العرض بعيد المدى الأفق إلى 35 يومًا لمكانك باستخدام مجموعة (ensemble) — تشغيلات عديدة للنموذج في آنٍ واحد — والأهم، يُظهر مدى ثقته. مخروط ثقة يتّسع يوضّح أن الأفق البعيد إشارة لا وعد، لتخطّط دون الاعتماد المفرط على الأسابيع الأخيرة. ثلاثة محاور:",
      groups: [
        { label: "اتجاه 35 يومًا", text: "اتجاه حرارة المجموعة حتى 35 يومًا، لإدراك شكل الأسابيع القادمة بدلًا من منحنى حتمي واحد." },
        { label: "توقعات الهطول", text: "ميل الرطب/الجاف على مدى الفترة، لملاحظة مراحل ممطرة أو مستقرة ممتدة مبكرًا." },
        { label: "الثقة", text: "مخروط يتّسع مع الأفق ويُظهر بصدق أين تكون التوقعات متينة وأين تكون مجرد اتجاه." },
      ],
    },
    map: {
      lead: "تضع خريطة الطقس رادار الهطول المتحرك بالإضافة إلى طبقات الرياح والحرارة والسحب فوق خريطة أساس عالمية تفاعلية يمكنك تحريكها وتكبيرها. نمط خريطة الأساس وطبقة الطقس مستقلان، وكل عرض رابط قابل للمشاركة — أرسل لأحدهم الخريطة نفسها التي تنظر إليها. ثلاثة محاور:",
      groups: [
        { label: "الطبقات", text: "رادار هطول متحرك بالإضافة إلى طبقات الرياح والحرارة والسحب يمكنك تشغيلها فوق أي منطقة لرؤية النمط، لا نقطة واحدة فقط." },
        { label: "المدن", text: "علامات مدن بأحوال آنية، فتؤدي الخريطة أيضًا دور نظرة سريعة على عدة مدن." },
        { label: "عروض قابلة للمشاركة", text: "النمط والطبقة والمدن المُبرَزة مُرمّزة في الرابط، فيمكن حفظ أي حالة للخريطة أو مشاركتها." },
      ],
    },
    outlook: {
      lead: "يقدّم عرض خريطة التوقعات طقس بلد كامل على خريطة تفاعلية واحدة: بدِّل بين الحرارة والهطول والغيوم والرياح، وتنقّل بين اليوم وغدًا وبعد غد، واقرأ أسفلها توقعًا لثلاثة أيام للبلد. لكل بلد ويوم رابط قابل للمشاركة خاص به. ثلاثة محاور:",
      groups: [
        { label: "خريطة البلد والطبقات", text: "البلد كله كخريطة واحدة، مع طبقات للحرارة والمطر والغيوم والرياح يمكنك التبديل بينها لرؤية النمط بنظرة واحدة." },
        { label: "توقّع لثلاثة أيام", text: "القيم العظمى والصغرى والأحوال واحتمال المطر لليوم وغدٍ وبعد غد — تتغيّر الخريطة والبطاقات معًا عند تغيير اليوم." },
        { label: "روابط قابلة للمشاركة", text: "لكل بلد ويوم رابط خاص (مثل /weather-map-forecast/<البلد>/tomorrow)، فيمكن حفظ خريطة محددة أو إرسالها." },
      ],
    },
    severe: {
      lead: "يجمع عرض الطقس القاسي التحذيرات الرسمية من هيئات الأرصاد الوطنية وقراءةً للمخاطر قائمة على النماذج لمكانك، بحيث تُخبرك نظرة واحدة إن كانت الساعات القادمة تتطلب انتباهًا. يبدأ بالتحذيرات النشطة، ثم المخاطر الأساسية للعواصف الرعدية والرياح والحر. ثلاثة محاور:",
      groups: [
        { label: "التحذيرات الرسمية", text: "تحذيرات نشطة من الهيئات الوطنية (DWD وNWS وJMA وMeteoAlarm في أنحاء أوروبا)، مع شدّتها والنافذة الزمنية التي تغطّيها." },
        { label: "مخاطر العواصف والرياح", text: "قراءة قائمة على النماذج لطاقة العواصف الرعدية واحتمال الرياح المؤذية، لترى المخاطرة تنمو قبل إصدار تحذير." },
        { label: "الحر وغيره", text: "الإجهاد الحراري وإشارات خطر أخرى تكمّل التحذيرات الرسمية لصورة أكمل." },
      ],
    },
    travel: {
      lead: "يجيب عرض السفر عن سؤال مختلف عن التوقعات المعتادة: ليس كيف الطقس هنا، بل أين هو جيد الآن. يرتّب المدن والشواطئ ومنتجعات التزلج حسب الأحوال الآنية ويتيح لك مقارنة المرشحين، فتأتي الوجهة إليك. ثلاثة محاور:",
      groups: [
        { label: "الأفضل الآن", text: "اختيارات سريعة آنية لـ«أفضل طقس اليوم» بين المدن والشواطئ ومنتجعات التزلج، لتظهر وجهة مشمسة على الفور." },
        { label: "قارن", text: "ضع الوجهات المرشحة جنبًا إلى جنب وفق المعايير المهمة لرحلة — الدفء والشمس والمطر." },
        { label: "قريب واستكشاف", text: "اكتشف أماكن قرب نقطة اهتمام، مرتّبة حسب مدى لطف الطقس للبقاء في الخارج." },
      ],
    },
    copilot: {
      lead: "يتيح لك مساعد الطقس السؤال عن التوقعات بلغة يومية — «هل أحتاج مظلة بعد ظهر اليوم؟»، «أي يوم هذا الأسبوع أفضل لطلاء السياج؟» — ويجيب من بيانات النموذج الآنية بدلًا من دفعك لقراءة رسم بياني. إلى جانب الإجابات، يقدّم توصيات عملية ليومك. ثلاثة محاور:",
      groups: [
        { label: "اسأل أي شيء", text: "أسئلة بلغة يومية عن الحرارة أو المطر أو الرياح أو أفضل وقت لنشاط، بإجابة مباشرة." },
        { label: "إجابات مؤسَّسة", text: "تستند الإجابات إلى بيانات نماذج الطقس الآنية ذاتها التي يقوم عليها بقية التطبيق، لا إلى تخمينات." },
        { label: "توصيات", text: "اقتراحات عملية لليوم — متى تخرج، وماذا تأخذ — مستخلَصة من التوقعات الحالية." },
      ],
    },
  },
  fa: {
    "air-quality": {
      lead: "نمای کیفیت هوا اندازه‌های خام آلاینده‌ها را به یک شاخص واحد سلامت‌محور تبدیل می‌کند تا با یک نگاه تصمیم بگیرید هوا دهید، به دویدن بروید یا افراد حساس را داخل نگه دارید. نخست شاخص کلی و سپس آلاینده‌ای که آن را تعیین می‌کند. سه نکته برای بررسی:",
      groups: [
        { label: "شاخص کلی", text: "شاخص کیفیت هوای اروپا هوا را از خوب تا بسیار ناسالم رده‌بندی می‌کند و آلاینده‌های اصلی را در یک عدد کاربردی گرد می‌آورد." },
        { label: "آلایندهٔ غالب", text: "آلاینده‌ای که شاخص را بیش از همه بالا می‌برد — معمولاً PM2.5، ازن یا دی‌اکسید نیتروژن — تا بدانید در واقع چه چیزی تنفس می‌کنید." },
        { label: "روند 24 ساعته", text: "هوا در شبانه‌روز گذشته چگونه تغییر کرده تا بهبود را از بدترشدن تشخیص دهید." },
      ],
    },
    pollen: {
      lead: "پیش‌بینی گرده نشان می‌دهد چه مقدار گرده از گیاهان حساسیت‌زای اصلی در هواست تا مبتلایان به تب یونجه روزشان را بر پایهٔ غلظت برنامه‌ریزی کنند و غافلگیر نشوند. با مدل کیفیت هوای CAMS اروپا را پوشش می‌دهد. سه نکته برای بررسی:",
      groups: [
        { label: "کدام گرده بالاست", text: "گردهٔ گندمیان، توس، توسکا، درمنه، آمبروزیا و زیتون جداگانه پایش می‌شود، پس دقیقاً می‌بینید امروز کدام آلرژن علائم شما را برانگیخته است." },
        { label: "سطح خطر امروز", text: "هر نوع گرده از کم تا بسیار زیاد رده‌بندی می‌شود و شمارش خام به خطری تبدیل می‌شود که می‌توان بر پایه‌اش تصمیم گرفت." },
        { label: "روزهای پیش رو", text: "چشم‌انداز چندروزه نشان می‌دهد غلظت رو به افزایش است یا کاهش — مناسب برای زمان‌بندی دارو، شست‌وشو و برنامه‌های بیرون." },
      ],
    },
    aviation: {
      lead: "نمای هواشناسی هوانوردی پیش‌بینی یک فرودگاه یا هر مختصاتی را به سیگنال‌هایی فشرده می‌کند که خلبان پیش از پرواز مرور می‌کند: رده پرواز، آنچه آن را تعیین می‌کند، و بادی که واقعاً در آن فرود می‌آیید. هر مقدار به‌صورت زنده از آخرین اجرای مدل از طریق Open-Meteo محاسبه و در سه محور دسته‌بندی می‌شود:",
      groups: [
        { label: "رده پرواز", text: "VFR، MVFR، IFR یا LIFR بر پایه کف ابر برآوردی و دید؛ تابلو همیشه محدودکننده‌تر از این دو را نشان می‌دهد." },
        { label: "کف ابر و دید", text: "ارتفاع کف ابر و دید افقی، دو کمیتی که تعیین می‌کنند پرواز دیداری می‌ماند یا به پرواز با ابزار تبدیل می‌شود." },
        { label: "باد و فشار", text: "باد سطحی و تندبادها با زمینه باد جانبی برای باند، و نیز فشار QNH برای تنظیم ارتفاع‌سنج." },
      ],
    },
    climate: {
      lead: "نمای اقلیم میانگین‌های بلندمدت یک مکان را نشان می‌دهد: یک ماه معمولی چگونه است، نه فقط چند روز آینده. این زمینه‌ای است که نشان می‌دهد آیا امروز به‌طور غیرعادی گرم، مرطوب یا آرام است، و بر دهه‌ها داده بازتحلیل استوار است. سه محور:",
      groups: [
        { label: "نُرمال‌های دما", text: "میانگین دمای هر ماه در طول سال، تا شکل فصلی یک مکان را با یک نگاه دریابید." },
        { label: "باران و ماه‌های مرطوب", text: "بارش معمول هر ماه، تا بخش مرطوب و بخش خشک سال از هم جدا شوند — کلیدی برای برنامه‌ریزی سفر و کار در فضای باز." },
        { label: "رکوردها و شمار روزها", text: "گرم‌ترین، سردترین و بارانی‌ترین روزِ دورهٔ مبنا، به‌همراه اینکه یک سال معمول چند روز گرم، روز یخبندان و شب حاره‌ای دارد." },
      ],
    },
    history: {
      lead: "نمای تاریخچه به آب‌وهوای چند هفته اخیر یک مکان می‌نگرد: بیشینه‌ها، کمینه‌ها و بارش‌های روزانه‌ای که واقعاً رخ داده‌اند، با برجسته‌کردن گرم‌ترین، سردترین و پرباران‌ترین روزها. این زمینه‌ای است که می‌گوید آیا دوره گذشته غیرعادی بوده و پیش‌بینی بر چه استوار است. سه محور:",
      groups: [
        { label: "بیشینه‌ها و کمینه‌ها", text: "سری اخیر دماهای بیشینه و کمینه روزانه برای مکان دقیق شما — چند هفته اخیر با یک نگاه." },
        { label: "بارش", text: "در این دوره واقعاً چقدر باران باریده، تا داوری کنید مرحله‌ای مرطوب بوده یا خشک." },
        { label: "روزهای شاخص", text: "گرم‌ترین، سردترین و پرباران‌ترین روزهای دوره به‌طور مستقیم برجسته می‌شوند، بدون کندوکاو در نمودار." },
      ],
    },
    hourly: {
      lead: "نمای ساعتی 48 ساعت آینده را ساعت‌به‌ساعت می‌شکافد: دقتی که برای جای‌دادن یک جابه‌جایی، دویدن یا کار در فضای باز میان باران و باد نیاز دارید. نواری فشرده برای نگاهی سریع باز می‌شود؛ سپس جدولی کامل و قابل‌خروجی با همه فیلدها می‌آید. سه محور:",
      groups: [
        { label: "دمای ساعتی", text: "دمای واقعی و محسوس برای هر یک از 48 ساعت آینده، تا دقیقاً ببینید کِی گرم یا خنک می‌شود." },
        { label: "زمان‌بندی باران", text: "احتمال و مقدار باران ساعت‌به‌ساعت — تفاوت میان غافلگیر شدن و ده دقیقه صبر کردن." },
        { label: "باد و خروجی", text: "سرعت باد و تندبادها برای هر ساعت، به‌همراه فشار هوا، رطوبت، ابر، دید افقی و شاخص فرابنفش در جدول کامل — با قابلیت خروجی گرفتن به‌صورت CSV، JSON، XML یا PDF برای تحلیل‌های خودتان." },
      ],
    },
    longrange: {
      lead: "نمای بلندمدت چشم‌انداز را با یک گروه (ensemble) — اجراهای متعدد مدل هم‌زمان — برای مکان شما تا 35 روز می‌کشد و از همه مهم‌تر، میزان قطعیتش را نشان می‌دهد. مخروط اطمینانِ گشادشونده روشن می‌کند که افق دور یک سیگنال است نه یک وعده، تا بدون تکیه بیش از حد بر هفته‌های آخر برنامه‌ریزی کنید. سه محور:",
      groups: [
        { label: "روند 35 روزه", text: "روند دمای گروه تا 35 روز، تا شکل هفته‌های پیش‌رو را به‌جای یک منحنی قطعی واحد دریابید." },
        { label: "چشم‌انداز بارش", text: "گرایش مرطوب/خشک در سراسر دوره، تا مراحل بارانی یا پایدارِ کشیده را زود تشخیص دهید." },
        { label: "اطمینان", text: "مخروطی که با افق گشاد می‌شود و صادقانه نشان می‌دهد کجا چشم‌انداز استوار است و کجا تنها یک روند است." },
      ],
    },
    map: {
      lead: "نقشه هوا رادار بارش متحرک و نیز لایه‌های باد، دما و ابر را روی یک نقشه پایه جهانی و تعاملی می‌گذارد که می‌توانید آن را جابه‌جا و بزرگ‌نمایی کنید. سبک نقشه پایه و لایه هوا مستقل‌اند و هر نما پیوندی قابل‌اشتراک است — همان نقشه‌ای را که می‌بینید عیناً برای کسی بفرستید. سه محور:",
      groups: [
        { label: "لایه‌ها", text: "رادار بارش متحرک و نیز لایه‌های باد، دما و ابر که می‌توانید روی هر منطقه‌ای روشن کنید تا الگو را ببینید، نه فقط یک نقطه." },
        { label: "شهرها", text: "نشانگرهای شهر با شرایط زنده، تا نقشه نقش نگاهی سریع به چند شهر را هم ایفا کند." },
        { label: "نماهای قابل‌اشتراک", text: "سبک، لایه و شهرهای برجسته‌شده در نشانی رمزگذاری می‌شوند، تا هر وضعیت نقشه ذخیره یا به اشتراک گذاشته شود." },
      ],
    },
    outlook: {
      lead: "نمای نقشه پیش‌بینی، هوای یک کشور کامل را روی یک نقشه تعاملی نشان می‌دهد: میان دما، بارش، ابر و باد جابه‌جا شوید، امروز، فردا و پس‌فردا را ورق بزنید و در پایین، پیش‌بینی سه‌روزه کشور را بخوانید. هر کشور و روز نشانی قابل‌اشتراک خود را دارد. سه محور:",
      groups: [
        { label: "نقشه کشور و لایه‌ها", text: "کل کشور به‌صورت یک نقشه، با لایه‌های دما، باران، ابر و باد که می‌توانید میان آن‌ها جابه‌جا شوید تا الگو را با یک نگاه ببینید." },
        { label: "پیش‌بینی سه‌روزه", text: "بیشینه‌ها، کمینه‌ها، شرایط و احتمال باران برای امروز، فردا و پس‌فردا — با تغییر روز، نقشه و کارت‌ها با هم تغییر می‌کنند." },
        { label: "پیوندهای قابل‌اشتراک", text: "هر کشور و روز نشانی خاص خود را دارد (مثلاً /weather-map-forecast/<کشور>/tomorrow)، تا یک نقشه مشخص ذخیره یا فرستاده شود." },
      ],
    },
    severe: {
      lead: "نمای هوای مخاطره‌آمیز هشدارهای رسمی سازمان‌های هواشناسی ملی و یک خوانش خطرِ مبتنی بر مدل را برای مکان شما گرد می‌آورد، تا یک نگاه بگوید آیا ساعت‌های پیش‌رو نیاز به توجه دارند. با هشدارهای فعال آغاز می‌شود، سپس خطر پایه‌ایِ رعدوبرق، باد و گرما. سه محور:",
      groups: [
        { label: "هشدارهای رسمی", text: "هشدارهای فعال از سازمان‌های ملی (DWD، NWS، JMA و MeteoAlarm در سراسر اروپا)، همراه با شدت و بازه زمانی‌ای که پوشش می‌دهند." },
        { label: "خطر رعدوبرق و باد", text: "خوانشی مبتنی بر مدل از انرژی رعدوبرق و توان باد آسیب‌زا، تا خطر را پیش از صدور هشدار در حال رشد ببینید." },
        { label: "گرما و بیشتر", text: "تنش گرمایی و دیگر نشانه‌های خطر که هشدارهای رسمی را برای تصویری کامل‌تر تکمیل می‌کنند." },
      ],
    },
    travel: {
      lead: "نمای سفر به پرسشی متفاوت از یک پیش‌بینی معمول پاسخ می‌دهد: نه اینکه هوا اینجا چگونه است، بلکه کجا همین حالا خوب است. شهرها، سواحل و پیست‌های اسکی را بر پایه شرایط زنده رتبه‌بندی می‌کند و امکان مقایسه نامزدها را می‌دهد، تا مقصد نزد شما بیاید. سه محور:",
      groups: [
        { label: "بهترین همین حالا", text: "گزینش‌های سریعِ زنده «بهترین هوای امروز» میان شهرها، سواحل و پیست‌های اسکی، تا مقصدی آفتابی بی‌درنگ پدیدار شود." },
        { label: "مقایسه", text: "مقصدهای نامزد را بر پایه معیارهای مهم برای یک سفر — گرما، آفتاب و باران — کنار هم بگذارید." },
        { label: "نزدیکی و کاوش", text: "مکان‌های نزدیک یک نقطه موردعلاقه را بیابید، رتبه‌بندی‌شده بر پایه اینکه هوا برای بودن در بیرون چقدر دلپذیر است." },
      ],
    },
    copilot: {
      lead: "دستیار هوا به شما امکان می‌دهد درباره پیش‌بینی به زبان روزمره بپرسید — «امروز بعدازظهر به چتر نیاز دارم؟»، «این هفته کدام روز برای رنگ‌زدن حصار بهترین است؟» — و به‌جای واداشتن شما به خواندن نمودار، از داده‌های مدلِ زنده پاسخ می‌دهد. در کنار پاسخ‌ها، توصیه‌های عملی برای روز شما ارائه می‌دهد. سه محور:",
      groups: [
        { label: "هرچه می‌خواهید بپرسید", text: "پرسش‌ها به زبان روزمره درباره دما، باران، باد یا بهترین زمان برای یک فعالیت، با پاسخ مستقیم." },
        { label: "پاسخ‌های مستند", text: "پاسخ‌ها بر همان داده‌های مدل‌های هواشناسیِ زنده که بقیه برنامه از آن بهره می‌برد استوارند، نه بر حدس." },
        { label: "توصیه‌ها", text: "پیشنهادهای عملی برای روز — کِی بیرون بروید، چه ببرید — برگرفته از پیش‌بینی کنونی." },
      ],
    },
  },
};

export const VIEW_FAQ_L10N: Record<string, Record<string, ViewFaqItem[]>> = {
  fr: {
    "air-quality": [
      { q: "Que signifie l'indice européen de qualité de l'air\u00a0?", a: "Il combine les principaux polluants en une seule échelle allant de bon à extrêmement mauvais, afin de traduire plusieurs concentrations en un seul niveau sanitaire lisible." },
      { q: "Quels polluants pèsent le plus sur la qualité de l'air\u00a0?", a: "Les particules fines (PM2,5), l'ozone de basse altitude et le dioxyde d'azote sont généralement les principaux facteurs. La vue affiche chacun d'eux et met en évidence le polluant dominant qui fixe l'indice global." },
      { q: "D'où proviennent les données de qualité de l'air\u00a0?", a: "Elles sont issues du modèle européen de qualité de l'air CAMS via Open-Meteo, qui fournit des estimations globales et cohérentes plutôt que de dépendre d'une unique station de mesure proche." },
    ],
    pollen: [
      { q: "Quels types de pollen la prévision couvre-t-elle\u00a0?", a: "Elle suit les principaux pollens allergisants — graminées, bouleau, aulne, armoise, ambroisie et olivier — chacun avec sa concentration et son niveau de risque, car les réactions varient d'une personne et d'une plante à l'autre." },
      { q: "Comment le niveau de risque pollinique est-il déterminé\u00a0?", a: "Les concentrations de grains issues du modèle européen CAMS sont classées en faible, modéré, élevé et très élevé, pour obtenir un risque exploitable plutôt qu'un chiffre brut difficile à interpréter." },
      { q: "Où la prévision pollinique est-elle disponible\u00a0?", a: "Les données proviennent de l'ensemble européen CAMS\u00a0: la couverture est donc la meilleure en Europe\u00a0; en dehors de ce domaine, la prévision n'est pas affichée plutôt que devinée." },
    ],
    aviation: [
      { q: "Que signifient les catégories de vol VFR, MVFR, IFR et LIFR\u00a0?", a: "Elles classent les conditions de vol d'après le plafond nuageux estimé et la visibilité\u00a0: VFR est dégagé, MVFR marginal, IFR exige les instruments et LIFR est le plus restrictif. Le tableau affiche toujours la plus contraignante des deux." },
      { q: "Comment le plafond et la visibilité sont-ils estimés\u00a0?", a: "Ils proviennent des sorties de modèles météo numériques via Open-Meteo — hauteur de la base des nuages et visibilité horizontale pour votre position exacte. Ce sont des estimations de modèle destinées à la planification, pas un METAR observé à l'aérodrome." },
      { q: "Cela remplace-t-il un briefing météo aéronautique officiel\u00a0?", a: "Non. C'est une aide à la planification calculée à partir de modèles de prévision. Obtenez toujours le briefing officiel METAR, TAF et NOTAM auprès de votre autorité aéronautique avant le vol." },
      { q: "D'où proviennent les données et à quelle fréquence sont-elles mises à jour\u00a0?", a: "Elles sont calculées à partir de données de modèles météo numériques via Open-Meteo et se mettent à jour automatiquement, reflétant le dernier cycle de modèle disponible pour le lieu choisi." },
    ],
    climate: [
      { q: "Que sont les normales climatiques\u00a0?", a: "Les normales climatiques sont des moyennes de longue durée — généralement sur une trentaine d'années — de la température, des précipitations et d'autres variables pour un lieu. Elles décrivent les conditions habituelles de chaque mois, par opposition à une prévision précise." },
      { q: "En quoi est-ce différent de la prévision\u00a0?", a: "La prévision annonce le temps réel des prochains jours\u00a0; la vue climat montre les conditions typiques et moyennées de chaque mois. Utilisez la vue climat pour planifier des mois à l'avance et la prévision pour les jours à venir." },
      { q: "D'où proviennent les données climatiques\u00a0?", a: "Elles sont dérivées des données de réanalyse (ERA5) via Open-Meteo, qui combinent des décennies d'observations et de sorties de modèles en un enregistrement de longue durée cohérent pour n'importe quelle coordonnée." },
    ],
    history: [
      { q: "Jusqu'où remonte l'historique météo\u00a0?", a: "Cette vue se concentre sur les dernières semaines de météo quotidienne pour votre lieu, en mettant en avant les journées les plus chaudes, les plus froides et les plus humides de cette période, afin de voir comment la période récente s'est déroulée." },
      { q: "S'agit-il de données mesurées ou modélisées\u00a0?", a: "Les valeurs proviennent de la réanalyse — un mélange d'observations et d'un modèle météo qui produit un enregistrement cohérent pour n'importe quelle coordonnée, même là où aucune station n'existait. C'est la meilleure estimation disponible de ce qui s'est réellement passé." },
      { q: "D'où proviennent les données\u00a0?", a: "Les valeurs historiques sont fournies via l'archive de réanalyse d'Open-Meteo pour votre position exacte." },
    ],
    hourly: [
      { q: "Combien d'heures la prévision horaire couvre-t-elle\u00a0?", a: "Elle couvre les 48 prochaines heures par pas d'une heure, avec la température, le ressenti, la probabilité et la quantité de pluie, le vent, les rafales, la pression, l'humidité, les nuages, la visibilité et l'indice UV pour chaque heure." },
      { q: "Puis-je exporter les données horaires\u00a0?", a: "Oui. Le tableau horaire complet s'exporte en CSV, JSON, XML ou PDF, pour ouvrir les valeurs dans un tableur, les intégrer à vos propres analyses ou les imprimer." },
      { q: "À quelle fréquence est-ce mis à jour\u00a0?", a: "La vue se met à jour automatiquement à partir du dernier cycle de modèle météo numérique via Open-Meteo pour votre position exacte." },
    ],
    longrange: [
      { q: "Quelle est la fiabilité d'une prévision à 35 jours\u00a0?", a: "Les premiers jours sont les plus fiables\u00a0; la précision diminue avec l'échéance. C'est pourquoi la vue montre un ensemble avec un cône de confiance qui s'élargit vers le 35e jour — traitez l'échéance lointaine comme une tendance, pas comme une prévision précise." },
      { q: "Que signifie le cône de confiance\u00a0?", a: "Il visualise l'incertitude de la prévision\u00a0: une bande étroite signifie que les membres de l'ensemble s'accordent largement, une bande large qu'ils divergent. La bande s'élargit naturellement à mesure que l'échéance s'éloigne." },
      { q: "D'où proviennent les données\u00a0?", a: "La tendance d'ensemble est calculée à partir de données de modèles météo numériques via Open-Meteo et se met à jour automatiquement pour votre position exacte." },
    ],
    map: [
      { q: "Quelles couches la carte météo peut-elle afficher\u00a0?", a: "Elle superpose un radar de précipitations animé ainsi que des couches de vent, de température et de nuages sur un fond de carte mondial interactif, avec des repères de villes pour les conditions en direct. Le style de fond et la couche météo sont des axes indépendants que vous pouvez combiner librement." },
      { q: "Puis-je partager une vue précise de la carte\u00a0?", a: "Oui. Le style, la couche et les villes mises en évidence sont enregistrés dans l'URL, de sorte que vous pouvez mettre en favori ou envoyer un lien qui rouvre exactement la même carte." },
      { q: "D'où proviennent les données de la carte\u00a0?", a: "Les couches météo et les conditions des villes sont calculées à partir de données de modèles météo numériques via Open-Meteo\u00a0; le fond de carte est une carte vectorielle standard." },
    ],
    outlook: [
      { q: "Qu'affiche cette vue\u00a0?", a: "Elle affiche une carte météo à l'échelle d'un pays que vous pouvez basculer entre température, précipitations, nuages et vent, ainsi qu'une prévision à trois jours — aujourd'hui, demain et après-demain — avec, pour chaque jour, les maximales, minimales, conditions et probabilité de pluie pour tout le pays." },
      { q: "Puis-je créer un lien vers un pays et un jour précis\u00a0?", a: "Oui. La carte utilise des URL partageables comme /weather-map-forecast/<pays> et /weather-map-forecast/<pays>/tomorrow, de sorte que toute vue pays-et-jour peut être mise en favori ou partagée." },
      { q: "Jusqu'où va la prévision\u00a0?", a: "La carte et les tuiles couvrent les trois prochains jours — aujourd'hui, demain et après-demain. Pour un horizon plus long, utilisez la prévision à long terme, et pour un radar de pluie en direct, la carte météo." },
    ],
    severe: [
      { q: "D'où proviennent les avertissements météo officiels\u00a0?", a: "Les alertes proviennent des services nationaux — DWD (Allemagne), NWS (États-Unis), JMA (Japon) et MeteoAlarm à travers l'Europe — avec des signaux dérivés ailleurs. Chaque alerte indique sa gravité et la fenêtre temporelle qu'elle couvre." },
      { q: "S'agit-il d'un service d'avertissement officiel\u00a0?", a: "Il agrège et affiche les avertissements officiels aux côtés d'une lecture du risque fondée sur les modèles, par commodité, mais pour les décisions vitales, suivez toujours les consignes de votre service météo national et des autorités locales." },
      { q: "À quelle fréquence est-ce mis à jour\u00a0?", a: "La vue se met à jour automatiquement pour votre lieu, en récupérant les dernières alertes et en recalculant le risque fondé sur les modèles à partir du cycle de modèle le plus récent." },
    ],
    travel: [
      { q: "Comment la vue voyage détermine-t-elle où le temps est le meilleur\u00a0?", a: "Elle classe villes, plages et stations de ski selon les conditions en direct — chaleur, ensoleillement, pluie et vent — à l'aide des mêmes modèles météo numériques que la prévision, si bien que le classement reflète la situation actuelle et non des moyennes." },
      { q: "Puis-je comparer des destinations\u00a0?", a: "Oui. Vous pouvez placer des destinations candidates côte à côte sur les critères qui comptent pour un voyage et voir des lieux proches classés selon leur agrément actuel." },
      { q: "D'où proviennent les données\u00a0?", a: "Toutes les conditions et tous les classements sont calculés à partir de données de modèles météo numériques via Open-Meteo et se mettent à jour automatiquement." },
    ],
    copilot: [
      { q: "Que puis-je demander au copilote météo\u00a0?", a: "Posez toute question sur la prévision en langage courant — s'il vous faut un parapluie, le meilleur jour pour une tâche en extérieur, quand le vent faiblit — et il répond directement à partir de données de modèle en direct pour votre lieu." },
      { q: "Les réponses reposent-elles sur de vraies données de prévision\u00a0?", a: "Oui. Le copilote s'appuie sur les mêmes données de modèles météo numériques (via Open-Meteo) que le reste de l'application, de sorte que les réponses reflètent la prévision actuelle réelle et non des suppositions génériques." },
      { q: "Donne-t-il aussi des recommandations\u00a0?", a: "À côté des réponses directes, il propose des recommandations pratiques pour votre journée — comme le meilleur créneau pour sortir — déduites de la prévision actuelle." },
    ],
  },
  es: {
    "air-quality": [
      { q: "¿Qué significa el Índice Europeo de Calidad del Aire?", a: "Combina los principales contaminantes en una única escala que va de buena a extremadamente mala, para traducir varias concentraciones en un solo nivel sanitario legible." },
      { q: "¿Qué contaminantes afectan más a la calidad del aire?", a: "Las partículas finas (PM2,5), el ozono troposférico y el dióxido de nitrógeno suelen ser los principales factores. La vista muestra cada uno y destaca el contaminante dominante que fija el índice global." },
      { q: "¿De dónde proceden los datos de calidad del aire?", a: "Del modelo europeo de calidad del aire CAMS a través de Open-Meteo, que ofrece estimaciones globales y coherentes en lugar de depender de una única estación de medición cercana." },
    ],
    pollen: [
      { q: "¿Qué tipos de polen cubre la previsión?", a: "Sigue los principales pólenes alergénicos —gramíneas, abedul, aliso, artemisa, ambrosía y olivo—, cada uno con su concentración y nivel de riesgo, porque cada persona reacciona a plantas distintas." },
      { q: "¿Cómo se calcula el nivel de riesgo del polen?", a: "Las concentraciones de granos del modelo europeo CAMS se agrupan en bajo, moderado, alto y muy alto, de modo que obtienes un nivel de riesgo útil para decidir en vez de una cifra difícil de interpretar." },
      { q: "¿Dónde está disponible la previsión de polen?", a: "Los datos proceden del conjunto europeo CAMS, así que la cobertura es más sólida en Europa; fuera de ese dominio la previsión no se muestra en lugar de estimarse." },
    ],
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
      { q: "¿Cuántas horas cubre el pronóstico por horas?", a: "Cubre las próximas 48 horas en pasos de una hora, con temperatura, sensación térmica, probabilidad y cantidad de lluvia, viento, rachas, presión, humedad, nubes, visibilidad e índice UV para cada hora." },
      { q: "¿Puedo exportar los datos por horas?", a: "Sí. La tabla horaria completa se exporta a CSV, JSON, XML o PDF, para abrir los valores en una hoja de cálculo, incorporarlos a tus propios análisis o imprimirlos." },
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
      { q: "¿Qué muestra esta vista?", a: "Muestra un mapa del tiempo a escala de país que puedes alternar entre temperatura, precipitación, nubes y viento, además de un pronóstico a tres días —hoy, mañana y pasado mañana— con las máximas, mínimas, condiciones y probabilidad de lluvia de cada día para todo el país." },
      { q: "¿Puedo enlazar a un país y un día concretos?", a: "Sí. El mapa usa URL compartibles como /weather-map-forecast/<país> y /weather-map-forecast/<país>/tomorrow, de modo que cualquier vista de país y día se puede guardar o compartir." },
      { q: "¿Hasta dónde llega el pronóstico?", a: "El mapa y las tarjetas abarcan los próximos tres días: hoy, mañana y pasado mañana. Para un horizonte más largo usa el pronóstico a largo plazo, y para radar de lluvia en directo, el mapa meteorológico." },
    ],
    severe: [
      { q: "¿De dónde proceden los avisos meteorológicos oficiales?", a: "Las alertas proceden de los servicios nacionales —DWD (Alemania), NWS (EE. UU.), JMA (Japón) y MeteoAlarm en toda Europa— con señales derivadas en otros lugares. Cada alerta indica su gravedad y el periodo que cubre." },
      { q: "¿Es este un servicio de avisos oficial?", a: "Agrega y muestra los avisos oficiales junto a una lectura del riesgo basada en modelos por comodidad, pero cuando esté en juego tu seguridad sigue siempre las indicaciones de tu servicio meteorológico nacional y de las autoridades locales." },
      { q: "¿Con qué frecuencia se actualiza?", a: "Se actualiza automáticamente para tu lugar, recuperando las últimas alertas y recalculando el riesgo basado en modelos a partir de la pasada de modelo más reciente." },
    ],
    travel: [
      { q: "¿Cómo decide la vista de viajes dónde hace mejor tiempo?", a: "Clasifica ciudades, playas y estaciones de esquí según las condiciones en directo —calor, sol, lluvia y viento— usando los mismos modelos meteorológicos numéricos que el pronóstico, de modo que la clasificación refleja la situación actual y no promedios." },
      { q: "¿Puedo comparar destinos?", a: "Sí. Puedes colocar destinos candidatos uno al lado del otro según lo que importa para un viaje y ver lugares cercanos clasificados según lo agradables que son ahora mismo." },
      { q: "¿De dónde proceden los datos?", a: "Todas las condiciones y clasificaciones se calculan a partir de datos de modelos meteorológicos numéricos vía Open-Meteo y se actualizan automáticamente." },
    ],
    copilot: [
      { q: "¿Qué puedo preguntarle al copiloto meteorológico?", a: "Pregunta lo que quieras sobre el pronóstico en lenguaje natural —si necesitas paraguas, el mejor día para una tarea al aire libre, cuándo amaina el viento— y el copiloto responde directamente a partir de datos de modelo en directo para tu lugar." },
      { q: "¿Las respuestas se basan en datos de pronóstico reales?", a: "Sí. El copiloto se apoya en los mismos datos de modelos meteorológicos numéricos (vía Open-Meteo) que el resto de la aplicación, de modo que las respuestas reflejan el pronóstico actual real y no conjeturas genéricas." },
      { q: "¿También da recomendaciones?", a: "Junto a las respuestas directas, ofrece recomendaciones prácticas para tu día —como la mejor franja para salir— derivadas del pronóstico actual." },
    ],
  },
  it: {
    "air-quality": [
      { q: "Che cosa significa l'Indice europeo di qualità dell'aria?", a: "Combina i principali inquinanti in un'unica scala da buona a estremamente scadente, per tradurre più concentrazioni in un solo livello sanitario leggibile." },
      { q: "Quali inquinanti incidono di più sulla qualità dell'aria?", a: "Il particolato fine (PM2,5), l'ozono troposferico e il biossido di azoto sono di solito i fattori principali. La vista mostra ciascuno di essi ed evidenzia l'inquinante dominante che fissa l'indice complessivo." },
      { q: "Da dove provengono i dati sulla qualità dell'aria?", a: "Dal modello europeo di qualità dell'aria CAMS tramite Open-Meteo, che fornisce stime globali e coerenti invece di dipendere da una singola centralina vicina." },
    ],
    pollen: [
      { q: "Quali tipi di polline copre la previsione?", a: "Segue i principali pollini allergenici — graminacee, betulla, ontano, artemisia, ambrosia e olivo — ciascuno con la propria concentrazione e il proprio livello di rischio, perché ogni persona reagisce a piante diverse." },
      { q: "Come si calcola il livello di rischio pollinico?", a: "Le concentrazioni di granuli del modello europeo CAMS vengono raggruppate in basso, moderato, alto e molto alto, così ottieni un rischio utilizzabile invece di un numero grezzo difficile da interpretare." },
      { q: "Dove è disponibile la previsione pollinica?", a: "I dati provengono dall'ensemble europeo CAMS, quindi la copertura è più solida in Europa; fuori da quel dominio la previsione non viene mostrata anziché essere stimata." },
    ],
    aviation: [
      { q: "Cosa significano le categorie di volo VFR, MVFR, IFR e LIFR?", a: "Classificano le condizioni di volo in base al plafond nuvoloso stimato e alla visibilità: VFR indica condizioni buone, MVFR condizioni marginali, IFR richiede la strumentazione e LIFR è il più restrittivo. Il pannello mostra sempre la più limitante delle due." },
      { q: "Come vengono stimati ceiling e visibilità?", a: "Provengono dalle uscite dei modelli meteo numerici via Open-Meteo: altezza della base delle nubi e visibilità orizzontale per la tua posizione esatta. Sono stime di modello per la pianificazione, non un METAR osservato all'aeroporto." },
      { q: "Sostituisce un briefing meteo aeronautico ufficiale?", a: "No. È un supporto alla pianificazione calcolato da modelli previsionali. Ottieni sempre il briefing ufficiale METAR, TAF e NOTAM dalla tua autorità aeronautica prima del volo." },
      { q: "Da dove provengono i dati e con quale frequenza si aggiornano?", a: "Sono calcolati da dati di modelli meteo numerici via Open-Meteo e si aggiornano automaticamente, riflettendo l'ultima corsa del modello disponibile per il luogo scelto." },
    ],
    climate: [
      { q: "Cosa sono le normali climatiche?", a: "Le normali climatiche sono medie di lungo periodo — di solito su circa 30 anni — di temperatura, precipitazioni e altre variabili di un luogo. Descrivono le condizioni abituali di ogni mese, a differenza di una previsione specifica." },
      { q: "In cosa è diverso dalle previsioni?", a: "Le previsioni annunciano il tempo reale dei prossimi giorni; la vista clima mostra le condizioni tipiche e mediate di ogni mese. Usa la vista clima per pianificare con mesi di anticipo e le previsioni per i giorni a venire." },
      { q: "Da dove provengono i dati climatici?", a: "Sono ricavati dai dati di rianalisi (ERA5) via Open-Meteo, che combinano decenni di osservazioni e uscite di modelli in un archivio di lungo periodo coerente per qualsiasi coordinata." },
    ],
    history: [
      { q: "Quanto indietro nel tempo risale lo storico meteo?", a: "Questa vista si concentra sulle ultime settimane di meteo giornaliero del tuo luogo, mettendo in evidenza le giornate più calde, più fredde e più piovose di quel periodo, così vedi come è andata la fase recente." },
      { q: "Sono dati misurati o modellati?", a: "I valori provengono dalla rianalisi: una combinazione di osservazioni e di un modello meteo che produce un archivio coerente per qualsiasi coordinata, anche dove non esisteva una stazione. È la migliore stima disponibile di ciò che è realmente accaduto." },
      { q: "Da dove provengono i dati?", a: "I valori storici sono forniti tramite l'archivio di rianalisi di Open-Meteo per la tua posizione esatta." },
    ],
    hourly: [
      { q: "Quante ore copre la previsione oraria?", a: "Copre le prossime 48 ore a passi di un'ora, con temperatura, percepita, probabilità e quantità di pioggia, vento, raffiche, pressione, umidità, nuvolosità, visibilità e indice UV per ogni ora." },
      { q: "Posso esportare i dati orari?", a: "Sì. La tabella oraria completa si esporta in CSV, JSON, XML o PDF, per aprire i valori in un foglio di calcolo, inserirli nelle tue analisi o stamparli." },
      { q: "Con quale frequenza si aggiorna?", a: "Si aggiorna automaticamente dall'ultima corsa del modello meteo numerico via Open-Meteo per la tua posizione esatta." },
    ],
    longrange: [
      { q: "Quanto è affidabile una previsione a 35 giorni?", a: "I primi giorni sono i più affidabili; la precisione diminuisce con la scadenza. Per questo la vista mostra un ensemble con un cono di confidenza che si allarga verso il 35° giorno: tratta la scadenza lontana come una tendenza, non come una previsione precisa." },
      { q: "Cosa significa il cono di confidenza?", a: "Visualizza l'incertezza della previsione: una banda stretta significa che i membri dell'ensemble concordano ampiamente, una banda larga che divergono. La banda si allarga naturalmente con l'allontanarsi della scadenza." },
      { q: "Da dove provengono i dati?", a: "La tendenza dell'ensemble è calcolata da dati di modelli meteo numerici via Open-Meteo e si aggiorna automaticamente per la tua posizione esatta." },
    ],
    map: [
      { q: "Quali livelli può mostrare la mappa meteo?", a: "Sovrappone un radar delle precipitazioni animato insieme a livelli di vento, temperatura e nuvole su una mappa di base mondiale e interattiva, con segnaposto di città per le condizioni in tempo reale. Lo stile della mappa di base e il livello meteo sono assi indipendenti che puoi combinare liberamente." },
      { q: "Posso condividere una vista specifica della mappa?", a: "Sì. Stile, livello e città evidenziate sono salvati nell'URL, così puoi salvare tra i preferiti o inviare un link che riapre esattamente la stessa mappa." },
      { q: "Da dove provengono i dati della mappa?", a: "I livelli meteo e le condizioni delle città sono calcolati da dati di modelli meteo numerici via Open-Meteo; la mappa di base è una mappa vettoriale standard." },
    ],
    outlook: [
      { q: "Cosa mostra questa vista?", a: "Mostra una mappa meteo su scala nazionale che puoi alternare tra temperatura, precipitazioni, nuvole e vento, oltre a una previsione a tre giorni — oggi, domani e dopodomani — con massime, minime, condizioni e probabilità di pioggia di ogni giorno per l'intero Paese." },
      { q: "Posso creare un link a un Paese e un giorno specifici?", a: "Sì. La mappa usa URL condivisibili come /weather-map-forecast/<paese> e /weather-map-forecast/<paese>/tomorrow, così qualsiasi combinazione di Paese e giorno può essere salvata o condivisa." },
      { q: "Fin dove arriva la previsione?", a: "La mappa e le schede coprono i prossimi tre giorni — oggi, domani e dopodomani. Per un orizzonte più lungo usa la previsione a lungo termine, e per il radar della pioggia in tempo reale la mappa meteo." },
    ],
    severe: [
      { q: "Da dove provengono gli avvisi meteo ufficiali?", a: "Gli avvisi provengono dai servizi nazionali — DWD (Germania), NWS (USA), JMA (Giappone) e MeteoAlarm in tutta Europa — con segnali derivati altrove. Ogni avviso indica la sua gravità e la finestra temporale che copre." },
      { q: "È un servizio di allerta ufficiale?", a: "Aggrega e mostra gli avvisi ufficiali accanto a una lettura del rischio basata sui modelli per comodità, ma per le decisioni da cui dipende la sicurezza delle persone segui sempre le indicazioni del tuo servizio meteo nazionale e delle autorità locali." },
      { q: "Con quale frequenza si aggiorna?", a: "Si aggiorna automaticamente per il tuo luogo, recuperando gli ultimi avvisi e ricalcolando il rischio basato sui modelli dall'ultima corsa del modello." },
    ],
    travel: [
      { q: "Come decide la vista viaggi dove il tempo è migliore?", a: "Classifica città, spiagge e stazioni sciistiche in base alle condizioni in tempo reale — caldo, sole, pioggia e vento — usando gli stessi modelli meteo numerici delle previsioni, così la classifica riflette la situazione attuale e non le medie." },
      { q: "Posso confrontare le destinazioni?", a: "Sì. Puoi mettere destinazioni candidate fianco a fianco sui criteri che contano per un viaggio e vedere luoghi vicini classificati in base a quanto sono piacevoli proprio ora." },
      { q: "Da dove provengono i dati?", a: "Tutte le condizioni e le classifiche sono calcolate da dati di modelli meteo numerici via Open-Meteo e si aggiornano automaticamente." },
    ],
    copilot: [
      { q: "Cosa posso chiedere al copilota meteo?", a: "Chiedi qualsiasi cosa sulle previsioni in linguaggio naturale — se ti serve l'ombrello, il giorno migliore per un lavoro all'aperto, quando cala il vento — e risponde direttamente da dati di modello in tempo reale per il tuo luogo." },
      { q: "Le risposte si basano su dati previsionali reali?", a: "Sì. Il copilota si fonda sugli stessi dati di modelli meteo numerici (via Open-Meteo) del resto dell'app, così le risposte riflettono le previsioni attuali reali e non congetture generiche." },
      { q: "Dà anche consigli?", a: "Accanto alle risposte dirette, propone consigli pratici per la tua giornata — come la finestra migliore per uscire — ricavati dalle previsioni attuali." },
    ],
  },
  pt: {
    "air-quality": [
      { q: "O que significa o Índice Europeu de Qualidade do Ar?", a: "Combina os principais poluentes numa única escala de boa a extremamente má, traduzindo várias concentrações num só nível de saúde legível." },
      { q: "Que poluentes afetam mais a qualidade do ar?", a: "As partículas finas (PM2,5), o ozono troposférico e o dióxido de azoto são normalmente os principais fatores. A vista mostra cada um e destaca o poluente dominante que define o índice global." },
      { q: "De onde vêm os dados de qualidade do ar?", a: "Do modelo europeu de qualidade do ar CAMS através do Open-Meteo, que fornece estimativas globais e coerentes em vez de depender de uma única estação de medição próxima." },
    ],
    pollen: [
      { q: "Que tipos de pólen cobre a previsão?", a: "Acompanha os principais pólenes alergénicos — gramíneas, bétula, amieiro, artemísia, ambrósia e oliveira — cada um com a sua concentração e nível de risco, porque cada pessoa reage a plantas diferentes." },
      { q: "Como é calculado o nível de risco do pólen?", a: "As concentrações de grãos do modelo europeu CAMS são agrupadas em baixo, moderado, alto e muito alto, para obter um risco acionável em vez de um número bruto difícil de interpretar." },
      { q: "Onde está disponível a previsão de pólen?", a: "Os dados vêm do conjunto europeu CAMS, pelo que a cobertura é mais forte na Europa; fora desse domínio a previsão não é mostrada em vez de ser adivinhada." },
    ],
    aviation: [
      { q: "O que significam as categorias de voo VFR, MVFR, IFR e LIFR?", a: "Classificam as condições de voo consoante o teto de nuvens estimado e a visibilidade: VFR é limpo, MVFR marginal, IFR exige instrumentos e LIFR é o mais restritivo. O painel mostra sempre a mais limitativa das duas." },
      { q: "Como são estimados o teto e a visibilidade?", a: "Provêm das saídas de modelos meteorológicos numéricos via Open-Meteo: altura da base das nuvens e visibilidade horizontal para a sua localização exata. São estimativas de modelo para planeamento, não um METAR observado no aeródromo." },
      { q: "Isto substitui um briefing meteorológico aeronáutico oficial?", a: "Não. É um apoio ao planeamento calculado a partir de modelos de previsão. Obtenha sempre o briefing oficial METAR, TAF e NOTAM da sua autoridade aeronáutica antes do voo." },
      { q: "De onde vêm os dados e com que frequência são atualizados?", a: "São calculados a partir de dados de modelos meteorológicos numéricos via Open-Meteo e atualizam-se automaticamente, refletindo a última execução de modelo disponível para o local escolhido." },
    ],
    climate: [
      { q: "O que são as normais climáticas?", a: "As normais climáticas são médias de longo prazo — normalmente de cerca de 30 anos — de temperatura, precipitação e outras variáveis de um local. Descrevem as condições habituais de cada mês, ao contrário de uma previsão específica." },
      { q: "Em que difere isto da previsão?", a: "A previsão indica o tempo concreto dos próximos dias; a vista de clima mostra as condições típicas e médias de cada mês. Use a vista de clima para planear com meses de antecedência e a previsão para os dias seguintes." },
      { q: "De onde vêm os dados climáticos?", a: "São derivados de dados de reanálise (ERA5) via Open-Meteo, que combinam décadas de observações e saídas de modelos num registo de longo prazo coerente para qualquer coordenada." },
    ],
    history: [
      { q: "Até quando recua o histórico meteorológico?", a: "Esta vista concentra-se nas últimas semanas de tempo diário do seu local, destacando os dias mais quentes, mais frios e mais húmidos desse período, para que veja como decorreu a fase recente." },
      { q: "São dados medidos ou modelados?", a: "Os valores provêm da reanálise: uma combinação de observações e de um modelo meteorológico que produz um registo coerente para qualquer coordenada, mesmo onde não existia estação. É a melhor estimativa disponível do que realmente aconteceu." },
      { q: "De onde vêm os dados?", a: "Os valores históricos são fornecidos através do arquivo de reanálise do Open-Meteo para a sua localização exata." },
    ],
    hourly: [
      { q: "Quantas horas cobre a previsão horária?", a: "Cobre as próximas 48 horas em passos de uma hora, com temperatura, sensação térmica, probabilidade e quantidade de chuva, vento, rajadas, pressão, humidade, nuvens, visibilidade e índice UV para cada hora." },
      { q: "Posso exportar os dados horários?", a: "Sim. A tabela horária completa exporta-se em CSV, JSON, XML ou PDF, para abrir os valores numa folha de cálculo, integrá-los nas suas análises ou imprimi-los." },
      { q: "Com que frequência é atualizada?", a: "Atualiza-se automaticamente a partir da última execução do modelo meteorológico numérico via Open-Meteo para a sua localização exata." },
    ],
    longrange: [
      { q: "Qual a fiabilidade de uma previsão a 35 dias?", a: "Os primeiros dias são os mais fiáveis; a precisão diminui com o prazo. Por isso a vista mostra um conjunto com um cone de confiança que se alarga até ao 35.º dia — trate o prazo distante como uma tendência, não como uma previsão precisa." },
      { q: "O que significa o cone de confiança?", a: "Visualiza a incerteza da previsão: uma banda estreita significa que os membros do conjunto concordam em larga medida, uma banda larga que divergem. A banda alarga-se naturalmente à medida que o prazo se afasta." },
      { q: "De onde vêm os dados?", a: "A tendência do conjunto é calculada a partir de dados de modelos meteorológicos numéricos via Open-Meteo e atualiza-se automaticamente para a sua localização exata." },
    ],
    map: [
      { q: "Que camadas pode o mapa meteorológico mostrar?", a: "Sobrepõe um radar de precipitação animado, além de camadas de vento, temperatura e nuvens, sobre um mapa base mundial e interativo, com marcadores de cidades para as condições em direto. O estilo do mapa base e a camada meteorológica são eixos independentes que pode combinar livremente." },
      { q: "Posso partilhar uma vista específica do mapa?", a: "Sim. O estilo, a camada e as cidades destacadas são guardados no URL, pelo que pode guardar ou enviar uma ligação que reabre exatamente o mesmo mapa." },
      { q: "De onde vêm os dados do mapa?", a: "As camadas meteorológicas e as condições das cidades são calculadas a partir de dados de modelos meteorológicos numéricos via Open-Meteo; o mapa base é um mapa vetorial padrão." },
    ],
    outlook: [
      { q: "O que mostra esta vista?", a: "Mostra um mapa meteorológico à escala de um país que pode alternar entre temperatura, precipitação, nuvens e vento, além de uma previsão a três dias — hoje, amanhã e depois de amanhã — com as máximas, mínimas, condições e probabilidade de chuva de cada dia para todo o país." },
      { q: "Posso criar uma ligação para um país e dia específicos?", a: "Sim. O mapa usa URL partilháveis como /weather-map-forecast/<país> e /weather-map-forecast/<país>/tomorrow, pelo que qualquer vista de país e dia pode ser guardada ou partilhada." },
      { q: "Até onde vai a previsão?", a: "O mapa e os cartões cobrem os próximos três dias — hoje, amanhã e depois de amanhã. Para um horizonte mais longo, use a previsão a longo prazo, e para radar de chuva em direto, o mapa meteorológico." },
    ],
    severe: [
      { q: "De onde vêm os avisos meteorológicos oficiais?", a: "Os alertas provêm dos serviços nacionais — DWD (Alemanha), NWS (EUA), JMA (Japão) e MeteoAlarm em toda a Europa — com sinais derivados noutros locais. Cada alerta indica a sua gravidade e a janela temporal que cobre." },
      { q: "Isto é um serviço de avisos oficial?", a: "Agrega e apresenta os avisos oficiais a par de uma leitura do risco baseada em modelos, por comodidade, mas para decisões que envolvam a segurança de pessoas siga sempre as orientações do seu serviço meteorológico nacional e das autoridades locais." },
      { q: "Com que frequência é atualizado?", a: "Atualiza-se automaticamente para o seu local, obtendo os alertas mais recentes e recalculando o risco baseado em modelos a partir da execução de modelo mais recente." },
    ],
    travel: [
      { q: "Como decide a vista de viagens onde está melhor tempo?", a: "Classifica cidades, praias e estâncias de esqui segundo as condições em direto — calor, sol, chuva e vento — usando os mesmos modelos meteorológicos numéricos da previsão, pelo que a classificação reflete a situação atual e não médias." },
      { q: "Posso comparar destinos?", a: "Sim. Pode colocar destinos candidatos lado a lado nos critérios que importam para uma viagem e ver locais próximos classificados segundo o quão agradáveis estão neste momento." },
      { q: "De onde vêm os dados?", a: "Todas as condições e classificações são calculadas a partir de dados de modelos meteorológicos numéricos via Open-Meteo e atualizam-se automaticamente." },
    ],
    copilot: [
      { q: "O que posso perguntar ao copiloto meteorológico?", a: "Pergunte o que quiser sobre a previsão em linguagem corrente — se precisa de guarda-chuva, o melhor dia para uma tarefa ao ar livre, quando abranda o vento — e responde diretamente a partir de dados de modelo em direto para o seu local." },
      { q: "As respostas assentam em dados de previsão reais?", a: "Sim. O copiloto assenta nos mesmos dados de modelos meteorológicos numéricos (via Open-Meteo) que o resto da aplicação, pelo que as respostas refletem a previsão atual real e não suposições genéricas." },
      { q: "Também dá recomendações?", a: "A par das respostas diretas, apresenta recomendações práticas para o seu dia — como a melhor janela para sair — deduzidas da previsão atual." },
    ],
  },
  nl: {
    "air-quality": [
      { q: "Wat betekent de Europese luchtkwaliteitsindex?", a: "Hij combineert de belangrijkste stoffen tot één schaal van goed tot extreem slecht, zodat meerdere concentraties één leesbaar gezondheidsniveau worden." },
      { q: "Welke stoffen bepalen de luchtkwaliteit het sterkst?", a: "Fijnstof (PM2,5), ozon op leefniveau en stikstofdioxide zijn meestal de grootste factoren. De weergave toont elke stof en markeert de dominante stof die de totaalindex bepaalt." },
      { q: "Waar komen de luchtkwaliteitsgegevens vandaan?", a: "Uit het Europese CAMS-luchtkwaliteitsmodel via Open-Meteo, dat consistente, wereldwijde modelschattingen levert in plaats van te steunen op één meetstation in de buurt." },
    ],
    pollen: [
      { q: "Welke pollentypes dekt de verwachting?", a: "Ze volgt de belangrijkste allergene pollen – gras, berk, els, bijvoet, ambrosia en olijf – elk met een eigen concentratie en risiconiveau, omdat mensen op verschillende planten reageren." },
      { q: "Hoe wordt het pollenrisico bepaald?", a: "Korrelconcentraties uit het Europese CAMS-model worden ingedeeld in laag, matig, hoog en zeer hoog, zodat je een bruikbaar risico krijgt in plaats van een moeilijk te duiden ruw getal." },
      { q: "Waar is de pollenverwachting beschikbaar?", a: "De gegevens komen uit het Europese CAMS-ensemble, dus de dekking is het sterkst in Europa; buiten dat gebied wordt de verwachting niet getoond in plaats van geraden." },
    ],
    aviation: [
      { q: "Wat betekenen de vluchtcategorieën VFR, MVFR, IFR en LIFR?", a: "Ze delen de vliegomstandigheden in op basis van het geschatte wolkenplafond en het zicht: VFR is helder, MVFR marginaal, IFR vereist instrumenten en LIFR is het meest beperkend. Het overzicht toont altijd de meest beperkende van de twee." },
      { q: "Hoe worden het plafond en het zicht geschat?", a: "Ze komen uit de uitvoer van numerieke weermodellen via Open-Meteo: wolkenbasishoogte en horizontaal zicht voor jouw exacte locatie. Het zijn modelschattingen voor planning, geen waargenomen METAR van het vliegveld." },
      { q: "Vervangt dit een officiële luchtvaartweerbriefing?", a: "Nee. Het is een planningshulp berekend uit voorspellingsmodellen. Vraag vóór de vlucht altijd de officiële METAR-, TAF- en NOTAM-briefing op bij je luchtvaartautoriteit." },
      { q: "Waar komen de gegevens vandaan en hoe vaak worden ze bijgewerkt?", a: "Ze worden berekend uit numerieke weermodelgegevens via Open-Meteo en werken automatisch bij, waarbij ze de nieuwste beschikbare modelrun voor de gekozen plaats weergeven." },
    ],
    climate: [
      { q: "Wat zijn klimaatnormalen?", a: "Klimaatnormalen zijn langjarige gemiddelden – doorgaans over zo'n 30 jaar – van temperatuur, neerslag en andere variabelen voor een plaats. Ze beschrijven de gebruikelijke omstandigheden van elke maand, in tegenstelling tot een specifieke verwachting." },
      { q: "Waarin verschilt dit van de verwachting?", a: "De verwachting voorspelt het werkelijke weer van de komende dagen; de klimaatweergave toont de typische, gemiddelde omstandigheden van elke maand. Gebruik de klimaatweergave om maanden vooruit te plannen en de verwachting voor de komende dagen." },
      { q: "Waar komen de klimaatgegevens vandaan?", a: "Ze zijn afgeleid van heranalysegegevens (ERA5) via Open-Meteo, die decennia aan waarnemingen en modeluitvoer combineren tot een consistente langjarige reeks voor elke coördinaat." },
    ],
    history: [
      { q: "Hoe ver gaat de weerhistorie terug?", a: "Deze weergave richt zich op het dagelijkse weer van de afgelopen weken voor jouw plaats en licht de warmste, koudste en natste dagen van die periode uit, zodat je ziet hoe de recente fase verliep." },
      { q: "Zijn dit gemeten of gemodelleerde gegevens?", a: "De waarden komen uit heranalyse: een combinatie van waarnemingen en een weermodel die een consistente reeks voor elke coördinaat oplevert, ook waar geen station bestond. Het is de best beschikbare schatting van wat er werkelijk gebeurde." },
      { q: "Waar komen de gegevens vandaan?", a: "De historische waarden worden geleverd via het heranalysearchief van Open-Meteo voor jouw exacte locatie." },
    ],
    hourly: [
      { q: "Hoeveel uur beslaat de uurverwachting?", a: "Ze beslaat de komende 48 uur in stappen van een uur, met temperatuur, gevoelstemperatuur, regenkans en -hoeveelheid, wind, windstoten, luchtdruk, vochtigheid, bewolking, zicht en de UV-index voor elk uur." },
      { q: "Kan ik de uurgegevens exporteren?", a: "Ja. De volledige uurtabel exporteer je als CSV, JSON, XML of PDF, om de waarden in een spreadsheet te openen, in je eigen analyses te verwerken of af te drukken." },
      { q: "Hoe vaak wordt ze bijgewerkt?", a: "Ze werkt automatisch bij vanuit de nieuwste numerieke weermodelrun via Open-Meteo voor jouw exacte locatie." },
    ],
    longrange: [
      { q: "Hoe betrouwbaar is een verwachting voor 35 dagen?", a: "De eerste dagen zijn het betrouwbaarst; de nauwkeurigheid neemt af met de termijn. Daarom toont de weergave een ensemble met een betrouwbaarheidskegel die richting dag 35 breder wordt – behandel het verre einde als een trend, niet als een precieze voorspelling." },
      { q: "Wat betekent de betrouwbaarheidskegel?", a: "Hij visualiseert de onzekerheid van de verwachting: een smalle band betekent dat de ensembleleden het grotendeels eens zijn, een brede band dat ze uiteenlopen. De band wordt van nature breder naarmate de termijn verder reikt." },
      { q: "Waar komen de gegevens vandaan?", a: "De ensembletrend wordt berekend uit numerieke weermodelgegevens via Open-Meteo en werkt automatisch bij voor jouw exacte locatie." },
    ],
    map: [
      { q: "Welke lagen kan de weerkaart tonen?", a: "Ze legt een geanimeerde neerslagradar plus lagen voor wind, temperatuur en bewolking over een interactieve wereldwijde basiskaart, met stadsmarkeringen voor de live-omstandigheden. Basiskaartstijl en weerlaag zijn onafhankelijke assen die je vrij kunt combineren." },
      { q: "Kan ik een specifieke kaartweergave delen?", a: "Ja. De stijl, de laag en de gemarkeerde steden worden in de URL opgeslagen, zodat je een link kunt opslaan of versturen die precies dezelfde kaart heropent." },
      { q: "Waar komen de kaartgegevens vandaan?", a: "De weerlagen en stadsomstandigheden worden berekend uit numerieke weermodelgegevens via Open-Meteo; de basiskaart is een standaard vectorkaart." },
    ],
    outlook: [
      { q: "Wat toont deze weergave?", a: "Ze toont een landsdekkende weerkaart die je kunt omschakelen tussen temperatuur, neerslag, bewolking en wind, plus een driedaagse verwachting – vandaag, morgen en overmorgen – met per dag de maxima, minima, omstandigheden en regenkans voor het hele land." },
      { q: "Kan ik naar een specifiek land en een specifieke dag linken?", a: "Ja. De kaart gebruikt deelbare URL's zoals /weather-map-forecast/<land> en /weather-map-forecast/<land>/tomorrow, zodat elke land-en-dagweergave kan worden opgeslagen of gedeeld." },
      { q: "Hoe ver reikt de verwachting?", a: "De kaart en de tegels bestrijken de komende drie dagen – vandaag, morgen en overmorgen. Voor een langere horizon gebruik je de langetermijnverwachting, en voor live regenradar de weerkaart." },
    ],
    severe: [
      { q: "Waar komen de officiële weerwaarschuwingen vandaan?", a: "De waarschuwingen komen van nationale diensten – DWD (Duitsland), NWS (VS), JMA (Japan) en MeteoAlarm in heel Europa – met afgeleide signalen elders. Elke waarschuwing toont haar ernst en het tijdvenster dat ze bestrijkt." },
      { q: "Is dit een officiële waarschuwingsdienst?", a: "Het bundelt en toont officiële waarschuwingen naast een modelgebaseerde risico-inschatting voor het gemak, maar volg in levensbedreigende situaties altijd de aanwijzingen van je nationale weerdienst en de lokale autoriteiten." },
      { q: "Hoe vaak wordt het bijgewerkt?", a: "Het werkt automatisch bij voor jouw plaats, haalt de nieuwste waarschuwingen op en herberekent het modelgebaseerde risico uit de nieuwste modelrun." },
    ],
    travel: [
      { q: "Hoe bepaalt de reisweergave waar het weer het beste is?", a: "Ze rangschikt steden, stranden en skigebieden op basis van live-omstandigheden – warmte, zon, regen en wind – met dezelfde numerieke weermodellen als de verwachting, zodat de rangschikking de actuele situatie weerspiegelt en geen gemiddelden." },
      { q: "Kan ik bestemmingen vergelijken?", a: "Ja. Je kunt kandidaat-bestemmingen naast elkaar zetten op de criteria die voor een reis tellen en plaatsen in de buurt zien, gerangschikt naar hoe aangenaam ze nu zijn." },
      { q: "Waar komen de gegevens vandaan?", a: "Alle omstandigheden en rangschikkingen worden berekend uit numerieke weermodelgegevens via Open-Meteo en werken automatisch bij." },
    ],
    copilot: [
      { q: "Wat kan ik de weercopiloot vragen?", a: "Vraag van alles over de verwachting in gewone taal – of je een paraplu nodig hebt, de beste dag voor een klus buiten, wanneer de wind afneemt – en hij antwoordt rechtstreeks uit live-modelgegevens voor jouw plaats." },
      { q: "Berusten de antwoorden op echte verwachtingsgegevens?", a: "Ja. De copiloot steunt op dezelfde numerieke weermodelgegevens (via Open-Meteo) als de rest van de app, zodat de antwoorden de werkelijke actuele verwachting weerspiegelen en geen algemene gissingen." },
      { q: "Geeft hij ook aanbevelingen?", a: "Naast directe antwoorden reikt hij praktische aanbevelingen voor je dag aan – zoals het beste moment om erop uit te gaan – afgeleid uit de actuele verwachting." },
    ],
  },
  pl: {
    "air-quality": [
      { q: "Co oznacza Europejski Indeks Jakości Powietrza?", a: "Łączy główne zanieczyszczenia w jedną skalę od dobrej do skrajnie złej, przekładając wiele stężeń na jeden czytelny poziom zdrowotny." },
      { q: "Które zanieczyszczenia najbardziej wpływają na jakość powietrza?", a: "Pył zawieszony (PM2,5), ozon przy powierzchni i dwutlenek azotu są zwykle głównymi czynnikami. Widok pokazuje każdy z nich i wyróżnia zanieczyszczenie dominujące, które wyznacza indeks ogólny." },
      { q: "Skąd pochodzą dane o jakości powietrza?", a: "Z europejskiego modelu jakości powietrza CAMS poprzez Open-Meteo, który dostarcza spójne, globalne oszacowania modelowe zamiast polegać na jednej pobliskiej stacji pomiarowej." },
    ],
    pollen: [
      { q: "Jakie rodzaje pyłku obejmuje prognoza?", a: "Śledzi główne pyłki alergenne – traw, brzozy, olszy, bylicy, ambrozji i oliwki – każdy z własnym stężeniem i poziomem ryzyka, ponieważ różne osoby reagują na różne rośliny." },
      { q: "Jak wyznaczany jest poziom ryzyka pyłkowego?", a: "Stężenia ziaren z europejskiego modelu CAMS są dzielone na niskie, umiarkowane, wysokie i bardzo wysokie, dzięki czemu zamiast trudnej do odczytania liczby otrzymujesz ryzyko, na które można od razu zareagować." },
      { q: "Gdzie prognoza pyłkowa jest dostępna?", a: "Dane pochodzą z europejskiego modelu CAMS, więc pokrycie jest najlepsze w Europie; poza tym obszarem prognoza nie jest pokazywana, zamiast opierać się na zgadywaniu." },
    ],
    aviation: [
      { q: "Co oznaczają kategorie lotu VFR, MVFR, IFR i LIFR?", a: "Klasyfikują warunki lotu na podstawie szacowanej podstawy chmur i widzialności: VFR to warunki dobre, MVFR graniczne, IFR wymaga przyrządów, a LIFR jest najbardziej restrykcyjny. Tablica zawsze pokazuje bardziej ograniczającą z dwóch." },
      { q: "Jak szacowane są podstawa chmur i widzialność?", a: "Pochodzą z wyników numerycznych modeli pogody przez Open-Meteo: wysokość podstawy chmur i widzialność pozioma dla twojej dokładnej lokalizacji. To szacunki modelu do planowania, a nie obserwowany METAR z lotniska." },
      { q: "Czy zastępuje to oficjalny lotniczy briefing meteorologiczny?", a: "Nie. To pomoc w planowaniu obliczona z modeli prognostycznych. Przed lotem zawsze uzyskaj oficjalny briefing METAR, TAF i NOTAM od właściwego urzędu lotnictwa cywilnego." },
      { q: "Skąd pochodzą dane i jak często są aktualizowane?", a: "Są obliczane z danych numerycznych modeli pogody przez Open-Meteo i aktualizują się automatycznie, odzwierciedlając najnowszy dostępny przebieg modelu dla wybranego miejsca." },
    ],
    climate: [
      { q: "Czym są normy klimatyczne?", a: "Normy klimatyczne to wieloletnie średnie – zwykle z około 30 lat – temperatury, opadów i innych zmiennych dla danego miejsca. Opisują zwykłe warunki każdego miesiąca, w odróżnieniu od konkretnej prognozy." },
      { q: "Czym różni się to od prognozy?", a: "Prognoza przewiduje rzeczywistą pogodę najbliższych dni; widok klimatu pokazuje typowe, uśrednione warunki każdego miesiąca. Używaj widoku klimatu do planowania z miesięcznym wyprzedzeniem, a prognozy do najbliższych dni." },
      { q: "Skąd pochodzą dane klimatyczne?", a: "Są wyprowadzone z danych reanalizy (ERA5) przez Open-Meteo, które łączą dekady obserwacji i wyników modeli w spójny wieloletni zapis dla dowolnych współrzędnych." },
    ],
    history: [
      { q: "Jak daleko sięga historia pogody?", a: "Ten widok skupia się na ostatnich tygodniach dobowej pogody dla twojego miejsca, wyróżniając najcieplejsze, najchłodniejsze i najbardziej deszczowe dni tego okresu, abyś zobaczył, jak przebiegła niedawna faza." },
      { q: "Czy to dane zmierzone, czy modelowane?", a: "Wartości pochodzą z reanalizy: połączenia obserwacji i modelu pogody, które daje spójny zapis dla dowolnych współrzędnych, nawet tam, gdzie nie było stacji. To najlepsze dostępne oszacowanie tego, co faktycznie się wydarzyło." },
      { q: "Skąd pochodzą dane?", a: "Wartości historyczne pochodzą z archiwum reanalizy Open-Meteo dla twojej dokładnej lokalizacji." },
    ],
    hourly: [
      { q: "Ile godzin obejmuje prognoza godzinowa?", a: "Obejmuje najbliższe 48 godzin w krokach jednogodzinnych, z temperaturą, temperaturą odczuwalną, prawdopodobieństwem i ilością deszczu, wiatrem, porywami, ciśnieniem, wilgotnością, zachmurzeniem, widzialnością i indeksem UV dla każdej godziny." },
      { q: "Czy mogę wyeksportować dane godzinowe?", a: "Tak. Pełną tabelę godzinową można wyeksportować jako CSV, JSON, XML lub PDF – aby otworzyć wartości w arkuszu kalkulacyjnym, włączyć je do własnych analiz lub wydrukować." },
      { q: "Jak często jest aktualizowana?", a: "Aktualizuje się automatycznie z najnowszego przebiegu numerycznego modelu pogody przez Open-Meteo dla twojej dokładnej lokalizacji." },
    ],
    longrange: [
      { q: "Jak wiarygodna jest prognoza na 35 dni?", a: "Pierwsze dni są najbardziej wiarygodne; dokładność maleje wraz z terminem. Dlatego widok pokazuje zespół ze stożkiem pewności, który poszerza się w stronę 35. dnia – traktuj odległy termin jako trend, a nie precyzyjną prognozę." },
      { q: "Co oznacza stożek pewności?", a: "Obrazuje niepewność prognozy: wąskie pasmo oznacza, że elementy zespołu w dużej mierze się zgadzają, szerokie – że się rozchodzą. Pasmo naturalnie poszerza się w miarę oddalania się terminu." },
      { q: "Skąd pochodzą dane?", a: "Trend zespołu jest obliczany z danych numerycznych modeli pogody przez Open-Meteo i aktualizuje się automatycznie dla twojej dokładnej lokalizacji." },
    ],
    map: [
      { q: "Jakie warstwy może pokazać mapa pogodowa?", a: "Nakłada animowany radar opadów oraz warstwy wiatru, temperatury i zachmurzenia na interaktywną, ogólnoświatową mapę bazową, ze znacznikami miast dla warunków na żywo. Styl mapy bazowej i warstwa pogodowa to niezależne osie, które można dowolnie łączyć." },
      { q: "Czy mogę udostępnić konkretny widok mapy?", a: "Tak. Styl, warstwa i wyróżnione miasta są zapisane w adresie URL, więc możesz zapisać lub wysłać link, który ponownie otwiera dokładnie tę samą mapę." },
      { q: "Skąd pochodzą dane mapy?", a: "Warstwy pogodowe i warunki miast są obliczane z danych numerycznych modeli pogody przez Open-Meteo; mapa bazowa to standardowa mapa wektorowa." },
    ],
    outlook: [
      { q: "Co pokazuje ten widok?", a: "Pokazuje ogólnokrajową mapę pogody, którą możesz przełączać między temperaturą, opadami, zachmurzeniem i wiatrem, a także trzydniową prognozę – dzisiaj, jutro i pojutrze – z maksimami, minimami, warunkami i szansą na deszcz każdego dnia dla całego kraju." },
      { q: "Czy mogę zalinkować do konkretnego kraju i dnia?", a: "Tak. Mapa używa adresów URL do udostępnienia, takich jak /weather-map-forecast/<kraj> i /weather-map-forecast/<kraj>/tomorrow, więc dowolny widok kraju i dnia można zapisać lub udostępnić." },
      { q: "Jak daleko sięga prognoza?", a: "Mapa i kafelki obejmują najbliższe trzy dni – dzisiaj, jutro i pojutrze. Aby uzyskać dłuższy horyzont, skorzystaj z prognozy długoterminowej, a dla radaru opadów na żywo – z mapy pogodowej." },
    ],
    severe: [
      { q: "Skąd pochodzą oficjalne ostrzeżenia pogodowe?", a: "Ostrzeżenia pochodzą ze służb krajowych – DWD (Niemcy), NWS (USA), JMA (Japonia) oraz MeteoAlarm w całej Europie – z sygnałami wyprowadzonymi gdzie indziej. Każde ostrzeżenie pokazuje swój stopień zagrożenia i okno czasowe, które obejmuje." },
      { q: "Czy to oficjalny serwis ostrzeżeń?", a: "Dla wygody agreguje i pokazuje oficjalne ostrzeżenia obok opartego na modelach odczytu ryzyka, ale w decyzjach dotyczących bezpieczeństwa życia zawsze kieruj się wskazówkami krajowej służby meteorologicznej i lokalnych władz." },
      { q: "Jak często jest aktualizowany?", a: "Aktualizuje się automatycznie dla twojego miejsca, pobierając najnowsze ostrzeżenia i przeliczając oparte na modelach ryzyko z najnowszego przebiegu modelu." },
    ],
    travel: [
      { q: "Jak widok podróży decyduje, gdzie pogoda jest najlepsza?", a: "Klasyfikuje miasta, plaże i ośrodki narciarskie według warunków na żywo – ciepła, słońca, deszczu i wiatru – używając tych samych numerycznych modeli pogody co prognoza, więc ranking odzwierciedla bieżącą sytuację, a nie średnie." },
      { q: "Czy mogę porównać cele?", a: "Tak. Możesz zestawić rozważane kierunki obok siebie według kryteriów istotnych dla podróży i zobaczyć pobliskie miejsca uszeregowane według tego, jak przyjemne są teraz." },
      { q: "Skąd pochodzą dane?", a: "Wszystkie warunki i rankingi są obliczane z danych numerycznych modeli pogody przez Open-Meteo i aktualizują się automatycznie." },
    ],
    copilot: [
      { q: "O co mogę zapytać Copilota pogodowego?", a: "Pytaj o cokolwiek dotyczącego prognozy zwykłym językiem – czy potrzebujesz parasola, najlepszy dzień na pracę na zewnątrz, kiedy słabnie wiatr – a odpowie bezpośrednio z danych modelu na żywo dla twojego miejsca." },
      { q: "Czy odpowiedzi opierają się na prawdziwych danych prognozy?", a: "Tak. Copilot bazuje na tych samych numerycznych danych modeli pogody (przez Open-Meteo) co reszta aplikacji, więc odpowiedzi odzwierciedlają rzeczywistą bieżącą prognozę, a nie ogólne domysły." },
      { q: "Czy podaje też zalecenia?", a: "Obok bezpośrednich odpowiedzi podsuwa praktyczne zalecenia na twój dzień – na przykład najlepsze okno na wyjście – wyprowadzone z bieżącej prognozy." },
    ],
  },
  ru: {
    "air-quality": [
      { q: "Что означает Европейский индекс качества воздуха?", a: "Он объединяет основные загрязнители в одну шкалу от хорошего до крайне плохого, переводя несколько концентраций в один понятный уровень для здоровья." },
      { q: "Какие загрязнители сильнее всего влияют на качество воздуха?", a: "Мелкие частицы (PM2,5), приземный озон и диоксид азота обычно являются главными факторами. Раздел показывает каждый из них и выделяет преобладающий загрязнитель, задающий общий индекс." },
      { q: "Откуда берутся данные о качестве воздуха?", a: "Из европейской модели качества воздуха CAMS через Open-Meteo, которая даёт согласованные глобальные модельные оценки вместо опоры на одну ближайшую станцию наблюдения." },
    ],
    pollen: [
      { q: "Какие виды пыльцы охватывает прогноз?", a: "Отслеживаются основные аллергенные виды пыльцы — злаки, берёза, ольха, полынь, амброзия и олива — каждый со своей концентрацией и уровнем риска, поскольку люди реагируют на разные растения." },
      { q: "Как определяется уровень риска пыльцы?", a: "Концентрации зёрен из европейской модели CAMS разбиваются на низкий, умеренный, высокий и очень высокий, поэтому вы получаете применимый риск, а не сырое число, которое трудно истолковать." },
      { q: "Где доступен прогноз пыльцы?", a: "Данные поступают из европейского ансамбля CAMS, поэтому покрытие сильнее всего в Европе; за пределами этой области прогноз не показывается, а не додумывается." },
    ],
    aviation: [
      { q: "Что означают категории полёта VFR, MVFR, IFR и LIFR?", a: "Они классифицируют условия полёта по оценённой нижней границе облаков и видимости: VFR — ясно, MVFR — предельно, IFR требует приборов, а LIFR наиболее ограничен. Панель всегда показывает более ограничивающее из двух значений." },
      { q: "Как оцениваются нижняя граница облаков и видимость?", a: "Они берутся из выходных данных численных моделей погоды через Open-Meteo: высота нижней границы облаков и горизонтальная видимость для вашего точного местоположения. Это модельные оценки для планирования, а не наблюдённый METAR аэродрома." },
      { q: "Заменяет ли это официальный авиационный метеобрифинг?", a: "Нет. Это помощь в планировании, рассчитанная по прогностическим моделям. Всегда получайте официальный брифинг METAR, TAF и NOTAM у своей авиационной службы перед полётом." },
      { q: "Откуда берутся данные и как часто они обновляются?", a: "Они рассчитываются по данным численных моделей погоды через Open-Meteo и обновляются автоматически, отражая последний доступный прогон модели для выбранного места." },
    ],
    climate: [
      { q: "Что такое климатические нормы?", a: "Климатические нормы — это многолетние средние — обычно примерно за 30 лет — температуры, осадков и других переменных для места. Они описывают обычные условия каждого месяца, в отличие от конкретного прогноза." },
      { q: "Чем это отличается от прогноза?", a: "Прогноз предсказывает фактическую погоду ближайших дней; представление климата показывает типичные, усреднённые условия каждого месяца. Используйте представление климата для планирования на месяцы вперёд, а прогноз — на ближайшие дни." },
      { q: "Откуда берутся климатические данные?", a: "Они выводятся из данных реанализа (ERA5) через Open-Meteo, которые объединяют десятилетия наблюдений и выходных данных моделей в согласованную многолетнюю запись для любых координат." },
    ],
    history: [
      { q: "Как далеко уходит история погоды?", a: "Это представление сосредоточено на последних неделях суточной погоды для вашего места, выделяя самые тёплые, самые холодные и самые дождливые дни этого периода, чтобы вы видели, как прошла недавняя фаза." },
      { q: "Это измеренные или смоделированные данные?", a: "Значения берутся из реанализа: сочетания наблюдений и модели погоды, которое даёт согласованную запись для любых координат, даже там, где не было станции. Это наилучшая доступная оценка того, что действительно происходило." },
      { q: "Откуда берутся данные?", a: "Исторические значения предоставляются через архив реанализа Open-Meteo для вашего точного местоположения." },
    ],
    hourly: [
      { q: "Сколько часов охватывает почасовой прогноз?", a: "Он охватывает ближайшие 48 часов с шагом в один час, с температурой, ощущаемой температурой, вероятностью и количеством дождя, ветром, порывами, давлением, влажностью, облачностью, видимостью и УФ-индексом для каждого часа." },
      { q: "Могу ли я экспортировать почасовые данные?", a: "Да. Полную почасовую таблицу можно экспортировать в CSV, JSON, XML или PDF — чтобы открыть значения в табличном редакторе, включить их в собственный анализ или распечатать." },
      { q: "Как часто она обновляется?", a: "Она обновляется автоматически по последнему прогону численной модели погоды через Open-Meteo для вашего точного местоположения." },
    ],
    longrange: [
      { q: "Насколько надёжен прогноз на 35 дней?", a: "Первые дни наиболее надёжны; точность снижается со сроком. Поэтому представление показывает ансамбль с конусом доверия, расширяющимся к 35-му дню — воспринимайте дальний срок как тенденцию, а не точный прогноз." },
      { q: "Что означает конус доверия?", a: "Он визуализирует неопределённость прогноза: узкая полоса означает, что члены ансамбля в основном согласны, широкая — что они расходятся. Полоса естественно расширяется по мере удаления срока." },
      { q: "Откуда берутся данные?", a: "Ансамблевая тенденция рассчитывается по данным численных моделей погоды через Open-Meteo и обновляется автоматически для вашего точного местоположения." },
    ],
    map: [
      { q: "Какие слои может показать погодная карта?", a: "Она накладывает анимированный радар осадков, а также слои ветра, температуры и облачности на интерактивную всемирную базовую карту, с маркерами городов для условий в реальном времени. Стиль базовой карты и погодный слой — независимые оси, которые можно свободно сочетать." },
      { q: "Могу ли я поделиться конкретным видом карты?", a: "Да. Стиль, слой и выделенные города сохраняются в URL, так что вы можете сохранить или отправить ссылку, которая снова открывает точно ту же карту." },
      { q: "Откуда берутся данные карты?", a: "Погодные слои и условия городов рассчитываются по данным численных моделей погоды через Open-Meteo; базовая карта — это стандартная векторная карта." },
    ],
    outlook: [
      { q: "Что показывает это представление?", a: "Оно показывает общенациональную карту погоды, которую можно переключать между температурой, осадками, облачностью и ветром, а также трёхдневный прогноз — сегодня, завтра и послезавтра — с максимумами, минимумами, условиями и вероятностью дождя на каждый день для всей страны." },
      { q: "Могу ли я сослаться на конкретную страну и день?", a: "Да. Карта использует ссылки для обмена, такие как /weather-map-forecast/<страна> и /weather-map-forecast/<страна>/tomorrow, так что любой вид страны-и-дня можно сохранить или отправить." },
      { q: "Насколько далеко идёт прогноз?", a: "Карта и карточки охватывают ближайшие три дня — сегодня, завтра и послезавтра. Для более длительного горизонта используйте долгосрочный прогноз, а для радара дождя в реальном времени — карту погоды." },
    ],
    severe: [
      { q: "Откуда берутся официальные метеопредупреждения?", a: "Предупреждения поступают от национальных служб — DWD (Германия), NWS (США), JMA (Япония) и MeteoAlarm по всей Европе — с производными сигналами в других местах. Каждое предупреждение показывает свою серьёзность и временное окно, которое оно охватывает." },
      { q: "Это официальная служба предупреждений?", a: "Для удобства она агрегирует и отображает официальные предупреждения рядом с модельной оценкой риска, но для жизненно важных решений всегда следуйте указаниям своей национальной метеослужбы и местных властей." },
      { q: "Как часто это обновляется?", a: "Оно обновляется автоматически для вашего места, получая последние предупреждения и пересчитывая модельный риск по последнему прогону модели." },
    ],
    travel: [
      { q: "Как представление путешествий решает, где погода лучше?", a: "Оно ранжирует города, пляжи и горнолыжные курорты по условиям в реальном времени — тепло, солнце, дождь и ветер — используя те же численные модели погоды, что и прогноз, так что рейтинг отражает текущую ситуацию, а не средние значения." },
      { q: "Могу ли я сравнить направления?", a: "Да. Вы можете поставить города-кандидаты рядом по критериям, важным для поездки, и увидеть места поблизости, ранжированные по тому, насколько они приятны прямо сейчас." },
      { q: "Откуда берутся данные?", a: "Все условия и рейтинги рассчитываются по данным численных моделей погоды через Open-Meteo и обновляются автоматически." },
    ],
    copilot: [
      { q: "Что я могу спросить у погодного копилота?", a: "Спрашивайте что угодно о прогнозе обычным языком — нужен ли зонт, лучший день для работы на улице, когда стихает ветер — и он ответит напрямую по данным модели в реальном времени для вашего места." },
      { q: "Основаны ли ответы на реальных данных прогноза?", a: "Да. Копилот опирается на те же данные численных моделей погоды (через Open-Meteo), что и остальное приложение, так что ответы отражают реальный текущий прогноз, а не общие догадки." },
      { q: "Даёт ли он также рекомендации?", a: "Наряду с прямыми ответами он предлагает практические рекомендации на ваш день — например, лучшее окно, чтобы выйти, — выведенные из текущего прогноза." },
    ],
  },
  uk: {
    "air-quality": [
      { q: "Що означає європейський індекс якості повітря?", a: "Він поєднує основні забруднювачі в одну шкалу від доброго до вкрай поганого, переводячи кілька концентрацій в один зрозумілий рівень для здоров'я." },
      { q: "Які забруднювачі найбільше впливають на якість повітря?", a: "Дрібні частинки (PM2,5), приземний озон і діоксид азоту зазвичай є головними чинниками. Розділ показує кожен з них і виділяє переважний забруднювач, що задає загальний індекс." },
      { q: "Звідки беруться дані про якість повітря?", a: "З європейської моделі якості повітря CAMS через Open-Meteo, яка дає узгоджені глобальні модельні оцінки замість опори на одну найближчу станцію спостереження." },
    ],
    pollen: [
      { q: "Які види пилку охоплює прогноз?", a: "Відстежуються основні алергенні види пилку — злаки, береза, вільха, полин, амброзія та олива — кожен зі своєю концентрацією та рівнем ризику, адже люди реагують на різні рослини." },
      { q: "Як визначається рівень ризику пилку?", a: "Концентрації зерен з європейської моделі CAMS поділяються на низький, помірний, високий і дуже високий, тож ви отримуєте зрозумілий рівень ризику, а не сире число, яке важко тлумачити." },
      { q: "Де доступний прогноз пилку?", a: "Дані надходять з європейського ансамблю CAMS, тому покриття найсильніше в Європі; поза цією областю прогноз не показується, а не вигадується." },
    ],
    aviation: [
      { q: "Що означають категорії польоту VFR, MVFR, IFR і LIFR?", a: "Вони класифікують умови польоту за оціненою нижньою межею хмар і видимістю: VFR — ясно, MVFR — межово, IFR потребує приладів, а LIFR найбільш обмежений. Панель завжди показує більш обмежувальне з двох значень." },
      { q: "Як оцінюються нижня межа хмар і видимість?", a: "Вони беруться з вихідних даних чисельних моделей погоди через Open-Meteo: висота нижньої межі хмар і горизонтальна видимість для вашого точного розташування. Це модельні оцінки для планування, а не спостережений METAR аеродрому." },
      { q: "Чи замінює це офіційний авіаційний метеобрифінг?", a: "Ні. Це допомога в плануванні, обчислена за прогностичними моделями. Завжди отримуйте офіційний брифінг METAR, TAF і NOTAM у своїй авіаційній службі перед польотом." },
      { q: "Звідки беруться дані та як часто вони оновлюються?", a: "Вони обчислюються за даними чисельних моделей погоди через Open-Meteo й оновлюються автоматично, відображаючи останній доступний прогон моделі для обраного місця." },
    ],
    climate: [
      { q: "Що таке кліматичні норми?", a: "Кліматичні норми — це багаторічні середні — зазвичай приблизно за 30 років — температури, опадів та інших змінних для місця. Вони описують звичайні умови кожного місяця, на відміну від конкретного прогнозу." },
      { q: "Чим це відрізняється від прогнозу?", a: "Прогноз передбачає фактичну погоду найближчих днів; подання клімату показує типові, усереднені умови кожного місяця. Використовуйте подання клімату для планування на місяці наперед, а прогноз — на найближчі дні." },
      { q: "Звідки беруться кліматичні дані?", a: "Вони виводяться з даних реаналізу (ERA5) через Open-Meteo, які поєднують десятиліття спостережень і вихідних даних моделей в узгоджений багаторічний ряд даних для будь-яких координат." },
    ],
    history: [
      { q: "Як далеко сягає історія погоди?", a: "Це подання зосереджене на останніх тижнях добової погоди для вашого місця, виділяючи найтепліші, найхолодніші та найдощовіші дні цього періоду, щоб ви бачили, як минула нещодавня фаза." },
      { q: "Це виміряні чи змодельовані дані?", a: "Значення беруться з реаналізу: поєднання спостережень і моделі погоди, що дає узгоджений ряд даних для будь-яких координат, навіть там, де не було станції. Це найкраща доступна оцінка того, що справді відбувалося." },
      { q: "Звідки беруться дані?", a: "Історичні значення надаються через архів реаналізу Open-Meteo для вашого точного розташування." },
    ],
    hourly: [
      { q: "Скільки годин охоплює погодинний прогноз?", a: "Він охоплює найближчі 48 годин із кроком в одну годину, з температурою, відчутною температурою, імовірністю та кількістю дощу, вітром, поривами, тиском, вологістю, хмарністю, видимістю та УФ-індексом для кожної години." },
      { q: "Чи можу я експортувати погодинні дані?", a: "Так. Повну погодинну таблицю можна експортувати в CSV, JSON, XML або PDF — щоб відкрити значення в табличному редакторі, включити їх до власного аналізу або роздрукувати." },
      { q: "Як часто вона оновлюється?", a: "Вона оновлюється автоматично за останнім прогоном чисельної моделі погоди через Open-Meteo для вашого точного розташування." },
    ],
    longrange: [
      { q: "Наскільки надійний прогноз на 35 днів?", a: "Перші дні найнадійніші; точність знижується зі строком. Тому подання показує ансамбль із конусом довіри, що розширюється до 35-го дня — сприймайте далекий строк як тенденцію, а не точний прогноз." },
      { q: "Що означає конус довіри?", a: "Він візуалізує невизначеність прогнозу: вузька смуга означає, що члени ансамблю здебільшого згодні, широка — що вони розходяться. Смуга природно розширюється в міру віддалення строку." },
      { q: "Звідки беруться дані?", a: "Ансамблева тенденція обчислюється за даними чисельних моделей погоди через Open-Meteo й оновлюється автоматично для вашого точного розташування." },
    ],
    map: [
      { q: "Які шари може показати погодна карта?", a: "Вона накладає анімований радар опадів, а також шари вітру, температури й хмарності на інтерактивну всесвітню базову карту, з позначками міст для умов у реальному часі. Стиль базової карти й погодний шар — незалежні осі, які можна вільно поєднувати." },
      { q: "Чи можу я поділитися конкретним виглядом карти?", a: "Так. Стиль, шар і виділені міста зберігаються в URL, тож ви можете зберегти або надіслати посилання, яке знову відкриває точно ту саму карту." },
      { q: "Звідки беруться дані карти?", a: "Погодні шари й умови міст обчислюються за даними чисельних моделей погоди через Open-Meteo; базова карта — це стандартна векторна карта." },
    ],
    outlook: [
      { q: "Що показує це подання?", a: "Воно показує загальнонаціональну карту погоди, яку можна перемикати між температурою, опадами, хмарністю та вітром, а також тридобовий прогноз — сьогодні, завтра й післязавтра — з максимумами, мінімумами, умовами та імовірністю дощу на кожен день для всієї країни." },
      { q: "Чи можу я послатися на конкретну країну й день?", a: "Так. Карта використовує посилання для поширення, як-от /weather-map-forecast/<країна> і /weather-map-forecast/<країна>/tomorrow, тож карту для будь-якої країни й дня можна зберегти або поширити." },
      { q: "Наскільки далеко сягає прогноз?", a: "Карта й картки охоплюють найближчі три дні — сьогодні, завтра й післязавтра. Для довшого горизонту скористайтеся довгостроковим прогнозом, а для радару дощу наживо — картою погоди." },
    ],
    severe: [
      { q: "Звідки беруться офіційні метеопопередження?", a: "Попередження надходять від національних служб — DWD (Німеччина), NWS (США), JMA (Японія) та MeteoAlarm по всій Європі — з похідними сигналами в інших місцях. Кожне попередження показує свій рівень небезпеки та строк дії." },
      { q: "Чи це офіційна служба попереджень?", a: "Для зручності вона агрегує та відображає офіційні попередження поряд із модельною оцінкою ризику, але для життєво важливих рішень завжди дотримуйтесь указівок своєї національної метеослужби та місцевих органів влади." },
      { q: "Як часто це оновлюється?", a: "Воно оновлюється автоматично для вашого місця, отримуючи останні попередження й перераховуючи модельний ризик за останнім прогоном моделі." },
    ],
    travel: [
      { q: "Як подання подорожей вирішує, де погода найкраща?", a: "Воно ранжує міста, пляжі та гірськолижні курорти за умовами в реальному часі — тепло, сонце, дощ і вітер — використовуючи ті самі чисельні моделі погоди, що й прогноз, тож рейтинг відображає поточну ситуацію, а не середні значення." },
      { q: "Чи можу я порівняти напрямки?", a: "Так. Ви можете поставити міста-кандидати поряд за критеріями, важливими для подорожі, і побачити місця поблизу, ранжовані за тим, наскільки вони приємні просто зараз." },
      { q: "Звідки беруться дані?", a: "Усі умови й рейтинги обчислюються за даними чисельних моделей погоди через Open-Meteo й оновлюються автоматично." },
    ],
    copilot: [
      { q: "Що я можу запитати в погодного копілота?", a: "Питайте будь-що про прогноз звичайною мовою — чи потрібна парасолька, найкращий день для роботи надворі, коли стихає вітер — і він відповість напряму за даними моделі в реальному часі для вашого місця." },
      { q: "Чи ґрунтуються відповіді на реальних даних прогнозу?", a: "Так. Копілот спирається на ті самі дані чисельних моделей погоди (через Open-Meteo), що й решта застосунку, тож відповіді відображають реальний поточний прогноз, а не загальні здогади." },
      { q: "Чи дає він також рекомендації?", a: "Поряд із прямими відповідями він пропонує практичні рекомендації на ваш день — наприклад, найкращий час, щоб вийти, — виведені з поточного прогнозу." },
    ],
  },
  ro: {
    "air-quality": [
      { q: "Ce înseamnă Indicele european al calității aerului?", a: "Combină principalii poluanți într-o singură scală, de la bun la extrem de slab, transformând mai multe concentrații într-un singur nivel de sănătate ușor de citit." },
      { q: "Ce poluanți afectează cel mai mult calitatea aerului?", a: "Particulele fine (PM2,5), ozonul de la nivelul solului și dioxidul de azot sunt de obicei principalii factori. Vizualizarea le arată pe fiecare și evidențiază poluantul dominant care stabilește indicele general." },
      { q: "De unde provin datele privind calitatea aerului?", a: "Din modelul european de calitate a aerului CAMS prin Open-Meteo, care oferă estimări globale coerente în loc să depindă de o singură stație de măsurare din apropiere." },
    ],
    pollen: [
      { q: "Ce tipuri de polen acoperă prognoza?", a: "Urmărește principalele polenuri alergene — graminee, mesteacăn, arin, pelin, ambrozie și măslin — fiecare cu propria concentrație și nivel de risc, pentru că oamenii reacționează la plante diferite." },
      { q: "Cum se calculează nivelul de risc al polenului?", a: "Concentrațiile de grăunțe de polen din modelul european CAMS sunt încadrate în scăzut, moderat, ridicat și foarte ridicat, astfel încât primești un nivel de risc utilizabil, nu o cifră brută greu de interpretat." },
      { q: "Unde este disponibilă prognoza de polen?", a: "Datele provin din ansamblul european CAMS, deci acoperirea este cea mai bună în Europa; în afara acestui domeniu prognoza nu este afișată, în loc să fie ghicită." },
    ],
    aviation: [
      { q: "Ce înseamnă categoriile de zbor VFR, MVFR, IFR și LIFR?", a: "Clasifică condițiile de zbor după plafonul de nori estimat și vizibilitate: VFR este senin, MVFR marginal, IFR necesită instrumente, iar LIFR este cel mai restrictiv. Panoul o afișează întotdeauna pe cea mai restrictivă dintre cele două." },
      { q: "Cum se estimează plafonul și vizibilitatea?", a: "Provin din ieșirile modelelor meteo numerice prin Open-Meteo: înălțimea bazei norilor și vizibilitatea orizontală pentru locația ta exactă. Sunt estimări de model pentru planificare, nu un METAR observat la aerodrom." },
      { q: "Înlocuiește aceasta un briefing meteorologic aeronautic oficial?", a: "Nu. Este un ajutor de planificare calculat din modele de prognoză. Obține întotdeauna briefingul oficial METAR, TAF și NOTAM de la autoritatea ta aeronautică înainte de zbor." },
      { q: "De unde provin datele și cât de des se actualizează?", a: "Sunt calculate din date de modele meteo numerice prin Open-Meteo și se actualizează automat, reflectând cea mai recentă rulare de model disponibilă pentru locul ales." },
    ],
    climate: [
      { q: "Ce sunt normalele climatice?", a: "Normalele climatice sunt medii de lungă durată — de obicei pe aproximativ 30 de ani — de temperatură, precipitații și alte variabile pentru un loc. Descriu condițiile obișnuite ale fiecărei luni, spre deosebire de o prognoză anume." },
      { q: "Prin ce diferă de prognoză?", a: "Prognoza prezice vremea reală a zilelor următoare; vizualizarea climatică arată condițiile tipice, mediate ale fiecărei luni. Folosește vizualizarea climatică pentru a planifica cu luni înainte și prognoza pentru zilele următoare." },
      { q: "De unde provin datele climatice?", a: "Sunt derivate din date de reanaliză (ERA5) prin Open-Meteo, care combină decenii de observații și ieșiri de model într-o înregistrare de lungă durată coerentă pentru orice coordonată." },
    ],
    history: [
      { q: "Cât de departe merge în urmă istoricul meteo?", a: "Această vizualizare se concentrează pe ultimele săptămâni de vreme zilnică pentru locul tău, evidențiind cele mai calde, mai reci și mai ploioase zile din acea perioadă, ca să vezi cum a decurs faza recentă." },
      { q: "Sunt date măsurate sau modelate?", a: "Valorile provin din reanaliză: o combinație de observații și un model meteo care produce o înregistrare coerentă pentru orice coordonată, chiar și acolo unde nu exista o stație. Este cea mai bună estimare disponibilă a ceea ce s-a întâmplat cu adevărat." },
      { q: "De unde provin datele?", a: "Valorile istorice sunt furnizate prin arhiva de reanaliză Open-Meteo pentru locația ta exactă." },
    ],
    hourly: [
      { q: "Câte ore acoperă prognoza orară?", a: "Acoperă următoarele 48 de ore în pași de o oră, cu temperatură, temperatură resimțită, probabilitatea și cantitatea de ploaie, vânt, rafale, presiune, umiditate, nori, vizibilitate și indice UV pentru fiecare oră." },
      { q: "Pot exporta datele orare?", a: "Da. Tabelul orar complet se exportă ca CSV, JSON, XML sau PDF, pentru a deschide valorile într-o foaie de calcul, a le integra în propriile analize sau a le tipări." },
      { q: "Cât de des se actualizează?", a: "Se actualizează automat din cea mai recentă rulare a modelului meteo numeric prin Open-Meteo pentru locația ta exactă." },
    ],
    longrange: [
      { q: "Cât de fiabilă este o prognoză pe 35 de zile?", a: "Primele zile sunt cele mai fiabile; acuratețea scade cu termenul. De aceea vizualizarea arată un ansamblu cu un con de încredere care se lărgește spre ziua 35 — tratează termenul îndepărtat ca o tendință, nu ca o prognoză precisă." },
      { q: "Ce înseamnă conul de încredere?", a: "Vizualizează incertitudinea prognozei: o bandă îngustă înseamnă că membrii ansamblului sunt în mare parte de acord, o bandă largă că diverg. Banda se lărgește în mod natural pe măsură ce termenul se îndepărtează." },
      { q: "De unde provin datele?", a: "Tendința ansamblului este calculată din date de modele meteo numerice prin Open-Meteo și se actualizează automat pentru locația ta exactă." },
    ],
    map: [
      { q: "Ce straturi poate afișa harta meteo?", a: "Suprapune un radar de precipitații animat plus straturi de vânt, temperatură și nori peste o hartă de bază mondială și interactivă, cu marcatoare de orașe pentru condițiile în timp real. Stilul hărții de bază și stratul meteo sunt axe independente pe care le poți combina liber." },
      { q: "Pot partaja o anumită vizualizare a hărții?", a: "Da. Stilul, stratul și orașele evidențiate sunt salvate în URL, astfel încât poți salva sau trimite un link care redeschide exact aceeași hartă." },
      { q: "De unde provin datele hărții?", a: "Straturile meteo și condițiile orașelor sunt calculate din date de modele meteo numerice prin Open-Meteo; harta de bază este o hartă vectorială standard." },
    ],
    outlook: [
      { q: "Ce arată această vizualizare?", a: "Arată o hartă meteo la scară de țară pe care o poți comuta între temperatură, precipitații, nori și vânt, plus o prognoză pe trei zile — azi, mâine și poimâine — cu maximele, minimele, condițiile și șansa de ploaie ale fiecărei zile pentru toată țara." },
      { q: "Pot crea un link către o anumită țară și zi?", a: "Da. Harta folosește URL-uri partajabile precum /weather-map-forecast/<țară> și /weather-map-forecast/<țară>/tomorrow, astfel încât orice vizualizare țară-și-zi poate fi salvată sau partajată." },
      { q: "Cât de departe merge prognoza?", a: "Harta și cardurile acoperă următoarele trei zile — azi, mâine și poimâine. Pentru un orizont mai lung folosește prognoza pe termen lung, iar pentru radar de ploaie în timp real, harta meteo." },
    ],
    severe: [
      { q: "De unde provin avertizările meteo oficiale?", a: "Alertele provin de la serviciile naționale — DWD (Germania), NWS (SUA), JMA (Japonia) și MeteoAlarm în toată Europa — cu semnale derivate în alte locuri. Fiecare alertă își arată gravitatea și fereastra de timp pe care o acoperă." },
      { q: "Este acesta un serviciu oficial de avertizare?", a: "Agregă și afișează avertizările oficiale alături de o citire a riscului bazată pe modele, pentru comoditate, dar pentru decizii vitale urmează întotdeauna îndrumările serviciului tău meteorologic național și ale autorităților locale." },
      { q: "Cât de des se actualizează?", a: "Se actualizează automat pentru locul tău, preluând cele mai recente alerte și recalculând riscul bazat pe modele din cea mai recentă rulare a modelului." },
    ],
    travel: [
      { q: "Cum decide vizualizarea pentru călătorii unde e vremea cea mai bună?", a: "Clasează orașe, plaje și stațiuni de schi după condițiile în timp real — căldură, soare, ploaie și vânt — folosind aceleași modele meteo numerice ca prognoza, astfel încât clasamentul reflectă situația actuală, nu mediile." },
      { q: "Pot compara destinații?", a: "Da. Poți așeza destinații candidate una lângă alta după criteriile care contează pentru o călătorie și vedea locuri din apropiere clasate după cât de plăcute sunt chiar acum." },
      { q: "De unde provin datele?", a: "Toate condițiile și clasamentele sunt calculate din date de modele meteo numerice prin Open-Meteo și se actualizează automat." },
    ],
    copilot: [
      { q: "Ce pot întreba copilotul meteo?", a: "Întreabă orice despre prognoză în limbaj obișnuit — dacă ai nevoie de umbrelă, cea mai bună zi pentru o treabă afară, când slăbește vântul — și răspunde direct din date de model în timp real pentru locul tău." },
      { q: "Se bazează răspunsurile pe date reale de prognoză?", a: "Da. Copilotul se bazează pe aceleași date de modele meteo numerice (prin Open-Meteo) ca restul aplicației, astfel încât răspunsurile reflectă prognoza actuală reală, nu presupuneri generice." },
      { q: "Oferă și recomandări?", a: "Alături de răspunsuri directe, oferă recomandări practice pentru ziua ta — precum cea mai bună fereastră pentru a ieși — deduse din prognoza actuală." },
    ],
  },
  sv: {
    "air-quality": [
      { q: "Vad betyder det europeiska luftkvalitetsindexet?", a: "Det väger samman de viktigaste föroreningarna till en enda skala från god till extremt dålig och gör flera halter till en läsbar hälsonivå." },
      { q: "Vilka föroreningar påverkar luftkvaliteten mest?", a: "Fina partiklar (PM2,5), marknära ozon och kvävedioxid är oftast de största faktorerna. Vyn visar var och en och lyfter fram det dominerande ämnet som sätter det samlade indexet." },
      { q: "Var kommer luftkvalitetsdata ifrån?", a: "Från den europeiska luftkvalitetsmodellen CAMS via Open-Meteo, som ger konsekventa globala modellskattningar i stället för att förlita sig på en enda närliggande mätstation." },
    ],
    pollen: [
      { q: "Vilka pollentyper täcker prognosen?", a: "Den följer de viktigaste allergiframkallande pollen – gräs, björk, al, gråbo, ambrosia och oliv – var och en med egen halt och risknivå, eftersom människor reagerar på olika växter." },
      { q: "Hur räknas pollenrisken fram?", a: "Halterna från den europeiska CAMS-modellen delas in i låg, måttlig, hög och mycket hög, så du får en risknivå du kan rätta dig efter i stället för ett rått tal som är svårt att tolka." },
      { q: "Var finns pollenprognosen?", a: "Data kommer från den europeiska CAMS-ensemblen, så täckningen är starkast i Europa; utanför det området visas prognosen inte i stället för att gissas." },
    ],
    aviation: [
      { q: "Vad betyder flygkategorierna VFR, MVFR, IFR och LIFR?", a: "De klassar flygförhållandena utifrån uppskattad molnbas och sikt: VFR är klart, MVFR marginellt, IFR kräver instrument och LIFR är mest begränsande. Tavlan visar alltid den mest begränsande av de två." },
      { q: "Hur uppskattas molnbas och sikt?", a: "De kommer från utdata ur numeriska vädermodeller via Open-Meteo: molnbasens höjd och horisontell sikt för din exakta plats. Det är modelluppskattningar för planering, inte en observerad METAR från flygfältet." },
      { q: "Ersätter detta en officiell flygväderbriefing?", a: "Nej. Det är ett planeringsstöd beräknat ur prognosmodeller. Skaffa alltid den officiella METAR-, TAF- och NOTAM-briefingen från din luftfartsmyndighet före flygning." },
      { q: "Var kommer data ifrån och hur ofta uppdateras de?", a: "De beräknas ur numeriska vädermodelldata via Open-Meteo och uppdateras automatiskt, och speglar den senaste tillgängliga modellkörningen för den valda platsen." },
    ],
    climate: [
      { q: "Vad är klimatnormaler?", a: "Klimatnormaler är långsiktiga medelvärden – vanligen över omkring 30 år – av temperatur, nederbörd och andra variabler för en plats. De beskriver de vanliga förhållandena för varje månad, till skillnad från en specifik prognos." },
      { q: "Hur skiljer sig detta från prognosen?", a: "Prognosen förutsäger det faktiska vädret de närmaste dagarna; klimatvyn visar de typiska, medelvärdesbildade förhållandena för varje månad. Använd klimatvyn för att planera månader i förväg och prognosen för de närmaste dagarna." },
      { q: "Var kommer klimatdata ifrån?", a: "De härleds ur reanalysdata (ERA5) via Open-Meteo, som kombinerar decennier av observationer och modellutdata till en sammanhängande långsiktig serie för vilken koordinat som helst." },
    ],
    history: [
      { q: "Hur långt tillbaka går väderhistoriken?", a: "Den här vyn fokuserar på de senaste veckornas dygnsvisa väder för din plats och lyfter fram periodens varmaste, kallaste och blötaste dagar, så att du ser hur den senaste fasen förlöpte." },
      { q: "Är detta uppmätta eller modellerade data?", a: "Värdena kommer från reanalys: en blandning av observationer och en vädermodell som ger en sammanhängande serie för vilken koordinat som helst, även där ingen station fanns. Det är den bästa tillgängliga uppskattningen av vad som faktiskt hände." },
      { q: "Var kommer data ifrån?", a: "De historiska värdena tillhandahålls via Open-Meteos reanalysarkiv för din exakta plats." },
    ],
    hourly: [
      { q: "Hur många timmar täcker timprognosen?", a: "Den täcker de kommande 48 timmarna i steg om en timme, med verklig och upplevd temperatur, regnsannolikhet och -mängd, vind, vindbyar, lufttryck, luftfuktighet, moln, sikt och UV-index för varje timme." },
      { q: "Kan jag exportera timdata?", a: "Ja. Hela timtabellen kan exporteras som CSV, JSON, XML eller PDF, så att du kan öppna värdena i ett kalkylark, mata in dem i dina egna analyser eller skriva ut dem." },
      { q: "Hur ofta uppdateras den?", a: "Den uppdateras automatiskt från den senaste numeriska vädermodellkörningen via Open-Meteo för din exakta plats." },
    ],
    longrange: [
      { q: "Hur tillförlitlig är en 35-dagarsprognos?", a: "De första dagarna är mest tillförlitliga; noggrannheten avtar med horisonten. Därför visar vyn en ensemble med en konfidenskon som vidgas mot dag 35 – behandla den avlägsna horisonten som en trend, inte en exakt förutsägelse." },
      { q: "Vad betyder konfidenskonen?", a: "Den visualiserar prognosens osäkerhet: ett smalt band betyder att ensemblemedlemmarna i stort sett är överens, ett brett att de går isär. Bandet vidgas naturligt ju längre fram horisonten når." },
      { q: "Var kommer data ifrån?", a: "Ensembletrenden beräknas ur numeriska vädermodelldata via Open-Meteo och uppdateras automatiskt för din exakta plats." },
    ],
    map: [
      { q: "Vilka lager kan väderkartan visa?", a: "Den lägger en animerad nederbördsradar plus lager för vind, temperatur och moln över en interaktiv världsomspännande baskarta, med stadsmarkörer för förhållanden i realtid. Baskartans stil och väderlagret är oberoende axlar som du fritt kan kombinera." },
      { q: "Kan jag dela en viss kartvy?", a: "Ja. Stil, lager och markerade städer sparas i URL:en, så att du kan spara eller skicka en länk som öppnar exakt samma karta igen." },
      { q: "Var kommer kartdata ifrån?", a: "Väderlagren och städernas förhållanden beräknas ur numeriska vädermodelldata via Open-Meteo; baskartan är en vanlig vektorkarta." },
    ],
    outlook: [
      { q: "Vad visar den här vyn?", a: "Den visar en rikstäckande väderkarta där du kan växla mellan temperatur, nederbörd, moln och vind, plus en tredagarsprognos – i dag, i morgon och i övermorgon – med varje dags max, min, förhållanden och regnrisk för hela landet." },
      { q: "Kan jag länka till ett visst land och en viss dag?", a: "Ja. Kartan använder delbara URL:er som /weather-map-forecast/<land> och /weather-map-forecast/<land>/tomorrow, så att vilken land-och-dag-vy som helst kan sparas eller delas." },
      { q: "Hur långt fram sträcker sig prognosen?", a: "Kartan och korten täcker de kommande tre dagarna – i dag, i morgon och i övermorgon. För en längre horisont använder du långtidsprognosen, och för regnradar i realtid väderkartan." },
    ],
    severe: [
      { q: "Var kommer de officiella vädervarningarna ifrån?", a: "Varningarna kommer från nationella tjänster – DWD (Tyskland), NWS (USA), JMA (Japan) och MeteoAlarm i hela Europa – med härledda signaler på andra håll. Varje varning visar sin allvarlighetsgrad och det tidsfönster den omfattar." },
      { q: "Är detta en officiell varningstjänst?", a: "Den samlar och visar officiella varningar vid sidan av en modellbaserad riskavläsning för bekvämlighets skull, men för livsavgörande beslut ska du alltid följa din nationella vädertjänsts och de lokala myndigheternas anvisningar." },
      { q: "Hur ofta uppdateras den?", a: "Den uppdateras automatiskt för din plats, hämtar de senaste varningarna och räknar om den modellbaserade risken från den senaste modellkörningen." },
    ],
    travel: [
      { q: "Hur avgör resvyn var vädret är bäst?", a: "Den rangordnar städer, stränder och skidorter efter förhållanden i realtid – värme, sol, regn och vind – med samma numeriska vädermodeller som prognosen, så att rangordningen speglar det aktuella läget och inte medelvärden." },
      { q: "Kan jag jämföra destinationer?", a: "Ja. Du kan ställa kandidatdestinationer sida vid sida efter det som spelar roll för en resa och se närliggande platser rangordnade efter hur behagliga de är just nu." },
      { q: "Var kommer data ifrån?", a: "Alla förhållanden och rangordningar beräknas ur numeriska vädermodelldata via Open-Meteo och uppdateras automatiskt." },
    ],
    copilot: [
      { q: "Vad kan jag fråga vädercopiloten?", a: "Fråga vad som helst om prognosen på vanligt språk – om du behöver paraply, bästa dagen för ett utomhusjobb, när vinden mojnar – och den svarar direkt utifrån modelldata i realtid för din plats." },
      { q: "Bygger svaren på verkliga prognosdata?", a: "Ja. Copiloten bygger på samma numeriska vädermodelldata (via Open-Meteo) som resten av appen, så att svaren speglar den verkliga aktuella prognosen och inte allmänna gissningar." },
      { q: "Ger den också rekommendationer?", a: "Vid sidan av direkta svar ger den praktiska rekommendationer för din dag – som bästa fönstret att ge sig ut – härledda ur den aktuella prognosen." },
    ],
  },
  el: {
    "air-quality": [
      { q: "Τι σημαίνει ο Ευρωπαϊκός Δείκτης Ποιότητας Αέρα;", a: "Συνδυάζει τους κύριους ρύπους σε μία κλίμακα από καλό έως εξαιρετικά κακό, μετατρέποντας πολλές συγκεντρώσεις σε ένα ευανάγνωστο επίπεδο υγείας." },
      { q: "Ποιοι ρύποι επηρεάζουν περισσότερο την ποιότητα του αέρα;", a: "Τα αιωρούμενα σωματίδια (PM2,5), το όζον στο έδαφος και το διοξείδιο του αζώτου είναι συνήθως οι βασικοί παράγοντες. Η προβολή δείχνει καθέναν και αναδεικνύει τον κυρίαρχο ρύπο που καθορίζει τον συνολικό δείκτη." },
      { q: "Από πού προέρχονται τα δεδομένα ποιότητας αέρα;", a: "Από το ευρωπαϊκό μοντέλο ποιότητας αέρα CAMS μέσω Open-Meteo, που δίνει συνεπείς παγκόσμιες εκτιμήσεις αντί να βασίζεται σε έναν μόνο κοντινό σταθμό μέτρησης." },
    ],
    pollen: [
      { q: "Ποιους τύπους γύρης καλύπτει η πρόγνωση;", a: "Παρακολουθεί τις βασικές αλλεργιογόνες γύρεις — αγρωστώδη, σημύδα, σκλήθρα, αρτεμισία, αμβροσία και ελιά — καθεμία με δική της συγκέντρωση και επίπεδο κινδύνου, καθώς ο καθένας αντιδρά σε διαφορετικά φυτά." },
      { q: "Πώς υπολογίζεται το επίπεδο κινδύνου γύρης;", a: "Οι συγκεντρώσεις κόκκων από το ευρωπαϊκό μοντέλο CAMS κατατάσσονται σε χαμηλό, μέτριο, υψηλό και πολύ υψηλό, ώστε να έχετε αξιοποιήσιμο κίνδυνο αντί για δυσνόητο ακατέργαστο αριθμό." },
      { q: "Πού είναι διαθέσιμη η πρόγνωση γύρης;", a: "Τα δεδομένα προέρχονται από το ευρωπαϊκό σύνολο CAMS, οπότε η κάλυψη είναι ισχυρότερη στην Ευρώπη· εκτός αυτού του χώρου η πρόγνωση δεν εμφανίζεται αντί να εικάζεται." },
    ],
    aviation: [
      { q: "Τι σημαίνουν οι κατηγορίες πτήσης VFR, MVFR, IFR και LIFR;", a: "Κατηγοριοποιούν τις συνθήκες πτήσης με βάση την εκτιμώμενη βάση των νεφών και την ορατότητα: VFR είναι καθαρά, MVFR οριακά, IFR απαιτεί όργανα και LIFR είναι το πιο περιοριστικό. Ο πίνακας δείχνει πάντα το πιο περιοριστικό από τα δύο." },
      { q: "Πώς εκτιμώνται η βάση των νεφών και η ορατότητα;", a: "Προέρχονται από τα αποτελέσματα αριθμητικών μοντέλων καιρού μέσω Open-Meteo: ύψος βάσης νεφών και οριζόντια ορατότητα για την ακριβή σας τοποθεσία. Είναι εκτιμήσεις μοντέλου για σχεδιασμό, όχι παρατηρημένο METAR του αεροδρομίου." },
      { q: "Αντικαθιστά αυτό ένα επίσημο αεροπορικό μετεωρολογικό briefing;", a: "Όχι. Είναι ένα βοήθημα σχεδιασμού που υπολογίζεται από προγνωστικά μοντέλα. Λαμβάνετε πάντα το επίσημο briefing METAR, TAF και NOTAM από την αεροπορική σας αρχή πριν την πτήση." },
      { q: "Από πού προέρχονται τα δεδομένα και πόσο συχνά ενημερώνονται;", a: "Υπολογίζονται από δεδομένα αριθμητικών μοντέλων καιρού μέσω Open-Meteo και ενημερώνονται αυτόματα, αντικατοπτρίζοντας την πιο πρόσφατη διαθέσιμη εκτέλεση μοντέλου για τον επιλεγμένο τόπο." },
    ],
    climate: [
      { q: "Τι είναι οι κλιματικές κανονικές τιμές;", a: "Οι κλιματικές κανονικές τιμές είναι μακροχρόνιοι μέσοι όροι — συνήθως περίπου 30 ετών — θερμοκρασίας, βροχόπτωσης και άλλων μεταβλητών για έναν τόπο. Περιγράφουν τις συνήθεις συνθήκες κάθε μήνα, σε αντίθεση με μια συγκεκριμένη πρόγνωση." },
      { q: "Σε τι διαφέρει από την πρόγνωση;", a: "Η πρόγνωση προβλέπει τον πραγματικό καιρό των επόμενων ημερών· η προβολή κλίματος δείχνει τις τυπικές, μέσες συνθήκες κάθε μήνα. Χρησιμοποιήστε την προβολή κλίματος για σχεδιασμό μήνες μπροστά και την πρόγνωση για τις επόμενες ημέρες." },
      { q: "Από πού προέρχονται τα κλιματικά δεδομένα;", a: "Προκύπτουν από δεδομένα επανανάλυσης (ERA5) μέσω Open-Meteo, τα οποία συνδυάζουν δεκαετίες παρατηρήσεων και αποτελεσμάτων μοντέλων σε μια συνεκτική μακροχρόνια σειρά για οποιαδήποτε συντεταγμένη." },
    ],
    history: [
      { q: "Πόσο πίσω φτάνει το ιστορικό καιρού;", a: "Αυτή η προβολή επικεντρώνεται στις τελευταίες εβδομάδες ημερήσιου καιρού για τον τόπο σας, αναδεικνύοντας τις πιο ζεστές, πιο ψυχρές και πιο βροχερές ημέρες αυτής της περιόδου, ώστε να δείτε πώς εξελίχθηκε η πρόσφατη φάση." },
      { q: "Είναι μετρημένα ή μοντελοποιημένα δεδομένα;", a: "Οι τιμές προέρχονται από επανανάλυση: έναν συνδυασμό παρατηρήσεων και ενός μοντέλου καιρού που παράγει μια συνεκτική σειρά για οποιαδήποτε συντεταγμένη, ακόμη κι εκεί όπου δεν υπήρχε σταθμός. Είναι η καλύτερη διαθέσιμη εκτίμηση του τι πραγματικά συνέβη." },
      { q: "Από πού προέρχονται τα δεδομένα;", a: "Οι ιστορικές τιμές παρέχονται μέσω του αρχείου επανανάλυσης του Open-Meteo για την ακριβή σας τοποθεσία." },
    ],
    hourly: [
      { q: "Πόσες ώρες καλύπτει η ωριαία πρόγνωση;", a: "Καλύπτει τις επόμενες 48 ώρες σε βήματα μίας ώρας, με θερμοκρασία, αισθητή θερμοκρασία, πιθανότητα και ποσότητα βροχής, άνεμο, ριπές, πίεση, υγρασία, νέφωση, ορατότητα και δείκτη UV για κάθε ώρα." },
      { q: "Μπορώ να εξαγάγω τα ωριαία δεδομένα;", a: "Ναι. Ο πλήρης ωριαίος πίνακας εξάγεται σε CSV, JSON, XML ή PDF, ώστε να ανοίξετε τις τιμές σε υπολογιστικό φύλλο, να τις εντάξετε στις δικές σας αναλύσεις ή να τις εκτυπώσετε." },
      { q: "Πόσο συχνά ενημερώνεται;", a: "Ενημερώνεται αυτόματα από την πιο πρόσφατη εκτέλεση του αριθμητικού μοντέλου καιρού μέσω Open-Meteo για την ακριβή σας τοποθεσία." },
    ],
    longrange: [
      { q: "Πόσο αξιόπιστη είναι μια πρόγνωση 35 ημερών;", a: "Οι πρώτες ημέρες είναι οι πιο αξιόπιστες· η ακρίβεια μειώνεται με τον ορίζοντα. Γι' αυτό η προβολή δείχνει ένα σύνολο με κώνο εμπιστοσύνης που διευρύνεται προς την 35η ημέρα — αντιμετωπίστε τον μακρινό ορίζοντα ως τάση, όχι ως ακριβή πρόβλεψη." },
      { q: "Τι σημαίνει ο κώνος εμπιστοσύνης;", a: "Απεικονίζει την αβεβαιότητα της πρόγνωσης: μια στενή ζώνη σημαίνει ότι τα μέλη του συνόλου συμφωνούν σε μεγάλο βαθμό, μια ευρεία ότι αποκλίνουν. Η ζώνη διευρύνεται φυσικά όσο απομακρύνεται ο ορίζοντας." },
      { q: "Από πού προέρχονται τα δεδομένα;", a: "Η τάση του συνόλου υπολογίζεται από δεδομένα αριθμητικών μοντέλων καιρού μέσω Open-Meteo και ενημερώνεται αυτόματα για την ακριβή σας τοποθεσία." },
    ],
    map: [
      { q: "Ποιες στρώσεις μπορεί να δείξει ο χάρτης καιρού;", a: "Επικαλύπτει ένα κινούμενο ραντάρ βροχόπτωσης καθώς και στρώσεις ανέμου, θερμοκρασίας και νεφών πάνω σε έναν διαδραστικό παγκόσμιο βασικό χάρτη, με δείκτες πόλεων για τις συνθήκες σε πραγματικό χρόνο. Το στυλ του βασικού χάρτη και η στρώση καιρού είναι ανεξάρτητοι άξονες που μπορείτε να συνδυάσετε ελεύθερα." },
      { q: "Μπορώ να κοινοποιήσω μια συγκεκριμένη προβολή του χάρτη;", a: "Ναι. Το στυλ, η στρώση και οι επισημασμένες πόλεις αποθηκεύονται στη διεύθυνση URL, ώστε να μπορείτε να αποθηκεύσετε ή να στείλετε έναν σύνδεσμο που ανοίγει ξανά ακριβώς τον ίδιο χάρτη." },
      { q: "Από πού προέρχονται τα δεδομένα του χάρτη;", a: "Οι στρώσεις καιρού και οι συνθήκες των πόλεων υπολογίζονται από δεδομένα αριθμητικών μοντέλων καιρού μέσω Open-Meteo· ο βασικός χάρτης είναι ένας τυπικός διανυσματικός χάρτης." },
    ],
    outlook: [
      { q: "Τι δείχνει αυτή η προβολή;", a: "Δείχνει έναν χάρτη καιρού σε κλίμακα χώρας που μπορείτε να εναλλάσσετε ανάμεσα σε θερμοκρασία, βροχόπτωση, νέφωση και άνεμο, καθώς και μια τριήμερη πρόγνωση — σήμερα, αύριο και μεθαύριο — με τις μέγιστες, ελάχιστες, συνθήκες και πιθανότητα βροχής κάθε ημέρας για ολόκληρη τη χώρα." },
      { q: "Μπορώ να συνδεθώ με μια συγκεκριμένη χώρα και ημέρα;", a: "Ναι. Ο χάρτης χρησιμοποιεί διευθύνσεις URL προς κοινοποίηση όπως /weather-map-forecast/<χώρα> και /weather-map-forecast/<χώρα>/tomorrow, ώστε οποιαδήποτε προβολή χώρας-και-ημέρας να μπορεί να αποθηκευτεί ή να κοινοποιηθεί." },
      { q: "Πόσο μακριά φτάνει η πρόγνωση;", a: "Ο χάρτης και οι κάρτες καλύπτουν τις επόμενες τρεις ημέρες — σήμερα, αύριο και μεθαύριο. Για μεγαλύτερο ορίζοντα χρησιμοποιήστε τη μακροπρόθεσμη πρόγνωση και για ζωντανό ραντάρ βροχής τον χάρτη καιρού." },
    ],
    severe: [
      { q: "Από πού προέρχονται οι επίσημες προειδοποιήσεις καιρού;", a: "Οι προειδοποιήσεις προέρχονται από εθνικές υπηρεσίες — DWD (Γερμανία), NWS (ΗΠΑ), JMA (Ιαπωνία) και MeteoAlarm σε όλη την Ευρώπη — με παραγόμενα σήματα αλλού. Κάθε προειδοποίηση δείχνει τη σοβαρότητά της και το χρονικό παράθυρο που καλύπτει." },
      { q: "Είναι αυτό μια επίσημη υπηρεσία προειδοποιήσεων;", a: "Για ευκολία συγκεντρώνει και εμφανίζει επίσημες προειδοποιήσεις μαζί με μια εκτίμηση κινδύνου βασισμένη σε μοντέλα, αλλά για αποφάσεις ζωτικής σημασίας ακολουθείτε πάντα τις οδηγίες της εθνικής σας μετεωρολογικής υπηρεσίας και των τοπικών αρχών." },
      { q: "Πόσο συχνά ενημερώνεται;", a: "Ενημερώνεται αυτόματα για τον τόπο σας, λαμβάνοντας τις πιο πρόσφατες προειδοποιήσεις και υπολογίζοντας εκ νέου τον κίνδυνο βασισμένο σε μοντέλα από την πιο πρόσφατη εκτέλεση μοντέλου." },
    ],
    travel: [
      { q: "Πώς αποφασίζει η προβολή ταξιδιών πού είναι ο καλύτερος καιρός;", a: "Κατατάσσει πόλεις, παραλίες και χιονοδρομικά κέντρα με βάση τις συνθήκες σε πραγματικό χρόνο — ζέστη, ήλιο, βροχή και άνεμο — χρησιμοποιώντας τα ίδια αριθμητικά μοντέλα καιρού με την πρόγνωση, ώστε η κατάταξη να αντικατοπτρίζει την τρέχουσα κατάσταση και όχι μέσους όρους." },
      { q: "Μπορώ να συγκρίνω προορισμούς;", a: "Ναι. Μπορείτε να βάλετε υποψήφιους προορισμούς δίπλα δίπλα με βάση τα κριτήρια που μετρούν για ένα ταξίδι και να δείτε κοντινά μέρη κατατεταγμένα με βάση το πόσο ευχάριστα είναι αυτή τη στιγμή." },
      { q: "Από πού προέρχονται τα δεδομένα;", a: "Όλες οι συνθήκες και οι κατατάξεις υπολογίζονται από δεδομένα αριθμητικών μοντέλων καιρού μέσω Open-Meteo και ενημερώνονται αυτόματα." },
    ],
    copilot: [
      { q: "Τι μπορώ να ρωτήσω τον συγκυβερνήτη καιρού;", a: "Ρωτήστε οτιδήποτε για την πρόγνωση σε καθημερινή γλώσσα — αν χρειάζεστε ομπρέλα, την καλύτερη μέρα για μια εργασία σε εξωτερικό χώρο, πότε κοπάζει ο άνεμος — και απαντά απευθείας από δεδομένα μοντέλου σε πραγματικό χρόνο για τον τόπο σας." },
      { q: "Βασίζονται οι απαντήσεις σε πραγματικά δεδομένα πρόγνωσης;", a: "Ναι. Ο συγκυβερνήτης στηρίζεται στα ίδια δεδομένα αριθμητικών μοντέλων καιρού (μέσω Open-Meteo) με την υπόλοιπη εφαρμογή, ώστε οι απαντήσεις να αντικατοπτρίζουν την πραγματική τρέχουσα πρόγνωση και όχι γενικές εικασίες." },
      { q: "Δίνει και συστάσεις;", a: "Δίπλα στις άμεσες απαντήσεις, προσφέρει πρακτικές συστάσεις για τη μέρα σας — όπως το καλύτερο χρονικό παράθυρο για να βγείτε — που προκύπτουν από την τρέχουσα πρόγνωση." },
    ],
  },
  sk: {
    "air-quality": [
      { q: "Čo znamená európsky index kvality ovzdušia?", a: "Spája hlavné znečisťujúce látky do jednej stupnice od dobrej po extrémne zlú a prevádza niekoľko koncentrácií na jedinú čitateľnú zdravotnú úroveň." },
      { q: "Ktoré látky ovplyvňujú kvalitu ovzdušia najviac?", a: "Jemné častice (PM2,5), prízemný ozón a oxid dusičitý bývajú hlavnými faktormi. Pohľad ukazuje každú z nich a zvýrazňuje prevládajúcu látku, ktorá určuje celkový index." },
      { q: "Odkiaľ pochádzajú dáta o kvalite ovzdušia?", a: "Z európskeho modelu kvality ovzdušia CAMS cez Open-Meteo, ktorý poskytuje konzistentné globálne modelové odhady namiesto spoliehania sa na jedinú blízku meraciu stanicu." },
    ],
    pollen: [
      { q: "Ktoré druhy peľu predpoveď zahŕňa?", a: "Sleduje hlavné alergénne peľy – trávy, brezu, jelšu, palinu, ambróziu a olivovník – každý s vlastnou koncentráciou a úrovňou rizika, pretože ľudia reagujú na rôzne rastliny." },
      { q: "Ako sa určuje úroveň peľového rizika?", a: "Koncentrácie zŕn z európskeho modelu CAMS sa delia na nízku, strednú, vysokú a veľmi vysokú, takže dostanete použiteľné riziko namiesto surového čísla, ktoré sa ťažko vykladá." },
      { q: "Kde je peľová predpoveď dostupná?", a: "Dáta pochádzajú z európskeho ansámblu CAMS, takže pokrytie je najsilnejšie v Európe; mimo tejto oblasti sa predpoveď radšej nezobrazí, než aby sa odhadovala." },
    ],
    aviation: [
      { q: "Čo znamenajú letové kategórie VFR, MVFR, IFR a LIFR?", a: "Klasifikujú letové podmienky podľa odhadovanej základne oblačnosti a dohľadnosti: VFR je jasno, MVFR hraničné, IFR vyžaduje prístroje a LIFR je najviac obmedzujúce. Panel vždy zobrazuje obmedzujúcejšiu z oboch." },
      { q: "Ako sa odhaduje základňa oblačnosti a dohľadnosť?", a: "Pochádzajú z výstupov numerických modelov počasia cez Open-Meteo: výška základne oblakov a horizontálna dohľadnosť pre vašu presnú polohu. Sú to modelové odhady na plánovanie, nie pozorovaný METAR z letiska." },
      { q: "Nahrádza to oficiálny letecký meteorologický briefing?", a: "Nie. Je to pomôcka na plánovanie vypočítaná z predpovedných modelov. Pred letom si vždy vyžiadajte oficiálny briefing METAR, TAF a NOTAM od príslušných leteckých služieb." },
      { q: "Odkiaľ pochádzajú údaje a ako často sa aktualizujú?", a: "Počítajú sa z údajov numerických modelov počasia cez Open-Meteo a aktualizujú sa automaticky, pričom odrážajú najnovší dostupný beh modelu pre zvolené miesto." },
    ],
    climate: [
      { q: "Čo sú klimatické normály?", a: "Klimatické normály sú dlhodobé priemery – zvyčajne za približne 30 rokov – teploty, zrážok a ďalších premenných pre miesto. Opisujú zvyčajné podmienky každého mesiaca, na rozdiel od konkrétnej predpovede." },
      { q: "Čím sa to líši od predpovede?", a: "Predpoveď opisuje očakávané počasie na najbližšie dni; zobrazenie klímy ukazuje typické, spriemerované podmienky každého mesiaca. Zobrazenie klímy použite na plánovanie mesiace vopred a predpoveď na najbližšie dni." },
      { q: "Odkiaľ pochádzajú klimatické údaje?", a: "Sú odvodené z reanalyzovaných údajov (ERA5) cez Open-Meteo, ktoré spájajú desaťročia pozorovaní a modelových výstupov do súvislého dlhodobého záznamu pre ľubovoľné súradnice." },
    ],
    history: [
      { q: "Ako ďaleko dozadu siaha história počasia?", a: "Toto zobrazenie sa sústreďuje na posledné týždne denného počasia pre vaše miesto a zvýrazňuje najteplejšie, najchladnejšie a najdaždivejšie dni tohto obdobia, aby ste videli, ako prebehla nedávna fáza." },
      { q: "Sú to namerané, alebo modelované údaje?", a: "Hodnoty pochádzajú z reanalýzy: kombinácie pozorovaní a modelu počasia, ktorá poskytuje súvislý záznam pre ľubovoľné súradnice, aj tam, kde nebola stanica. Je to najlepší dostupný odhad toho, čo sa naozaj stalo." },
      { q: "Odkiaľ pochádzajú údaje?", a: "Historické hodnoty sa poskytujú cez reanalyzačný archív Open-Meteo pre vašu presnú polohu." },
    ],
    hourly: [
      { q: "Koľko hodín pokrýva hodinová predpoveď?", a: "Pokrýva najbližších 48 hodín v hodinových krokoch, s teplotou, pocitovou teplotou, pravdepodobnosťou a množstvom dažďa, vetrom, nárazmi, tlakom, vlhkosťou, oblačnosťou, dohľadnosťou a UV indexom pre každú hodinu." },
      { q: "Môžem exportovať hodinové údaje?", a: "Áno. Úplnú hodinovú tabuľku možno exportovať do CSV, JSON, XML alebo PDF – hodnoty tak otvoríte v tabuľkovom procesore, zapojíte do vlastných analýz alebo vytlačíte." },
      { q: "Ako často sa aktualizuje?", a: "Aktualizuje sa automaticky z najnovšieho behu numerického modelu počasia cez Open-Meteo pre vašu presnú polohu." },
    ],
    longrange: [
      { q: "Nakoľko spoľahlivá je predpoveď na 35 dní?", a: "Prvé dni sú najspoľahlivejšie; presnosť s horizontom klesá. Preto zobrazenie ukazuje ansámbel s kužeľom spoľahlivosti, ktorý sa rozširuje smerom k 35. dňu – vzdialený horizont berte ako trend, nie ako presnú predpoveď." },
      { q: "Čo znamená kužeľ spoľahlivosti?", a: "Zobrazuje neistotu predpovede: úzky pás znamená, že členovia ansámblu sa väčšinou zhodujú, široký, že sa rozchádzajú. Pás sa prirodzene rozširuje, ako sa horizont vzďaľuje." },
      { q: "Odkiaľ pochádzajú údaje?", a: "Trend ansámblu sa počíta z údajov numerických modelov počasia cez Open-Meteo a aktualizuje sa automaticky pre vašu presnú polohu." },
    ],
    map: [
      { q: "Aké vrstvy môže mapa počasia zobraziť?", a: "Prekrýva animovaný zrážkový radar plus vrstvy vetra, teploty a oblačnosti na interaktívnej celosvetovej základnej mape, so značkami miest pre podmienky v reálnom čase. Štýl základnej mapy a poveternostná vrstva sú nezávislé osi, ktoré môžete ľubovoľne kombinovať." },
      { q: "Môžem zdieľať konkrétny pohľad na mapu?", a: "Áno. Štýl, vrstva a zvýraznené mestá sa ukladajú do adresy URL, takže môžete uložiť alebo poslať odkaz, ktorý znova otvorí presne tú istú mapu." },
      { q: "Odkiaľ pochádzajú údaje mapy?", a: "Poveternostné vrstvy a podmienky miest sa počítajú z údajov numerických modelov počasia cez Open-Meteo; základná mapa je štandardná vektorová mapa." },
    ],
    outlook: [
      { q: "Čo ukazuje táto stránka?", a: "Zobrazuje celoštátnu mapu počasia, ktorú môžete prepínať medzi teplotou, zrážkami, oblačnosťou a vetrom, plus trojdňovú predpoveď – dnes, zajtra a pozajtra – s maximami, minimami, podmienkami a šancou na dážď každého dňa pre celú krajinu." },
      { q: "Môžem odkázať na konkrétnu krajinu a deň?", a: "Áno. Mapa používa zdieľateľné adresy URL ako /weather-map-forecast/<krajina> a /weather-map-forecast/<krajina>/tomorrow, takže ľubovoľný pohľad krajiny a dňa možno uložiť alebo zdieľať." },
      { q: "Ako ďaleko siaha predpoveď?", a: "Mapa a karty pokrývajú najbližšie tri dni – dnes, zajtra a pozajtra. Pre dlhší horizont použite dlhodobú predpoveď a pre zrážkový radar v reálnom čase mapu počasia." },
    ],
    severe: [
      { q: "Odkiaľ pochádzajú oficiálne výstrahy počasia?", a: "Výstrahy pochádzajú z národných služieb – DWD (Nemecko), NWS (USA), JMA (Japonsko) a MeteoAlarm v celej Európe – s odvodenými signálmi inde. Každá výstraha zobrazuje svoju závažnosť a časové okno, ktoré pokrýva." },
      { q: "Je to oficiálna výstražná služba?", a: "Pre pohodlie agreguje a zobrazuje oficiálne výstrahy popri modelovom odhade rizika, ale pri rozhodnutiach, pri ktorých ide o život, sa vždy riaďte pokynmi svojej národnej meteorologickej služby a miestnych úradov." },
      { q: "Ako často sa aktualizuje?", a: "Aktualizuje sa automaticky pre vaše miesto, načítava najnovšie výstrahy a prepočítava modelové riziko z najnovšieho behu modelu." },
    ],
    travel: [
      { q: "Ako cestovné zobrazenie rozhoduje, kde je najlepšie počasie?", a: "Zoraďuje mestá, pláže a lyžiarske strediská podľa podmienok v reálnom čase – teplo, slnko, dážď a vietor – pomocou rovnakých numerických modelov počasia ako predpoveď, takže rebríček odráža aktuálnu situáciu, nie priemery." },
      { q: "Môžem porovnať ciele?", a: "Áno. Zvažované ciele môžete postaviť vedľa seba podľa kritérií dôležitých pre cestu a vidieť blízke miesta zoradené podľa toho, aké príjemné sú práve teraz." },
      { q: "Odkiaľ pochádzajú údaje?", a: "Všetky podmienky a rebríčky sa počítajú z údajov numerických modelov počasia cez Open-Meteo a aktualizujú sa automaticky." },
    ],
    copilot: [
      { q: "Na čo sa môžem spýtať kopilota počasia?", a: "Spýtajte sa na čokoľvek o predpovedi bežným jazykom – či potrebujete dáždnik, najlepší deň na prácu vonku, kedy vietor zoslabne – a odpovie priamo z údajov modelu v reálnom čase pre vaše miesto." },
      { q: "Sú odpovede založené na skutočných predpovedných údajoch?", a: "Áno. Kopilot sa opiera o rovnaké údaje numerických modelov počasia (cez Open-Meteo) ako zvyšok aplikácie, takže odpovede odrážajú skutočnú aktuálnu predpoveď, nie všeobecné dohady." },
      { q: "Dáva aj odporúčania?", a: "Popri priamych odpovediach ponúka praktické odporúčania na váš deň – napríklad najvhodnejší čas na odchod – odvodené z aktuálnej predpovede." },
    ],
  },
  cs: {
    "air-quality": [
      { q: "Co znamená Evropský index kvality ovzduší?", a: "Spojuje hlavní znečišťující látky do jedné stupnice od dobré po extrémně špatnou a převádí několik koncentrací na jedinou čitelnou zdravotní úroveň." },
      { q: "Které látky ovlivňují kvalitu ovzduší nejvíce?", a: "Jemné částice (PM2,5), přízemní ozon a oxid dusičitý bývají hlavními faktory. Pohled ukazuje každou z nich a zvýrazňuje převládající látku, která určuje celkový index." },
      { q: "Odkud pocházejí data o kvalitě ovzduší?", a: "Z evropského modelu kvality ovzduší CAMS přes Open-Meteo, který poskytuje konzistentní globální modelové odhady místo spoléhání na jedinou blízkou měřicí stanici." },
    ],
    pollen: [
      { q: "Které druhy pylu předpověď zahrnuje?", a: "Sleduje hlavní alergenní pyly – trávy, břízu, olši, pelyněk, ambrózii a olivovník – každý s vlastní koncentrací a úrovní rizika, protože lidé reagují na různé rostliny." },
      { q: "Jak se určuje úroveň pylového rizika?", a: "Koncentrace zrn z evropského modelu CAMS se dělí na nízkou, střední, vysokou a velmi vysokou, takže dostanete použitelné riziko místo surového čísla, které se těžko vykládá." },
      { q: "Kde je pylová předpověď dostupná?", a: "Data pocházejí z evropského ansámblu CAMS, takže pokrytí je nejsilnější v Evropě; mimo tuto oblast se předpověď raději nezobrazí, než aby se odhadovala." },
    ],
    aviation: [
      { q: "Co znamenají letové kategorie VFR, MVFR, IFR a LIFR?", a: "Klasifikují letové podmínky podle odhadnuté základny oblačnosti a dohlednosti: VFR je jasno, MVFR mezní, IFR vyžaduje přístroje a LIFR je nejvíce omezující. Panel vždy zobrazuje omezenější ze dvou." },
      { q: "Jak se odhaduje základna oblačnosti a dohlednost?", a: "Pocházejí z výstupů numerických modelů počasí přes Open-Meteo: výška základny oblaků a horizontální dohlednost pro vaši přesnou polohu. Jsou to modelové odhady pro plánování, ne pozorovaný METAR z letiště." },
      { q: "Nahrazuje to oficiální letecký meteorologický briefing?", a: "Ne. Je to pomůcka pro plánování vypočítaná z předpovědních modelů. Před letem si vždy vyžádejte oficiální briefing METAR, TAF a NOTAM od příslušného leteckého úřadu." },
      { q: "Odkud data pocházejí a jak často se aktualizují?", a: "Počítají se z dat numerických modelů počasí přes Open-Meteo a aktualizují se automaticky, přičemž odrážejí nejnovější dostupný běh modelu pro zvolené místo." },
    ],
    climate: [
      { q: "Co jsou klimatické normály?", a: "Klimatické normály jsou dlouhodobé průměry – obvykle za přibližně 30 let – teploty, srážek a dalších proměnných pro místo. Popisují obvyklé podmínky každého měsíce, na rozdíl od konkrétní předpovědi." },
      { q: "Čím se to liší od předpovědi?", a: "Předpověď popisuje očekávané počasí nejbližších dnů; zobrazení klimatu ukazuje typické, zprůměrované podmínky každého měsíce. Zobrazení klimatu použijte pro plánování měsíce dopředu a předpověď pro nejbližší dny." },
      { q: "Odkud pocházejí klimatická data?", a: "Jsou odvozena z reanalyzovaných dat (ERA5) přes Open-Meteo, která spojují desetiletí pozorování a modelových výstupů do souvislého dlouhodobého záznamu pro libovolné souřadnice." },
    ],
    history: [
      { q: "Jak daleko zpět sahá historie počasí?", a: "Toto zobrazení se soustředí na poslední týdny denního počasí pro vaše místo a zvýrazňuje nejteplejší, nejchladnější a nejdeštivější dny tohoto období, abyste viděli, jak proběhla nedávná fáze." },
      { q: "Jsou to naměřená, nebo modelovaná data?", a: "Hodnoty pocházejí z reanalýzy: kombinace pozorování a modelu počasí, která poskytuje souvislý záznam pro libovolné souřadnice, i tam, kde nebyla stanice. Je to nejlepší dostupný odhad toho, co se skutečně stalo." },
      { q: "Odkud data pocházejí?", a: "Historické hodnoty se poskytují přes reanalyzační archiv Open-Meteo pro vaši přesnou polohu." },
    ],
    hourly: [
      { q: "Kolik hodin pokrývá hodinová předpověď?", a: "Pokrývá nejbližších 48 hodin v hodinových krocích, s teplotou, pocitovou teplotou, pravděpodobností a množstvím deště, větrem, nárazy, tlakem, vlhkostí, oblačností, dohledností a UV indexem pro každou hodinu." },
      { q: "Mohu exportovat hodinová data?", a: "Ano. Úplnou hodinovou tabulku lze exportovat do CSV, JSON, XML nebo PDF – hodnoty tak otevřete v tabulkovém procesoru, zapojíte do vlastních analýz nebo vytisknete." },
      { q: "Jak často se aktualizuje?", a: "Aktualizuje se automaticky z nejnovějšího běhu numerického modelu počasí přes Open-Meteo pro vaši přesnou polohu." },
    ],
    longrange: [
      { q: "Jak spolehlivá je předpověď na 35 dní?", a: "První dny jsou nejspolehlivější; přesnost s horizontem klesá. Proto zobrazení ukazuje ansámbl s kuželem spolehlivosti, který se rozšiřuje směrem k 35. dni – vzdálený horizont berte jako trend, ne jako přesnou předpověď." },
      { q: "Co znamená kužel spolehlivosti?", a: "Zobrazuje nejistotu předpovědi: úzký pás znamená, že členové ansámblu se většinou shodují, široký, že se rozcházejí. Pás se přirozeně rozšiřuje, jak se horizont vzdaluje." },
      { q: "Odkud data pocházejí?", a: "Trend ansámblu se počítá z dat numerických modelů počasí přes Open-Meteo a aktualizuje se automaticky pro vaši přesnou polohu." },
    ],
    map: [
      { q: "Jaké vrstvy může mapa počasí zobrazit?", a: "Překrývá animovaný srážkový radar plus vrstvy větru, teploty a oblačnosti na interaktivní celosvětové základní mapě, se značkami měst pro podmínky v reálném čase. Styl základní mapy a povětrnostní vrstva jsou nezávislé osy, které můžete libovolně kombinovat." },
      { q: "Mohu sdílet konkrétní pohled na mapu?", a: "Ano. Styl, vrstva a zvýrazněná města se ukládají do adresy URL, takže můžete uložit nebo poslat odkaz, který znovu otevře přesně tutéž mapu." },
      { q: "Odkud pocházejí data mapy?", a: "Povětrnostní vrstvy a podmínky měst se počítají z dat numerických modelů počasí přes Open-Meteo; základní mapa je standardní vektorová mapa." },
    ],
    outlook: [
      { q: "Co ukazuje toto zobrazení?", a: "Zobrazuje celostátní mapu počasí, kterou můžete přepínat mezi teplotou, srážkami, oblačností a větrem, plus třídenní předpověď – dnes, zítra a pozítří – s maximy, minimy, podmínkami a pravděpodobností deště každého dne pro celou zemi." },
      { q: "Mohu odkázat na konkrétní zemi a den?", a: "Ano. Mapa používá sdílitelné adresy URL jako /weather-map-forecast/<země> a /weather-map-forecast/<země>/tomorrow, takže libovolný pohled země a dne lze uložit nebo sdílet." },
      { q: "Jak daleko předpověď sahá?", a: "Mapa a karty pokrývají nejbližší tři dny – dnes, zítra a pozítří. Pro delší horizont použijte dlouhodobou předpověď a pro srážkový radar v reálném čase mapu počasí." },
    ],
    severe: [
      { q: "Odkud pocházejí oficiální výstrahy počasí?", a: "Výstrahy pocházejí z národních služeb – DWD (Německo), NWS (USA), JMA (Japonsko) a MeteoAlarm po celé Evropě – s odvozenými signály jinde. Každá výstraha zobrazuje svou závažnost a časové okno, které pokrývá." },
      { q: "Je to oficiální výstražná služba?", a: "Pro pohodlí agreguje a zobrazuje oficiální výstrahy vedle modelového odhadu rizika, ale u rozhodnutí, kde jde o život, se vždy řiďte pokyny své národní meteorologické služby a místních úřadů." },
      { q: "Jak často se aktualizuje?", a: "Aktualizuje se automaticky pro vaše místo, načítá nejnovější výstrahy a přepočítává modelové riziko z nejnovějšího běhu modelu." },
    ],
    travel: [
      { q: "Jak cestovní zobrazení rozhoduje, kde je nejlepší počasí?", a: "Řadí města, pláže a lyžařská střediska podle podmínek v reálném čase – teplo, slunce, déšť a vítr – pomocí stejných numerických modelů počasí jako předpověď, takže žebříček odráží aktuální situaci, ne průměry." },
      { q: "Mohu porovnat cíle?", a: "Ano. Vybrané cíle můžete porovnat vedle sebe podle kritérií důležitých pro cestu a vidět blízká místa seřazená podle toho, jak příjemná jsou právě teď." },
      { q: "Odkud data pocházejí?", a: "Všechny podmínky a žebříčky se počítají z dat numerických modelů počasí přes Open-Meteo a aktualizují se automaticky." },
    ],
    copilot: [
      { q: "Na co se mohu zeptat kopilota počasí?", a: "Zeptejte se na cokoli o předpovědi běžným jazykem – zda potřebujete deštník, nejlepší den na práci venku, kdy vítr zeslábne – a odpoví přímo z dat modelu v reálném čase pro vaše místo." },
      { q: "Jsou odpovědi založené na skutečných předpovědních datech?", a: "Ano. Kopilot se opírá o stejná data numerických modelů počasí (přes Open-Meteo) jako zbytek aplikace, takže odpovědi odrážejí skutečnou aktuální předpověď, ne obecné dohady." },
      { q: "Dává i doporučení?", a: "Vedle přímých odpovědí nabízí praktická doporučení pro váš den – například nejlepší okno k tomu, abyste vyrazili – odvozená z aktuální předpovědi." },
    ],
  },
  da: {
    "air-quality": [
      { q: "Hvad betyder det europæiske luftkvalitetsindeks?", a: "Det samler de vigtigste forurenende stoffer i én skala fra god til ekstremt dårlig og gør flere koncentrationer til ét læsbart sundhedsniveau." },
      { q: "Hvilke stoffer påvirker luftkvaliteten mest?", a: "Fine partikler (PM2,5), jordnær ozon og kvælstofdioxid er typisk de største faktorer. Visningen viser hver enkelt og fremhæver det dominerende stof, der fastsætter det samlede indeks." },
      { q: "Hvor kommer luftkvalitetsdata fra?", a: "Fra den europæiske luftkvalitetsmodel CAMS via Open-Meteo, der giver konsistente globale modelestimater i stedet for at bero på en enkelt nærliggende målestation." },
    ],
    pollen: [
      { q: "Hvilke pollentyper dækker prognosen?", a: "Den følger de vigtigste allergifremkaldende pollen – græs, birk, el, bynke, ambrosia og oliven – hver med sin egen koncentration og risikoniveau, fordi folk reagerer på forskellige planter." },
      { q: "Hvordan beregnes pollenrisikoen?", a: "Koncentrationerne fra den europæiske CAMS-model inddeles i lav, moderat, høj og meget høj, så du får en risiko, du kan handle på, i stedet for et råt tal, der er svært at tolke." },
      { q: "Hvor er pollenprognosen tilgængelig?", a: "Data kommer fra det europæiske CAMS-ensemble, så dækningen er stærkest i Europa; uden for det område vises prognosen ikke i stedet for at blive gættet." },
    ],
    aviation: [
      { q: "Hvad betyder flyvekategorierne VFR, MVFR, IFR og LIFR?", a: "De klassificerer flyveforholdene ud fra den anslåede skybase og sigtbarhed: VFR er klart, MVFR marginalt, IFR kræver instrumenter, og LIFR er mest begrænsende. Tavlen viser altid den mest begrænsende af de to." },
      { q: "Hvordan anslås skybase og sigtbarhed?", a: "De kommer fra output af numeriske vejrmodeller via Open-Meteo: skybasens højde og vandret sigtbarhed for din nøjagtige placering. Det er modelestimater til planlægning, ikke en observeret METAR fra flyvepladsen." },
      { q: "Erstatter dette en officiel flyvevejrbriefing?", a: "Nej. Det er en planlægningshjælp beregnet ud fra prognosemodeller. Indhent altid den officielle METAR-, TAF- og NOTAM-briefing hos din luftfartsmyndighed før flyvning." },
      { q: "Hvor kommer data fra, og hvor ofte opdateres de?", a: "De beregnes ud fra numeriske vejrmodeldata via Open-Meteo og opdateres automatisk, idet de afspejler den nyeste tilgængelige modelkørsel for det valgte sted." },
    ],
    climate: [
      { q: "Hvad er klimanormaler?", a: "Klimanormaler er langsigtede gennemsnit – typisk over omkring 30 år – af temperatur, nedbør og andre variabler for et sted. De beskriver de sædvanlige forhold for hver måned, i modsætning til en konkret prognose." },
      { q: "Hvordan adskiller dette sig fra prognosen?", a: "Prognosen forudsiger det faktiske vejr de kommende dage; klimavisningen viser de typiske, gennemsnitlige forhold for hver måned. Brug klimavisningen til at planlægge måneder frem og prognosen til de nærmeste dage." },
      { q: "Hvor kommer klimadata fra?", a: "De udledes af reanalysedata (ERA5) via Open-Meteo, som kombinerer årtiers observationer og modeloutput til en sammenhængende langsigtet serie for enhver koordinat." },
    ],
    history: [
      { q: "Hvor langt tilbage går vejrhistorikken?", a: "Denne visning fokuserer på de seneste ugers daglige vejr for dit sted og fremhæver periodens varmeste, koldeste og vådeste dage, så du ser, hvordan den seneste fase forløb." },
      { q: "Er dette målte eller modellerede data?", a: "Værdierne kommer fra reanalyse: en blanding af observationer og en vejrmodel, der giver en sammenhængende serie for enhver koordinat, også hvor der ikke var nogen station. Det er det bedste tilgængelige estimat af, hvad der faktisk skete." },
      { q: "Hvor kommer data fra?", a: "De historiske værdier leveres via Open-Meteos reanalysearkiv for din nøjagtige placering." },
    ],
    hourly: [
      { q: "Hvor mange timer dækker timeprognosen?", a: "Den dækker de kommende 48 timer i trin på en time, med temperatur, følt temperatur, regnsandsynlighed og -mængde, vind, vindstød, lufttryk, luftfugtighed, skydække, sigtbarhed og UV-indeks for hver time." },
      { q: "Kan jeg eksportere timedata?", a: "Ja. Hele timetabellen kan eksporteres som CSV, JSON, XML eller PDF, så du kan åbne værdierne i et regneark, føre dem ind i dine egne analyser eller printe dem." },
      { q: "Hvor ofte opdateres den?", a: "Den opdateres automatisk fra den nyeste numeriske vejrmodelkørsel via Open-Meteo for din nøjagtige placering." },
    ],
    longrange: [
      { q: "Hvor pålidelig er en 35-dages prognose?", a: "De første dage er mest pålidelige; nøjagtigheden aftager med horisonten. Derfor viser visningen et ensemble med en konfidenskegle, der udvides mod dag 35 – behandl den fjerne horisont som en tendens, ikke en præcis forudsigelse." },
      { q: "Hvad betyder konfidenskeglen?", a: "Den visualiserer prognosens usikkerhed: et smalt bånd betyder, at ensemblemedlemmerne stort set er enige, et bredt, at de spreder sig. Båndet udvides naturligt, jo længere horisonten når." },
      { q: "Hvor kommer data fra?", a: "Ensembletendensen beregnes ud fra numeriske vejrmodeldata via Open-Meteo og opdateres automatisk for din nøjagtige placering." },
    ],
    map: [
      { q: "Hvilke lag kan vejrkortet vise?", a: "Det lægger en animeret nedbørsradar plus lag for vind, temperatur og skyer over et interaktivt verdensomspændende basiskort, med bymarkører for forholdene i realtid. Basiskortets stil og vejrlaget er uafhængige akser, som du frit kan kombinere." },
      { q: "Kan jeg dele en bestemt kortvisning?", a: "Ja. Stil, lag og fremhævede byer gemmes i URL'en, så du kan gemme eller sende et link, der åbner præcis det samme kort igen." },
      { q: "Hvor kommer kortdata fra?", a: "Vejrlagene og byernes forhold beregnes ud fra numeriske vejrmodeldata via Open-Meteo; basiskortet er et almindeligt vektorkort." },
    ],
    outlook: [
      { q: "Hvad viser denne visning?", a: "Den viser et landsdækkende vejrkort, du kan skifte mellem temperatur, nedbør, skyer og vind, plus en tredages prognose – i dag, i morgen og i overmorgen – med hver dags maksimum, minimum, forhold og regnrisiko for hele landet." },
      { q: "Kan jeg linke til et bestemt land og en bestemt dag?", a: "Ja. Kortet bruger delbare URL'er som /weather-map-forecast/<land> og /weather-map-forecast/<land>/tomorrow, så enhver land-og-dag-visning kan gemmes eller deles." },
      { q: "Hvor langt frem går prognosen?", a: "Kortet og felterne dækker de kommende tre dage – i dag, i morgen og i overmorgen. For en længere horisont skal du bruge langtidsprognosen, og for live-regnradar vejrkortet." },
    ],
    severe: [
      { q: "Hvor kommer de officielle vejrvarsler fra?", a: "Varslerne kommer fra nationale tjenester – DWD (Tyskland), NWS (USA), JMA (Japan) og MeteoAlarm i hele Europa – med afledte signaler andre steder. Hvert varsel viser sin alvorlighed og det tidsvindue, det dækker." },
      { q: "Er dette en officiel varslingstjeneste?", a: "Den samler og viser officielle varsler ved siden af en modelbaseret risikoaflæsning for nemheds skyld, men ved livsafgørende beslutninger skal du altid følge din nationale vejrtjenestes og de lokale myndigheders anvisninger." },
      { q: "Hvor ofte opdateres den?", a: "Den opdateres automatisk for dit sted, henter de nyeste varsler og genberegner den modelbaserede risiko fra den nyeste modelkørsel." },
    ],
    travel: [
      { q: "Hvordan afgør rejsevisningen, hvor vejret er bedst?", a: "Den rangordner byer, strande og skisportssteder efter forhold i realtid – varme, sol, regn og vind – med de samme numeriske vejrmodeller som prognosen, så rangordningen afspejler den aktuelle situation og ikke gennemsnit." },
      { q: "Kan jeg sammenligne destinationer?", a: "Ja. Du kan stille kandidatdestinationer side om side efter det, der betyder noget for en rejse, og se nærliggende steder rangordnet efter, hvor behagelige de er lige nu." },
      { q: "Hvor kommer data fra?", a: "Alle forhold og rangordninger beregnes ud fra numeriske vejrmodeldata via Open-Meteo og opdateres automatisk." },
    ],
    copilot: [
      { q: "Hvad kan jeg spørge vejr-copiloten om?", a: "Spørg om alt vedrørende prognosen i almindeligt sprog – om du har brug for en paraply, den bedste dag til et udendørs job, hvornår vinden løjer af – og den svarer direkte ud fra modeldata i realtid for dit sted." },
      { q: "Bygger svarene på rigtige prognosedata?", a: "Ja. Copiloten hviler på de samme numeriske vejrmodeldata (via Open-Meteo) som resten af appen, så svarene afspejler den virkelige aktuelle prognose og ikke generelle gæt." },
      { q: "Giver den også anbefalinger?", a: "Ved siden af direkte svar giver den praktiske anbefalinger til din dag – som det bedste vindue til at komme af sted – udledt af den aktuelle prognose." },
    ],
  },
  nb: {
    "air-quality": [
      { q: "Hva betyr den europeiske luftkvalitetsindeksen?", a: "Den samler de viktigste forurensende stoffene i én skala fra god til ekstremt dårlig og gjør flere konsentrasjoner om til ett lesbart helsenivå." },
      { q: "Hvilke stoffer påvirker luftkvaliteten mest?", a: "Fine partikler (PM2,5), bakkenært ozon og nitrogendioksid er som regel de største faktorene. Visningen viser hvert av dem og framhever det dominerende stoffet som setter samleindeksen." },
      { q: "Hvor kommer luftkvalitetsdataene fra?", a: "Fra den europeiske luftkvalitetsmodellen CAMS via Open-Meteo, som gir konsistente globale modellanslag i stedet for å basere seg på én nærliggende målestasjon." },
    ],
    pollen: [
      { q: "Hvilke pollentyper dekker varselet?", a: "Det følger de viktigste allergifremkallende pollen – gress, bjørk, or, burot, ambrosia og oliven – hver med egen konsentrasjon og risikonivå, fordi folk reagerer på ulike planter." },
      { q: "Hvordan beregnes pollenrisikoen?", a: "Konsentrasjonene fra den europeiske CAMS-modellen deles inn i lav, moderat, høy og svært høy, slik at du får en risiko du kan handle etter i stedet for et rått tall som er vanskelig å tolke." },
      { q: "Hvor er pollenvarselet tilgjengelig?", a: "Dataene kommer fra det europeiske CAMS-ensemblet, så dekningen er sterkest i Europa; utenfor dette området vises det ikke noe varsel, i stedet for at vi gjetter." },
    ],
    aviation: [
      { q: "Hva betyr flykategoriene VFR, MVFR, IFR og LIFR?", a: "De klassifiserer flyforholdene ut fra anslått skybase og sikt: VFR er klart, MVFR marginalt, IFR krever instrumenter, og LIFR er mest begrensende. Tavlen viser alltid den mest begrensende av de to." },
      { q: "Hvordan anslås skybase og sikt?", a: "De kommer fra utdata fra numeriske værmodeller via Open-Meteo: skybasens høyde og horisontal sikt for din nøyaktige plassering. Det er modellanslag for planlegging, ikke en observert METAR fra flyplassen." },
      { q: "Erstatter dette en offisiell flyværbriefing?", a: "Nei. Det er en planleggingshjelp beregnet fra prognosemodeller. Innhent alltid den offisielle METAR-, TAF- og NOTAM-briefingen fra luftfartsmyndigheten din før flyging." },
      { q: "Hvor kommer dataene fra, og hvor ofte oppdateres de?", a: "De beregnes fra numeriske værmodelldata via Open-Meteo og oppdateres automatisk, og gjenspeiler den nyeste tilgjengelige modellkjøringen for det valgte stedet." },
    ],
    climate: [
      { q: "Hva er klimanormaler?", a: "Klimanormaler er langsiktige gjennomsnitt – vanligvis over rundt 30 år – av temperatur, nedbør og andre variabler for et sted. De beskriver de vanlige forholdene for hver måned, i motsetning til en konkret prognose." },
      { q: "Hvordan skiller dette seg fra prognosen?", a: "Prognosen forutsier det faktiske været de nærmeste dagene; klimavisningen viser de typiske, gjennomsnittlige forholdene for hver måned. Bruk klimavisningen til å planlegge måneder fram og prognosen til de nærmeste dagene." },
      { q: "Hvor kommer klimadataene fra?", a: "De utledes fra reanalysedata (ERA5) via Open-Meteo, som kombinerer tiår med observasjoner og modellutdata til en sammenhengende langsiktig serie for enhver koordinat." },
    ],
    history: [
      { q: "Hvor langt tilbake går værhistorikken?", a: "Denne visningen fokuserer på de siste ukenes daglige vær for stedet ditt og løfter fram periodens varmeste, kaldeste og våteste dager, så du ser hvordan den siste fasen forløp." },
      { q: "Er dette målte eller modellerte data?", a: "Verdiene kommer fra reanalyse: en blanding av observasjoner og en værmodell som gir en sammenhengende serie for enhver koordinat, også der det ikke fantes noen stasjon. Det er det beste tilgjengelige anslaget for hva som faktisk skjedde." },
      { q: "Hvor kommer dataene fra?", a: "De historiske verdiene leveres via Open-Meteos reanalysearkiv for din nøyaktige plassering." },
    ],
    hourly: [
      { q: "Hvor mange timer dekker timeprognosen?", a: "Den dekker de kommende 48 timene i steg på én time, med temperatur, følt temperatur, regnsannsynlighet og -mengde, vind, vindkast, lufttrykk, luftfuktighet, skyer, sikt og UV-indeks for hver time." },
      { q: "Kan jeg eksportere timedata?", a: "Ja. Hele timetabellen kan eksporteres som CSV, JSON, XML eller PDF, så du kan åpne verdiene i et regneark, føre dem inn i dine egne analyser eller skrive dem ut." },
      { q: "Hvor ofte oppdateres den?", a: "Den oppdateres automatisk fra den nyeste numeriske værmodellkjøringen via Open-Meteo for din nøyaktige plassering." },
    ],
    longrange: [
      { q: "Hvor pålitelig er en 35-dagers prognose?", a: "De første dagene er mest pålitelige; nøyaktigheten avtar med horisonten. Derfor viser visningen et ensemble med en usikkerhetskjegle som utvides mot dag 35 – behandle den fjerne horisonten som en trend, ikke en presis forutsigelse." },
      { q: "Hva betyr usikkerhetskjeglen?", a: "Den visualiserer prognosens usikkerhet: et smalt bånd betyr at ensemblemedlemmene stort sett er enige, et bredt at de spriker. Båndet utvides naturlig jo lenger horisonten når." },
      { q: "Hvor kommer dataene fra?", a: "Ensembletrenden beregnes fra numeriske værmodelldata via Open-Meteo og oppdateres automatisk for din nøyaktige plassering." },
    ],
    map: [
      { q: "Hvilke lag kan værkartet vise?", a: "Det legger en animert nedbørsradar pluss lag for vind, temperatur og skyer over et interaktivt verdensomspennende grunnkart, med bymarkører for forholdene i sanntid. Grunnkartets stil og værlaget er uavhengige akser som du fritt kan kombinere." },
      { q: "Kan jeg dele en bestemt kartvisning?", a: "Ja. Stil, lag og uthevede byer lagres i URL-en, så du kan lagre eller sende en lenke som åpner nøyaktig det samme kartet igjen." },
      { q: "Hvor kommer kartdataene fra?", a: "Værlagene og byenes forhold beregnes fra numeriske værmodelldata via Open-Meteo; grunnkartet er et vanlig vektorkart." },
    ],
    outlook: [
      { q: "Hva viser denne visningen?", a: "Den viser et landsdekkende værkart der du kan veksle mellom temperatur, nedbør, skyer og vind, pluss en tredagersprognose – i dag, i morgen og i overmorgen – med hver dags maksimum, minimum, forhold og regnsjanse for hele landet." },
      { q: "Kan jeg lenke til et bestemt land og en bestemt dag?", a: "Ja. Kartet bruker delbare URL-er som /weather-map-forecast/<land> og /weather-map-forecast/<land>/tomorrow, så enhver land-og-dag-visning kan lagres eller deles." },
      { q: "Hvor langt fram går prognosen?", a: "Kartet og feltene dekker de kommende tre dagene – i dag, i morgen og i overmorgen. For en lengre horisont bruker du langtidsprognosen, og for regnradar i sanntid bruker du værkartet." },
    ],
    severe: [
      { q: "Hvor kommer de offisielle værvarslene fra?", a: "Varslene kommer fra nasjonale tjenester – DWD (Tyskland), NWS (USA), JMA (Japan) og MeteoAlarm i hele Europa – med avledede signaler andre steder. Hvert varsel viser sin alvorlighetsgrad og tidsvinduet det dekker." },
      { q: "Er dette en offisiell varslingstjeneste?", a: "Den samler og viser offisielle varsler ved siden av en modellbasert risikovurdering for enkelhets skyld, men ved livsavgjørende beslutninger skal du alltid følge anvisningene fra den nasjonale værtjenesten og lokale myndigheter." },
      { q: "Hvor ofte oppdateres den?", a: "Den oppdateres automatisk for stedet ditt, henter de nyeste varslene og beregner den modellbaserte risikoen på nytt fra den nyeste modellkjøringen." },
    ],
    travel: [
      { q: "Hvordan avgjør reisevisningen hvor været er best?", a: "Den rangerer byer, strender og skisteder etter forhold i sanntid – varme, sol, regn og vind – med de samme numeriske værmodellene som prognosen, så rangeringen gjenspeiler den aktuelle situasjonen og ikke gjennomsnitt." },
      { q: "Kan jeg sammenligne destinasjoner?", a: "Ja. Du kan sette kandidatdestinasjoner side om side etter det som betyr noe for en reise, og se nærliggende steder rangert etter hvor behagelige de er akkurat nå." },
      { q: "Hvor kommer dataene fra?", a: "Alle forhold og rangeringer beregnes fra numeriske værmodelldata via Open-Meteo og oppdateres automatisk." },
    ],
    copilot: [
      { q: "Hva kan jeg spørre værcopiloten om?", a: "Spør om hva som helst om prognosen på vanlig språk – om du trenger paraply, den beste dagen for en utejobb, når vinden løyer – og den svarer direkte fra modelldata i sanntid for stedet ditt." },
      { q: "Bygger svarene på ekte prognosedata?", a: "Ja. Copiloten bygger på de samme numeriske værmodelldataene (via Open-Meteo) som resten av appen, så svarene gjenspeiler den virkelige aktuelle prognosen og ikke generelle gjetninger." },
      { q: "Gir den også anbefalinger?", a: "Ved siden av direkte svar gir den praktiske anbefalinger for dagen din – som det beste vinduet til å dra ut – utledet fra den aktuelle prognosen." },
    ],
  },
  fi: {
    "air-quality": [
      { q: "Mitä Euroopan ilmanlaatuindeksi tarkoittaa?", a: "Se yhdistää tärkeimmät epäpuhtaudet yhdeksi asteikoksi hyvästä erittäin huonoon ja muuttaa useat pitoisuudet yhdeksi luettavaksi terveystasoksi." },
      { q: "Mitkä epäpuhtaudet vaikuttavat ilmanlaatuun eniten?", a: "Pienhiukkaset (PM2,5), alailmakehän otsoni ja typpidioksidi ovat yleensä suurimmat tekijät. Näkymä esittää kunkin ja korostaa hallitsevan epäpuhtauden, joka määrää kokonaisindeksin." },
      { q: "Mistä ilmanlaatutiedot ovat peräisin?", a: "Euroopan CAMS-ilmanlaatumallista Open-Meteon kautta, joka antaa johdonmukaisia globaaleja malliarvioita sen sijaan, että nojaisi yhteen lähellä olevaan mittausasemaan." },
    ],
    pollen: [
      { q: "Mitä siitepölytyyppejä ennuste kattaa?", a: "Se seuraa tärkeimpiä allergiaa aiheuttavia siitepölyjä – heinä, koivu, leppä, pujo, tuoksukki ja oliivi – kutakin omalla pitoisuudellaan ja riskitasollaan, koska ihmiset reagoivat eri kasveihin." },
      { q: "Miten siitepölyriski määritetään?", a: "Euroopan CAMS-mallin siitepölypitoisuudet luokitellaan matalaan, kohtalaiseen, korkeaan ja erittäin korkeaan, joten saat käyttökelpoisen riskin raa'an luvun sijaan." },
      { q: "Missä siitepölyennuste on saatavilla?", a: "Tiedot tulevat Euroopan CAMS-ensemblestä, joten kattavuus on vahvin Euroopassa; sen ulkopuolella ennustetta ei näytetä sen sijaan, että sitä arvattaisiin." },
    ],
    aviation: [
      { q: "Mitä lentoluokat VFR, MVFR, IFR ja LIFR tarkoittavat?", a: "Ne luokittelevat lento-olosuhteet arvioidun pilvikorkeuden ja näkyvyyden mukaan: VFR on selkeä, MVFR rajallinen, IFR edellyttää mittarilentoa ja LIFR on rajoittavin. Taulu näyttää aina näistä rajoittavamman." },
      { q: "Miten pilvikorkeus ja näkyvyys arvioidaan?", a: "Ne tulevat numeeristen säämallien tulosteista Open-Meteon kautta: pilvien alarajan korkeus ja vaakanäkyvyys tarkalle sijainnillesi. Ne ovat mallin arvioita suunnitteluun, eivät lentokentältä havaittuja METAR-sanomia." },
      { q: "Korvaako tämä virallisen lentosääselvityksen?", a: "Ei. Se on ennustemalleista laskettu suunnitteluapu. Hanki aina virallinen lentosääselvitys (METAR, TAF) ja NOTAM-tiedot ilmailuviranomaiseltasi ennen lentoa." },
      { q: "Mistä tiedot ovat peräisin ja kuinka usein ne päivittyvät?", a: "Ne lasketaan numeeristen säämallien datasta Open-Meteon kautta ja päivittyvät automaattisesti, heijastaen uusinta saatavilla olevaa malliajoa valitulle paikalle." },
    ],
    climate: [
      { q: "Mitä ilmastonormaalit ovat?", a: "Ilmastonormaalit ovat pitkän aikavälin keskiarvoja – tyypillisesti noin 30 vuodelta – lämpötilasta, sateesta ja muista muuttujista paikalle. Ne kuvaavat kunkin kuukauden tavanomaisia oloja, toisin kuin tietty ennuste." },
      { q: "Miten tämä eroaa ennusteesta?", a: "Ennuste kertoo, millainen sää lähipäivinä todennäköisesti on; ilmastonäkymä näyttää kunkin kuukauden tyypilliset, keskiarvoistetut olot. Käytä ilmastonäkymää kuukausia etukäteen suunnitteluun ja ennustetta lähipäiviin." },
      { q: "Mistä ilmastotiedot ovat peräisin?", a: "Ne johdetaan uusanalyysidatasta (ERA5) Open-Meteon kautta, joka yhdistää vuosikymmenten havainnot ja mallitulosteet yhtenäiseksi pitkän aikavälin sarjaksi mille tahansa koordinaatille." },
    ],
    history: [
      { q: "Kuinka kauas taaksepäin säähistoria ulottuu?", a: "Tämä näkymä keskittyy paikkasi viime viikkojen päivittäiseen säähän ja nostaa esiin kyseisen jakson lämpimimmät, kylmimmät ja märimmät päivät, jotta näet, miten viimeaikainen vaihe eteni." },
      { q: "Ovatko nämä mitattua vai mallinnettua dataa?", a: "Arvot tulevat uusanalyysistä: havaintojen ja säämallin yhdistelmästä, joka tuottaa yhtenäisen sarjan mille tahansa koordinaatille, myös siellä, missä asemaa ei ollut. Se on paras saatavilla oleva arvio siitä, mitä todella tapahtui." },
      { q: "Mistä tiedot ovat peräisin?", a: "Historialliset arvot toimitetaan Open-Meteon uusanalyysiarkiston kautta tarkalle sijainnillesi." },
    ],
    hourly: [
      { q: "Kuinka monta tuntia tuntiennuste kattaa?", a: "Se kattaa seuraavat 48 tuntia tunnin askelin, sisältäen lämpötilan, tuntuvan lämpötilan, sateen todennäköisyyden ja määrän, tuulen, puuskat, ilmanpaineen, kosteuden, pilvisyyden, näkyvyyden ja UV-indeksin kullekin tunnille." },
      { q: "Voinko viedä tuntidatan?", a: "Kyllä. Koko tuntitaulukon voi viedä CSV-, JSON-, XML- tai PDF-muotoon, joten voit avata arvot taulukkolaskennassa, syöttää ne omiin analyyseihisi tai tulostaa ne." },
      { q: "Kuinka usein se päivittyy?", a: "Se päivittyy automaattisesti uusimmasta numeerisesta säämalliajosta Open-Meteon kautta tarkalle sijainnillesi." },
    ],
    longrange: [
      { q: "Kuinka luotettava 35 päivän ennuste on?", a: "Ensimmäiset päivät ovat luotettavimpia; tarkkuus heikkenee horisontin myötä. Siksi näkymä esittää ensemblen luottamuskartiolla, joka levenee kohti päivää 35 – käsittele kaukaista horisonttia trendinä, ei tarkkana ennusteena." },
      { q: "Mitä luottamuskartio tarkoittaa?", a: "Se visualisoi ennusteen epävarmuuden: kapea vyö tarkoittaa, että ensemblen jäsenet ovat suurelta osin samaa mieltä, leveä taas, että ne hajaantuvat. Vyö levenee luonnostaan, mitä kauemmas horisontti yltää." },
      { q: "Mistä tiedot ovat peräisin?", a: "Ensemblen trendi lasketaan numeeristen säämallien datasta Open-Meteon kautta ja päivittyy automaattisesti tarkalle sijainnillesi." },
    ],
    map: [
      { q: "Mitä tasoja sääkartta voi näyttää?", a: "Se asettaa animoidun sadetutkan sekä tuuli-, lämpötila- ja pilvitasot vuorovaikutteiselle maailmanlaajuiselle peruskartalle, kaupunkimerkinnöin reaaliaikaisia oloja varten. Peruskartan tyyli ja säätaso ovat riippumattomia akseleita, jotka voit yhdistää vapaasti." },
      { q: "Voinko jakaa tietyn karttanäkymän?", a: "Kyllä. Tyyli, taso ja korostetut kaupungit tallennetaan URL-osoitteeseen, joten voit tallentaa tai lähettää linkin, joka avaa täsmälleen saman kartan uudelleen." },
      { q: "Mistä kartan tiedot ovat peräisin?", a: "Säätasot ja kaupunkien olot lasketaan numeeristen säämallien datasta Open-Meteon kautta; peruskartta on tavallinen vektorikartta." },
    ],
    outlook: [
      { q: "Mitä tämä näkymä näyttää?", a: "Se näyttää maanlaajuisen sääkartan, jota voit vaihdella lämpötilan, sateen, pilvien ja tuulen välillä, sekä kolmen päivän ennusteen – tänään, huomenna ja ylihuomenna – kunkin päivän ylä-, ala-arvoineen, oloineen ja sateen mahdollisuuksineen koko maalle." },
      { q: "Voinko linkittää tiettyyn maahan ja päivään?", a: "Kyllä. Kartta käyttää jaettavia URL-osoitteita, kuten /weather-map-forecast/<maa> ja /weather-map-forecast/<maa>/tomorrow, joten mikä tahansa maa-ja-päivä-näkymä voidaan tallentaa tai jakaa." },
      { q: "Kuinka pitkälle ennuste ulottuu?", a: "Kartta ja ruudut kattavat seuraavat kolme päivää – tänään, huomenna ja ylihuomenna. Pidempää aikaväliä varten käytä pitkän aikavälin ennustetta ja reaaliaikaista sadetutkaa varten sääkarttaa." },
    ],
    severe: [
      { q: "Mistä viralliset säävaroitukset ovat peräisin?", a: "Varoitukset tulevat kansallisilta palveluilta – DWD (Saksa), NWS (USA), JMA (Japani) ja MeteoAlarm eri puolilla Eurooppaa. Muualla käytetään malleista johdettuja signaaleja. Kukin varoitus näyttää vakavuutensa ja aikaikkunan, jonka se kattaa." },
      { q: "Onko tämä virallinen varoituspalvelu?", a: "Se kokoaa ja näyttää viralliset varoitukset malliperustaisen riskilukeman rinnalla mukavuuden vuoksi, mutta turvallisuutta koskevissa päätöksissä noudata aina kansallisen sääpalvelusi ja paikallisten viranomaisten ohjeita." },
      { q: "Kuinka usein se päivittyy?", a: "Se päivittyy automaattisesti paikallesi, hakee uusimmat varoitukset ja laskee malliperustaisen riskin uudelleen uusimmasta malliajosta." },
    ],
    travel: [
      { q: "Miten matkanäkymä päättää, missä sää on paras?", a: "Se järjestää kaupungit, rannat ja hiihtokeskukset reaaliaikaisten olojen mukaan – lämpö, aurinko, sade ja tuuli – käyttäen samoja numeerisia säämalleja kuin ennuste, joten järjestys heijastaa nykytilannetta eikä keskiarvoja." },
      { q: "Voinko vertailla kohteita?", a: "Kyllä. Voit asettaa ehdokaskohteet rinnakkain matkan kannalta tärkeiden kriteerien mukaan ja nähdä lähipaikat järjestettynä sen mukaan, kuinka miellyttäviä ne ovat juuri nyt." },
      { q: "Mistä tiedot ovat peräisin?", a: "Kaikki olot ja järjestykset lasketaan numeeristen säämallien datasta Open-Meteon kautta ja päivittyvät automaattisesti." },
    ],
    copilot: [
      { q: "Mitä voin kysyä sääkopilotilta?", a: "Kysy mitä tahansa ennusteesta tavallisella kielellä – tarvitsetko sateenvarjon, paras päivä ulkotyölle, milloin tuuli tyyntyy – ja se vastaa suoraan reaaliaikaisesta mallidatasta paikallesi." },
      { q: "Perustuvatko vastaukset todelliseen ennustedataan?", a: "Kyllä. Kopilotti nojaa samaan numeeriseen säämallidataan (Open-Meteon kautta) kuin muu sovellus, joten vastaukset heijastavat todellista nykyistä ennustetta eivätkä yleisiä arvauksia." },
      { q: "Antaako se myös suosituksia?", a: "Suorien vastausten ohella se tarjoaa käytännön suosituksia päivällesi – kuten parhaan ajankohdan lähteä ulos – johdettuna nykyisestä ennusteesta." },
    ],
  },
  hu: {
    "air-quality": [
      { q: "Mit jelent az Európai Levegőminőségi Index?", a: "A fő szennyezőket egyetlen, jótól rendkívül rosszig terjedő skálává vonja össze, több koncentrációt egyetlen olvasható egészségügyi szintté alakítva." },
      { q: "Mely szennyezők hatnak leginkább a levegőminőségre?", a: "A finom por (PM2,5), a talajközeli ózon és a nitrogén-dioxid általában a legfőbb tényezők. A nézet mindegyiket megmutatja, és kiemeli a meghatározó szennyezőt, amely az összesített indexet adja." },
      { q: "Honnan származnak a levegőminőségi adatok?", a: "Az európai CAMS levegőminőségi modellből az Open-Meteón keresztül, amely következetes, globális modellbecsléseket ad ahelyett, hogy egyetlen közeli mérőállomásra támaszkodna." },
    ],
    pollen: [
      { q: "Mely pollentípusokat fedi le az előrejelzés?", a: "A fő allergén polleneket követi – fűfélék, nyír, éger, üröm, parlagfű és olajfa –, mindegyiket saját koncentrációval és kockázati szinttel, mert mindenki más növényre reagál." },
      { q: "Hogyan számítják a pollen kockázati szintjét?", a: "Az európai CAMS-modell pollenkoncentrációit alacsony, mérsékelt, magas és nagyon magas kategóriákba sorolják, így használható kockázati szintet kapsz a nehezen értelmezhető nyers szám helyett." },
      { q: "Hol érhető el a pollenelőrejelzés?", a: "Az adatok az európai CAMS-együttesből származnak, ezért a lefedettség Európában a legerősebb; azon kívül az előrejelzés inkább nem jelenik meg, mintsem hogy találgatnánk." },
    ],
    aviation: [
      { q: "Mit jelentenek a VFR, MVFR, IFR és LIFR repülési kategóriák?", a: "A becsült felhőalap és a látótávolság alapján osztályozzák a repülési feltételeket: a VFR tiszta, az MVFR határeset, az IFR műszereket igényel, a LIFR a legkorlátozóbb. A tábla mindig a kettő közül a korlátozóbbat mutatja." },
      { q: "Hogyan becslik a felhőalapot és a látótávolságot?", a: "A numerikus időjárási modellek kimenetéből származnak az Open-Meteón keresztül: a felhőalap magassága és a vízszintes látótávolság a pontos helyedhez. Ezek tervezési célú modellbecslések, nem a repülőtérről megfigyelt METAR." },
      { q: "Helyettesíti ez a hivatalos repülési időjárási eligazítást?", a: "Nem. Ez előrejelzési modellekből számított tervezési segédlet. Repülés előtt mindig szerezd be a hivatalos METAR-, TAF- és NOTAM-eligazítást a légügyi hatóságodtól." },
      { q: "Honnan származnak az adatok, és milyen gyakran frissülnek?", a: "A numerikus időjárási modellek adataiból számítódnak az Open-Meteón keresztül, és automatikusan frissülnek, tükrözve a választott helyre elérhető legfrissebb modellfutást." },
    ],
    climate: [
      { q: "Mik az éghajlati normálértékek?", a: "Az éghajlati normálértékek hosszú távú átlagok – jellemzően mintegy 30 évre – a hőmérsékletről, csapadékról és más változókról egy helyre. Az egyes hónapok szokásos viszonyait írják le, szemben egy konkrét előrejelzéssel." },
      { q: "Miben különbözik ez az előrejelzéstől?", a: "Az előrejelzés a következő napok tényleges időjárását jósolja; az éghajlat nézet az egyes hónapok tipikus, átlagolt viszonyait mutatja. Az éghajlat nézetet hónapokkal előre való tervezéshez, az előrejelzést a következő napokhoz használd." },
      { q: "Honnan származnak az éghajlati adatok?", a: "A reanalízis-adatokból (ERA5) származnak az Open-Meteón keresztül, amelyek évtizedek megfigyeléseit és modellkimeneteit egyesítik egy összefüggő, hosszú távú sorozattá bármely koordinátára." },
    ],
    history: [
      { q: "Meddig nyúlik vissza az időjárási előzmény?", a: "Ez a nézet a helyed elmúlt heteinek napi időjárására összpontosít, kiemelve az adott időszak legmelegebb, leghidegebb és legesősebb napjait, hogy lásd, hogyan alakult a közelmúlt szakasza." },
      { q: "Ezek mért vagy modellezett adatok?", a: "Az értékek reanalízisből származnak: megfigyelések és egy időjárási modell keverékéből, amely összefüggő sorozatot ad bármely koordinátára, még ott is, ahol nem volt állomás. Ez a legjobb elérhető becslés arról, mi történt valójában." },
      { q: "Honnan származnak az adatok?", a: "A történeti értékeket az Open-Meteo reanalízis-archívuma szolgáltatja a pontos helyedhez." },
    ],
    hourly: [
      { q: "Hány órát fed le az óránkénti előrejelzés?", a: "A következő 48 órát fedi le egyórás lépésekben, hőmérséklettel, hőérzettel, esővalószínűséggel és -mennyiséggel, széllel, széllökésekkel, légnyomással, páratartalommal, felhőzettel, látótávolsággal és UV-indexszel minden órára." },
      { q: "Exportálhatom az óránkénti adatokat?", a: "Igen. A teljes óránkénti táblázat CSV-, JSON-, XML- vagy PDF-formátumban exportálható, így megnyithatod az értékeket táblázatkezelőben, beépítheted a saját elemzéseidbe vagy kinyomtathatod." },
      { q: "Milyen gyakran frissül?", a: "Automatikusan frissül a legfrissebb numerikus időjárási modellfutásból az Open-Meteón keresztül a pontos helyedhez." },
    ],
    longrange: [
      { q: "Mennyire megbízható egy 35 napos előrejelzés?", a: "Az első napok a legmegbízhatóbbak; a pontosság a horizonttal csökken. Ezért a nézet egy ensemble-t mutat megbízhatósági kúppal, amely a 35. nap felé szélesedik – a távoli horizontot trendként kezeld, ne pontos előrejelzésként." },
      { q: "Mit jelent a megbízhatósági kúp?", a: "Az előrejelzés bizonytalanságát jeleníti meg: egy keskeny sáv azt jelenti, hogy az ensemble tagjai nagyrészt egyetértenek, egy széles, hogy szétválnak. A sáv természetesen szélesedik, ahogy a horizont távolodik." },
      { q: "Honnan származnak az adatok?", a: "Az ensemble trendje a numerikus időjárási modellek adataiból számítódik az Open-Meteón keresztül, és automatikusan frissül a pontos helyedhez." },
    ],
    map: [
      { q: "Milyen rétegeket tud megjeleníteni az időjárási térkép?", a: "Egy animált csapadékradart, valamint szél-, hőmérséklet- és felhőrétegeket helyez egy interaktív, világméretű alaptérképre, városjelölőkkel a valós idejű viszonyokhoz. Az alaptérkép stílusa és az időjárási réteg független tengelyek, amelyeket szabadon kombinálhatsz." },
      { q: "Megoszthatok egy adott térképnézetet?", a: "Igen. A stílus, a réteg és a kiemelt városok az URL-ben tárolódnak, így menthetsz vagy elküldhetsz egy linket, amely pontosan ugyanazt a térképet nyitja meg újra." },
      { q: "Honnan származnak a térkép adatai?", a: "Az időjárási rétegeket és a városok viszonyait a numerikus időjárási modellek adataiból számítjuk az Open-Meteón keresztül; az alaptérkép egy szabványos vektortérkép." },
    ],
    outlook: [
      { q: "Mit mutat ez a nézet?", a: "Országos léptékű időjárási térképet mutat, amelyen válthatsz a hőmérséklet, a csapadék, a felhőzet és a szél között, valamint egy háromnapos előrejelzést – ma, holnap és holnapután –, minden nap maximumaival, minimumaival, viszonyaival és esőesélyével az egész országra." },
      { q: "Létrehozhatok linket egy adott országhoz és naphoz?", a: "Igen. A térkép megosztható URL-eket használ, mint a /weather-map-forecast/<ország> és a /weather-map-forecast/<ország>/tomorrow, így bármely ország-és-nap nézet menthető vagy megosztható." },
      { q: "Hány napra szól az előrejelzés?", a: "A térkép és a kártyák a következő három napot fedik le – ma, holnap és holnapután. Hosszabb időtávhoz használd a hosszú távú előrejelzést, élő esőradarhoz pedig az időjárási térképet." },
    ],
    severe: [
      { q: "Honnan származnak a hivatalos időjárási figyelmeztetések?", a: "A figyelmeztetések nemzeti szolgálatoktól származnak – DWD (Németország), NWS (USA), JMA (Japán) és MeteoAlarm Európa-szerte –, máshol származtatott jelzésekkel. Minden figyelmeztetés mutatja a súlyosságát és az általa lefedett időablakot." },
      { q: "Ez egy hivatalos figyelmeztető szolgálat?", a: "A kényelem kedvéért összegyűjti és megjeleníti a hivatalos figyelmeztetéseket egy modellalapú kockázatbecslés mellett, de életbe vágó döntéseknél mindig kövesd a nemzeti meteorológiai szolgálatod és a helyi hatóságok útmutatását." },
      { q: "Milyen gyakran frissül?", a: "Automatikusan frissül a helyedhez, lekéri a legfrissebb figyelmeztetéseket, és újraszámítja a modellalapú kockázatot a legfrissebb modellfutásból." },
    ],
    travel: [
      { q: "Hogyan dönti el az utazás nézet, hol a legjobb az idő?", a: "Valós idejű viszonyok szerint – meleg, napsütés, eső és szél – rangsorolja a városokat, strandokat és síterepeket, ugyanazokkal a numerikus időjárási modellekkel, mint az előrejelzés, így a rangsor a jelenlegi helyzetet tükrözi, nem átlagokat." },
      { q: "Összehasonlíthatok úti célokat?", a: "Igen. Egymás mellé állíthatsz jelölt úti célokat az utazás szempontjából fontos kritériumok szerint, és láthatsz közeli helyeket aszerint rangsorolva, mennyire kellemesek éppen most." },
      { q: "Honnan származnak az adatok?", a: "Minden viszonyt és rangsort a numerikus időjárási modellek adataiból számítunk az Open-Meteón keresztül, és automatikusan frissülnek." },
    ],
    copilot: [
      { q: "Mit kérdezhetek az MI-alapú időjárás-kopilottól?", a: "Kérdezz bármit az előrejelzésről hétköznapi nyelven – kell-e esernyő, melyik a legjobb nap egy kültéri munkához, mikor csillapodik a szél –, és közvetlenül válaszol valós idejű modelladatokból a helyedhez." },
      { q: "Valódi előrejelzési adatokon alapulnak a válaszok?", a: "Igen. A kopilot ugyanazokra a numerikus időjárási modelladatokra (az Open-Meteón keresztül) támaszkodik, mint az alkalmazás többi része, így a válaszok a valódi jelenlegi előrejelzést tükrözik, nem általános találgatásokat." },
      { q: "Ad ajánlásokat is?", a: "A közvetlen válaszok mellett gyakorlati ajánlásokat kínál a napodhoz – például a legjobb időablakot az indulásra –, a jelenlegi előrejelzésből levezetve." },
    ],
  },
  bg: {
    "air-quality": [
      { q: "Какво означава Европейският индекс за качество на въздуха?", a: "Той обединява основните замърсители в една скала от добър до изключително лош, превръщайки няколко концентрации в едно разбираемо ниво за здравето." },
      { q: "Кои замърсители влияят най-много на качеството на въздуха?", a: "Фините прахови частици (ФПЧ2,5), приземният озон и азотният диоксид обикновено са основните фактори. Изгледът показва всеки от тях и откроява преобладаващия замърсител, който задава общия индекс." },
      { q: "Откъде идват данните за качеството на въздуха?", a: "От европейския модел за качество на въздуха CAMS през Open-Meteo, който дава съгласувани глобални моделни оценки вместо да разчита на една близка измервателна станция." },
    ],
    pollen: [
      { q: "Кои видове полен обхваща прогнозата?", a: "Проследяват се основните алергенни полени – треви, бреза, елша, пелин, амброзия и маслина – всеки със собствена концентрация и ниво на риск, защото хората реагират на различни растения." },
      { q: "Как се определя нивото на поленов риск?", a: "Концентрациите на зърна от европейския модел CAMS се разделят на ниска, умерена, висока и много висока, така че получавате ясна оценка на риска вместо сурово число, което е трудно за тълкуване." },
      { q: "Къде е достъпна прогнозата за полени?", a: "Данните идват от европейския ансамбъл CAMS, затова покритието е най-силно в Европа; извън тази област прогнозата не се показва, вместо да бъде предполагана." },
    ],
    aviation: [
      { q: "Какво означават летателните категории VFR, MVFR, IFR и LIFR?", a: "Класифицират условията за полет според оценената долна граница на облаците и видимостта: VFR е ясно, MVFR гранично, IFR изисква прибори, а LIFR е най-ограничаващо. Таблото винаги показва по-ограничаващата от двете." },
      { q: "Как се оценяват долната граница на облаците и видимостта?", a: "Идват от изхода на числени метеорологични модели през Open-Meteo: височина на долната граница на облаците и хоризонтална видимост за точното ви местоположение. Това са оценки на модела за планиране, а не наблюдаван METAR от летището." },
      { q: "Заменя ли това официален авиационен метеорологичен брифинг?", a: "Не. Това е помощ за планиране, изчислена от прогнозни модели. Преди полет винаги вземайте официалния брифинг METAR, TAF и NOTAM от компетентния авиационен орган." },
      { q: "Откъде идват данните и колко често се обновяват?", a: "Изчисляват се от данни на числени метеорологични модели през Open-Meteo и се обновяват автоматично, отразявайки най-новото налично изпълнение на модела за избраното място." },
    ],
    climate: [
      { q: "Какво представляват климатичните норми?", a: "Климатичните норми са дългосрочни средни стойности – обикновено за около 30 години – на температура, валежи и други променливи за дадено място. Описват обичайните условия на всеки месец, за разлика от конкретна прогноза." },
      { q: "По какво се различава това от прогнозата?", a: "Прогнозата предсказва реалното време на следващите дни; изгледът за климат показва типичните, осреднени условия на всеки месец. Използвайте изгледа за климат за планиране месеци напред, а прогнозата за следващите дни." },
      { q: "Откъде идват климатичните данни?", a: "Извеждат се от данни от реанализ (ERA5) през Open-Meteo, които съчетават десетилетия наблюдения и изходи на модели в последователен дългосрочен запис за произволни координати." },
    ],
    history: [
      { q: "Колко назад стига историята на времето?", a: "Този изглед се съсредоточава върху времето ден по ден през последните седмици за вашето място, извеждайки най-топлите, най-студените и най-дъждовните дни от този период, за да видите как е протекла скорошната фаза." },
      { q: "Това измерени или моделирани данни ли са?", a: "Стойностите идват от реанализ: съчетание от наблюдения и метеорологичен модел, което дава последователен запис за произволни координати, дори там, където не е имало станция. Това е най-добрата налична оценка на това, което действително се е случило." },
      { q: "Откъде идват данните?", a: "Историческите стойности се предоставят чрез архива за реанализ на Open-Meteo за точното ви местоположение." },
    ],
    hourly: [
      { q: "Колко часа обхваща часовата прогноза?", a: "Обхваща следващите 48 часа на стъпки от един час, с температура, усещана температура, вероятност и количество на дъжда, вятър, пориви, налягане, влажност, облачност, видимост и UV индекс за всеки час." },
      { q: "Мога ли да експортирам часовите данни?", a: "Да. Пълната часова таблица се експортира като CSV, JSON, XML или PDF, за да отворите стойностите в електронна таблица, да ги включите в собствените си анализи или да ги отпечатате." },
      { q: "Колко често се обновява?", a: "Обновява се автоматично от най-новото изпълнение на числен метеорологичен модел през Open-Meteo за точното ви местоположение." },
    ],
    longrange: [
      { q: "Колко надеждна е прогноза за 35 дни?", a: "Първите дни са най-надеждни; точността намалява с хоризонта. Затова изгледът показва ансамбъл с конус на достоверност, който се разширява към 35-ия ден – приемайте далечния хоризонт като тенденция, а не като точна прогноза." },
      { q: "Какво означава конусът на достоверност?", a: "Визуализира несигурността на прогнозата: тясна лента означава, че членовете на ансамбъла до голяма степен са съгласни, широка – че се разминават. Лентата естествено се разширява, колкото по-далеч стига хоризонтът." },
      { q: "Откъде идват данните?", a: "Тенденцията на ансамбъла се изчислява от данни на числени метеорологични модели през Open-Meteo и се обновява автоматично за точното ви местоположение." },
    ],
    map: [
      { q: "Какви слоеве може да показва метеорологичната карта?", a: "Наслагва анимиран радар за валежи, както и слоеве за вятър, температура и облачност върху интерактивна световна базова карта, с маркери на градове за условията в реално време. Стилът на базовата карта и метеорологичният слой са независими оси, които можете да комбинирате свободно." },
      { q: "Мога ли да споделя конкретен изглед на картата?", a: "Да. Стилът, слоят и откроените градове се запазват в URL адреса, така че можете да запазите или изпратите връзка, която отваря отново точно същата карта." },
      { q: "Откъде идват данните на картата?", a: "Метеорологичните слоеве и условията на градовете се изчисляват от данни на числени метеорологични модели през Open-Meteo; базовата карта е стандартна векторна карта." },
    ],
    outlook: [
      { q: "Какво показва този изглед?", a: "Показва карта на времето в национален мащаб, която можете да превключвате между температура, валежи, облачност и вятър, плюс тридневна прогноза – днес, утре и вдругиден – с максимумите, минимумите, условията и вероятността за дъжд за всеки ден за цялата държава." },
      { q: "Мога ли да направя връзка към конкретна държава и ден?", a: "Да. Картата използва споделяеми URL адреси като /weather-map-forecast/<държава> и /weather-map-forecast/<държава>/tomorrow, така че всеки изглед държава-и-ден може да бъде запазен или споделен." },
      { q: "Докъде стига прогнозата?", a: "Картата и плочките обхващат следващите три дни – днес, утре и вдругиден. За по-дълъг хоризонт използвайте дългосрочната прогноза, а за радар за дъжд на живо – картата на времето." },
    ],
    severe: [
      { q: "Откъде идват официалните метеорологични предупреждения?", a: "Предупрежденията идват от национални служби – DWD (Германия), NWS (САЩ), JMA (Япония) и MeteoAlarm в цяла Европа – като за останалите райони се показват сигнали, изведени от модела. Всяко предупреждение показва степента на опасност и срока си на валидност." },
      { q: "Това официална служба за предупреждения ли е?", a: "За удобство обединява и показва официалните предупреждения наред с оценка на риска, базирана на модели, но при животозастрашаващи решения винаги следвайте указанията на вашата национална метеорологична служба и местните власти." },
      { q: "Колко често се обновява?", a: "Обновява се автоматично за вашето място, изтегля най-новите предупреждения и преизчислява базирания на модели риск от най-новото изпълнение на модела." },
    ],
    travel: [
      { q: "Как изгледът за пътуване решава къде времето е най-добро?", a: "Класира градове, плажове и ски курорти според условия в реално време – топлина, слънце, дъжд и вятър – използвайки същите числени метеорологични модели като прогнозата, така че класацията отразява текущата ситуация, а не средни стойности." },
      { q: "Мога ли да сравнявам дестинации?", a: "Да. Можете да поставите кандидат-дестинации една до друга по критериите, които имат значение за пътуване, и да видите близки места, класирани според това колко са приятни точно сега." },
      { q: "Откъде идват данните?", a: "Всички условия и класации се изчисляват от данни на числени метеорологични модели през Open-Meteo и се обновяват автоматично." },
    ],
    copilot: [
      { q: "Какво мога да питам метеорологичния копилот?", a: "Питайте каквото и да е за прогнозата на обикновен език – трябва ли ви чадър, най-добрият ден за работа навън, кога вятърът отслабва – и той отговаря директно от данни на модел в реално време за вашето място." },
      { q: "Отговорите основават ли се на реални прогнозни данни?", a: "Да. Копилотът се опира на същите данни от числени метеорологични модели (през Open-Meteo) като останалата част от приложението, така че отговорите отразяват реалната текуща прогноза, а не общи догадки." },
      { q: "Дава ли и препоръки?", a: "Наред с директните отговори предлага практически препоръки за деня ви – например най-добрия прозорец да излезете – изведени от текущата прогноза." },
    ],
  },
  hr: {
    "air-quality": [
      { q: "Što znači Europski indeks kvalitete zraka?", a: "Glavne onečišćujuće tvari spaja u jednu ljestvicu od dobre do iznimno loše i više koncentracija pretvara u jednu čitljivu zdravstvenu razinu." },
      { q: "Koje tvari najviše utječu na kvalitetu zraka?", a: "Sitne čestice (PM2,5), prizemni ozon i dušikov dioksid obično su glavni čimbenici. Prikaz pokazuje svaku od njih i ističe prevladavajuću tvar koja određuje ukupni indeks." },
      { q: "Odakle dolaze podaci o kvaliteti zraka?", a: "Iz europskog modela kvalitete zraka CAMS putem Open-Meteo, koji daje dosljedne globalne modelske procjene umjesto oslanjanja na jednu obližnju mjernu postaju." },
    ],
    pollen: [
      { q: "Koje vrste peluda prognoza obuhvaća?", a: "Prati glavne alergene peludi – trave, brezu, johu, pelin, ambroziju i maslinu – svaku s vlastitom koncentracijom i razinom rizika, jer ljudi reagiraju na različite biljke." },
      { q: "Kako se određuje razina peludnog rizika?", a: "Koncentracije zrnaca iz europskog modela CAMS razvrstavaju se u nisku, umjerenu, visoku i vrlo visoku, pa dobivate upotrebljiv rizik umjesto sirovog broja koji je teško protumačiti." },
      { q: "Gdje je peludna prognoza dostupna?", a: "Podaci dolaze iz europskog ansambla CAMS, pa je pokrivenost najjača u Europi; izvan tog područja prognoza se radije ne prikazuje nego da se nagađa." },
    ],
    aviation: [
      { q: "Što znače kategorije leta VFR, MVFR, IFR i LIFR?", a: "Klasificiraju uvjete leta prema procijenjenoj bazi oblaka i vidljivosti: VFR je vedro, MVFR granično, IFR zahtijeva instrumente, a LIFR je najograničavajući. Ploča uvijek prikazuje nepovoljniju od tih dviju vrijednosti." },
      { q: "Kako se procjenjuju baza oblaka i vidljivost?", a: "Dobivaju se iz rezultata numeričkih vremenskih modela putem Open-Meteo: visina baze oblaka i horizontalna vidljivost za vašu točnu lokaciju. To su procjene modela za planiranje, a ne opaženi METAR sa zračne luke." },
      { q: "Zamjenjuje li ovo službeni zrakoplovni meteorološki briefing?", a: "Ne. To je pomoć pri planiranju izračunata iz prognostičkih modela. Prije leta uvijek nabavite službeni METAR, TAF i NOTAM briefing od svoje zrakoplovne vlasti." },
      { q: "Odakle dolaze podaci i koliko se često ažuriraju?", a: "Izračunavaju se iz podataka numeričkih vremenskih modela putem Open-Meteo i ažuriraju se automatski, odražavajući najnovije dostupno izvođenje modela za odabrano mjesto." },
    ],
    climate: [
      { q: "Što su klimatske norme?", a: "Klimatske norme dugoročni su prosjeci – obično oko 30 godina – temperature, oborina i drugih varijabli za mjesto. Opisuju uobičajene uvjete svakog mjeseca, za razliku od konkretne prognoze." },
      { q: "Po čemu se to razlikuje od prognoze?", a: "Prognoza predviđa stvarno vrijeme idućih dana; prikaz klime pokazuje tipične, prosječne uvjete svakog mjeseca. Prikaz klime koristite za planiranje mjesecima unaprijed, a prognozu za iduće dane." },
      { q: "Odakle dolaze klimatski podaci?", a: "Izvode se iz podataka reanalize (ERA5) putem Open-Meteo, koji spajaju desetljeća promatranja i rezultata modela u dosljedan dugoročni zapis za bilo koje koordinate." },
    ],
    history: [
      { q: "Koliko unatrag seže povijest vremena?", a: "Ovaj se prikaz usredotočuje na posljednje tjedne dnevnog vremena za vaše mjesto, ističući najtoplije, najhladnije i najkišovitije dane tog razdoblja, da vidite kako je protekla nedavna faza." },
      { q: "Jesu li to izmjereni ili modelirani podaci?", a: "Vrijednosti dolaze iz reanalize: spoja promatranja i vremenskog modela koji daje dosljedan zapis za bilo koje koordinate, čak i ondje gdje nije bilo postaje. To je najbolja dostupna procjena onoga što se doista dogodilo." },
      { q: "Odakle dolaze podaci?", a: "Povijesne vrijednosti pružaju se putem arhive reanalize Open-Meteo za vašu točnu lokaciju." },
    ],
    hourly: [
      { q: "Koliko sati pokriva satna prognoza?", a: "Pokriva idućih 48 sati u koracima od jednog sata, s temperaturom, osjetnom temperaturom, vjerojatnošću i količinom kiše, vjetrom, udarima, tlakom, vlažnošću, naoblakom, vidljivošću i UV indeksom za svaki sat." },
      { q: "Mogu li izvesti satne podatke?", a: "Da. Cijelu satnu tablicu možete izvesti u CSV, JSON, XML ili PDF – vrijednosti tako otvorite u proračunskoj tablici, uključite u vlastite analize ili ispišete." },
      { q: "Koliko se često ažurira?", a: "Ažurira se automatski iz najnovijeg izvođenja numeričkog vremenskog modela putem Open-Meteo za vašu točnu lokaciju." },
    ],
    longrange: [
      { q: "Koliko je pouzdana prognoza na 35 dana?", a: "Prvi su dani najpouzdaniji; točnost opada s horizontom. Zato prikaz pokazuje ansambl sa stošcem pouzdanosti koji se širi prema 35. danu – daleki horizont tretirajte kao trend, a ne kao preciznu prognozu." },
      { q: "Što znači stožac pouzdanosti?", a: "Vizualizira nesigurnost prognoze: uski pojas znači da se članovi ansambla uglavnom slažu, široki da se razilaze. Pojas se prirodno širi kako horizont odmiče." },
      { q: "Odakle dolaze podaci?", a: "Trend ansambla izračunava se iz podataka numeričkih vremenskih modela putem Open-Meteo i ažurira se automatski za vašu točnu lokaciju." },
    ],
    map: [
      { q: "Koje slojeve karta vremena može prikazati?", a: "Preklapa animirani radar oborina te slojeve vjetra, temperature i naoblake preko interaktivne svjetske osnovne karte, s oznakama gradova za uvjete u stvarnom vremenu. Stil osnovne karte i sloj vremena neovisne su osi koje možete slobodno kombinirati." },
      { q: "Mogu li podijeliti određeni prikaz karte?", a: "Da. Stil, sloj i istaknuti gradovi spremaju se u URL, pa možete spremiti ili poslati vezu koja ponovno otvara točno istu kartu." },
      { q: "Odakle dolaze podaci karte?", a: "Slojevi vremena i uvjeti gradova izračunavaju se iz podataka numeričkih vremenskih modela putem Open-Meteo; osnovna karta standardna je vektorska karta." },
    ],
    outlook: [
      { q: "Što prikazuje ovaj prikaz?", a: "Prikazuje kartu vremena na razini zemlje koju možete prebacivati između temperature, oborine, naoblake i vjetra, uz trodnevnu prognozu – danas, sutra i prekosutra – s maksimumima, minimumima, uvjetima i vjerojatnošću kiše svakog dana za cijelu zemlju." },
      { q: "Mogu li postaviti poveznicu na određenu zemlju i dan?", a: "Da. Karta koristi URL-ove za dijeljenje poput /weather-map-forecast/<zemlja> i /weather-map-forecast/<zemlja>/tomorrow, pa se svaki prikaz zemlje i dana može spremiti ili podijeliti." },
      { q: "Koliko daleko seže prognoza?", a: "Karta i pločice pokrivaju sljedeća tri dana – danas, sutra i prekosutra. Za dulji horizont upotrijebite dugoročnu prognozu, a za radar kiše uživo kartu vremena." },
    ],
    severe: [
      { q: "Odakle dolaze službena vremenska upozorenja?", a: "Upozorenja dolaze od nacionalnih službi – DWD (Njemačka), NWS (SAD), JMA (Japan) i MeteoAlarm diljem Europe – s izvedenim signalima drugdje. Svako upozorenje prikazuje svoju ozbiljnost i razdoblje valjanosti." },
      { q: "Je li ovo službeni sustav upozorenja?", a: "Radi praktičnosti objedinjuje i prikazuje službena upozorenja uz procjenu rizika utemeljenu na modelima, ali za odluke o životnoj sigurnosti uvijek slijedite upute svoje nacionalne meteorološke službe i lokalnih vlasti." },
      { q: "Koliko se često ažurira?", a: "Ažurira se automatski za vaše mjesto, dohvaća najnovija upozorenja i ponovno izračunava rizik utemeljen na modelima iz najnovijeg izvođenja modela." },
    ],
    travel: [
      { q: "Kako prikaz putovanja odlučuje gdje je vrijeme najbolje?", a: "Rangira gradove, plaže i skijališta prema uvjetima u stvarnom vremenu – toplina, sunce, kiša i vjetar – koristeći iste numeričke vremenske modele kao i prognoza, pa poredak odražava trenutačno stanje, a ne prosjeke." },
      { q: "Mogu li usporediti odredišta?", a: "Da. Odabrana odredišta možete usporediti jedno uz drugo prema kriterijima važnima za putovanje i vidjeti obližnja mjesta rangirana prema tome koliko su ugodna upravo sada." },
      { q: "Odakle dolaze podaci?", a: "Svi uvjeti i poreci izračunavaju se iz podataka numeričkih vremenskih modela putem Open-Meteo i ažuriraju se automatski." },
    ],
    copilot: [
      { q: "Što mogu pitati vremenskog kopilota?", a: "Pitajte bilo što o prognozi običnim jezikom – trebate li kišobran, najbolji dan za posao vani, kada vjetar slabi – i odgovara izravno iz podataka modela u stvarnom vremenu za vaše mjesto." },
      { q: "Temelje li se odgovori na stvarnim prognostičkim podacima?", a: "Da. Kopilot se oslanja na iste podatke numeričkih vremenskih modela (putem Open-Meteo) kao i ostatak aplikacije, pa odgovori odražavaju stvarnu trenutačnu prognozu, a ne opća nagađanja." },
      { q: "Daje li i preporuke?", a: "Uz izravne odgovore nudi praktične preporuke za vaš dan – poput najboljeg trenutka za izlazak – izvedene iz trenutačne prognoze." },
    ],
  },
  sl: {
    "air-quality": [
      { q: "Kaj pomeni Evropski indeks kakovosti zraka?", a: "Glavna onesnaževala združuje v eno lestvico od dobre do izjemno slabe in več koncentracij pretvori v eno berljivo zdravstveno raven." },
      { q: "Katera onesnaževala najbolj vplivajo na kakovost zraka?", a: "Drobni delci (PM2,5), prizemni ozon in dušikov dioksid so običajno glavni dejavniki. Pogled prikaže vsakega in izpostavi prevladujoče onesnaževalo, ki določa skupni indeks." },
      { q: "Od kod prihajajo podatki o kakovosti zraka?", a: "Iz evropskega modela kakovosti zraka CAMS prek Open-Meteo, ki daje dosledne globalne modelske ocene namesto zanašanja na eno bližnjo merilno postajo." },
    ],
    pollen: [
      { q: "Katere vrste peloda napoved zajema?", a: "Spremlja glavne alergene pelode – trave, brezo, jelšo, pelin, ambrozijo in oljko – vsakega z lastno koncentracijo in stopnjo tveganja, saj se ljudje odzivajo na različne rastline." },
      { q: "Kako se določi stopnja pelodnega tveganja?", a: "Koncentracije zrn iz evropskega modela CAMS se razvrstijo v nizko, zmerno, visoko in zelo visoko, tako da dobite uporabno tveganje namesto surove številke, ki jo je težko razbrati." },
      { q: "Kje je pelodna napoved na voljo?", a: "Podatki prihajajo iz evropskega ansambla CAMS, zato je pokritost najmočnejša v Evropi; zunaj tega območja se napoved raje ne prikaže, kot da bi jo ugibali." },
    ],
    aviation: [
      { q: "Kaj pomenijo letalske kategorije VFR, MVFR, IFR in LIFR?", a: "Razvrščajo pogoje leta glede na ocenjeno spodnjo mejo oblakov in vidljivost: VFR je jasno, MVFR mejno, IFR zahteva inštrumente, LIFR pa je najbolj omejujoč. Plošča vedno prikaže bolj omejujočo od obeh." },
      { q: "Kako se ocenita spodnja meja oblakov in vidljivost?", a: "Izhajata iz rezultatov numeričnih vremenskih modelov prek Open-Meteo: višina spodnje meje oblakov in vodoravna vidljivost za vašo natančno lokacijo. To so modelske ocene za načrtovanje, ne opaženi METAR z letališča." },
      { q: "Ali to nadomešča uradni letalski vremenski briefing?", a: "Ne. To je pripomoček za načrtovanje, izračunan iz napovednih modelov. Pred letom vedno pridobite uradni briefing METAR, TAF in NOTAM pri svoji letalski oblasti." },
      { q: "Od kod prihajajo podatki in kako pogosto se posodabljajo?", a: "Izračunani so iz podatkov numeričnih vremenskih modelov prek Open-Meteo in se samodejno posodabljajo, pri čemer odražajo najnovejši razpoložljivi zagon modela za izbrani kraj." },
    ],
    climate: [
      { q: "Kaj so podnebne norme?", a: "Podnebne norme so dolgoročna povprečja – običajno okoli 30 let – temperature, padavin in drugih spremenljivk za kraj. Opisujejo običajne razmere vsakega meseca, za razliko od konkretne napovedi." },
      { q: "Po čem se to razlikuje od napovedi?", a: "Napoved napove dejansko vreme prihodnjih dni; prikaz podnebja prikaže tipične, povprečene razmere vsakega meseca. Prikaz podnebja uporabite za načrtovanje mesece vnaprej, napoved pa za prihodnje dni." },
      { q: "Od kod prihajajo podnebni podatki?", a: "Izpeljani so iz podatkov ponovne analize (ERA5) prek Open-Meteo, ki združujejo desetletja opazovanj in modelnih rezultatov v skladen dolgoročni zapis za katere koli koordinate." },
    ],
    history: [
      { q: "Kako daleč nazaj sega zgodovina vremena?", a: "Ta prikaz se osredotoča na zadnje tedne dnevnega vremena za vaš kraj in izpostavlja najtoplejše, najhladnejše in najbolj deževne dni tega obdobja, da vidite, kako je potekala nedavna faza." },
      { q: "Ali so to izmerjeni ali modelirani podatki?", a: "Vrednosti izhajajo iz ponovne analize: kombinacije opazovanj in vremenskega modela, ki daje skladen zapis za katere koli koordinate, tudi tam, kjer postaje ni bilo. To je najboljša razpoložljiva ocena tega, kar se je dejansko zgodilo." },
      { q: "Od kod prihajajo podatki?", a: "Zgodovinske vrednosti so na voljo prek arhiva ponovne analize Open-Meteo za vašo natančno lokacijo." },
    ],
    hourly: [
      { q: "Koliko ur pokriva urna napoved?", a: "Pokriva naslednjih 48 ur v korakih po eno uro, s temperaturo, občuteno temperaturo, verjetnostjo in količino dežja, vetrom, sunki, tlakom, vlažnostjo, oblačnostjo, vidnostjo in UV indeksom za vsako uro." },
      { q: "Ali lahko izvozim urne podatke?", a: "Da. Celotno urno tabelo lahko izvozite v CSV, JSON, XML ali PDF – vrednosti tako odprete v preglednici, jih vključite v lastne analize ali natisnete." },
      { q: "Kako pogosto se posodablja?", a: "Samodejno se posodablja iz najnovejšega zagona numeričnega vremenskega modela prek Open-Meteo za vašo natančno lokacijo." },
    ],
    longrange: [
      { q: "Kako zanesljiva je napoved za 35 dni?", a: "Prvi dnevi so najbolj zanesljivi; natančnost z obzorjem upada. Zato prikaz prikazuje ansambel s stožcem zaupanja, ki se širi proti 35. dnevu – daljno obzorje obravnavajte kot trend, ne kot natančno napoved." },
      { q: "Kaj pomeni stožec zaupanja?", a: "Prikazuje negotovost napovedi: ozek pas pomeni, da se člani ansambla večinoma ujemajo, širok pa, da se razhajajo. Pas se naravno širi, ko se obzorje oddaljuje." },
      { q: "Od kod prihajajo podatki?", a: "Trend ansambla se izračuna iz podatkov numeričnih vremenskih modelov prek Open-Meteo in se samodejno posodablja za vašo natančno lokacijo." },
    ],
    map: [
      { q: "Katere sloje lahko prikaže vremenski zemljevid?", a: "Prekrije animirani padavinski radar ter sloje vetra, temperature in oblačnosti na interaktivnem svetovnem osnovnem zemljevidu, z oznakami mest za pogoje v realnem času. Slog osnovnega zemljevida in vremenski sloj sta neodvisni osi, ki ju lahko poljubno kombinirate." },
      { q: "Ali lahko delim določen pogled zemljevida?", a: "Da. Slog, sloj in izpostavljena mesta se shranijo v URL, tako da lahko shranite ali pošljete povezavo, ki znova odpre natanko isti zemljevid." },
      { q: "Od kod prihajajo podatki zemljevida?", a: "Vremenski sloji in pogoji mest se izračunajo iz podatkov numeričnih vremenskih modelov prek Open-Meteo; osnovni zemljevid je standardni vektorski zemljevid." },
    ],
    outlook: [
      { q: "Kaj prikazuje ta pogled?", a: "Prikazuje zemljevid vremena na ravni države, ki ga lahko preklapljate med temperaturo, padavinami, oblačnostjo in vetrom, ter trodnevno napoved – danes, jutri in pojutrišnjim – z najvišjimi, najnižjimi vrednostmi, pogoji in možnostjo dežja za vsak dan za celotno državo." },
      { q: "Ali lahko povežem na določeno državo in dan?", a: "Da. Zemljevid uporablja povezave za deljenje, kot sta /weather-map-forecast/<država> in /weather-map-forecast/<država>/tomorrow, tako da je mogoče vsak pogled države in dneva shraniti ali deliti." },
      { q: "Kako daleč sega napoved?", a: "Zemljevid in ploščice zajemajo naslednje tri dni – danes, jutri in pojutrišnjim. Za daljše obdobje uporabite dolgoročno napoved, za radar dežja v živo pa zemljevid vremena." },
    ],
    severe: [
      { q: "Od kod prihajajo uradna vremenska opozorila?", a: "Opozorila prihajajo od nacionalnih služb – DWD (Nemčija), NWS (ZDA), JMA (Japonska) in MeteoAlarm po vsej Evropi – z izpeljanimi signali drugod. Vsako opozorilo prikaže svojo resnost in časovno okno, ki ga pokriva." },
      { q: "Ali je to uradna služba za opozarjanje?", a: "Zaradi udobja združuje in prikazuje uradna opozorila poleg ocene tveganja na podlagi modelov, a pri življenjsko pomembnih odločitvah vedno sledite navodilom svoje nacionalne vremenske službe in lokalnih oblasti." },
      { q: "Kako pogosto se posodablja?", a: "Samodejno se posodablja za vaš kraj, pridobi najnovejša opozorila in znova izračuna tveganje na podlagi modelov iz najnovejšega zagona modela." },
    ],
    travel: [
      { q: "Kako prikaz potovanja odloči, kje je vreme najboljše?", a: "Razvrsti mesta, plaže in smučišča glede na pogoje v realnem času – toplota, sonce, dež in veter – z istimi numeričnimi vremenskimi modeli kot napoved, tako da razvrstitev odraža trenutno stanje, ne povprečij." },
      { q: "Ali lahko primerjam cilje?", a: "Da. Kandidatne cilje lahko postavite enega ob drugega glede na merila, pomembna za potovanje, in vidite bližnje kraje, razvrščene glede na to, kako prijetni so prav zdaj." },
      { q: "Od kod prihajajo podatki?", a: "Vsi pogoji in razvrstitve se izračunajo iz podatkov numeričnih vremenskih modelov prek Open-Meteo in se samodejno posodabljajo." },
    ],
    copilot: [
      { q: "Kaj lahko vprašam vremenskega sopilota?", a: "Vprašajte karkoli o napovedi v vsakdanjem jeziku – ali potrebujete dežnik, najboljši dan za delo na prostem, kdaj veter poneha – in odgovori neposredno iz podatkov modela v realnem času za vaš kraj." },
      { q: "Ali odgovori temeljijo na resničnih napovednih podatkih?", a: "Da. Sopilot se opira na iste podatke numeričnih vremenskih modelov (prek Open-Meteo) kot preostanek aplikacije, tako da odgovori odražajo resnično trenutno napoved, ne splošnih ugibanj." },
      { q: "Ali daje tudi priporočila?", a: "Ob neposrednih odgovorih ponuja praktična priporočila za vaš dan – na primer najboljše okno za odhod – izpeljana iz trenutne napovedi." },
    ],
  },
  et: {
    "air-quality": [
      { q: "Mida tähendab Euroopa õhukvaliteedi indeks?", a: "See ühendab peamised saasteained üheks skaalaks heast äärmiselt halvani ja muudab mitu sisaldust üheks loetavaks tervisetasemeks." },
      { q: "Millised saasteained mõjutavad õhukvaliteeti kõige rohkem?", a: "Peened osakesed (PM2,5), maapinnalähedane osoon ja lämmastikdioksiid on tavaliselt suurimad tegurid. Vaade näitab igaüht ja toob esile valdava saasteaine, mis määrab koondindeksi." },
      { q: "Kust pärinevad õhukvaliteedi andmed?", a: "Euroopa CAMS-i õhukvaliteedi mudelist Open-Meteo kaudu, mis annab järjepidevaid globaalseid mudelihinnanguid, selle asemel et tugineda ühele lähedalasuvale mõõtejaamale." },
    ],
    pollen: [
      { q: "Milliseid õietolmu liike prognoos hõlmab?", a: "See jälgib peamisi allergeenseid õietolme – kõrrelised, kask, lepp, puju, ambroosia ja oliiv – igaüht oma sisalduse ja riskitasemega, sest inimesed reageerivad eri taimedele." },
      { q: "Kuidas õietolmu riskitase määratakse?", a: "Euroopa CAMS-mudeli terade sisaldused jaotatakse madalaks, mõõdukaks, kõrgeks ja väga kõrgeks, nii et saate kasutatava riski, mitte raskesti tõlgendatava toornumbri." },
      { q: "Kus on õietolmu prognoos saadaval?", a: "Andmed pärinevad Euroopa CAMS-ansamblist, seega on kaetus tugevaim Euroopas; väljaspool seda ala prognoosi pigem ei näidata, kui et see ära arvataks." },
    ],
    aviation: [
      { q: "Mida tähendavad lennukategooriad VFR, MVFR, IFR ja LIFR?", a: "Need liigitavad lennutingimused hinnatud pilvede alumise piiri ja nähtavuse põhjal: VFR on selge, MVFR piiripealne, IFR nõuab instrumente ja LIFR on kõige piiravam. Tabel näitab alati kahest piiravamat." },
      { q: "Kuidas hinnatakse pilvede alumist piiri ja nähtavust?", a: "Need pärinevad numbriliste ilmamudelite väljunditest Open-Meteo kaudu: pilvede alumise piiri kõrgus ja horisontaalne nähtavus teie täpse asukoha jaoks. Need on mudeli hinnangud planeerimiseks, mitte lennuväljalt vaadeldud METAR." },
      { q: "Kas see asendab ametlikku lennuilma briifingut?", a: "Ei. See on planeerimisabi, mis on arvutatud prognoosimudelitest. Hankige enne lendu alati ametlik METAR-, TAF- ja NOTAM-briifing oma lennundusametilt." },
      { q: "Kust andmed pärinevad ja kui sageli neid uuendatakse?", a: "Need arvutatakse numbriliste ilmamudelite andmetest Open-Meteo kaudu ja uuenevad automaatselt, peegeldades valitud koha jaoks uusimat saadaolevat mudelijooksu." },
    ],
    climate: [
      { q: "Mis on kliimanormid?", a: "Kliimanormid on pikaajalised keskmised – tavaliselt umbes 30 aasta kohta – temperatuurist, sademetest ja muudest muutujatest koha jaoks. Need kirjeldavad iga kuu tavapäraseid tingimusi, erinevalt konkreetsest prognoosist." },
      { q: "Mille poolest see prognoosist erineb?", a: "Prognoos ennustab lähipäevade tegelikku ilma; kliimavaade näitab iga kuu tüüpilisi, keskmistatud tingimusi. Kasutage kliimavaadet kuude kaupa ette planeerimiseks ja prognoosi lähipäevadeks." },
      { q: "Kust kliimaandmed pärinevad?", a: "Need tuletatakse taasanalüüsi andmetest (ERA5) Open-Meteo kaudu, mis ühendavad aastakümnete vaatlused ja mudeliväljundid järjepidevaks pikaajaliseks kirjeks mis tahes koordinaadi jaoks." },
    ],
    history: [
      { q: "Kui kaugele ulatub ilmaajalugu?", a: "See vaade keskendub teie koha viimaste nädalate päevasele ilmale, tõstes esile selle perioodi kõige soojemad, külmemad ja vihmasemad päevad, et näeksite, kuidas hiljutine faas kulges." },
      { q: "Kas need on mõõdetud või modelleeritud andmed?", a: "Väärtused pärinevad taasanalüüsist: vaatluste ja ilmamudeli segust, mis annab järjepideva kirje mis tahes koordinaadi jaoks, ka seal, kus jaama polnud. See on parim saadaolev hinnang selle kohta, mis tegelikult juhtus." },
      { q: "Kust andmed pärinevad?", a: "Ajaloolised väärtused pakutakse Open-Meteo taasanalüüsi arhiivi kaudu teie täpse asukoha jaoks." },
    ],
    hourly: [
      { q: "Mitu tundi hõlmab tunniprognoos?", a: "See hõlmab järgmisi 48 tundi ühetunniste sammudega, temperatuuri, tajutava temperatuuri, vihma tõenäosuse ja koguse, tuule, puhangute, rõhu, niiskuse, pilvisuse, nähtavuse ja UV-indeksiga iga tunni kohta." },
      { q: "Kas ma saan tunniandmeid eksportida?", a: "Jah. Kogu tunnitabeli saab eksportida CSV-, JSON-, XML- või PDF-failina, et avada väärtused arvutustabelis, lisada need oma analüüsidesse või välja printida." },
      { q: "Kui sageli seda uuendatakse?", a: "See uueneb automaatselt uusimast numbrilise ilmamudeli jooksust Open-Meteo kaudu teie täpse asukoha jaoks." },
    ],
    longrange: [
      { q: "Kui usaldusväärne on 35 päeva prognoos?", a: "Esimesed päevad on kõige usaldusväärsemad; täpsus väheneb horisondiga. Seetõttu näitab vaade ansamblit usalduskoonusega, mis laieneb 35. päeva poole – käsitlege kauget horisonti trendina, mitte täpse ennustusena." },
      { q: "Mida tähendab usalduskoonus?", a: "See visualiseerib prognoosi ebakindlust: kitsas riba tähendab, et ansambli liikmed on suures osas nõus, lai aga, et nad lahknevad. Riba laieneb loomulikult, mida kaugemale horisont ulatub." },
      { q: "Kust andmed pärinevad?", a: "Ansambli trend arvutatakse numbriliste ilmamudelite andmetest Open-Meteo kaudu ja uueneb automaatselt teie täpse asukoha jaoks." },
    ],
    map: [
      { q: "Milliseid kihte ilmakaart näidata saab?", a: "See katab animeeritud sademeteradari ning tuule-, temperatuuri- ja pilvekihid interaktiivsel üleilmsel aluskaardil, linnamärgistega reaalajas tingimuste jaoks. Aluskaardi stiil ja ilmakiht on sõltumatud teljed, mida saate vabalt kombineerida." },
      { q: "Kas ma saan jagada kindlat kaardivaadet?", a: "Jah. Stiil, kiht ja esiletõstetud linnad salvestatakse URL-i, nii et saate salvestada või saata lingi, mis avab uuesti täpselt sama kaardi." },
      { q: "Kust kaardiandmed pärinevad?", a: "Ilmakihid ja linnade tingimused arvutatakse numbriliste ilmamudelite andmetest Open-Meteo kaudu; aluskaart on standardne vektorkaart." },
    ],
    outlook: [
      { q: "Mida see vaade näitab?", a: "See näitab riigiülest ilmakaarti, mille puhul saate lülituda temperatuuri, sademete, pilvisuse ja tuule vahel, ning kolme päeva prognoosi – täna, homme ja ülehomme – iga päeva maksimumide, miinimumide, tingimuste ja vihma tõenäosusega kogu riigi kohta." },
      { q: "Kas ma saan linkida kindlale riigile ja päevale?", a: "Jah. Kaart kasutab jagatavaid URL-e nagu /weather-map-forecast/<riik> ja /weather-map-forecast/<riik>/tomorrow, nii et iga riigi-ja-päeva vaadet saab salvestada või jagada." },
      { q: "Kui kaugele prognoos ulatub?", a: "Kaart ja plaadid katavad järgmised kolm päeva – täna, homme ja ülehomme. Pikema perioodi jaoks kasutage pikaajalist prognoosi ja reaalajas vihmaradari jaoks ilmakaarti." },
    ],
    severe: [
      { q: "Kust pärinevad ametlikud ilmahoiatused?", a: "Hoiatused pärinevad riiklikelt teenistustelt – DWD (Saksamaa), NWS (USA), JMA (Jaapan) ja MeteoAlarm üle kogu Euroopa – tuletatud signaalidega mujal. Iga hoiatus näitab oma raskusastet ja ajaakent, mida see katab." },
      { q: "Kas see on ametlik hoiatusteenus?", a: "Mugavuse huvides koondab ja kuvab see ametlikud hoiatused mudelipõhise riskihinnangu kõrval, kuid elutähtsate otsuste puhul järgige alati oma riikliku ilmateenistuse ja kohalike ametiasutuste juhiseid." },
      { q: "Kui sageli seda uuendatakse?", a: "See uueneb automaatselt teie koha jaoks, tõmbab uusimad hoiatused ja arvutab mudelipõhise riski uuesti uusimast mudelijooksust." },
    ],
    travel: [
      { q: "Kuidas otsustab reisivaade, kus on ilm parim?", a: "See järjestab linnad, rannad ja suusakuurordid reaalajas tingimuste järgi – soojus, päike, vihm ja tuul – kasutades samu numbrilisi ilmamudeleid nagu prognoos, nii et järjestus peegeldab praegust olukorda, mitte keskmisi." },
      { q: "Kas ma saan sihtkohti võrrelda?", a: "Jah. Saate asetada kandidaatsihtkohad kõrvuti reisi jaoks oluliste kriteeriumide järgi ja näha lähedasi kohti järjestatuna selle järgi, kui meeldivad need praegu on." },
      { q: "Kust andmed pärinevad?", a: "Kõik tingimused ja järjestused arvutatakse numbriliste ilmamudelite andmetest Open-Meteo kaudu ja uuenevad automaatselt." },
    ],
    copilot: [
      { q: "Mida ma saan ilmakaaspiloodilt küsida?", a: "Küsige prognoosi kohta ükskõik mida tavakeeles – kas vajate vihmavarju, parim päev väliseks tööks, millal tuul vaibub – ja see vastab otse reaalajas mudeliandmetest teie koha jaoks." },
      { q: "Kas vastused põhinevad tegelikel prognoosiandmetel?", a: "Jah. Kaaspilot tugineb samadele numbriliste ilmamudelite andmetele (Open-Meteo kaudu) nagu ülejäänud rakendus, nii et vastused peegeldavad tegelikku praegust prognoosi, mitte üldisi oletusi." },
      { q: "Kas see annab ka soovitusi?", a: "Otseste vastuste kõrval pakub see praktilisi soovitusi teie päevaks – näiteks parima akna välja minekuks – tuletatuna praegusest prognoosist." },
    ],
  },
  lv: {
    "air-quality": [
      { q: "Ko nozīmē Eiropas gaisa kvalitātes indekss?", a: "Tas apvieno galvenos piesārņotājus vienā skalā no laba līdz ārkārtīgi sliktam, pārvēršot vairākas koncentrācijas vienā salasāmā veselības līmenī." },
      { q: "Kuri piesārņotāji visvairāk ietekmē gaisa kvalitāti?", a: "Smalkās daļiņas (PM2,5), piezemes ozons un slāpekļa dioksīds parasti ir galvenie faktori. Skats rāda katru no tiem un izceļ dominējošo piesārņotāju, kas nosaka kopējo indeksu." },
      { q: "No kurienes nāk gaisa kvalitātes dati?", a: "No Eiropas CAMS gaisa kvalitātes modeļa caur Open-Meteo, kas sniedz konsekventus globālus modeļa novērtējumus, nevis paļaujas uz vienu tuvējo mērstaciju." },
    ],
    pollen: [
      { q: "Kādus putekšņu veidus prognoze aptver?", a: "Tā seko galvenajiem alergēnajiem putekšņiem – graudzālēm, bērzam, alksnim, vērmelei, ambrozijai un olīvkokam – katram ar savu koncentrāciju un riska līmeni, jo cilvēki reaģē uz dažādiem augiem." },
      { q: "Kā tiek noteikts putekšņu riska līmenis?", a: "Eiropas CAMS modeļa graudu koncentrācijas iedala zemā, vidējā, augstā un ļoti augstā, tāpēc jūs saņemat izmantojamu risku, nevis grūti tulkojamu neapstrādātu skaitli." },
      { q: "Kur putekšņu prognoze ir pieejama?", a: "Dati nāk no Eiropas CAMS ansambļa, tāpēc pārklājums ir spēcīgākais Eiropā; ārpus šī apgabala prognoze netiek rādīta, nevis minēta." },
    ],
    aviation: [
      { q: "Ko nozīmē lidojuma kategorijas VFR, MVFR, IFR un LIFR?", a: "Tās klasificē lidojuma apstākļus pēc aplēstās mākoņu apakšējās robežas un redzamības: VFR ir skaidrs, MVFR robežlīmenī, IFR prasa instrumentus, un LIFR ir visierobežojošākais. Panelis vienmēr rāda ierobežojošāko no abām." },
      { q: "Kā tiek aplēsta mākoņu apakšējā robeža un redzamība?", a: "Tās nāk no skaitlisko laika modeļu izvades, izmantojot Open-Meteo: mākoņu apakšējās robežas augstums un horizontālā redzamība jūsu precīzajai atrašanās vietai. Tie ir modeļa novērtējumi plānošanai, nevis lidostā novērots METAR." },
      { q: "Vai tas aizstāj oficiālu aviācijas laika instruktāžu?", a: "Nē. Tas ir plānošanas palīglīdzeklis, kas aprēķināts no prognozes modeļiem. Pirms lidojuma vienmēr saņemiet oficiālo METAR, TAF un NOTAM instruktāžu no savas aviācijas iestādes." },
      { q: "No kurienes nāk dati un cik bieži tie tiek atjaunināti?", a: "Tie tiek aprēķināti no skaitlisko laika modeļu datiem, izmantojot Open-Meteo, un tiek atjaunināti automātiski, atspoguļojot jaunāko pieejamo modeļa palaidienu izvēlētajai vietai." },
    ],
    climate: [
      { q: "Kas ir klimata normas?", a: "Klimata normas ir ilgtermiņa vidējie rādītāji – parasti apmēram 30 gadu – temperatūrai, nokrišņiem un citiem mainīgajiem vietai. Tie apraksta katra mēneša ierastos apstākļus, atšķirībā no konkrētas prognozes." },
      { q: "Ar ko tas atšķiras no prognozes?", a: "Prognoze paredz faktiskos laikapstākļus tuvākajās dienās; klimata skats rāda katra mēneša tipiskos, vidējotos apstākļus. Izmantojiet klimata skatu, lai plānotu mēnešus uz priekšu, un prognozi tuvākajām dienām." },
      { q: "No kurienes nāk klimata dati?", a: "Tie ir atvasināti no atkārtotas analīzes datiem (ERA5), izmantojot Open-Meteo, kas apvieno gadu desmitu novērojumus un modeļu izvadi konsekventā ilgtermiņa ierakstā jebkurām koordinātām." },
    ],
    history: [
      { q: "Cik tālu atpakaļ sniedzas laikapstākļu vēsture?", a: "Šis skats koncentrējas uz jūsu vietas pēdējo nedēļu ikdienas laikapstākļiem, izceļot šī perioda vissiltākās, visaukstākās un vislietainākās dienas, lai jūs redzētu, kā noritēja nesenā fāze." },
      { q: "Vai tie ir mērīti vai modelēti dati?", a: "Vērtības nāk no atkārtotas analīzes: novērojumu un laika modeļa apvienojuma, kas dod konsekventu ierakstu jebkurām koordinātām, pat tur, kur nebija stacijas. Tas ir labākais pieejamais novērtējums par to, kas patiešām notika." },
      { q: "No kurienes nāk dati?", a: "Vēsturiskās vērtības tiek nodrošinātas, izmantojot Open-Meteo atkārtotas analīzes arhīvu jūsu precīzajai atrašanās vietai." },
    ],
    hourly: [
      { q: "Cik stundu aptver stundu prognoze?", a: "Tā aptver nākamās 48 stundas ar vienas stundas soli, ar temperatūru, sajusto temperatūru, lietus varbūtību un daudzumu, vēju, brāzmām, spiedienu, mitrumu, mākoņainumu, redzamību un UV indeksu katrai stundai." },
      { q: "Vai es varu eksportēt stundu datus?", a: "Jā. Pilno stundu tabulu var eksportēt CSV, JSON, XML vai PDF formātā, lai atvērtu vērtības izklājlapā, iekļautu tās savās analīzēs vai izdrukātu." },
      { q: "Cik bieži tā tiek atjaunināta?", a: "Tā tiek atjaunināta automātiski no jaunākā skaitliskā laika modeļa palaidiena, izmantojot Open-Meteo, jūsu precīzajai atrašanās vietai." },
    ],
    longrange: [
      { q: "Cik uzticama ir 35 dienu prognoze?", a: "Pirmās dienas ir visuzticamākās; precizitāte samazinās ar horizontu. Tāpēc skats rāda ansambli ar uzticamības konusu, kas paplašinās virzienā uz 35. dienu – attieciet pret tālo horizontu kā pret tendenci, nevis precīzu prognozi." },
      { q: "Ko nozīmē uzticamības konuss?", a: "Tas vizualizē prognozes nenoteiktību: šaura josla nozīmē, ka ansambļa dalībnieki lielākoties ir vienisprātis, plata – ka tie atšķiras. Josla dabiski paplašinās, jo tālāk sniedzas horizonts." },
      { q: "No kurienes nāk dati?", a: "Ansambļa tendence tiek aprēķināta no skaitlisko laika modeļu datiem, izmantojot Open-Meteo, un tiek atjaunināta automātiski jūsu precīzajai atrašanās vietai." },
    ],
    map: [
      { q: "Kādus slāņus var parādīt laika karte?", a: "Tā pārklāj animētu nokrišņu radaru, kā arī vēja, temperatūras un mākoņu slāņus uz interaktīvas pasaules bāzes kartes, ar pilsētu marķieriem apstākļiem reāllaikā. Bāzes kartes stils un laika slānis ir neatkarīgas asis, ko varat brīvi apvienot." },
      { q: "Vai es varu kopīgot konkrētu kartes skatu?", a: "Jā. Stils, slānis un izceltās pilsētas tiek saglabāti URL, tā ka varat saglabāt vai nosūtīt saiti, kas atkārtoti atver tieši to pašu karti." },
      { q: "No kurienes nāk kartes dati?", a: "Laika slāņi un pilsētu apstākļi tiek aprēķināti no skaitlisko laika modeļu datiem, izmantojot Open-Meteo; bāzes karte ir standarta vektorkarte." },
    ],
    outlook: [
      { q: "Ko rāda šis skats?", a: "Tas rāda valsts mēroga laika karti, kuru var pārslēgt starp temperatūru, nokrišņiem, mākoņainību un vēju, kā arī trīs dienu prognozi – šodien, rīt un parīt – ar katras dienas maksimumiem, minimumiem, apstākļiem un lietus iespējamību visai valstij." },
      { q: "Vai es varu izveidot saiti uz konkrētu valsti un dienu?", a: "Jā. Karte izmanto kopīgojamus URL, piemēram, /weather-map-forecast/<valsts> un /weather-map-forecast/<valsts>/tomorrow, tā ka jebkuru valsts-un-dienas skatu var saglabāt vai kopīgot." },
      { q: "Cik tālu sniedzas prognoze?", a: "Karte un elementi aptver nākamās trīs dienas – šodien, rīt un parīt. Ilgākam periodam izmantojiet ilgtermiņa prognozi, bet tiešraides lietus radaram – laika karti." },
    ],
    severe: [
      { q: "No kurienes nāk oficiālie laika brīdinājumi?", a: "Brīdinājumi nāk no nacionālajiem dienestiem – DWD (Vācija), NWS (ASV), JMA (Japāna) un MeteoAlarm visā Eiropā – ar atvasinātiem signāliem citur. Katrs brīdinājums rāda savu nopietnību un laika logu, ko tas aptver." },
      { q: "Vai tas ir oficiāls brīdinājumu dienests?", a: "Ērtības labad tas apkopo un rāda oficiālos brīdinājumus līdzās uz modeļiem balstītam riska novērtējumam, taču dzīvībai svarīgos lēmumos vienmēr sekojiet sava nacionālā meteoroloģiskā dienesta un vietējo iestāžu norādījumiem." },
      { q: "Cik bieži tas tiek atjaunināts?", a: "Tas tiek atjaunināts automātiski jūsu vietai, ievelk jaunākos brīdinājumus un pārrēķina uz modeļiem balstīto risku no jaunākā modeļa palaidiena." },
    ],
    travel: [
      { q: "Kā ceļojumu skats izlemj, kur laikapstākļi ir vislabākie?", a: "Tas sarindo pilsētas, pludmales un slēpošanas kūrortus pēc apstākļiem reāllaikā – siltums, saule, lietus un vējš – izmantojot tos pašus skaitliskos laika modeļus kā prognoze, tā ka sarindojums atspoguļo pašreizējo situāciju, nevis vidējos rādītājus." },
      { q: "Vai es varu salīdzināt galamērķus?", a: "Jā. Jūs varat nolikt kandidātgalamērķus blakus pēc ceļojumam svarīgiem kritērijiem un redzēt tuvējās vietas sarindotas pēc tā, cik patīkamas tās ir tieši tagad." },
      { q: "No kurienes nāk dati?", a: "Visi apstākļi un sarindojumi tiek aprēķināti no skaitlisko laika modeļu datiem, izmantojot Open-Meteo, un tiek atjaunināti automātiski." },
    ],
    copilot: [
      { q: "Ko es varu jautāt laika kopilotam?", a: "Jautājiet jebko par prognozi ikdienas valodā – vai jums vajag lietussargu, labākā diena darbam ārā, kad vējš norimst – un tas atbild tieši no modeļa datiem reāllaikā jūsu vietai." },
      { q: "Vai atbildes balstās uz reāliem prognozes datiem?", a: "Jā. Kopilots balstās uz tiem pašiem skaitlisko laika modeļu datiem (izmantojot Open-Meteo) kā pārējā lietotne, tā ka atbildes atspoguļo reālo pašreizējo prognozi, nevis vispārīgus minējumus." },
      { q: "Vai tas sniedz arī ieteikumus?", a: "Līdzās tiešajām atbildēm tas piedāvā praktiskus ieteikumus jūsu dienai – piemēram, labāko logu, lai dotos ārā – atvasinātus no pašreizējās prognozes." },
    ],
  },
  lt: {
    "air-quality": [
      { q: "Ką reiškia Europos oro kokybės indeksas?", a: "Jis sujungia pagrindinius teršalus į vieną skalę nuo gero iki itin blogo, kelias koncentracijas paversdamas vienu perskaitomu sveikatos lygiu." },
      { q: "Kurie teršalai labiausiai veikia oro kokybę?", a: "Smulkios kietosios dalelės (KD2,5), pažemio ozonas ir azoto dioksidas paprastai yra pagrindiniai veiksniai. Rodinys parodo kiekvieną ir išryškina vyraujantį teršalą, lemiantį bendrą indeksą." },
      { q: "Iš kur gaunami oro kokybės duomenys?", a: "Iš Europos CAMS oro kokybės modelio per Open-Meteo, kuris teikia nuoseklius pasaulinius modelio vertinimus, o ne remiasi viena netoliese esančia matavimo stotimi." },
    ],
    pollen: [
      { q: "Kokius žiedadulkių tipus apima prognozė?", a: "Ji seka pagrindines alergenines žiedadulkes – varpines, beržą, alksnį, kietį, ambroziją ir alyvmedį – kiekvieną su sava koncentracija ir rizikos lygiu, nes žmonės reaguoja į skirtingus augalus." },
      { q: "Kaip nustatomas žiedadulkių rizikos lygis?", a: "Europos CAMS modelio grūdelių koncentracijos skirstomos į mažą, vidutinę, didelę ir labai didelę, todėl gaunate naudingą riziką, o ne sunkiai suprantamą neapdorotą skaičių." },
      { q: "Kur prieinama žiedadulkių prognozė?", a: "Duomenys gaunami iš Europos CAMS ansamblio, todėl aprėptis stipriausia Europoje; už šios srities ribų prognozė nerodoma, o ne spėjama." },
    ],
    aviation: [
      { q: "Ką reiškia skrydžio kategorijos VFR, MVFR, IFR ir LIFR?", a: "Jos klasifikuoja skrydžio sąlygas pagal įvertintą debesų apatinę ribą ir matomumą: VFR yra giedra, MVFR ribinė, IFR reikalauja prietaisų, o LIFR yra labiausiai ribojanti. Lenta visada rodo labiau ribojančią iš dviejų." },
      { q: "Kaip įvertinama debesų apatinė riba ir matomumas?", a: "Jie gaunami iš skaitinių orų modelių išvesties per Open-Meteo: debesų apatinės ribos aukštis ir horizontalus matomumas jūsų tiksliai vietai. Tai modelio įverčiai planavimui, o ne oro uoste stebimas METAR." },
      { q: "Ar tai pakeičia oficialų aviacijos oro instruktažą?", a: "Ne. Tai planavimo pagalba, apskaičiuota iš prognozės modelių. Prieš skrydį visada gaukite oficialų METAR, TAF ir NOTAM instruktažą iš savo aviacijos institucijos." },
      { q: "Iš kur gaunami duomenys ir kaip dažnai jie atnaujinami?", a: "Jie apskaičiuojami iš skaitinių orų modelių duomenų per Open-Meteo ir atnaujinami automatiškai, atspindėdami naujausią prieinamą modelio paleidimą pasirinktai vietai." },
    ],
    climate: [
      { q: "Kas yra klimato normos?", a: "Klimato normos yra ilgalaikiai vidurkiai – paprastai maždaug 30 metų – temperatūros, kritulių ir kitų kintamųjų vietai. Jos aprašo įprastas kiekvieno mėnesio sąlygas, priešingai nei konkreti prognozė." },
      { q: "Kuo tai skiriasi nuo prognozės?", a: "Prognozė numato tikrą artimiausių dienų orą; klimato vaizdas rodo tipiškas, suvidurkintas kiekvieno mėnesio sąlygas. Klimato vaizdą naudokite planuoti mėnesiais į priekį, o prognozę – artimiausioms dienoms." },
      { q: "Iš kur gaunami klimato duomenys?", a: "Jie išvedami iš pakartotinės analizės duomenų (ERA5) per Open-Meteo, kurie sujungia dešimtmečių stebėjimus ir modelių išvestį į nuoseklų ilgalaikį įrašą bet kurioms koordinatėms." },
    ],
    history: [
      { q: "Kaip toli atgal siekia orų istorija?", a: "Šis vaizdas sutelkia dėmesį į jūsų vietos pastarųjų savaičių kasdienį orą, išskirdamas to laikotarpio šilčiausias, šalčiausias ir lietingiausias dienas, kad matytumėte, kaip klostėsi neseni etapai." },
      { q: "Ar tai išmatuoti, ar modeliuoti duomenys?", a: "Vertės gaunamos iš pakartotinės analizės: stebėjimų ir orų modelio derinio, kuris duoda nuoseklų įrašą bet kurioms koordinatėms, net ten, kur stoties nebuvo. Tai geriausias prieinamas įvertis to, kas iš tikrųjų vyko." },
      { q: "Iš kur gaunami duomenys?", a: "Istorinės vertės teikiamos per Open-Meteo pakartotinės analizės archyvą jūsų tiksliai vietai." },
    ],
    hourly: [
      { q: "Kiek valandų apima valandinė prognozė?", a: "Ji apima artimiausias 48 valandas vienos valandos žingsniais, su temperatūra, juntamąja temperatūra, lietaus tikimybe ir kiekiu, vėju, gūsiais, slėgiu, drėgme, debesuotumu, matomumu ir UV indeksu kiekvienai valandai." },
      { q: "Ar galiu eksportuoti valandinius duomenis?", a: "Taip. Visą valandinę lentelę galima eksportuoti CSV, JSON, XML ar PDF formatu, kad atvertumėte vertes skaičiuoklėje, įtrauktumėte jas į savo analizes arba atsispausdintumėte." },
      { q: "Kaip dažnai ji atnaujinama?", a: "Ji atnaujinama automatiškai iš naujausio skaitinio orų modelio paleidimo per Open-Meteo jūsų tiksliai vietai." },
    ],
    longrange: [
      { q: "Kiek patikima 35 dienų prognozė?", a: "Pirmosios dienos patikimiausios; tikslumas mažėja su horizontu. Todėl vaizdas rodo ansamblį su patikimumo kūgiu, kuris platėja link 35 dienos – tolimą horizontą laikykite tendencija, o ne tikslia prognoze." },
      { q: "Ką reiškia patikimumo kūgis?", a: "Jis vizualizuoja prognozės neapibrėžtumą: siaura juosta reiškia, kad ansamblio nariai iš esmės sutaria, plati – kad jie išsiskiria. Juosta natūraliai platėja, kuo toliau siekia horizontas." },
      { q: "Iš kur gaunami duomenys?", a: "Ansamblio tendencija apskaičiuojama iš skaitinių orų modelių duomenų per Open-Meteo ir atnaujinama automatiškai jūsų tiksliai vietai." },
    ],
    map: [
      { q: "Kokius sluoksnius gali rodyti orų žemėlapis?", a: "Jis uždengia animuotą kritulių radarą bei vėjo, temperatūros ir debesuotumo sluoksnius ant interaktyvaus pasaulinio pagrindinio žemėlapio, su miestų žymekliais sąlygoms tikruoju laiku. Pagrindinio žemėlapio stilius ir orų sluoksnis yra nepriklausomos ašys, kurias galite laisvai derinti." },
      { q: "Ar galiu bendrinti konkretų žemėlapio vaizdą?", a: "Taip. Stilius, sluoksnis ir paryškinti miestai išsaugomi URL, tad galite išsaugoti ar išsiųsti nuorodą, kuri vėl atveria būtent tą patį žemėlapį." },
      { q: "Iš kur gaunami žemėlapio duomenys?", a: "Orų sluoksniai ir miestų sąlygos apskaičiuojami iš skaitinių orų modelių duomenų per Open-Meteo; pagrindinis žemėlapis yra standartinis vektorinis žemėlapis." },
    ],
    outlook: [
      { q: "Ką rodo šis rodinys?", a: "Jis rodo šalies masto orų žemėlapį, kurį galite perjungti tarp temperatūros, kritulių, debesuotumo ir vėjo, taip pat trijų dienų prognozę – šiandien, rytoj ir poryt – su kiekvienos dienos maksimumais, minimumais, sąlygomis ir lietaus tikimybe visai šaliai." },
      { q: "Ar galiu susieti su konkrečia šalimi ir diena?", a: "Taip. Žemėlapis naudoja bendrinamas nuorodas, tokias kaip /weather-map-forecast/<šalis> ir /weather-map-forecast/<šalis>/tomorrow, tad bet kokį šalies ir dienos vaizdą galima išsaugoti ar bendrinti." },
      { q: "Kaip toli siekia prognozė?", a: "Žemėlapis ir kortelės apima artimiausias tris dienas – šiandien, rytoj ir poryt. Ilgesniam laikotarpiui naudokite ilgalaikę prognozę, o tiesioginiam lietaus radarui – orų žemėlapį." },
    ],
    severe: [
      { q: "Iš kur gaunami oficialūs orų įspėjimai?", a: "Įspėjimai gaunami iš nacionalinių tarnybų – DWD (Vokietija), NWS (JAV), JMA (Japonija) ir MeteoAlarm visoje Europoje – su išvestais signalais kitur. Kiekvienas įspėjimas rodo savo rimtumą ir laiko langą, kurį apima." },
      { q: "Ar tai oficiali įspėjimų tarnyba?", a: "Patogumui ji apibendrina ir rodo oficialius įspėjimus šalia modeliu pagrįsto rizikos vertinimo, tačiau gyvybei svarbiuose sprendimuose visada vadovaukitės savo nacionalinės meteorologijos tarnybos ir vietos institucijų nurodymais." },
      { q: "Kaip dažnai tai atnaujinama?", a: "Tai atnaujinama automatiškai jūsų vietai, gauna naujausius įspėjimus ir perskaičiuoja modeliu pagrįstą riziką iš naujausio modelio paleidimo." },
    ],
    travel: [
      { q: "Kaip kelionių vaizdas nusprendžia, kur oras geriausias?", a: "Jis rikiuoja miestus, paplūdimius ir slidinėjimo kurortus pagal sąlygas tikruoju laiku – šiluma, saulė, lietus ir vėjas – naudodamas tuos pačius skaitinius orų modelius kaip ir prognozė, tad reitingas atspindi dabartinę situaciją, o ne vidurkius." },
      { q: "Ar galiu palyginti kryptis?", a: "Taip. Galite palyginti kandidatines kryptis greta pagal kelionei svarbius kriterijus ir matyti netoliese esančias vietas, surikiuotas pagal tai, kokios malonios jos būtent dabar." },
      { q: "Iš kur gaunami duomenys?", a: "Visos sąlygos ir reitingai apskaičiuojami iš skaitinių orų modelių duomenų per Open-Meteo ir atnaujinami automatiškai." },
    ],
    copilot: [
      { q: "Ko galiu klausti orų kopiloto?", a: "Klauskite bet ko apie prognozę įprasta kalba – ar reikia skėčio, geriausia diena darbui lauke, kada vėjas nurims – ir jis atsako tiesiogiai iš modelio duomenų tikruoju laiku jūsų vietai." },
      { q: "Ar atsakymai pagrįsti tikrais prognozės duomenimis?", a: "Taip. Kopilotas remiasi tais pačiais skaitinių orų modelių duomenimis (per Open-Meteo) kaip ir likusi programėlė, tad atsakymai atspindi tikrą dabartinę prognozę, o ne bendrus spėjimus." },
      { q: "Ar jis teikia ir rekomendacijas?", a: "Šalia tiesioginių atsakymų jis siūlo praktines rekomendacijas jūsų dienai – pavyzdžiui, geriausią laiką išeiti – išvestas iš dabartinės prognozės." },
    ],
  },
  ca: {
    "air-quality": [
      { q: "Què significa l'Índex Europeu de Qualitat de l'Aire?", a: "Combina els principals contaminants en una única escala de bo a extremament dolent, traduint diverses concentracions en un sol nivell sanitari llegible." },
      { q: "Quins contaminants afecten més la qualitat de l'aire?", a: "Les partícules fines (PM2,5), l'ozó troposfèric i el diòxid de nitrogen solen ser els factors principals. La vista mostra cadascun i destaca el contaminant dominant que fixa l'índex global." },
      { q: "D'on provenen les dades de qualitat de l'aire?", a: "Del model europeu de qualitat de l'aire CAMS a través d'Open-Meteo, que ofereix estimacions globals coherents en lloc de dependre d'una única estació de mesura propera." },
    ],
    pollen: [
      { q: "Quins tipus de pol·len cobreix la previsió?", a: "Segueix els principals pol·lens al·lergògens —gramínies, bedoll, vern, artemísia, ambrosia i olivera—, cadascun amb la seva concentració i nivell de risc, perquè cada persona reacciona a plantes diferents." },
      { q: "Com es calcula el nivell de risc del pol·len?", a: "Les concentracions de grans del model europeu CAMS s'agrupen en baix, moderat, alt i molt alt, de manera que obtens un risc utilitzable en lloc d'una xifra difícil d'interpretar." },
      { q: "On està disponible la previsió de pol·len?", a: "Les dades provenen del conjunt europeu CAMS, així que la cobertura és més sòlida a Europa; fora d'aquest domini la previsió no es mostra en lloc d'estimar-se." },
    ],
    aviation: [
      { q: "Què signifiquen les categories de vol VFR, MVFR, IFR i LIFR?", a: "Classifiquen les condicions de vol segons el sostre de núvols estimat i la visibilitat: VFR és clar, MVFR marginal, IFR requereix instruments i LIFR és el més restrictiu. El tauler mostra sempre el més limitant dels dos." },
      { q: "Com s'estimen el sostre i la visibilitat?", a: "Provenen de les sortides de models meteorològics numèrics mitjançant Open-Meteo: l'altura de la base dels núvols i la visibilitat horitzontal per a la teva ubicació exacta. Són estimacions de model per planificar, no un METAR observat a l'aeròdrom." },
      { q: "Això substitueix un briefing meteorològic aeronàutic oficial?", a: "No. És una ajuda a la planificació calculada a partir de models de previsió. Abans del vol, obtén sempre el briefing oficial METAR, TAF i NOTAM de la teva autoritat aeronàutica." },
      { q: "D'on provenen les dades i amb quina freqüència s'actualitzen?", a: "Es calculen a partir de dades de models meteorològics numèrics mitjançant Open-Meteo i s'actualitzen automàticament, reflectint l'última execució de model disponible per al lloc triat." },
    ],
    climate: [
      { q: "Què són les normals climàtiques?", a: "Les normals climàtiques són mitjanes a llarg termini — normalment d'uns 30 anys — de temperatura, precipitació i altres variables per a un lloc. Descriuen les condicions habituals de cada mes, a diferència d'una previsió concreta." },
      { q: "En què es diferencia això de la previsió?", a: "La previsió prediu el temps real dels dies vinents; la vista de clima mostra les condicions típiques i mitjanes de cada mes. Fes servir la vista de clima per planificar amb mesos d'antelació i la previsió per als dies vinents." },
      { q: "D'on provenen les dades climàtiques?", a: "Es deriven de dades de reanàlisi (ERA5) mitjançant Open-Meteo, que combinen dècades d'observacions i sortides de models en un registre a llarg termini coherent per a qualsevol coordenada." },
    ],
    history: [
      { q: "Fins on es remunta l'historial del temps?", a: "Aquesta vista se centra en les últimes setmanes de temps diari del teu lloc, destacant els dies més càlids, més freds i més plujosos d'aquest període, perquè vegis com va transcórrer la fase recent." },
      { q: "Són dades mesurades o modelades?", a: "Els valors provenen de la reanàlisi: una combinació d'observacions i un model meteorològic que produeix un registre coherent per a qualsevol coordenada, fins i tot on no hi havia estació. És la millor estimació disponible del que realment va passar." },
      { q: "D'on provenen les dades?", a: "Els valors històrics es proporcionen mitjançant l'arxiu de reanàlisi d'Open-Meteo per a la teva ubicació exacta." },
    ],
    hourly: [
      { q: "Quantes hores cobreix la previsió horària?", a: "Cobreix les properes 48 hores en passos d'una hora, amb temperatura, sensació tèrmica, probabilitat i quantitat de pluja, vent, ratxes, pressió, humitat, nuvolositat, visibilitat i índex UV per a cada hora." },
      { q: "Puc exportar les dades horàries?", a: "Sí. La taula horària completa s'exporta en CSV, JSON, XML o PDF, per obrir els valors en un full de càlcul, incorporar-los a les teves anàlisis o imprimir-los." },
      { q: "Amb quina freqüència s'actualitza?", a: "S'actualitza automàticament a partir de l'última execució del model meteorològic numèric mitjançant Open-Meteo per a la teva ubicació exacta." },
    ],
    longrange: [
      { q: "Com de fiable és una previsió a 35 dies?", a: "Els primers dies són els més fiables; la precisió disminueix amb l'horitzó. Per això la vista mostra un conjunt amb un con de confiança que s'eixampla cap al dia 35 — tracta l'horitzó llunyà com una tendència, no com una predicció precisa." },
      { q: "Què significa el con de confiança?", a: "Visualitza la incertesa de la previsió: una banda estreta vol dir que els membres del conjunt coincideixen en gran mesura, una d'ampla que divergeixen. La banda s'eixampla de manera natural com més lluny arriba l'horitzó." },
      { q: "D'on provenen les dades?", a: "La tendència del conjunt es calcula a partir de dades de models meteorològics numèrics mitjançant Open-Meteo i s'actualitza automàticament per a la teva ubicació exacta." },
    ],
    map: [
      { q: "Quines capes pot mostrar el mapa del temps?", a: "Superposa un radar de precipitació animat i capes de vent, temperatura i núvols sobre un mapa base mundial i interactiu, amb marcadors de ciutats per a les condicions en directe. L'estil del mapa base i la capa meteorològica són eixos independents que pots combinar lliurement." },
      { q: "Puc compartir una vista concreta del mapa?", a: "Sí. L'estil, la capa i les ciutats destacades es desen a l'URL, de manera que pots desar o enviar un enllaç que torna a obrir exactament el mateix mapa." },
      { q: "D'on provenen les dades del mapa?", a: "Les capes meteorològiques i les condicions de les ciutats es calculen a partir de dades de models meteorològics numèrics mitjançant Open-Meteo; el mapa base és un mapa vectorial estàndard." },
    ],
    outlook: [
      { q: "Què mostra aquesta vista?", a: "Mostra un mapa del temps a escala de país que pots alternar entre temperatura, precipitació, núvols i vent, a més d'una previsió a tres dies —avui, demà i demà passat— amb els màxims, mínims, condicions i probabilitat de pluja de cada dia per a tot el país." },
      { q: "Puc enllaçar a un país i dia concrets?", a: "Sí. El mapa utilitza URL per compartir com /weather-map-forecast/<país> i /weather-map-forecast/<país>/tomorrow, de manera que qualsevol vista de país i dia es pot desar o compartir." },
      { q: "Fins on arriba la previsió?", a: "El mapa i les targetes cobreixen els propers tres dies —avui, demà i demà passat. Per a un horitzó més llarg, fes servir la previsió a llarg termini, i per a radar de pluja en directe, el mapa meteorològic." },
    ],
    severe: [
      { q: "D'on provenen els avisos meteorològics oficials?", a: "Els avisos provenen dels serveis nacionals — DWD (Alemanya), NWS (EUA), JMA (Japó) i MeteoAlarm arreu d'Europa — amb senyals derivats en altres llocs. Cada avís mostra la seva gravetat i la finestra temporal que cobreix." },
      { q: "Això és un servei d'avisos oficial?", a: "Per comoditat, agrega i mostra els avisos oficials al costat d'una lectura del risc basada en models, però per a decisions vitals segueix sempre les indicacions del teu servei meteorològic nacional i les autoritats locals." },
      { q: "Amb quina freqüència s'actualitza?", a: "S'actualitza automàticament per al teu lloc, recupera els avisos més recents i recalcula el risc basat en models a partir de l'última execució de model." },
    ],
    travel: [
      { q: "Com decideix la vista de viatges on fa el millor temps?", a: "Classifica ciutats, platges i estacions d'esquí segons les condicions en directe — calor, sol, pluja i vent — fent servir els mateixos models meteorològics numèrics que la previsió, de manera que la classificació reflecteix la situació actual i no mitjanes." },
      { q: "Puc comparar destinacions?", a: "Sí. Pots posar destinacions candidates una al costat de l'altra segons els criteris que importen per a un viatge i veure llocs propers classificats segons com d'agradables són ara mateix." },
      { q: "D'on provenen les dades?", a: "Totes les condicions i classificacions es calculen a partir de dades de models meteorològics numèrics mitjançant Open-Meteo i s'actualitzen automàticament." },
    ],
    copilot: [
      { q: "Què puc preguntar al copilot del temps?", a: "Pregunta qualsevol cosa sobre la previsió en llenguatge natural — si necessites paraigua, el millor dia per a una feina a l'aire lliure, quan amaina el vent — i respon directament a partir de dades de model en directe per al teu lloc." },
      { q: "Les respostes es basen en dades de previsió reals?", a: "Sí. El copilot es basa en les mateixes dades de models meteorològics numèrics (mitjançant Open-Meteo) que la resta de l'aplicació, de manera que les respostes reflecteixen la previsió actual real i no conjectures genèriques." },
      { q: "També dona recomanacions?", a: "Al costat de les respostes directes, ofereix recomanacions pràctiques per al teu dia — com la millor finestra per sortir — derivades de la previsió actual." },
    ],
  },
  is: {
    "air-quality": [
      { q: "Hvað þýðir evrópska loftgæðavísitalan?", a: "Hún sameinar helstu mengunarefnin í einn kvarða frá góðu í afar slæmt og breytir mörgum styrkjum í eitt læsilegt heilsustig." },
      { q: "Hvaða efni hafa mest áhrif á loftgæði?", a: "Fínt svifryk (PM2,5), óson við jörðu og köfnunarefnisdíoxíð eru yfirleitt stærstu þættirnir. Sýnin birtir hvert þeirra og dregur fram ráðandi efnið sem setur heildarvísitöluna." },
      { q: "Hvaðan koma loftgæðagögnin?", a: "Úr evrópska CAMS-loftgæðalíkaninu gegnum Open-Meteo, sem gefur samræmt hnattrænt mat í stað þess að reiða sig á eina nálæga mælistöð." },
    ],
    pollen: [
      { q: "Hvaða frjótegundir nær spáin til?", a: "Hún fylgist með helstu ofnæmisvaldandi frjóum – grösum, birki, elri, malurt, ambrósíu og ólífu – hverju með eigin styrk og áhættustigi, því fólk bregst við ólíkum plöntum." },
      { q: "Hvernig er frjóáhættan reiknuð?", a: "Kornastyrkur úr evrópska CAMS-líkaninu er flokkaður í lágan, miðlungs, háan og mjög háan, svo þú færð nothæfa áhættu í stað hrárrar tölu sem erfitt er að túlka." },
      { q: "Hvar er frjókornaspáin í boði?", a: "Gögnin koma úr evrópska CAMS-safninu, svo umfangið er sterkast í Evrópu; utan þess svæðis er spáin ekki sýnd frekar en að vera ágiskuð." },
    ],
    aviation: [
      { q: "Hvað þýða flugflokkarnir VFR, MVFR, IFR og LIFR?", a: "Þeir flokka flugaðstæður út frá áætluðum skýjabotni og skyggni: VFR er heiðskírt, MVFR jaðar, IFR krefst tækja og LIFR er mest takmarkandi. Taflan sýnir alltaf það takmarkandi af tvennu." },
      { q: "Hvernig eru skýjabotn og skyggni áætluð?", a: "Þau koma úr útgögnum tölulegra veðurlíkana gegnum Open-Meteo: hæð skýjabotns og lárétt skyggni fyrir nákvæma staðsetningu þína. Þetta eru líkanmat til skipulagningar, ekki METAR sem sést á flugvellinum." },
      { q: "Kemur þetta í stað opinbers flugveðurskynningarfundar?", a: "Nei. Þetta er skipulagningaraðstoð reiknuð úr spálíkönum. Fáðu alltaf opinbera METAR-, TAF- og NOTAM-kynningu frá flugmálayfirvöldum þínum fyrir flug." },
      { q: "Hvaðan koma gögnin og hversu oft eru þau uppfærð?", a: "Þau eru reiknuð úr gögnum tölulegra veðurlíkana gegnum Open-Meteo og uppfærast sjálfkrafa og endurspegla nýjustu tiltæku líkankeyrslu fyrir valinn stað." },
    ],
    climate: [
      { q: "Hvað eru loftslagsnormar?", a: "Loftslagsnormar eru langtímameðaltöl – venjulega yfir um 30 ár – af hita, úrkomu og öðrum breytum fyrir stað. Þeir lýsa venjulegum aðstæðum hvers mánaðar, ólíkt tiltekinni spá." },
      { q: "Hvernig er þetta frábrugðið spánni?", a: "Spáin segir fyrir um raunverulegt veður næstu daga; loftslagssýnin sýnir dæmigerðar, meðaltalsaðstæður hvers mánaðar. Notaðu loftslagssýnina til að skipuleggja mánuði fram í tímann og spána fyrir næstu daga." },
      { q: "Hvaðan koma loftslagsgögnin?", a: "Þau eru leidd af endurgreiningargögnum (ERA5) gegnum Open-Meteo, sem sameina áratuga athuganir og líkanútgögn í samfellda langtímaskrá fyrir hvaða hnit sem er." },
    ],
    history: [
      { q: "Hversu langt aftur nær veðursagan?", a: "Þessi sýn beinist að síðustu vikum daglegs veðurs fyrir stað þinn og dregur fram hlýjustu, köldustu og rigningarsömustu daga þess tímabils, svo þú sjáir hvernig nýlegur fasi þróaðist." },
      { q: "Eru þetta mæld eða líkönuð gögn?", a: "Gildin koma úr endurgreiningu: blöndu athugana og veðurlíkans sem gefur samfellda skrá fyrir hvaða hnit sem er, jafnvel þar sem engin stöð var. Þetta er besta tiltæka matið á því sem raunverulega gerðist." },
      { q: "Hvaðan koma gögnin?", a: "Söguleg gildi eru veitt gegnum endurgreiningarskjalasafn Open-Meteo fyrir nákvæma staðsetningu þína." },
    ],
    hourly: [
      { q: "Hversu margar klukkustundir nær klukkustundaspáin yfir?", a: "Hún nær yfir næstu 48 klukkustundir í eins klukkustundar skrefum, með hita, upplifuðum hita, rigningarlíkum og magni, vindi, hviðum, þrýstingi, raka, skýjum, skyggni og UV-stuðli fyrir hverja klukkustund." },
      { q: "Get ég flutt út klukkustundagögnin?", a: "Já. Heildstæðu klukkustundatöfluna má flytja út sem CSV, JSON, XML eða PDF, til að opna gildin í töflureikni, fella þau inn í eigin greiningar eða prenta þau." },
      { q: "Hversu oft er hún uppfærð?", a: "Hún uppfærist sjálfkrafa úr nýjustu keyrslu tölulegs veðurlíkans gegnum Open-Meteo fyrir nákvæma staðsetningu þína." },
    ],
    longrange: [
      { q: "Hversu áreiðanleg er 35 daga spá?", a: "Fyrstu dagarnir eru áreiðanlegastir; nákvæmni minnkar með sjóndeildarhringnum. Þess vegna sýnir sýnin safn með öryggiskeilu sem víkkar í átt að degi 35 – meðhöndlaðu fjarlægan sjóndeildarhring sem tilhneigingu, ekki nákvæma forspá." },
      { q: "Hvað þýðir öryggiskeilan?", a: "Hún sýnir óvissu spárinnar: mjó rönd þýðir að meðlimir safnsins eru að mestu sammála, breið að þeir sundrast. Röndin víkkar eðlilega eftir því sem sjóndeildarhringurinn nær lengra." },
      { q: "Hvaðan koma gögnin?", a: "Þróun safnsins er reiknuð úr gögnum tölulegra veðurlíkana gegnum Open-Meteo og uppfærist sjálfkrafa fyrir nákvæma staðsetningu þína." },
    ],
    map: [
      { q: "Hvaða lög getur veðurkortið sýnt?", a: "Það leggur hreyfimyndaða úrkomuratsjá ásamt vind-, hita- og skýjalögum ofan á gagnvirkt heimskort, með borgamerkjum fyrir aðstæður í rauntíma. Stíll grunnkortsins og veðurlagið eru óháðir ásar sem þú getur sameinað frjálslega." },
      { q: "Get ég deilt tilteknu kortasjónarhorni?", a: "Já. Stíll, lag og áberandi borgir eru vistuð í vefslóðinni, svo þú getur vistað eða sent hlekk sem opnar aftur nákvæmlega sama kortið." },
      { q: "Hvaðan koma kortagögnin?", a: "Veðurlögin og aðstæður borga eru reiknuð úr gögnum tölulegra veðurlíkana gegnum Open-Meteo; grunnkortið er staðlað vigurkort." },
    ],
    outlook: [
      { q: "Hvað sýnir þessi sýn?", a: "Hún sýnir landsdekkandi veðurkort sem þú getur skipt milli hita, úrkomu, skýja og vinds, ásamt þriggja daga spá – í dag, á morgun og hinn – með hámörkum, lágmörkum, aðstæðum og rigningarlíkum hvers dags fyrir allt landið." },
      { q: "Get ég tengt á tiltekið land og dag?", a: "Já. Kortið notar deilanlegar vefslóðir eins og /weather-map-forecast/<land> og /weather-map-forecast/<land>/tomorrow, svo hvaða lands-og-dags sýn sem er má vista eða deila." },
      { q: "Hversu langt fram nær spáin?", a: "Kortið og reitirnir ná yfir næstu þrjá daga – í dag, á morgun og hinn. Fyrir lengri tíma skaltu nota langtímaspána og fyrir rauntíma rigningarratsjá veðurkortið." },
    ],
    severe: [
      { q: "Hvaðan koma opinberar veðurviðvaranir?", a: "Viðvaranir koma frá innlendum stofnunum – DWD (Þýskaland), NWS (Bandaríkin), JMA (Japan) og MeteoAlarm um alla Evrópu – með leiddum merkjum annars staðar. Hver viðvörun sýnir alvarleika sinn og tímagluggann sem hún nær yfir." },
      { q: "Er þetta opinber viðvörunarþjónusta?", a: "Til þæginda safnar hún saman og birtir opinberar viðvaranir samhliða líkanbyggðu áhættumati, en í ákvörðunum sem varða líf skaltu alltaf fylgja leiðbeiningum innlendrar veðurstofu þinnar og staðaryfirvalda." },
      { q: "Hversu oft er þetta uppfært?", a: "Það uppfærist sjálfkrafa fyrir stað þinn, sækir nýjustu viðvaranirnar og endurreiknar líkanbyggðu áhættuna úr nýjustu líkankeyrslu." },
    ],
    travel: [
      { q: "Hvernig ákveður ferðasýnin hvar veðrið er best?", a: "Hún raðar borgum, ströndum og skíðasvæðum eftir aðstæðum í rauntíma – hiti, sól, rigning og vindur – með sömu tölulegu veðurlíkönum og spáin, svo röðunin endurspeglar núverandi ástand en ekki meðaltöl." },
      { q: "Get ég borið saman áfangastaði?", a: "Já. Þú getur sett áfangastaði hlið við hlið eftir þeim viðmiðum sem skipta máli fyrir ferð og séð nálæga staði raðaða eftir því hversu notalegir þeir eru einmitt núna." },
      { q: "Hvaðan koma gögnin?", a: "Allar aðstæður og raðanir eru reiknaðar úr gögnum tölulegra veðurlíkana gegnum Open-Meteo og uppfærast sjálfkrafa." },
    ],
    copilot: [
      { q: "Hvað get ég spurt veðurmeðflugmanninn?", a: "Spyrðu hvers sem er um spána á venjulegu máli – hvort þú þurfir regnhlíf, besta daginn fyrir útivinnu, hvenær vindinn lægir – og hann svarar beint út frá líkangögnum í rauntíma fyrir stað þinn." },
      { q: "Byggja svörin á raunverulegum spágögnum?", a: "Já. Meðflugmaðurinn styðst við sömu tölulegu veðurlíkangögn (gegnum Open-Meteo) og restin af forritinu, svo svörin endurspegla raunverulega núverandi spá en ekki almennar ágiskanir." },
      { q: "Gefur hann líka ráðleggingar?", a: "Samhliða beinum svörum býður hann hagnýtar ráðleggingar fyrir daginn þinn – eins og besta gluggann til að fara út – leiddar af núverandi spá." },
    ],
  },
  tr: {
    "air-quality": [
      { q: "Avrupa Hava Kalitesi Endeksi ne anlama gelir?", a: "Başlıca kirleticileri iyiden aşırı kötüye uzanan tek bir ölçeğe indirger ve birçok yoğunluğu tek bir okunabilir sağlık düzeyine çevirir." },
      { q: "Hava kalitesini en çok hangi kirleticiler etkiler?", a: "İnce partikül madde (PM2,5), yer seviyesindeki ozon ve azot dioksit genellikle başlıca etkenlerdir. Görünüm her birini gösterir ve genel endeksi belirleyen baskın kirleticiyi öne çıkarır." },
      { q: "Hava kalitesi verileri nereden geliyor?", a: "Open-Meteo üzerinden Avrupa CAMS hava kalitesi modelinden; tek bir yakın ölçüm istasyonuna dayanmak yerine tutarlı, küresel model tahminleri sunar." },
    ],
    pollen: [
      { q: "Tahmin hangi polen türlerini kapsıyor?", a: "Başlıca alerjen polenleri izler – çayır, huş, kızılağaç, pelin, ambrosia ve zeytin –, her biri kendi yoğunluğu ve risk düzeyiyle; çünkü herkes farklı bitkilere tepki verir." },
      { q: "Polen risk düzeyi nasıl belirlenir?", a: "Avrupa CAMS modelinden gelen tane yoğunlukları düşük, orta, yüksek ve çok yüksek olarak gruplanır; böylece yorumlaması zor ham sayı yerine anlaşılır bir risk düzeyi elde edersiniz." },
      { q: "Polen tahmini nerede kullanılabilir?", a: "Veriler Avrupa CAMS topluluğundan gelir, bu yüzden kapsama Avrupa'da en güçlüdür; bu alan dışında ise tahmin, kestirilmek yerine hiç gösterilmez." },
    ],
    aviation: [
      { q: "VFR, MVFR, IFR ve LIFR uçuş kategorileri ne anlama gelir?", a: "Uçuş koşullarını tahmini bulut tabanı ve görüşe göre sınıflandırır: VFR açık, MVFR sınırda, IFR alet gerektirir ve LIFR en kısıtlayıcıdır. Pano her zaman ikisinden daha kısıtlayıcı olanı gösterir." },
      { q: "Bulut tabanı ve görüş nasıl tahmin edilir?", a: "Open-Meteo aracılığıyla sayısal hava modeli çıktılarından gelir: tam konumunuz için bulut tabanının yüksekliği ve yatay görüş. Bunlar planlama için model tahminleridir, havaalanında gözlemlenen bir METAR değildir." },
      { q: "Bu, resmî bir havacılık meteoroloji brifinginin yerini alır mı?", a: "Hayır. Bu, tahmin modellerinden hesaplanan bir planlama yardımıdır. Uçuştan önce her zaman havacılık otoritenizden resmî METAR, TAF ve NOTAM brifingini alın." },
      { q: "Veriler nereden gelir ve ne sıklıkla güncellenir?", a: "Open-Meteo aracılığıyla sayısal hava modeli verilerinden hesaplanır ve otomatik olarak güncellenir; seçilen yer için mevcut en son model çalıştırmasını yansıtır." },
    ],
    climate: [
      { q: "İklim normalleri nedir?", a: "İklim normalleri, bir yer için sıcaklık, yağış ve diğer değişkenlerin uzun vadeli ortalamalarıdır – genellikle yaklaşık 30 yıl üzerinden. Belirli bir tahminin aksine, her ayın olağan koşullarını tanımlar." },
      { q: "Bu tahminden nasıl farklıdır?", a: "Tahmin, önümüzdeki günlerin gerçek havasını öngörür; iklim görünümü her ayın tipik ortalama koşullarını gösterir. Aylar öncesinden planlamak için iklim görünümünü, önümüzdeki günler için tahmini kullanın." },
      { q: "İklim verileri nereden gelir?", a: "Open-Meteo aracılığıyla yeniden analiz verilerinden (ERA5) türetilir; bu veriler on yıllarca süren gözlemleri ve model çıktılarını herhangi bir koordinat için tutarlı, uzun vadeli bir kayda birleştirir." },
    ],
    history: [
      { q: "Hava geçmişi ne kadar geriye gider?", a: "Bu görünüm, yerinizin son haftalarının günlük havasına odaklanır ve son evrenin nasıl geçtiğini görmeniz için o dönemin en sıcak, en soğuk ve en yağmurlu günlerini öne çıkarır." },
      { q: "Bunlar ölçülen mi yoksa modellenen veriler mi?", a: "Değerler yeniden analizden gelir: gözlemler ile bir hava modelinin karışımı; istasyon bulunmayan yerlerde bile herhangi bir koordinat için tutarlı bir kayıt üretir. Gerçekte ne olduğuna dair mevcut en iyi tahmindir." },
      { q: "Veriler nereden gelir?", a: "Geçmiş değerler, tam konumunuz için Open-Meteo yeniden analiz arşivi aracılığıyla sağlanır." },
    ],
    hourly: [
      { q: "Saatlik tahmin kaç saati kapsar?", a: "Önümüzdeki 48 saati bir saatlik adımlarla kapsar; her saat için sıcaklık, hissedilen sıcaklık, yağmur olasılığı ve miktarı, rüzgâr, hamleler, hava basıncı, nem, bulut, görüş mesafesi ve UV indeksi içerir." },
      { q: "Saatlik verileri dışa aktarabilir miyim?", a: "Evet. Tam saatlik tablo CSV, JSON, XML veya PDF olarak dışa aktarılır; değerleri bir elektronik tabloda açabilir, kendi analizlerinize ekleyebilir veya yazdırabilirsiniz." },
      { q: "Ne sıklıkla güncellenir?", a: "Tam konumunuz için Open-Meteo aracılığıyla en son sayısal hava modeli çalıştırmasından otomatik olarak güncellenir." },
    ],
    longrange: [
      { q: "35 günlük tahmin ne kadar güvenilirdir?", a: "İlk günler en güvenilirdir; doğruluk ufukla azalır. Bu nedenle görünüm, 35. güne doğru genişleyen bir güven konisiyle bir topluluk gösterir – uzak ufku kesin bir öngörü değil bir eğilim olarak değerlendirin." },
      { q: "Güven konisi ne anlama gelir?", a: "Tahminin belirsizliğini görselleştirir: dar bir bant topluluk üyelerinin büyük ölçüde uyuştuğunu, geniş bir bant ise ayrıştıklarını gösterir. Ufuk uzadıkça bant doğal olarak genişler." },
      { q: "Veriler nereden gelir?", a: "Topluluk eğilimi, Open-Meteo aracılığıyla sayısal hava modeli verilerinden hesaplanır ve tam konumunuz için otomatik olarak güncellenir." },
    ],
    map: [
      { q: "Hava haritası hangi katmanları gösterebilir?", a: "Etkileşimli, dünya çapında bir taban haritanın üzerine animasyonlu yağış radarını ve rüzgâr, sıcaklık ve bulut katmanlarını, gerçek zamanlı koşullar için şehir işaretçileriyle bindirir. Taban haritanın stili ile hava katmanı, serbestçe birleştirebileceğiniz bağımsız eksenlerdir." },
      { q: "Belirli bir harita görünümünü paylaşabilir miyim?", a: "Evet. Stil, katman ve öne çıkarılan şehirler URL'de kaydedilir; böylece tam olarak aynı haritayı yeniden açan bir bağlantıyı kaydedebilir veya gönderebilirsiniz." },
      { q: "Harita verileri nereden gelir?", a: "Hava katmanları ve şehir koşulları, Open-Meteo aracılığıyla sayısal hava modeli verilerinden hesaplanır; taban harita standart bir vektör haritasıdır." },
    ],
    outlook: [
      { q: "Bu görünüm ne gösterir?", a: "Sıcaklık, yağış, bulut ve rüzgâr arasında geçiş yapabileceğiniz ülke çapında bir hava durumu haritası ile üç günlük bir tahmini – bugün, yarın ve öbür gün – her günün en yüksek, en düşük değerleri, koşulları ve yağmur olasılığıyla tüm ülke için gösterir." },
      { q: "Belirli bir ülke ve güne bağlantı verebilir miyim?", a: "Evet. Harita, /weather-map-forecast/<ülke> ve /weather-map-forecast/<ülke>/tomorrow gibi paylaşılabilir URL'ler kullanır; böylece herhangi bir ülke-ve-gün görünümü kaydedilebilir veya paylaşılabilir." },
      { q: "Tahmin ne kadar ileriyi kapsar?", a: "Harita ve kartlar önümüzdeki üç günü kapsar – bugün, yarın ve öbür gün. Daha uzun bir ufuk için uzun vadeli tahmini, canlı yağmur radarı için hava haritasını kullanın." },
    ],
    severe: [
      { q: "Resmî hava uyarıları nereden gelir?", a: "Uyarılar ulusal servislerden gelir – DWD (Almanya), NWS (ABD), JMA (Japonya) ve Avrupa genelinde MeteoAlarm – başka yerlerde türetilmiş sinyallerle. Her uyarı ciddiyetini ve kapsadığı zaman penceresini gösterir." },
      { q: "Bu resmî bir uyarı hizmeti mi?", a: "Kolaylık için resmî uyarıları model tabanlı bir risk okumasının yanında toplar ve gösterir, ancak hayati önem taşıyan kararlarda her zaman ulusal meteoroloji servisinizin ve yerel makamların yönergelerini izleyin." },
      { q: "Ne sıklıkla güncellenir?", a: "Yeriniz için otomatik olarak güncellenir, en son uyarıları alır ve model tabanlı riski en son model çalıştırmasından yeniden hesaplar." },
    ],
    travel: [
      { q: "Seyahat görünümü havanın nerede en iyi olduğuna nasıl karar verir?", a: "Şehirleri, plajları ve kayak merkezlerini gerçek zamanlı koşullara göre sıralar – sıcaklık, güneş, yağmur ve rüzgâr – tahminle aynı sayısal hava modellerini kullanarak; böylece sıralama ortalamaları değil güncel durumu yansıtır." },
      { q: "Varış noktalarını karşılaştırabilir miyim?", a: "Evet. Aday varış noktalarını bir seyahat için önemli ölçütlere göre yan yana koyabilir ve yakındaki yerleri şu anda ne kadar hoş olduklarına göre sıralanmış olarak görebilirsiniz." },
      { q: "Veriler nereden gelir?", a: "Tüm koşullar ve sıralamalar, Open-Meteo aracılığıyla sayısal hava modeli verilerinden hesaplanır ve otomatik olarak güncellenir." },
    ],
    copilot: [
      { q: "Yapay zekâ hava asistanına ne sorabilirim?", a: "Tahmin hakkında gündelik dilde her şeyi sorun – şemsiyeye ihtiyacınız olup olmadığı, açık hava işi için en iyi gün, rüzgârın ne zaman hafiflediği – ve yeriniz için gerçek zamanlı model verilerinden doğrudan yanıt alın." },
      { q: "Yanıtlar gerçek tahmin verilerine mi dayanır?", a: "Evet. Asistan, uygulamanın geri kalanıyla aynı sayısal hava modeli verilerine (Open-Meteo aracılığıyla) dayanır; böylece yanıtlar genel varsayımları değil gerçek güncel tahmini yansıtır." },
      { q: "Öneriler de verir mi?", a: "Doğrudan yanıtların yanı sıra gününüz için pratik öneriler sunar – çıkmak için en iyi zaman aralığı gibi – güncel tahminden türetilmiş." },
    ],
  },
  vi: {
    "air-quality": [
      { q: "Chỉ số Chất lượng Không khí châu Âu nghĩa là gì?", a: "Nó gộp các chất ô nhiễm chính vào một thang từ tốt đến cực kém, biến nhiều nồng độ thành một mức sức khỏe dễ đọc." },
      { q: "Chất nào ảnh hưởng nhiều nhất đến chất lượng không khí?", a: "Bụi mịn (PM2,5), ozon tầng mặt đất và nitơ dioxit thường là các yếu tố lớn nhất. Mục này hiển thị từng chất và làm nổi bật chất chủ đạo quyết định chỉ số tổng." },
      { q: "Dữ liệu chất lượng không khí lấy từ đâu?", a: "Từ mô hình chất lượng không khí CAMS châu Âu qua Open-Meteo, cung cấp ước tính mô hình toàn cầu nhất quán thay vì dựa vào một trạm đo gần đó." },
    ],
    pollen: [
      { q: "Dự báo bao gồm những loại phấn hoa nào?", a: "Theo dõi các loại phấn gây dị ứng chính — cỏ, bạch dương, tống quán sủi, ngải cứu, cỏ phấn hương và ô liu — mỗi loại có nồng độ và mức rủi ro riêng, vì mỗi người phản ứng với cây khác nhau." },
      { q: "Mức rủi ro phấn hoa được tính thế nào?", a: "Nồng độ hạt từ mô hình CAMS châu Âu được chia thành thấp, trung bình, cao và rất cao, nên bạn nhận được mức rủi ro dùng được thay vì con số thô khó hiểu." },
      { q: "Dự báo phấn hoa có ở đâu?", a: "Dữ liệu đến từ tổ hợp CAMS châu Âu nên độ phủ mạnh nhất ở châu Âu; ngoài phạm vi đó, dự báo không hiển thị thay vì phỏng đoán." },
    ],
    aviation: [
      { q: "Các hạng bay VFR, MVFR, IFR và LIFR nghĩa là gì?", a: "Chúng phân loại điều kiện bay theo trần mây ước tính và tầm nhìn: VFR là quang đãng, MVFR giáp ranh, IFR cần thiết bị, còn LIFR hạn chế nhất. Bảng luôn hiển thị mức hạn chế hơn trong hai." },
      { q: "Trần mây và tầm nhìn được ước tính như thế nào?", a: "Chúng đến từ đầu ra của các mô hình thời tiết số qua Open-Meteo: độ cao trần mây và tầm nhìn ngang cho vị trí chính xác của bạn. Đó là ước tính của mô hình để lập kế hoạch, không phải METAR quan trắc tại sân bay." },
      { q: "Điều này có thay thế bản tin thời tiết hàng không chính thức không?", a: "Không. Đó là công cụ hỗ trợ lập kế hoạch được tính từ các mô hình dự báo. Trước khi bay, hãy luôn lấy bản tin METAR, TAF và NOTAM chính thức từ cơ quan hàng không của bạn." },
      { q: "Dữ liệu đến từ đâu và cập nhật bao lâu một lần?", a: "Được tính từ dữ liệu mô hình thời tiết số qua Open-Meteo và tự động cập nhật, phản ánh lần chạy mô hình mới nhất hiện có cho địa điểm đã chọn." },
    ],
    climate: [
      { q: "Chuẩn khí hậu là gì?", a: "Chuẩn khí hậu là trung bình dài hạn — thường khoảng 30 năm — của nhiệt độ, lượng mưa và các biến khác cho một địa điểm. Chúng mô tả điều kiện thường lệ của mỗi tháng, khác với một dự báo cụ thể." },
      { q: "Điều này khác dự báo thế nào?", a: "Dự báo tiên đoán thời tiết thực của những ngày tới; chế độ xem khí hậu cho thấy điều kiện điển hình, trung bình của mỗi tháng. Dùng chế độ xem khí hậu để lập kế hoạch trước hàng tháng và dự báo cho những ngày tới." },
      { q: "Dữ liệu khí hậu đến từ đâu?", a: "Được suy ra từ dữ liệu tái phân tích (ERA5) qua Open-Meteo, kết hợp hàng chục năm quan trắc và đầu ra mô hình thành một bản ghi dài hạn nhất quán cho bất kỳ tọa độ nào." },
    ],
    history: [
      { q: "Lịch sử thời tiết lùi lại bao xa?", a: "Chế độ xem này tập trung vào thời tiết hằng ngày những tuần gần đây cho địa điểm của bạn, làm nổi bật những ngày ấm nhất, lạnh nhất và mưa nhiều nhất của giai đoạn đó, để bạn thấy giai đoạn gần đây diễn ra thế nào." },
      { q: "Đây là dữ liệu đo được hay mô hình hóa?", a: "Các giá trị đến từ tái phân tích: sự kết hợp giữa quan trắc và một mô hình thời tiết tạo ra bản ghi nhất quán cho bất kỳ tọa độ nào, kể cả nơi không có trạm. Đó là ước tính tốt nhất hiện có về điều thực sự đã xảy ra." },
      { q: "Dữ liệu đến từ đâu?", a: "Các giá trị lịch sử được cung cấp qua kho lưu trữ tái phân tích của Open-Meteo cho vị trí chính xác của bạn." },
    ],
    hourly: [
      { q: "Dự báo theo giờ bao trùm bao nhiêu giờ?", a: "Nó bao trùm 48 giờ tới theo bước một giờ, với nhiệt độ, nhiệt độ cảm nhận, xác suất và lượng mưa, gió, gió giật, áp suất, độ ẩm, mây, tầm nhìn và chỉ số UV cho mỗi giờ." },
      { q: "Tôi có thể xuất dữ liệu theo giờ không?", a: "Có. Bảng theo giờ đầy đủ có thể xuất ra CSV, JSON, XML hoặc PDF, để bạn mở các giá trị trong bảng tính, đưa vào phân tích riêng hoặc in ra." },
      { q: "Nó cập nhật bao lâu một lần?", a: "Nó tự động cập nhật từ lần chạy mô hình thời tiết số mới nhất qua Open-Meteo cho vị trí chính xác của bạn." },
    ],
    longrange: [
      { q: "Dự báo 35 ngày đáng tin cậy đến mức nào?", a: "Những ngày đầu đáng tin cậy nhất; độ chính xác giảm theo chân trời. Vì vậy chế độ xem hiển thị một tổ hợp với nón tin cậy mở rộng về phía ngày 35 — hãy coi chân trời xa là một xu hướng, không phải dự đoán chính xác." },
      { q: "Nón tin cậy nghĩa là gì?", a: "Nó trực quan hóa độ bất định của dự báo: dải hẹp nghĩa là các thành viên tổ hợp phần lớn đồng thuận, dải rộng nghĩa là chúng phân kỳ. Dải mở rộng tự nhiên khi chân trời vươn xa hơn." },
      { q: "Dữ liệu đến từ đâu?", a: "Xu hướng tổ hợp được tính từ dữ liệu mô hình thời tiết số qua Open-Meteo và tự động cập nhật cho vị trí chính xác của bạn." },
    ],
    map: [
      { q: "Bản đồ thời tiết có thể hiển thị những lớp nào?", a: "Nó phủ radar mưa động cùng các lớp gió, nhiệt độ và mây lên một bản đồ nền toàn cầu tương tác, với điểm đánh dấu thành phố cho điều kiện thời gian thực. Kiểu bản đồ nền và lớp thời tiết là các trục độc lập mà bạn có thể kết hợp tự do." },
      { q: "Tôi có thể chia sẻ một khung nhìn bản đồ cụ thể không?", a: "Có. Kiểu, lớp và các thành phố được làm nổi bật được lưu trong URL, nên bạn có thể lưu hoặc gửi một liên kết mở lại đúng bản đồ đó." },
      { q: "Dữ liệu bản đồ đến từ đâu?", a: "Các lớp thời tiết và điều kiện thành phố được tính từ dữ liệu mô hình thời tiết số qua Open-Meteo; bản đồ nền là bản đồ vector tiêu chuẩn." },
    ],
    outlook: [
      { q: "Chế độ xem này cho thấy gì?", a: "Nó cho thấy một bản đồ thời tiết quy mô quốc gia mà bạn có thể chuyển giữa nhiệt độ, lượng mưa, mây và gió, cùng một bản dự báo ba ngày — hôm nay, ngày mai và ngày kia — với các mức cao, thấp, điều kiện và khả năng mưa của mỗi ngày cho cả nước." },
      { q: "Tôi có thể liên kết đến một quốc gia và ngày cụ thể không?", a: "Có. Bản đồ dùng các URL chia sẻ như /weather-map-forecast/<quốc-gia> và /weather-map-forecast/<quốc-gia>/tomorrow, nên bất kỳ khung nhìn quốc-gia-và-ngày nào cũng có thể được lưu hoặc chia sẻ." },
      { q: "Dự báo xa đến mức nào?", a: "Bản đồ và các thẻ bao gồm ba ngày tới — hôm nay, ngày mai và ngày kia. Để có khoảng thời gian dài hơn, hãy dùng dự báo dài hạn, và để xem radar mưa trực tiếp, hãy dùng bản đồ thời tiết." },
    ],
    severe: [
      { q: "Cảnh báo thời tiết chính thức đến từ đâu?", a: "Cảnh báo đến từ các cơ quan quốc gia — DWD (Đức), NWS (Hoa Kỳ), JMA (Nhật Bản) và MeteoAlarm khắp châu Âu — với các tín hiệu suy ra ở nơi khác. Mỗi cảnh báo cho thấy mức nghiêm trọng và khung thời gian mà nó bao trùm." },
      { q: "Đây có phải dịch vụ cảnh báo chính thức không?", a: "Để tiện lợi, nó tổng hợp và hiển thị các cảnh báo chính thức bên cạnh một đánh giá rủi ro dựa trên mô hình, nhưng với các quyết định liên quan đến tính mạng, hãy luôn tuân theo hướng dẫn của cơ quan khí tượng quốc gia và chính quyền địa phương." },
      { q: "Nó cập nhật bao lâu một lần?", a: "Nó tự động cập nhật cho địa điểm của bạn, lấy các cảnh báo mới nhất và tính lại rủi ro dựa trên mô hình từ lần chạy mô hình mới nhất." },
    ],
    travel: [
      { q: "Chế độ xem du lịch quyết định nơi nào thời tiết đẹp nhất như thế nào?", a: "Nó xếp hạng các thành phố, bãi biển và khu trượt tuyết theo điều kiện thời gian thực — ấm, nắng, mưa và gió — dùng cùng các mô hình thời tiết số như dự báo, nên bảng xếp hạng phản ánh tình hình hiện tại chứ không phải trung bình." },
      { q: "Tôi có thể so sánh các điểm đến không?", a: "Có. Bạn có thể đặt các điểm đến ứng viên cạnh nhau theo các tiêu chí quan trọng cho một chuyến đi và xem những nơi gần đó xếp hạng theo mức độ dễ chịu ngay lúc này." },
      { q: "Dữ liệu đến từ đâu?", a: "Tất cả điều kiện và bảng xếp hạng được tính từ dữ liệu mô hình thời tiết số qua Open-Meteo và tự động cập nhật." },
    ],
    copilot: [
      { q: "Tôi có thể hỏi trợ lái thời tiết điều gì?", a: "Hỏi bất cứ điều gì về dự báo bằng ngôn ngữ thường ngày — bạn có cần ô không, ngày tốt nhất cho công việc ngoài trời, khi nào gió dịu — và nó trả lời trực tiếp từ dữ liệu mô hình thời gian thực cho địa điểm của bạn." },
      { q: "Câu trả lời có dựa trên dữ liệu dự báo thực không?", a: "Có. Trợ lái dựa trên cùng dữ liệu mô hình thời tiết số (qua Open-Meteo) như phần còn lại của ứng dụng, nên câu trả lời phản ánh dự báo hiện tại thực chứ không phải phỏng đoán chung chung." },
      { q: "Nó có đưa ra khuyến nghị không?", a: "Bên cạnh các câu trả lời trực tiếp, nó đưa ra các khuyến nghị thiết thực cho ngày của bạn — như khoảng thời gian tốt nhất để ra ngoài — rút ra từ dự báo hiện tại." },
    ],
  },
  ja: {
    "air-quality": [
      { q: "欧州大気質指数とは何ですか？", a: "主要な汚染物質をひとつの尺度（良い〜極めて悪い）にまとめ、複数の濃度を読み取りやすい健康水準に変換します。" },
      { q: "大気質に最も影響する物質は何ですか？", a: "微小粒子状物質（PM2.5）、地表オゾン、二酸化窒素が主な要因になることが多いです。各値を表示し、総合指数を決める支配的な物質を強調します。" },
      { q: "大気質データの出典はどこですか？", a: "Open-Meteo経由の欧州CAMS大気質モデルです。近隣の1観測点に頼るのではなく、一貫した全球のモデル推定値を提供します。" },
    ],
    pollen: [
      { q: "予報はどの花粉を対象にしていますか？", a: "イネ科、シラカバ、ハンノキ、ヨモギ、ブタクサ、オリーブという主要なアレルギー花粉を、それぞれの濃度とリスク水準とともに追跡します。反応する植物は人によって異なるためです。" },
      { q: "花粉のリスク水準はどう決まりますか？", a: "欧州CAMSモデルの飛散濃度を低い・中程度・高い・非常に高いに区分し、解釈しにくい生の数値ではなく行動に移せるリスクとして示します。" },
      { q: "花粉予報はどこで利用できますか？", a: "データは欧州CAMSアンサンブルに由来するため、対象範囲は欧州が最も充実しています。その範囲外では推測せず、予報を表示しません。" },
    ],
    aviation: [
      { q: "飛行区分 VFR、MVFR、IFR、LIFR は何を意味しますか？", a: "推定される雲底と視程で飛行条件を分類します。VFR は良好、MVFR は限界、IFR は計器が必要、LIFR は最も制限的です。ボードは常に 2 つのうち制限の厳しい方を表示します。" },
      { q: "雲底と視程はどのように推定されますか？", a: "Open-Meteo 経由の数値気象モデルの出力から得られます。現在地の雲底の高さと水平視程です。これは計画用のモデル推定であり、空港で観測された METAR ではありません。" },
      { q: "これは公式の航空気象ブリーフィングの代わりになりますか？", a: "いいえ。これは予報モデルから計算された計画支援です。飛行前には必ず、航空当局から公式の METAR・TAF・NOTAM ブリーフィングを入手してください。" },
      { q: "データはどこから来て、どのくらいの頻度で更新されますか？", a: "Open-Meteo 経由の数値気象モデルデータから計算され、自動的に更新されて、選んだ地点で利用可能な最新のモデル実行を反映します。" },
    ],
    climate: [
      { q: "気候平年値とは何ですか？", a: "気候平年値は、ある地点の気温・降水・その他の変数の長期平均で、通常は約 30 年分です。特定の予報とは異なり、各月の通常の状況を記述します。" },
      { q: "これは予報とどう違いますか？", a: "予報は今後数日の実際の天気を予測します。気候ビューは各月の典型的で平均化された状況を示します。数か月先の計画には気候ビューを、今後数日には予報を使ってください。" },
      { q: "気候データはどこから来ますか？", a: "Open-Meteo 経由の再解析データ（ERA5）から導かれます。これは数十年分の観測とモデル出力を、任意の座標に対する一貫した長期記録に統合したものです。" },
    ],
    history: [
      { q: "天気の履歴はどこまで遡りますか？", a: "このビューは現在地の直近数週間の日別天気に焦点を当て、その期間で最も暖かい・寒い・雨の多い日を強調して、直近の局面がどのように推移したかを示します。" },
      { q: "これは実測データですか、モデル化データですか？", a: "値は再解析から得られます。観測と気象モデルを組み合わせたもので、観測所がなかった場所でも任意の座標に一貫した記録を生成します。実際に起きたことの、利用可能な最良の推定です。" },
      { q: "データはどこから来ますか？", a: "履歴の値は、現在地について Open-Meteo の再解析アーカイブ経由で提供されます。" },
    ],
    hourly: [
      { q: "毎時予報は何時間をカバーしますか？", a: "今後 48 時間を 1 時間刻みでカバーし、各時間の気温・体感温度・降水確率と量・風・突風・気圧・湿度・雲量・視程・UV指数を含みます。" },
      { q: "毎時データをエクスポートできますか？", a: "はい。完全な毎時の表は CSV・JSON・XML・PDF でエクスポートでき、値を表計算ソフトで開いたり、自分の分析に取り込んだり、印刷したりできます。" },
      { q: "どのくらいの頻度で更新されますか？", a: "現在地について、Open-Meteo 経由の最新の数値気象モデル実行から自動的に更新されます。" },
    ],
    longrange: [
      { q: "35 日予報はどのくらい信頼できますか？", a: "最初の数日が最も信頼でき、精度は先に行くほど下がります。だからビューは、35 日目に向かって広がる信頼円錐付きのアンサンブルを示します。遠い先は正確な予測ではなく傾向として扱ってください。" },
      { q: "信頼円錐は何を意味しますか？", a: "予報の不確かさを可視化します。狭い帯はアンサンブルのメンバーがおおむね一致していること、広い帯は分かれていることを意味します。先へ行くほど帯は自然に広がります。" },
      { q: "データはどこから来ますか？", a: "アンサンブルの傾向は Open-Meteo 経由の数値気象モデルデータから計算され、現在地について自動的に更新されます。" },
    ],
    map: [
      { q: "気象マップはどんなレイヤーを表示できますか？", a: "アニメーションの降水レーダーに加えて風・気温・雲の各レイヤーを、インタラクティブな全世界のベースマップ上に、リアルタイムの状況を示す都市マーカーとともに重ねます。ベースマップのスタイルと気象レイヤーは自由に組み合わせられる独立した軸です。" },
      { q: "特定の地図ビューを共有できますか？", a: "はい。スタイル・レイヤー・強調された都市は URL に保存されるので、まったく同じ地図を再び開くリンクを保存・送信できます。" },
      { q: "地図データはどこから来ますか？", a: "気象レイヤーと都市の状況は Open-Meteo 経由の数値気象モデルデータから計算されます。ベースマップは標準的なベクター地図です。" },
    ],
    outlook: [
      { q: "このビューは何を示しますか？", a: "気温・降水・雲・風を切り替えられる国規模の天気マップに加え、3日間予報——今日・明日・明後日——を、各日の最高・最低・状況・降水確率とともに国全体で示します。" },
      { q: "特定の国と日にリンクできますか？", a: "はい。マップは /weather-map-forecast/<国> や /weather-map-forecast/<国>/tomorrow のような共有可能な URL を使うので、任意の国と日のビューを保存・共有できます。" },
      { q: "予報はどのくらい先まで届きますか？", a: "マップとカードは今後3日間——今日・明日・明後日——を対象とします。より長い期間には長期予報を、リアルタイムの雨レーダーには天気マップをお使いください。" },
    ],
    severe: [
      { q: "公式の気象警報はどこから来ますか？", a: "警報は各国機関——DWD（ドイツ）、NWS（米国）、JMA（日本）、欧州全域の MeteoAlarm——から来て、他の地域では派生シグナルを用います。各警報は深刻度と対象とする時間帯を示します。" },
      { q: "これは公式の警報サービスですか？", a: "利便性のため、公式警報をモデルに基づくリスク評価とともに集約・表示しますが、人命に関わる判断では常に、各国気象機関と地元当局の指示に従ってください。" },
      { q: "どのくらいの頻度で更新されますか？", a: "現在地について自動的に更新され、最新の警報を取得し、最新のモデル実行からモデルに基づくリスクを再計算します。" },
    ],
    travel: [
      { q: "旅行ビューはどこの天気が最良かをどう判断しますか？", a: "都市・ビーチ・スキー場をリアルタイムの状況——暖かさ・日照・雨・風——で、予報と同じ数値気象モデルを使って順位付けするので、ランキングは平均ではなく現在の状況を反映します。" },
      { q: "目的地を比較できますか？", a: "はい。旅行に重要な基準で候補地を並べ、近くの場所を今どれだけ快適かで順位付けして見られます。" },
      { q: "データはどこから来ますか？", a: "すべての状況とランキングは Open-Meteo 経由の数値気象モデルデータから計算され、自動的に更新されます。" },
    ],
    copilot: [
      { q: "気象コパイロットに何を聞けますか？", a: "予報について普段の言葉で何でも聞けます——傘が要るか、屋外作業に最適な日、風がいつ弱まるか——そして現在地についてリアルタイムのモデルデータから直接答えます。" },
      { q: "回答は実際の予報データに基づきますか？", a: "はい。コパイロットはアプリの他の部分と同じ数値気象モデルデータ（Open-Meteo 経由）に基づくので、回答は一般的な推測ではなく実際の現在の予報を反映します。" },
      { q: "提案もしてくれますか？", a: "直接の回答に加えて、現在の予報から導かれる、その日の実用的な提案——出かけるのに最適な時間帯など——を提示します。" },
    ],
  },
  zh: {
    "air-quality": [
      { q: "欧洲空气质量指数是什么意思？", a: "它把主要污染物合并为从良好到极差的单一等级，将多项浓度转化为一个易读的健康水平。" },
      { q: "哪些污染物对空气质量影响最大？", a: "细颗粒物（PM2.5）、近地面臭氧和二氧化氮通常是最主要因素。视图会分别显示，并突出决定总指数的主导污染物。" },
      { q: "空气质量数据来自哪里？", a: "来自通过 Open-Meteo 提供的欧洲 CAMS 空气质量模型，它给出一致的全球模型估算，而不是依赖某个附近的监测站。" },
    ],
    pollen: [
      { q: "预报涵盖哪些花粉类型？", a: "跟踪主要致敏花粉——禾本科、桦树、赤杨、艾蒿、豚草和橄榄——各自有独立浓度与风险等级，因为不同人对不同植物反应不同。" },
      { q: "花粉风险等级如何得出？", a: "欧洲 CAMS 模型的颗粒浓度被划分为低、中、高和极高，因此得到的是可据以行动的风险，而不是难以解读的原始数字。" },
      { q: "哪些地区可以查看花粉预报？", a: "数据来自欧洲 CAMS 集合，因此欧洲覆盖最完整；超出该范围时不予显示，而非猜测。" },
    ],
    aviation: [
      { q: "飞行类别 VFR、MVFR、IFR 和 LIFR 是什么意思？", a: "它们根据估算的云底和能见度对飞行条件分类：VFR 为目视飞行，MVFR 为边缘目视，IFR 需要仪表，LIFR 限制最严。面板始终显示两者中限制更严的一个。" },
      { q: "云底和能见度是如何估算的？", a: "它们来自经 Open-Meteo 提供的数值天气模式输出：你精确位置的云底高度和水平能见度。这些是用于规划的模式估算，而非机场观测到的 METAR。" },
      { q: "这能替代官方的航空气象简报吗？", a: "不能。这是由预报模式计算的规划辅助。飞行前请务必向你的航空当局获取官方的 METAR、TAF 和 NOTAM 简报。" },
      { q: "数据来自哪里，多久更新一次？", a: "由经 Open-Meteo 提供的数值天气模式数据计算，并自动更新，反映所选地点可用的最新模式运行。" },
    ],
    climate: [
      { q: "什么是气候平均值？", a: "气候平均值是一个地点气温、降水及其他变量的长期平均——通常约 30 年。与具体预报不同，它描述每个月的通常状况。" },
      { q: "这与预报有何不同？", a: "预报预测未来数天的实际天气；气候视图展示每个月典型、平均化的状况。用气候视图做提前数月的规划，用预报应对未来数天。" },
      { q: "气候数据来自哪里？", a: "由经 Open-Meteo 提供的再分析数据（ERA5）得出，它将数十年的观测与模式输出整合为对任意坐标一致的长期记录。" },
    ],
    history: [
      { q: "天气历史能追溯多久？", a: "此视图聚焦你所在地点最近数周的每日天气，突出该时期最暖、最冷和最多雨的日子，让你看到近期阶段如何演变。" },
      { q: "这是实测数据还是模拟数据？", a: "数值来自再分析：观测与天气模式的结合，能为任意坐标生成一致的记录，即便当地此前没有测站。这是对实际发生情况的最佳可得估算。" },
      { q: "数据来自哪里？", a: "历史数值通过 Open-Meteo 的再分析存档，针对你的精确位置提供。" },
    ],
    hourly: [
      { q: "逐时预报涵盖多少小时？", a: "涵盖未来 48 小时，以一小时为步长，每小时包含气温、体感温度、降雨概率与雨量、风、阵风、气压、湿度、云量、能见度和紫外线指数。" },
      { q: "我可以导出逐时数据吗？", a: "可以。完整的逐时表格可导出为 CSV、JSON、XML 或 PDF，便于在电子表格中打开数值、纳入你自己的分析或打印出来。" },
      { q: "多久更新一次？", a: "针对你的精确位置，根据经 Open-Meteo 提供的最新数值天气模式运行自动更新。" },
    ],
    longrange: [
      { q: "35 天预报有多可靠？", a: "最初几天最可靠；准确度随展望期下降。因此该视图展示带置信锥的集合，锥形向第 35 天逐渐变宽——请把远端当作趋势，而非精确预测。" },
      { q: "置信锥是什么意思？", a: "它可视化预报的不确定性：窄带表示集合成员大体一致，宽带表示它们分歧。展望期越远，带越自然变宽。" },
      { q: "数据来自哪里？", a: "集合趋势由经 Open-Meteo 提供的数值天气模式数据计算，并针对你的精确位置自动更新。" },
    ],
    map: [
      { q: "气象地图能显示哪些图层？", a: "它在交互式全球底图上叠加动画降水雷达以及风、气温和云层图层，并以城市标记显示实时状况。底图样式与气象图层是可自由组合的独立轴。" },
      { q: "我可以分享某个特定的地图视图吗？", a: "可以。样式、图层和突出显示的城市保存在网址中，你可保存或发送一个能重新打开完全相同地图的链接。" },
      { q: "地图数据来自哪里？", a: "气象图层和城市状况由经 Open-Meteo 提供的数值天气模式数据计算；底图为标准矢量地图。" },
    ],
    outlook: [
      { q: "此视图显示什么？", a: "它显示一张可在气温、降水、云和风之间切换的全国范围天气地图，以及一份三天预报——今天、明天和后天——含每天面向全国的最高、最低值、天气状况和降雨概率。" },
      { q: "我可以链接到特定的国家和日期吗？", a: "可以。地图使用可分享的网址，如 /weather-map-forecast/<国家> 和 /weather-map-forecast/<国家>/tomorrow，因此任意国家与日期的视图都可保存或分享。" },
      { q: "预报能提前到多久？", a: "地图与卡片覆盖未来三天——今天、明天和后天。若需更长时段，请使用长期预报；若需实时降雨雷达，请使用天气地图。" },
    ],
    severe: [
      { q: "官方气象预警来自哪里？", a: "预警来自各国机构——DWD（德国）、NWS（美国）、JMA（日本）以及覆盖全欧洲的 MeteoAlarm——其他地区则使用派生信号。每条预警都显示其严重程度和所覆盖的时间窗。" },
      { q: "这是官方预警服务吗？", a: "为方便起见，它将官方预警与基于模式的风险解读一并汇集并显示，但对涉及生命安全的决定，请始终遵从你所在国气象机构和当地部门的指引。" },
      { q: "多久更新一次？", a: "针对你的地点自动更新，拉取最新预警，并从最新的模式运行重新计算基于模式的风险。" },
    ],
    travel: [
      { q: "出行视图如何判断哪里天气最好？", a: "它按实时状况——温暖、日照、降雨和风——对城市、海滩和滑雪场排名，使用与预报相同的数值天气模式，因此排名反映当前状况而非平均值。" },
      { q: "我可以比较目的地吗？", a: "可以。你可按出行看重的标准将候选目的地并排比较，并看到附近地点按此刻宜人程度排序。" },
      { q: "数据来自哪里？", a: "所有状况和排名均由经 Open-Meteo 提供的数值天气模式数据计算，并自动更新。" },
    ],
    copilot: [
      { q: "我可以问天气助手什么？", a: "用日常语言随便问预报——是否要带伞、户外作业的最佳日子、风何时减弱——它会针对你的地点直接从实时模式数据作答。" },
      { q: "回答是否基于真实的预报数据？", a: "是。天气助手依据与应用其余部分相同的数值天气模式数据（通过 Open-Meteo），因此回答反映真实的当前预报，而非泛泛的猜测。" },
      { q: "它也会给出建议吗？", a: "在直接回答之外，它还提供由当前预报得出、针对你当天的实用建议——例如最适合出门的时间窗。" },
    ],
  },
  ko: {
    "air-quality": [
      { q: "유럽 대기질 지수는 무엇인가요?", a: "주요 오염물질을 좋음에서 매우 나쁨까지의 단일 척도로 묶어, 여러 농도를 읽기 쉬운 하나의 건강 수준으로 바꿉니다." },
      { q: "대기질에 가장 큰 영향을 주는 물질은 무엇인가요?", a: "초미세먼지(PM2.5), 지표 오존, 이산화질소가 대개 가장 큰 요인입니다. 화면은 각각을 보여 주고 종합 지수를 결정하는 지배적 물질을 강조합니다." },
      { q: "대기질 데이터는 어디에서 오나요?", a: "Open-Meteo를 통한 유럽 CAMS 대기질 모델입니다. 인근의 단일 측정소에 의존하지 않고 일관된 전 지구 모델 추정치를 제공합니다." },
    ],
    pollen: [
      { q: "예보는 어떤 꽃가루를 다루나요?", a: "벼과, 자작나무, 오리나무, 쑥, 돼지풀, 올리브 등 주요 알레르기 꽃가루를 각각의 농도와 위험 수준과 함께 추적합니다. 사람마다 반응하는 식물이 다르기 때문입니다." },
      { q: "꽃가루 위험 수준은 어떻게 정해지나요?", a: "유럽 CAMS 모델의 입자 농도를 낮음, 보통, 높음, 매우 높음으로 나누어, 해석하기 어려운 원시 수치 대신 실제로 활용할 수 있는 위험으로 제공합니다." },
      { q: "꽃가루 예보는 어디에서 제공되나요?", a: "데이터는 유럽 CAMS 앙상블에서 오기 때문에 유럽에서 가장 촘촘합니다. 그 범위 밖에서는 추정하지 않고 예보를 표시하지 않습니다." },
    ],
    aviation: [
      { q: "비행 범주 VFR, MVFR, IFR, LIFR은 무엇을 의미하나요?", a: "추정 운저 고도와 시정으로 비행 조건을 분류합니다: VFR은 양호, MVFR은 경계, IFR은 계기 필요, LIFR은 가장 제한적입니다. 보드는 항상 둘 중 더 제한적인 값을 표시합니다." },
      { q: "운저 고도와 시정은 어떻게 추정되나요?", a: "Open-Meteo를 통한 수치예보모델 출력에서 나옵니다: 정확한 위치의 구름 밑면 높이와 수평 시정입니다. 이는 계획을 위한 모델 추정치이며, 공항에서 관측된 METAR가 아닙니다." },
      { q: "이것이 공식 항공 기상 브리핑을 대체하나요?", a: "아니요. 예보 모델에서 계산한 계획 보조 도구입니다. 비행 전에는 항상 항공 당국으로부터 공식 METAR, TAF, NOTAM 브리핑을 받으세요." },
      { q: "데이터는 어디에서 오고 얼마나 자주 갱신되나요?", a: "Open-Meteo를 통한 수치예보모델 데이터로 계산되어 자동으로 갱신되며, 선택한 장소에 대해 이용 가능한 최신 모델 실행을 반영합니다." },
    ],
    climate: [
      { q: "기후 평년값이란 무엇인가요?", a: "기후 평년값은 한 장소의 기온, 강수 및 기타 변수의 장기 평균으로, 보통 약 30년입니다. 특정 예보와 달리 각 달의 통상적인 상태를 기술합니다." },
      { q: "이것은 예보와 어떻게 다른가요?", a: "예보는 앞으로 며칠의 실제 날씨를 예측합니다; 기후 보기는 각 달의 전형적이고 평균화된 상태를 보여 줍니다. 몇 달 앞의 계획에는 기후 보기를, 앞으로 며칠에는 예보를 사용하세요." },
      { q: "기후 데이터는 어디에서 오나요?", a: "Open-Meteo를 통한 재분석 데이터(ERA5)에서 도출되며, 이는 수십 년의 관측과 모델 출력을 임의의 좌표에 대해 일관된 장기 기록으로 통합한 것입니다." },
    ],
    history: [
      { q: "날씨 기록은 얼마나 과거로 거슬러 올라가나요?", a: "이 보기는 선택한 위치의 최근 몇 주 일별 날씨에 초점을 맞추고, 그 기간의 가장 따뜻하고 춥고 비가 많았던 날을 부각하여 최근 국면이 어떻게 전개되었는지 보여 줍니다." },
      { q: "이것은 측정된 데이터인가요, 모델링된 데이터인가요?", a: "값은 재분석에서 나옵니다: 관측과 기상 모델의 결합으로, 관측소가 없던 곳에서도 임의의 좌표에 일관된 기록을 생성합니다. 실제로 일어난 일에 대한 이용 가능한 최선의 추정치입니다." },
      { q: "데이터는 어디에서 오나요?", a: "과거 값은 정확한 위치에 대해 Open-Meteo의 재분석 아카이브를 통해 제공됩니다." },
    ],
    hourly: [
      { q: "시간별 예보는 몇 시간을 다루나요?", a: "앞으로 48시간을 1시간 단위로 다루며, 각 시간에 대해 기온, 체감온도, 강수 확률과 양, 바람, 돌풍, 기압, 습도, 구름량, 가시거리, 자외선 지수를 포함합니다." },
      { q: "시간별 데이터를 내보낼 수 있나요?", a: "네. 전체 시간별 표를 CSV, JSON, XML 또는 PDF로 내보낼 수 있어, 값을 스프레드시트에서 열거나 자신의 분석에 넣거나 인쇄할 수 있습니다." },
      { q: "얼마나 자주 갱신되나요?", a: "정확한 위치에 대해 Open-Meteo를 통한 최신 수치예보모델 실행에서 자동으로 갱신됩니다." },
    ],
    longrange: [
      { q: "35일 예보는 얼마나 신뢰할 수 있나요?", a: "처음 며칠이 가장 신뢰할 만하며, 정확도는 예보 기간이 길어질수록 낮아집니다. 그래서 보기는 35일째로 갈수록 넓어지는 신뢰 원뿔이 있는 앙상블을 보여 줍니다. 먼 날짜의 예보는 정확한 예측이 아니라 추세로 여기세요." },
      { q: "신뢰 원뿔은 무엇을 의미하나요?", a: "예보의 불확실성을 시각화합니다: 좁은 띠는 앙상블 구성원이 대체로 일치함을, 넓은 띠는 갈라짐을 뜻합니다. 예보 기간이 길어질수록 띠는 자연스럽게 넓어집니다." },
      { q: "데이터는 어디에서 오나요?", a: "앙상블 추세는 Open-Meteo를 통한 수치예보모델 데이터로 계산되어 정확한 위치에 대해 자동으로 갱신됩니다." },
    ],
    map: [
      { q: "기상 지도는 어떤 레이어를 표시할 수 있나요?", a: "인터랙티브 세계 기본 지도 위에 애니메이션 강수 레이더와 바람·기온·구름 레이어를, 실시간 상태를 위한 도시 표시와 함께 겹칩니다. 기본 지도 스타일과 기상 레이어는 자유롭게 결합할 수 있는 독립적인 축입니다." },
      { q: "특정 지도 보기를 공유할 수 있나요?", a: "네. 스타일, 레이어, 강조된 도시가 URL에 저장되므로, 정확히 같은 지도를 다시 여는 링크를 저장하거나 보낼 수 있습니다." },
      { q: "지도 데이터는 어디에서 오나요?", a: "기상 레이어와 도시 상태는 Open-Meteo를 통한 수치예보모델 데이터로 계산됩니다; 기본 지도는 표준 벡터 지도입니다." },
    ],
    outlook: [
      { q: "이 보기는 무엇을 보여 주나요?", a: "기온·강수·구름·바람을 전환할 수 있는 국가 규모의 날씨 지도와 함께, 3일 예보(오늘·내일·모레)를 각 날의 최고·최저값, 상태, 강수 확률과 함께 나라 전체에 대해 보여 줍니다." },
      { q: "특정 나라와 날짜로 링크할 수 있나요?", a: "네. 지도는 /weather-map-forecast/<나라> 및 /weather-map-forecast/<나라>/tomorrow 같은 공유 가능한 URL을 사용하므로, 어떤 나라·날짜 보기든 저장하거나 공유할 수 있습니다." },
      { q: "예보는 얼마나 먼 미래까지 다루나요?", a: "지도와 카드는 앞으로 3일(오늘·내일·모레)을 다룹니다. 더 긴 기간에는 장기 예보를, 실시간 강수 레이더에는 날씨 지도를 사용하세요." },
    ],
    severe: [
      { q: "공식 기상 경보는 어디에서 오나요?", a: "경보는 국가 기관(DWD(독일), NWS(미국), JMA(일본) 및 유럽 전역의 MeteoAlarm)에서 오며, 다른 지역에서는 파생 신호를 사용합니다. 각 경보에는 심각도와 유효 시간이 표시됩니다." },
      { q: "이것이 공식 경보 서비스인가요?", a: "편의를 위해 공식 경보를 모델 기반 위험 분석과 함께 모아 표시하지만, 생명에 관한 결정에서는 항상 국가 기상 기관과 지역 당국의 지침을 따르세요." },
      { q: "얼마나 자주 갱신되나요?", a: "선택한 위치에 대해 자동으로 갱신되어 최신 경보를 가져오고, 최신 모델 실행에서 모델 기반 위험을 다시 계산합니다." },
    ],
    travel: [
      { q: "여행 보기는 어디 날씨가 가장 좋은지 어떻게 결정하나요?", a: "도시, 해변, 스키장을 실시간 상태(따뜻함, 햇빛, 비, 바람)로, 예보와 같은 수치예보모델을 사용해 순위 매기므로, 순위는 평균이 아니라 현재 상황을 반영합니다." },
      { q: "목적지를 비교할 수 있나요?", a: "네. 여행에 중요한 기준으로 후보 목적지를 나란히 놓고, 근처 장소를 지금 얼마나 쾌적한지로 순위 매겨 볼 수 있습니다." },
      { q: "데이터는 어디에서 오나요?", a: "모든 상태와 순위는 Open-Meteo를 통한 수치예보모델 데이터로 계산되어 자동으로 갱신됩니다." },
    ],
    copilot: [
      { q: "날씨 코파일럿에게 무엇을 물어볼 수 있나요?", a: "예보에 대해 일상적인 말로 무엇이든 물어보세요(우산이 필요한지, 야외 작업에 가장 좋은 날, 바람이 언제 잦아드는지). 그러면 선택한 위치에 대해 실시간 모델 데이터에서 곧바로 답합니다." },
      { q: "답은 실제 예보 데이터에 기반하나요?", a: "네. 코파일럿은 앱의 나머지와 같은 수치예보모델 데이터(Open-Meteo를 통해)에 기반하므로, 답은 일반적인 추측이 아니라 실제 현재 예보를 반영합니다." },
      { q: "추천도 해 주나요?", a: "직접적인 답과 함께, 현재 예보에서 도출한 하루를 위한 실용적 추천(예를 들어 나가기 가장 좋은 시간대)을 제시합니다." },
    ],
  },
  ar: {
    "air-quality": [
      { q: "ماذا يعني المؤشر الأوروبي لجودة الهواء؟", a: "يجمع الملوثات الرئيسية في مقياس واحد من جيد إلى سيئ للغاية، محوِّلًا عدة تركيزات إلى مستوى صحي واحد سهل القراءة." },
      { q: "ما الملوثات الأكثر تأثيرًا في جودة الهواء؟", a: "الجسيمات الدقيقة (PM2.5) والأوزون السطحي وثاني أكسيد النيتروجين هي عادةً أكبر العوامل. يعرض القسم كلًّا منها ويبرز الملوث المهيمن الذي يحدد المؤشر العام." },
      { q: "من أين تأتي بيانات جودة الهواء؟", a: "من نموذج CAMS الأوروبي لجودة الهواء عبر Open-Meteo، الذي يوفر تقديرات نموذجية عالمية متسقة بدل الاعتماد على محطة رصد واحدة قريبة." },
    ],
    pollen: [
      { q: "ما أنواع حبوب اللقاح التي تشملها التوقعات؟", a: "ترصد أبرز أنواع اللقاح المسببة للحساسية — الأعشاب والبتولا والأَلْنَس والشيح والأمبروسيا والزيتون — لكل منها تركيزه ومستوى خطره، لأن الناس يتفاعلون مع نباتات مختلفة." },
      { q: "كيف يُحدَّد مستوى خطر اللقاح؟", a: "تُصنَّف تركيزات حبوب اللقاح من نموذج CAMS الأوروبي إلى منخفض ومتوسط ومرتفع ومرتفع جدًا، فتحصل على مستوى خطر واضح يمكن التصرف على أساسه بدل رقم خام يصعب تفسيره." },
      { q: "أين تتوفر توقعات حبوب اللقاح؟", a: "تأتي البيانات من مجموعة CAMS الأوروبية، لذا فالتغطية أقوى ما تكون في أوروبا؛ وخارج هذا النطاق لا تُعرض التوقعات بدل أن تُخمَّن." },
    ],
    aviation: [
      { q: "ماذا تعني فئات الطيران VFR وMVFR وIFR وLIFR؟", a: "تصنّف أحوال الطيران بناءً على قاعدة السحب المقدّرة ومدى الرؤية: VFR صافٍ، وMVFR حدّي، وIFR يتطلب الأجهزة، وLIFR الأكثر تقييدًا. تعرض اللوحة دائمًا الأكثر تقييدًا من الاثنين." },
      { q: "كيف تُقدَّر قاعدة السحب ومدى الرؤية؟", a: "تأتيان من مخرجات نماذج الطقس العددية عبر Open-Meteo: ارتفاع قاعدة السحب والرؤية الأفقية لموقعك الدقيق. هذه تقديرات نموذجية للتخطيط، لا METAR مرصود في المطار." },
      { q: "هل يحل هذا محل إحاطة أرصاد طيران رسمية؟", a: "لا. إنه مساعدة تخطيط محسوبة من نماذج التنبؤ. احصل دائمًا على إحاطة METAR وTAF وNOTAM الرسمية من هيئة الطيران لديك قبل الرحلة." },
      { q: "من أين تأتي البيانات وكم مرة تُحدَّث؟", a: "تُحسب من بيانات نماذج الطقس العددية عبر Open-Meteo وتُحدَّث تلقائيًا، مُعبِّرةً عن أحدث تشغيل متاح للنموذج للمكان المختار." },
    ],
    climate: [
      { q: "ما المعدلات المناخية؟", a: "المعدلات المناخية متوسطات طويلة الأمد — عادةً نحو 30 عامًا — للحرارة والهطول ومتغيرات أخرى لمكان ما. تصف الأحوال المعتادة لكل شهر، خلافًا لتوقّع محدد." },
      { q: "بم يختلف هذا عن التوقعات؟", a: "تتنبأ التوقعات بالطقس الفعلي للأيام القادمة؛ ويقدّم عرض المناخ الأحوال النموذجية المتوسطة لكل شهر. استخدم عرض المناخ للتخطيط قبل أشهر، والتوقعات للأيام القادمة." },
      { q: "من أين تأتي بيانات المناخ؟", a: "تُشتق من بيانات إعادة التحليل (ERA5) عبر Open-Meteo، التي تدمج عقودًا من الأرصاد ومخرجات النماذج في سجل طويل الأمد متسق لأي إحداثيات." },
    ],
    history: [
      { q: "إلى أي مدى يعود سجل الطقس؟", a: "يركّز هذا العرض على طقس الأسابيع الأخيرة اليومي لمكانك، مُبرزًا أدفأ أيام تلك الفترة وأبردها وأكثرها مطرًا، لترى كيف سارت المرحلة الأخيرة." },
      { q: "أهي بيانات مقيسة أم منمذجة؟", a: "تأتي القيم من إعادة التحليل: مزيج من الأرصاد ونموذج طقس يُنتج سجلًا متسقًا لأي إحداثيات، حتى حيث لم تكن هناك محطة. إنه أفضل تقدير متاح لما حدث فعلًا." },
      { q: "من أين تأتي البيانات؟", a: "تُوفَّر القيم التاريخية عبر أرشيف إعادة التحليل من Open-Meteo لموقعك الدقيق." },
    ],
    hourly: [
      { q: "كم ساعة تغطي التوقعات بالساعة؟", a: "تغطي الساعات الـ48 القادمة بخطوات ساعة واحدة، بدرجة الحرارة والإحساس الحراري واحتمال المطر وكميته والرياح والهبّات والضغط الجوي والرطوبة والغيوم والرؤية ومؤشر الأشعة فوق البنفسجية لكل ساعة." },
      { q: "هل يمكنني تصدير بيانات الساعة؟", a: "نعم. يُصدَّر الجدول الكامل بالساعة بصيغة CSV أو JSON أو XML أو PDF، لتفتح القيم في جدول بيانات أو تُدخلها في تحليلاتك الخاصة أو تطبعها." },
      { q: "كم مرة تُحدَّث؟", a: "تُحدَّث تلقائيًا من أحدث تشغيل لنموذج الطقس العددي عبر Open-Meteo لموقعك الدقيق." },
    ],
    longrange: [
      { q: "ما مدى موثوقية توقّع لـ35 يومًا؟", a: "الأيام الأولى الأكثر موثوقية؛ وتقل الدقة مع الأفق. لذا تُعرض مجموعة بمخروط ثقة يتّسع نحو اليوم 35 — عامِل الأفق البعيد كاتجاه لا كتنبؤ دقيق." },
      { q: "ماذا يعني مخروط الثقة؟", a: "يُصوِّر عدم يقين التوقّع: النطاق الضيق يعني أن أعضاء المجموعة متفقون إلى حد كبير، والواسع أنهم يتباعدون. يتّسع النطاق طبيعيًا كلما امتد الأفق." },
      { q: "من أين تأتي البيانات؟", a: "يُحسب اتجاه المجموعة من بيانات نماذج الطقس العددية عبر Open-Meteo ويُحدَّث تلقائيًا لموقعك الدقيق." },
    ],
    map: [
      { q: "أي طبقات يمكن أن تعرضها خريطة الطقس؟", a: "تُراكب رادار هطول متحركًا بالإضافة إلى طبقات الرياح والحرارة والسحب فوق خريطة أساس عالمية تفاعلية، مع علامات مدن للأحوال الآنية. نمط خريطة الأساس وطبقة الطقس محوران مستقلان يمكنك دمجهما بحرية." },
      { q: "هل يمكنني مشاركة عرض خريطة محدد؟", a: "نعم. يُحفظ النمط والطبقة والمدن المُبرَزة في الرابط، فيمكنك حفظ أو إرسال رابط يعيد فتح الخريطة نفسها تمامًا." },
      { q: "من أين تأتي بيانات الخريطة؟", a: "تُحسب طبقات الطقس وأحوال المدن من بيانات نماذج الطقس العددية عبر Open-Meteo؛ وخريطة الأساس خريطة متجهية قياسية." },
    ],
    outlook: [
      { q: "ماذا يعرض هذا العرض؟", a: "يعرض خريطة طقس على مستوى بلد يمكنك التبديل فيها بين الحرارة والهطول والغيوم والرياح، إضافةً إلى توقّع لثلاثة أيام — اليوم وغدًا وبعد غد — مع القيم العظمى والصغرى والأحوال واحتمال المطر لكل يوم للبلد كله." },
      { q: "هل يمكنني الربط ببلد ويوم محددين؟", a: "نعم. تستخدم الخريطة روابط قابلة للمشاركة مثل /weather-map-forecast/<البلد> و/weather-map-forecast/<البلد>/tomorrow، فيمكن حفظ أي عرض لبلد ويوم أو مشاركته." },
      { q: "إلى أي مدى تمتد التوقعات؟", a: "تغطي الخريطة والبطاقات الأيام الثلاثة القادمة — اليوم وغدًا وبعد غد. للحصول على مدى أطول استخدم التوقعات طويلة المدى، ولرادار المطر المباشر استخدم خريطة الطقس." },
    ],
    severe: [
      { q: "من أين تأتي تحذيرات الطقس الرسمية؟", a: "تأتي التحذيرات من الهيئات الوطنية — DWD (ألمانيا) وNWS (الولايات المتحدة) وJMA (اليابان) وMeteoAlarm في أنحاء أوروبا — مع إشارات مشتقة في أماكن أخرى. يعرض كل تحذير شدّته والنافذة الزمنية التي يغطيها." },
      { q: "هل هذه خدمة تحذير رسمية؟", a: "للتيسير، تجمع وتعرض التحذيرات الرسمية إلى جانب قراءة مخاطر قائمة على النماذج، لكن في القرارات المتعلقة بالحياة اتّبع دائمًا إرشادات هيئة الأرصاد الوطنية والسلطات المحلية." },
      { q: "كم مرة تُحدَّث؟", a: "تُحدَّث تلقائيًا لمكانك، وتجلب أحدث التحذيرات وتعيد حساب المخاطر القائمة على النماذج من أحدث تشغيل للنموذج." },
    ],
    travel: [
      { q: "كيف يقرّر عرض السفر أين يكون الطقس أفضل؟", a: "يرتّب المدن والشواطئ ومنتجعات التزلج حسب الأحوال الآنية — الدفء والشمس والمطر والرياح — باستخدام نماذج الطقس العددية ذاتها التي تقوم عليها التوقعات، فيُعبِّر الترتيب عن الوضع الحالي لا عن المتوسطات." },
      { q: "هل يمكنني مقارنة الوجهات؟", a: "نعم. يمكنك وضع الوجهات المرشحة جنبًا إلى جنب وفق المعايير المهمة لرحلة، ورؤية أماكن قريبة مرتّبة حسب مدى لطفها الآن." },
      { q: "من أين تأتي البيانات؟", a: "تُحسب كل الأحوال والترتيبات من بيانات نماذج الطقس العددية عبر Open-Meteo وتُحدَّث تلقائيًا." },
    ],
    copilot: [
      { q: "ماذا يمكنني أن أسأل مساعد الطقس؟", a: "اسأل أي شيء عن التوقعات بلغة يومية — هل تحتاج مظلة، أفضل يوم لعمل في الخارج، متى تخفّ الرياح — فيجيب مباشرةً من بيانات النموذج الآنية لمكانك." },
      { q: "هل تستند الإجابات إلى بيانات توقّع حقيقية؟", a: "نعم. يعتمد المساعد على بيانات نماذج الطقس العددية ذاتها (عبر Open-Meteo) التي يقوم عليها بقية التطبيق، فتُعبِّر الإجابات عن التوقّع الحالي الحقيقي لا عن تخمينات عامة." },
      { q: "هل يقدّم توصيات أيضًا؟", a: "إلى جانب الإجابات المباشرة، يقدّم توصيات عملية ليومك — كأفضل نافذة للخروج — مستخلَصة من التوقعات الحالية." },
    ],
  },
  fa: {
    "air-quality": [
      { q: "شاخص کیفیت هوای اروپا یعنی چه؟", a: "آلاینده‌های اصلی را در یک مقیاس از خوب تا بسیار ناسالم گرد می‌آورد و چند غلظت را به یک سطح سلامت خوانا تبدیل می‌کند." },
      { q: "کدام آلاینده‌ها بیشترین اثر را بر کیفیت هوا دارند؟", a: "ذرات معلق ریز (PM2.5)، ازن سطح زمین و دی‌اکسید نیتروژن معمولاً مهم‌ترین عامل‌ها هستند. این نما هر یک را نشان می‌دهد و آلایندهٔ غالب تعیین‌کنندهٔ شاخص کلی را برجسته می‌کند." },
      { q: "داده‌های کیفیت هوا از کجا می‌آید؟", a: "از مدل کیفیت هوای اروپایی CAMS از طریق Open-Meteo که به‌جای تکیه بر یک ایستگاه سنجش نزدیک، برآوردهای مدلی جهانی و یکدست ارائه می‌کند." },
    ],
    pollen: [
      { q: "پیش‌بینی چه نوع گرده‌هایی را پوشش می‌دهد؟", a: "گرده‌های اصلی حساسیت‌زا — گندمیان، توس، توسکا، درمنه، آمبروزیا و زیتون — را دنبال می‌کند؛ هرکدام با غلظت و سطح خطر خود، چون هر فرد به گیاه متفاوتی واکنش نشان می‌دهد." },
      { q: "سطح خطر گرده چگونه تعیین می‌شود؟", a: "غلظت دانه‌ها از مدل اروپایی CAMS به کم، متوسط، زیاد و بسیار زیاد رده‌بندی می‌شود تا به‌جای عددی خام و دشوار، خطری کاربردی به دست آید." },
      { q: "پیش‌بینی گرده در کجا در دسترس است؟", a: "داده‌ها از مجموعهٔ اروپایی CAMS می‌آید، بنابراین پوشش در اروپا قوی‌ترین است؛ بیرون از این گستره پیش‌بینی به‌جای حدس‌زدن نمایش داده نمی‌شود." },
    ],
    aviation: [
      { q: "رده‌های پرواز VFR، MVFR، IFR و LIFR چه معنایی دارند؟", a: "شرایط پرواز را بر پایه کف ابر برآوردی و دید طبقه‌بندی می‌کنند: VFR صاف، MVFR مرزی، IFR نیازمند ابزار، و LIFR محدودکننده‌ترین است. تابلو همیشه محدودکننده‌تر از این دو را نشان می‌دهد." },
      { q: "کف ابر و دید چگونه برآورد می‌شوند؟", a: "از خروجی مدل‌های عددی هواشناسی از طریق Open-Meteo می‌آیند: ارتفاع کف ابر و دید افقی برای مکان دقیق شما. این‌ها برآوردهای مدل برای برنامه‌ریزی‌اند، نه METAR مشاهده‌شده در فرودگاه." },
      { q: "آیا این جایگزین یک بریفینگ رسمی هواشناسی هوانوردی می‌شود؟", a: "خیر. این کمکی برای برنامه‌ریزی است که از مدل‌های پیش‌بینی محاسبه می‌شود. پیش از پرواز همیشه بریفینگ رسمی METAR، TAF و NOTAM را از مرجع هوانوردی خود دریافت کنید." },
      { q: "داده‌ها از کجا می‌آیند و هر چند وقت به‌روزرسانی می‌شوند؟", a: "از داده‌های مدل‌های عددی هواشناسی از طریق Open-Meteo محاسبه و به‌طور خودکار به‌روز می‌شوند و آخرین اجرای مدلِ در دسترس برای مکان انتخاب‌شده را بازتاب می‌دهند." },
    ],
    climate: [
      { q: "نُرمال‌های اقلیمی چیستند؟", a: "نُرمال‌های اقلیمی میانگین‌های بلندمدت‌اند — معمولاً حدود 30 سال — از دما، بارش و دیگر متغیرها برای یک مکان. برخلاف یک پیش‌بینی مشخص، شرایط معمول هر ماه را توصیف می‌کنند." },
      { q: "این با پیش‌بینی چه تفاوتی دارد؟", a: "پیش‌بینی هوای واقعی چند روز آینده را پیش‌گویی می‌کند؛ نمای اقلیم شرایط معمول و میانگین‌شده هر ماه را نشان می‌دهد. برای برنامه‌ریزی ماه‌ها جلوتر از نمای اقلیم و برای چند روز آینده از پیش‌بینی بهره ببرید." },
      { q: "داده‌های اقلیمی از کجا می‌آیند؟", a: "از داده‌های بازتحلیل (ERA5) از طریق Open-Meteo گرفته می‌شوند که دهه‌ها مشاهده و خروجی مدل را در یک ثبتِ بلندمدتِ سازگار برای هر مختصاتی درهم می‌آمیزند." },
    ],
    history: [
      { q: "تاریخچه هوا تا کجا به عقب می‌رود؟", a: "این نما بر هوای روزانه چند هفته اخیر مکان شما تمرکز دارد و گرم‌ترین، سردترین و پرباران‌ترین روزهای آن دوره را برجسته می‌کند تا ببینید مرحله اخیر چگونه پیش رفته است." },
      { q: "آیا این داده‌های اندازه‌گیری‌شده است یا مدل‌سازی‌شده؟", a: "مقادیر از بازتحلیل می‌آیند: آمیزه‌ای از مشاهدات و یک مدل هواشناسی که ثبتی سازگار برای هر مختصاتی می‌سازد، حتی جایی که ایستگاهی نبوده است. این بهترین برآورد در دسترس از آن چیزی است که واقعاً رخ داده است." },
      { q: "داده‌ها از کجا می‌آیند؟", a: "مقادیر تاریخی از طریق آرشیو بازتحلیل Open-Meteo برای مکان دقیق شما فراهم می‌شوند." },
    ],
    hourly: [
      { q: "پیش‌بینی ساعتی چند ساعت را پوشش می‌دهد؟", a: "48 ساعت آینده را با گام‌های یک‌ساعته پوشش می‌دهد، با دما، دمای محسوس، احتمال و مقدار باران، باد، تندبادها، فشار هوا، رطوبت، ابر، دید افقی و شاخص فرابنفش برای هر ساعت." },
      { q: "آیا می‌توانم داده‌های ساعتی را خروجی بگیرم؟", a: "بله. جدول ساعتیِ کامل به‌صورت CSV، JSON، XML یا PDF خروجی گرفته می‌شود تا مقادیر را در صفحه‌گسترده باز کنید، به تحلیل‌های خودتان بیفزایید یا چاپشان کنید." },
      { q: "هر چند وقت به‌روزرسانی می‌شود؟", a: "برای مکان دقیق شما به‌طور خودکار از آخرین اجرای مدل عددی هواشناسی از طریق Open-Meteo به‌روز می‌شود." },
    ],
    longrange: [
      { q: "یک پیش‌بینی 35 روزه چقدر قابل‌اعتماد است؟", a: "چند روز نخست قابل‌اعتمادترین‌اند؛ دقت با افق کاهش می‌یابد. از این رو نما یک گروه را با مخروط اطمینانی نشان می‌دهد که به سوی روز 35 گشاد می‌شود — افق دور را یک روند بدانید، نه یک پیش‌گویی دقیق." },
      { q: "مخروط اطمینان چه معنایی دارد؟", a: "عدم قطعیت پیش‌بینی را تصویر می‌کند: نوار باریک یعنی اعضای گروه تا حد زیادی هم‌رأی‌اند، نوار پهن یعنی واگرا می‌شوند. هر چه افق دورتر می‌رود، نوار به‌طور طبیعی گشادتر می‌شود." },
      { q: "داده‌ها از کجا می‌آیند؟", a: "روند گروه از داده‌های مدل‌های عددی هواشناسی از طریق Open-Meteo محاسبه و برای مکان دقیق شما به‌طور خودکار به‌روز می‌شود." },
    ],
    map: [
      { q: "نقشه هوا چه لایه‌هایی می‌تواند نشان دهد؟", a: "یک رادار بارش متحرک و نیز لایه‌های باد، دما و ابر را روی یک نقشه پایه جهانی و تعاملی، با نشانگرهای شهر برای شرایط زنده، روی هم می‌گذارد. سبک نقشه پایه و لایه هوا محورهایی مستقل‌اند که آزادانه می‌توانید ترکیب کنید." },
      { q: "آیا می‌توانم یک نمای مشخص از نقشه را به اشتراک بگذارم؟", a: "بله. سبک، لایه و شهرهای برجسته‌شده در نشانی ذخیره می‌شوند، تا بتوانید پیوندی را که دقیقاً همان نقشه را دوباره باز می‌کند ذخیره یا بفرستید." },
      { q: "داده‌های نقشه از کجا می‌آیند؟", a: "لایه‌های هوا و شرایط شهرها از داده‌های مدل‌های عددی هواشناسی از طریق Open-Meteo محاسبه می‌شوند؛ نقشه پایه یک نقشه برداریِ استاندارد است." },
    ],
    outlook: [
      { q: "این نما چه نشان می‌دهد؟", a: "یک نقشه هوای در مقیاس کشور را نشان می‌دهد که می‌توانید میان دما، بارش، ابر و باد جابه‌جا کنید، به‌همراه یک پیش‌بینی سه‌روزه — امروز، فردا و پس‌فردا — با بیشینه‌ها، کمینه‌ها، شرایط و احتمال باران هر روز برای کل کشور." },
      { q: "آیا می‌توانم به یک کشور و روز مشخص پیوند بدهم؟", a: "بله. نقشه از نشانی‌های قابل‌اشتراک مانند /weather-map-forecast/<کشور> و /weather-map-forecast/<کشور>/tomorrow بهره می‌برد، تا هر نمای کشور-و-روز ذخیره یا به اشتراک گذاشته شود." },
      { q: "پیش‌بینی تا چه اندازه به جلو می‌رود؟", a: "نقشه و کارت‌ها سه روز آینده — امروز، فردا و پس‌فردا — را پوشش می‌دهند. برای بازه بلندتر از پیش‌بینی بلندمدت و برای رادار زنده باران از نقشه هوا استفاده کنید." },
    ],
    severe: [
      { q: "هشدارهای رسمی هوا از کجا می‌آیند؟", a: "هشدارها از سازمان‌های ملی می‌آیند — DWD (آلمان)، NWS (آمریکا)، JMA (ژاپن) و MeteoAlarm در سراسر اروپا — با سیگنال‌های مشتق‌شده در جاهای دیگر. هر هشدار شدت و بازه زمانی‌ای را که پوشش می‌دهد نشان می‌دهد." },
      { q: "آیا این یک سرویس هشدار رسمی است؟", a: "برای راحتی، هشدارهای رسمی را در کنار یک خوانش خطرِ مبتنی بر مدل گرد می‌آورد و نشان می‌دهد، اما در تصمیم‌های مربوط به جان همیشه از راهنمایی سازمان هواشناسی ملی و مقامات محلی خود پیروی کنید." },
      { q: "هر چند وقت به‌روزرسانی می‌شود؟", a: "برای مکان شما به‌طور خودکار به‌روز می‌شود، تازه‌ترین هشدارها را می‌گیرد و خطرِ مبتنی بر مدل را از آخرین اجرای مدل بازمحاسبه می‌کند." },
    ],
    travel: [
      { q: "نمای سفر چگونه تصمیم می‌گیرد هوا کجا بهتر است؟", a: "شهرها، سواحل و پیست‌های اسکی را بر پایه شرایط زنده — گرما، آفتاب، باران و باد — با همان مدل‌های عددی هواشناسیِ پیش‌بینی رتبه‌بندی می‌کند، تا رتبه‌بندی وضعیت کنونی را بازتاب دهد نه میانگین‌ها را." },
      { q: "آیا می‌توانم مقصدها را مقایسه کنم؟", a: "بله. می‌توانید مقصدهای نامزد را بر پایه معیارهای مهم برای یک سفر کنار هم بگذارید و مکان‌های نزدیک را رتبه‌بندی‌شده بر پایه اینکه همین حالا چقدر دلپذیرند ببینید." },
      { q: "داده‌ها از کجا می‌آیند؟", a: "همه شرایط و رتبه‌بندی‌ها از داده‌های مدل‌های عددی هواشناسی از طریق Open-Meteo محاسبه و به‌طور خودکار به‌روز می‌شوند." },
    ],
    copilot: [
      { q: "از دستیار هوا چه می‌توانم بپرسم؟", a: "هر چیزی درباره پیش‌بینی را به زبان روزمره بپرسید — آیا به چتر نیاز دارید، بهترین روز برای کار در بیرون، کِی باد فرو می‌نشیند — و برای مکان شما مستقیماً از داده‌های مدلِ زنده پاسخ می‌دهد." },
      { q: "آیا پاسخ‌ها بر داده‌های پیش‌بینی واقعی استوارند؟", a: "بله. دستیار بر همان داده‌های مدل‌های عددی هواشناسی (از طریق Open-Meteo) که بقیه برنامه از آن بهره می‌برد استوار است، تا پاسخ‌ها پیش‌بینی واقعی کنونی را بازتاب دهند، نه حدس‌های کلی." },
      { q: "آیا توصیه هم می‌دهد؟", a: "در کنار پاسخ‌های مستقیم، توصیه‌های عملی برای روز شما ارائه می‌دهد — مانند بهترین بازه برای بیرون‌رفتن — برگرفته از پیش‌بینی کنونی." },
    ],
  },
};
