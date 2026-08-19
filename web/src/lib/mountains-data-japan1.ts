// World-ranges depth — iteration 25: the famous mountains of Japan (the Hyakumeizan) —
// the high peaks of the Japanese Alps around the already-cored Fuji, Kita, Yari, Ontake,
// Tate, Haku and Aso: Hotaka, Aino, Tsurugi, Norikura, Akaishi and the Southern Alps
// giants, the active volcanoes (Asama, Sakurajima, Kirishima) and the highpoints of
// Hokkaido (Asahi-dake), Chugoku (Daisen) and Shikoku (Ishizuchi). Web-knowledge curated
// and validated (real names, plausible summit coordinates/elevations, unique slugs,
// deduped). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_JAPAN1: Mountain[] = [
  // ---- The Northern Japanese Alps (Hida) ----
  { name: "Hotaka-dake", slug: "hotaka-dake", lat: 36.2894, lon: 137.6478, summitM: 3190, prominenceM: 1500, valleyM: 1500, range: "Hida Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 2, aliases: ["oku-hotaka", "hotakadake"], blurb: "The rugged crown of the Northern Japan Alps and the third-highest mountain in Japan." },
  { name: "Tsurugi-dake", slug: "tsurugi-dake", lat: 36.6236, lon: 137.6169, summitM: 2999, prominenceM: 400, valleyM: 1000, range: "Hida Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "Its rock ridges hung with chains and ladders, Tsurugi-dake is one of the most rugged peaks of the Northern Japan Alps." },
  { name: "Norikura", slug: "norikura", lat: 36.1061, lon: 137.5539, summitM: 3026, prominenceM: 1400, valleyM: 1500, range: "Hida Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["norikura-dake"], blurb: "One of Japan's most easily reached three-thousanders, Norikura is a broad volcano of the Northern Japan Alps." },
  { name: "Kasa-ga-take", slug: "kasa-ga-take", lat: 36.3500, lon: 137.5700, summitM: 2898, prominenceM: 700, valleyM: 1500, range: "Hida Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "Shaped like a conical straw hat, Kasa-ga-take faces the great Yari across the Northern Japan Alps." },

  // ---- The Southern Japanese Alps (Akaishi) ----
  { name: "Aino-dake", slug: "aino-dake", lat: 35.6461, lon: 138.2283, summitM: 3189, prominenceM: 400, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "A broad summit of the Southern Alps beside Kita-dake, Aino-dake is Japan's fourth-highest mountain." },
  { name: "Akaishi-dake", slug: "akaishi-dake", lat: 35.4600, lon: 138.1600, summitM: 3121, prominenceM: 1000, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "The peak that gives its name to the Akaishi range, a high summit of the Southern Japan Alps." },
  { name: "Warusawa-dake", slug: "warusawa-dake", lat: 35.5000, lon: 138.1800, summitM: 3141, prominenceM: 900, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["arakawa-dake"], blurb: "The highest of the Arakawa peaks in the Southern Japan Alps, a broad alpine summit." },
  { name: "Shiomi-dake", slug: "shiomi-dake", lat: 35.5700, lon: 138.1400, summitM: 3052, prominenceM: 700, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "Shiomi-dake stands as a landmark on the long high traverse of the Southern Japan Alps." },
  { name: "Senjo-ga-take", slug: "senjo-ga-take", lat: 35.7100, lon: 138.1800, summitM: 3033, prominenceM: 700, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "The Queen of the Southern Alps, a graceful summit cradling three glacial cirques." },
  { name: "Kaikoma-ga-take", slug: "kaikoma-ga-take", lat: 35.7580, lon: 138.2360, summitM: 2967, prominenceM: 700, valleyM: 1400, range: "Akaishi Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "A shining granite peak of the Southern Japan Alps, counted among Japan's hundred famous mountains." },
  { name: "Kiso-Komagatake", slug: "kiso-komagatake", lat: 35.7890, lon: 137.8040, summitM: 2956, prominenceM: 1300, valleyM: 1000, range: "Kiso Mountains", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "Reached by a soaring ropeway, Kiso-Komagatake is a granite summit and the highest peak of the Central Japan Alps." },
  { name: "Yatsugatake", slug: "yatsugatake", lat: 35.9710, lon: 138.3700, summitM: 2899, prominenceM: 1200, valleyM: 1000, range: "Yatsugatake", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["aka-dake"], blurb: "A chain of old volcanoes between Nagano and Yamanashi, one of Japan's best-loved hiking ranges." },

  // ---- The active volcanoes ----
  { name: "Asama", slug: "asama", lat: 36.4061, lon: 138.5231, summitM: 2568, prominenceM: 900, valleyM: 1000, range: "Honshu", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["mount-asama"], blurb: "Smoking above the resort town of Karuizawa, Asama is one of the most active volcanoes on Honshu." },
  { name: "Chokai", slug: "chokai", lat: 39.0990, lon: 140.0490, summitM: 2236, prominenceM: 2000, valleyM: 100, range: "Dewa", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["mount-chokai"], blurb: "A graceful volcano rising from the Sea of Japan coast, revered as the Fuji of the Dewa country." },
  { name: "Sakurajima", slug: "sakurajima", lat: 31.5800, lon: 130.6570, summitM: 1117, prominenceM: 1117, valleyM: 5, range: "Kyushu", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "One of Japan's most active volcanoes, an island of smoke and ash rising across the bay from Kagoshima." },
  { name: "Kirishima", slug: "kirishima", lat: 31.9340, lon: 130.8620, summitM: 1700, prominenceM: 900, valleyM: 300, range: "Kyushu", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["karakuni-dake"], blurb: "A cluster of volcanoes woven into Japanese myth, at the heart of the country's first national park in Kyushu." },

  // ---- Hokkaido, Chugoku & Shikoku highpoints ----
  { name: "Asahi-dake", slug: "asahi-dake", lat: 43.6636, lon: 142.8544, summitM: 2291, prominenceM: 1891, valleyM: 500, range: "Daisetsuzan", country: "Japan", countryCode: "JP", continent: "Asia", tier: 2, aliases: ["daisetsuzan"], blurb: "Hokkaidō's highest peak, a steaming volcano at the heart of the wild Daisetsuzan highlands." },
  { name: "Mount Yotei", slug: "yotei", lat: 42.8267, lon: 140.8114, summitM: 1898, prominenceM: 1700, valleyM: 200, range: "Hokkaido", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, aliases: ["ezo-fuji"], blurb: "A flawless symmetrical volcano of Hokkaidō, so like its famous namesake it is called the Ezo Fuji." },
  { name: "Daisen", slug: "daisen", lat: 35.3710, lon: 133.5460, summitM: 1729, prominenceM: 1634, valleyM: 100, range: "Chugoku", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "The highest mountain of western Honshū's Chūgoku region, a sacred volcano known as the Hōki Fuji." },
  { name: "Ishizuchi", slug: "ishizuchi", lat: 33.7686, lon: 133.1147, summitM: 1982, prominenceM: 1745, valleyM: 300, range: "Shikoku", country: "Japan", countryCode: "JP", continent: "Asia", tier: 1, blurb: "The highest mountain in western Japan, a sacred peak of Shikoku scaled by pilgrims on iron chains." },
];
