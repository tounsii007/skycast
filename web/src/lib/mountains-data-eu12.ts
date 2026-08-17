// European depth extension — iteration 12: deepening Austria. Ötztal/Zillertal glacier
// giants, the Hohe Tauern (Hochalmspitze, Ankogel, Sonnblick), the Northern Limestone
// Alps / Karwendel / Kaisergebirge, and the Innsbruck and ski-resort tourist peaks.
// Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped against earlier datasets). No blurb by design; native
// NAME localization for the nine non-Latin scripts is in mountains-l10n.ts.
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_EU12: Mountain[] = [
  // ---- Ötztal / Zillertal glacier giants ----
  { name: "Weißkugel", slug: "weisskugel", lat: 46.7986, lon: 10.6640, summitM: 3739, prominenceM: 601, valleyM: 1900, range: "Ötztal Alps", country: "Austria", countryCode: "AT", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, aliases: ["weisskugel-palla-bianca"] },
  { name: "Similaun", slug: "similaun", lat: 46.7622, lon: 10.8780, summitM: 3599, prominenceM: 460, valleyM: 1900, range: "Ötztal Alps", country: "Austria", countryCode: "AT", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1 },
  { name: "Hochfeiler", slug: "hochfeiler", lat: 46.9700, lon: 11.7230, summitM: 3509, prominenceM: 1249, valleyM: 1400, range: "Zillertal Alps", country: "Austria", countryCode: "AT", alsoCountryCodes: ["IT"], continent: "Europe", tier: 1, aliases: ["gran-pilastro"], blurb: "The highest summit of the Zillertal Alps, straddling the border with South Tyrol." },
  { name: "Olperer", slug: "olperer", lat: 47.0289, lon: 11.6230, summitM: 3476, prominenceM: 545, valleyM: 1400, range: "Zillertal Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },

  // ---- Hohe Tauern ----
  { name: "Hochalmspitze", slug: "hochalmspitze", lat: 47.0130, lon: 13.3210, summitM: 3360, prominenceM: 1264, valleyM: 1000, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["tauernkonigin"], blurb: "The Queen of the Tauern, a glaciated crown at the head of the Ankogel group in Carinthia." },
  { name: "Ankogel", slug: "ankogel", lat: 47.0330, lon: 13.2420, summitM: 3252, prominenceM: 340, valleyM: 1300, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
  { name: "Sonnblick", slug: "sonnblick", lat: 47.0544, lon: 12.9580, summitM: 3106, prominenceM: 730, valleyM: 1600, range: "Hohe Tauern", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["hoher-sonnblick"], blurb: "A peak of the Goldberg group crowned by one of the oldest mountain observatories on earth, watching the weather since 1886." },
  { name: "Petzeck", slug: "petzeck", lat: 46.9350, lon: 12.7350, summitM: 3283, prominenceM: 1264, valleyM: 1200, range: "Schober Group", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest peak of the Schober group, a rugged summit deep in the Hohe Tauern of East Tyrol." },
  { name: "Hoher Riffler", slug: "hoher-riffler", lat: 47.0520, lon: 10.1430, summitM: 3168, prominenceM: 1160, valleyM: 1300, range: "Verwall Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest of the Verwall group, a glacier-capped peak above St Anton am Arlberg." },

  // ---- Northern Limestone Alps / Karwendel / Kaiser ----
  { name: "Birkkarspitze", slug: "birkkarspitze", lat: 47.4064, lon: 11.4370, summitM: 2749, prominenceM: 1129, valleyM: 900, range: "Karwendel", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest peak of the Karwendel, a mighty limestone wall above the wild Hinterautal." },
  { name: "Hohe Munde", slug: "hohe-munde", lat: 47.3200, lon: 11.1350, summitM: 2662, prominenceM: 750, valleyM: 700, range: "Mieming Range", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "A twin-summited landmark above the Mieming plateau, a familiar sight from the Inn valley near Telfs." },
  { name: "Serles", slug: "serles", lat: 47.1330, lon: 11.3880, summitM: 2717, prominenceM: 700, valleyM: 900, range: "Stubai Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "A striking pyramid at the mouth of the Stubai valley, long called the high altar of Tyrol." },
  { name: "Ellmauer Halt", slug: "ellmauer-halt", lat: 47.5580, lon: 12.3130, summitM: 2344, prominenceM: 1265, valleyM: 600, range: "Kaisergebirge", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest peak of the Wilder Kaiser, a mecca of Tyrolean rock climbing above Kufstein." },
  { name: "Hochschwab", slug: "hochschwab", lat: 47.6170, lon: 15.1450, summitM: 2277, prominenceM: 1418, valleyM: 700, range: "Hochschwab Group", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The main summit of a vast Styrian karst plateau roamed by red deer, whose springs feed the city of Vienna." },
  { name: "Rax", slug: "rax", lat: 47.6900, lon: 15.6800, summitM: 2007, prominenceM: 500, valleyM: 600, range: "Northern Limestone Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["heukuppe"] },
  { name: "Hochtor", slug: "hochtor-gesause", lat: 47.5670, lon: 14.5500, summitM: 2369, prominenceM: 1236, valleyM: 600, range: "Gesäuse", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "The highest peak of the Gesause, a sheer limestone tower in the wild national park on the Enns." },
  { name: "Hoher Göll", slug: "hoher-goll", lat: 47.5833, lon: 13.0550, summitM: 2522, prominenceM: 1132, valleyM: 600, range: "Berchtesgaden Alps", country: "Austria", countryCode: "AT", alsoCountryCodes: ["DE"], continent: "Europe", tier: 1, blurb: "A rocky massif on the German-Austrian border, watching over Berchtesgaden and the Salzach." },

  // ---- Innsbruck & ski-resort tourist peaks ----
  { name: "Hafelekarspitze", slug: "hafelekarspitze", lat: 47.3125, lon: 11.3830, summitM: 2334, valleyM: 580, range: "Karwendel", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["hafelekar"] },
  { name: "Patscherkofel", slug: "patscherkofel", lat: 47.2064, lon: 11.4610, summitM: 2246, prominenceM: 700, valleyM: 580, range: "Tux Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
  { name: "Kellerjoch", slug: "kellerjoch", lat: 47.2460, lon: 11.7600, summitM: 2344, prominenceM: 900, valleyM: 550, range: "Tux Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, blurb: "A favourite viewpoint above Schwaz in the Inn valley, crowned by a small pilgrimage chapel." },
  { name: "Rofan", slug: "rofan-hochiss", lat: 47.4530, lon: 11.7750, summitM: 2299, prominenceM: 800, valleyM: 950, range: "Brandenberg Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["hochiss"], blurb: "The highest of the Rofan mountains above the Achensee, a walkers' summit with wide Tyrolean views." },
  { name: "Kitzbüheler Horn", slug: "kitzbuheler-horn", lat: 47.4644, lon: 12.4240, summitM: 1996, prominenceM: 600, valleyM: 760, range: "Kitzbühel Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["kitzbueheler-horn"] },
  { name: "Schmittenhöhe", slug: "schmittenhohe", lat: 47.3230, lon: 12.7380, summitM: 1965, valleyM: 750, range: "Kitzbühel Alps", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1, aliases: ["schmittenhoehe"] },
  { name: "Krippenstein", slug: "krippenstein", lat: 47.5130, lon: 13.6900, summitM: 2108, valleyM: 500, range: "Dachstein Mountains", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
  { name: "Loser", slug: "loser", lat: 47.6570, lon: 13.7920, summitM: 1838, prominenceM: 400, valleyM: 700, range: "Totes Gebirge", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
  { name: "Gaisberg", slug: "gaisberg", lat: 47.8064, lon: 13.1110, summitM: 1287, prominenceM: 450, valleyM: 430, range: "Salzkammergut Mountains", country: "Austria", countryCode: "AT", continent: "Europe", tier: 1 },
];
