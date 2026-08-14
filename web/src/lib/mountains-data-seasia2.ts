// World-ranges depth — iteration 35: more of the Malay Archipelago's volcanoes and highlands,
// deepening Indonesia, Malaysia and the Philippines beyond the peaks already cored. Indonesia's
// classic climbs — Bali's sacred Agung, West Java's Gede, Pangrango and Ciremai, Sumatra's
// Sinabung, Marapi and Dempo, East Java's Arjuno and Papandayan, Flores' colour-lake Kelimutu,
// Sulawesi's Bawakaraeng and Ternate's Gamalama — plus Malaysia's Borneo and peninsular giants
// (Trusmadi, Murud, Mulu, Korbu) and the Philippine highpoints (Dulang-dulang, Halcon,
// Guiting-Guiting, Banahaw, Ragang, Matutum). Web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped, no second nationalPeak/country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_SEASIA2: Mountain[] = [
  // ---- Indonesia ----
  { name: "Agung", slug: "agung", lat: -8.3430, lon: 115.5080, summitM: 3031, prominenceM: 3031, valleyM: 100, range: "Bali", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-agung", "mount-agung"], blurb: "Bali's sacred and highest peak, an active volcano watched over by the mother temple of Besakih." },
  { name: "Ciremai", slug: "ciremai", lat: -6.8920, lon: 108.4000, summitM: 3078, prominenceM: 2925, valleyM: 200, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-ciremai", "cereme"], blurb: "The highest mountain in West Java, a lone stratovolcano rising above the coastal plains." },
  { name: "Arjuno", slug: "arjuno", lat: -7.7250, lon: 112.5890, summitM: 3339, prominenceM: 2107, valleyM: 500, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["arjuno-welirang", "gunung-arjuno"], blurb: "A dormant East Java volcano whose forested slopes hide ancient Hindu temples." },
  { name: "Pangrango", slug: "pangrango", lat: -6.7800, lon: 106.9600, summitM: 3019, prominenceM: 1400, valleyM: 500, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-pangrango"] },
  { name: "Gede", slug: "gede", lat: -6.7870, lon: 106.9820, summitM: 2958, prominenceM: 600, valleyM: 500, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-gede"] },
  { name: "Papandayan", slug: "papandayan", lat: -7.3200, lon: 107.7300, summitM: 2665, prominenceM: 1000, valleyM: 700, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-papandayan"] },
  { name: "Dempo", slug: "dempo", lat: -4.0300, lon: 103.1300, summitM: 3142, prominenceM: 2762, valleyM: 700, range: "Barisan Mountains", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-dempo"], blurb: "The highest peak of South Sumatra, an active volcano cradling a vivid crater lake." },
  { name: "Marapi", slug: "marapi-sumatra", lat: -0.3810, lon: 100.4730, summitM: 2891, prominenceM: 1949, valleyM: 500, range: "Barisan Mountains", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-marapi", "marapi-west-sumatra"], blurb: "One of Sumatra's most active volcanoes, a smoking cone above the Minangkabau highlands." },
  { name: "Sinabung", slug: "sinabung", lat: 3.1700, lon: 98.3920, summitM: 2460, prominenceM: 1700, valleyM: 900, range: "Barisan Mountains", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-sinabung"] },
  { name: "Bawakaraeng", slug: "bawakaraeng", lat: -5.3100, lon: 119.9300, summitM: 2830, prominenceM: 1900, valleyM: 700, range: "Sulawesi", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-bawakaraeng"], blurb: "A sacred peak of South Sulawesi, a pilgrimage destination whose name means Mouth of the Lord." },
  { name: "Kelimutu", slug: "kelimutu", lat: -8.7700, lon: 121.8200, summitM: 1639, prominenceM: 700, valleyM: 400, range: "Flores", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-kelimutu"] },
  { name: "Gamalama", slug: "gamalama", lat: 0.8000, lon: 127.3300, summitM: 1715, prominenceM: 1715, valleyM: 0, range: "Ternate", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-gamalama"] },

  // ---- Malaysia — Borneo & the Peninsula ----
  { name: "Trusmadi", slug: "trusmadi", lat: 5.5500, lon: 116.5000, summitM: 2642, prominenceM: 1642, valleyM: 400, range: "Crocker Range", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 1, aliases: ["gunung-trusmadi"] },
  { name: "Murud", slug: "murud", lat: 3.9000, lon: 115.5000, summitM: 2424, prominenceM: 2130, valleyM: 500, range: "Kelabit Highlands", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 1, aliases: ["gunung-murud"], blurb: "The highest peak of Sarawak, a remote summit above the misty Kelabit Highlands of Borneo." },
  { name: "Mulu", slug: "mulu", lat: 4.0450, lon: 114.9400, summitM: 2376, prominenceM: 2138, valleyM: 100, range: "Sarawak", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 1, aliases: ["gunung-mulu"], blurb: "The sandstone peak of Borneo's Gunung Mulu park, a UNESCO wilderness of vast caves and razor pinnacles." },
  { name: "Korbu", slug: "korbu", lat: 4.6800, lon: 101.2900, summitM: 2183, prominenceM: 1276, valleyM: 300, range: "Titiwangsa", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 1, aliases: ["gunung-korbu"] },

  // ---- The Philippines ----
  { name: "Dulang-dulang", slug: "dulang-dulang", lat: 8.1200, lon: 124.9200, summitM: 2941, prominenceM: 700, valleyM: 900, range: "Kitanglad", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["d2", "mount-dulang-dulang"] },
  { name: "Mount Ragang", slug: "ragang", lat: 7.6800, lon: 124.5000, summitM: 2815, prominenceM: 2000, valleyM: 400, range: "Mindanao", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["piapayungan", "mount-ragang-lanao"], blurb: "An active volcano deep in Mindanao, one of the highest and least-visited peaks of the Philippines." },
  { name: "Mount Halcon", slug: "halcon", lat: 13.2800, lon: 121.0000, summitM: 2582, prominenceM: 2582, valleyM: 200, range: "Mindoro", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["mount-halcon-mindoro"], blurb: "The highest and wildest peak of Mindoro, a rugged, rarely climbed summit in the Philippines." },
  { name: "Mount Matutum", slug: "matutum", lat: 6.3600, lon: 125.0800, summitM: 2286, prominenceM: 1700, valleyM: 300, range: "Mindanao", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["mount-matutum-cotabato"] },
  { name: "Mount Banahaw", slug: "banahaw", lat: 14.0700, lon: 121.4900, summitM: 2170, prominenceM: 1900, valleyM: 200, range: "Luzon", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["mount-banahaw-quezon"], blurb: "A holy volcano of Luzon, long a place of pilgrimage and mystic devotion in the Philippines." },
  { name: "Guiting-Guiting", slug: "guiting-guiting", lat: 12.4200, lon: 122.5500, summitM: 2058, prominenceM: 2058, valleyM: 50, range: "Sibuyan", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["g2", "mount-guiting-guiting"], blurb: "A saw-toothed peak on the wild island of Sibuyan, famed as one of the Philippines' most treacherous climbs." },
];
