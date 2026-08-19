// Curated global mountain database powering the per-summit /mountains/<slug> pages.
// PLAIN DATA — safe to import from client or server (no server-only deps), mirroring
// travel-data.ts. Every entry is hand-curated by the app owner; coordinates target the
// summit (a few hundred metres is fine for weather), summitM is the peak elevation in
// metres, valleyM is a representative valley/trailhead elevation used for the "valley vs
// summit" temperature contrast, and `tier` staffs the detail depth:
//   tier 3 — premium/iconic peaks (richest view, 16-day outlook, all scores)
//   tier 2 — well-known peaks (rich view)
//   tier 1 — everything else (Stufe-1 fields + core scores)
// `nationalPeak: true` marks a country's highest summit (drives the "highest in <country>"
// SEO angle and the hub's national-highpoints section). `aliases` list alternate slugs so
// e.g. /mountains/mount-mckinley resolves to Denali.
//
// Israel (countryCode "IL") is intentionally excluded, consistent with travel-data.ts.

import { MOUNTAINS_EXTRA } from "./mountains-data-extra";
import { MOUNTAINS_EXTRA2 } from "./mountains-data-extra2";
import { MOUNTAINS_EXTRA3 } from "./mountains-data-extra3";
import { MOUNTAINS_EU1 } from "./mountains-data-eu1";
import { MOUNTAINS_EU2 } from "./mountains-data-eu2";
import { MOUNTAINS_EU3 } from "./mountains-data-eu3";
import { MOUNTAINS_EU4 } from "./mountains-data-eu4";
import { MOUNTAINS_EU5 } from "./mountains-data-eu5";
import { MOUNTAINS_EU6 } from "./mountains-data-eu6";
import { MOUNTAINS_EU7 } from "./mountains-data-eu7";
import { MOUNTAINS_EU8 } from "./mountains-data-eu8";
import { MOUNTAINS_EU9 } from "./mountains-data-eu9";
import { MOUNTAINS_EU10 } from "./mountains-data-eu10";
import { MOUNTAINS_EU11 } from "./mountains-data-eu11";
import { MOUNTAINS_EU12 } from "./mountains-data-eu12";
import { MOUNTAINS_EU13 } from "./mountains-data-eu13";
import { MOUNTAINS_EU14 } from "./mountains-data-eu14";
import { MOUNTAINS_EU15 } from "./mountains-data-eu15";
import { MOUNTAINS_AU1 } from "./mountains-data-au1";
import { MOUNTAINS_US1 } from "./mountains-data-us1";
import { MOUNTAINS_US2 } from "./mountains-data-us2";
import { MOUNTAINS_ASIA1 } from "./mountains-data-asia1";
import { MOUNTAINS_ASIA2 } from "./mountains-data-asia2";
import { MOUNTAINS_ASIA3 } from "./mountains-data-asia3";
import { MOUNTAINS_ASIA4 } from "./mountains-data-asia4";
import { MOUNTAINS_ASIA5 } from "./mountains-data-asia5";
import { MOUNTAINS_ASIA6 } from "./mountains-data-asia6";
import { MOUNTAINS_ASIA7 } from "./mountains-data-asia7";
import { MOUNTAINS_ASIA8 } from "./mountains-data-asia8";
import { MOUNTAINS_ASIA9 } from "./mountains-data-asia9";
import { MOUNTAINS_ASIA10 } from "./mountains-data-asia10";
import { MOUNTAINS_ASIA11 } from "./mountains-data-asia11";
import { MOUNTAINS_ASIA12 } from "./mountains-data-asia12";
import { MOUNTAINS_ANDES1 } from "./mountains-data-andes1";
import { MOUNTAINS_ANDES2 } from "./mountains-data-andes2";
import { MOUNTAINS_ANDES3 } from "./mountains-data-andes3";
import { MOUNTAINS_ANDES4 } from "./mountains-data-andes4";
import { MOUNTAINS_ANDES5 } from "./mountains-data-andes5";
import { MOUNTAINS_ANDES6 } from "./mountains-data-andes6";
import { MOUNTAINS_ANDES7 } from "./mountains-data-andes7";
import { MOUNTAINS_ANDES8 } from "./mountains-data-andes8";
import { MOUNTAINS_CAUC1 } from "./mountains-data-cauc1";
import { MOUNTAINS_CAUC2 } from "./mountains-data-cauc2";
import { MOUNTAINS_NAMER1 } from "./mountains-data-namer1";
import { MOUNTAINS_MIDEAST1 } from "./mountains-data-mideast1";
import { MOUNTAINS_JAPAN1 } from "./mountains-data-japan1";
import { MOUNTAINS_NAMER2 } from "./mountains-data-namer2";
import { MOUNTAINS_CAUC3 } from "./mountains-data-cauc3";
import { MOUNTAINS_AFR1 } from "./mountains-data-afr1";
import { MOUNTAINS_SEASIA1 } from "./mountains-data-seasia1";
import { MOUNTAINS_OCEAN1 } from "./mountains-data-ocean1";
import { MOUNTAINS_POLAR1 } from "./mountains-data-polar1";
import { MOUNTAINS_CAMERICA1 } from "./mountains-data-camerica1";
import { MOUNTAINS_EASTASIA1 } from "./mountains-data-eastasia1";
import { MOUNTAINS_TURKEY1 } from "./mountains-data-turkey1";
import { MOUNTAINS_SEASIA2 } from "./mountains-data-seasia2";
import { MOUNTAINS_AFR2 } from "./mountains-data-afr2";
import { MOUNTAINS_AFR3 } from "./mountains-data-afr3";
import { MOUNTAINS_AFR4 } from "./mountains-data-afr4";
import { MOUNTAINS_SEASIA3 } from "./mountains-data-seasia3";
import { MOUNTAINS_SAMERICA1 } from "./mountains-data-samerica1";
import { MOUNTAINS_CASIA1 } from "./mountains-data-casia1";
import { MOUNTAINS_AFR5 } from "./mountains-data-afr5";
import { MOUNTAINS_INDIA1 } from "./mountains-data-india1";
import { MOUNTAINS_CHINA1 } from "./mountains-data-china1";

export type MountainTier = 1 | 2 | 3;

export interface Mountain {
  /** Canonical common English name (also used for the default slug). */
  name: string;
  /** Stable URL slug (unique across the dataset). */
  slug: string;
  lat: number;
  lon: number;
  /** Summit elevation, metres. */
  summitM: number;
  /** Topographic prominence, metres (optional). */
  prominenceM?: number;
  /** Representative valley / trailhead elevation, metres, for the valley-vs-summit contrast. */
  valleyM?: number;
  /** Mountain range / massif (English). */
  range?: string;
  /** Primary country (English). */
  country: string;
  /** Primary ISO-3166-1 alpha-2 country code. */
  countryCode: string;
  /** Additional country codes for border summits. */
  alsoCountryCodes?: string[];
  continent: "Europe" | "Asia" | "Africa" | "North America" | "South America" | "Oceania" | "Antarctica";
  tier: MountainTier;
  /** True when this is its country's highest summit. */
  nationalPeak?: boolean;
  /** Alternate slugs that should resolve to this mountain. */
  aliases?: string[];
  /** One-line editorial hook (English), shown as a lead where present. */
  blurb?: string;
}

// ── The dataset ──────────────────────────────────────────────────────────────
// Grouped by region for maintenance; order within the array is not significant
// (the resolver indexes by slug and queries sort explicitly).
const CORE_MOUNTAINS: Mountain[] = [
  // ============ The eight-thousanders + Himalaya/Karakoram ============
  { name: "Mount Everest", slug: "everest", lat: 27.9881, lon: 86.925, summitM: 8849, prominenceM: 8849, valleyM: 5364, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 3, nationalPeak: true, aliases: ["mount-everest", "sagarmatha", "chomolungma"], blurb: "Earth's highest point above sea level." },
  { name: "K2", slug: "k2", lat: 35.8808, lon: 76.5133, summitM: 8611, prominenceM: 4020, valleyM: 5150, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], nationalPeak: true, continent: "Asia", tier: 3, aliases: ["mount-godwin-austen", "chhogori"], blurb: "The Savage Mountain — the world's second-highest peak." },
  { name: "Kangchenjunga", slug: "kangchenjunga", lat: 27.7025, lon: 88.1475, summitM: 8586, prominenceM: 3922, valleyM: 4700, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["IN"], continent: "Asia", tier: 2, aliases: ["kanchenjunga"], blurb: "Third-highest on Earth, sacred to Sikkim." },
  { name: "Lhotse", slug: "lhotse", lat: 27.9617, lon: 86.9333, summitM: 8516, prominenceM: 610, valleyM: 5364, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, blurb: "The fourth-highest mountain on Earth, joined to Everest by the high saddle of the South Col." },
  { name: "Makalu", slug: "makalu", lat: 27.8897, lon: 87.0886, summitM: 8485, prominenceM: 2378, valleyM: 4870, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, blurb: "Fifth-highest on the planet, it rises east of Everest as an almost flawless four-sided pyramid of rock and ice." },
  { name: "Cho Oyu", slug: "cho-oyu", lat: 28.0942, lon: 86.6608, summitM: 8188, prominenceM: 2340, valleyM: 5000, range: "Himalaya", country: "Nepal", countryCode: "NP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 2, blurb: "Known as the Turquoise Goddess, the sixth-highest peak is widely considered the most attainable of all the eight-thousanders." },
  { name: "Dhaulagiri", slug: "dhaulagiri", lat: 28.6983, lon: 83.4875, summitM: 8167, prominenceM: 3357, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "Its Sanskrit name means the White Mountain, and as the seventh-highest on Earth it soars in one clean sweep above the Kali Gandaki gorge." },
  { name: "Manaslu", slug: "manaslu", lat: 28.55, lon: 84.5597, summitM: 8163, prominenceM: 3092, valleyM: 2700, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "Named the Mountain of the Spirit, the eighth-highest summit presides over one of the wildest trekking circuits in Nepal." },
  { name: "Nanga Parbat", slug: "nanga-parbat", lat: 35.2375, lon: 74.5892, summitM: 8126, prominenceM: 4608, valleyM: 3500, range: "Himalaya", country: "Pakistan", countryCode: "PK", continent: "Asia", tier: 2, aliases: ["diamir"], blurb: "The Killer Mountain, western anchor of the Himalaya." },
  { name: "Annapurna I", slug: "annapurna", lat: 28.5961, lon: 83.8203, summitM: 8091, prominenceM: 2984, valleyM: 2500, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, aliases: ["annapurna-i"], blurb: "The first eight-thousander ever climbed, in 1950, it remains the deadliest of the fourteen for those who follow." },
  { name: "Gasherbrum I", slug: "gasherbrum-i", lat: 35.7239, lon: 76.6961, summitM: 8080, prominenceM: 2155, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1, aliases: ["hidden-peak"] },
  { name: "Broad Peak", slug: "broad-peak", lat: 35.8106, lon: 76.5686, summitM: 8051, prominenceM: 1701, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Gasherbrum II", slug: "gasherbrum-ii", lat: 35.7581, lon: 76.6533, summitM: 8035, prominenceM: 1523, valleyM: 5000, range: "Karakoram", country: "Pakistan", countryCode: "PK", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1 },
  { name: "Shishapangma", slug: "shishapangma", lat: 28.3525, lon: 85.7789, summitM: 8027, prominenceM: 2897, valleyM: 5000, range: "Himalaya", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["gosainthan"] },
  { name: "Ama Dablam", slug: "ama-dablam", lat: 27.8617, lon: 86.8611, summitM: 6812, prominenceM: 1041, valleyM: 3800, range: "Himalaya", country: "Nepal", countryCode: "NP", continent: "Asia", tier: 2, blurb: "The Matterhorn of the Himalaya, above the Everest trail." },
  { name: "Gongga Shan", slug: "gongga-shan", lat: 29.5953, lon: 101.8789, summitM: 7556, prominenceM: 3642, valleyM: 2900, range: "Daxue Mountains", country: "China", countryCode: "CN", nationalPeak: true, continent: "Asia", tier: 1, aliases: ["minya-konka"] },

  // ============ The Seven Summits (continental highpoints not above) ============
  { name: "Aconcagua", slug: "aconcagua", lat: -32.6533, lon: -70.0109, summitM: 6961, prominenceM: 6961, valleyM: 2400, range: "Andes", country: "Argentina", countryCode: "AR", continent: "South America", tier: 3, nationalPeak: true, blurb: "Highest peak of the Americas and the Southern Hemisphere." },
  { name: "Denali", slug: "denali", lat: 63.0692, lon: -151.0069, summitM: 6190, prominenceM: 6144, valleyM: 640, range: "Alaska Range", country: "United States", countryCode: "US", continent: "North America", tier: 3, nationalPeak: true, aliases: ["mount-mckinley", "mt-mckinley"], blurb: "The High One — the tallest mountain in North America." },
  { name: "Kilimanjaro", slug: "kilimanjaro", lat: -3.0758, lon: 37.3533, summitM: 5895, prominenceM: 5885, valleyM: 1800, range: "Eastern Rift", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 3, nationalPeak: true, aliases: ["mount-kilimanjaro", "uhuru-peak"], blurb: "Africa's rooftop — a free-standing volcano crowned with ice." },
  { name: "Mount Elbrus", slug: "elbrus", lat: 43.3499, lon: 42.4453, summitM: 5642, prominenceM: 4741, valleyM: 2350, range: "Caucasus", country: "Russia", countryCode: "RU", continent: "Europe", tier: 3, nationalPeak: true, aliases: ["mount-elbrus"], blurb: "The highest mountain in Europe, a twin-coned Caucasus volcano." },
  { name: "Mount Vinson", slug: "vinson", lat: -78.5254, lon: -85.6171, summitM: 4892, prominenceM: 4892, valleyM: 2100, range: "Sentinel Range", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 2, nationalPeak: true, aliases: ["vinson-massif", "mount-vinson"], blurb: "Antarctica's highest point, deep in the Sentinel Range." },
  { name: "Puncak Jaya", slug: "puncak-jaya", lat: -4.0784, lon: 137.1583, summitM: 4884, prominenceM: 4884, valleyM: 3900, range: "Sudirman Range", country: "Indonesia", countryCode: "ID", nationalPeak: true, continent: "Oceania", tier: 2, aliases: ["carstensz-pyramid"], blurb: "The highest island peak on Earth, with equatorial glaciers." },
  { name: "Mount Kosciuszko", slug: "kosciuszko", lat: -36.4558, lon: 148.2634, summitM: 2228, prominenceM: 2228, valleyM: 1300, range: "Snowy Mountains", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 2, nationalPeak: true, aliases: ["mount-kosciuszko"], blurb: "Mainland Australia's highest point." },

  // ============ The Alps ============
  { name: "Mont Blanc", slug: "mont-blanc", lat: 45.8326, lon: 6.8652, summitM: 4806, prominenceM: 4696, valleyM: 1035, range: "Alps", country: "France", countryCode: "FR", alsoCountryCodes: ["IT"], continent: "Europe", tier: 3, nationalPeak: true, aliases: ["monte-bianco"], blurb: "The White Mountain — the highest summit in the Alps and Western Europe." },
  { name: "Monte Rosa (Dufourspitze)", slug: "monte-rosa", lat: 45.9369, lon: 7.8669, summitM: 4634, prominenceM: 2165, valleyM: 1620, range: "Alps", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["IT"], continent: "Europe", tier: 2, nationalPeak: true, aliases: ["dufourspitze", "dufour-peak"], blurb: "Switzerland's highest point, the Dufourspitze of the Monte Rosa massif." },
  { name: "Matterhorn", slug: "matterhorn", lat: 45.9763, lon: 7.6586, summitM: 4478, prominenceM: 1042, valleyM: 1620, range: "Alps", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["IT"], continent: "Europe", tier: 3, aliases: ["cervino", "mont-cervin"], blurb: "The iconic pyramid above Zermatt — perhaps the most photographed peak on Earth." },
  { name: "Dom", slug: "dom", lat: 46.0942, lon: 7.8589, summitM: 4545, prominenceM: 1046, valleyM: 1600, range: "Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "Highest summit lying entirely within Switzerland." },
  { name: "Weisshorn", slug: "weisshorn", lat: 46.1017, lon: 7.7167, summitM: 4506, prominenceM: 1235, valleyM: 1600, range: "Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "Often called the most beautiful of the Alps, a near-perfect pyramid of ice and rock between Zermatt and Zinal." },
  { name: "Jungfrau", slug: "jungfrau", lat: 46.5367, lon: 7.9625, summitM: 4158, prominenceM: 695, valleyM: 800, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 2, blurb: "The Maiden of the Bernese Oberland, above the Jungfraujoch railway." },
  { name: "Mönch", slug: "monch", lat: 46.5586, lon: 7.9964, summitM: 4107, prominenceM: 341, valleyM: 800, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["moench"], blurb: "The middle peak of the famous Eiger-Mönch-Jungfrau trio above Grindelwald." },
  { name: "Eiger", slug: "eiger", lat: 46.5775, lon: 8.0053, summitM: 3967, prominenceM: 361, valleyM: 940, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 3, blurb: "The Ogre — its mile-high North Face is a mountaineering legend." },
  { name: "Piz Bernina", slug: "piz-bernina", lat: 46.3828, lon: 9.9086, summitM: 4049, prominenceM: 2234, valleyM: 1800, range: "Bernina Range", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, blurb: "The easternmost four-thousander in the Alps." },
  { name: "Gran Paradiso", slug: "gran-paradiso", lat: 45.5175, lon: 7.2686, summitM: 4061, prominenceM: 1891, valleyM: 1500, range: "Graian Alps", country: "Italy", countryCode: "IT", nationalPeak: true, continent: "Europe", tier: 1, blurb: "The highest peak entirely within Italy." },
  { name: "Grossglockner", slug: "grossglockner", lat: 47.0744, lon: 12.6939, summitM: 3798, prominenceM: 2424, valleyM: 1200, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 3, nationalPeak: true, aliases: ["grossglockner-mountain"], blurb: "Austria's highest mountain, above its famous alpine road." },
  { name: "Wildspitze", slug: "wildspitze", lat: 46.8853, lon: 10.8672, summitM: 3768, prominenceM: 2261, valleyM: 1400, range: "Ötztal Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest peak of the Tyrol." },
  { name: "Grossvenediger", slug: "grossvenediger", lat: 47.1094, lon: 12.3467, summitM: 3657, prominenceM: 1165, valleyM: 1500, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "One of Austria's highest peaks, a broad glaciated giant of the Hohe Tauern known as the Venediger." },
  { name: "Ortler", slug: "ortler", lat: 46.5089, lon: 10.5447, summitM: 3905, prominenceM: 1953, valleyM: 1900, range: "Ortler Alps", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, aliases: ["ortles"], blurb: "The highest peak of the Eastern Alps outside the Bernina." },
  { name: "Marmolada", slug: "marmolada", lat: 46.4342, lon: 11.8517, summitM: 3343, prominenceM: 2131, valleyM: 1450, range: "Dolomites", country: "Italy", countryCode: "IT", continent: "Europe", tier: 2, aliases: ["punta-penia"], blurb: "The Queen of the Dolomites and its only glacier." },
  { name: "Zugspitze", slug: "zugspitze", lat: 47.4211, lon: 10.9853, summitM: 2962, prominenceM: 1746, valleyM: 700, range: "Wetterstein", country: "Germany", countryCode: "DE", alsoCountryCodes: ["AT"], continent: "Europe", tier: 3, nationalPeak: true, aliases: ["zugspitze-mountain"], blurb: "Germany's highest mountain, on the Bavarian–Tyrolean border." },
  { name: "Watzmann", slug: "watzmann", lat: 47.5553, lon: 12.9231, summitM: 2713, prominenceM: 1798, valleyM: 600, range: "Berchtesgaden Alps", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2, blurb: "The brooding peak above Berchtesgaden and the Königssee." },
  { name: "Dachstein", slug: "dachstein", lat: 47.4756, lon: 13.6058, summitM: 2995, prominenceM: 2136, valleyM: 700, range: "Northern Limestone Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["hoher-dachstein"], blurb: "A glaciated limestone massif above Hallstatt, riddled with famous ice caves and Austria's northern glaciers." },
  { name: "Säntis", slug: "santis", lat: 47.2494, lon: 9.3433, summitM: 2502, prominenceM: 2021, valleyM: 900, range: "Appenzell Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["saentis"], blurb: "The landmark of eastern Switzerland with a vast panorama." },
  { name: "Triglav", slug: "triglav", lat: 46.3786, lon: 13.8367, summitM: 2864, prominenceM: 2052, valleyM: 700, range: "Julian Alps", country: "Slovenia", countryCode: "SI", continent: "Europe", tier: 2, nationalPeak: true, blurb: "Slovenia's national symbol, on its flag and its highest point." },
  { name: "Grosser Priel", slug: "grosser-priel", lat: 47.7147, lon: 14.0631, summitM: 2515, prominenceM: 1428, valleyM: 600, range: "Totes Gebirge", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "A pale limestone landmark over the Salzkammergut, the Grosser Priel is the highest peak of the Totes Gebirge." },

  // ============ Rest of Europe (national highpoints & famous walks) ============
  { name: "Mulhacén", slug: "mulhacen", lat: 37.0533, lon: -3.3117, summitM: 3479, prominenceM: 3285, valleyM: 1600, range: "Sierra Nevada", country: "Spain", countryCode: "ES", continent: "Europe", tier: 2, nationalPeak: true, blurb: "The highest peak of mainland Spain, above Granada." },
  { name: "Aneto", slug: "aneto", lat: 42.6317, lon: 0.6578, summitM: 3404, prominenceM: 2812, valleyM: 1900, range: "Pyrenees", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, blurb: "The highest summit of the Pyrenees." },
  { name: "Teide", slug: "teide", lat: 28.2724, lon: -16.6425, summitM: 3715, prominenceM: 3715, valleyM: 2100, range: "Canary Islands", country: "Spain", countryCode: "ES", continent: "Africa", tier: 2, aliases: ["mount-teide", "pico-del-teide"], blurb: "Spain's highest point, a volcano on Tenerife." },
  { name: "Monte Perdido", slug: "monte-perdido", lat: 42.6767, lon: 0.0353, summitM: 3355, prominenceM: 1076, valleyM: 1800, range: "Pyrenees", country: "Spain", countryCode: "ES", continent: "Europe", tier: 1, aliases: ["mont-perdu"], blurb: "Above the Ordesa canyon, Monte Perdido is Europe's highest limestone massif and the third summit of the Pyrenees." },
  { name: "Pic du Midi d'Ossau", slug: "pic-du-midi-dossau", lat: 42.8433, lon: -0.4381, summitM: 2884, prominenceM: 720, valleyM: 1100, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The twin-horned emblem of the French Pyrenees, rising alone above the Ossau valley in the Bearn." },
  { name: "Corno Grande", slug: "corno-grande", lat: 42.4692, lon: 13.5644, summitM: 2912, prominenceM: 2476, valleyM: 1000, range: "Apennines", country: "Italy", countryCode: "IT", continent: "Europe", tier: 1, blurb: "The highest peak of the Apennines, in the Gran Sasso." },
  { name: "Mount Etna", slug: "etna", lat: 37.751, lon: 14.9934, summitM: 3357, prominenceM: 3357, valleyM: 700, range: "Sicily", country: "Italy", countryCode: "IT", continent: "Europe", tier: 2, aliases: ["mount-etna", "mongibello"], blurb: "Europe's most active volcano, looming over eastern Sicily." },
  { name: "Ben Nevis", slug: "ben-nevis", lat: 56.7969, lon: -5.0036, summitM: 1345, prominenceM: 1345, valleyM: 20, range: "Grampian Mountains", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 3, nationalPeak: true, aliases: ["the-ben"], blurb: "Britain's highest mountain, above Fort William." },
  { name: "Snowdon", slug: "snowdon", lat: 53.0685, lon: -4.0764, summitM: 1085, prominenceM: 1039, valleyM: 100, range: "Snowdonia", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, aliases: ["yr-wyddfa"], blurb: "The highest peak in Wales, Yr Wyddfa." },
  { name: "Scafell Pike", slug: "scafell-pike", lat: 54.4542, lon: -3.2117, summitM: 978, prominenceM: 912, valleyM: 80, range: "Lake District", country: "United Kingdom", countryCode: "GB", continent: "Europe", tier: 2, blurb: "England's highest mountain, in the Lake District." },
  { name: "Carrauntoohil", slug: "carrauntoohil", lat: 52.0004, lon: -9.7422, summitM: 1038, prominenceM: 1038, valleyM: 100, range: "MacGillycuddy's Reeks", country: "Ireland", countryCode: "IE", continent: "Europe", tier: 1, nationalPeak: true, blurb: "Ireland's highest peak, in County Kerry." },
  { name: "Galdhøpiggen", slug: "galdhopiggen", lat: 61.6361, lon: 8.3125, summitM: 2469, prominenceM: 2372, valleyM: 1150, range: "Jotunheimen", country: "Norway", countryCode: "NO", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["galdhoepiggen"], blurb: "Northern Europe's highest mountain, in the Jotunheimen." },
  { name: "Kebnekaise", slug: "kebnekaise", lat: 67.9012, lon: 18.5133, summitM: 2097, prominenceM: 1754, valleyM: 700, range: "Scandinavian Mountains", country: "Sweden", countryCode: "SE", continent: "Europe", tier: 2, nationalPeak: true, blurb: "Sweden's highest mountain, in Arctic Lapland." },
  { name: "Halti", slug: "halti", lat: 69.3061, lon: 21.2542, summitM: 1324, prominenceM: 12, valleyM: 600, range: "Scandinavian Mountains", country: "Finland", countryCode: "FI", continent: "Europe", tier: 1, nationalPeak: true, blurb: "Finland's highest point, on the Norwegian border." },
  { name: "Hvannadalshnúkur", slug: "hvannadalshnukur", lat: 64.0158, lon: -16.6753, summitM: 2110, prominenceM: 2110, valleyM: 100, range: "Vatnajökull", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 1, nationalPeak: true, blurb: "Iceland's highest peak, on the Öræfajökull volcano." },
  { name: "Gerlachovský štít", slug: "gerlachovsky-stit", lat: 49.1636, lon: 20.1339, summitM: 2655, prominenceM: 2355, valleyM: 900, range: "High Tatras", country: "Slovakia", countryCode: "SK", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["gerlach"], blurb: "The highest peak of the Carpathians and Slovakia." },
  { name: "Rysy", slug: "rysy", lat: 49.1794, lon: 20.0881, summitM: 2501, prominenceM: 197, valleyM: 900, range: "High Tatras", country: "Poland", countryCode: "PL", alsoCountryCodes: ["SK"], continent: "Europe", tier: 2, nationalPeak: true, blurb: "The highest point of Poland, in the Tatras." },
  { name: "Moldoveanu", slug: "moldoveanu", lat: 45.5992, lon: 24.7361, summitM: 2544, prominenceM: 1774, valleyM: 700, range: "Făgăraș Mountains", country: "Romania", countryCode: "RO", continent: "Europe", tier: 1, nationalPeak: true, aliases: ["moldoveanu-peak"], blurb: "Romania's highest peak in the Southern Carpathians." },
  { name: "Musala", slug: "musala", lat: 42.1794, lon: 23.5853, summitM: 2925, prominenceM: 2473, valleyM: 1400, range: "Rila", country: "Bulgaria", countryCode: "BG", continent: "Europe", tier: 2, nationalPeak: true, blurb: "The highest peak of the Balkan Peninsula." },
  { name: "Mount Olympus", slug: "olympus", lat: 40.0885, lon: 22.3583, summitM: 2917, prominenceM: 2355, valleyM: 300, range: "Olympus Range", country: "Greece", countryCode: "GR", continent: "Europe", tier: 2, nationalPeak: true, aliases: ["mount-olympus", "mytikas"], blurb: "The mythological home of the Greek gods, Greece's highest peak." },
  { name: "Midžor", slug: "midzor", lat: 43.3897, lon: 22.6739, summitM: 2169, prominenceM: 782, valleyM: 700, range: "Balkan Mountains", country: "Serbia", countryCode: "RS", continent: "Europe", tier: 1, nationalPeak: true, aliases: ["midzor-serbia"], blurb: "Serbia's highest peak, on the Bulgarian border." },
  { name: "Hoverla", slug: "hoverla", lat: 48.16, lon: 24.5, summitM: 2061, prominenceM: 1046, valleyM: 900, range: "Carpathians", country: "Ukraine", countryCode: "UA", continent: "Europe", tier: 1, nationalPeak: true, blurb: "Ukraine's highest mountain, in the Chornohora." },
  { name: "Snæfell", slug: "snaefell", lat: 64.8022, lon: -15.6353, summitM: 1833, valleyM: 600, range: "Eastern Iceland", country: "Iceland", countryCode: "IS", continent: "Europe", tier: 1, aliases: ["snaefell-iceland"], blurb: "A free-standing peak in Iceland's eastern highlands." },
  { name: "Brocken", slug: "brocken", lat: 51.7994, lon: 10.6156, summitM: 1141, prominenceM: 856, valleyM: 250, range: "Harz", country: "Germany", countryCode: "DE", continent: "Europe", tier: 2, aliases: ["blocksberg"], blurb: "The highest peak of northern Germany, wreathed in fog and legend." },
  { name: "Feldberg", slug: "feldberg", lat: 47.8736, lon: 8.0044, summitM: 1493, prominenceM: 1147, valleyM: 800, range: "Black Forest", country: "Germany", countryCode: "DE", continent: "Europe", tier: 1, blurb: "The highest mountain of the Black Forest." },
  { name: "Schneekoppe", slug: "schneekoppe", lat: 50.7361, lon: 15.7397, summitM: 1603, prominenceM: 1202, valleyM: 500, range: "Giant Mountains", country: "Czech Republic", countryCode: "CZ", alsoCountryCodes: ["PL"], continent: "Europe", tier: 1, nationalPeak: true, aliases: ["snezka", "sniezka"], blurb: "The highest peak of the Czech Republic, in the Krkonoše." },
  { name: "Vignemale", slug: "vignemale", lat: 42.7714, lon: -0.1414, summitM: 3298, prominenceM: 866, valleyM: 1400, range: "Pyrenees", country: "France", countryCode: "FR", continent: "Europe", tier: 1, blurb: "The highest French summit of the Pyrenees." },

  // ============ North America ============
  { name: "Mount Logan", slug: "mount-logan", lat: 60.5672, lon: -140.4053, summitM: 5959, prominenceM: 5250, valleyM: 800, range: "Saint Elias Mountains", country: "Canada", countryCode: "CA", continent: "North America", tier: 2, nationalPeak: true, aliases: ["logan"], blurb: "Canada's highest mountain, with the largest base circumference on Earth." },
  { name: "Pico de Orizaba", slug: "pico-de-orizaba", lat: 19.0303, lon: -97.2683, summitM: 5636, prominenceM: 4922, valleyM: 2600, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 2, nationalPeak: true, aliases: ["citlaltepetl", "orizaba"], blurb: "Mexico's highest peak and North America's tallest volcano." },
  { name: "Mount Whitney", slug: "mount-whitney", lat: 36.5785, lon: -118.2923, summitM: 4421, prominenceM: 3072, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 2, aliases: ["whitney"], blurb: "The highest summit in the contiguous United States." },
  { name: "Mount Rainier", slug: "mount-rainier", lat: 46.8523, lon: -121.7603, summitM: 4392, prominenceM: 4023, valleyM: 500, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 3, aliases: ["rainier", "tahoma"], blurb: "A glaciated stratovolcano towering over Seattle." },
  { name: "Mount Shasta", slug: "mount-shasta", lat: 41.409, lon: -122.1949, summitM: 4322, prominenceM: 2994, valleyM: 1100, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["shasta"], blurb: "A colossal glaciated volcano rising alone over northern California, steeped in myth and mystery." },
  { name: "Mount Elbert", slug: "mount-elbert", lat: 39.1178, lon: -106.4453, summitM: 4401, prominenceM: 2772, valleyM: 3000, range: "Rocky Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, aliases: ["elbert"], blurb: "The highest peak of the Rocky Mountains." },
  { name: "Grand Teton", slug: "grand-teton", lat: 43.7412, lon: -110.8024, summitM: 4199, prominenceM: 2122, valleyM: 2000, range: "Teton Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "The soaring centrepiece of the Teton Range." },
  { name: "Longs Peak", slug: "longs-peak", lat: 40.2549, lon: -105.6151, summitM: 4346, prominenceM: 855, valleyM: 2800, range: "Rocky Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "Its sheer east face known to climbers as the Diamond, Longs Peak crowns Rocky Mountain National Park." },
  { name: "Pikes Peak", slug: "pikes-peak", lat: 38.8405, lon: -105.0442, summitM: 4302, prominenceM: 1685, valleyM: 1800, range: "Rocky Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 1, blurb: "The inspiration for “America the Beautiful,” above Colorado Springs." },
  { name: "Mount Hood", slug: "mount-hood", lat: 45.3736, lon: -121.6959, summitM: 3429, prominenceM: 2359, valleyM: 600, range: "Cascade Range", country: "United States", countryCode: "US", continent: "North America", tier: 2, aliases: ["hood"], blurb: "Oregon's highest peak, a glacier-clad volcano." },
  { name: "Mount Washington", slug: "mount-washington", lat: 44.2705, lon: -71.3033, summitM: 1917, prominenceM: 1874, valleyM: 400, range: "White Mountains", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "Home to some of the world's most extreme recorded weather." },
  { name: "Half Dome", slug: "half-dome", lat: 37.746, lon: -119.5332, summitM: 2694, prominenceM: 460, valleyM: 1200, range: "Sierra Nevada", country: "United States", countryCode: "US", continent: "North America", tier: 2, blurb: "The granite icon of Yosemite Valley." },
  { name: "Popocatépetl", slug: "popocatepetl", lat: 19.0224, lon: -98.6279, summitM: 5393, prominenceM: 3020, valleyM: 2200, range: "Trans-Mexican Volcanic Belt", country: "Mexico", countryCode: "MX", continent: "North America", tier: 1, aliases: ["popo"], blurb: "An active volcano between Mexico City and Puebla." },

  // ============ South America ============
  { name: "Ojos del Salado", slug: "ojos-del-salado", lat: -27.1092, lon: -68.5417, summitM: 6893, prominenceM: 3688, valleyM: 3800, range: "Andes", country: "Chile", countryCode: "CL", alsoCountryCodes: ["AR"], continent: "South America", tier: 2, nationalPeak: true, blurb: "The highest volcano on Earth and Chile's highest point." },
  { name: "Chimborazo", slug: "chimborazo", lat: -1.4693, lon: -78.8175, summitM: 6263, prominenceM: 4118, valleyM: 3800, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 2, nationalPeak: true, blurb: "Its summit is the farthest point from Earth's centre." },
  { name: "Huascarán", slug: "huascaran", lat: -9.1217, lon: -77.6044, summitM: 6768, prominenceM: 2776, valleyM: 3000, range: "Cordillera Blanca", country: "Peru", countryCode: "PE", continent: "South America", tier: 2, nationalPeak: true, blurb: "Peru's highest mountain, in the Cordillera Blanca." },
  { name: "Cotopaxi", slug: "cotopaxi", lat: -0.6807, lon: -78.4377, summitM: 5897, prominenceM: 2500, valleyM: 3500, range: "Andes", country: "Ecuador", countryCode: "EC", continent: "South America", tier: 2, blurb: "One of the world's highest active volcanoes, near Quito." },
  { name: "Cerro Fitz Roy", slug: "fitz-roy", lat: -49.2717, lon: -73.0442, summitM: 3405, prominenceM: 1951, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 2, aliases: ["fitzroy", "cerro-chalten"], blurb: "The jagged Patagonian spire above El Chaltén." },
  { name: "Cerro Torre", slug: "cerro-torre", lat: -49.2933, lon: -73.0989, summitM: 3128, prominenceM: 1250, valleyM: 400, range: "Southern Patagonian Andes", country: "Argentina", countryCode: "AR", alsoCountryCodes: ["CL"], continent: "South America", tier: 1, blurb: "A storm-battered granite tower crowned with rime ice." },
  { name: "Nevado Sajama", slug: "sajama", lat: -18.1064, lon: -68.8836, summitM: 6542, prominenceM: 2428, valleyM: 4200, range: "Andes", country: "Bolivia", countryCode: "BO", continent: "South America", tier: 1, nationalPeak: true, blurb: "Bolivia's highest peak, a snow-capped volcano." },
  { name: "Pico Bolívar", slug: "pico-bolivar", lat: 8.5406, lon: -71.0472, summitM: 4978, prominenceM: 3423, valleyM: 1600, range: "Cordillera de Mérida", country: "Venezuela", countryCode: "VE", continent: "South America", tier: 1, nationalPeak: true, blurb: "Venezuela's highest peak, above Mérida." },
  { name: "Villarrica", slug: "villarrica", lat: -39.42, lon: -71.9333, summitM: 2847, prominenceM: 1500, valleyM: 230, range: "Andes", country: "Chile", countryCode: "CL", continent: "South America", tier: 1, blurb: "One of Chile's most active volcanoes, with a lava lake." },

  // ============ Africa ============
  { name: "Mount Kenya", slug: "mount-kenya", lat: -0.1522, lon: 37.3084, summitM: 5199, prominenceM: 3825, valleyM: 2000, range: "Mount Kenya", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 2, nationalPeak: true, aliases: ["batian", "kirinyaga"], blurb: "Africa's second-highest mountain, an eroded volcano on the equator." },
  { name: "Mount Stanley", slug: "mount-stanley", lat: 0.3856, lon: 29.8719, summitM: 5109, prominenceM: 3951, valleyM: 1600, range: "Rwenzori Mountains", country: "Uganda", countryCode: "UG", alsoCountryCodes: ["CD"], continent: "Africa", tier: 1, nationalPeak: true, aliases: ["margherita-peak"], blurb: "The glaciated high point of the Mountains of the Moon." },
  { name: "Ras Dashen", slug: "ras-dashen", lat: 13.2333, lon: 38.3667, summitM: 4550, prominenceM: 3997, valleyM: 2500, range: "Simien Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["ras-dejen"], blurb: "Ethiopia's highest peak, in the Simien Mountains." },
  { name: "Mount Meru", slug: "mount-meru", lat: -3.2456, lon: 36.7517, summitM: 4562, prominenceM: 3170, valleyM: 1400, range: "Eastern Rift", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, blurb: "A dramatic volcano and popular Kilimanjaro warm-up." },
  { name: "Toubkal", slug: "toubkal", lat: 31.0606, lon: -7.9153, summitM: 4167, prominenceM: 3755, valleyM: 1700, range: "Atlas Mountains", country: "Morocco", countryCode: "MA", continent: "Africa", tier: 2, nationalPeak: true, aliases: ["jbel-toubkal"], blurb: "North Africa's highest peak, in the High Atlas." },
  { name: "Table Mountain", slug: "table-mountain", lat: -33.9575, lon: 18.4033, summitM: 1085, prominenceM: 1055, valleyM: 5, range: "Cape Fold Belt", country: "South Africa", countryCode: "ZA", continent: "Africa", tier: 2, blurb: "The flat-topped icon above Cape Town." },
  { name: "Thabana Ntlenyana", slug: "thabana-ntlenyana", lat: -29.4717, lon: 29.2683, summitM: 3482, prominenceM: 2390, valleyM: 2000, range: "Drakensberg", country: "Lesotho", countryCode: "LS", continent: "Africa", tier: 1, nationalPeak: true, blurb: "The highest peak in southern Africa." },
  { name: "Emi Koussi", slug: "emi-koussi", lat: 19.7922, lon: 18.5333, summitM: 3445, prominenceM: 2934, valleyM: 500, range: "Tibesti", country: "Chad", countryCode: "TD", continent: "Africa", tier: 1, nationalPeak: true, blurb: "The highest peak of the Sahara." },

  // ============ Asia (beyond the Himalaya) ============
  { name: "Mount Fuji", slug: "fuji", lat: 35.3606, lon: 138.7278, summitM: 3776, prominenceM: 3776, valleyM: 800, range: "Fuji Volcanic Zone", country: "Japan", countryCode: "JP", continent: "Asia", tier: 3, nationalPeak: true, aliases: ["mount-fuji", "fujisan", "fuji-san"], blurb: "Japan's sacred, near-perfect volcanic cone." },
  { name: "Mount Damāvand", slug: "damavand", lat: 35.955, lon: 52.11, summitM: 5610, prominenceM: 4667, valleyM: 2000, range: "Alborz", country: "Iran", countryCode: "IR", continent: "Asia", tier: 2, nationalPeak: true, aliases: ["mount-damavand"], blurb: "The highest peak in the Middle East, a dormant volcano near Tehran." },
  { name: "Mount Ararat", slug: "ararat", lat: 39.7019, lon: 44.2983, summitM: 5137, prominenceM: 3611, valleyM: 800, range: "Armenian Highlands", country: "Turkey", countryCode: "TR", continent: "Asia", tier: 2, nationalPeak: true, aliases: ["agri-dagi", "mount-ararat"], blurb: "Turkey's highest peak, a snow-capped volcano of legend." },
  { name: "Mount Kinabalu", slug: "kinabalu", lat: 6.0752, lon: 116.5583, summitM: 4095, prominenceM: 4095, valleyM: 1500, range: "Crocker Range", country: "Malaysia", countryCode: "MY", continent: "Asia", tier: 2, nationalPeak: true, aliases: ["mount-kinabalu"], blurb: "The highest peak of Borneo and Malaysia." },
  { name: "Hkakabo Razi", slug: "hkakabo-razi", lat: 28.32, lon: 97.5217, summitM: 5881, prominenceM: 2145, valleyM: 1000, range: "Himalaya", country: "Myanmar", countryCode: "MM", continent: "Asia", tier: 1, nationalPeak: true, blurb: "Southeast Asia's highest mountain." },
  { name: "Fansipan", slug: "fansipan", lat: 22.3033, lon: 103.775, summitM: 3147, prominenceM: 1613, valleyM: 1500, range: "Hoàng Liên Son", country: "Vietnam", countryCode: "VN", continent: "Asia", tier: 2, nationalPeak: true, aliases: ["phan-xi-pang"], blurb: "The Roof of Indochina, Vietnam's highest peak." },
  { name: "Hallasan", slug: "hallasan", lat: 33.3617, lon: 126.5292, summitM: 1947, prominenceM: 1947, valleyM: 100, range: "Jeju Island", country: "South Korea", countryCode: "KR", continent: "Asia", tier: 2, nationalPeak: true, aliases: ["halla", "mount-halla"], blurb: "A shield volcano and South Korea's highest point, on Jeju." },
  { name: "Paektu Mountain", slug: "paektu", lat: 41.9931, lon: 128.0778, summitM: 2744, prominenceM: 2593, valleyM: 700, range: "Baekdudaegan", country: "North Korea", countryCode: "KP", alsoCountryCodes: ["CN"], continent: "Asia", tier: 1, nationalPeak: true, aliases: ["baekdu", "changbai"], blurb: "A sacred volcano with a vast crater lake on the China border." },
  { name: "Mount Apo", slug: "mount-apo", lat: 6.9872, lon: 125.2708, summitM: 2954, prominenceM: 2954, valleyM: 500, range: "Mindanao", country: "Philippines", countryCode: "PH", continent: "Asia", tier: 1, nationalPeak: true, blurb: "The highest mountain in the Philippines." },
  { name: "Mount Rinjani", slug: "rinjani", lat: -8.4142, lon: 116.4575, summitM: 3726, prominenceM: 3726, valleyM: 500, range: "Lombok", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 2, aliases: ["gunung-rinjani"], blurb: "A volcano with a spectacular crater lake on Lombok." },
  { name: "Mount Kerinci", slug: "kerinci", lat: -1.6975, lon: 101.2644, summitM: 3805, prominenceM: 3805, valleyM: 1500, range: "Barisan Mountains", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["gunung-kerinci"], blurb: "The highest volcano in Indonesia, on Sumatra." },
  { name: "Mount Semeru", slug: "semeru", lat: -8.1077, lon: 112.9224, summitM: 3676, prominenceM: 3676, valleyM: 800, range: "Tengger", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 1, aliases: ["mahameru"], blurb: "Java's highest and most active volcano." },
  { name: "Mount Batur", slug: "batur", lat: -8.2422, lon: 115.3753, summitM: 1717, prominenceM: 700, valleyM: 1030, range: "Bali", country: "Indonesia", countryCode: "ID", continent: "Asia", tier: 2, aliases: ["mount-batur", "gunung-batur"], blurb: "A popular sunrise trek up an active volcano, above a crater lake on Bali." },
  { name: "Mount Tai", slug: "mount-tai", lat: 36.2556, lon: 117.1006, summitM: 1545, prominenceM: 1273, valleyM: 150, range: "Mount Tai", country: "China", countryCode: "CN", continent: "Asia", tier: 1, aliases: ["taishan", "tai-shan"], blurb: "The most revered of China's Five Great Mountains." },
  { name: "Adam's Peak", slug: "adams-peak", lat: 6.8096, lon: 80.4994, summitM: 2243, prominenceM: 2243, valleyM: 400, range: "Central Highlands", country: "Sri Lanka", countryCode: "LK", continent: "Asia", tier: 1, aliases: ["sri-pada"], blurb: "A sacred pilgrimage peak with a famous sunrise." },

  // ============ Oceania ============
  { name: "Aoraki / Mount Cook", slug: "aoraki-mount-cook", lat: -43.595, lon: 170.1419, summitM: 3724, prominenceM: 3724, valleyM: 750, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 3, nationalPeak: true, aliases: ["mount-cook", "aoraki"], blurb: "New Zealand's highest mountain, the Cloud Piercer." },
  { name: "Mount Ruapehu", slug: "ruapehu", lat: -39.2817, lon: 175.5642, summitM: 2797, prominenceM: 2797, valleyM: 1100, range: "Taupo Volcanic Zone", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2, blurb: "The North Island's highest peak and its main ski volcano." },
  { name: "Mount Taranaki", slug: "taranaki", lat: -39.2966, lon: 174.0647, summitM: 2518, prominenceM: 2308, valleyM: 300, range: "Taranaki", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2, aliases: ["mount-egmont"], blurb: "A near-symmetrical volcanic cone on the North Island." },
  { name: "Roys Peak", slug: "roys-peak", lat: -44.6183, lon: 169.0489, summitM: 1578, prominenceM: 300, valleyM: 290, range: "Southern Alps", country: "New Zealand", countryCode: "NZ", continent: "Oceania", tier: 2, aliases: ["roy-peak"], blurb: "A classic day hike above Lake Wanaka, ending at one of New Zealand's most photographed viewpoints." },
  { name: "Mount Wilhelm", slug: "mount-wilhelm", lat: -5.7833, lon: 145.03, summitM: 4509, prominenceM: 2969, valleyM: 2500, range: "Bismarck Range", country: "Papua New Guinea", countryCode: "PG", continent: "Oceania", tier: 1, nationalPeak: true, blurb: "The highest mountain of Papua New Guinea." },
  { name: "Mount Ossa", slug: "mount-ossa", lat: -41.8697, lon: 146.0453, summitM: 1617, prominenceM: 1132, valleyM: 800, range: "Central Highlands", country: "Australia", countryCode: "AU", continent: "Oceania", tier: 1, blurb: "The highest peak of Tasmania." },

  // ============ Antarctica (beyond Vinson) ============
  { name: "Mount Erebus", slug: "erebus", lat: -77.5297, lon: 167.1467, summitM: 3794, prominenceM: 3794, valleyM: 0, range: "Ross Island", country: "Antarctica", countryCode: "AQ", continent: "Antarctica", tier: 1, aliases: ["mount-erebus"], blurb: "The world's southernmost active volcano, with a lava lake." },
];

/** The full curated dataset: the hand-authored core plus the researched extension
 *  (mountains-data-extra.ts — additional national high points and popular peaks). */
export const MOUNTAINS: Mountain[] = [...CORE_MOUNTAINS, ...MOUNTAINS_EXTRA, ...MOUNTAINS_EXTRA2, ...MOUNTAINS_EXTRA3, ...MOUNTAINS_EU1, ...MOUNTAINS_EU2, ...MOUNTAINS_EU3, ...MOUNTAINS_EU4, ...MOUNTAINS_EU5, ...MOUNTAINS_EU6, ...MOUNTAINS_EU7, ...MOUNTAINS_EU8, ...MOUNTAINS_EU9, ...MOUNTAINS_EU10, ...MOUNTAINS_EU11, ...MOUNTAINS_EU12, ...MOUNTAINS_EU13, ...MOUNTAINS_EU14, ...MOUNTAINS_EU15, ...MOUNTAINS_AU1, ...MOUNTAINS_US1, ...MOUNTAINS_US2, ...MOUNTAINS_ASIA1, ...MOUNTAINS_ASIA2, ...MOUNTAINS_ASIA3, ...MOUNTAINS_ASIA4, ...MOUNTAINS_ASIA5, ...MOUNTAINS_ASIA6, ...MOUNTAINS_ASIA7, ...MOUNTAINS_ASIA8, ...MOUNTAINS_ASIA9, ...MOUNTAINS_ASIA10, ...MOUNTAINS_ASIA11, ...MOUNTAINS_ASIA12, ...MOUNTAINS_ANDES1, ...MOUNTAINS_ANDES2, ...MOUNTAINS_ANDES3, ...MOUNTAINS_ANDES4, ...MOUNTAINS_ANDES5, ...MOUNTAINS_ANDES6, ...MOUNTAINS_ANDES7, ...MOUNTAINS_ANDES8, ...MOUNTAINS_CAUC1, ...MOUNTAINS_CAUC2, ...MOUNTAINS_NAMER1, ...MOUNTAINS_MIDEAST1, ...MOUNTAINS_JAPAN1, ...MOUNTAINS_NAMER2, ...MOUNTAINS_CAUC3, ...MOUNTAINS_AFR1, ...MOUNTAINS_SEASIA1, ...MOUNTAINS_OCEAN1, ...MOUNTAINS_POLAR1, ...MOUNTAINS_CAMERICA1, ...MOUNTAINS_EASTASIA1, ...MOUNTAINS_TURKEY1, ...MOUNTAINS_SEASIA2, ...MOUNTAINS_AFR2, ...MOUNTAINS_AFR3, ...MOUNTAINS_AFR4, ...MOUNTAINS_SEASIA3, ...MOUNTAINS_SAMERICA1, ...MOUNTAINS_CASIA1, ...MOUNTAINS_AFR5, ...MOUNTAINS_INDIA1, ...MOUNTAINS_CHINA1];

/** Total curated peaks — handy for hub copy. */
export const MOUNTAIN_COUNT = MOUNTAINS.length;
