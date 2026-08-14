// Curated dataset extension (iter 7) — additional named peaks for under-covered countries
// (Germany, Tunisia, Netherlands, Australia, Canada, New Zealand), web-researched and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped against
// mountains-data.ts + mountains-data-extra.ts). No blurb by design — blurbs would require the full
// 33-language translation the coverage gate enforces; native NAME localization is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EXTRA2: Mountain[] = [
  { name: "Großer Arber", slug: "grosser-arber", lat: 49.11222, lon: 13.13444, summitM: 1456, prominenceM: 1031, valleyM: 690, range: "Bavarian Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Alpspitze", slug: "alpspitze", lat: 47.42944, lon: 11.0475, summitM: 2628, valleyM: 708, range: "Wetterstein", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Wendelstein", slug: "wendelstein", lat: 47.70278, lon: 12.01222, summitM: 1838, prominenceM: 740, valleyM: 510, range: "Mangfall Mountains", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Belchen", slug: "belchen", lat: 47.8225, lon: 7.83361, summitM: 1414, prominenceM: 379, valleyM: 500, range: "Black Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Wurmberg", slug: "wurmberg", lat: 51.75667, lon: 10.61889, summitM: 971, prominenceM: 182, valleyM: 565, range: "Harz", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Fichtelberg", slug: "fichtelberg", lat: 50.42861, lon: 12.95472, summitM: 1215, prominenceM: 135, valleyM: 915, range: "Ore Mountains", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Jenner", slug: "jenner", lat: 47.57611, lon: 13.02444, summitM: 1874, valleyM: 610, range: "Berchtesgaden Alps", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2 },
  { name: "Schneeberg", slug: "schneeberg-fichtelgebirge", lat: 50.0339, lon: 11.8483, summitM: 1051, valleyM: 680, range: "Fichtel Mountains", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1 },
  { name: "Jebel ech Chambi", slug: "jebel-ech-chambi", lat: 35.2067, lon: 8.6831, summitM: 1544, valleyM: 750, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 2, nationalPeak: true, blurb: "Tunisia's highest summit, a pine-clad ridge rising above the steppes near Kasserine." },
  { name: "Jebel Zaghouan", slug: "jebel-zaghouan", lat: 36.35, lon: 10.117, summitM: 1295, valleyM: 350, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 2 },
  { name: "Jebel Serj", slug: "jebel-serj", lat: 35.9367, lon: 9.5497, summitM: 1357, valleyM: 550, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 1 },
  { name: "Jebel es Semmama", slug: "jebel-es-semmama", lat: 35.38, lon: 8.93, summitM: 1314, valleyM: 750, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 1 },
  { name: "Jebel Orbata", slug: "jebel-orbata", lat: 34.4, lon: 9.1, summitM: 1165, valleyM: 400, range: "Saharan Atlas", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 1 },
  { name: "Djebel Ressas", slug: "djebel-ressas", lat: 36.6, lon: 10.333, summitM: 795, valleyM: 150, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 1 },
  { name: "Jebel Boukornine", slug: "jebel-boukornine", lat: 36.703, lon: 10.333, summitM: 576, valleyM: 50, range: "Tunisian Dorsale", country: "Tunisia", countryCode: "TN", continent: "Africa", tier: 1 },
  { name: "Mount Scenery", slug: "mount-scenery", lat: 17.635, lon: -63.23917, summitM: 887, valleyM: 0, range: "Saba", country: "Netherlands", countryCode: "NL", continent: "North America", tier: 2 },
  { name: "Sint-Pietersberg", slug: "sint-pietersberg", lat: 50.81444, lon: 5.685, summitM: 171, valleyM: 45, range: "South Limburg hills", country: "Netherlands", countryCode: "NL", continent: "Europe", tier: 1 },
  { name: "Tankenberg", slug: "tankenberg", lat: 52.3233, lon: 6.9556, summitM: 85, valleyM: 30, range: "Twente hills", country: "Netherlands", countryCode: "NL", continent: "Europe", tier: 1 },
  { name: "Amerongse Berg", slug: "amerongse-berg", lat: 52.008, lon: 5.483, summitM: 69, valleyM: 5, range: "Utrecht Hill Ridge", country: "Netherlands", countryCode: "NL", continent: "Europe", tier: 1 },
  { name: "Holterberg", slug: "holterberg", lat: 52.311, lon: 6.418, summitM: 60, valleyM: 10, range: "Sallandse Heuvelrug", country: "Netherlands", countryCode: "NL", continent: "Europe", tier: 1 },
  { name: "Lemelerberg", slug: "lemelerberg", lat: 52.467, lon: 6.4, summitM: 60, valleyM: 10, range: "Sallandse Heuvelrug", country: "Netherlands", countryCode: "NL", continent: "Europe", tier: 1 },
  { name: "kunanyi / Mount Wellington", slug: "kunanyi-mount-wellington", lat: -42.896, lon: 147.2373, summitM: 1271, prominenceM: 693, valleyM: 15, range: "Wellington Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2 },
  { name: "Cradle Mountain", slug: "cradle-mountain", lat: -41.6872, lon: 145.9508, summitM: 1545, prominenceM: 355, valleyM: 930, range: "Cradle Mountain-Lake St Clair", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2 },
  { name: "Mount Feathertop", slug: "mount-feathertop", lat: -36.8942, lon: 147.1383, summitM: 1922, prominenceM: 562, valleyM: 500, range: "Victorian Alps", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1 },
  { name: "Bluff Knoll", slug: "bluff-knoll", lat: -34.3756, lon: 118.2561, summitM: 1099, prominenceM: 650, valleyM: 300, range: "Stirling Range", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1 },
  { name: "Mount Townsend", slug: "mount-townsend", lat: -36.4225, lon: 148.2589, summitM: 2209, prominenceM: 189, valleyM: 1760, range: "Snowy Mountains", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1 },
  { name: "Mount William", slug: "mount-william-grampians", lat: -37.2928, lon: 142.6008, summitM: 1167, valleyM: 230, range: "Grampians", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1 },
  { name: "Mount Saint Elias", slug: "mount-saint-elias", lat: 60.29222, lon: -140.93139, summitM: 5489, prominenceM: 3430, valleyM: 60, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", alsoCountryCodes: ["US"], continent: "North America", tier: 2, blurb: "The second-highest peak in both the United States and Canada, lifting almost straight from the Gulf of Alaska." },
  { name: "Mount Fairweather", slug: "mount-fairweather", lat: 58.90639, lon: -137.52667, summitM: 4671, prominenceM: 3951, valleyM: 60, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", alsoCountryCodes: ["US"], continent: "North America", tier: 1 },
  { name: "Mount Temple", slug: "mount-temple", lat: 51.35056, lon: -116.20667, summitM: 3544, prominenceM: 1544, valleyM: 1885, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 2 },
  { name: "Mount Edith Cavell", slug: "mount-edith-cavell", lat: 52.66833, lon: -118.05667, summitM: 3363, prominenceM: 2007, valleyM: 1200, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 2, blurb: "An emblem of Jasper in the Canadian Rockies, draped by the wing-shaped Angel Glacier." },
  { name: "Mount Rundle", slug: "mount-rundle", lat: 51.12417, lon: -115.47028, summitM: 2948, prominenceM: 1304, valleyM: 1400, range: "Canadian Rockies", country: "Canada", countryCode: "CA", continent: "North America", tier: 2 },
  { name: "Mount Thor", slug: "mount-thor", lat: 66.53333, lon: -65.31667, summitM: 1675, prominenceM: 708, valleyM: 100, range: "Baffin Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 2 },
  { name: "Mount Sir Donald", slug: "mount-sir-donald", lat: 51.263111, lon: -117.431389, summitM: 3284, prominenceM: 874, valleyM: 1330, range: "Selkirk Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 1 },
  { name: "Mitre Peak", slug: "mitre-peak", lat: -44.6325, lon: 167.85611, summitM: 1683, prominenceM: 95, valleyM: 0, range: "Fiordland", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2 },
  { name: "Mount Sefton", slug: "mount-sefton", lat: -43.68222, lon: 170.04222, summitM: 3151, prominenceM: 1063, valleyM: 900, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2 },
  { name: "Mount Earnslaw / Pikirakatahi", slug: "mount-earnslaw", lat: -44.617, lon: 168.383, summitM: 2819, prominenceM: 1359, valleyM: 450, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2 },
  { name: "The Remarkables (Double Cone)", slug: "the-remarkables-double-cone", lat: -45.072, lon: 168.808, summitM: 2319, valleyM: 310, range: "Remarkables", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2 },
  { name: "Mount Tutoko", slug: "mount-tutoko", lat: -44.5925, lon: 168.0125, summitM: 2723, prominenceM: 2191, valleyM: 150, range: "Darran Mountains", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1 },
  { name: "Mount Hikurangi", slug: "mount-hikurangi", lat: -37.91708, lon: 178.06006, summitM: 1752, prominenceM: 1183, valleyM: 350, range: "Raukumara Range", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 1 },
];
