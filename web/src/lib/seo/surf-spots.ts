// Curated named SURF BREAKS — the entity list behind /surf-spots/<slug> (and its /<lang>/ twins).
//
// A distinct entity vertical from the coordinate-driven /surf-weather/<city> pages: those answer
// "surf conditions at this place"; these are the world's NAMED breaks people search by name
// (Nazaré, Uluwatu, Pipeline, Jeffreys Bay) with their own editorial identity — break type, the
// typical skill level, and a short hook — rendered as a rich per-break forecast. Same shape as the
// curated BEACHES/SKI lists (name/country/lat/lon/blurb) plus two surf-specific fields.
//
// CURATION: hand-picked by the app owner, mirroring the travel-data rule — breaks in Israel
// (countryCode "IL") are intentionally excluded. Coordinates sit AT the break (in the water / at
// the shore) so the Open-Meteo marine grid resolves a sea state; an accidental inland point would
// simply render the coastal-only notice.
//
// Kept dependency-free (only the pure `slugify`) so it stays lean and never drags the ~4k-line
// travel-data beach/ski dataset into the surf bundle. The slug is produced by the SAME canonical
// slugify() the rest of the app uses, so a break resolves from its own name with no separate rule.
import { slugify } from "@/lib/slug";

/** How the wave breaks — the single most defining trait of a surf spot. */
export type BreakType = "beach" | "point" | "reef" | "rivermouth";
/** The skill level the break typically suits at a rideable size. */
export type SurfSkill = "beginner" | "intermediate" | "advanced" | "pro";

export interface SurfSpot {
  /** Canonical (English/local) break name — the slug is slugify(name). Must be UNIQUE per slug. */
  name: string;
  country: string;
  countryCode: string;
  /** Break coordinate (in the water / at the shore) so the marine grid resolves a sea state. */
  lat: number;
  lon: number;
  /** Short editorial hook (English base; localized downstream, like the beach blurbs). */
  blurb: string;
  break: BreakType;
  skill: SurfSkill;
}

// ── The curated list ─────────────────────────────────────────────────────────
// Geographically diverse, world-renowned breaks. Grouped by region only for readability; order is
// not significant (nearby suggestions are computed by distance, sitemap order is stable-by-slug).
export const SURF_SPOTS: SurfSpot[] = [
  // ── Europe — Iberian & French Atlantic ──
  { name: "Nazaré", country: "Portugal", countryCode: "PT", lat: 39.6055, lon: -9.0855, blurb: "Giant Atlantic wall", break: "beach", skill: "pro" },
  { name: "Supertubos", country: "Portugal", countryCode: "PT", lat: 39.3419, lon: -9.3567, blurb: "Peniche beachbreak barrel", break: "beach", skill: "advanced" },
  { name: "Ribeira d'Ilhas", country: "Portugal", countryCode: "PT", lat: 38.9772, lon: -9.4186, blurb: "Ericeira right point", break: "point", skill: "intermediate" },
  { name: "Carcavelos", country: "Portugal", countryCode: "PT", lat: 38.6797, lon: -9.3373, blurb: "Lisbon's home beachbreak", break: "beach", skill: "intermediate" },
  { name: "Mundaka", country: "Spain", countryCode: "ES", lat: 43.4072, lon: -2.6989, blurb: "Legendary left rivermouth", break: "rivermouth", skill: "advanced" },
  { name: "Rodiles", country: "Spain", countryCode: "ES", lat: 43.5289, lon: -5.3866, blurb: "Asturian rivermouth left", break: "rivermouth", skill: "intermediate" },
  { name: "Zarautz", country: "Spain", countryCode: "ES", lat: 43.2846, lon: -2.1706, blurb: "Basque beachbreak", break: "beach", skill: "beginner" },
  { name: "Hossegor", country: "France", countryCode: "FR", lat: 43.6620, lon: -1.4430, blurb: "Powerful French barrels", break: "beach", skill: "advanced" },
  { name: "Lacanau", country: "France", countryCode: "FR", lat: 45.0000, lon: -1.2030, blurb: "Aquitaine beachbreak", break: "beach", skill: "intermediate" },
  { name: "La Côte des Basques", country: "France", countryCode: "FR", lat: 43.4776, lon: -1.5646, blurb: "Biarritz longboard cradle", break: "beach", skill: "beginner" },

  // ── Europe — UK, Ireland, Scandinavia ──
  { name: "Fistral Beach", country: "United Kingdom", countryCode: "GB", lat: 50.4165, lon: -5.1000, blurb: "Newquay's contest beach", break: "beach", skill: "intermediate" },
  { name: "Thurso East", country: "United Kingdom", countryCode: "GB", lat: 58.5967, lon: -3.5150, blurb: "Cold Scottish reef right", break: "reef", skill: "advanced" },
  { name: "Lahinch", country: "Ireland", countryCode: "IE", lat: 52.9330, lon: -9.3490, blurb: "Clare beachbreak", break: "beach", skill: "beginner" },
  { name: "Mullaghmore Head", country: "Ireland", countryCode: "IE", lat: 54.4700, lon: -8.4520, blurb: "Irish big-wave slab", break: "reef", skill: "pro" },
  { name: "Bundoran", country: "Ireland", countryCode: "IE", lat: 54.4790, lon: -8.2870, blurb: "Peak reef right", break: "reef", skill: "advanced" },
  { name: "Unstad", country: "Norway", countryCode: "NO", lat: 68.2320, lon: 13.5170, blurb: "Arctic Lofoten break", break: "beach", skill: "intermediate" },

  // ── Africa — Morocco, Canary Islands, Namibia, South Africa ──
  { name: "Anchor Point", country: "Morocco", countryCode: "MA", lat: 30.5442, lon: -9.7290, blurb: "Taghazout right point", break: "point", skill: "advanced" },
  { name: "Imsouane", country: "Morocco", countryCode: "MA", lat: 30.8390, lon: -9.8210, blurb: "Long Moroccan right", break: "point", skill: "beginner" },
  { name: "El Quemao", country: "Spain", countryCode: "ES", lat: 29.1470, lon: -13.5540, blurb: "Lanzarote reef barrel", break: "reef", skill: "pro" },
  { name: "Skeleton Bay", country: "Namibia", countryCode: "NA", lat: -23.0470, lon: 14.4480, blurb: "Endless sand-bar left", break: "rivermouth", skill: "pro" },
  { name: "Jeffreys Bay", country: "South Africa", countryCode: "ZA", lat: -34.0330, lon: 24.9360, blurb: "World-class right point", break: "point", skill: "advanced" },
  { name: "Dungeons", country: "South Africa", countryCode: "ZA", lat: -34.0530, lon: 18.3350, blurb: "Cape Town big-wave reef", break: "reef", skill: "pro" },
  { name: "Muizenberg", country: "South Africa", countryCode: "ZA", lat: -34.1080, lon: 18.4700, blurb: "Cape beginner beachbreak", break: "beach", skill: "beginner" },
  { name: "Elands Bay", country: "South Africa", countryCode: "ZA", lat: -32.3170, lon: 18.3330, blurb: "West-coast left point", break: "point", skill: "intermediate" },

  // ── North America — California ──
  { name: "Mavericks", country: "USA", countryCode: "US", lat: 37.4950, lon: -122.5000, blurb: "Half Moon Bay big-wave", break: "reef", skill: "pro" },
  { name: "Ocean Beach", country: "USA", countryCode: "US", lat: 37.7590, lon: -122.5110, blurb: "Heavy San Francisco beachbreak", break: "beach", skill: "advanced" },
  { name: "Steamer Lane", country: "USA", countryCode: "US", lat: 36.9553, lon: -122.0250, blurb: "Santa Cruz right point", break: "point", skill: "advanced" },
  { name: "Lower Trestles", country: "USA", countryCode: "US", lat: 33.3850, lon: -117.5930, blurb: "High-performance cobblestone point", break: "point", skill: "intermediate" },
  { name: "Malibu", country: "USA", countryCode: "US", lat: 34.0320, lon: -118.6790, blurb: "First Point longboard right", break: "point", skill: "intermediate" },
  { name: "Rincon Point", country: "USA", countryCode: "US", lat: 34.3720, lon: -119.4770, blurb: "Queen of the coast", break: "point", skill: "intermediate" },
  { name: "Huntington Beach", country: "USA", countryCode: "US", lat: 33.6540, lon: -118.0000, blurb: "Surf City pier beachbreak", break: "beach", skill: "intermediate" },
  { name: "Blacks Beach", country: "USA", countryCode: "US", lat: 32.8790, lon: -117.2520, blurb: "San Diego canyon beachbreak", break: "beach", skill: "advanced" },
  { name: "Swamis", country: "USA", countryCode: "US", lat: 33.0360, lon: -117.2940, blurb: "Encinitas reef point", break: "reef", skill: "intermediate" },

  // ── North America — Hawaii ──
  { name: "Pipeline", country: "USA", countryCode: "US", lat: 21.6650, lon: -158.0530, blurb: "Banzai barrel", break: "reef", skill: "pro" },
  { name: "Waimea Bay", country: "USA", countryCode: "US", lat: 21.6420, lon: -158.0670, blurb: "North Shore big-wave", break: "reef", skill: "pro" },
  { name: "Sunset Beach", country: "USA", countryCode: "US", lat: 21.6790, lon: -158.0410, blurb: "Shifting North Shore peak", break: "reef", skill: "advanced" },
  { name: "Honolua Bay", country: "USA", countryCode: "US", lat: 21.0130, lon: -156.6390, blurb: "Maui right point", break: "point", skill: "advanced" },
  { name: "Peʻahi", country: "USA", countryCode: "US", lat: 20.9430, lon: -156.3020, blurb: "Jaws — Maui tow-in", break: "reef", skill: "pro" },
  { name: "Hoʻokipa", country: "USA", countryCode: "US", lat: 20.9340, lon: -156.3580, blurb: "Maui wind-and-wave", break: "reef", skill: "advanced" },
  { name: "Waikiki", country: "USA", countryCode: "US", lat: 21.2730, lon: -157.8290, blurb: "Gentle rolling longboard", break: "reef", skill: "beginner" },

  // ── North America — US East Coast & Mexico ──
  { name: "Sebastian Inlet", country: "USA", countryCode: "US", lat: 27.8610, lon: -80.4470, blurb: "Florida's best beachbreak", break: "beach", skill: "intermediate" },
  { name: "Cape Hatteras", country: "USA", countryCode: "US", lat: 35.2210, lon: -75.5240, blurb: "Outer Banks beachbreak", break: "beach", skill: "intermediate" },
  { name: "Montauk", country: "USA", countryCode: "US", lat: 41.0480, lon: -71.9520, blurb: "Long Island point", break: "point", skill: "intermediate" },
  { name: "Zicatela", country: "Mexico", countryCode: "MX", lat: 15.8480, lon: -97.0550, blurb: "Puerto Escondido — Mexican Pipe", break: "beach", skill: "pro" },
  { name: "Salina Cruz", country: "Mexico", countryCode: "MX", lat: 16.1670, lon: -95.1960, blurb: "Oaxaca sand-bottom points", break: "point", skill: "advanced" },
  { name: "Sayulita", country: "Mexico", countryCode: "MX", lat: 20.8690, lon: -105.4420, blurb: "Nayarit beginner point", break: "point", skill: "beginner" },
  { name: "Scorpion Bay", country: "Mexico", countryCode: "MX", lat: 26.2530, lon: -112.4790, blurb: "Baja long right point", break: "point", skill: "intermediate" },

  // ── Central America & Caribbean ──
  { name: "Playa Hermosa", country: "Costa Rica", countryCode: "CR", lat: 9.5760, lon: -84.6520, blurb: "Consistent Pacific beachbreak", break: "beach", skill: "advanced" },
  { name: "Santa Teresa", country: "Costa Rica", countryCode: "CR", lat: 9.6440, lon: -85.1660, blurb: "Nicoya beachbreak", break: "beach", skill: "intermediate" },
  { name: "Pavones", country: "Costa Rica", countryCode: "CR", lat: 8.4000, lon: -83.1330, blurb: "Marathon left point", break: "point", skill: "advanced" },
  { name: "Popoyo", country: "Nicaragua", countryCode: "NI", lat: 11.4560, lon: -86.1150, blurb: "Offshore-all-day reef", break: "reef", skill: "intermediate" },
  { name: "Punta Roca", country: "El Salvador", countryCode: "SV", lat: 13.4830, lon: -89.3220, blurb: "La Libertad right point", break: "point", skill: "advanced" },
  { name: "Soup Bowl", country: "Barbados", countryCode: "BB", lat: 13.2170, lon: -59.5210, blurb: "Bathsheba reef right", break: "reef", skill: "advanced" },
  { name: "Rincón", country: "Puerto Rico", countryCode: "PR", lat: 18.3610, lon: -67.2670, blurb: "Caribbean winter reefs", break: "reef", skill: "intermediate" },

  // ── South America ──
  { name: "Chicama", country: "Peru", countryCode: "PE", lat: -7.6960, lon: -79.4370, blurb: "World's longest left", break: "point", skill: "intermediate" },
  { name: "Máncora", country: "Peru", countryCode: "PE", lat: -4.1030, lon: -81.0500, blurb: "Warm northern left point", break: "point", skill: "beginner" },
  { name: "Punta de Lobos", country: "Chile", countryCode: "CL", lat: -34.4300, lon: -72.0500, blurb: "Pichilemu big left point", break: "point", skill: "advanced" },
  { name: "Florianópolis", country: "Brazil", countryCode: "BR", lat: -27.7000, lon: -48.4300, blurb: "Santa Catarina beachbreaks", break: "beach", skill: "intermediate" },
  { name: "Fernando de Noronha", country: "Brazil", countryCode: "BR", lat: -3.8540, lon: -32.4230, blurb: "Atlantic-island barrels", break: "beach", skill: "advanced" },
  { name: "Itacaré", country: "Brazil", countryCode: "BR", lat: -14.2790, lon: -38.9960, blurb: "Bahia jungle points", break: "point", skill: "intermediate" },
  { name: "Montañita", country: "Ecuador", countryCode: "EC", lat: -1.8280, lon: -80.7530, blurb: "Ecuadorian right point", break: "point", skill: "beginner" },

  // ── Australia ──
  { name: "Bells Beach", country: "Australia", countryCode: "AU", lat: -38.3720, lon: 144.2830, blurb: "Victoria's classic right", break: "point", skill: "advanced" },
  { name: "Winkipop", country: "Australia", countryCode: "AU", lat: -38.3690, lon: 144.2870, blurb: "Fast Bells-side right", break: "point", skill: "advanced" },
  { name: "Snapper Rocks", country: "Australia", countryCode: "AU", lat: -28.1630, lon: 153.5490, blurb: "Superbank sand point", break: "point", skill: "advanced" },
  { name: "Kirra", country: "Australia", countryCode: "AU", lat: -28.1690, lon: 153.5270, blurb: "Gold Coast barrel machine", break: "point", skill: "advanced" },
  { name: "The Pass", country: "Australia", countryCode: "AU", lat: -28.6360, lon: 153.6350, blurb: "Byron Bay longboard right", break: "point", skill: "beginner" },
  { name: "Lennox Head", country: "Australia", countryCode: "AU", lat: -28.7900, lon: 153.5960, blurb: "Long point-break right", break: "point", skill: "intermediate" },
  { name: "Angourie", country: "Australia", countryCode: "AU", lat: -29.4830, lon: 153.3660, blurb: "NSW right point", break: "point", skill: "intermediate" },
  { name: "Bondi Beach", country: "Australia", countryCode: "AU", lat: -33.8910, lon: 151.2770, blurb: "Sydney's home beachbreak", break: "beach", skill: "beginner" },
  { name: "Margaret River", country: "Australia", countryCode: "AU", lat: -33.9700, lon: 114.9880, blurb: "Powerful WA reef", break: "reef", skill: "advanced" },
  { name: "Noosa", country: "Australia", countryCode: "AU", lat: -26.3840, lon: 153.0920, blurb: "Sunshine Coast points", break: "point", skill: "beginner" },
  { name: "Cactus Beach", country: "Australia", countryCode: "AU", lat: -32.1130, lon: 133.0300, blurb: "Remote SA reefs", break: "reef", skill: "advanced" },

  // ── New Zealand ──
  { name: "Manu Bay", country: "New Zealand", countryCode: "NZ", lat: -37.8250, lon: 174.8100, blurb: "Raglan long left point", break: "point", skill: "intermediate" },
  { name: "Piha", country: "New Zealand", countryCode: "NZ", lat: -36.9540, lon: 174.4680, blurb: "Auckland black-sand beachbreak", break: "beach", skill: "intermediate" },
  { name: "Shipwreck Bay", country: "New Zealand", countryCode: "NZ", lat: -35.0700, lon: 173.1560, blurb: "Northland left point", break: "point", skill: "intermediate" },

  // ── Indonesia & Indian Ocean ──
  { name: "Uluwatu", country: "Indonesia", countryCode: "ID", lat: -8.8150, lon: 115.0880, blurb: "Bukit reef wall", break: "reef", skill: "advanced" },
  { name: "Padang Padang", country: "Indonesia", countryCode: "ID", lat: -8.8110, lon: 115.1030, blurb: "Balinese barrel", break: "reef", skill: "pro" },
  { name: "Bingin", country: "Indonesia", countryCode: "ID", lat: -8.8060, lon: 115.1130, blurb: "Short reef barrel", break: "reef", skill: "advanced" },
  { name: "Batu Bolong", country: "Indonesia", countryCode: "ID", lat: -8.6580, lon: 115.1290, blurb: "Canggu beginner reef", break: "reef", skill: "beginner" },
  { name: "Keramas", country: "Indonesia", countryCode: "ID", lat: -8.5920, lon: 115.3320, blurb: "Right-hand performance reef", break: "reef", skill: "advanced" },
  { name: "Desert Point", country: "Indonesia", countryCode: "ID", lat: -8.7620, lon: 115.8060, blurb: "Lombok's freight-train left", break: "reef", skill: "pro" },
  { name: "Lagundri Bay", country: "Indonesia", countryCode: "ID", lat: 0.5850, lon: 97.7480, blurb: "Nias right reef point", break: "point", skill: "advanced" },
  { name: "G-Land", country: "Indonesia", countryCode: "ID", lat: -8.6580, lon: 114.3610, blurb: "Grajagan jungle left", break: "reef", skill: "pro" },

  // ── Pacific islands ──
  { name: "Cloudbreak", country: "Fiji", countryCode: "FJ", lat: -17.8500, lon: 177.1930, blurb: "Fijian reef left", break: "reef", skill: "pro" },
  { name: "Teahupoʻo", country: "French Polynesia", countryCode: "PF", lat: -17.8480, lon: -149.2670, blurb: "Tahiti's heavy reef", break: "reef", skill: "pro" },

  // ── South & East Asia ──
  { name: "Arugam Bay", country: "Sri Lanka", countryCode: "LK", lat: 6.8400, lon: 81.8400, blurb: "Long right point", break: "point", skill: "intermediate" },
  { name: "Weligama", country: "Sri Lanka", countryCode: "LK", lat: 5.9750, lon: 80.4290, blurb: "Southern beginner bay", break: "beach", skill: "beginner" },
  { name: "Cokes", country: "Maldives", countryCode: "MV", lat: 4.4180, lon: 73.6480, blurb: "Thulusdhoo left reef", break: "reef", skill: "advanced" },
  { name: "Cloud 9", country: "Philippines", countryCode: "PH", lat: 9.8150, lon: 126.1660, blurb: "Siargao right reef barrel", break: "reef", skill: "advanced" },
  { name: "Riyue Bay", country: "China", countryCode: "CN", lat: 18.6350, lon: 110.0170, blurb: "Hainan point break", break: "point", skill: "beginner" },
  { name: "Ichinomiya", country: "Japan", countryCode: "JP", lat: 35.3730, lon: 140.3860, blurb: "Chiba beachbreak", break: "beach", skill: "intermediate" },
  { name: "Kugenuma", country: "Japan", countryCode: "JP", lat: 35.3130, lon: 139.4700, blurb: "Shonan beachbreak", break: "beach", skill: "beginner" },
  { name: "Jungmun", country: "South Korea", countryCode: "KR", lat: 33.2440, lon: 126.4090, blurb: "Jeju beachbreak", break: "beach", skill: "intermediate" },

  // ── Expansion batch ──
  // Europe
  { name: "Coxos", country: "Portugal", countryCode: "PT", lat: 38.9959, lon: -9.4213, blurb: "Ericeira power point", break: "point", skill: "advanced" },
  { name: "Guincho", country: "Portugal", countryCode: "PT", lat: 38.7327, lon: -9.4720, blurb: "Cascais wind-swept beach", break: "beach", skill: "intermediate" },
  { name: "El Palmar", country: "Spain", countryCode: "ES", lat: 36.2100, lon: -6.0350, blurb: "Cádiz beachbreak", break: "beach", skill: "beginner" },
  { name: "Somo", country: "Spain", countryCode: "ES", lat: 43.4700, lon: -3.7500, blurb: "Cantabrian beachbreak", break: "beach", skill: "beginner" },
  { name: "Pantín", country: "Spain", countryCode: "ES", lat: 43.6300, lon: -8.0800, blurb: "Galician contest beach", break: "beach", skill: "intermediate" },
  { name: "Les Cavaliers", country: "France", countryCode: "FR", lat: 43.5300, lon: -1.5300, blurb: "Anglet beachbreak", break: "beach", skill: "intermediate" },
  { name: "Klitmøller", country: "Denmark", countryCode: "DK", lat: 57.0400, lon: 8.4800, blurb: "Cold Hawaii", break: "reef", skill: "advanced" },
  { name: "Sylt", country: "Germany", countryCode: "DE", lat: 54.9000, lon: 8.3000, blurb: "North Sea beachbreak", break: "beach", skill: "intermediate" },
  { name: "Scheveningen", country: "Netherlands", countryCode: "NL", lat: 52.1080, lon: 4.2730, blurb: "The Hague pier break", break: "beach", skill: "beginner" },
  { name: "Porthleven", country: "United Kingdom", countryCode: "GB", lat: 50.0850, lon: -5.3160, blurb: "Cornish reef", break: "reef", skill: "advanced" },
  { name: "Croyde", country: "United Kingdom", countryCode: "GB", lat: 51.1300, lon: -4.2400, blurb: "Devon beachbreak", break: "beach", skill: "intermediate" },
  { name: "Easkey", country: "Ireland", countryCode: "IE", lat: 54.2900, lon: -8.9600, blurb: "Sligo reef left & right", break: "reef", skill: "intermediate" },
  // Africa
  { name: "Safi", country: "Morocco", countryCode: "MA", lat: 32.3000, lon: -9.2600, blurb: "Fast Moroccan right point", break: "point", skill: "advanced" },
  { name: "Tamri", country: "Morocco", countryCode: "MA", lat: 30.6900, lon: -9.8300, blurb: "Beachbreak north of Taghazout", break: "beach", skill: "intermediate" },
  { name: "Robertsport", country: "Liberia", countryCode: "LR", lat: 6.7500, lon: -11.3600, blurb: "West African points", break: "point", skill: "intermediate" },
  { name: "Ngor Right", country: "Senegal", countryCode: "SN", lat: 14.7500, lon: -17.5100, blurb: "Dakar reef right", break: "reef", skill: "intermediate" },
  { name: "Nahoon Reef", country: "South Africa", countryCode: "ZA", lat: -32.9900, lon: 27.9500, blurb: "East London reef", break: "reef", skill: "advanced" },
  { name: "Cape St Francis", country: "South Africa", countryCode: "ZA", lat: -34.2100, lon: 24.8300, blurb: "Bruce's Beauties point", break: "point", skill: "intermediate" },
  { name: "Victoria Bay", country: "South Africa", countryCode: "ZA", lat: -34.0000, lon: 22.5500, blurb: "Garden Route point", break: "point", skill: "beginner" },
  // Americas
  { name: "Windansea", country: "USA", countryCode: "US", lat: 32.8330, lon: -117.2790, blurb: "La Jolla reef", break: "reef", skill: "advanced" },
  { name: "Ventura Point", country: "USA", countryCode: "US", lat: 34.2700, lon: -119.2950, blurb: "California point", break: "point", skill: "intermediate" },
  { name: "Cardiff Reef", country: "USA", countryCode: "US", lat: 33.0130, lon: -117.2810, blurb: "Mellow San Diego reef", break: "reef", skill: "beginner" },
  { name: "Cox Bay", country: "Canada", countryCode: "CA", lat: 49.0800, lon: -125.8800, blurb: "Tofino beachbreak", break: "beach", skill: "intermediate" },
  { name: "Lawrencetown", country: "Canada", countryCode: "CA", lat: 44.6400, lon: -63.3400, blurb: "Nova Scotia beachbreak", break: "beach", skill: "intermediate" },
  { name: "Folly Beach", country: "USA", countryCode: "US", lat: 32.6550, lon: -79.9400, blurb: "Charleston beachbreak", break: "beach", skill: "beginner" },
  { name: "Rockaway Beach", country: "USA", countryCode: "US", lat: 40.5800, lon: -73.8150, blurb: "New York City beachbreak", break: "beach", skill: "intermediate" },
  { name: "Barra de la Cruz", country: "Mexico", countryCode: "MX", lat: 15.8380, lon: -95.9670, blurb: "Oaxaca right point", break: "point", skill: "advanced" },
  { name: "Troncones", country: "Mexico", countryCode: "MX", lat: 17.7900, lon: -101.7300, blurb: "Guerrero beachbreak", break: "beach", skill: "intermediate" },
  { name: "Witchs Rock", country: "Costa Rica", countryCode: "CR", lat: 10.8300, lon: -85.8200, blurb: "Santa Rosa offshore beachbreak", break: "beach", skill: "intermediate" },
  { name: "Playa Venao", country: "Panama", countryCode: "PA", lat: 7.4200, lon: -80.2000, blurb: "Azuero beachbreak", break: "beach", skill: "beginner" },
  { name: "Paunch", country: "Panama", countryCode: "PA", lat: 9.3600, lon: -82.2400, blurb: "Bocas del Toro reef", break: "reef", skill: "advanced" },
  { name: "Lobitos", country: "Peru", countryCode: "PE", lat: -4.4500, lon: -81.2800, blurb: "Northern Peru left points", break: "point", skill: "intermediate" },
  { name: "Cabo Blanco", country: "Peru", countryCode: "PE", lat: -4.2500, lon: -81.2300, blurb: "Peruvian barreling left", break: "reef", skill: "advanced" },
  { name: "El Gringo", country: "Chile", countryCode: "CL", lat: -18.4800, lon: -70.3300, blurb: "Arica heavy reef", break: "reef", skill: "pro" },
  { name: "Saquarema", country: "Brazil", countryCode: "BR", lat: -22.9200, lon: -42.4900, blurb: "Rio contest beachbreak", break: "beach", skill: "advanced" },
  // Australia / Pacific / New Zealand
  { name: "Burleigh Heads", country: "Australia", countryCode: "AU", lat: -28.0900, lon: 153.4600, blurb: "Gold Coast point", break: "point", skill: "advanced" },
  { name: "Duranbah", country: "Australia", countryCode: "AU", lat: -28.1650, lon: 153.5500, blurb: "Border beachbreak", break: "beach", skill: "intermediate" },
  { name: "Crescent Head", country: "Australia", countryCode: "AU", lat: -31.1900, lon: 152.9800, blurb: "NSW longboard point", break: "point", skill: "beginner" },
  { name: "Cronulla", country: "Australia", countryCode: "AU", lat: -34.0570, lon: 151.1540, blurb: "Sydney beachbreak", break: "beach", skill: "intermediate" },
  { name: "Yallingup", country: "Australia", countryCode: "AU", lat: -33.6400, lon: 115.0200, blurb: "WA reef & beach", break: "reef", skill: "intermediate" },
  { name: "Shipstern Bluff", country: "Australia", countryCode: "AU", lat: -43.2200, lon: 147.9600, blurb: "Tasmanian slab", break: "reef", skill: "pro" },
  { name: "Whangamata", country: "New Zealand", countryCode: "NZ", lat: -37.2100, lon: 175.8700, blurb: "Coromandel bar", break: "beach", skill: "intermediate" },
  { name: "Papara", country: "French Polynesia", countryCode: "PF", lat: -17.7500, lon: -149.5500, blurb: "Tahiti black-sand beachbreak", break: "beach", skill: "intermediate" },
  // Asia
  { name: "Kuta Beach", country: "Indonesia", countryCode: "ID", lat: -8.7180, lon: 115.1680, blurb: "Bali beginner beachbreak", break: "beach", skill: "beginner" },
  { name: "Medewi", country: "Indonesia", countryCode: "ID", lat: -8.4200, lon: 114.8000, blurb: "Long Balinese left", break: "point", skill: "beginner" },
  { name: "Lakey Peak", country: "Indonesia", countryCode: "ID", lat: -8.8600, lon: 118.7700, blurb: "Sumbawa A-frame reef", break: "reef", skill: "advanced" },
  { name: "Pasta Point", country: "Maldives", countryCode: "MV", lat: 4.3800, lon: 73.4300, blurb: "Consistent Malé left", break: "reef", skill: "intermediate" },
  { name: "Kata Beach", country: "Thailand", countryCode: "TH", lat: 7.8200, lon: 98.2980, blurb: "Phuket beginner beach", break: "beach", skill: "beginner" },

  // ── Expansion batch 2 ──
  // Europe
  { name: "La Zurriola", country: "Spain", countryCode: "ES", lat: 43.3230, lon: -1.9770, blurb: "San Sebastián beachbreak", break: "beach", skill: "intermediate" },
  { name: "Meñakoz", country: "Spain", countryCode: "ES", lat: 43.3860, lon: -2.9490, blurb: "Basque big-wave reef", break: "reef", skill: "pro" },
  { name: "Sopelana", country: "Spain", countryCode: "ES", lat: 43.3900, lon: -2.9990, blurb: "Bizkaia beachbreak", break: "beach", skill: "intermediate" },
  { name: "Arrifana", country: "Portugal", countryCode: "PT", lat: 37.2930, lon: -8.8670, blurb: "Algarve bay", break: "beach", skill: "intermediate" },
  { name: "Amado", country: "Portugal", countryCode: "PT", lat: 37.1670, lon: -8.9020, blurb: "West-Algarve beachbreak", break: "beach", skill: "intermediate" },
  { name: "La Torche", country: "France", countryCode: "FR", lat: 47.8370, lon: -4.3480, blurb: "Brittany beachbreak", break: "beach", skill: "intermediate" },
  { name: "Belharra", country: "France", countryCode: "FR", lat: 43.3960, lon: -1.6980, blurb: "Basque big-wave", break: "reef", skill: "pro" },
  { name: "Sennen Cove", country: "United Kingdom", countryCode: "GB", lat: 50.0770, lon: -5.7000, blurb: "Far-west Cornwall beach", break: "beach", skill: "intermediate" },
  { name: "Saltburn", country: "United Kingdom", countryCode: "GB", lat: 54.5840, lon: -0.9700, blurb: "North-East England beach", break: "beach", skill: "beginner" },
  { name: "Hoddevik", country: "Norway", countryCode: "NO", lat: 62.0500, lon: 5.1000, blurb: "Arctic Norway bay", break: "beach", skill: "intermediate" },
  { name: "Spanish Point", country: "Ireland", countryCode: "IE", lat: 52.8500, lon: -9.4400, blurb: "Clare reef point", break: "reef", skill: "intermediate" },
  // Africa
  { name: "Kommetjie", country: "South Africa", countryCode: "ZA", lat: -34.1400, lon: 18.3290, blurb: "Cape Town reef left", break: "reef", skill: "advanced" },
  { name: "Llandudno", country: "South Africa", countryCode: "ZA", lat: -34.0070, lon: 18.3410, blurb: "Cape Town beachbreak", break: "beach", skill: "advanced" },
  { name: "Cintsa", country: "South Africa", countryCode: "ZA", lat: -32.8300, lon: 28.1100, blurb: "Wild Coast beachbreak", break: "beach", skill: "beginner" },
  { name: "Tofo", country: "Mozambique", countryCode: "MZ", lat: -23.8500, lon: 35.5450, blurb: "Indian Ocean points", break: "point", skill: "intermediate" },
  // North America
  { name: "The Wedge", country: "USA", countryCode: "US", lat: 33.5930, lon: -117.8820, blurb: "Newport bodyboard slab", break: "reef", skill: "pro" },
  { name: "Pleasure Point", country: "USA", countryCode: "US", lat: 36.9560, lon: -121.9660, blurb: "Santa Cruz reef point", break: "reef", skill: "intermediate" },
  { name: "Makaha", country: "USA", countryCode: "US", lat: 21.4780, lon: -158.2200, blurb: "West Oahu point", break: "point", skill: "advanced" },
  { name: "Ala Moana Bowls", country: "USA", countryCode: "US", lat: 21.2870, lon: -157.8510, blurb: "Honolulu reef left", break: "reef", skill: "advanced" },
  { name: "Rocky Point", country: "USA", countryCode: "US", lat: 21.6640, lon: -158.0480, blurb: "North Shore performance reef", break: "reef", skill: "advanced" },
  { name: "Wrightsville Beach", country: "USA", countryCode: "US", lat: 34.2080, lon: -77.7960, blurb: "North Carolina beachbreak", break: "beach", skill: "beginner" },
  // Mexico & Central America
  { name: "Pascuales", country: "Mexico", countryCode: "MX", lat: 18.8100, lon: -103.7500, blurb: "Colima heavy beachbreak", break: "beach", skill: "pro" },
  { name: "Punta Mita", country: "Mexico", countryCode: "MX", lat: 20.7770, lon: -105.5180, blurb: "Nayarit right point", break: "point", skill: "beginner" },
  { name: "Nexpa", country: "Mexico", countryCode: "MX", lat: 18.0900, lon: -102.7700, blurb: "Michoacán left point", break: "point", skill: "intermediate" },
  { name: "El Sunzal", country: "El Salvador", countryCode: "SV", lat: 13.4930, lon: -89.3800, blurb: "La Libertad right point", break: "point", skill: "intermediate" },
  { name: "Playa Grande", country: "Costa Rica", countryCode: "CR", lat: 10.3300, lon: -85.8500, blurb: "Guanacaste beachbreak", break: "beach", skill: "intermediate" },
  { name: "Dominical", country: "Costa Rica", countryCode: "CR", lat: 9.2530, lon: -83.8600, blurb: "South-Pacific beachbreak", break: "beach", skill: "intermediate" },
  // South America
  { name: "Huanchaco", country: "Peru", countryCode: "PE", lat: -8.0800, lon: -79.1200, blurb: "Historic Peruvian point", break: "point", skill: "beginner" },
  { name: "Pico Alto", country: "Peru", countryCode: "PE", lat: -12.5400, lon: -76.7800, blurb: "Peruvian big-wave reef", break: "reef", skill: "pro" },
  { name: "Garopaba", country: "Brazil", countryCode: "BR", lat: -28.0300, lon: -48.6100, blurb: "Santa Catarina beaches", break: "beach", skill: "intermediate" },
  // Australia / Pacific / New Zealand
  { name: "North Narrabeen", country: "Australia", countryCode: "AU", lat: -33.7000, lon: 151.3040, blurb: "Sydney contest beach", break: "beach", skill: "advanced" },
  { name: "Maroubra", country: "Australia", countryCode: "AU", lat: -33.9500, lon: 151.2560, blurb: "Sydney beachbreak", break: "beach", skill: "intermediate" },
  { name: "Red Bluff", country: "Australia", countryCode: "AU", lat: -24.0100, lon: 113.4100, blurb: "Remote WA left point", break: "point", skill: "advanced" },
  { name: "Stent Road", country: "New Zealand", countryCode: "NZ", lat: -39.3600, lon: 173.7300, blurb: "Taranaki reef point", break: "reef", skill: "advanced" },
  { name: "Wainui Beach", country: "New Zealand", countryCode: "NZ", lat: -38.7000, lon: 178.0800, blurb: "Gisborne beachbreak", break: "beach", skill: "intermediate" },
  // Asia
  { name: "Hikkaduwa", country: "Sri Lanka", countryCode: "LK", lat: 6.1400, lon: 80.1000, blurb: "South-coast reef", break: "reef", skill: "intermediate" },
  { name: "Varkala", country: "India", countryCode: "IN", lat: 8.7350, lon: 76.7000, blurb: "Kerala cliff beachbreak", break: "beach", skill: "beginner" },
  { name: "Mulki", country: "India", countryCode: "IN", lat: 13.0900, lon: 74.7900, blurb: "Karnataka rivermouth", break: "rivermouth", skill: "intermediate" },
  { name: "T-Land", country: "Indonesia", countryCode: "ID", lat: -10.9200, lon: 123.0800, blurb: "Rote long left", break: "point", skill: "intermediate" },
  { name: "Balangan", country: "Indonesia", countryCode: "ID", lat: -8.7920, lon: 115.1220, blurb: "Bukit reef left", break: "reef", skill: "intermediate" },

  // ── Expansion batch C1 — deeper global coverage ──
  // ── Pacific ──
  { name: "Restaurants", country: "Fiji", countryCode: "FJ", lat: -17.8550, lon: 177.1920, blurb: "Tavarua reef left", break: "reef", skill: "advanced" },
  { name: "Ha'atafu", country: "Tonga", countryCode: "TO", lat: -21.0800, lon: -175.3400, blurb: "Tongatapu reef peak", break: "reef", skill: "intermediate" },
  { name: "Boulders", country: "Samoa", countryCode: "WS", lat: -14.0300, lon: -171.5000, blurb: "Upolu reef right", break: "reef", skill: "advanced" },
  // ── North America — Hawaii ──
  { name: "Haleiwa", country: "USA", countryCode: "US", lat: 21.5880, lon: -158.1080, blurb: "North Shore contest reef", break: "reef", skill: "advanced" },
  { name: "Velzyland", country: "USA", countryCode: "US", lat: 21.6780, lon: -158.0280, blurb: "North Shore right reef", break: "reef", skill: "advanced" },
  // ── North America — US mainland ──
  { name: "Salt Creek", country: "USA", countryCode: "US", lat: 33.4760, lon: -117.7270, blurb: "Dana Point peak", break: "beach", skill: "intermediate" },
  { name: "Cocoa Beach", country: "USA", countryCode: "US", lat: 28.3200, lon: -80.6070, blurb: "Florida's playful beachbreak", break: "beach", skill: "beginner" },
  { name: "New Smyrna Beach", country: "USA", countryCode: "US", lat: 29.0250, lon: -80.9050, blurb: "Florida peaky beachbreak", break: "beach", skill: "intermediate" },
  { name: "Sheboygan", country: "USA", countryCode: "US", lat: 43.7500, lon: -87.6900, blurb: "Great Lakes freshwater peak", break: "beach", skill: "intermediate" },
  { name: "South Padre Island", country: "USA", countryCode: "US", lat: 26.1080, lon: -97.1680, blurb: "Gulf Coast beachbreak", break: "beach", skill: "beginner" },
  { name: "Short Sands", country: "USA", countryCode: "US", lat: 45.7620, lon: -123.9650, blurb: "Oregon cove beachbreak", break: "beach", skill: "intermediate" },
  { name: "Westport", country: "USA", countryCode: "US", lat: 46.8880, lon: -124.1130, blurb: "Washington jetty peak", break: "beach", skill: "intermediate" },
  // ── North America — Mexico ──
  { name: "Todos Santos", country: "Mexico", countryCode: "MX", lat: 31.8020, lon: -116.7950, blurb: "Killers big-wave island", break: "reef", skill: "pro" },
  { name: "La Ticla", country: "Mexico", countryCode: "MX", lat: 18.4380, lon: -103.5480, blurb: "Michoacán rivermouth left", break: "rivermouth", skill: "intermediate" },
  // ── Central America & Caribbean ──
  { name: "Santa Catalina", country: "Panama", countryCode: "PA", lat: 7.6200, lon: -81.2700, blurb: "Panama's premier point", break: "point", skill: "intermediate" },
  { name: "Playa Colorado", country: "Nicaragua", countryCode: "NI", lat: 11.4200, lon: -86.0520, blurb: "Nicaragua hollow beachbreak", break: "beach", skill: "advanced" },
  { name: "Tres Palmas", country: "Puerto Rico", countryCode: "PR", lat: 18.3500, lon: -67.2700, blurb: "Rincón big-wave reef", break: "reef", skill: "advanced" },
  { name: "Playa Encuentro", country: "Dominican Republic", countryCode: "DO", lat: 19.7920, lon: -70.5240, blurb: "Cabarete reef peaks", break: "reef", skill: "intermediate" },
  // ── South America ──
  { name: "Maresias", country: "Brazil", countryCode: "BR", lat: -23.7900, lon: -45.5550, blurb: "São Paulo powerful beachbreak", break: "beach", skill: "intermediate" },
  { name: "Itamambuca", country: "Brazil", countryCode: "BR", lat: -23.3830, lon: -45.0000, blurb: "Ubatuba beachbreak", break: "beach", skill: "intermediate" },
  // ── Africa ──
  { name: "Boilers", country: "Morocco", countryCode: "MA", lat: 30.6330, lon: -9.8620, blurb: "Taghazout reef point", break: "point", skill: "advanced" },
  { name: "Cabo Ledo", country: "Angola", countryCode: "AO", lat: -9.6800, lon: 13.2000, blurb: "Angolan left point", break: "point", skill: "intermediate" },
  { name: "Ponta do Ouro", country: "Mozambique", countryCode: "MZ", lat: -26.8450, lon: 32.8950, blurb: "Mozambique right point", break: "point", skill: "intermediate" },
  // ── Europe ──
  { name: "Aileens", country: "Ireland", countryCode: "IE", lat: 52.9720, lon: -9.4300, blurb: "Cliffs of Moher big-wave", break: "reef", skill: "pro" },
  { name: "Freshwater West", country: "United Kingdom", countryCode: "GB", lat: 51.6800, lon: -5.0600, blurb: "Welsh beachbreak", break: "beach", skill: "intermediate" },
  { name: "Guéthary", country: "France", countryCode: "FR", lat: 43.4230, lon: -1.6100, blurb: "Basque reef point", break: "reef", skill: "advanced" },
  { name: "Capo Mannu", country: "Italy", countryCode: "IT", lat: 40.0280, lon: 8.3780, blurb: "Sardinian left point", break: "point", skill: "advanced" },
  { name: "Levanto", country: "Italy", countryCode: "IT", lat: 44.1700, lon: 9.6100, blurb: "Ligurian beachbreak", break: "beach", skill: "beginner" },
  { name: "Jardim do Mar", country: "Portugal", countryCode: "PT", lat: 32.7420, lon: -17.1700, blurb: "Madeira right point", break: "point", skill: "advanced" },
  { name: "Santa Bárbara", country: "Portugal", countryCode: "PT", lat: 37.8200, lon: -25.5500, blurb: "Azores beachbreak", break: "beach", skill: "intermediate" },
  { name: "El Confital", country: "Spain", countryCode: "ES", lat: 28.1520, lon: -15.4320, blurb: "Las Palmas reef right", break: "reef", skill: "advanced" },
  { name: "La Santa", country: "Spain", countryCode: "ES", lat: 29.1100, lon: -13.6600, blurb: "Lanzarote reef left", break: "reef", skill: "advanced" },
  // ── Asia ──
  { name: "Baler", country: "Philippines", countryCode: "PH", lat: 15.7400, lon: 121.5800, blurb: "Aurora reef right", break: "reef", skill: "advanced" },
  { name: "Jinzun", country: "Taiwan", countryCode: "TW", lat: 22.8800, lon: 121.2000, blurb: "Taitung right point", break: "point", skill: "intermediate" },
  { name: "Nusa Lembongan", country: "Indonesia", countryCode: "ID", lat: -8.6800, lon: 115.4500, blurb: "Lembongan reef peaks", break: "reef", skill: "intermediate" },
  { name: "Ekas", country: "Indonesia", countryCode: "ID", lat: -8.8700, lon: 116.4300, blurb: "Lombok reef left", break: "reef", skill: "advanced" },
  { name: "Niijima", country: "Japan", countryCode: "JP", lat: 34.3700, lon: 139.2700, blurb: "Izu island beachbreak", break: "beach", skill: "intermediate" },
  // ── Oceania — Australia & New Zealand ──
  { name: "Gnaraloo", country: "Australia", countryCode: "AU", lat: -23.9000, lon: 113.5100, blurb: "Remote WA reef", break: "reef", skill: "pro" },
  { name: "North Point", country: "Australia", countryCode: "AU", lat: -33.8600, lon: 114.9800, blurb: "Gracetown right reef", break: "reef", skill: "advanced" },
  { name: "Cabarita Beach", country: "Australia", countryCode: "AU", lat: -28.3350, lon: 153.5750, blurb: "Norries Head point", break: "point", skill: "intermediate" },
  { name: "Merewether", country: "Australia", countryCode: "AU", lat: -32.9450, lon: 151.7600, blurb: "Newcastle beachbreak", break: "beach", skill: "intermediate" },
  { name: "Whale Bay", country: "New Zealand", countryCode: "NZ", lat: -37.8150, lon: 174.8080, blurb: "Raglan point section", break: "point", skill: "advanced" },
  { name: "St Clair", country: "New Zealand", countryCode: "NZ", lat: -45.9130, lon: 170.4870, blurb: "Dunedin beachbreak", break: "beach", skill: "intermediate" },

  // ── Expansion batch C2 (+44) — deeper regional coverage toward a global 300+ set ──
  // Europe — Atlantic & Mediterranean
  { name: "Seignosse", country: "France", countryCode: "FR", lat: 43.6870, lon: -1.4350, blurb: "Landes beachbreak barrels", break: "beach", skill: "advanced" },
  { name: "Anglet", country: "France", countryCode: "FR", lat: 43.5110, lon: -1.5340, blurb: "Basque-coast beachbreak", break: "beach", skill: "intermediate" },
  { name: "Bakio", country: "Spain", countryCode: "ES", lat: 43.4290, lon: -2.8060, blurb: "Biscay beachbreak", break: "beach", skill: "intermediate" },
  { name: "Doniños", country: "Spain", countryCode: "ES", lat: 43.4930, lon: -8.3100, blurb: "Galician beachbreak", break: "beach", skill: "advanced" },
  { name: "São Julião", country: "Portugal", countryCode: "PT", lat: 38.9520, lon: -9.4180, blurb: "Ericeira-area beachbreak", break: "beach", skill: "intermediate" },
  { name: "Vale Figueiras", country: "Portugal", countryCode: "PT", lat: 37.3220, lon: -8.8620, blurb: "Algarve beachbreak", break: "beach", skill: "intermediate" },
  { name: "Watergate Bay", country: "United Kingdom", countryCode: "GB", lat: 50.4420, lon: -5.0430, blurb: "Cornish surf beach", break: "beach", skill: "beginner" },
  { name: "Llangennith", country: "United Kingdom", countryCode: "GB", lat: 51.6000, lon: -4.2900, blurb: "Gower beachbreak", break: "beach", skill: "intermediate" },
  { name: "Domburg", country: "Netherlands", countryCode: "NL", lat: 51.5670, lon: 3.4900, blurb: "Zeeland beachbreak", break: "beach", skill: "beginner" },
  { name: "Jæren", country: "Norway", countryCode: "NO", lat: 58.7500, lon: 5.5500, blurb: "Norwegian sand beach", break: "beach", skill: "intermediate" },
  // Africa & Indian Ocean
  { name: "Sidi Kaouki", country: "Morocco", countryCode: "MA", lat: 31.3600, lon: -9.8000, blurb: "Essaouira-area beachbreak", break: "beach", skill: "intermediate" },
  { name: "Ouakam", country: "Senegal", countryCode: "SN", lat: 14.7200, lon: -17.5000, blurb: "Dakar cliff-foot left", break: "reef", skill: "advanced" },
  { name: "El Cotillo", country: "Spain", countryCode: "ES", lat: 28.6800, lon: -14.0100, blurb: "Fuerteventura reef", break: "reef", skill: "intermediate" },
  { name: "Seal Point", country: "South Africa", countryCode: "ZA", lat: -34.2000, lon: 24.8400, blurb: "Cape right point", break: "point", skill: "intermediate" },
  { name: "Tamarin Bay", country: "Mauritius", countryCode: "MU", lat: -20.3300, lon: 57.3700, blurb: "Mauritian left point", break: "point", skill: "advanced" },
  { name: "Saint-Leu", country: "Réunion", countryCode: "RE", lat: -21.1700, lon: 55.2800, blurb: "Réunion left reef", break: "reef", skill: "advanced" },
  { name: "Buraco", country: "Angola", countryCode: "AO", lat: -8.9300, lon: 13.1600, blurb: "Luanda beachbreak", break: "beach", skill: "intermediate" },
  // Americas — Pacific & Caribbean
  { name: "La Saladita", country: "Mexico", countryCode: "MX", lat: 17.6800, lon: -101.5300, blurb: "Mellow longboard left", break: "point", skill: "beginner" },
  { name: "San Onofre", country: "USA", countryCode: "US", lat: 33.3800, lon: -117.5700, blurb: "Mellow SoCal longboard", break: "beach", skill: "beginner" },
  { name: "Chesterman Beach", country: "Canada", countryCode: "CA", lat: 49.1300, lon: -125.8900, blurb: "Tofino surf beach", break: "beach", skill: "beginner" },
  { name: "Jordan River", country: "Canada", countryCode: "CA", lat: 48.4100, lon: -124.0500, blurb: "Vancouver Island point", break: "point", skill: "intermediate" },
  { name: "Maderas", country: "Nicaragua", countryCode: "NI", lat: 11.4300, lon: -86.1100, blurb: "San Juan del Sur beach", break: "beach", skill: "beginner" },
  { name: "Las Flores", country: "El Salvador", countryCode: "SV", lat: 13.1600, lon: -88.0900, blurb: "Salvadoran right point", break: "point", skill: "intermediate" },
  { name: "Nosara", country: "Costa Rica", countryCode: "CR", lat: 9.9500, lon: -85.6900, blurb: "Guiones beginner beach", break: "beach", skill: "beginner" },
  { name: "Playa Negra", country: "Costa Rica", countryCode: "CR", lat: 10.3300, lon: -85.8500, blurb: "Guanacaste reef barrel", break: "reef", skill: "advanced" },
  { name: "Middles", country: "Puerto Rico", countryCode: "PR", lat: 18.5100, lon: -67.1400, blurb: "Isabela reef peak", break: "reef", skill: "advanced" },
  { name: "Pacasmayo", country: "Peru", countryCode: "PE", lat: -7.4000, lon: -79.6000, blurb: "Long Peruvian left", break: "point", skill: "advanced" },
  { name: "Punta Hermosa", country: "Peru", countryCode: "PE", lat: -12.3300, lon: -76.8200, blurb: "Lima contest beach", break: "beach", skill: "intermediate" },
  { name: "Pichilemu", country: "Chile", countryCode: "CL", lat: -34.3900, lon: -72.0200, blurb: "Chilean left point", break: "point", skill: "advanced" },
  { name: "Praia do Rosa", country: "Brazil", countryCode: "BR", lat: -28.1300, lon: -48.6400, blurb: "Santa Catarina beach", break: "beach", skill: "intermediate" },
  { name: "Mompiche", country: "Ecuador", countryCode: "EC", lat: 0.5000, lon: -80.0300, blurb: "Ecuadorian left point", break: "point", skill: "intermediate" },
  // Asia-Pacific
  { name: "Impossibles", country: "Indonesia", countryCode: "ID", lat: -8.8100, lon: 115.1000, blurb: "Bukit reef sections", break: "reef", skill: "advanced" },
  { name: "Echo Beach", country: "Indonesia", countryCode: "ID", lat: -8.6500, lon: 115.1300, blurb: "Canggu beachbreak", break: "beach", skill: "intermediate" },
  { name: "Macaronis", country: "Indonesia", countryCode: "ID", lat: -2.1300, lon: 99.5700, blurb: "Mentawai fun wave", break: "reef", skill: "intermediate" },
  { name: "Lance's Right", country: "Indonesia", countryCode: "ID", lat: -2.0600, lon: 99.5800, blurb: "Mentawai right reef", break: "reef", skill: "advanced" },
  { name: "Midigama", country: "Sri Lanka", countryCode: "LK", lat: 5.9600, lon: 80.3800, blurb: "Sri Lankan reef", break: "reef", skill: "intermediate" },
  { name: "Mirissa", country: "Sri Lanka", countryCode: "LK", lat: 5.9400, lon: 80.4600, blurb: "South-coast beach", break: "beach", skill: "beginner" },
  { name: "Chickens", country: "Maldives", countryCode: "MV", lat: 4.4200, lon: 73.4400, blurb: "Maldivian left reef", break: "reef", skill: "advanced" },
  { name: "Jailbreaks", country: "Maldives", countryCode: "MV", lat: 4.2800, lon: 73.6600, blurb: "Maldivian right reef", break: "reef", skill: "advanced" },
  { name: "Kovalam", country: "India", countryCode: "IN", lat: 12.7900, lon: 80.2500, blurb: "Chennai-area beach", break: "beach", skill: "beginner" },
  { name: "Lanuza", country: "Philippines", countryCode: "PH", lat: 9.2400, lon: 126.0700, blurb: "Mindanao beachbreak", break: "beach", skill: "intermediate" },
  { name: "Chigasaki", country: "Japan", countryCode: "JP", lat: 35.3100, lon: 139.4000, blurb: "Shonan beachbreak", break: "beach", skill: "beginner" },
  { name: "Songjeong", country: "South Korea", countryCode: "KR", lat: 35.1800, lon: 129.2000, blurb: "Busan beginner beach", break: "beach", skill: "beginner" },
  { name: "Mount Maunganui", country: "New Zealand", countryCode: "NZ", lat: -37.6300, lon: 176.1900, blurb: "Bay of Plenty beach", break: "beach", skill: "intermediate" },

  // ── Expansion batch C3 (+40) — crossing a global 300+ curated set ──
  // Europe
  { name: "Capbreton", country: "France", countryCode: "FR", lat: 43.6420, lon: -1.4460, blurb: "Hossegor-area beachbreak", break: "beach", skill: "advanced" },
  { name: "Mimizan", country: "France", countryCode: "FR", lat: 44.2000, lon: -1.2900, blurb: "Landes sand beach", break: "beach", skill: "intermediate" },
  { name: "Baleal", country: "Portugal", countryCode: "PT", lat: 39.3700, lon: -9.3350, blurb: "Peniche learner beach", break: "beach", skill: "beginner" },
  { name: "Espinho", country: "Portugal", countryCode: "PT", lat: 41.0000, lon: -8.6440, blurb: "Porto-area beachbreak", break: "beach", skill: "intermediate" },
  { name: "Cordoama", country: "Portugal", countryCode: "PT", lat: 37.1500, lon: -8.9000, blurb: "Southwest Algarve beach", break: "beach", skill: "intermediate" },
  { name: "Salinas", country: "Spain", countryCode: "ES", lat: 43.5700, lon: -5.9600, blurb: "Asturian beachbreak", break: "beach", skill: "intermediate" },
  { name: "Varazze", country: "Italy", countryCode: "IT", lat: 44.3600, lon: 8.5800, blurb: "Ligurian reef", break: "reef", skill: "intermediate" },
  { name: "Woolacombe", country: "United Kingdom", countryCode: "GB", lat: 51.1700, lon: -4.2100, blurb: "Devon surf beach", break: "beach", skill: "beginner" },
  { name: "Portrush", country: "United Kingdom", countryCode: "GB", lat: 55.2000, lon: -6.6600, blurb: "Northern Irish beachbreak", break: "beach", skill: "intermediate" },
  // Africa & Atlantic islands
  { name: "Busua", country: "Ghana", countryCode: "GH", lat: 4.8000, lon: -1.9400, blurb: "Ghanaian beach", break: "beach", skill: "beginner" },
  { name: "Playa de Vargas", country: "Spain", countryCode: "ES", lat: 27.8700, lon: -15.4000, blurb: "Gran Canaria wave reef", break: "reef", skill: "advanced" },
  { name: "Cap Skirring", country: "Senegal", countryCode: "SN", lat: 12.3900, lon: -16.7600, blurb: "Casamance beach", break: "beach", skill: "beginner" },
  { name: "Ponta Preta", country: "Cape Verde", countryCode: "CV", lat: 16.6000, lon: -22.9400, blurb: "Cape Verde right point", break: "point", skill: "advanced" },
  { name: "Coffee Bay", country: "South Africa", countryCode: "ZA", lat: -31.9900, lon: 29.1500, blurb: "Wild Coast beach", break: "beach", skill: "intermediate" },
  // Americas
  { name: "Chacahua", country: "Mexico", countryCode: "MX", lat: 15.9600, lon: -97.6800, blurb: "Oaxacan beachbreak", break: "beach", skill: "intermediate" },
  { name: "San Pancho", country: "Mexico", countryCode: "MX", lat: 20.9000, lon: -105.4400, blurb: "Nayarit beachbreak", break: "beach", skill: "intermediate" },
  { name: "Oceanside", country: "USA", countryCode: "US", lat: 33.1900, lon: -117.3900, blurb: "North County beachbreak", break: "beach", skill: "beginner" },
  { name: "Linda Mar", country: "USA", countryCode: "US", lat: 37.6000, lon: -122.5000, blurb: "Pacifica learner beach", break: "beach", skill: "beginner" },
  { name: "Sandy Beach", country: "USA", countryCode: "US", lat: 21.2830, lon: -157.6720, blurb: "Oahu shorebreak", break: "beach", skill: "advanced" },
  { name: "Laniakea", country: "USA", countryCode: "US", lat: 21.6180, lon: -158.1120, blurb: "North Shore longboard reef", break: "reef", skill: "intermediate" },
  { name: "Jacksonville Beach", country: "USA", countryCode: "US", lat: 30.2830, lon: -81.3930, blurb: "Florida beachbreak", break: "beach", skill: "beginner" },
  { name: "Sombrio", country: "Canada", countryCode: "CA", lat: 48.5000, lon: -124.3000, blurb: "Vancouver Island cove", break: "point", skill: "intermediate" },
  { name: "Órganos", country: "Peru", countryCode: "PE", lat: -4.1800, lon: -81.1300, blurb: "Northern Peru point", break: "point", skill: "intermediate" },
  { name: "Cerro Azul", country: "Peru", countryCode: "PE", lat: -12.5000, lon: -76.7800, blurb: "Peruvian left point", break: "point", skill: "intermediate" },
  { name: "Iquique", country: "Chile", countryCode: "CL", lat: -20.2300, lon: -70.1500, blurb: "Northern Chile reef", break: "reef", skill: "advanced" },
  { name: "Punta del Diablo", country: "Uruguay", countryCode: "UY", lat: -34.0300, lon: -53.5400, blurb: "Uruguayan beachbreak", break: "beach", skill: "intermediate" },
  { name: "La Paloma", country: "Uruguay", countryCode: "UY", lat: -34.6600, lon: -54.1500, blurb: "Uruguayan point", break: "point", skill: "intermediate" },
  { name: "Búzios", country: "Brazil", countryCode: "BR", lat: -22.7500, lon: -41.8800, blurb: "Rio-state beachbreak", break: "beach", skill: "intermediate" },
  // Asia-Pacific
  { name: "Nusa Dua", country: "Indonesia", countryCode: "ID", lat: -8.8000, lon: 115.2300, blurb: "Bali right reef", break: "reef", skill: "advanced" },
  { name: "Scar Reef", country: "Indonesia", countryCode: "ID", lat: -8.9800, lon: 116.7300, blurb: "Sumbawa left reef", break: "reef", skill: "advanced" },
  { name: "Sultans", country: "Maldives", countryCode: "MV", lat: 4.2800, lon: 73.5500, blurb: "North Malé right reef", break: "reef", skill: "advanced" },
  { name: "Okanda", country: "Sri Lanka", countryCode: "LK", lat: 6.6500, lon: 81.7800, blurb: "East-coast point", break: "point", skill: "intermediate" },
  { name: "Manapad", country: "India", countryCode: "IN", lat: 8.3600, lon: 78.0600, blurb: "Tamil Nadu point", break: "point", skill: "intermediate" },
  { name: "Pacifico", country: "Philippines", countryCode: "PH", lat: 9.8600, lon: 126.1000, blurb: "Siargao beachbreak", break: "beach", skill: "intermediate" },
  { name: "Onjuku", country: "Japan", countryCode: "JP", lat: 35.1800, lon: 140.3800, blurb: "Chiba beachbreak", break: "beach", skill: "beginner" },
  { name: "Kisakihama", country: "Japan", countryCode: "JP", lat: 31.9500, lon: 131.4700, blurb: "Miyazaki beachbreak", break: "beach", skill: "intermediate" },
  { name: "Jukdo", country: "South Korea", countryCode: "KR", lat: 38.1000, lon: 128.6200, blurb: "Yangyang beachbreak", break: "beach", skill: "intermediate" },
  { name: "Baishawan", country: "Taiwan", countryCode: "TW", lat: 25.2900, lon: 121.5100, blurb: "North Taiwan beach", break: "beach", skill: "beginner" },
  { name: "Fitzroy Beach", country: "New Zealand", countryCode: "NZ", lat: -39.0500, lon: 174.1000, blurb: "Taranaki beachbreak", break: "beach", skill: "intermediate" },
  { name: "Frigates Passage", country: "Fiji", countryCode: "FJ", lat: -18.3000, lon: 178.1000, blurb: "Fiji left reef", break: "reef", skill: "advanced" },
];

// ── Resolver + helpers (mirror the curated beach/ski pattern) ─────────────────
function buildIndex(): Map<string, SurfSpot> {
  const m = new Map<string, SurfSpot>();
  for (const s of SURF_SPOTS) {
    const slug = slugify(s.name);
    if (!m.has(slug)) m.set(slug, s);
  }
  return m;
}

let idx: Map<string, SurfSpot> | null = null;

/** All curated surf-break slugs (stable order for the sitemap). */
export function surfSpotSlugs(): string[] {
  idx ??= buildIndex();
  return [...idx.keys()];
}

/** Resolve a slug to its curated break, or null. */
export function resolveSurfSpot(slug: string): SurfSpot | null {
  idx ??= buildIndex();
  return idx.get(slug) ?? null;
}

/** The `n` curated breaks nearest a coordinate (great-circle), excluding the origin — powers the
 *  "more surf spots nearby" list. Each carries its country so same-named spots stay distinct. */
/** Same ranking as nearbySurfSpots, but KEEPS the distance it already computed. An inland page
 *  telling a visitor to "try a coastal town nearby" is far more useful when it says how far away
 *  that town is — Marburg to Scheveningen is a different proposition than Hamburg to Sylt. */
export function nearbySurfSpotsWithKm(lat: number, lon: number, n: number, excludeName?: string): Array<{ spot: SurfSpot; km: number }> {
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: SurfSpot) => {
    const dLat = R(b.lat - lat);
    const dLon = R(b.lon - lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 6371;
  };
  return SURF_SPOTS.filter((d) => d.name !== excludeName)
    .map((d) => ({ spot: d, km: dist(d) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, Math.max(0, n));
}

export function nearbySurfSpots(lat: number, lon: number, n: number, excludeName?: string): SurfSpot[] {
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: SurfSpot) => {
    const dLat = R(b.lat - lat);
    const dLon = R(b.lon - lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 6371;
  };
  return SURF_SPOTS.filter((d) => d.name !== excludeName)
    .map((d) => ({ d, km: dist(d) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, Math.max(0, n))
    .map((x) => x.d);
}
