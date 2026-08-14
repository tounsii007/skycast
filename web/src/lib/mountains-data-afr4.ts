// World-ranges depth — iteration 38: West & Central Africa, adding national high points for
// nine countries that had no curated peak yet — Ghana (Afadja), Burkina Faso (Ténakourou), Mali
// (Hombori Tondo), Niger (Idoukal-n-Taghès), Benin (Sokbaro), Gabon (Bengoué), Republic of the
// Congo (Nabemba), Liberia (Wuteve) and Côte d'Ivoire (Tonkoui) — plus Guinea's Fouta Djallon
// (Loura), more of the Ethiopian highlands (Chilalo, Choke), Uganda's Karamoja (Moroto), Kenya's
// Nyiru, Tanzania's Uluguru, the DR Congo shield volcano Nyamuragira and Nigeria's Jos Plateau
// (Shere Hills). Web-knowledge curated and validated (real names, plausible summit coordinates/
// elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AFR4: Mountain[] = [
  // ---- New national high points ----
  { name: "Mount Afadja", slug: "afadja", lat: 7.0000, lon: 0.6100, summitM: 885, prominenceM: 700, valleyM: 200, range: "Akwapim-Togo Ranges", country: "Ghana", countryCode: "GH", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["afadjato", "mount-afadjato"], blurb: "The highest peak in Ghana, a popular green climb in the hills along the Togolese border." },
  { name: "Ténakourou", slug: "tenakourou", lat: 10.7500, lon: -5.4200, summitM: 747, prominenceM: 400, valleyM: 300, range: "Banfora Cliffs", country: "Burkina Faso", countryCode: "BF", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["mount-tenakourou"], blurb: "The highest point of Burkina Faso, a low sandstone rise near the cliffs of Banfora." },
  { name: "Hombori Tondo", slug: "hombori-tondo", lat: 15.2800, lon: -1.7000, summitM: 1155, prominenceM: 600, valleyM: 300, range: "Hombori Mountains", country: "Mali", countryCode: "ML", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["mount-hombori"], blurb: "Mali's highest summit, a sheer sandstone table rising from the Sahel near the towers of the Hand of Fatima." },
  { name: "Idoukal-n-Taghès", slug: "idoukal-n-tages", lat: 17.7200, lon: 8.7200, summitM: 2002, prominenceM: 900, valleyM: 600, range: "Aïr Mountains", country: "Niger", countryCode: "NE", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["mont-idoukal-n-taghes", "bagzane"], blurb: "Niger's highest summit, hidden in the volcanic Aïr massif at the edge of the Sahara." },
  { name: "Mont Sokbaro", slug: "mont-sokbaro", lat: 9.7200, lon: 1.5500, summitM: 658, prominenceM: 300, valleyM: 300, range: "Atakora", country: "Benin", countryCode: "BJ", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["sokbaro", "mont-tanekas"], blurb: "Benin's highest point, a modest summit in the Atakora hills near the Nigerian border." },
  { name: "Mont Bengoué", slug: "mont-bengoue", lat: 0.6200, lon: 13.7200, summitM: 1070, prominenceM: 700, valleyM: 300, range: "Chaillu Massif", country: "Gabon", countryCode: "GA", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["bengoue"], blurb: "One of Gabon's highest summits, cloaked in the equatorial rainforest of the Chaillu massif." },
  { name: "Mont Nabemba", slug: "mont-nabemba", lat: 1.4200, lon: 16.1000, summitM: 1020, prominenceM: 500, valleyM: 400, range: "Sangha Highlands", country: "Republic of the Congo", countryCode: "CG", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["nabemba", "nabeba"], blurb: "The highest point of the Republic of the Congo, lost in the rainforest of the far north." },
  { name: "Mount Wuteve", slug: "mount-wuteve", lat: 7.6000, lon: -8.8300, summitM: 1447, prominenceM: 700, valleyM: 400, range: "West Africa Highlands", country: "Liberia", countryCode: "LR", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["wuteve", "wutivi"], blurb: "The highest peak of Liberia, deep in the forested highlands near the Guinean frontier." },
  { name: "Mont Tonkoui", slug: "mont-tonkoui", lat: 7.4500, lon: -7.6000, summitM: 1189, prominenceM: 500, valleyM: 400, range: "Dan Mountains", country: "Côte d'Ivoire", countryCode: "CI", continent: "Africa", tier: 1, aliases: ["tonkoui", "mount-tonkpi"] },

  // ---- Guinea, Ethiopia, East & Central Africa fills ----
  { name: "Mount Loura", slug: "mont-loura", lat: 12.0500, lon: -12.1000, summitM: 1538, prominenceM: 900, valleyM: 600, range: "Fouta Djallon", country: "Guinea", countryCode: "GN", continent: "Africa", tier: 1, aliases: ["tamgue", "mont-tamgue"] },
  { name: "Mount Chilalo", slug: "chilalo", lat: 7.8500, lon: 39.1800, summitM: 4036, prominenceM: 1600, valleyM: 2500, range: "Arsi Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["chilalo-terara"] },
  { name: "Choke Mountain", slug: "choke", lat: 10.7000, lon: 37.8300, summitM: 4088, prominenceM: 1700, valleyM: 2400, range: "Ethiopian Highlands", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["choke-mountains", "mount-choke"] },
  { name: "Mount Moroto", slug: "mount-moroto", lat: 2.5300, lon: 34.7700, summitM: 3083, prominenceM: 1900, valleyM: 1200, range: "Karamoja", country: "Uganda", countryCode: "UG", continent: "Africa", tier: 1, aliases: ["moroto"], blurb: "An extinct volcano rising abruptly from the plains of Karamoja in northeastern Uganda." },
  { name: "Mount Nyiru", slug: "mount-nyiru", lat: 2.1500, lon: 36.8500, summitM: 2752, prominenceM: 1700, valleyM: 700, range: "Northern Kenya", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 1, aliases: ["nyiru", "ol-doinyo-nyiro"] },
  { name: "Uluguru", slug: "uluguru", lat: -7.1000, lon: 37.6500, summitM: 2630, prominenceM: 1600, valleyM: 400, range: "Eastern Arc", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, aliases: ["lupanga", "uluguru-mountains"] },
  { name: "Nyamuragira", slug: "nyamuragira", lat: -1.4080, lon: 29.2000, summitM: 3058, prominenceM: 800, valleyM: 1500, range: "Virunga", country: "DR Congo", countryCode: "CD", continent: "Africa", tier: 2, aliases: ["nyamulagira", "mount-nyamuragira"], blurb: "Africa's most active volcano, a broad shield in the Virunga that erupts again and again." },
  { name: "Shere Hills", slug: "shere-hills", lat: 9.8800, lon: 8.9800, summitM: 1829, prominenceM: 500, valleyM: 1200, range: "Jos Plateau", country: "Nigeria", countryCode: "NG", continent: "Africa", tier: 1, aliases: ["shere-hill"] },
];
