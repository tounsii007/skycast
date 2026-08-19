// High Asia depth — iteration 6: the Garhwal & Kumaon Himalaya of India (Uttarakhand)
// — the great peaks of the Nanda Devi Sanctuary and the Gangotri group above the
// sources of the Ganges: Kamet, Trisul, the granite spires Shivling, Meru, Thalay
// Sagar and Changabang, plus Chaukhamba, Satopanth, Nilkanth and the Nanda Devi
// satellites. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped). Nanda Devi itself (already in the
// core, now marked India's national peak) is not repeated here. No blurb by design;
// native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_ASIA6: Mountain[] = [
  // ---- Nanda Devi Sanctuary (Kumaon) ----
  { name: "Nanda Devi East", slug: "nanda-devi-east", lat: 30.3700, lon: 80.0000, summitM: 7434, prominenceM: 500, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1, aliases: ["sunanda-devi"] },
  { name: "Trisul", slug: "trisul", lat: 30.3089, lon: 79.7767, summitM: 7120, prominenceM: 1616, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "Named for Shiva's trident, this Garhwal peak was the first summit above 7000 metres ever climbed." },
  { name: "Dunagiri", slug: "dunagiri", lat: 30.5300, lon: 79.9000, summitM: 7066, prominenceM: 700, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Changabang", slug: "changabang", lat: 30.5100, lon: 79.8900, summitM: 6864, prominenceM: 340, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A dazzling tusk of white granite in the Garhwal, the Shining Mountain of legendary hard routes." },
  { name: "Kalanka", slug: "kalanka", lat: 30.5200, lon: 79.9300, summitM: 6931, prominenceM: 420, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Hardeol", slug: "hardeol", lat: 30.4200, lon: 80.0200, summitM: 7151, prominenceM: 680, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Mrigthuni", slug: "mrigthuni", lat: 30.3500, lon: 79.8500, summitM: 6855, prominenceM: 500, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Panwali Dwar", slug: "panwali-dwar", lat: 30.3800, lon: 79.9000, summitM: 6663, prominenceM: 450, valleyM: 2000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },

  // ---- The high Garhwal (Chamoli / Badrinath) ----
  { name: "Kamet", slug: "kamet", lat: 30.9200, lon: 79.5919, summitM: 7756, prominenceM: 2825, valleyM: 3000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A remote Himalayan giant near the Tibetan frontier, second only to Nanda Devi in India's Garhwal." },
  { name: "Mana Peak", slug: "mana-peak", lat: 30.8800, lon: 79.6200, summitM: 7272, prominenceM: 730, valleyM: 3100, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Chaukhamba", slug: "chaukhamba", lat: 30.7500, lon: 79.2800, summitM: 7138, prominenceM: 1594, valleyM: 3000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Satopanth", slug: "satopanth", lat: 30.7800, lon: 79.3000, summitM: 7075, prominenceM: 700, valleyM: 3000, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Nilkanth", slug: "nilkanth", lat: 30.7500, lon: 79.4200, summitM: 6596, prominenceM: 720, valleyM: 3100, range: "Garhwal Himalaya", country: "India", countryCode: "IN", continent: "Asia", tier: 2, aliases: ["neelkanth"], blurb: "A sharply pyramidal peak towering over the holy town of Badrinath, named for the god Shiva." },

  // ---- The Gangotri granite spires ----
  { name: "Shivling", slug: "shivling", lat: 30.8767, lon: 79.0658, summitM: 6543, prominenceM: 630, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A sacred, sharply pointed peak rising above Gaumukh, the icy source of the Ganges." },
  { name: "Meru Peak", slug: "meru-peak", lat: 30.8700, lon: 79.0300, summitM: 6660, prominenceM: 450, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 2, aliases: ["sharks-fin"], blurb: "The Garhwal peak whose Shark's Fin wall became one of mountaineering's greatest prizes." },
  { name: "Thalay Sagar", slug: "thalay-sagar", lat: 30.8500, lon: 79.0500, summitM: 6904, prominenceM: 750, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 2, blurb: "A steep and coveted spire above the Gangotri glacier, one of the Garhwal Himalaya's hardest climbs." },
  { name: "Bhagirathi III", slug: "bhagirathi-iii", lat: 30.8700, lon: 79.0800, summitM: 6454, prominenceM: 400, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "Famed for its sheer west pillar, Bhagirathi III is a granite peak of the Gangotri group and a prize among rock climbers." },
  { name: "Bhrigupanth", slug: "bhrigupanth", lat: 30.8600, lon: 79.0800, summitM: 6772, prominenceM: 500, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
  { name: "Sudarshan Parbat", slug: "sudarshan-parbat", lat: 30.8000, lon: 79.1500, summitM: 6507, prominenceM: 500, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 1, blurb: "Sudarshan Parbat is a shining peak of the Gangotri group, standing above the sacred glacier that feeds the Ganges." },
  { name: "Kedarnath Peak", slug: "kedarnath-peak", lat: 30.7900, lon: 79.0600, summitM: 6940, prominenceM: 750, valleyM: 3100, range: "Gangotri Group", country: "India", countryCode: "IN", continent: "Asia", tier: 1 },
];
