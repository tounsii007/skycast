/**
 * Situation des pages françaises SANS fiche dans fr-city-facts — ce sont toutes des
 * ARRONDISSEMENTS ou des QUARTIERS, jamais des communes.
 *
 * ── POURQUOI CE FICHIER EXISTE ─────────────────────────────────────────────────────────────
 *
 * Mesuré le 09.10.2026 : la sitemap porte 448 URL sous /weather/france/, dont 395 ont une
 * fiche. Les 53 autres sont 42 arrondissements municipaux (18 à Paris, 9 à Lyon, 15 à
 * Marseille), 10 quartiers administratifs parisiens et Juan-les-Pins. Sondées en production,
 * elles répondent 200 SANS noindex — le portail d'indexation ne demande pas le rang
 * administratif. Elles n'avaient donc, en français, que la phrase de géométrie solaire.
 *
 * C'est exactement le cas que la couche allemande a traité le 08.10.2026 (v1.39.87,
 * lib/seo/de-city-districts.ts, 132 entrées), et c'est son patron qui est repris ici.
 *
 * ── CE QU'IL Y A DEDANS, ET CE QU'IL N'Y A PAS ────────────────────────────────────────────
 *
 * RIEN QUE LA SITUATION : distance et direction depuis le centre de la commune de rattachement.
 * Les deux sont CALCULÉES, pas écrites :
 *   • pour les 42 arrondissements, depuis les coordonnées officielles des arrondissements
 *     municipaux (geo.api.gouv.fr, type=arrondissement-municipal) ;
 *   • pour les 11 autres, depuis le JSON-LD de la page RÉELLEMENT SERVIE — la même source qui
 *     avait tranché saint-leu le 06.10. Ce sont aussi les coordonnées qui lèvent l'ambiguïté
 *     des slugs courts : « gare », « bel-air » et « maison-blanche » tombent bien dans les
 *     13e, 12e et 13e arrondissements de Paris, et pas sur une gare ou un lieu-dit ailleurs.
 *
 * AUCUNE CARACTÉRISATION MÉTÉO. C'est délibéré, pas de la paresse : sur les écarts de temps
 * ENTRE les quartiers d'une même ville il n'existe pas de donnée ici, et cinquante-trois
 * phrases de microclimat inventées seraient exactement ce que le garde-fou des fiches
 * interdit, un étage plus bas. Qui cherche le climat le trouve sur la page de la ville.
 *
 * AUCUNE AFFIRMATION ADMINISTRATIVE non plus. La phrase dit une POSITION, pas une
 * appartenance : « à 2 km au sud-est d'Antibes » est vrai de Juan-les-Pins sans prétendre
 * dire de quoi il dépend.
 *
 * DEUX FORMES DE PHRASE, parce qu'une seule serait du mauvais français : un arrondissement se
 * nomme par son rang (« le 13e arrondissement de Paris »), un quartier par son nom
 * (« Picpus »). Voir frQuartierPhrase dans fr-city-copy.ts.
 *
 * ENGENDRÉ par scratchpad/erzeuge-quartiers.mjs, pas saisi à la main.
 */
export interface FrSituation {
  /** La commune de rattachement, telle que la table des communes l'écrit. */
  ville: string;
  /** La direction depuis son centre, préposition comprise : « au nord-est », « à l'ouest ». */
  direction: string;
  /** La distance au centre en kilomètres, calculée depuis les coordonnées. */
  km: number;
  /** Le rang de l'arrondissement municipal, absent pour un quartier. */
  arrondissement?: number;
}

export const FR_SITUATIONS: Readonly<Record<string, FrSituation>> = {
  "bel-air": { ville: "Paris", direction: "au sud-est", km: 4.6 },
  "folie-mericourt": { ville: "Paris", direction: "au nord-est", km: 2 },
  gare: { ville: "Paris", direction: "au sud-est", km: 3.5 },
  "hopital-saint-louis": { ville: "Paris", direction: "au nord-est", km: 2.5 },
  "juan-les-pins": { ville: "Antibes", direction: "au sud-est", km: 1.6 },
  "lyon-01": { ville: "Lyon", direction: "au nord-ouest", km: 1.5, arrondissement: 1 },
  "lyon-02": { ville: "Lyon", direction: "au sud-ouest", km: 1.5, arrondissement: 2 },
  "lyon-03": { ville: "Lyon", direction: "à l'est", km: 2.7, arrondissement: 3 },
  "lyon-04": { ville: "Lyon", direction: "au nord", km: 2.6, arrondissement: 4 },
  "lyon-05": { ville: "Lyon", direction: "à l'ouest", km: 2.6, arrondissement: 5 },
  "lyon-06": { ville: "Lyon", direction: "au nord-est", km: 2.5, arrondissement: 6 },
  "lyon-07": { ville: "Lyon", direction: "au sud", km: 2.9, arrondissement: 7 },
  "lyon-08": { ville: "Lyon", direction: "au sud-est", km: 3.8, arrondissement: 8 },
  "lyon-09": { ville: "Lyon", direction: "au nord-ouest", km: 3.3, arrondissement: 9 },
  "maison-blanche": { ville: "Paris", direction: "au sud", km: 3.7 },
  "marseille-10e-arrondissement": { ville: "Marseille", direction: "à l'est", km: 3.6, arrondissement: 10 },
  "marseille-11e-arrondissement": { ville: "Marseille", direction: "à l'est", km: 8, arrondissement: 11 },
  "marseille-12e-arrondissement": { ville: "Marseille", direction: "au nord-est", km: 5.8, arrondissement: 12 },
  "marseille-13e-arrondissement": { ville: "Marseille", direction: "au nord-est", km: 9, arrondissement: 13 },
  "marseille-14e-arrondissement": { ville: "Marseille", direction: "au nord", km: 7.4, arrondissement: 14 },
  "marseille-15e-arrondissement": { ville: "Marseille", direction: "au nord", km: 8.2, arrondissement: 15 },
  "marseille-1er-arrondissement": { ville: "Marseille", direction: "au nord", km: 2.2, arrondissement: 1 },
  "marseille-2e-arrondissement": { ville: "Marseille", direction: "au nord-ouest", km: 5.3, arrondissement: 2 },
  "marseille-3e-arrondissement": { ville: "Marseille", direction: "au nord", km: 3.4, arrondissement: 3 },
  "marseille-4e-arrondissement": { ville: "Marseille", direction: "au nord-est", km: 3.3, arrondissement: 4 },
  "marseille-5e-arrondissement": { ville: "Marseille", direction: "au nord-est", km: 2.1, arrondissement: 5 },
  "marseille-6e-arrondissement": { ville: "Marseille", direction: "au nord", km: 0.8, arrondissement: 6 },
  "marseille-7e-arrondissement": { ville: "Marseille", direction: "à l'ouest", km: 4.3, arrondissement: 7 },
  "marseille-8e-arrondissement": { ville: "Marseille", direction: "au sud-ouest", km: 8.5, arrondissement: 8 },
  "marseille-9e-arrondissement": { ville: "Marseille", direction: "au sud-est", km: 7.6, arrondissement: 9 },
  "paris-03-temple": { ville: "Paris", direction: "au nord-est", km: 1, arrondissement: 3 },
  "paris-04-hotel-de-ville": { ville: "Paris", direction: "au sud-est", km: 0.9, arrondissement: 4 },
  "paris-05-pantheon": { ville: "Paris", direction: "au sud", km: 1.5, arrondissement: 5 },
  "paris-06-luxembourg": { ville: "Paris", direction: "au sud-ouest", km: 1.6, arrondissement: 6 },
  "paris-07-palais-bourbon": { ville: "Paris", direction: "à l'ouest", km: 2.6, arrondissement: 7 },
  "paris-08-elysee": { ville: "Paris", direction: "au nord-ouest", km: 3.1, arrondissement: 8 },
  "paris-09-opera": { ville: "Paris", direction: "au nord", km: 2.1, arrondissement: 9 },
  "paris-10-entrepot": { ville: "Paris", direction: "au nord-est", km: 2.2, arrondissement: 10 },
  "paris-11-popincourt": { ville: "Paris", direction: "à l'est", km: 2.5, arrondissement: 11 },
  "paris-12-reuilly": { ville: "Paris", direction: "au sud-est", km: 5.8, arrondissement: 12 },
  "paris-13-gobelins": { ville: "Paris", direction: "au sud-est", km: 3.5, arrondissement: 13 },
  "paris-14-observatoire": { ville: "Paris", direction: "au sud-ouest", km: 3.7, arrondissement: 14 },
  "paris-15-vaugirard": { ville: "Paris", direction: "au sud-ouest", km: 4.3, arrondissement: 15 },
  "paris-16-passy": { ville: "Paris", direction: "à l'ouest", km: 6.1, arrondissement: 16 },
  "paris-17-batignolles-monceau": { ville: "Paris", direction: "au nord-ouest", km: 4.4, arrondissement: 17 },
  "paris-18-buttes-montmartre": { ville: "Paris", direction: "au nord", km: 3.7, arrondissement: 18 },
  "paris-19-buttes-chaumont": { ville: "Paris", direction: "au nord-est", km: 4.3, arrondissement: 19 },
  "paris-20-menilmontant": { ville: "Paris", direction: "à l'est", km: 3.7, arrondissement: 20 },
  picpus: { ville: "Paris", direction: "au sud-est", km: 4.3 },
  "quinze-vingts": { ville: "Paris", direction: "au sud-est", km: 2.4 },
  roquette: { ville: "Paris", direction: "à l'est", km: 2.5 },
  "saint-ambroise": { ville: "Paris", direction: "à l'est", km: 2.1 },
  "sainte-marguerite": { ville: "Paris", direction: "à l'est", km: 3.2 },
};

/** La situation d'une page française sans fiche — ou `undefined`. */
export function frSituation(slug: string | undefined): FrSituation | undefined {
  return slug ? FR_SITUATIONS[slug] : undefined;
}
