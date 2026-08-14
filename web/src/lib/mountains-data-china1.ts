// World-ranges depth — iteration 44: China's great cultural and scenic mountains, among the
// most-visited peaks on earth yet largely absent (the dataset held Tibetan/Xinjiang giants plus
// only Tai and Emei). The remaining Five Great Mountains (Hua, the northern and southern Heng,
// Song of Shaolin), the sacred Buddhist Wutai and Jiuhua, Taoist Wudang, and the iconic scenic
// ranges — Huangshan, Lushan, Sanqingshan, Fanjingshan, Wuyi, Yunnan's Cangshan and Laojun, the
// Qinling high point Taibai, Jiangxi's Wugong and Jinggang, and Zhangjiajie's Tianmen. Web-
// knowledge curated and validated (real names, plausible coordinates/elevations, unique slugs,
// deduped, no second nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CHINA1: Mountain[] = [
  // ---- The remaining Five Great Mountains ----
  { name: "Hua Shan", slug: "hua-shan", lat: 34.4800, lon: 110.0800, summitM: 2154, prominenceM: 1200, valleyM: 400, range: "Qinling", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["mount-hua", "huashan"], blurb: "One of China's Five Great Mountains, a sacred Taoist peak famed for its vertiginous plank paths." },
  { name: "Heng Shan (North)", slug: "heng-shan-north", lat: 39.6800, lon: 113.7400, summitM: 2017, prominenceM: 900, valleyM: 1000, range: "Shanxi", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-heng-shanxi", "beiyue-heng"] },
  { name: "Heng Shan (South)", slug: "heng-shan-south", lat: 27.2500, lon: 112.6600, summitM: 1300, prominenceM: 900, valleyM: 100, range: "Hunan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-heng-hunan", "zhurong-peak"] },
  { name: "Song Shan", slug: "song-shan", lat: 34.4900, lon: 113.0300, summitM: 1492, prominenceM: 900, valleyM: 200, range: "Henan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-song", "shaolin-mountain"] },

  // ---- Sacred Buddhist & Taoist mountains ----
  { name: "Wutai Shan", slug: "wutai-shan", lat: 39.0500, lon: 113.5500, summitM: 3061, prominenceM: 2000, valleyM: 1000, range: "Shanxi", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-wutai", "beitai-ding"], blurb: "One of China's four sacred Buddhist mountains, a temple-crowned plateau and the roof of North China." },
  { name: "Jiuhua Shan", slug: "jiuhua-shan", lat: 30.4800, lon: 117.8000, summitM: 1342, prominenceM: 800, valleyM: 100, range: "Anhui", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-jiuhua"] },
  { name: "Wudang Shan", slug: "wudang-shan", lat: 32.4000, lon: 111.0000, summitM: 1612, prominenceM: 1000, valleyM: 300, range: "Hubei", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-wudang", "tianzhu-peak"] },

  // ---- Iconic scenic ranges ----
  { name: "Huangshan", slug: "huangshan", lat: 30.1300, lon: 118.1600, summitM: 1864, prominenceM: 1200, valleyM: 200, range: "Anhui", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["yellow-mountain", "lianhua-peak"], blurb: "The Yellow Mountains of Anhui, whose granite spires and seas of cloud have inspired Chinese painters for centuries." },
  { name: "Lushan", slug: "lushan", lat: 29.5500, lon: 115.9800, summitM: 1474, prominenceM: 1200, valleyM: 50, range: "Jiangxi", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-lu", "hanyang-peak"] },
  { name: "Sanqingshan", slug: "sanqingshan", lat: 28.9100, lon: 118.0600, summitM: 1817, prominenceM: 1100, valleyM: 200, range: "Jiangxi", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-sanqing", "yujing-peak"] },
  { name: "Fanjingshan", slug: "fanjingshan", lat: 27.9100, lon: 108.6900, summitM: 2570, prominenceM: 1600, valleyM: 500, range: "Wuling Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-fanjing"], blurb: "A sacred Buddhist peak of Guizhou, crowned by a slender pinnacle split between two cliff-top temples." },
  { name: "Wuyi Shan", slug: "wuyi-shan", lat: 27.7500, lon: 117.6800, summitM: 2158, prominenceM: 1500, valleyM: 300, range: "Wuyi Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-wuyi", "huanggang-peak"] },
  { name: "Cangshan", slug: "cangshan", lat: 25.6800, lon: 100.1000, summitM: 4122, prominenceM: 1500, valleyM: 1900, range: "Yunnan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-cang", "malong-peak"], blurb: "The nineteen-peaked green wall of Cangshan, rising above the old town of Dali and Lake Erhai." },
  { name: "Taibai Shan", slug: "taibai-shan", lat: 33.9500, lon: 107.7600, summitM: 3767, prominenceM: 3000, valleyM: 700, range: "Qinling", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-taibai", "batxian-tai"], blurb: "The highest peak of the Qinling, the great mountain wall that divides northern and southern China." },
  { name: "Laojun Shan", slug: "laojun-shan", lat: 26.6500, lon: 99.7200, summitM: 4240, prominenceM: 1200, valleyM: 2000, range: "Yunnan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-laojun"] },
  { name: "Wugong Shan", slug: "wugong-shan", lat: 27.4600, lon: 114.1800, summitM: 1918, prominenceM: 1200, valleyM: 200, range: "Jiangxi", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-wugong"] },
  { name: "Jinggang Shan", slug: "jinggangshan", lat: 26.5700, lon: 114.0800, summitM: 1841, prominenceM: 900, valleyM: 300, range: "Luoxiao Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["mount-jinggang", "wuzhi-peak"] },
  { name: "Tianmen Shan", slug: "tianmen-shan", lat: 29.0500, lon: 110.4800, summitM: 1518, prominenceM: 900, valleyM: 200, range: "Wuling Mountains", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["mount-tianmen", "zhangjiajie-tianmen"], blurb: "The mountain of Heaven's Gate near Zhangjiajie, ringed by cliff-edge walkways and a soaring cable car." },
];
