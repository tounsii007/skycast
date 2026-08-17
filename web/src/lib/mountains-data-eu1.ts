// European depth extension — iteration 1: the Alps (France, Italy, Austria,
// Switzerland, Slovenia). Well-known and searched summits — famous 4000ers, Dolomite
// icons, cable-car peaks and popular volcanoes — web-knowledge curated and validated
// (real names, plausible summit coordinates/elevations, unique slugs, deduped against
// the core + extra + extra2/3 datasets). No blurb by design — blurbs would require the
// full 33-language translation the coverage gate enforces; native NAME localization for
// the nine non-Latin scripts is in mountains-l10n.ts. No nationalPeak (each of these
// countries already has its high point in an earlier dataset).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU1: Mountain[] = [
  // ---- France (Alps) ----
  { name: "Aiguille Verte", slug: "aiguille-verte", lat: 45.9014, lon: 6.9628, summitM: 4122, prominenceM: 660, valleyM: 1030, range: "Mont Blanc Massif", country: "France", countryCode: "FR", continent: "Europe", tier: 1 },
  { name: "Grandes Jorasses", slug: "grandes-jorasses", lat: 45.8667, lon: 6.9856, summitM: 4208, prominenceM: 813, valleyM: 1300, range: "Mont Blanc Massif", country: "France", countryCode: "FR", alsoCountryCodes: ["IT"], continent: "Europe", tier: 2, blurb: "A giant of the Mont Blanc massif, its formidable north face among the great walls of the Alps." },
  { name: "Aiguille du Midi", slug: "aiguille-du-midi", lat: 45.8785, lon: 6.8873, summitM: 3842, valleyM: 1035, range: "Mont Blanc Massif", country: "France", countryCode: "FR", continent: "Europe", tier: 2, blurb: "A granite needle above Chamonix, its cable-car terrace one of the most spectacular balconies in the Alps." },
  { name: "Grande Casse", slug: "grande-casse", lat: 45.4022, lon: 6.7647, summitM: 3855, prominenceM: 1327, valleyM: 1550, range: "Vanoise", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The highest summit of the Vanoise, a glaciated crest at the heart of France's first national park." },
  { name: "Mont Pelvoux", slug: "mont-pelvoux", lat: 44.9175, lon: 6.4053, summitM: 3932, valleyM: 1250, range: "Massif des Écrins", country: "France", countryCode: "FR", continent: "Europe", tier: 1 },
  { name: "Mont Aiguille", slug: "mont-aiguille", lat: 44.8408, lon: 5.5494, summitM: 1878, prominenceM: 250, valleyM: 900, range: "Vercors", country: "France", countryCode: "FR", continent: "Europe", tier: 1 },

  // ---- Italy (Alps, Dolomites, volcanoes, islands) ----
  { name: "Monviso", slug: "monviso", lat: 44.6672, lon: 7.0911, summitM: 3841, prominenceM: 1660, valleyM: 1300, range: "Cottian Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 2, aliases: ["monte-viso"], blurb: "The lone pyramid of the Cottian Alps and the source of Italy's great river, the Po." },
  { name: "Adamello", slug: "adamello", lat: 46.1614, lon: 10.4967, summitM: 3539, prominenceM: 1281, valleyM: 1200, range: "Adamello-Presanella Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "Namesake of its range and cradle of the largest glacier in the Italian Alps, once a front line of the White War." },
  { name: "Presanella", slug: "presanella", lat: 46.2331, lon: 10.6675, summitM: 3558, prominenceM: 1288, valleyM: 1200, range: "Adamello-Presanella Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak lying entirely within Trentino, a glacier-draped summit facing its twin, the Adamello." },
  { name: "Sassolungo", slug: "sassolungo", lat: 46.5108, lon: 11.7628, summitM: 3181, prominenceM: 619, valleyM: 2100, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 2, aliases: ["langkofel"], blurb: "The bold pale tower of the Langkofel, one of the great emblems of the Dolomites." },
  { name: "Monte Cristallo", slug: "monte-cristallo", lat: 46.5836, lon: 12.1783, summitM: 3221, prominenceM: 811, valleyM: 1220, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A great Dolomite massif above Cortina d'Ampezzo, laced with via ferrate from the mountain war of 1915." },
  { name: "Monte Civetta", slug: "monte-civetta", lat: 46.3894, lon: 12.0269, summitM: 3220, prominenceM: 1096, valleyM: 1000, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["civetta"], blurb: "One of the grandest walls in the Dolomites, its vast north-west face a cradle of alpine climbing above Alleghe." },
  { name: "Monte Pelmo", slug: "monte-pelmo", lat: 46.4103, lon: 12.1319, summitM: 3168, prominenceM: 908, valleyM: 1400, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["pelmo"], blurb: "A throne-shaped Dolomite massif above the Val di Zoldo, one of the first great peaks of the range ever climbed." },
  { name: "Cima Tosa", slug: "cima-tosa", lat: 46.1636, lon: 10.8817, summitM: 3136, prominenceM: 1521, valleyM: 900, range: "Brenta Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Brenta Dolomites, a pale rock giant in the western Italian Alps." },
  { name: "Monte Antelao", slug: "monte-antelao", lat: 46.4547, lon: 12.2631, summitM: 3264, prominenceM: 1360, valleyM: 1000, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["antelao"], blurb: "Known as the King of the Dolomites, the second-highest peak of the range, towering over the valleys of Cadore." },
  { name: "Cimon della Pala", slug: "cimon-della-pala", lat: 46.2803, lon: 11.8489, summitM: 3184, prominenceM: 470, valleyM: 1400, range: "Pale di San Martino", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1 },
  { name: "Punta La Marmora", slug: "punta-la-marmora", lat: 39.9931, lon: 9.3086, summitM: 1834, prominenceM: 1656, valleyM: 800, range: "Gennargentu", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["gennargentu"], blurb: "The highest peak of Sardinia, a bare stony crest at the heart of the wild Gennargentu." },
  { name: "Grigna", slug: "grigna", lat: 45.9469, lon: 9.3847, summitM: 2410, prominenceM: 1615, valleyM: 300, range: "Bergamasque Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["grignone"], blurb: "A jagged limestone landmark above Lake Como, a cradle of Italian rock climbing." },

  // ---- Austria ----
  { name: "Hochkönig", slug: "hochkonig", lat: 47.4206, lon: 13.0631, summitM: 2941, prominenceM: 2181, valleyM: 800, range: "Berchtesgaden Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 2, blurb: "The highest of the Berchtesgaden Alps, its broad summit capped by a shrinking plateau glacier." },
  { name: "Kitzsteinhorn", slug: "kitzsteinhorn", lat: 47.1889, lon: 12.6875, summitM: 3203, valleyM: 760, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 2, blurb: "A glacier peak above Kaprun, home to Austria's first and best-known year-round ski slopes." },
  { name: "Grosser Möseler", slug: "grosser-moseler", lat: 47.0306, lon: 11.8792, summitM: 3480, prominenceM: 807, valleyM: 1100, range: "Zillertal Alps", country: "Austria", countryCode: "AT", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, aliases: ["grosser-moeseler"] },
  { name: "Schneeberg", slug: "schneeberg-austria", lat: 47.7672, lon: 15.8078, summitM: 2076, prominenceM: 1330, valleyM: 580, range: "Northern Limestone Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
  { name: "Ötscher", slug: "otscher", lat: 47.8608, lon: 15.2036, summitM: 1893, prominenceM: 1218, valleyM: 600, range: "Northern Limestone Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["oetscher"] },

  // ---- Switzerland ----
  { name: "Finsteraarhorn", slug: "finsteraarhorn", lat: 46.5372, lon: 8.1161, summitM: 4274, prominenceM: 2280, valleyM: 1400, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 2, blurb: "A dark, elegant pyramid of rock, it reigns over the Bernese Alps as their highest point." },
  { name: "Aletschhorn", slug: "aletschhorn", lat: 46.4647, lon: 8.0186, summitM: 4194, prominenceM: 1015, valleyM: 1400, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The second-highest of the Bernese Alps, rising over the Great Aletsch, the largest glacier in the Alps." },
  { name: "Grand Combin", slug: "grand-combin", lat: 45.9411, lon: 7.2992, summitM: 4314, prominenceM: 1517, valleyM: 1500, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A vast glacier-armoured four-thousander of the Valais Alps, a great summit above the Great St Bernard." },
  { name: "Tödi", slug: "todi", lat: 46.8117, lon: 8.9169, summitM: 3614, prominenceM: 1570, valleyM: 700, range: "Glarus Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["toedi"], blurb: "The highest peak of the Glarus Alps, a glacier-hung giant on the edge of central Switzerland." },
  { name: "Piz Palü", slug: "piz-palu", lat: 46.3792, lon: 9.9678, summitM: 3900, prominenceM: 236, valleyM: 1800, range: "Bernina Range", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1 },
  { name: "Dents du Midi", slug: "dents-du-midi", lat: 46.1636, lon: 6.9236, summitM: 3257, prominenceM: 1300, valleyM: 400, range: "Chablais Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A jagged, multi-summited crest above Champery, its saw-tooth profile among the most recognisable in the Chablais Alps." },
  { name: "Gornergrat", slug: "gornergrat", lat: 45.9836, lon: 7.7861, summitM: 3135, valleyM: 1620, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 2, blurb: "A cog-railway summit facing the Matterhorn, one of the great grandstand views of the Alps." },

  // ---- Slovenia ----
  { name: "Škrlatica", slug: "skrlatica", lat: 46.3975, lon: 13.8497, summitM: 2740, prominenceM: 314, valleyM: 700, range: "Julian Alps", country: "Slovenia", countryCode: "SI", continent: "Europe", tier: 1 },
  { name: "Mangart", slug: "mangart", lat: 46.4383, lon: 13.6519, summitM: 2679, prominenceM: 673, valleyM: 700, range: "Julian Alps", country: "Slovenia", countryCode: "SI", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1 },
  { name: "Jalovec", slug: "jalovec", lat: 46.4231, lon: 13.6828, summitM: 2645, prominenceM: 552, valleyM: 700, range: "Julian Alps", country: "Slovenia", countryCode: "SI", continent: "Europe", tier: 1 },
  { name: "Storžič", slug: "storzic", lat: 46.3506, lon: 14.4131, summitM: 2132, prominenceM: 902, valleyM: 500, range: "Kamnik–Savinja Alps", country: "Slovenia", countryCode: "SI", continent: "Europe", tier: 1 },
];
