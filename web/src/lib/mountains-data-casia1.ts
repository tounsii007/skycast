// World-ranges depth — iteration 41: Central Asia beyond the already dense Kyrgyz/Tajik Pamir
// and Tian Shan. Kazakhstan's Tian Shan (the KZ/CN Marble Wall, the Western Tian Shan Sayram
// Peak, the Almaty Peak Abai); Uzbekistan's Western Tian Shan (Beshtor, Adelunga) and the
// beloved Tashkent hiking/ski peak Chimgan; Turkmenistan's Kopet Dag (Shahshah) and Balkan
// (Arlan); the Mongolian Altai and Khangai (Kharkhiraa, Turgen, Tsengel Khairkhan, Baatar
// Khairkhan, the Gobi-Altai Ikh Bogd); the Russian Altai Maashei-Bashi; and the Afghan Hindu
// Kush / Koh-e Baba (Shah Fuladi, Mir Samir). Web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CASIA1: Mountain[] = [
  // ---- Kazakhstan ----
  { name: "Marble Wall", slug: "marble-wall", lat: 42.2000, lon: 80.1500, summitM: 6140, prominenceM: 700, valleyM: 3200, range: "Tian Shan", country: "Kazakhstan", countryCode: "KZ", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1, aliases: ["mramornaya-stena"], blurb: "A shining pyramid of marble and ice in the central Tien Shan near Khan Tengri." },
  { name: "Sayram Peak", slug: "sayram-peak", lat: 42.3000, lon: 70.5500, summitM: 4238, prominenceM: 1600, valleyM: 1500, range: "Western Tian Shan", country: "Kazakhstan", countryCode: "KZ", continent: "Asia", tier: 1, aliases: ["sairam", "sayram-su"], blurb: "The highest peak of the western Tian Shan, a glaciated crown above the steppes of southern Kazakhstan." },
  { name: "Peak Abai", slug: "peak-abai", lat: 43.0500, lon: 76.9800, summitM: 4010, prominenceM: 500, valleyM: 1600, range: "Zailiysky Alatau", country: "Kazakhstan", countryCode: "KZ", continent: "Asia", tier: 1, aliases: ["abai-peak"], blurb: "Above Almaty in the Zailiysky Alatau, Peak Abai carries the name of the Kazakh poet Abai." },

  // ---- Uzbekistan ----
  { name: "Beshtor Peak", slug: "beshtor-peak", lat: 41.6000, lon: 70.5000, summitM: 4299, prominenceM: 1200, valleyM: 1500, range: "Pskem Range", country: "Uzbekistan", countryCode: "UZ", continent: "Asia", tier: 1, aliases: ["beshtor"], blurb: "Beshtor Peak is a high summit of the Pskem Range in Uzbekistan's western Tien Shan." },
  { name: "Adelunga", slug: "adelunga", lat: 41.8000, lon: 70.3000, summitM: 4301, prominenceM: 1300, valleyM: 1500, range: "Ugam-Chatkal", country: "Uzbekistan", countryCode: "UZ", continent: "Asia", tier: 1, aliases: ["adelunga-toghi", "mount-adelung"], blurb: "Adelunga stands in the Ugam-Chatkal range, in the western Tien Shan of Uzbekistan." },
  { name: "Chimgan", slug: "chimgan", lat: 41.5000, lon: 70.0300, summitM: 3309, prominenceM: 900, valleyM: 1200, range: "Chatkal Range", country: "Uzbekistan", countryCode: "UZ", continent: "Asia", tier: 1, aliases: ["big-chimgan", "greater-chimgan"], blurb: "In the western Tien Shan near Tashkent, Chimgan is the centre of Uzbekistan's main ski area." },

  // ---- Turkmenistan ----
  { name: "Shahshah", slug: "shahshah", lat: 38.0500, lon: 57.6500, summitM: 2912, prominenceM: 1200, valleyM: 700, range: "Kopet Dag", country: "Turkmenistan", countryCode: "TM", continent: "Asia", tier: 1, aliases: ["shah-shah", "kopetdag-high"], blurb: "On the border between Turkmenistan and Iran, Shahshah tops the Kopet Dag." },
  { name: "Arlan", slug: "arlan", lat: 39.7000, lon: 54.4800, summitM: 1880, prominenceM: 1600, valleyM: 100, range: "Great Balkhan", country: "Turkmenistan", countryCode: "TM", continent: "Asia", tier: 1, aliases: ["mount-arlan"], blurb: "The highest peak of western Turkmenistan, a lone desert massif above the old Caspian shore." },

  // ---- Mongolia — Altai, Khangai, Gobi-Altai ----
  { name: "Kharkhiraa", slug: "kharkhiraa", lat: 49.6500, lon: 91.2000, summitM: 4037, prominenceM: 1500, valleyM: 1900, range: "Mongolian Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, aliases: ["kharkhiraa-uul"], blurb: "A glaciated massif of the Mongolian Altai, feeding the rivers of the far northwestern steppe." },
  { name: "Turgen", slug: "turgen", lat: 49.8000, lon: 91.0000, summitM: 3965, prominenceM: 1200, valleyM: 1900, range: "Mongolian Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, aliases: ["turgen-uul"], blurb: "Home to snow leopards and argali sheep, Turgen is a glaciated massif of the far-western Mongolian Altai." },
  { name: "Tsengel Khairkhan", slug: "tsengel-khairkhan", lat: 48.9500, lon: 89.1000, summitM: 3943, prominenceM: 1300, valleyM: 2100, range: "Mongolian Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, aliases: ["tsengel-khairkhan-uul"], blurb: "A sacred snow peak of the far-western Mongolian Altai, revered by the Kazakh and Tuvan people." },
  { name: "Baatar Khairkhan", slug: "baatar-khairkhan", lat: 46.6500, lon: 92.3000, summitM: 3984, prominenceM: 1600, valleyM: 2100, range: "Mongolian Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, aliases: ["baatar-khairkhan-uul"], blurb: "A glaciated and sacred peak of the Mongolian Altai, a lonely white landmark of the far west." },
  { name: "Ikh Bogd", slug: "ikh-bogd", lat: 45.0000, lon: 100.3500, summitM: 3957, prominenceM: 2300, valleyM: 1600, range: "Gobi-Altai", country: "Mongolia", countryCode: "MN", continent: "Asia", tier: 1, aliases: ["ikh-bogd-uul"], blurb: "The highest peak of the Gobi Altai, standing over the desert steppe of southern Mongolia." },

  // ---- Russian Altai ----
  { name: "Maashei-Bashi", slug: "maashei-bashi", lat: 50.0800, lon: 87.7500, summitM: 4177, prominenceM: 900, valleyM: 1600, range: "Altai", country: "Russia", countryCode: "RU", continent: "Asia", tier: 1, aliases: ["mashey-bashi", "maashey"], blurb: "Above the Maashei valley in the Altai, glaciated Maashei-Bashi belongs to the North Chuya range." },

  // ---- Afghanistan — Hindu Kush & Koh-e Baba ----
  { name: "Shah Fuladi", slug: "shah-fuladi", lat: 34.6500, lon: 67.9500, summitM: 5050, prominenceM: 1800, valleyM: 2700, range: "Koh-e Baba", country: "Afghanistan", countryCode: "AF", continent: "Asia", tier: 1, aliases: ["shah-foladi"], blurb: "The highest peak of the Koh-e Baba, towering over the Bamyan highlands of central Afghanistan." },
  { name: "Mir Samir", slug: "mir-samir", lat: 35.7200, lon: 69.9000, summitM: 5809, prominenceM: 1300, valleyM: 3200, range: "Hindu Kush", country: "Afghanistan", countryCode: "AF", continent: "Asia", tier: 1, aliases: ["mir-samir-peak"], blurb: "Made famous by a classic British travel book, Mir Samir is a glaciated peak of the Hindu Kush." },
];
