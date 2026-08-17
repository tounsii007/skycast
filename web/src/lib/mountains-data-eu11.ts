// European depth extension — iteration 11: deepening Switzerland. More Pennine
// four-thousanders (Mischabel group), the great Bernese/central summits, Graubünden and
// Ticino high points, and the famous cable-car / funicular tourist peaks. Web-knowledge
// curated and validated (real names, plausible summit coordinates/elevations, unique
// slugs, deduped against earlier datasets). No blurb by design; native NAME localization
// for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU11: Mountain[] = [
  // ---- Pennine Alps four-thousanders (Mischabel & Zermatt) ----
  { name: "Täschhorn", slug: "taschhorn", lat: 46.0678, lon: 7.8983, summitM: 4491, prominenceM: 245, valleyM: 1450, range: "Mischabel", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["taeschhorn"] },
  { name: "Nadelhorn", slug: "nadelhorn", lat: 46.0994, lon: 7.8578, summitM: 4327, prominenceM: 297, valleyM: 1600, range: "Mischabel", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1 },
  { name: "Alphubel", slug: "alphubel", lat: 46.0567, lon: 7.8631, summitM: 4206, prominenceM: 359, valleyM: 1600, range: "Mischabel", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A broad snow dome of the Mischabel, a gentle first four-thousander above Saas-Fee." },
  { name: "Rimpfischhorn", slug: "rimpfischhorn", lat: 46.0170, lon: 7.8331, summitM: 4199, prominenceM: 462, valleyM: 1600, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A glaciated four-thousander above Saas-Fee, rising between the Mischabel and Monte Rosa giants." },
  { name: "Strahlhorn", slug: "strahlhorn", lat: 46.0031, lon: 7.8969, summitM: 4190, prominenceM: 342, valleyM: 1800, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A glaciated four-thousander above Saas-Fee, long a classic of Valais ski mountaineering." },
  { name: "Bishorn", slug: "bishorn", lat: 46.0972, lon: 7.7147, summitM: 4153, prominenceM: 218, valleyM: 1600, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1 },
  { name: "Ober Gabelhorn", slug: "ober-gabelhorn", lat: 46.0331, lon: 7.6670, summitM: 4063, prominenceM: 505, valleyM: 1600, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A shapely glaciated four-thousander set between Zermatt and Zinal in the Valais." },
  { name: "Lagginhorn", slug: "lagginhorn", lat: 46.1558, lon: 8.0011, summitM: 4010, prominenceM: 490, valleyM: 1400, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A four-thousander above Saas-Grund, among the more approachable big peaks of the Weissmies group." },

  // ---- Bernese & central Alps ----
  { name: "Schreckhorn", slug: "schreckhorn", lat: 46.5883, lon: 8.1189, summitM: 4078, prominenceM: 619, valleyM: 1400, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The northernmost four-thousander of the Alps, a dark and serious summit above Grindelwald." },
  { name: "Gross Fiescherhorn", slug: "gross-fiescherhorn", lat: 46.5478, lon: 8.0750, summitM: 4049, prominenceM: 305, valleyM: 1400, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A glaciated four-thousander of the Bernese Oberland, rising over the ice of the Great Aletsch." },
  { name: "Wetterhorn", slug: "wetterhorn", lat: 46.6000, lon: 8.1108, summitM: 3692, prominenceM: 621, valleyM: 940, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 2, blurb: "A shapely peak above Grindelwald whose 1854 ascent is often said to have launched the golden age of alpinism." },
  { name: "Bietschhorn", slug: "bietschhorn", lat: 46.3906, lon: 7.8580, summitM: 3934, prominenceM: 1127, valleyM: 900, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "A sharp horn above the Lotschental, a landmark of the UNESCO Jungfrau-Aletsch region in the Valais." },
  { name: "Dammastock", slug: "dammastock", lat: 46.6440, lon: 8.4210, summitM: 3630, prominenceM: 1470, valleyM: 1400, range: "Urner Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The highest peak of the Urner Alps, rising above the melting ice of the Rhône glacier." },

  // ---- Graubünden & Ticino ----
  { name: "Rheinwaldhorn", slug: "rheinwaldhorn", lat: 46.4919, lon: 9.0320, summitM: 3402, prominenceM: 1264, valleyM: 1000, range: "Adula Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["adula"], blurb: "The highest of the Adula Alps, a glaciated dome on the Ticino border near the infant sources of the Rhine." },
  { name: "Piz Kesch", slug: "piz-kesch", lat: 46.6170, lon: 9.8670, summitM: 3418, prominenceM: 610, valleyM: 1600, range: "Albula Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The highest of the Albula Alps, a favourite ski-touring summit above the Engadine in Graubunden." },
  { name: "Piz Linard", slug: "piz-linard", lat: 46.8470, lon: 10.0630, summitM: 3410, prominenceM: 895, valleyM: 1400, range: "Silvretta Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The highest peak of the Silvretta Alps, a pale summit above the Lower Engadine in Graubunden." },
  { name: "Piz Buin", slug: "piz-buin", lat: 46.8410, lon: 10.1190, summitM: 3312, prominenceM: 495, valleyM: 1400, range: "Silvretta Alps", country: "Switzerland", countryCode: "CH", alsoCountryCodes: ["AT"], continent: "Europe", tier: 1, blurb: "The emblem of the Silvretta on the Swiss-Austrian border, its name carried far by a famous sunscreen." },
  { name: "Basòdino", slug: "basodino", lat: 46.4128, lon: 8.4780, summitM: 3273, prominenceM: 883, valleyM: 900, range: "Lepontine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, blurb: "The highest peak of the western Ticino, cloaking one of the canton's last glaciers above the Val Bavona." },

  // ---- Tourist / cable-car & funicular peaks ----
  { name: "Niesen", slug: "niesen", lat: 46.6453, lon: 7.6520, summitM: 2362, prominenceM: 730, valleyM: 560, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 2, blurb: "A near-perfect pyramid above Lake Thun, its shape long a muse for Swiss painters." },
  { name: "Corvatsch", slug: "corvatsch", lat: 46.4181, lon: 9.8200, summitM: 3451, prominenceM: 250, valleyM: 1800, range: "Bernina Range", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["piz-corvatsch"] },
  { name: "Diavolezza", slug: "diavolezza", lat: 46.4114, lon: 9.9680, summitM: 2978, valleyM: 1800, range: "Bernina Range", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1 },
  { name: "Gemsstock", slug: "gemsstock", lat: 46.5850, lon: 8.6070, summitM: 2961, valleyM: 1440, range: "Urner Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1 },
  { name: "Weissfluhgipfel", slug: "weissfluhgipfel", lat: 46.8330, lon: 9.8160, summitM: 2843, prominenceM: 300, valleyM: 1560, range: "Plessur Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["weissfluhjoch"] },
  { name: "Männlichen", slug: "mannlichen", lat: 46.6119, lon: 7.9390, summitM: 2343, valleyM: 940, range: "Bernese Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["maennlichen"] },
  { name: "Chäserrugg", slug: "chaserrugg", lat: 47.1590, lon: 9.3180, summitM: 2262, prominenceM: 300, valleyM: 900, range: "Churfirsten", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1, aliases: ["chaeserrugg"] },
  { name: "Mont Fort", slug: "mont-fort", lat: 46.0930, lon: 7.2970, summitM: 3330, prominenceM: 300, valleyM: 1500, range: "Pennine Alps", country: "Switzerland", countryCode: "CH", continent: "Europe", tier: 1 },
];
