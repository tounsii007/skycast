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
  // ── Batch 3: national parks, safaris, alpine & wine regions, more islands (all high-audience) ──
  // US / Canada nature & resort.
  yellowstone: { name: "Yellowstone", country: "United States", countryCode: "US", lat: 44.6, lon: -110.5, blurb: "Geysers & wildlife" },
  yosemite: { name: "Yosemite", country: "United States", countryCode: "US", lat: 37.87, lon: -119.54, blurb: "Sierra granite" },
  "grand-canyon": { name: "Grand Canyon", country: "United States", countryCode: "US", lat: 36.11, lon: -112.11, blurb: "Colorado canyon" },
  zion: { name: "Zion", country: "United States", countryCode: "US", lat: 37.3, lon: -113.03, blurb: "Utah canyon" },
  banff: { name: "Banff", country: "Canada", countryCode: "CA", lat: 51.18, lon: -115.57, blurb: "Canadian Rockies" },
  sedona: { name: "Sedona", country: "United States", countryCode: "US", lat: 34.87, lon: -111.76, blurb: "Red-rock desert" },
  "lake-tahoe": { name: "Lake Tahoe", country: "United States", countryCode: "US", lat: 39.1, lon: -120.03, blurb: "Sierra lake" },
  aspen: { name: "Aspen", country: "United States", countryCode: "US", lat: 39.19, lon: -106.82, blurb: "Rocky Mtn ski town" },
  whistler: { name: "Whistler", country: "Canada", countryCode: "CA", lat: 50.12, lon: -122.95, blurb: "BC ski resort" },
  "napa-valley": { name: "Napa Valley", country: "United States", countryCode: "US", lat: 38.5, lon: -122.3, blurb: "Wine country" },
  "key-west": { name: "Key West", country: "United States", countryCode: "US", lat: 24.56, lon: -81.78, blurb: "Florida Keys" },
  "big-sur": { name: "Big Sur", country: "United States", countryCode: "US", lat: 36.27, lon: -121.81, blurb: "California coast" },
  "jackson-hole": { name: "Jackson Hole", country: "United States", countryCode: "US", lat: 43.48, lon: -110.76, blurb: "Teton valley" },
  "glacier-national-park": { name: "Glacier National Park", country: "United States", countryCode: "US", lat: 48.7, lon: -113.72, blurb: "Montana peaks" },
  "bryce-canyon": { name: "Bryce Canyon", country: "United States", countryCode: "US", lat: 37.57, lon: -112.18, blurb: "Utah hoodoos" },
  // Africa safari.
  serengeti: { name: "Serengeti", country: "Tanzania", countryCode: "TZ", lat: -2.33, lon: 34.83, blurb: "Great Migration plains" },
  "masai-mara": { name: "Masai Mara", country: "Kenya", countryCode: "KE", lat: -1.5, lon: 35.14, blurb: "Kenyan savanna" },
  "kruger-national-park": { name: "Kruger National Park", country: "South Africa", countryCode: "ZA", lat: -23.99, lon: 31.55, blurb: "South African safari" },
  "victoria-falls": { name: "Victoria Falls", country: "Zimbabwe", countryCode: "ZW", lat: -17.92, lon: 25.86, blurb: "Zambezi waterfall" },
  "okavango-delta": { name: "Okavango Delta", country: "Botswana", countryCode: "BW", lat: -19.28, lon: 22.8, blurb: "Wetland safari" },
  ngorongoro: { name: "Ngorongoro", country: "Tanzania", countryCode: "TZ", lat: -3.2, lon: 35.5, blurb: "Crater safari" },
  // Europe regions & alpine.
  provence: { name: "Provence", country: "France", countryCode: "FR", lat: 43.93, lon: 5.05, blurb: "Lavender & sun" },
  andalusia: { name: "Andalusia", country: "Spain", countryCode: "ES", lat: 37.39, lon: -5.98, blurb: "Southern Spain" },
  dolomites: { name: "Dolomites", country: "Italy", countryCode: "IT", lat: 46.41, lon: 11.84, blurb: "Alpine peaks" },
  "swiss-alps": { name: "Swiss Alps", country: "Switzerland", countryCode: "CH", lat: 46.55, lon: 8.0, blurb: "Alpine heart" },
  "scottish-highlands": { name: "Scottish Highlands", country: "United Kingdom", countryCode: "GB", lat: 57.12, lon: -4.71, blurb: "Highland glens" },
  "lake-district": { name: "Lake District", country: "United Kingdom", countryCode: "GB", lat: 54.46, lon: -3.09, blurb: "English lakes" },
  cornwall: { name: "Cornwall", country: "United Kingdom", countryCode: "GB", lat: 50.27, lon: -5.05, blurb: "English coast" },
  lapland: { name: "Lapland", country: "Finland", countryCode: "FI", lat: 68.42, lon: 27.42, blurb: "Arctic Finland" },
  lofoten: { name: "Lofoten", country: "Norway", countryCode: "NO", lat: 68.22, lon: 13.62, blurb: "Arctic isles" },
  "faroe-islands": { name: "Faroe Islands", country: "Faroe Islands", countryCode: "FO", lat: 62.0, lon: -6.79, blurb: "North Atlantic isles" },
  "french-riviera": { name: "French Riviera", country: "France", countryCode: "FR", lat: 43.66, lon: 7.14, blurb: "Côte d'Azur" },
  cotswolds: { name: "Cotswolds", country: "United Kingdom", countryCode: "GB", lat: 51.83, lon: -1.85, blurb: "English countryside" },
  // Latin America nature.
  patagonia: { name: "Patagonia", country: "Argentina", countryCode: "AR", lat: -49.33, lon: -72.99, blurb: "Andes wilderness" },
  galapagos: { name: "Galápagos", country: "Ecuador", countryCode: "EC", lat: -0.82, lon: -90.97, blurb: "Volcanic isles" },
  "machu-picchu": { name: "Machu Picchu", country: "Peru", countryCode: "PE", lat: -13.16, lon: -72.55, blurb: "Inca citadel" },
  "torres-del-paine": { name: "Torres del Paine", country: "Chile", countryCode: "CL", lat: -50.94, lon: -73.41, blurb: "Patagonian peaks" },
  iguazu: { name: "Iguazú", country: "Argentina", countryCode: "AR", lat: -25.69, lon: -54.44, blurb: "Thundering falls" },
  atacama: { name: "Atacama", country: "Chile", countryCode: "CL", lat: -23.86, lon: -68.2, blurb: "Driest desert" },
  // Southeast Asia beaches & heritage.
  "koh-tao": { name: "Koh Tao", country: "Thailand", countryCode: "TH", lat: 10.1, lon: 99.84, blurb: "Diving island" },
  "koh-lanta": { name: "Koh Lanta", country: "Thailand", countryCode: "TH", lat: 7.63, lon: 99.05, blurb: "Andaman calm" },
  railay: { name: "Railay", country: "Thailand", countryCode: "TH", lat: 8.01, lon: 98.84, blurb: "Limestone beach" },
  "phu-quoc": { name: "Phu Quoc", country: "Vietnam", countryCode: "VN", lat: 10.29, lon: 103.98, blurb: "Vietnam island" },
  "halong-bay": { name: "Halong Bay", country: "Vietnam", countryCode: "VN", lat: 20.91, lon: 107.18, blurb: "Karst bay" },
  ubud: { name: "Ubud", country: "Indonesia", countryCode: "ID", lat: -8.51, lon: 115.26, blurb: "Bali's heart" },
  "chiang-mai": { name: "Chiang Mai", country: "Thailand", countryCode: "TH", lat: 18.79, lon: 98.98, blurb: "Northern Thailand" },
  siargao: { name: "Siargao", country: "Philippines", countryCode: "PH", lat: 9.85, lon: 126.05, blurb: "Surf island" },
  bohol: { name: "Bohol", country: "Philippines", countryCode: "PH", lat: 9.85, lon: 124.14, blurb: "Chocolate Hills" },
  "luang-prabang": { name: "Luang Prabang", country: "Laos", countryCode: "LA", lat: 19.89, lon: 102.14, blurb: "Mekong heritage" },
  // Middle East.
  petra: { name: "Petra", country: "Jordan", countryCode: "JO", lat: 30.33, lon: 35.44, blurb: "Rose-red city" },
  "wadi-rum": { name: "Wadi Rum", country: "Jordan", countryCode: "JO", lat: 29.58, lon: 35.42, blurb: "Desert valley" },
  "dead-sea": { name: "Dead Sea", country: "Jordan", countryCode: "JO", lat: 31.56, lon: 35.47, blurb: "Lowest point" },
  dahab: { name: "Dahab", country: "Egypt", countryCode: "EG", lat: 28.5, lon: 34.51, blurb: "Red Sea diving" },
  // More Caribbean / islands.
  "st-barts": { name: "St. Barts", country: "Saint Barthélemy", countryCode: "BL", lat: 17.9, lon: -62.83, blurb: "Luxe Caribbean" },
  anguilla: { name: "Anguilla", country: "Anguilla", countryCode: "AI", lat: 18.22, lon: -63.07, blurb: "Caribbean beaches" },
  dominica: { name: "Dominica", country: "Dominica", countryCode: "DM", lat: 15.41, lon: -61.37, blurb: "Nature isle" },
  tobago: { name: "Tobago", country: "Trinidad and Tobago", countryCode: "TT", lat: 11.25, lon: -60.65, blurb: "Caribbean isle" },
  bonaire: { name: "Bonaire", country: "Bonaire", countryCode: "BQ", lat: 12.18, lon: -68.25, blurb: "Diving island" },
  martinique: { name: "Martinique", country: "Martinique", countryCode: "MQ", lat: 14.64, lon: -61.02, blurb: "French Caribbean" },
  guadeloupe: { name: "Guadeloupe", country: "Guadeloupe", countryCode: "GP", lat: 16.24, lon: -61.55, blurb: "French Caribbean" },
  formentera: { name: "Formentera", country: "Spain", countryCode: "ES", lat: 38.7, lon: 1.46, blurb: "Balearic calm" },
  "la-palma": { name: "La Palma", country: "Spain", countryCode: "ES", lat: 28.68, lon: -17.86, blurb: "Canary isle" },
  providenciales: { name: "Providenciales", country: "Turks and Caicos Islands", countryCode: "TC", lat: 21.79, lon: -72.27, blurb: "Turks & Caicos isle" },
  // Pacific & more Greek isles.
  tahiti: { name: "Tahiti", country: "French Polynesia", countryCode: "PF", lat: -17.65, lon: -149.43, blurb: "French Polynesia" },
  samoa: { name: "Samoa", country: "Samoa", countryCode: "WS", lat: -13.76, lon: -172.1, blurb: "Pacific isles" },
  milos: { name: "Milos", country: "Greece", countryCode: "GR", lat: 36.69, lon: 24.42, blurb: "Cyclades island" },
  ios: { name: "Ios", country: "Greece", countryCode: "GR", lat: 36.72, lon: 25.28, blurb: "Cyclades island" },
  // Italian coast.
  "amalfi-coast": { name: "Amalfi Coast", country: "Italy", countryCode: "IT", lat: 40.63, lon: 14.6, blurb: "Cliffside villages" },
  // ── Batch 4: North Africa & Middle East holiday spots (deduped; cities like Agadir/Antalya skipped) ──
  // Tunisia.
  hammamet: { name: "Hammamet", country: "Tunisia", countryCode: "TN", lat: 36.4, lon: 10.61, blurb: "Cap Bon beaches" },
  sousse: { name: "Sousse", country: "Tunisia", countryCode: "TN", lat: 35.83, lon: 10.64, blurb: "Sahel coast" },
  monastir: { name: "Monastir", country: "Tunisia", countryCode: "TN", lat: 35.78, lon: 10.83, blurb: "Ribat & marina" },
  mahdia: { name: "Mahdia", country: "Tunisia", countryCode: "TN", lat: 35.5, lon: 11.06, blurb: "Quiet beach town" },
  tozeur: { name: "Tozeur", country: "Tunisia", countryCode: "TN", lat: 33.92, lon: 8.13, blurb: "Sahara oasis" },
  tabarka: { name: "Tabarka", country: "Tunisia", countryCode: "TN", lat: 36.95, lon: 8.76, blurb: "Coral coast" },
  "sidi-bou-said": { name: "Sidi Bou Saïd", country: "Tunisia", countryCode: "TN", lat: 36.87, lon: 10.35, blurb: "Blue & white village" },
  nabeul: { name: "Nabeul", country: "Tunisia", countryCode: "TN", lat: 36.46, lon: 10.74, blurb: "Cap Bon pottery town" },
  kairouan: { name: "Kairouan", country: "Tunisia", countryCode: "TN", lat: 35.68, lon: 10.1, blurb: "Holy city" },
  gammarth: { name: "Gammarth", country: "Tunisia", countryCode: "TN", lat: 36.92, lon: 10.29, blurb: "Tunis beach suburb" },
  // Morocco.
  essaouira: { name: "Essaouira", country: "Morocco", countryCode: "MA", lat: 31.51, lon: -9.77, blurb: "Atlantic windsurf town" },
  chefchaouen: { name: "Chefchaouen", country: "Morocco", countryCode: "MA", lat: 35.17, lon: -5.27, blurb: "Blue city" },
  merzouga: { name: "Merzouga", country: "Morocco", countryCode: "MA", lat: 31.1, lon: -4.01, blurb: "Sahara dunes" },
  ouarzazate: { name: "Ouarzazate", country: "Morocco", countryCode: "MA", lat: 30.92, lon: -6.89, blurb: "Desert gateway" },
  taghazout: { name: "Taghazout", country: "Morocco", countryCode: "MA", lat: 30.54, lon: -9.71, blurb: "Surf village" },
  asilah: { name: "Asilah", country: "Morocco", countryCode: "MA", lat: 35.47, lon: -6.03, blurb: "Atlantic medina" },
  ifrane: { name: "Ifrane", country: "Morocco", countryCode: "MA", lat: 33.53, lon: -5.11, blurb: "Atlas mountain town" },
  // Egypt (Red Sea & desert).
  "marsa-alam": { name: "Marsa Alam", country: "Egypt", countryCode: "EG", lat: 25.07, lon: 34.9, blurb: "Red Sea reefs" },
  "el-gouna": { name: "El Gouna", country: "Egypt", countryCode: "EG", lat: 27.4, lon: 33.68, blurb: "Red Sea resort" },
  taba: { name: "Taba", country: "Egypt", countryCode: "EG", lat: 29.49, lon: 34.9, blurb: "Gulf of Aqaba" },
  siwa: { name: "Siwa", country: "Egypt", countryCode: "EG", lat: 29.2, lon: 25.52, blurb: "Desert oasis" },
  // Türkiye Mediterranean & Aegean coast.
  bodrum: { name: "Bodrum", country: "Türkiye", countryCode: "TR", lat: 37.04, lon: 27.43, blurb: "Aegean resort" },
  marmaris: { name: "Marmaris", country: "Türkiye", countryCode: "TR", lat: 36.86, lon: 28.27, blurb: "Turquoise coast" },
  fethiye: { name: "Fethiye", country: "Türkiye", countryCode: "TR", lat: 36.62, lon: 29.12, blurb: "Lycian coast" },
  kas: { name: "Kaş", country: "Türkiye", countryCode: "TR", lat: 36.2, lon: 29.64, blurb: "Diving & Lycian" },
  cesme: { name: "Çeşme", country: "Türkiye", countryCode: "TR", lat: 38.32, lon: 26.3, blurb: "Aegean peninsula" },
  pamukkale: { name: "Pamukkale", country: "Türkiye", countryCode: "TR", lat: 37.92, lon: 29.12, blurb: "Travertine terraces" },
  oludeniz: { name: "Ölüdeniz", country: "Türkiye", countryCode: "TR", lat: 36.55, lon: 29.12, blurb: "Blue Lagoon" },
  kusadasi: { name: "Kuşadası", country: "Türkiye", countryCode: "TR", lat: 37.86, lon: 27.26, blurb: "Aegean resort" },
  side: { name: "Side", country: "Türkiye", countryCode: "TR", lat: 36.77, lon: 31.39, blurb: "Ancient coast" },
  belek: { name: "Belek", country: "Türkiye", countryCode: "TR", lat: 36.86, lon: 31.06, blurb: "Golf & beach resort" },
  // Levant & Gulf.
  aqaba: { name: "Aqaba", country: "Jordan", countryCode: "JO", lat: 29.53, lon: 35.01, blurb: "Red Sea gateway" },
  eilat: { name: "Eilat", country: "Israel", countryCode: "IL", lat: 29.56, lon: 34.95, blurb: "Red Sea resort" },
  byblos: { name: "Byblos", country: "Lebanon", countryCode: "LB", lat: 34.12, lon: 35.65, blurb: "Ancient port" },
  fujairah: { name: "Fujairah", country: "United Arab Emirates", countryCode: "AE", lat: 25.13, lon: 56.34, blurb: "Gulf of Oman coast" },
  salalah: { name: "Salalah", country: "Oman", countryCode: "OM", lat: 17.02, lon: 54.09, blurb: "Monsoon coast" },
  nizwa: { name: "Nizwa", country: "Oman", countryCode: "OM", lat: 22.93, lon: 57.53, blurb: "Oman heritage town" },
  musandam: { name: "Musandam", country: "Oman", countryCode: "OM", lat: 26.2, lon: 56.25, blurb: "Fjords of Arabia" },
  alula: { name: "AlUla", country: "Saudi Arabia", countryCode: "SA", lat: 26.62, lon: 37.92, blurb: "Desert heritage" },
  // ── Batch 5: major European cities missing from the editorial best-time set (have pages, not listed) ──
  brighton: { name: "Brighton", country: "United Kingdom", countryCode: "GB", lat: 50.822, lon: -0.137, blurb: "English seaside" },
  ljubljana: { name: "Ljubljana", country: "Slovenia", countryCode: "SI", lat: 46.056, lon: 14.508, blurb: "Slovenian capital" },
  podgorica: { name: "Podgorica", country: "Montenegro", countryCode: "ME", lat: 42.441, lon: 19.262, blurb: "Montenegro capital" },
  batumi: { name: "Batumi", country: "Georgia", countryCode: "GE", lat: 41.64, lon: 41.64, blurb: "Black Sea resort" },
  kutaisi: { name: "Kutaisi", country: "Georgia", countryCode: "GE", lat: 42.267, lon: 42.706, blurb: "Georgian heritage city" },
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
