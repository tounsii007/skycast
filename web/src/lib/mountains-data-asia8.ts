// High Asia depth — iteration 8: the Tibetan Himalaya and the sacred peaks of the
// Tibetan Plateau (China) — Mount Kailash and Gurla Mandhata in the far west, the
// Tibetan-side seven-thousanders behind Shishapangma (Molamenqing, Porong Ri, Labuche
// Kang), the Lhasa-region giants (Noijin Kangsang, Nyenchen Tanglha), Kula Kangri and
// Karjiang on the Bhutan rim, Chomo Lonzo behind Makalu, and the sacred Kawagarbo,
// Anyemaqen and Yading peaks. Web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped; Namcha Barwa is
// already in the core). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA8: Mountain[] = [
  // ---- Far-western Tibet: the sacred peaks ----
  { name: "Mount Kailash", slug: "mount-kailash", lat: 31.0672, lon: 81.3119, summitM: 6638, prominenceM: 1319, valleyM: 4600, range: "Kailas Range", country: "China", countryCode: "CN", continent: "Asia", tier: 3, aliases: ["kailash", "kang-rinpoche", "gang-rinpoche"], blurb: "Sacred to four faiths and never once climbed, this pyramidal Tibetan peak is circled on foot by pilgrims from across Asia." },
  { name: "Gurla Mandhata", slug: "gurla-mandhata", lat: 30.4400, lon: 81.3000, summitM: 7694, prominenceM: 2788, valleyM: 4600, range: "Nalakankar", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["naimonanyi"] },

  // ---- The eastern Himalaya syntaxis ----
  { name: "Gyala Peri", slug: "gyala-peri", lat: 29.8200, lon: 94.9800, summitM: 7294, prominenceM: 2942, valleyM: 2900, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Chomo Lonzo", slug: "chomo-lonzo", lat: 27.9300, lon: 87.1100, summitM: 7804, prominenceM: 590, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },

  // ---- Behind Shishapangma ----
  { name: "Molamenqing", slug: "molamenqing", lat: 28.3500, lon: 85.8100, summitM: 7703, prominenceM: 430, valleyM: 4300, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["phola-gangchen"] },
  { name: "Porong Ri", slug: "porong-ri", lat: 28.3900, lon: 85.7200, summitM: 7292, prominenceM: 550, valleyM: 4300, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Labuche Kang", slug: "labuche-kang", lat: 28.3000, lon: 86.3500, summitM: 7367, prominenceM: 1957, valleyM: 4300, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Lhagoi Kangri", slug: "lhagoi-kangri", lat: 28.9000, lon: 86.5000, summitM: 6457, prominenceM: 700, valleyM: 4600, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1, blurb: "A glaciated peak of the Tibetan Himalaya, rising over the high plateau north of the main range." },

  // ---- The Lhasa & Nyainqentanglha region ----
  { name: "Noijin Kangsang", slug: "noijin-kangsang", lat: 29.0000, lon: 90.1800, summitM: 7206, prominenceM: 2160, valleyM: 4400, range: "Lhagoi Kangri", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },
  { name: "Nyenchen Tanglha", slug: "nyenchen-tanglha", lat: 30.3800, lon: 90.5600, summitM: 7162, prominenceM: 2540, valleyM: 4500, range: "Nyenchen Tanglha", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["nyainqentanglha"] },
  { name: "Lunpo Gangri", slug: "lunpo-gangri", lat: 30.5000, lon: 86.4000, summitM: 7095, prominenceM: 1730, valleyM: 4600, range: "Gangdise", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },

  // ---- The Bhutan rim (Lhozhag) ----
  { name: "Kula Kangri", slug: "kula-kangri", lat: 28.2300, lon: 90.6100, summitM: 7538, prominenceM: 1650, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", alsoCountryCodes: ["BT"], continent: "Asia", tier: 1 },
  { name: "Karjiang", slug: "karjiang", lat: 28.1600, lon: 90.6500, summitM: 7221, prominenceM: 900, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", alsoCountryCodes: ["BT"], continent: "Asia", tier: 1 },
  { name: "Kangphu Kang", slug: "kangphu-kang", lat: 28.1200, lon: 90.1500, summitM: 7212, prominenceM: 900, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", alsoCountryCodes: ["BT"], continent: "Asia", tier: 1 },
  { name: "Jieqinnalagangri", slug: "jieqinnalagangri", lat: 28.2000, lon: 90.2000, summitM: 7018, prominenceM: 700, valleyM: 4000, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1 },

  // ---- Sacred peaks of the eastern plateau ----
  { name: "Kawagarbo", slug: "kawagarbo", lat: 28.4500, lon: 98.6800, summitM: 6740, prominenceM: 2680, valleyM: 2000, range: "Meili Xueshan", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["meili-xueshan", "kawadgarbo"], blurb: "A sacred, still-unclimbed pyramid in Yunnan, among the holiest peaks in Tibetan Buddhism." },
  { name: "Anyemaqen", slug: "anyemaqen", lat: 34.8000, lon: 99.4000, summitM: 6282, prominenceM: 2402, valleyM: 3700, range: "Amne Machin", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["amne-machin", "amnye-machen"], blurb: "A sacred Tibetan massif in Qinghai, once rumoured to rival Everest and still circled by pilgrims." },
  { name: "Xiannairi", slug: "xiannairi", lat: 28.4000, lon: 100.3000, summitM: 6032, prominenceM: 1000, valleyM: 2900, range: "Yading", country: "China", countryCode: "CN", continent: "Asia", tier: 2, aliases: ["chenrezig", "xiannairi-yading"], blurb: "A sacred snow peak of Yading in Sichuan, revered by Tibetans as the bodhisattva Chenrezig." },

  // ---- Tian Shan foreland (Xinjiang) ----
  { name: "Bogda Peak", slug: "bogda-peak", lat: 43.8100, lon: 88.3400, summitM: 5445, prominenceM: 4053, valleyM: 1900, range: "Tian Shan", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["bogda-feng"], blurb: "A sacred, glacier-hung peak of the eastern Tian Shan, towering above the Heavenly Lake of Xinjiang." },
];
