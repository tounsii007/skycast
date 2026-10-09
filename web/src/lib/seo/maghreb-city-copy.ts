// PARAGRAPHE FRANÇAIS POUR LES VILLES DU MAGHREB — sur chaque vue, dans une seule langue.
//
// Jumeau de fr-city-copy.ts, même porte et même contrat, l'autre pays : le paragraphe ne paraît
// QUE si la langue de la page est le français ET que le lieu est au Maroc, en Algérie ou en
// Tunisie. Aucun autre marché, aucune autre langue. C'est la commande du 08.10.2026 — améliorer
// les grandes et moyennes villes d'Afrique du Nord en français, pour les lieux francophones,
// sans toucher aux trente-trois autres langues ni aux pages françaises d'ailleurs. Modifier les
// chaînes communes (i18n-seo, city-vertical-context) aurait fait exactement cela.
//
// `maghrebCityCopy` est l'unique porte et vérifie quatre choses dans cet ordre : langue, pays,
// jumeau masqué, fiche. S'il en manque une, elle rend `undefined` et l'appelant rend comme
// avant. Le risque de ce fichier est ainsi borné par le haut : au pire il manque un paragraphe,
// jamais il n'en paraît un faux.
//
// ── POURQUOI CE N'EST PAS fr-city-copy AVEC TROIS PAYS DE PLUS ─────────────────────────────
// Parce que presque rien ne s'y transporte, et que ce qui ne se transporte pas est précisément
// ce qui fait le classement :
//
//   LE DÉPARTEMENT      n'existe pas. C'est la région, la wilaya ou le gouvernorat, et le mot
//                       change avec le pays.
//   MÉTÉO-FRANCE        n'est pas le service national. Ce sont la DGM, l'ONM et l'INM.
//   L'INDICE ATMO       est français. Le Maghreb lit son air sur l'IQA.
//   LA VIGILANCE        s'appelle ici le BMS — Bulletin Météorologique Spécial — et le BAM.
//   LE BOULEAU          ne pousse pas au Maghreb. Le pollen qui compte est celui de l'OLIVIER,
//                       du cyprès et des graminées. Un gabarit français traduit aurait fait
//                       parler du bouleau à Marrakech, ce qu'aucun relevé local ne montre.
//   LE MISTRAL          non plus. C'est le chergui au Maroc, le sirocco en Algérie et en
//                       Tunisie, où on l'appelle aussi le chhili.
//   L'HORIZON           et c'est le plus contre-intuitif : la France est un marché du
//                       LENDEMAIN (« météo demain » 56 sur Trends contre 3 à « 15 jours », 0 à
//                       « 14 jours »). Le Maghreb est un marché de l'horizon LONG — les
//                       « Recherches associées » de Google y donnent, sur les trois pays,
//                       10, 14, 15, 20, 25 et 30 jours ainsi que « 1 mois », et le premier
//                       résultat sur « météo casablanca » s'intitule « Météo Casablanca
//                       14 jours ». Transposer la conclusion française aurait été l'erreur.
//
// Mesuré le 08.10.2026 sur google.com, hl=fr, gl=ma / gl=dz / gl=tn. Le détail des requêtes et
// des relevés est dans l'en-tête de maghreb-city-facts.ts.
//
// Il n'en découle PAS qu'il faille entasser ces mots — ce n'est plus un facteur de classement
// depuis vingt ans et cela se lit comme une machine. Il en découle deux choses, et les deux
// sont dans les gabarits ci-dessous :
//
//   1. CHAQUE VUE PARLE SON PROPRE MOT. La page radar dit « radar de pluie » et « pluie dans
//      l'heure », la page pollens nomme l'olivier et le cyprès, la page climat dit « normales
//      de saison » et « pluviométrie », la page chaleur dit « canicule » et nomme le vent
//      chaud. Jusqu'ici toutes portaient le même paragraphe de géométrie solaire, tiré de la
//      seule LATITUDE, qui ne contenait aucun de ces mots — et qui donnait à Casablanca et à
//      Osaka la même phrase à deux chiffres près.
//   2. LE PARAGRAPHE NOMME LA SUBDIVISION ET LA SITUATION PROPRE DE LA VILLE.
//
// ── TROIS PIÈGES DE LANGUE, LES MÊMES QU'EN FRANCE PLUS UN ─────────────────────────────────
//
//   « de Alger »            L'élision ne se devine pas et `fr-liaison` ne la résout pas pour un
//                           nom qu'il ne connaît pas. Aucun gabarit ne met de préposition devant
//                           {adm} : ou bien {adm} est entre parenthèses, ou bien c'est {sub} qui
//                           sert, et il porte déjà « dans la wilaya d' » / « dans la région de »
//                           / « dans le gouvernorat de », écrit à la main pour chacune.
//   « de le sirocco »       {vent} porte son article, donc aucune préposition ne peut le
//                           précéder. Il n'apparaît qu'en APPOSITION, entre tirets.
//   « le sirocco se lève »  …et jamais devant un verbe conjugué par le gabarit : l'apposition
//                           règle le cas une fois pour toutes.
//   LA RÉPÉTITION           Quatorze villes de la wilaya d'Alger partagent subdivision, numéro
//                           ET type de climat ; six villes de Casablanca-Settat aussi. Seul
//                           leur `cadre` les sépare, donc {cadre} est OBLIGATOIRE dans chaque
//                           gabarit et le garde-fou l'exige. C'est la leçon mesurée de la
//                           couche française — 841 paragraphes identiques sur 3 003 — reprise
//                           comme propriété structurelle et non comme statistique.
//
// TYPOGRAPHIE : espace insécable avant « ? », tiret cadratin entouré d'espaces ( — ),
// guillemets français. L'insécable vit uniquement dans la prose, jamais près de la syntaxe.
import { stableHash } from "./stable-hash";
import { localizedCity } from "@/lib/place-i18n";
import {
  CLIMAT_MAGHREB_MECANIQUE,
  CLIMAT_MAGHREB_MECANIQUE_2,
  CLIMAT_MAGHREB_NOM,
  admIn,
  estPageFrMaghreb,
  maghrebVilleFaits,
  type MaghrebVilleFaits,
  type MaghrebVilleRef,
} from "./maghreb-city-facts";
import { frInterpolate, frKeep } from "./fr-liaison";
import { clampTitle, TITLE_BODY_BUDGET, titleWidth } from "./title-clamp";

/** L'espace insécable du français, nommé plutôt que posé en clair : invisible dans un éditeur,
 *  il est la cause exacte du bogue `"fr/saint-leu" :` du 06.10.2026, où un U+00A0 devant un
 *  deux-points de clé a rendu la ligne invisible aux outils tout en laissant `tsc` au vert. Ici
 *  il ne peut vivre que dans une chaîne, et le garde-fou vérifie qu'il y est. */
const NBSP = " ";

/** Les vues pour lesquelles un paragraphe est écrit. Les noms suivent EXACTEMENT ceux de
 *  FrCityView : les dix-neuf mêmes points d'accrochage, donc rien à traduire au site d'appel et
 *  un seul endroit à relire quand une vue s'ajoute. */
export type MaghrebCityView =
  | "weather"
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
  // `river` et `flood` sont DEUX vues, pas une. `components/seo/RiverFlood.tsx` rend deux routes
  // indexées — /flood-risk et /river-weather — et porte pour cela un prop `variant`. Onze des
  // douze couches de langue l'ignorent et appellent « flood » en dur : mesuré le 08.10.2026 sur
  // Vérone, les deux pages portaient alors le MÊME paragraphe, caractère pour caractère, sur
  // 1 083 clés italiennes. Celle-ci passe le prop, comme la couche des capitales.
  | "river"
  | "outdoor";

/** Les gabarits d'une vue. `vent` ne sert que lorsque la fiche porte un vent nommé ; une ville
 *  qui n'en a pas ne voit jamais ces lignes-là. */
interface Gabarits {
  base: readonly [string, string, string];
  vent?: readonly string[];
}

/** Fentes disponibles dans tout gabarit :
 *    {city}       le nom de la ville, déjà localisé par l'appelant
 *    {adm}        « Marrakech-Safi », « Alger » — UNIQUEMENT entre parenthèses
 *    {sub}        « dans la wilaya d'Alger (16) », « dans la région de Souss-Massa » —
 *                 préposition, mot de la subdivision et numéro de wilaya compris
 *    {climat}     « climat atlantique »
 *    {mecanique}  la proposition qui dit ce que ce climat fait au temps qu'il fait
 *    {cadre}      le groupe prépositionnel qui situe la ville — OBLIGATOIRE
 *    {vent}       « le chergui », « le sirocco » — en APPOSITION seulement
 *    {nbsp}       l'espace insécable, devant « : ; ? ! »
 */
const GABARITS: Record<MaghrebCityView, Gabarits> = {
  // ── LA PAGE PRINCIPALE ────────────────────────────────────────────────────────────────────
  // Ne paraît QUE là où la ville n'a pas de portrait écrit à la main (city-desc-overrides) :
  // l'appelant essaie le portrait d'abord et ne descend ici qu'à défaut, donc les deux ne
  // peuvent pas se retrouver l'un sous l'autre à dire la même chose.
  weather: {
    base: [
      "À {city}, {cadre}, la météo répond à un {climat}, où {mecanique}. C'est ce régime, et non la journée en cours, qui explique de quel côté penchent les prévisions des deux prochaines semaines.",
      "{city}, {cadre}, relève du {climat}, celui où {mecanique}. Le savoir vaut mieux qu'un relevé isolé pour lire aussi bien la tendance de demain que celle du mois qui vient.",
      "Ce qui fait la météo de {city} ({adm}), {cadre}, tient au {climat}, puisque {mecanique}. Les valeurs du jour changent d'heure en heure ; ce cadre-là ne change pas.",
    ],
    vent: [
      "À {city}, {cadre}, une journée se joue souvent sur un seul vent — {vent} — qui assèche l'air, charge le ciel de poussière et fait monter le ressenti de plusieurs degrés à température égale. Pour le reste, c'est le {climat} qui commande.",
    ],
  },
  nowcast: {
    base: [
      "Sur le radar de pluie, ce qui compte à {city}, {cadre}, est moins la quantité annoncée que la trajectoire de la cellule, parce que sous un {climat} {mecanique}.",
      "Pour savoir s'il va pleuvoir dans l'heure à {city}, {cadre}, il faut regarder d'où vient la cellule autant que sa couleur sur la carte.",
      "La pluie des prochaines heures à {city} ({adm}), {cadre}, s'inscrit dans un {climat}, celui où {mecanique} — d'où des averses qui tombent sur quelques quartiers et pas sur les autres.",
    ],
  },
  pollen: {
    base: [
      "Le risque pollinique à {city}, {cadre}, ne suit pas le calendrier européen : ici l'olivier domine la fin du printemps, le cyprès ouvre l'hiver et les graminées tiennent l'intervalle, le tout avancé ou retardé de deux à trois semaines par le {climat}.",
      "À {city} ({adm}), {cadre}, les pollens voyagent avec le vent et retombent avec la pluie, si bien qu'une averse soulage une journée entière là où un temps sec et remuant la gâche.",
      "L'olivier, le cyprès, l'armoise et les graminées ne gênent pas aux mêmes dates à {city}, {cadre}, et c'est le {climat} qui décale les quatre.",
    ],
  },
  air: {
    base: [
      "La qualité de l'air à {city}, {cadre}, se lit sur l'indice IQA, qui retient le polluant le plus dégradé du jour — particules fines, ozone, dioxyde d'azote — et non leur moyenne.",
      "À {city} ({adm}), {cadre}, l'indice IQA se dégrade selon la saison : particules fines quand le temps est calme et que rien ne balaie, ozone l'été quand le soleil travaille les rejets du trafic.",
      "L'indice IQA classe l'air de {city} sur son polluant le plus dégradé, et la ville le respire {cadre}, sous un {climat} où {mecanique}.",
    ],
    vent: [
      "À {city}, {cadre}, le premier facteur d'un indice IQA respirable est le vent — {vent} — qui disperse les rejets du trafic en quelques heures mais remonte aussi la poussière du sud, de sorte que le même vent peut nettoyer l'air un jour et le charger de particules fines le lendemain.",
    ],
  },
  uv: {
    base: [
      "L'indice UV atteint à {city}, {cadre}, des valeurs que les latitudes européennes ne connaissent qu'au cœur de l'été : le soleil y monte plus haut, et sous un {climat} {mecanique}.",
      "À {city} ({adm}), {cadre}, l'UV ne se lit pas à la température. Une journée de printemps à l'air frais peut porter un indice plus fort qu'une journée d'août plus chaude mais voilée.",
      "Ce qui décide de l'indice UV à {city}, {cadre}, est la hauteur du soleil, puis la poussière et les nuages qui s'interposent — et sous ce {climat} ils s'interposent rarement.",
    ],
  },
  climate: {
    base: [
      "Le climat de {city} ({adm}) est un {climat}, {cadre} : {mecanique}. Ce sont les normales de saison, et non la journée en cours, auxquelles comparer un relevé pour savoir s'il sort de l'ordinaire.",
      "À {city}, {cadre}, les moyennes mensuelles disent ce qu'un relevé isolé ne dira jamais, parce que sous un {climat} {mecanique}.",
      "La pluviométrie de {city}, {cadre}, se concentre sur une partie de l'année seulement : c'est la marque du {climat}, où {mecanique}.",
    ],
  },
  history: {
    base: [
      "Les relevés passés de {city}, {cadre}, ne prennent leur sens que rapportés aux normales du {climat} de la ville, où {mecanique}.",
      "À {city} ({adm}), {cadre}, un mois sec n'est une anomalie que si la saison en question est censée être humide — et sous ce {climat} elle ne l'est qu'une partie de l'année.",
      "L'historique de {city}, {cadre}, se lit par écart à la normale plutôt qu'en valeur absolue, puisque {mecanique}.",
    ],
  },
  longrange: {
    base: [
      "Une tendance à plusieurs semaines pour {city}, {cadre}, dit la direction et non la journée : sous un {climat}, {mecanique}, et c'est ce régime qu'une tendance saisonnière décrit.",
      "À {city} ({adm}), {cadre}, l'horizon long ne promet pas une date de pluie. Il dit si la période sera plus sèche ou plus humide que la normale de saison, ce qui est une autre question.",
      "Plus l'échéance s'éloigne, moins la journée compte et plus le régime pèse : à {city}, {cadre}, ce régime est un {climat}.",
    ],
  },
  besttime: {
    base: [
      "La bonne période pour {city}, {cadre}, se déduit du {climat} de la ville, où {mecanique} — c'est ce qui sépare une saison confortable d'une saison à éviter, bien plus que la température moyenne affichée.",
      "À {city} ({adm}), {cadre}, le confort d'un séjour tient moins au thermomètre qu'à la saison du {climat} dans laquelle on tombe, puisque {mecanique}.",
      "Choisir son mois pour {city}, {cadre}, revient à choisir entre les saisons d'un {climat} : {mecanique}.",
    ],
    vent: [
      "À {city}, {cadre}, une période se juge aussi au vent — {vent} — dont quelques jours suffisent à transformer une semaine douce en semaine étouffante, à température moyenne inchangée.",
    ],
  },
  heat: {
    base: [
      "La chaleur se supporte différemment selon l'humidité, et à {city}, {cadre}, c'est le {climat} qui en décide : {mecanique}.",
      "À {city} ({adm}), {cadre}, une canicule ne se mesure pas au seul maximum de l'après-midi. C'est la nuit qui épuise, quand la température ne redescend pas assez pour que le corps récupère.",
      "Ce qui fait une journée pénible à {city}, {cadre}, est la combinaison de la chaleur et de l'humidité, et sous ce {climat} {mecanique}.",
    ],
    vent: [
      "Les canicules les plus dures de {city}, {cadre}, arrivent avec un vent nommé — {vent} — qui pousse l'air brûlant de l'intérieur vers la ville, fait monter le ressenti bien au-dessus de la valeur mesurée et transforme la nuit en nuit tropicale, avant de retomber aussi vite qu'il est venu.",
    ],
  },
  fire: {
    base: [
      "Le risque d'incendie à {city}, {cadre}, ne dépend pas d'une seule journée chaude mais de la sécheresse accumulée, du vent et de l'état de la végétation — et sous un {climat} {mecanique}.",
      "À {city} ({adm}), {cadre}, la saison des feux suit la saison sèche du {climat} de la ville, allongée par chaque semaine sans pluie qui la précède.",
      "Trois choses font le risque autour de {city}, {cadre} : la végétation sèche, l'air sec et le vent. Le {climat} fournit les deux premières, puisque {mecanique}.",
    ],
    vent: [
      "Autour de {city}, {cadre}, c'est le vent qui transforme un départ de feu en incendie — {vent} — parce qu'il arrive chaud, sec et soutenu, et qu'il porte les braises bien au-delà du front.",
    ],
  },
  mountain: {
    base: [
      "En altitude au-dessus de {city}, {cadre}, la journée n'est pas celle de la ville : la température perd en montant et le relief force l'air à s'élever, de sorte qu'il neige là-haut quand il pleut en bas.",
      "À {city} ({adm}), {cadre}, le relief proche fabrique sa propre météo, et un versant au vent ne reçoit pas ce que reçoit l'autre.",
      "La montagne voisine de {city}, {cadre}, change les règles du {climat} de la plaine, où {mecanique}.",
    ],
  },
  solar: {
    base: [
      "L'ensoleillement de {city}, {cadre}, est parmi les plus réguliers qui soient, et c'est le {climat} qui l'explique : {mecanique}.",
      "À {city} ({adm}), {cadre}, ce qui limite la production solaire n'est pas la couverture nuageuse mais la poussière — sur les panneaux comme dans l'air — et la chaleur elle-même, qui fait baisser le rendement des cellules.",
      "La ressource solaire de {city}, {cadre}, tient à la hauteur du soleil et au nombre de journées claires, que ce {climat} fournit en abondance.",
    ],
  },
  wind: {
    base: [
      "Le vent à {city}, {cadre}, n'est pas une moyenne : c'est une distribution de rafales, et c'est elle qui décide de ce qu'on peut en tirer comme de ce qu'on doit en craindre.",
      "À {city} ({adm}), {cadre}, le régime de vent suit le contraste entre la terre et la mer le jour, et il change de visage dès que le {climat} impose sa saison sèche.",
      "Ce qui fait le vent autour de {city}, {cadre}, est d'abord le relief, qui canalise et accélère l'air bien plus sûrement que la pression seule.",
    ],
    vent: [
      "Le vent qui compte vraiment à {city}, {cadre}, porte un nom — {vent} — et il ne ressemble pas à la brise de mer : il arrive de l'intérieur, chaud et chargé, et il dure plusieurs jours.",
    ],
  },
  farming: {
    base: [
      "Pour les cultures autour de {city}, {cadre}, l'enjeu n'est pas la pluie d'un jour mais le cumul de la saison, et sous un {climat} {mecanique}.",
      "À {city} ({adm}), {cadre}, l'irrigation comble ce que le {climat} ne donne pas, et c'est la demande en eau de la plante — fonction de la chaleur et du vent — qui dicte le rythme.",
      "Le calendrier agricole autour de {city}, {cadre}, est celui du {climat} de la région : {mecanique}.",
    ],
    vent: [
      "La hantise agricole de {city}, {cadre}, est un vent nommé — {vent} — qui peut brûler un blé en épi ou une fleur d'olivier en deux journées, à un moment précis du cycle où rien ne le remplace.",
    ],
  },
  soaring: {
    base: [
      "Les conditions de vol au-dessus de {city}, {cadre}, tiennent à la force des ascendances, et sous un {climat} le sol sec les déclenche tôt et fort.",
      "À {city} ({adm}), {cadre}, la journée volable se dessine entre le moment où les thermiques se déclenchent et celui où le vent de l'après-midi les désorganise.",
      "Ce qui porte un planeur au-dessus de {city}, {cadre}, est le contraste entre les sols, que ce {climat} accentue puisque {mecanique}.",
    ],
  },
  confidence: {
    base: [
      "La fiabilité d'une prévision à {city}, {cadre}, n'est pas la même selon la saison : sous un {climat} {mecanique}, et un régime stable se prévoit beaucoup plus loin qu'un régime d'averses.",
      "À {city} ({adm}), {cadre}, l'écart entre les modèles dit davantage que la valeur moyenne qu'ils affichent — c'est lui qui mesure ce qu'on sait vraiment de la journée.",
      "Une prévision se tient d'autant mieux à {city}, {cadre}, que le {climat} y impose de longues périodes sans changement de régime.",
    ],
  },
  flood: {
    base: [
      "Le risque de crue à {city}, {cadre}, ne vient pas d'une pluie longue mais d'une pluie brève sur un sol sec et dur, où l'eau ruisselle au lieu de pénétrer — c'est la crue éclair des oueds, et c'est la marque du {climat}.",
      "À {city} ({adm}), {cadre}, un oued sec toute l'année peut charrier en une heure le débit d'une rivière, parce que {mecanique}.",
      "Ce qui inonde autour de {city}, {cadre}, est l'intensité et non le cumul : sous ce {climat}, quelques heures suffisent à faire une large part du total annuel.",
    ],
  },
  // LA VUE RIVIÈRE, et elle ne redit pas la vue crue. Au Maghreb un cours d'eau est d'abord un
  // OUED : il coule une partie de l'année et se tarit le reste, et ce que la page dit d'utile
  // tient à ce régime et aux BARRAGES qui le règlent — un vocabulaire que la vue /flood-risk,
  // tournée vers l'épisode bref, n'emploie pas.
  river: {
    base: [
      "Un cours d'eau près de {city}, {cadre}, est d'abord un oued{nbsp}: son débit suit la saison des pluies du {climat} et retombe presque à rien le reste de l'année, si bien que l'étiage y est la règle et la crue l'exception.",
      "À {city} ({adm}), {cadre}, le débit ne se lit pas comme celui d'une rivière de plaine tempérée{nbsp}: ce sont les barrages de l'amont qui décident de ce qui passe, et la pluie décide de ce qu'ils reçoivent.",
      "Le régime des eaux autour de {city}, {cadre}, tient au {climat} de la région, celui où {mecanique} — d'où de longues périodes à sec coupées de montées rapides.",
    ],
  },
  outdoor: {
    base: [
      "Pour une sortie autour de {city}, {cadre}, ce sont l'enchaînement des heures et la fenêtre sans chaleur excessive qui comptent, pas la moyenne de la journée.",
      "À {city} ({adm}), {cadre}, une bonne fenêtre d'activité dépend du {climat}, celui où {mecanique}.",
      "Marcher, courir ou rouler autour de {city}, {cadre}, se planifie sur le creux de chaleur du matin ou de la fin d'après-midi, selon la saison.",
    ],
  },
};

/** La subdivision telle qu'un gabarit la pose : préposition, mot du pays et, en Algérie, numéro
 *  de wilaya. « dans la wilaya d'Alger (16) », « dans la région de Souss-Massa ». undefined
 *  quand la subdivision n'est pas dans ADM_IN — le gabarit qui en avait besoin sort du tirage
 *  plutôt que d'écrire « dans la wilaya de Alger ». */
function sub(f: MaghrebVilleFaits): string | undefined {
  const base = admIn(f.adm);
  if (!base) return undefined;
  return f.num ? `${base} (${f.num})` : base;
}

/**
 * Le paragraphe français d'une ville du Maghreb pour une vue, ou undefined.
 *
 * Quatre vérifications dans cet ordre — langue, pays, jumeau masqué, fiche — et à la moindre
 * manquante l'appelant rend comme avant.
 */
export function maghrebCityCopy(
  view: MaghrebCityView,
  lang: string,
  place: MaghrebVilleRef,
): string | undefined {
  if (!estPageFrMaghreb(lang, place.countryCode)) return undefined;
  const f = maghrebVilleFaits(place);
  if (!f) return undefined;
  const texte = maghrebGabarit(
    view,
    localizedCity(place.name, "fr", place.countryCode),
    f,
    `${place.slug ?? place.name}|${view}`,
  );
  return texte ?? undefined;
}

/** Le rendu nu, sans la porte — pour le garde-fou, qui doit parcourir toute la table. */
export function maghrebGabarit(
  view: MaghrebCityView,
  city: string,
  f: MaghrebVilleFaits,
  graine: string,
): string | null {
  const pool = GABARITS[view];
  if (!pool) return null;

  const s = sub(f);
  const utilisable = (t: string) => s !== undefined || !t.includes("{sub}");

  const tous = (f.vent ? [...pool.base, ...(pool.vent ?? [])] : [...pool.base]).filter(utilisable);
  if (tous.length === 0) return null;

  // Haché sur le slug ET la vue : deux villes voisines ouvrent rarement pareil sur la même vue,
  // et la même ville ouvre forcément autrement d'une vue à l'autre — sinon un lecteur qui passe
  // du radar aux pollens relit la même phrase.
  return frInterpolate(
    tous[stableHash(graine) % tous.length],
    {
      city,
      adm: f.adm,
      sub: s,
      climat: CLIMAT_MAGHREB_NOM[f.climat],
      // Deux tables pour la même proposition, et l'alternance se prend sur le RANG DE LA VUE,
      // pas sur un haché. La même ville paraît sur dix-neuf vues : au haché, la couche française
      // tirait encore quatre fois la même proposition sur cinq. Au rang, deux vues voisines sont
      // forcément sur deux tables différentes, et la ville décide seulement laquelle vient en
      // premier.
      mecanique: ((MAGHREB_CITY_VIEWS.indexOf(view) + stableHash(f.cadre)) % 2 === 0
        ? CLIMAT_MAGHREB_MECANIQUE
        : CLIMAT_MAGHREB_MECANIQUE_2)[f.climat],
      cadre: f.cadre,
      vent: f.vent,
      // L'espace insécable comme FENTE NOMMÉE plutôt que posé en clair dans le gabarit. Les
      // dix-huit gabarits écrits avant celui-ci le portent littéralement, ce qui marche mais se
      // relit mal : un U+00A0 est invisible à l'écran, et c'est exactement ce caractère qui a
      // rendu une clé invisible aux outils le 06.10.2026. Les gabarits neufs écrivent {nbsp}.
      nbsp: NBSP,
    },
    false,
  );
}

/** Les vues qui ont un gabarit — pour le garde-fou et pour un appelant qui veut savoir si
 *  l'accrochage vaut la peine. */
export const MAGHREB_CITY_VIEWS = Object.keys(GABARITS) as MaghrebCityView[];

/** Les gabarits bruts, pour que le garde-fou lise la SOURCE et pas seulement ce que le hachage
 *  a touché. */
export const MAGHREB_CITY_GABARITS: Readonly<Record<MaghrebCityView, Gabarits>> = GABARITS;

/** Deux noms désignent-ils la même entité, aux accents et à la casse près ?
 *
 *  Nécessaire parce qu'en Algérie et en Tunisie la wilaya et le gouvernorat portent presque
 *  toujours le nom de leur chef-lieu : « Météo Alger (Alger) » et « Météo Sfax (Sfax) » seraient
 *  la règle et non l'exception. */
function memeNom(a: string, b: string): boolean {
  const norm = (s: string) =>
    s.normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z]/g, "").toLowerCase();
  return norm(a) === norm(b);
}

/**
 * Le titre de la page /weather d'une ville du Maghreb, en français — ou undefined partout
 * ailleurs.
 *
 * MESURÉ, et c'est la seule raison pour laquelle ce titre existe : les six concurrents qui
 * occupent la première page sur « météo casablanca », « météo marrakech », « météo alger » et
 * « météo tunis » portent TOUS la subdivision dans le titre ou le fil d'Ariane — « Maroc
 * (Marrakech-Safi) : Prévisions Meteo GRATUITE à 15 jours », « Météo Marrakech (Marrakech-Safi)
 * — Bulletin détaillé », « Prévisions météo pour Casablanca, Casablanca-Settat ». C'est l'entité
 * par laquelle ce marché trie ses lieux.
 *
 * LA SUBDIVISION NE PARAÎT QUE SI ELLE APPREND QUELQUE CHOSE. En Algérie et en Tunisie elle
 * porte presque toujours le nom de son chef-lieu, et « Météo Alger (Alger) » serait du bruit.
 * Dans ce cas c'est le NUMÉRO de wilaya qui prend sa place — « Météo Alger (16) » — et c'est le
 * même raisonnement que le « (74000) » des titres français : un jeton de recherche que tout le
 * monde connaît sur place et qui ne souffre aucune ambiguïté. Au Maroc et en Tunisie, où aucun
 * numéro n'existe, le titre se contente du nom.
 *
 * L'HORIZON ANNONCÉ EST CELUI QUE LA PAGE TIENT : « 15 jours », exactement la promesse que la
 * couche française affiche déjà. Les « Recherches associées » du Maghreb demandent aussi 25 et
 * 30 jours et « 1 mois » — et c'est précisément pour cela qu'on ne les écrit pas : un titre qui
 * promet trente jours devant une page qui en rend quinze est un titre faux, et l'écart se paie
 * au rebond. La demande est notée, la promesse reste comptée.
 *
 * ── ET LE TITRE EST CALCULÉ CONTRE LE BUDGET, PAS ESPÉRÉ (09.10.2026) ──────────────────────
 *
 * La première version de cette fonction rendait « Météo {ville} ({subdivision}) — aujourd'hui,
 * demain et prévisions à 15 jours ». Compté après coup contre les 223 villes de la table :
 * ZÉRO tenait dans TITLE_BODY_BUDGET (49 = 62 − 13 pour « — Weathervio »). `clampTitle` coupe
 * au premier séparateur dont la tête porte encore le lieu, donc les 223 perdaient leur formule
 * d'horizon — c'est-à-dire le modificateur de recherche mesuré — et sortaient en « Météo
 * Casablanca (Casablanca-Settat) ». Le titre n'était pas faux, il était amputé de ce pour quoi
 * on l'avait écrit, et exactement de la même façon que les 100 titres italiens de
 * [[titel-verliert-das-hauptkeyword]].
 *
 * D'où une ÉCHELLE, calculée contre les longueurs réelles du corpus avant d'être écrite :
 *
 *     1. « Météo {v} ({s}) — demain et 15 jours »   tient pour 132 villes
 *     2. « Météo {v} ({s}) — 15 jours »             pour 57 de plus
 *     3. « Météo {v} — demain et 15 jours »         pour les 34 dernières
 *
 * 189 des 223 gardent donc la subdivision et les 223 gardent une formule d'horizon, là où le
 * compte était de zéro. Et les 34 qui perdent la subdivision sont celles dont le nom de région
 * est le plus long — Tanger-Tétouan-Al Hoceïma, Rabat-Salé-Kénitra, Béni Mellal-Khénifra —,
 * c'est-à-dire précisément celles où la région CONTIENT déjà le nom de la ville et n'apprend
 * donc presque rien : « Météo Tétouan (Tanger-Tétouan-Al Hoceïma) » répète Tétouan.
 *
 * Le garde-fou vérifie la propriété et non le compte : CHAQUE titre de la table doit tenir dans
 * le budget. Un ajout de ville ou un allongement de gabarit ne peut donc plus rendre l'horizon
 * silencieusement droppable.
 */
export function maghrebCityTitle(
  label: string,
  lang: string,
  place: MaghrebVilleRef,
): string | undefined {
  if (!estPageFrMaghreb(lang, place.countryCode)) return undefined;
  const f = maghrebVilleFaits(place);
  if (!f) return undefined;
  const marque = !memeNom(label, f.adm) ? f.adm : f.num;
  const echelle = [
    marque ? `Météo ${label} (${marque}) — demain et 15 jours` : null,
    marque ? `Météo ${label} (${marque}) — 15 jours` : null,
    `Météo ${label} — demain et 15 jours`,
  ];
  for (const t of echelle) if (t && titleWidth(t) <= TITLE_BODY_BUDGET) return t;
  // Un nom si long qu'aucune des trois ne tient : on rend la plus courte et `clampTitle` fait
  // son travail, exactement comme avant cette échelle. Le cas n'existe pas dans la table
  // d'aujourd'hui (mesuré : 0 sur 223), mais une ville ajoutée demain ne doit pas rendre
  // `undefined` et perdre le titre entier.
  return `Météo ${label} — demain et 15 jours`;
}

// ── LES TITRES DE VUES SECONDAIRES QUI ONT UN DÉFAUT MESURÉ ────────────────────────────────
//
// Volontairement courte, comme côté français : on ne touche que ce qui est faux.
//
// Et il faut savoir avant d'optimiser que lib/seo/retired-views.ts met hors index ET hors
// sitemap neuf vues — windenergy, soaring, confidence, air-history, mountain, outdoor, faq,
// history, longrange. Sept d'entre elles font partie des dix-neuf pour lesquelles ce module
// écrit un paragraphe : celui-ci s'affiche toujours pour qui ouvre la page, mais la page n'est
// plus proposée à la recherche, et un titre optimisé y serait du travail perdu.
export type MaghrebViewTitreVue = "air";

const VUE_TITRES: Record<MaghrebViewTitreVue, string> = {
  // « AQI » N'EST PAS LE MOT. Mesuré le 08.10.2026 sur « qualité de l'air casablanca », gl=ma :
  // le premier résultat organique s'intitule « Indice de Qualité de l'Air (IQA) à Casablanca et
  // Pollution… », et la source officielle est « Indice de l'air | MINISTÈRE DE L'ÉQUIPEMENT ET
  // DE L'EAU ». Le titre livré disait « AQI, PM2.5 et pollens » — trois fois à côté : le sigle
  // anglais, une notation que personne ne tape, et les pollens, qui ont leur propre page.
  //
  // « pollution » entre à leur place, parce que les recherches associées la portent
  // (« Casablanca pollution classement », « Carte pollution Casablanca »).
  //
  // ── L'ORDRE DE LA QUEUE EST LA MESURE, PAS LE STYLE ─────────────────────────────────────
  //
  // « indice IQA » était le DEUXIÈME maillon, derrière « pollution », et clampTitle coupe à la
  // première limite de liste qui tient. Mesuré le 09.10.2026 avec le vrai clamp sur les 223
  // villes de la table (budget 49), avant → après l'échange des deux maillons :
  //
  //     indice IQA          33 % → 99 %
  //     pollution           99 % → 33 %
  //     particules fines     0 % →  0 %
  //     queue entière perdue   3 villes (1 %)
  //
  // L'échange se décide tout seul quand on regarde ce que la TÊTE dit déjà : elle porte
  // « Qualité de l'air », donc « pollution » y est un quasi-synonyme, tandis que l'IQA est le
  // sigle que rien d'autre ne nomme — et c'est celui que le premier résultat organique porte
  // (« Indice de Qualité de l'Air (IQA) à Casablanca »). Le mettre dans la TÊTE
  // (« Qualité de l'air (IQA) à {city} ») le monte bien à 100 %, mais fait perdre la queue
  // entière à 22 villes au lieu de 2 : la queue à trois maillons est la forme qui tient.
  //
  // « particules fines » reste écrit à 0 % en toute connaissance de cause : c'est le troisième
  // maillon d'une queue de 41 unités, il ne sort jamais, et le retirer ne monte RIEN (mesuré :
  // IQA 99 % et pollution 33 % dans les deux cas). Un retrait qui ne déplace aucun chiffre
  // n'est pas une amélioration, c'est un choix de vocabulaire sans donnée.
  air: "Qualité de l'air à {city} — indice IQA, pollution et particules fines",
};

/**
 * Le titre d'une vue secondaire pour une ville du Maghreb, en français — ou undefined.
 *
 * MÊME PORTE que maghrebCityTitle, et ici elle n'est pas cosmétique : l'IQA est l'indice que
 * lisent le Maroc, l'Algérie et la Tunisie. Le porter dans le titre de la page française de
 * Lyon ou de Montréal serait une erreur de fait — là-bas c'est l'ATMO.
 *
 * ── LE CLAMP EST ICI, ET JUSQU'AU 09.10.2026 IL N'ÉTAIT NULLE PART ───────────────────────────
 *
 * Il y avait écrit « l'appelant passe le résultat tel quel à son clamp habituel ; rien n'est
 * coupé ici ». La deuxième moitié était vraie, la première non : la route écrit
 * `maghrebViewTitle(…) ?? … ?? ps(…)` et seule la branche `ps()` passe par `maybeClampTitle`
 * (vérifié dans `app/(intl)/[lang]/air-quality/[...slug]/page.tsx`, qui n'appelle clampTitle
 * nulle part). Ce détour livrait donc son titre NON COUPÉ à la metadata de Next. La même phrase
 * était écrite mot pour mot dans dix autres couches de langue.
 *
 * CE QUE ÇA COÛTAIT, chiffré : **les 223 titres sur 223 dépassaient** le budget de 49 — pas une
 * seule ville du Maghreb ne sortait dans les clous. Le plus large faisait 84 unités
 * (« Qualité de l'air à Souq Sebt Oulad Nemma — indice IQA, pollution et particules fines »),
 * soit 35 de trop : Google coupait donc lui-même, au milieu d'un mot, sur chacune des 223 pages.
 * C'est la couche la plus abîmée des cinq examinées, et pour une raison simple — son gabarit est
 * le plus long de toutes (69 unités avant même d'y mettre un nom).
 *
 * MESURER D'ABORD, RACCOURCIR ENSUITE, COUPER EN DERNIER — dans cet ordre, parce qu'un clamp
 * posé devant sans mesure DÉGRADE un gabarit dont le mot fort est derrière le séparateur, et
 * c'était exactement le cas ici (`indice IQA` à 33 %). Mesuré le 09.10.2026 avec le vrai
 * clampTitle sur les 223 villes de la table, gabarit tel qu'il est maintenant :
 *
 *     vue   tête au nom le plus large   large en brut   queue entière perdue
 *     ──────────────────────────────────────────────────────────────────────
 *     air   40                          223 (100 %)     3  (1 %)
 *
 * La queue n'est perdue que 3 fois sur 223 bien que le titre brut soit trop large 223 fois : la
 * queue est une liste à trois maillons, donc le clamp a deux points de coupe et il garde
 * toujours au moins le premier. C'est exactement ce que l'ordre des maillons décide, et c'est
 * pour cela que `indice IQA` est passé en tête de liste.
 *
 * Le nom le plus large est « Souq Sebt Oulad Nemma » (21 unités) ; la tête — la phrase mesurée
 * — tient partout. Le détail mot par mot est noté sur le gabarit lui-même.
 *
 * ── LE `keep` N'EST PAS L'ÉTIQUETTE ──────────────────────────────────────────────────────────
 *
 * Le gabarit écrit « à {city} », et `frInterpolate` contracte : « à Le Kram » n'est pas du
 * français, « au Kram » l'est. L'étiquette « Le Kram » n'est donc PLUS dans la chaîne finie,
 * `clampTitle` jette un `keep` qu'il ne trouve pas, et coupe sans protéger le nom. Deux villes
 * sur 223 (tn/le-kram, tn/le-bardo) étaient dans ce cas. `frKeep` rend la forme réellement
 * insérée ; mesuré après : 0 titre sans sa forme de nom.
 */
export function maghrebViewTitle(
  view: MaghrebViewTitreVue,
  label: string,
  lang: string,
  place: MaghrebVilleRef,
): string | undefined {
  if (!estPageFrMaghreb(lang, place.countryCode)) return undefined;
  if (!maghrebVilleFaits(place)) return undefined;
  const t = frInterpolate(VUE_TITRES[view], { city: label }, false);
  return clampTitle(t, undefined, frKeep(t, label));
}

/** Pour le garde-fou : les gabarits de titres bruts. */
export const MAGHREB_VUE_TITRES: Readonly<Record<MaghrebViewTitreVue, string>> = VUE_TITRES;

/**
 * Les questions que le bloc « Autres questions » de Google pose lui-même pour les villes du
 * Maghreb, répondues — et une liste vide partout ailleurs.
 *
 * MESURÉ LE 08.10.2026, pas supposé :
 *
 *   LE TYPE DE CLIMAT   Sur « climat de marrakech » (gl=ma), « Autres questions » ouvre sur
 *                       « Quel est le type de climat à Marrakech ? ». C'est exactement la
 *                       typologie que porte maghreb-city-facts.
 *   LE VENT             Sur « chergui maroc vent », le bloc entier y est consacré :
 *                       « Qu'est-ce que le vent chergui ? », « Quel vent souffle au Maroc ? »,
 *                       « Quels sont les noms des vents au Maroc ? ». La FAQ générée de la page
 *                       ne répondait qu'à des questions VIVANTES — le temps qu'il fait, s'il
 *                       pleuvra aujourd'hui — donc la question que Google pose réellement
 *                       n'avait aucune réponse sur la page.
 *   L'EAU               Sur « température de la mer agadir », le bloc ouvre sur « Quelle est la
 *                       température de la mer au Maroc aujourd'hui ? » et « Où la mer est la
 *                       plus chaude au Maroc ? ». La réponse ne cite AUCUN chiffre : elle
 *                       explique le décalage de l'eau sur l'air et, sur la façade atlantique, la
 *                       remontée d'eau froide — ce que le chiffre du jour ne dit pas et qui ne
 *                       change pas d'un passage de robot à l'autre.
 *
 * TROIS, ET PAS CINQ. « Quelle est la meilleure période pour aller à … ? » et « Quel est le mois
 * le plus froid à … ? » sortent aussi en « Autres questions » (mesurées sur Casablanca et sur
 * Marrakech), et toutes deux sont refusées ici pour la raison qui les a fait refuser côté
 * français : elles ne se DÉDUISENT pas de cette table. Le bon mois n'est pas le même à Agadir et
 * à Ifrane, et une règle mécanique serait fausse pour l'une des deux. Y répondre demande une
 * ligne écrite par ville, c'est-à-dire une passe de contenu et non un branchement. La deviner se
 * lirait exactement comme la savoir.
 *
 * La question du vent ne paraît que là où la fiche porte un vent nommé — pas de vent, pas de
 * question. Et {vent} ne touche jamais un verbe conjugué par le gabarit.
 */
export function maghrebCityFaq(
  lang: string,
  place: MaghrebVilleRef,
  cityLoc?: string,
): Array<{ q: string; a: string }> {
  if (!estPageFrMaghreb(lang, place.countryCode)) return [];
  const f = maghrebVilleFaits(place);
  if (!f) return [];
  const s = sub(f);
  if (!s) return [];
  const nom = cityLoc ?? localizedCity(place.name, "fr", place.countryCode);
  const climat = CLIMAT_MAGHREB_NOM[f.climat];
  const mecanique = CLIMAT_MAGHREB_MECANIQUE[f.climat];

  const faq: Array<{ q: string; a: string }> = [
    {
      q: `Quel type de climat y a-t-il à ${nom}${NBSP}?`,
      a: `Un ${climat}. C'est le régime où ${mecanique}. ${nom} se trouve ${s}, ${f.cadre}, et c'est à cette échelle que sont publiés les bulletins d'alerte et que se calculent les normales de saison auxquelles comparer une journée.`,
    },
  ];
  if (f.vent) {
    faq.push({
      q: `Quel vent souffle à ${nom}${NBSP}?`,
      a: `Le vent qui change une journée porte ici un nom — ${f.vent} — et sa présence compte davantage que deux degrés de plus ou de moins${NBSP}: il arrive sec et brûlant de l'intérieur, charge l'air de poussière et fait monter le ressenti bien au-dessus de la valeur mesurée. ${nom} se tient ${f.cadre}, ${s}. Les autres jours, le temps vient de la circulation d'ouest et des passages perturbés venus de l'Atlantique.`,
    });
  }
  if (f.neige) {
    faq.push({
      q: `Y a-t-il de la neige à ${nom}${NBSP}?`,
      a: `Oui, et c'est une des raisons pour lesquelles on cherche la météo d'ici. ${nom} se tient ${f.cadre}, une altitude à laquelle les perturbations venues de l'Atlantique arrivent assez refroidies pour donner de la neige plutôt que de la pluie, de décembre à mars pour l'essentiel. Deux choses valent d'être sues avant de monter${NBSP}: la limite pluie-neige se déplace de plusieurs centaines de mètres d'une journée à l'autre, de sorte qu'il peut pleuvoir en ville et neiger sur les cols voisins ; et à cette latitude le soleil reprend vite ce qu'une chute a laissé, donc la couche tient rarement longtemps en dehors des versants nord et des creux.`,
    });
  }
  if (f.eau) {
    const ocean = f.eau === "ocean";
    faq.push({
      q: `Quelle est la température de la mer à ${nom}${NBSP}?`,
      a: ocean
        ? `L'eau suit l'air avec un à deux mois de retard, mais sur la façade atlantique une seconde cause pèse plus lourd encore${NBSP}: le courant froid des Canaries longe la côte, et le vent de nord fait remonter l'eau profonde le long du rivage. C'est pourquoi, à ${nom}, ${f.cadre}, la mer reste nettement plus fraîche en plein été que la Méditerranée à la même latitude, et pourquoi quelques journées de vent soutenu suffisent à lui faire perdre plusieurs degrés. L'arrière-saison, elle, est la période où elle est au plus chaud.`
        : `L'eau suit l'air avec un à deux mois de retard${NBSP}: elle est au plus froid à la fin de l'hiver, bien après les nuits les plus froides, et au plus chaud à la fin de l'été, longtemps après le solstice. C'est ce décalage qui fait qu'à ${nom}, ${f.cadre}, la baignade reste praticable en septembre et en octobre quand les journées raccourcissent déjà, et qu'un mois de juin ensoleillé peut laisser l'eau encore fraîche. Un vent de terre soutenu la refroidit en outre de quelques degrés en une journée.`,
    });
  }
  return faq;
}
