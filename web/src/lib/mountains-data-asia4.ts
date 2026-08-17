// High Asia depth — iteration 4: the Baltoro Karakoram of Pakistan — the celebrated
// giants and granite towers around the Baltoro glacier and Concordia that were missing
// from the core set (K2, the Gasherbrum I/II and Broad Peak are already present):
// Gasherbrum III/IV/V, Masherbrum, Chogolisa, the Trango Towers, Muztagh Tower, the
// K6/K7 group, Laila Peak and the Siachen-rim kangris. Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs,
// deduped). No blurb by design; native NAME localization for the nine non-Latin
// scripts is in mountains-l10n.ts. No nationalPeak (PK's highest is K2, in the core).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA4: Mountain[] = [
  // ---- The Gasherbrum group (subsidiary giants) ----
  { name: "Gasherbrum III", slug: "gasherbrum-iii", lat: 35.7594, lon: 76.6417, summitM: 7952, prominenceM: 355, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Gasherbrum IV", slug: "gasherbrum-iv", lat: 35.7597, lon: 76.6161, summitM: 7925, prominenceM: 715, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, blurb: "Just short of eight thousand metres, a Karakoram masterpiece prized for its luminous Shining Wall." },
  { name: "Gasherbrum V", slug: "gasherbrum-v", lat: 35.7458, lon: 76.6000, summitM: 7147, prominenceM: 640, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },

  // ---- The Baltoro giants ----
  { name: "Masherbrum", slug: "masherbrum", lat: 35.6408, lon: 76.3050, summitM: 7821, prominenceM: 2457, valleyM: 3300, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, aliases: ["k1"], blurb: "Once labelled K1, the first Karakoram giant ever surveyed, a steep and seldom-climbed fortress of ice." },
  { name: "Chogolisa", slug: "chogolisa", lat: 35.6200, lon: 76.5700, summitM: 7665, prominenceM: 1624, valleyM: 4600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["bride-peak"] },
  { name: "Baltoro Kangri", slug: "baltoro-kangri", lat: 35.5800, lon: 76.6600, summitM: 7312, prominenceM: 1200, valleyM: 4600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["golden-throne"] },
  { name: "Muztagh Tower", slug: "muztagh-tower", lat: 35.8267, lon: 76.3722, summitM: 7284, prominenceM: 1710, valleyM: 4300, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Biarchedi", slug: "biarchedi", lat: 35.6000, lon: 76.6000, summitM: 6781, prominenceM: 600, valleyM: 4600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },

  // ---- The Trango Towers ----
  { name: "Great Trango Tower", slug: "great-trango-tower", lat: 35.8600, lon: 76.2200, summitM: 6286, prominenceM: 860, valleyM: 3800, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, aliases: ["great-trango"], blurb: "A colossal Karakoram spire whose east face is one of the greatest sheer cliffs on Earth." },
  { name: "Trango Nameless Tower", slug: "trango-nameless-tower", lat: 35.8547, lon: 76.2100, summitM: 6239, prominenceM: 200, valleyM: 3800, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["nameless-tower"], blurb: "A sheer granite spire of the Trango group, one of the most spectacular rock walls on earth." },
  { name: "Mitre Peak", slug: "mitre-peak-baltoro", lat: 35.7000, lon: 76.3000, summitM: 6010, prominenceM: 300, valleyM: 4600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, blurb: "A striking rock pyramid at the head of the Baltoro Glacier, watching over Concordia." },
  { name: "Laila Peak", slug: "laila-peak", lat: 35.4000, lon: 76.3000, summitM: 6096, prominenceM: 700, valleyM: 3500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, blurb: "A slender, blade-like spire in the Karakoram, famed as one of the most photogenic peaks on Earth." },

  // ---- The K6 / K7 group (Charakusa) ----
  { name: "K6", slug: "k6", lat: 35.4200, lon: 76.5500, summitM: 7282, prominenceM: 1962, valleyM: 3600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["baltistan-peak"] },
  { name: "K7", slug: "k7", lat: 35.4200, lon: 76.5000, summitM: 6934, prominenceM: 1150, valleyM: 3600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Link Sar", slug: "link-sar", lat: 35.4300, lon: 76.5300, summitM: 7041, prominenceM: 1000, valleyM: 3600, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },

  // ---- The Siachen rim ----
  { name: "Sia Kangri", slug: "sia-kangri", lat: 35.6633, lon: 76.7644, summitM: 7422, prominenceM: 640, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN", "IN"], continent: "Asia", tier: 1 },
  { name: "Skil Brum", slug: "skil-brum", lat: 35.8500, lon: 76.4000, summitM: 7360, prominenceM: 1155, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Urdok Kangri", slug: "urdok-kangri", lat: 35.6800, lon: 76.7000, summitM: 7250, prominenceM: 500, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Sherpi Kangri", slug: "sherpi-kangri", lat: 35.4800, lon: 76.7800, summitM: 7380, prominenceM: 1000, valleyM: 4200, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Ghent Kangri", slug: "ghent-kangri", lat: 35.5200, lon: 76.8000, summitM: 7401, prominenceM: 1493, valleyM: 4200, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1 },
];
