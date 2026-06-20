import type { City } from "./world-cities";

// Curated places that should ALWAYS appear on a country's outlook map, on top of
// the population-ranked picks. The auto-generated WORLD_CITIES list is ordered by
// population, so notable regional/island/desert towns in sparsely-populated areas
// (which carry real meteorological interest) never get selected. Pin them here.
//
// Keyed by ISO-3166-1 alpha-2. Coordinates are the town centre; `pop` only
// affects tie-break ordering and can be approximate. Extend freely per country.
export const PINNED_CITIES: Record<string, City[]> = {
  TN: [
    // Southern Tunisia — empty on the population map but iconic.
    { name: "Djerba", countryCode: "TN", lat: 33.875, lon: 10.857, pop: 75000 }, // Houmt Souk, Djerba island
    { name: "Tataouine", countryCode: "TN", lat: 32.929, lon: 10.451, pop: 62000 },
    { name: "Douz", countryCode: "TN", lat: 33.466, lon: 9.02, pop: 28000 }, // Sahara gateway oasis
  ],
  DZ: [
    // Saharan Algeria — the southern two-thirds carry no large cities, so the
    // population map leaves it blank. These fill the desert.
    { name: "Ghardaïa", countryCode: "DZ", lat: 32.49, lon: 3.674, pop: 120000 },
    { name: "Ouargla", countryCode: "DZ", lat: 31.949, lon: 5.325, pop: 190000 },
    { name: "In Salah", countryCode: "DZ", lat: 27.193, lon: 2.46, pop: 37000 },
    { name: "Adrar", countryCode: "DZ", lat: 27.874, lon: -0.294, pop: 64000 },
    { name: "Illizi", countryCode: "DZ", lat: 26.505, lon: 8.484, pop: 16000 },
    { name: "Tamanrasset", countryCode: "DZ", lat: 22.785, lon: 5.522, pop: 95000 }, // deep Hoggar south
    { name: "Djanet", countryCode: "DZ", lat: 24.554, lon: 9.484, pop: 14000 },
  ],
  CA: [
    // Canada's population hugs the southern border, leaving the vast north and
    // the coasts unrepresented. Spread picks across every region — including the
    // territories — for a map that reads like the whole country.
    { name: "Vancouver", countryCode: "CA", lat: 49.282, lon: -123.121, pop: 675000 },
    { name: "Edmonton", countryCode: "CA", lat: 53.546, lon: -113.494, pop: 1000000 },
    { name: "Winnipeg", countryCode: "CA", lat: 49.895, lon: -97.138, pop: 750000 },
    { name: "Montréal", countryCode: "CA", lat: 45.502, lon: -73.567, pop: 1700000 },
    { name: "Halifax", countryCode: "CA", lat: 44.649, lon: -63.576, pop: 440000 },
    { name: "St. John's", countryCode: "CA", lat: 47.561, lon: -52.712, pop: 110000 }, // far-east coast
    { name: "Whitehorse", countryCode: "CA", lat: 60.721, lon: -135.057, pop: 28000 }, // Yukon (NW)
    { name: "Yellowknife", countryCode: "CA", lat: 62.454, lon: -114.372, pop: 20000 }, // NWT (north)
    { name: "Iqaluit", countryCode: "CA", lat: 63.747, lon: -68.517, pop: 8000 }, // Nunavut (Arctic NE)
  ],
  MA: [
    // Morocco's people live in the north and along the Atlantic; the long
    // southern tail (Souss, Saharan provinces / Western Sahara) is empty on the
    // population map. These fill it down to ~21°N (Dakhla).
    { name: "Ouarzazate", countryCode: "MA", lat: 30.92, lon: -6.893, pop: 71000 }, // pre-Sahara, south of the Atlas
    { name: "Errachidia", countryCode: "MA", lat: 31.932, lon: -4.424, pop: 92000 }, // SE oasis (Ziz valley)
    { name: "Zagora", countryCode: "MA", lat: 30.332, lon: -5.838, pop: 40000 }, // Draa valley
    { name: "Guelmim", countryCode: "MA", lat: 28.987, lon: -10.057, pop: 118000 }, // "gateway to the Sahara"
    { name: "Tan-Tan", countryCode: "MA", lat: 28.438, lon: -11.103, pop: 73000 },
    { name: "Tarfaya", countryCode: "MA", lat: 27.938, lon: -12.927, pop: 6000 }, // Atlantic coast, far SW
    { name: "Laâyoune", countryCode: "MA", lat: 27.154, lon: -13.203, pop: 220000 }, // largest Saharan city
    { name: "Smara", countryCode: "MA", lat: 26.738, lon: -11.671, pop: 57000 }, // interior Saharan town
    { name: "Dakhla", countryCode: "MA", lat: 23.685, lon: -15.957, pop: 106000 }, // far-south Atlantic peninsula
  ],
  EG: [
    // Egypt's population packs the Nile delta and Cairo; Upper Egypt, the Red Sea
    // coast and the Western Desert read empty.
    { name: "Asyut", countryCode: "EG", lat: 27.181, lon: 31.184, pop: 462000 }, // middle Nile
    { name: "Luxor", countryCode: "EG", lat: 25.687, lon: 32.639, pop: 506000 }, // upper Nile
    { name: "Aswan", countryCode: "EG", lat: 24.089, lon: 32.9, pop: 290000 }, // far-south Nile
    { name: "Hurghada", countryCode: "EG", lat: 27.258, lon: 33.812, pop: 248000 }, // Red Sea coast
    { name: "Marsa Alam", countryCode: "EG", lat: 25.069, lon: 34.883, pop: 10000 }, // SE Red Sea coast
    { name: "Siwa", countryCode: "EG", lat: 29.203, lon: 25.519, pop: 33000 }, // Western Desert oasis (far W)
  ],
  SA: [
    // Saudi Arabia's cities cluster on the Red Sea / Gulf and around Riyadh; the
    // north, the Asir highlands and the southern border are blank.
    { name: "Tabuk", countryCode: "SA", lat: 28.384, lon: 36.555, pop: 569000 }, // far NW
    { name: "Sakaka", countryCode: "SA", lat: 29.969, lon: 40.207, pop: 243000 }, // far N (Al Jawf)
    { name: "Hail", countryCode: "SA", lat: 27.521, lon: 41.69, pop: 412000 }, // north-central
    { name: "Abha", countryCode: "SA", lat: 18.216, lon: 42.505, pop: 366000 }, // SW Asir highlands
    { name: "Najran", countryCode: "SA", lat: 17.566, lon: 44.228, pop: 329000 }, // far S, Yemen border
  ],
  AU: [
    // Australia's people hug the coast; the entire arid interior and the north
    // are unrepresented by population.
    { name: "Darwin", countryCode: "AU", lat: -12.463, lon: 130.846, pop: 148000 }, // Top End (far N)
    { name: "Broome", countryCode: "AU", lat: -17.955, lon: 122.236, pop: 14000 }, // NW Kimberley coast
    { name: "Alice Springs", countryCode: "AU", lat: -23.698, lon: 133.881, pop: 26000 }, // dead centre
    { name: "Mount Isa", countryCode: "AU", lat: -20.724, lon: 139.493, pop: 19000 }, // NE outback (QLD)
    { name: "Kalgoorlie", countryCode: "AU", lat: -30.749, lon: 121.466, pop: 30000 }, // WA goldfields
  ],
  BR: [
    // Brazil's population crowds the Atlantic seaboard and the southeast; the
    // Amazon basin and the centre-west are vast and empty on the map.
    { name: "Boa Vista", countryCode: "BR", lat: 2.82, lon: -60.673, pop: 375000 }, // far N (Roraima)
    { name: "Manaus", countryCode: "BR", lat: -3.119, lon: -60.022, pop: 2200000 }, // central Amazon
    { name: "Belém", countryCode: "BR", lat: -1.456, lon: -48.504, pop: 1500000 }, // Amazon mouth (NE)
    { name: "Porto Velho", countryCode: "BR", lat: -8.762, lon: -63.904, pop: 540000 }, // SW Amazon (Rondônia)
    { name: "Cuiabá", countryCode: "BR", lat: -15.601, lon: -56.097, pop: 620000 }, // centre-west
    { name: "Campo Grande", countryCode: "BR", lat: -20.469, lon: -54.62, pop: 906000 }, // SW (Mato Grosso do Sul)
  ],
  CN: [
    // China's population is overwhelmingly eastern; Xinjiang, Tibet, Inner
    // Mongolia and Qinghai cover half the country with almost no big cities.
    { name: "Ürümqi", countryCode: "CN", lat: 43.825, lon: 87.616, pop: 3500000 }, // NW Xinjiang
    { name: "Kashgar", countryCode: "CN", lat: 39.467, lon: 75.994, pop: 711000 }, // far-W Xinjiang
    { name: "Golmud", countryCode: "CN", lat: 36.402, lon: 94.905, pop: 215000 }, // Qinghai (centre)
    { name: "Lhasa", countryCode: "CN", lat: 29.652, lon: 91.117, pop: 475000 }, // Tibet (SW)
    { name: "Hohhot", countryCode: "CN", lat: 40.842, lon: 111.749, pop: 2900000 }, // Inner Mongolia (N)
  ],
  IN: [
    // India's silhouette has empty corners: the Himalayan north, the Thar desert
    // west, the far northeast, and the Andaman Islands.
    { name: "Leh", countryCode: "IN", lat: 34.165, lon: 77.584, pop: 31000 }, // Ladakh (far N Himalaya)
    { name: "Jaisalmer", countryCode: "IN", lat: 26.911, lon: 70.913, pop: 78000 }, // Thar desert (W)
    { name: "Guwahati", countryCode: "IN", lat: 26.145, lon: 91.736, pop: 960000 }, // Assam (NE)
    { name: "Port Blair", countryCode: "IN", lat: 11.624, lon: 92.726, pop: 108000 }, // Andaman Islands (far SE)
  ],
  AR: [
    // Argentina is long and thin; Buenos Aires dominates, leaving Patagonia, the
    // far south and the Andean northwest blank.
    { name: "Salta", countryCode: "AR", lat: -24.789, lon: -65.41, pop: 535000 }, // NW Andes
    { name: "Mendoza", countryCode: "AR", lat: -32.889, lon: -68.845, pop: 115000 }, // west (Andean foothills)
    { name: "Bariloche", countryCode: "AR", lat: -41.135, lon: -71.31, pop: 113000 }, // N Patagonia (lakes)
    { name: "Comodoro Rivadavia", countryCode: "AR", lat: -45.864, lon: -67.496, pop: 178000 }, // Atlantic Patagonia
    { name: "Ushuaia", countryCode: "AR", lat: -54.801, lon: -68.303, pop: 75000 }, // Tierra del Fuego (far S)
  ],
  CL: [
    // Chile is a 4000 km ribbon; population concentrates around Santiago, so the
    // Atacama north and the Patagonian south read empty.
    { name: "Arica", countryCode: "CL", lat: -18.478, lon: -70.321, pop: 222000 }, // far N (Peru border)
    { name: "Antofagasta", countryCode: "CL", lat: -23.65, lon: -70.4, pop: 361000 }, // Atacama coast (N)
    { name: "Puerto Montt", countryCode: "CL", lat: -41.469, lon: -72.943, pop: 245000 }, // lakes / Patagonia gateway
    { name: "Punta Arenas", countryCode: "CL", lat: -53.163, lon: -70.917, pop: 127000 }, // far-S Magallanes
  ],
  MX: [
    // Mexico's centre is dense but the northern deserts and the Baja / Yucatán
    // peninsulas are sparse on the population map.
    { name: "Tijuana", countryCode: "MX", lat: 32.514, lon: -117.038, pop: 1810000 }, // far NW (US border)
    { name: "Hermosillo", countryCode: "MX", lat: 29.073, lon: -110.956, pop: 855000 }, // NW Sonora
    { name: "Chihuahua", countryCode: "MX", lat: 28.633, lon: -106.069, pop: 878000 }, // N high desert
    { name: "La Paz", countryCode: "MX", lat: 24.142, lon: -110.31, pop: 251000 }, // Baja California Sur
    { name: "Mérida", countryCode: "MX", lat: 20.967, lon: -89.592, pop: 892000 }, // Yucatán (far SE)
  ],
  IR: [
    // Iran's silhouette empties toward the deserts and the peripheries: the NW
    // Azeri highlands, the NE, and the SE Baluchestan / Gulf coast.
    { name: "Tabriz", countryCode: "IR", lat: 38.08, lon: 46.291, pop: 1559000 }, // NW
    { name: "Mashhad", countryCode: "IR", lat: 36.297, lon: 59.606, pop: 3000000 }, // far NE
    { name: "Zahedan", countryCode: "IR", lat: 29.496, lon: 60.863, pop: 587000 }, // SE (Baluchestan)
    { name: "Bandar Abbas", countryCode: "IR", lat: 27.183, lon: 56.277, pop: 526000 }, // S Gulf coast
  ],
  KZ: [
    // Kazakhstan is enormous and thinly peopled; spread picks keep the steppe
    // from reading as one blank slab.
    { name: "Oral", countryCode: "KZ", lat: 51.227, lon: 51.387, pop: 330000 }, // far W (Ural / Europe side)
    { name: "Atyrau", countryCode: "KZ", lat: 47.117, lon: 51.916, pop: 290000 }, // Caspian coast (W)
    { name: "Aktobe", countryCode: "KZ", lat: 50.284, lon: 57.167, pop: 500000 }, // NW
    { name: "Almaty", countryCode: "KZ", lat: 43.238, lon: 76.889, pop: 2000000 }, // far SE (Tien Shan)
  ],
  LY: [
    // Libya's people live on the Mediterranean strip; the entire Saharan south is
    // empty.
    { name: "Sabha", countryCode: "LY", lat: 27.038, lon: 14.429, pop: 130000 }, // central Fezzan desert
    { name: "Ghat", countryCode: "LY", lat: 24.964, lon: 10.18, pop: 23000 }, // far SW (Algeria border)
    { name: "Kufra", countryCode: "LY", lat: 24.179, lon: 23.286, pop: 45000 }, // far SE oasis
    { name: "Tobruk", countryCode: "LY", lat: 32.076, lon: 23.971, pop: 121000 }, // far E coast
    { name: "Sirte", countryCode: "LY", lat: 31.205, lon: 16.589, pop: 80000 }, // central coast
  ],
  SD: [
    // Sudan's population follows the Nile; the deserts west and the south are
    // sparse.
    { name: "Port Sudan", countryCode: "SD", lat: 19.617, lon: 37.216, pop: 489000 }, // Red Sea coast (NE)
    { name: "Dongola", countryCode: "SD", lat: 19.169, lon: 30.476, pop: 25000 }, // northern Nile
    { name: "El Fasher", countryCode: "SD", lat: 13.628, lon: 25.349, pop: 264000 }, // Darfur (far W)
    { name: "Nyala", countryCode: "SD", lat: 12.05, lon: 24.882, pop: 565000 }, // South Darfur (SW)
    { name: "Kassala", countryCode: "SD", lat: 15.451, lon: 36.4, pop: 401000 }, // E (Eritrea border)
  ],
  NE: [
    // Niger is mostly Sahara; the population belt is in the far south.
    { name: "Agadez", countryCode: "NE", lat: 16.973, lon: 7.991, pop: 110000 }, // central Sahara
    { name: "Arlit", countryCode: "NE", lat: 18.738, lon: 7.389, pop: 78000 }, // far N (uranium town)
    { name: "Zinder", countryCode: "NE", lat: 13.802, lon: 8.988, pop: 322000 }, // SE
    { name: "Tahoua", countryCode: "NE", lat: 14.889, lon: 5.268, pop: 150000 }, // SW-central
    { name: "Diffa", countryCode: "NE", lat: 13.317, lon: 12.611, pop: 45000 }, // far SE (Lake Chad)
  ],
  ML: [
    // Mali's people are in the south along the Niger river; the Saharan north is
    // empty.
    { name: "Tombouctou", countryCode: "ML", lat: 16.773, lon: -3.007, pop: 54000 }, // Timbuktu, Sahara edge
    { name: "Gao", countryCode: "ML", lat: 16.266, lon: -0.041, pop: 87000 }, // NE Niger bend
    { name: "Kidal", countryCode: "ML", lat: 18.441, lon: 1.408, pop: 25000 }, // far NE desert
    { name: "Taoudenni", countryCode: "ML", lat: 22.675, lon: -3.979, pop: 1000 }, // far-N salt mines
    { name: "Kayes", countryCode: "ML", lat: 14.444, lon: -11.444, pop: 127000 }, // far W
  ],
  TD: [
    // Chad spans the Sahara to the Sahel; only the far south is densely peopled.
    { name: "Faya-Largeau", countryCode: "TD", lat: 17.916, lon: 19.108, pop: 14000 }, // far-N Saharan oasis (Borkou)
    { name: "Fada", countryCode: "TD", lat: 17.184, lon: 21.585, pop: 9000 }, // NE Ennedi desert
    { name: "Abéché", countryCode: "TD", lat: 13.829, lon: 20.832, pop: 110000 }, // E (Sudan side)
    { name: "Sarh", countryCode: "TD", lat: 9.142, lon: 18.39, pop: 102000 }, // far S
    { name: "Moundou", countryCode: "TD", lat: 8.567, lon: 16.083, pop: 137000 }, // SW
  ],
};

// Curated REGIONAL cities to fold into a country's ROTATION pool. Unlike
// PINNED_CITIES (always-on anchors), these are guaranteed to be AVAILABLE so the
// map's label rotation cycles through a richer, geographically-spread set —
// without them, population ranking keeps surfacing the same handful. Ordered to
// interleave regions / federal states so each rotation tick reads as spread.
export const OUTLOOK_CITIES: Record<string, City[]> = {
  TN: [
    { name: "Bizerte", countryCode: "TN", lat: 37.274, lon: 9.873, pop: 142000 }, // far N coast
    { name: "Béja", countryCode: "TN", lat: 36.725, lon: 9.181, pop: 57000 }, // NW
    { name: "Siliana", countryCode: "TN", lat: 36.085, lon: 9.371, pop: 26000 }, // N-central interior
    { name: "Sousse", countryCode: "TN", lat: 35.825, lon: 10.636, pop: 271000 }, // E coast (Sahel)
    { name: "Monastir", countryCode: "TN", lat: 35.778, lon: 10.826, pop: 93000 }, // E coast
    { name: "Mahdia", countryCode: "TN", lat: 35.504, lon: 11.062, pop: 80000 }, // E coast
    { name: "Kasserine", countryCode: "TN", lat: 35.167, lon: 8.836, pop: 81000 }, // W (Algeria border)
    { name: "Gafsa", countryCode: "TN", lat: 34.425, lon: 8.784, pop: 111000 }, // SW mining basin
    { name: "Tozeur", countryCode: "TN", lat: 33.920, lon: 8.134, pop: 36000 }, // SW oasis (Chott)
    { name: "Gabès", countryCode: "TN", lat: 33.881, lon: 10.098, pop: 153000 }, // SE coast
    { name: "Médenine", countryCode: "TN", lat: 33.354, lon: 10.505, pop: 77000 }, // SE
    { name: "Metlaoui", countryCode: "TN", lat: 34.320, lon: 8.401, pop: 38000 }, // SW phosphate town
  ],
  DE: [
    // Interleaved N → E → S → W → centre so the rotation spreads across Länder.
    { name: "Rostock", countryCode: "DE", lat: 54.092, lon: 12.099, pop: 209000 }, // Meck.-Vorpommern (N coast)
    { name: "Husum", countryCode: "DE", lat: 54.476, lon: 9.052, pop: 23000 }, // Schleswig-Holstein (N)
    { name: "Bremen", countryCode: "DE", lat: 53.079, lon: 8.802, pop: 567000 }, // Bremen (NW)
    { name: "Zwickau", countryCode: "DE", lat: 50.718, lon: 12.496, pop: 88000 }, // Sachsen (E)
    { name: "Bayreuth", countryCode: "DE", lat: 49.948, lon: 11.578, pop: 74000 }, // Bayern (NE)
    { name: "Regensburg", countryCode: "DE", lat: 49.013, lon: 12.101, pop: 153000 }, // Bayern (SE)
    { name: "Ulm", countryCode: "DE", lat: 48.401, lon: 9.987, pop: 126000 }, // Baden-Württ. (S)
    { name: "Stuttgart", countryCode: "DE", lat: 48.776, lon: 9.182, pop: 634000 }, // Baden-Württ. (SW)
    { name: "Kaiserslautern", countryCode: "DE", lat: 49.444, lon: 7.769, pop: 100000 }, // Rheinl.-Pfalz (SW)
    { name: "Trier", countryCode: "DE", lat: 49.750, lon: 6.637, pop: 111000 }, // Rheinl.-Pfalz (W)
    { name: "Aachen", countryCode: "DE", lat: 50.776, lon: 6.084, pop: 249000 }, // NRW (far W)
    { name: "Essen", countryCode: "DE", lat: 51.456, lon: 7.012, pop: 583000 }, // NRW (Ruhr)
    { name: "Dortmund", countryCode: "DE", lat: 51.514, lon: 7.466, pop: 588000 }, // NRW (Ruhr)
    { name: "Kassel", countryCode: "DE", lat: 51.312, lon: 9.480, pop: 201000 }, // Hessen (N-central)
    { name: "Marburg", countryCode: "DE", lat: 50.809, lon: 8.770, pop: 77000 }, // Hessen (centre)
    { name: "Mainz", countryCode: "DE", lat: 49.992, lon: 8.247, pop: 218000 }, // Rheinl.-Pfalz (SW-central)
  ],
};

/** Curated must-show places for a country (empty if none are pinned). */
export function pinnedCitiesOf(countryCode: string): City[] {
  return PINNED_CITIES[countryCode.toUpperCase()] ?? [];
}

/** Curated regional cities to fold into the rotation pool (empty if none). */
export function curatedCitiesOf(countryCode: string): City[] {
  return OUTLOOK_CITIES[countryCode.toUpperCase()] ?? [];
}

/** Merge curated pinned places (always kept, placed FIRST so the map's
 *  overlap-pruning keeps them) with population-spread fill picks, dropping any
 *  fill that duplicates a pin by name or sits within `minDeg` of one. */
export function mergePinned(pinned: City[], fill: City[], minDeg: number): City[] {
  const deduped = fill.filter(
    (c) =>
      !pinned.some(
        (p) =>
          p.name === c.name ||
          (Math.abs(p.lat - c.lat) < minDeg && Math.abs(p.lon - c.lon) < minDeg),
      ),
  );
  return [...pinned, ...deduped];
}
