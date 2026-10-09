// ── LES COMMUNES FRANÇAISES, POUR LE FRANÇAIS SEULEMENT ────────────────────────────────────
//
// Faits stables par commune — département, numéro, région, type de climat, cadre, vent local.
// Cette table n'alimente QUE la langue `fr` et QUE les territoires français (voir FR_CC).
// Aucune autre langue et aucun autre pays ne la lit, et rien ici n'est traduit : c'est le point
// de la campagne du 05.10.2026, qui a été demandée en français pour les lieux français et pour
// rien d'autre.
//
// ── POURQUOI UNE COUCHE SÉPARÉE PLUTÔT QU'UNE LIGNE DE PLUS DANS city-desc-overrides ───────
// Le corpus des portraits de villes est gardé par city-desc-overrides.test.ts:131, qui exige
// les 34 langues pour CHAQUE clé — une entrée française seule y ferait rougir le garde-fou, et
// écrire les 34 langues serait précisément ce que la demande exclut. La couche vit donc à côté
// du corpus : elle le PRÉCÈDE pour `fr` + France, elle ne le remplace nulle part ailleurs.
//
// ── CE QUI EST ICI, ET CE QUI N'Y EST PAS ──────────────────────────────────────────────────
// Mesuré sur la SERP française le 05.10.2026 (requêtes « météo lyon », « météo annecy 15
// jours », « qualité de l'air lyon », « climat de bordeaux », « température de la mer nice ») :
// Météo-France, La Chaîne Météo, MeteoConsult, Tameteo, TF1 Météo et Ouest-France portent TOUS
// le département dans le titre ou le fil d'Ariane, et la plupart y ajoutent le code postal.
// Le département est donc ici ; le CODE POSTAL n'y est pas, et c'est délibéré — il ne se déduit
// pas du numéro de département (Le Havre 76600 et non 76000, Roubaix 59100, Villeurbanne 69100),
// il faudrait le vérifier commune par commune contre une source INSEE, et la règle du corpus
// vaut aussi ici : une donnée précise qu'on ne peut pas tenir ne se remplace pas par une autre,
// elle s'omet. Le NUMÉRO de département, lui, est un jeton de recherche à part entière
// (« météo 974 » est la requête en plus forte progression sur Google Trends FR, +950 % sur
// douze mois) et il ne souffre aucune ambiguïté.
//
// `vent` ne porte que les vents RÉGIONAUX NOMMÉS — mistral, tramontane, autan, bise, marin,
// galerne, alizés. Ce sont des mots que les gens tapent, ils ne changent pas d'un passage de
// robot à l'autre, et ils disent quelque chose que les tuiles de valeurs ne diront jamais.
// Une commune sans vent nommé n'en reçoit pas un : la règle corrige, elle n'invente pas.

import { slugify } from "@/lib/slug";
import { curatedSlug } from "@/lib/seo/curated";

/** Les codes pays que « la France » recouvre ici. La métropole plus les cinq DROM : GeoNames
 *  les range sous leur propre code (RE, MQ, GP, GF, YT), la langue de recherche y est le
 *  français, et « météo 974 » prouve que la demande y est. Les collectivités du Pacifique
 *  (PF, NC, WF) sont hors table : leur fuseau, leur saison et leur vocabulaire météo ne sont
 *  pas ceux des lignes ci-dessous, et une entrée fausse vaut moins que pas d'entrée. */
// NC et PF sont des COLLECTIVITÉS et non des départements — elles entrent ici parce que leurs
// pages sont françaises, françaises de langue et indexables (sondé le 09.10.2026 : 200, sans
// noindex), et parce que la SERP y écrit la même convention de titre qu'en métropole. Ce qui
// change est l'échelon administratif, et c'est le champ `collectivite` qui le porte.
export const FR_CC: ReadonlySet<string> = new Set(["FR", "RE", "MQ", "GP", "GF", "YT", "NC", "PF"]);

/** La typologie des climats de France métropolitaine telle que Météo-France la nomme, plus la
 *  ligne tropicale des DROM. Un type, pas une température : il est vrai à chaque passage. */
export type Climat =
  | "oceanique"          // franc : Bretagne, Cotentin, côte landaise
  | "oceanique-altere"   // l'arrière-pays atlantique, de Nantes à Bordeaux
  | "oceanique-degrade"  // les plaines du Centre et du Nord, Paris compris
  | "semi-continental"   // Est, Alsace, Lorraine, Bourgogne, couloir rhodanien
  | "mediterraneen"
  | "montagne"
  | "tropical"          // DROM insulaires : saison sèche / saison des pluies, alizés, saison cyclonique
  | "equatorial";        // Guyane : deux saisons des pluies, pas de saison froide, HORS cyclones

export interface FrVilleFaits {
  /** Le département, orthographié comme la SERP française l'écrit. */
  dep: string;
  /** Son numéro — « 69 », « 2A », « 974 ». Jeton de recherche à part entière. */
  num: string;
  /** Le CODE POSTAL principal de la commune — « 59000 », « 06600 », « 97400 ».
   *
   *  MESURÉ LE 08.10.2026, et c'est le constat le plus net de toute la passe : les concurrents
   *  français le portent dans leur titre presque sans exception. Sur « météo agricole reims »,
   *  DIX résultats sur dix écrivent « (51100) ». Sur « radar de pluie lille », « indice uv
   *  nice », « climat de bordeaux », les titres de Météo-France, de La Chaîne Météo, de
   *  MeteoConsult et de Tameteo portent tous « (59000) », « (06000) », « (33000) ».
   *
   *  Et ce n'est pas qu'une convention d'éditeur : « météo 59000 » est une requête que Google
   *  résout sur Lille, et les huit premiers résultats en portent le code. Le numéro de
   *  département, lui, reste la bonne échelle pour ce qui est PUBLIÉ par département — les
   *  vigilances, les normales, les cartes de risque — et c'est pourquoi la FAQ garde « {depIn}
   *  ({num}) » là où le texte courant prend « ({cp}, {dep}) ». Le code postal contient d'ailleurs
   *  le numéro de département dans ses deux (ou trois) premiers chiffres, DROM compris :
   *  97400 pour le 974.
   *
   *  SOURCE : base officielle des codes postaux de La Poste (laposte-hexasmal, data.gouv.fr),
   *  pas une saisie à la main. La règle de choix d'un code principal a dû être mesurée, parce
   *  que « le plus petit » est FAUX : Antibes sort en 06600 et non en 06160, Arles en 13200 et
   *  non en 13104, Villeneuve-d'Ascq en 59650 et non en 59491. Ce qui reproduit les trois, c'est
   *  « Ligne_5 vide » (la ligne principale, par opposition aux hameaux et communes associées —
   *  CAP D ANTIBES, MAS THIBERT, JUAN LES PINS), puis un code qui se termine par zéro, puis le
   *  plus petit. Les trente et une communes où plusieurs codes passent ces deux filtres ont été
   *  mesurées une à une sur google.fr ; vingt et une l'ont été et il en est sorti exactement
   *  deux exceptions, écrites en clair dans la table : Aix-en-Provence (13100, pas 13090) et
   *  Pontoise (95300, pas 95000 — qui est celui de CERGY).
   *
   *  ABSENT sur quatre lignes, et pour une raison qui tient : Marne-la-Vallée, Cergy-Pontoise et
   *  Saint-Quentin-en-Yvelines sont des villes nouvelles ou des agglomérations, pas des communes,
   *  et Saint-Leu est le lieu-dit de Saône-et-Loire mesuré le 06.10.2026 — la seule commune
   *  « Saint-Leu » de France est à La Réunion. Un gabarit qui demande {cp} est simplement écarté
   *  pour elles, comme il l'est déjà quand {depIn} manque. */
  cp?: string;
  /** La région, découpage 2016. */
  reg: string;
  climat: Climat;
  /** Un groupe PRÉPOSITIONNEL qui situe la commune, prêt à être posé devant une virgule :
   *  « au confluent du Rhône et de la Saône ». Jamais une proposition, jamais un verbe —
   *  il est inséré dans des phrases dont le sujet est ailleurs. */
  cadre: string;
  /** La commune est-elle AU BORD de l'eau, et de laquelle — « mer » ou « lac » ?
   *
   *  MESURÉ LE 06.10.2026, et c'est le seul trait vraiment propre à une commune que la
   *  recherche française fasse apparaître. Le bloc « Autres questions » de Google place la
   *  température de l'eau en PREMIÈRE ou DEUXIÈME position sur quatre villes d'eau testées,
   *  à chaque fois au-dessus des questions de prévision :
   *    Biarritz          « Quelle est la température de l'eau de mer à Biarritz aujourd'hui ? » (1re)
   *    Thonon-les-Bains  « Quelle est la température de l'eau du lac à Thonon ? »                (1re)
   *    Sète              « Quelle est la température de l'eau de la mer à Sète aujourd'hui ? »   (1re)
   *    Saint-Malo        « Quelle est la température de l'eau de mer à Saint-Malo ? »            (2e)
   *  Annecy posait la même question pour son lac. Les villes SANS eau — Grenoble, Brest
   *  (pourtant maritime mais dont la SERP ne la pose pas), Troyes — n'ont rien de comparable.
   *
   *  Renseigné À LA MAIN et jamais déduit du `cadre` : une regex sur « côte » attrape le
   *  coteau viticole de Dijon et de Beaune, « port » le port fluvial de Gennevilliers, et
   *  « Méditerranée » figure dans le cadre de Toulouse comme de Carcassonne, à des centaines
   *  de kilomètres de l'eau. Seules les communes AU BORD de l'eau elle-même sont listées —
   *  pas celles à quelques kilomètres (Montpellier, Narbonne, Caen, Quimper), pas celles sur
   *  un estuaire ou une ria (Bayonne, Lanester), pas celles d'un étang sans baignade
   *  (Marignane, Vitrolles, Miramas), et pas Le Tampon, qui est dans les Hauts. */
  eau?: "mer" | "lac";
  /** Le vent régional nommé, au singulier et avec son article : « le mistral », « la
   *  tramontane ». Absent là où il n'y en a pas. */
  vent?: string;
  /** La COLLECTIVITÉ, pour les lignes qui n'ont pas de département du tout : la
   *  Nouvelle-Calédonie et la Polynésie française.
   *
   *  Ce n'est pas une nuance de vocabulaire. La phrase que la FAQ écrit partout ailleurs —
   *  « c'est à cette échelle départementale que sont publiées les vigilances » — y est
   *  FAUSSE : il n'y a pas de département, et les vigilances sont publiées par Météo-France
   *  Nouvelle-Calédonie et Météo-France Polynésie française à l'échelle du territoire. Le champ
   *  existe pour que la phrase change, pas pour décorer.
   *
   *  `dep` y porte alors la PROVINCE (Province Sud) ou la SUBDIVISION (Îles du Vent), qui est ce
   *  que la SERP écrit derrière le code postal, et `num` le numéro du TERRITOIRE (988, 987) —
   *  jamais accolé à la province, puisqu'il ne la désigne pas. */
  collectivite?: string;
}

/**
 * CE QUI FAIT LA MER, par façade. Une proposition, à poser derrière un tiret.
 *
 * Mesuré le 09.10.2026 : les 76 communes au bord de la mer se répartissent sur quatre climats
 * seulement — océanique 29, méditerranéen 24, tropical 21, équatorial 2 — et ces quatre-là
 * sont justement quatre mers différentes. Une seule phrase pour les quatre serait fausse
 * quelque part, et c'est exactement la faute que la réponse sur l'eau de mer avait commise
 * sous les tropiques.
 *
 * Ce qui est vrai PARTOUT est dans les gabarits : la hauteur seule ne dit rien, c'est la
 * PÉRIODE qui sépare une houle du large d'une mer levée par le vent du jour. Ce qui DIFFÈRE
 * est ici.
 *
 * Et ce qui n'est écrit nulle part : la marée. Elle déplace les bancs sur la façade atlantique
 * et ne fait rien en Méditerranée, où le marnage se compte en centimètres. Une phrase sur la
 * marée dans un gabarit commun aurait été juste à Biarritz et fausse à Sète.
 */
export const HOULE: Readonly<Partial<Record<Climat, string>>> = {
  oceanique:
    "sur cette façade les deux coexistent, une longue houle d'ouest née au large et, par-dessus, une mer courte que lève le vent côtier",
  mediterraneen:
    "ici la période reste courte presque toute l'année, faute d'un fetch assez long pour lever une houle de fond, et c'est le vent régional qui fait la mer",
  tropical:
    "ici la houle naît de dépressions lointaines et de la saison cyclonique, et elle se brise sur un récif plutôt que sur une plage en pente douce",
  equatorial:
    "ici la côte est basse et bordée de bancs de vase, si bien que la mer y est courte et chargée plutôt que creusée par une houle",
};

/**
 * « EST-CE QUE {ville} EST UNE VILLE HUMIDE ? » — ce que le mot veut dire ICI.
 *
 * MESURÉ LE 09.10.2026, et la question est posée telle quelle par Google : le bloc « Autres
 * questions » de « climat de bordeaux » demande « Est-ce que Bordeaux est une ville humide ? »,
 * celui de « climat de montpellier » « Est-ce que Montpellier est une ville humide ? », et
 * « est-ce que brest est une ville humide » renvoie « Quelle est l'humidité à Brest ? »,
 * « Est-ce qu'il pleut beaucoup à Brest ? » et « Quelle est la ville la plus humide de France ? ».
 *
 * LE MOT RECOUVRE DEUX GRANDEURS QUI NE SE SUIVENT PAS, et c'est ce que la page peut dire de
 * plus utile. Les recherches associées de Brest le montrent d'elles-mêmes : « Nombre de jours
 * de pluie par ville classement », « Classement des villes les plus pluvieuses de France », et
 * le titre en tête « Brest, la ville où il pleut le plus SOUVENT : 160 jours par an ». Brest
 * mène la fréquence et ne mène pas le cumul ; un épisode cévenol d'automne apporte à Montpellier
 * en un jour ce que Brest reçoit en un mois. Les deux villes sont « humides » dans un sens et
 * pas dans l'autre.
 *
 * Le type de climat tranche laquelle des deux on regarde — c'est donc une proposition par
 * climat, et aucune ne cite de chiffre que cette table ne porte pas.
 */
export const HUMIDITE: Readonly<Record<Climat, string>> = {
  oceanique:
    "ici c'est la FRÉQUENCE qui est forte et non le cumul : il pleut souvent et rarement beaucoup à la fois, si bien qu'une ville peut compter parmi celles où il pleut le plus de jours sans figurer parmi les plus arrosées en millimètres",
  "oceanique-altere":
    "ici la fréquence l'emporte encore sur le cumul, mais l'été s'assèche nettement à mesure qu'on s'éloigne de la côte",
  "oceanique-degrade":
    "ici ni l'une ni l'autre n'est extrême : le ciel est gris bien plus souvent qu'il ne pleut vraiment, et le total de l'année reste modeste",
  "semi-continental":
    "ici le cumul vient surtout des orages d'été, tandis que l'hiver reste sec sous des brouillards qui ne donnent pas d'eau",
  mediterraneen:
    "ici c'est l'inverse : peu de jours de pluie, mais quelques épisodes d'automne peuvent apporter en une journée ce qu'une ville de l'ouest reçoit en un mois",
  montagne:
    "ici tout dépend du versant et de l'altitude, et deux vallées voisines n'ont ni le même nombre de jours de pluie ni le même total",
  tropical:
    "ici la question se tranche par la saison : la saison des pluies apporte l'essentiel du total de l'année, la saison sèche presque rien",
  equatorial:
    "ici il pleut beaucoup ET souvent, toute l'année, avec deux maxima plutôt qu'un seul",
};

/**
 * « Y A-T-IL BEAUCOUP DE SOLEIL ? » — la seconde question du même bloc.
 *
 * Mesurée le 09.10.2026 : « Montpellier est-elle la ville la plus ensoleillée de France ? »
 * sort en « Autres questions » sur « climat de montpellier », et « Ensoleillement Brest
 * janvier 2026 » en recherche associée sur Brest.
 *
 * AUCUNE DE CES PROPOSITIONS NE CLASSE. La question appelle un palmarès — « la plus ensoleillée
 * de France » — et cette table ne porte pas d'heures d'ensoleillement : y répondre par un rang
 * serait inventer. Ce qu'elle peut dire est le MÉCANISME, c'est-à-dire pourquoi le soleil est
 * long ou court sous ce régime-là, et cela ne change pas d'un passage de robot à l'autre.
 */
export const SOLEIL: Readonly<Record<Climat, string>> = {
  oceanique:
    "le ciel y change vite, de sorte qu'une journée grise l'est rarement d'un bout à l'autre et qu'une éclaircie suit souvent l'averse",
  "oceanique-altere":
    "les éclaircies y gagnent du terrain dès qu'on quitte le littoral, et l'été y est sensiblement plus clair que la côte",
  "oceanique-degrade":
    "l'hiver y est gris sans être très pluvieux, et c'est l'été qui apporte les journées franchement claires",
  "semi-continental":
    "l'hiver y installe des brouillards que le soleil ne perce pas avant le milieu du jour, alors que l'été se dégage vite dès que le vent tombe",
  mediterraneen:
    "le soleil y est long précisément parce que la pluie y est courte, peu de jours de pluie laissant beaucoup de journées claires",
  montagne:
    "une inversion peut y laisser les hauteurs au soleil pendant que le fond de vallée reste sous la grisaille, et le versant compte autant que la saison",
  tropical:
    "le soleil y est haut toute l'année, et c'est la saison des pluies qui décide de l'après-midi plutôt que le calendrier",
  equatorial:
    "le soleil y est haut toute l'année, mais la couverture nuageuse y est fréquente et les averses se forment l'après-midi",
};

/** Clés `<cc>/<slug>` en minuscules, exactement comme city-desc-overrides : le slug est celui
 *  que slugify() produit sur le nom GeoNames de la commune. */
export const FR_VILLES: Readonly<Record<string, FrVilleFaits>> = {
  // ── Île-de-France ────────────────────────────────────────────────────────────────────────
  "fr/paris": { dep: "Paris", num: "75", cp: "75000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la cuvette de la Seine, à cent cinquante kilomètres de la Manche" },
  "fr/boulogne-billancourt": { dep: "Hauts-de-Seine", num: "92", cp: "92100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, au sud-ouest de la capitale" },
  "fr/saint-denis": { dep: "Seine-Saint-Denis", num: "93", cp: "93200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine basse qui borde la Seine au nord de Paris" },
  "fr/argenteuil": { dep: "Val-d'Oise", num: "95", cp: "95100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied des coteaux qui dominent la rive droite de la Seine" },
  "fr/montreuil": { dep: "Seine-Saint-Denis", num: "93", cp: "93100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui monte à l'est de Paris" },
  "fr/nanterre": { dep: "Hauts-de-Seine", num: "92", cp: "92000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la boucle de Seine qui ouvre l'ouest parisien" },
  "fr/vitry-sur-seine": { dep: "Val-de-Marne", num: "94", cp: "94400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, en amont de Paris" },
  "fr/creteil": { dep: "Val-de-Marne", num: "94", cp: "94000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine alluviale de la Marne, près de son confluent" },
  "fr/versailles": { dep: "Yvelines", num: "78", cp: "78000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau boisé qui ferme l'ouest de l'agglomération" },
  "fr/asnieres-sur-seine": { dep: "Hauts-de-Seine", num: "92", cp: "92600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, en aval de Paris" },
  "fr/courbevoie": { dep: "Hauts-de-Seine", num: "92", cp: "92400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "face à la Défense, dans une boucle de la Seine" },
  "fr/colombes": { dep: "Hauts-de-Seine", num: "92", cp: "92700", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine qui borde la Seine au nord-ouest de Paris" },
  "fr/aulnay-sous-bois": { dep: "Seine-Saint-Denis", num: "93", cp: "93600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "en lisière de la plaine de France, au nord-est de Paris" },
  "fr/rueil-malmaison": { dep: "Hauts-de-Seine", num: "92", cp: "92500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre la Seine et les hauteurs boisées de la Malmaison" },
  "fr/aubervilliers": { dep: "Seine-Saint-Denis", num: "93", cp: "93300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine du canal Saint-Denis, aux portes de Paris" },
  "fr/champigny-sur-marne": { dep: "Val-de-Marne", num: "94", cp: "94500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Marne, à l'est de Paris" },
  "fr/saint-maur-des-fosses": { dep: "Val-de-Marne", num: "94", cp: "94100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au creux d'un méandre de la Marne" },
  "fr/drancy": { dep: "Seine-Saint-Denis", num: "93", cp: "93700", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau découvert du nord-est parisien" },
  "fr/issy-les-moulineaux": { dep: "Hauts-de-Seine", num: "92", cp: "92130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, au pied des coteaux de Meudon" },
  "fr/levallois-perret": { dep: "Hauts-de-Seine", num: "92", cp: "92300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "contre la Seine, à la limite nord-ouest de Paris" },
  "fr/noisy-le-grand": { dep: "Seine-Saint-Denis", num: "93", cp: "93160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les coteaux qui dominent la vallée de la Marne" },
  "fr/antony": { dep: "Hauts-de-Seine", num: "92", cp: "92160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Bièvre, au sud de Paris" },
  "fr/cergy": { dep: "Val-d'Oise", num: "95", cp: "95000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une large boucle de l'Oise, à l'ouest de la plaine de France" },
  "fr/ivry-sur-seine": { dep: "Val-de-Marne", num: "94", cp: "94200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, au contact de Paris" },
  "fr/clichy": { dep: "Hauts-de-Seine", num: "92", cp: "92110", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, au nord-ouest de Paris" },
  "fr/sarcelles": { dep: "Val-d'Oise", num: "95", cp: "95200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine de France, au nord de l'agglomération" },
  "fr/villejuif": { dep: "Val-de-Marne", num: "94", cp: "94800", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui domine la vallée de la Seine au sud" },
  "fr/pantin": { dep: "Seine-Saint-Denis", num: "93", cp: "93500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "le long du canal de l'Ourcq, en bordure immédiate de Paris" },
  "fr/maisons-alfort": { dep: "Val-de-Marne", num: "94", cp: "94700", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de la Marne et de la Seine" },
  "fr/chelles": { dep: "Seine-et-Marne", num: "77", cp: "77500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Marne, au pied du bois de Chelles" },
  "fr/evry": { dep: "Essonne", num: "91", cp: "91000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive droite de la Seine, au sud de l'agglomération" },
  "fr/marne-la-vallee": { dep: "Seine-et-Marne", num: "77", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau briard, le long de la vallée de la Marne" },
  "fr/saint-quentin-en-yvelines": { dep: "Yvelines", num: "78", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau de Trappes, entre étangs et forêts de l'ouest francilien" },

  // ── Provence-Alpes-Côte d'Azur ───────────────────────────────────────────────────────────
  "fr/marseille": { dep: "Bouches-du-Rhône", num: "13", cp: "13000", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au fond d'une rade que ferment l'Estaque et les Calanques", vent: "le mistral", eau: "mer" },
  "fr/nice": { dep: "Alpes-Maritimes", num: "06", cp: "06000", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "entre la baie des Anges et les premiers contreforts du Mercantour", eau: "mer" },
  "fr/toulon": { dep: "Var", num: "83", cp: "83000", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans une rade abritée que surplombe le mont Faron", vent: "le mistral", eau: "mer" },
  "fr/aix-en-provence": { dep: "Bouches-du-Rhône", num: "13", cp: "13100", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans le bassin que domine la Sainte-Victoire, à trente kilomètres de la mer", vent: "le mistral" },
  "fr/avignon": { dep: "Vaucluse", num: "84", cp: "84000", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au débouché du couloir rhodanien, face au confluent de la Durance", vent: "le mistral" },
  "fr/antibes": { dep: "Alpes-Maritimes", num: "06", cp: "06600", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur la presqu'île qui sépare la baie des Anges du golfe Juan", eau: "mer" },
  "fr/cannes": { dep: "Alpes-Maritimes", num: "06", cp: "06400", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au creux du golfe de la Napoule, à l'abri des collines de l'Esterel", eau: "mer" },
  "fr/arles": { dep: "Bouches-du-Rhône", num: "13", cp: "13200", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "là où le Rhône se divise pour entrer en Camargue", vent: "le mistral" },
  "fr/hyeres": { dep: "Var", num: "83", cp: "83400", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "face à la rade et aux îles d'Or, au pied du massif des Maures", vent: "le mistral", eau: "mer" },
  "fr/frejus": { dep: "Var", num: "83", cp: "83600", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans la plaine de l'Argens, entre Maures et Esterel", eau: "mer" },
  "fr/menton": { dep: "Alpes-Maritimes", num: "06", cp: "06500", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans un amphithéâtre de montagnes ouvert plein sud, à la frontière italienne", eau: "mer" },
  "fr/saint-tropez": { dep: "Var", num: "83", cp: "83990", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur une pointe du golfe, adossée aux collines des Maures", vent: "le mistral", eau: "mer" },
  "fr/gap": { dep: "Hautes-Alpes", num: "05", cp: "05000", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "à sept cent cinquante mètres, dans un bassin ouvert entre Dévoluy et Durance" },
  "fr/briancon": { dep: "Hautes-Alpes", num: "05", cp: "05100", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "à mille deux cents mètres, au carrefour de cinq vallées alpines" },

  // ── Auvergne-Rhône-Alpes ─────────────────────────────────────────────────────────────────
  "fr/lyon": { dep: "Rhône", num: "69", cp: "69000", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au confluent du Rhône et de la Saône, au pied de la colline de Fourvière", vent: "la bise" },
  "fr/villeurbanne": { dep: "Rhône", num: "69", cp: "69100", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur la plaine alluviale de la rive gauche du Rhône" },
  "fr/venissieux": { dep: "Rhône", num: "69", cp: "69200", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau qui ferme l'agglomération lyonnaise au sud-est" },
  "fr/grenoble": { dep: "Isère", num: "38", cp: "38000", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond d'une cuvette qu'enferment le Vercors, la Chartreuse et Belledonne" },
  "fr/saint-etienne": { dep: "Loire", num: "42", cp: "42000", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "à cinq cents mètres, dans un couloir creusé entre le Pilat et les monts du Forez" },
  "fr/clermont-ferrand": { dep: "Puy-de-Dôme", num: "63", cp: "63000", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la plaine de la Limagne, à l'abri de la chaîne des Puys" },
  "fr/annecy": { dep: "Haute-Savoie", num: "74", cp: "74000", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à la pointe nord de son lac, entre le Semnoz et les Bornes", vent: "la bise", eau: "lac" },
  "fr/chambery": { dep: "Savoie", num: "73", cp: "73000", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la cluse qui sépare la Chartreuse des Bauges", vent: "la bise" },
  "fr/valence": { dep: "Drôme", num: "26", cp: "26000", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur la rive gauche du Rhône, là où le couloir s'ouvre vers le Midi", vent: "le mistral" },
  "fr/chamonix-mont-blanc": { dep: "Haute-Savoie", num: "74", cp: "74400", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à mille mètres, au pied du Mont-Blanc et des Aiguilles Rouges" },

  // ── Occitanie ────────────────────────────────────────────────────────────────────────────
  "fr/toulouse": { dep: "Haute-Garonne", num: "31", cp: "31000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans la plaine de la Garonne, à mi-chemin de l'Atlantique et de la Méditerranée", vent: "le vent d'autan" },
  "fr/montpellier": { dep: "Hérault", num: "34", cp: "34000", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur les collines qui dominent la plaine littorale, à dix kilomètres des étangs", vent: "la tramontane" },
  "fr/nimes": { dep: "Gard", num: "30", cp: "30000", reg: "Occitanie", climat: "mediterraneen",
    cadre: "au pied des garrigues, là où la plaine du Rhône rencontre les Cévennes", vent: "le mistral" },
  "fr/perpignan": { dep: "Pyrénées-Orientales", num: "66", cp: "66000", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans la plaine du Roussillon, entre le Canigou et la côte", vent: "la tramontane" },
  "fr/beziers": { dep: "Hérault", num: "34", cp: "34500", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur une butte qui domine l'Orb, à une quinzaine de kilomètres de la mer", vent: "la tramontane" },
  "fr/narbonne": { dep: "Aude", num: "11", cp: "11100", reg: "Occitanie", climat: "mediterraneen",
    cadre: "entre les étangs du littoral et les premiers reliefs des Corbières", vent: "la tramontane" },
  "fr/carcassonne": { dep: "Aude", num: "11", cp: "11000", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans le seuil du Lauragais, au point de bascule entre Atlantique et Méditerranée", vent: "la tramontane" },
  "fr/montauban": { dep: "Tarn-et-Garonne", num: "82", cp: "82000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur une terrasse qui domine le Tarn, en amont de son confluent avec la Garonne", vent: "le vent d'autan" },
  "fr/albi": { dep: "Tarn", num: "81", cp: "81000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au bord du Tarn, en lisière du Ségala et des contreforts du Massif central", vent: "le vent d'autan" },
  "fr/tarbes": { dep: "Hautes-Pyrénées", num: "65", cp: "65000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans la plaine de l'Adour, face à la chaîne des Pyrénées" },
  "fr/lourdes": { dep: "Hautes-Pyrénées", num: "65", cp: "65100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au débouché de la vallée du gave de Pau, au pied des Pyrénées" },

  // ── Nouvelle-Aquitaine ───────────────────────────────────────────────────────────────────
  "fr/bordeaux": { dep: "Gironde", num: "33", cp: "33000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans un méandre de la Garonne, à soixante kilomètres de l'océan" },
  "fr/merignac": { dep: "Gironde", num: "33", cp: "33700", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la terrasse qui porte l'ouest de l'agglomération bordelaise" },
  "fr/pessac": { dep: "Gironde", num: "33", cp: "33600", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "entre les graves et la lisière de la forêt des Landes" },
  "fr/limoges": { dep: "Haute-Vienne", num: "87", cp: "87000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "à trois cents mètres, sur les premiers plateaux du Limousin" },
  "fr/poitiers": { dep: "Vienne", num: "86", cp: "86000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur un promontoire du seuil qui relie le Bassin parisien à l'Aquitaine" },
  "fr/la-rochelle": { dep: "Charente-Maritime", num: "17", cp: "17000", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au fond du pertuis d'Antioche, abritée par les îles de Ré et d'Oléron", eau: "mer" },
  "fr/pau": { dep: "Pyrénées-Atlantiques", num: "64", cp: "64000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur le boulevard qui domine le gave, face au cirque des Pyrénées" },
  "fr/bayonne": { dep: "Pyrénées-Atlantiques", num: "64", cp: "64100", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au confluent de l'Adour et de la Nive, à quelques kilomètres de la côte basque", vent: "la galerne" },
  "fr/biarritz": { dep: "Pyrénées-Atlantiques", num: "64", cp: "64200", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "sur une côte rocheuse exposée plein ouest, au bout du golfe de Gascogne", vent: "la galerne", eau: "mer" },
  "fr/niort": { dep: "Deux-Sèvres", num: "79", cp: "79000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "à l'entrée du Marais poitevin, sur la Sèvre Niortaise" },
  "fr/angouleme": { dep: "Charente", num: "16", cp: "16000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur un plateau calcaire qui domine la vallée de la Charente" },
  "fr/agen": { dep: "Lot-et-Garonne", num: "47", cp: "47000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans la plaine de la Garonne, entre coteaux du Quercy et Landes" },
  "fr/arcachon": { dep: "Gironde", num: "33", cp: "33120", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au bord d'un bassin fermé par le banc d'Arguin et la dune du Pilat", eau: "mer" },
  "fr/royan": { dep: "Charente-Maritime", num: "17", cp: "17200", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "à l'embouchure de la Gironde, face à la pointe de Grave", eau: "mer" },

  // ── Bretagne ─────────────────────────────────────────────────────────────────────────────
  "fr/rennes": { dep: "Ille-et-Vilaine", num: "35", cp: "35000", reg: "Bretagne", climat: "oceanique",
    cadre: "au confluent de l'Ille et de la Vilaine, à soixante kilomètres des deux mers" },
  "fr/brest": { dep: "Finistère", num: "29", cp: "29200", reg: "Bretagne", climat: "oceanique",
    cadre: "au fond d'une rade que ferme le goulet, à la pointe ouest du continent", vent: "le suroît", eau: "mer" },
  "fr/quimper": { dep: "Finistère", num: "29", cp: "29000", reg: "Bretagne", climat: "oceanique",
    cadre: "au confluent de l'Odet et du Steïr, à l'abri des Montagnes Noires", vent: "le suroît" },
  "fr/lorient": { dep: "Morbihan", num: "56", cp: "56100", reg: "Bretagne", climat: "oceanique",
    cadre: "dans une rade où se rejoignent le Scorff et le Blavet", vent: "le suroît", eau: "mer" },
  "fr/vannes": { dep: "Morbihan", num: "56", cp: "56000", reg: "Bretagne", climat: "oceanique",
    cadre: "au fond du golfe du Morbihan, abritée de la haute mer par la presqu'île de Rhuys", eau: "mer" },
  "fr/saint-malo": { dep: "Ille-et-Vilaine", num: "35", cp: "35400", reg: "Bretagne", climat: "oceanique",
    cadre: "sur un rocher de la côte d'Émeraude, devant l'une des plus fortes marées d'Europe", eau: "mer" },
  "fr/saint-brieuc": { dep: "Côtes-d'Armor", num: "22", cp: "22000", reg: "Bretagne", climat: "oceanique",
    cadre: "au fond d'une baie largement découverte à marée basse", eau: "mer" },

  // ── Pays de la Loire ─────────────────────────────────────────────────────────────────────
  "fr/nantes": { dep: "Loire-Atlantique", num: "44", cp: "44000", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur la Loire, à cinquante kilomètres de son estuaire" },
  "fr/angers": { dep: "Maine-et-Loire", num: "49", cp: "49000", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "au bord de la Maine, dans le couloir doux que les Mauges abritent du vent d'ouest" },
  "fr/le-mans": { dep: "Sarthe", num: "72", cp: "72000", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "au confluent de la Sarthe et de l'Huisne, à la charnière du Bassin parisien" },
  "fr/saint-nazaire": { dep: "Loire-Atlantique", num: "44", cp: "44600", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "à l'embouchure de la Loire, face à l'Atlantique", eau: "mer" },
  "fr/cholet": { dep: "Maine-et-Loire", num: "49", cp: "49300", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur les hauteurs bocagères des Mauges" },
  "fr/la-roche-sur-yon": { dep: "Vendée", num: "85", cp: "85000", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur un plateau du bocage vendéen, à trente kilomètres de la côte" },
  "fr/laval": { dep: "Mayenne", num: "53", cp: "53000", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "de part et d'autre de la Mayenne, aux confins de la Bretagne et du Maine" },
  "fr/les-sables-dolonne": { dep: "Vendée", num: "85", cp: "85100", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur une baie de sable ouverte plein sud, au bord du golfe de Gascogne", eau: "mer" },

  // ── Normandie ────────────────────────────────────────────────────────────────────────────
  "fr/le-havre": { dep: "Seine-Maritime", num: "76", cp: "76600", reg: "Normandie", climat: "oceanique",
    cadre: "à l'embouchure de la Seine, sous la falaise du cap de la Hève", eau: "mer" },
  "fr/rouen": { dep: "Seine-Maritime", num: "76", cp: "76000", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "au fond d'un méandre encaissé de la Seine, entre deux lignes de coteaux" },
  "fr/caen": { dep: "Calvados", num: "14", cp: "14000", reg: "Normandie", climat: "oceanique",
    cadre: "dans la plaine de l'Orne, à quinze kilomètres de la Manche" },
  "fr/cherbourg": { dep: "Manche", num: "50", cp: "50100", reg: "Normandie", climat: "oceanique",
    cadre: "au nord du Cotentin, derrière la plus grande rade artificielle d'Europe", eau: "mer" },
  "fr/evreux": { dep: "Eure", num: "27", cp: "27000", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "dans la vallée de l'Iton, au cœur du plateau de l'Évrecin" },
  "fr/deauville": { dep: "Calvados", num: "14", cp: "14800", reg: "Normandie", climat: "oceanique",
    cadre: "sur la Côte Fleurie, à l'embouchure de la Touques", eau: "mer" },
  "fr/honfleur": { dep: "Calvados", num: "14", cp: "14600", reg: "Normandie", climat: "oceanique",
    cadre: "sur la rive sud de l'estuaire de la Seine, au pied de la côte de Grâce", eau: "mer" },
  "fr/etretat": { dep: "Seine-Maritime", num: "76", cp: "76790", reg: "Normandie", climat: "oceanique",
    cadre: "entre deux falaises de craie, sur la côte d'Albâtre", eau: "mer" },

  // ── Hauts-de-France ──────────────────────────────────────────────────────────────────────
  "fr/lille": { dep: "Nord", num: "59", cp: "59000", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine flamande, sans un relief pour l'abriter de la mer du Nord" },
  "fr/roubaix": { dep: "Nord", num: "59", cp: "59100", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant nord de la plaine lilloise, contre la frontière belge" },
  "fr/tourcoing": { dep: "Nord", num: "59", cp: "59200", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au nord de la métropole lilloise, à la lisière de la Flandre belge" },
  "fr/dunkirk": { dep: "Nord", num: "59", cp: "59140", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "derrière un cordon de dunes, en bord de mer du Nord", eau: "mer" },
  "fr/villeneuve-dascq": { dep: "Nord", num: "59", cp: "59650", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau du Mélantois, à l'est de Lille" },
  "fr/calais": { dep: "Pas-de-Calais", num: "62", cp: "62100", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "au point le plus étroit du détroit, à trente kilomètres de l'Angleterre", eau: "mer" },
  "fr/amiens": { dep: "Somme", num: "80", cp: "80000", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée humide de la Somme, au milieu du plateau picard" },
  "fr/saint-quentin": { dep: "Aisne", num: "02", cp: "02100", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte qui domine la vallée naissante de la Somme" },
  "fr/beauvais": { dep: "Oise", num: "60", cp: "60000", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au creux de la vallée du Thérain, dans le pays de Bray" },
  "fr/le-touquet-paris-plage": { dep: "Pas-de-Calais", num: "62", cp: "62520", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "entre la baie de la Canche et une forêt de pins plantée sur la dune", eau: "mer" },

  // ── Grand Est ────────────────────────────────────────────────────────────────────────────
  "fr/strasbourg": { dep: "Bas-Rhin", num: "67", cp: "67000", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la plaine du Rhin, entre Vosges et Forêt-Noire", vent: "le foehn" },
  "fr/mulhouse": { dep: "Haut-Rhin", num: "68", cp: "68100", reg: "Grand Est", climat: "semi-continental",
    cadre: "au sud de la plaine d'Alsace, à la porte de Bourgogne" },
  "fr/colmar": { dep: "Haut-Rhin", num: "68", cp: "68000", reg: "Grand Est", climat: "semi-continental",
    cadre: "à l'abri du massif vosgien, dans l'un des couloirs les plus secs du pays", vent: "le foehn" },
  "fr/metz": { dep: "Moselle", num: "57", cp: "57000", reg: "Grand Est", climat: "semi-continental",
    cadre: "au confluent de la Moselle et de la Seille, sur les côtes de Moselle" },
  "fr/nancy": { dep: "Meurthe-et-Moselle", num: "54", cp: "54000", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la vallée de la Meurthe, au pied des côtes de Moselle" },
  "fr/reims": { dep: "Marne", num: "51", cp: "51100", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "au pied de la montagne de Reims, à l'entrée de la plaine champenoise" },
  "fr/troyes": { dep: "Aube", num: "10", cp: "10000", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "dans la plaine crayeuse de la Seine, en amont des grands lacs" },
  "fr/charleville-mezieres": { dep: "Ardennes", num: "08", cp: "08000", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans un méandre de la Meuse, à l'entrée du massif ardennais" },

  // ── Bourgogne-Franche-Comté ──────────────────────────────────────────────────────────────
  "fr/dijon": { dep: "Côte-d'Or", num: "21", cp: "21000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au pied de la côte viticole, au seuil de la plaine de la Saône", vent: "la bise" },
  "fr/besancon": { dep: "Doubs", num: "25", cp: "25000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans une boucle du Doubs encerclée par les premiers plis du Jura", vent: "la bise" },
  "fr/belfort": { dep: "Territoire de Belfort", num: "90", cp: "90000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans la trouée qui sépare les Vosges du Jura" },

  // ── Centre-Val de Loire ──────────────────────────────────────────────────────────────────
  "fr/tours": { dep: "Indre-et-Loire", num: "37", cp: "37000", reg: "Centre-Val de Loire", climat: "oceanique-altere",
    cadre: "entre Loire et Cher, au cœur du val de Loire" },
  "fr/orleans": { dep: "Loiret", num: "45", cp: "45000", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au sommet de la grande boucle de la Loire, en lisière de Sologne" },
  "fr/bourges": { dep: "Cher", num: "18", cp: "18000", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur un promontoire cerné par les marais de l'Yèvre et de l'Auron" },
  "fr/chartres": { dep: "Eure-et-Loir", num: "28", cp: "28000", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au milieu de la plaine de Beauce, sans un relief à l'horizon" },

  // ── Corse ────────────────────────────────────────────────────────────────────────────────
  "fr/ajaccio": { dep: "Corse-du-Sud", num: "2A", cp: "20000", reg: "Corse", climat: "mediterraneen",
    cadre: "au fond d'un golfe ouvert à l'ouest, adossée aux montagnes de l'île", vent: "le libeccio", eau: "mer" },
  "fr/bastia": { dep: "Haute-Corse", num: "2B", cp: "20200", reg: "Corse", climat: "mediterraneen",
    cadre: "sur une côte étroite, entre la mer Tyrrhénienne et la crête du Cap Corse", vent: "le libeccio", eau: "mer" },
  "fr/porto-vecchio": { dep: "Corse-du-Sud", num: "2A", cp: "20137", reg: "Corse", climat: "mediterraneen",
    cadre: "au fond d'un golfe abrité, au pied du massif de l'Ospédale", vent: "le libeccio", eau: "mer" },
  "fr/calvi": { dep: "Haute-Corse", num: "2B", cp: "20260", reg: "Corse", climat: "mediterraneen",
    cadre: "dans une baie de la Balagne que ferme la citadelle", vent: "le libeccio", eau: "mer" },

  // ── Les départements et régions d'outre-mer ──────────────────────────────────────────────
  "re/saint-denis": { dep: "La Réunion", num: "974", cp: "97400", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte nord de l'île, au pied des remparts qui montent vers les cirques", vent: "les alizés", eau: "mer" },
  "re/saint-paul": { dep: "La Réunion", num: "974", cp: "97460", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte sous le vent, abritée des alizés par les Hauts", vent: "les alizés", eau: "mer" },
  "re/saint-pierre": { dep: "La Réunion", num: "974", cp: "97410", reg: "La Réunion", climat: "tropical",
    cadre: "au sud de l'île, sur un littoral nettement moins arrosé que la côte au vent", vent: "les alizés", eau: "mer" },
  "re/le-tampon": { dep: "La Réunion", num: "974", cp: "97430", reg: "La Réunion", climat: "tropical",
    cadre: "sur les pentes des Hauts, entre cinq cents et mille mètres d'altitude", vent: "les alizés" },
  "mq/fort-de-france": { dep: "Martinique", num: "972", cp: "97200", reg: "Martinique", climat: "tropical",
    cadre: "au fond d'une baie que domine le massif des Pitons du Carbet", vent: "les alizés", eau: "mer" },
  "gp/les-abymes": { dep: "Guadeloupe", num: "971", cp: "97139", reg: "Guadeloupe", climat: "tropical",
    cadre: "sur la plaine basse et calcaire de la Grande-Terre", vent: "les alizés", eau: "mer" },
  "gp/pointe-a-pitre": { dep: "Guadeloupe", num: "971", cp: "97110", reg: "Guadeloupe", climat: "tropical",
    cadre: "au fond du Petit Cul-de-sac Marin, entre Grande-Terre et Basse-Terre", vent: "les alizés", eau: "mer" },
  "gf/cayenne": { dep: "Guyane", num: "973", cp: "97300", reg: "Guyane", climat: "equatorial",
    cadre: "sur une presqu'île de la côte, entre l'estuaire du Mahury et celui de la Cayenne", vent: "les alizés", eau: "mer" },
  "yt/mamoudzou": { dep: "Mayotte", num: "976", cp: "97600", reg: "Mayotte", climat: "tropical",
    cadre: "face à Petite-Terre, au bord d'un lagon que ferme une longue barrière de corail", vent: "les alizés", eau: "mer" },

  // ── Charge 4 (09.10.2026) : LES DEUX COLLECTIVITÉS DU PACIFIQUE ────────────────────────
  //
  // Cinq pages, toutes dans la sitemap et toutes indexables — sondées en production le même
  // jour : 200, sans noindex, 535 à 560 Ko. Elles étaient hors de `FR_CC` et n'avaient donc en
  // français que la phrase de géométrie solaire.
  //
  // LA CONVENTION DE LA SERP EST LA MÊME, L'ÉCHELON NON. Mesuré le 09.10.2026 sur
  // « météo nouméa » (gl=nc) et « météo papeete tahiti » (gl=pf), les titres écrivent
  // exactement ce qu'ils écrivent en métropole, code postal compris — mais ce qui suit le code
  // n'est pas un département :
  //     « Meteo Nouméa (98800) - Province Sud »
  //     « Meteo Papeete (98714) - Iles du Vent (Iles de la Société) »
  //     « Météo aujourd'hui à Nouméa (98800), France »
  // D'où `dep` = la PROVINCE ou la SUBDIVISION, `reg` = le territoire, et le champ
  // `collectivite` qui dit à la FAQ de ne pas parler de département (voir frCityFaq).
  //
  // Les recherches associées ajoutent un jeton propre : « Météo NC prévision 15 jours »,
  // « Météo nc Carte », « Météo NC en direct » — le territoire s'abrège, exactement comme La
  // Réunion se cherche en « 974 ».
  //
  // LES CODES POSTAUX VIENNENT DE LA BASE DE LA POSTE, qui couvre bien les 987 et 988 (257
  // lignes). Deux communes y portent deux codes principaux, et c'est la SERP qui a tranché,
  // comme pour Aix-en-Provence et Pontoise :
  //     Punaauia   98703 / 98718 → 98718, le seul des deux que la SERP écrive.
  //     Le Mont-Dore 98809 / 98810 → 98809, écrit par La Chaîne Météo.
  // Et un avertissement qui vaut pour la suite : sur « météo punaauia », deux titres annoncent
  // « (98717) » — un code qui N'EXISTE PAS dans la base officielle. La SERP donne la
  // convention, elle ne donne pas les chiffres.
  "nc/noumea": { dep: "Province Sud", num: "988", cp: "98800", reg: "Nouvelle-Calédonie", climat: "tropical",
    collectivite: "Nouvelle-Calédonie",
    cadre: "sur la presqu'île du sud-ouest de la Grande Terre, à l'abri de la chaîne centrale", vent: "les alizés", eau: "mer" },
  "nc/mont-dore": { dep: "Province Sud", num: "988", cp: "98809", reg: "Nouvelle-Calédonie", climat: "tropical",
    collectivite: "Nouvelle-Calédonie",
    cadre: "à l'est de Nouméa, entre le littoral et les contreforts du pic du Mont-Dore", vent: "les alizés", eau: "mer" },
  "pf/papeete": { dep: "Îles du Vent", num: "987", cp: "98714", reg: "Polynésie française", climat: "tropical",
    collectivite: "Polynésie française",
    cadre: "sur la côte nord de Tahiti, entre le lagon et les premières pentes", vent: "les alizés", eau: "mer" },
  "pf/faaa": { dep: "Îles du Vent", num: "987", cp: "98704", reg: "Polynésie française", climat: "tropical",
    collectivite: "Polynésie française",
    cadre: "à l'ouest de Papeete, sur la frange côtière que longe la piste de l'aéroport", vent: "les alizés", eau: "mer" },
  "pf/punaauia": { dep: "Îles du Vent", num: "987", cp: "98718", reg: "Polynésie française", climat: "tropical",
    collectivite: "Polynésie française",
    cadre: "sur la côte ouest de Tahiti, le long d'un lagon que ferme la barrière de corail", vent: "les alizés", eau: "mer" },

  // ── Charge 3 (08.10.2026) : LE RESTE DES DROM, et c'était le plus gros trou de la table ──
  //
  // Mesuré dans la SITEMAP, pas estimé : /sitemaps/cities-0..6.xml porte 24 863 URL /weather/,
  // dont VINGT-HUIT sous reunion/, martinique/, guadeloupe/, french-guiana/ et mayotte/. La
  // table en couvrait NEUF. Les dix-neuf autres n'avaient, en français, que le paragraphe de
  // géométrie solaire — celui qui commence par la latitude et contre lequel toute cette couche
  // a été écrite. Trois d'entre elles passent les 50 000 habitants (Saint-André 58 885,
  // Saint-Louis 54 941, Saint-Laurent-du-Maroni 54 429), donc trois fois dix-neuf vues
  // secondaires indexables en plus de la page principale.
  //
  // LE `cadre` EST TIRÉ DES COORDONNÉES, pas d'un souvenir. Pour La Réunion, « au vent » et
  // « sous le vent » se lisent à la longitude et ce n'est pas un ornement : c'est le fait
  // météorologique de l'île. L'est (lon > 55,55) prend les alizés de plein fouet et reçoit
  // plusieurs fois la pluie de l'ouest (lon < 55,45), qui est abrité par les Hauts. Pour la
  // Guadeloupe, la longitude sépare de même la Grande-Terre calcaire et plate (à l'est de
  // −61,5) de la Basse-Terre volcanique (à l'ouest).
  //
  // Les codes postaux viennent de la base La Poste comme partout ailleurs, et deux d'entre eux
  // auraient été faux si on les avait devinés : Saint-Benoît est 97470 et non 97437, Saint-Leu
  // est 97436 tandis que 97424 est le Piton — qui est une page à part dans la sitemap.
  "re/saint-andre": { dep: "La Réunion", num: "974", cp: "97440", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte au vent du nord-est, dans la plaine à cannes qu'arrose la rivière du Mât", vent: "les alizés", eau: "mer" },
  "re/sainte-marie": { dep: "La Réunion", num: "974", cp: "97438", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte nord, là où la plaine littorale s'élargit devant les premières pentes", vent: "les alizés", eau: "mer" },
  "re/sainte-suzanne": { dep: "La Réunion", num: "974", cp: "97441", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte au vent, au débouché des ravines qui tombent des Hauts du nord-est", vent: "les alizés", eau: "mer" },
  "re/saint-benoit": { dep: "La Réunion", num: "974", cp: "97470", reg: "La Réunion", climat: "tropical",
    cadre: "sur la façade est, la plus arrosée de l'île parce que la plus exposée aux alizés", vent: "les alizés", eau: "mer" },
  "re/saint-joseph": { dep: "La Réunion", num: "974", cp: "97480", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte sud, au pied des ravines qui descendent du massif du volcan", vent: "les alizés", eau: "mer" },
  "re/saint-louis": { dep: "La Réunion", num: "974", cp: "97450", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte sud-ouest, au débouché de la rivière Saint-Étienne et de la route de Cilaos", vent: "les alizés", eau: "mer" },
  "re/saint-leu": { dep: "La Réunion", num: "974", cp: "97436", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte sous le vent de l'ouest, entre un lagon et des pentes qui montent d'un trait", vent: "les alizés", eau: "mer" },
  "re/piton-saint-leu": { dep: "La Réunion", num: "974", cp: "97424", reg: "La Réunion", climat: "tropical",
    cadre: "dans les Hauts de l'ouest, à quelques centaines de mètres au-dessus de son littoral", vent: "les alizés" },
  "re/la-possession": { dep: "La Réunion", num: "974", cp: "97419", reg: "La Réunion", climat: "tropical",
    cadre: "sur la côte nord-ouest, au pied des falaises que longe la route du littoral", vent: "les alizés", eau: "mer" },
  "re/le-port": { dep: "La Réunion", num: "974", cp: "97420", reg: "La Réunion", climat: "tropical",
    cadre: "dans la plaine sèche de la rivière des Galets, autour du seul port industriel de l'île", vent: "les alizés", eau: "mer" },
  "gf/saint-laurent-du-maroni": { dep: "Guyane", num: "973", cp: "97320", reg: "Guyane", climat: "equatorial",
    cadre: "sur la rive du Maroni, le fleuve qui fait la frontière avec le Suriname", vent: "les alizés" },
  "gf/kourou": { dep: "Guyane", num: "973", cp: "97310", reg: "Guyane", climat: "equatorial",
    cadre: "sur le littoral, à l'embouchure du fleuve qui lui donne son nom", vent: "les alizés", eau: "mer" },
  "gf/matoury": { dep: "Guyane", num: "973", cp: "97351", reg: "Guyane", climat: "equatorial",
    cadre: "entre savane et forêt, au pied de la montagne du Mahury", vent: "les alizés" },
  "gp/baie-mahault": { dep: "Guadeloupe", num: "971", cp: "97122", reg: "Guadeloupe", climat: "tropical",
    cadre: "sur la plaine de mangrove qui ferme l'est de la Basse-Terre", vent: "les alizés" },
  "gp/le-gosier": { dep: "Guadeloupe", num: "971", cp: "97190", reg: "Guadeloupe", climat: "tropical",
    cadre: "sur la côte sud de la Grande-Terre, face à l'îlet qui ferme sa rade", vent: "les alizés", eau: "mer" },
  "gp/sainte-anne": { dep: "Guadeloupe", num: "971", cp: "97180", reg: "Guadeloupe", climat: "tropical",
    cadre: "derrière la barrière de corail qui calme son lagon, au sud de la Grande-Terre", vent: "les alizés", eau: "mer" },
  "gp/le-moule": { dep: "Guadeloupe", num: "971", cp: "97160", reg: "Guadeloupe", climat: "tropical",
    cadre: "sur la façade atlantique de la Grande-Terre, exposée à la houle du large", vent: "les alizés", eau: "mer" },
  "gp/petit-bourg": { dep: "Guadeloupe", num: "971", cp: "97170", reg: "Guadeloupe", climat: "tropical",
    cadre: "sur la côte est de la Basse-Terre, entre le rivage et les pentes de la Soufrière", vent: "les alizés", eau: "mer" },
  "mq/le-lamentin": { dep: "Martinique", num: "972", cp: "97232", reg: "Martinique", climat: "tropical",
    cadre: "dans la plaine qui s'étale au fond de la baie de Fort-de-France", vent: "les alizés" },
  "mq/le-robert": { dep: "Martinique", num: "972", cp: "97231", reg: "Martinique", climat: "tropical",
    cadre: "sur la côte atlantique, dans une baie semée d'îlets que protège la barrière de corail", vent: "les alizés", eau: "mer" },

  // ── Charge 2 (05.10.2026) : le reste de la liste committée des 200 premiers lieux français.
  // Ordre de population décroissante ; la liste s'arrête à 42 294 habitants (Gennevilliers),
  // c'est sa borne et non la nôtre.
  "fr/cergy-pontoise": { dep: "Val-d'Oise", num: "95", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les coteaux qui dominent la confluence de l'Oise et de la Viosne" },
  "fr/la-seyne-sur-mer": { dep: "Var", num: "83", cp: "83500", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur la rive ouest de la rade de Toulon, au pied du cap Sicié", vent: "le mistral", eau: "mer" },
  "fr/neuilly-sur-seine": { dep: "Hauts-de-Seine", num: "92", cp: "92200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre le bois de Boulogne et un méandre de la Seine" },
  "fr/sartrouville": { dep: "Yvelines", num: "78", cp: "78500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive droite de la Seine, face à la boucle de Montesson" },
  "fr/meaux": { dep: "Seine-et-Marne", num: "77", cp: "77100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans un méandre de la Marne, au cœur de la plaine briarde" },
  "fr/blois": { dep: "Loir-et-Cher", num: "41", cp: "41000", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur un coteau de la rive droite de la Loire, entre Beauce et Sologne" },
  "fr/brive-la-gaillarde": { dep: "Corrèze", num: "19", cp: "19100", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans un bassin ouvert que traverse la Corrèze, au pied des causses" },
  "fr/chateauroux": { dep: "Indre", num: "36", cp: "36000", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au bord de l'Indre, entre la Champagne berrichonne et les étangs de la Brenne" },
  "fr/fontenay-sous-bois": { dep: "Val-de-Marne", num: "94", cp: "94120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui borde le bois de Vincennes à l'est" },
  "fr/clamart": { dep: "Hauts-de-Seine", num: "92", cp: "92140", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les pentes boisées qui dominent la vallée de la Bièvre" },
  "fr/chalons-en-champagne": { dep: "Marne", num: "51", cp: "51000", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "au bord de la Marne, au milieu de la plaine crayeuse de Champagne" },
  "fr/bondy": { dep: "Seine-Saint-Denis", num: "93", cp: "93140", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "le long du canal de l'Ourcq, en lisière de l'ancienne forêt de Bondy" },
  "fr/le-blanc-mesnil": { dep: "Seine-Saint-Denis", num: "93", cp: "93150", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine ouverte qui porte l'aérodrome du Bourget" },
  "fr/grasse": { dep: "Alpes-Maritimes", num: "06", cp: "06130", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "en balcon sur les préalpes, à trois cent cinquante mètres au-dessus du littoral" },
  "fr/sevran": { dep: "Seine-Saint-Denis", num: "93", cp: "93270", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre le canal de l'Ourcq et les étangs de la plaine de France" },
  "fr/castres": { dep: "Tarn", num: "81", cp: "81100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au bord de l'Agout, au pied de la Montagne Noire", vent: "le vent d'autan" },
  "fr/chalon-sur-saone": { dep: "Saône-et-Loire", num: "71", cp: "71100", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans la plaine de la Saône, au débouché de la côte chalonnaise", vent: "la bise" },
  "fr/arras": { dep: "Pas-de-Calais", num: "62", cp: "62000", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au contact de l'Artois crayeux et de la plaine de la Scarpe" },
  "fr/boulogne-sur-mer": { dep: "Pas-de-Calais", num: "62", cp: "62200", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "au creux d'une vallée qui débouche sur la Manche, sous les falaises du Boulonnais", eau: "mer" },
  "fr/cagnes-sur-mer": { dep: "Alpes-Maritimes", num: "06", cp: "06800", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "entre l'embouchure du Loup et les collines qui dominent la baie", eau: "mer" },
  "fr/saint-herblain": { dep: "Loire-Atlantique", num: "44", cp: "44800", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur le plateau qui borde la Loire à l'ouest de Nantes" },
  "fr/douai": { dep: "Nord", num: "59", cp: "59500", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Scarpe canalisée, dans la plaine du bassin minier" },
  "fr/epinay-sur-seine": { dep: "Seine-Saint-Denis", num: "93", cp: "93800", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, au nord de la plaine Saint-Denis" },
  "fr/vincennes": { dep: "Val-de-Marne", num: "94", cp: "94300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "contre le bois de Vincennes, à la porte est de la capitale" },
  "fr/martigues": { dep: "Bouches-du-Rhône", num: "13", cp: "13500", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "entre l'étang de Berre et la mer, de part et d'autre du canal de Caronte", vent: "le mistral", eau: "mer" },
  "fr/bourg-en-bresse": { dep: "Ain", num: "01", cp: "01000", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la plaine de la Bresse, à l'ouest des premiers chaînons du Jura", vent: "la bise" },
  "fr/bobigny": { dep: "Seine-Saint-Denis", num: "93", cp: "93000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau que longe le canal de l'Ourcq, au nord-est de la capitale" },
  "fr/montlucon": { dep: "Allier", num: "03", cp: "03100", reg: "Auvergne-Rhône-Alpes", climat: "oceanique-altere",
    cadre: "au bord du Cher, à la bordure nord-ouest du Massif central" },
  "fr/aubagne": { dep: "Bouches-du-Rhône", num: "13", cp: "13400", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans la vallée de l'Huveaune, entre le Garlaban et la Sainte-Baume", vent: "le mistral" },
  "fr/valenciennes": { dep: "Nord", num: "59", cp: "59300", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de l'Escaut et de la Rhonelle, dans la plaine du Hainaut" },
  "fr/suresnes": { dep: "Hauts-de-Seine", num: "92", cp: "92150", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied du mont Valérien, sur une rive concave de la Seine" },
  "fr/meudon": { dep: "Hauts-de-Seine", num: "92", cp: "92190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les coteaux boisés qui dominent la Seine au sud-ouest de la capitale" },
  "fr/istres": { dep: "Bouches-du-Rhône", num: "13", cp: "13800", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur la rive ouest de l'étang de Berre, entre lagune et plateau de la Crau", vent: "le mistral" },
  "fr/thionville": { dep: "Moselle", num: "57", cp: "57100", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la Moselle, en aval de Metz et près de la frontière luxembourgeoise" },
  "fr/mantes-la-jolie": { dep: "Yvelines", num: "78", cp: "78200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une large boucle de la Seine, à la limite du Vexin" },
  "fr/compiegne": { dep: "Oise", num: "60", cp: "60200", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de l'Oise et de l'Aisne, en lisière d'une grande forêt" },
  "fr/nevers": { dep: "Nièvre", num: "58", cp: "58000", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "au confluent de la Loire et de la Nièvre, face au Val de Loire" },
  "fr/le-cannet": { dep: "Alpes-Maritimes", num: "06", cp: "06110", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur les collines en terrasses qui dominent la baie de Cannes" },
  "fr/wattrelos": { dep: "Nord", num: "59", cp: "59150", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine de la Lys, contre la frontière belge" },
  "fr/caluire-et-cuire": { dep: "Rhône", num: "69", cp: "69300", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau qui domine au nord le confluent du Rhône et de la Saône", vent: "la bise" },
  "fr/talence": { dep: "Gironde", num: "33", cp: "33400", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur les graves, au sud immédiat de l'agglomération bordelaise" },
  "fr/ales": { dep: "Gard", num: "30", cp: "30100", reg: "Occitanie", climat: "mediterraneen",
    cadre: "au bord du Gardon, à la porte des Cévennes" },
  "fr/gennevilliers": { dep: "Hauts-de-Seine", num: "92", cp: "92230", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la boucle nord de la Seine, autour du port fluvial" },

  // ── Charge 3 (05.10.2026) : le reste de la liste de la sitemap, par ordre alphabétique.
  "fr/abbeville": { dep: "Somme", num: "80", cp: "80100", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "au bord de la Somme canalisée, à une vingtaine de kilomètres de la baie" },
  "fr/agde": { dep: "Hérault", num: "34", cp: "34300", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur l'Hérault, au pied d'un ancien volcan et au bord du golfe du Lion", vent: "la tramontane", eau: "mer" },
  "fr/aix-les-bains": { dep: "Savoie", num: "73", cp: "73100", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au bord du lac du Bourget, au pied du mont Revard", vent: "la bise", eau: "lac" },
  "fr/alencon": { dep: "Orne", num: "61", cp: "61000", reg: "Normandie", climat: "oceanique",
    cadre: "au bord de la Sarthe, entre le bocage normand et les collines du Perche" },
  "fr/alfortville": { dep: "Val-de-Marne", num: "94", cp: "94140", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la langue de terre que la Seine et la Marne enserrent avant leur confluent" },
  "fr/anglet": { dep: "Pyrénées-Atlantiques", num: "64", cp: "64600", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "entre l'embouchure de l'Adour et les plages de la côte basque", vent: "la galerne", eau: "mer" },
  "fr/annemasse": { dep: "Haute-Savoie", num: "74", cp: "74100", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la plaine du Genevois, adossée au Salève et contre la frontière suisse", vent: "la bise" },
  "fr/armentieres": { dep: "Nord", num: "59", cp: "59280", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la Lys, là où la plaine flamande passe en Belgique sans changer de relief" },
  "fr/athis-mons": { dep: "Essonne", num: "91", cp: "91200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau qui domine le confluent de la Seine et de l'Orge" },
  "fr/auch": { dep: "Gers", num: "32", cp: "32000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur une butte qui domine le Gers, au cœur des coteaux gascons", vent: "le vent d'autan" },
  "fr/aurillac": { dep: "Cantal", num: "15", cp: "15000", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à six cents mètres, dans le bassin de la Jordanne au pied du massif cantalien" },
  "fr/auxerre": { dep: "Yonne", num: "89", cp: "89000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "sur un coteau de l'Yonne, à l'entrée des vignobles de basse Bourgogne" },
  "fr/bagneux": { dep: "Hauts-de-Seine", num: "92", cp: "92220", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau calcaire qui ferme la capitale au sud" },
  "fr/bagnolet": { dep: "Seine-Saint-Denis", num: "93", cp: "93170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la pente qui monte vers le plateau de Romainville" },
  "fr/beaune": { dep: "Côte-d'Or", num: "21", cp: "21200", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au milieu des coteaux viticoles, là où la côte s'abaisse vers la plaine", vent: "la bise" },
  "fr/begles": { dep: "Gironde", num: "33", cp: "33130", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la rive gauche de la Garonne, en aval des anciens marais bordelais" },
  "fr/bergerac": { dep: "Dordogne", num: "24", cp: "24100", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au bord de la Dordogne, entre vignobles et coteaux du Périgord" },
  "fr/bethune": { dep: "Pas-de-Calais", num: "62", cp: "62400", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte au milieu des marais de la Lawe, en plein bassin minier" },
  "fr/bezons": { dep: "Val-d'Oise", num: "95", cp: "95870", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, à la charnière du Val-d'Oise et des Hauts-de-Seine" },
  "fr/blagnac": { dep: "Haute-Garonne", num: "31", cp: "31700", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur la rive gauche de la Garonne, au nord-ouest de l'agglomération toulousaine", vent: "le vent d'autan" },
  "fr/bois-colombes": { dep: "Hauts-de-Seine", num: "92", cp: "92270", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau sans relief qui sépare deux boucles de la Seine" },
  "fr/bretigny-sur-orge": { dep: "Essonne", num: "91", cp: "91220", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de l'Orge, au sud du plateau de Hurepoix" },
  "fr/bron": { dep: "Rhône", num: "69", cp: "69500", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau sec qui domine la plaine de l'est lyonnais", vent: "la bise" },
  "fr/bruay-la-buissiere": { dep: "Pas-de-Calais", num: "62", cp: "62700", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au pied des collines de l'Artois, sur l'ancien bassin houiller" },
  "fr/brunoy": { dep: "Essonne", num: "91", cp: "91800", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de l'Yerres, en lisière de la forêt de Sénart" },
  "fr/cachan": { dep: "Val-de-Marne", num: "94", cp: "94230", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au fond de la vallée de la Bièvre, sous l'aqueduc qui la franchit" },
  "fr/cahors": { dep: "Lot", num: "46", cp: "46000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans un méandre serré du Lot, cerné par les causses" },
  "fr/cambrai": { dep: "Nord", num: "59", cp: "59400", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au bord de l'Escaut naissant, au milieu du plateau crayeux du Cambrésis" },
  "fr/carpentras": { dep: "Vaucluse", num: "84", cp: "84200", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans la plaine du Comtat, au pied du mont Ventoux", vent: "le mistral" },
  "fr/cavaillon": { dep: "Vaucluse", num: "84", cp: "84300", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au bord de la Durance, sous la barre rocheuse du Luberon", vent: "le mistral" },
  "fr/cenon": { dep: "Gironde", num: "33", cp: "33150", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur le coteau de la rive droite de la Garonne, face au centre de Bordeaux" },
  "fr/champs-sur-marne": { dep: "Seine-et-Marne", num: "77", cp: "77420", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre la Marne et son bois, à la pointe ouest de la Brie" },
  "fr/charenton-le-pont": { dep: "Val-de-Marne", num: "94", cp: "94220", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre le bois de Vincennes et le port fluvial de la Seine" },
  "fr/chatellerault": { dep: "Vienne", num: "86", cp: "86100", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "de part et d'autre de la Vienne, au nord du seuil du Poitou" },
  "fr/chatenay-malabry": { dep: "Hauts-de-Seine", num: "92", cp: "92290", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "en lisière de la forêt de Verrières, sur le plateau du sud parisien" },

  // ── Charge 4 (05.10.2026)
  "fr/chatillon": { dep: "Hauts-de-Seine", num: "92", cp: "92320", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la hauteur qui sépare la vallée de la Bièvre du val de Seine" },
  "fr/chatou": { dep: "Yvelines", num: "78", cp: "78400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, face à l'île des Impressionnistes" },
  "fr/chaumont": { dep: "Haute-Marne", num: "52", cp: "52000", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur un éperon entre la Marne et la Suize, à trois cents mètres" },
  "fr/choisy-le-roi": { dep: "Val-de-Marne", num: "94", cp: "94600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, entre le fleuve et la plaine de Thiais" },
  "fr/clichy-sous-bois": { dep: "Seine-Saint-Denis", num: "93", cp: "93390", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la butte boisée de l'Aulnoye, au-dessus de la plaine de l'est" },
  "fr/colomiers": { dep: "Haute-Garonne", num: "31", cp: "31770", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur la terrasse qui porte l'ouest de l'agglomération toulousaine", vent: "le vent d'autan" },
  "fr/combs-la-ville": { dep: "Seine-et-Marne", num: "77", cp: "77380", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau briard, là où l'Yerres quitte les bois" },
  "fr/conflans-sainte-honorine": { dep: "Yvelines", num: "78", cp: "78700", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de la Seine et de l'Oise, sur un coteau qui domine les deux" },
  "fr/corbeil-essonnes": { dep: "Essonne", num: "91", cp: "91100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de la Seine et de l'Essonne, au pied du plateau de Brie" },
  "fr/cormeilles-en-parisis": { dep: "Val-d'Oise", num: "95", cp: "95240", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la butte gypseuse du Parisis, au-dessus de la plaine de la Seine" },
  "fr/coudekerque-branche": { dep: "Nord", num: "59", cp: "59210", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "dans les wateringues, sur la plaine maritime flamande", eau: "mer" },
  "fr/creil": { dep: "Oise", num: "60", cp: "60100", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans une trouée de l'Oise, entre les massifs forestiers du Valois" },
  "fr/dax": { dep: "Landes", num: "40", cp: "40100", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au bord de l'Adour, au milieu de la forêt landaise" },
  "fr/decines-charpieu": { dep: "Rhône", num: "69", cp: "69150", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur la plaine caillouteuse que le Rhône a laissée à l'est de Lyon", vent: "la bise" },
  "fr/dieppe": { dep: "Seine-Maritime", num: "76", cp: "76200", reg: "Normandie", climat: "oceanique",
    cadre: "au débouché d'une vallée dans la falaise de la côte d'Albâtre", eau: "mer" },
  "fr/dole": { dep: "Jura", num: "39", cp: "39100", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "sur un coteau au-dessus du Doubs, à l'entrée du Jura" },
  "fr/draguignan": { dep: "Var", num: "83", cp: "83300", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans une cuvette de l'arrière-pays varois, au pied des roches blanches", vent: "le mistral" },
  "fr/draveil": { dep: "Essonne", num: "91", cp: "91210", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre la Seine et la forêt de Sénart, sur la terrasse alluviale" },
  "fr/dreux": { dep: "Eure-et-Loir", num: "28", cp: "28100", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au bord de la Blaise, à la limite du Thymerais et de la Beauce" },
  "fr/eaubonne": { dep: "Val-d'Oise", num: "95", cp: "95600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied de la butte boisée de Montmorency" },
  "fr/echirolles": { dep: "Isère", num: "38", cp: "38130", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la cuvette grenobloise, sur la rive gauche du Drac" },
  "fr/elancourt": { dep: "Yvelines", num: "78", cp: "78990", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le rebord ouest du plateau, au-dessus de la plaine de Neauphle" },
  "fr/epernay": { dep: "Marne", num: "51", cp: "51200", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Marne, entre deux coteaux plantés de vigne" },
  "fr/epinal": { dep: "Vosges", num: "88", cp: "88000", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la Moselle, à l'entrée des Vosges gréseuses" },
  "fr/ermont": { dep: "Val-d'Oise", num: "95", cp: "95120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant nord de la butte de Montmorency" },
  "fr/etampes": { dep: "Essonne", num: "91", cp: "91150", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Juine, au sud du plateau beauceron" },
  "fr/fecamp": { dep: "Seine-Maritime", num: "76", cp: "76400", reg: "Normandie", climat: "oceanique",
    cadre: "au fond d'une valleuse ouverte dans la falaise de craie", eau: "mer" },
  "fr/fontaine": { dep: "Isère", num: "38", cp: "38600", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur la rive droite du Drac, au pied des contreforts du Vercors" },
  "fr/fontenay-aux-roses": { dep: "Hauts-de-Seine", num: "92", cp: "92260", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre le parc de Sceaux et les hauteurs du sud-ouest parisien" },
  "fr/fougeres": { dep: "Ille-et-Vilaine", num: "35", cp: "35300", reg: "Bretagne", climat: "oceanique",
    cadre: "sur un promontoire de schiste au-dessus du Nançon, en lisière de forêt" },
  "fr/franconville": { dep: "Val-d'Oise", num: "95", cp: "95130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine qui s'étend entre la butte de Cormeilles et la forêt de Montmorency" },
  "fr/fresnes": { dep: "Val-de-Marne", num: "94", cp: "94260", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui porte la rive gauche de la Bièvre" },
  "fr/frontignan": { dep: "Hérault", num: "34", cp: "34110", reg: "Occitanie", climat: "mediterraneen",
    cadre: "entre l'étang de Thau et la mer, au pied du massif de la Gardiole", vent: "la tramontane", eau: "mer" },
  "fr/gagny": { dep: "Seine-Saint-Denis", num: "93", cp: "93220", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les coteaux de la Dhuis, au-dessus de la vallée de la Marne" },

  // ── Charge 5 (05.10.2026)
  "fr/garges-les-gonesse": { dep: "Val-d'Oise", num: "95", cp: "95140", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine du Croult, au nord-est de la plaine de France" },
  "fr/gif-sur-yvette": { dep: "Essonne", num: "91", cp: "91190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au creux de la vallée de l'Yvette, sous le plateau de Saclay" },
  "fr/gonesse": { dep: "Val-d'Oise", num: "95", cp: "95500", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau découvert qui porte les pistes de Roissy" },
  "fr/goussainville": { dep: "Val-d'Oise", num: "95", cp: "95190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les terres céréalières ouvertes au nord de l'aéroport" },
  "fr/gradignan": { dep: "Gironde", num: "33", cp: "33170", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans la vallée de l'Eau Bourde, à la lisière du massif landais" },
  "fr/grande-synthe": { dep: "Nord", num: "59", cp: "59760", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "entre les bassins du port et les prairies humides de l'arrière-pays", eau: "mer" },
  "fr/grigny": { dep: "Essonne", num: "91", cp: "91350", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord des étangs de la Seine, sur le coteau de l'Orge" },
  "fr/guyancourt": { dep: "Yvelines", num: "78", cp: "78280", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau découvert qui descend vers l'étang de la Minière" },
  "fr/haguenau": { dep: "Bas-Rhin", num: "67", cp: "67500", reg: "Grand Est", climat: "semi-continental",
    cadre: "en bordure d'une grande forêt, sur la Moder au nord de la plaine d'Alsace" },
  "fr/hazebrouck": { dep: "Nord", num: "59", cp: "59190", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au milieu de la plaine flamande, entre les monts de Flandre et les marais" },
  "fr/henin-beaumont": { dep: "Pas-de-Calais", num: "62", cp: "62110", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine de la Deûle, au cœur de l'ancien bassin houiller" },
  "fr/herblay-sur-seine": { dep: "Val-d'Oise", num: "95", cp: "95220", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau qui surplombe une boucle de la Seine en aval de la capitale" },
  "fr/herouville-saint-clair": { dep: "Calvados", num: "14", cp: "14200", reg: "Normandie", climat: "oceanique",
    cadre: "sur le plateau qui domine l'Orne au nord-est de Caen" },
  "fr/houilles": { dep: "Yvelines", num: "78", cp: "78800", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine sableuse qui borde la boucle de Sartrouville" },
  "fr/illkirch-graffenstaden": { dep: "Bas-Rhin", num: "67", cp: "67400", reg: "Grand Est", climat: "semi-continental",
    cadre: "entre l'Ill et le canal du Rhône au Rhin, au sud de Strasbourg" },
  "fr/joue-les-tours": { dep: "Indre-et-Loire", num: "37", cp: "37300", reg: "Centre-Val de Loire", climat: "oceanique-altere",
    cadre: "sur la rive gauche du Cher, face aux coteaux tourangeaux" },
  "fr/la-ciotat": { dep: "Bouches-du-Rhône", num: "13", cp: "13600", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans une baie que ferme le Bec de l'Aigle, au pied des falaises Soubeyranes", vent: "le mistral", eau: "mer" },
  "fr/la-courneuve": { dep: "Seine-Saint-Denis", num: "93", cp: "93120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur les anciennes terres maraîchères de la plaine du Bourget" },
  "fr/la-garde": { dep: "Var", num: "83", cp: "83130", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au pied d'un piton basaltique, à l'est de la rade de Toulon", vent: "le mistral" },
  "fr/la-garenne-colombes": { dep: "Hauts-de-Seine", num: "92", cp: "92250", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la hauteur légère qui domine la boucle de Courbevoie" },
  "fr/la-madeleine": { dep: "Nord", num: "59", cp: "59110", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Deûle, au nord immédiat de Lille" },
  "fr/la-teste-de-buch": { dep: "Gironde", num: "33", cp: "33260", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "sur la rive sud du bassin d'Arcachon, adossée à la grande dune", eau: "mer" },
  "fr/la-valette-du-var": { dep: "Var", num: "83", cp: "83160", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au pied du mont Coudon, dans la dépression qui borde la rade", vent: "le mistral" },
  "fr/lambersart": { dep: "Nord", num: "59", cp: "59130", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau de la Deûle, à l'ouest de la métropole lilloise" },
  "fr/lanester": { dep: "Morbihan", num: "56", cp: "56600", reg: "Bretagne", climat: "oceanique",
    cadre: "sur la rive droite du Scorff, face au port de Lorient", vent: "le suroît" },
  "fr/laon": { dep: "Aisne", num: "02", cp: "02000", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte-témoin qui domine la plaine de cent mètres" },
  "fr/le-bouscat": { dep: "Gironde", num: "33", cp: "33110", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur le plateau de graves qui prolonge Bordeaux vers le nord" },
  "fr/le-chesnay": { dep: "Yvelines", num: "78", cp: "78150", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord du parc de Versailles, sur le versant nord du plateau" },
  "fr/le-creusot": { dep: "Saône-et-Loire", num: "71", cp: "71200", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans une cuvette des monts du Morvan oriental" },
  "fr/le-grand-quevilly": { dep: "Seine-Maritime", num: "76", cp: "76120", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "dans la boucle industrielle de la Seine, au sud-ouest de Rouen" },
  "fr/le-kremlin-bicetre": { dep: "Val-de-Marne", num: "94", cp: "94270", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le rebord du plateau, juste au sud de la porte d'Italie" },
  "fr/le-mee-sur-seine": { dep: "Seine-et-Marne", num: "77", cp: "77350", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, en amont de la forêt de Fontainebleau" },
  "fr/le-perreux-sur-marne": { dep: "Val-de-Marne", num: "94", cp: "94170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre deux bras de la Marne, sur la terrasse qui les sépare" },
  "fr/le-petit-quevilly": { dep: "Seine-Maritime", num: "76", cp: "76140", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, au pied des coteaux rouennais" },
  "fr/le-plessis-robinson": { dep: "Hauts-de-Seine", num: "92", cp: "92350", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la hauteur boisée qui porte la coulée verte du sud parisien" },

  // ── Charge 6 (05.10.2026)
  "fr/le-puy-en-velay": { dep: "Haute-Loire", num: "43", cp: "43000", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans un bassin volcanique hérissé de pitons, à plus de six cents mètres" },
  "fr/lens": { dep: "Pas-de-Calais", num: "62", cp: "62300", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au milieu de l'ancien bassin minier, sur la plaine de la Souchez" },
  "fr/les-mureaux": { dep: "Yvelines", num: "78", cp: "78130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, face aux coteaux du Vexin" },
  "fr/les-ulis": { dep: "Essonne", num: "91", cp: "91940", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le rebord du plateau de Courtabœuf, au-dessus des vallées" },
  "fr/lhay-les-roses": { dep: "Val-de-Marne", num: "94", cp: "94240", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au milieu du plateau de Longboyau, au sud de la capitale" },
  "fr/libourne": { dep: "Gironde", num: "33", cp: "33500", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au confluent de la Dordogne et de l'Isle, au pied du vignoble" },
  "fr/lievin": { dep: "Pas-de-Calais", num: "62", cp: "62800", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au pied de la colline de Notre-Dame-de-Lorette, sur un ancien carreau de fosse" },
  "fr/lisieux": { dep: "Calvados", num: "14", cp: "14100", reg: "Normandie", climat: "oceanique",
    cadre: "dans la vallée de la Touques, au cœur du pays d'Auge" },
  "fr/livry-gargan": { dep: "Seine-Saint-Denis", num: "93", cp: "93190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la pente qui monte de la plaine vers le plateau d'Aulnay" },
  "fr/lomme": { dep: "Nord", num: "59", cp: "59160", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "entre le canal de la Deûle et les champs du pays des Weppes" },
  "fr/loos": { dep: "Nord", num: "59", cp: "59120", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "au sud de Lille, sur le rebord des terres basses de la Deûle" },
  "fr/lormont": { dep: "Gironde", num: "33", cp: "33310", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la falaise calcaire qui domine la Garonne en aval de Bordeaux" },
  "fr/lunel": { dep: "Hérault", num: "34", cp: "34400", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans la plaine du Vidourle, entre garrigue et étangs du littoral", vent: "la tramontane" },
  "fr/macon": { dep: "Saône-et-Loire", num: "71", cp: "71000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "sur la rive droite de la Saône, au pied des roches du Mâconnais", vent: "la bise" },
  "fr/maisons-laffitte": { dep: "Yvelines", num: "78", cp: "78600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, au bord de la forêt de Saint-Germain" },
  "fr/malakoff": { dep: "Hauts-de-Seine", num: "92", cp: "92240", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur d'anciennes carrières, contre la porte de Vanves" },
  "fr/marcq-en-baroeul": { dep: "Nord", num: "59", cp: "59700", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine de la Marque, au nord-est de Lille" },
  "fr/marignane": { dep: "Bouches-du-Rhône", num: "13", cp: "13700", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur la rive nord de l'étang de Berre, au pied de la chaîne de l'Estaque", vent: "le mistral" },
  "fr/massy": { dep: "Essonne", num: "91", cp: "91300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Bièvre naissante, au sud du plateau de Saclay" },
  "fr/maubeuge": { dep: "Nord", num: "59", cp: "59600", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la Sambre, à l'entrée de l'Avesnois bocager" },
  "fr/melun": { dep: "Seine-et-Marne", num: "77", cp: "77000", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "à cheval sur la Seine et son île, au contact de la Brie et du Gâtinais" },
  "fr/meyzieu": { dep: "Rhône", num: "69", cp: "69330", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "près du canal de Jonage et de son plan d'eau, à l'est de l'agglomération", vent: "la bise" },
  "fr/millau": { dep: "Aveyron", num: "12", cp: "12100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au confluent du Tarn et de la Dourbie, entre deux causses" },
  "fr/miramas": { dep: "Bouches-du-Rhône", num: "13", cp: "13140", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur le rebord de la Crau, au nord-ouest de l'étang de Berre", vent: "le mistral" },
  "fr/mons-en-baroeul": { dep: "Nord", num: "59", cp: "59370", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la butte qui domine la vallée de la Marque à l'est de Lille" },
  "fr/mont-de-marsan": { dep: "Landes", num: "40", cp: "40000", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au confluent du Midou et de la Douze, là où naît la Midouze" },
  "fr/mont-saint-aignan": { dep: "Seine-Maritime", num: "76", cp: "76130", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "sur le plateau nord qui surplombe la vallée de Rouen" },
  "fr/montbeliard": { dep: "Doubs", num: "25", cp: "25200", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au confluent de l'Allan et de la Lizaine, dans la trouée de Belfort" },
  "fr/montelimar": { dep: "Drôme", num: "26", cp: "26200", reg: "Auvergne-Rhône-Alpes", climat: "mediterraneen",
    cadre: "dans le couloir rhodanien, là où la végétation méditerranéenne commence", vent: "le mistral" },
  "fr/montfermeil": { dep: "Seine-Saint-Denis", num: "93", cp: "93370", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la hauteur boisée qui domine la vallée de l'Ourcq" },
  "fr/montgeron": { dep: "Essonne", num: "91", cp: "91230", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau qui descend de Sénart vers la Seine" },
  "fr/montigny-le-bretonneux": { dep: "Yvelines", num: "78", cp: "78180", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "en bordure de l'étang et de sa réserve d'oiseaux, sur le plateau" },
  "fr/montigny-les-metz": { dep: "Moselle", num: "57", cp: "57950", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la rive gauche de la Moselle, au sud immédiat de Metz" },
  "fr/montrouge": { dep: "Hauts-de-Seine", num: "92", cp: "92120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "juste au-delà de la porte d'Orléans, sur le rebord du plateau" },
  "fr/moulins": { dep: "Allier", num: "03", cp: "03000", reg: "Auvergne-Rhône-Alpes", climat: "oceanique-altere",
    cadre: "au bord de l'Allier, au contact du Bourbonnais et de ses bocages" },

  // ── Charge 7 (06.10.2026)
  "fr/muret": { dep: "Haute-Garonne", num: "31", cp: "31600", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au confluent de la Garonne et de la Louge, au sud de Toulouse", vent: "le vent d'autan" },
  "fr/neuilly-sur-marne": { dep: "Seine-Saint-Denis", num: "93", cp: "93330", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive droite de la Marne, bien en amont de son confluent" },
  "fr/nogent-sur-marne": { dep: "Val-de-Marne", num: "94", cp: "94130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau qui domine la Marne, à l'orée du bois de Vincennes" },
  "fr/noisy-le-sec": { dep: "Seine-Saint-Denis", num: "93", cp: "93130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine ferroviaire au nord-est de la capitale" },
  "fr/olivet": { dep: "Loiret", num: "45", cp: "45160", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au bord du Loiret, dans sa courte vallée de sources" },
  "fr/orange": { dep: "Vaucluse", num: "84", cp: "84100", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur le seuil où la plaine du Comtat s'ouvre vers le nord", vent: "le mistral" },
  "fr/orvault": { dep: "Loire-Atlantique", num: "44", cp: "44700", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur les coteaux du Cens, au nord-ouest de Nantes" },
  "fr/oullins": { dep: "Rhône", num: "69", cp: "69600", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au confluent de l'Yzeron et du Rhône, au sud de Lyon", vent: "la bise" },
  "fr/oyonnax": { dep: "Ain", num: "01", cp: "01100", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans une combe du haut Jura, entre deux versants boisés" },
  "fr/ozoir-la-ferriere": { dep: "Seine-et-Marne", num: "77", cp: "77330", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau de la Brie, en lisière de la forêt d'Armainvilliers" },
  "fr/palaiseau": { dep: "Essonne", num: "91", cp: "91120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant qui monte de l'Yvette au plateau de Saclay" },
  "fr/perigueux": { dep: "Dordogne", num: "24", cp: "24000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans un méandre de l'Isle, au cœur du Périgord blanc" },
  "fr/pierrefitte-sur-seine": { dep: "Seine-Saint-Denis", num: "93", cp: "93380", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine basse qui s'étend au nord de Saint-Denis" },
  "fr/plaisir": { dep: "Yvelines", num: "78", cp: "78370", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau boisé entre la plaine de Versailles et les Clayes" },
  "fr/poissy": { dep: "Yvelines", num: "78", cp: "78300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, là où la vallée s'élargit vers le Mantois" },
  "fr/pontault-combault": { dep: "Seine-et-Marne", num: "77", cp: "77340", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau briard, entre deux massifs forestiers" },
  "fr/pontoise": { dep: "Val-d'Oise", num: "95", cp: "95300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur un coteau au-dessus de l'Oise, à l'entrée du Vexin français" },
  "fr/puteaux": { dep: "Hauts-de-Seine", num: "92", cp: "92800", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive concave de la Seine, au pied des tours de la Défense" },
  "fr/rambouillet": { dep: "Yvelines", num: "78", cp: "78120", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au milieu d'une grande forêt, sur le plateau sableux de l'Yveline" },
  "fr/reze": { dep: "Loire-Atlantique", num: "44", cp: "44400", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur la rive gauche de la Loire, au confluent de la Sèvre nantaise" },
  "fr/rillieux-la-pape": { dep: "Rhône", num: "69", cp: "69140", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau de la Dombes, au-dessus de la vallée du Rhône", vent: "la bise" },
  "fr/ris-orangis": { dep: "Essonne", num: "91", cp: "91130", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied du coteau d'Orangis, sur la terrasse de la Seine" },
  "fr/roanne": { dep: "Loire", num: "42", cp: "42300", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au bord de la Loire, dans la plaine que ferment les monts de la Madeleine" },
  "fr/rochefort": { dep: "Charente-Maritime", num: "17", cp: "17300", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "dans un méandre de la Charente, à quelques kilomètres de l'estuaire" },
  "fr/rodez": { dep: "Aveyron", num: "12", cp: "12000", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur un piton qui domine l'Aveyron, au seuil du Ségala" },
  "fr/romainville": { dep: "Seine-Saint-Denis", num: "93", cp: "93230", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau que creusent d'anciennes carrières de gypse" },
  "fr/romans-sur-isere": { dep: "Drôme", num: "26", cp: "26100", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au bord de l'Isère, dans la plaine qui précède le Vercors", vent: "le mistral" },
  "fr/rosny-sous-bois": { dep: "Seine-Saint-Denis", num: "93", cp: "93110", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la colline boisée qui ferme la plaine à l'est" },
  "fr/saint-chamond": { dep: "Loire", num: "42", cp: "42400", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la vallée du Gier, entre le Pilat et les monts du Lyonnais" },
  "fr/saint-cloud": { dep: "Hauts-de-Seine", num: "92", cp: "92210", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau qui monte du fleuve vers le parc en terrasses" },
  "fr/saint-die-des-vosges": { dep: "Vosges", num: "88", cp: "88100", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la vallée de la Meurthe, au pied des Hautes-Vosges" },
  "fr/saint-dizier": { dep: "Haute-Marne", num: "52", cp: "52100", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la Marne, à la limite de la Champagne humide et du Barrois" },
  "fr/saint-etienne-du-rouvray": { dep: "Seine-Maritime", num: "76", cp: "76800", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, en lisière de la forêt du Rouvray" },
  "fr/saint-germain-en-laye": { dep: "Yvelines", num: "78", cp: "78100", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la terrasse qui domine la Seine, devant une vaste forêt" },
  "fr/saint-laurent-du-var": { dep: "Alpes-Maritimes", num: "06", cp: "06700", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "à l'embouchure du Var, entre le fleuve et la baie des Anges", eau: "mer" },

  // ── Charge 8 (06.10.2026) : le reste de la liste.
  //
  // SAINT-LEU, ET COMMENT LA QUESTION A ÉTÉ TRANCHÉE. Le nom seul ne désigne pas une commune —
  // il y a Saint-Leu-la-Forêt dans le Val-d'Oise et Saint-Leu-d'Esserent dans l'Oise — et le
  // fil d'Ariane de la page live ne porte AUCUNE région, donc le magasin de lieux n'en sait
  // pas davantage. Ce qui a tranché, ce sont les coordonnées du JSON-LD de la page : 46,73 N
  // et 4,50 E, c'est-à-dire le bassin du Creusot-Montceau, en Saône-et-Loire. Mesuré et non
  // deviné — sans cela la ligne n'aurait pas été écrite du tout.
  "fr/saint-leu": { dep: "Saône-et-Loire", num: "71", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans le bassin du Creusot-Montceau, le long du canal du Centre" },
  "fr/saint-martin-dheres": { dep: "Isère", num: "38", cp: "38400", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur la terrasse qui borde l'Isère à l'est de Grenoble" },
  "fr/saint-medard-en-jalles": { dep: "Gironde", num: "33", cp: "33160", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au bord des jalles, sur la frange nord-ouest de l'agglomération" },
  "fr/saint-ouen": { dep: "Seine-Saint-Denis", num: "93", cp: "93400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive droite de la Seine, aux portes nord de la capitale" },
  "fr/saint-ouen-laumone": { dep: "Val-d'Oise", num: "95", cp: "95310", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la plaine de l'Oise, face au coteau de Pontoise" },
  "fr/saint-pol-sur-mer": { dep: "Nord", num: "59", cp: "59430", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "sur le cordon dunaire, à l'ouest des bassins portuaires", eau: "mer" },
  "fr/saint-priest": { dep: "Rhône", num: "69", cp: "69800", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur la plaine sèche du sud-est lyonnais", vent: "la bise" },
  "fr/saint-raphael": { dep: "Var", num: "83", cp: "83700", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au bord du golfe, sous les roches rouges de l'Esterel", eau: "mer" },
  "fr/saint-sebastien-sur-loire": { dep: "Loire-Atlantique", num: "44", cp: "44230", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur la rive gauche de la Loire, en amont de Nantes" },
  "fr/sainte-foy-les-lyon": { dep: "Rhône", num: "69", cp: "69110", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau qui domine la rive droite du Rhône", vent: "la bise" },
  "fr/sainte-genevieve-des-bois": { dep: "Essonne", num: "91", cp: "91700", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui domine la vallée de l'Orge" },
  "fr/saintes": { dep: "Charente-Maritime", num: "17", cp: "17100", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "de part et d'autre de la Charente, au milieu de la Saintonge" },
  "fr/salon-de-provence": { dep: "Bouches-du-Rhône", num: "13", cp: "13300", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "entre la Crau et les collines qui ferment le pays salonais", vent: "le mistral" },
  "fr/sannois": { dep: "Val-d'Oise", num: "95", cp: "95110", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant sud de la butte de Cormeilles" },
  "fr/sarreguemines": { dep: "Moselle", num: "57", cp: "57200", reg: "Grand Est", climat: "semi-continental",
    cadre: "au confluent de la Sarre et de la Blies, contre la frontière allemande" },
  "fr/saumur": { dep: "Maine-et-Loire", num: "49", cp: "49400", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "au bord de la Loire, sous un coteau de tuffeau creusé de caves" },
  "fr/savigny-le-temple": { dep: "Seine-et-Marne", num: "77", cp: "77176", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau de Sénart, à l'écart des vallées" },
  "fr/savigny-sur-orge": { dep: "Essonne", num: "91", cp: "91600", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant qui descend vers l'Orge, au sud de la banlieue proche" },
  "fr/schiltigheim": { dep: "Bas-Rhin", num: "67", cp: "67300", reg: "Grand Est", climat: "semi-continental",
    cadre: "au nord immédiat de Strasbourg, sur la terrasse de l'Ill" },
  "fr/sens": { dep: "Yonne", num: "89", cp: "89100", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "au bord de l'Yonne, à la limite de la Champagne et du Gâtinais" },
  "fr/sete": { dep: "Hérault", num: "34", cp: "34200", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur les flancs d'un mont isolé, entre la lagune et le large", vent: "la tramontane", eau: "mer" },
  "fr/sevres": { dep: "Hauts-de-Seine", num: "92", cp: "92310", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au creux d'un vallon qui descend vers la Seine" },
  "fr/six-fours-les-plages": { dep: "Var", num: "83", cp: "83140", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur un plateau littoral entre la baie du Brusc et celle de Sanary", vent: "le mistral", eau: "mer" },
  "fr/soissons": { dep: "Aisne", num: "02", cp: "02200", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de l'Aisne, entre les plateaux du Soissonnais" },
  "fr/sotteville-les-rouen": { dep: "Seine-Maritime", num: "76", cp: "76300", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "sur la terrasse alluviale que longe la grande gare de triage" },
  "fr/stains": { dep: "Seine-Saint-Denis", num: "93", cp: "93240", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le replat qui porte le parc départemental, au nord du fleuve" },
  "fr/sucy-en-brie": { dep: "Val-de-Marne", num: "94", cp: "94370", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau briard, au-dessus de la vallée du Morbras" },
  "fr/taverny": { dep: "Val-d'Oise", num: "95", cp: "95150", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "entre la forêt et la plaine de Pierrelaye" },
  "fr/thiais": { dep: "Val-de-Marne", num: "94", cp: "94320", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui porte le grand marché de gros" },
  "fr/thonon-les-bains": { dep: "Haute-Savoie", num: "74", cp: "74200", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un balcon au-dessus du Léman, face à la rive suisse", vent: "la bise", eau: "lac" },
  "fr/torcy": { dep: "Seine-et-Marne", num: "77", cp: "77200", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord d'un plan d'eau de la vallée de la Marne, sur le plateau" },
  "fr/tournefeuille": { dep: "Haute-Garonne", num: "31", cp: "31170", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans la vallée du Touch, à l'ouest de l'agglomération toulousaine", vent: "le vent d'autan" },
  "fr/trappes": { dep: "Yvelines", num: "78", cp: "78190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la ligne de partage des eaux du plateau, entre Seine et Eure" },
  "fr/tremblay-en-france": { dep: "Seine-Saint-Denis", num: "93", cp: "93290", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "aux confins de la plaine céréalière et du vieux village briard" },
  "fr/vallauris": { dep: "Alpes-Maritimes", num: "06", cp: "06220", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur les collines qui séparent le golfe Juan de l'arrière-pays", eau: "mer" },
  "fr/vandoeuvre-les-nancy": { dep: "Meurthe-et-Moselle", num: "54", cp: "54500", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur le plateau qui domine Nancy au sud-ouest" },
  "fr/vanves": { dep: "Hauts-de-Seine", num: "92", cp: "92170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied du plateau, contre la ceinture sud de la capitale" },
  "fr/vaulx-en-velin": { dep: "Rhône", num: "69", cp: "69120", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur les anciennes terres inondables de la rive gauche du Rhône", vent: "la bise" },
  "fr/vernon": { dep: "Eure", num: "27", cp: "27200", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, entre les coteaux crayeux du Vexin normand" },
  "fr/vertou": { dep: "Loire-Atlantique", num: "44", cp: "44120", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "au bord de la Sèvre nantaise, à l'entrée du vignoble" },
  "fr/vichy": { dep: "Allier", num: "03", cp: "03200", reg: "Auvergne-Rhône-Alpes", climat: "oceanique-altere",
    cadre: "sur la rive droite de l'Allier, devant un plan d'eau retenu par un barrage" },
  "fr/vienne": { dep: "Isère", num: "38", cp: "38200", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans un amphithéâtre de collines, au bord du Rhône en aval de Lyon", vent: "le mistral" },
  "fr/vierzon": { dep: "Cher", num: "18", cp: "18100", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au confluent du Cher et de l'Yèvre, à l'entrée de la Sologne" },
  "fr/vigneux-sur-seine": { dep: "Essonne", num: "91", cp: "91270", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord des étangs creusés dans la boucle de la Seine" },
  "fr/villefranche-sur-saone": { dep: "Rhône", num: "69", cp: "69400", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au bord de la Saône, au pied des coteaux du Beaujolais", vent: "la bise" },
  "fr/villemomble": { dep: "Seine-Saint-Denis", num: "93", cp: "93250", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant doux qui descend vers la vallée de la Marne" },
  "fr/villenave-dornon": { dep: "Gironde", num: "33", cp: "33140", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la rive gauche de la Garonne, au nord du vignoble des Graves" },
  "fr/villeneuve-la-garenne": { dep: "Hauts-de-Seine", num: "92", cp: "92390", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la rive gauche de la Seine, face à l'île Saint-Denis" },
  "fr/villeneuve-saint-georges": { dep: "Val-de-Marne", num: "94", cp: "94190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au confluent de l'Yerres et de la Seine, sous un coteau boisé" },
  "fr/villeneuve-sur-lot": { dep: "Lot-et-Garonne", num: "47", cp: "47300", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "de part et d'autre du Lot, au cœur du pays des pruniers" },
  "fr/villeparisis": { dep: "Seine-et-Marne", num: "77", cp: "77270", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau du Multien, le long du canal de l'Ourcq" },
  "fr/villepinte": { dep: "Seine-Saint-Denis", num: "93", cp: "93420", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la plaine ouverte qui mène aux portes de l'aéroport" },
  "fr/villiers-le-bel": { dep: "Val-d'Oise", num: "95", cp: "95400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant du coteau qui borde la plaine de France" },
  "fr/villiers-sur-marne": { dep: "Val-de-Marne", num: "94", cp: "94350", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau briard, à l'écart du cours de la Marne" },
  "fr/viry-chatillon": { dep: "Essonne", num: "91", cp: "91170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord des lacs de l'Essonne, sur la rive gauche de la Seine" },
  "fr/vitrolles": { dep: "Bouches-du-Rhône", num: "13", cp: "13127", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur une falaise qui domine l'étang de Berre", vent: "le mistral" },
  "fr/voiron": { dep: "Isère", num: "38", cp: "38500", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au pied de la Chartreuse, dans le val qui mène au Bas-Dauphiné" },
  "fr/yerres": { dep: "Essonne", num: "91", cp: "91330", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la rivière qui lui donne son nom, en lisière de Sénart" },

  // ── Charge 9 (08.10.2026) : les PRÉFECTURES ET SOUS-PRÉFECTURES qui manquaient ────────────
  //
  // Les huit premières charges se sont servies dans la SITEMAP, c'est-à-dire dans une liste
  // triée par population. Or la page d'une commune n'est pas indexable parce qu'elle est
  // peuplée : `cityIndexable` admet aussi, SANS plancher, toute commune qui est chef-lieu
  // (ADMIN_SEAT_CODES = PPLC, PPLA, PPLA2, PPLA3, PPLG). Mesuré en production le 08.10.2026 :
  // Barcelonnette, 3 487 habitants, répond `index` ; Le Touquet, 4 231 habitants et aucun
  // siège, répond `noindex`. Comptées sur le dump GeoNames FR : 589 communes indexables,
  // 399 servies, 190 absentes — dont dix préfectures et cent quarante-sept sous-préfectures.
  //
  // CE QUE LA SERP DEMANDE À CETTE CLASSE DE COMMUNES, mesuré le 08.10.2026 sur google.fr :
  //   Verdun      les SIX concurrents portent le code postal dans le titre — « METEO Verdun
  //               (55100) », « Meteo Verdun (55100) - Meuse », « Météo Verdun (55100) -
  //               Prévisions à 15 jours ». Et Google mélange dans la même page Verdun (55),
  //               Verdun-sur-Garonne (82600) et Verdun-sur-Meuse : à cette taille, le
  //               HOMONYME est le vrai problème de classement, et le couple code postal +
  //               département est ce qui l'écarte.
  //   Pontarlier  « Est-ce que Pontarlier est la plus haute ville de France ? », « Quel est le
  //               record de froid enregistré à Pontarlier ? » — première PAA proprement
  //               LOCALE de toute la campagne ; recherches associées : « Météo Suisse
  //               Pontarlier ». Altitude, froid et frontière comptent donc ici.
  //   Saint-Lô    « Quel est le record de température enregistré à Saint-Lô ? », « Quelle est
  //               la température de l'eau du Cotentin ? » — sixième confirmation de l'eau.
  //   Les trois   « Météo <ville> agricole » en recherche associée, et Sencrop ou La Météo
  //               Agricole dans les résultats. La vue `farming` n'est pas accessoire ici.
  //
  // Le code postal vient du dump POSTAL de GeoNames (export/zip), pas du dump des lieux, qui
  // n'en porte pas. Les lignes CEDEX en ont été écartées : elles trieraient avant la bonne
  // (Concarneau 29181 CEDEX contre 29900, Vélizy 78129 CEDEX contre 78140). Trois communes
  // seulement avaient deux codes non-CEDEX, et une seule choisissait mal — Saint-Louis, 68300
  // et non 68128.
  //
  // Deux noms de la liste des 190 ne sont PAS des communes et n'ont pas de ligne ici :
  // Annecy-le-Vieux, commune déléguée d'Annecy depuis 2017, et Croulebarbe, qui est un
  // quartier. Tous deux partagent le code INSEE d'une commune déjà servie. Ma liste de
  // quartiers écrite à la main ne les avait pas vus ; c'est le code INSEE qui les a trouvés.

  // Grand Est
  "fr/sedan": { dep: "Ardennes", num: "08", cp: "08200", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la vallée de la Meuse, au pied de la forteresse qui en commande le passage" },
  "fr/rethel": { dep: "Ardennes", num: "08", cp: "08300", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur l'Aisne, entre la Champagne crayeuse et les Crêtes préardennaises" },
  "fr/vouziers": { dep: "Ardennes", num: "08", cp: "08400", reg: "Grand Est", climat: "semi-continental",
    cadre: "au bord de l'Aisne, à l'entrée de l'Argonne boisée" },
  "fr/nogent-sur-seine": { dep: "Aube", num: "10", cp: "10400", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "sur la Seine, à l'extrémité ouest de la plaine champenoise" },
  "fr/bar-sur-aube": { dep: "Aube", num: "10", cp: "10200", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "dans la vallée de l'Aube, au pied des coteaux de la Côte des Bar" },
  "fr/selestat": { dep: "Bas-Rhin", num: "67", cp: "67600", reg: "Grand Est", climat: "semi-continental",
    cadre: "au milieu de la plaine d'Alsace, entre l'Ill et le Rhin" },
  "fr/saverne": { dep: "Bas-Rhin", num: "67", cp: "67700", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la trouée qui ouvre les Vosges du Nord vers la Lorraine" },
  "fr/molsheim": { dep: "Bas-Rhin", num: "67", cp: "67120", reg: "Grand Est", climat: "semi-continental",
    cadre: "au débouché de la vallée de la Bruche, sur la route des vins" },
  "fr/wissembourg": { dep: "Bas-Rhin", num: "67", cp: "67160", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la Lauter, contre la frontière allemande et la forêt du Palatinat" },
  "fr/saint-louis": { dep: "Haut-Rhin", num: "68", cp: "68300", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la plaine du Rhin, là où la France, la Suisse et l'Allemagne se touchent" },
  "fr/guebwiller": { dep: "Haut-Rhin", num: "68", cp: "68500", reg: "Grand Est", climat: "semi-continental",
    cadre: "à l'entrée du Florival, sous le versant du Grand Ballon" },
  "fr/thann": { dep: "Haut-Rhin", num: "68", cp: "68800", reg: "Grand Est", climat: "semi-continental",
    cadre: "à l'entrée de la vallée de la Thur, entre deux versants de vignes" },
  "fr/altkirch": { dep: "Haut-Rhin", num: "68", cp: "68130", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur une colline du Sundgau, au-dessus de la boucle de l'Ill" },
  "fr/ribeauville": { dep: "Haut-Rhin", num: "68", cp: "68150", reg: "Grand Est", climat: "semi-continental",
    cadre: "au pied des Vosges, à l'abri de la crête qui retient les pluies d'ouest" },
  "fr/langres": { dep: "Haute-Marne", num: "52", cp: "52200", reg: "Grand Est", climat: "semi-continental",
    cadre: "à quatre cent soixante-dix mètres, sur un éperon du plateau de Langres" },
  "fr/vitry-le-francois": { dep: "Marne", num: "51", cp: "51300", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "au confluent de la Marne et de la Saulx, au carrefour des canaux" },
  "fr/sainte-menehould": { dep: "Marne", num: "51", cp: "51800", reg: "Grand Est", climat: "oceanique-degrade",
    cadre: "sur l'Aisne, entre la Champagne crayeuse et l'Argonne humide" },
  "fr/luneville": { dep: "Meurthe-et-Moselle", num: "54", cp: "54300", reg: "Grand Est", climat: "semi-continental",
    cadre: "au confluent de la Meurthe et de la Vezouze, en bordure de la forêt de Mondon" },
  "fr/toul": { dep: "Meurthe-et-Moselle", num: "54", cp: "54200", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans une boucle de la Moselle, au pied des côtes de Toul" },
  "fr/briey": { dep: "Meurthe-et-Moselle", num: "54", cp: "54150", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur le plateau du Pays-Haut, au-dessus du vallon du Woigot" },
  "fr/verdun": { dep: "Meuse", num: "55", cp: "55100", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la vallée de la Meuse, entre les côtes de Meuse et l'Argonne" },
  "fr/bar-le-duc": { dep: "Meuse", num: "55", cp: "55000", reg: "Grand Est", climat: "semi-continental",
    cadre: "de part et d'autre de l'Ornain, entre ville haute et ville basse" },
  "fr/commercy": { dep: "Meuse", num: "55", cp: "55200", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur la Meuse, à l'orée de la Woëvre" },
  "fr/forbach": { dep: "Moselle", num: "57", cp: "57600", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans le bassin houiller, contre la frontière allemande" },
  "fr/sarrebourg": { dep: "Moselle", num: "57", cp: "57400", reg: "Grand Est", climat: "semi-continental",
    cadre: "là où la Sarre quitte les Vosges pour le plateau lorrain" },
  "fr/boulay-moselle": { dep: "Moselle", num: "57", cp: "57220", reg: "Grand Est", climat: "semi-continental",
    cadre: "sur le plateau lorrain, au pays de la Nied" },
  "fr/chateau-salins": { dep: "Moselle", num: "57", cp: "57170", reg: "Grand Est", climat: "semi-continental",
    cadre: "dans la vallée de la Seille, au pays des sources salées" },
  "fr/neufchateau": { dep: "Vosges", num: "88", cp: "88300", reg: "Grand Est", climat: "semi-continental",
    cadre: "au confluent du Mouzon et de la Meuse, sur le plateau de l'ouest vosgien" },

  // Hauts-de-France
  "fr/chateau-thierry": { dep: "Aisne", num: "02", cp: "02400", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Marne, sous les coteaux plantés de vigne" },
  "fr/vervins": { dep: "Aisne", num: "02", cp: "02140", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte de la Thiérache bocagère" },
  "fr/denain": { dep: "Nord", num: "59", cp: "59220", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "dans la vallée de la Scarpe, au cœur de l'ancien bassin minier" },
  "fr/croix": { dep: "Nord", num: "59", cp: "59170", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur le versant qui descend vers la Marque, dans la métropole lilloise" },
  "fr/halluin": { dep: "Nord", num: "59", cp: "59250", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur la Lys, contre la frontière belge" },
  "fr/avesnes-sur-helpe": { dep: "Nord", num: "59", cp: "59440", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur un promontoire de l'Avesnois, au-dessus de la Petite Helpe" },
  "fr/senlis": { dep: "Oise", num: "60", cp: "60300", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "entre la Nonette et la lisière de la forêt d'Halatte" },
  "fr/clermont": { dep: "Oise", num: "60", cp: "60600", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte qui domine la vallée de la Brèche" },
  "fr/saint-omer": { dep: "Pas-de-Calais", num: "62", cp: "62500", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "au bord du marais audomarois, sur le cours de l'Aa" },
  "fr/peronne": { dep: "Somme", num: "80", cp: "80200", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "entre les étangs de la haute Somme et le plateau du Santerre" },
  "fr/montdidier": { dep: "Somme", num: "80", cp: "80500", reg: "Hauts-de-France", climat: "oceanique-degrade",
    cadre: "sur une butte crayeuse du plateau picard" },

  // Normandie
  "fr/bayeux": { dep: "Calvados", num: "14", cp: "14400", reg: "Normandie", climat: "oceanique",
    cadre: "dans la plaine du Bessin, à une dizaine de kilomètres de la Manche" },
  "fr/vire": { dep: "Calvados", num: "14", cp: "14500", reg: "Normandie", climat: "oceanique",
    cadre: "à cent quatre-vingts mètres, sur le socle granitique du bocage normand" },
  "fr/bernay": { dep: "Eure", num: "27", cp: "27300", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "au creux de la vallée de la Charentonne, entre Lieuvin et pays d'Ouche" },
  "fr/les-andelys": { dep: "Eure", num: "27", cp: "27700", reg: "Normandie", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Seine, sous les falaises de craie" },
  "fr/saint-lo": { dep: "Manche", num: "50", cp: "50000", reg: "Normandie", climat: "oceanique",
    cadre: "sur un éperon rocheux qui domine la Vire" },
  "fr/coutances": { dep: "Manche", num: "50", cp: "50200", reg: "Normandie", climat: "oceanique",
    cadre: "sur une colline du bocage, au centre du Cotentin" },
  "fr/avranches": { dep: "Manche", num: "50", cp: "50300", reg: "Normandie", climat: "oceanique",
    cadre: "sur le dernier promontoire qui domine la baie du Mont-Saint-Michel" },
  "fr/argentan": { dep: "Orne", num: "61", cp: "61200", reg: "Normandie", climat: "oceanique",
    cadre: "dans la plaine d'Argentan, sur la rive de l'Orne" },
  "fr/mortagne-au-perche": { dep: "Orne", num: "61", cp: "61400", reg: "Normandie", climat: "oceanique",
    cadre: "à deux cent cinquante mètres, sur une crête du Perche" },

  // Auvergne-Rhône-Alpes
  "fr/gex": { dep: "Ain", num: "01", cp: "01170", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au pied de la crête du Jura, face au bassin genevois" },
  "fr/belley": { dep: "Ain", num: "01", cp: "01300", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans une combe du Bugey, entre le Rhône et les premiers plis du Jura" },
  "fr/nantua": { dep: "Ain", num: "01", cp: "01130", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au bord du lac, au fond d'une cluse du Jura", eau: "lac" },
  "fr/tournon-sur-rhone": { dep: "Ardèche", num: "07", cp: "07300", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur la rive droite du Rhône, au pied des coteaux de granit" },
  "fr/privas": { dep: "Ardèche", num: "07", cp: "07000", reg: "Auvergne-Rhône-Alpes", climat: "mediterraneen",
    cadre: "dans le bassin de l'Ouvèze, au pied des contreforts du Vivarais" },
  "fr/largentiere": { dep: "Ardèche", num: "07", cp: "07110", reg: "Auvergne-Rhône-Alpes", climat: "mediterraneen",
    cadre: "au fond d'une combe du Bas-Vivarais, sur le cours de la Ligne" },
  "fr/saint-flour": { dep: "Cantal", num: "15", cp: "15100", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à huit cent quatre-vingt-dix mètres, sur une planèze basaltique au-dessus de l'Ander" },
  "fr/mauriac": { dep: "Cantal", num: "15", cp: "15200", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à sept cent dix mètres, sur le plateau bocager du nord-ouest du Cantal" },
  "fr/nyons": { dep: "Drôme", num: "26", cp: "26110", reg: "Auvergne-Rhône-Alpes", climat: "mediterraneen",
    cadre: "dans la cuvette abritée de l'Eygues, au pays de l'olivier" },
  "fr/die": { dep: "Drôme", num: "26", cp: "26150", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la vallée de la Drôme, entre le Vercors et les Baronnies" },
  "fr/brioude": { dep: "Haute-Loire", num: "43", cp: "43100", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au creux du bassin de Brioude, sur la rive de l'Allier" },
  "fr/yssingeaux": { dep: "Haute-Loire", num: "43", cp: "43200", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à huit cent soixante mètres, parmi les sucs volcaniques du Velay" },
  "fr/bonneville": { dep: "Haute-Savoie", num: "74", cp: "74130", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au confluent de l'Arve et du Borne, sur la route de la vallée du Mont-Blanc" },
  "fr/saint-julien-en-genevois": { dep: "Haute-Savoie", num: "74", cp: "74160", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau du Genevois, contre la frontière suisse" },
  "fr/meylan": { dep: "Isère", num: "38", cp: "38240", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur les premières pentes de la Chartreuse, au-dessus du Grésivaudan" },
  "fr/la-tour-du-pin": { dep: "Isère", num: "38", cp: "38110", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur les collines du Bas-Dauphiné, au bord de la Bourbre" },
  "fr/montbrison": { dep: "Loire", num: "42", cp: "42600", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "entre la plaine du Forez et le versant des monts qui la ferment à l'ouest" },
  "fr/chamalieres": { dep: "Puy-de-Dôme", num: "63", cp: "63400", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "au pied du plateau des Dômes, contre Clermont-Ferrand" },
  "fr/riom": { dep: "Puy-de-Dôme", num: "63", cp: "63200", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le rebord de la Limagne, face à la chaîne des Puys" },
  "fr/issoire": { dep: "Puy-de-Dôme", num: "63", cp: "63500", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la plaine de la Limagne, près du confluent de la Couze et de l'Allier" },
  "fr/thiers": { dep: "Puy-de-Dôme", num: "63", cp: "63300", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "accrochée au versant qui domine la vallée de la Durolle" },
  "fr/ambert": { dep: "Puy-de-Dôme", num: "63", cp: "63600", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "dans la vallée de la Dore, entre les monts du Forez et le Livradois" },
  "fr/saint-genis-laval": { dep: "Rhône", num: "69", cp: "69230", reg: "Auvergne-Rhône-Alpes", climat: "semi-continental",
    cadre: "sur le plateau du sud-ouest lyonnais, au-dessus de la vallée du Rhône" },
  "fr/albertville": { dep: "Savoie", num: "73", cp: "73200", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au confluent de l'Arly et de l'Isère, à la porte de la Tarentaise et du Beaufortain" },
  "fr/saint-jean-de-maurienne": { dep: "Savoie", num: "73", cp: "73300", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la vallée de la Maurienne, sous les Aiguilles d'Arves" },

  // Bourgogne-Franche-Comté
  "fr/montbard": { dep: "Côte-d'Or", num: "21", cp: "21500", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans la vallée de la Brenne, le long du canal de Bourgogne" },
  "fr/pontarlier": { dep: "Doubs", num: "25", cp: "25300", reg: "Bourgogne-Franche-Comté", climat: "montagne",
    cadre: "à huit cent trente mètres, dans le val du Doubs, sous le mont d'Or" },
  "fr/vesoul": { dep: "Haute-Saône", num: "70", cp: "70000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au pied de la colline de la Motte, dans la dépression sous-vosgienne" },
  "fr/lure": { dep: "Haute-Saône", num: "70", cp: "70200", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au bord de l'Ognon, entre les Vosges comtoises et la plaine" },
  "fr/lons-le-saunier": { dep: "Jura", num: "39", cp: "39000", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au débouché d'une reculée du premier plateau du Jura" },
  "fr/saint-claude": { dep: "Jura", num: "39", cp: "39200", reg: "Bourgogne-Franche-Comté", climat: "montagne",
    cadre: "au fond d'une gorge du Haut-Jura, au confluent de la Bienne et du Tacon" },
  "fr/cosne-cours-sur-loire": { dep: "Nièvre", num: "58", cp: "58200", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "au confluent du Nohain et de la Loire" },
  "fr/clamecy": { dep: "Nièvre", num: "58", cp: "58500", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "au bord de l'Yonne, à l'entrée du Morvan" },
  "fr/chateau-chinon-ville": { dep: "Nièvre", num: "58", cp: "58120", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "à cinq cent cinquante mètres, sur une crête du Morvan" },
  "fr/montceau-les-mines": { dep: "Saône-et-Loire", num: "71", cp: "71300", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans la vallée de la Bourbince, au cœur de l'ancien bassin minier" },
  "fr/autun": { dep: "Saône-et-Loire", num: "71", cp: "71400", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "au pied du Morvan, dans le bassin de l'Arroux" },
  "fr/louhans": { dep: "Saône-et-Loire", num: "71", cp: "71500", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "dans la plaine de Bresse, au bord de la Seille" },
  "fr/charolles": { dep: "Saône-et-Loire", num: "71", cp: "71120", reg: "Bourgogne-Franche-Comté", climat: "semi-continental",
    cadre: "parmi les collines bocagères du Charolais, au confluent de l'Arconce et du Semence" },
  "fr/avallon": { dep: "Yonne", num: "89", cp: "89200", reg: "Bourgogne-Franche-Comté", climat: "oceanique-degrade",
    cadre: "sur un éperon de granit au-dessus du Cousin, à l'entrée du Morvan" },

  // Provence-Alpes-Côte d'Azur
  "fr/manosque": { dep: "Alpes-de-Haute-Provence", num: "04", cp: "04100", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au pied du Luberon, au-dessus de la vallée de la Durance", vent: "le mistral" },
  "fr/digne-les-bains": { dep: "Alpes-de-Haute-Provence", num: "04", cp: "04000", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "à six cents mètres, dans la vallée de la Bléone, entre préalpes et Provence" },
  "fr/forcalquier": { dep: "Alpes-de-Haute-Provence", num: "04", cp: "04300", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur une butte du pays de Forcalquier, face à la montagne de Lure", vent: "le mistral" },
  "fr/barcelonnette": { dep: "Alpes-de-Haute-Provence", num: "04", cp: "04400", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "à mille cent quarante mètres, au fond de la vallée de l'Ubaye, sous des crêtes qui passent les trois mille mètres" },
  "fr/castellane": { dep: "Alpes-de-Haute-Provence", num: "04", cp: "04120", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "à sept cent trente mètres, sur le Verdon, à l'entrée des gorges" },
  "fr/allauch": { dep: "Bouches-du-Rhône", num: "13", cp: "13190", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur les premières pentes du massif de l'Étoile, au-dessus de Marseille", vent: "le mistral" },
  "fr/gardanne": { dep: "Bouches-du-Rhône", num: "13", cp: "13120", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans le bassin de l'Arc, entre la Sainte-Victoire et l'Étoile", vent: "le mistral" },
  "fr/brignoles": { dep: "Var", num: "83", cp: "83170", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans la vallée du Caramy, au centre du Var intérieur", vent: "le mistral" },
  "fr/apt": { dep: "Vaucluse", num: "84", cp: "84400", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au bord du Calavon, entre le Luberon et les monts de Vaucluse", vent: "le mistral" },

  // Corse
  "fr/sartene": { dep: "Corse-du-Sud", num: "2A", cp: "20100", reg: "Corse", climat: "mediterraneen",
    cadre: "à trois cent soixante-dix mètres, sur un versant qui domine la vallée du Rizzanese" },
  "fr/corte": { dep: "Haute-Corse", num: "2B", cp: "20250", reg: "Corse", climat: "mediterraneen",
    cadre: "à quatre cent trente mètres, au confluent du Tavignano et de la Restonica, au centre de l'île" },

  // Nouvelle-Aquitaine
  "fr/cognac": { dep: "Charente", num: "16", cp: "16100", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la Charente, au cœur du vignoble de l'eau-de-vie" },
  "fr/confolens": { dep: "Charente", num: "16", cp: "16500", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "de part et d'autre de la Vienne, dans les collines du Confolentais" },
  "fr/saint-jean-dangely": { dep: "Charente-Maritime", num: "17", cp: "17400", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "sur une colline au-dessus de la Boutonne" },
  "fr/jonzac": { dep: "Charente-Maritime", num: "17", cp: "17500", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au bord de la Seugne, dans les coteaux de la Haute-Saintonge" },
  "fr/tulle": { dep: "Corrèze", num: "19", cp: "19000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au fond de l'étroite vallée de la Corrèze" },
  "fr/ussel": { dep: "Corrèze", num: "19", cp: "19200", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "à six cent quarante mètres, en bordure du plateau de Millevaches" },
  "fr/gueret": { dep: "Creuse", num: "23", cp: "23000", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "à quatre cent cinquante mètres, sur le plateau de la Marche" },
  "fr/aubusson": { dep: "Creuse", num: "23", cp: "23200", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au creux de la vallée de la Creuse, sous des coteaux boisés" },
  "fr/bressuire": { dep: "Deux-Sèvres", num: "79", cp: "79300", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur une butte du bocage bressuirais" },
  "fr/parthenay": { dep: "Deux-Sèvres", num: "79", cp: "79200", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans une boucle du Thouet, au cœur de la Gâtine" },
  "fr/sarlat-la-caneda": { dep: "Dordogne", num: "24", cp: "24200", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans une cuvette du Périgord noir, entre les causses et la vallée de la Dordogne" },
  "fr/nontron": { dep: "Dordogne", num: "24", cp: "24300", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur un promontoire du Périgord vert, au bord du Bandiat" },
  "fr/eysines": { dep: "Gironde", num: "33", cp: "33320", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur les terres maraîchères de la jalle, à l'ouest de Bordeaux" },
  "fr/langon": { dep: "Gironde", num: "33", cp: "33210", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la rive gauche de la Garonne, à la pointe du Sauternais" },
  "fr/lesparre-medoc": { dep: "Gironde", num: "33", cp: "33340", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au centre du Médoc, entre l'estuaire et les pins" },
  "fr/blaye": { dep: "Gironde", num: "33", cp: "33390", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur la rive droite de l'estuaire de la Gironde, sous la citadelle" },
  "fr/bellac": { dep: "Haute-Vienne", num: "87", cp: "87300", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur une colline au-dessus du Vincou, au nord de la Haute-Vienne" },
  "fr/rochechouart": { dep: "Haute-Vienne", num: "87", cp: "87600", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "sur un éperon qui domine la vallée de la Graine" },
  "fr/marmande": { dep: "Lot-et-Garonne", num: "47", cp: "47200", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "dans la plaine de la Garonne, au pays de la tomate" },
  "fr/nerac": { dep: "Lot-et-Garonne", num: "47", cp: "47600", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "de part et d'autre de la Baïse, aux portes du pays d'Albret" },
  "fr/oloron-sainte-marie": { dep: "Pyrénées-Atlantiques", num: "64", cp: "64400", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au confluent des gaves d'Aspe et d'Ossau, à l'entrée des vallées béarnaises" },
  "fr/montmorillon": { dep: "Vienne", num: "86", cp: "86500", reg: "Nouvelle-Aquitaine", climat: "oceanique-altere",
    cadre: "au bord de la Gartempe, sur les plateaux du Montmorillonnais" },

  // Occitanie
  "fr/pamiers": { dep: "Ariège", num: "09", cp: "09100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans la plaine de l'Ariège, au débouché des Pyrénées" },
  "fr/foix": { dep: "Ariège", num: "09", cp: "09000", reg: "Occitanie", climat: "montagne",
    cadre: "au pied du rocher qui porte le château, dans la vallée de l'Ariège" },
  "fr/saint-girons": { dep: "Ariège", num: "09", cp: "09200", reg: "Occitanie", climat: "montagne",
    cadre: "au confluent du Salat et du Lez, à l'entrée du Couserans" },
  "fr/limoux": { dep: "Aude", num: "11", cp: "11300", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur l'Aude, au milieu du vignoble de la blanquette", vent: "la tramontane" },
  "fr/villefranche-de-rouergue": { dep: "Aveyron", num: "12", cp: "12200", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au fond de la vallée de l'Aveyron, entre causses et ségala" },
  "fr/le-vigan": { dep: "Gard", num: "30", cp: "30120", reg: "Occitanie", climat: "mediterraneen",
    cadre: "au pied du mont Aigoual, à l'entrée des Cévennes" },
  "fr/condom": { dep: "Gers", num: "32", cp: "32100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur la Baïse, au cœur de l'Armagnac" },
  "fr/mirande": { dep: "Gers", num: "32", cp: "32300", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "dans la vallée de la Grande Baïse, sur les coteaux de l'Astarac" },
  "fr/saint-gaudens": { dep: "Haute-Garonne", num: "31", cp: "31800", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur une terrasse au-dessus de la Garonne, face à la chaîne des Pyrénées" },
  "fr/bagneres-de-bigorre": { dep: "Hautes-Pyrénées", num: "65", cp: "65200", reg: "Occitanie", climat: "montagne",
    cadre: "à cinq cent cinquante mètres, dans la vallée de l'Adour, au pied du pic du Midi" },
  "fr/argeles-gazost": { dep: "Hautes-Pyrénées", num: "65", cp: "65400", reg: "Occitanie", climat: "montagne",
    cadre: "dans le val d'Argelès, au carrefour des vallées du Lavedan" },
  "fr/lodeve": { dep: "Hérault", num: "34", cp: "34700", reg: "Occitanie", climat: "mediterraneen",
    cadre: "au confluent de la Lergue et de la Soulondre, au pied du Larzac", vent: "la tramontane" },
  "fr/figeac": { dep: "Lot", num: "46", cp: "46100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "au creux de la vallée du Célé, sous les causses du Quercy" },
  "fr/gourdon": { dep: "Lot", num: "46", cp: "46300", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "sur une butte de la Bouriane, entre la Dordogne et la vallée du Lot" },
  "fr/mende": { dep: "Lozère", num: "48", cp: "48000", reg: "Occitanie", climat: "montagne",
    cadre: "à sept cent vingt mètres, dans la vallée du Lot, entre le causse de Mende et la Margeride" },
  "fr/florac": { dep: "Lozère", num: "48", cp: "48400", reg: "Occitanie", climat: "montagne",
    cadre: "au pied du causse Méjean, au confluent du Tarnon et du Tarn" },
  "fr/ceret": { dep: "Pyrénées-Orientales", num: "66", cp: "66400", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans la plaine du Vallespir, au pied du Canigou", vent: "la tramontane" },
  "fr/prades": { dep: "Pyrénées-Orientales", num: "66", cp: "66500", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans la vallée de la Têt, face au massif du Canigou", vent: "la tramontane" },
  "fr/castelsarrasin": { dep: "Tarn-et-Garonne", num: "82", cp: "82100", reg: "Occitanie", climat: "oceanique-altere",
    cadre: "entre la Garonne et le canal latéral, dans la plaine de la Lomagne" },

  // Pays de la Loire
  "fr/chateaubriant": { dep: "Loire-Atlantique", num: "44", cp: "44110", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur la Chère, à la limite de la Bretagne et de l'Anjou" },
  "fr/ancenis": { dep: "Loire-Atlantique", num: "44", cp: "44150", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur la rive droite de la Loire, au bord du vignoble nantais" },
  "fr/segre": { dep: "Maine-et-Loire", num: "49", cp: "49500", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "au confluent de l'Oudon et de la Verzée, dans le bocage du Haut-Anjou" },
  "fr/mayenne": { dep: "Mayenne", num: "53", cp: "53100", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "de part et d'autre de la rivière qui porte son nom, au milieu du bocage" },
  "fr/chateau-gontier": { dep: "Mayenne", num: "53", cp: "53200", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "sur un coteau qui domine la Mayenne, au sud du département" },
  "fr/la-fleche": { dep: "Sarthe", num: "72", cp: "72200", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "au bord du Loir, dans la vallée qui ouvre vers l'Anjou" },
  "fr/mamers": { dep: "Sarthe", num: "72", cp: "72600", reg: "Pays de la Loire", climat: "oceanique-altere",
    cadre: "à cent trente mètres, sur les collines du Saosnois" },
  "fr/fontenay-le-comte": { dep: "Vendée", num: "85", cp: "85200", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "au pied du coteau, à la lisière du Marais poitevin" },

  // Île-de-France — ces dix-neuf communes partagent département, région et climat avec les
  // trente-trois banlieues déjà servies ; seul le `cadre` les distingue, et c'est pour cette
  // raison qu'il est obligatoire depuis v1.38.17 (841 paragraphes identiques sur 3 003).
  "fr/saint-michel-sur-orge": { dep: "Essonne", num: "91", cp: "91240", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau de la vallée de l'Orge, au sud de l'agglomération" },
  "fr/longjumeau": { dep: "Essonne", num: "91", cp: "91160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au fond de la vallée de l'Yvette, sur l'ancienne route d'Orléans" },
  "fr/sceaux": { dep: "Hauts-de-Seine", num: "92", cp: "92330", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau, en lisière du parc dessiné par Le Nôtre" },
  "fr/les-lilas": { dep: "Seine-Saint-Denis", num: "93", cp: "93260", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la butte qui domine Paris au nord-est" },
  "fr/le-raincy": { dep: "Seine-Saint-Denis", num: "93", cp: "93340", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau sableux qui porte la forêt de Bondy" },
  "fr/dammarie-les-lys": { dep: "Seine-et-Marne", num: "77", cp: "77190", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au bord de la Seine, en lisière de la forêt de Fontainebleau" },
  "fr/roissy-en-brie": { dep: "Seine-et-Marne", num: "77", cp: "77680", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau de la Brie, au bord de la forêt de Ferrières" },
  "fr/lagny-sur-marne": { dep: "Seine-et-Marne", num: "77", cp: "77400", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans une boucle de la Marne, à l'est de l'agglomération" },
  "fr/fontainebleau": { dep: "Seine-et-Marne", num: "77", cp: "77300", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au cœur de la forêt, sur les sables et les grès du plateau" },
  "fr/provins": { dep: "Seine-et-Marne", num: "77", cp: "77160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur un éperon qui domine la vallée de la Voulzie" },
  "fr/deuil-la-barre": { dep: "Val-d'Oise", num: "95", cp: "95170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "au pied de la butte de Montmagny, dans la plaine de France" },
  "fr/montmorency": { dep: "Val-d'Oise", num: "95", cp: "95160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur la colline qui porte la forêt de Montmorency" },
  "fr/vaureal": { dep: "Val-d'Oise", num: "95", cp: "95490", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le coteau de la boucle de l'Oise, aux portes du Vexin" },
  "fr/saint-mande": { dep: "Val-de-Marne", num: "94", cp: "94160", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "contre le bois de Vincennes, aux portes de Paris" },
  "fr/orly": { dep: "Val-de-Marne", num: "94", cp: "94310", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau qui borde la Seine, au sud de la capitale" },
  "fr/chevilly-larue": { dep: "Val-de-Marne", num: "94", cp: "94550", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau maraîcher, en bordure du marché de Rungis" },
  "fr/velizy-villacoublay": { dep: "Yvelines", num: "78", cp: "78140", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "à cent quatre-vingts mètres, sur le plateau boisé qui ferme la vallée de la Bièvre" },
  "fr/acheres": { dep: "Yvelines", num: "78", cp: "78260", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "dans la boucle de la Seine, face à la forêt de Saint-Germain" },
  "fr/la-celle-saint-cloud": { dep: "Yvelines", num: "78", cp: "78170", reg: "Île-de-France", climat: "oceanique-degrade",
    cadre: "sur le plateau, entre la forêt de Marly et celle de Fausses-Reposes" },

  // Centre-Val de Loire
  "fr/saint-amand-montrond": { dep: "Cher", num: "18", cp: "18200", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au confluent du Cher et de la Marmande, au sud du Berry" },
  "fr/chateaudun": { dep: "Eure-et-Loir", num: "28", cp: "28200", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur un promontoire au-dessus du Loir, au bord de la Beauce" },
  "fr/nogent-le-rotrou": { dep: "Eure-et-Loir", num: "28", cp: "28400", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au creux de la vallée de l'Huisne, au cœur du Perche" },
  "fr/issoudun": { dep: "Indre", num: "36", cp: "36100", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "dans la plaine céréalière de la Champagne berrichonne" },
  "fr/le-blanc": { dep: "Indre", num: "36", cp: "36300", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "de part et d'autre de la Creuse, à la lisière de la Brenne" },
  "fr/la-chatre": { dep: "Indre", num: "36", cp: "36400", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur un coteau au-dessus de l'Indre, dans le bocage du Boischaut" },
  "fr/chinon": { dep: "Indre-et-Loire", num: "37", cp: "37500", reg: "Centre-Val de Loire", climat: "oceanique-altere",
    cadre: "sur la rive droite de la Vienne, sous la forteresse" },
  "fr/loches": { dep: "Indre-et-Loire", num: "37", cp: "37600", reg: "Centre-Val de Loire", climat: "oceanique-altere",
    cadre: "sur un éperon au-dessus de l'Indre, en lisière de forêt" },
  "fr/romorantin-lanthenay": { dep: "Loir-et-Cher", num: "41", cp: "41200", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au bord de la Sauldre, au cœur de la Sologne des étangs" },
  "fr/vendome": { dep: "Loir-et-Cher", num: "41", cp: "41100", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "entre les bras du Loir, au pied du coteau de tuffeau" },
  "fr/fleury-les-aubrais": { dep: "Loiret", num: "45", cp: "45400", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur le plateau au nord d'Orléans, à l'orée de la forêt" },
  "fr/montargis": { dep: "Loiret", num: "45", cp: "45200", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "au confluent du Loing et des canaux, parmi les bras d'eau" },
  "fr/pithiviers": { dep: "Loiret", num: "45", cp: "45300", reg: "Centre-Val de Loire", climat: "oceanique-degrade",
    cadre: "sur une butte de la Beauce, au-dessus de l'Œuf" },

  // Bretagne
  "fr/lannion": { dep: "Côtes-d'Armor", num: "22", cp: "22300", reg: "Bretagne", climat: "oceanique",
    cadre: "au fond de l'estuaire du Léguer, à quelques kilomètres de la côte de granit rose" },
  "fr/dinan": { dep: "Côtes-d'Armor", num: "22", cp: "22100", reg: "Bretagne", climat: "oceanique",
    cadre: "sur un éperon qui domine la vallée de la Rance" },
  "fr/guingamp": { dep: "Côtes-d'Armor", num: "22", cp: "22200", reg: "Bretagne", climat: "oceanique",
    cadre: "au creux de la vallée du Trieux, entre Trégor et Goëlo" },
  "fr/concarneau": { dep: "Finistère", num: "29", cp: "29900", reg: "Bretagne", climat: "oceanique",
    cadre: "entre la baie et le port de pêche, sur la côte sud du Finistère", eau: "mer" },
  "fr/morlaix": { dep: "Finistère", num: "29", cp: "29600", reg: "Bretagne", climat: "oceanique",
    cadre: "au fond de la rade, là où trois vallées se rejoignent" },
  "fr/chateaulin": { dep: "Finistère", num: "29", cp: "29150", reg: "Bretagne", climat: "oceanique",
    cadre: "au bord de l'Aulne, au creux d'une vallée encaissée" },
  "fr/redon": { dep: "Ille-et-Vilaine", num: "35", cp: "35600", reg: "Bretagne", climat: "oceanique",
    cadre: "au confluent de la Vilaine et de l'Oust, au bord des marais" },
  "fr/ploemeur": { dep: "Morbihan", num: "56", cp: "56270", reg: "Bretagne", climat: "oceanique",
    cadre: "sur la côte, entre les plages et la rade de Lorient", eau: "mer" },
  "fr/pontivy": { dep: "Morbihan", num: "56", cp: "56300", reg: "Bretagne", climat: "oceanique",
    cadre: "au bord du Blavet, au centre de la Bretagne" },
};

// ── LES LIEUX CURATÉS : PLAGES, STATIONS DE SKI, SOMMETS ───────────────────────────────────
//
// Un autre BESTAND et une autre PORTE. Les pages /beach-weather, /ski-weather et /mountains ne
// tirent pas du magasin de lieux mais de lib/travel-data, et leur indexabilité ne dépend ni de
// PRIMARY_CITY_MIN_POP ni du rang administratif : elles sont indexables parce qu'elles sont
// dans la liste. Mesuré en production le 08.10.2026 : /fr/beach-weather/biarritz et
// /fr/ski-weather/val-thorens répondent 200 sans noindex, /fr/surf-weather/france/biarritz
// répond noindex — le surf a donc été laissé de côté.
//
// LA CLÉ EST `curatedSlug(nom)` (lib/seo/curated.ts), pas le slug de la commune. Les deux
// diffèrent souvent : la station s'appelle « Chamonix » là où la commune est
// « Chamonix-Mont-Blanc », et la plage « Nice (Côte d'Azur) » là où la commune est « Nice ».
// Douze plages portent malgré tout le même nom que leur commune et se servent directement dans
// FR_VILLES ; seules les autres sont ici.
//
// CE QUE LA RECHERCHE DEMANDE ICI, mesuré le 08.10.2026 sur google.fr :
//   Val Thorens   « Quelle est la situation de l'enneigement à Val Thorens aujourd'hui ? » 1re
//                 recherches associées : altitude, Webcam, Snow Forecast
//   Alpe d'Huez   « Quelle est la situation de la neige à Alpe d'Huez ? » ; altitude, Webcam,
//                 station, « Est-il possible d'accéder à l'Alpe d'Huez aujourd'hui ? »
//   Chamonix      « Quelle est la hauteur de neige à Chamonix ? », « Quelle température fait-il
//                 au sommet du Mont-Blanc ? » ; « Météo Chamonix altitude »
//   Cassis        « Quelle est la température de l'eau de la mer à Cassis aujourd'hui ? » 1re,
//                 « La mer est-elle agitée aujourd'hui ? » ; « Météo Marine Cassis Port-Miou »
// Soit, pour le ski, ENNEIGEMENT et ALTITUDE, et pour la plage la TEMPÉRATURE DE L'EAU —
// cinquième confirmation après Biarritz, Thonon, Sète et Saint-Malo — plus la MÉTÉO MARINE.
//
// PAS DE CODE POSTAL ICI, et ce n'est pas un oubli. FR_VILLES en porte un depuis v1.39.65
// parce que chaque ligne y est une commune ; la moitié des lignes ci-dessous n'en est pas
// une — Pampelonne, la calanque d'En-Vau, Palombaggia, la Rondinara sont des plages, et
// Val Thorens ou Avoriaz des stations bâties sur le territoire d'une commune qui porte un
// autre nom. Un code postal y serait soit faux, soit celui d'ailleurs. Le garde-fou du code
// postal ne lit donc que FR_VILLES, et c'est le bon périmètre.
export const FR_SPOTS: Readonly<Record<string, FrVilleFaits>> = {
  // ── Plages ───────────────────────────────────────────────────────────────────────────────
  "biscarrosse": { dep: "Landes", num: "40", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "sur la côte landaise, entre l'océan et les étangs de l'arrière-dune", vent: "la galerne", eau: "mer" },
  "calanque-den-vau": { dep: "Bouches-du-Rhône", num: "13", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au fond d'une calanque étroite enserrée de falaises blanches", vent: "le mistral", eau: "mer" },
  "cap-ferret": { dep: "Gironde", num: "33", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "à la pointe de la presqu'île qui ferme le bassin d'Arcachon", eau: "mer" },
  "cassis": { dep: "Bouches-du-Rhône", num: "13", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au pied du cap Canaille, à l'entrée des calanques", vent: "le mistral", eau: "mer" },
  "cavalaire-sur-mer": { dep: "Var", num: "83", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "au fond d'une baie que le massif des Maures abrite du nord", vent: "le mistral", eau: "mer" },
  "collioure": { dep: "Pyrénées-Orientales", num: "66", reg: "Occitanie", climat: "mediterraneen",
    cadre: "dans une anse de la Côte Vermeille, au pied des Albères", vent: "la tramontane", eau: "mer" },
  "corsica-ajaccio": { dep: "Corse-du-Sud", num: "2A", reg: "Corse", climat: "mediterraneen",
    cadre: "sur les plages de sable du golfe, au sud de la ville", vent: "le libeccio", eau: "mer" },
  "la-baule": { dep: "Loire-Atlantique", num: "44", reg: "Pays de la Loire", climat: "oceanique",
    cadre: "au fond d'une longue baie de sable, derrière une pinède", eau: "mer" },
  "le-touquet": { dep: "Pas-de-Calais", num: "62", reg: "Hauts-de-France", climat: "oceanique",
    cadre: "sur une plage que la marée basse élargit démesurément, au sud de la Canche", eau: "mer" },
  "marseille-prado": { dep: "Bouches-du-Rhône", num: "13", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur les plages gagnées sur la mer au sud de la ville", vent: "le mistral", eau: "mer" },
  "nice-cote-dazur": { dep: "Alpes-Maritimes", num: "06", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur la promenade de galets qui borde la baie des Anges", eau: "mer" },
  "palavas-les-flots": { dep: "Hérault", num: "34", reg: "Occitanie", climat: "mediterraneen",
    cadre: "sur le lido qui sépare les étangs du golfe du Lion", vent: "la tramontane", eau: "mer" },
  "palombaggia": { dep: "Corse-du-Sud", num: "2A", reg: "Corse", climat: "mediterraneen",
    cadre: "sur une anse de sable clair bordée de pins parasols", vent: "le libeccio", eau: "mer" },
  "pampelonne-beach": { dep: "Var", num: "83", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur une longue baie de sable à l'est de la presqu'île", vent: "le mistral", eau: "mer" },
  "plage-de-lescalet": { dep: "Var", num: "83", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "dans une crique du littoral resté sauvage, au sud de la presqu'île", vent: "le mistral", eau: "mer" },
  "plage-de-la-rondinara": { dep: "Corse-du-Sud", num: "2A", reg: "Corse", climat: "mediterraneen",
    cadre: "au fond d'une baie presque fermée, en forme de coquillage", vent: "le libeccio", eau: "mer" },
  "porquerolles": { dep: "Var", num: "83", reg: "Provence-Alpes-Côte d'Azur", climat: "mediterraneen",
    cadre: "sur une île des Hyères, à quelques milles du continent", vent: "le mistral", eau: "mer" },
  "saint-jean-de-luz": { dep: "Pyrénées-Atlantiques", num: "64", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "au fond d'une baie que trois digues ferment, sur la côte basque", vent: "la galerne", eau: "mer" },
  "ile-de-re-saint-martin": { dep: "Charente-Maritime", num: "17", reg: "Nouvelle-Aquitaine", climat: "oceanique",
    cadre: "sur une île basse aux marais salants, face au pertuis Breton", eau: "mer" },

  // ── Stations de ski ──────────────────────────────────────────────────────────────────────
  "alpe-dhuez": { dep: "Isère", num: "38", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un plateau d'altitude au-dessus de la vallée de la Romanche, dans l'Oisans" },
  "auron": { dep: "Alpes-Maritimes", num: "06", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "sur un plateau du haut pays niçois, dans la vallée de la Tinée" },
  "avoriaz": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur une terrasse suspendue au-dessus de Morzine, dans le Chablais" },
  "ax-3-domaines": { dep: "Ariège", num: "09", reg: "Occitanie", climat: "montagne",
    cadre: "au-dessus d'Ax-les-Thermes, dans la haute vallée de l'Ariège" },
  "cauterets": { dep: "Hautes-Pyrénées", num: "65", reg: "Occitanie", climat: "montagne",
    cadre: "au fond d'une vallée pyrénéenne, aux portes du parc national" },
  "chamonix": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée de l'Arve, sous la Mer de Glace" },
  "chamrousse": { dep: "Isère", num: "38", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur la crête de Belledonne, en balcon au-dessus de Grenoble" },
  "chatel": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la vallée d'Abondance, contre la frontière suisse" },
  "courchevel": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur les versants de la Tarentaise, en niveaux étagés" },
  "flaine": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans une combe fermée du massif du Giffre, face au Mont-Blanc" },
  "font-romeu": { dep: "Pyrénées-Orientales", num: "66", reg: "Occitanie", climat: "montagne",
    cadre: "sur le plateau ensoleillé de la Cerdagne, loin au-dessus de la plaine" },
  "gerardmer": { dep: "Vosges", num: "88", reg: "Grand Est", climat: "montagne",
    cadre: "au bord d'un lac glaciaire, au cœur des Hautes-Vosges", eau: "lac" },
  "isola-2000": { dep: "Alpes-Maritimes", num: "06", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "dans un vallon du Mercantour, à deux heures de la Méditerranée" },
  "la-clusaz": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans une combe du massif des Aravis" },
  "la-mongie": { dep: "Hautes-Pyrénées", num: "65", reg: "Occitanie", climat: "montagne",
    cadre: "au pied du col du Tourmalet, sous le pic du Midi" },
  "la-plagne": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur les hauts versants de la Tarentaise, en plusieurs hameaux d'altitude" },
  "la-rosiere": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "en balcon sur la haute Tarentaise, face au col du Petit-Saint-Bernard" },
  "la-toussuire": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un plateau des Sybelles, au-dessus de la vallée de l'Arvan" },
  "le-corbier": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un replat du massif des Sybelles, face aux Aiguilles d'Arves" },
  "le-grand-bornand": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée du Borne, au pied de la chaîne des Aravis" },
  "les-arcs": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur le versant qui domine Bourg-Saint-Maurice, en paliers d'altitude" },
  "les-contamines": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond du val Montjoie, sous le dôme du Miage" },
  "les-deux-alpes": { dep: "Isère", num: "38", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un plateau entre deux vallées de l'Oisans, au pied d'un glacier" },
  "les-gets": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un col du Chablais, entre deux vallées" },
  "les-houches": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "à l'entrée de la vallée de Chamonix, sous l'aiguille du Goûter" },
  "les-menuires": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée des Belleville, étagée sur le versant" },
  "les-saisies": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un col du Beaufortain, ouvert sur le Mont-Blanc" },
  "megeve": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans un val du pays du Mont-Blanc, entre Aravis et Fiz" },
  "montgenevre": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "sur un col de la frontière italienne, au-dessus de Briançon" },
  "morzine": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au confluent de deux vallées du Chablais, sous les Hauts-Forts" },
  "meribel": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée des Allues, au cœur de la Tarentaise" },
  "metabief": { dep: "Doubs", num: "25", reg: "Bourgogne-Franche-Comté", climat: "montagne",
    cadre: "sur le versant du mont d'Or, dans le haut Jura" },
  "orcieres": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "au fond de la vallée du Drac, dans le Champsaur" },
  "peisey-vallandry": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un balcon boisé de la Tarentaise, à l'entrée de la Vanoise" },
  "risoul": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "en balcon au-dessus de la Durance, face au Queyras" },
  "saint-gervais": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au pied du versant nord du Mont-Blanc, au-dessus du Bon Nant" },
  "saint-lary-soulan": { dep: "Hautes-Pyrénées", num: "65", reg: "Occitanie", climat: "montagne",
    cadre: "dans la vallée d'Aure, au pied du massif du Néouvielle" },
  "sainte-foy-tarentaise": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "sur un versant exposé à l'est de la haute Tarentaise" },
  "samoens": { dep: "Haute-Savoie", num: "74", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la vallée du Giffre, sous le cirque du Fer-à-Cheval" },
  "serre-chevalier": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "le long de la vallée de la Guisane, entre Briançon et le Lautaret" },
  "superdevoluy": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "dans le cirque du Dévoluy, derrière ses falaises calcaires" },
  "tignes": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au bord d'un lac d'altitude, sous le glacier de la Grande Motte", eau: "lac" },
  "val-cenis": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la haute Maurienne, au pied du col du Mont-Cenis" },
  "val-thorens": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la vallée des Belleville, dans un cirque sans arbres" },
  "val-disere": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "au fond de la haute Tarentaise, sous le col de l'Iseran" },
  "valloire": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée de la Valloirette, entre Galibier et Télégraphe" },
  "valmeinier": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "en balcon sur la Maurienne, au pied du Crey du Quart" },
  "valmorel": { dep: "Savoie", num: "73", reg: "Auvergne-Rhône-Alpes", climat: "montagne",
    cadre: "dans la vallée du Morel, entre Tarentaise et Maurienne" },
  "vars": { dep: "Hautes-Alpes", num: "05", reg: "Provence-Alpes-Côte d'Azur", climat: "montagne",
    cadre: "sur le versant qui mène au col de Vars, au-dessus de la Durance" },
};


/** Le nom du type de climat, tel que Météo-France le nomme — et tel que les gens le cherchent :
 *  « climat océanique altéré » est la formule que meteo-bordeaux.com porte en tête de sa page
 *  climat, premier résultat non institutionnel sur « climat de bordeaux ». */
export const CLIMAT_NOM: Readonly<Record<Climat, string>> = {
  oceanique: "climat océanique",
  "oceanique-altere": "climat océanique altéré",
  "oceanique-degrade": "climat océanique dégradé",
  "semi-continental": "climat semi-continental",
  mediterraneen: "climat méditerranéen",
  montagne: "climat de montagne",
  tropical: "climat tropical",
  equatorial: "climat équatorial",
};

/** Ce que le type de climat fait AU TEMPS QU'IL FAIT, en une proposition. Le type seul est une
 *  étiquette ; c'est le mécanisme derrière qui mérite d'être lu, et il ne change pas d'un
 *  passage de robot à l'autre. */
export const CLIMAT_MECANIQUE: Readonly<Record<Climat, string>> = {
  oceanique:
    "l'océan tient les écarts serrés toute l'année et la pluie se répartit sur beaucoup de jours plutôt que sur quelques averses",
  "oceanique-altere":
    "l'influence de l'océan domine encore mais s'émousse vers l'intérieur, avec des étés plus chauds et des gelées d'hiver plus franches",
  "oceanique-degrade":
    "l'air atlantique arrive appauvri de son humidité, ce qui laisse des hivers gris et peu pluvieux et des étés où les orages font une bonne part du total",
  "semi-continental":
    "l'éloignement de la mer creuse l'écart entre les saisons, avec des hivers froids, des étés orageux et de longues inversions qui piègent la brume au fond des vallées",
  mediterraneen:
    "l'été est la saison sèche et c'est l'automne qui concentre la pluie, souvent en quelques épisodes brefs et violents",
  montagne:
    "l'altitude commande tout, la température perd en montant et le relief force l'air à s'élever puis à précipiter sur les versants au vent",
  tropical:
    "l'année se partage entre une saison sèche et une saison des pluies, la température varie peu d'un mois à l'autre et c'est l'humidité qui fait la différence",
  equatorial:
    "il fait chaud et humide toute l'année sans aucune saison froide, si bien que ce sont les saisons des pluies qui découpent l'année là où ailleurs ce serait le thermomètre",
};

/** LE SECOND MÉCANISME, autre aspect du même climat.
 *
 *  Pourquoi deux et non un : la même commune paraît sur dix-neuf vues, et la sonde du
 *  05.10.2026 a montré Strasbourg finissant SIX de ses paragraphes sur la même proposition de
 *  cent cinquante caractères. Un lecteur qui passe du radar aux pollens la relisait mot pour
 *  mot. Le tirage alterne donc entre les deux tables, sur un haché de la même graine que le
 *  gabarit — c'est exactement la raison pour laquelle de-city-facts porte `praegung` ET
 *  `zweitens`.
 *
 *  Même contrat que la première table : une proposition, pas de phrase, pas de deux-points,
 *  aucun chiffre que la page imprime déjà. */
export const CLIMAT_MECANIQUE_2: Readonly<Record<Climat, string>> = {
  oceanique:
    "les tempêtes d'ouest de l'automne et de l'hiver font l'essentiel des rafales de l'année, et la gelée reste rare au bord de l'eau",
  "oceanique-altere":
    "la douceur venue du large arrive émoussée, de sorte qu'une vague de chaleur d'été y mord plus franchement qu'à la côte",
  "oceanique-degrade":
    "les hivers sont gris sans être rudes, et c'est l'orage d'été qui apporte les cumuls les plus brutaux de l'année",
  "semi-continental":
    "l'hiver installe des brouillards tenaces que le soleil ne perce pas avant le milieu du jour, et l'été monte vite dès que le vent tombe",
  mediterraneen:
    "le ciel reste clair une grande partie de l'année, et quelques journées d'automne suffisent à faire une large part du total annuel de pluie",
  montagne:
    "la vallée et le sommet ne vivent pas la même journée, et une inversion peut laisser le haut au soleil pendant que le bas reste sous la grisaille",
  tropical:
    "la saison des pluies est aussi la saison cyclonique, et c'est le relief qui décide quel versant reçoit l'essentiel de l'eau",
  // POURQUOI LA GUYANE A SON PROPRE TYPE, trouvé en relisant la phrase rendue le 08.10.2026 :
  // la proposition tropicale ci-dessus parlait de « saison cyclonique » et de « versants », et
  // les deux sont fausses à Cayenne. La Guyane est à CINQ degrés de l'équateur, sous le seuil
  // où un cyclone peut se former — elle est hors de la ceinture — et c'est une plaine côtière
  // sous forêt, sans côte au vent ni côte sous le vent. Ce qui découpe son année est le double
  // passage annuel de la zone de convergence intertropicale. La phrase était déjà en ligne sur
  // Cayenne avant cette passe ; elle le serait devenue sur quatre pages.
  equatorial:
    "la zone de convergence intertropicale passe deux fois par an sur la région, ce qui donne deux saisons des pluies séparées par deux saisons plus sèches plutôt qu'une seule de chaque",
};

/** La clé `<cc>/<slug>` d'un lieu, dans l'ordre où la recherche doit l'essayer : le slug
 *  canonique de la base d'abord, puis slugify(nom) pour les lieux géocodés à la volée.
 *  Réimplémenté ici plutôt qu'importé de city-desc-overrides : ce module-là tire 22 Mo de
 *  portraits derrière lui, et rien de tout cela n'est nécessaire pour lire une clé. */
function franceKeys(cc: string, name: string, slug?: string): string[] {
  const c = cc.toLowerCase();
  const keys: string[] = [];
  if (slug) keys.push(`${c}/${slug.toLowerCase()}`);
  const bySlugify = `${c}/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

export interface FrVilleRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Un homonyme masqué dans le même pays ne doit JAMAIS hériter de la fiche du lieu principal —
   *  même règle que city-desc-overrides, et pour la même raison : Saint-Denis de Seine-Saint-Denis
   *  et les quinze autres Saint-Denis de métropole partagent le slug. */
  shadowed?: boolean;
}

/** La fiche France d'un lieu, ou undefined. Ne répond QUE pour les territoires français : le
 *  garde-fou de la langue est chez l'appelant, parce que lui seul sait dans quelle langue la
 *  page se rend. */
export function frVilleFaits(place: FrVilleRef): FrVilleFaits | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !FR_CC.has(cc.toUpperCase())) return undefined;
  for (const key of franceKeys(cc, place.name, place.slug)) {
    const row = FR_VILLES[key];
    if (row) return row;
  }
  return undefined;
}

/**
 * ── LES TROIS NOMS QUE LA MÉTROPOLE ET LA RÉUNION PORTENT TOUS LES DEUX ───────────────────
 *
 * Les CLÉS de cette table sont uniques ; les ÉTIQUETTES ne le sont pas. Mesuré le 09.10.2026
 * sur les 631 lignes, avec l'étiquette que la route passe réellement (le magasin de lieux par
 * `localizedCity`, le slug en dessous de 42 294 habitants) : trois noms sortent deux fois, et
 * les trois fois c'est la métropole contre La Réunion.
 *
 *   Saint-Denis   fr/saint-denis    96 128 (Seine-Saint-Denis)   re/saint-denis   154 765
 *   Saint-Louis   fr/saint-louis   < 42 000 (Haut-Rhin)          re/saint-louis    53 935
 *   Saint-Leu     fr/saint-leu     < 42 000 (Saône-et-Loire)     re/saint-leu      34 893
 *
 * LA CONTRE-ÉPREUVE EST LA MOITIÉ QUI DÉCIDE DE L'AMPLEUR, et elle est négative des deux
 * côtés : AUCUN homonyme à l'intérieur de la métropole, AUCUN entre deux territoires
 * d'outre-mer. Et les étiquettes homonymes sont exactement les SLUGS homonymes — pas une de
 * plus dans un sens ni dans l'autre —, donc l'ensemble se DÉDUIT de la table au lieu d'être
 * une liste à la main qui vieillirait en silence à la ligne suivante.
 *
 * CE QUE LA TABLE NE VOIT PAS, écrit ici pour que la prochaine passe ne le cherche pas : les
 * quinze autres Saint-Denis de métropole. Ils partagent le slug À L'INTÉRIEUR de la France,
 * n'ont donc pas de fiche (`shadowed` ⇒ frVilleFaits rend undefined) et leurs vues secondaires
 * sont sur noindex par la règle de l'ombre — cityIndexRobots, « DELIBERATELY NOT extended to
 * the secondary verticals ». Le jour où cette règle s'ouvre, ils rejoignent ce compte.
 */
const FR_HOMONYMES: ReadonlyMap<string, readonly string[]> = (() => {
  const parSlug = new Map<string, string[]>();
  for (const cle of Object.keys(FR_VILLES)) {
    const slug = cle.slice(cle.indexOf("/") + 1);
    const vu = parSlug.get(slug);
    if (vu) vu.push(cle);
    else parSlug.set(slug, [cle]);
  }
  for (const [slug, cles] of parSlug) if (cles.length < 2) parSlug.delete(slug);
  return parSlug;
})();

/** Pour le garde-fou : les slugs que deux territoires français se partagent. */
export const FR_HOMONYME_SLUGS: readonly string[] = [...FR_HOMONYMES.keys()].sort();

/** La clé de ce lieu dans la table, ou undefined — la MÊME recherche que frVilleFaits, pour
 *  qu'un lieu ne puisse pas être homonyme sous une clé et sans fiche sous une autre. */
function frCle(place: FrVilleRef): string | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !FR_CC.has(cc.toUpperCase())) return undefined;
  return franceKeys(cc, place.name, place.slug).find((k) => FR_VILLES[k]);
}

/** Les fiches des communes d'un AUTRE territoire français qui portent le même nom que
 *  celle-ci — vide pour 625 des 631 lignes. Voir FR_HOMONYMES. */
export function frHomonymes(place: FrVilleRef): FrVilleFaits[] {
  const cle = frCle(place);
  if (!cle) return [];
  const cles = FR_HOMONYMES.get(cle.slice(cle.indexOf("/") + 1));
  return cles ? cles.filter((c) => c !== cle).map((c) => FR_VILLES[c]) : [];
}

/**
 * LE TERRITOIRE, à écrire entre parenthèses derrière le nom d'une commune d'outre-mer — et
 * undefined en métropole, qui garde le nom nu.
 *
 * C'est `reg` et non `dep` : pour les cinq DROM les deux disent la même chose (« La Réunion »),
 * mais en Nouvelle-Calédonie et en Polynésie `dep` porte la province ou la subdivision
 * (« Province Sud », « Îles du Vent »), qui ne désigne pas le territoire et ne lèverait donc
 * aucune ambiguïté.
 *
 * POURQUOI LA MÉTROPOLE NE PORTE RIEN, et les trois raisons sont mesurées le 09.10.2026 (sur
 * DuckDuckGo France : google.fr a répondu par un captcha ce jour-là, qu'on ne résout pas) :
 *
 *   1. SON DÉPARTEMENT NE RENTRE PAS. « Qualité de l'air à Saint-Denis (Seine-Saint-Denis) »
 *      fait 50 unités pour un budget de 49 : la TÊTE elle-même déborde, donc clampTitle n'a
 *      plus rien à couper et le titre part trop long. Le code postal rentrerait — voir le 3.
 *   2. LES CONCURRENTS QUALIFIENT L'OUTRE-MER, PAS LA MÉTROPOLE. Sur « qualité de l'air
 *      saint-denis réunion », des cinq titres de pages de commune lisibles, trois portent le
 *      territoire entre parenthèses — « Qualité de l'air — Saint-Denis (Réunion) »
 *      (weather-ia), « Qualité de l'air à Saint-Denis (La Réunion) » (mavilleideale),
 *      « Saint-Denis, Saint-Denis, Réunion » (AccuWeather) — et deux ne portent rien. Les
 *      pages métropolitaines de la même mesure n'en portent aucune. Et « 974 » n'apparaît dans
 *      AUCUN titre de commune : il ne sert qu'aux pages de département (« Qualité de l'air
 *      La Réunion (974) »).
 *   3. LE NOM NU EST CELUI DE LA MÉTROPOLE. La requête sans qualificatif « qualité de l'air
 *      saint-denis » rend des pages d'Île-de-France et de l'Aude, pas une page réunionnaise
 *      identifiable. Qualifier la page métropolitaine lui retirerait son mot de queue sur la
 *      requête qu'elle sert déjà.
 *
 * ET L'EXCEPTION, écrite parce qu'elle est le contre-exemple de la règle : sur « qualité de
 * l'air saint-leu », quatre des six pages de commune sont réunionnaises. Là le nom nu est
 * celui de La Réunion, et le qualificatif tombe donc sur la page qui le possédait. Ce que cela
 * coûte est le mot de queue et jamais le nom — et le « Saint-Leu » de métropole est un
 * lieu-dit de Saône-et-Loire sans code postal, sous le plancher d'indexation des vues
 * secondaires : il n'y a pas de page à sauver en face.
 */
export function frTerritoire(place: FrVilleRef): string | undefined {
  if (place.countryCode?.toUpperCase() === "FR") return undefined;
  return frVilleFaits(place)?.reg;
}

/** La fiche d'un lieu CURATÉ — plage, station de ski, sommet — ou undefined.
 *
 *  Deux bestands, deux clés. Les pages /beach-weather et /ski-weather tirent de
 *  lib/travel-data et s'adressent par `curatedSlug(nom)`, qui n'est pas le slug de la commune :
 *  la station s'appelle « Chamonix » là où la commune est « Chamonix-Mont-Blanc ». La fonction
 *  essaie donc FR_SPOTS d'abord, puis FR_VILLES — ce second passage sert les douze plages qui
 *  portent le même nom que leur commune (Biarritz, Sète, Deauville, Étretat…) et qui n'ont pas
 *  besoin d'une deuxième ligne.
 *
 *  `curatedSlug` est importé de lib/seo/curated plutôt que réécrit ici, pour que la clé ne
 *  puisse pas diverger de celle que la route emploie réellement. */
export function frSpotFaits(place: { name: string; countryCode?: string }): FrVilleFaits | undefined {
  const cc = place.countryCode;
  if (!cc || !FR_CC.has(cc.toUpperCase())) return undefined;
  const s = curatedSlug(place.name);
  return FR_SPOTS[s] ?? FR_VILLES[`${cc.toLowerCase()}/${s}`];
}

/** Les clés des lieux curatés — pour le garde-fou. */
export const FR_SPOT_KEYS: readonly string[] = Object.keys(FR_SPOTS);

/** Vrai quand cette page doit lire la couche France : la langue EST le français et le lieu est
 *  en France. Les deux conditions, jamais une seule — c'est ce qui garde la campagne du
 *  05.10.2026 dans les limites qu'on lui a données. */
export function estPageFrFr(lang: string, countryCode?: string): boolean {
  return lang === "fr" && !!countryCode && FR_CC.has(countryCode.toUpperCase());
}

// ── « DANS LE RHÔNE », JAMAIS « DANS RHÔNE » ───────────────────────────────────────────────
//
// Un nom de département français porte un article, et la préposition fusionne avec lui : dans
// le Rhône, dans les Bouches-du-Rhône, en Haute-Savoie, dans l'Hérault, à Paris, à La Réunion.
// Lequel des six, l'orthographe ne le dit pas — la Loire et le Loiret, la Marne et le Morbihan,
// la Manche (« dans la Manche ») et la Gironde (« en Gironde ») — exactement le raisonnement
// qui a fait écrire à la main les 248 pays de fr-liaison.ts. Les soixante-quatorze départements
// que cette table sert sont donc listés ici un par un.
//
// Une ligne absente n'invente rien : depIn() renvoie alors undefined, et les gabarits qui s'en
// servent sortent du tirage. La règle corrige, elle ne devine pas.
const DEP_IN: Readonly<Record<string, string>> = {
  // Les deux collectivités du Pacifique : une province et une subdivision, pas un département.
  "Province Sud": "dans la Province Sud",
  "Îles du Vent": "aux Îles du Vent",
  "Lozère": "en Lozère",
  "Creuse": "en Creuse",
  "Haute-Saône": "en Haute-Saône",
  "Ardèche": "en Ardèche",
  "Alpes-de-Haute-Provence": "dans les Alpes-de-Haute-Provence",
  "Meuse": "dans la Meuse",
  "Aisne": "dans l'Aisne", "Alpes-Maritimes": "dans les Alpes-Maritimes",
  "Ardennes": "dans les Ardennes", "Aube": "dans l'Aube", "Aude": "dans l'Aude",
  "Bas-Rhin": "dans le Bas-Rhin", "Bouches-du-Rhône": "dans les Bouches-du-Rhône",
  "Calvados": "dans le Calvados", "Charente": "en Charente",
  "Charente-Maritime": "en Charente-Maritime", "Cher": "dans le Cher",
  "Corse-du-Sud": "en Corse-du-Sud", "Côte-d'Or": "en Côte-d'Or",
  "Côtes-d'Armor": "dans les Côtes-d'Armor", "Deux-Sèvres": "dans les Deux-Sèvres",
  "Doubs": "dans le Doubs", "Drôme": "dans la Drôme", "Essonne": "dans l'Essonne",
  "Ariège": "dans l'Ariège",
  "Aveyron": "dans l'Aveyron", "Haute-Loire": "en Haute-Loire",
  "Haute-Marne": "en Haute-Marne", "Jura": "dans le Jura", "Landes": "dans les Landes",
  "Vosges": "dans les Vosges",
  "Cantal": "dans le Cantal", "Dordogne": "en Dordogne", "Gers": "dans le Gers",
  "Lot": "dans le Lot", "Orne": "dans l'Orne", "Yonne": "dans l'Yonne",
  "Ain": "dans l'Ain", "Allier": "dans l'Allier", "Corrèze": "en Corrèze",
  "Indre": "dans l'Indre", "Loir-et-Cher": "en Loir-et-Cher", "Nièvre": "dans la Nièvre",
  "Saône-et-Loire": "en Saône-et-Loire",
  "Eure": "dans l'Eure", "Eure-et-Loir": "en Eure-et-Loir", "Finistère": "dans le Finistère",
  "Gard": "dans le Gard", "Gironde": "en Gironde", "Guadeloupe": "en Guadeloupe",
  "Guyane": "en Guyane", "Haut-Rhin": "dans le Haut-Rhin", "Haute-Corse": "en Haute-Corse",
  "Haute-Garonne": "en Haute-Garonne", "Haute-Savoie": "en Haute-Savoie",
  "Haute-Vienne": "en Haute-Vienne", "Hautes-Alpes": "dans les Hautes-Alpes",
  "Hautes-Pyrénées": "dans les Hautes-Pyrénées", "Hauts-de-Seine": "dans les Hauts-de-Seine",
  "Hérault": "dans l'Hérault", "Ille-et-Vilaine": "en Ille-et-Vilaine",
  "Indre-et-Loire": "en Indre-et-Loire", "Isère": "en Isère", "La Réunion": "à La Réunion",
  "Loire": "dans la Loire", "Loire-Atlantique": "en Loire-Atlantique",
  "Loiret": "dans le Loiret", "Lot-et-Garonne": "en Lot-et-Garonne",
  "Maine-et-Loire": "en Maine-et-Loire", "Manche": "dans la Manche", "Marne": "dans la Marne",
  "Martinique": "en Martinique", "Mayenne": "en Mayenne", "Mayotte": "à Mayotte",
  "Meurthe-et-Moselle": "en Meurthe-et-Moselle", "Morbihan": "dans le Morbihan",
  "Moselle": "en Moselle", "Nord": "dans le Nord", "Oise": "dans l'Oise", "Paris": "à Paris",
  "Pas-de-Calais": "dans le Pas-de-Calais", "Puy-de-Dôme": "dans le Puy-de-Dôme",
  "Pyrénées-Atlantiques": "dans les Pyrénées-Atlantiques",
  "Pyrénées-Orientales": "dans les Pyrénées-Orientales", "Rhône": "dans le Rhône",
  "Sarthe": "dans la Sarthe", "Savoie": "en Savoie", "Seine-Maritime": "en Seine-Maritime",
  "Seine-Saint-Denis": "en Seine-Saint-Denis", "Seine-et-Marne": "en Seine-et-Marne",
  "Somme": "dans la Somme", "Tarn": "dans le Tarn", "Tarn-et-Garonne": "en Tarn-et-Garonne",
  "Territoire de Belfort": "dans le Territoire de Belfort",
  "Val-de-Marne": "dans le Val-de-Marne", "Val-d'Oise": "dans le Val-d'Oise",
  "Var": "dans le Var", "Vaucluse": "dans le Vaucluse", "Vendée": "en Vendée",
  "Vienne": "dans la Vienne", "Yvelines": "dans les Yvelines",
};

/** Le département précédé de la préposition et de l'article que le français lui donne —
 *  « dans le Rhône », « en Haute-Savoie », « à Paris ». undefined pour un département absent
 *  de la table, et l'appelant écarte alors le gabarit qui en avait besoin. */
export function depIn(dep: string): string | undefined {
  return DEP_IN[dep];
}

/** Les départements classés, pour le garde-fou : chaque ligne de FR_VILLES doit en avoir un. */
export const DEP_IN_KEYS: readonly string[] = Object.keys(DEP_IN);

// ── « DU GRAND EST », PAS « DE GRAND EST » ─────────────────────────────────────────────────
//
// Même règle que pour les départements, et la même raison de l'écrire à la main : l'élision de
// fr-liaison corrige « de Occitanie » en « d'Occitanie » parce que le mot suivant commence par
// une voyelle, mais elle ne peut rien pour « de Hauts-de-France » ni pour « de Grand Est », où
// ce qui manque n'est pas une élision mais un article contracté. Les dix-huit régions que cette
// table sert portent donc leur « de » / « du » / « des » tout faits.
const REG_DE: Readonly<Record<string, string>> = {
  "Nouvelle-Calédonie": "de Nouvelle-Calédonie",
  "Polynésie française": "de Polynésie française",
  "Île-de-France": "d'Île-de-France",
  "Provence-Alpes-Côte d'Azur": "de Provence-Alpes-Côte d'Azur",
  "Auvergne-Rhône-Alpes": "d'Auvergne-Rhône-Alpes",
  "Occitanie": "d'Occitanie",
  "Nouvelle-Aquitaine": "de Nouvelle-Aquitaine",
  "Bretagne": "de Bretagne",
  "Pays de la Loire": "des Pays de la Loire",
  "Normandie": "de Normandie",
  "Hauts-de-France": "des Hauts-de-France",
  "Grand Est": "du Grand Est",
  "Bourgogne-Franche-Comté": "de Bourgogne-Franche-Comté",
  "Centre-Val de Loire": "du Centre-Val de Loire",
  "Corse": "de Corse",
  "La Réunion": "de La Réunion",
  "Martinique": "de Martinique",
  "Guadeloupe": "de Guadeloupe",
  "Guyane": "de Guyane",
  "Mayotte": "de Mayotte",
};

/** La région précédée de la forme contractée que le français lui donne — « du Grand Est »,
 *  « des Hauts-de-France », « d'Occitanie ». undefined pour une région absente de la table. */
export function regDe(reg: string): string | undefined {
  return REG_DE[reg];
}

/** Les régions classées, pour le garde-fou. */
export const REG_DE_KEYS: readonly string[] = Object.keys(REG_DE);
