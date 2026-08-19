// Andes depth — iteration 14: the rest of the Peruvian Andes — the compact, ferocious
// Cordillera Huayhuash (Yerupajá, Peru's second-highest, and Siula Grande of Touching
// the Void), the sacred Ausangate and the Salcantay massif near Cusco, and the great
// volcanoes of Arequipa (Coropuna — Peru's highest volcano — Ampato, Chachani,
// Sabancaya). El Misti is already in the core. Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES2: Mountain[] = [
  // ---- Cordillera Huayhuash ----
  { name: "Yerupajá", slug: "yerupaja", lat: -10.2900, lon: -76.9100, summitM: 6635, prominenceM: 2841, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, blurb: "The sheer, fluted crown of the Cordillera Huayhuash and the second-highest peak in Peru." },
  { name: "Siula Grande", slug: "siula-grande", lat: -10.2900, lon: -76.9000, summitM: 6344, prominenceM: 750, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, blurb: "The Andean peak of Touching the Void, where a legendary survival epic played out on its icy west face." },
  { name: "Jirishanca", slug: "jirishanca", lat: -10.2700, lon: -76.9300, summitM: 6094, prominenceM: 700, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "The Hummingbird's Beak, a fluted ice fang and one of the boldest challenges of the Cordillera Huayhuash." },
  { name: "Rasac", slug: "rasac", lat: -10.3200, lon: -76.9400, summitM: 6017, prominenceM: 600, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A shining ice peak at the western edge of the Cordillera Huayhuash, close to Jirishanca." },
  { name: "Sarapo", slug: "sarapo", lat: -10.3100, lon: -76.8900, summitM: 6127, prominenceM: 500, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "In the Cordillera Huayhuash, Sarapo stands beside the steep and dangerous face of Siula Grande." },
  { name: "Rondoy", slug: "rondoy", lat: -10.2200, lon: -76.9500, summitM: 5870, prominenceM: 600, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A striking peak guarding the northern gateway of the Cordillera Huayhuash." },
  { name: "Carnicero", slug: "carnicero", lat: -10.3300, lon: -76.8800, summitM: 5960, prominenceM: 500, valleyM: 4200, range: "Cordillera Huayhuash", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "The Butcher, a sharp and forbidding summit of the Cordillera Huayhuash." },

  // ---- Cordillera Vilcanota (Cusco) ----
  { name: "Ausangate", slug: "ausangate", lat: -13.7900, lon: -71.2300, summitM: 6384, prominenceM: 2094, valleyM: 4000, range: "Cordillera Vilcanota", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, blurb: "The highest peak above Cusco, a revered Apu ringed by the turquoise lakes of the Vilcanota." },
  { name: "Callangate", slug: "callangate", lat: -13.7000, lon: -71.1500, summitM: 6110, prominenceM: 800, valleyM: 4000, range: "Cordillera Vilcanota", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "Southeast of Cusco, glaciated Callangate ranks among the highest peaks of the Cordillera Vilcanota." },
  { name: "Colque Cruz", slug: "colque-cruz", lat: -13.7500, lon: -71.0500, summitM: 6102, prominenceM: 700, valleyM: 4000, range: "Cordillera Vilcanota", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "In the Cordillera Vilcanota, glaciated Colque Cruz lies close to the sacred summit of Ausangate." },

  // ---- Cordillera Vilcabamba (Machu Picchu) ----
  { name: "Salcantay", slug: "salcantay", lat: -13.3336, lon: -72.5450, summitM: 6271, prominenceM: 2541, valleyM: 3900, range: "Cordillera Vilcabamba", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, aliases: ["salkantay"], blurb: "The sacred snow peak of the Vilcabamba, presiding over the trekking route to Machu Picchu." },
  { name: "Pumasillo", slug: "pumasillo", lat: -13.2500, lon: -72.7000, summitM: 5991, prominenceM: 1400, valleyM: 3500, range: "Cordillera Vilcabamba", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A fanged ice summit not far from Machu Picchu, Pumasillo is the highest peak of the Cordillera Vilcabamba." },
  { name: "Sacsarayoc", slug: "sacsarayoc", lat: -13.3000, lon: -72.6500, summitM: 5990, prominenceM: 900, valleyM: 3500, range: "Cordillera Vilcabamba", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "Of granite and ice, Sacsarayoc crowns the Cordillera Vilcabamba in the mountains beyond Machu Picchu." },

  // ---- The volcanoes of Arequipa ----
  { name: "Coropuna", slug: "coropuna", lat: -15.5200, lon: -72.6500, summitM: 6377, prominenceM: 2900, valleyM: 4200, range: "Andes", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, aliases: ["nevado-coropuna"], blurb: "Peru's highest volcano, its broad summit smothered under one of the largest ice caps in the tropics." },
  { name: "Ampato", slug: "ampato", lat: -15.8200, lon: -71.8600, summitM: 6288, prominenceM: 1900, valleyM: 4000, range: "Andes", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "The Peruvian volcano where the frozen Inca girl known as Juanita, the Ice Maiden, was found near its summit." },
  { name: "Chachani", slug: "chachani", lat: -16.1900, lon: -71.5300, summitM: 6057, prominenceM: 1900, valleyM: 2400, range: "Andes", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A towering volcano above Arequipa, counted among the most accessible six-thousanders in the world." },
  { name: "Sabancaya", slug: "sabancaya", lat: -15.7870, lon: -71.8570, summitM: 5976, prominenceM: 600, valleyM: 4000, range: "Andes", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "An active volcano near Arequipa, steaming and erupting beside the great cone of Ampato." },
  { name: "Hualca Hualca", slug: "hualca-hualca", lat: -15.7200, lon: -71.8700, summitM: 6025, prominenceM: 1300, valleyM: 4000, range: "Andes", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A glaciated volcano above the Colca Canyon, its meltwaters long held sacred by the valley below." },

  // ---- Cordillera Central ----
  { name: "Pariacaca", slug: "pariacaca", lat: -12.0500, lon: -75.9000, summitM: 5750, prominenceM: 1300, valleyM: 3800, range: "Cordillera Central", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A sacred glaciated peak of the central Andes, revered as a mighty deity long before the Inca." },
];
