// World-ranges depth — iteration 27: the Caucasus states and Anatolia — Georgia's
// Svaneti peaks (Kazbek, the twin Ushba, Tetnuldi) beside the already-cored Shkhara,
// the Armenian and Azerbaijani highlands (Kaputjugh, Azhdahak, Shahdagh, Babadag)
// beside the cored Aragats and Bazardüzü, and the mountains of Turkey (Süphan, Kaçkar,
// Erciyes, Cilo, the Taurus peaks) beside the cored Ararat. Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs,
// deduped). No blurb by design; native NAME localization for the nine non-Latin scripts
// is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_CAUC3: Mountain[] = [
  // ---- Georgia (Svaneti & Khevi) ----
  { name: "Kazbek", slug: "kazbek", lat: 42.6960, lon: 44.5170, summitM: 5033, prominenceM: 2353, valleyM: 1800, range: "Caucasus", country: "Georgia", countryCode: "GE", alsoCountryCodes: ["RU"], continent: "Asia", tier: 2, aliases: ["mkinvartsveri", "mount-kazbek"], blurb: "A dormant Caucasus volcano steeped in the Prometheus legend, with the lonely Gergeti church keeping watch at its foot." },
  { name: "Ushba", slug: "ushba", lat: 43.1030, lon: 42.7060, summitM: 4710, prominenceM: 1000, valleyM: 1500, range: "Caucasus", country: "Georgia", countryCode: "GE", continent: "Asia", tier: 2, blurb: "The twin-horned Matterhorn of the Caucasus, looming fierce and beautiful over Svaneti." },
  { name: "Tetnuldi", slug: "tetnuldi", lat: 43.0300, lon: 43.0500, summitM: 4858, prominenceM: 900, valleyM: 1500, range: "Caucasus", country: "Georgia", countryCode: "GE", continent: "Asia", tier: 1, blurb: "A gleaming ice pyramid of the Greater Caucasus above the Svaneti region of Georgia." },
  { name: "Tebulosmta", slug: "tebulosmta", lat: 42.5500, lon: 45.3000, summitM: 4493, prominenceM: 1700, valleyM: 1200, range: "Caucasus", country: "Georgia", countryCode: "GE", alsoCountryCodes: ["RU"], continent: "Asia", tier: 1, blurb: "The highest peak of the eastern Caucasus, a stark tower above the remote valleys of Tusheti." },
  { name: "Chaukhi", slug: "chaukhi", lat: 42.5000, lon: 44.7000, summitM: 3842, prominenceM: 700, valleyM: 1700, range: "Caucasus", country: "Georgia", countryCode: "GE", continent: "Asia", tier: 1, blurb: "A dramatic rock massif of the Georgian Caucasus, sometimes called the Georgian Dolomites." },

  // ---- Armenia ----
  { name: "Kaputjugh", slug: "kaputjugh", lat: 39.3700, lon: 46.0300, summitM: 3906, prominenceM: 1500, valleyM: 1500, range: "Zangezur", country: "Armenia", countryCode: "AM", alsoCountryCodes: ["AZ"], continent: "Asia", tier: 1, blurb: "A pyramidal peak of the Zangezur range, one of the highest in Armenia on the border with Azerbaijan." },
  { name: "Azhdahak", slug: "azhdahak", lat: 40.2800, lon: 44.9800, summitM: 3597, prominenceM: 1200, valleyM: 1900, range: "Geghama", country: "Armenia", countryCode: "AM", continent: "Asia", tier: 1, blurb: "The highest peak of the Geghama range, an extinct volcano with a crater lake and ancient petroglyphs." },

  // ---- Azerbaijan ----
  { name: "Shahdagh", slug: "shahdagh", lat: 41.3000, lon: 48.0000, summitM: 4243, prominenceM: 1300, valleyM: 1500, range: "Caucasus", country: "Azerbaijan", countryCode: "AZ", continent: "Asia", tier: 1, blurb: "A vast limestone massif of the Greater Caucasus, Shahdagh is among the highest peaks in Azerbaijan." },
  { name: "Tufandag", slug: "tufandag", lat: 41.2500, lon: 48.0500, summitM: 4191, prominenceM: 700, valleyM: 1500, range: "Caucasus", country: "Azerbaijan", countryCode: "AZ", continent: "Asia", tier: 1, blurb: "Above Gabala in the Greater Caucasus, Tufandag is home to a modern Azerbaijani ski resort." },
  { name: "Babadag", slug: "babadag", lat: 41.0000, lon: 48.3300, summitM: 3629, prominenceM: 1400, valleyM: 1200, range: "Caucasus", country: "Azerbaijan", countryCode: "AZ", continent: "Asia", tier: 1, blurb: "A sacred pilgrimage peak of the Greater Caucasus in northern Azerbaijan." },

  // ---- Turkey ----
  { name: "Süphan", slug: "suphan", lat: 38.9200, lon: 42.8200, summitM: 4058, prominenceM: 2500, valleyM: 1700, range: "Armenian Highlands", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 2, aliases: ["suphan-dagi"], blurb: "Turkey's second-highest summit, a snow-streaked volcano looming over the shores of Lake Van." },
  { name: "Kaçkar", slug: "kackar", lat: 40.8300, lon: 41.1600, summitM: 3937, prominenceM: 3000, valleyM: 1200, range: "Pontic Mountains", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 2, aliases: ["kackar-dagi"], blurb: "The glaciated high point of the Pontic Mountains, rising through mist above Turkey's lush Black Sea coast." },
  { name: "Erciyes", slug: "erciyes", lat: 38.5300, lon: 35.4500, summitM: 3917, prominenceM: 3000, valleyM: 1050, range: "Central Anatolia", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 2, aliases: ["erciyes-dagi"], blurb: "The snow-capped volcano above Cappadocia, whose ancient ash gave the region its fairy-chimney landscape." },
  { name: "Cilo", slug: "cilo", lat: 37.4400, lon: 44.0000, summitM: 4135, prominenceM: 2400, valleyM: 1500, range: "Taurus", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["uludoruk", "resko"], blurb: "The glaciated crown of the Cilo range in southeastern Türkiye, among the country's last surviving glaciers." },
  { name: "Demirkazık", slug: "demirkazik", lat: 37.8300, lon: 35.1500, summitM: 3756, prominenceM: 2000, valleyM: 1500, range: "Aladağlar", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, blurb: "The highest peak of the Aladağlar, a sheer limestone spire beloved by Türkiye's climbers." },
  { name: "Kızılkaya", slug: "kizilkaya", lat: 37.8000, lon: 35.2000, summitM: 3767, prominenceM: 900, valleyM: 1500, range: "Aladağlar", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, blurb: "Kızılkaya rises from the Aladağlar, a rugged limestone range at the heart of the Turkish Taurus." },
  { name: "Hasan Dağı", slug: "hasan-dagi", lat: 38.1300, lon: 34.1700, summitM: 3253, prominenceM: 1700, valleyM: 1100, range: "Central Anatolia", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, blurb: "A twin-peaked volcano of central Anatolia, perhaps the mountain in the world's oldest landscape painting at Çatalhöyük." },
  { name: "Uludağ", slug: "uludag", lat: 40.0700, lon: 29.2200, summitM: 2543, prominenceM: 1800, valleyM: 200, range: "Uludağ", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["mount-olympus-mysia"], blurb: "The ancient Mysian Olympus above Bursa, today Türkiye's most famous ski mountain." },
  { name: "Munzur", slug: "munzur", lat: 39.3800, lon: 39.4000, summitM: 3463, prominenceM: 1600, valleyM: 1200, range: "Munzur Mountains", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, blurb: "The highest peak of the wild Munzur Mountains, above the sacred springs of Dersim in eastern Türkiye." },
  { name: "Nemrut", slug: "nemrut-bitlis", lat: 38.6500, lon: 42.2300, summitM: 2948, prominenceM: 1000, valleyM: 1700, range: "Armenian Highlands", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 1, aliases: ["nemrut-volcano"], blurb: "A volcano beside Lake Van whose vast caldera cradles one of the world's largest crater lakes." },
];
