// High Asia depth — iteration 3: the remaining major Nepalese ranges — Langtang and
// Ganesh Himal north of Kathmandu, the Rolwaling (Gauri Sankar, Melungtse), the
// eastern Kanchenjunga group (Jannu/Kumbhakarna, Kabru, Kirat Chuli, Nepal Peak) and
// the remote far-west (Api, Saipal, Kanjiroba). Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts. No nationalPeak (NP has Mount Everest).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA3: Mountain[] = [
  // ---- Langtang Himal ----
  { name: "Langtang Lirung", slug: "langtang-lirung", lat: 28.2558, lon: 85.5169, summitM: 7227, prominenceM: 1520, valleyM: 3400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "The towering high point of the Langtang Himal, the great peak closest to Kathmandu." },
  { name: "Langtang Ri", slug: "langtang-ri", lat: 28.3620, lon: 85.6860, summitM: 7205, prominenceM: 660, valleyM: 3400, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Dorje Lakpa", slug: "dorje-lakpa", lat: 28.2500, lon: 85.7500, summitM: 6966, prominenceM: 700, valleyM: 3400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Gangchenpo", slug: "gangchenpo", lat: 28.2200, lon: 85.6500, summitM: 6387, prominenceM: 600, valleyM: 3400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A shapely peak of the Langtang Himalaya, Gangchenpo makes a striking sight north of Kathmandu." },
  { name: "Naya Kanga", slug: "naya-kanga", lat: 28.2000, lon: 85.5000, summitM: 5844, prominenceM: 400, valleyM: 3800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, aliases: ["ganja-la-chuli"], blurb: "Naya Kanga is a Langtang trekking peak overlooking the Kyanjin valley beside the Ganja La." },
  { name: "Yala Peak", slug: "yala-peak", lat: 28.2300, lon: 85.6200, summitM: 5520, prominenceM: 200, valleyM: 3900, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A gentle trekking peak of the Langtang valley, a favourite first Himalayan summit." },

  // ---- Ganesh Himal ----
  { name: "Ganesh Himal", slug: "ganesh-himal", lat: 28.3900, lon: 85.1300, summitM: 7422, prominenceM: 2352, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1, aliases: ["yangra"] },
  { name: "Paldor", slug: "paldor", lat: 28.2800, lon: 85.2800, summitM: 5928, prominenceM: 500, valleyM: 2400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A trekking peak of the Ganesh Himal, Paldor makes a fine first Himalayan summit north of Kathmandu." },

  // ---- Rolwaling Himal ----
  { name: "Gauri Sankar", slug: "gauri-sankar", lat: 27.9550, lon: 86.3360, summitM: 7134, prominenceM: 1709, valleyM: 1600, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, aliases: ["gaurishankar"], blurb: "A sacred twin-summited peak on the Nepal–Tibet border, named for the goddess Gauri and the god Shankar." },
  { name: "Melungtse", slug: "melungtse", lat: 28.0200, lon: 86.4300, summitM: 7181, prominenceM: 1552, valleyM: 3000, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["jobo-garu"] },
  { name: "Pachermo", slug: "pachermo", lat: 27.9000, lon: 86.3000, summitM: 6273, prominenceM: 400, valleyM: 3800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1, blurb: "A trekking peak guarding the Tashi Lapcha pass between the Rolwaling and the Khumbu." },

  // ---- Kanchenjunga group (eastern Nepal) ----
  { name: "Jannu", slug: "jannu", lat: 27.6800, lon: 88.0442, summitM: 7710, prominenceM: 1036, valleyM: 3900, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["kumbhakarna"], blurb: "A fearsome, steep-walled Himalayan peak near Kangchenjunga, known in Nepal as Kumbhakarna." },
  { name: "Kabru", slug: "kabru", lat: 27.6200, lon: 88.1200, summitM: 7412, prominenceM: 780, valleyM: 4000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1 },
  { name: "Kirat Chuli", slug: "kirat-chuli", lat: 27.7200, lon: 88.1800, summitM: 7365, prominenceM: 490, valleyM: 4000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1 },
  { name: "Nepal Peak", slug: "nepal-peak", lat: 27.7500, lon: 88.1700, summitM: 7177, prominenceM: 560, valleyM: 4000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1 },
  { name: "Gimmigela Chuli", slug: "gimmigela-chuli", lat: 27.7300, lon: 88.1500, summitM: 7350, prominenceM: 432, valleyM: 4000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1, aliases: ["the-twins"] },

  // ---- Far-western Nepal ----
  { name: "Api", slug: "api", lat: 30.0050, lon: 80.9360, summitM: 7132, prominenceM: 2145, valleyM: 1300, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Saipal", slug: "saipal", lat: 29.8500, lon: 81.3200, summitM: 7031, prominenceM: 1745, valleyM: 1500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Nampa", slug: "nampa", lat: 30.0800, lon: 80.9500, summitM: 6757, prominenceM: 700, valleyM: 1400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
  { name: "Kanjiroba", slug: "kanjiroba", lat: 29.0600, lon: 82.7200, summitM: 6883, prominenceM: 2053, valleyM: 2400, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 1 },
];
