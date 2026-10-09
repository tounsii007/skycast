// The INDEXABLE set of /compare/<a>-vs-<b> pages. The compare space is combinatorial
// (N²), so we index a BOUNDED, high-value slice: every unordered pair among the world's
// most-searched cities (megacities + major capitals), PLUS the top cities WITHIN each
// country (so "Berlin vs Munich", "Osaka vs Tokyo" exist). Each is a real, live-data,
// useful comparison with genuine search demand — not a thin doorway.
//
// Rules that keep this clean for SEO:
//  • bare city slugs, deduped so each slug is unique (resolveCityServer maps a bare slug
//    to the most-populous city of that name) — no ambiguous tokens. A slug is only used
//    if it globally resolves to ITS city (topBySlug guard), so a bare URL never points at
//    a bigger same-name city elsewhere.
//  • CANONICAL alphabetical ordering (a < b) so only ONE URL exists per pair; the reverse
//    b-vs-a stays noindex (handled by the page) → no duplicate content.
//  • the established showcase pairs are kept verbatim (they may already rank); generation
//    skips any pair whose two cities equal a showcase pair, so there is never a duplicate.
import { topWorldCities, primaryCityPerCountry, topCitiesOf, resolveBareSlug } from "@/lib/db/seo";
import { citySlug } from "@/lib/seo/place-format";
import { getBriefsSparse } from "@/lib/forecast-server";
import { comparePairSlug } from "@/lib/slug";
import { ISLAND_REGION_SLUGS, localizeHolidayLabel } from "@/lib/seo/holiday-labels";
import { localizedDestinationName } from "@/lib/seo/destination-name";
import type { City } from "@/lib/world-cities";

// SHOWCASE_PAIRS / SHOWCASE_CANONICAL liegen seit 04.10.2026 in lib/seo/compare-showcase, neben
// der kuratierten Hub-Liste, die sie betreffen — diese Datei importiert `@/lib/db/seo` und ist
// damit serverseitig, die Hub-Ansicht braucht sie aber auch. Re-Export, damit kein Aufrufer
// umziehen muss.
export { SHOWCASE_PAIRS, SHOWCASE_CANONICAL } from "./compare-showcase";
import { SHOWCASE_PAIRS, SHOWCASE_CANONICAL, ALL_COMPARE_PAIRS } from "./compare-showcase";

// Size of the global city pool that gets paired exhaustively. Keep this deliberately small:
// 100 cities produce 4,950 unordered pairs, enough to cover internationally meaningful
// comparisons without turning every conceivable search permutation into an indexable page.
const POOL = 100;
// Top cities WITHIN each country that get paired with each other — so even mid-size
// cities get useful in-country pages ("Lyon vs Marseille"). Pairs are still bare-slug
// and guarded for global resolvability, so only unambiguously-named cities qualify.
const WITHIN_COUNTRY_K = 8;
// How deep to look per country when collecting that country's top cities (and the pool
// for the global topBySlug map). Bounded by the topWorldCities cache prefix.
const COUNTRY_SCAN = 6000;
// Selected deeper-coverage countries receive a small top-25 comparison tier, paired with
// each other and global reference cities. Each candidate slug is still validated for bare-slug
// resolvability (resolveCityLoose → most-populous wins), so a bare URL never points at a
// bigger same-name city elsewhere.
const DEEP_COUNTRIES = ["AU", "CA", "NZ", "US", "NL", "DK", "TN", "DE"];
// Top-N cities per deep country that enter the compare set (by population). C(N,2) within
// pairs + N×references per country — bounded, demand-weighted (all pop≥1, real towns).
const DEEP_WITHIN_K = 12;
// The most-COMPARED-against cities (by search demand, not raw population) that every
// country's primary city is also paired with — so even a small capital gets useful pages
// like "Reykjavik vs London". Bare slugs; each is validated for resolvability before use.
const REFERENCE_SLUGS = [
  "london", "paris", "new-york-city", "tokyo", "dubai", "singapore", "los-angeles",
  "hong-kong", "sydney", "rome", "barcelona", "berlin", "madrid", "istanbul", "bangkok", "amsterdam",
];

let pairsCache: string[] | null = null;

const key = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** The pool's bare city slugs, deduped (highest population wins per slug). */
async function poolSlugs(): Promise<string[]> {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const c of await topWorldCities(POOL * 3)) {
    const s = citySlug(c);
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= POOL) break;
  }
  return out;
}

// slug → the globally most-populous city of that slug. A bare slug only resolves
// correctly (resolveCityServer → most populous) if THIS city is that top — so a small
// capital whose bare slug is shadowed by a bigger same-name city is skipped (it would
// otherwise compare the wrong city). Built once over a broad set incl. all primaries.
let topBySlugCache: Map<string, City> | null = null;
async function topBySlug(): Promise<Map<string, City>> {
  if (topBySlugCache) return topBySlugCache;
  const m = new Map<string, City>();
  const add = (c: City) => {
    const s = citySlug(c);
    if (!s) return;
    const cur = m.get(s);
    if (!cur || c.pop > cur.pop) m.set(s, c);
  };
  for (const c of await topWorldCities(COUNTRY_SCAN)) add(c);
  for (const c of await primaryCityPerCountry()) add(c);
  // Curated famous destinations (islands/resorts) whose population sits BELOW the
  // topWorldCities(COUNTRY_SCAN) cutoff, so the pop-based scan above never puts them in the
  // map — which would exclude the highest-intent holiday comparisons ("Ibiza vs Mallorca",
  // "Santorini vs Mykonos", "Rhodes vs Kos") from the sitemap. Inject each ONLY if its bare
  // slug resolves (resolveBareSlug = most-populous of that name = exactly what the URL points
  // at) AND the resolved city's own slug equals the bare slug — so we never force in an
  // ambiguous name that a bigger same-name city would shadow, and no 404 URL can be emitted.
  // Only DESTINATION lists are eligible (home-city lists stay pop-guarded, e.g. bare "venice"
  // is left dropped because it can resolve to a larger US Venice).
  // Die Zielmenge steht jetzt als CURATED_DESTINATION_SLUGS neben der Registry (dieselben
  // Listen, dieselbe Vereinigung) — sie ist die Grundgesamtheit, die
  // holiday-slug-identity.guard.test.ts prueft, und ein Waechter kann nur pruefen, was er sieht.
  const curatedDest = CURATED_DESTINATION_SLUGS;
  await Promise.all(
    [...curatedDest].map(async (s) => {
      if (m.has(s)) return;
      const c = await resolveBareSlug(s);
      if (c && citySlug(c) === s) m.set(s, c);
    }),
  );
  topBySlugCache = m;
  return m;
}

/** All indexable compare slugs: the showcase pairs first, then every canonical
 *  (alphabetically-ordered) pair of pool cities, the top cities within each country,
 *  and capital × reference pairs — skipping duplicates. */
async function buildComparePairSlugs(): Promise<string[]> {
  const slugs = await poolSlugs();
  const skip = new Set<string>();
  const out: string[] = [];
  const top = await topBySlug();
  const scan = await topWorldCities(COUNTRY_SCAN);
  const primaries = await primaryCityPerCountry();
  // The old in-memory guard compared object IDENTITY; DB-fetched pools are distinct instances,
  // so compare by VALUE (a slug's globally-top city == this city ⇔ same country + coordinates).
  const sameCity = (a: City | undefined, b: City) => !!a && a.countryCode === b.countryCode && a.lat === b.lat && a.lon === b.lon;
  // helper: add a canonical pair once, if both slugs differ and it's new.
  const addPair = (a: string, b: string): void => {
    if (!a || !b || a === b) return;
    const k = key(a, b);
    if (skip.has(k)) return;
    skip.add(k);
    out.push(comparePairSlug(a, b));
  };
  for (const p of SHOWCASE_PAIRS) {
    out.push(p);
    const [a, b] = p.split("-vs-");
    if (a && b) skip.add(key(a, b));
  }
  // 1) Global major-city pool — every unordered pair. At POOL=100 this is intentionally
  //    modest enough to enumerate once and reuse for both sitemap and page-level robots.
  for (let i = 0; i < slugs.length; i++) {
    for (let j = i + 1; j < slugs.length; j++) addPair(slugs[i], slugs[j]);
  }
  // 2) Within-country pairs — the top cities of each country paired with each other.
  //    topWorldCities is pop-desc, so grouping preserves per-country pop order.
  const byCountry = new Map<string, string[]>();
  const seenPerCountry = new Map<string, Set<string>>();
  for (const c of scan) {
    const s = citySlug(c);
    if (!s || !sameCity(top.get(s), c)) continue; // only globally-unambiguous bare slugs
    let seen = seenPerCountry.get(c.countryCode);
    if (!seen) seenPerCountry.set(c.countryCode, (seen = new Set()));
    if (seen.has(s)) continue;
    seen.add(s);
    const arr = byCountry.get(c.countryCode) ?? [];
    if (arr.length < WITHIN_COUNTRY_K) {
      arr.push(s);
      byCountry.set(c.countryCode, arr);
    }
  }
  for (const cities of byCountry.values()) {
    for (let i = 0; i < cities.length; i++) {
      for (let j = i + 1; j < cities.length; j++) addPair(cities[i], cities[j]);
    }
  }
  // 2b) DEEP per-country coverage — the top DEEP_WITHIN_K cities of each deep country
  //     (well past the global pool + the 40-deep within-country tier) paired with each
  //     other AND with the global reference cities, so their small/medium towns get
  //     useful, indexable comparison pages. Bare slugs only when resolveCityLoose maps
  //     the slug back to THIS exact city (so it never compares a bigger same-name place).
  const drefs = REFERENCE_SLUGS.filter((r) => top.has(r));
  const deepPools = await Promise.all(DEEP_COUNTRIES.map((cc) => topCitiesOf(cc, DEEP_WITHIN_K)));
  for (let di = 0; di < DEEP_COUNTRIES.length; di++) {
    const deepSlugs: string[] = [];
    const seenDeep = new Set<string>();
    for (const c of deepPools[di]) {
      const s = citySlug(c);
      if (!s || seenDeep.has(s)) continue;
      if (!sameCity(top.get(s), c)) continue; // bare slug must resolve to THIS city
      seenDeep.add(s);
      deepSlugs.push(s);
    }
    for (let i = 0; i < deepSlugs.length; i++) {
      for (let j = i + 1; j < deepSlugs.length; j++) addPair(deepSlugs[i], deepSlugs[j]);
    }
    for (const s of deepSlugs) {
      for (const r of drefs) addPair(s, r);
    }
  }
  // 3) Capital / primary-city × global-reference pairs — so every country (incl. those
  //    whose main city is outside the pool) gets comparison pages. Only primaries whose
  //    bare slug is globally unambiguous are added.
  const poolSet = new Set(slugs);
  const refs = REFERENCE_SLUGS.filter((r) => top.has(r));
  for (const city of primaries) {
    const s = citySlug(city);
    if (!s || poolSet.has(s)) continue; // already paired exhaustively in the pool
    if (!sameCity(top.get(s), city)) continue; // bare slug would resolve to a bigger same-name city → skip
    for (const r of refs) addPair(s, r);
  }
  // 4) Curated picks (DE/UK/US city × holiday spot, world islands, most-searched
  //    metros) — add to the indexable set so /compare-picks pages index. Deduped by
  //    pair key against everything already emitted.
  for (const slug of await curatedComparePairs()) {
    const [a, b] = slug.split("-vs-");
    if (!a || !b) continue;
    const k = key(a, b);
    if (skip.has(k)) continue;
    skip.add(k);
    out.push(slug);
  }
  return out;
}

/** Candidate comparison set before the final global index budget is applied. */
export async function comparePairSlugs(): Promise<string[]> {
  if (pairsCache) return pairsCache;
  pairsCache = await buildComparePairSlugs();
  return pairsCache;
}

// ---------------------------------------------------------------------------
// CURATED "picks" — high-intent, audience-targeted comparisons that search
// demand loves but the pool/within-country tiers don't naturally produce (a big
// home city vs a holiday resort that ranks far below the top-800 pool). Every
// slug below was verified to resolve to the INTENDED famous place (its globally
// most-populous bearer) against the live place dataset — ambiguous ones (e.g.
// "tenerife"→Colombia, "rhodes"→Australia, "lanzarote"→Mexico) were replaced by
// an unambiguous slug (santa-cruz-de-tenerife, rodos, arrecife). A runtime
// resolveCityLoose() guard drops any slug that ever falls out of the dataset, so
// the set can never emit a 404 URL. These feed the /compare-picks sitemap.
const DE_CITIES = ["berlin", "hamburg", "munich", "koln", "dusseldorf", "stuttgart",
  "frankfurt-am-main", "bremen", "bonn", "freiburg", "leipzig", "dresden", "rostock",
  "kassel", "hannover", "nurnberg", "essen", "dortmund", "mannheim", "wiesbaden", "munster"];
const DE_HOLIDAY = [
  "palma", "ibiza", "antalya", "alanya", "side", "bodrum", "marmaris", "kemer", "fethiye",
  "hurghada", "sharm-el-sheikh", "marsa-alam", "dahab", "agadir", "marrakesh",
  "hammamet", "sousse", "monastir", "nabeul", "houmt-souk", "santa-cruz-de-tenerife",
  "arrecife", "malaga", "alicante", "benidorm", "marbella", "faro", "albufeira", "funchal",
  "rodos", "kos", "corfu", "chania", "irakleion", "zakynthos", "mykonos", "naxos", "paros",
  "dubrovnik", "split", "zadar", "rovinj", "rimini", "budva", "kotor", "varna",
  "paphos", "larnaca", "protaras", "westerland", "norderney",
  // Menorca (mahon), Fuerteventura (puerto-del-rosario), Gran Canaria
  // (las-palmas-de-gran-canaria — der nackte `las-palmas` traegt ein Dorf in PANAMA mit 1.291
  // Einwohnern, korrigiert 09.10.2026; die Praeambel der Registry nennt „las-palmas→MX" selbst
  // als Falle, die Pools hatten den Slug nur nie nachgezogen),
  // Formentera, Santorini (fira), Bali (denpasar) + big-metro destinations Germans compare
  // against (Miami, Geneva). 200-verified; the resolve-guard drops any miss — DAS HEISST ABER
  // NICHT, dass der Slug den gemeinten Ort trifft: er prueft nur, ob er UEBERHAUPT aufloest.
  // `mahon` steht hier noch offen (Maó liegt unter 30.000 und damit unter der offline
  // messbaren Grenze, waehrend die Registry-Praeambel „mahon→AR" als Falle nennt und fuer
  // Menorca `ciutadella` benutzt) — siehe holiday-slug-identity.guard.test.ts, Kopf.
  "mahon", "puerto-del-rosario", "las-palmas-de-gran-canaria", "formentera", "fira", "denpasar", "miami", "geneva",
];
const UK_CITIES = ["london", "manchester", "birmingham", "liverpool", "glasgow", "edinburgh",
  "leeds", "sheffield", "bristol", "cardiff", "newcastle", "nottingham", "leicester", "belfast",
  "brighton", "southampton", "portsmouth", "coventry", "hull", "plymouth", "reading", "aberdeen",
  "dundee", "swansea", "oxford", "cambridge", "york", "bournemouth"];
const UK_HOLIDAY = [
  "benidorm", "malaga", "alicante", "marbella", "ibiza", "palma", "arrecife",
  "santa-cruz-de-tenerife", "faro", "albufeira", "paphos", "larnaca", "protaras",
  "corfu", "kos", "rodos", "zakynthos", "marmaris", "bodrum", "antalya", "dubrovnik", "funchal",
];
const US_CITIES = ["new-york-city", "los-angeles", "chicago", "miami", "las-vegas", "boston", "san-francisco", "orlando",
  "seattle", "denver", "atlanta", "dallas", "houston", "phoenix", "philadelphia", "washington", "san-diego", "austin",
  "nashville", "new-orleans", "portland", "minneapolis", "tampa", "charlotte", "san-antonio", "san-jose", "sacramento",
  "pittsburgh", "detroit", "cleveland", "memphis", "milwaukee"];
const US_HOLIDAY = [
  "cancun", "playa-del-carmen", "cabo-san-lucas", "puerto-vallarta", "cozumel", "tulum",
  "honolulu", "punta-cana", "san-juan", "nassau", "montego-bay", "oranjestad",
  "bridgetown", "castries", "charlotte-amalie", "road-town",
];
// World islands (each represented by its main city) — paired with each other.
const ISLANDS = [
  "male", "maafushi", "denpasar", "kuta", "phuket", "george-town", "mykonos", "fira",
  "ibiza", "palma", "corfu", "kos", "rodos", "zakynthos", "naxos", "paros", "capri",
  "palermo", "cagliari", "funchal", "ponta-delgada", "santa-cruz-de-tenerife", "arrecife",
  "nadi", "papeete", "nassau", "bridgetown", "castries", "oranjestad", "montego-bay",
  "port-louis", "zanzibar", "colombo", "protaras",
];
// Most-googled destination metros — paired with each other ("Dubai vs Singapore").
const FAMOUS = [
  "dubai", "abu-dhabi", "doha", "singapore", "bangkok", "phuket", "denpasar", "hong-kong",
  "tokyo", "london", "paris", "new-york-city", "los-angeles", "miami", "las-vegas", "rome",
  "barcelona", "istanbul", "amsterdam", "nice", "venice", "lisbon", "marrakesh", "cancun",
  "punta-cana", "male", "palma", "ibiza",
];
// Swiss cities — compared with the SAME holiday-destination list as the German cities
// (islands, resorts, big metros). One spelling per city (lucerne, not luzern) to avoid a
// duplicate-slug twin; the resolve-guard drops any that don't resolve to the intended city.
const CH_CITIES = ["zurich", "geneva", "basel", "bern", "lausanne", "lucerne", "lugano",
  "winterthur", "st-gallen", "interlaken", "biel", "thun"];
// Dutch cities — the Mediterranean/island resorts are a huge NL holiday market. One spelling
// per city (the-hague, not den-haag) to avoid a duplicate-slug twin; resolve-guarded.
const NL_CITIES = ["amsterdam", "rotterdam", "the-hague", "utrecht", "eindhoven", "groningen",
  "tilburg", "almere", "breda", "nijmegen", "haarlem", "arnhem", "maastricht", "leiden",
  "delft", "amersfoort", "apeldoorn", "zwolle", "enschede"];
// French cities — strong Mediterranean/Maghreb holiday flows (Spain, Greece, Morocco, Tunisia).
const FR_CITIES = ["paris", "marseille", "lyon", "toulouse", "nice", "nantes", "montpellier",
  "strasbourg", "bordeaux", "lille", "rennes", "reims", "le-havre", "saint-etienne", "toulon",
  "grenoble", "dijon", "angers", "nimes", "aix-en-provence"];
// Italian cities — big Mediterranean/island holiday market (Greece, Spain, Egypt, domestic isles).
const IT_CITIES = ["rome", "milan", "naples", "turin", "palermo", "genoa", "bologna", "florence",
  "bari", "catania", "venice", "verona", "messina", "padua", "trieste", "brescia", "parma",
  "taranto", "prato", "modena"];
// Spanish mainland cities — compared with their OWN islands (Balearics/Canaries, already in
// DE_HOLIDAY) + abroad. sevilla (native DB slug), not seville; malaga/alicante/benidorm/marbella
// already live in DE_HOLIDAY, so they're omitted here.
const ES_CITIES = ["madrid", "barcelona", "valencia", "sevilla", "zaragoza", "murcia", "bilbao",
  "cordoba", "valladolid", "vigo", "gijon", "granada", "a-coruna", "vitoria", "oviedo",
  "santander", "pamplona", "san-sebastian", "salamanca", "burgos"];
// Danish cities — big sun-holiday market (Med/Canaries/Greece/Turkey/Egypt). ASCII DB slugs
// only; the ø/æ towns (Helsingør, Næstved, Hillerød, Sønderborg, Hjørring) resolve under no
// unambiguous bare slug so they're omitted (elsinore left out too — shadowed by US Lake
// Elsinore). resolve-guarded, so any slug that stops resolving to its Danish city is dropped.
const DK_CITIES = ["copenhagen", "aarhus", "odense", "aalborg", "esbjerg", "randers", "kolding",
  "horsens", "vejle", "roskilde", "herning", "silkeborg", "fredericia", "viborg", "koge",
  "holstebro", "slagelse", "svendborg", "frederikshavn", "taastrup", "greve", "ballerup"];
// Portuguese mainland cities — huge sun-holiday market (Balearics/Canaries, Greece, Turkey,
// Egypt + their own Algarve/Madeira). faro/albufeira/funchal already live in DE_HOLIDAY as
// DESTINATIONS, so they're omitted here; rio-tinto dropped (ambiguous with the Spanish mining
// area). ASCII DB slugs; resolve-guarded so any non-resolver is dropped (no 404 URL).
const PT_CITIES = ["lisbon", "porto", "braga", "coimbra", "amadora", "almada", "setubal",
  "aveiro", "guimaraes", "viseu", "leiria", "evora", "queluz", "cascais", "sintra",
  "matosinhos", "vila-nova-de-gaia", "barreiro", "loures", "odivelas", "viana-do-castelo",
  "portimao"];
// Greek MAINLAND/major cities — the Greek ISLANDS (rodos, kos, corfu, mykonos, naxos, paros,
// fira, chania, irakleion, zakynthos) already live in DE_HOLIDAY as destinations, so they're
// omitted here. One spelling per city (larissa, not larisa). resolve-guarded.
const GR_CITIES = ["athens", "thessaloniki", "patras", "piraeus", "larissa", "volos", "ioannina",
  "kavala", "chalkida", "serres", "katerini", "kalamata", "trikala", "lamia", "komotini",
  "alexandroupoli", "xanthi", "agrinio", "drama", "veria", "kozani", "karditsa"];
// Canadian cities — sun-holiday market (Caribbean/Mexico + the Med/island set). Unambiguous
// bare slugs (quebec-city, not quebec; victoria/london/hamilton dropped — shadowed by bigger
// same-name cities). resolve-guarded.
const CA_CITIES = ["toronto", "montreal", "vancouver", "calgary", "edmonton", "ottawa", "winnipeg",
  "quebec-city", "mississauga", "brampton", "surrey", "laval", "halifax", "saskatoon", "regina",
  "kelowna", "sherbrooke", "barrie", "guelph", "kitchener", "gatineau", "burnaby", "markham",
  "vaughan", "oakville"];
// Austrian cities — big Med/island holiday market (Balearics, Greece, Turkey, Egypt, Croatia).
const AT_CITIES = ["vienna", "graz", "linz", "salzburg", "innsbruck", "klagenfurt", "villach",
  "wels", "sankt-polten", "dornbirn", "wiener-neustadt", "steyr", "feldkirch", "bregenz",
  "leonding", "klosterneuburg", "krems"];
// Russian cities — Med/Red-Sea/island holiday flows (Turkey, Egypt, Greece, Cyprus, UAE) +
// domestic Sochi. Bare slugs resolve to the (largest) Russian city (moscow, saint-petersburg …).
const RU_CITIES = ["moscow", "saint-petersburg", "novosibirsk", "yekaterinburg", "kazan",
  "nizhny-novgorod", "chelyabinsk", "samara", "omsk", "rostov-on-don", "ufa", "krasnoyarsk",
  "voronezh", "perm", "volgograd", "krasnodar", "sochi", "kaliningrad"];
// Polish cities — huge charter-holiday market (Balearics, Canaries, Greece, Turkey, Egypt).
const PL_CITIES = ["warsaw", "krakow", "lodz", "wroclaw", "poznan", "gdansk", "szczecin",
  "bydgoszcz", "lublin", "katowice", "bialystok", "gdynia", "czestochowa", "radom", "torun",
  "sosnowiec", "kielce", "gliwice"];
// Liechtenstein — tiny; only the primary (vaduz) is in the top set, the rest are resolve-guarded
// away, but listing them documents intent and is 404-safe.
const LI_CITIES = ["vaduz", "schaan", "triesen", "balzers", "eschen"];
// Luxembourg — small; luxembourg (city, the primary) drives most pairs, rest resolve-guarded.
const LU_CITIES = ["luxembourg", "esch-sur-alzette", "differdange", "dudelange", "ettelbruck"];
// Irish cities — strong Med/Canaries/Algarve holiday market. Unambiguous bare slugs.
const IE_CITIES = ["dublin", "cork", "limerick", "galway", "waterford", "drogheda", "dundalk",
  "swords", "bray", "navan", "kilkenny", "ennis", "tralee", "carlow", "naas", "sligo", "wexford",
  "athlone", "letterkenny", "mullingar"];
// Swedish cities — big Med/Canaries/Greece/Turkey charter market. One spelling per city
// (gothenburg, not goteborg). ASCII DB slugs; resolve-guarded.
const SE_CITIES = ["stockholm", "gothenburg", "malmo", "uppsala", "vasteras", "orebro", "linkoping",
  "helsingborg", "jonkoping", "norrkoping", "lund", "umea", "gavle", "boras", "sodertalje",
  "eskilstuna", "halmstad", "vaxjo", "karlstad"];
// Australian cities — compared with the island/beach set (SE-Asia, Pacific + the Med list).
// perth resolves to the AU city (largest of the name); newcastle omitted (shadowed by UK).
const AU_CITIES = ["sydney", "melbourne", "brisbane", "perth", "adelaide", "gold-coast", "canberra",
  "wollongong", "hobart", "geelong", "townsville", "cairns", "darwin", "toowoomba", "ballarat",
  "bendigo", "launceston", "sunshine-coast"];
// New Zealand cities — Pacific/island + Med holiday set. hamilton omitted (shadowed by CA).
const NZ_CITIES = ["auckland", "wellington", "christchurch", "tauranga", "napier", "dunedin",
  "palmerston-north", "nelson", "rotorua", "whangarei", "invercargill", "new-plymouth",
  "queenstown"];
// [leftList, rightList] → every left×right pair (home city × holiday spot).
/**
 * Which destination clusters each home market actually shops for.
 *
 * REPLACES a flat `CURATED_CROSS` in which 21 of 23 rows crossed against the SAME 59-slug list.
 * Measured 29.08.2026: those 59 slugs carried 49.5 % of all pair slots, 93.2 % of every pair
 * contained one of them, and the busiest single slug appeared in 509 pairs against a median of 59.
 * Half the corpus hung on 62 of 522 slugs, and no fact engine can repair that — when one side of
 * a comparison is fixed across hundreds of siblings, half the derivation base is constant no
 * matter how well the sentences are written. The engine sits below the problem.
 *
 * The cluster codes are the ones HOLIDAY_DEST_ROWS already uses, and the destination lists are
 * now derived from that registry (229 entries after the 29.08. expansion) rather than from three
 * hand-kept holiday arrays. Widening the destination side is what makes a per-slug cap affordable:
 * pages = Σ degree, so a cap of C over N pages needs at least N/C destinations.
 *
 * The mapping is market reality, not taste — it is the difference between "Berlin vs Mallorca",
 * which people genuinely weigh, and "Berlin vs Tahiti", which nobody does.
 */
export const HOME_MARKETS: Array<[string[], string[]]> = [
  // Central and Northern Europe: the Mediterranean and the Canaries in summer, the Red Sea and
  // the Gulf in winter, and their own North Sea and Baltic coasts year-round.
  [DE_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym", "rsa", "nse", "glf"]],
  [AT_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "cym", "rsa", "glf"]],
  [CH_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym", "rsa"]],
  [NL_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym", "rsa", "nse"]],
  [LI_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "cym"]],
  [LU_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "cym", "rsa"]],
  [PL_CITIES, ["bal", "can", "grk", "tur", "adr", "ibr", "cym", "rsa", "nse"]],
  [DK_CITIES, ["bal", "can", "grk", "tur", "adr", "ibr", "atl", "cym", "rsa", "nse"]],
  [SE_CITIES, ["bal", "can", "grk", "tur", "adr", "ibr", "atl", "cym", "rsa", "nse"]],
  // Southern Europe: shorter hops, and their own coasts are the competition.
  [FR_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym", "rsa"]],
  [IT_CITIES, ["bal", "grk", "tur", "adr", "ita", "ibr", "cym", "rsa", "can"]],
  [ES_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym"]],
  [PT_CITIES, ["bal", "can", "grk", "adr", "ibr", "atl", "cym", "rsa"]],
  [GR_CITIES, ["bal", "grk", "tur", "adr", "ita", "ibr", "cym", "rsa"]],
  // Islands and the long-haul markets.
  [UK_CITIES, ["bal", "can", "grk", "tur", "adr", "ita", "ibr", "atl", "cym", "rsa", "glf", "sea", "car"]],
  [IE_CITIES, ["bal", "can", "grk", "tur", "ita", "ibr", "atl", "cym", "rsa", "glf"]],
  [RU_CITIES, ["tur", "grk", "cym", "rsa", "glf", "sea", "ind", "adr"]],
  // The Americas: the Caribbean and their own coasts first, the Mediterranean as the long haul.
  [US_CITIES, ["car", "usa", "pac", "glf", "bal", "grk", "ita", "ibr", "sea"]],
  [CA_CITIES, ["car", "usa", "pac", "glf", "bal", "grk", "ita", "ibr"]],
  // The Pacific rim: everything is long-haul, so the near clusters dominate.
  [AU_CITIES, ["aus", "pac", "sea", "ind", "usa", "glf"]],
  [NZ_CITIES, ["aus", "pac", "sea", "ind", "usa"]],
];
// Southeast/East-Asia beach cities the lists above miss — unambiguous bare slugs, verified
// to resolve (koh-lanta/langkawi/boracay/koh-phangan were dropped: no unambiguous bare-slug
// bearer). Folded into the holiday pool so they pair with every holiday spot ("Krabi vs
// Phuket", "Da Nang vs Bali", "Sanya vs Mykonos"). The resolveCityLoose guard drops any that
// ever stop resolving to their intended city, so this can never emit a 404 URL.
const ASIA_BEACH = ["krabi", "koh-samui", "hoi-an", "da-nang", "nha-trang", "sanya"];
// The full holiday-destination pool (all resorts + islands, deduped) — paired with
// EACH OTHER so destination-vs-destination decisions get indexed pages: "Mallorca vs
// Kreta" (palma-vs-irakleion), "Antalya vs Hurghada", "Ibiza vs Mykonos", … These are
// the highest-intent "which holiday spot?" comparisons, not just home-city × spot.
const HOLIDAY_POOL = Array.from(new Set([...DE_HOLIDAY, ...UK_HOLIDAY, ...US_HOLIDAY, ...ISLANDS, ...ASIA_BEACH]));
// Intent-driven audience pools — each paired WITHIN itself so the high-demand "which of these
// two?" decisions get indexed pages. All slugs live-verified (HTTP 200); the small ones are
// folded into the topBySlug allowlist so the guard keeps them (else they'd fall below the
// pop-scan cutoff). Kept as distinct pools (not one mega-pool) so we DON'T emit zero-intent
// cross-pairs like "Phoenix vs Tbilisi".
// #1 Relocation / digital-nomad hubs — "where to live/winter, climate compared".
const NOMAD_POOL = ["lisbon", "barcelona", "valencia", "malaga", "funchal", "las-palmas-de-gran-canaria",
  "chiang-mai", "bangkok", "da-nang", "ho-chi-minh-city", "denpasar", "kuala-lumpur",
  "mexico-city", "medellin", "buenos-aires", "cape-town", "tbilisi", "istanbul", "budapest",
  "prague", "tallinn", "dubai", "tirana", "split", "canggu"];
// #2 US Sun-Belt / "moving to…" — huge US domestic "which city has better weather" demand.
const SUNBELT_POOL = ["phoenix", "scottsdale", "las-vegas", "san-diego", "los-angeles", "miami",
  "tampa", "orlando", "sarasota", "fort-lauderdale", "austin", "san-antonio", "houston", "dallas",
  "charlotte", "raleigh", "nashville", "atlanta", "jacksonville", "denver"];
// #3 Long-haul honeymoon / beach paradises — highest-intent "which dream island?" (Seychelles =
// mahe; Bora Bora omitted — no unambiguous bare slug).
// Die Seychellen stehen als `anse-royale` hier, wie in der Registry: der naheliegende `mahe`
// ist Mahē in Kerala (41.816, 11,7/75,53), 3.000 km daneben — korrigiert 09.10.2026.
const HONEYMOON_POOL = ["male", "denpasar", "port-louis", "anse-royale", "phuket", "zanzibar", "nadi",
  "papeete", "colombo", "punta-cana"];
// #4 European city-break rivals — weekend-trip "X vs Y" demand (sevilla, not the seville twin).
const CITYBREAK_POOL = ["prague", "budapest", "vienna", "krakow", "amsterdam", "berlin", "lisbon",
  "porto", "rome", "florence", "venice", "barcelona", "madrid", "sevilla", "dubrovnik", "split",
  "athens"];
// pools → every unordered within-pool pair. HOLIDAY_POOL ⊇ ISLANDS (island pairs kept).
const CURATED_POOLS: string[][] = [HOLIDAY_POOL, FAMOUS, NOMAD_POOL, SUNBELT_POOL, HONEYMOON_POOL, CITYBREAK_POOL];
// The ONE sensible cross-pool pairing: nomad hubs × European city-break rivals — heavy overlap,
// both "which livable European city?" intent ("Lisbon vs Prague", "Barcelona vs Budapest"). The
// other cross-pool combinations (US Sun-Belt × nomad, honeymoon × city-break, …) have ~zero search
// intent, so they are deliberately NOT emitted — that would be thin doorway content.
const CURATED_POOL_CROSS: Array<[string[], string[]]> = [[NOMAD_POOL, CITYBREAK_POOL]];

/** How many pairs a single slug may appear in, across the home-market tier.
 *
 *  Measured 29.08.2026 before this change: the busiest slug sat in 509 pairs against a median of
 *  59, and 59 slugs carried half the corpus. 120 is the number the widened 229-entry registry can
 *  actually sustain: pages = SUM of degree, so 20,000 pages at a cap of 120 need at least 167
 *  destinations to spread across. With the old 59 the cap alone would have cut the corpus by a
 *  third instead of redistributing it. */
export const MAX_PAIRS_PER_SLUG = 120;

/** Destination slugs from the registry, for the given clusters. */
export function destinationsIn(clusters: string[]): string[] {
  const want = new Set(clusters);
  return HOLIDAY_DESTS.filter((d) => want.has(d.cluster)).map((d) => d.slug);
}

let curatedCache: string[] | null = null;
/** The curated audience/island/most-searched comparison slugs (canonical, deduped,
 *  resolve-guarded). Also folded into comparePairSlugs() so the pages are indexable. */
export async function curatedComparePairs(): Promise<string[]> {
  if (curatedCache) return curatedCache;
  const top = await topBySlug();
  const ok = (s: string) => top.has(s);
  const V = (list: string[]) => list.filter(ok);
  const out: string[] = [];
  const seen = new Set<string>();
  // The cap governs the home-market tier only; the hand-picked pools below run uncapped, which is
  // why the busiest slug ends at ~204 rather than at the cap itself. Deliberate: those pairs were
  // chosen one by one, and dropping them to satisfy a number would discard the good ones first.
  let capped = true;
  const degree = new Map<string, number>();
  const deg = (s: string) => degree.get(s) ?? 0;
  const add = (a: string, b: string): void => {
    if (!a || !b || a === b) return;
    const k = key(a, b);
    if (seen.has(k)) return;
    // The cap applies to the home×destination tier only — the pools below are small, hand-picked
    // and single-intent, and capping them would drop deliberate pairs rather than accidental ones.
    if (capped && (deg(a) >= MAX_PAIRS_PER_SLUG || deg(b) >= MAX_PAIRS_PER_SLUG)) return;
    seen.add(k);
    degree.set(a, deg(a) + 1);
    degree.set(b, deg(b) + 1);
    // A showcase pair is stored in its ESTABLISHED order, not the alphabetical one, and the page
    // noindexes the alphabetical twin and canonicalises it onto the showcase URL. Emitting the
    // bare form here therefore put a noindex, non-self-canonical URL in the sitemap:
    // /weather-compare/doha-vs-dubai → dubai-vs-doha, found live 06.09.2026 in compare-picks-5.
    // buildComparePairSlugs already skips these by key; this builder is the one that did not.
    const bare = comparePairSlug(a, b);
    out.push(SHOWCASE_CANONICAL[bare] ?? bare);
  };

  // DIE KURATIERTEN HUB-PAARE ZUERST, und ungedeckelt.
  //
  // Der Hub zeigt zweiundzwanzig Paare als seine Auswahl. Ob sie im indexierbaren Korpus landen,
  // hat bis zum 04.10.2026 niemand geprueft — gemessen an der Produktion antworteten SIEBEN
  // davon mit `noindex, follow`. Die Listen waren schlicht unverbunden: die eine haendisch
  // gepflegt, die andere generiert und budgetiert.
  //
  // Sie stehen vor dem Deckel, weil der Deckel die GENERIERTE Masse begrenzen soll, nicht eine
  // Auswahl von zweiundzwanzig, die ein Mensch getroffen und auf einer Hub-Seite ausgestellt hat.
  // `add` setzt dabei von selbst die richtige Richtung (SHOWCASE_CANONICAL) und ueberspringt, was
  // der Ortsspeicher nicht aufloest.
  {
    const wasCapped = capped;
    capped = false;
    for (const p of ALL_COMPARE_PAIRS) {
      const i = p.slug.indexOf("-vs-");
      if (i < 0) continue;
      const [x, y] = [p.slug.slice(0, i), p.slug.slice(i + 4)];
      if (ok(x) && ok(y)) add(x, y);
    }
    capped = wasCapped;
  }

  // Home market × destination. Two things happen here that did not before.
  //
  // ROUND ROBIN. The old loop ran city by city, so the first home city took a destination's first
  // slots and the last one got whatever was left. With a per-slug cap that is the difference
  // between Berlin owning Mallorca and every German city having a share of it, so each home city
  // starts at a different point in the destination list and the rounds interleave.
  //
  // THE CAP. `add` refuses once either side has reached MAX_PAIRS_PER_SLUG. Applied to the OLD
  // 59-destination list this would simply have amputated the corpus — the arithmetic is
  // pages = Σ degree, so a cap only works alongside enough destinations to spread across. That is
  // why the registry was widened to 229 first and the cap comes second.
  for (const [cities, clusters] of HOME_MARKETS) {
    const L = V(cities);
    const R = V(destinationsIn(clusters));
    if (!L.length || !R.length) continue;
    for (let k = 0; k < R.length; k++) {
      for (let i = 0; i < L.length; i++) add(L[i], R[(i + k) % R.length]);
    }
  }
  capped = false;
  for (const pool of CURATED_POOLS) {
    const P = V(pool);
    // HOLIDAY_POOL is the one clique big enough to need the intent gate this file already owns.
    // Measured 29.08.2026: its 95 slugs produce 4,465 unordered pairs, and of those 1,636 are
    // cluster-incompatible nonsense ("Sylt vs Bali", "Rügen vs Malé") while another 1,225 have a
    // side that is not in HOLIDAY_DEST_ROWS at all, so no intent can be established for it. Only
    // 1,604 are pairs a traveller would actually weigh.
    //
    // The gate is `clustersCompatible`, unchanged and already used by holidayComparePool() — the
    // irony being that the ≤150 pool which produces 26 pairs has always been intent-checked while
    // the clique that produces 4,465 never was. The other pools stay ungated: they are small,
    // hand-picked and single-intent by construction ("which livable European city?"), which is
    // exactly why they are kept as separate pools rather than one.
    const gated = pool === HOLIDAY_POOL;
    for (let i = 0; i < P.length; i++) {
      for (let j = i + 1; j < P.length; j++) {
        if (gated) {
          const a = HOLIDAY_BY_SLUG.get(P[i]);
          const b = HOLIDAY_BY_SLUG.get(P[j]);
          if (!a || !b || !clustersCompatible(a.cluster, b.cluster)) continue;
        }
        add(P[i], P[j]);
      }
    }
  }
  for (const [left, right] of CURATED_POOL_CROSS) {
    const L = V(left);
    const R = V(right);
    for (const a of L) for (const b of R) add(a, b);
  }
  // Destination-model "Urlaubsvergleiche" pool — the curated intent alternatives (Mallorca vs
  // Crete, Bali vs Phuket, Dubai vs Hurghada) become INDEXABLE so Google ranks them, not just
  // crawls them. Bounded to the ≤150 pool; each slug is resolve-guarded via ok().
  for (const p of await holidayComparePool()) {
    if (ok(p.a) && ok(p.b)) add(p.a, p.b);
  }
  // Hard cap: the curated corpus itself must never exceed the index budget. Without this a large
  // enough set of pools/crosses would push curated past COMPARE_PAIR_INDEX_BUDGET, and since the
  // generic tier only fills (budget − curated), the sitemap total would silently blow the budget.
  // Earlier entries (CURATED_CROSS home×destination, then the pools in order) win the budget.
  curatedCache = out.length > COMPARE_PAIR_INDEX_BUDGET ? out.slice(0, COMPARE_PAIR_INDEX_BUDGET) : out;
  return curatedCache;
}

// One hard budget controls both sitemap membership and page-level indexability. Pairs outside
// this corpus remain usable in the app but receive noindex,follow and cannot silently grow a
// combinatorial search footprint. Raised 20k→30k so the intent pools (nomad/sun-belt/honeymoon/
// city-break) fit ALONGSIDE the country×destination crosses instead of being squeezed out — all
// are genuine-intent pairs, not the thin cross-list explosion we deliberately do NOT emit.
export const COMPARE_PAIR_INDEX_BUDGET = 30_000;

/**
 * Drop the pairs whose page will answer `noindex`, because one of the two cities has no live
 * brief right now.
 *
 * THE GAP THIS CLOSES. CompareDetailView's metadata gate runs `compareDataAvailable(a, b)` — live
 * briefs for BOTH cities — and turns the page `noindex, follow` when either is missing. The
 * sitemap never asked that question, so it advertised the page anyway. Measured on 2026-08-28
 * against the deployed sitemap: 55 of 120 randomly sampled compare URLs served `noindex`, i.e.
 * ~46% (95% interval 37–55%), which over the category's 10.283 URLs is roughly 3.800–5.600 pages
 * submitted as "index me" and answering "do not". That is the "Submitted URL marked noindex"
 * class in Search Console, and it spends crawl budget on every one of them. news had exactly this
 * shape on 2026-08-25 (384 advertised, 376 noindex) and got `indexableNewsSlugs`; compare never
 * got the equivalent.
 *
 * PER CITY, NOT PER PAIR. The page asks per pair because it has one pair. The sitemap has 10.283
 * — but only 1.039 distinct cities across them (measured), so the same question costs SIX batched
 * upstream calls instead of ten thousand. `getBriefsSparse` is the right primitive: index-aligned,
 * never throws, `null` for a gap, and its own 30-minute revalidate means a crawl of all three
 * chunks shares one probe.
 *
 * ONLY PROVEN ABSENCES ARE REMOVED. A slug that does not resolve in `topBySlug` is KEPT: we could
 * not check it, and "unverified" must not become "delete". Two guards on top, both of them the
 * `count > 0` lesson from the sitemap route in another shape:
 *   • a probe that comes back empty (SKIP_DETAIL_PRERENDER during the image build, or a dead
 *     upstream) means "we do not know", not "no city on earth has weather" — return everything.
 *   • a probe that covers less than half the cities is a throttled upstream mid-sweep, not a
 *     category that genuinely halved. Also returns everything, because emptying this category on
 *     an Open-Meteo 429 would tell Google to forget ten thousand URLs over a transient.
 */
const MIN_PROBE_COVERAGE = 0.5;

async function pairsWithLiveData(pairs: string[]): Promise<string[]> {
  const top = await topBySlug();
  const slugs = [...new Set(pairs.flatMap((p) => p.split("-vs-")))].filter((s) => top.has(s));
  if (!slugs.length) return pairs;
  const briefs = await getBriefsSparse(
    slugs.map((s) => ({ lat: top.get(s)!.lat, lon: top.get(s)!.lon })),
    { revalidate: 1800 },
  );
  const live = new Set<string>();
  briefs.forEach((b, i) => {
    if (b) live.add(slugs[i]!);
  });
  if (live.size < slugs.length * MIN_PROBE_COVERAGE) return pairs;
  return pairs.filter((p) => {
    const [a, b] = p.split("-vs-");
    // `!top.has(x)` = unverifiable, therefore kept. Only a city we DID resolve and that came back
    // without a brief removes its pairs.
    return (!top.has(a!) || live.has(a!)) && (!top.has(b!) || live.has(b!));
  });
}

let sitemapCache: string[] | null = null;
let indexablePairSet: Set<string> | null = null;

/**
 * The budgeted corpus: which pairs we would index if the data allowed. Deterministic and
 * expensive, so memoised for the life of the process — it changes only when the place store does.
 * This, NOT the live-filtered list below, is what page-level indexability keys off: a city going
 * dark for an hour must not move a page's CANONICAL, only its robots directive (which
 * CompareDetailView already derives from the same live check, per page).
 */
async function budgetedComparePairs(): Promise<string[]> {
  if (sitemapCache) return sitemapCache;
  const curated = await curatedComparePairs();
  const curatedSet = new Set(curated);
  const genericBudget = Math.max(0, COMPARE_PAIR_INDEX_BUDGET - curated.length);
  sitemapCache = (await comparePairSlugs()).filter((slug) => !curatedSet.has(slug)).slice(0, genericBudget);
  return sitemapCache;
}

/**
 * What the SITEMAP advertises: the budgeted corpus minus the pairs whose page will answer
 * `noindex` today. Deliberately NOT memoised — the whole point is that it tracks the live gate,
 * and it is cheap: the upstream probe inside carries its own 30-minute revalidate, so repeated
 * calls cost one array filter. The category memo in sitemap-source.ts (15 min) is what bounds how
 * often this actually runs during a crawl.
 */
export async function sitemapComparePairs(): Promise<string[]> {
  // The filter runs AFTER the budget so the budget still means "the 30k pairs we would index if
  // the data allowed" — a city going dark must not pull unrelated pairs in from below the cut.
  return await pairsWithLiveData(await budgetedComparePairs());
}

/**
 * The same list for the CURATED half, and the same filter — which it was missing.
 *
 * `sitemapComparePairs` has run the live probe since it was written, but the curated picks went
 * into the sitemap straight from `curatedComparePairs()`. The page runs the probe either way
 * (compareDataAvailable in CompareDetailView), so the two disagreed for every curated pair whose
 * city has no brief: measured live 06.09.2026, all 97 pairs carrying `schaan` (Liechtenstein) are
 * self-canonical, `noindex, follow` — and all 97 were in compare-picks.
 *
 * Fixing the ONE city would have been the smaller change and the wrong one: the asymmetry is what
 * produced them, and it would produce the next one the same way. `pairsWithLiveData` probes
 * distinct SLUGS rather than pairs, so this costs one batched brief call over the curated corpus's
 * cities, carries its own 30-minute revalidate, and keeps the MIN_PROBE_COVERAGE valve that stops
 * an upstream 429 from emptying the category.
 */
export async function sitemapCuratedComparePairs(): Promise<string[]> {
  return await pairsWithLiveData(await curatedComparePairs());
}

/** Is this compare slug part of the indexable set (→ allow indexing + in the sitemap)? */
export async function isIndexableComparePair(slug: string): Promise<boolean> {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return false;
  const [a, b] = parts;
  if (!a || !b || a === b) return false;
  if (!SHOWCASE_PAIRS.includes(slug) && comparePairSlug(a, b) !== slug) return false;
  if (slug in SHOWCASE_CANONICAL) return false;
  if (!indexablePairSet) {
    // The BUDGETED corpus, not the live-filtered sitemap list: this set decides the page's
    // canonical target, and a canonical must not flicker with an upstream's availability. The
    // live half of indexability stays where it was — compareDataAvailable() in the metadata gate.
    indexablePairSet = new Set([...(await budgetedComparePairs()), ...(await curatedComparePairs())]);
  }
  return indexablePairSet.has(slug);
}

// slug → all curated (indexable) partner slugs it's compared against. Built once from the
// budget-capped curated corpus, so every partner link points at an INDEXABLE compare page.
let partnerIndex: Map<string, string[]> | null = null;
async function comparePartnerIndex(): Promise<Map<string, string[]>> {
  if (partnerIndex) return partnerIndex;
  const m = new Map<string, string[]>();
  const push = (k: string, v: string) => {
    const arr = m.get(k);
    if (arr) arr.push(v);
    else m.set(k, [v]);
  };
  for (const pair of await curatedComparePairs()) {
    const i = pair.indexOf("-vs-");
    if (i < 0) continue;
    push(pair.slice(0, i), pair.slice(i + 4));
    push(pair.slice(i + 4), pair.slice(0, i));
  }
  partnerIndex = m;
  return m;
}

/** Up to `limit` INDEXABLE compare pairs involving `slug`, as {pair, partner}. `seed` rotates
 *  the window so successive ISR renders surface DIFFERENT partners → internal links keep
 *  changing and Google discovers more of the corpus over time. Empty if the city has none. */
export async function comparePartnersOf(
  slug: string,
  limit = 10,
  seed = 0,
): Promise<Array<{ pair: string; partner: string }>> {
  if (!slug) return [];
  const partners = (await comparePartnerIndex()).get(slug);
  if (!partners || partners.length === 0) return [];
  const n = partners.length;
  const start = n > limit ? ((seed % n) + n) % n : 0;
  const out: Array<{ pair: string; partner: string }> = [];
  for (let k = 0; k < Math.min(limit, n); k++) {
    const p = partners[(start + k) % n];
    out.push({ pair: comparePairSlug(slug, p), partner: p });
  }
  return out;
}

// Indexable holiday DESTINATION×DESTINATION comparison pairs ("Ibiza vs Mallorca") — the curated
// pairs where BOTH sides are resort/island destinations. Built once from the budget-capped set.
let holidayPairsCache: string[] | null = null;
async function holidayComparePairs(): Promise<string[]> {
  if (holidayPairsCache) return holidayPairsCache;
  const dest = new Set([...DE_HOLIDAY, ...UK_HOLIDAY, ...US_HOLIDAY, ...ISLANDS, ...ASIA_BEACH]);
  const out: string[] = [];
  for (const pair of await curatedComparePairs()) {
    const i = pair.indexOf("-vs-");
    if (i < 0) continue;
    if (dest.has(pair.slice(0, i)) && dest.has(pair.slice(i + 4))) out.push(pair);
  }
  holidayPairsCache = out;
  return out;
}

/** A rotating window of `limit` INDEXABLE holiday destination-vs-destination compare pairs.
 *  `seed` rotates it per ISR bucket so the "Urlaubsvergleiche" strip changes over time and
 *  Google keeps discovering more of the holiday corpus. Used on compare + beach/destination pages. */
export async function topHolidayComparePairs(
  limit = 12,
  seed = 0,
): Promise<Array<{ pair: string; a: string; b: string }>> {
  const pairs = await holidayComparePairs();
  if (pairs.length === 0) return [];
  const n = pairs.length;
  const start = n > limit ? ((seed % n) + n) % n : 0;
  const out: Array<{ pair: string; a: string; b: string }> = [];
  for (let k = 0; k < Math.min(limit, n); k++) {
    const pair = pairs[(start + k) % n];
    const i = pair.indexOf("-vs-");
    out.push({ pair, a: pair.slice(0, i), b: pair.slice(i + 4) });
  }
  return out;
}

// ── "Urlaubsvergleiche" destination model (hybrid SSR-rotating + client-reshuffle strip) ──────────
// A DESTINATION ENTITY registry: cities, islands and holiday regions together. Bare "natural" island
// names mostly resolve to the WRONG same-named place against the live dataset (verified: mallorca→MX,
// tenerife→CO, santorini→MX, kreta→BG, sicily→US, bali→IN, mahon→AR, las-palmas→MX, hawaii→GT…), so
// every entry pairs a LIVE-VERIFIED resolvable `slug` with its natural holiday `label` + country flag.
// `cluster` + `tier` drive INTENT-based pairing — real travel alternatives (Mallorca vs Kreta, Bali vs
// Phuket, Dubai vs Hurghada), not random diversity. Cluster codes: bal/can/grk/tur/ita/adr/cym/atl/ibr
// = Mediterranean; rsa = Red Sea + North Africa; glf = Gulf; sea = SE Asia; ind = Indian Ocean;
// car = Caribbean/Central America; usa = US sun; pac = Pacific; aus = Australia; nse = North Sea.
type HolidayTier = 1 | 2 | 3;
type HolidayDest = { slug: string; label: string; cc: string; cluster: string; tier: HolidayTier };
const HOLIDAY_DEST_ROWS: Array<[string, string, string, string, HolidayTier]> = [
  // Balearics (ES)
  ["palma", "Mallorca", "ES", "bal", 1], ["ibiza", "Ibiza", "ES", "bal", 1], ["formentera", "Formentera", "ES", "bal", 3],
  // Canaries (ES)
  ["santa-cruz-de-tenerife", "Tenerife", "ES", "can", 1], ["lanzarote", "Lanzarote", "ES", "can", 2], ["puerto-del-rosario", "Fuerteventura", "ES", "can", 2],
  // Greek islands (GR) — Kreta ist `irakleion` (Heraklion, 137.154, 35,33/25,14) und NICHT
  // `irakleio`: das ist Ηράκλειο Αττικής, ein Athener Nordvorort mit 49.642 Einwohnern, 325 km
  // daneben. Bis 09.10.2026 stand der Vorort hier als Tier-1-Ziel „Crete", und kein Waechter
  // konnte es sehen — der Resolve-Schutz fragt nur, OB ein Slug aufloest, und `irakleio` loest
  // auf. Was ein Slug BEDEUTET, prueft jetzt holiday-slug-identity.guard.test.ts an den
  // Koordinaten.
  ["irakleion", "Crete", "GR", "grk", 1], ["fira", "Santorini", "GR", "grk", 1], ["rodos", "Rhodes", "GR", "grk", 1], ["corfu", "Corfu", "GR", "grk", 2], ["mykonos", "Mykonos", "GR", "grk", 1], ["kos", "Kos", "GR", "grk", 2], ["zakynthos", "Zakynthos", "GR", "grk", 2], ["naxos", "Naxos", "GR", "grk", 3], ["paros", "Paros", "GR", "grk", 3], ["chania", "Chania", "GR", "grk", 3],
  // Turkish Riviera (TR)
  ["antalya", "Antalya", "TR", "tur", 1], ["alanya", "Alanya", "TR", "tur", 2], ["side", "Side", "TR", "tur", 2], ["bodrum", "Bodrum", "TR", "tur", 2], ["marmaris", "Marmaris", "TR", "tur", 2], ["kemer", "Kemer", "TR", "tur", 3], ["fethiye", "Fethiye", "TR", "tur", 2],
  // Italian islands (IT)
  ["palermo", "Sicily", "IT", "ita", 2], ["cagliari", "Sardinia", "IT", "ita", 2], ["capri", "Capri", "IT", "ita", 3], ["rimini", "Rimini", "IT", "ita", 3],
  // Adriatic (HR/ME)
  ["dubrovnik", "Dubrovnik", "HR", "adr", 2], ["split", "Split", "HR", "adr", 2], ["zadar", "Zadar", "HR", "adr", 3], ["rovinj", "Rovinj", "HR", "adr", 3], ["budva", "Budva", "ME", "adr", 3], ["kotor", "Kotor", "ME", "adr", 3],
  // Cyprus + Malta (CY/MT)
  ["paphos", "Cyprus", "CY", "cym", 1], ["larnaca", "Larnaca", "CY", "cym", 3], ["protaras", "Protaras", "CY", "cym", 3], ["valletta", "Malta", "MT", "cym", 2],
  // Atlantic islands (PT)
  ["funchal", "Madeira", "PT", "atl", 1], ["ponta-delgada", "Azores", "PT", "atl", 2],
  // Iberian coast (ES/PT)
  ["malaga", "Malaga", "ES", "ibr", 2], ["alicante", "Alicante", "ES", "ibr", 3], ["benidorm", "Benidorm", "ES", "ibr", 2], ["marbella", "Marbella", "ES", "ibr", 2], ["faro", "Algarve", "PT", "ibr", 1], ["albufeira", "Albufeira", "PT", "ibr", 2],
  // Red Sea + North Africa (EG/TN/MA)
  ["hurghada", "Hurghada", "EG", "rsa", 1], ["sharm-el-sheikh", "Sharm el-Sheikh", "EG", "rsa", 1], ["marsa-alam", "Marsa Alam", "EG", "rsa", 2], ["dahab", "Dahab", "EG", "rsa", 3], ["houmt-souk", "Djerba", "TN", "rsa", 1], ["hammamet", "Hammamet", "TN", "rsa", 2], ["sousse", "Sousse", "TN", "rsa", 3], ["monastir", "Monastir", "TN", "rsa", 3], ["nabeul", "Nabeul", "TN", "rsa", 3], ["agadir", "Agadir", "MA", "rsa", 2], ["marrakesh", "Marrakesh", "MA", "rsa", 2],
  // Gulf (AE/OM/QA)
  ["dubai", "Dubai", "AE", "glf", 1], ["abu-dhabi", "Abu Dhabi", "AE", "glf", 2], ["muscat", "Oman", "OM", "glf", 2], ["doha", "Doha", "QA", "glf", 3],
  // SE Asia (TH/ID)
  ["phuket", "Phuket", "TH", "sea", 1], ["krabi", "Krabi", "TH", "sea", 2], ["koh-samui", "Koh Samui", "TH", "sea", 2], ["denpasar", "Bali", "ID", "sea", 1], ["mataram", "Lombok", "ID", "sea", 3],
  // Indian Ocean (MV/MU/SC/TZ/LK)
  ["male", "Maldives", "MV", "ind", 1], ["port-louis", "Mauritius", "MU", "ind", 1], ["anse-royale", "Seychellen", "SC", "ind", 1], ["zanzibar", "Zanzibar", "TZ", "ind", 2], ["colombo", "Sri Lanka", "LK", "ind", 3],
  // Caribbean + Central America (MX/DO/CU/JM/AW/CW/BB/BS/PR/LC)
  ["cancun", "Cancún", "MX", "car", 1], ["playa-del-carmen", "Playa del Carmen", "MX", "car", 2], ["cozumel", "Cozumel", "MX", "car", 3], ["tulum", "Tulum", "MX", "car", 2], ["cabo-san-lucas", "Los Cabos", "MX", "car", 3], ["puerto-vallarta", "Puerto Vallarta", "MX", "car", 3], ["punta-cana", "Punta Cana", "DO", "car", 1], ["varadero", "Cuba", "CU", "car", 2], ["montego-bay", "Jamaica", "JM", "car", 2], ["oranjestad", "Aruba", "AW", "car", 2], ["willemstad", "Curaçao", "CW", "car", 2], ["bridgetown", "Barbados", "BB", "car", 2], ["nassau", "Bahamas", "BS", "car", 2], ["san-juan", "Puerto Rico", "PR", "car", 3], ["castries", "St. Lucia", "LC", "car", 3],
  // USA sun (US)
  ["miami", "Miami", "US", "usa", 2], ["honolulu", "Hawaii", "US", "usa", 1],
  // Pacific (PF/FJ)
  ["papeete", "Tahiti", "PF", "pac", 2], ["nadi", "Fiji", "FJ", "pac", 2],
  // Australia (AU)
  ["sydney", "Sydney", "AU", "aus", 2], ["gold-coast", "Gold Coast", "AU", "aus", 2], ["cairns", "Cairns", "AU", "aus", 2], ["whitsundays", "Whitsundays", "AU", "aus", 2], ["byron-bay", "Byron Bay", "AU", "aus", 3], ["perth", "Perth", "AU", "aus", 3], ["port-douglas", "Port Douglas", "AU", "aus", 3], ["airlie-beach", "Airlie Beach", "AU", "aus", 3],
  // North Sea (DE)
  ["westerland", "Sylt", "DE", "nse", 3], ["norderney", "Norderney", "DE", "nse", 3],
  // Adriatic — added 29.08.2026, every slug live-verified to resolve to itself
  ["hvar", "Hvar", "HR", "adr", 2], ["pula", "Pula", "HR", "adr", 2], ["porec", "Poreč", "HR", "adr", 2], ["makarska", "Makarska", "HR", "adr", 2],
  ["opatija", "Opatija", "HR", "adr", 3], ["trogir", "Trogir", "HR", "adr", 3], ["herceg-novi", "Herceg Novi", "ME", "adr", 3],
  ["sarande", "Saranda", "AL", "adr", 3], ["durres", "Durrës", "AL", "adr", 3], ["piran", "Piran", "SI", "adr", 3],
  // Atlantic islands — added 29.08.2026, every slug live-verified to resolve to itself
  ["espargos", "Sal", "CV", "atl", 2], ["sal-rei", "Boa Vista", "CV", "atl", 3], ["vila-baleira", "Porto Santo", "PT", "atl", 3],
  // Australia — added 29.08.2026, every slug live-verified to resolve to itself
  ["melbourne", "Melbourne", "AU", "aus", 2], ["brisbane", "Brisbane", "AU", "aus", 2], ["darwin", "Darwin", "AU", "aus", 3],
  ["noosa-heads", "Noosa", "AU", "aus", 3],
  // Balearics — added 29.08.2026, every slug live-verified to resolve to itself
  ["ciutadella", "Menorca", "ES", "bal", 2], ["alcudia", "Alcúdia", "ES", "bal", 2], ["magaluf", "Magaluf", "ES", "bal", 2],
  ["cala-dor", "Cala d'Or", "ES", "bal", 3],
  // Canaries — added 29.08.2026, every slug live-verified to resolve to itself
  ["las-palmas-de-gran-canaria", "Gran Canaria", "ES", "can", 1], ["maspalomas", "Maspalomas", "ES", "can", 2],
  ["costa-adeje", "Costa Adeje", "ES", "can", 2], ["corralejo", "Corralejo", "ES", "can", 2], ["morro-jable", "Morro Jable", "ES", "can", 3],
  ["puerto-del-carmen", "Puerto del Carmen", "ES", "can", 2], ["santa-cruz-de-la-palma", "La Palma", "ES", "can", 3],
  ["san-sebastian-de-la-gomera", "La Gomera", "ES", "can", 3],
  // Caribbean + Mexico — added 29.08.2026, every slug live-verified to resolve to itself
  ["mazatlan", "Mazatlán", "MX", "car", 3], ["puerto-plata", "Puerto Plata", "DO", "car", 2], ["providenciales", "Turks & Caicos", "TC", "car", 3],
  // Cyprus + Malta — added 29.08.2026, every slug live-verified to resolve to itself
  ["limassol", "Limassol", "CY", "cym", 2], ["ayia-napa", "Ayia Napa", "CY", "cym", 2], ["sliema", "Sliema", "MT", "cym", 3],
  ["mellieha", "Mellieha", "MT", "cym", 3],
  // Gulf — added 29.08.2026, every slug live-verified to resolve to itself
  ["sharjah", "Sharjah", "AE", "glf", 2], ["ras-al-khaimah", "Ras Al Khaimah", "AE", "glf", 2], ["ajman", "Ajman", "AE", "glf", 3],
  ["fujairah", "Fujairah", "AE", "glf", 3], ["salalah", "Salalah", "OM", "glf", 2], ["nizwa", "Nizwa", "OM", "glf", 3],
  ["lusail", "Lusail", "QA", "glf", 3],
  // Greek islands — added 29.08.2026, every slug live-verified to resolve to itself
  ["rethymno", "Rethymno", "GR", "grk", 2], ["skiathos", "Skiathos", "GR", "grk", 2], ["lefkada", "Lefkada", "GR", "grk", 2],
  ["samos", "Samos", "GR", "grk", 3], ["milos", "Milos", "GR", "grk", 3], ["thasos", "Thasos", "GR", "grk", 3],
  ["karpathos", "Karpathos", "GR", "grk", 3],
  // Iberian coast — added 29.08.2026, every slug live-verified to resolve to itself
  ["torremolinos", "Torremolinos", "ES", "ibr", 2], ["fuengirola", "Fuengirola", "ES", "ibr", 2], ["salou", "Salou", "ES", "ibr", 2],
  ["lloret-de-mar", "Lloret de Mar", "ES", "ibr", 2], ["torrevieja", "Torrevieja", "ES", "ibr", 2], ["sitges", "Sitges", "ES", "ibr", 3],
  ["almeria", "Almería", "ES", "ibr", 3], ["portimao", "Portimão", "PT", "ibr", 2], ["cascais", "Cascais", "PT", "ibr", 2],
  ["vilamoura", "Vilamoura", "PT", "ibr", 3], ["tavira", "Tavira", "PT", "ibr", 3],
  // Indian Ocean — added 29.08.2026, every slug live-verified to resolve to itself
  ["bentota", "Bentota", "LK", "ind", 3], ["negombo", "Negombo", "LK", "ind", 3], ["grand-baie", "Grand Baie", "MU", "ind", 3],
  ["flic-en-flac", "Flic en Flac", "MU", "ind", 3],
  // Italian coast + islands — added 29.08.2026, every slug live-verified to resolve to itself
  ["taormina", "Taormina", "IT", "ita", 2], ["alghero", "Alghero", "IT", "ita", 2], ["sorrento", "Sorrento", "IT", "ita", 2],
  ["ischia", "Ischia", "IT", "ita", 2], ["positano", "Positano", "IT", "ita", 3], ["cefalu", "Cefalù", "IT", "ita", 3],
  ["tropea", "Tropea", "IT", "ita", 3],
  // North Sea + Baltic — added 29.08.2026, every slug live-verified to resolve to itself
  ["ostseebad-binz", "Rügen", "DE", "nse", 2], ["usedom", "Usedom", "DE", "nse", 2], ["sankt-peter-ording", "St. Peter-Ording", "DE", "nse", 2],
  ["fehmarn", "Fehmarn", "DE", "nse", 2], ["warnemunde", "Warnemünde", "DE", "nse", 2], ["borkum", "Borkum", "DE", "nse", 3],
  ["cuxhaven", "Cuxhaven", "DE", "nse", 3], ["helgoland", "Helgoland", "DE", "nse", 3], ["timmendorfer-strand", "Timmendorfer Strand", "DE", "nse", 3],
  ["den-burg", "Texel", "NL", "nse", 2], ["zandvoort", "Zandvoort", "NL", "nse", 2], ["scheveningen", "Scheveningen", "NL", "nse", 3],
  ["skagen", "Skagen", "DK", "nse", 2], ["ronne", "Bornholm", "DK", "nse", 2], ["blavand", "Blåvand", "DK", "nse", 3],
  ["sopot", "Sopot", "PL", "nse", 2], ["gdansk", "Gdańsk", "PL", "nse", 2], ["kolobrzeg", "Kołobrzeg", "PL", "nse", 2],
  ["leba", "Łeba", "PL", "nse", 3], ["visby", "Gotland", "SE", "nse", 2], ["borgholm", "Öland", "SE", "nse", 3], ["ystad", "Ystad", "SE", "nse", 3],
  // Pacific — added 29.08.2026, every slug live-verified to resolve to itself
  ["vaitape", "Bora Bora", "PF", "pac", 2], ["auckland", "Auckland", "NZ", "pac", 2], ["noumea", "New Caledonia", "NC", "pac", 3],
  ["port-vila", "Vanuatu", "VU", "pac", 3], ["avarua", "Rarotonga", "CK", "pac", 3],
  // Red Sea + North Africa — added 29.08.2026, every slug live-verified to resolve to itself
  ["luxor", "Luxor", "EG", "rsa", 2], ["el-gouna", "El Gouna", "EG", "rsa", 2], ["safaga", "Safaga", "EG", "rsa", 3],
  ["mahdia", "Mahdia", "TN", "rsa", 3], ["essaouira", "Essaouira", "MA", "rsa", 2], ["tangier", "Tangier", "MA", "rsa", 3],
  ["chefchaouen", "Chefchaouen", "MA", "rsa", 3],
  // South-East Asia — added 29.08.2026, every slug live-verified to resolve to itself
  ["pattaya", "Pattaya", "TH", "sea", 1], ["hua-hin", "Hua Hin", "TH", "sea", 2], ["chiang-mai", "Chiang Mai", "TH", "sea", 2],
  ["da-nang", "Da Nang", "VN", "sea", 2], ["nha-trang", "Nha Trang", "VN", "sea", 2], ["phu-quoc", "Phu Quoc", "VN", "sea", 2],
  ["hoi-an", "Hoi An", "VN", "sea", 3], ["ubud", "Ubud", "ID", "sea", 2], ["george-town", "Penang", "MY", "sea", 3],
  ["cebu-city", "Cebu", "PH", "sea", 3], ["el-nido", "El Nido", "PH", "sea", 3],
  // Turkish Riviera — added 29.08.2026, every slug live-verified to resolve to itself
  ["kusadasi", "Kuşadası", "TR", "tur", 2], ["cesme", "Çeşme", "TR", "tur", 2], ["oludeniz", "Ölüdeniz", "TR", "tur", 2],
  ["belek", "Belek", "TR", "tur", 2], ["didim", "Didim", "TR", "tur", 3], ["kalkan", "Kalkan", "TR", "tur", 3], ["datca", "Datça", "TR", "tur", 3],
  // USA — added 29.08.2026, every slug live-verified to resolve to itself
  ["orlando", "Orlando", "US", "usa", 2], ["las-vegas", "Las Vegas", "US", "usa", 1], ["san-diego", "San Diego", "US", "usa", 3],
  ["key-west", "Key West", "US", "usa", 3], ["kahului", "Maui", "US", "usa", 2], ["myrtle-beach", "Myrtle Beach", "US", "usa", 3],
];
export const HOLIDAY_DESTS: HolidayDest[] = HOLIDAY_DEST_ROWS.map(([slug, label, cc, cluster, tier]) => ({ slug, label, cc, cluster, tier }));
const HOLIDAY_BY_SLUG = new Map<string, HolidayDest>(HOLIDAY_DESTS.map((d) => [d.slug, d]));
/**
 * JEDES kuratierte ZIEL-Slug: die Pools plus die Registry.
 *
 * Dieselbe Vereinigung, die `topBySlug` benutzt, um diese Slugs am Einwohner-Tor VORBEI in die
 * Paarbildung zu heben — und genau deshalb die Grundgesamtheit, an der die Identitaet eines Slugs
 * geprueft werden muss. Der vorhandene Schutz fragt nur, OB ein Slug aufloest; dass er auf den
 * GEMEINTEN Ort aufloest, fragt niemand. Am 09.10.2026 zeigten drei von ihnen woanders hin
 * (`irakleio` auf einen Athener Vorort statt auf Kreta, `las-palmas` auf ein Dorf in Panama,
 * `mahe` nach Kerala). Die Menge ist exportiert, weil ein Waechter nur pruefen kann, was er sieht:
 * siehe holiday-slug-identity.guard.test.ts.
 */
export const CURATED_DESTINATION_SLUGS: ReadonlySet<string> = new Set<string>([
  ...CURATED_POOLS.flat(),
  ...HOLIDAY_DESTS.map((d) => d.slug),
]);


/** Natural, LOCALIZED holiday label for a resolvable ISLAND/REGION slug ("Mallorca"/"Kreta"/"Крит"
 *  for palma) — used to relabel the compare page's title/heading for search intent. Returns undefined
 *  for city destinations (they localize via the normal place-i18n) and non-holiday places. */
export function holidayLabel(slug: string, lang?: string): string | undefined {
  if (!ISLAND_REGION_SLUGS.has(slug)) return undefined;
  const base = HOLIDAY_BY_SLUG.get(slug)?.label;
  return base ? localizeHolidayLabel(slug, base, lang) : undefined;
}

// Intent affinity: a destination pair is a real travel ALTERNATIVE only when the two clusters are
// compatible (all Mediterranean clusters pair with each other; Red Sea/Gulf cross into Med for winter
// sun; SE-Asia↔Indian Ocean for long-haul beach; Caribbean↔US; Pacific↔Australia). This structurally
// excludes nonsense pairs like "Sylt vs Tahiti" that have no comparison intent.
const MED_CLUSTERS = new Set(["bal", "can", "grk", "tur", "ita", "adr", "cym", "atl", "ibr"]);
const CLUSTER_EDGES: Record<string, string[]> = {
  rsa: ["med", "glf"], glf: ["rsa", "ind", "can", "atl"], sea: ["ind", "pac"], ind: ["sea", "glf"],
  car: ["usa"], usa: ["car", "pac"], pac: ["sea", "aus", "usa"], aus: ["pac", "sea"], nse: ["bal", "grk"],
};
function clustersCompatible(a: string, b: string): boolean {
  if (a === b) return true;
  if (MED_CLUSTERS.has(a) && MED_CLUSTERS.has(b)) return true;
  const edge = (x: string, y: string) => (CLUSTER_EDGES[x] ?? []).some((t) => t === y || (t === "med" && MED_CLUSTERS.has(y)));
  return edge(a, b) || edge(b, a);
}

export type HolidayComparePair = { pair: string; a: string; aLabel: string; aCc: string; b: string; bLabel: string; bCc: string };

// CURATED MARQUEE pairs — the explicit "real travel alternatives" a searcher actually weighs
// (Mallorca oder Kreta? Bali oder Phuket? Dubai oder Hurghada?). Seeded FIRST so they always appear,
// then the pool is filled algorithmically. Slugs are the verified registry slugs (labels attached
// from the registry). Grouped: Mediterranean, winter-sun, long-haul, Australia/Pacific.
const HOLIDAY_MARQUEE: Array<[string, string]> = [
  ["palma", "irakleion"], ["palma", "rodos"], ["palma", "antalya"], ["palma", "faro"], ["palma", "santa-cruz-de-tenerife"],
  ["ibiza", "mykonos"], ["mykonos", "fira"], ["irakleion", "rodos"], ["irakleion", "paphos"], ["paphos", "valletta"],
  ["antalya", "irakleion"], ["funchal", "santa-cruz-de-tenerife"],
  ["dubai", "hurghada"], ["dubai", "santa-cruz-de-tenerife"], ["dubai", "muscat"], ["hurghada", "sharm-el-sheikh"],
  ["hurghada", "marsa-alam"], ["hurghada", "santa-cruz-de-tenerife"], ["houmt-souk", "hurghada"],
  ["denpasar", "phuket"], ["denpasar", "koh-samui"], ["phuket", "krabi"], ["phuket", "koh-samui"], ["denpasar", "male"],
  ["male", "port-louis"], ["male", "anse-royale"], ["port-louis", "anse-royale"],
  ["cancun", "punta-cana"], ["cancun", "playa-del-carmen"], ["cancun", "tulum"], ["punta-cana", "montego-bay"], ["oranjestad", "willemstad"],
  ["sydney", "gold-coast"], ["cairns", "whitsundays"], ["byron-bay", "gold-coast"], ["papeete", "nadi"], ["honolulu", "papeete"], ["denpasar", "sydney"],
];

/** The capped (≤150) pool of top summer holiday destination-vs-destination comparisons — natural
 *  labels + flags. HYBRID: the curated MARQUEE alternatives are seeded first (guaranteed), then the
 *  remainder is filled by INTENT score (tier + cross-region appeal), diversified with per-destination
 *  and per-cluster-combo caps so no hotspot floods it. The full pool ships to the client, which
 *  re-shuffles a 20-item window per visit; the server pre-renders a seeded 20 for crawlable links. */
const MAX_PER_DEST = 8, MAX_PER_COMBO = 7, POOL_TARGET = 150;
let holidayPoolCache: HolidayComparePair[] | null = null;
export async function holidayComparePool(): Promise<HolidayComparePair[]> {
  if (holidayPoolCache) return holidayPoolCache;
  const out: HolidayComparePair[] = [];
  const seen = new Set<string>();
  const usedDest = new Map<string, number>();
  const usedCombo = new Map<string, number>();
  const key = (a: string, b: string) => [a, b].sort().join("|");
  const bump = (a: HolidayDest, b: HolidayDest) => {
    seen.add(key(a.slug, b.slug));
    const ck = [a.cluster, b.cluster].sort().join("-");
    usedCombo.set(ck, (usedCombo.get(ck) ?? 0) + 1);
    usedDest.set(a.slug, (usedDest.get(a.slug) ?? 0) + 1);
    usedDest.set(b.slug, (usedDest.get(b.slug) ?? 0) + 1);
    out.push({ pair: `${a.slug}-vs-${b.slug}`, a: a.slug, aLabel: a.label, aCc: a.cc, b: b.slug, bLabel: b.label, bCc: b.cc });
  };
  // 1) Curated marquee first (bypasses caps — these are the guaranteed alternatives).
  for (const [as, bs] of HOLIDAY_MARQUEE) {
    const a = HOLIDAY_BY_SLUG.get(as), b = HOLIDAY_BY_SLUG.get(bs);
    if (a && b && !seen.has(key(as, bs))) bump(a, b);
  }
  // 2) Algorithmic fill: score every intent-compatible pair, strongest first, respecting the caps.
  const scored: Array<{ a: HolidayDest; b: HolidayDest; w: number }> = [];
  for (let i = 0; i < HOLIDAY_DESTS.length; i++) {
    for (let j = i + 1; j < HOLIDAY_DESTS.length; j++) {
      const a = HOLIDAY_DESTS[i], b = HOLIDAY_DESTS[j];
      if (!clustersCompatible(a.cluster, b.cluster)) continue;
      const w = (4 - a.tier) + (4 - b.tier) + (a.cluster !== b.cluster ? 1 : 0);
      scored.push({ a, b, w });
    }
  }
  scored.sort((x, y) => y.w - x.w || (x.a.slug + x.b.slug).localeCompare(y.a.slug + y.b.slug));
  for (const s of scored) {
    if (out.length >= POOL_TARGET) break;
    if (seen.has(key(s.a.slug, s.b.slug))) continue;
    const ck = [s.a.cluster, s.b.cluster].sort().join("-");
    if ((usedDest.get(s.a.slug) ?? 0) >= MAX_PER_DEST || (usedDest.get(s.b.slug) ?? 0) >= MAX_PER_DEST || (usedCombo.get(ck) ?? 0) >= MAX_PER_COMBO) continue;
    bump(s.a, s.b);
  }
  holidayPoolCache = out;
  return out;
}

/** The DISPLAY pool of the "Urlaubsvergleiche" strip — operator decision 14.09.2026: only the
 *  curated HOLIDAY_MARQUEE alternatives, i.e. top resorts and top holiday islands, and none of the
 *  algorithmic fill up to 150 (that fill is what put "Brisbane vs Pattaya" and "Barbados vs Las
 *  Vegas" in the strip). holidayComparePool() stays as it is: the pair logic further down reads it,
 *  and narrowing it would change which comparisons exist, not just which ones a strip shows. */
let holidayTopCache: HolidayComparePair[] | null = null;
export function holidayTopPool(): HolidayComparePair[] {
  if (holidayTopCache) return holidayTopCache;
  const out: HolidayComparePair[] = [];
  const seen = new Set<string>();
  for (const [as, bs] of HOLIDAY_MARQUEE) {
    const a = HOLIDAY_BY_SLUG.get(as), b = HOLIDAY_BY_SLUG.get(bs);
    const k = [as, bs].sort().join("|");
    if (!a || !b || seen.has(k)) continue;
    seen.add(k);
    out.push({ pair: `${a.slug}-vs-${b.slug}`, a: a.slug, aLabel: a.label, aCc: a.cc, b: b.slug, bLabel: b.label, bCc: b.cc });
  }
  holidayTopCache = out;
  return out;
}

/** The strip's pairs with BOTH labels in `lang`, resolved here on the server — the strip is a
 *  client component, and the curated datasets behind a destination's name must not follow it.
 *
 *  The label table (holiday-labels) names islands and regions only; city destinations, its own
 *  comment says, "localize via the normal place-i18n". Nothing on the way called it, though: on
 *  /ar the strip printed "Dubai vs Hurghada" and "Cancún vs Punta Cana" in Latin beside
 *  "مايوركا vs كريت" (probe of 15.09.2026). Now the table answers first, and a label it does not
 *  carry takes the name its own page uses (lib/seo/destination-name). English keeps the
 *  registry's labels as written. */
export function localizeHolidayPairs(pairs: HolidayComparePair[], lang: string): HolidayComparePair[] {
  if (lang === "en") return pairs;
  const label = (slug: string, base: string, cc: string) => {
    const own = localizeHolidayLabel(slug, base, lang);
    return own !== base ? own : localizedDestinationName(base, cc, lang);
  };
  return pairs.map((p) => ({ ...p, aLabel: label(p.a, p.aLabel, p.aCc), bLabel: label(p.b, p.bLabel, p.bCc) }));
}

// Deterministic seeded PRNG (mulberry32) — server-side sample only; the client re-samples with
// Math.random per visit (no Date.now/Math.random on the server keeps SSR/ISR deterministic).
function mulberry32(seed: number): () => number {
  let t = (seed || 1) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** The current 30-minute ISR bucket, used as the rotation `seed` for the compare/holiday
 *  samplers so successive renders surface DIFFERENT pairs and Google keeps discovering more
 *  of the corpus.
 *
 *  Lives here rather than inline in the views on purpose: the clock is an INPUT to this data
 *  layer (which rotation window to serve), not render state. Calling `Date.now()` directly in
 *  a component body also trips react-hooks/purity — correctly so for client renders, where an
 *  incidental re-render would silently reshuffle the links. Reading it here keeps every caller
 *  on one well-defined bucket. */
export function isrRotationSeed(bucketMs = 30 * 60 * 1000): number {
  return Math.floor(Date.now() / bucketMs);
}

/** Seeded random 20-of-pool sample for the SSR baseline (crawlable, rotates via `seed`). */
export function sampleHolidayCompare(pool: HolidayComparePair[], limit: number, seed: number): HolidayComparePair[] {
  if (pool.length <= limit) return pool.slice();
  const rng = mulberry32(seed);
  const idx = pool.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, limit).map((i) => pool[i]);
}
