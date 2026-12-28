// ── LE MAGHREB FRANCOPHONE, POUR LE FRANÇAIS SEULEMENT ─────────────────────────────────────
//
// Faits stables par ville — région marocaine, wilaya algérienne, gouvernorat tunisien, type de
// climat, cadre, vent nommé, eau. Cette table n'alimente QUE la langue `fr` et QUE le Maroc,
// l'Algérie et la Tunisie (voir MAGHREB_CC). Aucune autre langue et aucun autre pays ne la lit.
//
// C'est la commande du 08.10.2026 : améliorer les textes des grandes et moyennes villes
// d'Afrique du Nord en français, pour les lieux francophones et pour rien d'autre. L'Égypte et
// la Libye sont donc absentes — elles sont en Afrique du Nord mais n'y sont pas francophones,
// et un paragraphe français y serait écrit pour un marché qui n'existe pas.
//
// ── POURQUOI UNE COUCHE À PART, ET PAS UNE LIGNE DANS fr-city-facts ────────────────────────
// `fr-city-facts` dit explicitement le contraire : sa porte `estPageFrFr` exige un territoire
// FRANÇAIS, et son garde-fou nomme « le Maghreb » parmi les cas négatifs à tenir dehors, parce
// qu'un Marocain qui lit du français ne cherche pas un département et qu'une phrase sur
// Météo-France serait fausse à Casablanca. Les deux couches sont disjointes par construction :
// FR_CC et MAGHREB_CC n'ont aucun code en commun, donc les deux portes ne peuvent pas s'ouvrir
// sur la même page. Et `city-desc-overrides` reste hors de question pour la raison habituelle :
// son test exige les 34 langues pour chaque clé, ce qui est exactement ce que la commande exclut.
//
// ── CE QUE LA RECHERCHE FRANCOPHONE DU MAGHREB DEMANDE, MESURÉ LE 08.10.2026 ───────────────
// Sur google.com avec hl=fr et gl=ma / gl=dz / gl=tn. Requêtes : « météo casablanca », « météo
// marrakech », « météo alger », « météo tunis », « qualité de l'air casablanca », « climat de
// marrakech », « température de la mer agadir », « chergui maroc vent », « alerte météo maroc
// BMS », « sirocco tunisie chhili ».
//
//   LA SUBDIVISION   Les concurrents la portent TOUS dans le titre ou le fil d'Ariane, comme le
//                    département côté français : « Maroc (Marrakech-Safi) : Prévisions Meteo
//                    GRATUITE à 15 jours » (La Chaîne Météo), « Météo Marrakech (Marrakech-Safi)
//                    — Bulletin détaillé » (MeteoConsult), « Prévisions météo pour Casablanca,
//                    Casablanca-Settat » (MSN). C'est l'entité par laquelle ce marché trie ses
//                    lieux. Elle ne figurait dans le texte d'aucune vue de ce site.
//   LE NUMÉRO DE     …et seulement en Algérie. Les 58 wilayas sont numérotées, le numéro est sur
//   WILAYA           les plaques et tout le monde le connaît ; c'est le même jeton de recherche
//                    que « météo 974 » côté français. Le Maroc et la Tunisie n'ont pas
//                    d'équivalent, et on n'en invente pas un : `num` reste vide pour eux.
//   L'HORIZON        Et c'est ici que le modèle français NE SE TRANSPOSE PAS. En France, Trends
//                    donne « météo demain » 56 contre 3 à « 15 jours » et ZÉRO à « 14 jours ».
//                    Au Maghreb, les « Recherches associées » de Google portent, sur les trois
//                    pays : 10 jours, 14 jours, 15 jours, 20 jours, 25 jours, 30 jours, 1 mois,
//                    demain, par heure, aujourd'hui. Le premier résultat sur « météo casablanca »
//                    s'intitule « Météo Casablanca 14 jours ». C'est un marché d'horizon LONG,
//                    là où la France est un marché du lendemain. Importer la conclusion
//                    française aurait été l'erreur exacte que cette mesure évite.
//   L'INDICE D'AIR   Le Maroc lit sa qualité de l'air sur l'**IQA** — Indice de Qualité de l'Air,
//                    publié par le ministère de l'Équipement et de l'Eau — et non sur l'AQI
//                    anglophone ni sur l'ATMO français. Premier résultat sur « qualité de l'air
//                    casablanca » : « Indice de Qualité de l'Air (IQA) à Casablanca ».
//   LA VIGILANCE     Le vocabulaire officiel est le **BMS** (Bulletin Météorologique Spécial) et
//                    le **BAM** (Bulletin d'Alerte Météorologique). « Que signifie BMS en
//                    météo ? » sort dans le bloc « Autres questions » — les gens cherchent le
//                    sigle lui-même.
//   LES SERVICES     Ils ranquent en français et sous leur sigle : la **DGM** au Maroc, l'**ONM**
//                    (Office National de la Météorologie) en Algérie, l'**INM** (Institut
//                    National de la Météorologie) en Tunisie.
//   LE VENT NOMMÉ    Le **chergui** au Maroc, le **sirocco** en Algérie et en Tunisie, où il
//                    s'appelle aussi le **chhili**. Mesuré : « Qu'est-ce que le vent chergui ? »,
//                    « Quel vent souffle au Maroc ? » et « Quels sont les noms des vents au
//                    Maroc ? » sont tous dans « Autres questions ».
//
// ── TYPOGRAPHIE ────────────────────────────────────────────────────────────────────────────
// Espace INSÉCABLE avant « : ; ? ! » et à l'intérieur des guillemets français, comme
// `typography.guard` l'exige pour le français. La couche française sœur, elle, a laissé passer
// des espaces ordinaires parce que le garde-fou ne reconnaît pas un fichier NEUF comme
// francophone (il va par nom de fichier) — ce n'est pas une raison de répéter l'écart, et le
// garde-fou de cette couche-ci le vérifie lui-même.
//
// L'espace insécable vit UNIQUEMENT dans la prose entre guillemets. Jamais dans la syntaxe :
// un U+00A0 devant le deux-points d'une clé est accepté par TypeScript, laisse `tsc` et toute
// la suite au vert, et rend pourtant la ligne invisible aux OUTILS, dont le garde-fou. C'est
// arrivé à `"fr/saint-leu" :` le 06.10.2026. Le test compare donc le nombre de clés que la
// SOURCE écrit et le nombre que la table CONNAÎT à l'exécution.
//
// Apostrophe ASCII partout, comme le reste du dépôt l'écrit pour le français.

import { slugify } from "@/lib/slug";

/** Les trois pays que « le Maghreb francophone » recouvre ici.
 *
 *  La Libye et l'Égypte sont en Afrique du Nord et n'y sont PAS : la seconde langue y est
 *  l'anglais, et une page française pour Benghazi serait le jumeau machine d'un lieu étranger —
 *  exactement ce que `LOCALIZED_SECONDARY_MIN_POP` doit tenir dehors. La Mauritanie non plus :
 *  le français n'y a plus de statut officiel depuis 1991, et ses treize localités au-dessus de
 *  30 000 habitants ne portent pas un marché de recherche. Le Sahara occidental (EH) est hors
 *  table pour une raison de donnée et non de politique : la base ne compte que trois localités
 *  au-dessus de 30 000 là-bas, dont aucune n'atteint le seuil des vues secondaires. */
export const MAGHREB_CC: ReadonlySet<string> = new Set(["MA", "DZ", "TN"]);

/** Comment s'appelle la subdivision, par pays. C'est le mot que la SERP emploie, et il n'est
 *  pas interchangeable : une « wilaya » marocaine ou une « région » tunisienne sonneraient
 *  aussitôt comme une traduction automatique. */
export const SUBDIVISION: Readonly<Record<string, string>> = {
  MA: "région",
  DZ: "wilaya",
  TN: "gouvernorat",
};

/** La typologie de climat, dans les mots que les pages climat francophones du Maghreb
 *  emploient. Un type, pas une température : il est vrai à chaque passage du robot.
 *
 *  Sept types et non les cinq de Köppen, parce que deux distinctions comptent ici et que la
 *  classification universitaire les écrase : la façade ATLANTIQUE marocaine, que le courant des
 *  Canaries tient fraîche tout l'été alors qu'elle est à la même latitude que le Sahara, et
 *  l'étage de MONTAGNE de l'Atlas, où il neige chaque hiver à moins de cent kilomètres des
 *  palmeraies. Les confondre avec « méditerranéen » et « semi-aride » ferait écrire des phrases
 *  fausses sur Agadir et sur Ifrane. */
export type ClimatMaghreb =
  | "mediterraneen"  // la côte méditerranéenne : Alger, Tunis, Tanger, Bejaia, Bizerte
  | "atlantique"     // la façade atlantique marocaine, rafraîchie par le courant des Canaries
  | "continental"    // l'intérieur et les hautes plaines : Fès, Constantine, Sétif, Batna
  | "semi-aride"     // les plaines sèches : Marrakech, Djelfa, Kairouan, Sidi Bel Abbès
  | "aride"          // le présaharien : Biskra, Errachidia, Guelmim, Laghouat, Gabès
  | "desertique"     // le Sahara même : Ouargla, Ghardaïa, El Oued, Béchar
  | "montagne";      // l'étage d'altitude de l'Atlas : Ifrane, Khenifra, Azrou

export interface MaghrebVilleFaits {
  /** La région (MA), la wilaya (DZ) ou le gouvernorat (TN), orthographiée comme la SERP
   *  francophone l'écrit. C'est la CLÉ de ADM_IN ci-dessous : une valeur absente de cette
   *  table-là écarte les gabarits qui en avaient besoin, elle n'en invente pas la préposition. */
  adm: string;
  /** Le numéro de wilaya — « 16 » pour Alger, « 31 » pour Oran. Algérie seulement, et jeton de
   *  recherche à part entière. Absent partout ailleurs, parce qu'il n'existe pas ailleurs. */
  num?: string;
  climat: ClimatMaghreb;
  /** Un groupe PRÉPOSITIONNEL qui situe la ville, prêt à être posé devant une virgule : « dans
   *  la plaine du Haouz, face à la barrière neigeuse du Haut Atlas ». Jamais une proposition,
   *  jamais un verbe — il est inséré dans des phrases dont le sujet est ailleurs.
   *
   *  OBLIGATOIRE dans chaque gabarit, et le garde-fou l'exige. La couche française l'a appris en
   *  mesurant : sans lui, 841 de ses 3 003 paragraphes étaient identiques au mot près, parce que
   *  des communes voisines partagent subdivision ET type de climat. Ici le risque est le même en
   *  pire — les quatorze villes de la wilaya d'Alger partagent tout sauf leur situation. */
  cadre: string;
  /** La ville est-elle AU BORD de l'eau, et de laquelle ?
   *
   *  « mer » pour la Méditerranée, « ocean » pour l'Atlantique — et la distinction n'est pas
   *  cosmétique, c'est un fait de température. Le courant des Canaries et la remontée d'eau
   *  froide qui l'accompagne tiennent l'Atlantique marocain autour de 18–21 °C en plein été,
   *  quand la Méditerranée dépasse 26 °C à la même latitude. C'est la chose que le chiffre du
   *  jour ne dit pas et qui ne change pas d'un passage de robot à l'autre.
   *
   *  Renseigné À LA MAIN, et seulement pour les villes au bord de l'eau ELLE-MÊME. Ni Kénitra,
   *  ni Tétouan, ni Aït Melloul, qui en sont à dix kilomètres ; ni Tunis ni Nador, qui bordent
   *  un lac et une lagune et non la mer ouverte ; ni Kairouan, que son nom de « Sahel » ferait
   *  prendre pour une ville côtière alors qu'elle est à soixante kilomètres dans les terres. */
  eau?: "mer" | "ocean";
  /** Le vent régional nommé, avec son article : « le chergui », « le sirocco ». Absent là où il
   *  n'y en a pas — la règle corrige, elle n'invente pas. */
  vent?: string;
  /** La ville est-elle une STATION DE NEIGE, c'est-à-dire un lieu où l'on cherche la neige ?
   *
   *  MESURÉ LE 09.10.2026, et le résultat est un piège évité de justesse. Sur « météo ifrane »
   *  (gl=ma), les « Recherches associées » portent « Météo Ifrane neige » ET « Météo Ifrane
   *  neige 15 jours » — un modificateur propre à la ville, comme l'eau côté français.
   *
   *  MAIS CE N'EST PAS UNE PROPRIÉTÉ DU CLIMAT. Azrou et Midelt sont dans cette table avec le
   *  MÊME `climat: "montagne"`, Azrou est à dix-sept kilomètres d'Ifrane, et ni l'une ni
   *  l'autre ne fait apparaître « neige » : leurs recherches associées ne portent que les
   *  formules d'horizon habituelles. Le déclencheur est la STATION, pas l'altitude ni le type —
   *  exactement le rapport Chamonix / Grenoble du côté français, où le climat de montagne était
   *  partagé et la question de la neige ne l'était pas.
   *
   *  Donc : renseigné À LA MAIN, jamais dérivé de `climat`, et aujourd'hui une seule ville de
   *  la table le porte. Une règle qui l'aurait déduit du type aurait écrit la question de la
   *  neige sur Azrou, Midelt, Khenifra et Aflou, où rien ne la pose. */
  neige?: true;
}

/** Clés `<cc>/<slug>` en minuscules : le slug est celui que slugify() produit sur le nom tel que
 *  le magasin de lieux l'écrit, et ce nom est souvent ANGLAIS — « Tangier » et non Tanger,
 *  « Marrakesh » et non Marrakech, « Fes » et non Fès, « Algiers » et non Alger. C'est le piège
 *  qui avait fait rater quatre villes à la couche française (« Dunkirk » pour Dunkerque). Les
 *  93 clés ci-dessous ont été vérifiées une à une contre les slugs de la sitemap livrée le
 *  08.10.2026 : 93 présentes, 0 manquante. */
export const MAGHREB_VILLES: Readonly<Record<string, MaghrebVilleFaits>> = {
  // ── MAROC ────────────────────────────────────────────────────────────────────────────────
  "ma/casablanca": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "sur la plaine côtière de la Chaouia, face à l'Atlantique", eau: "ocean", vent: "le chergui" },
  "ma/rabat": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur la rive sud de l'embouchure du Bouregreg", eau: "ocean", vent: "le chergui" },
  "ma/fes": { adm: "Fès-Meknès", climat: "continental",
    cadre: "dans la trouée qui sépare le Rif du Moyen Atlas, au bord du plateau du Saïs" },
  "ma/fes-al-bali": { adm: "Fès-Meknès", climat: "continental",
    cadre: "au creux de la vallée de l'oued Fès, dans la vieille ville" },
  "ma/tangier": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "au bord du détroit de Gibraltar, là où l'Atlantique rejoint la Méditerranée", eau: "mer" },
  "ma/marrakesh": { adm: "Marrakech-Safi", climat: "semi-aride",
    cadre: "dans la plaine du Haouz, face à la barrière neigeuse du Haut Atlas", vent: "le chergui" },
  "ma/sale": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur la rive nord de l'embouchure du Bouregreg, face à Rabat", eau: "ocean", vent: "le chergui" },
  "ma/agadir": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "au fond d'une large baie ouverte sur l'Atlantique, à l'entrée de la plaine du Souss", eau: "ocean" },
  "ma/meknes": { adm: "Fès-Meknès", climat: "continental",
    cadre: "sur le plateau du Saïs, entre le Zerhoun et les premiers reliefs du Moyen Atlas" },
  "ma/oujda": { adm: "l'Oriental", climat: "semi-aride",
    cadre: "dans la plaine des Angad, adossée aux monts des Beni Snassen" },
  "ma/kenitra": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur le Sebou, au cœur de la plaine du Gharb, à quelques kilomètres de l'océan" },
  "ma/tetouan": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "au pied du Jbel Dersa, dans la vallée qui descend vers la côte méditerranéenne" },
  "ma/al-hoceima": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "sur une baie rocheuse du Rif, face à la Méditerranée", eau: "mer" },
  "ma/temara": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur le littoral atlantique, au sud immédiat de Rabat", eau: "ocean", vent: "le chergui" },
  "ma/safi": { adm: "Marrakech-Safi", climat: "atlantique",
    cadre: "au creux d'une baie atlantique que ferment des falaises", eau: "ocean" },
  "ma/mohammedia": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "sur la côte atlantique, entre Casablanca et l'embouchure du Nfifikh", eau: "ocean", vent: "le chergui" },
  "ma/khouribga": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "sur le plateau des phosphates, à huit cents mètres au-dessus de la Chaouia" },
  "ma/el-jadida": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "au bord de l'Atlantique, derrière les remparts de l'ancienne Mazagan", eau: "ocean" },
  "ma/beni-mellal": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "au pied du Haut Atlas, à la lisière de la plaine irriguée du Tadla" },
  "ma/sale-al-jadida": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur le plateau qui domine Salé, en retrait du littoral" },
  "ma/ait-melloul": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "sur la rive sud du Souss, aux portes d'Agadir" },
  "ma/nador": { adm: "l'Oriental", climat: "mediterraneen",
    cadre: "au bord de la lagune de Marchica, que ferme un cordon de sable face à la Méditerranée" },
  "ma/dar-bouazza": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "sur le littoral atlantique, au sud-ouest de Casablanca", eau: "ocean", vent: "le chergui" },
  "ma/taza": { adm: "Fès-Meknès", climat: "continental",
    cadre: "dans le couloir qui sépare le Rif du Moyen Atlas, sur la route de l'Oriental" },
  "ma/settat": { adm: "Casablanca-Settat", climat: "semi-aride",
    cadre: "au cœur du plateau céréalier de la Chaouia" },
  "ma/berrechid": { adm: "Casablanca-Settat", climat: "semi-aride",
    cadre: "dans la plaine de la Chaouia, au sud de Casablanca" },
  "ma/khemisset": { adm: "Rabat-Salé-Kénitra", climat: "semi-aride",
    cadre: "sur le plateau des Zemmour, à mi-chemin de Rabat et de Meknès" },
  "ma/inezgane": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "sur la rive nord du Souss, à la porte d'Agadir" },
  "ma/dchira-el-jihadia": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "dans l'agglomération d'Agadir, le long de la vallée du Souss" },
  "ma/ksar-el-kebir": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "atlantique",
    cadre: "dans la plaine du Loukkos, en amont de Larache" },
  "ma/larache": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "atlantique",
    cadre: "à l'embouchure du Loukkos, sur la côte atlantique", eau: "ocean" },
  "ma/guelmim": { adm: "Guelmim-Oued Noun", climat: "aride",
    cadre: "au pied de l'Anti-Atlas, à la porte du Sahara" },
  "ma/khenifra": { adm: "Béni Mellal-Khénifra", climat: "montagne",
    cadre: "à huit cents mètres, sur l'Oum Errabiâ, au cœur du Moyen Atlas" },
  "ma/berkane": { adm: "l'Oriental", climat: "semi-aride",
    cadre: "dans la plaine de la basse Moulouya, au pied des Beni Snassen" },
  "ma/taourirt": { adm: "l'Oriental", climat: "semi-aride",
    cadre: "sur le couloir de la Moulouya, entre Oujda et Guercif" },
  "ma/bouskoura": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "sur le plateau boisé qui ferme Casablanca au sud", vent: "le chergui" },
  "ma/al-fqih-ben-calah": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "dans la plaine irriguée du Tadla, au nord de Béni Mellal" },
  "ma/oued-zem": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "sur le plateau des phosphates, à l'est de Khouribga" },
  "ma/el-kelaa-des-srarhna": { adm: "Marrakech-Safi", climat: "semi-aride",
    cadre: "dans la plaine du Haouz, au nord de Marrakech", vent: "le chergui" },
  "ma/sidi-slimane": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "dans la plaine du Gharb, sur les terres irriguées de la Beht" },
  "ma/errachidia": { adm: "Drâa-Tafilalet", climat: "aride",
    cadre: "sur le Ziz, entre le Haut Atlas et les palmeraies du Tafilalet" },

  // ── MAROC, SECONDE TRANCHE : DE 50 000 À 100 000 (09.10.2026) ────────────────────────────
  //
  // Ces villes-là sont SOUS le seuil des vues secondaires et au-dessus de celui de la page
  // principale (2 000 habitants, PRIMARY_CITY_MIN_POP) : elles gagnent donc le paragraphe
  // principal, le titre et la FAQ, et elles seront prêtes le jour où
  // ADMIN_LANG_SECONDARY_MIN_POP descendra de 100 000 à 50 000.
  //
  // DEUX PIÈGES QUE SEULES LES COORDONNÉES ONT ATTRAPÉS, et qui se lisaient parfaitement bien :
  //   `ma/dakhla` est à 30,41 N / 9,55 O — c'est un quartier d'AGADIR, pas la Dakhla du Sahara
  //   occidental, qui est mille kilomètres plus au sud (23,7 N). Un cadre parlant de péninsule
  //   atlantique et de lagune aurait été faux sur toute la ligne.
  //   `tn/douane` (plus bas) a été écarté pour une raison voisine : GeoNames lui donne 60 192
  //   habitants, mais « douane » est le mot français pour le poste de frontière, et le lieu
  //   n'existe sur aucune carte. Le même cas avait déjà été écarté à la main en 2026.
  "ma/guercif": { adm: "l'Oriental", climat: "semi-aride",
    cadre: "dans le couloir de la Moulouya, entre Taza et Oujda" },
  "ma/oulad-teima": { adm: "Souss-Massa", climat: "semi-aride",
    cadre: "dans la plaine irriguée du Souss, à l'est d'Agadir" },
  "ma/ben-guerir": { adm: "Marrakech-Safi", climat: "semi-aride",
    cadre: "sur le plateau des Rehamna, au nord de Marrakech", vent: "le chergui" },
  "ma/ouislane": { adm: "Fès-Meknès", climat: "continental",
    cadre: "en bordure de Meknès, sur le plateau du Saïs" },
  "ma/tiflet": { adm: "Rabat-Salé-Kénitra", climat: "semi-aride",
    cadre: "sur le plateau des Zemmour, entre Rabat et Khemisset" },
  "ma/lqoliaa": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "dans la plaine du Souss, au sud-est d'Agadir" },
  "ma/taroudant": { adm: "Souss-Massa", climat: "semi-aride",
    cadre: "dans la plaine du Souss, derrière ses remparts de terre, entre Haut Atlas et Anti-Atlas" },
  "ma/sefrou": { adm: "Fès-Meknès", climat: "continental",
    cadre: "au pied du Moyen Atlas, au-dessus de la plaine de Fès" },
  "ma/essaouira": { adm: "Marrakech-Safi", climat: "atlantique",
    cadre: "sur une pointe battue par le vent, face aux îles Purpuraires", eau: "ocean", vent: "les alizés" },
  "ma/fnidek": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "sur la côte méditerranéenne, au pied du Jbel Musa", eau: "mer" },
  "ma/sidi-kacem": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "dans la plaine du Gharb, au pied des collines du Zerhoun" },
  "ma/tiznit": { adm: "Souss-Massa", climat: "semi-aride",
    cadre: "derrière ses remparts de pisé, à la lisière de l'Anti-Atlas" },
  "ma/tan-tan": { adm: "Guelmim-Oued Noun", climat: "aride",
    cadre: "sur le bas Drâa, à la porte du Sahara atlantique" },
  "ma/ouarzazate": { adm: "Drâa-Tafilalet", climat: "aride",
    cadre: "au sud du Haut Atlas, à l'entrée de la vallée du Drâa" },
  "ma/souk-el-arbaa": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "au cœur de la plaine du Gharb, sur la route de Larache" },
  "ma/youssoufia": { adm: "Marrakech-Safi", climat: "semi-aride",
    cadre: "sur le plateau phosphatier, entre Safi et Marrakech" },
  "ma/ifrane": { adm: "Fès-Meknès", climat: "montagne",
    cadre: "à mille six cents mètres, au cœur des cédraies du Moyen Atlas", neige: true },
  "ma/lahraouyine": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "à la limite sud-est de Casablanca", vent: "le chergui" },
  "ma/martil": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "à l'embouchure de l'oued Martil, sur la côte méditerranéenne", eau: "mer" },
  "ma/ain-harrouda": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "entre Casablanca et Mohammedia, en arrière du littoral", vent: "le chergui" },
  "ma/souq-sebt-oulad-nemma": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "dans la plaine irriguée du Tadla, au nord de Fkih Ben Salah" },
  "ma/skhirate": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "sur le littoral atlantique, entre Rabat et Bouznika", eau: "ocean", vent: "le chergui" },
  "ma/ouezzane": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "sur les premières pentes du Rif, au-dessus de la plaine du Gharb" },
  "ma/benslimane": { adm: "Casablanca-Settat", climat: "atlantique",
    cadre: "sur le plateau boisé qui domine la côte, entre Casablanca et Rabat" },
  "ma/beni-enzar": { adm: "l'Oriental", climat: "mediterraneen",
    cadre: "au bord de la Méditerranée, au contact de Melilla", eau: "mer" },
  "ma/mdiq": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "sur la côte méditerranéenne, au pied des hauteurs du Dersa", eau: "mer" },
  "ma/sidi-bennour": { adm: "Casablanca-Settat", climat: "semi-aride",
    cadre: "dans la plaine céréalière des Doukkala" },
  "ma/midelt": { adm: "Drâa-Tafilalet", climat: "montagne",
    cadre: "à quinze cents mètres, dans le couloir qui sépare le Moyen du Haut Atlas" },
  "ma/azrou": { adm: "Fès-Meknès", climat: "montagne",
    cadre: "à douze cents mètres, au milieu des cédraies du Moyen Atlas" },
  "ma/tirhanimine": { adm: "Tanger-Tétouan-Al Hoceïma", climat: "mediterraneen",
    cadre: "sur les hauteurs qui dominent la baie d'Al Hoceïma" },
  "ma/my-drarga": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "dans la vallée du Souss, en bordure de l'agglomération d'Agadir" },
  "ma/dakhla": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "dans l'agglomération d'Agadir, en arrière du front de mer" },
  "ma/ain-el-aouda": { adm: "Rabat-Salé-Kénitra", climat: "semi-aride",
    cadre: "sur le plateau qui ferme Rabat au sud" },
  "ma/ben-jerrar": { adm: "Souss-Massa", climat: "atlantique",
    cadre: "dans la plaine du Souss, près d'Aït Melloul" },
  "ma/ad-darwa": { adm: "Casablanca-Settat", climat: "semi-aride",
    cadre: "dans la Chaouia, au sud-est de Casablanca" },
  "ma/al-aaroui": { adm: "l'Oriental", climat: "mediterraneen",
    cadre: "dans la plaine du Gareb, au sud de Nador" },
  "ma/kasba-tadla": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "sur l'Oum Errabiâ, à l'entrée de la plaine du Tadla" },
  "ma/bejaad": { adm: "Béni Mellal-Khénifra", climat: "semi-aride",
    cadre: "sur le plateau, entre Khouribga et Oued Zem" },
  "ma/sidi-taibi": { adm: "Rabat-Salé-Kénitra", climat: "atlantique",
    cadre: "entre Kénitra et le littoral, dans la plaine du Gharb" },

  // ── ALGÉRIE ──────────────────────────────────────────────────────────────────────────────
  "dz/algiers": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "en amphithéâtre au-dessus de la baie, sur les collines du Sahel algérois", eau: "mer" },
  "dz/oran": { adm: "Oran", num: "31", climat: "mediterraneen",
    cadre: "au fond d'une baie que domine le djebel Murdjadjo", eau: "mer" },
  "dz/constantine": { adm: "Constantine", num: "25", climat: "continental",
    cadre: "à six cents mètres, sur le rocher que creusent les gorges du Rhumel" },
  "dz/annaba": { adm: "Annaba", num: "23", climat: "mediterraneen",
    cadre: "au bord du golfe, au pied du massif boisé de l'Edough", eau: "mer" },
  "dz/blida": { adm: "Blida", num: "09", climat: "mediterraneen",
    cadre: "au pied de l'Atlas blidéen, à la lisière sud de la Mitidja" },
  "dz/batna": { adm: "Batna", num: "05", climat: "continental",
    cadre: "à mille mètres, dans un bassin ouvert des Aurès" },
  "dz/bab-ezzouar": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "dans la Mitidja orientale, à l'est d'Alger" },
  "dz/djelfa": { adm: "Djelfa", num: "17", climat: "semi-aride",
    cadre: "à onze cents mètres, sur les Hauts Plateaux, au pied des monts des Ouled Naïl" },
  "dz/setif": { adm: "Sétif", num: "19", climat: "continental",
    cadre: "à onze cents mètres, sur les hautes plaines sétifiennes" },
  "dz/sidi-bel-abbes": { adm: "Sidi Bel Abbès", num: "22", climat: "semi-aride",
    cadre: "dans la plaine de la Mekerra, au sud des monts du Tessala" },
  "dz/biskra": { adm: "Biskra", num: "07", climat: "aride",
    cadre: "à la porte du Sahara, au débouché des gorges de l'Aurès", vent: "le sirocco" },
  "dz/tebessa": { adm: "Tébessa", num: "12", climat: "semi-aride",
    cadre: "à huit cents mètres, sur les hautes plaines, près de la frontière tunisienne" },
  "dz/el-oued": { adm: "El Oued", num: "39", climat: "desertique",
    cadre: "au cœur du Souf, parmi les palmeraies plantées en cuvette", vent: "le sirocco" },
  "dz/skikda": { adm: "Skikda", num: "21", climat: "mediterraneen",
    cadre: "sur le golfe de Stora, au pied des collines côtières", eau: "mer" },
  "dz/tiaret": { adm: "Tiaret", num: "14", climat: "continental",
    cadre: "à onze cents mètres, sur les hauts plateaux du Sersou" },
  "dz/chlef": { adm: "Chlef", num: "02", climat: "semi-aride",
    cadre: "dans la vallée du Chéliff, entre l'Ouarsenis et le Dahra" },
  "dz/bejaia": { adm: "Béjaïa", num: "06", climat: "mediterraneen",
    cadre: "au pied du mont Gouraya, sur le golfe de Béjaïa", eau: "mer" },
  "dz/tlemcen": { adm: "Tlemcen", num: "13", climat: "continental",
    cadre: "à huit cents mètres, sur le rebord du plateau que domine Lalla Setti" },
  "dz/ouargla": { adm: "Ouargla", num: "30", climat: "desertique",
    cadre: "au creux d'une cuvette saharienne, au milieu d'une immense palmeraie", vent: "le sirocco" },
  "dz/bechar": { adm: "Béchar", num: "08", climat: "desertique",
    cadre: "au pied de la Barga, à l'entrée du Sahara occidental", vent: "le sirocco" },
  "dz/mostaganem": { adm: "Mostaganem", num: "27", climat: "mediterraneen",
    cadre: "sur le plateau qui domine le golfe d'Arzew", eau: "mer" },
  "dz/bordj-bou-arreridj": { adm: "Bordj Bou Arréridj", num: "34", climat: "continental",
    cadre: "à neuf cents mètres, entre les Bibans et la plaine du Hodna" },
  "dz/el-achir": { adm: "Bordj Bou Arréridj", num: "34", climat: "continental",
    cadre: "sur les hautes plaines, à l'ouest de Bordj Bou Arréridj" },
  "dz/souk-ahras": { adm: "Souk Ahras", num: "41", climat: "continental",
    cadre: "à sept cents mètres, dans les monts de la Medjerda, près de la frontière tunisienne" },
  "dz/medea": { adm: "Médéa", num: "26", climat: "continental",
    cadre: "à neuf cents mètres, sur le versant sud de l'Atlas blidéen" },
  "dz/el-eulma": { adm: "Sétif", num: "19", climat: "continental",
    cadre: "sur les hautes plaines sétifiennes, à l'est de Sétif" },
  "dz/touggourt": { adm: "Touggourt", num: "55", climat: "desertique",
    cadre: "dans la vallée de l'Oued Righ, au milieu des palmeraies", vent: "le sirocco" },
  "dz/ghardaia": { adm: "Ghardaïa", num: "47", climat: "desertique",
    cadre: "dans la vallée du M'Zab, étagée au-dessus de l'oued", vent: "le sirocco" },
  "dz/saida": { adm: "Saïda", num: "20", climat: "semi-aride",
    cadre: "à huit cents mètres, au pied des monts de Saïda, à l'entrée des Hauts Plateaux" },
  "dz/laghouat": { adm: "Laghouat", num: "03", climat: "aride",
    cadre: "sur l'oued M'Zi, au pied de l'Atlas saharien", vent: "le sirocco" },
  "dz/msila": { adm: "M'Sila", num: "28", climat: "semi-aride",
    cadre: "dans la plaine du Hodna, près du chott" },
  "dz/jijel": { adm: "Jijel", num: "18", climat: "mediterraneen",
    cadre: "sur la côte de la Petite Kabylie, entre la mer et la montagne boisée", eau: "mer" },
  "dz/relizane": { adm: "Relizane", num: "48", climat: "semi-aride",
    cadre: "dans la basse vallée du Chéliff" },
  "dz/bordj-el-kiffan": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "sur le littoral, à l'est immédiat d'Alger", eau: "mer" },
  "dz/guelma": { adm: "Guelma", num: "24", climat: "continental",
    cadre: "dans la vallée de la Seybouse, au pied de la Mahouna" },
  "dz/rouiba": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "dans la Mitidja orientale, en retrait du littoral algérois" },
  "dz/ain-beida": { adm: "Oum El Bouaghi", num: "04", climat: "continental",
    cadre: "à près de mille mètres, sur les hautes plaines constantinoises" },
  "dz/khenchela": { adm: "Khenchela", num: "40", climat: "continental",
    cadre: "à mille deux cents mètres, sur le versant nord des Aurès" },
  "dz/bou-saada": { adm: "M'Sila", num: "28", climat: "aride",
    cadre: "à l'entrée du désert, au pied des monts des Ouled Naïl", vent: "le sirocco" },
  "dz/mascara": { adm: "Mascara", num: "29", climat: "semi-aride",
    cadre: "à six cents mètres, sur les coteaux qui dominent la plaine de l'Habra" },
  "dz/baraki": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "dans la Mitidja, au sud de l'agglomération d'Alger" },
  "dz/tizi-ouzou": { adm: "Tizi Ouzou", num: "15", climat: "mediterraneen",
    cadre: "dans la vallée du Sebaou, au pied du Djurdjura" },

  // ── ALGÉRIE, SECONDE TRANCHE : DE 50 000 À 100 000 (09.10.2026) ──────────────────────────
  //
  // Les numéros suivent le découpage en vigueur, DIX wilayas du Sud comprises, créées en 2019 :
  // Ouled Djellal (51) et El Menia (58) figurent ici et ne sont plus Biskra ni Ghardaïa.
  // Écrire l'ancien rattachement serait une erreur de fait, pas une approximation.
  "dz/barika": { adm: "Batna", num: "05", climat: "semi-aride",
    cadre: "dans la plaine du Hodna, au pied du versant ouest des Aurès" },
  "dz/ain-oussera": { adm: "Djelfa", num: "17", climat: "semi-aride",
    cadre: "sur les Hauts Plateaux, au nord de Djelfa" },
  "dz/messaad": { adm: "Djelfa", num: "17", climat: "aride",
    cadre: "au pied sud des monts des Ouled Naïl, à la lisière du désert" },
  "dz/aflou": { adm: "Laghouat", num: "03", climat: "montagne",
    cadre: "à quatorze cents mètres, sur le djebel Amour" },
  "dz/beni-mered": { adm: "Blida", num: "09", climat: "mediterraneen",
    cadre: "dans la Mitidja, au nord de Blida" },
  "dz/el-khroub": { adm: "Constantine", num: "25", climat: "continental",
    cadre: "sur les hautes plaines, au sud de Constantine" },
  "dz/maghnia": { adm: "Tlemcen", num: "13", climat: "semi-aride",
    cadre: "dans la plaine de la Tafna, près de la frontière marocaine" },
  "dz/el-bayadh": { adm: "El Bayadh", num: "32", climat: "semi-aride",
    cadre: "à treize cents mètres, sur le versant sud de l'Atlas saharien" },
  "dz/hamma-bouziane": { adm: "Constantine", num: "25", climat: "continental",
    cadre: "dans la vallée du Rhumel, au nord de Constantine" },
  "dz/tamanghasset": { adm: "Tamanrasset", num: "11", climat: "desertique",
    cadre: "à quatorze cents mètres, au pied des pitons volcaniques du Hoggar" },
  "dz/rouissat": { adm: "Ouargla", num: "30", climat: "desertique",
    cadre: "en bordure de la palmeraie d'Ouargla", vent: "le sirocco" },
  "dz/khemis-miliana": { adm: "Aïn Defla", num: "44", climat: "semi-aride",
    cadre: "dans la vallée du Chéliff, au pied du Zaccar" },
  "dz/hassi-bahbah": { adm: "Djelfa", num: "17", climat: "semi-aride",
    cadre: "sur les Hauts Plateaux, au nord-ouest de Djelfa" },
  "dz/birkhadem": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "sur les hauteurs du Sahel, au sud d'Alger" },
  "dz/sougueur": { adm: "Tiaret", num: "14", climat: "continental",
    cadre: "à onze cents mètres, sur le plateau du Sersou, au sud de Tiaret" },
  "dz/ain-temouchent": { adm: "Aïn Témouchent", num: "46", climat: "mediterraneen",
    cadre: "dans la plaine qui descend vers la côte, à l'ouest d'Oran" },
  "dz/bir-el-ater": { adm: "Tébessa", num: "12", climat: "aride",
    cadre: "sur les confins sahariens, au sud de Tébessa" },
  "dz/bouira": { adm: "Bouira", num: "10", climat: "continental",
    cadre: "au pied sud du Djurdjura, à l'entrée de la vallée du Sébaou" },
  "dz/adrar": { adm: "Adrar", num: "01", climat: "desertique",
    cadre: "au cœur du Touat, parmi les palmeraies qu'irriguent les foggaras", vent: "le sirocco" },
  "dz/bir-el-djir": { adm: "Oran", num: "31", climat: "mediterraneen",
    cadre: "sur le plateau, à l'est immédiat d'Oran" },
  "dz/oum-el-bouaghi": { adm: "Oum El Bouaghi", num: "04", climat: "continental",
    cadre: "à neuf cents mètres, sur les hautes plaines constantinoises, près des chotts" },
  "dz/sidi-aissa": { adm: "M'Sila", num: "28", climat: "semi-aride",
    cadre: "au nord de la plaine du Hodna, au pied des Bibans" },
  "dz/besbes": { adm: "El Tarf", num: "36", climat: "mediterraneen",
    cadre: "dans la basse vallée de la Seybouse, à l'est d'Annaba" },
  "dz/cheria": { adm: "Tébessa", num: "12", climat: "continental",
    cadre: "à douze cents mètres, sur le plateau au sud-ouest de Tébessa" },
  "dz/tissemsilt": { adm: "Tissemsilt", num: "38", climat: "continental",
    cadre: "à huit cents mètres, sur le versant nord de l'Ouarsenis" },
  "dz/ain-mlila": { adm: "Oum El Bouaghi", num: "04", climat: "continental",
    cadre: "sur les hautes plaines, entre Constantine et Batna" },
  "dz/mecheria": { adm: "Naâma", num: "45", climat: "semi-aride",
    cadre: "à onze cents mètres, sur les Hauts Plateaux de l'Ouest" },
  "dz/ali-mendjeli": { adm: "Constantine", num: "25", climat: "continental",
    cadre: "sur le plateau au sud-ouest de Constantine, dans la ville nouvelle" },
  "dz/mila": { adm: "Mila", num: "43", climat: "continental",
    cadre: "au-dessus de la vallée du Rhumel, à l'ouest de Constantine" },
  // ATTENTION, DEUX MOHAMMADIA EN ALGÉRIE, et le slug sert la seconde. Celle de la wilaya de
  // Mascara (l'ancienne Perrégaux, 35,59 N / 0,07 E) est la plus connue, et c'est elle que
  // cette ligne décrivait d'abord — à tort : le JSON-LD de la page livrée donne 36,73 N /
  // 3,15 E, soit la commune de la banlieue EST D'ALGER, à 304 kilomètres de là. Le cadre
  // parlait donc de la plaine de l'Habra sur une page qui montre la baie d'Alger.
  //
  // Trouvé en comparant les coordonnées de la PAGE à celles sur lesquelles la ligne avait été
  // écrite ; ni le nom, ni la table de départ, ni la relecture ne pouvaient le montrer. C'est
  // le seul instrument qui tranche un slug ambigu : la page livrée, pas la source.
  "dz/mohammadia": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "dans la banlieue est d'Alger, en bordure de la baie" },
  "dz/kolea": { adm: "Tipaza", num: "42", climat: "mediterraneen",
    cadre: "sur le Sahel, entre la Mitidja et la côte" },
  "dz/sig": { adm: "Mascara", num: "29", climat: "semi-aride",
    cadre: "dans la plaine irriguée du Sig, au nord-ouest de Mascara" },
  "dz/ech-chettia": { adm: "Chlef", num: "02", climat: "semi-aride",
    cadre: "dans la vallée du Chéliff, à l'ouest de Chlef" },
  "dz/ksar-el-boukhari": { adm: "Médéa", num: "26", climat: "semi-aride",
    cadre: "au sud de l'Atlas, à l'entrée des Hauts Plateaux" },
  "dz/guerara": { adm: "Ghardaïa", num: "47", climat: "desertique",
    cadre: "dans une cuvette du M'Zab, au nord-est de Ghardaïa", vent: "le sirocco" },
  "dz/ouled-djellal": { adm: "Ouled Djellal", num: "51", climat: "aride",
    cadre: "au sud des Ziban, à la lisière du Grand Erg oriental", vent: "le sirocco" },
  "dz/larbaa": { adm: "Blida", num: "09", climat: "mediterraneen",
    cadre: "dans la Mitidja, au pied de l'Atlas blidéen" },
  "dz/arzew": { adm: "Oran", num: "31", climat: "mediterraneen",
    cadre: "sur le golfe qui porte son nom, à l'est d'Oran", eau: "mer" },
  "dz/el-menia": { adm: "El Menia", num: "58", climat: "desertique",
    cadre: "au bord du plateau de Tademaït, à la porte du Grand Erg occidental", vent: "le sirocco" },
  "dz/boufarik": { adm: "Blida", num: "09", climat: "mediterraneen",
    cadre: "au centre de la Mitidja, dans les vergers d'agrumes" },
  "dz/boudouaou": { adm: "Boumerdès", num: "35", climat: "mediterraneen",
    cadre: "dans la Mitidja orientale, en arrière de la côte" },
  "dz/berrouaghia": { adm: "Médéa", num: "26", climat: "continental",
    cadre: "à neuf cents mètres, sur le versant sud de l'Atlas" },
  "dz/ain-touta": { adm: "Batna", num: "05", climat: "continental",
    cadre: "à neuf cents mètres, dans le couloir qui descend des Aurès vers le Hodna" },
  "dz/oued-rhiou": { adm: "Relizane", num: "48", climat: "semi-aride",
    cadre: "dans la vallée du Chéliff, à l'est de Relizane" },
  "dz/ain-defla": { adm: "Aïn Defla", num: "44", climat: "semi-aride",
    cadre: "dans la vallée du Chéliff, entre l'Ouarsenis et le Zaccar" },
  "dz/drean": { adm: "El Tarf", num: "36", climat: "mediterraneen",
    cadre: "dans la plaine de la Seybouse, au sud-est d'Annaba" },
  "dz/reghaia": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "à l'extrémité est de la Mitidja algéroise, près du littoral" },
  "dz/boghni": { adm: "Tizi Ouzou", num: "15", climat: "mediterraneen",
    cadre: "au pied nord du Djurdjura, dans la vallée du Sébaou" },
  "dz/chelghoum-el-aid": { adm: "Mila", num: "43", climat: "continental",
    cadre: "sur les hautes plaines, entre Sétif et Constantine" },
  "dz/assi-bou-nif": { adm: "Oran", num: "31", climat: "mediterraneen",
    cadre: "sur le plateau, au sud-est de l'agglomération d'Oran" },
  "dz/bordj-el-bahri": { adm: "Alger", num: "16", climat: "mediterraneen",
    cadre: "sur le cap qui ferme la baie d'Alger à l'est", eau: "mer" },
  "dz/mansoura": { adm: "Tlemcen", num: "13", climat: "continental",
    cadre: "au pied du plateau de Lalla Setti, aux portes de Tlemcen" },
  "dz/en-nedjma": { adm: "Oran", num: "31", climat: "mediterraneen",
    cadre: "dans la périphérie orientale d'Oran" },
  "dz/ksar-chellala": { adm: "Tiaret", num: "14", climat: "semi-aride",
    cadre: "sur les Hauts Plateaux, à l'est de Tiaret" },
  "dz/ain-oulmene": { adm: "Sétif", num: "19", climat: "continental",
    cadre: "à neuf cents mètres, sur les hautes plaines au sud de Sétif" },
  "dz/tolga": { adm: "Biskra", num: "07", climat: "aride",
    cadre: "au milieu des palmeraies des Ziban, à l'ouest de Biskra", vent: "le sirocco" },

  // ── TUNISIE ──────────────────────────────────────────────────────────────────────────────
  "tn/tunis": { adm: "Tunis", climat: "mediterraneen",
    cadre: "entre le lac et les collines, au fond du golfe de Tunis", vent: "le sirocco" },
  "tn/sfax": { adm: "Sfax", climat: "semi-aride",
    cadre: "sur le golfe de Gabès, face aux îles Kerkennah", eau: "mer", vent: "le sirocco" },
  "tn/sousse": { adm: "Sousse", climat: "mediterraneen",
    cadre: "au bord du golfe d'Hammamet, à la lisière du Sahel tunisien", eau: "mer" },
  "tn/kairouan": { adm: "Kairouan", climat: "semi-aride",
    cadre: "dans la plaine sèche de l'intérieur, à soixante kilomètres de la mer", vent: "le sirocco" },
  "tn/bizerte": { adm: "Bizerte", climat: "mediterraneen",
    cadre: "au point le plus septentrional de l'Afrique, là où le canal ouvre le lac sur la mer", eau: "mer" },
  "tn/sukrah": { adm: "Ariana", climat: "mediterraneen",
    cadre: "entre la sebkha de l'Ariana et le littoral, au nord de Tunis" },
  "tn/aryanah": { adm: "Ariana", climat: "mediterraneen",
    cadre: "au nord de Tunis, entre la ville et la sebkha" },
  "tn/gabes": { adm: "Gabès", climat: "aride",
    cadre: "là où le désert rejoint la mer, autour d'une oasis littorale", eau: "mer", vent: "le sirocco" },
  "tn/sejoumi": { adm: "Tunis", climat: "mediterraneen",
    cadre: "en bordure de la sebkha Séjoumi, à l'ouest de Tunis" },
  "tn/el-mourouj": { adm: "Ben Arous", climat: "mediterraneen",
    cadre: "sur les collines qui ferment Tunis au sud" },

  // ── TUNISIE, SECONDE TRANCHE : DE 50 000 À 100 000 (09.10.2026) ──────────────────────────
  //
  // DEUX ABSENCES VOULUES. `tn/douane` porte 60 192 habitants dans GeoNames et n'existe sur
  // aucune carte — « douane » est le mot français du poste de frontière, et les résultats de
  // recherche sont des bâtiments de douane ; le même nom avait déjà été écarté à la main lors
  // d'une campagne précédente. `tn/el-mgarsa` est écarté faute de pouvoir le situer avec
  // certitude : ses coordonnées le posent entre Gabès et Djerba, et une ligne qu'on ne peut pas
  // tenir ne se remplace pas par une approximation, elle s'omet.
  "tn/hammamet": { adm: "Nabeul", climat: "mediterraneen",
    cadre: "au fond du golfe qui porte son nom, derrière ses remparts", eau: "mer" },
  "tn/gafsa": { adm: "Gafsa", climat: "aride",
    cadre: "dans le bassin minier, entre les derniers reliefs de la dorsale et le Djérid", vent: "le sirocco" },
  "tn/la-gazelle": { adm: "Ariana", climat: "mediterraneen",
    cadre: "dans la banlieue nord de Tunis, en arrière de la sebkha" },
  "tn/monastir": { adm: "Monastir", climat: "mediterraneen",
    cadre: "sur une presqu'île du Sahel, face au golfe d'Hammamet", eau: "mer" },
  "tn/la-marsa": { adm: "Tunis", climat: "mediterraneen",
    cadre: "sur la côte au nord de Tunis, au pied de la colline de Sidi Bou Saïd", eau: "mer" },
  "tn/ben-arous": { adm: "Ben Arous", climat: "mediterraneen",
    cadre: "au sud de Tunis, entre la ville et le golfe" },
  "tn/kasserine": { adm: "Kasserine", climat: "semi-aride",
    cadre: "à sept cents mètres, au pied du Chambi, le point culminant du pays" },
  "tn/ettadhamen": { adm: "Ariana", climat: "mediterraneen",
    cadre: "dans la banlieue ouest de Tunis" },
  "tn/douar-hicher": { adm: "Manouba", climat: "mediterraneen",
    cadre: "dans la banlieue ouest de Tunis, en bordure de la Manouba" },
  "tn/la-goulette": { adm: "Tunis", climat: "mediterraneen",
    cadre: "sur le cordon qui sépare le lac de Tunis de la mer", eau: "mer" },
  "tn/zarzis": { adm: "Médenine", climat: "aride",
    cadre: "sur une presqu'île du golfe de Bou Grara, au milieu des oliviers", eau: "mer" },
  "tn/houmt-souk": { adm: "Médenine", climat: "aride",
    cadre: "sur la côte nord de l'île de Djerba", eau: "mer" },
  "tn/le-kram": { adm: "Tunis", climat: "mediterraneen",
    cadre: "entre le lac et la mer, au pied de la colline de Carthage", eau: "mer" },
  "tn/el-hamma": { adm: "Gabès", climat: "aride",
    cadre: "autour de ses sources chaudes, à l'ouest de Gabès", vent: "le sirocco" },
  "tn/msaken": { adm: "Sousse", climat: "semi-aride",
    cadre: "dans les oliveraies du Sahel, au sud de Sousse" },
  "tn/le-bardo": { adm: "Tunis", climat: "mediterraneen",
    cadre: "à l'ouest de Tunis, en bordure de la sebkha Séjoumi" },
  "tn/medenine": { adm: "Médenine", climat: "aride",
    cadre: "à la porte du Sud, entre la plaine de la Djeffara et les monts de Matmata", vent: "le sirocco" },
  "tn/nabeul": { adm: "Nabeul", climat: "mediterraneen",
    cadre: "sur la côte sud du Cap Bon, au bord du golfe d'Hammamet", eau: "mer" },
  "tn/tataouine": { adm: "Tataouine", climat: "aride",
    cadre: "au pied des villages perchés du Dahar, à l'entrée du désert", vent: "le sirocco" },
  "tn/la-mohammedia": { adm: "Ben Arous", climat: "mediterraneen",
    cadre: "dans la plaine au sud de Tunis, à l'écart du littoral" },
  "tn/ben-gardane": { adm: "Médenine", climat: "aride",
    cadre: "dans la plaine de la Djeffara, près de la frontière libyenne", vent: "le sirocco" },
  "tn/skanes": { adm: "Monastir", climat: "mediterraneen",
    cadre: "sur le cordon littoral qui prolonge Monastir vers le nord", eau: "mer" },
  "tn/beja": { adm: "Béja", climat: "mediterraneen",
    cadre: "sur les collines céréalières qui dominent la vallée de la Medjerda" },
  "tn/rades": { adm: "Ben Arous", climat: "mediterraneen",
    cadre: "sur la rive sud du lac de Tunis, face au port" },
  "tn/mnihla": { adm: "Ariana", climat: "mediterraneen",
    cadre: "dans la banlieue nord-ouest de Tunis" },
  "tn/kelibia": { adm: "Nabeul", climat: "mediterraneen",
    cadre: "à la pointe du Cap Bon, sous son fort, face à la Sicile", eau: "mer" },
  "tn/oued-lill": { adm: "Manouba", climat: "mediterraneen",
    cadre: "à l'ouest de Tunis, au pied des collines de la Manouba" },
  "tn/moknine": { adm: "Monastir", climat: "semi-aride",
    cadre: "dans les oliveraies du Sahel, près de la sebkha de Moknine" },
  "tn/menzel-bourguiba": { adm: "Bizerte", climat: "mediterraneen",
    cadre: "entre le lac de Bizerte et le lac d'Ichkeul" },
  "tn/el-kef": { adm: "Le Kef", climat: "continental",
    cadre: "à huit cents mètres, adossée à la table rocheuse du Dyr" },
  "tn/kelaa-kebira": { adm: "Sousse", climat: "semi-aride",
    cadre: "dans les oliveraies du Sahel, au nord-ouest de Sousse" },
  "tn/sakiet-ez-zit": { adm: "Sfax", climat: "semi-aride",
    cadre: "dans la banlieue nord de Sfax, au milieu des oliviers" },
  "tn/mahdia": { adm: "Mahdia", climat: "semi-aride",
    cadre: "sur la presqu'île du Cap Afrique, à la pointe du Sahel", eau: "mer" },
  "tn/jendouba": { adm: "Jendouba", climat: "mediterraneen",
    cadre: "dans la vallée de la Medjerda, au pied des monts de Kroumirie" },
  "tn/djemmal": { adm: "Monastir", climat: "semi-aride",
    cadre: "dans les oliveraies du Sahel, entre Monastir et Moknine" },
};

/** Le nom du type de climat, tel qu'une page climat francophone du Maghreb l'écrit. */
export const CLIMAT_MAGHREB_NOM: Readonly<Record<ClimatMaghreb, string>> = {
  mediterraneen: "climat méditerranéen",
  atlantique: "climat atlantique",
  continental: "climat méditerranéen continental",
  "semi-aride": "climat semi-aride",
  aride: "climat aride",
  desertique: "climat désertique",
  montagne: "climat de montagne",
};

/** Ce que le type de climat fait AU TEMPS QU'IL FAIT, en une proposition. Le type seul est une
 *  étiquette ; c'est le mécanisme derrière qui mérite d'être lu, et il ne change pas d'un
 *  passage de robot à l'autre. Ni chiffre que la page imprime déjà, ni deux-points. */
export const CLIMAT_MAGHREB_MECANIQUE: Readonly<Record<ClimatMaghreb, string>> = {
  mediterraneen:
    "l'été est la saison sèche et c'est l'automne et l'hiver qui apportent presque toute la pluie, souvent en quelques épisodes brefs",
  atlantique:
    "le courant froid des Canaries longe la côte et tient l'été dans des valeurs modérées, au prix d'une brume matinale fréquente et d'une eau qui reste fraîche",
  continental:
    "l'altitude et l'éloignement de la mer creusent l'écart entre les saisons, avec des nuits d'hiver qui descendent sous zéro et des étés secs et brûlants",
  "semi-aride":
    "la pluie est rare, concentrée sur quelques semaines d'hiver et de printemps, et l'écart entre le jour et la nuit fait davantage la journée que la saison",
  aride:
    "la pluie se compte en quelques averses par an, l'air reste sec en toute saison et c'est l'amplitude entre le jour et la nuit qui domine",
  desertique:
    "il ne pleut presque jamais, le ciel est dégagé l'essentiel de l'année et la nuit rend en quelques heures la chaleur que le sol a prise le jour",
  montagne:
    "l'altitude commande tout, la température perd en montant et le relief force l'air à s'élever puis à précipiter sur les versants au vent",
};

/** LE SECOND MÉCANISME, autre aspect du même climat.
 *
 *  Pourquoi deux et non un : la même ville paraît sur dix-neuf vues, et la sonde française du
 *  05.10.2026 avait montré Strasbourg finissant SIX de ses paragraphes sur la même proposition.
 *  Un lecteur qui passe du radar aux pollens la relisait mot pour mot. L'alternance se prend sur
 *  le RANG de la vue et non sur un haché — au haché, c'était encore quatre fois sur cinq. */
export const CLIMAT_MAGHREB_MECANIQUE_2: Readonly<Record<ClimatMaghreb, string>> = {
  mediterraneen:
    "quelques journées d'automne suffisent à faire une large part du total annuel, et le reste de l'année le ciel reste clair",
  atlantique:
    "la mer amortit les deux extrêmes, de sorte qu'une vague de chaleur continentale y mord moins fort qu'à cinquante kilomètres dans les terres",
  continental:
    "le gel de nuit est la règle une bonne partie de l'hiver, et l'orage de fin d'été apporte les cumuls les plus brutaux de l'année",
  "semi-aride":
    "une seule averse peut représenter le dixième de l'année, et la sécheresse du reste de la saison se lit mieux dans les normales que dans un relevé isolé",
  aride:
    "le vent de sable compte autant que la pluie dans ce qui gâche une journée, et il arrive avec les remontées d'air chaud du sud",
  desertique:
    "l'été fait monter la température bien au-delà de ce que la côte connaît, et c'est l'ombre, pas la saison, qui rend la journée tenable",
  montagne:
    "la vallée et le sommet ne vivent pas la même journée, et il neige chaque hiver à moins de cent kilomètres des palmeraies",
};

// ── « DANS LA WILAYA D'ALGER », JAMAIS « DANS LA WILAYA DE ALGER » ──────────────────────────
//
// Le groupe prépositionnel est écrit à la main pour chaque subdivision, pour les trois raisons
// qui ont fait écrire à la main les 74 départements français :
//
//   1. L'ÉLISION. « de Alger » est faux, « d'Alger » est juste — et `fr-liaison` ne la résout
//      PAS ici : il n'élide que devant un nom dont il connaît l'article (pays, régions de
//      France) ou qui porte le sien. « Alger », « Oran », « Annaba », « Ariana », « El Oued »
//      ne sont dans aucune de ces listes, donc le texte sortirait tel quel.
//   2. L'ARTICLE PROPRE. La région marocaine de l'Oriental porte le sien : on écrit « dans
//      l'Oriental » et non « dans la région d'Oriental ». Le gouvernorat tunisien de l'Ariana
//      aussi, et celui du Kef demande « du ».
//   3. LE MOT DE LA SUBDIVISION. « région » au Maroc, « wilaya » en Algérie, « gouvernorat » en
//      Tunisie : il n'est pas interchangeable et il vient avec la ligne.
//
// Une ligne absente n'invente rien : admIn() rend alors undefined, et les gabarits qui s'en
// servent sortent du tirage. La règle corrige, elle ne devine pas.
const ADM_IN: Readonly<Record<string, string>> = {
  // Maroc — les régions du découpage de 2015.
  "Casablanca-Settat": "dans la région de Casablanca-Settat",
  "Rabat-Salé-Kénitra": "dans la région de Rabat-Salé-Kénitra",
  "Fès-Meknès": "dans la région de Fès-Meknès",
  "Tanger-Tétouan-Al Hoceïma": "dans la région de Tanger-Tétouan-Al Hoceïma",
  "Marrakech-Safi": "dans la région de Marrakech-Safi",
  "Béni Mellal-Khénifra": "dans la région de Béni Mellal-Khénifra",
  "Souss-Massa": "dans la région de Souss-Massa",
  "Drâa-Tafilalet": "dans la région de Drâa-Tafilalet",
  "Guelmim-Oued Noun": "dans la région de Guelmim-Oued Noun",
  "l'Oriental": "dans l'Oriental",

  // Algérie — les wilayas.
  "Alger": "dans la wilaya d'Alger",
  "Oran": "dans la wilaya d'Oran",
  "Constantine": "dans la wilaya de Constantine",
  "Annaba": "dans la wilaya d'Annaba",
  "Blida": "dans la wilaya de Blida",
  "Batna": "dans la wilaya de Batna",
  "Djelfa": "dans la wilaya de Djelfa",
  "Sétif": "dans la wilaya de Sétif",
  "Sidi Bel Abbès": "dans la wilaya de Sidi Bel Abbès",
  "Biskra": "dans la wilaya de Biskra",
  "Tébessa": "dans la wilaya de Tébessa",
  "El Oued": "dans la wilaya d'El Oued",
  "Skikda": "dans la wilaya de Skikda",
  "Tiaret": "dans la wilaya de Tiaret",
  "Chlef": "dans la wilaya de Chlef",
  "Béjaïa": "dans la wilaya de Béjaïa",
  "Tlemcen": "dans la wilaya de Tlemcen",
  "Ouargla": "dans la wilaya d'Ouargla",
  "Béchar": "dans la wilaya de Béchar",
  "Mostaganem": "dans la wilaya de Mostaganem",
  "Bordj Bou Arréridj": "dans la wilaya de Bordj Bou Arréridj",
  "Souk Ahras": "dans la wilaya de Souk Ahras",
  "Médéa": "dans la wilaya de Médéa",
  "Touggourt": "dans la wilaya de Touggourt",
  "Ghardaïa": "dans la wilaya de Ghardaïa",
  "Saïda": "dans la wilaya de Saïda",
  "Laghouat": "dans la wilaya de Laghouat",
  "M'Sila": "dans la wilaya de M'Sila",
  "Jijel": "dans la wilaya de Jijel",
  "Relizane": "dans la wilaya de Relizane",
  "Guelma": "dans la wilaya de Guelma",
  "Oum El Bouaghi": "dans la wilaya d'Oum El Bouaghi",
  "Khenchela": "dans la wilaya de Khenchela",
  "Mascara": "dans la wilaya de Mascara",
  "Tizi Ouzou": "dans la wilaya de Tizi Ouzou",
  // Seconde tranche. Les deux dernières sont des wilayas de 2019 : avant cette date, Ouled
  // Djellal relevait de Biskra et El Menia de Ghardaïa.
  "El Bayadh": "dans la wilaya d'El Bayadh",
  "Tamanrasset": "dans la wilaya de Tamanrasset",
  "Aïn Defla": "dans la wilaya d'Aïn Defla",
  "Aïn Témouchent": "dans la wilaya d'Aïn Témouchent",
  "Bouira": "dans la wilaya de Bouira",
  "Adrar": "dans la wilaya d'Adrar",
  "El Tarf": "dans la wilaya d'El Tarf",
  "Tissemsilt": "dans la wilaya de Tissemsilt",
  "Naâma": "dans la wilaya de Naâma",
  "Mila": "dans la wilaya de Mila",
  "Tipaza": "dans la wilaya de Tipaza",
  "Boumerdès": "dans la wilaya de Boumerdès",
  "Ouled Djellal": "dans la wilaya d'Ouled Djellal",
  "El Menia": "dans la wilaya d'El Menia",

  // Tunisie — les gouvernorats.
  "Tunis": "dans le gouvernorat de Tunis",
  "Sfax": "dans le gouvernorat de Sfax",
  "Sousse": "dans le gouvernorat de Sousse",
  "Kairouan": "dans le gouvernorat de Kairouan",
  "Bizerte": "dans le gouvernorat de Bizerte",
  "Ariana": "dans le gouvernorat de l'Ariana",
  "Gabès": "dans le gouvernorat de Gabès",
  "Ben Arous": "dans le gouvernorat de Ben Arous",
  // Seconde tranche. « Le Kef » porte son article : on écrit « du Kef », jamais « de Le Kef ».
  "Nabeul": "dans le gouvernorat de Nabeul",
  "Monastir": "dans le gouvernorat de Monastir",
  "Mahdia": "dans le gouvernorat de Mahdia",
  "Médenine": "dans le gouvernorat de Médenine",
  "Tataouine": "dans le gouvernorat de Tataouine",
  "Kasserine": "dans le gouvernorat de Kasserine",
  "Gafsa": "dans le gouvernorat de Gafsa",
  "Béja": "dans le gouvernorat de Béja",
  "Jendouba": "dans le gouvernorat de Jendouba",
  "Manouba": "dans le gouvernorat de la Manouba",
  "Le Kef": "dans le gouvernorat du Kef",
};

/** « dans la wilaya d'Alger », « dans l'Oriental » — ou undefined si la subdivision n'est pas
 *  dans la table, auquel cas les gabarits qui en avaient besoin sortent du tirage. */
export function admIn(adm: string): string | undefined {
  return ADM_IN[adm];
}

/** Pour le garde-fou : les clés de la table des prépositions. */
export const ADM_IN_KEYS: readonly string[] = Object.keys(ADM_IN);

/** La clé `<cc>/<slug>` d'un lieu, dans l'ordre où la recherche doit l'essayer : le slug
 *  canonique de la base d'abord, puis slugify(nom) pour les lieux géocodés à la volée.
 *  Réimplémenté ici plutôt qu'importé de city-desc-overrides, qui tire 22 Mo de portraits
 *  derrière lui — rien de tout cela n'est nécessaire pour lire une clé. */
function maghrebKeys(cc: string, name: string, slug?: string): string[] {
  const c = cc.toLowerCase();
  const keys: string[] = [];
  if (slug) keys.push(`${c}/${slug.toLowerCase()}`);
  const bySlugify = `${c}/${slugify(name)}`;
  if (!keys.includes(bySlugify)) keys.push(bySlugify);
  return keys;
}

export interface MaghrebVilleRef {
  countryCode?: string;
  name: string;
  slug?: string;
  /** Un homonyme masqué dans le même pays ne doit JAMAIS hériter de la fiche du lieu principal —
   *  même règle que city-desc-overrides, et pour la même raison. */
  shadowed?: boolean;
}

/** La fiche d'un lieu du Maghreb francophone, ou undefined. Ne répond QUE pour MA, DZ et TN :
 *  le garde-fou de la langue est chez l'appelant, parce que lui seul sait dans quelle langue la
 *  page se rend. */
export function maghrebVilleFaits(place: MaghrebVilleRef): MaghrebVilleFaits | undefined {
  if (place.shadowed) return undefined;
  const cc = place.countryCode;
  if (!cc || !MAGHREB_CC.has(cc.toUpperCase())) return undefined;
  for (const key of maghrebKeys(cc, place.name, place.slug)) {
    const row = MAGHREB_VILLES[key];
    if (row) return row;
  }
  return undefined;
}

/** Vrai quand cette page doit lire la couche maghrébine : la langue EST le français et le lieu
 *  est au Maroc, en Algérie ou en Tunisie. Les deux conditions, jamais une seule. */
export function estPageFrMaghreb(lang: string, countryCode?: string): boolean {
  return lang === "fr" && !!countryCode && MAGHREB_CC.has(countryCode.toUpperCase());
}

/** Le mot de la subdivision pour un pays — « région », « wilaya », « gouvernorat ». */
export function motSubdivision(cc?: string): string | undefined {
  return cc ? SUBDIVISION[cc.toUpperCase()] : undefined;
}
