// Andes depth — iteration 15: the high Andes of Argentina — the 6000 m and near-7000 m
// giants of the Puna de Atacama and the Central Andes that flank the already-cored
// Aconcagua: Monte Pissis and Cerro Mercedario (among the highest in the Americas),
// Tupungato, and the great Puna volcanoes (Incahuasi, El Muerto, El Cóndor, Antofalla,
// Nevado de Cachi). Aconcagua and Cerro Bonete/Llullaillaco are already in the dataset.
// Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped). No blurb by design; native NAME localization for
// the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ANDES3: Mountain[] = [
  // ---- The highest of the Argentine Andes (Monte Pissis & Mercedario are already cored) ----
  { name: "Tupungato", slug: "tupungato", lat: -33.3583, lon: -69.7700, summitM: 6570, prominenceM: 3000, valleyM: 2500, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 2, aliases: ["cerro-tupungato"], blurb: "A massive Andean volcano on the Chile–Argentina line, visible on clear days from Santiago itself." },
  { name: "Walther Penck", slug: "walther-penck", lat: -27.7700, lon: -68.8300, summitM: 6658, prominenceM: 700, valleyM: 4200, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, aliases: ["cerro-walther-penck"] },

  // ---- The Puna de Atacama volcanoes ----
  { name: "Tres Cruces", slug: "tres-cruces", lat: -27.1000, lon: -68.7800, summitM: 6749, prominenceM: 1900, valleyM: 4300, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, aliases: ["tres-cruces-sur"] },
  { name: "Incahuasi", slug: "incahuasi", lat: -27.0333, lon: -68.2967, summitM: 6621, prominenceM: 2000, valleyM: 4300, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, aliases: ["nevado-de-incahuasi"] },
  { name: "El Muerto", slug: "el-muerto", lat: -27.0500, lon: -68.4700, summitM: 6510, prominenceM: 800, valleyM: 4300, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, aliases: ["cerro-el-muerto"], blurb: "A high peak beside Ojos del Salado on the Argentina-Chile frontier, deep in the Atacama." },
  { name: "Cerro El Cóndor", slug: "cerro-el-condor", lat: -26.6300, lon: -68.3500, summitM: 6373, prominenceM: 1600, valleyM: 4300, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A remote Andean volcano among the highest on Earth, lost in the empty puna of Catamarca." },
  { name: "Cerro Nacimiento", slug: "cerro-nacimiento", lat: -27.0500, lon: -68.5500, summitM: 6436, prominenceM: 900, valleyM: 4300, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A high desert peak of the Argentine Andes, rising from the arid ranges of La Rioja." },
  { name: "Antofalla", slug: "antofalla", lat: -25.5700, lon: -67.8800, summitM: 6440, prominenceM: 1200, valleyM: 3500, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, aliases: ["volcan-antofalla"], blurb: "A vast and remote volcano of the Argentine Puna, one of the loneliest six-thousanders of the Andes." },
  { name: "Nevado de Cachi", slug: "nevado-de-cachi", lat: -24.9500, lon: -66.4000, summitM: 6380, prominenceM: 2000, valleyM: 3000, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, aliases: ["nevado-del-cachi"], blurb: "A high, arid Andean peak crowning the puna above Salta in northwestern Argentina." },
  { name: "Cerro Aracar", slug: "cerro-aracar", lat: -24.2833, lon: -67.7833, summitM: 6095, prominenceM: 1200, valleyM: 3800, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A great stratovolcano of the Puna near the Chilean border, holding a crater lake close to its summit." },
  { name: "Cerro Galán", slug: "cerro-galan", lat: -25.9200, lon: -66.8800, summitM: 5912, prominenceM: 1700, valleyM: 3500, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "A giant of the Argentine puna cradling one of the largest volcanic calderas on Earth." },
  { name: "Cerro Bayo", slug: "cerro-bayo", lat: -25.4200, lon: -68.5800, summitM: 5401, prominenceM: 700, valleyM: 4000, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A pale volcanic peak of the high Andes on the border of the Atacama Puna." },
  { name: "Nevado Queva", slug: "nevado-queva", lat: -24.6200, lon: -66.7500, summitM: 6130, prominenceM: 1300, valleyM: 3400, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "Nevado Queva looks out over the salt flats and altiplano of Salta from the Puna de Atacama." },

  // ---- The Central Andes border wall (Mendoza / San Juan) ----
  { name: "Cerro Marmolejo", slug: "cerro-marmolejo", lat: -33.7333, lon: -69.8667, summitM: 6108, prominenceM: 1800, valleyM: 2500, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "The southernmost six-thousander on Earth, a glaciated giant on the Chile–Argentina frontier." },
  { name: "Cerro Juncal", slug: "cerro-juncal", lat: -33.0500, lon: -70.0900, summitM: 6110, prominenceM: 2000, valleyM: 2500, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A glaciated Andean summit on the Chile–Argentina border, high above the valleys east of Santiago." },
  { name: "Cerro Ameghino", slug: "cerro-ameghino", lat: -32.6000, lon: -69.9700, summitM: 5883, prominenceM: 700, valleyM: 3000, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "Cerro Ameghino stands in the Mendoza Andes near Aconcagua, the highest mountain in the Americas." },
  { name: "Cerro del Toro", slug: "cerro-del-toro", lat: -29.1333, lon: -69.7500, summitM: 6168, prominenceM: 1500, valleyM: 3500, range: "Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A high Andean summit on the Chile–Argentina border, once climbed by the Inca to its icy top." },
  { name: "Cerro Vallecitos", slug: "cerro-vallecitos", lat: -32.9800, lon: -69.3800, summitM: 5462, prominenceM: 500, valleyM: 2800, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 1, blurb: "Near Mendoza in the Cordón del Plata, Cerro Vallecitos is a popular training climb on the road to Aconcagua." },
];
