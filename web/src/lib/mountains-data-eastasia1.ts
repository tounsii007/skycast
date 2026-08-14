// World-ranges depth — iteration 33: the great hiking mountains of East Asia beyond the
// national high points already cored (Yu Shan for Taiwan, Hallasan for South Korea). South
// Korea's national-park summits along the Baekdudaegan spine — Jirisan, Seoraksan, Deogyusan,
// Odaesan, Taebaeksan, plus the beloved city and foliage peaks (Bukhansan above Seoul,
// Naejangsan, Mudeungsan, Palgongsan) — and Taiwan's Baiyue giants of the Xueshan and Central
// mountain ranges (Xueshan, Xiuguluan, Nanhu, Dabajian, Qilai, Hehuanshan, Beidawushan).
// Web-knowledge curated and validated (real names, plausible summit coordinates/elevations,
// unique slugs, deduped, no second nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EASTASIA1: Mountain[] = [
  // ---- South Korea — Baekdudaegan national parks ----
  { name: "Jirisan", slug: "jirisan", lat: 35.3372, lon: 127.7306, summitM: 1915, prominenceM: 1712, valleyM: 200, range: "Sobaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-jiri", "cheonwang-jiri"], blurb: "The highest peak of the Korean mainland, a sacred and beloved massif at the heart of Korea's oldest national park." },
  { name: "Seoraksan", slug: "seoraksan", lat: 38.1194, lon: 128.4656, summitM: 1708, prominenceM: 1364, valleyM: 100, range: "Taebaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-seorak", "daecheongbong"] },
  { name: "Deogyusan", slug: "deogyusan", lat: 35.8603, lon: 127.7472, summitM: 1614, prominenceM: 1100, valleyM: 400, range: "Sobaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-deogyu", "hyangjeokbong"] },
  { name: "Taebaeksan", slug: "taebaeksan", lat: 37.0956, lon: 128.9156, summitM: 1567, prominenceM: 900, valleyM: 700, range: "Taebaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-taebaek"] },
  { name: "Odaesan", slug: "odaesan", lat: 37.7947, lon: 128.5433, summitM: 1565, prominenceM: 900, valleyM: 600, range: "Taebaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-odae", "birobong-odae"] },
  { name: "Sobaeksan", slug: "sobaeksan", lat: 36.9569, lon: 128.4853, summitM: 1439, prominenceM: 800, valleyM: 500, range: "Sobaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-sobaek", "birobong-sobaek"] },
  { name: "Gayasan", slug: "gayasan", lat: 35.8250, lon: 128.1206, summitM: 1433, prominenceM: 1000, valleyM: 200, range: "Sobaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-gaya", "sangwangbong"] },
  { name: "Chiaksan", slug: "chiaksan", lat: 37.3714, lon: 128.0503, summitM: 1288, prominenceM: 700, valleyM: 200, range: "Charyeong Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-chiak", "birobong-chiak"] },
  { name: "Palgongsan", slug: "palgongsan", lat: 36.0028, lon: 128.6961, summitM: 1193, prominenceM: 700, valleyM: 100, range: "Palgong", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-palgong", "birobong-palgong"] },
  { name: "Mudeungsan", slug: "mudeungsan", lat: 35.1342, lon: 126.9886, summitM: 1187, prominenceM: 700, valleyM: 100, range: "Honam", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-mudeung", "cheonwangbong-mudeung"] },
  { name: "Songnisan", slug: "songnisan", lat: 36.5406, lon: 127.8203, summitM: 1058, prominenceM: 600, valleyM: 200, range: "Sobaek Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-songni", "cheonwangbong-songni"] },
  { name: "Gyeryongsan", slug: "gyeryongsan", lat: 36.3419, lon: 127.2075, summitM: 845, prominenceM: 500, valleyM: 100, range: "Charyeong Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-gyeryong", "cheonhwangbong"] },
  { name: "Bukhansan", slug: "bukhansan", lat: 37.6589, lon: 126.9779, summitM: 837, prominenceM: 604, valleyM: 50, range: "Gyeonggi", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-bukhan", "baegundae"] },
  { name: "Wolchulsan", slug: "wolchulsan", lat: 34.7661, lon: 126.6975, summitM: 809, prominenceM: 700, valleyM: 20, range: "Honam", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-wolchul", "cheonhwangbong-wolchul"] },
  { name: "Naejangsan", slug: "naejangsan", lat: 35.4869, lon: 126.8892, summitM: 763, prominenceM: 400, valleyM: 100, range: "Noryeong Mountains", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 1, aliases: ["mount-naejang", "sinseonbong"] },

  // ---- Taiwan — Baiyue of the Xueshan and Central Mountain ranges ----
  { name: "Xueshan", slug: "xueshan", lat: 24.3833, lon: 121.2300, summitM: 3886, prominenceM: 2733, valleyM: 800, range: "Xueshan Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["snow-mountain", "hsuehshan", "sylvia"], blurb: "Taiwan's second-highest peak, the Snow Mountain, crowned by glacial cirques from the last ice age." },
  { name: "Mount Xiuguluan", slug: "xiuguluan", lat: 23.4967, lon: 121.0575, summitM: 3825, prominenceM: 1697, valleyM: 800, range: "Central Mountain Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["hsiukuluan", "mount-hsiuguluan"], blurb: "A high summit of Taiwan's Central Mountain Range, deep in the island's wild alpine spine." },
  { name: "Mount Nanhu", slug: "nanhu", lat: 24.3617, lon: 121.4394, summitM: 3742, prominenceM: 1360, valleyM: 800, range: "Central Mountain Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["nanhu-dashan", "mount-nanhudashan"] },
  { name: "Mount Qilai", slug: "qilai", lat: 24.0860, lon: 121.3230, summitM: 3607, prominenceM: 700, valleyM: 800, range: "Central Mountain Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["chilai", "mount-chilai"] },
  { name: "Mount Dabajian", slug: "dabajian", lat: 24.4661, lon: 121.2581, summitM: 3492, prominenceM: 700, valleyM: 800, range: "Xueshan Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["tapachien", "mount-tapachien"] },
  { name: "Hehuanshan", slug: "hehuanshan", lat: 24.1417, lon: 121.2761, summitM: 3417, prominenceM: 500, valleyM: 1200, range: "Central Mountain Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["mount-hehuan", "hohuanshan"] },
  { name: "Beidawushan", slug: "beidawushan", lat: 22.6203, lon: 120.7614, summitM: 3092, prominenceM: 1200, valleyM: 300, range: "Central Mountain Range", country: "Taiwan", countryCode: "TW", continent: "Asia", tier: 1, aliases: ["north-dawu", "mount-beidawu"] },
];
