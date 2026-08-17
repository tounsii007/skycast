// Andes depth — iteration 17: the volcanoes of Chile — the Altiplano giants of the far
// north (Parinacota & Pomerape, Guallatiri, Sairecabur, Ollagüe, San Pedro), the great
// stratovolcanoes of the central Andes near Santiago (Cerro El Plomo, Maipo, San José,
// Tupungatito) and the classic cones of the Lake District (Lanín, Antuco, Calbuco,
// Copahue, Nevados de Chillán, Puntiagudo). Ojos del Salado, Villarrica, Licancabur,
// Láscar, Osorno and Llaima are already in the dataset. Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs,
// deduped). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES5: Mountain[] = [
  // ---- The northern Altiplano ----
  { name: "Parinacota", slug: "parinacota", lat: -18.1700, lon: -69.1500, summitM: 6348, prominenceM: 2848, valleyM: 4400, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["BO"], continent: "South America", tier: 2, aliases: ["volcan-parinacota"], blurb: "One of the twin Payachata volcanoes, a flawless cone mirrored in the lakes of the Chile–Bolivia altiplano." },
  { name: "Pomerape", slug: "pomerape", lat: -18.1300, lon: -69.1300, summitM: 6282, prominenceM: 700, valleyM: 4400, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["BO"], continent: "South America", tier: 1 },
  { name: "Guallatiri", slug: "guallatiri", lat: -18.4200, lon: -69.0900, summitM: 6071, prominenceM: 1700, valleyM: 4400, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "One of the world's highest active volcanoes, a fuming white cone on the altiplano of northern Chile." },
  { name: "Acotango", slug: "acotango", lat: -18.3800, lon: -69.0500, summitM: 6052, prominenceM: 1000, valleyM: 4400, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["BO"], continent: "South America", tier: 1 },
  { name: "Sairecabur", slug: "sairecabur", lat: -22.7200, lon: -67.8900, summitM: 5971, prominenceM: 1000, valleyM: 4300, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["BO"], continent: "South America", tier: 1 },
  { name: "Ollagüe", slug: "ollague", lat: -21.3000, lon: -68.1800, summitM: 5868, prominenceM: 1400, valleyM: 3700, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["BO"], continent: "South America", tier: 1 },
  { name: "San Pedro", slug: "san-pedro-volcano", lat: -21.2900, lon: -68.4000, summitM: 6145, prominenceM: 2100, valleyM: 3700, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, aliases: ["volcan-san-pedro"], blurb: "One of the world's highest active volcanoes, a great cone on the altiplano above the Atacama." },
  { name: "Aucanquilcha", slug: "aucanquilcha", lat: -21.2200, lon: -68.4700, summitM: 6176, prominenceM: 1300, valleyM: 3700, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },
  { name: "Socompa", slug: "socompa", lat: -24.4000, lon: -68.2500, summitM: 6051, prominenceM: 1600, valleyM: 3500, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 1, blurb: "An Andean volcano on the Chile–Argentina line, marked by one of the largest landslides ever known." },

  // ---- The central Andes (near Santiago) ----
  { name: "Cerro El Plomo", slug: "cerro-el-plomo", lat: -33.2400, lon: -70.2200, summitM: 5424, prominenceM: 1400, valleyM: 1000, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, aliases: ["el-plomo"] },
  { name: "Nevado San José", slug: "nevado-san-jose", lat: -33.7800, lon: -69.9000, summitM: 5856, prominenceM: 1500, valleyM: 1200, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 1, aliases: ["volcan-san-jose"], blurb: "A high Andean volcano on the Chile–Argentina frontier, its snows overlooking the valleys near Santiago." },
  { name: "Maipo", slug: "maipo", lat: -34.1600, lon: -69.8300, summitM: 5264, prominenceM: 1900, valleyM: 1500, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 1, aliases: ["volcan-maipo"], blurb: "A shapely Andean volcano on the Chile–Argentina line, giving its name to the valley near Santiago." },
  { name: "Tupungatito", slug: "tupungatito", lat: -33.4000, lon: -69.8000, summitM: 5682, prominenceM: 500, valleyM: 1500, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },

  // ---- The Lake District cones ----
  { name: "Lanín", slug: "lanin", lat: -39.6360, lon: -71.5000, summitM: 3776, prominenceM: 2340, valleyM: 900, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 2, aliases: ["volcan-lanin"], blurb: "A near-perfect ice-clad cone on the Chile–Argentina frontier, held sacred by the Mapuche." },
  { name: "Antuco", slug: "antuco", lat: -37.4060, lon: -71.3490, summitM: 2979, prominenceM: 1200, valleyM: 1000, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },
  { name: "Calbuco", slug: "calbuco", lat: -41.3300, lon: -72.6100, summitM: 2003, prominenceM: 1500, valleyM: 100, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "An active volcano over Lake Llanquihue, remembered for the towering ash plumes of its 2015 eruption." },
  { name: "Copahue", slug: "volcan-copahue", lat: -37.8500, lon: -71.1700, summitM: 2997, prominenceM: 900, valleyM: 1400, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 1 },
  { name: "Nevados de Chillán", slug: "nevados-de-chillan", lat: -36.8600, lon: -71.3800, summitM: 3212, prominenceM: 1800, valleyM: 1200, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, aliases: ["chillan"], blurb: "A steaming volcanic complex of central Chile, ringed by ski slopes and hot springs." },
  { name: "Puntiagudo", slug: "volcan-puntiagudo", lat: -40.9600, lon: -72.2600, summitM: 2493, prominenceM: 1300, valleyM: 200, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },
];
