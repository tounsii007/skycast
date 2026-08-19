// World-ranges depth — iteration 42: African islands and more of the east. New high points for
// Réunion (Piton des Neiges, plus the famous active Piton de la Fournaise), the Comoros
// (Karthala) and — on the mainland — South Sudan (Kinyeti) and Burundi (Mount Heha); Madagascar's
// Andringitra (Pic Boby); Chad's Tibesti volcano Toussidé; Cameroon's Manengouba; more of the
// Ethiopian highlands (Amba Farit, Kaka, Guge); Malawi's Zomba; Kenya's crater volcanoes
// (Longonot, Kulal); Uganda's Kadam; Tanzania's Crater Highlands (Oldeani, Monduli); and DR
// Congo's Kahuzi. Web-knowledge curated and validated (real names, plausible coordinates/
// elevations, unique slugs, deduped, one nationalPeak per country).
import type { Mountain } from "./mountains-data";

export const MOUNTAINS_AFR5: Mountain[] = [
  // ---- Indian Ocean islands (new territories/countries) ----
  { name: "Piton des Neiges", slug: "piton-des-neiges", lat: -21.0975, lon: 55.4783, summitM: 3070, prominenceM: 3070, valleyM: 100, range: "Réunion", country: "Réunion", countryCode: "RE", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["piton-neiges"], blurb: "The highest point of Réunion and of the whole Indian Ocean, an extinct volcano ringed by wild cirques." },
  { name: "Piton de la Fournaise", slug: "piton-de-la-fournaise", lat: -21.2440, lon: 55.7080, summitM: 2632, prominenceM: 800, valleyM: 100, range: "Réunion", country: "Réunion", countryCode: "RE", continent: "Africa", tier: 2, aliases: ["fournaise", "la-fournaise"], blurb: "One of the world's most active volcanoes, a fiery shield forever reshaping the island of Réunion." },
  { name: "Mount Karthala", slug: "karthala", lat: -11.7500, lon: 43.3800, summitM: 2361, prominenceM: 2361, valleyM: 0, range: "Grande Comore", country: "Comoros", countryCode: "KM", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["karthala-volcano", "mont-karthala"], blurb: "The highest point of the Comoros, an active volcano bearing one of the largest craters on Earth." },
  { name: "Pic Boby", slug: "pic-boby", lat: -22.1800, lon: 46.9200, summitM: 2658, prominenceM: 1200, valleyM: 900, range: "Andringitra", country: "Madagascar", countryCode: "MG", continent: "Africa", tier: 1, aliases: ["imarivolanitra", "pic-imarivolanitra"], blurb: "A granite dome in the Andringitra massif of the southern highlands, Pic Boby is Madagascar's second-highest peak." },

  // ---- New mainland national high points ----
  { name: "Mount Kinyeti", slug: "kinyeti", lat: 3.9500, lon: 32.9000, summitM: 3187, prominenceM: 1800, valleyM: 800, range: "Imatong Mountains", country: "South Sudan", countryCode: "SS", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["mount-kinyeti", "imatong"], blurb: "The highest peak of South Sudan, rising green from the forested Imatong Mountains near the Ugandan border." },
  { name: "Mount Heha", slug: "mount-heha", lat: -3.6200, lon: 29.5500, summitM: 2684, prominenceM: 1000, valleyM: 1600, range: "Congo-Nile Divide", country: "Burundi", countryCode: "BI", continent: "Africa", tier: 1, nationalPeak: true, aliases: ["heha"], blurb: "The highest point of Burundi, standing on the great Congo–Nile watershed above Bujumbura." },

  // ---- Chad, Cameroon ----
  { name: "Toussidé", slug: "tousside", lat: 21.0330, lon: 16.4500, summitM: 3265, prominenceM: 1100, valleyM: 1500, range: "Tibesti", country: "Chad", countryCode: "TD", continent: "Africa", tier: 1, aliases: ["tarso-tousside", "pic-tousside"], blurb: "Toussidé, a volcano of the Tibesti in the Sahara, stands beside the pale caldera of Trou au Natron." },
  { name: "Mount Manengouba", slug: "manengouba", lat: 5.0300, lon: 9.8300, summitM: 2411, prominenceM: 1500, valleyM: 700, range: "Cameroon Line", country: "Cameroon", countryCode: "CM", continent: "Africa", tier: 1, aliases: ["manenguba", "muanenguba"], blurb: "A Cameroonian volcano cradling twin crater lakes, one dark and one light in local lore." },

  // ---- Ethiopia ----
  { name: "Amba Farit", slug: "amba-farit", lat: 10.9000, lon: 39.0500, summitM: 3975, prominenceM: 1500, valleyM: 2500, range: "Ethiopian Highlands", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["amba-ferit"], blurb: "A high moorland peak of the central Ethiopian Highlands, watching over the plateaus of Amhara." },
  { name: "Mount Kaka", slug: "mount-kaka", lat: 7.7500, lon: 39.1000, summitM: 4180, prominenceM: 1500, valleyM: 2600, range: "Arsi Mountains", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["kaka-mountain", "chike"], blurb: "A high Afro-alpine summit of Ethiopia's Arsi Mountains, above the moorlands of the southern highlands." },
  { name: "Guge", slug: "guge", lat: 6.1500, lon: 37.5500, summitM: 4200, prominenceM: 2000, valleyM: 1200, range: "Ethiopian Highlands", country: "Ethiopia", countryCode: "ET", continent: "Africa", tier: 1, aliases: ["gughe", "mount-guge"], blurb: "A high, green summit of the Ethiopian Highlands, rising above the Rift Valley lakes near Arba Minch." },

  // ---- East African fills ----
  { name: "Zomba", slug: "zomba", lat: -15.3300, lon: 35.3200, summitM: 2087, prominenceM: 1300, valleyM: 800, range: "Shire Highlands", country: "Malawi", countryCode: "MW", continent: "Africa", tier: 1, aliases: ["zomba-plateau"], blurb: "A great forested plateau rising over the old colonial town of Zomba in southern Malawi." },
  { name: "Mount Longonot", slug: "mount-longonot", lat: -0.9140, lon: 36.4600, summitM: 2776, prominenceM: 500, valleyM: 1900, range: "Great Rift Valley", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 2, aliases: ["longonot"], blurb: "A dormant Rift Valley volcano near Lake Naivasha, ringed by a forested crater you can walk right around." },
  { name: "Mount Kulal", slug: "mount-kulal", lat: 2.7200, lon: 36.9400, summitM: 2285, prominenceM: 1500, valleyM: 500, range: "Northern Kenya", country: "Kenya", countryCode: "KE", continent: "Africa", tier: 1, aliases: ["kulal"], blurb: "An ancient eroded volcano rising above the desert east of Lake Turkana, cloaked in cloud forest." },
  { name: "Mount Kadam", slug: "mount-kadam", lat: 1.7500, lon: 34.7500, summitM: 3068, prominenceM: 1800, valleyM: 1200, range: "Karamoja", country: "Uganda", countryCode: "UG", continent: "Africa", tier: 1, aliases: ["kadam", "debasien"], blurb: "A sheer extinct volcano rising like a fortress from the plains of Karamoja in eastern Uganda." },
  { name: "Oldeani", slug: "oldeani", lat: -3.3500, lon: 35.4500, summitM: 3216, prominenceM: 1200, valleyM: 1500, range: "Crater Highlands", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, aliases: ["mount-oldeani"], blurb: "Oldeani, a forested volcano of the Crater Highlands, sits beside the Ngorongoro conservation area." },
  { name: "Monduli", slug: "monduli", lat: -3.3000, lon: 36.4500, summitM: 2660, prominenceM: 1200, valleyM: 1200, range: "Crater Highlands", country: "Tanzania", countryCode: "TZ", continent: "Africa", tier: 1, aliases: ["mount-monduli"], blurb: "A forested volcano rising over the Maasai plains near Arusha in northern Tanzania." },
  { name: "Mount Kahuzi", slug: "mount-kahuzi", lat: -2.3100, lon: 28.7500, summitM: 3308, prominenceM: 1600, valleyM: 1500, range: "Mitumba Mountains", country: "DR Congo", countryCode: "CD", continent: "Africa", tier: 1, aliases: ["kahuzi"], blurb: "An extinct volcano of the eastern Congo, its rainforest a last home of the eastern lowland gorilla." },
];
