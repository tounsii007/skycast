// Andes depth — iteration 13: Peru's Cordillera Blanca, the highest tropical mountain
// range on Earth — the classic objectives above Huaraz and the Santa Cruz valley:
// Alpamayo (long voted the world's most beautiful mountain) and Artesonraju (the
// Paramount pyramid), Huandoy, Chopicalqui, Chacraraju, Santa Cruz, and the peaks of
// the Ishinca and Quilcayhuanca valleys. Huascarán, Peru's national high point, is
// already in the core. Web-knowledge curated and validated (real names, plausible
// summit coordinates/elevations, unique slugs, deduped). No blurb by design; native
// NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES1: Mountain[] = [
  // ---- The Santa Cruz / Alpamayo group ----
  { name: "Alpamayo", slug: "alpamayo", lat: -8.8733, lon: -77.6544, summitM: 5947, prominenceM: 640, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, blurb: "A fluted ice pyramid in the Cordillera Blanca, once voted the most beautiful mountain in the world." },
  { name: "Artesonraju", slug: "artesonraju", lat: -8.9500, lon: -77.6300, summitM: 6025, prominenceM: 700, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, blurb: "A flawless snow pyramid in the Cordillera Blanca, often said to be the peak behind the Paramount logo." },
  { name: "Quitaraju", slug: "quitaraju", lat: -8.8800, lon: -77.6600, summitM: 6036, prominenceM: 500, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "An elegant ice peak above the Alpamayo base camp, one of the classic climbs of the Cordillera Blanca." },
  { name: "Santa Cruz", slug: "santa-cruz-peak", lat: -8.9000, lon: -77.6300, summitM: 6241, prominenceM: 900, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, aliases: ["nevado-santa-cruz"], blurb: "Santa Cruz presides over one of the Andes' most famous treks, high in the Cordillera Blanca." },
  { name: "Chacraraju", slug: "chacraraju", lat: -9.0000, lon: -77.6200, summitM: 6112, prominenceM: 700, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A savagely steep ice peak long reckoned among the hardest summits in all the Andes." },

  // ---- The Llanganuco giants ----
  { name: "Huandoy", slug: "huandoy", lat: -9.0000, lon: -77.6500, summitM: 6395, prominenceM: 850, valleyM: 3500, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A great four-summited massif facing Huascarán across the turquoise Llanganuco lakes." },
  { name: "Chopicalqui", slug: "chopicalqui", lat: -9.1500, lon: -77.6000, summitM: 6354, prominenceM: 900, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A flawless ice pyramid of the Cordillera Blanca, rising beside the giant Huascarán." },
  { name: "Pisco", slug: "pisco-peak", lat: -9.0000, lon: -77.6300, summitM: 5752, prominenceM: 500, valleyM: 3900, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, aliases: ["nevado-pisco"], blurb: "A training peak with a grandstand view of Huascarán and Chacraraju, Pisco is among the most popular high climbs in the Andes." },
  { name: "Champara", slug: "champara", lat: -8.7500, lon: -77.7000, summitM: 5735, prominenceM: 1400, valleyM: 3200, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "The northern sentinel of the Cordillera Blanca, a glaciated peak over the Callejón de Huaylas." },

  // ---- The Ishinca valley ----
  { name: "Tocllaraju", slug: "tocllaraju", lat: -9.2000, lon: -77.4800, summitM: 6034, prominenceM: 700, valleyM: 4300, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A classic pyramidal ice peak above the Ishinca valley, a favourite of six-thousander climbers." },
  { name: "Ranrapalca", slug: "ranrapalca", lat: -9.3800, lon: -77.4500, summitM: 6162, prominenceM: 900, valleyM: 4300, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A broad ice peak above the Ishinca valley, a popular high climb from Huaraz in the Cordillera Blanca." },
  { name: "Ishinca", slug: "ishinca", lat: -9.3800, lon: -77.4800, summitM: 5530, prominenceM: 400, valleyM: 4300, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A friendly snow peak of the Ishinca valley, a favourite first Andean summit for climbers based in Huaraz." },
  { name: "Copa", slug: "copa-peak", lat: -9.1500, lon: -77.5200, summitM: 6188, prominenceM: 900, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, aliases: ["nevado-copa"], blurb: "A broad glaciated dome of the Cordillera Blanca, gazing over the Callejón de Huaylas near Huaraz." },
  { name: "Hualcán", slug: "hualcan", lat: -9.1200, lon: -77.5500, summitM: 6122, prominenceM: 800, valleyM: 3500, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A glaciated peak above Carhuaz, whose falling ice once loosed a great flood on the valley below." },
  { name: "Contrahierbas", slug: "contrahierbas", lat: -9.2800, lon: -77.4800, summitM: 6036, prominenceM: 800, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A steep ice peak of the Cordillera Blanca, a near neighbour of the formidable Chacraraju." },

  // ---- The Quilcayhuanca / Huantsán group ----
  { name: "Huantsán", slug: "huantsan", lat: -9.5500, lon: -77.4200, summitM: 6369, prominenceM: 1400, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A steep and formidable ice peak of the Cordillera Blanca, among the highest in all of Peru." },
  { name: "Palcaraju", slug: "palcaraju", lat: -9.4200, lon: -77.4000, summitM: 6274, prominenceM: 900, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "Above the lake of Palcacocha near Huaraz, glacier-clad Palcaraju towers over the Cordillera Blanca." },
  { name: "Pucaranra", slug: "pucaranra", lat: -9.4300, lon: -77.4200, summitM: 6156, prominenceM: 600, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "Jagged Pucaranra overlooks the Quebrada Cojup in the central Cordillera Blanca." },
  { name: "Chinchey", slug: "chinchey", lat: -9.4500, lon: -77.4000, summitM: 6222, prominenceM: 800, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A high glaciated summit at the heart of the Cordillera Blanca above the Quebrada Quilcayhuanca." },
  { name: "Cayesh", slug: "cayesh", lat: -9.4800, lon: -77.3800, summitM: 5721, prominenceM: 500, valleyM: 3800, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 1, blurb: "A slender and notoriously difficult rock-and-ice spire rising over the Quebrada Cayesh near Huaraz." },
];
