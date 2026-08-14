// Curated dataset extension (iter 8) — depth peaks that lift ten countries with 3-4 curated
// summits to 5+ (Spain, France, Ecuador, Bolivia, Argentina, Chile, Colombia, China, Papua New
// Guinea, Guatemala), enabling richer country hubs after the COUNTRY_MIN_PEAKS gate was lowered to 3.
// Web-researched and validated; unique slugs, deduped against the other three data files. No blurb by
// design; native NAME localization is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EXTRA3: Mountain[] = [
  { name: "Naranjo de Bulnes", slug: "naranjo-de-bulnes", lat: 43.2, lon: -4.8167, summitM: 2519, prominenceM: 500, valleyM: 650, range: "Picos de Europa", country: "Spain", countryCode: "ES", continent: "Europe", tier: 2 },
  { name: "Pico Almanzor", slug: "pico-almanzor", lat: 40.2467, lon: -5.2978, summitM: 2592, prominenceM: 1689, valleyM: 900, range: "Sierra de Gredos", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1 },
  { name: "Veleta", slug: "veleta", lat: 37.0567, lon: -3.3658, summitM: 3396, valleyM: 900, range: "Sierra Nevada", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1 },
  { name: "Barre des Écrins", slug: "barre-des-ecrins", lat: 44.9225, lon: 6.36, summitM: 4102, prominenceM: 2045, valleyM: 1500, range: "Massif des Écrins", country: "France", countryCode: "FR", continent: "Europe", tier: 2, blurb: "The southernmost four-thousander in the Alps, its glaciers form the icy crown of the French Écrins." },
  { name: "La Meije", slug: "la-meije", lat: 45.0047, lon: 6.3086, summitM: 3984, prominenceM: 821, valleyM: 1450, range: "Massif des Écrins", country: "France", countryCode: "FR", continent: "Europe", tier: 1 },
  { name: "Mont Ventoux", slug: "mont-ventoux", lat: 44.1744, lon: 5.2789, summitM: 1910, prominenceM: 1148, valleyM: 300, range: "Provence Prealps", country: "France", countryCode: "FR", continent: "Europe", tier: 2 },
  { name: "Tungurahua", slug: "tungurahua", lat: -1.47, lon: -78.4447, summitM: 5023, prominenceM: 1554, valleyM: 1800, range: "Cordillera Oriental", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 1 },
  { name: "El Altar", slug: "el-altar", lat: -1.66333, lon: -78.40917, summitM: 5319, prominenceM: 2072, valleyM: 2900, range: "Cordillera Oriental", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 2 },
  { name: "Ancohuma", slug: "ancohuma", lat: -15.85333, lon: -68.54083, summitM: 6427, prominenceM: 1957, valleyM: 2700, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1 },
  { name: "Illampu", slug: "illampu", lat: -15.81667, lon: -68.54333, summitM: 6485, prominenceM: 575, valleyM: 2700, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 2 },
  { name: "Monte Pissis", slug: "monte-pissis", lat: -27.75528, lon: -68.79917, summitM: 6792, prominenceM: 2145, valleyM: 4000, range: "Puna de Atacama", country: "Argentina", countryCode: "AR", continent: "South America", tier: 2 },
  { name: "Cerro Bonete", slug: "cerro-bonete", lat: -28.01861, lon: -68.75611, summitM: 6759, prominenceM: 1480, valleyM: 4000, range: "Puna de Atacama", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1 },
  { name: "Mercedario", slug: "mercedario", lat: -31.97917, lon: -70.1125, summitM: 6770, prominenceM: 3353, valleyM: 3000, range: "Cordillera de la Ramada", country: "Argentina", countryCode: "AR", continent: "South America", tier: 2, blurb: "A giant of the Argentine Andes, standing quietly in Aconcagua's shadow yet nearly its equal in height." },
  { name: "Lascar", slug: "lascar", lat: -23.367, lon: -67.733, summitM: 5592, valleyM: 3500, range: "Central Volcanic Zone", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },
  { name: "Llullaillaco", slug: "llullaillaco", lat: -24.71972, lon: -68.53667, summitM: 6723, prominenceM: 2344, valleyM: 3800, range: "Puna de Atacama", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 2 },
  { name: "Llaima", slug: "llaima", lat: -38.69583, lon: -71.73167, summitM: 3125, prominenceM: 1819, valleyM: 700, range: "Southern Volcanic Zone", country: "Chile", countryCode: "CL", continent: "South America", tier: 1 },
  { name: "Nevado del Huila", slug: "nevado-del-huila", lat: 2.93, lon: -76.03, summitM: 5364, prominenceM: 2650, valleyM: 1200, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 2 },
  { name: "Ritacuba Blanco", slug: "ritacuba-blanco", lat: 6.49417, lon: -72.2975, summitM: 5410, prominenceM: 3645, valleyM: 3000, range: "Sierra Nevada del Cocuy", country: "Colombia", countryCode: "CO", continent: "South America", tier: 2 },
  { name: "Puracé", slug: "purace", lat: 2.31389, lon: -76.39528, summitM: 4646, prominenceM: 347, valleyM: 2600, range: "Cordillera Central", country: "Colombia", countryCode: "CO", continent: "South America", tier: 1 },
  { name: "Namcha Barwa", slug: "namcha-barwa", lat: 29.6292, lon: 95.0558, summitM: 7782, prominenceM: 4106, valleyM: 1500, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 2, blurb: "The eastern cornerstone of the Himalaya, around which the Tsangpo river carves the deepest gorge in the world." },
  { name: "Muztagh Ata", slug: "muztagh-ata", lat: 38.2783, lon: 75.1158, summitM: 7546, prominenceM: 2698, valleyM: 3800, range: "Pamir Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 2 },
  { name: "Mount Emei", slug: "mount-emei", lat: 29.5197, lon: 103.3325, summitM: 3099, prominenceM: 1069, valleyM: 500, range: "Daxiangling Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 2 },
  { name: "Mount Victoria", slug: "mount-victoria-png", lat: -8.8925, lon: 147.5333, summitM: 4038, valleyM: 1500, range: "Owen Stanley Range", country: "Papua New Guinea", countryCode: "PG", continent: "Oceania", tier: 1 },
  { name: "Mount Bangeta", slug: "mount-bangeta", lat: -6.3108, lon: 147.09, summitM: 4121, valleyM: 1000, range: "Saruwaged Range", country: "Papua New Guinea", countryCode: "PG", continent: "Oceania", tier: 1 },
  { name: "Volcán Santa María", slug: "volcan-santa-maria", lat: 14.7556, lon: -91.5517, summitM: 3772, valleyM: 1500, range: "Sierra Madre de Chiapas", country: "Guatemala", countryCode: "GT", continent: "North America", tier: 2 },
  { name: "Volcán Tacaná", slug: "volcan-tacana", lat: 15.1325, lon: -92.1086, summitM: 4060, prominenceM: 1030, valleyM: 1500, range: "Sierra Madre de Chiapas", country: "Guatemala", countryCode: "GT", alsoCountryCodes: ["MX"], continent: "North America", tier: 1 },
];
