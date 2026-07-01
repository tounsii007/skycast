import { commonsImage } from "./wiki";

// Hand-picked, HTTP-verified Wikimedia Commons photos for cities whose automatic image
// (Wikidata P18) is missing, dated (Kairouan's was a 1899 b/w photo), or unappealing.
// Keyed by DB slug — checked BEFORE the live wiki lookup so it always wins.
export const CURATED_COMMONS: Record<string, string> = {
  // Belgium
  brussels: "Grand Place at Night, Brussels, Belgium (40415885973).jpg", // the illuminated Grand-Place
  // Germany — postcard views chosen over the plainer auto photo.
  luneburg: "Am Sande Lüneburg.jpg",                      // Am Sande square at dusk
  bamberg: "Bamberg klein Venedig-20200415-RM-163921.jpg", // Little Venice on the Regnitz
  "frankfurt-oder": "01 Luftbild Frankfurt oder Slubice 09072011.jpg", // aerial over the Oder
  luebeck: "Lübeck vom Pariner Berg (Zoom-Aufnahme).jpg",  // wide seven-spires skyline
  lubeck: "Lübeck vom Pariner Berg (Zoom-Aufnahme).jpg",   // (DB slug is 'lubeck')
  // Tunisia
  kairouan: "Grande Mosquée de Kairouan, vue d'ensemble.jpg", // Great Mosque, modern colour
  tozeur: "Tozeur Avenue Habib Bourguiba.JPG",
  hammamet: "Hammamet Tunisia.jpg",
  sousse: "Sousse Kasbah.JPG",
  // Tunisian towns with no Wikidata photo → hand-picked landmark shots (Commons-searched).
  nefta: "Corbeille de Nefta - Tozeur, Tunisia 01.jpg", // the palm-oasis Corbeille
  zarzis: "Zarzis beach.jpg",
  medenine: "Medenine Ghorfas.JPG",                     // the ksour / ghorfas
  kelibia: "KELIBIA Fort 02.JPG",                        // Byzantine fort
  akouda: "Port El Kantaoui Marina, Sousse.jpg",         // the resort marina on Akouda's coast
  // Enfidha has no good own photo on Commons (only a road-sign statue / framed museum
  // mosaics) → deliberately left out so it draws a beautiful image from the TN pool below.
};

export function curatedImage(slug: string): string | null {
  return CURATED_COMMONS[slug] ? commonsImage(CURATED_COMMONS[slug]) : null;
}

// Slugs whose live Wikidata P18 is known-bad (e.g. Enfidha's is a road-sign roundabout
// statue). Skip the live lookup so bestImage falls through to the varied country pool.
export const SKIP_LIVE_WIKI = new Set<string>(["enfidha"]);

// Per-country fallback pools of REAL, varied imagery so towns without their own photo
// (e.g. Djemmal, Skanès) aren't all shown the one identical country picture. Picked
// deterministically by slug so each town keeps a stable, distinct image.
const POOLS: Record<string, string[]> = {
  TN: [
    "Grande Mosquée de Kairouan, vue d'ensemble.jpg",
    "Sidi Bou Said, Tunisia, 19 March 2018 DSC 8004.jpg", // iconic blue-and-white town
    "Sousse Kasbah.JPG",
    "Tozeur Avenue Habib Bourguiba.JPG",
    "Hammamet Tunisia.jpg",
    "Mahdia des de la Torre Obscura.jpg",
  ],
};

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function countryPoolImage(cc: string | undefined, key: string): string | null {
  const pool = cc ? POOLS[cc.toUpperCase()] : undefined;
  if (!pool || pool.length === 0) return null;
  return commonsImage(pool[hash(key) % pool.length]);
}
