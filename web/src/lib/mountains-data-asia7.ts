// High Asia depth — iteration 7: the rest of the Indian Himalaya — Himachal Pradesh
// (Reo Purgyil, Kinnaur Kailash, Deo Tibba, Indrasan), Ladakh & Zanskar (Nun, Kun,
// Stok Kangri, Kang Yatse), Sikkim (Siniolchu, Pauhunri, Kangchengyao) and Arunachal
// (Kangto, Gorichen). Web-knowledge curated and validated (real names, plausible
// summit coordinates/elevations, unique slugs, deduped). No blurb by design; native
// NAME localization for the nine non-Latin scripts is in mountains-l10n.ts. No
// nationalPeak (IN's is Nanda Devi).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA7: Mountain[] = [
  // ---- Ladakh & Zanskar ----
  { name: "Nun", slug: "nun", lat: 33.9800, lon: 76.0200, summitM: 7135, prominenceM: 2404, valleyM: 3500, range: "Zanskar Range", country: "India", countryCode: "IN", continent: "Asia", tier: 2, aliases: ["nun-kun"], blurb: "One of the highest peaks lying entirely within India, crowning the Nun-Kun massif of the Zanskar Range." },
  { name: "Kun", slug: "kun", lat: 34.0000, lon: 76.0500, summitM: 7077, prominenceM: 700, valleyM: 3500, range: "Zanskar Range", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Stok Kangri", slug: "stok-kangri", lat: 34.0000, lon: 77.5000, summitM: 6153, prominenceM: 1253, valleyM: 3500, range: "Ladakh Range", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A high trekking peak above Leh in Ladakh, long a favourite first Himalayan summit." },
  { name: "Kang Yatse", slug: "kang-yatse", lat: 33.8000, lon: 77.6000, summitM: 6400, prominenceM: 750, valleyM: 3800, range: "Zanskar Range", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A twin-summited peak above the Markha valley in Ladakh, a popular high climb reached from Leh." },
  { name: "Mentok Kangri", slug: "mentok-kangri", lat: 33.0000, lon: 78.3000, summitM: 6250, prominenceM: 600, valleyM: 4500, range: "Rupshu", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A high trekking peak above the salt lake of Tso Moriri in the remote Rupshu highlands of Ladakh." },

  // ---- Himachal Pradesh ----
  { name: "Reo Purgyil", slug: "reo-purgyil", lat: 31.9500, lon: 78.7200, summitM: 6816, prominenceM: 1922, valleyM: 2800, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["leo-pargial"] },
  { name: "Manirang", slug: "manirang", lat: 32.0000, lon: 78.3000, summitM: 6593, prominenceM: 1500, valleyM: 2800, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A high Himalayan peak of Himachal Pradesh, watching over the old trade route between Spiti and Kinnaur." },
  { name: "Kinnaur Kailash", slug: "kinnaur-kailash", lat: 31.5500, lon: 78.4200, summitM: 6050, prominenceM: 1400, valleyM: 2600, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A sacred Himalayan peak of Kinnaur, revered as an abode of Shiva and circled by a demanding pilgrim trek." },
  { name: "Shilla", slug: "shilla", lat: 32.0000, lon: 78.4000, summitM: 6132, prominenceM: 700, valleyM: 3500, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "Shilla, in the Spiti Himalaya, was once wrongly believed to be among the highest summits ever climbed." },
  { name: "Deo Tibba", slug: "deo-tibba", lat: 32.2000, lon: 77.5000, summitM: 6001, prominenceM: 900, valleyM: 2000, range: "Pir Panjal", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A dome-shaped snow peak above Manali, long a favourite among Himalayan mountaineers." },
  { name: "Indrasan", slug: "indrasan", lat: 32.2000, lon: 77.5500, summitM: 6221, prominenceM: 1000, valleyM: 2000, range: "Pir Panjal", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A steep and challenging peak of the Pir Panjal, rising sharply above the Kullu valley." },
  { name: "Hanuman Tibba", slug: "hanuman-tibba", lat: 32.3000, lon: 77.1000, summitM: 5928, prominenceM: 800, valleyM: 2000, range: "Pir Panjal", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "A striking snow peak of the Pir Panjal, watching over the Solang valley near Manali." },
  { name: "Mulkila", slug: "mulkila", lat: 32.5000, lon: 77.4000, summitM: 6517, prominenceM: 900, valleyM: 3000, range: "Lahaul", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "Above the Chandra valley in the Lahaul Himalaya, glaciated Mulkila is a prized mountaineering objective." },

  // ---- Sikkim ----
  { name: "Siniolchu", slug: "siniolchu", lat: 27.7500, lon: 88.3000, summitM: 6888, prominenceM: 700, valleyM: 2000, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A slender ice peak in Sikkim, once called one of the most beautiful mountains in the world." },
  { name: "Pauhunri", slug: "pauhunri", lat: 27.9000, lon: 88.7500, summitM: 7128, prominenceM: 1200, valleyM: 3500, range: "Himalaya", country: "India", countryCode: "IN", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Kangchengyao", slug: "kangchengyao", lat: 27.9800, lon: 88.7000, summitM: 6889, prominenceM: 700, valleyM: 3500, range: "Himalaya", country: "India", countryCode: "IN", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Rathong", slug: "rathong", lat: 27.6000, lon: 88.1000, summitM: 6678, prominenceM: 500, valleyM: 2500, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Simvo", slug: "simvo", lat: 27.7300, lon: 88.2800, summitM: 6812, prominenceM: 600, valleyM: 2000, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },

  // ---- Arunachal Pradesh ----
  { name: "Kangto", slug: "kangto", lat: 27.8600, lon: 92.5200, summitM: 7060, prominenceM: 2195, valleyM: 1500, range: "Himalaya", country: "India", countryCode: "IN", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Gorichen", slug: "gorichen", lat: 27.7000, lon: 92.3000, summitM: 6488, prominenceM: 1400, valleyM: 1500, range: "Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "One of the highest peaks of Arunachal Pradesh, a sacred Himalayan giant of India's far northeast." },
];
