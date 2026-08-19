// World-ranges depth — iteration 39: mainland Southeast Asia, deepening Vietnam, Thailand,
// Myanmar, Laos and Cambodia far beyond their single cored national high points (Fansipan, Doi
// Inthanon, Hkakabo Razi, Phou Bia, Phnom Aural). Vietnam's Hoang Lien Son trekking peaks
// (Putaleng, Ky Quan San, Ta Xua) and Central Highlands (Ngoc Linh, Chu Yang Sin, Lang Biang);
// Thailand's Chiang Mai and southern summits (Pha Hom Pok, Chiang Dao, Suthep, Phu Kradueng,
// Doi Pui, Khao Luang); Myanmar's Gamlang Razi, Saramati, Loi Leng and the pilgrimage volcano
// Popa; Laos' Phou Xai Lai Leng and Phou Louey; Cambodia's Cardamoms (Samkos, Bokor).
// Web-knowledge curated and validated (real names, plausible summit coordinates/elevations,
// unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_SEASIA3: Mountain[] = [
  // ---- Vietnam ----
  { name: "Putaleng", slug: "putaleng", lat: 22.4200, lon: 103.4800, summitM: 3049, prominenceM: 800, valleyM: 500, range: "Hoang Lien Son", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["pu-ta-leng"], blurb: "A rhododendron-clad summit of the Hoang Lien Son, Putaleng is Vietnam's third-highest peak." },
  { name: "Ky Quan San", slug: "ky-quan-san", lat: 22.6000, lon: 103.6000, summitM: 3046, prominenceM: 700, valleyM: 500, range: "Hoang Lien Son", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["bach-moc-luong-tu"], blurb: "Famed for the grassy Bach Moc ridge and its seas of cloud, Ky Quan San is one of northern Vietnam's high summits." },
  { name: "Ta Xua", slug: "ta-xua", lat: 21.2500, lon: 104.5000, summitM: 2865, prominenceM: 900, valleyM: 600, range: "Hoang Lien Son", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["ta-xua-son-la"], blurb: "A ridge of northern Vietnam famed for its rolling seas of cloud, a magnet for hikers and photographers." },
  { name: "Ngoc Linh", slug: "ngoc-linh", lat: 15.0700, lon: 107.9800, summitM: 2598, prominenceM: 1700, valleyM: 500, range: "Annamite Range", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["ngok-linh"], blurb: "The highest peak of Vietnam's central Annamite range, famed for the rare ginseng on its slopes." },
  { name: "Chu Yang Sin", slug: "chu-yang-sin", lat: 12.4000, lon: 108.3500, summitM: 2442, prominenceM: 1500, valleyM: 700, range: "Central Highlands", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["chuyangsin"], blurb: "The highest peak of Vietnam's Central Highlands, a misty forest summit above the coffee country." },
  { name: "Lang Biang", slug: "lang-biang", lat: 12.0500, lon: 108.4400, summitM: 2167, prominenceM: 700, valleyM: 1400, range: "Central Highlands", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 1, aliases: ["langbiang", "lam-vien"], blurb: "The mountain watching over Da Lat, steeped in a local legend of star-crossed lovers." },

  // ---- Thailand ----
  { name: "Doi Pha Hom Pok", slug: "doi-pha-hom-pok", lat: 20.0500, lon: 99.1400, summitM: 2296, prominenceM: 1200, valleyM: 500, range: "Daen Lao Range", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["pha-hom-pok"], blurb: "A cool cloud-forest peak near the Myanmar border, Doi Pha Hom Pok is Thailand's second-highest mountain." },
  { name: "Doi Luang Chiang Dao", slug: "doi-chiang-dao", lat: 19.4000, lon: 98.9200, summitM: 2225, prominenceM: 1700, valleyM: 400, range: "Daen Lao Range", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["chiang-dao", "doi-chiangdao"], blurb: "A dramatic limestone massif north of Chiang Mai, one of Thailand's highest and most striking peaks." },
  { name: "Khao Luang", slug: "khao-luang", lat: 8.5000, lon: 99.7500, summitM: 1835, prominenceM: 1700, valleyM: 100, range: "Nakhon Si Thammarat", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["khao-luang-nakhon"], blurb: "The highest peak of southern Thailand, a cloud-wrapped rainforest summit on the Malay Peninsula." },
  { name: "Doi Suthep", slug: "doi-suthep", lat: 18.8000, lon: 98.9000, summitM: 1676, prominenceM: 700, valleyM: 300, range: "Thanon Thong Chai", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["doi-pui", "suthep"], blurb: "The temple-crowned mountain overlooking Chiang Mai, one of Thailand's most sacred summits." },
  { name: "Phu Kradueng", slug: "phu-kradueng", lat: 16.8700, lon: 101.7800, summitM: 1316, prominenceM: 800, valleyM: 300, range: "Phetchabun Mountains", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["phu-kradung"], blurb: "A flat-topped plateau mountain of Loei, a beloved national park famed for its maples and pine forest." },
  { name: "Khao Chamao", slug: "khao-chamao", lat: 12.9500, lon: 101.6500, summitM: 1024, prominenceM: 700, valleyM: 100, range: "Eastern Thailand", country: "Thailand", countryCode: "TH", continent: "Asia", tier: 1, aliases: ["khao-chamao-khao-wong"], blurb: "A forested national-park mountain of eastern Thailand, known for its waterfalls and wild fruit trees." },

  // ---- Myanmar ----
  { name: "Gamlang Razi", slug: "gamlang-razi", lat: 28.1500, lon: 97.3500, summitM: 5870, prominenceM: 1200, valleyM: 1500, range: "Hkakabo Range", country: "Myanmar", countryCode: "MM", continent: "Asia", tier: 1, aliases: ["gamlang"], blurb: "A remote glaciated peak of far northern Myanmar, by some measures the country's highest." },
  { name: "Saramati", slug: "saramati", lat: 25.7300, lon: 95.0300, summitM: 3826, prominenceM: 2500, valleyM: 800, range: "Naga Hills", country: "Myanmar", countryCode: "MM", alsoCountryCodes: ["IN"], continent: "Asia", tier: 1, aliases: ["mount-saramati"], blurb: "The high point of the Naga Hills, a forested summit on the border of India and Myanmar." },
  { name: "Loi Leng", slug: "loi-leng", lat: 22.2500, lon: 98.0000, summitM: 2673, prominenceM: 1500, valleyM: 900, range: "Shan Hills", country: "Myanmar", countryCode: "MM", continent: "Asia", tier: 1, aliases: ["loi-pangnao"], blurb: "The highest peak of the Shan Hills, a remote highland crown in eastern Myanmar." },
  { name: "Mount Popa", slug: "mount-popa", lat: 20.8700, lon: 95.2500, summitM: 1518, prominenceM: 1100, valleyM: 200, range: "Central Myanmar", country: "Myanmar", countryCode: "MM", continent: "Asia", tier: 2, aliases: ["popa", "taung-ma-gyi"], blurb: "An extinct volcano beside the cliff-top monastery of Taung Kalat, revered as the home of Myanmar's guardian spirits." },

  // ---- Laos ----
  { name: "Phou Xai Lai Leng", slug: "phou-xai-lai-leng", lat: 19.2000, lon: 104.1500, summitM: 2720, prominenceM: 1600, valleyM: 700, range: "Annamite Range", country: "Laos", countryCode: "LA", alsoCountryCodes: ["VN"], continent: "Asia", tier: 1, aliases: ["phou-xailaileng"], blurb: "The highest peak of Laos, a remote forested summit on the Annamite crest bordering Vietnam." },
  { name: "Phou Louey", slug: "phou-louey", lat: 20.2000, lon: 103.2500, summitM: 2257, prominenceM: 1200, valleyM: 800, range: "Northern Laos", country: "Laos", countryCode: "LA", continent: "Asia", tier: 1, aliases: ["nam-et-phou-louey"], blurb: "At the heart of a vast protected area in northern Laos, forested Phou Louey is a stronghold of clouded leopards." },

  // ---- Cambodia ----
  { name: "Phnom Samkos", slug: "phnom-samkos", lat: 12.0500, lon: 103.0500, summitM: 1717, prominenceM: 1200, valleyM: 200, range: "Cardamom Mountains", country: "Cambodia", countryCode: "KH", continent: "Asia", tier: 1, aliases: ["samkos"], blurb: "Deep in the wild rainforest of the Cardamom Mountains, Phnom Samkos is Cambodia's second-highest peak." },
  { name: "Phnom Bokor", slug: "phnom-bokor", lat: 10.6300, lon: 104.0300, summitM: 1081, prominenceM: 900, valleyM: 50, range: "Elephant Mountains", country: "Cambodia", countryCode: "KH", continent: "Asia", tier: 1, aliases: ["bokor"], blurb: "A misty plateau of the Elephant Mountains above Kampot, dotted with an old French hill station." },
];
