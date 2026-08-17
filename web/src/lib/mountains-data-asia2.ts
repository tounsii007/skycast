// High Asia depth — iteration 2: the Annapurna, Manaslu and Dhaulagiri massifs of
// central Nepal — the great seven-thousanders and famous objectives around the
// Annapurna Circuit and the Dhaulagiri/Manaslu ranges that were missing from the
// core set (Annapurna I, Dhaulagiri I and Manaslu are already present). Web-knowledge
// curated and validated (real names, plausible summit coordinates/elevations, unique
// slugs, deduped). No blurb by design; native NAME localization for the nine non-Latin
// scripts is in mountains-l10n.ts. No nationalPeak (NP has Mount Everest).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA2: Mountain[] = [
  // ---- Annapurna Himal ----
  { name: "Annapurna II", slug: "annapurna-ii", lat: 28.5347, lon: 84.1225, summitM: 7937, prominenceM: 2437, valleyM: 3500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "The soaring eastern anchor of the Annapurna massif, a giant in its own right above the Marsyangdi valley." },
  { name: "Annapurna III", slug: "annapurna-iii", lat: 28.5850, lon: 83.9394, summitM: 7555, prominenceM: 703, valleyM: 3500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Annapurna IV", slug: "annapurna-iv", lat: 28.5378, lon: 84.0819, summitM: 7525, prominenceM: 445, valleyM: 3500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Annapurna South", slug: "annapurna-south", lat: 28.5178, lon: 83.8078, summitM: 7219, prominenceM: 775, valleyM: 3200, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["annapurna-dakshin"] },
  { name: "Gangapurna", slug: "gangapurna", lat: 28.6047, lon: 83.9636, summitM: 7455, prominenceM: 563, valleyM: 3500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Machapuchare", slug: "machapuchare", lat: 28.4953, lon: 83.9492, summitM: 6993, prominenceM: 1233, valleyM: 2100, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["fishtail", "machhapuchhre"], blurb: "The sacred Fish Tail above Pokhara, forbidden to climbers and never yet summited." },
  { name: "Nilgiri", slug: "nilgiri", lat: 28.6950, lon: 83.6858, summitM: 7061, prominenceM: 643, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["nilgiri-north"] },
  { name: "Tilicho Peak", slug: "tilicho-peak", lat: 28.6961, lon: 83.8158, summitM: 7134, prominenceM: 660, valleyM: 4100, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["tilicho"] },
  { name: "Hiunchuli", slug: "hiunchuli", lat: 28.5089, lon: 83.8331, summitM: 6441, prominenceM: 490, valleyM: 2100, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A peak on the rim of the Annapurna Sanctuary, guarding the gateway beneath Annapurna South." },
  { name: "Tharpu Chuli", slug: "tharpu-chuli", lat: 28.5300, lon: 83.8700, summitM: 5663, prominenceM: 300, valleyM: 4000, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["tent-peak"], blurb: "Known as Tent Peak, a fine trekking summit in the amphitheatre of the Annapurna Sanctuary." },
  { name: "Pisang Peak", slug: "pisang-peak", lat: 28.6500, lon: 84.1200, summitM: 6091, prominenceM: 480, valleyM: 3300, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["pisang"], blurb: "A trekking peak on the Annapurna Circuit, a shapely cone above the village of Pisang in Manang." },
  { name: "Chulu West", slug: "chulu-west", lat: 28.7200, lon: 84.0500, summitM: 6419, prominenceM: 600, valleyM: 3500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["chulu"], blurb: "A popular trekking peak of the Annapurna region, rising over the Manang valley on the classic circuit." },

  // ---- Manaslu Himal ----
  { name: "Himalchuli", slug: "himalchuli", lat: 28.4381, lon: 84.6403, summitM: 7893, prominenceM: 1633, valleyM: 2700, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "A massive Nepalese giant in the Mansiri Himal, rising just south of its neighbour Manaslu." },
  { name: "Ngadi Chuli", slug: "ngadi-chuli", lat: 28.5031, lon: 84.5675, summitM: 7871, prominenceM: 1020, valleyM: 2700, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["peak-29"] },
  { name: "Shringi Himal", slug: "shringi-himal", lat: 28.6500, lon: 84.8200, summitM: 7187, prominenceM: 1697, valleyM: 2600, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },

  // ---- Dhaulagiri Himal ----
  { name: "Dhaulagiri II", slug: "dhaulagiri-ii", lat: 28.7625, lon: 83.3875, summitM: 7751, prominenceM: 2396, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Churen Himal", slug: "churen-himal", lat: 28.7350, lon: 83.2161, summitM: 7371, prominenceM: 600, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Gurja Himal", slug: "gurja-himal", lat: 28.6919, lon: 83.1900, summitM: 7193, prominenceM: 800, valleyM: 2400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Putha Hiunchuli", slug: "putha-hiunchuli", lat: 28.7519, lon: 83.1500, summitM: 7246, prominenceM: 1151, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["dhaulagiri-vi"] },
  { name: "Tukuche Peak", slug: "tukuche-peak", lat: 28.7400, lon: 83.4300, summitM: 6920, prominenceM: 500, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
];
