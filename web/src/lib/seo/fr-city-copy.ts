// PARAGRAPHE FRANÇAIS POUR LES COMMUNES FRANÇAISES — sur chaque vue, dans une seule langue.
//
// Jumeau de de-city-copy.ts et de us-city-copy.ts, même porte et même contrat : le paragraphe
// ne paraît QUE si la langue de la page est le français ET que le lieu est en France. Aucun
// autre marché, aucune autre langue. Ce n'est pas une précaution, c'est la commande du
// 05.10.2026 — améliorer les pages françaises des villes françaises sans toucher aux
// trente-trois autres langues ni aux pages françaises des villes étrangères. Modifier les
// chaînes communes (i18n-seo, city-vertical-context) aurait fait exactement cela.
//
// `frCityCopy` est donc l'unique porte, et elle vérifie quatre choses dans cet ordre : langue,
// pays, jumeau masqué, fiche. S'il en manque une, elle rend `undefined` et l'appelant rend
// comme avant. Le risque de ce fichier est ainsi borné par le haut : au pire il manque un
// paragraphe, jamais il n'en paraît un faux.
//
// ── CE QUE LA RECHERCHE FRANÇAISE DEMANDE, MESURÉ LE 05.10.2026 ────────────────────────────
//
// Requêtes « météo lyon », « météo annecy 15 jours », « qualité de l'air lyon », « climat de
// bordeaux », « température de la mer nice » sur google.fr (hl=fr, gl=fr), et Google Trends
// France sur douze mois glissants.
//
//   LE CODE POSTAL    Mesuré le 08.10.2026, et c'est le constat le plus net de la deuxième
//                     passe : sur « météo agricole reims », DIX titres sur dix écrivent
//                     « (51100) ». Sur « radar de pluie lille », « indice uv nice », « climat
//                     de bordeaux », « météo antibes », les titres de Météo-France, de La
//                     Chaîne Météo, de MeteoConsult et de Tameteo portent tous le code de la
//                     commune. Et ce n'est pas qu'une habitude d'éditeur : « météo 59000 » est
//                     une requête que Google résout sur Lille. Le code manquait entièrement à
//                     ce site ; il est maintenant dans {cp}, et le numéro de département reste
//                     pour l'échelle à laquelle on publie vigilances et normales.
//   LE DÉPARTEMENT    Météo-France, La Chaîne Météo, MeteoConsult, Tameteo, TF1 Météo et
//                     Ouest-France le portent TOUS dans le titre ou le fil d'Ariane : « Meteo
//                     Annecy (74000) - Haute-Savoie », « Météo Lyon (Auvergne-Rhône-Alpes) ».
//                     Il ne figurait dans le texte d'aucune vue de ce site. C'est l'entité par
//                     laquelle le marché français trie ses lieux, exactement comme le
//                     Bundesland côté allemand.
//   DEMAIN            Moyenne Trends FR sur douze mois : « météo demain » 56, « météo 15 jours »
//                     3, « météo 10 jours » 2, « météo heure par heure » 1, « météo 14 jours »
//                     0. L'horizon qui compte en France tient en un mot.
//   QUINZE JOURS      Le seul horizon long qui pèse, et il est dans le titre de six concurrents
//                     sur dix. « 14 jours » est un calque de l'anglais — Trends lui donne 0 —
//                     et « 16 jours » ne se dit pas en français, c'est l'habitude allemande.
//   INDICE ATMO       Premier résultat sur « qualité de l'air lyon » : Atmo Auvergne-Rhône-Alpes.
//                     En France la qualité de l'air se lit sur l'indice ATMO, pas sur un AQI.
//   LE TYPE DE CLIMAT « climat océanique altéré », « climat méditerranéen » — la typologie de
//                     Météo-France est ce que les pages climat françaises mettent en tête, et
//                     c'est un fait stable qui ne change pas d'un passage de robot à l'autre.
//   LE VENT NOMMÉ     mistral, tramontane, autan, bise, libeccio, galerne, suroît, foehn,
//                     alizés. Des mots que les gens tapent et que les tuiles de valeurs ne
//                     diront jamais.
//
// Il n'en découle PAS qu'il faille entasser ces mots — ce n'est plus un facteur de classement
// depuis vingt ans et cela se lit comme une machine. Il en découle deux choses, et les deux
// sont dans les gabarits ci-dessous :
//
//   1. CHAQUE VUE PARLE SON PROPRE MOT FRANÇAIS. La page de radar dit « radar de pluie » et
//      « pluie dans l'heure », la page pollens nomme le bouleau et les graminées,
//      la page climat dit « normales de saison » et « pluviométrie », la page chaleur dit
//      « canicule » et « nuit tropicale ». Jusqu'ici toutes portaient le même paragraphe de
//      géométrie solaire, qui ne contenait aucun de ces mots.
//   2. LE PARAGRAPHE NOMME LE DÉPARTEMENT ET SA LOCALISATION PROPRE.
//
// ── TROIS PIÈGES DE LANGUE, TOUS TROUVÉS PAR LA PREMIÈRE SONDE ─────────────────────────────
//
//   « dans Rhône »            Un nom de département porte un article et la préposition fusionne
//                             avec lui. Aucun gabarit ne met de préposition devant {dep} : ou
//                             bien {dep} est entre parenthèses derrière son numéro, ou bien
//                             c'est {depIn} qui sert, et il porte déjà « dans le » / « en » / « à ».
//                             Idem {regDe}, qui porte déjà son « de » / « du » / « des ».
//   « parler de le mistral »  {vent} porte son article, donc aucune préposition ne peut le
//                             précéder. Il n'apparaît qu'en APPOSITION, entre tirets.
//   « les alizés se lève »    …et jamais devant un verbe : La Réunion a des alizés au pluriel,
//                             Lyon une bise au singulier, et un gabarit ne peut pas accorder
//                             les deux. L'apposition règle les deux cas d'un coup.
//
// Et une quatrième, trouvée en mesurant plutôt qu'en lisant : la première version rendait
// 841 paragraphes IDENTIQUES sur 3 003. Trente-trois communes de l'Île-de-France partagent
// département, région et type de climat ; seul leur `cadre` les distingue. Depuis, {cadre} est
// obligatoire dans CHAQUE gabarit, et le garde-fou l'exige — c'est une propriété structurelle,
// pas une statistique.
//
// TYPOGRAPHIE : tiret cadratin entouré d'espaces ( — ), guillemets français, espace insécable
// avant « : ; ? ! ». lib/seo/typography.guard lit ce fichier aussi.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMAT_MECANIQUE,
  CLIMAT_MECANIQUE_2,
  CLIMAT_NOM,
  HOULE,
  HUMIDITE,
  SOLEIL,
  depIn,
  estPageFrFr,
  frHomonymes,
  frSpotFaits,
  frTerritoire,
  frVilleFaits,
  regDe,
  type FrVilleFaits,
  type FrVilleRef,
} from "./fr-city-facts";
import { frInterpolate, frKeep } from "./fr-liaison";
import { frSituation } from "./fr-city-districts";
import { clampTitle } from "./title-clamp";

/** Les vues pour lesquelles un paragraphe français est écrit. Les noms suivent EXACTEMENT ceux
 *  de DeCityView (de-city-copy) : les dix-huit mêmes points d'accrochage, donc rien à traduire
 *  au site d'appel et un seul endroit à relire quand une vue s'ajoute. */
export type FrCityView =
  | "weather"
  | "ski"
  | "beach"
  | "nowcast"
  | "pollen"
  | "air"
  | "uv"
  | "climate"
  | "history"
  | "longrange"
  | "besttime"
  | "heat"
  | "fire"
  | "mountain"
  | "solar"
  | "wind"
  | "farming"
  | "soaring"
  | "confidence"
  | "flood"
  | "outdoor"
  | "surf";

/** Les gabarits d'une vue. `vent` ne sert que lorsque la fiche porte un vent nommé ; une
 *  commune qui n'en a pas ne voit jamais ces lignes-là. */
interface Gabarits {
  base: readonly [string, string, string];
  vent?: readonly string[];
}

/** Fentes disponibles dans tout gabarit :
 *    {city}       le nom de la commune, déjà localisé par l'appelant
 *    {num} {dep}  « 74 » et « Haute-Savoie » — {dep} UNIQUEMENT entre parenthèses
 *    {cp}         « 74000 » — le code postal principal, ce que les concurrents mettent dans
 *                 leur titre. Peut MANQUER (quatre lignes ne sont pas des communes), et un
 *                 gabarit qui le demande est alors écarté
 *    {depIn}      « en Haute-Savoie », « dans le Rhône », « à Paris » — préposition comprise
 *    {regDe}      « d'Auvergne-Rhône-Alpes », « du Grand Est » — préposition comprise
 *    {climat}     « climat océanique altéré »
 *    {mecanique}  la proposition qui dit ce que ce climat fait au temps qu'il fait
 *    {cadre}      le groupe prépositionnel qui situe la commune — OBLIGATOIRE
 *    {vent}       « le mistral », « les alizés » — en APPOSITION seulement
 */
const GABARITS: Record<FrCityView, Gabarits> = {
  // ── LA PAGE PRINCIPALE ────────────────────────────────────────────────────────────────────
  // Ne paraît QUE là où la commune n'a pas de portrait écrit à la main (city-desc-overrides) :
  // l'appelant essaie le portrait d'abord et ne descend ici qu'à défaut, donc les deux ne
  // peuvent pas se retrouver l'un sous l'autre à dire la même chose. Quatre-vingt-quatorze des
  // cent quarante-trois communes de la table sont dans ce cas — ce sont précisément celles qui
  // n'avaient, en français, que le paragraphe de climat généré.
  weather: {
    base: [
      "À {city} ({cp}, {dep}), {cadre}, la météo répond à un {climat}, où {mecanique}. C'est ce régime, et non la journée en cours, qui explique de quel côté penchent les prévisions à quinze jours.",
      "{city}, {cadre}, relève du {climat} {regDe}, celui où {mecanique}. Le savoir vaut mieux qu'un relevé isolé pour lire aussi bien la tendance de demain que celle des deux prochaines semaines.",
      "Ce qui fait la météo de {city} ({cp}, {dep}), {cadre}, tient au {climat}, puisque {mecanique}. Les valeurs du jour changent d'heure en heure, ce cadre-là ne change pas.",
    ],
    vent: [
      "À {city} ({cp}, {dep}), {cadre}, une journée se joue souvent sur un seul vent — {vent} — qui assèche l'air, dégage le ciel et fait tomber le ressenti de plusieurs degrés à température égale. Pour le reste, c'est le {climat} qui commande.",
    ],
  },
  // ── Les deux vues des lieux curatés. Vocabulaire mesuré le 08.10.2026 (voir FR_SPOTS).
  ski: {
    base: [
      "L'enneigement à {city} ({num}, {dep}), {cadre}, dépend de l'altitude autant que du cumul : une même chute laisse de la poudreuse en haut et de la neige lourde en bas, et c'est la limite pluie-neige qui tranche.",
      "À {city}, {cadre}, la qualité de la neige se joue sur le vent et sur le regel de la nuit, pas seulement sur la hauteur relevée au sommet.",
      "La saison à {city} ({num}, {dep}), {cadre}, tient à l'exposition des versants autant qu'au calendrier : un versant nord garde sa neige des semaines après qu'un versant sud l'a perdue.",
    ],
    vent: [
      "À {city} ({num}, {dep}), {cadre}, le vent régional — {vent} — travaille la neige autant qu'il refroidit : il la déplace, la tasse sur les croupes et la creuse au vent des crêtes.",
    ],
  },
  beach: {
    base: [
      "La baignade à {city} ({num}, {dep}), {cadre}, dépend de la température de l'eau bien plus que de celle de l'air, et la mer suit le ciel avec un à deux mois de retard.",
      "À {city}, {cadre}, une belle journée peut cacher une eau fraîche : un vent de terre soutenu fait remonter l'eau profonde le long du rivage en quelques heures.",
      "L'état de la mer à {city} ({num}, {dep}), {cadre}, compte autant que le ciel — c'est lui que la météo marine annonce, et c'est lui qui décide si la baignade est agréable ou éprouvante.",
    ],
    vent: [
      "À {city} ({num}, {dep}), {cadre}, c'est le vent régional — {vent} — qui fait la différence entre une mer plate et une mer hachée, et il se lève souvent en milieu de journée.",
    ],
  },
  nowcast: {
    base: [
      "Sur le radar de pluie, ce qui compte à {city} ({cp}, {dep}), {cadre}, est moins la quantité annoncée que la trajectoire de la cellule, parce que sous un {climat} {mecanique}.",
      "Pour savoir s'il va pleuvoir dans l'heure à {city}, {cadre}, il faut regarder d'où vient la cellule autant que sa couleur sur la carte.",
      "La pluie des prochaines heures à {city}, {cadre}, s'inscrit dans le {climat} {regDe}, celui où {mecanique}.",
    ],
  },
  pollen: {
    base: [
      "Le risque pollinique à {city} ({cp}, {dep}), {cadre}, suit un calendrier que le {climat} avance ou retarde de deux à trois semaines d'une année sur l'autre, du bouleau au printemps aux graminées du début de l'été.",
      "À {city}, {cadre}, les pollens voyagent avec le vent et retombent avec la pluie, si bien qu'une averse soulage une journée entière là où un temps sec et remuant la gâche.",
      "Le bouleau, les graminées et les herbacées de fin d'été ne gênent pas aux mêmes dates à {city}, {cadre}, et c'est le {climat} {regDe} qui décale les trois.",
    ],
  },
  air: {
    base: [
      "La qualité de l'air à {city} ({cp}, {dep}), {cadre}, se lit en France sur l'indice ATMO, qui retient le plus dégradé de ses polluants — particules fines, ozone, dioxyde d'azote — et non leur moyenne.",
      "À {city}, {cadre}, l'air se charge selon la saison, particules fines l'hiver quand le chauffage et l'inversion se cumulent, ozone l'été quand le soleil travaille les rejets du trafic.",
      "L'indice ATMO classe l'air de {city} sur le polluant le plus dégradé du jour, et la commune le respire {cadre}, sous un {climat} où {mecanique}.",
    ],
    vent: [
      "À {city} ({cp}, {dep}), {cadre}, le premier facteur d'un air respirable est le vent régional — {vent} — qui balaie les particules fines en quelques heures là où son absence les laisse s'accumuler.",
    ],
  },
  uv: {
    base: [
      "L'indice UV à {city} ({cp}, {dep}), {cadre}, suit la hauteur du soleil et non la température de l'air, si bien qu'un ciel frais de printemps peut brûler plus qu'un après-midi d'arrière-saison.",
      "À {city}, {cadre}, l'indice UV monte avec l'angle du soleil, et l'altitude comme la réverbération sur l'eau ou la neige l'ajoutent encore.",
      "Sous le {climat} {regDe}, le ciel de {city}, {cadre}, laisse passer un ultraviolet qui dépend de la saison et de la nébulosité, jamais du ressenti de chaleur.",
    ],
  },
  climate: {
    base: [
      "Le climat de {city} ({cp}, {dep}), {cadre}, relève de ce que Météo-France appelle un {climat}, celui où {mecanique}.",
      "Les normales de saison à {city}, {cadre}, décrivent un {climat} — c'est à elles qu'il faut comparer une journée avant de la dire chaude ou froide, et non à l'année précédente.",
      "À {city}, {cadre}, la pluviométrie compte autant de jours de pluie que de millimètres, et les deux chiffres racontent des choses différentes sous un {climat} où {mecanique}.",
    ],
  },
  history: {
    base: [
      "L'historique météo de {city} ({cp}, {dep}), {cadre}, prend son sens comparé aux normales plutôt qu'à l'année d'avant, parce que sous un {climat} {mecanique}.",
      "Un relevé isolé ne dit rien à {city}, {cadre} — c'est la série, saison après saison, qui montre si une année sort de l'ordinaire.",
      "Les archives de {city}, {cadre}, se lisent avec le {climat} {regDe} en tête, celui où {mecanique}.",
    ],
  },
  longrange: {
    base: [
      "Une tendance à quinze jours pour {city} ({cp}, {dep}), {cadre}, ne prédit pas des journées mais décrit un régime, et le régime de fond ici est le {climat}, où {mecanique}.",
      "Au-delà d'une semaine, ce qui reste lisible à {city}, {cadre}, est le {climat} {regDe}, celui où {mecanique}.",
      "À quinze jours, {city}, {cadre}, se raconte par son {climat} plutôt que par une date, parce que {mecanique}.",
    ],
  },
  besttime: {
    base: [
      "La meilleure période pour venir à {city} ({cp}, {dep}), {cadre}, découle du {climat} {regDe}, celui où {mecanique}.",
      "Quand partir à {city}, {cadre} — la réponse tient moins au mois le plus chaud qu'au mois où la pluie et la foule se retirent ensemble.",
      "À {city}, {cadre}, le {climat} laisse deux fenêtres plutôt qu'une, de part et d'autre du cœur de la saison, et c'est là que la météo est la plus fiable et la fréquentation la plus basse.",
    ],
  },
  heat: {
    base: [
      "La chaleur à {city} ({cp}, {dep}), {cadre}, ne se juge pas au seul thermomètre de l'après-midi, parce que ce sont les nuits qui disent si le corps récupère, et une nuit qui ne descend pas sous vingt degrés est une nuit tropicale.",
      "À {city}, {cadre}, une canicule se définit par la persistance — plusieurs jours de suite au-dessus des seuils du département, nuits comprises — et non par un seul pic d'après-midi.",
      "Le stress thermique à {city}, {cadre}, tient au {climat} {regDe} autant qu'au soleil, puisque {mecanique}.",
    ],
  },
  fire: {
    base: [
      "Le risque d'incendie autour de {city} ({cp}, {dep}), {cadre}, est d'abord une affaire de séchage de la végétation et seulement ensuite de vent, car sous un {climat} {mecanique}.",
      "À {city}, {cadre}, le danger de feu de forêt monte quand plusieurs semaines sans pluie se cumulent à de l'air sec, une combinaison que le {climat} {regDe} rend saisonnière.",
      "Ce qui met les massifs autour de {city}, {cadre}, en tension, c'est la durée du déficit de pluie et non la température d'une seule journée.",
    ],
    vent: [
      "Autour de {city} ({cp}, {dep}), {cadre}, le facteur qui transforme un départ de feu en incendie porte un nom — {vent} — parce qu'il assèche la végétation des jours à l'avance avant de porter les flammes.",
    ],
  },
  mountain: {
    base: [
      "En montagne autour de {city} ({cp}, {dep}), {cadre}, l'altitude de l'isotherme zéro décide de tout, parce qu'au-dessus la pluie devient neige et la trace change de nature.",
      "Une sortie au départ de {city}, {cadre}, se planifie sur l'écart entre la vallée et la crête bien plus que sur la valeur relevée en bas.",
      "Autour de {city}, {cadre}, le {climat} {regDe} se déforme avec l'altitude, et chaque centaine de mètres décale encore la saison.",
    ],
  },
  solar: {
    base: [
      "Le productible photovoltaïque à {city} ({cp}, {dep}), {cadre}, suit l'ensoleillement plus que la chaleur, un panneau rendant mieux par ciel clair et air frais que sous une canicule.",
      "À {city}, {cadre}, la production solaire dépend du {climat} {regDe}, celui où {mecanique}.",
      "Ce qu'une toiture produit à {city}, {cadre}, se décide sur la durée du jour et la nébulosité, les deux grandeurs que le {climat} commande ici.",
    ],
  },
  wind: {
    base: [
      "Le vent à {city} ({cp}, {dep}), {cadre}, travaille sur fond de {climat}, où {mecanique}.",
      "À {city}, {cadre}, les rafales doivent autant au relief voisin qu'à la dépression qui passe, et c'est leur direction qui annonce la suite.",
      "Le régime de vent {regDe} donne à {city}, {cadre}, des rafales dont la direction se lit mieux que la force.",
    ],
    vent: [
      "Le vent qui fait la réputation de {city} ({cp}, {dep}), {cadre}, porte un nom — {vent} — et il assèche l'air, dégage le ciel et fait tomber le ressenti de plusieurs degrés à température égale.",
      "À {city}, {cadre}, parler de vent, c'est parler d'un vent nommé — {vent} — dont la direction et la durée disent plus du temps à venir que le chiffre d'une rafale isolée.",
    ],
  },
  farming: {
    base: [
      "La météo agricole à {city} ({cp}, {dep}), {cadre}, se joue sur deux dates que le {climat} déplace d'une année sur l'autre, la dernière gelée de printemps et la première de l'automne.",
      "Pour une parcelle autour de {city}, {cadre}, c'est le {climat} {regDe} qui fixe le calendrier, celui où {mecanique}.",
      "À {city}, {cadre}, la fenêtre de travail au champ dépend du ressuyage des sols autant que de la pluie du jour, et le {climat} commande les deux.",
    ],
  },
  soaring: {
    base: [
      "Le vol à voile autour de {city} ({cp}, {dep}), {cadre}, vit des thermiques, et les thermiques vivent du contraste entre un sol qui chauffe et de l'air frais au-dessus.",
      "À {city}, {cadre}, le plafond de la journée se devine au matin, à la vitesse à laquelle l'inversion nocturne se perce.",
      "Les conditions de vol autour de {city}, {cadre}, suivent le {climat} {regDe}, celui où {mecanique}.",
    ],
  },
  confidence: {
    base: [
      "La fiabilité d'une prévision à {city} ({cp}, {dep}), {cadre}, dépend de la situation autant que de l'échéance, et sous un {climat} {mecanique}.",
      "À {city}, {cadre}, les modèles se séparent surtout sur ce que le relief local fait d'une masse d'air que le {climat} a déjà conditionnée.",
      "Ce qui rend une prévision fiable ou non à {city}, {cadre}, tient au {climat} {regDe}, celui où {mecanique}.",
    ],
    vent: [
      "La prévision la plus incertaine à {city} ({cp}, {dep}), {cadre}, est celle du vent régional — {vent} — dont l'installation et la fin se jouent à quelques heures près et changent tout le reste.",
    ],
  },
  flood: {
    base: [
      "Le risque de crue à {city} ({cp}, {dep}), {cadre}, dépend de ce que les bassins en amont ont déjà reçu, puisque sur sol saturé une pluie ordinaire suffit là où sur sol sec la même pluie ne fait rien.",
      "À {city}, {cadre}, une montée des eaux se lit sur l'état des cours d'eau en amont avant de se lire sur le ciel.",
      "Sous le {climat} {regDe}, les crues autour de {city}, {cadre}, suivent la saison de la pluie, celle où {mecanique}.",
    ],
  },
  // ── /surf-weather ──────────────────────────────────────────────────────────────────────
  //
  // MESURÉ LE 09.10.2026 sur google.fr, « surf biarritz prévisions » et « hauteur des vagues
  // hossegor ». Le mot de tête français est « SURF REPORT » — il est dans presque tous les
  // titres de la première page, chez Surf-Report, Magicseaweed, Windguru et Surfline — suivi de
  // « météo surf ». Le bloc « Autres questions » demande « Quelle est la taille des vagues
  // à Hossegor ? » et « Comment savoir si il va y avoir des grosses vagues ? », les associées
  // ajoutent « vague … aujourd'hui », « hauteur vague … record » et l'horizon (15 et 16 jours).
  //
  // CE QUE LA PAGE NE PEUT PAS PROMETTRE, et c'est pourquoi aucun gabarit ne le fait : le
  // surfeur cherche un SPOT, pas une commune. La SERP entière est faite de « Grande Plage »,
  // « Côte des Basques », « La Gravière », « La Centrale », « La Nord ». Une page de commune
  // n'a pas ce grain, et prétendre le contraire se verrait à la première lecture. Ce qu'elle
  // peut dire est ce que le chiffre du jour ne dit pas : comment lire les trois nombres.
  //
  // La porte est `eau === "mer"` — même règle que la couche italienne, qui ne sert cette vue
  // qu'aux communes `acqua: "mare"`. Un paragraphe sur la houle n'a rien à faire sous Troyes,
  // même sur une page à noindex.
  surf: {
    base: [
      "Un surf report ne se lit pas sur la seule hauteur : à {city} ({cp}, {dep}), {cadre}, c'est la période qui sépare une houle venue du large d'une mer levée par le vent du jour — {houle}.",
      "La météo surf de {city}, {cadre}, tient à trois nombres pris ensemble — hauteur, période et direction — et c'est le troisième qui décide si la vague entre propre ou désordonnée. Car {houle}.",
      "À {city}, {cadre}, ce qui change d'une séance à l'autre est moins la hauteur annoncée que la direction : un même mètre cinquante entre creux ou fermé selon d'où il arrive. Et {houle}.",
    ],
    vent: [
      "Devant {city} ({cp}, {dep}), {cadre}, l'état de la mer se joue sur un vent qui porte un nom — {vent} — parce qu'un vent de terre lisse la vague et qu'un vent de mer la hache, à houle identique.",
    ],
  },
  outdoor: {
    base: [
      "Pour une sortie autour de {city} ({cp}, {dep}), {cadre}, ce sont l'enchaînement des heures et la fenêtre sèche qui comptent, pas la moyenne de la journée.",
      "À {city}, {cadre}, une bonne fenêtre d'activité dépend du {climat} {regDe}, celui où {mecanique}.",
      "Marcher, courir ou rouler autour de {city}, {cadre}, se planifie sur le creux de chaleur ou le creux de pluie de la journée, selon la saison.",
    ],
  },
};

/**
 * Le paragraphe français d'une commune française pour une vue, ou undefined.
 *
 * Quatre vérifications dans cet ordre — langue, pays, jumeau masqué, fiche — et à la moindre
 * manquante l'appelant rend comme avant.
 */
export function frCityCopy(view: FrCityView, lang: string, place: FrVilleRef): string | undefined {
  if (!estPageFrFr(lang, place.countryCode)) return undefined;
  const f = frVilleFaits(place);
  if (!f) return undefined;
  const texte = frGabarit(view, localizedCity(place.name, "fr", place.countryCode), f, `${place.slug ?? place.name}|${view}`);
  return texte ?? undefined;
}

/** Le rendu nu, sans la porte — pour le garde-fou, qui a besoin de parcourir toute la table. */
export function frGabarit(view: FrCityView, city: string, f: FrVilleFaits, graine: string): string | null {
  const pool = GABARITS[view];
  if (!pool) return null;
  // UNE PHRASE SUR LA HOULE NE SE POSE QUE SUR UNE COMMUNE AU BORD DE LA MER, et la porte est
  // ici plutôt que dans frCityCopy : les deux chemins doivent répondre pareil. Mise d'abord
  // au-dessus, elle laissait frGabarit écrire un paragraphe sur l'état de la mer pour Rennes,
  // Quimper et Lorient — qui sont océaniques sans être au bord de l'eau — pendant que la page,
  // elle, n'en servait aucun. Le garde-fou lit frGabarit : il aurait donc vérifié exactement ce
  // que le site ne publie pas. Même règle que la couche italienne (`acqua: "mare"`).
  if (view === "surf" && f.eau !== "mer") return null;

  // Un département absent de DEP_IN, ou une région absente de REG_DE, écarte les gabarits qui
  // en avaient besoin plutôt que d'écrire « dans Rhône ». La règle corrige, elle ne devine pas.
  const dIn = depIn(f.dep);
  const rDe = regDe(f.reg);
  // Même règle pour les trois fentes qui peuvent manquer : un gabarit qui demande ce que la fiche
  // n'a pas est ÉCARTÉ, jamais rempli d'un à-peu-près. Pour {cp} cela ne concerne que les quatre
  // lignes qui ne sont pas des communes — les villes nouvelles, l'agglomération de Cergy-Pontoise
  // et le lieu-dit de Saône-et-Loire. Chaque vue garde au moins un gabarit sans {cp}, et le
  // garde-fou le vérifie plutôt que de l'espérer.
  const utilisable = (t: string) =>
    (dIn !== undefined || !t.includes("{depIn}")) &&
    (rDe !== undefined || !t.includes("{regDe}")) &&
    (f.cp !== undefined || !t.includes("{cp}")) &&
    (HOULE[f.climat] !== undefined || !t.includes("{houle}"));

  const tous = (f.vent ? [...pool.base, ...(pool.vent ?? [])] : [...pool.base]).filter(utilisable);
  if (tous.length === 0) return null;
  // Haché sur le slug ET la vue : deux communes voisines ouvrent rarement pareil sur la même
  // vue, et la même commune ouvre forcément autrement d'une vue à l'autre — sinon un lecteur
  // qui passe du radar aux pollens relit la même phrase.
  return frInterpolate(
    tous[stableHash(graine) % tous.length],
    {
      city,
      dep: f.dep,
      num: f.num,
      depIn: dIn,
      regDe: rDe,
      cp: f.cp,
      climat: CLIMAT_NOM[f.climat],
      // Deux tables pour la même proposition, et l'alternance se prend sur le RANG DE LA VUE,
      // pas sur un haché. La même commune paraît sur dix-neuf vues : avec un haché, Strasbourg
      // tirait encore quatre fois la même proposition de cent cinquante caractères sur cinq
      // (mesuré le 05.10.2026, après un premier essai où c'était six fois sur six). Au rang,
      // deux vues voisines sont forcément sur deux tables différentes, et la commune décide
      // seulement laquelle des deux vient en premier.
      mecanique: ((FR_CITY_VIEWS.indexOf(view) + stableHash(f.cadre)) % 2 === 0
        ? CLIMAT_MECANIQUE
        : CLIMAT_MECANIQUE_2)[f.climat],
      cadre: f.cadre,
      houle: HOULE[f.climat],
      vent: f.vent,
    },
    false,
  );
}

/**
 * Le titre de la page /weather d'une commune française, en français — ou undefined partout
 * ailleurs. Même porte et même raison que `deCityTitle`.
 *
 * LE TITRE COMMUN ÉTAIT « Météo {c} — Aujourd'hui, par heure et sur 16 jours », et les trois
 * quarts de sa queue ne sont pas des requêtes françaises. Mesuré sur Google Trends France,
 * moyenne sur douze mois glissants : « météo demain » 56, « météo 15 jours » 3, « météo 10
 * jours » 2, « météo heure par heure » 1, « météo 14 jours » 0.
 *
 *   • « demain » valait dix-huit fois tous les horizons longs réunis et ne figurait pas dans
 *     le titre. C'est le mot qui manquait.
 *   • « 16 jours » n'est pas une formule française. C'est l'habitude allemande (« 16-Tage »),
 *     reprise telle quelle ; les six concurrents en tête de SERP écrivent tous « 15 jours ».
 *   • « par heure » valait 1. La place qu'il occupait coûtait le mot le plus demandé.
 *
 * La coupure tombe donc APRÈS « demain » : clampTitle coupe au dernier séparateur qui tient
 * encore, et un nom de commune long doit perdre l'horizon plutôt que « demain ».
 *
 * POURQUOI PAS DANS LA VORLAGE COMMUNE : elle sert aussi /fr/weather/italy/rome. La changer
 * serait changer des pages françaises de villes ÉTRANGÈRES, hors de ce que ce passage touche.
 *
 * ── MESURÉ LE 08.10.2026, ET LA QUEUE NE PARTAIT JAMAIS ───────────────────────────────────
 * La rédaction précédente était « Météo {city} aujourd'hui et demain — Prévisions à 15 jours ».
 * Elle fait 55 unités pour « Apt », le plus court nom de commune de la table, contre 49 de
 * budget : clampTitle coupait la queue de TOUTES les communes sans exception. Compté sur les
 * 593 fiches, après coupure : « demain » 593 fois, « 15 jours » ZÉRO fois. La formule était
 * écrite, elle n'a jamais été servie. Le garde-fou ne l'avait pas vu parce qu'il lisait le
 * GABARIT et non le titre coupé — c'est corrigé dans fr-city-copy.test.ts.
 *
 * ── CE QUE LA QUEUE MORTE A LAISSÉ LIBRE : LE CODE POSTAL ─────────────────────────────────
 * Mesuré le 08.10.2026 sur google.fr, requêtes « météo verdun », « météo pontarlier »,
 * « météo saint-lô » : les SIX concurrents en tête portent le code postal dans leur titre —
 * « METEO Verdun (55100) », « Meteo Verdun (55100) - Meuse », « Météo Verdun (55100) -
 * Prévisions météo à 15 jours ». Et pour « météo verdun » Google mélange dans la même page
 * Verdun (55), Verdun-sur-Garonne (82600) et Verdun-sur-Meuse : à cette taille de commune,
 * l'HOMONYME est le vrai problème de classement, et le code postal est ce qui le tranche.
 * Les communes homonymes sont justement celles au nom COURT — Verdun, Saint-Louis, Clermont,
 * Croix, Vire, Die, Apt — donc celles qui ont la place de le porter.
 *
 * « aujourd'hui » a cédé cette place, et la décision a d'abord été prise SANS Google Trends :
 * le panneau ne finissait pas de charger, donc elle tenait à ce que les pages affichent —
 * dans les « recherches associées » des trois communes mesurées, « demain » sort 3 fois sur 3
 * et l'échelle d'horizons (10, 14, 15, 20, 25 jours) 3 fois sur 3, tandis qu'« aujourd'hui »
 * ne sort qu'une fois sur 3.
 *
 * LA MESURE EST ARRIVÉE DEPUIS (08.10.2026, Trends France, douze mois, une seule comparaison),
 * et elle dit la même chose en plus net :
 *
 *     météo demain 56,6 · météo 15 jours 3,0 · météo aujourd'hui 2,1 ·
 *     météo heure par heure 1,1 · météo 7 jours 0,0
 *
 * « aujourd'hui » vaut donc MOINS que l'horizon long, et vingt-sept fois moins que « demain » :
 * l'inférence par les recherches associées était juste, et ce qui avait cédé la place était
 * bien le plus faible des trois. Un titre de page météo le dit déjà par ce qu'il est.
 *
 * COMMENT LIRE TRENDS QUAND LE PANNEAU NE CHARGE PAS, parce que la panne est reproductible et
 * coûte une demi-heure à chaque fois : la page /trends/explore est lourde et son widget reste
 * vide (429 silencieux sur l'XHR), et le renderer finit par ne plus répondre du tout. Ce qui
 * marche, depuis N'IMPORTE QUELLE page du MÊME domaine — /robots.txt convient et pèse trois
 * lignes : appeler /trends/api/explore pour obtenir le token du widget TIMESERIES, puis
 * /trends/api/widgetdata/multiline avec ce token. Les deux réponses commencent par le
 * préfixe anti-JSONP )]}' qu'il faut retirer. Le second appel dépasse souvent 45 secondes :
 * il faut le lancer SANS l'attendre, poser le résultat sur window, et le relire ensuite —
 * sinon c'est l'outil qui expire et non la requête. Et les valeurs ne sont comparables
 * qu'À L'INTÉRIEUR d'une même comparaison : « vigilance météo » sort à 8,4 contre quatre
 * termes faibles et à 0,9 contre ceux-ci. Deux chiffres de deux séries ne se comparent pas.
 *
 * ATTENTION À L'ANALOGIE ITALIENNE, qui dit le contraire et ne s'applique pas :
 * [[titeldeckel-wirft-die-schwaechste-formel]] a mesuré pour l'italien « meteo oggi » 13,9
 * contre « meteo 15 giorni » 2,5, et en a conclu — à juste titre pour l'italien — que le
 * clamp jette la bonne formule en gardant « oggi e domani ». En français le rapport est
 * INVERSÉ : 2 contre 3. Une langue voisine n'est pas une mesure.
 *
 * LA VIRGULE N'EST PAS UNE COQUETTERIE : c'est le séparateur que clampTitle peut manger.
 * Mesuré sur les 593 fiches — « (cp) — demain, 15 jours » garde l'horizon sur 511 communes,
 * « (cp) — demain et 15 jours » sur 466. Deux rédactions qui semblaient tout garder,
 * « (cp) aujourd'hui et demain, 15 jours » et « aujourd'hui et demain (cp) », sont des
 * mirages : sans tiret cadratin clampTitle ne trouve aucun point de coupe, rend le titre
 * INTACT à 66 unités (c'est la panne décrite dans title-clamp.ts:159) et c'est Google qui
 * coupe ensuite, au même endroit mais sans choisir.
 *
 * LE CLAMP EST ICI, comme dans frViewTitle, et `keep` reçoit le nom de la commune : la route
 * appelle clampTitle SANS keep, et c'est exactement le cas où la recherche de séparateur peut
 * échouer et rendre un titre non coupé.
 */
const CITY_TITRE: Titre = {
  avecCp: "Météo {city} ({cp}) — demain, 15 jours",
  // Sans fiche, pas de code postal — et la place qu'il occupait revient à l'horizon horaire,
  // qui sort 2 fois sur 3 en recherche associée (« Météo Pontarlier heure par heure »).
  sansCp: "Météo {city} — demain, 15 jours, heure par heure",
};

/** Pour le garde-fou : les gabarits bruts du titre de la page principale. */
export const FR_CITY_TITRE: Readonly<Titre> = CITY_TITRE;

/**
 * La phrase de situation d'un ARRONDISSEMENT ou d'un QUARTIER français — ou undefined.
 *
 * Les 53 pages concernées n'ont pas de fiche dans fr-city-facts et n'en auront pas : ce ne sont
 * pas des communes, elles n'ont ni département ni code postal propre, et le `cadre` d'une fiche
 * y serait une invention. Elles sont pourtant indexables (mesuré en production le 09.10.2026 :
 * 200, sans noindex) et portaient donc, en français, la seule phrase de géométrie solaire.
 *
 * Tout ce que cette phrase dit est une POSITION, calculée et non écrite — voir
 * fr-city-districts.ts pour les deux sources et pour la raison du silence sur le reste.
 *
 * DEUX FORMES, parce qu'une seule serait du mauvais français. Un arrondissement se désigne par
 * son rang et non par le nom que le magasin de lieux lui donne : celui-ci écrit « Paris 13
 * Gobelins », et « Paris 13 Gobelins se trouve à 4 km de Paris » ne se dit pas. Un quartier, lui,
 * porte son nom — « Picpus se trouve à environ 4 km au sud-est de Paris ».
 *
 * SOUS DEUX KILOMÈTRES la direction est du bruit : les 1er, 3e, 4e, 5e et 6e arrondissements NE
 * SONT PAS « au nord » de leur ville, ils en sont le centre. Le seuil ne vaut que pour les
 * arrondissements, et c'est mesuré plutôt que supposé : le seul quartier sous deux kilomètres
 * est Juan-les-Pins (1,6 km du centre communal d'Antibes), et il n'est justement PAS le cœur
 * d'Antibes mais son front de mer. Lui appliquer la formule du centre aurait été faux.
 */
export function frQuartierPhrase(lang: string, place: FrVilleRef): string | undefined {
  if (!estPageFrFr(lang, place.countryCode)) return undefined;
  if (place.shadowed) return undefined;
  const s = frSituation(place.slug);
  if (!s) return undefined;
  const ville = localizedCity(s.ville, "fr", "FR");
  const km = Math.round(s.km);
  if (s.arrondissement !== undefined) {
    const rang = s.arrondissement === 1 ? "1er" : `${s.arrondissement}e`;
    return s.km < 2
      ? `Le ${rang} arrondissement de ${ville} occupe le cœur de la ville.`
      : `Le ${rang} arrondissement de ${ville} s'étend à environ ${km} km ${s.direction} du centre.`;
  }
  // « de {city} » passe par frInterpolate pour que Juan-les-Pins sorte « d'Antibes ».
  const nom = localizedCity(place.name, "fr", place.countryCode);
  return frInterpolate(`${nom} se trouve à environ ${km} km ${s.direction} de {city}.`, { city: ville }, false);
}

/**
 * LE NOM À INSÉRER : l'étiquette, ou l'étiquette suivie de son territoire quand — et SEULEMENT
 * quand — un homonyme d'un autre territoire français livrerait le MÊME titre, caractère pour
 * caractère.
 *
 * La condition est la DÉFINITION de la collision, évaluée en code plutôt que recopiée en liste,
 * et c'est ce qui rend l'ajout minimal : il ne peut ni manquer une page ni en toucher une qui
 * n'en a pas besoin. Mesuré le 09.10.2026 sur les 631 clés × les neuf titres de la couche
 * (frCityTitle + huit vues), 5 129 titres rendus — dix-huit collisions, toutes sur les trois
 * noms de FR_HOMONYMES, et la condition en qualifie exactement dix-huit.
 *
 * CE QUI SE DISTINGUE DÉJÀ TOUT SEUL reste donc intact, et c'est le résultat qui a décidé de la
 * forme de ce correctif :
 *
 *   • `frCityTitle` et `farming` portent le CODE POSTAL, et deux communes homonymes n'ont
 *     jamais le même — « Météo agricole Saint-Denis (97400) » contre « (93200) ». Zéro
 *     collision sur ces deux-là avant comme après. Leur ajouter le territoire aurait écrit
 *     « Météo agricole Saint-Denis (La Réunion) (97400) » : deux parenthèses pour rien.
 *   • `surf` a sa propre porte (`eau: "mer"`) et ne sort pas pour les trois homonymes de
 *     métropole, qui sont tous à l'intérieur des terres. Pas de deuxième titre, pas de
 *     collision, pas de qualificatif.
 *
 * Restent les six vues sans jeton distinctif — air, heat, fire, nowcast, flood, pollen — soit
 * 6 × 3 = 18 titres, tous du côté réunionnais. Ce que cela coûte est mesuré : la queue survit
 * sur 3 de ces 6 au lieu de 6, parce que la tête s'allonge de treize unités et que clampTitle
 * abandonne la queue d'abord. C'est exactement l'ordre voulu — le jeton qui distingue est dans
 * la TÊTE, donc il ne peut pas être coupé.
 *
 * L'ÉTIQUETTE DU JUMEAU EST SUPPOSÉE ÉGALE À LA NÔTRE, et c'est vrai par construction de
 * FR_HOMONYMES : les deux clés ne partagent ce test que parce qu'elles partagent le slug, et la
 * mesure du 09.10.2026 montre que les étiquettes homonymes SONT les slugs homonymes. Si un jour
 * elles divergeaient, la seule conséquence serait un qualificatif de trop sur une page qui n'en
 * a pas besoin — jamais un titre partagé, puisque le garde-fou compte les collisions rendues.
 */
function nomDesambigue(
  label: string,
  place: FrVilleRef,
  brut: (nom: string, f: FrVilleFaits | undefined) => string | undefined,
): string {
  // La métropole garde le nom nu — 597 des 631 lignes sortent ici, avant toute recherche.
  const terr = frTerritoire(place);
  if (!terr) return label;
  const mien = brut(label, frVilleFaits(place));
  if (!mien) return label;
  for (const jumeau of frHomonymes(place)) {
    if (brut(label, jumeau) === mien) return `${label} (${terr})`;
  }
  return label;
}

/** Le titre de la page principale AVANT la coupe, pour une fiche donnée — la fonction que
 *  `nomDesambigue` rejoue avec la fiche du jumeau pour savoir s'il y a collision. */
function cityBrut(nom: string, f: FrVilleFaits | undefined): string {
  const cp = f?.cp;
  return frInterpolate(cp ? CITY_TITRE.avecCp! : CITY_TITRE.sansCp, { city: nom, cp }, false);
}

export function frCityTitle(label: string, lang: string, place: FrVilleRef): string | undefined {
  if (!estPageFrFr(lang, place.countryCode)) return undefined;
  // Le code postal distingue déjà les homonymes ici (mesuré : 631 titres, 631 distincts), donc
  // cet appel ne change aucun titre d'aujourd'hui. Il est là pour que la promesse soit
  // STRUCTURELLE : le jour où une commune homonyme arrive sans code postal — quatre lignes de
  // la table n'en ont pas —, les deux pages porteraient le même <title> en silence.
  const label2 = nomDesambigue(label, place, cityBrut);
  const titre = cityBrut(label2, frVilleFaits(place));
  // `frKeep` ET PAS `label2` nu, pour la raison écrite au long sous frViewTitle. Ici c'est MESURÉ
  // comme un non-événement — les deux gabarits ouvrent sur « Météo {city} », aucune préposition
  // devant la fente, donc sur les 631 lignes de la table l'étiquette est dans la chaîne 631 fois
  // et `frKeep` la rend telle quelle. Ce qui change, c'est qu'une rédaction future qui écrirait
  // « Météo à {city} » ne jetterait pas le `keep` en silence.
  return clampTitle(titre, undefined, frKeep(titre, label2));
}

/**
 * Les deux questions que le « Autres questions » de Google pose lui-même pour les communes
 * françaises, répondues — et une liste vide partout ailleurs.
 *
 * MESURÉ LE 05.10.2026, pas supposé. Sur « quel climat à lyon », Google affiche « Quel est le
 * climat normal de saison à Lyon ? » et « Est-ce que Lyon est une ville humide ? », et son
 * premier résultat organique est la page Wikipédia qui répond « climat de type semi-continental
 * à influences méditerranéennes » — exactement la typologie que porte fr-city-facts. Sur
 * « quel vent souffle à marseille », le bloc entier est consacré au vent nommé : « Quel vent
 * souffle actuellement à Marseille ? », « Quel est le vent provençal ? », « Quels sont les
 * différents vents qui soufflent en Provence ? ». La FAQ générée de la page, elle, ne répond
 * qu'à des questions VIVANTES — le temps qu'il fait, s'il pleuvra aujourd'hui — donc la question
 * que Google pose réellement n'avait aucune réponse sur la page.
 *
 * TROIS LÀ OÙ IL Y A DE L'EAU. Mesuré le 06.10.2026 : sur quatre villes d'eau testées, le
 * bloc « Autres questions » place la température de l'eau en PREMIÈRE ou DEUXIÈME position,
 * au-dessus de toute question de prévision — Biarritz, Thonon-les-Bains et Sète en premier,
 * Saint-Malo en deuxième, Annecy pour son lac. Les villes sans eau n'ont rien de comparable.
 * La réponse ne cite AUCUN chiffre : elle explique le décalage d'un à deux mois sur l'air,
 * qui est la chose que le chiffre du jour ne dit pas et qui ne change pas d'un passage de
 * robot à l'autre. Le champ `eau` de fr-city-facts dit où la question a lieu d'être.
 *
 * DEUX, ET PAS TROIS. « Quelle est la meilleure période pour aller à … ? » sort aussi en
 * « Autres questions » (mesuré sur Annecy), et elle est refusée ici pour la raison qui a fait
 * refuser les mêmes côté américain : elle ne se DÉDUIT pas de cette table. Le bon mois est la
 * saison sèche à Saint-Pierre et l'arrière-saison à Annecy ; une règle mécanique serait fausse
 * sous les tropiques. Y répondre demande une ligne écrite par commune, c'est-à-dire une passe de
 * contenu et non un branchement. La deviner se lirait exactement comme la savoir.
 *
 * LA RÉPONSE SUR LE VENT PORTE LE `cadre`, et pour la raison mesurée le 05.10.2026 : sans lui,
 * quatorze communes rendaient une réponse mot pour mot identique — Aix et Arles celle de
 * Marseille, Hyères et Saint-Tropez celle de Toulon, Béziers celle de Montpellier, Biarritz
 * celle de Bayonne, Quimper celle de Brest. Un vent nommé est régional par définition, donc il
 * ne distingue JAMAIS deux communes à lui seul. Même cause que les 841 paragraphes identiques
 * de la première sonde, et même remède.
 *
 * LA CLAUSE FINALE DÉPEND DU CLIMAT, et c'est une correction de fait, pas de style : « les
 * perturbations arrivent avec la circulation d'ouest » est juste aux latitudes moyennes et FAUX
 * sous les tropiques, où les neuf communes des DROM sont dans la ceinture des alizes. La
 * première sonde l'a écrit sur Saint-Pierre et sur Cayenne.
 *
 * La question du vent ne paraît que là où la fiche porte un vent nommé — pas de vent, pas de
 * question. Et {vent} ne touche jamais un verbe : « les alizés » est un pluriel, « la bise » un
 * singulier, et aucune phrase ne peut accorder les deux.
 */
export function frCityFaq(
  lang: string,
  place: FrVilleRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!estPageFrFr(lang, place.countryCode)) return [];
  const f = frVilleFaits(place);
  if (!f) return [];
  const dIn = depIn(f.dep);
  if (!dIn) return [];
  const nom = cityLoc ?? localizedCity(place.name, "fr", place.countryCode);
  const climat = CLIMAT_NOM[f.climat];
  const mecanique = CLIMAT_MECANIQUE[f.climat];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Quel type de climat y a-t-il à ${nom} ?`,
      a: f.collectivite
        ? `Un ${climat}, au sens de la typologie de Météo-France. C'est le régime où ${mecanique}. ${nom} se trouve ${dIn}, en ${f.collectivite}, ${f.cadre}, et il n'y a ici pas de département : les vigilances y sont publiées par Météo-France ${f.collectivite} à l'échelle du territoire, et c'est à cette échelle-là qu'il faut lire une alerte.`
        : `Un ${climat}, au sens de la typologie de Météo-France. C'est le régime où ${mecanique}. ${nom} se trouve ${dIn} (${f.num}), ${f.cadre}, et c'est à cette échelle départementale que sont publiées les vigilances et que se calculent les normales de saison auxquelles comparer une journée.`,
    },
  ];
  if (f.vent) {
    faq.push({
      q: `Quel vent souffle à ${nom} ?`,
      a: `Le vent régional porte ici un nom — ${f.vent} — et sa présence change une journée plus sûrement que deux degrés de plus ou de moins : il assèche l'air, dégage le ciel et fait tomber le ressenti. ${nom} se tient ${f.cadre}, ${dIn} ; ${f.climat === "tropical" ? "quand il faiblit, l'air devient lourd et les averses de relief prennent le relais." : "les autres jours, les perturbations arrivent avec la circulation d'ouest des latitudes moyennes."}`,
    });
  }
  if (f.eau) {
    const mer = f.eau === "mer";
    faq.push({
      q: `Quelle est la température de l'eau${mer ? " de mer" : " du lac"} à ${nom} ?`,
      a: mer
        ? f.climat === "tropical"
          // SOUS LES TROPIQUES, LA RÉPONSE MÉTROPOLITAINE EST FAUSSE, et elle l'était en ligne
          // sur huit fiches. Elle nommait SEPTEMBRE (« quand les journées raccourcissent déjà »)
          // et JUIN, deux mois qui ne disent pas la même chose des deux côtés de l'équateur :
          // La Réunion est à 21 degrés SUD et Mayotte à 13 sud, donc leur septembre est un
          // printemps aux jours qui S'ALLONGENT — l'exact contraire de la phrase. Et nommer
          // l'autre hémisphère ne réglerait rien : la Guadeloupe (16 N), la Martinique (14 N) et
          // la Guyane (5 N) sont au NORD. Les fiches tropicales ne partagent aucun calendrier.
          //
          // Ce qui est vrai des deux côtés s'écrit donc SANS AUCUN MOIS, et c'est aussi ce qui
          // répond le mieux à la question : sous les tropiques l'écart annuel se compte en
          // quelques degrés et non en quinze, de sorte que la date pèse moins que le vent du
          // jour. Même motif que la clause sur la circulation d'ouest dans la réponse sur le
          // vent, trouvée le 05.10.2026 — une phrase juste aux latitudes moyennes, fausse ici.
          ? `Sous les tropiques la question ne se pose pas comme en métropole : l'eau reste baignable toute l'année et l'écart entre le mois le plus frais et le mois le plus chaud se compte en quelques degrés, pas en quinze. Elle suit l'air avec un à deux mois de retard, donc son maximum tombe après le cœur de la saison chaude et son minimum après celui de la saison fraîche. À ${nom}, ${f.cadre}, ce qui la change d'un jour à l'autre est moins le calendrier que le vent : des alizés soutenus font remonter l'eau profonde le long d'une côte exposée et lui prennent quelques degrés, là où une eau abritée du vent reste plus chaude que le large.`
          : `L'eau de mer suit l'air avec un à deux mois de retard : elle est au plus froid à la fin de l'hiver, bien après les nuits les plus froides, et au plus chaud à la fin de l'été, longtemps après le solstice. C'est ce décalage qui fait qu'à ${nom}, ${f.cadre}, la baignade reste praticable en septembre quand les journées raccourcissent déjà, et qu'un mois de juin ensoleillé peut laisser l'eau fraîche. Un vent de terre soutenu la refroidit en outre de quelques degrés en une journée, en faisant remonter l'eau profonde le long du rivage.`
        : `Un lac se réchauffe plus vite que la mer et garde malgré tout son retard sur l'air : il atteint son maximum à la fin de l'été, quand les jours ont commencé à raccourcir, et sa profondeur décide de la vitesse à laquelle il remonte au printemps. À ${nom}, ${f.cadre}, c'est pourquoi une belle journée de juin ne garantit pas une eau tiède, et pourquoi l'eau reste douce longtemps après les premières fraîcheurs de l'automne.`,
    });
  }
  // ── « EST-CE QUE {ville} EST UNE VILLE HUMIDE ? » ET « Y A-T-IL BEAUCOUP DE SOLEIL ? » ──
  //
  // Les deux sortent en « Autres questions », mesurées le 09.10.2026 : sur « climat de
  // bordeaux » et « climat de montpellier » pour la première, sur « climat de montpellier »
  // (« Montpellier est-elle la ville la plus ensoleillée de France ? ») pour la seconde.
  //
  // CE QUE LA PREMIÈRE APPORTE est une distinction, pas un chiffre : « humide » recouvre la
  // FRÉQUENCE des pluies et leur CUMUL, et les deux ne se suivent pas. Brest mène la première
  // sans mener le second ; un épisode d'automne apporte à Montpellier en un jour ce que Brest
  // reçoit en un mois. C'est précisément ce que le chiffre du jour ne dit pas, et le type de
  // climat tranche laquelle des deux grandeurs on regarde.
  //
  // CE QUE LA SECONDE NE FAIT PAS est classer. La question appelle un palmarès et cette table
  // ne porte pas d'heures d'ensoleillement ; la réponse donne le mécanisme et se tait sur le
  // rang. Inventer un classement se lirait exactement comme le savoir.
  faq.push({
    q: `Est-ce que ${nom} est une ville humide ?`,
    a: `Cela dépend de ce qu'on appelle humide, et les deux mesures ne vont pas ensemble : une ville peut compter beaucoup de JOURS de pluie et recevoir peu de MILLIMÈTRES, ou l'inverse. Sous le ${climat} qui règne à ${nom}, ${f.cadre}, ${HUMIDITE[f.climat]}. C'est pour cela qu'un classement des villes « les plus pluvieuses » change du tout au tout selon qu'il compte les jours ou les hauteurs d'eau.`,
  });
  faq.push({
    q: `Y a-t-il beaucoup de soleil à ${nom} ?`,
    a: `Le ${climat} décide moins du total d'heures que de la FAÇON dont le soleil se répartit : ${SOLEIL[f.climat]}. À ${nom}, ${f.cadre}, c'est donc la saison et le régime de ciel qui comptent, plus qu'une moyenne annuelle — et le mois à venir se lit mieux sur les normales de saison que sur un palmarès national.`,
  });

  return faq;
}

/** Les deux vues qui appartiennent aux lieux CURATÉS et non aux communes. Une commune ne les
 *  voit jamais : /beach-weather et /ski-weather ne sont pas des pages de commune, et un
 *  paragraphe sur l'enneigement de Troyes n'aurait aucun sens. */
export const FR_SPOT_VIEWS: ReadonlySet<FrCityView> = new Set(["ski", "beach"]);

/**
 * Le paragraphe français d'une plage ou d'une station de ski française, ou undefined.
 *
 * MÊME PORTE que frCityCopy — langue ET pays — mais un autre bestand : ces pages tirent de
 * lib/travel-data et s'adressent par curatedSlug. Mesuré en production le 08.10.2026, elles
 * sont indexables (200, sans noindex) et ne portaient AUCUN texte de pays : ni français, ni
 * allemand, ni américain. Leur seul paragraphe de tête était la phrase de géométrie solaire,
 * celle-là même contre laquelle toute cette couche a été écrite.
 */
export function frSpotCopy(
  view: "ski" | "beach",
  lang: string,
  spot: { name: string; countryCode?: string },
): string | undefined {
  if (!estPageFrFr(lang, spot.countryCode)) return undefined;
  const f = frSpotFaits(spot);
  if (!f) return undefined;
  return frGabarit(view, localizedCity(spot.name, "fr", spot.countryCode), f, `${spot.name}|${view}`) ?? undefined;
}

/** Les vues dont le titre français a un défaut MESURÉ — et seulement celles-là. Les titres
 *  qui restent communs ont été relus contre la SERP et tiennent : « Indice UV à {city} »
 *  (le bloc « Autres questions » de « indice uv nice » demande bien « Quel est l'indice UV
 *  aujourd'hui à Nice ? »), « Radar de pluie {city} » (dix titres sur dix disent « radar de
 *  pluie »), « Climat de {city} — moyennes mensuelles, records et tendances » (« Climat,
 *  températures et météo à Bordeaux » en tête, « Température moyenne Bordeaux par mois » en
 *  associée). On ne touche que ce qui est faux, et on dit POURQUOI c'est faux. */
//
// ── NEUF VUES SONT RETIRÉES, ET IL FAUT LE SAVOIR AVANT D'OPTIMISER ──────────────────────
// lib/seo/retired-views.ts met hors index ET hors sitemap : windenergy, soaring, confidence,
// air-history, mountain, outdoor, faq, history, longrange. Sept d'entre elles font partie des
// dix-neuf vues pour lesquelles ce module écrit un paragraphe — celui-ci s'affiche toujours
// pour qui ouvre la page, mais la page n'est plus proposée à la recherche. Un titre optimisé
// y serait du travail perdu, et c'est pour cela que la liste ci-dessous ne contient AUCUNE des
// sept — l'historique et les prévisions à long terme avaient pourtant un défaut mesuré, elles
// aussi. Les cinq vues qui y sont (air, heat, fire, farming, pollen) sont toutes indexables.
export type FrViewTitreVue =
  | "air" | "heat" | "fire" | "farming" | "pollen" | "surf" | "nowcast" | "flood";

/** Un titre de vue, et sa variante sans code postal là où le gabarit en demande un. Quatre
 *  communes de la table n'en ont pas (ce ne sont pas des communes), et une commune française
 *  sans fiche du tout n'en a pas non plus — dans les deux cas c'est `sansCp` qui sort. */
interface Titre {
  sansCp: string;
  avecCp?: string;
}

// ── LA LONGUEUR N'EST PAS UNE QUESTION DE GOÛT ICI ────────────────────────────────────────
// Le budget est de QUARANTE-NEUF unités (TITLE_BODY_BUDGET), parce que Next ajoute
// « — Weathervio » derrière. Les noms de communes françaises sont longs : médiane 9 caractères,
// neuvième décile 18, maximum 25 (Sainte-Geneviève-des-Bois). Les six gabarits ci-dessous ont
// donc été MESURÉS sur les 418 lignes de la table, et deux chiffres les gouvernent :
//
//   • la TÊTE — tout ce qui précède le tiret — tient pour la commune la plus longue, de 35 à 48
//     unités selon la vue. C'est la garantie dure : clampTitle coupe au tiret, donc aucune page
//     ne perd jamais le nom de la commune ni le mot-clé de tête.
//   • la queue survit entière sur 73 à 85 % des communes selon la vue. Elle est donc un bonus
//     mesuré, pas une promesse — et c'est pourquoi le mot le plus demandé est TOUJOURS dans la
//     tête, jamais dans la queue.
//
// La première rédaction mettait trois mots-clés en queue (« pollution, indice ATMO et
// particules fines ») : mesurée, elle ne les gardait que sur 54 communes sur 418.
const VUE_TITRES: Record<FrViewTitreVue, Titre> = {
  // « AQI » N'EST PAS UN MOT FRANÇAIS POUR CELA. Mesuré le 06.10.2026 sur « qualité de l'air
  // lyon » : le premier résultat est Atmo Auvergne-Rhône-Alpes, titré « Indice ATMO - Lyon ».
  // La France lit sa qualité de l'air sur l'indice ATMO. Le titre commun disait « AQI, PM2.5 et
  // pollens » — « pollens » est tombé parce que la vue /pollen a sa propre page et son propre
  // titre, et que les garder ici faisait concourir deux pages du site sur la même requête.
  //
  // RACCOURCI LE 08.10.2026, et pas par goût : la rédaction du 06.10. — « Qualité de l'air à
  // {city} — pollution, indice ATMO et particules fines » — faisait 68 unités pour Lyon contre
  // 49 de budget, et comme cette voie ne passait par AUCUN clamp (voir frViewTitle plus bas),
  // elle partait telle quelle. « indice ATMO » survit maintenant sur 85 % des communes au lieu
  // d'être systématiquement derrière la coupure de Google.
  air: { sansCp: "Qualité de l'air à {city} — indice ATMO" },

  // « STRESS THERMIQUE » VAUT ZÉRO. Mesuré le 08.10.2026 sur Google Trends France, moyenne sur
  // douze mois glissants, les cinq termes dans une seule comparaison :
  //     canicule 7,3 · risque incendie 0,0 · météo des feux 0,0 · feux de forêt 0,0 ·
  //     stress thermique 0,0
  // Le zéro n'est pas « peu » : c'est l'arrondi d'une demande cent fois plus faible que celle de
  // « canicule », et c'était le mot de tête du titre commun — « Stress thermique à {city} —
  // température ressentie et prévision du thermomètre mouillé ». « Thermomètre mouillé » est la
  // traduction mot à mot de wet-bulb ; personne ne la tape.
  //
  // Ce que la SERP ajoute, mesuré le même jour sur « canicule toulouse » : le mot qui accompagne
  // la canicule est VIGILANCE, et elle est départementale — « Toulouse et la Haute-Garonne sont
  // placées en vigilance… » ; les recherches associées donnent « Vigilance canicule Toulouse »,
  // « Alerte rouge canicule Toulouse », « Canicule Toulouse jusqu'à quand ».
  heat: { sansCp: "Canicule à {city} — vigilance et alerte" },

  // « MÉTÉO DES FEUX » EST UN CALQUE. Mesuré le 08.10.2026 sur « risque incendie marseille » :
  // les dix premiers titres disent « risque incendie » et « feux de forêt », aucun ne dit
  // « météo des feux ». Et comme pour la canicule, l'échelle de publication est le DÉPARTEMENT —
  // « Carte du risque incendie des Bouches-du-Rhône », « Risque incendie dans les
  // Bouches-du-Rhône (13) », et les associées ajoutent « Risque incendie Var », « Risque
  // incendie Vaucluse », « Accès massifs 13 aujourd'hui ».
  fire: { sansCp: "Risque d'incendie à {city} — feux de forêt" },

  // LA SEULE VUE OÙ LE CODE POSTAL EST MESURÉ DANS LE TITRE, et il l'est sans appel : sur
  // « météo agricole reims », le 08.10.2026, DIX résultats sur dix écrivent « (51100) ». Les
  // recherches associées sont toutes des HORIZONS — « Météo agricole Reims 10 jours », « 15
  // jours », « 5 jours », « heure par heure » — et pas une n'est une grandeur agronomique. Le
  // titre commun promettait « température du sol, humidité et bilan hydrique » : trois grandeurs
  // justes, que la page calcule, et que personne ne cherche sous ce nom.
  //
  // Ailleurs le code postal reste HORS du titre, et c'est délibéré : sur « canicule toulouse »
  // et « risque incendie marseille » les concurrents écrivent le DÉPARTEMENT, pas le code. On
  // met le jeton là où il a été mesuré, pas partout où il tiendrait.
  //
  // La forme télégraphique « Météo agricole Reims (51100) » est aussi celle des concurrents,
  // et c'est déjà celle du titre principal français (« Météo {label} aujourd'hui et demain »).
  farming: {
    avecCp: "Météo agricole {city} ({cp}) — 15 jours",
    sansCp: "Météo agricole à {city} — prévisions 15 jours",
  },

  // LE MOT QUI MANQUAIT EST « ALLERGIE ». Le titre commun — « {city} — pollens, graminées,
  // bouleau et ambroisie » — nomme les bons taxons, et la relecture du 06.10.2026 l'avait jugé
  // juste pour cette raison. La mesure du 08.10. sur « pollen lyon » ajoute l'autre moitié, qui
  // est l'INTENTION : le bloc « Autres questions » demande « Quel pollen en ce moment à Lyon ? »
  // et « Quel est le pire mois pour les allergies ? », les titres en tête sont « Allergies aux
  // pollens : bulletin d'analyse détaillé », « Carte des risques d'allergies au pollen en
  // France » et « Le bulletin allergo-pollinique », et les associées ouvrent sur « Pollen Lyon
  // en ce moment ». Le taxon dit DE QUOI il s'agit, « allergie » dit POURQUOI on cherche.
  //
  // De trois taxons il n'en reste qu'un, et c'est l'ambroisie plutôt que le bouleau ou les
  // graminées : c'est la seule dont la présence est réglementée en France (arrêtés préfectoraux,
  // déclaration obligatoire), donc la seule qu'on cherche par son nom hors saison. Les trois
  // sont nommés dans le corps de la page, qui n'a pas de budget de 49 unités.
  // LE MOT DE TÊTE FRANÇAIS DU SURF EST UN ANGLICISME, et le mesurer évitait de le deviner :
  // sur « surf biarritz prévisions » et « hauteur des vagues hossegor » (09.10.2026), presque
  // tous les titres de la première page portent « SURF REPORT » — Surf-Report.com, Magicseaweed,
  // Windguru, Surfline — souvent précédé de « météo surf ». Le titre commun disait « Conditions
  // de surf à {city} — vagues en direct, houle et état de la mer sur la côte » : 78 unités pour
  // un budget de 49, donc la SERP n'en gardait que « Conditions de surf à {city} », et
  // « conditions de surf » n'est la formule de personne.
  //
  // La queue garde « houle », qui est le mot technique que les deux SERP emploient
  // (« Surf report Hossegor : vent, houle »), et « vagues », qui est celui des questions.
  // LE RADAR AVAIT DÉJÀ LE BON MOT DE TÊTE, et la mesure le confirme plutôt que de le
  // contredire : sur « radar de pluie lille » (08.10.2026), dix titres sur dix disent « radar
  // de pluie ». Ce que les recherches associées ajoutent est « Radar pluie EN DIRECT » et
  // « Radar pluie dans les prochaines heures ». « en direct » entre donc dans la TÊTE, où il
  // survit sur toutes les communes, et l'horizon reste en queue, où il survivait déjà.
  //
  // CE QUI A ÉTÉ ÉCARTÉ, et c'est un résultat : « pluie dans l'heure ». C'est le nom du produit
  // de Météo-France, pas une requête. Mesuré le 09.10.2026 sur « pluie dans l'heure rennes »,
  // la SERP entière rend des pages de prévision ordinaires — « METEO Rennes (35000) », « Meteo
  // Heure par Heure Rennes » — et aucune recherche associée ne reprend la formule ; ce que les
  // gens écrivent est « heure par heure », qui appartient à la page horaire et non au radar.
  //
  // LA QUEUE EST COURTE PARCE QUE LA MESURE L'A VOULU. Cinq rédactions passées au clamp sur
  // les 626 clés : « — les 2 prochaines heures » livre l'horizon sur 0 % des pages (la tête
  // avec « en direct » remplit déjà le budget), « — prochaines heures » sur 5 %, « — 2 heures »
  // sur 75 %. Le titre commun, lui, en livrait 48 %. Deux mots de moins, et les deux jetons
  // passent : « en direct » partout, l'horizon sur trois pages sur quatre.
  nowcast: { sansCp: "Radar de pluie {city} en direct — 2 heures" },

  // « PERSPECTIVES » N'EST PAS UN MOT DE RECHERCHE, c'est la traduction d'« outlook ». Mesuré
  // au clamp sur les 626 clés, le titre commun « Risque d'inondation à {city} — Débit et
  // perspectives » ne livrait « perspectives » que sur 1 % des pages — la coupure tombe au
  // « et » — pendant que la queue occupait la place du mot que la recherche emploie vraiment.
  //
  // Ce mot est VIGILANCE CRUE. Mesuré le 08.10.2026 sur « crue orléans », le bloc « Autres
  // questions » demande « Quelle est la vigilance crue actuelle dans le Loiret ? » et « Quelle
  // est la situation actuelle des crues de la Loire à Orléans ? » — l'échelle est encore une
  // fois le DÉPARTEMENT. « débit » passe dans la description, où la place ne manque pas.
  //
  // CE QUE CETTE PAGE NE DOIT PAS CHASSER, et c'est le vrai résultat de la mesure : la requête
  // « risque inondation <ville> » n'est PAS une requête de prévision. Sur « risque inondation
  // nîmes » (09.10.2026) la première page est entièrement institutionnelle — Ville de Nîmes,
  // PPRI, Géorisques, « Population en zone inondable », PAPI — et les recherches associées sont
  // des crues HISTORIQUES (1988, 1998, 2002, 2003) et « zone inondable Nîmes carte ». Mettre
  // « zone inondable » dans ce titre ferait classer une prévision de débit sur une intention de
  // cartographie réglementaire, que la page ne sert pas. On ne le fait pas.
  flood: { sansCp: "Risque d'inondation à {city} — vigilance crue" },

  surf: { sansCp: "Surf report {city} — météo surf, houle et vagues" },
  pollen: { sansCp: "Pollens à {city} — allergie et ambroisie" },
};

/**
 * Le titre d'une vue secondaire pour une commune française, en français — ou undefined.
 *
 * MÊME PORTE que frCityTitle, et pour `air` elle n'est pas cosmétique mais nécessaire :
 * l'indice ATMO est un indice NATIONAL FRANÇAIS. Le porter dans le titre de la page française
 * de Milan ou de Genève serait une erreur de fait, pas une maladresse de style. Pour les quatre
 * autres vues elle est ce qu'elle est partout ailleurs dans ce module : on améliore les pages
 * françaises des communes françaises, et rien d'autre.
 *
 * LE CLAMP EST ICI, ET IL N'Y ÉTAIT PAS. Le commentaire précédent disait « l'appelant passe le
 * résultat tel quel à son clamp habituel » : c'était faux. `ps()` passe par maybeClampTitle,
 * cette voie-là — deViewTitle, frViewTitle, itViewTitle, nlViewTitle — ne passe par rien, et
 * le titre partait dans la page tel qu'il était écrit. La version portugaise l'avait mesuré le
 * 06.10.2026 et avait mis le clamp à l'intérieur ; la version française ne l'avait pas fait, et
 * son seul titre faisait 68 unités contre 49. `keep` reçoit le nom de la commune, pour que la
 * coupure ne puisse jamais rendre le même titre sur deux villes.
 *
 * Le nom est inséré par frInterpolate, comme le fait ps() pour le français, afin que « à {city} »
 * sorte « au Havre » et non « à Le Havre », et « de {city} » « d'Avignon » et non « de Avignon ».
 *
 * ── ET C'EST CETTE CONTRACTION QUI JETAIT LE `keep` (mesuré le 09.10.2026) ────────────────
 * `clampTitle` ne protège `keep` que s'il le TROUVE : `keepArg && s.includes(keepArg)`. Un
 * `keep` absent de la chaîne est JETÉ, et la coupure se fait alors sans aucune protection du
 * nom. Or quatre des six gabarits ci-dessus écrivent « à {city} », et `ownArticle` rend la
 * forme nue — « Le Mans » devient « au Mans », « Les Abymes » « aux Abymes » : l'étiquette que
 * l'appelant a passée n'est plus dans le titre. Compté sur les 626 lignes de la table, avec les
 * étiquettes du magasin de lieux : 30 communes par gabarit, et ce sont les grandes — Le Mans,
 * Le Havre, Les Sables-d'Olonne, Le Touquet-Paris-Plage, Le Tampon, Les Abymes.
 *
 * CE QUE LA MESURE DIT AUSSI, et c'est la moitié qu'il faut écrire : aucune de ces 30 pages ne
 * perdait son nom. Remesuré le 09.10.2026 sur les 631 lignes × les neuf titres de la couche
 * (5 129 titres rendus — les deux premiers comptes de cette passe disaient « 626 × 6 », avant
 * que NC et PF n'entrent dans FR_CC et avant que `nowcast` et `flood` n'aient leur gabarit
 * propre) : 0 au-dessus du budget, 0 sans la forme insérée. La tête de chaque gabarit tient
 * pour le nom le plus large de la table, donc la coupure tombait au tiret et le nom restait
 * dedans par construction. Ce qui était éteint, c'était l'ASSURANCE, pas le toit : le jour où
 * une tête s'allonge, ou qu'un gabarit met le
 * mot-clé avant le nom comme onze langues le font (voir title-clamp.ts), ces 30 communes
 * perdraient leur nom en silence et partageraient un <title>.
 *
 * `frKeep` interroge la CHAÎNE FINIE au lieu de deviner depuis l'étiquette, et c'est nécessaire :
 * le féminin et l'élidé ne fusionnent PAS — « à La Rochelle », « à L'Aquila » gardent le nom
 * entier — donc on ne peut pas retirer l'article de l'étiquette à l'aveugle.
 */
/** Le titre d'une vue AVANT la coupe, pour une fiche donnée — ou undefined là où la vue se
 *  taira. Même rôle que cityBrut : `nomDesambigue` le rejoue avec la fiche du jumeau.
 *
 *  LE TITRE PORTE LA MÊME PORTE QUE LE PARAGRAPHE, et il ne la portait pas : trouvé le
 *  09.10.2026 en relisant le rendu, « Surf report Troyes » et « Surf report Annecy » sortaient
 *  pour des communes sans mer, alors que frCityCopy ne leur écrivait rien. Un titre vaut une
 *  promesse ; celle-là était vide. La porte est ICI et pas chez l'appelant, pour que le test de
 *  collision voie le silence du jumeau comme ce qu'il est : l'absence de deuxième titre. */
function vueBrut(view: FrViewTitreVue, nom: string, f: FrVilleFaits | undefined): string | undefined {
  if (view === "surf" && f?.eau !== "mer") return undefined;
  const t = VUE_TITRES[view];
  const cp = t.avecCp ? f?.cp : undefined;
  return frInterpolate(cp ? t.avecCp! : t.sansCp, { city: nom, cp }, false);
}

export function frViewTitle(
  view: FrViewTitreVue,
  label: string,
  lang: string,
  place: FrVilleRef,
): string | undefined {
  if (!estPageFrFr(lang, place.countryCode)) return undefined;
  const f = frVilleFaits(place);
  if (!vueBrut(view, label, f)) return undefined;
  // Le territoire entre parenthèses, et seulement si le jumeau livrerait le même titre — voir
  // nomDesambigue. Dix-huit titres concernés sur 5 129, tous réunionnais.
  const label2 = nomDesambigue(label, place, (nom, fj) => vueBrut(view, nom, fj));
  const titre = vueBrut(view, label2, f)!;
  return clampTitle(titre, undefined, frKeep(titre, label2));
}

/** Pour le garde-fou : les gabarits bruts. */
export const FR_VUE_TITRES: Readonly<Record<FrViewTitreVue, Titre>> = VUE_TITRES;

/** Les vues qui ont un titre propre — pour le garde-fou. */
export const FR_VUE_TITRE_VUES = Object.keys(VUE_TITRES) as FrViewTitreVue[];

/** Les vues qui ont un gabarit — pour le garde-fou et pour un appelant qui veut savoir si
 *  l'accrochage vaut la peine. */
export const FR_CITY_VIEWS = Object.keys(GABARITS) as FrCityView[];

/** Les gabarits bruts, pour que le garde-fou lise la SOURCE et pas seulement ce que le hachage
 *  a touché. */
export const FR_CITY_GABARITS: Readonly<Record<FrCityView, Gabarits>> = GABARITS;
