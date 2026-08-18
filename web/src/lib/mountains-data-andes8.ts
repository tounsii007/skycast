// Andes depth — iteration 20: the northern Andes of Colombia and Venezuela — the
// Sierra Nevada de Santa Marta (Pico Simón Bolívar beside the already-cored Cristóbal
// Colón), the Colombian volcanic cordillera (Santa Isabel, Galeras, Cumbal, Azufral)
// and the Venezuelan Sierra Nevada de Mérida (Pico Humboldt, Bonpland, La Concha,
// Espejo) around the already-cored Pico Bolívar. Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES8: Mountain[] = [
  // ---- Colombia: Sierra Nevada de Santa Marta ----
  { name: "Pico Simón Bolívar", slug: "pico-simon-bolivar", lat: 10.8300, lon: -73.7000, summitM: 5700, prominenceM: 300, valleyM: 1000, range: "Sierra Nevada de Santa Marta", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "One of the two highest peaks in Colombia, a glaciated summit rising almost sheer from the Caribbean coast." },

  // ---- Colombia: the volcanic cordillera ----
  { name: "Nevado de Santa Isabel", slug: "nevado-de-santa-isabel", lat: 4.8200, lon: -75.3700, summitM: 4950, prominenceM: 700, valleyM: 2600, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A glaciated volcano of Los Nevados National Park, its ice cap shrinking fast." },
  { name: "Nevado del Quindío", slug: "nevado-del-quindio", lat: 4.6300, lon: -75.4000, summitM: 4750, prominenceM: 600, valleyM: 2600, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A high peak of Los Nevados National Park in the heart of Colombia's coffee country." },
  { name: "Galeras", slug: "galeras", lat: 1.2200, lon: -77.3600, summitM: 4276, prominenceM: 1600, valleyM: 2500, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "One of Colombia's most active volcanoes, forever smoking above the city of Pasto." },
  { name: "Nevado del Cumbal", slug: "nevado-del-cumbal", lat: 0.9500, lon: -77.8900, summitM: 4764, prominenceM: 1200, valleyM: 3000, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A twin-crowned volcano of southern Colombia near the Ecuadorian border, capped with fading glaciers." },
  { name: "Azufral", slug: "volcan-azufral", lat: 1.0800, lon: -77.7100, summitM: 4070, prominenceM: 900, valleyM: 2800, range: "Cordillera Occidental", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A volcano of Nariño famed for the vivid green crater lake of Laguna Verde." },
  { name: "Cerro Tatamá", slug: "cerro-tatama", lat: 5.1500, lon: -76.0300, summitM: 4200, prominenceM: 1900, valleyM: 1500, range: "Cordillera Occidental", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A pristine páramo summit of Colombia's western Andes, one of the few never touched by grazing." },
  { name: "Pan de Azúcar", slug: "pan-de-azucar", lat: 6.4400, lon: -72.2900, summitM: 5100, prominenceM: 500, valleyM: 3000, range: "Sierra Nevada del Cocuy", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1, blurb: "A snow peak of the Sierra Nevada del Cocuy, a landmark of Colombia's finest high range." },

  // ---- Venezuela: Sierra Nevada de Mérida ----
  { name: "Pico Humboldt", slug: "pico-humboldt", lat: 8.5500, lon: -70.9800, summitM: 4940, prominenceM: 700, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 2, blurb: "Venezuela's second-highest summit, which until recently cradled the country's very last glacier." },
  { name: "Pico Bonpland", slug: "pico-bonpland", lat: 8.5400, lon: -70.9900, summitM: 4883, prominenceM: 300, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A glaciated peak of the Sierra Nevada de Mérida, named for the naturalist Aimé Bonpland." },
  { name: "Pico La Concha", slug: "pico-la-concha", lat: 8.5600, lon: -71.0000, summitM: 4922, prominenceM: 400, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "One of the highest peaks of the Sierra Nevada de Mérida, close to Venezuela's summit of Bolívar." },
  { name: "Pico Espejo", slug: "pico-espejo", lat: 8.5400, lon: -71.0500, summitM: 4765, prominenceM: 300, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A peak of the Mérida Andes reached by the highest and longest cable car in the world." },
  { name: "Pico El Toro", slug: "pico-el-toro", lat: 8.5700, lon: -71.0200, summitM: 4755, prominenceM: 300, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A high summit of the Sierra Nevada de Mérida, rising beside its twin Pico El León in the Venezuelan Andes." },
  { name: "Pico El León", slug: "pico-el-leon", lat: 8.5800, lon: -71.0300, summitM: 4740, prominenceM: 300, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A high peak of the Sierra Nevada de Mérida, a near neighbour of Pico El Toro." },
  { name: "Pico Piedras Blancas", slug: "pico-piedras-blancas", lat: 8.8500, lon: -70.8300, summitM: 4740, prominenceM: 700, valleyM: 2500, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A high páramo peak of the Cordillera de Mérida, near one of the highest roads in the Venezuelan Andes." },
  { name: "Pico Mucuñuque", slug: "pico-mucununque", lat: 8.6300, lon: -70.8500, summitM: 4672, prominenceM: 600, valleyM: 2500, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A high peak of the Sierra Nevada de Mérida above the páramos of the Venezuelan Andes." },
  { name: "Pico Mifafí", slug: "pico-mifafi", lat: 8.7000, lon: -70.8000, summitM: 4400, prominenceM: 500, valleyM: 2500, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, blurb: "A páramo peak of the Cordillera de Mérida near a high Andean condor reserve." },
];
