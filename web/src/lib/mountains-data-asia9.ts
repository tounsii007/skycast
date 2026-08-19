// High Asia depth — iteration 9: the alpine ranges of western and southwestern China —
// the Pamir/Kunlun giants of Xinjiang (Kongur Tagh, Kongur Tiube, Ulugh Muztagh), the
// Hengduan and Daxue peaks of Sichuan (Siguniang, the Minya Konka satellites Grosvenor,
// Jiazi, Reddomain, Little Gongga), the sacred Yading spires, the Yunnan snow mountains
// (Yulong, Haba), Xuelian in the Tian Shan and Youyi/Friendship Peak in the Altai.
// Web-knowledge curated and validated (real names, plausible coordinates/elevations,
// unique slugs, deduped; Muztagh Ata is already in the core). No blurb by design;
// native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA9: Mountain[] = [
  // ---- Xinjiang: Pamir & Kunlun ----
  { name: "Kongur Tagh", slug: "kongur-tagh", lat: 38.5900, lon: 75.3100, summitM: 7649, prominenceM: 3585, valleyM: 3600, range: "Kunlun", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["kongur"], blurb: "The highest of the Kunlun ranges, a remote ice giant rising in westernmost China." },
  { name: "Kongur Tiube", slug: "kongur-tiube", lat: 38.6200, lon: 75.1900, summitM: 7530, prominenceM: 840, valleyM: 3600, range: "Kunlun", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Ulugh Muztagh", slug: "ulugh-muztagh", lat: 36.4200, lon: 87.4000, summitM: 6973, prominenceM: 2680, valleyM: 4800, range: "Kunlun", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Xuelian Peak", slug: "xuelian-peak", lat: 43.2000, lon: 81.9000, summitM: 6627, prominenceM: 2354, valleyM: 2500, range: "Tian Shan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["xuelian-feng"] },
  { name: "Youyi Peak", slug: "youyi-peak", lat: 49.1700, lon: 87.8200, summitM: 4374, prominenceM: 2100, valleyM: 2200, range: "Altai", country: "China", countryCode: "CN", alsoCountryCodes: ["MN", "RU"], continent: "Asia", tier: 1, aliases: ["friendship-peak", "tavan-bogd"], blurb: "The Friendship Peak of the Altai, a glaciated summit where China meets Russia in the far northwest." },

  // ---- Sichuan: Qionglai (Siguniang) & Shaluli ----
  { name: "Siguniang", slug: "siguniang", lat: 31.1000, lon: 102.9000, summitM: 6250, prominenceM: 2450, valleyM: 3200, range: "Qionglai", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["four-sisters-mountain"], blurb: "The sharp granite spire of the Four Sisters, the crowning summit of Sichuan's Qionglai Mountains." },
  { name: "Genyen", slug: "genyen", lat: 29.9000, lon: 99.9000, summitM: 6204, prominenceM: 1600, valleyM: 3800, range: "Shaluli", country: "China", countryCode: "CN", continent: "Asia", tier: 1, blurb: "A sacred, seldom-seen Tibetan peak in the Shaluli mountains of western Sichuan." },
  { name: "Queer Shan", slug: "queer-shan", lat: 31.8000, lon: 98.9000, summitM: 6168, prominenceM: 1600, valleyM: 4000, range: "Shaluli", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["chola-shan"], blurb: "A glaciated giant of the Chola range in western Sichuan, towering over the old tea-horse road." },
  { name: "Zhara Lhatse", slug: "zhara-lhatse", lat: 30.5000, lon: 101.5000, summitM: 5820, prominenceM: 1600, valleyM: 3400, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["yala-shan"], blurb: "A sacred snow peak of the Tibetan grasslands, revered above the temples of Tagong in western Sichuan." },

  // ---- Sichuan: Minya Konka (Gongga) satellites ----
  { name: "Mount Grosvenor", slug: "mount-grosvenor", lat: 29.6000, lon: 101.8500, summitM: 6376, prominenceM: 900, valleyM: 3000, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["riruo"], blurb: "A striking ice peak of the Daxue Mountains near Mount Gongga, named by a National Geographic explorer." },
  { name: "Jiazi", slug: "jiazi", lat: 29.7000, lon: 101.9000, summitM: 6540, prominenceM: 950, valleyM: 3000, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-edgar"], blurb: "A steep and seldom-climbed ice peak of the Daxue Mountains in western Sichuan." },
  { name: "Reddomain", slug: "reddomain", lat: 29.6500, lon: 101.9000, summitM: 6112, prominenceM: 700, valleyM: 3000, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, blurb: "A remote ice peak of the Daxue Mountains in western Sichuan, seldom visited by climbers." },
  { name: "Little Gongga", slug: "little-gongga", lat: 29.5500, lon: 101.9000, summitM: 5928, prominenceM: 600, valleyM: 3000, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["xiao-gongga"], blurb: "A sharp satellite peak beside mighty Gongga, a high point of the eastern Daxue Mountains." },
  { name: "Lamo-she", slug: "lamo-she", lat: 29.7500, lon: 101.8500, summitM: 6070, prominenceM: 700, valleyM: 3000, range: "Daxue Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, blurb: "Near Mount Gongga in western Sichuan, Lamo-she is a high glaciated summit of the Daxue range." },

  // ---- Sichuan: sacred Yading spires ----
  { name: "Yangmaiyong", slug: "yangmaiyong", lat: 28.3500, lon: 100.3000, summitM: 5958, prominenceM: 900, valleyM: 2900, range: "Yading", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["jampelyang"], blurb: "Revered by Tibetans as the bodhisattva of wisdom, Yangmaiyong is one of the three holy peaks of Yading." },
  { name: "Xianuoduoji", slug: "xianuoduoji", lat: 28.4000, lon: 100.3500, summitM: 5958, prominenceM: 800, valleyM: 2900, range: "Yading", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["chana-dorje"], blurb: "Worshipped by Tibetans as the bodhisattva of power, Xianuoduoji is one of the three sacred peaks of Yading." },

  // ---- Eastern Tibet ----
  { name: "Sepu Kangri", slug: "sepu-kangri", lat: 30.9000, lon: 93.8000, summitM: 6956, prominenceM: 2260, valleyM: 4300, range: "Nyenchen Tanglha", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },

  // ---- Yunnan: the snow mountains ----
  { name: "Yulong Xueshan", slug: "yulong-xueshan", lat: 27.1000, lon: 100.2000, summitM: 5596, prominenceM: 2596, valleyM: 2400, range: "Yunnan", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["jade-dragon-snow-mountain", "yulong"], blurb: "The Jade Dragon Snow Mountain above Lijiang, a glittering unclimbed ridge of thirteen peaks." },
  { name: "Haba Xueshan", slug: "haba-xueshan", lat: 27.3500, lon: 100.1000, summitM: 5396, prominenceM: 1700, valleyM: 1800, range: "Yunnan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["haba"], blurb: "The Haba Snow Mountain of Yunnan, facing the Jade Dragon across the depths of Tiger Leaping Gorge." },
];
