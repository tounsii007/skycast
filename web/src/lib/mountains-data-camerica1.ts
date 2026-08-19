// World-ranges depth — iteration 32 (finisher): Central America, the Caribbean and the
// last national high points. The Guatemalan and Central American volcanic chain (Agua,
// Atitlán, Concepción, San Cristóbal, Momotombo, Poás, Turrialba, Arenal, Santa Ana,
// San Miguel, Izalco) around the already-cored Tajumulco, Barú, Chirripó and Irazú, and
// four island national high points newly added and flagged: Pidurutalagala (Sri Lanka),
// Morne Diablotins (Dominica), Mont Pelée (Martinique) and La Grande Soufrière
// (Guadeloupe). This iteration also flags the national peaks of Italy (Gran Paradiso),
// Pakistan (K2), China (Gongga Shan), Indonesia (Puncak Jaya), New Caledonia (Panié),
// French Polynesia (Orohena), Guam (Lamlam) and the UAE (Jebel Jais) on their existing
// core entries. Web-knowledge curated and validated (real names, plausible coordinates/
// elevations, unique slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CAMERICA1: Mountain[] = [
  // ---- Guatemala ----
  { name: "Volcán de Agua", slug: "volcan-de-agua", lat: 14.4650, lon: -90.7430, summitM: 3760, prominenceM: 2552, valleyM: 1500, range: "Sierra Madre", country: "Guatemala", countryCode: "GT", continent: "North America", tier: 1, aliases: ["volcan-agua"], blurb: "The Volcano of Water above Antigua, whose 1541 mudflow swept away Guatemala's first capital." },
  { name: "Volcán Atitlán", slug: "volcan-atitlan", lat: 14.5830, lon: -91.1860, summitM: 3535, prominenceM: 1700, valleyM: 1560, range: "Sierra Madre", country: "Guatemala", countryCode: "GT", continent: "North America", tier: 1, blurb: "A perfect volcanic cone rising above the blue waters of Lake Atitlán in Guatemala." },

  // ---- Nicaragua ----
  { name: "Concepción", slug: "concepcion", lat: 11.5380, lon: -85.6220, summitM: 1700, prominenceM: 1700, valleyM: 40, range: "Cordillera de los Maribios", country: "Nicaragua", countryCode: "NI", continent: "North America", tier: 1, aliases: ["volcan-concepcion"], blurb: "A flawless volcanic cone rising from Ometepe island in the heart of Lake Nicaragua." },
  { name: "San Cristóbal", slug: "volcan-san-cristobal", lat: 12.7020, lon: -87.0040, summitM: 1745, prominenceM: 1600, valleyM: 100, range: "Cordillera de los Maribios", country: "Nicaragua", countryCode: "NI", continent: "North America", tier: 1, blurb: "The highest and one of the most active volcanoes in Nicaragua, forever venting ash above the Pacific lowlands." },
  { name: "Momotombo", slug: "momotombo", lat: 12.4220, lon: -86.5400, summitM: 1297, prominenceM: 1200, valleyM: 40, range: "Cordillera de los Maribios", country: "Nicaragua", countryCode: "NI", continent: "North America", tier: 1, blurb: "A near-perfect volcanic cone rising over Lake Managua, an emblem of Nicaragua." },
  { name: "Mombacho", slug: "mombacho", lat: 11.8260, lon: -85.9680, summitM: 1344, prominenceM: 1100, valleyM: 40, range: "Nicaragua", country: "Nicaragua", countryCode: "NI", continent: "North America", tier: 1, blurb: "A cloud-forest volcano above Granada, its slopes cloaked in orchids and coffee." },

  // ---- Costa Rica ----
  { name: "Poás", slug: "volcan-poas", lat: 10.2000, lon: -84.2330, summitM: 2708, prominenceM: 1000, valleyM: 1200, range: "Cordillera Central", country: "Costa Rica", countryCode: "CR", continent: "North America", tier: 1, blurb: "One of Costa Rica's most visited volcanoes, holding one of the world's largest active crater lakes." },
  { name: "Turrialba", slug: "volcan-turrialba", lat: 10.0250, lon: -83.7670, summitM: 3340, prominenceM: 700, valleyM: 1500, range: "Cordillera Central", country: "Costa Rica", countryCode: "CR", continent: "North America", tier: 1, blurb: "A restless active volcano east of the Central Valley, often veiling San José in ash." },
  { name: "Arenal", slug: "volcan-arenal", lat: 10.4630, lon: -84.7030, summitM: 1670, prominenceM: 1000, valleyM: 500, range: "Cordillera de Tilarán", country: "Costa Rica", countryCode: "CR", continent: "North America", tier: 1, blurb: "Costa Rica's iconic cone, whose decades of fiery eruptions came to an end in 2010." },
  { name: "Tenorio", slug: "volcan-tenorio", lat: 10.6730, lon: -85.0150, summitM: 1916, prominenceM: 1200, valleyM: 600, range: "Cordillera de Guanacaste", country: "Costa Rica", countryCode: "CR", continent: "North America", tier: 1, blurb: "Above the vivid blue waters of the Río Celeste, Tenorio is a rainforest volcano of Guanacaste." },
  { name: "Miravalles", slug: "volcan-miravalles", lat: 10.7480, lon: -85.1530, summitM: 2028, prominenceM: 1300, valleyM: 600, range: "Cordillera de Guanacaste", country: "Costa Rica", countryCode: "CR", continent: "North America", tier: 1, blurb: "Its slopes tapped for geothermal power, Miravalles is the highest volcano of the Guanacaste range." },

  // ---- El Salvador ----
  { name: "Santa Ana", slug: "santa-ana-volcano", lat: 13.8530, lon: -89.6300, summitM: 2381, prominenceM: 1700, valleyM: 700, range: "Apaneca Range", country: "El Salvador", countryCode: "SV", continent: "North America", tier: 1, aliases: ["ilamatepec"], blurb: "The highest volcano in El Salvador, its crater cradling a steaming turquoise lake." },
  { name: "San Miguel", slug: "san-miguel-volcano", lat: 13.4340, lon: -88.2690, summitM: 2130, prominenceM: 1900, valleyM: 100, range: "El Salvador", country: "El Salvador", countryCode: "SV", continent: "North America", tier: 1, aliases: ["chaparrastique"], blurb: "One of El Salvador's most active volcanoes, the perfect cone of Chaparrastique above San Miguel." },
  { name: "Izalco", slug: "izalco", lat: 13.8130, lon: -89.6330, summitM: 1950, prominenceM: 500, valleyM: 700, range: "Apaneca Range", country: "El Salvador", countryCode: "SV", continent: "North America", tier: 1, blurb: "A young volcano once called the Lighthouse of the Pacific for its centuries of glowing eruptions." },

  // ---- Island national high points ----
  { name: "Pidurutalagala", slug: "pidurutalagala", lat: 7.0000, lon: 80.7730, summitM: 2524, prominenceM: 1868, valleyM: 500, range: "Central Highlands", country: "Sri Lanka", countryCode: "LK", continent: "Asia", tier: 1, nationalPeak: true, aliases: ["mount-pedro"], blurb: "Sri Lanka's highest mountain, a mist-wrapped summit rising above the tea country of Nuwara Eliya." },
  { name: "Morne Diablotins", slug: "morne-diablotins", lat: 15.5100, lon: -61.4200, summitM: 1447, prominenceM: 1447, valleyM: 50, range: "Dominica", country: "Dominica", countryCode: "DM", continent: "North America", tier: 1, nationalPeak: true, blurb: "Dominica's highest mountain, a cloud-forest volcano named for the seabirds that once nested on its slopes." },
  { name: "Mont Pelée", slug: "mont-pelee", lat: 14.8090, lon: -61.1650, summitM: 1397, prominenceM: 1397, valleyM: 10, range: "Martinique", country: "Martinique", countryCode: "MQ", continent: "North America", tier: 2, nationalPeak: true, blurb: "The volcano whose 1902 eruption wiped out the town of Saint-Pierre in minutes, the deadliest of the twentieth century." },
  { name: "La Grande Soufrière", slug: "la-grande-soufriere", lat: 16.0440, lon: -61.6640, summitM: 1467, prominenceM: 1467, valleyM: 10, range: "Guadeloupe", country: "Guadeloupe", countryCode: "GP", continent: "North America", tier: 1, aliases: ["soufriere-guadeloupe"], nationalPeak: true, blurb: "The highest peak in the Lesser Antilles, an active volcano the locals call the Old Lady of Guadeloupe." },
];
