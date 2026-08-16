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
import { comparePairSlug } from "@/lib/slug";
import type { City } from "@/lib/world-cities";

// Established, already-known comparison URLs — kept as the canonical form for their pair.
export const SHOWCASE_PAIRS = [
  "london-vs-paris",
  "new-york-city-vs-los-angeles",
  "tokyo-vs-singapore",
  "dubai-vs-doha",
  "barcelona-vs-rome",
];

// Some showcase slugs are stored in NON-alphabetical order (e.g. "tokyo-vs-singapore", whose
// canonical alphabetical form is "singapore-vs-tokyo") because that URL may already rank. Their
// alphabetical twin is the SAME comparison and must consolidate onto the showcase URL — otherwise
// BOTH get indexed self-canonical (duplicate content). This maps the alphabetical twin slug →
// its showcase slug so the page canonicalizes the twin to the showcase form + noindexes it, and
// isIndexableComparePair rejects the twin (it is represented by the showcase entry, which the
// generator already emits in its place via the showcase skip-set).
export const SHOWCASE_CANONICAL: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const s of SHOWCASE_PAIRS) {
    const [a, b] = s.split("-vs-");
    if (!a || !b) continue;
    const bare = comparePairSlug(a, b);
    if (bare !== s) m[bare] = s; // non-alphabetical showcase → alphabetical twin maps to it
  }
  return m;
})();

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
  const curatedDest = new Set<string>([
    ...DE_HOLIDAY, ...UK_HOLIDAY, ...US_HOLIDAY, ...ISLANDS, ...ASIA_BEACH, ...FAMOUS,
    ...NOMAD_POOL, ...SUNBELT_POOL, ...HONEYMOON_POOL, ...CITYBREAK_POOL,
  ]);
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
  "rodos", "kos", "corfu", "chania", "irakleio", "zakynthos", "mykonos", "naxos", "paros",
  "dubrovnik", "split", "zadar", "rovinj", "rimini", "budva", "kotor", "varna",
  "paphos", "larnaca", "protaras", "westerland", "norderney",
  // Menorca (mahon), Fuerteventura (puerto-del-rosario), Gran Canaria (las-palmas),
  // Formentera, Santorini (fira), Bali (denpasar) + big-metro destinations Germans compare
  // against (Miami, Geneva). Unambiguous, 200-verified; the resolve-guard drops any miss.
  "mahon", "puerto-del-rosario", "las-palmas", "formentera", "fira", "denpasar", "miami", "geneva",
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
// fira, chania, irakleio, zakynthos) already live in DE_HOLIDAY as destinations, so they're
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
const CURATED_CROSS: Array<[string[], string[]]> = [
  [DE_CITIES, DE_HOLIDAY],
  [CH_CITIES, DE_HOLIDAY],
  [NL_CITIES, DE_HOLIDAY],
  [FR_CITIES, DE_HOLIDAY],
  [IT_CITIES, DE_HOLIDAY],
  [ES_CITIES, DE_HOLIDAY],
  [DK_CITIES, DE_HOLIDAY],
  [PT_CITIES, DE_HOLIDAY],
  [GR_CITIES, DE_HOLIDAY],
  [CA_CITIES, DE_HOLIDAY],
  [AT_CITIES, DE_HOLIDAY],
  [RU_CITIES, DE_HOLIDAY],
  [PL_CITIES, DE_HOLIDAY],
  [LI_CITIES, DE_HOLIDAY],
  [LU_CITIES, DE_HOLIDAY],
  [IE_CITIES, DE_HOLIDAY],
  [SE_CITIES, DE_HOLIDAY],
  [AU_CITIES, DE_HOLIDAY],
  [NZ_CITIES, DE_HOLIDAY],
  [UK_CITIES, UK_HOLIDAY],
  [UK_CITIES, DE_HOLIDAY],
  [US_CITIES, US_HOLIDAY],
  [US_CITIES, DE_HOLIDAY], // US cities also vs the Mediterranean/island destinations
];
// Southeast/East-Asia beach cities the lists above miss — unambiguous bare slugs, verified
// to resolve (koh-lanta/langkawi/boracay/koh-phangan were dropped: no unambiguous bare-slug
// bearer). Folded into the holiday pool so they pair with every holiday spot ("Krabi vs
// Phuket", "Da Nang vs Bali", "Sanya vs Mykonos"). The resolveCityLoose guard drops any that
// ever stop resolving to their intended city, so this can never emit a 404 URL.
const ASIA_BEACH = ["krabi", "koh-samui", "hoi-an", "da-nang", "nha-trang", "sanya"];
// The full holiday-destination pool (all resorts + islands, deduped) — paired with
// EACH OTHER so destination-vs-destination decisions get indexed pages: "Mallorca vs
// Kreta" (palma-vs-irakleio), "Antalya vs Hurghada", "Ibiza vs Mykonos", … These are
// the highest-intent "which holiday spot?" comparisons, not just home-city × spot.
const HOLIDAY_POOL = Array.from(new Set([...DE_HOLIDAY, ...UK_HOLIDAY, ...US_HOLIDAY, ...ISLANDS, ...ASIA_BEACH]));
// Intent-driven audience pools — each paired WITHIN itself so the high-demand "which of these
// two?" decisions get indexed pages. All slugs live-verified (HTTP 200); the small ones are
// folded into the topBySlug allowlist so the guard keeps them (else they'd fall below the
// pop-scan cutoff). Kept as distinct pools (not one mega-pool) so we DON'T emit zero-intent
// cross-pairs like "Phoenix vs Tbilisi".
// #1 Relocation / digital-nomad hubs — "where to live/winter, climate compared".
const NOMAD_POOL = ["lisbon", "barcelona", "valencia", "malaga", "funchal", "las-palmas",
  "chiang-mai", "bangkok", "da-nang", "ho-chi-minh-city", "denpasar", "kuala-lumpur",
  "mexico-city", "medellin", "buenos-aires", "cape-town", "tbilisi", "istanbul", "budapest",
  "prague", "tallinn", "dubai", "tirana", "split", "canggu"];
// #2 US Sun-Belt / "moving to…" — huge US domestic "which city has better weather" demand.
const SUNBELT_POOL = ["phoenix", "scottsdale", "las-vegas", "san-diego", "los-angeles", "miami",
  "tampa", "orlando", "sarasota", "fort-lauderdale", "austin", "san-antonio", "houston", "dallas",
  "charlotte", "raleigh", "nashville", "atlanta", "jacksonville", "denver"];
// #3 Long-haul honeymoon / beach paradises — highest-intent "which dream island?" (Seychelles =
// mahe; Bora Bora omitted — no unambiguous bare slug).
const HONEYMOON_POOL = ["male", "denpasar", "port-louis", "mahe", "phuket", "zanzibar", "nadi",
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
  const add = (a: string, b: string): void => {
    if (!a || !b || a === b) return;
    const k = key(a, b);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(comparePairSlug(a, b));
  };
  for (const [left, right] of CURATED_CROSS) {
    const L = V(left);
    const R = V(right);
    for (const a of L) for (const b of R) add(a, b);
  }
  for (const pool of CURATED_POOLS) {
    const P = V(pool);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) add(P[i], P[j]);
  }
  for (const [left, right] of CURATED_POOL_CROSS) {
    const L = V(left);
    const R = V(right);
    for (const a of L) for (const b of R) add(a, b);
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
let sitemapCache: string[] | null = null;
let indexablePairSet: Set<string> | null = null;
export async function sitemapComparePairs(): Promise<string[]> {
  if (sitemapCache) return sitemapCache;
  const curated = await curatedComparePairs();
  const curatedSet = new Set(curated);
  const genericBudget = Math.max(0, COMPARE_PAIR_INDEX_BUDGET - curated.length);
  sitemapCache = (await comparePairSlugs())
    .filter((slug) => !curatedSet.has(slug))
    .slice(0, genericBudget);
  return sitemapCache;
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
    indexablePairSet = new Set([...(await sitemapComparePairs()), ...(await curatedComparePairs())]);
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

// ── "Urlaubsvergleiche" pool with country flags (hybrid SSR-rotating + client-reshuffle strip) ──
// ISO-2 code per holiday-destination slug, so each place in the strip carries its flag. Covers the
// full holiday universe (DE/UK/US_HOLIDAY ∪ ISLANDS ∪ ASIA_BEACH). A missing entry → empty flag.
const HOLIDAY_CC: Record<string, string> = {
  palma: "ES", ibiza: "ES", antalya: "TR", alanya: "TR", side: "TR", bodrum: "TR", marmaris: "TR",
  kemer: "TR", fethiye: "TR", hurghada: "EG", "sharm-el-sheikh": "EG", "marsa-alam": "EG", dahab: "EG",
  agadir: "MA", marrakesh: "MA", hammamet: "TN", sousse: "TN", monastir: "TN", nabeul: "TN", "houmt-souk": "TN",
  "santa-cruz-de-tenerife": "ES", arrecife: "ES", malaga: "ES", alicante: "ES", benidorm: "ES", marbella: "ES",
  faro: "PT", albufeira: "PT", funchal: "PT", rodos: "GR", kos: "GR", corfu: "GR", chania: "GR", irakleio: "GR",
  zakynthos: "GR", mykonos: "GR", naxos: "GR", paros: "GR", dubrovnik: "HR", split: "HR", zadar: "HR", rovinj: "HR",
  rimini: "IT", budva: "ME", kotor: "ME", varna: "BG", paphos: "CY", larnaca: "CY", protaras: "CY",
  westerland: "DE", norderney: "DE", mahon: "ES", "puerto-del-rosario": "ES", "las-palmas": "ES", formentera: "ES",
  fira: "GR", denpasar: "ID", miami: "US", geneva: "CH", cancun: "MX", "playa-del-carmen": "MX",
  "cabo-san-lucas": "MX", "puerto-vallarta": "MX", cozumel: "MX", tulum: "MX", honolulu: "US", "punta-cana": "DO",
  "san-juan": "PR", nassau: "BS", "montego-bay": "JM", oranjestad: "AW", bridgetown: "BB", castries: "LC",
  "charlotte-amalie": "VI", "road-town": "VG", male: "MV", maafushi: "MV", kuta: "ID", phuket: "TH",
  "george-town": "MY", capri: "IT", palermo: "IT", cagliari: "IT", "ponta-delgada": "PT", nadi: "FJ",
  papeete: "PF", "port-louis": "MU", zanzibar: "TZ", colombo: "LK", krabi: "TH", "koh-samui": "TH",
  "hoi-an": "VN", "da-nang": "VN", "nha-trang": "VN", sanya: "CN",
};

export type HolidayComparePair = { pair: string; a: string; aCc: string; b: string; bCc: string };

/** The capped (≤150) pool of top summer holiday destination-vs-destination comparisons WITH flags.
 *  The full pool is shipped to the client, which re-shuffles a 20-item window on every page visit;
 *  the server pre-renders a seeded 20 (sampleHolidayCompare) for crawlable links. */
let holidayPoolCache: HolidayComparePair[] | null = null;
export async function holidayComparePool(): Promise<HolidayComparePair[]> {
  if (holidayPoolCache) return holidayPoolCache;
  const all: HolidayComparePair[] = [];
  for (const pair of await holidayComparePairs()) {
    const i = pair.indexOf("-vs-");
    if (i < 0) continue;
    const a = pair.slice(0, i), b = pair.slice(i + 4);
    all.push({ pair, a, aCc: HOLIDAY_CC[a] ?? "", b, bCc: HOLIDAY_CC[b] ?? "" });
  }
  // Cap to a stable, DIVERSE top-150 — a deterministic (fixed-seed) sample across the whole
  // corpus, not the first 150 in curated order (which cluster around one side). The per-visit
  // 20-item draws (SSR seeded + client Math.random) then spread evenly over the full spectrum.
  holidayPoolCache = all.length > 150 ? sampleHolidayCompare(all, 150, 0x5eed) : all;
  return holidayPoolCache;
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
