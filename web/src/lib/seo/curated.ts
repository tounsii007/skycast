// SERVER-ONLY resolver for the curated vertical lists (ski resorts, beaches) that
// back /ski/<resort> and /beach/<place>. Self-contained slugify (no dependency on
// the 234k world-places dataset) so the vertical pages stay lean.
import { SKI, BEACHES, type Destination } from "@/lib/travel-data";
export type { Destination } from "@/lib/travel-data";

// Letters NFKD does NOT decompose into ASCII + a combining mark — the bare [^a-z0-9]
// filter would turn each into a hyphen ("Gießen"→"gie-en", "Løkken"→"l-kken"). Map them
// to their conventional Latin transliteration so Nordic/German curated names get clean,
// typeable slugs.
const TRANSLIT: Record<string, string> = {
  ß: "ss", ø: "o", æ: "ae", å: "a", œ: "oe", đ: "d", ð: "d", þ: "th", ł: "l", ı: "i",
};

export function curatedSlug(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[ßøæåœđðþłı]/g, (c) => TRANSLIT[c] ?? c)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function index(list: Destination[]): Map<string, Destination> {
  const m = new Map<string, Destination>();
  for (const d of list) {
    const s = curatedSlug(d.name);
    if (!m.has(s)) m.set(s, d);
  }
  return m;
}

let skiIdx: Map<string, Destination> | null = null;
let beachIdx: Map<string, Destination> | null = null;

export function resolveSki(slug: string): Destination | null {
  skiIdx ??= index(SKI);
  return skiIdx.get(slug) ?? null;
}

// Famous holiday ISLANDS/REGIONS that people search by name but that aren't a single
// city (so the world-places dataset can't resolve them) and aren't an exact curated-beach
// name either. Mapped to a representative centroid so /best-time-to-visit/<name> works for
// the destinations travellers actually type (bali, mallorca, sardinia, …). The curated
// BEACHES/SKI lists already cover the rest (maldives, tenerife, santorini, phuket, …).
const VACATION_ALIASES: Record<string, Destination> = {
  bali: { name: "Bali", country: "Indonesia", countryCode: "ID", lat: -8.409, lon: 115.189, blurb: "Island of the gods" },
  lombok: { name: "Lombok", country: "Indonesia", countryCode: "ID", lat: -8.65, lon: 116.324, blurb: "Gili islands" },
  mallorca: { name: "Mallorca", country: "Spain", countryCode: "ES", lat: 39.617, lon: 2.987, blurb: "Balearic island" },
  menorca: { name: "Menorca", country: "Spain", countryCode: "ES", lat: 39.95, lon: 4.11, blurb: "Balearic calm" },
  lanzarote: { name: "Lanzarote", country: "Spain", countryCode: "ES", lat: 29.03, lon: -13.63, blurb: "Volcanic Canary" },
  fuerteventura: { name: "Fuerteventura", country: "Spain", countryCode: "ES", lat: 28.36, lon: -14.05, blurb: "Canary dunes" },
  sardinia: { name: "Sardinia", country: "Italy", countryCode: "IT", lat: 40.12, lon: 9.01, blurb: "Emerald coast" },
  sicily: { name: "Sicily", country: "Italy", countryCode: "IT", lat: 37.6, lon: 14.02, blurb: "Mediterranean isle" },
  corsica: { name: "Corsica", country: "France", countryCode: "FR", lat: 42.15, lon: 9.09, blurb: "Île de Beauté" },
  madeira: { name: "Madeira", country: "Portugal", countryCode: "PT", lat: 32.76, lon: -16.96, blurb: "Atlantic garden" },
  azores: { name: "Azores", country: "Portugal", countryCode: "PT", lat: 37.74, lon: -25.67, blurb: "Volcanic Atlantic" },
  goa: { name: "Goa", country: "India", countryCode: "IN", lat: 15.3, lon: 74.08, blurb: "Arabian Sea coast" },
  cyprus: { name: "Cyprus", country: "Cyprus", countryCode: "CY", lat: 34.99, lon: 33.2, blurb: "Sun island" },
  malta: { name: "Malta", country: "Malta", countryCode: "MT", lat: 35.9, lon: 14.5, blurb: "Mediterranean crossroads" },
  // Greek islands — top "best time to visit" travel queries, none a top-2000 city slug.
  santorini: { name: "Santorini", country: "Greece", countryCode: "GR", lat: 36.416, lon: 25.432, blurb: "Caldera sunsets" },
  mykonos: { name: "Mykonos", country: "Greece", countryCode: "GR", lat: 37.445, lon: 25.329, blurb: "Cyclades island" },
  crete: { name: "Crete", country: "Greece", countryCode: "GR", lat: 35.24, lon: 24.81, blurb: "Largest Greek isle" },
  rhodes: { name: "Rhodes", country: "Greece", countryCode: "GR", lat: 36.434, lon: 28.217, blurb: "Dodecanese sun" },
  corfu: { name: "Corfu", country: "Greece", countryCode: "GR", lat: 39.624, lon: 19.922, blurb: "Ionian green isle" },
  // Spanish islands not already curated (Ibiza + the two biggest Canaries).
  ibiza: { name: "Ibiza", country: "Spain", countryCode: "ES", lat: 38.98, lon: 1.43, blurb: "Balearic island" },
  tenerife: { name: "Tenerife", country: "Spain", countryCode: "ES", lat: 28.29, lon: -16.63, blurb: "Canary volcano isle" },
  "gran-canaria": { name: "Gran Canaria", country: "Spain", countryCode: "ES", lat: 27.96, lon: -15.6, blurb: "Canary island" },
  // Tropical / island icons.
  maldives: { name: "Maldives", country: "Maldives", countryCode: "MV", lat: 3.2, lon: 73.22, blurb: "Indian Ocean atolls" },
  seychelles: { name: "Seychelles", country: "Seychelles", countryCode: "SC", lat: -4.62, lon: 55.45, blurb: "Granite-isle beaches" },
  mauritius: { name: "Mauritius", country: "Mauritius", countryCode: "MU", lat: -20.35, lon: 57.55, blurb: "Indian Ocean island" },
  fiji: { name: "Fiji", country: "Fiji", countryCode: "FJ", lat: -17.8, lon: 177.42, blurb: "South Pacific isles" },
  "bora-bora": { name: "Bora Bora", country: "French Polynesia", countryCode: "PF", lat: -16.5, lon: -151.74, blurb: "South Pacific lagoon" },
  maui: { name: "Maui", country: "United States", countryCode: "US", lat: 20.8, lon: -156.33, blurb: "Hawaiian island" },
  bahamas: { name: "Bahamas", country: "Bahamas", countryCode: "BS", lat: 25.03, lon: -77.4, blurb: "Atlantic archipelago" },
  barbados: { name: "Barbados", country: "Barbados", countryCode: "BB", lat: 13.16, lon: -59.55, blurb: "Caribbean coral isle" },
  aruba: { name: "Aruba", country: "Aruba", countryCode: "AW", lat: 12.52, lon: -69.97, blurb: "Dutch Caribbean" },
  jamaica: { name: "Jamaica", country: "Jamaica", countryCode: "JM", lat: 18.11, lon: -77.3, blurb: "Caribbean island" },
  // Asia / Türkiye / Portugal / Mexico beach + region icons.
  phuket: { name: "Phuket", country: "Thailand", countryCode: "TH", lat: 7.88, lon: 98.39, blurb: "Andaman coast" },
  "koh-samui": { name: "Koh Samui", country: "Thailand", countryCode: "TH", lat: 9.51, lon: 100.01, blurb: "Gulf of Thailand isle" },
  cappadocia: { name: "Cappadocia", country: "Türkiye", countryCode: "TR", lat: 38.64, lon: 34.83, blurb: "Fairy-chimney valleys" },
  algarve: { name: "Algarve", country: "Portugal", countryCode: "PT", lat: 37.09, lon: -8.25, blurb: "Portugal's south coast" },
  tulum: { name: "Tulum", country: "Mexico", countryCode: "MX", lat: 20.21, lon: -87.47, blurb: "Riviera Maya" },
  // ── Batch 2: further high-audience destinations (all verified live, none a sitemap duplicate) ──
  // More Greek islands.
  naxos: { name: "Naxos", country: "Greece", countryCode: "GR", lat: 37.1, lon: 25.44, blurb: "Cyclades island" },
  paros: { name: "Paros", country: "Greece", countryCode: "GR", lat: 37.08, lon: 25.15, blurb: "Cyclades island" },
  kos: { name: "Kos", country: "Greece", countryCode: "GR", lat: 36.85, lon: 27.24, blurb: "Dodecanese island" },
  zakynthos: { name: "Zakynthos", country: "Greece", countryCode: "GR", lat: 37.79, lon: 20.9, blurb: "Ionian island" },
  kefalonia: { name: "Kefalonia", country: "Greece", countryCode: "GR", lat: 38.2, lon: 20.55, blurb: "Ionian island" },
  halkidiki: { name: "Halkidiki", country: "Greece", countryCode: "GR", lat: 40.3, lon: 23.5, blurb: "Three-peninsula coast" },
  // Italian coast & regions.
  capri: { name: "Capri", country: "Italy", countryCode: "IT", lat: 40.55, lon: 14.24, blurb: "Bay of Naples isle" },
  ischia: { name: "Ischia", country: "Italy", countryCode: "IT", lat: 40.73, lon: 13.9, blurb: "Volcanic Naples isle" },
  positano: { name: "Positano", country: "Italy", countryCode: "IT", lat: 40.63, lon: 14.48, blurb: "Amalfi Coast gem" },
  "cinque-terre": { name: "Cinque Terre", country: "Italy", countryCode: "IT", lat: 44.13, lon: 9.71, blurb: "Ligurian villages" },
  "lake-como": { name: "Lake Como", country: "Italy", countryCode: "IT", lat: 45.99, lon: 9.26, blurb: "Alpine lake" },
  tuscany: { name: "Tuscany", country: "Italy", countryCode: "IT", lat: 43.4, lon: 11.2, blurb: "Hills & vineyards" },
  puglia: { name: "Puglia", country: "Italy", countryCode: "IT", lat: 40.8, lon: 17.1, blurb: "Italy's heel" },
  // Croatian Adriatic.
  hvar: { name: "Hvar", country: "Croatia", countryCode: "HR", lat: 43.17, lon: 16.44, blurb: "Dalmatian island" },
  dubrovnik: { name: "Dubrovnik", country: "Croatia", countryCode: "HR", lat: 42.65, lon: 18.09, blurb: "Adriatic pearl" },
  split: { name: "Split", country: "Croatia", countryCode: "HR", lat: 43.51, lon: 16.44, blurb: "Dalmatian coast" },
  // Caribbean.
  "punta-cana": { name: "Punta Cana", country: "Dominican Republic", countryCode: "DO", lat: 18.58, lon: -68.4, blurb: "Dominican beaches" },
  "st-lucia": { name: "Saint Lucia", country: "Saint Lucia", countryCode: "LC", lat: 13.91, lon: -60.98, blurb: "Caribbean isle" },
  antigua: { name: "Antigua", country: "Antigua and Barbuda", countryCode: "AG", lat: 17.06, lon: -61.8, blurb: "Caribbean isle" },
  grenada: { name: "Grenada", country: "Grenada", countryCode: "GD", lat: 12.12, lon: -61.68, blurb: "Spice Isle" },
  curacao: { name: "Curaçao", country: "Curaçao", countryCode: "CW", lat: 12.17, lon: -68.99, blurb: "Dutch Caribbean" },
  bermuda: { name: "Bermuda", country: "Bermuda", countryCode: "BM", lat: 32.31, lon: -64.75, blurb: "Atlantic island" },
  "cayman-islands": { name: "Cayman Islands", country: "Cayman Islands", countryCode: "KY", lat: 19.31, lon: -81.25, blurb: "Caribbean diving" },
  "turks-and-caicos": { name: "Turks and Caicos", country: "Turks and Caicos Islands", countryCode: "TC", lat: 21.69, lon: -71.8, blurb: "Turquoise isles" },
  // South & Southeast Asia.
  krabi: { name: "Krabi", country: "Thailand", countryCode: "TH", lat: 8.09, lon: 98.91, blurb: "Andaman cliffs" },
  "koh-phi-phi": { name: "Koh Phi Phi", country: "Thailand", countryCode: "TH", lat: 7.74, lon: 98.78, blurb: "Andaman island" },
  langkawi: { name: "Langkawi", country: "Malaysia", countryCode: "MY", lat: 6.35, lon: 99.8, blurb: "Andaman archipelago" },
  boracay: { name: "Boracay", country: "Philippines", countryCode: "PH", lat: 11.97, lon: 121.92, blurb: "White-beach island" },
  palawan: { name: "Palawan", country: "Philippines", countryCode: "PH", lat: 9.84, lon: 118.74, blurb: "Island paradise" },
  "el-nido": { name: "El Nido", country: "Philippines", countryCode: "PH", lat: 11.2, lon: 119.4, blurb: "Limestone lagoons" },
  "nusa-penida": { name: "Nusa Penida", country: "Indonesia", countryCode: "ID", lat: -8.73, lon: 115.54, blurb: "Bali's neighbour isle" },
  "gili-islands": { name: "Gili Islands", country: "Indonesia", countryCode: "ID", lat: -8.35, lon: 116.04, blurb: "Lombok's coral trio" },
  // Pacific.
  moorea: { name: "Moorea", country: "French Polynesia", countryCode: "PF", lat: -17.53, lon: -149.83, blurb: "Society Islands" },
  rarotonga: { name: "Rarotonga", country: "Cook Islands", countryCode: "CK", lat: -21.23, lon: -159.78, blurb: "Cook Islands" },
  // Africa / Red Sea.
  "cape-verde": { name: "Cape Verde", country: "Cape Verde", countryCode: "CV", lat: 16.0, lon: -24.0, blurb: "Atlantic archipelago" },
  djerba: { name: "Djerba", country: "Tunisia", countryCode: "TN", lat: 33.8, lon: 10.86, blurb: "Tunisian island" },
  "sharm-el-sheikh": { name: "Sharm El Sheikh", country: "Egypt", countryCode: "EG", lat: 27.92, lon: 34.33, blurb: "Red Sea resort" },
  hurghada: { name: "Hurghada", country: "Egypt", countryCode: "EG", lat: 27.26, lon: 33.81, blurb: "Red Sea coast" },
  // Hawaii.
  kauai: { name: "Kauai", country: "United States", countryCode: "US", lat: 22.1, lon: -159.5, blurb: "Garden Isle" },
  oahu: { name: "Oahu", country: "United States", countryCode: "US", lat: 21.47, lon: -157.98, blurb: "Hawaiian island" },
  "big-island": { name: "Big Island", country: "United States", countryCode: "US", lat: 19.6, lon: -155.5, blurb: "Island of Hawaii" },
  // Mexico Pacific & Riviera Maya.
  "playa-del-carmen": { name: "Playa del Carmen", country: "Mexico", countryCode: "MX", lat: 20.63, lon: -87.07, blurb: "Riviera Maya" },
  cozumel: { name: "Cozumel", country: "Mexico", countryCode: "MX", lat: 20.42, lon: -86.92, blurb: "Caribbean island" },
  "cabo-san-lucas": { name: "Cabo San Lucas", country: "Mexico", countryCode: "MX", lat: 22.89, lon: -109.91, blurb: "Baja tip" },
  "los-cabos": { name: "Los Cabos", country: "Mexico", countryCode: "MX", lat: 22.99, lon: -109.83, blurb: "Baja resorts" },
  "puerto-vallarta": { name: "Puerto Vallarta", country: "Mexico", countryCode: "MX", lat: 20.65, lon: -105.23, blurb: "Pacific bay" },
};

/** Explicit famous-island/region alias ONLY — used as a HIGH-priority match (before the
 *  world-places dataset) so "bali" is Bali, Indonesia, not a same-named town in Rajasthan. */
export function vacationAlias(slug: string): Destination | null {
  return VACATION_ALIASES[slug] ?? null;
}
/** Broad holiday-destination fallback for /best-time-to-visit: the island/region aliases,
 *  then the curated beach and ski lists. Used AFTER the world-places resolver. */
export function resolveVacation(slug: string): Destination | null {
  return VACATION_ALIASES[slug] ?? resolveBeach(slug) ?? resolveSki(slug) ?? null;
}
export function vacationSlugs(): string[] {
  return Object.keys(VACATION_ALIASES);
}
export function resolveBeach(slug: string): Destination | null {
  beachIdx ??= index(BEACHES);
  return beachIdx.get(slug) ?? null;
}
export function skiSlugs(): string[] {
  skiIdx ??= index(SKI);
  return [...skiIdx.keys()];
}

/** The `n` curated destinations of a kind nearest to a coordinate (great-circle),
 *  excluding the origin — powers the "more beaches/resorts nearby" suggestion lists.
 *  Each carries its country so same-named spots stay distinguishable. */
export function nearbyDestinations(kind: "beach" | "ski", lat: number, lon: number, n: number, excludeName?: string): Destination[] {
  const list = kind === "ski" ? SKI : BEACHES;
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: Destination) => {
    const dLat = R(b.lat - lat);
    const dLon = R(b.lon - lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  return list
    .filter((d) => d.name !== excludeName)
    .map((d) => ({ d, km: dist(d) * 6371 }))
    .sort((a, b) => a.km - b.km)
    .slice(0, Math.max(0, n)) // clamp: a negative n must yield [], not slice-from-the-end
    .map((x) => x.d);
}
export function beachSlugs(): string[] {
  beachIdx ??= index(BEACHES);
  return [...beachIdx.keys()];
}
