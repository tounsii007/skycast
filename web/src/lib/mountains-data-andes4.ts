// Andes depth — iteration 16: Patagonia — the Southern Patagonian Icefield and the
// granite spires around the already-cored Fitz Roy and Cerro Torre. The highest
// Patagonian summits (Monte San Valentín, Volcán Lautaro, Cerro San Lorenzo), the
// Chaltén aiguilles (Poincenot, Torre Egger, Standhardt, Mermoz, Guillaumet,
// Saint-Exupéry), the Torres del Paine group, the Tierra del Fuego peaks (Sarmiento,
// Darwin) and Monte Tronador of the Lake District. Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES4: Mountain[] = [
  // ---- The highest of Patagonia ----
  { name: "Monte San Valentín", slug: "monte-san-valentin", lat: -46.5900, lon: -73.3300, summitM: 4058, prominenceM: 3696, valleyM: 300, range: "Northern Patagonian Icefield", country: "Chile", countryCode: "CL", continent: "South America", tier: 2, aliases: ["san-valentin"], blurb: "The highest summit in Patagonia, a storm-lashed dome rising from the Northern Patagonian Ice Field." },
  { name: "Volcán Lautaro", slug: "volcan-lautaro", lat: -49.0200, lon: -73.5500, summitM: 3607, prominenceM: 2418, valleyM: 300, range: "Southern Patagonian Icefield", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "An active volcano all but buried within the vast Southern Patagonian Ice Field." },
  { name: "Cerro San Lorenzo", slug: "cerro-san-lorenzo", lat: -47.5900, lon: -72.3000, summitM: 3706, prominenceM: 2200, valleyM: 400, range: "Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 2, aliases: ["monte-san-lorenzo", "cochrane"], blurb: "A storm-wracked Patagonian giant, second in height only to San Valentín along the southern Andes." },
  { name: "Monte Tronador", slug: "monte-tronador", lat: -41.1550, lon: -71.8830, summitM: 3491, prominenceM: 1780, valleyM: 800, range: "Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 2, aliases: ["tronador"], blurb: "The Thunderer of the Andes, an ice-clad extinct volcano whose glaciers rumble as they calve above Bariloche." },

  // ---- The Southern Patagonian Icefield ----
  { name: "Cerro Murallón", slug: "cerro-murallon", lat: -49.8000, lon: -73.3000, summitM: 3600, prominenceM: 900, valleyM: 300, range: "Southern Patagonian Icefield", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A remote granite fortress on the edge of the Southern Patagonian Icefield, one of the range's hardest prizes." },
  { name: "Cerro Mariano Moreno", slug: "cerro-mariano-moreno", lat: -49.4000, lon: -73.2000, summitM: 3470, prominenceM: 800, valleyM: 300, range: "Southern Patagonian Icefield", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A summit at the heart of the Southern Patagonian Icefield, ringed by a wilderness of glaciers." },
  { name: "Cerro Bertrand", slug: "cerro-bertrand", lat: -49.5000, lon: -73.1500, summitM: 3270, prominenceM: 700, valleyM: 300, range: "Southern Patagonian Icefield", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A peak on the Southern Patagonian Icefield close to the great spire of Cerro Torre." },

  // ---- The Chaltén aiguilles ----
  { name: "Cerro Poincenot", slug: "cerro-poincenot", lat: -49.2800, lon: -73.0300, summitM: 3002, prominenceM: 300, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A sharp granite peak standing beside Fitz Roy in the storied Chaltén massif." },
  { name: "Torre Egger", slug: "torre-egger", lat: -49.2900, lon: -73.1000, summitM: 2685, prominenceM: 250, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A fierce granite tower wedged between Cerro Torre and Standhardt, among the hardest summits of Patagonia." },
  { name: "Cerro Standhardt", slug: "cerro-standhardt", lat: -49.2700, lon: -73.0900, summitM: 2800, prominenceM: 300, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "The northernmost tower of the Cerro Torre group, a slender fang of Patagonian granite." },
  { name: "Aguja Mermoz", slug: "aguja-mermoz", lat: -49.2500, lon: -73.0300, summitM: 2732, prominenceM: 200, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A clean granite needle of the Fitz Roy massif, named for the pioneering aviator Jean Mermoz." },
  { name: "Aguja Guillaumet", slug: "aguja-guillaumet", lat: -49.2400, lon: -73.0300, summitM: 2579, prominenceM: 200, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A granite spire in the Fitz Roy group, Aguja Guillaumet is often a climber's first taste of Patagonian rock." },
  { name: "Aguja Saint-Exupéry", slug: "aguja-saint-exupery", lat: -49.3000, lon: -73.0400, summitM: 2558, prominenceM: 200, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A slender granite needle of the Chaltén massif, named for the writer and aviator Saint-Exupéry." },
  { name: "Cerro Huemul", slug: "cerro-huemul", lat: -49.2800, lon: -72.9000, summitM: 2677, prominenceM: 900, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A peak above El Chaltén on the Huemul Circuit, opening a rare balcony over the Patagonian Icefield." },

  // ---- Torres del Paine ----
  { name: "Cerro Paine Grande", slug: "cerro-paine-grande", lat: -51.0000, lon: -73.1000, summitM: 2884, prominenceM: 2408, valleyM: 50, range: "Cordillera del Paine", country: "Chile", countryCode: "CL", continent: "South America", tier: 2, blurb: "The snow-crowned high point of the Torres del Paine, presiding over Patagonia's most famous skyline." },
  { name: "Torres del Paine", slug: "torres-del-paine", lat: -50.9420, lon: -73.0000, summitM: 2500, prominenceM: 600, valleyM: 50, range: "Cordillera del Paine", country: "Chile", countryCode: "CL", continent: "South America", tier: 2, aliases: ["torre-central-paine"], blurb: "The three sheer granite towers that give Patagonia's most famous national park its name." },
  { name: "Cuernos del Paine", slug: "cuernos-del-paine", lat: -50.9600, lon: -72.9800, summitM: 2600, prominenceM: 500, valleyM: 50, range: "Cordillera del Paine", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "The Horns of Paine, the dark-capped granite emblem of the Torres del Paine national park." },

  // ---- Tierra del Fuego ----
  { name: "Monte Sarmiento", slug: "monte-sarmiento", lat: -54.4500, lon: -70.8300, summitM: 2246, prominenceM: 2145, valleyM: 5, range: "Cordillera Darwin", country: "Chile", countryCode: "CL", continent: "South America", tier: 2, blurb: "A dazzling ice pyramid in Tierra del Fuego, the peak that awed Darwin from the deck of the Beagle." },
  { name: "Monte Darwin", slug: "monte-darwin", lat: -54.7000, lon: -69.2000, summitM: 2488, prominenceM: 2000, valleyM: 5, range: "Cordillera Darwin", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "A glaciated peak of Tierra del Fuego named for Charles Darwin, high in the cordillera that also bears his name." },
];
