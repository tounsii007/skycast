// High Asia depth — iteration 1: the Everest / Khumbu region of Nepal. The famous
// neighbours of Everest that were missing from the core set: Nuptse, Gyachung Kang
// (the highest peak below 8000 m), Pumori, Baruntse, the Sherpa skyline (Kangtega,
// Thamserku, Cholatse, Taboche, Kongde Ri) plus the classic trekking peaks (Island
// Peak/Imja Tse, Mera Peak, Lobuche East, Pokalde) and the iconic viewpoints Kala
// Patthar and Gokyo Ri. Web-knowledge curated and validated (real names, plausible
// summit coordinates/elevations, unique slugs, deduped against the core dataset).
// No blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts. No nationalPeak (NP has Mount Everest).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA1: Mountain[] = [
  // ---- The great Everest-massif neighbours ----
  { name: "Nuptse", slug: "nuptse", lat: 27.9667, lon: 86.8889, summitM: 7861, prominenceM: 319, valleyM: 5000, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "The great fluted rampart that guards the southern approach to Everest." },
  { name: "Gyachung Kang", slug: "gyachung-kang", lat: 28.0983, lon: 86.7442, summitM: 7952, prominenceM: 700, valleyM: 5000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, blurb: "The highest mountain in the world below eight thousand metres, hidden between Everest and Cho Oyu." },
  { name: "Pumori", slug: "pumori", lat: 28.0147, lon: 86.8300, summitM: 7161, prominenceM: 901, valleyM: 5140, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, aliases: ["pumo-ri"], blurb: "Called Everest's Daughter, a shapely pyramid whose flank holds the classic Kala Patthar viewpoint." },
  { name: "Baruntse", slug: "baruntse", lat: 27.8722, lon: 87.0883, summitM: 7129, prominenceM: 620, valleyM: 4800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },

  // ---- The Sherpa skyline ----
  { name: "Kangtega", slug: "kangtega", lat: 27.7961, lon: 86.8022, summitM: 6782, prominenceM: 1215, valleyM: 3800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["kang-tega"] },
  { name: "Thamserku", slug: "thamserku", lat: 27.8158, lon: 86.7508, summitM: 6608, prominenceM: 730, valleyM: 3440, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Cholatse", slug: "cholatse", lat: 27.9006, lon: 86.7633, summitM: 6440, prominenceM: 545, valleyM: 4700, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["chola-tse"], blurb: "A dramatic Khumbu peak whose steep faces have drawn some of the boldest Himalayan climbers." },
  { name: "Taboche", slug: "taboche", lat: 27.9186, lon: 86.7550, summitM: 6542, prominenceM: 570, valleyM: 4700, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["tawoche"], blurb: "A sharp fang of rock and ice above the Khumbu, familiar to trekkers on the trail to Everest." },
  { name: "Kongde Ri", slug: "kongde-ri", lat: 27.8000, lon: 86.6667, summitM: 6187, prominenceM: 500, valleyM: 3440, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["kwangde"], blurb: "The highest peak in view from Namche Bazaar, presiding over the Sherpa capital of the Khumbu." },
  { name: "Ombigaichan", slug: "ombigaichan", lat: 27.8500, lon: 86.9000, summitM: 6340, prominenceM: 500, valleyM: 4300, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "Beside the spire of Ama Dablam, Ombigaichan is a rugged peak of the Khumbu." },

  // ---- Classic trekking peaks ----
  { name: "Island Peak", slug: "island-peak", lat: 27.9214, lon: 86.9350, summitM: 6189, prominenceM: 400, valleyM: 5087, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["imja-tse"], blurb: "A hugely popular first Himalayan summit near Everest, known to the Sherpa as Imja Tse." },
  { name: "Mera Peak", slug: "mera-peak", lat: 27.7075, lon: 86.8722, summitM: 6476, prominenceM: 650, valleyM: 4800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["mera"], blurb: "The highest trekking peak in Nepal, offering a rare view of five eight-thousanders at once." },
  { name: "Lobuche East", slug: "lobuche-east", lat: 27.9497, lon: 86.7856, summitM: 6119, prominenceM: 480, valleyM: 4900, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["lobuche"], blurb: "A popular trekking peak on the trail to Everest Base Camp, rising over the Khumbu village of Lobuche." },
  { name: "Pokalde", slug: "pokalde", lat: 27.9333, lon: 86.8333, summitM: 5806, prominenceM: 434, valleyM: 4730, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A modest summit near the Kongma La, Pokalde is one of the most accessible trekking peaks of the Khumbu." },
  { name: "Cho Polu", slug: "cho-polu", lat: 27.9028, lon: 87.0011, summitM: 6734, prominenceM: 550, valleyM: 5000, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Chukhung Ri", slug: "chukhung-ri", lat: 27.9000, lon: 86.9000, summitM: 5550, prominenceM: 300, valleyM: 4730, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A favourite acclimatisation viewpoint above Chhukhung, facing the walls of Lhotse and Ama Dablam." },

  // ---- The iconic viewpoints ----
  { name: "Kala Patthar", slug: "kala-patthar", lat: 27.9950, lon: 86.8280, summitM: 5644, prominenceM: 10, valleyM: 5164, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["kalapatthar", "kala-pathar"], blurb: "The classic viewpoint for close-up sunset views of Everest, perched on the flank of Pumori." },
  { name: "Gokyo Ri", slug: "gokyo-ri", lat: 27.9550, lon: 86.6797, summitM: 5357, prominenceM: 100, valleyM: 4790, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["gokyo"], blurb: "A famed trekking viewpoint above the turquoise Gokyo lakes, gazing across four eight-thousanders." },
];
