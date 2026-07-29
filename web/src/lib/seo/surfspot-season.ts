// Curated "best season" (peak months) per surf break — the months a break most reliably works,
// from its typical swell window and prevailing winds. Kept separate from the core dataset so it can
// grow independently and stay OPTIONAL: a break with no entry simply hides the season module rather
// than guessing. Months are 1 = January … 12 = December. Only well-established breaks are filled.
//
// Keyed by slug (= slugify(name)). See lib/seo/surf-spots.ts for the breaks.
export const SURF_SEASONS: Record<string, number[]> = {
  // Europe — Atlantic autumn/winter groundswell
  "nazare": [10, 11, 12, 1, 2], "supertubos": [9, 10, 11, 12, 1], "ribeira-dilhas": [9, 10, 11, 12],
  "carcavelos": [10, 11, 12, 1, 2], "mundaka": [9, 10, 11, 12], "rodiles": [9, 10, 11],
  "zarautz": [9, 10, 11], "hossegor": [9, 10], "lacanau": [9, 10], "la-cote-des-basques": [5, 6, 7, 8, 9],
  // UK / Ireland / Norway — autumn & winter
  "fistral-beach": [9, 10, 11], "thurso-east": [10, 11, 12, 1, 2], "lahinch": [9, 10, 11],
  "mullaghmore-head": [11, 12, 1, 2], "bundoran": [10, 11, 12, 1], "unstad": [10, 11, 12, 1],
  // Africa
  "anchor-point": [11, 12, 1, 2, 3], "imsouane": [11, 12, 1, 2], "el-quemao": [11, 12, 1, 2],
  "skeleton-bay": [5, 6, 7, 8], "jeffreys-bay": [6, 7, 8, 9], "dungeons": [5, 6, 7, 8], "elands-bay": [5, 6, 7, 8],
  // California — mostly winter NW, points on summer S
  "mavericks": [11, 12, 1, 2], "ocean-beach": [10, 11, 12, 1], "steamer-lane": [11, 12, 1, 2],
  "lower-trestles": [6, 7, 8, 9], "malibu": [6, 7, 8, 9], "rincon-point": [11, 12, 1, 2],
  "huntington-beach": [6, 7, 8], "blacks-beach": [11, 12, 1], "swamis": [11, 12, 1, 2],
  // Hawaii — North Shore winter, Waikiki summer
  "pipeline": [11, 12, 1, 2], "waimea-bay": [11, 12, 1, 2], "sunset-beach": [11, 12, 1, 2],
  "honolua-bay": [11, 12, 1, 2], "pe-ahi": [12, 1, 2], "ho-okipa": [10, 11, 12, 1, 2, 3], "waikiki": [5, 6, 7, 8, 9],
  // US East & Mexico
  "sebastian-inlet": [8, 9, 10, 11], "cape-hatteras": [8, 9, 10], "montauk": [9, 10, 11],
  "zicatela": [5, 6, 7, 8, 9], "salina-cruz": [4, 5, 6, 7, 8, 9], "sayulita": [6, 7, 8, 9], "scorpion-bay": [5, 6, 7, 8, 9],
  // Central America & Caribbean
  "playa-hermosa": [5, 6, 7, 8, 9], "santa-teresa": [4, 5, 6, 7, 8, 9], "pavones": [4, 5, 6, 7, 8, 9],
  "popoyo": [4, 5, 6, 7, 8, 9], "punta-roca": [3, 4, 5, 6, 7, 8, 9], "soup-bowl": [11, 12, 1, 2, 3], "rincon": [11, 12, 1, 2, 3],
  // South America
  "chicama": [4, 5, 6, 7, 8, 9], "mancora": [11, 12, 1, 2, 3], "punta-de-lobos": [5, 6, 7, 8],
  "florianopolis": [4, 5, 6, 7], "fernando-de-noronha": [12, 1, 2, 3], "itacare": [5, 6, 7, 8], "montanita": [12, 1, 2, 3, 4],
  // Australia
  "bells-beach": [3, 4, 5], "winkipop": [3, 4, 5], "snapper-rocks": [12, 1, 2, 3], "kirra": [12, 1, 2, 3],
  "the-pass": [12, 1, 2, 3], "lennox-head": [2, 3, 4, 5], "angourie": [3, 4, 5], "margaret-river": [3, 4, 5],
  "noosa": [12, 1, 2, 3], "cactus-beach": [3, 4, 5],
  // New Zealand
  "manu-bay": [5, 6, 7, 8], "piha": [4, 5, 6, 7], "shipwreck-bay": [5, 6, 7, 8],
  // Indonesia & Indian Ocean — dry-season (Apr–Oct) SW swell
  "uluwatu": [4, 5, 6, 7, 8, 9, 10], "padang-padang": [5, 6, 7, 8, 9], "bingin": [4, 5, 6, 7, 8, 9, 10],
  "batu-bolong": [5, 6, 7, 8, 9], "keramas": [5, 6, 7, 8, 9], "desert-point": [5, 6, 7, 8, 9],
  "lagundri-bay": [6, 7, 8, 9], "g-land": [5, 6, 7, 8, 9],
  // Pacific
  "cloudbreak": [5, 6, 7, 8], "teahupo-o": [5, 6, 7, 8],
  // South & East Asia
  "arugam-bay": [5, 6, 7, 8, 9], "weligama": [11, 12, 1, 2, 3], "cokes": [4, 5, 6, 7, 8, 9],
  "cloud-9": [9, 10, 11], "riyue-bay": [10, 11, 12, 1], "ichinomiya": [8, 9, 10], "kugenuma": [8, 9, 10], "jungmun": [8, 9, 10],
  // Expansion batch
  "coxos": [9, 10, 11, 12], "guincho": [10, 11, 12, 1, 2], "el-palmar": [10, 11, 12, 1, 2], "somo": [9, 10, 11],
  "pantin": [9, 10, 11], "les-cavaliers": [9, 10], "klitmoller": [9, 10, 11], "sylt": [9, 10, 11],
  "scheveningen": [9, 10, 11], "porthleven": [10, 11, 12, 1, 2], "croyde": [9, 10, 11], "easkey": [9, 10, 11],
  "safi": [11, 12, 1, 2], "tamri": [11, 12, 1, 2], "robertsport": [5, 6, 7, 8, 9], "ngor-right": [11, 12, 1, 2, 3],
  "nahoon-reef": [5, 6, 7, 8], "cape-st-francis": [6, 7, 8, 9], "victoria-bay": [5, 6, 7, 8],
  "windansea": [11, 12, 1, 2], "ventura-point": [11, 12, 1, 2], "cardiff-reef": [11, 12, 1, 2],
  "cox-bay": [10, 11, 12, 1, 2], "lawrencetown": [8, 9, 10, 11], "folly-beach": [8, 9, 10], "rockaway-beach": [8, 9, 10, 11],
  "barra-de-la-cruz": [5, 6, 7, 8, 9], "troncones": [5, 6, 7, 8, 9], "witchs-rock": [5, 6, 7, 8], "playa-venao": [5, 6, 7, 8, 9],
  "paunch": [12, 1, 2, 3], "lobitos": [4, 5, 6, 7, 8, 9], "cabo-blanco": [11, 12, 1, 2, 3], "el-gringo": [5, 6, 7, 8],
  "saquarema": [4, 5, 6, 7], "burleigh-heads": [12, 1, 2, 3], "duranbah": [12, 1, 2, 3], "crescent-head": [2, 3, 4, 5],
  "cronulla": [3, 4, 5], "yallingup": [3, 4, 5], "shipstern-bluff": [5, 6, 7, 8], "whangamata": [3, 4, 5],
  "papara": [5, 6, 7, 8], "medewi": [5, 6, 7, 8, 9], "lakey-peak": [5, 6, 7, 8, 9], "pasta-point": [4, 5, 6, 7, 8, 9],
  "kata-beach": [5, 6, 7, 8, 9],
  // Expansion batch 2
  "la-zurriola": [9, 10, 11], "menakoz": [10, 11, 12, 1, 2], "sopelana": [9, 10, 11], "arrifana": [9, 10, 11, 12],
  "amado": [10, 11, 12, 1], "la-torche": [9, 10, 11], "belharra": [11, 12, 1, 2], "sennen-cove": [9, 10, 11],
  "saltburn": [9, 10, 11], "hoddevik": [9, 10, 11], "spanish-point": [9, 10, 11],
  "kommetjie": [5, 6, 7, 8], "llandudno": [5, 6, 7, 8], "cintsa": [4, 5, 6, 7, 8], "tofo": [5, 6, 7, 8],
  "the-wedge": [7, 8, 9], "pleasure-point": [11, 12, 1, 2], "makaha": [11, 12, 1, 2], "ala-moana-bowls": [5, 6, 7, 8, 9],
  "rocky-point": [11, 12, 1, 2], "wrightsville-beach": [8, 9, 10],
  "pascuales": [5, 6, 7, 8, 9], "punta-mita": [6, 7, 8, 9], "nexpa": [5, 6, 7, 8, 9], "el-sunzal": [4, 5, 6, 7, 8],
  "playa-grande": [12, 1, 2, 3], "dominical": [5, 6, 7, 8, 9],
  "huanchaco": [4, 5, 6, 7, 8, 9], "pico-alto": [4, 5, 6, 7, 8], "garopaba": [4, 5, 6, 7],
  "north-narrabeen": [3, 4, 5], "maroubra": [3, 4, 5], "red-bluff": [4, 5, 6, 7, 8], "stent-road": [5, 6, 7, 8],
  "wainui-beach": [3, 4, 5], "hikkaduwa": [11, 12, 1, 2, 3], "varkala": [10, 11, 12, 1, 2], "mulki": [9, 10, 11],
  "t-land": [5, 6, 7, 8, 9], "balangan": [5, 6, 7, 8, 9],
};

/** Peak months (1–12) for a break slug, or null when none is curated. */
export function peakSeason(slug: string): number[] | null {
  const m = SURF_SEASONS[slug];
  return m && m.length ? m : null;
}

/** If the months form ONE contiguous arc on the circular calendar, return {start,end} (1–12);
 *  else null (scattered, or empty/all-year). Lets the UI show "Apr–Oct" when it's a clean run. */
export function seasonArc(months: number[]): { start: number; end: number } | null {
  const s = [...new Set(months)].sort((a, b) => a - b);
  const k = s.length;
  if (k === 0 || k >= 12) return null;
  for (let i = 0; i < k; i++) {
    let ok = true;
    for (let j = 0; j < k; j++) {
      const expect = ((s[i] - 1 + j) % 12) + 1;
      if (!s.includes(expect)) { ok = false; break; }
    }
    if (ok) return { start: s[i], end: ((s[i] - 1 + k - 1) % 12) + 1 };
  }
  return null;
}
