// World-ranges depth — iteration 36: North & West Africa. Morocco is one of the continent's
// great trekking destinations, so the High Atlas is deepened well beyond the cored Toubkal,
// M'Goun and Ayachi — the Toubkal-massif neighbour Ouanoukrim, Aksoual and Angour, the Central
// Atlas Tignousti, Jbel Rat and Igdet, the Anti-Atlas volcano Siroua and Jbel Saghro/Aklim, the
// Middle Atlas Bou Naceur and Bou Iblane, and the Rif high point Tidighine. Algeria's Hoggar
// (Assekrem, Ilamane) and Aurès (Chélia), plus a new national high point for Mauritania (Kediet
// ej Jill). Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AFR2: Mountain[] = [
  // ---- Morocco — High Atlas ----
  { name: "Ouanoukrim", slug: "ouanoukrim", lat: 31.0486, lon: -7.9330, summitM: 4089, prominenceM: 500, valleyM: 1800, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["timzguida", "ras-ouanoukrim"], blurb: "A twin-summited giant beside Toubkal in the High Atlas, Ouanoukrim is the second-highest mountain in North Africa." },
  { name: "Aksoual", slug: "aksoual", lat: 31.1300, lon: -7.8600, summitM: 3847, prominenceM: 700, valleyM: 1700, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jbel-aksoual"], blurb: "A steep rock peak of the Toubkal massif above Imlil, a serious climb in the High Atlas." },
  { name: "Tignousti", slug: "tignousti", lat: 31.5200, lon: -6.4300, summitM: 3819, prominenceM: 900, valleyM: 1800, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jbel-tignousti"], blurb: "Above the green terraces of the Aït Bouguemez valley, Tignousti rises in the central High Atlas." },
  { name: "Jbel Rat", slug: "jbel-rat", lat: 31.4700, lon: -6.5500, summitM: 3797, prominenceM: 900, valleyM: 1800, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jebel-rat"], blurb: "Deep in Berber country, Jbel Rat is a high summit of the central High Atlas near the M'Goun massif." },
  { name: "Jbel Igdet", slug: "jbel-igdet", lat: 30.9800, lon: -8.1000, summitM: 3616, prominenceM: 1000, valleyM: 1500, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jebel-igdet"], blurb: "Jbel Igdet is one of the commanding peaks of the western High Atlas, towering over the Tichka highlands." },
  { name: "Angour", slug: "angour", lat: 31.2100, lon: -7.7800, summitM: 3616, prominenceM: 600, valleyM: 2600, range: "High Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jbel-angour", "oukaimeden-angour"], blurb: "A flat-topped peak above Oukaïmeden, its cliffs looking down on Morocco's highest ski resort." },

  // ---- Morocco — Anti-Atlas & Middle Atlas & Rif ----
  { name: "Jbel Siroua", slug: "jbel-siroua", lat: 30.8500, lon: -7.6000, summitM: 3305, prominenceM: 2200, valleyM: 1500, range: "Anti-Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["sirwa", "jbel-sirwa"], blurb: "A volcanic massif bridging the High Atlas and Anti-Atlas, rising above Morocco's saffron villages." },
  { name: "Jbel Saghro", slug: "jbel-saghro", lat: 31.1500, lon: -5.9000, summitM: 2712, prominenceM: 1300, valleyM: 1200, range: "Anti-Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["amalou-n-mansour", "jebel-saghro"], blurb: "A stark volcanic massif of the Anti-Atlas, a realm of black crags between the High Atlas and the Sahara." },
  { name: "Jbel Aklim", slug: "jbel-aklim", lat: 30.3000, lon: -8.3000, summitM: 2531, prominenceM: 1300, valleyM: 1000, range: "Anti-Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["jebel-aklim"], blurb: "Overlooking the argan groves and villages of the Souss, Jbel Aklim crowns the western Anti-Atlas." },
  { name: "Jbel Bou Naceur", slug: "jbel-bou-naceur", lat: 33.2500, lon: -4.0800, summitM: 3340, prominenceM: 1700, valleyM: 1300, range: "Middle Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["bou-naceur"], blurb: "The highest peak of the Middle Atlas, a snow-dusted ridge above the cedar forests of Morocco." },
  { name: "Jbel Bou Iblane", slug: "jbel-bou-iblane", lat: 33.5800, lon: -4.0500, summitM: 3081, prominenceM: 1200, valleyM: 1300, range: "Middle Atlas", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["bou-iblane"], blurb: "A snow-streaked limestone massif of the Middle Atlas, rising northeast of Fes above cedar forests." },
  { name: "Jbel Tidighine", slug: "jbel-tidighine", lat: 34.8500, lon: -4.5500, summitM: 2456, prominenceM: 1800, valleyM: 600, range: "Rif Mountains", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 1, aliases: ["tidiquin", "jbel-tidiquin"], blurb: "The highest peak of the Rif, a rugged crown above the mountain villages of northern Morocco." },

  // ---- Algeria — Hoggar & Aurès & Saharan Atlas ----
  { name: "Assekrem", slug: "assekrem", lat: 23.2700, lon: 5.6300, summitM: 2728, prominenceM: 500, valleyM: 1400, range: "Hoggar", country: "Algeria", countryCode: "DZ", continent: "Africa", tier: 1, aliases: ["mount-assekrem"], blurb: "A high plateau of the Hoggar famed for its sunsets, home to a mountaintop hermitage." },
  { name: "Ilamane", slug: "ilamane", lat: 23.2500, lon: 5.5500, summitM: 2760, prominenceM: 700, valleyM: 1400, range: "Hoggar", country: "Algeria", countryCode: "DZ", continent: "Africa", tier: 1, aliases: ["adrar-ilamane"], blurb: "A sheer volcanic plug of the Hoggar in the Algerian Sahara, near the hermitage of Assekrem." },
  { name: "Djebel Chélia", slug: "djebel-chelia", lat: 35.3200, lon: 6.6300, summitM: 2328, prominenceM: 1600, valleyM: 900, range: "Aurès", country: "Algeria", countryCode: "DZ", continent: "Africa", tier: 1, aliases: ["chelia", "mount-chelia"], blurb: "The highest peak of eastern Algeria, a cedar-clad crown of the rugged Aurès mountains." },
  { name: "Djebel Aïssa", slug: "djebel-aissa", lat: 32.8500, lon: -0.3000, summitM: 2236, prominenceM: 1000, valleyM: 1200, range: "Saharan Atlas", country: "Algeria", countryCode: "DZ", continent: "Africa", tier: 1, aliases: ["jbel-aissa"], blurb: "A limestone massif in the Saharan Atlas, Djebel Aïssa forms a national park of cliffs and Atlas cedar in western Algeria." },

  // ---- Mauritania (new national high point) ----
  { name: "Kediet ej Jill", slug: "kediet-ej-jill", lat: 22.6500, lon: -12.7500, summitM: 915, prominenceM: 700, valleyM: 300, range: "Kediet ej Jill", country: "Mauritania", countryCode: "MR", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["kediet-ijill", "kedia-idjil"], blurb: "Mauritania's highest mountain, an iron-rich massif near Zouérat said to unsettle a compass needle." },
];
