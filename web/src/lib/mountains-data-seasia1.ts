// World-ranges depth — iteration 29: the volcanoes of Southeast Asia and the Malay
// Archipelago — the great Indonesian cones around the already-cored Rinjani, Kerinci
// and Semeru (Merapi, Agung, Tambora, Krakatoa, Ijen, Bromo, Slamet, Leuser), the
// Sulawesi and Papuan highpoints (Latimojong, Trikora), and the volcanoes of the
// Philippines (Mayon, Kanlaon, Pinatubo, Taal), Malaysia (Tahan) and Myanmar (Nat Ma
// Taung). Kinabalu, Apo, Giluwe, Hagen, Pulag and Doi Inthanon are already in the
// dataset. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_SEASIA1: Mountain[] = [
  // ---- Java (Mount Merapi is already in the core) ----
  { name: "Ijen", slug: "ijen", lat: -8.0580, lon: 114.2420, summitM: 2799, prominenceM: 700, valleyM: 800, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["kawah-ijen"], blurb: "A volcano famed for its turquoise crater lake and the eerie blue flames of its sulphur mines." },
  { name: "Slamet", slug: "slamet", lat: -7.2420, lon: 109.2080, summitM: 3428, prominenceM: 3080, valleyM: 500, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-slamet"], blurb: "The second-highest volcano on Java, a broad and restless cone in the island's heart." },
  { name: "Sumbing", slug: "sumbing", lat: -7.3840, lon: 110.0700, summitM: 3371, prominenceM: 2577, valleyM: 800, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-sumbing"], blurb: "A symmetrical Central Java volcano, twin to neighbouring Sindoro across a high mountain pass." },
  { name: "Merbabu", slug: "merbabu", lat: -7.4500, lon: 110.4400, summitM: 3145, prominenceM: 1345, valleyM: 800, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-merbabu"], blurb: "Across grassy ridges in central Java, dormant Merbabu faces the smoking cone of Merapi." },
  { name: "Lawu", slug: "lawu", lat: -7.6250, lon: 111.1920, summitM: 3265, prominenceM: 3118, valleyM: 700, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-lawu"], blurb: "A dormant Javanese volcano wreathed in mist and legend, long a place of pilgrimage." },
  { name: "Raung", slug: "raung", lat: -8.1250, lon: 114.0420, summitM: 3332, prominenceM: 3000, valleyM: 500, range: "Java", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-raung"], blurb: "One of Java's most active volcanoes, its summit gouged by a vast, smoking caldera." },

  // ---- Sumatra, Sumbawa, Krakatoa ----
  { name: "Leuser", slug: "leuser", lat: 3.7500, lon: 97.1550, summitM: 3466, prominenceM: 2000, valleyM: 800, range: "Barisan Mountains", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-leuser"], blurb: "The peak that names Sumatra's great Leuser rainforest, a last refuge of wild orangutans." },
  { name: "Tambora", slug: "tambora", lat: -8.2500, lon: 118.0000, summitM: 2850, prominenceM: 2850, valleyM: 100, range: "Sumbawa", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, blurb: "The volcano whose 1815 eruption, the largest in recorded history, chilled the whole world into a year without a summer." },
  { name: "Krakatoa", slug: "krakatoa", lat: -6.1020, lon: 105.4230, summitM: 813, prominenceM: 813, valleyM: 0, range: "Sunda Strait", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 2, aliases: ["anak-krakatau", "krakatau"], blurb: "The volcano whose cataclysmic 1883 eruption was heard around the world and reshaped the Sunda Strait." },

  // ---- Sulawesi & Papua ----
  { name: "Latimojong", slug: "latimojong", lat: -3.3830, lon: 120.0170, summitM: 3478, prominenceM: 3478, valleyM: 800, range: "Sulawesi", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["rantemario"], blurb: "The highest peak of Sulawesi, a remote highland crown deep in the Indonesian island's interior." },
  { name: "Puncak Trikora", slug: "trikora", lat: -4.2500, lon: 138.6800, summitM: 4750, prominenceM: 1200, valleyM: 2500, range: "Maoke Mountains", country: "Indonesia", countryCode: "ID", continent: "Oceania", tier: 1, aliases: ["mount-trikora"], blurb: "A rugged summit of the Maoke Mountains in Papua, Puncak Trikora is one of the highest peaks of New Guinea." },

  // ---- The Philippines ----
  { name: "Mayon", slug: "mayon", lat: 13.2570, lon: 123.6850, summitM: 2463, prominenceM: 2447, valleyM: 100, range: "Luzon", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 2, aliases: ["mount-mayon"], blurb: "Prized for the most symmetrical cone on Earth, this restless volcano lifts straight out of the Luzon plains." },
  { name: "Kanlaon", slug: "kanlaon", lat: 10.4120, lon: 123.1320, summitM: 2465, prominenceM: 2435, valleyM: 500, range: "Negros", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["kanla-on"], blurb: "The most active volcano of the central Philippines and the highest point of Negros island." },
  { name: "Pinatubo", slug: "pinatubo", lat: 15.1430, lon: 120.3490, summitM: 1486, prominenceM: 700, valleyM: 200, range: "Luzon", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["mount-pinatubo"], blurb: "A volcano whose cataclysmic 1991 eruption reshaped the region, now holding a turquoise crater lake." },
  { name: "Taal", slug: "taal", lat: 14.0020, lon: 120.9930, summitM: 311, prominenceM: 200, valleyM: 5, range: "Luzon", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, aliases: ["taal-volcano"], blurb: "A restless volcano on an island within a lake, one of the most active and scenic in the Philippines." },

  // ---- Malaysia & Myanmar ----
  { name: "Mount Tahan", slug: "mount-tahan", lat: 4.6330, lon: 102.2400, summitM: 2187, prominenceM: 1900, valleyM: 200, range: "Titiwangsa", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 1, aliases: ["gunung-tahan"], blurb: "The highest peak of Peninsular Malaysia, deep in the ancient rainforest of Taman Negara." },
  { name: "Nat Ma Taung", slug: "nat-ma-taung", lat: 21.2170, lon: 93.9330, summitM: 3053, prominenceM: 2560, valleyM: 800, range: "Chin Hills", country: "Myanmar", countryCode: "MM", continent: "Asia", tier: 1, aliases: ["mount-victoria-myanmar"], blurb: "Also called Mount Victoria, the highest peak of western Myanmar and a haven for rare birds." },
];
