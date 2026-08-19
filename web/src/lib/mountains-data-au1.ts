// Oceania depth extension — iteration 16 (Australia). The Snowy Mountains (NSW), the
// Victorian Alps, the Tasmanian wilderness peaks, Queensland summits, the Flinders and
// Stirling ranges and the world-famous Red Centre monoliths Uluru and Kata Tjuta.
// Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped against earlier datasets). No blurb by design; native
// NAME localization for the nine non-Latin scripts is in mountains-l10n.ts. No
// nationalPeak (AU has Mount Kosciuszko).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AU1: Mountain[] = [
  // ---- Snowy Mountains (NSW) ----
  { name: "Mount Twynam", slug: "mount-twynam", lat: -36.4083, lon: 148.2670, summitM: 2196, prominenceM: 120, valleyM: 1500, range: "Snowy Mountains", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "Above the glacial lakes of the Snowy Mountains, Mount Twynam stands third-highest on the Australian mainland." },
  { name: "Rams Head", slug: "rams-head", lat: -36.4667, lon: 148.2833, summitM: 2190, prominenceM: 120, valleyM: 1500, range: "Snowy Mountains", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "Rams Head is a boulder-strewn summit of the Snowy Mountains and one of the highest points in Australia." },
  { name: "Carruthers Peak", slug: "carruthers-peak", lat: -36.4167, lon: 148.3000, summitM: 2145, prominenceM: 100, valleyM: 1500, range: "Snowy Mountains", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "Above the glacial cirque of Blue Lake, Carruthers Peak tops the Main Range of the Snowy Mountains." },

  // ---- Victorian Alps ----
  { name: "Mount Hotham", slug: "mount-hotham", lat: -36.9761, lon: 147.1360, summitM: 1861, prominenceM: 300, valleyM: 700, range: "Victorian Alps", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "In the Victorian Alps, Mount Hotham ranks among Australia's best-known alpine ski resorts." },
  { name: "Mount Buller", slug: "mount-buller", lat: -37.1467, lon: 146.4370, summitM: 1805, prominenceM: 500, valleyM: 300, range: "Victorian Alps", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A rounded peak of the Victorian Alps, Mount Buller is one of the state's busiest ski resorts." },
  { name: "Mount Buffalo", slug: "mount-buffalo", lat: -36.7333, lon: 146.8000, summitM: 1723, prominenceM: 600, valleyM: 300, range: "Victorian Alps", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, aliases: ["the-horn"], blurb: "A granite plateau of the Victorian Alps, famed for its tors, its gorge and its winter snowfields." },
  { name: "Mount Baw Baw", slug: "mount-baw-baw", lat: -37.8347, lon: 146.2710, summitM: 1567, prominenceM: 400, valleyM: 300, range: "Victorian Alps", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A gentle forested plateau of the Victorian Alps and a family snow resort." },

  // ---- Tasmania ----
  { name: "Frenchmans Cap", slug: "frenchmans-cap", lat: -42.2333, lon: 145.8330, summitM: 1446, prominenceM: 700, valleyM: 200, range: "Tasmanian Wilderness", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A white quartzite dome towering over the wild rivers of western Tasmania." },
  { name: "Mount Anne", slug: "mount-anne", lat: -42.9333, lon: 146.4170, summitM: 1423, prominenceM: 900, valleyM: 300, range: "Tasmanian Wilderness", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A dolerite summit in a rugged World Heritage wilderness, Mount Anne is the highest peak of southwest Tasmania." },
  { name: "Federation Peak", slug: "federation-peak", lat: -43.2667, lon: 146.4500, summitM: 1224, prominenceM: 500, valleyM: 200, range: "Arthur Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2, blurb: "A savage rock fang in Tasmania's wilderness, widely reckoned Australia's hardest mountain to climb." },
  { name: "Ben Lomond", slug: "ben-lomond-tasmania", lat: -41.5333, lon: 147.6500, summitM: 1572, prominenceM: 700, valleyM: 600, range: "Ben Lomond", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, aliases: ["legges-tor"], blurb: "An alpine plateau of northeast Tasmania and the island's main ski field." },

  // ---- Queensland ----
  { name: "Mount Bellenden Ker", slug: "mount-bellenden-ker", lat: -17.2603, lon: 145.8530, summitM: 1593, prominenceM: 400, valleyM: 100, range: "Bellenden Ker Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "Drenched in rainforest and reckoned Australia's wettest place, Mount Bellenden Ker is Queensland's second-highest peak." },
  { name: "Mount Barney", slug: "mount-barney", lat: -28.2833, lon: 152.7000, summitM: 1359, prominenceM: 900, valleyM: 300, range: "Scenic Rim", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A rugged twin-peaked mountain of the Scenic Rim, one of southeast Queensland's great wilderness climbs." },
  { name: "Mount Warning", slug: "mount-warning", lat: -28.3987, lon: 153.2680, summitM: 1159, prominenceM: 900, valleyM: 50, range: "Tweed Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, aliases: ["wollumbin"], blurb: "A sharp volcanic plug above the Tweed valley, the first place to catch the sunrise on the Australian mainland." },

  // ---- South & Western Australia ----
  { name: "St Mary Peak", slug: "st-mary-peak", lat: -31.4667, lon: 138.5830, summitM: 1171, prominenceM: 700, valleyM: 300, range: "Flinders Ranges", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, aliases: ["ngarri-mudlanha"], blurb: "Highest of the Flinders Ranges, St Mary Peak looks out over the great natural basin of Wilpena Pound." },
  { name: "Mount Augustus", slug: "mount-augustus", lat: -24.3333, lon: 116.8330, summitM: 1105, prominenceM: 860, valleyM: 450, range: "Gascoyne", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2, aliases: ["burringurrah"], blurb: "Claimed as the world's largest rock, this lonely outback monolith dwarfs even Uluru." },
  { name: "Toolbrunup", slug: "toolbrunup", lat: -34.3833, lon: 118.1500, summitM: 1052, prominenceM: 500, valleyM: 250, range: "Stirling Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "A steep quartzite peak of the Stirling Range, among the finest climbs in Western Australia." },

  // ---- Northern Territory (Red Centre) ----
  { name: "Mount Sonder", slug: "mount-sonder", lat: -23.6167, lon: 132.5500, summitM: 1380, prominenceM: 500, valleyM: 600, range: "West MacDonnell Ranges", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, aliases: ["rwetyepme"], blurb: "A long red-rock ridge of the West MacDonnell Ranges, the finish of the Larapinta Trail near Alice Springs." },
  { name: "Uluru", slug: "uluru", lat: -25.3444, lon: 131.0369, summitM: 863, prominenceM: 348, valleyM: 500, range: "Uluru-Kata Tjuta", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2, aliases: ["ayers-rock"], blurb: "The great red monolith at the heart of Australia, sacred to the Anangu and glowing at sunset." },
  { name: "Kata Tjuta", slug: "kata-tjuta", lat: -25.2989, lon: 130.7370, summitM: 1066, prominenceM: 550, valleyM: 500, range: "Uluru-Kata Tjuta", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2, aliases: ["mount-olga", "the-olgas"], blurb: "A cluster of great red domes sacred to the Anangu, rising from the desert beside Uluru." },
];
