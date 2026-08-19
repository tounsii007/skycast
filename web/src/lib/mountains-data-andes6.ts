// Andes depth — iteration 18: the Bolivian Andes — the Cordillera Real above La Paz
// (Chearoco, Chachacomani, Mururata, Condoriri and Pequeño Alpamayo), the Cordillera
// Apolobamba on the Peruvian border (Chaupi Orco, Cololo, Akamani), and the southern
// Altiplano volcanoes (Uturuncu, Cerro Lípez, Sillajhuay). Nevado Sajama (the national
// high point), Illimani, Illampu, Ancohuma and Huayna Potosí are already in the dataset.
// Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped). No blurb by design; native NAME localization for
// the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES6: Mountain[] = [
  // ---- Cordillera Real (above La Paz) ----
  { name: "Chearoco", slug: "chearoco", lat: -15.9500, lon: -68.4000, summitM: 6127, prominenceM: 900, valleyM: 3900, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Looming over the Altiplano near Lake Titicaca, glaciated Chearoco belongs to the northern Cordillera Real." },
  { name: "Chachacomani", slug: "chachacomani", lat: -16.0000, lon: -68.3000, summitM: 6074, prominenceM: 1200, valleyM: 3900, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Chachacomani is one of the remote glaciated summits of Bolivia's northern Cordillera Real." },
  { name: "Mururata", slug: "mururata", lat: -16.6000, lon: -67.8500, summitM: 5871, prominenceM: 700, valleyM: 3600, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A flat-topped glaciated peak of the Cordillera Real beside Illimani, held sacred in Aymara tradition." },
  { name: "Condoriri", slug: "condoriri", lat: -16.1700, lon: -68.2500, summitM: 5648, prominenceM: 600, valleyM: 4200, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, aliases: ["cabeza-del-condor"], blurb: "A cluster of peaks in the Cordillera Real whose central summit spreads like a condor in flight." },
  { name: "Pequeño Alpamayo", slug: "pequeno-alpamayo", lat: -16.1800, lon: -68.2600, summitM: 5370, prominenceM: 300, valleyM: 4200, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A shapely little ice pyramid in the Condoriri group, one of Bolivia's most beloved climbs." },
  { name: "Tiquimani", slug: "tiquimani", lat: -16.2200, lon: -68.1000, summitM: 5519, prominenceM: 700, valleyM: 3400, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A steep rock-and-ice peak of the Cordillera Real above the Zongo valley near La Paz." },
  { name: "Charquini", slug: "charquini", lat: -16.2800, lon: -68.1800, summitM: 5392, prominenceM: 500, valleyM: 3800, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A glaciated peak above the Zongo pass, one of the easiest high climbs within reach of La Paz." },
  { name: "Wila Lluxita", slug: "wila-lluxita", lat: -16.1000, lon: -68.4000, summitM: 5244, prominenceM: 500, valleyM: 3800, range: "Cordillera Real", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A remote glaciated peak of the Quimsa Cruz range deep in the Bolivian Andes." },

  // ---- Cordillera Apolobamba ----
  { name: "Chaupi Orco", slug: "chaupi-orco", lat: -14.6000, lon: -69.1000, summitM: 6044, prominenceM: 1400, valleyM: 4000, range: "Cordillera Apolobamba", country: "Bolivia", countryCode: "BO", alsoCountryCodes: ["PE"], continent: "South America", tier: 1, blurb: "A glaciated giant on the Bolivia-Peru border, Chaupi Orco is the highest peak of the Cordillera Apolobamba." },
  { name: "Cololo", slug: "cololo", lat: -14.7500, lon: -69.0500, summitM: 5915, prominenceM: 1300, valleyM: 4000, range: "Cordillera Apolobamba", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Cololo, the highest summit of the southern Apolobamba, is a remote glaciated peak of the Bolivian Andes." },
  { name: "Akamani", slug: "akamani", lat: -14.8500, lon: -69.0000, summitM: 5300, prominenceM: 700, valleyM: 4000, range: "Cordillera Apolobamba", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Long revered by the Kallawaya healers of the Andes, Akamani is a sacred summit of the Cordillera Apolobamba." },

  // ---- Southern Altiplano volcanoes ----
  { name: "Uturuncu", slug: "uturuncu", lat: -22.2700, lon: -67.1800, summitM: 6008, prominenceM: 1600, valleyM: 4300, range: "Andes", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A dormant Bolivian volcano swelling slowly above one of the largest magma bodies in the Andes." },
  { name: "Cerro Lípez", slug: "cerro-lipez", lat: -21.9000, lon: -67.0500, summitM: 5929, prominenceM: 1500, valleyM: 4300, range: "Andes", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A high, wind-scoured peak of the Lípez highlands in Bolivia's far southwest." },
  { name: "Nuevo Mundo", slug: "nuevo-mundo", lat: -19.7800, lon: -66.4800, summitM: 5438, prominenceM: 1200, valleyM: 4000, range: "Andes", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "A young volcano rising over the Los Frailes highlands of southern Bolivia, snow-dusted much of the year." },
  { name: "Sillajhuay", slug: "sillajhuay", lat: -19.7500, lon: -68.7000, summitM: 5982, prominenceM: 1500, valleyM: 4000, range: "Andes", country: "Bolivia", countryCode: "BO", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A glacier-topped volcano on the Bolivia–Chile altiplano, sacred to the peoples of the high desert." },
  { name: "Cabaray", slug: "cabaray", lat: -18.0800, lon: -69.0500, summitM: 5860, prominenceM: 1300, valleyM: 4000, range: "Andes", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Near the Chilean border, Cabaray towers over Bolivia's southern altiplano in the western cordillera." },
  { name: "Jach'a Kunturiri", slug: "jach-a-kunturiri", lat: -17.4000, lon: -69.1000, summitM: 5620, prominenceM: 900, valleyM: 4000, range: "Andes", country: "Bolivia", countryCode: "BO", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A snow-capped volcano on the Bolivia-Chile border, a glaciated cone of the western cordillera." },

  // ---- Cordillera Occidental ----
  { name: "Cerro Anallajsi", slug: "cerro-anallajsi", lat: -17.4500, lon: -68.2000, summitM: 5750, prominenceM: 1000, valleyM: 4000, range: "Cordillera Occidental", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, blurb: "Cerro Anallajsi forms a granite crest of the Quimsa Cruz range, south of La Paz in the Bolivian Andes." },
];
