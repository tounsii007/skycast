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
