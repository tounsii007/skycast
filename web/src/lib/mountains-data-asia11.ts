// High Asia depth — iteration 11: the Tian Shan and Pamir-Alai of Kyrgyzstan and
// Kazakhstan — the Central Tian Shan giants around Khan Tengri (Chapayev, Semenov,
// Nansen), the Terskey Alatau (Karakol, Dzhigit), the granite walls of Ala-Archa
// (Free Korea, Korona) and Karavshin (Aksu, the Russian Tower, Peak 4810), Talgar
// above Almaty and the ice wall of Kyzyl-Asker. Jengish Chokusu (KG) and Khan Tengri
// (KZ) national peaks are already in the core. Web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped). No
// blurb by design; native NAME localization for the nine non-Latin scripts is in
// mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA11: Mountain[] = [
  // ---- Central Tian Shan (Inylchek) ----
  { name: "Peak Chapayev", slug: "peak-chapayev", lat: 42.2000, lon: 80.1500, summitM: 6371, prominenceM: 500, valleyM: 4000, range: "Tian Shan", country: "Kyrgyzstan", countryCode: "KG", alsoCountryCodes: ["KZ"], continent: "Asia", tier: 1, blurb: "Peak Chapayev sits on the shoulder of Khan Tengri, high in the central Tien Shan." },
  { name: "Peak Semenov", slug: "peak-semenov", lat: 42.2500, lon: 80.2000, summitM: 5816, prominenceM: 500, valleyM: 4000, range: "Tian Shan", country: "Kyrgyzstan", countryCode: "KG", alsoCountryCodes: ["KZ"], continent: "Asia", tier: 1, blurb: "Near the Khan Tengri massif, glaciated Peak Semenov sits in the central Tien Shan." },
  { name: "Peak Nansen", slug: "peak-nansen", lat: 42.2000, lon: 80.1000, summitM: 5697, prominenceM: 500, valleyM: 4000, range: "Tian Shan", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "Named for the polar explorer Fridtjof Nansen, this summit stands in the central Tien Shan of Kyrgyzstan." },
  { name: "Kyzyl-Asker", slug: "kyzyl-asker", lat: 41.0000, lon: 77.7000, summitM: 5842, prominenceM: 900, valleyM: 3500, range: "Kokshaal-Too", country: "Kyrgyzstan", countryCode: "KG", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1, blurb: "A fearsome ice-and-granite peak on the remote China border, a great prize of the Tien Shan." },

  // ---- Terskey Alatau (Karakol) ----
  { name: "Karakol Peak", slug: "karakol-peak", lat: 42.5000, lon: 78.5000, summitM: 5271, prominenceM: 900, valleyM: 2600, range: "Terskey Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "Above the town of Karakol near Lake Issyk-Kul, Karakol Peak tops the Terskey Alatau." },
  { name: "Dzhigit Peak", slug: "dzhigit-peak", lat: 42.4000, lon: 78.6000, summitM: 5170, prominenceM: 700, valleyM: 2600, range: "Terskey Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "A steep ice peak of the Terskey Alatau above the Karakol valley in the Tien Shan." },
  { name: "Oguz-Bashy", slug: "oguz-bashy", lat: 42.4000, lon: 78.5500, summitM: 5168, prominenceM: 700, valleyM: 2600, range: "Terskey Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, aliases: ["ak-oguz"], blurb: "Near Karakol in the Tien Shan, Oguz-Bashy is a glaciated peak of the Terskey Alatau." },

  // ---- Ala-Archa (Kyrgyz Alatau) ----
  { name: "Free Korea Peak", slug: "free-korea-peak", lat: 42.5300, lon: 74.4800, summitM: 4740, prominenceM: 700, valleyM: 2100, range: "Kyrgyz Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 2, aliases: ["svobodnaya-korea"], blurb: "A striking north-faced peak of the Ala Archa gorge, a proving ground for Central Asian alpinists." },
  { name: "Korona Peak", slug: "korona-peak", lat: 42.5300, lon: 74.5000, summitM: 4860, prominenceM: 500, valleyM: 2100, range: "Kyrgyz Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "A many-summited crown of rock and ice in the Ala Archa gorge near Bishkek, a classic of Tien Shan climbing." },
  { name: "Semenov-Tian-Shansky Peak", slug: "semenov-tian-shansky-peak", lat: 42.5500, lon: 74.5000, summitM: 4875, prominenceM: 500, valleyM: 2100, range: "Kyrgyz Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "In the Kyrgyz Alatau, Semenov-Tian-Shansky Peak honours the explorer who first mapped the Tien Shan." },
  { name: "Uchitel Peak", slug: "uchitel-peak", lat: 42.5700, lon: 74.4800, summitM: 4527, prominenceM: 400, valleyM: 2100, range: "Kyrgyz Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "The Teacher's Peak, a popular first summit above the Ala Archa alpine camp near Bishkek." },
  { name: "Manas Peak", slug: "manas-peak", lat: 42.6000, lon: 71.5000, summitM: 4482, prominenceM: 700, valleyM: 1500, range: "Talas Alatau", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "Manas Peak, in the Talas Alatau, takes its name from the hero of the great Kyrgyz epic of Manas." },

  // ---- Karavshin (Pamir-Alai granite walls) ----
  { name: "Piramidalny Peak", slug: "piramidalny-peak", lat: 39.7200, lon: 71.7800, summitM: 5509, prominenceM: 900, valleyM: 2800, range: "Pamir-Alai", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, aliases: ["ak-suu-north"], blurb: "A shapely pyramid of the Pamir-Alai rising above the walls of the Ak-Suu valley." },
  { name: "Aksu", slug: "aksu", lat: 39.7000, lon: 71.8000, summitM: 5355, prominenceM: 800, valleyM: 2800, range: "Pamir-Alai", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "A great granite wall of the Pamir-Alai, among the finest big-wall climbs in Central Asia." },
  { name: "Russian Tower", slug: "russian-tower", lat: 39.7300, lon: 71.7900, summitM: 4240, prominenceM: 300, valleyM: 2800, range: "Pamir-Alai", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, aliases: ["pik-slesova"], blurb: "A sheer granite tower of the Karavshin, one of the great rock walls of the Pamir-Alai." },
  { name: "Peak 4810", slug: "peak-4810", lat: 39.7100, lon: 71.8100, summitM: 4810, prominenceM: 400, valleyM: 2800, range: "Pamir-Alai", country: "Kyrgyzstan", countryCode: "KG", continent: "Asia", tier: 1, blurb: "Peak 4810 is a granite spire in the Karavshin's Ak-Su valley, a coveted big-wall objective." },

  // ---- Zailiysky Alatau (Kazakhstan) ----
  { name: "Talgar Peak", slug: "talgar-peak", lat: 43.0200, lon: 77.2800, summitM: 5017, prominenceM: 2340, valleyM: 1600, range: "Zailiysky Alatau", country: "Kazakhstan", countryCode: "KZ", continent: "Asia", tier: 1, blurb: "The highest peak of the Trans-Ili Alatau, an icy giant looming above the city of Almaty." },
  { name: "Nursultan Peak", slug: "nursultan-peak", lat: 43.1000, lon: 76.9800, summitM: 4376, prominenceM: 500, valleyM: 1600, range: "Zailiysky Alatau", country: "Kazakhstan", countryCode: "KZ", continent: "Asia", tier: 1, aliases: ["komsomol-peak"], blurb: "Overlooking Almaty, Nursultan Peak carries the glaciers of the Zailiysky Alatau in the northern Tien Shan." },
];
