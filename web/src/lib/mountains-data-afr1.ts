// World-ranges depth — iteration 28: the mountains of Africa beyond the cored highpoints
// — the Rwenzori and Virunga volcanoes of the Albertine Rift (Mikeno, Speke, Emin,
// Gessi, Muhabura, Bisoke, Sabyinyo), the Ethiopian highlands (Tullu Dimtu, Bwahit,
// Abuna Yosef), the East African volcanoes (Ol Doinyo Lengai, Hanang), the Atlas
// (M'Goun, Ayachi), the Algerian ranges and the Drakensberg (Mafadi — South Africa's
// national high point — Injasuti, Champagne Castle). Kilimanjaro, Mount Kenya, Karisimbi,
// Nyiragongo, Elgon, Tahat are already in the dataset. Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AFR1: Mountain[] = [
  // ---- The Albertine Rift (Rwenzori & Virunga) ----
  { name: "Mikeno", slug: "mikeno", lat: 1.4670, lon: 29.4400, summitM: 4437, prominenceM: 700, valleyM: 2000, range: "Virunga", country: "DR Congo", countryCode: "CD", continent: "Africa", tier: 1, blurb: "A steep volcanic peak of the Virunga, a stronghold of the endangered mountain gorilla." },
  { name: "Mount Speke", slug: "mount-speke", lat: 0.4000, lon: 29.8800, summitM: 4890, prominenceM: 800, valleyM: 2000, range: "Rwenzori", country: "Uganda", countryCode: "UG", alsoCountryCodes: ["CD"], continent: "Africa", tier: 1, blurb: "On the Congo border in the Rwenzori, the Mountains of the Moon, Mount Speke is the range's second-highest massif." },
  { name: "Mount Emin", slug: "mount-emin", lat: 0.4000, lon: 29.8500, summitM: 4798, prominenceM: 700, valleyM: 2000, range: "Rwenzori", country: "DR Congo", countryCode: "CD", alsoCountryCodes: ["UG"], continent: "Africa", tier: 1, blurb: "Mount Emin carries glaciers on the Congo side of the Rwenzori, the Mountains of the Moon." },
  { name: "Mount Gessi", slug: "mount-gessi", lat: 0.4200, lon: 29.9000, summitM: 4715, prominenceM: 500, valleyM: 2000, range: "Rwenzori", country: "Uganda", countryCode: "UG", alsoCountryCodes: ["CD"], continent: "Africa", tier: 1, blurb: "Twin-summited Mount Gessi stands deep in the northern Rwenzori, the Mountains of the Moon." },
  { name: "Muhabura", slug: "muhabura", lat: 1.3800, lon: 29.6800, summitM: 4127, prominenceM: 1500, valleyM: 2000, range: "Virunga", country: "Rwanda", countryCode: "RW", alsoCountryCodes: ["UG"], continent: "Africa", tier: 1, blurb: "The Guide of the Virunga volcanoes, a conical peak on the Rwanda–Uganda border crowned by a small crater lake." },
  { name: "Bisoke", slug: "bisoke", lat: 1.4600, lon: 29.4900, summitM: 3711, prominenceM: 500, valleyM: 2500, range: "Virunga", country: "Rwanda", countryCode: "RW", alsoCountryCodes: ["CD"], continent: "Africa", tier: 1, aliases: ["visoke"], blurb: "A volcano of the Virunga crowned by a wide crater lake, on the Rwanda-Congo border." },
  { name: "Sabyinyo", slug: "sabyinyo", lat: 1.3800, lon: 29.5900, summitM: 3669, prominenceM: 700, valleyM: 2500, range: "Virunga", country: "Rwanda", countryCode: "RW", alsoCountryCodes: ["UG", "CD"], continent: "Africa", tier: 1, blurb: "A jagged volcano where the borders of Rwanda, Uganda and Congo meet, in the heart of gorilla country." },

  // ---- The Ethiopian highlands ----
  { name: "Tullu Dimtu", slug: "tullu-dimtu", lat: 6.8500, lon: 39.8800, summitM: 4377, prominenceM: 1500, valleyM: 3000, range: "Bale Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, blurb: "The second-highest peak of Ethiopia, a vast Afro-alpine moorland roamed by the rare Ethiopian wolf." },
  { name: "Mount Bwahit", slug: "mount-bwahit", lat: 13.2200, lon: 38.2500, summitM: 4437, prominenceM: 700, valleyM: 3000, range: "Simien Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, blurb: "On the great escarpment of the Simien Mountains, Mount Bwahit is the second-highest peak in Ethiopia." },
  { name: "Abuna Yosef", slug: "abuna-yosef", lat: 12.1300, lon: 39.2000, summitM: 4260, prominenceM: 1400, valleyM: 3000, range: "Ethiopian Highlands", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, blurb: "Above Lalibela in the Ethiopian Highlands, Abuna Yosef provides habitat for the endangered Ethiopian wolf." },

  // ---- The East African volcanoes ----
  { name: "Ol Doinyo Lengai", slug: "ol-doinyo-lengai", lat: -2.7640, lon: 35.9140, summitM: 2962, prominenceM: 1600, valleyM: 600, range: "Gregory Rift", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 2, blurb: "The Maasai Mountain of God, the only volcano on Earth to erupt cool, black carbonatite lava." },
  { name: "Mount Hanang", slug: "mount-hanang", lat: -4.4330, lon: 35.4050, summitM: 3420, prominenceM: 1500, valleyM: 1500, range: "Gregory Rift", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, blurb: "An isolated extinct volcano of northern Tanzania, a sacred landmark of the Barbaig herders." },

  // ---- The Atlas & Algerian ranges ----
  { name: "M'Goun", slug: "mgoun", lat: 31.5170, lon: -6.4170, summitM: 4071, prominenceM: 1600, valleyM: 1800, range: "Atlas Mountains", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["ighil-mgoun"], blurb: "The second-highest summit of Morocco, a long high ridge deep in the central High Atlas." },
  { name: "Jebel Ayachi", slug: "jebel-ayachi", lat: 32.4700, lon: -4.9500, summitM: 3757, prominenceM: 1900, valleyM: 1500, range: "Atlas Mountains", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, blurb: "A long, snow-crested ridge of the eastern High Atlas, once believed to be Morocco's highest mountain." },
  { name: "Lalla Khedidja", slug: "lalla-khedidja", lat: 36.4500, lon: 4.2000, summitM: 2308, prominenceM: 1600, valleyM: 400, range: "Djurdjura", country: "Algeria", countryCode: "DZ", continent: "Africa", tier: 1, blurb: "The highest summit of the Djurdjura, watching over the Berber villages of Kabylie." },

  // ---- The Drakensberg ----
  { name: "Mafadi", slug: "mafadi", lat: -29.2000, lon: 29.3600, summitM: 3450, prominenceM: 1100, valleyM: 1400, range: "Drakensberg", country: "South Africa", countryCode: "ZA", alsoCountryCodes: ["LS"], continent: "Africa", tier: 2, nationalPeak: true, blurb: "South Africa's highest point, tucked along the great basalt escarpment of the Drakensberg." },
  { name: "Injasuti", slug: "injasuti", lat: -29.1500, lon: 29.4500, summitM: 3459, prominenceM: 500, valleyM: 1400, range: "Drakensberg", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 1, blurb: "A remote basalt summit of the high Drakensberg near Mafadi, Injasuti ranks among South Africa's highest peaks." },
  { name: "Champagne Castle", slug: "champagne-castle", lat: -29.1700, lon: 29.3600, summitM: 3377, prominenceM: 400, valleyM: 1400, range: "Drakensberg", country: "South Africa", countryCode: "ZA", alsoCountryCodes: ["LS"], continent: "Africa", tier: 1, blurb: "On the great escarpment bordering Lesotho, Champagne Castle is the second-highest peak in South Africa." },
];
