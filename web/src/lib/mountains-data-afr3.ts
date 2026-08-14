// World-ranges depth — iteration 37: Southern & East Africa. The Drakensberg escarpment beyond
// the cored Mafadi, Injasuti, Champagne Castle and Table Mountain — Giant's Castle, Cathkin and
// Cathedral peaks, Mont-aux-Sources, the Eastern Cape Ben Macdhui, the Karoo/Cape highpoints
// (Compassberg, Seweweekspoortpiek, Matroosberg) and Lesotho's Thaba Putsoa; Namibia's iconic
// Spitzkoppe; the remaining Rwenzori giants (Mount Baker, Emin, Luigi di Savoia); the Ethiopian
// Bale and highlands (Batu, Guna); Kenya's Aberdare (Lesatima, Kinangop); Tanzania's Loolmalasin
// and Rungwe; and Cameroon's Mount Oku. Web-knowledge curated and validated (real names,
// plausible summit coordinates/elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AFR3: Mountain[] = [
  // ---- South Africa & Lesotho — Drakensberg and the Cape ----
  { name: "Giant's Castle", slug: "giants-castle", lat: -29.2833, lon: 29.5333, summitM: 3315, prominenceM: 500, valleyM: 1400, range: "Drakensberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["intabayikonjwa"] },
  { name: "Cathkin Peak", slug: "cathkin-peak", lat: -29.0500, lon: 29.3500, summitM: 3149, prominenceM: 400, valleyM: 1300, range: "Drakensberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["mdedelelo"] },
  { name: "Mont-aux-Sources", slug: "mont-aux-sources", lat: -28.7530, lon: 28.9040, summitM: 3282, prominenceM: 600, valleyM: 1400, range: "Drakensberg", country: "South Africa", countryCode: "ZA", alsoCountryCodes: ["LS"], continent: "Africa", tier: 1, aliases: ["phofung"] },
  { name: "Cathedral Peak", slug: "cathedral-peak", lat: -28.9500, lon: 29.2000, summitM: 3004, prominenceM: 300, valleyM: 1300, range: "Drakensberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["mponjwane"] },
  { name: "Ben Macdhui", slug: "ben-macdhui", lat: -30.6000, lon: 27.9000, summitM: 3001, prominenceM: 900, valleyM: 1600, range: "Drakensberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["ben-macdhui-eastern-cape"] },
  { name: "Compassberg", slug: "compassberg", lat: -31.8000, lon: 24.5500, summitM: 2504, prominenceM: 1500, valleyM: 1200, range: "Sneeuberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["kompasberg"], blurb: "The highest peak of the Eastern Cape, a lone height on the great plateau of the Karoo." },
  { name: "Seweweekspoortpiek", slug: "seweweekspoortpiek", lat: -33.3800, lon: 21.4000, summitM: 2325, prominenceM: 1400, valleyM: 700, range: "Swartberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["seweweekspoort-peak"] },
  { name: "Matroosberg", slug: "matroosberg", lat: -33.3800, lon: 19.6800, summitM: 2249, prominenceM: 1400, valleyM: 700, range: "Hex River Mountains", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, aliases: ["matroosberg-western-cape"] },
  { name: "Spitzkoppe", slug: "spitzkoppe", lat: -21.8300, lon: 15.1940, summitM: 1728, prominenceM: 600, valleyM: 900, range: "Namib", country: "Namibia", countryCode: "NA", continent: "Africa", tier: 2, aliases: ["spitzkop", "matterhorn-of-namibia"], blurb: "The Matterhorn of Namibia, a glowing granite dome rising abruptly from the Namib and etched with ancient San art." },
  { name: "Thaba Putsoa", slug: "thaba-putsoa", lat: -29.5000, lon: 28.1500, summitM: 3096, prominenceM: 700, valleyM: 2000, range: "Maloti Mountains", country: "Lesotho", countryCode: "LS", continent: "Africa", tier: 1, aliases: ["thaba-putsua"] },

  // ---- East Africa — Rwenzori, Ethiopia, Kenya, Tanzania ----
  { name: "Mount Baker", slug: "mount-baker-rwenzori", lat: 0.3600, lon: 29.8720, summitM: 4844, prominenceM: 700, valleyM: 1800, range: "Rwenzori", country: "Uganda", countryCode: "UG", continent: "Africa", tier: 1, aliases: ["kiyanja"] },
  { name: "Mount Namuli", slug: "namuli", lat: -15.3830, lon: 37.0500, summitM: 2419, prominenceM: 1600, valleyM: 700, range: "Mozambique Highlands", country: "Mozambique", countryCode: "MZ", continent: "Africa", tier: 1, aliases: ["mount-namuli"], blurb: "A great granite dome of northern Mozambique, an island of cloud forest and species found nowhere else." },
  { name: "Mount Luigi di Savoia", slug: "mount-luigi-di-savoia", lat: 0.3333, lon: 29.9000, summitM: 4627, prominenceM: 400, valleyM: 1800, range: "Rwenzori", country: "Uganda", countryCode: "UG", continent: "Africa", tier: 1, aliases: ["sella-peak"] },
  { name: "Mount Batu", slug: "batu", lat: 6.9500, lon: 39.7700, summitM: 4307, prominenceM: 1300, valleyM: 3000, range: "Bale Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["mount-batu-bale"] },
  { name: "Mount Guna", slug: "mount-guna", lat: 11.7200, lon: 38.2300, summitM: 4120, prominenceM: 1600, valleyM: 2400, range: "Ethiopian Highlands", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["guna-terara"], blurb: "A high moorland massif of the Ethiopian Highlands, rising near the source lake of the Blue Nile." },
  { name: "Mount Lesatima", slug: "lesatima", lat: -0.3000, lon: 36.6200, summitM: 4001, prominenceM: 1600, valleyM: 2300, range: "Aberdare Range", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 1, aliases: ["ol-doinyo-lesatima", "satima"], blurb: "The highest peak of the Aberdare Range, a moorland summit roamed by the wildlife of central Kenya." },
  { name: "Mount Kinangop", slug: "mount-kinangop", lat: -0.6500, lon: 36.6000, summitM: 3906, prominenceM: 700, valleyM: 2400, range: "Aberdare Range", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 1, aliases: ["kinangop"] },
  { name: "Loolmalasin", slug: "loolmalasin", lat: -3.0500, lon: 35.8000, summitM: 3682, prominenceM: 1900, valleyM: 1500, range: "Crater Highlands", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, aliases: ["mount-loolmalasin"], blurb: "The third-highest mountain in Tanzania, rising green above the Ngorongoro craters in Maasai country." },
  { name: "Rungwe", slug: "rungwe", lat: -9.1300, lon: 33.6700, summitM: 2961, prominenceM: 1600, valleyM: 1000, range: "Southern Highlands", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, aliases: ["mount-rungwe"], blurb: "A forested volcano of Tanzania's Southern Highlands, a green island of rare monkeys and mist." },
  { name: "Mount Oku", slug: "mount-oku", lat: 6.2000, lon: 10.5200, summitM: 3011, prominenceM: 1600, valleyM: 1200, range: "Cameroon Highlands", country: "Cameroon", countryCode: "CM", continent: "Africa", tier: 1, aliases: ["kilum", "mount-kilum"], blurb: "The second-highest mountain in West Africa, a cloud-forest peak alive with birds found nowhere else." },
];
