// World-ranges depth — iteration 30: the depth of New Zealand's Southern Alps and the
// wider Pacific — the high peaks flanking the already-cored Aoraki/Mount Cook (Dampier,
// Malte Brun, Elie de Beaumont, Hicks, Lendenfeld, Haast, Silberhorn, La Perouse), the
// famous viewpoints (Ollivier, the Minarets), the Fiordland fjord spire Mitre Peak, and
// Pacific island peaks (Mount Gower on Lord Howe, Mont Humboldt in New Caledonia, the
// Yasur volcano of Vanuatu). Mount Tasman, Aspiring, Sefton, Earnslaw, Ngauruhoe,
// Tongariro and the Pacific national highpoints are already in the dataset. Web-knowledge
// curated and validated (real names, plausible summit coordinates/elevations, unique
// slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_OCEAN1: Mountain[] = [
  // ---- New Zealand: the Aoraki massif ----
  { name: "Mount Dampier", slug: "mount-dampier", lat: -43.5800, lon: 170.1400, summitM: 3440, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A steep neighbour of Aoraki on the main divide, Mount Dampier is New Zealand's third-highest mountain." },
  { name: "Mount Hicks", slug: "mount-hicks", lat: -43.5700, lon: 170.1400, summitM: 3198, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, aliases: ["saint-davids-dome"], blurb: "Near Aoraki on the Main Divide, Mount Hicks is renowned for the challenge of its steep south face." },
  { name: "Mount Lendenfeld", slug: "mount-lendenfeld", lat: -43.5300, lon: 170.1400, summitM: 3194, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "In the icy company of Mount Tasman, Mount Lendenfeld stands on New Zealand's main divide." },
  { name: "Mount Haast", slug: "mount-haast", lat: -43.5400, lon: 170.1600, summitM: 3114, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "On the main divide near Mount Tasman, Mount Haast recalls the pioneering geologist Julius von Haast." },
  { name: "Mount Haidinger", slug: "mount-haidinger", lat: -43.5500, lon: 170.1700, summitM: 3070, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "Above the Fox glacier near Mount Tasman, Mount Haidinger rises on New Zealand's main divide." },
  { name: "Douglas Peak", slug: "douglas-peak", lat: -43.5600, lon: 170.1300, summitM: 3085, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "Above the icefalls of the Fox and Franz Josef, Douglas Peak sits on New Zealand's main divide." },
  { name: "Mount Silberhorn", slug: "mount-silberhorn", lat: -43.5600, lon: 170.1400, summitM: 3300, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A gleaming ice peak on the main divide beside Aoraki, above the Franz Josef glacier." },
  { name: "Torres Peak", slug: "torres-peak", lat: -43.5500, lon: 170.1200, summitM: 2999, prominenceM: 300, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "Deep in the ice of the Southern Alps, Torres Peak sits on the main divide beside Aoraki." },
  { name: "Mount Walter", slug: "mount-walter", lat: -43.5900, lon: 170.1500, summitM: 2905, prominenceM: 200, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A slender summit on the crest between Aoraki and Mount Tasman, ringed by glaciers." },

  // ---- New Zealand: Malte Brun & Elie de Beaumont ranges ----
  { name: "Malte Brun", slug: "malte-brun", lat: -43.6200, lon: 170.2700, summitM: 3199, prominenceM: 700, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "Malte Brun, a classic climb above the Tasman Glacier, is the highest peak of its range east of New Zealand's main divide." },
  { name: "Mount Elie de Beaumont", slug: "mount-elie-de-beaumont", lat: -43.5100, lon: 170.3200, summitM: 3109, prominenceM: 700, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A broad glaciated peak at the head of the Tasman and Franz Josef glaciers in the Southern Alps." },
  { name: "The Minarets", slug: "the-minarets", lat: -43.5000, lon: 170.3300, summitM: 3040, prominenceM: 400, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A pair of icy summits near Mount Elie de Beaumont on the crest of the Southern Alps." },
  { name: "Mount La Perouse", slug: "mount-la-perouse", lat: -43.6200, lon: 170.0700, summitM: 3078, prominenceM: 500, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "Above the Hooker valley, Mount La Perouse stands close to Aoraki in the Southern Alps." },

  // ---- New Zealand: viewpoints & Fiordland ----
  { name: "Mount Ollivier", slug: "mount-ollivier", lat: -43.7300, lon: 170.0900, summitM: 1933, prominenceM: 200, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, blurb: "A modest peak above the Mueller Hut, remembered as the first summit ever climbed by Edmund Hillary." },
  { name: "Mitre Peak", slug: "mitre-peak-fiordland", lat: -44.6200, lon: 167.8300, summitM: 1683, prominenceM: 1000, valleyM: 0, range: "Fiordland", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1, aliases: ["rahotu"], blurb: "The sheer spire rising straight from Milford Sound, one of New Zealand's most photographed peaks." },

  // ---- The wider Pacific ----
  { name: "Mount Gower", slug: "mount-gower", lat: -31.5800, lon: 159.0800, summitM: 875, prominenceM: 875, valleyM: 5, range: "Lord Howe Island", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A sea cliff climbing sheer from the Pacific to a cloud-forest summit, Mount Gower is the high point of Lord Howe Island." },
  { name: "Mont Humboldt", slug: "mont-humboldt", lat: -21.8900, lon: 166.0500, summitM: 1618, prominenceM: 1200, valleyM: 100, range: "New Caledonia", country: "New Caledonia", countryCode: "NC", continent: "Oceania", tier: 1, blurb: "On New Caledonia, Mont Humboldt ranks second only to Mont Panié, its slopes rich in the island's unique flora." },
  { name: "Mount Yasur", slug: "mount-yasur", lat: -19.5300, lon: 169.4470, summitM: 361, prominenceM: 300, valleyM: 5, range: "Tanna", country: "Vanuatu", countryCode: "VU", continent: "Oceania", tier: 1, blurb: "Glowing through the night above the island of Tanna, Mount Yasur is one of the world's most accessible active volcanoes." },
];
