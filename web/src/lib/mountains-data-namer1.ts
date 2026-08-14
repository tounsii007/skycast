// World-ranges depth — iteration 23: the volcanoes and sierras of Mexico — the high
// Trans-Mexican Volcanic Belt around the already-cored Pico de Orizaba and Popocatépetl:
// Iztaccíhuatl, Nevado de Toluca, La Malinche, Cofre de Perote, the Colima volcanoes,
// and the highpoints of the northern sierras (Cerro El Potosí, Cerro Mohinora). Web-
// knowledge curated and validated (real names, plausible summit coordinates/elevations,
// unique slugs, deduped). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_NAMER1: Mountain[] = [
  // ---- The high Trans-Mexican Volcanic Belt ----
  { name: "Iztaccíhuatl", slug: "iztaccihuatl", lat: 19.1790, lon: -98.6420, summitM: 5230, prominenceM: 1560, valleyM: 2300, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 2, aliases: ["izta"], blurb: "The Sleeping Woman of Mexican legend, a dormant volcano whose snowy ridges trace a reclining figure beside Popocatépetl." },
  { name: "Sierra Negra", slug: "sierra-negra", lat: 18.9800, lon: -97.3100, summitM: 4640, prominenceM: 400, valleyM: 2500, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["cerro-la-negra"] },
  { name: "Nevado de Toluca", slug: "nevado-de-toluca", lat: 19.1080, lon: -99.7580, summitM: 4680, prominenceM: 2000, valleyM: 2600, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["xinantecatl"], blurb: "An extinct Mexican volcano, its crater cradling the twin lakes of the Sun and the Moon." },
  { name: "La Malinche", slug: "la-malinche", lat: 19.2310, lon: -98.0320, summitM: 4461, prominenceM: 2000, valleyM: 2300, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["matlalcueitl"], blurb: "A dormant volcano between Puebla and Tlaxcala, named for the woman of the Conquest, La Malinche." },
  { name: "Cofre de Perote", slug: "cofre-de-perote", lat: 19.4900, lon: -97.1500, summitM: 4282, prominenceM: 1700, valleyM: 2400, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["nauhcampatepetl"], blurb: "A flat-topped extinct volcano of Veracruz, a green landmark on the road up from the Mexican coast." },
  { name: "Cerro Tláloc", slug: "cerro-tlaloc", lat: 19.4000, lon: -98.7100, summitM: 4120, prominenceM: 700, valleyM: 2500, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1 },
  { name: "Telapón", slug: "telapon", lat: 19.3500, lon: -98.7300, summitM: 4060, prominenceM: 500, valleyM: 2500, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1 },
  { name: "Ajusco", slug: "ajusco", lat: 19.2050, lon: -99.2620, summitM: 3930, prominenceM: 700, valleyM: 2300, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1 },

  // ---- The Colima & western volcanoes ----
  { name: "Nevado de Colima", slug: "nevado-de-colima", lat: 19.5640, lon: -103.6000, summitM: 4271, prominenceM: 2040, valleyM: 1500, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "The snow-topped dormant twin of Mexico's fiery Colima volcano, the higher of the pair." },
  { name: "Volcán de Colima", slug: "volcan-de-colima", lat: 19.5140, lon: -103.6170, summitM: 3860, prominenceM: 800, valleyM: 1500, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["volcan-de-fuego-colima"] },
  { name: "Pico de Tancítaro", slug: "pico-de-tancitaro", lat: 19.4100, lon: -102.2500, summitM: 3840, prominenceM: 2050, valleyM: 1600, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "The highest peak of Michoacán, an extinct volcano rising above Mexico's avocado country." },
  { name: "Paricutín", slug: "paricutin", lat: 19.4930, lon: -102.2510, summitM: 2800, prominenceM: 200, valleyM: 2000, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1 },
  { name: "Volcán Tequila", slug: "volcan-tequila", lat: 20.7900, lon: -103.8400, summitM: 2920, prominenceM: 1200, valleyM: 1200, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1 },

  // ---- The southern & northern sierras ----
  { name: "Tacaná", slug: "tacana", lat: 15.1320, lon: -92.1090, summitM: 4060, prominenceM: 2480, valleyM: 1000, range: "Sierra Madre de Chiapas", country: "Mexico", countryCode: "MX", alsoCountryCodes: ["GT"], continent: "North America", tier: 1, blurb: "An active volcano straddling the Mexico–Guatemala border, the second-highest in Central America." },
  { name: "Cerro El Potosí", slug: "cerro-el-potosi", lat: 24.8700, lon: -100.2300, summitM: 3700, prominenceM: 1800, valleyM: 1800, range: "Sierra Madre Oriental", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "A high, isolated summit of northern Mexico, home to plants found nowhere else on Earth." },
  { name: "Cerro Peña Nevada", slug: "cerro-pena-nevada", lat: 23.7900, lon: -99.8500, summitM: 3540, prominenceM: 2000, valleyM: 1500, range: "Sierra Madre Oriental", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "The highest peak of the Sierra Madre Oriental, a lofty forested summit of northeastern Mexico." },
  { name: "Cerro Mohinora", slug: "cerro-mohinora", lat: 25.9600, lon: -107.0500, summitM: 3300, prominenceM: 1600, valleyM: 2000, range: "Sierra Madre Occidental", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "The highest peak of Chihuahua, a forested crown of the Sierra Madre Occidental in northern Mexico." },
  { name: "Cerro San Rafael", slug: "cerro-san-rafael", lat: 25.1000, lon: -100.5000, summitM: 3700, prominenceM: 1500, valleyM: 1800, range: "Sierra Madre Oriental", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, blurb: "A high forested summit of the Sierra Madre Oriental, among the loftiest of northeastern Mexico." },
];
