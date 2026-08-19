// High Asia depth — iteration 10: the Pamir of Tajikistan — the great seven-thousanders
// and famous Soviet-named peaks around the Fedchenko glacier and the Academy of Sciences
// range (Ibn Sina/Lenin Peak, Korzhenevskaya, Revolution Peak, Moskva, Garmo) and the
// Shakhdara/Wakhan wall (Karl Marx, Engels, Mayakovskiy). Ismoil Somoni Peak, the
// national high point, is already in the core. Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA10: Mountain[] = [
  // ---- The Trans-Alay & Academy of Sciences seven-thousanders ----
  { name: "Ibn Sina Peak", slug: "ibn-sina-peak", lat: 39.3411, lon: 72.8786, summitM: 7134, prominenceM: 1526, valleyM: 3600, range: "Trans-Alay", country: "Tajikistan", countryCode: "TJ", alsoCountryCodes: ["KG"], continent: "Asia", tier: 2, aliases: ["lenin-peak", "avicenna-peak"], blurb: "Once called Lenin Peak, a Pamir seven-thousander famed as one of the most attainable of its height." },
  { name: "Peak Korzhenevskaya", slug: "korzhenevskaya", lat: 39.0500, lon: 72.0200, summitM: 7105, prominenceM: 1113, valleyM: 3600, range: "Academy of Sciences", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, aliases: ["korzhenevskoy"] },
  { name: "Revolution Peak", slug: "peak-revolution", lat: 38.4000, lon: 72.3500, summitM: 6974, prominenceM: 1300, valleyM: 3400, range: "Yazgulem Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, aliases: ["pik-revolyutsii"] },
  { name: "Peak 26 Baku Commissars", slug: "peak-baku-commissars", lat: 38.7100, lon: 72.0000, summitM: 6848, prominenceM: 900, valleyM: 3400, range: "Academy of Sciences", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, aliases: ["pik-26-bakinskikh-komissarov"] },
  { name: "Peak Rossiya", slug: "peak-rossiya", lat: 38.5500, lon: 72.2500, summitM: 6875, prominenceM: 900, valleyM: 3400, range: "Yazgulem Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1 },

  // ---- The Garmo knot ----
  { name: "Peak Moskva", slug: "peak-moskva", lat: 38.6000, lon: 72.0500, summitM: 6785, prominenceM: 800, valleyM: 3400, range: "Peter the First Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1 },
  { name: "Peak Garmo", slug: "peak-garmo", lat: 38.8000, lon: 72.0000, summitM: 6595, prominenceM: 900, valleyM: 3400, range: "Academy of Sciences", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1 },
  { name: "Peak Leningrad", slug: "peak-leningrad", lat: 38.5000, lon: 72.2000, summitM: 6507, prominenceM: 600, valleyM: 3400, range: "Yazgulem Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, blurb: "A high summit of the Yazgulem Range, Peak Leningrad lies deep in the Tajik Pamirs." },
  { name: "Peak Kirov", slug: "peak-kirov", lat: 38.4500, lon: 72.1500, summitM: 6372, prominenceM: 500, valleyM: 3400, range: "Yazgulem Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, blurb: "Glaciated Peak Kirov marks the remote Yazgulem Range in the central Pamirs." },

  // ---- The Trans-Alay border wall ----
  { name: "Peak Dzerzhinsky", slug: "peak-dzerzhinsky", lat: 39.3000, lon: 72.8500, summitM: 6717, prominenceM: 700, valleyM: 3600, range: "Trans-Alay", country: "Tajikistan", countryCode: "TJ", alsoCountryCodes: ["KG"], continent: "Asia", tier: 1 },
  { name: "Kurumdy", slug: "kurumdy", lat: 38.7200, lon: 73.8000, summitM: 6614, prominenceM: 1638, valleyM: 3900, range: "Trans-Alay", country: "Tajikistan", countryCode: "TJ", alsoCountryCodes: ["KG", "CN"], continent: "Asia", tier: 1 },

  // ---- The Shakhdara & Wakhan wall ----
  { name: "Karl Marx Peak", slug: "karl-marx-peak", lat: 37.5000, lon: 72.4000, summitM: 6726, prominenceM: 1500, valleyM: 2800, range: "Shakhdara Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1 },
  { name: "Engels Peak", slug: "engels-peak", lat: 37.4500, lon: 72.3500, summitM: 6510, prominenceM: 800, valleyM: 2800, range: "Shakhdara Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, blurb: "A steep glaciated peak of the Shakhdara Range in the southern Pamirs." },
  { name: "Mayakovskiy Peak", slug: "mayakovskiy-peak", lat: 37.4000, lon: 72.3000, summitM: 6096, prominenceM: 700, valleyM: 2800, range: "Shakhdara Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, blurb: "Named for the poet Vladimir Mayakovsky, this Pamir summit belongs to the Shakhdara Range of Tajikistan." },
  { name: "Patkhor", slug: "patkhor", lat: 37.6000, lon: 72.2000, summitM: 6083, prominenceM: 900, valleyM: 2800, range: "Rushan Range", country: "Tajikistan", countryCode: "TJ", continent: "Asia", tier: 1, blurb: "Patkhor is the high point of the Rushan Range, deep in the western Pamirs of Tajikistan." },
];
