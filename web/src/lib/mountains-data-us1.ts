// North America depth extension — iteration 17 (USA, part 1): the western giants — famous
// Colorado 14ers, the High Sierra of California, the big Alaskan peaks and more Cascade
// volcanoes. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped against earlier datasets). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
// No nationalPeak (US has Denali).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_US1: Mountain[] = [
  // ---- Colorado 14ers ----
  { name: "Mount Massive", slug: "mount-massive", lat: 39.1875, lon: -106.4756, summitM: 4396, prominenceM: 550, valleyM: 3000, range: "Sawatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Harvard", slug: "mount-harvard", lat: 38.9244, lon: -106.3208, summitM: 4395, prominenceM: 671, valleyM: 3000, range: "Sawatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The third-highest peak in Colorado, a giant of the Collegiate Peaks in the Sawatch Range." },
  { name: "Blanca Peak", slug: "blanca-peak", lat: 37.5775, lon: -105.4850, summitM: 4372, prominenceM: 1636, valleyM: 2300, range: "Sangre de Cristo Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest peak of the Sangre de Cristo, a sacred eastern boundary mountain of the Navajo world." },
  { name: "La Plata Peak", slug: "la-plata-peak", lat: 39.0294, lon: -106.4730, summitM: 4372, prominenceM: 561, valleyM: 3000, range: "Sawatch Range", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Uncompahgre Peak", slug: "uncompahgre-peak", lat: 38.0717, lon: -107.4620, summitM: 4365, prominenceM: 933, valleyM: 3000, range: "San Juan Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest peak of the San Juan Mountains, a flat-topped fourteener towering over Lake City." },
  { name: "Grays Peak", slug: "grays-peak", lat: 39.6339, lon: -105.8170, summitM: 4352, prominenceM: 811, valleyM: 3400, range: "Front Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest point on the Continental Divide in North America, a Colorado fourteener near Georgetown." },
  { name: "Maroon Peak", slug: "maroon-peak", lat: 39.0708, lon: -106.9890, summitM: 4318, prominenceM: 700, valleyM: 2900, range: "Elk Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 2, aliases: ["maroon-bells"], blurb: "One of the Maroon Bells, said to be the most photographed mountains in North America." },
  { name: "Capitol Peak", slug: "capitol-peak", lat: 39.1503, lon: -107.0830, summitM: 4309, prominenceM: 550, valleyM: 2900, range: "Elk Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Sneffels", slug: "mount-sneffels", lat: 38.0038, lon: -107.7920, summitM: 4315, prominenceM: 940, valleyM: 2600, range: "San Juan Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The Queen of the San Juans, a striking Colorado fourteener above Ouray and Telluride." },
  { name: "Crestone Needle", slug: "crestone-needle", lat: 37.9644, lon: -105.5770, summitM: 4327, prominenceM: 200, valleyM: 2500, range: "Sangre de Cristo Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1 },

  // ---- High Sierra (California) ----
  { name: "Mount Williamson", slug: "mount-williamson", lat: 36.6558, lon: -118.3100, summitM: 4383, prominenceM: 517, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "North Palisade", slug: "north-palisade", lat: 37.0942, lon: -118.5150, summitM: 4341, prominenceM: 727, valleyM: 1600, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The highest of the Palisades, a jagged crest cradling some of the last glaciers of the Sierra Nevada." },
  { name: "Mount Sill", slug: "mount-sill", lat: 37.0994, lon: -118.5030, summitM: 4317, prominenceM: 110, valleyM: 1600, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Russell", slug: "mount-russell", lat: 36.5892, lon: -118.2900, summitM: 4293, prominenceM: 300, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Langley", slug: "mount-langley", lat: 36.5236, lon: -118.2400, summitM: 4275, prominenceM: 335, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1 },
  { name: "Mount Lyell", slug: "mount-lyell-california", lat: 37.7392, lon: -119.2710, summitM: 3997, prominenceM: 500, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["mount-lyell-yosemite"] },
  { name: "Mount Dana", slug: "mount-dana", lat: 37.8997, lon: -119.2210, summitM: 3979, prominenceM: 800, valleyM: 2000, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The second-highest peak of Yosemite, standing on the park's eastern rim above the Tioga Pass." },

  // ---- Alaska ----
  { name: "Mount Foraker", slug: "mount-foraker", lat: 62.9603, lon: -151.4000, summitM: 5304, prominenceM: 2185, valleyM: 500, range: "Alaska Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "The icy neighbour of Denali, second-highest in the Alaska Range and known to locals as Sultana." },
  { name: "Mount Bona", slug: "mount-bona", lat: 61.3856, lon: -141.7500, summitM: 5044, prominenceM: 2153, valleyM: 800, range: "Saint Elias Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "One of the highest volcanoes in the United States, an ice-buried giant of Alaska's Saint Elias Mountains." },
  { name: "Mount Blackburn", slug: "mount-blackburn", lat: 61.7300, lon: -143.4030, summitM: 4996, prominenceM: 3400, valleyM: 500, range: "Wrangell Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The icy high point of Alaska's Wrangell Mountains, a vast eroded volcano cloaked in glaciers." },
  { name: "Mount Sanford", slug: "mount-sanford", lat: 62.2131, lon: -144.1300, summitM: 4949, prominenceM: 2431, valleyM: 600, range: "Wrangell Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "A giant Alaskan volcano of the Wrangells, its south face one of the steepest big walls in North America." },

  // ---- Cascade volcanoes ----
  { name: "Mount Adams", slug: "mount-adams-washington", lat: 46.2024, lon: -121.4910, summitM: 3743, prominenceM: 2650, valleyM: 600, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, aliases: ["mount-adams"], blurb: "The broad-shouldered second-highest volcano in Washington, a hulking presence south of Mount Rainier." },
  { name: "South Sister", slug: "south-sister", lat: 44.1035, lon: -121.7690, summitM: 3159, prominenceM: 1750, valleyM: 1600, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["the-three-sisters"], blurb: "The tallest of Oregon's Three Sisters, a young volcano crowned by a small summit crater lake." },
  { name: "Mount Jefferson", slug: "mount-jefferson-oregon", lat: 44.6742, lon: -121.8000, summitM: 3199, prominenceM: 1789, valleyM: 900, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "Oregon's second-highest peak, a steep and glaciated volcano deep in the Cascade wilderness." },
];
