// European depth extension — iteration 9: deepening Germany & France. German Alps
// (Berchtesgaden/Allgäu), the popular Mittelgebirge and Bavarian Forest; French Alps
// (Vanoise/Mont Blanc), the Pyrenees, the Massif Central volcanoes, the Vosges/Jura high
// points and Corsica. Web-knowledge curated and validated (real names, plausible summit
// coordinates/elevations, unique slugs, deduped against earlier datasets). No blurb by
// design; native NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
// No nationalPeak (DE and FR already have Zugspitze and Mont Blanc).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU9: Mountain[] = [
  // ---- Germany — Alps ----
  { name: "Hochkalter", slug: "hochkalter", lat: 47.5789, lon: 12.8969, summitM: 2607, prominenceM: 665, valleyM: 600, range: "Berchtesgaden Alps", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "A peak above Ramsau in the Berchtesgaden Alps, sheltering the Blaueis, the northernmost glacier in Germany." },
  { name: "Mädelegabel", slug: "madelegabel", lat: 47.3050, lon: 10.2919, summitM: 2645, prominenceM: 220, valleyM: 850, range: "Allgäu Alps", country: "Germany", countryCode: "DE", alsoCountryCodes: ["AT"], continent: "Europe", tier: 1, aliases: ["maedelegabel"], blurb: "A striking peak of the Allgau Alps on the Bavarian-Tyrolean border, close to the famous Heilbronner Weg." },
  { name: "Großer Krottenkopf", slug: "grosser-krottenkopf", lat: 47.3306, lon: 10.4053, summitM: 2656, prominenceM: 512, valleyM: 850, range: "Allgäu Alps", country: "Germany", countryCode: "DE", alsoCountryCodes: ["AT"], continent: "Europe", tier: 1, aliases: ["grosser-krottenkopf-allgaeu"], blurb: "The highest summit of the Allgau Alps, standing on the Bavarian-Tyrolean border." },
  { name: "Herzogstand", slug: "herzogstand", lat: 47.6053, lon: 11.3053, summitM: 1731, valleyM: 800, range: "Bavarian Prealps", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "A favourite viewpoint between the Walchensee and Kochelsee, once the beloved mountain of King Ludwig II." },
  { name: "Wank", slug: "wank", lat: 47.5158, lon: 11.1461, summitM: 1780, prominenceM: 480, valleyM: 700, range: "Estergebirge", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "A sunny grandstand above Garmisch-Partenkirchen, facing the great wall of the Wetterstein." },
  { name: "Kampenwand", slug: "kampenwand", lat: 47.7519, lon: 12.3480, summitM: 1669, prominenceM: 500, valleyM: 600, range: "Chiemgau Alps", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "A rocky-crowned favourite above the Chiemsee, its cable car and crags a Bavarian landmark." },

  // ---- Germany — Bavarian Forest & Mittelgebirge ----
  { name: "Rachel", slug: "rachel", lat: 48.9769, lon: 13.3986, summitM: 1453, prominenceM: 400, valleyM: 700, range: "Bavarian Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, aliases: ["grosser-rachel"], blurb: "The second-highest peak of the Bavarian Forest, watching over a dark glacial lake and a pilgrim's chapel." },
  { name: "Lusen", slug: "lusen", lat: 48.9411, lon: 13.4986, summitM: 1373, prominenceM: 250, valleyM: 700, range: "Bavarian Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "A peak of the Bavarian Forest crowned by a wild jumble of pale quartz blocks." },
  { name: "Ochsenkopf", slug: "ochsenkopf", lat: 50.0311, lon: 11.8100, summitM: 1024, prominenceM: 200, valleyM: 650, range: "Fichtel Mountains", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "The second-highest peak of the Fichtelgebirge, a wooded cable-car summit in northern Bavaria." },
  { name: "Großer Beerberg", slug: "grosser-beerberg", lat: 50.6600, lon: 10.7461, summitM: 983, prominenceM: 637, valleyM: 500, range: "Thuringian Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "The highest summit of the Thuringian Forest, a protected spruce moorland high above the woods." },
  { name: "Kahler Asten", slug: "kahler-asten", lat: 51.1817, lon: 8.4900, summitM: 841, prominenceM: 466, valleyM: 350, range: "Rothaar Mountains", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "One of the best-known heights of the Sauerland, a weather-station summit in the Rothaar Mountains." },
  { name: "Schauinsland", slug: "schauinsland", lat: 47.9139, lon: 7.8994, summitM: 1284, valleyM: 280, range: "Black Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "Freiburg's local mountain in the southern Black Forest, its slopes hollowed by centuries of mining." },
  { name: "Hornisgrinde", slug: "hornisgrinde", lat: 48.6042, lon: 8.2044, summitM: 1164, prominenceM: 382, valleyM: 400, range: "Black Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "The highest peak of the northern Black Forest, a windswept moorland above the Mummelsee." },
  { name: "Großer Feldberg", slug: "grosser-feldberg-taunus", lat: 50.2331, lon: 8.4557, summitM: 881, prominenceM: 670, valleyM: 200, range: "Taunus", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "The highest point of the Taunus, a popular wooded lookout crowned with towers within reach of Frankfurt." },

  // ---- France — Alps ----
  { name: "Aiguille de Bionnassay", slug: "aiguille-de-bionnassay", lat: 45.8378, lon: 6.8189, summitM: 4052, prominenceM: 150, valleyM: 1000, range: "Mont Blanc Massif", country: "France", countryCode: "FR", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, blurb: "A sharp ice pyramid on the western approach to Mont Blanc, poised above the Bionnassay glacier." },
  { name: "Mont Pourri", slug: "mont-pourri", lat: 45.5289, lon: 6.9628, summitM: 3779, prominenceM: 1015, valleyM: 1000, range: "Vanoise", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "A heavily glaciated giant of the Vanoise, the second-highest of the massif above the Tarentaise." },
  { name: "Dent Parrachée", slug: "dent-parrachee", lat: 45.2400, lon: 6.7300, summitM: 3697, prominenceM: 850, valleyM: 1300, range: "Vanoise", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "A prominent tooth of the Vanoise above Aussois, standing guard over the Maurienne valley." },
  { name: "La Grande Motte", slug: "la-grande-motte", lat: 45.4536, lon: 6.9300, summitM: 3653, prominenceM: 450, valleyM: 1550, range: "Vanoise", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "A glaciated peak above Tignes, its icefield opened to skiers through the summer months." },

  // ---- France — Pyrenees ----
  { name: "Pic Long", slug: "pic-long", lat: 42.7833, lon: 0.1330, summitM: 3192, prominenceM: 743, valleyM: 1200, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "A high summit of the Neouvielle massif, standing over a wild scatter of Pyrenean lakes." },
  { name: "Néouvielle", slug: "neouvielle", lat: 42.8342, lon: 0.1206, summitM: 3091, prominenceM: 361, valleyM: 1200, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 1, aliases: ["pic-de-neouvielle"], blurb: "The peak that names the Neouvielle massif, a reserve of granite, mountain lakes and ancient pines." },
  { name: "Puigmal", slug: "puigmal", lat: 42.3831, lon: 2.1200, summitM: 2910, prominenceM: 916, valleyM: 1500, range: "Pyrenees", country: "France", countryCode: "FR", alsoCountryCodes: ["ES"], continent: "Europe", tier: 1, blurb: "A high summit of the eastern Pyrenees on the Franco-Spanish border, its ski slopes looking down on the Cerdanya." },

  // ---- France — Massif Central (volcanoes) ----
  { name: "Puy de Sancy", slug: "puy-de-sancy", lat: 45.5289, lon: 2.8144, summitM: 1885, prominenceM: 1327, valleyM: 900, range: "Massif Central", country: "France", countryCode: "FR", continent: "Europe", tier: 2, aliases: ["sancy"], blurb: "The highest peak of the Massif Central, an old volcano from which the river Dordogne springs." },
  { name: "Puy de Dôme", slug: "puy-de-dome", lat: 45.7722, lon: 2.9644, summitM: 1465, prominenceM: 500, valleyM: 400, range: "Chaîne des Puys", country: "France", countryCode: "FR", continent: "Europe", tier: 2, blurb: "The emblem of the Chaîne des Puys volcanoes, once crowned by a Roman temple to Mercury." },
  { name: "Plomb du Cantal", slug: "plomb-du-cantal", lat: 45.0492, lon: 2.7594, summitM: 1855, prominenceM: 1197, valleyM: 700, range: "Massif Central", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The second summit of the Cantal, the eroded remnant of the largest stratovolcano in Europe." },

  // ---- France — Vosges & Jura ----
  { name: "Grand Ballon", slug: "grand-ballon", lat: 47.9006, lon: 7.0994, summitM: 1424, prominenceM: 1129, valleyM: 400, range: "Vosges", country: "France", countryCode: "FR", continent: "Europe", tier: 1, aliases: ["ballon-de-guebwiller"], blurb: "The highest summit of the Vosges, a rounded dome looking out over Alsace to the distant Alps." },
  { name: "Crêt de la Neige", slug: "cret-de-la-neige", lat: 46.2780, lon: 5.9330, summitM: 1720, prominenceM: 1150, valleyM: 500, range: "Jura", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The highest point of the Jura, a long limestone ridge overlooking Geneva and the Rhone." },

  // ---- France — Corsica ----
  { name: "Monte Cinto", slug: "monte-cinto", lat: 42.3831, lon: 8.9247, summitM: 2706, prominenceM: 2404, valleyM: 500, range: "Corsica", country: "France", countryCode: "FR", continent: "Europe", tier: 2, aliases: ["monte-cintu"], blurb: "The highest summit of Corsica, a rugged granite crown above the island's wild GR20 traverse." },
  { name: "Monte Rotondo", slug: "monte-rotondo", lat: 42.2170, lon: 9.0500, summitM: 2622, prominenceM: 1220, valleyM: 600, range: "Corsica", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The second-highest peak of Corsica, rising over the island's central crest and a scatter of cirque lakes." },
];
