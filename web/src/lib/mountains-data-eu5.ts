// European depth extension — iteration 5: Central & Eastern Europe (Poland, Czechia,
// Slovakia, Ukraine, Hungary). Tatra icons, the Sudetes/Beskids and the Ukrainian
// Carpathians — web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped against earlier datasets). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
// Hungary had no national high point in the dataset — Kekes (1014 m, Matra) is flagged
// nationalPeak here; all other countries already have their high point.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU5: Mountain[] = [
  // ---- Poland ----
  { name: "Świnica", slug: "swinica", lat: 49.2231, lon: 20.0089, summitM: 2301, prominenceM: 219, valleyM: 1000, range: "Tatra Mountains", country: "Poland", countryCode: "PL", alsoCountryCodes: ["SK"], continent: "Europe", tier: 1, blurb: "A sharp rocky peak on the Polish-Slovak border, a favourite challenge of the High Tatras." },
  { name: "Kasprowy Wierch", slug: "kasprowy-wierch", lat: 49.2319, lon: 19.9817, summitM: 1987, prominenceM: 130, valleyM: 900, range: "Tatra Mountains", country: "Poland", countryCode: "PL", alsoCountryCodes: ["SK"], continent: "Europe", tier: 2, blurb: "A cable-car peak on the Polish–Slovak border, the busy heart of skiing above Zakopane." },
  { name: "Giewont", slug: "giewont", lat: 49.2508, lon: 19.9331, summitM: 1895, prominenceM: 350, valleyM: 900, range: "Tatra Mountains", country: "Poland", countryCode: "PL", continent: "Europe", tier: 2, blurb: "The Tatra peak above Zakopane whose profile recalls a sleeping knight, crowned by a great iron cross." },
  { name: "Babia Góra", slug: "babia-gora", lat: 49.5731, lon: 19.5292, summitM: 1725, prominenceM: 1073, valleyM: 700, range: "Beskids", country: "Poland", countryCode: "PL", alsoCountryCodes: ["SK"], continent: "Europe", tier: 1, blurb: "Wreathed in legend, Babia Góra crowns the Beskids as their highest peak, a broad massif on the Polish-Slovak border." },

  // ---- Czechia ----
  { name: "Praděd", slug: "praded", lat: 50.0833, lon: 17.2306, summitM: 1491, prominenceM: 912, valleyM: 600, range: "Jeseniky", country: "Czech Republic", countryCode: "CZ", continent: "Europe", tier: 1, blurb: "Praděd, the highest point of the Jeseníky and of Moravia, is topped by a tall telecommunications tower." },
  { name: "Lysá hora", slug: "lysa-hora", lat: 49.5461, lon: 18.4483, summitM: 1323, prominenceM: 883, valleyM: 400, range: "Beskids", country: "Czech Republic", countryCode: "CZ", continent: "Europe", tier: 1, blurb: "One of the snowiest and windiest spots in Czechia, Lysá hora tops the Moravian-Silesian Beskids." },
  { name: "Ještěd", slug: "jested", lat: 50.7328, lon: 14.9836, summitM: 1012, prominenceM: 507, valleyM: 350, range: "Jested-Kozakov Ridge", country: "Czech Republic", countryCode: "CZ", continent: "Europe", tier: 1, blurb: "A landmark peak above Liberec, crowned by a striking hyperboloid tower and hotel." },

  // ---- Slovakia ----
  { name: "Kriváň", slug: "krivan", lat: 49.1625, lon: 19.9992, summitM: 2495, prominenceM: 351, valleyM: 900, range: "High Tatras", country: "Slovakia", countryCode: "SK", continent: "Europe", tier: 2, blurb: "A beloved symbol of Slovakia, its hooked summit one of the most cherished shapes in the High Tatras." },
  { name: "Lomnický štít", slug: "lomnicky-stit", lat: 49.1953, lon: 20.2131, summitM: 2634, prominenceM: 217, valleyM: 900, range: "High Tatras", country: "Slovakia", countryCode: "SK", continent: "Europe", tier: 2, aliases: ["lomnicky-peak"], blurb: "One of the highest and most visited peaks of the High Tatras, reached by a historic cable car to its observatory." },
  { name: "Ďumbier", slug: "dumbier", lat: 48.9331, lon: 19.6303, summitM: 2043, prominenceM: 1023, valleyM: 700, range: "Low Tatras", country: "Slovakia", countryCode: "SK", continent: "Europe", tier: 1, blurb: "Ďumbier, a broad summit at the heart of Slovakia, is the highest peak of the Low Tatras." },

  // ---- Ukraine ----
  { name: "Petros", slug: "petros", lat: 48.1611, lon: 24.5306, summitM: 2020, prominenceM: 350, valleyM: 900, range: "Chornohora", country: "Ukraine", countryCode: "UA", continent: "Europe", tier: 1, blurb: "Beside Hoverla in the Ukrainian Carpathians, Petros is a striking peak of the Chornohora range." },
  { name: "Pip Ivan", slug: "pip-ivan", lat: 48.0450, lon: 24.6197, summitM: 2028, prominenceM: 250, valleyM: 900, range: "Chornohora", country: "Ukraine", countryCode: "UA", continent: "Europe", tier: 1, aliases: ["pip-ivan-chornohirskyi"], blurb: "The ruins of an old astronomical observatory top Pip Ivan, high in the Chornohora of the Ukrainian Carpathians." },
  { name: "Brebeneskul", slug: "brebeneskul", lat: 48.1214, lon: 24.5731, summitM: 2035, prominenceM: 200, valleyM: 900, range: "Chornohora", country: "Ukraine", countryCode: "UA", continent: "Europe", tier: 1, blurb: "A grassy summit of the Chornohora above Ukraine's highest lake, Brebeneskul is the country's second-highest mountain." },

  // ---- Hungary ----
  { name: "Kékes", slug: "kekes", lat: 47.8722, lon: 20.0169, summitM: 1014, prominenceM: 763, valleyM: 300, range: "Matra", country: "Hungary", countryCode: "HU", continent: "Europe", tier: 2, nationalPeak: true, blurb: "Hungary's highest hill, a wooded high point among the volcanic Mátra range." },
];
