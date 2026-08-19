// European depth extension — iteration 7: the roof of Europe & iconic Alpine 4000ers.
// The Caucasus giants on the Russian (European) side — Europe's 2nd and 3rd highest
// summits — plus celebrated Monte Rosa / Mont Blanc / Ortler four-thousanders and a few
// famous Austrian/German/Italian peaks. Web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped against earlier
// datasets). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts. No nationalPeak (each country already has its high point).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU7: Mountain[] = [
  // ---- Russia (Caucasus, European side) ----
  { name: "Dykh-Tau", slug: "dykh-tau", lat: 43.0525, lon: 43.1283, summitM: 5205, prominenceM: 2002, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 2, aliases: ["dykhtau"], blurb: "The second-highest peak of the Caucasus and of Russia, a steep black wall of rock and ice." },
  { name: "Koshtantau", slug: "koshtantau", lat: 43.0561, lon: 43.2172, summitM: 5152, prominenceM: 822, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, blurb: "A formidable glaciated giant of the Bezengi Caucasus, notorious for an early mountaineering tragedy." },

  // ---- Switzerland / Italy (Monte Rosa & Pennine 4000ers) ----
  { name: "Signalkuppe", slug: "signalkuppe", lat: 45.9269, lon: 7.8767, summitM: 4554, prominenceM: 213, valleyM: 1600, range: "Monte Rosa", country: "Italy", countryCode: "IT", alsoCountryCodes: ["CH"], continent: "Europe", tier: 2, aliases: ["punta-gnifetti"], blurb: "A high summit of Monte Rosa crowned by the Margherita Hut, the loftiest building in Europe." },
  { name: "Lyskamm", slug: "lyskamm", lat: 45.9219, lon: 7.8347, summitM: 4527, prominenceM: 375, valleyM: 1600, range: "Monte Rosa", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, blurb: "A long corniced ridge of the Monte Rosa, feared by climbers as the man-eater for its treacherous crest." },
  { name: "Dent Blanche", slug: "dent-blanche", lat: 46.0344, lon: 7.6117, summitM: 4357, prominenceM: 915, valleyM: 1600, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A great white pyramid of the Valais, counted among the toughest of the big four-thousanders around Zermatt." },
  { name: "Zinalrothorn", slug: "zinalrothorn", lat: 46.0525, lon: 7.6889, summitM: 4221, prominenceM: 490, valleyM: 1600, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A spire of rock and ice above Zinal, the Zinalrothorn is one of the great four-thousanders of the Zermatt skyline." },
  { name: "Weissmies", slug: "weissmies", lat: 46.1275, lon: 8.0103, summitM: 4017, prominenceM: 1183, valleyM: 1400, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A glaciated four-thousander above the Saas valley, long a favourite for climbers tackling their first 4000-metre peak." },

  // ---- France (Mont Blanc Massif) ----
  { name: "Mont Blanc du Tacul", slug: "mont-blanc-du-tacul", lat: 45.8564, lon: 6.8878, summitM: 4248, prominenceM: 118, valleyM: 1035, range: "Mont Blanc Massif", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "A granite-and-ice satellite of Mont Blanc, the first great step on the classic route from the Aiguille du Midi." },
  { name: "Aiguille du Dru", slug: "aiguille-du-dru", lat: 45.9319, lon: 6.9497, summitM: 3754, prominenceM: 250, valleyM: 1035, range: "Mont Blanc Massif", country: "France", countryCode: "FR", continent: "Europe", tier: 1, aliases: ["les-drus"], blurb: "A dramatic granite needle above Chamonix, its sheer faces a proving ground of hard alpine rock." },

  // ---- Italy (Ortler & Dolomites) ----
  { name: "Gran Zebrù", slug: "gran-zebru", lat: 46.4808, lon: 10.5411, summitM: 3851, prominenceM: 700, valleyM: 1900, range: "Ortler Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["konigspitze"], blurb: "Known as the Konigspitze, an elegant ice pyramid of the Ortler Alps within the Stelvio National Park." },
  { name: "Sass Pordoi", slug: "sass-pordoi", lat: 46.4967, lon: 11.8161, summitM: 2950, valleyM: 2200, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The terrace of the Dolomites, a plateau of the Sella group reached by cable car from the Pordoi pass." },

  // ---- Austria (Stubai Alps) ----
  { name: "Zuckerhütl", slug: "zuckerhutl", lat: 46.9744, lon: 11.1481, summitM: 3507, prominenceM: 1258, valleyM: 1000, range: "Stubai Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["zuckerhuetl"], blurb: "A snow-capped cone above the glaciers of the Stubai, Zuckerhütl is the highest peak of the Stubai Alps." },

  // ---- Germany (Allgäu Alps) ----
  { name: "Hochvogel", slug: "hochvogel", lat: 47.3833, lon: 10.4394, summitM: 2592, prominenceM: 1230, valleyM: 850, range: "Allgäu Alps", country: "Germany", countryCode: "DE", alsoCountryCodes: ["AT"], continent: "Europe", tier: 1, blurb: "A sharp peak on the German-Austrian border, watched closely for a widening summit crack that will one day collapse." },
];
