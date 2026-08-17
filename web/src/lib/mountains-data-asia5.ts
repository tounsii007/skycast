// High Asia depth — iteration 5: the Hunza / Hispar / Rakaposhi Karakoram of northern
// Pakistan — the giants that rise straight above the Karakoram Highway and the Hispar
// glacier: Rakaposhi, the Batura wall (Batura Sar, Passu Sar, Shispare, Ultar Sar),
// the Hispar Muztagh seven-thousanders (Distaghil Sar, Kunyang Chhish, Kanjut Sar,
// Trivor), Malubiting, Haramosh, Spantik and the Ladyfinger spire. Web-knowledge
// curated and validated (real names, plausible summit coordinates/elevations, unique
// slugs, deduped). No blurb by design; native NAME localization for the nine non-Latin
// scripts is in mountains-l10n.ts. No nationalPeak (PK's highest is K2, in the core).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA5: Mountain[] = [
  // ---- Rakaposhi–Haramosh massif ----
  { name: "Rakaposhi", slug: "rakaposhi", lat: 36.1442, lon: 74.4894, summitM: 7788, prominenceM: 2818, valleyM: 1900, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, blurb: "Famous for rising nearly six vertical kilometres straight from the Hunza valley in one unbroken sweep." },
  { name: "Diran", slug: "diran", lat: 36.1200, lon: 74.6600, summitM: 7266, prominenceM: 1325, valleyM: 2400, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Malubiting", slug: "malubiting", lat: 36.0000, lon: 74.8700, summitM: 7458, prominenceM: 2193, valleyM: 2500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Haramosh", slug: "haramosh", lat: 35.8300, lon: 74.9000, summitM: 7409, prominenceM: 2277, valleyM: 1500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },

  // ---- The Batura Muztagh ----
  { name: "Batura Sar", slug: "batura-sar", lat: 36.5100, lon: 74.5300, summitM: 7795, prominenceM: 3118, valleyM: 2500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, aliases: ["batura-i"], blurb: "The high point of the Batura Muztagh, presiding over one of the longest glaciers outside the polar regions." },
  { name: "Passu Sar", slug: "passu-sar", lat: 36.4900, lon: 74.6000, summitM: 7476, prominenceM: 645, valleyM: 2500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Shispare", slug: "shispare", lat: 36.4400, lon: 74.6800, summitM: 7611, prominenceM: 1240, valleyM: 2500, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["shispar-sar"] },
  { name: "Ultar Sar", slug: "ultar-sar", lat: 36.4000, lon: 74.7000, summitM: 7388, prominenceM: 700, valleyM: 2400, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["ultar"] },
  { name: "Bojohagur Duanasir", slug: "bojohagur-duanasir", lat: 36.3800, lon: 74.6200, summitM: 7329, prominenceM: 750, valleyM: 2400, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Ladyfinger Peak", slug: "ladyfinger-peak", lat: 36.3500, lon: 74.6500, summitM: 6000, prominenceM: 200, valleyM: 2400, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["bublimotin"], blurb: "A slender rock spire of the Batura Muztagh above Hunza, a needle beside the Hunza Peaks." },

  // ---- The Hispar Muztagh ----
  { name: "Distaghil Sar", slug: "distaghil-sar", lat: 36.3200, lon: 75.1900, summitM: 7885, prominenceM: 2525, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, blurb: "The high point of the Hispar Muztagh, a rarely attempted Karakoram giant among the world's twenty highest." },
  { name: "Kunyang Chhish", slug: "kunyang-chhish", lat: 36.2050, lon: 75.2000, summitM: 7852, prominenceM: 1765, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, aliases: ["khinyang-chhish"], blurb: "A steep, storm-guarded Karakoram giant in the Hispar Muztagh, among the hardest of the high peaks to climb." },
  { name: "Kanjut Sar", slug: "kanjut-sar", lat: 36.1900, lon: 75.4200, summitM: 7760, prominenceM: 1690, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Trivor", slug: "trivor", lat: 36.2900, lon: 75.0800, summitM: 7577, prominenceM: 990, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Yukshin Gardan Sar", slug: "yukshin-gardan-sar", lat: 36.2500, lon: 75.3700, summitM: 7641, prominenceM: 1313, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Momhil Sar", slug: "momhil-sar", lat: 36.3500, lon: 75.3000, summitM: 7414, prominenceM: 917, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Pumari Chhish", slug: "pumari-chhish", lat: 36.2200, lon: 75.2500, summitM: 7492, prominenceM: 940, valleyM: 3000, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1 },
  { name: "Spantik", slug: "spantik", lat: 36.0200, lon: 75.0500, summitM: 7027, prominenceM: 1245, valleyM: 2700, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, aliases: ["golden-peak"] },

  // ---- Popular viewpoints ----
  { name: "Shani Peak", slug: "shani-peak", lat: 36.3500, lon: 74.4000, summitM: 5885, prominenceM: 700, valleyM: 2900, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, blurb: "A shapely ice peak of the Karakoram above the Naltar valley, a favourite of Pakistani mountaineers." },
  { name: "Rush Peak", slug: "rush-peak", lat: 36.1500, lon: 75.0000, summitM: 5098, prominenceM: 300, valleyM: 3400, range: "Karakoram", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 1, blurb: "A trekking peak of the Nagar valley, offering a grandstand view of Spantik and the Karakoram." },
];
