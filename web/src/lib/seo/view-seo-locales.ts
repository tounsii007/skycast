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
};
