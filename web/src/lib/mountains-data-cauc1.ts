// World-ranges depth — iteration 21: the Russian Caucasus — the great Bezengi Wall of
// Kabardino-Balkaria (Dzhangi-Tau, Katyn-Tau, Shota Rustaveli, Gistola) beside the
// already-cored Elbrus, Dykh-Tau and Koshtantau, plus the peaks of North Ossetia
// (Jimara, Wilpata, Adai-Khokh, Tepli). Web-knowledge curated and validated (real
// names, plausible summit coordinates/elevations, unique slugs, deduped). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CAUC1: Mountain[] = [
  // ---- The Bezengi Wall ----
  { name: "Pik Pushkin", slug: "pik-pushkin", lat: 43.0900, lon: 43.1400, summitM: 5100, prominenceM: 110, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, aliases: ["pushkin-peak"] },
  { name: "Mizhirgi", slug: "mizhirgi", lat: 43.0600, lon: 43.1700, summitM: 5025, prominenceM: 300, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1 },
  { name: "Dzhangi-Tau", slug: "dzhangi-tau", lat: 43.0300, lon: 43.0800, summitM: 5085, prominenceM: 300, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Katyn-Tau", slug: "katyn-tau", lat: 43.0400, lon: 43.0900, summitM: 4970, prominenceM: 300, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Gistola", slug: "gistola", lat: 43.0200, lon: 43.0500, summitM: 4860, prominenceM: 400, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Shota Rustaveli Peak", slug: "shota-rustaveli-peak", lat: 42.9800, lon: 43.1500, summitM: 4860, prominenceM: 300, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Ailama", slug: "ailama", lat: 43.0000, lon: 43.2500, summitM: 4547, prominenceM: 500, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Tikhtengen", slug: "tikhtengen", lat: 43.0800, lon: 43.0000, summitM: 4611, prominenceM: 700, valleyM: 2000, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1, blurb: "A glaciated peak on the crest of the Bezengi Caucasus between Georgia and Russia." },

  // ---- North Ossetia & Digoria ----
  { name: "Jimara", slug: "jimara", lat: 42.7500, lon: 44.3500, summitM: 4780, prominenceM: 1000, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1, blurb: "A glaciated peak of the central Caucasus on the Russia-Georgia border above the Darial Gorge." },
  { name: "Wilpata", slug: "wilpata", lat: 42.7500, lon: 43.9000, summitM: 4646, prominenceM: 900, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, aliases: ["uilpata"], blurb: "A high glaciated peak of the central Caucasus in the mountains of North Ossetia." },
  { name: "Adai-Khokh", slug: "adai-khokh", lat: 42.8000, lon: 43.8000, summitM: 4408, prominenceM: 700, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, blurb: "A glaciated peak of the central Caucasus above the Ardon valley, in the Ossetian mountains." },
  { name: "Tepli", slug: "tepli", lat: 42.7800, lon: 44.1000, summitM: 4431, prominenceM: 800, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, blurb: "A glaciated peak of the central Caucasus rising in the mountains of North Ossetia." },
  { name: "Chanchakhi", slug: "chanchakhi", lat: 42.7900, lon: 43.7000, summitM: 4461, prominenceM: 600, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1 },
  { name: "Songuti-Khokh", slug: "songuti-khokh", lat: 42.7700, lon: 43.8500, summitM: 4405, prominenceM: 500, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1 },
  { name: "Laboda", slug: "laboda", lat: 42.8700, lon: 43.5000, summitM: 4313, prominenceM: 900, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", alsoCountryCodes: ["GE"], continent: "Europe", tier: 1, blurb: "A glaciated summit of the Digoria Caucasus on the northern edge of North Ossetia." },
  { name: "Suganbashi", slug: "suganbashi", lat: 42.9000, lon: 43.6000, summitM: 4489, prominenceM: 700, valleyM: 1800, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 1, blurb: "The high point of the Sugan massif in the Digoria Caucasus of North Ossetia." },
];
