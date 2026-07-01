import { commonsImage } from "./wiki";

// Hand-picked, HTTP-verified Wikimedia Commons photos for cities whose automatic image
// (Wikidata P18) is missing, dated (Kairouan's was a 1899 b/w photo), or unappealing.
// Keyed by DB slug — checked BEFORE the live wiki lookup so it always wins.
export const CURATED_COMMONS: Record<string, string> = {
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
  enfidha: "Enfidha, Tunisia (16967393919).jpg",
};

export function curatedImage(slug: string): string | null {
  return CURATED_COMMONS[slug] ? commonsImage(CURATED_COMMONS[slug]) : null;
}

// Per-country fallback pools of REAL, varied imagery so towns without their own photo
// (e.g. Djemmal, Skanès) aren't all shown the one identical country picture. Picked
// deterministically by slug so each town keeps a stable, distinct image.
const POOLS: Record<string, string[]> = {
  TN: [
    "Grande Mosquée de Kairouan, vue d'ensemble.jpg",
    "Sousse Kasbah.JPG",
    "Tozeur Avenue Habib Bourguiba.JPG",
    "Hammamet Tunisia.jpg",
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
