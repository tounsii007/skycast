// European depth extension — iteration 10: deepening Italy. More Dolomite icons, the
// Western (Graian/Maritime) Alps, the Ortler-Cevedale and Bregaglia giants, the Apennine
// high points from Abruzzo to Calabria, the Tuscan volcano Amiata and the Bergamasque/
// Lombard Prealps. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped against earlier datasets). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU10: Mountain[] = [
  // ---- Dolomites ----
  { name: "Piz Boè", slug: "piz-boe", lat: 46.5089, lon: 11.8228, summitM: 3152, prominenceM: 610, valleyM: 1600, range: "Sella Group", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The high point of the Sella group, a broad Dolomite plateau on the famous Sellaronda ski circuit." },
  { name: "Catinaccio", slug: "catinaccio", lat: 46.4700, lon: 11.6300, summitM: 2981, prominenceM: 460, valleyM: 1500, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["rosengarten"] },
  { name: "Latemar", slug: "latemar", lat: 46.3806, lon: 11.5811, summitM: 2842, prominenceM: 570, valleyM: 1500, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A labyrinth of pale Dolomite towers above the Lago di Carezza, near the Val di Fiemme." },
  { name: "Cima Vezzana", slug: "cima-vezzana", lat: 46.2969, lon: 11.8481, summitM: 3192, prominenceM: 720, valleyM: 1400, range: "Pale di San Martino", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Pale di San Martino, a pale Dolomite crown above San Martino di Castrozza." },
  { name: "Tofana di Rozes", slug: "tofana-di-rozes", lat: 46.5236, lon: 12.0361, summitM: 3225, prominenceM: 300, valleyM: 1600, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["tofane"] },

  // ---- Western Alps (Graian / Maritime) ----
  { name: "Grivola", slug: "grivola", lat: 45.6297, lon: 7.2708, summitM: 3969, prominenceM: 636, valleyM: 1500, range: "Graian Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "An elegant pyramid within Gran Paradiso National Park, long a favourite of the Aosta Valley skyline." },
  { name: "Rocciamelone", slug: "rocciamelone", lat: 45.2039, lon: 7.0772, summitM: 3538, prominenceM: 1234, valleyM: 500, range: "Graian Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A pyramid above the Susa valley and one of the oldest pilgrimage summits in the Alps, crowned by a bronze Madonna." },
  { name: "Monte Argentera", slug: "monte-argentera", lat: 44.1725, lon: 7.2969, summitM: 3297, prominenceM: 1642, valleyM: 900, range: "Maritime Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Maritime Alps, a granite crown near where the mountains meet the Mediterranean." },

  // ---- Ortler-Cevedale & Bregaglia ----
  { name: "Monte Cevedale", slug: "monte-cevedale", lat: 46.4386, lon: 10.6197, summitM: 3769, prominenceM: 350, valleyM: 1900, range: "Ortler Alps", country: "Italy", countryCode: "IT", alsoCountryCodes: ["AT"], continent: "Europe", tier: 1 },
  { name: "Monte Disgrazia", slug: "monte-disgrazia", lat: 46.2989, lon: 9.7472, summitM: 3678, prominenceM: 1541, valleyM: 1000, range: "Bregaglia Range", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A shapely glaciated peak of the Italian Alps, its ominous name masking a mountaineer's delight." },
  { name: "Pizzo Badile", slug: "pizzo-badile", lat: 46.2919, lon: 9.6800, summitM: 3308, prominenceM: 500, valleyM: 1100, range: "Bregaglia Range", country: "Italy", countryCode: "IT", alsoCountryCodes: ["CH"], continent: "Europe", tier: 1, aliases: ["piz-badile"], blurb: "A legendary granite wall of the Bregaglia on the Italian-Swiss border, its north-east face a classic of big-wall climbing." },

  // ---- Apennines ----
  { name: "Monte Amaro", slug: "monte-amaro", lat: 42.0872, lon: 14.0861, summitM: 2793, prominenceM: 1812, valleyM: 700, range: "Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["monte-amaro-maiella"], blurb: "The bare white dome of the Maiella, the second-highest peak of the Apennines above Abruzzo." },
  { name: "Monte Velino", slug: "monte-velino", lat: 42.1439, lon: 13.3761, summitM: 2486, prominenceM: 1522, valleyM: 900, range: "Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "One of the highest peaks of the Apennines, a bare limestone crown above the Abruzzo highlands." },
  { name: "Monte Vettore", slug: "monte-vettore", lat: 42.8333, lon: 13.2761, summitM: 2476, prominenceM: 1476, valleyM: 900, range: "Sibillini Mountains", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The roof of the Monti Sibillini, guarding the tiny glacial Lago di Pilato and the old legends of the Apennine Sibyl." },
  { name: "Monte Terminillo", slug: "monte-terminillo", lat: 42.4658, lon: 13.0169, summitM: 2217, prominenceM: 1226, valleyM: 700, range: "Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The Mountain of Rome, a favourite Apennine ski resort rising above Rieti in the region of Lazio." },
  { name: "Monte Cimone", slug: "monte-cimone", lat: 44.1939, lon: 10.7008, summitM: 2165, prominenceM: 1820, valleyM: 700, range: "Northern Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Northern Apennines, a lone summit and weather sentinel above Emilia." },
  { name: "Corno alle Scale", slug: "corno-alle-scale", lat: 44.1289, lon: 10.8219, summitM: 1945, prominenceM: 400, valleyM: 900, range: "Northern Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1 },
  { name: "Monte Pollino", slug: "monte-pollino", lat: 39.8919, lon: 16.1919, summitM: 2248, prominenceM: 1610, valleyM: 900, range: "Pollino Massif", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A great peak of the Pollino massif, guardian of Italy's largest national park and its ancient loricate pines." },

  // ---- Volcano & Prealps ----
  { name: "Monte Amiata", slug: "monte-amiata", lat: 42.8883, lon: 11.6197, summitM: 1738, prominenceM: 1348, valleyM: 500, range: "Tuscan Antiapennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "An extinct volcanic dome that dominates southern Tuscany, cloaked in beech and chestnut woods above the Val d'Orcia." },
  { name: "Monte Grappa", slug: "monte-grappa", lat: 45.8722, lon: 11.8000, summitM: 1775, prominenceM: 1385, valleyM: 300, range: "Venetian Prealps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A lone massif above the Venetian plain, its summit crowned by a vast memorial and ossuary of the First World War." },
  { name: "Pizzo di Coca", slug: "pizzo-coca", lat: 46.0300, lon: 9.9831, summitM: 3050, prominenceM: 1878, valleyM: 900, range: "Bergamasque Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Bergamo Alps, a rocky crown above the valleys north of the city." },
  { name: "Presolana", slug: "presolana", lat: 45.9389, lon: 10.0481, summitM: 2521, prominenceM: 900, valleyM: 1200, range: "Bergamasque Prealps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The Queen of the Orobie, a great limestone rampart rising over the Val Seriana above Bergamo." },
  { name: "Monte Legnone", slug: "monte-legnone", lat: 46.1080, lon: 9.3839, summitM: 2609, prominenceM: 1522, valleyM: 200, range: "Bergamasque Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "A dominant peak at the northern tip of Lake Como, a lone sentinel of the Lombard pre-Alps." },
  { name: "Resegone", slug: "resegone", lat: 45.8622, lon: 9.4622, summitM: 1875, prominenceM: 723, valleyM: 200, range: "Bergamasque Prealps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["monte-resegone"], blurb: "The saw-toothed ridge above Lecco, its jagged crest immortalised in Manzoni's The Betrothed." },
];
