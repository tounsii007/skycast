// Curated famous-river registry for the named /flood-risk/<country>/<river> and
// /river-weather/<country>/<river> routes (e.g. /flood-risk/germany/rhine,
// /flood-risk/tunisia/medjerda). A river is not a place in the city dataset, so these
// map a (country, river) slug pair to a representative gauge coordinate on the river's
// MAIN channel. The flood data layer then snaps to the nearest GloFAS channel cell, so a
// coordinate that is roughly on the river is enough. The keys are built from the app's own
// country slugs (countrySlugFromCode) so the URL round-trips through cityPath cleanly.
import { countrySlugFromCode } from "@/lib/slug";
import type { City } from "@/lib/world-cities";

interface RiverSeed {
  /** Display name (kept in the site's canonical English; the page localises the surrounding UI). */
  name: string;
  /** URL slug for the river segment. */
  river: string;
  /** ISO country code (drives the country slug + localisation of the country name). */
  cc: string;
  /** A coordinate on the river's main channel (a major gauge/city on the river). */
  lat: number;
  lon: number;
}

// Representative coordinates sit on or beside the main channel at a well-known point on the
// river. GloFAS snapping does the rest, so ±10 km is fine.
const RIVERS: RiverSeed[] = [
  // — Germany —
  { name: "Rhine", river: "rhine", cc: "DE", lat: 50.94, lon: 6.96 }, // Cologne
  { name: "Elbe", river: "elbe", cc: "DE", lat: 51.05, lon: 13.74 }, // Dresden
  { name: "Danube", river: "danube", cc: "DE", lat: 48.57, lon: 13.46 }, // Passau
  { name: "Main", river: "main", cc: "DE", lat: 50.11, lon: 8.68 }, // Frankfurt
  // — Tunisia (user example) —
  { name: "Medjerda", river: "medjerda", cc: "TN", lat: 36.65, lon: 9.61 }, // Medjez el-Bab
  // — France —
  { name: "Seine", river: "seine", cc: "FR", lat: 48.85, lon: 2.35 }, // Paris
  { name: "Loire", river: "loire", cc: "FR", lat: 47.90, lon: 1.90 }, // Orléans
  { name: "Rhône", river: "rhone", cc: "FR", lat: 45.75, lon: 4.85 }, // Lyon
  { name: "Garonne", river: "garonne", cc: "FR", lat: 44.84, lon: -0.57 }, // Bordeaux
  // — Rest of Europe —
  { name: "Thames", river: "thames", cc: "GB", lat: 51.50, lon: -0.12 }, // London
  { name: "Po", river: "po", cc: "IT", lat: 45.05, lon: 10.03 }, // Cremona
  { name: "Tiber", river: "tiber", cc: "IT", lat: 41.90, lon: 12.48 }, // Rome
  { name: "Ebro", river: "ebro", cc: "ES", lat: 41.65, lon: -0.88 }, // Zaragoza
  { name: "Tagus", river: "tagus", cc: "PT", lat: 38.72, lon: -9.14 }, // Lisbon
  { name: "Danube", river: "danube", cc: "AT", lat: 48.21, lon: 16.40 }, // Vienna
  { name: "Danube", river: "danube", cc: "HU", lat: 47.50, lon: 19.05 }, // Budapest
  { name: "Vistula", river: "vistula", cc: "PL", lat: 52.25, lon: 21.01 }, // Warsaw
  { name: "Rhine", river: "rhine", cc: "NL", lat: 51.91, lon: 4.48 }, // Rotterdam (Rhine–Meuse)
  { name: "Volga", river: "volga", cc: "RU", lat: 48.71, lon: 44.51 }, // Volgograd
  { name: "Dnipro", river: "dnipro", cc: "UA", lat: 50.45, lon: 30.52 }, // Kyiv
  // — Africa —
  { name: "Nile", river: "nile", cc: "EG", lat: 30.05, lon: 31.23 }, // Cairo
  // — Middle East —
  { name: "Tigris", river: "tigris", cc: "IQ", lat: 33.31, lon: 44.36 }, // Baghdad
  { name: "Euphrates", river: "euphrates", cc: "IQ", lat: 32.47, lon: 44.42 }, // Hillah
  // — Asia —
  { name: "Ganges", river: "ganges", cc: "IN", lat: 25.32, lon: 83.01 }, // Varanasi
  { name: "Yangtze", river: "yangtze", cc: "CN", lat: 30.58, lon: 114.30 }, // Wuhan
  { name: "Mekong", river: "mekong", cc: "VN", lat: 10.03, lon: 105.78 }, // Cần Thơ
  { name: "Chao Phraya", river: "chao-phraya", cc: "TH", lat: 13.75, lon: 100.50 }, // Bangkok
  // — Americas —
  { name: "Mississippi", river: "mississippi", cc: "US", lat: 29.95, lon: -90.07 }, // New Orleans
  { name: "Amazon", river: "amazon", cc: "BR", lat: -3.12, lon: -60.02 }, // Manaus
  { name: "Paraná", river: "parana", cc: "AR", lat: -32.95, lon: -60.64 }, // Rosario

  // ── Expanded worldwide set ──────────────────────────────────────────────────
  // — Europe —
  { name: "Danube", river: "danube", cc: "RS", lat: 44.82, lon: 20.45 }, // Belgrade
  { name: "Danube", river: "danube", cc: "RO", lat: 45.43, lon: 28.05 }, // Galați
  { name: "Danube", river: "danube", cc: "BG", lat: 43.85, lon: 25.97 }, // Ruse
  { name: "Oder", river: "oder", cc: "PL", lat: 51.11, lon: 17.03 }, // Wrocław
  { name: "Weser", river: "weser", cc: "DE", lat: 53.08, lon: 8.80 }, // Bremen
  { name: "Neckar", river: "neckar", cc: "DE", lat: 49.41, lon: 8.69 }, // Heidelberg
  { name: "Douro", river: "douro", cc: "PT", lat: 41.14, lon: -8.61 }, // Porto
  { name: "Shannon", river: "shannon", cc: "IE", lat: 52.66, lon: -8.63 }, // Limerick
  { name: "Severn", river: "severn", cc: "GB", lat: 51.86, lon: -2.24 }, // Gloucester
  { name: "Vltava", river: "vltava", cc: "CZ", lat: 50.08, lon: 14.42 }, // Prague
  { name: "Sava", river: "sava", cc: "HR", lat: 45.81, lon: 15.98 }, // Zagreb
  { name: "Meuse", river: "meuse", cc: "NL", lat: 50.85, lon: 5.69 }, // Maastricht
  { name: "Tisza", river: "tisza", cc: "HU", lat: 46.25, lon: 20.15 }, // Szeged
  { name: "Don", river: "don", cc: "RU", lat: 47.23, lon: 39.72 }, // Rostov-on-Don
  { name: "Neva", river: "neva", cc: "RU", lat: 59.93, lon: 30.34 }, // Saint Petersburg
  // — Asia —
  { name: "Yellow River", river: "yellow-river", cc: "CN", lat: 36.67, lon: 116.99 }, // Jinan
  { name: "Pearl River", river: "pearl-river", cc: "CN", lat: 23.13, lon: 113.26 }, // Guangzhou
  { name: "Brahmaputra", river: "brahmaputra", cc: "IN", lat: 26.14, lon: 91.74 }, // Guwahati
  { name: "Indus", river: "indus", cc: "PK", lat: 27.70, lon: 68.85 }, // Sukkur
  { name: "Irrawaddy", river: "irrawaddy", cc: "MM", lat: 21.97, lon: 96.08 }, // Mandalay
  { name: "Han", river: "han", cc: "KR", lat: 37.53, lon: 126.99 }, // Seoul
  { name: "Red River", river: "red-river", cc: "VN", lat: 21.03, lon: 105.85 }, // Hanoi
  { name: "Mekong", river: "mekong", cc: "LA", lat: 17.97, lon: 102.60 }, // Vientiane
  { name: "Amur", river: "amur", cc: "RU", lat: 48.48, lon: 135.08 }, // Khabarovsk
  { name: "Ob", river: "ob", cc: "RU", lat: 55.03, lon: 82.92 }, // Novosibirsk
  { name: "Yenisei", river: "yenisei", cc: "RU", lat: 56.01, lon: 92.87 }, // Krasnoyarsk
  { name: "Lena", river: "lena", cc: "RU", lat: 62.03, lon: 129.73 }, // Yakutsk
  { name: "Godavari", river: "godavari", cc: "IN", lat: 17.00, lon: 81.78 }, // Rajahmundry
  { name: "Karun", river: "karun", cc: "IR", lat: 31.32, lon: 48.67 }, // Ahvaz
  // — Africa —
  { name: "Nile", river: "nile", cc: "SD", lat: 15.50, lon: 32.56 }, // Khartoum
  { name: "Congo", river: "congo", cc: "CD", lat: -4.32, lon: 15.31 }, // Kinshasa
  { name: "Niger", river: "niger", cc: "NG", lat: 6.14, lon: 6.79 }, // Onitsha
  { name: "Niger", river: "niger", cc: "ML", lat: 12.64, lon: -8.00 }, // Bamako
  { name: "Zambezi", river: "zambezi", cc: "ZM", lat: -17.85, lon: 25.85 }, // Livingstone
  { name: "Orange", river: "orange", cc: "ZA", lat: -28.45, lon: 21.26 }, // Upington
  // — Americas —
  { name: "Missouri", river: "missouri", cc: "US", lat: 41.26, lon: -95.93 }, // Omaha
  { name: "Ohio", river: "ohio", cc: "US", lat: 39.10, lon: -84.51 }, // Cincinnati
  { name: "Columbia", river: "columbia", cc: "US", lat: 45.60, lon: -121.18 }, // The Dalles
  { name: "Rio Grande", river: "rio-grande", cc: "US", lat: 27.50, lon: -99.51 }, // Laredo
  { name: "St. Lawrence", river: "st-lawrence", cc: "CA", lat: 45.50, lon: -73.57 }, // Montreal
  { name: "Fraser", river: "fraser", cc: "CA", lat: 49.20, lon: -122.90 }, // Vancouver
  { name: "Orinoco", river: "orinoco", cc: "VE", lat: 8.12, lon: -63.55 }, // Ciudad Bolívar
  { name: "São Francisco", river: "sao-francisco", cc: "BR", lat: -9.40, lon: -40.50 }, // Petrolina
  { name: "Magdalena", river: "magdalena", cc: "CO", lat: 7.06, lon: -73.85 }, // Barrancabermeja
  // — Oceania —
  { name: "Murray", river: "murray", cc: "AU", lat: -34.19, lon: 142.16 }, // Mildura
];

/** country-slug/river-slug → synthetic City on the river's main channel. */
export const RIVER_MAP: Map<string, City> = new Map(
  RIVERS.map((r) => [
    `${countrySlugFromCode(r.cc)}/${r.river}`,
    { name: r.name, countryCode: r.cc, lat: r.lat, lon: r.lon, pop: 0, slug: r.river } satisfies City,
  ]),
);

/** Resolve a [country, river] slug pair to its curated river place, or null. */
export function resolveRiverPlace(segments: string[]): City | null {
  if (segments.length !== 2) return null;
  return RIVER_MAP.get(segments.map((s) => s.toLowerCase()).join("/")) ?? null;
}

/** All curated river slug params (for generateStaticParams + sitemap). */
export function riverParams(): { slug: string[] }[] {
  return [...RIVER_MAP.keys()].map((k) => ({ slug: k.split("/") }));
}
