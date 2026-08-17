// European depth extension — iteration 13: deepening Norway. Jotunheimen and Hurrungane
// peaks, the Sunnmøre/Romsdal alps, Rondane, Hardangervidda and the iconic Stetind
// (Norway's national mountain in Nordland), plus Beerenberg — the world's northernmost
// active volcano on Jan Mayen (territory SJ). Web-knowledge curated and validated (real
// names, plausible summit coordinates/elevations, unique slugs, deduped against earlier
// datasets). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts. No nationalPeak (NO has Galdhøpiggen, SJ has Newtontoppen).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU13: Mountain[] = [
  // ---- Jotunheimen & Hurrungane ----
  { name: "Store Smørstabbtind", slug: "store-smorstabbtind", lat: 61.5520, lon: 8.1070, summitM: 2208, prominenceM: 400, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["smorstabbtind"], blurb: "The highest of the Smørstabb group, a glaciated massif at the heart of Jotunheimen." },
  { name: "Fannaråken", slug: "fannaraken", lat: 61.5183, lon: 7.8950, summitM: 2068, prominenceM: 350, valleyM: 1000, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["fannaraaken"], blurb: "A peak of western Jotunheimen crowned by Norway's highest mountain lodge, with a sweeping view of the Hurrungane." },
  { name: "Kyrkja", slug: "kyrkja", lat: 61.5490, lon: 8.3020, summitM: 2032, prominenceM: 300, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "Known as the Church, a distinctive pointed summit rising over central Jotunheimen." },
  { name: "Surtningssue", slug: "surtningssue", lat: 61.5290, lon: 8.4370, summitM: 2368, prominenceM: 480, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "One of the highest peaks of Jotunheimen, a broad summit above the green waters of Lake Gjende." },
  { name: "Store Knutsholstinden", slug: "store-knutsholstinden", lat: 61.5080, lon: 8.4300, summitM: 2341, prominenceM: 480, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["knutsholstinden"], blurb: "A high pyramid of central Jotunheimen, one of the many two-thousanders crowding Norway's highest range." },
  { name: "Uranostinden", slug: "uranostinden", lat: 61.4370, lon: 7.9780, summitM: 2157, prominenceM: 350, valleyM: 1050, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "A pyramidal peak of western Jotunheimen, rising over the wild Koldedalen valley." },
  { name: "Store Austabotntind", slug: "store-austabotntind", lat: 61.4560, lon: 7.8360, summitM: 2204, prominenceM: 300, valleyM: 900, range: "Hurrungane", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["austabotntind"], blurb: "A sharp spire of the Hurrungane in Jotunheimen, one of the more serious climbs of the range." },
  { name: "Dyrhaugstind", slug: "dyrhaugstind", lat: 61.4810, lon: 7.8550, summitM: 2147, prominenceM: 200, valleyM: 900, range: "Hurrungane", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "A fine ridge peak of the Hurrungane, a favourite scramble above the Turtagrø valley." },

  // ---- Sunnmøre & Romsdal alps ----
  { name: "Skåla", slug: "skala-loen", lat: 61.8933, lon: 6.9050, summitM: 1848, prominenceM: 1400, valleyM: 5, range: "Sunnmøre Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["skala"], blurb: "A peak above the Nordfjord crowned by a round stone tower, a beloved climb rising from sea level at Loen." },
  { name: "Slogen", slug: "slogen", lat: 62.1760, lon: 6.9200, summitM: 1564, prominenceM: 700, valleyM: 5, range: "Sunnmøre Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "A dramatic pyramid soaring straight from the Hjørundfjord, long counted among the finest peaks of Sunnmøre." },
  { name: "Kolåstinden", slug: "kolastinden", lat: 62.2150, lon: 6.7300, summitM: 1432, prominenceM: 800, valleyM: 5, range: "Sunnmøre Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["kolaastinden"], blurb: "A pointed peak of the Sunnmøre Alps rising over the deep Hjørundfjord." },
  { name: "Romsdalshorn", slug: "romsdalshorn", lat: 62.5200, lon: 7.8080, summitM: 1550, prominenceM: 500, valleyM: 60, range: "Romsdal Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "An iconic rock horn of the Romsdal above Åndalsnes, a classic climb across from the great Troll Wall." },
  { name: "Store Vengetind", slug: "store-vengetind", lat: 62.4800, lon: 7.7700, summitM: 1852, prominenceM: 900, valleyM: 60, range: "Romsdal Alps", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["vengetind"], blurb: "A striking summit of the Romsdal Alps, a rock peak above the fjords near Åndalsnes." },

  // ---- Rondane, Hardangervidda, Trollheimen, Nordland ----
  { name: "Rondeslottet", slug: "rondeslottet", lat: 61.9050, lon: 9.7970, summitM: 2178, prominenceM: 900, valleyM: 900, range: "Rondane", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "The highest summit of the Rondane, the gentle reindeer highlands of Norway's first national park." },
  { name: "Storronden", slug: "storronden", lat: 61.8840, lon: 9.7670, summitM: 2138, prominenceM: 300, valleyM: 900, range: "Rondane", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "The second-highest peak of the Rondane, a broad dome in Norway's oldest national park." },
  { name: "Hårteigen", slug: "harteigen", lat: 60.1850, lon: 7.0330, summitM: 1690, prominenceM: 400, valleyM: 1100, range: "Hardangervidda", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["haarteigen"], blurb: "The landmark tower of the Hardangervidda, a flat-topped peak visible far across Europe's largest mountain plateau." },
  { name: "Snota", slug: "snota-trollheimen", lat: 62.7500, lon: 9.2670, summitM: 1668, prominenceM: 900, valleyM: 100, range: "Trollheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["snota"], blurb: "One of the most beautiful peaks of the Trollheimen, a sharp cone mirrored in mountain lakes." },
  { name: "Trollhetta", slug: "trollhetta", lat: 62.7200, lon: 9.1500, summitM: 1616, prominenceM: 500, valleyM: 100, range: "Trollheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, blurb: "A jagged, many-summited peak at the heart of the Trollheimen." },
  { name: "Stetind", slug: "stetind", lat: 68.1656, lon: 16.5828, summitM: 1392, prominenceM: 1268, valleyM: 0, range: "Tysfjord", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, blurb: "Voted Norway's national mountain, a sheer granite obelisk rising straight from the fjord." },
  { name: "Møysalen", slug: "moysalen", lat: 68.5500, lon: 15.4170, summitM: 1262, prominenceM: 1262, valleyM: 0, range: "Vesterålen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 1, aliases: ["moeysalen"], blurb: "The highest peak of the Vesterålen islands, rising sheer from the fjords within its own national park." },

  // ---- Jan Mayen (territory SJ) ----
  { name: "Beerenberg", slug: "beerenberg", lat: 71.0830, lon: -8.1670, summitM: 2277, prominenceM: 2277, valleyM: 0, range: "Jan Mayen", country: "Jan Mayen", countryCode: "SJ", continent: "Europe", tier: 2, blurb: "The world's northernmost active volcano, a glacier-draped cone on the lonely Arctic island of Jan Mayen." },
];
