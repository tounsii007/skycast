// European depth extension — iteration 14: deepening Spain. The Pyrenees (Pica d'Estats,
// Balaitús), Sierra Nevada, the Picos de Europa / Cantabrian Mountains, the Sistema
// Central and Ibérico, the Baetic ranges of Andalusia, Galicia and Mallorca — plus the
// Canary Islands high points (continent Africa, like Teide). Web-knowledge curated and
// validated (real names, plausible summit coordinates/elevations, unique slugs, deduped
// against earlier datasets). No blurb by design; native NAME localization for the nine
// non-Latin scripts is in mountains-l10n.ts. No nationalPeak (ES has Mulhacén flagged).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU14: Mountain[] = [
  // ---- Pyrenees ----
  { name: "Pica d'Estats", slug: "pica-destats", lat: 42.6683, lon: 1.3980, summitM: 3143, prominenceM: 981, valleyM: 1200, range: "Pyrenees", country: "Spain", countryCode: "ES", alsoCountryCodes: ["FR"], continent: "Europe", tier: 1, aliases: ["pica-d-estats"], blurb: "The highest point of Catalonia, standing on the French frontier above the Vall Ferrera." },
  { name: "Balaitús", slug: "balaitus", lat: 42.8464, lon: -0.2910, summitM: 3144, prominenceM: 610, valleyM: 1500, range: "Pyrenees", country: "Spain", countryCode: "ES", alsoCountryCodes: ["FR"], continent: "Europe", tier: 1, blurb: "A wild granite tower on the Franco-Spanish border, the first of the Pyrenean three-thousanders to demand real climbing." },
  { name: "Besiberri Sud", slug: "besiberri-sud", lat: 42.5480, lon: 0.9330, summitM: 3017, prominenceM: 300, valleyM: 1500, range: "Pyrenees", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "A granite three-thousander of the Catalan Pyrenees on the edge of the Aiguestortes park." },
  { name: "Cotiella", slug: "cotiella", lat: 42.5120, lon: 0.2710, summitM: 2912, prominenceM: 1367, valleyM: 900, range: "Pyrenees", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "An isolated limestone massif in the Aragonese Pyrenees, its karst walls and sinkholes standing apart from the main chain." },

  // ---- Sierra Nevada ----
  { name: "Alcazaba", slug: "alcazaba", lat: 37.0830, lon: -3.3030, summitM: 3371, prominenceM: 400, valleyM: 1600, range: "Sierra Nevada", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The third-highest peak of the Spanish mainland, a wild summit beside Mulhacen in the Sierra Nevada." },
  { name: "Pico del Caballo", slug: "pico-del-caballo", lat: 37.0520, lon: -3.3830, summitM: 3009, prominenceM: 250, valleyM: 1600, range: "Sierra Nevada", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The westernmost three-thousander of the Sierra Nevada, a popular climb above the mountain lagoons." },

  // ---- Picos de Europa & Cantabrian Mountains ----
  { name: "Torre del Llambrión", slug: "torre-del-llambrion", lat: 43.1520, lon: -4.8500, summitM: 2647, prominenceM: 300, valleyM: 900, range: "Picos de Europa", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "One of the highest summits of the Picos de Europa, crowning the central massif above the Cares gorge." },
  { name: "Peña Santa", slug: "pena-santa", lat: 43.1980, lon: -4.9990, summitM: 2596, prominenceM: 700, valleyM: 900, range: "Picos de Europa", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["pena-santa-de-castilla"], blurb: "One of the emblematic summits of the western Picos de Europa, a limestone tower in the Cornion massif." },
  { name: "Peña Ubiña", slug: "pena-ubina", lat: 42.9980, lon: -5.9680, summitM: 2417, prominenceM: 900, valleyM: 1200, range: "Cantabrian Mountains", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "A bold limestone peak on the border of Asturias and Leon, a landmark of the central Cantabrian range." },
  { name: "Peña Prieta", slug: "pena-prieta", lat: 43.0050, lon: -4.7020, summitM: 2539, prominenceM: 900, valleyM: 1200, range: "Cantabrian Mountains", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest of the Cantabrian Mountains outside the Picos de Europa, a meeting point of three Spanish provinces." },
  { name: "Curavacas", slug: "curavacas", lat: 42.9450, lon: -4.7000, summitM: 2524, prominenceM: 700, valleyM: 1200, range: "Cantabrian Mountains", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "A striking conglomerate peak of the Fuentes Carrionas, rising dark over the highlands of Palencia." },

  // ---- Sistema Central & Ibérico ----
  { name: "Bola del Mundo", slug: "bola-del-mundo", lat: 40.7833, lon: -3.9670, summitM: 2265, prominenceM: 200, valleyM: 1100, range: "Sierra de Guadarrama", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["alto-de-las-guarramillas"], blurb: "A Guadarrama summit above the Madrid ski slopes, its dome bristling with broadcast masts." },
  { name: "La Maliciosa", slug: "la-maliciosa", lat: 40.7510, lon: -3.9600, summitM: 2227, prominenceM: 400, valleyM: 1100, range: "Sierra de Guadarrama", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "A bold peak of the Sierra de Guadarrama, looking down on the granite maze of La Pedriza." },
  { name: "Pico del Lobo", slug: "pico-del-lobo", lat: 41.1570, lon: -3.4500, summitM: 2273, prominenceM: 900, valleyM: 1200, range: "Sierra de Ayllón", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest point of the Sierra de Ayllon, the northern bastion of Spain's Central System." },
  { name: "Peña de Francia", slug: "pena-de-francia", lat: 40.5180, lon: -6.1700, summitM: 1727, prominenceM: 700, valleyM: 800, range: "Sistema Central", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "A peak of Spain's Central System above Salamanca, crowned by a centuries-old Dominican sanctuary." },
  { name: "Peñarroya", slug: "penarroya", lat: 40.3930, lon: -1.7500, summitM: 2028, prominenceM: 700, valleyM: 1500, range: "Sistema Ibérico", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest peak of the Iberian System, crowning the Gudar range in the province of Teruel." },

  // ---- Baetic ranges (Andalusia) & Galicia ----
  { name: "La Sagra", slug: "la-sagra", lat: 37.9580, lon: -2.5730, summitM: 2383, prominenceM: 1150, valleyM: 1100, range: "Baetic System", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "An isolated limestone giant of the Baetic ranges, dominating the high plateaus of northern Granada." },
  { name: "La Maroma", slug: "maroma", lat: 36.8730, lon: -4.0480, summitM: 2069, prominenceM: 1487, valleyM: 500, range: "Sierra de Tejeda", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["maroma-tejeda"], blurb: "Highest summit of the Sierra de Tejeda, rising over the Costa del Sol with views that reach the Rif on clear days." },
  { name: "Torrecilla", slug: "torrecilla", lat: 36.7030, lon: -5.0330, summitM: 1919, prominenceM: 900, valleyM: 700, range: "Sierra de las Nieves", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest peak of the Sierra de las Nieves, a national park where rare Spanish firs cling to the slopes above the Costa del Sol." },
  { name: "Pena Trevinca", slug: "pena-trevinca", lat: 42.2380, lon: -6.8090, summitM: 2127, prominenceM: 1275, valleyM: 900, range: "Segundera Range", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest summit of Galicia's inland ranges, its granite slopes cupping glacial lakes on the border with Zamora." },
  { name: "Puig de Massanella", slug: "puig-de-massanella", lat: 39.8160, lon: 2.8680, summitM: 1364, prominenceM: 300, valleyM: 500, range: "Serra de Tramuntana", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest freely climbed peak of Mallorca, a Tramuntana summit second only to the off-limits Puig Major." },

  // ---- Canary Islands (continent Africa, like Teide) ----
  { name: "Roque de los Muchachos", slug: "roque-de-los-muchachos", lat: 28.7544, lon: -17.8810, summitM: 2426, prominenceM: 2426, valleyM: 0, range: "La Palma", country: "Spain", countryCode: "ES", continent: "Africa", tier: 2, blurb: "The high point of La Palma, its clear skies home to one of the world's great observatories." },
  { name: "Pico Viejo", slug: "pico-viejo", lat: 28.2570, lon: -16.6570, summitM: 3135, prominenceM: 300, valleyM: 2000, range: "Tenerife", country: "Spain", countryCode: "ES", continent: "Africa", tier: 1, aliases: ["montana-chahorra"], blurb: "The second-highest summit of Spain, a broad volcanic crater beside the Teide on Tenerife." },
  { name: "Pico de las Nieves", slug: "pico-de-las-nieves", lat: 27.9610, lon: -15.5700, summitM: 1949, prominenceM: 1949, valleyM: 0, range: "Gran Canaria", country: "Spain", countryCode: "ES", continent: "Africa", tier: 1, aliases: ["morro-de-la-agujerada"], blurb: "The highest point of Gran Canaria, a volcanic peak with sweeping views to Teide across the sea." },
];
