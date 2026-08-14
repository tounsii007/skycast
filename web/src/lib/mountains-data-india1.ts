// World-ranges depth — iteration 43: peninsular & northeast India, whose ranges had no curated
// peak (the dataset held only Himalayan giants). The Western Ghats and southern hills — Anamudi
// (highest of South India), Meesapulimala, the Nilgiri summits Doddabetta and Mukurthi, Karnataka's
// Mullayanagiri and Kudremukh, Kerala's Chembra, Vellarimala and Agastyamala, and Maharashtra's
// popular Kalsubai trek; the Eastern Ghats (Arma Konda, Deomali, Mahendragiri); the Aravalli
// (Guru Shikhar) and Satpura (Dhupgarh); and the northeastern hill states — Meghalaya's Shillong
// Peak and Nokrek, Mizoram's Phawngpui (Blue Mountain) and Nagaland's Japfü. Web-knowledge curated
// and validated (real names, plausible coordinates/elevations, unique slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_INDIA1: Mountain[] = [
  // ---- Western Ghats & South India ----
  { name: "Anamudi", slug: "anamudi", lat: 10.1700, lon: 77.0600, summitM: 2695, prominenceM: 2479, valleyM: 500, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["ana-mudi"], blurb: "The highest peak in South India, rising over the tea hills of Munnar in the Western Ghats." },
  { name: "Meesapulimala", slug: "meesapulimala", lat: 10.1600, lon: 77.2200, summitM: 2640, prominenceM: 700, valleyM: 500, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["meesapuli"] },
  { name: "Doddabetta", slug: "doddabetta", lat: 11.4000, lon: 76.7400, summitM: 2637, prominenceM: 1400, valleyM: 800, range: "Nilgiri Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["dodabetta"] },
  { name: "Mukurthi", slug: "mukurthi", lat: 11.3700, lon: 76.5300, summitM: 2554, prominenceM: 600, valleyM: 800, range: "Nilgiri Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["mukurthi-peak"] },
  { name: "Vellarimala", slug: "vellarimala", lat: 11.5200, lon: 76.1000, summitM: 2339, prominenceM: 700, valleyM: 500, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["vavul-mala", "vellari-mala"] },
  { name: "Chembra Peak", slug: "chembra-peak", lat: 11.5000, lon: 76.1000, summitM: 2100, prominenceM: 400, valleyM: 700, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["chembra"] },
  { name: "Mullayanagiri", slug: "mullayanagiri", lat: 13.3900, lon: 75.7200, summitM: 1930, prominenceM: 1000, valleyM: 700, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["mullayyanagiri"] },
  { name: "Kudremukh", slug: "kudremukh", lat: 13.1300, lon: 75.2600, summitM: 1894, prominenceM: 1100, valleyM: 400, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["kudremukha"] },
  { name: "Agastyamala", slug: "agastya-mala", lat: 8.6200, lon: 77.2800, summitM: 1868, prominenceM: 1300, valleyM: 300, range: "Western Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["agastyakoodam", "agastya-malai"] },
  { name: "Kalsubai", slug: "kalsubai", lat: 19.6000, lon: 73.7100, summitM: 1646, prominenceM: 1000, valleyM: 500, range: "Sahyadri", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["kalsubai-peak"] },

  // ---- Eastern Ghats ----
  { name: "Arma Konda", slug: "arma-konda", lat: 18.3000, lon: 82.9000, summitM: 1680, prominenceM: 900, valleyM: 500, range: "Eastern Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["jindhagada", "sitammakonda"] },
  { name: "Deomali", slug: "deomali", lat: 18.9000, lon: 82.6800, summitM: 1672, prominenceM: 900, valleyM: 500, range: "Eastern Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["deomali-peak"] },
  { name: "Mahendragiri", slug: "mahendragiri", lat: 18.9700, lon: 84.3700, summitM: 1501, prominenceM: 900, valleyM: 300, range: "Eastern Ghats", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["mahendragiri-odisha"] },

  // ---- Aravalli & Satpura ----
  { name: "Guru Shikhar", slug: "guru-shikhar", lat: 24.6600, lon: 72.7800, summitM: 1722, prominenceM: 1200, valleyM: 300, range: "Aravalli", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["mount-abu", "gurushikhar"] },
  { name: "Dhupgarh", slug: "dhupgarh", lat: 22.4500, lon: 78.3700, summitM: 1350, prominenceM: 700, valleyM: 400, range: "Satpura", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["dhoopgarh", "pachmarhi"] },

  // ---- Northeast India hills ----
  { name: "Japfü", slug: "japfu", lat: 25.6000, lon: 94.1000, summitM: 3048, prominenceM: 1200, valleyM: 700, range: "Naga Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["japfu-peak"] },
  { name: "Phawngpui", slug: "phawngpui", lat: 22.6300, lon: 93.0500, summitM: 2157, prominenceM: 1400, valleyM: 500, range: "Mizo Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["blue-mountain", "phawngpui-blue-mountain"] },
  { name: "Shillong Peak", slug: "shillong-peak", lat: 25.5500, lon: 91.8600, summitM: 1965, prominenceM: 800, valleyM: 500, range: "Khasi Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["shillong"] },
  { name: "Nokrek", slug: "nokrek", lat: 25.4700, lon: 90.3200, summitM: 1412, prominenceM: 700, valleyM: 300, range: "Garo Hills", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["nokrek-peak"] },
];
