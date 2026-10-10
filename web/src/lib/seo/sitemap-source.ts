import "server-only";
// Shared source of truth for the split sitemap. Both the metadata route
// (app/sitemap.ts, which emits /sitemap/<id>.xml) and the sitemap INDEX route
// (app/sitemap.xml/route.ts, which Google fetches first — referenced from
// robots.txt) import from here so the chunk count can never drift between them.
import {
  allCountrySlugs,
  topWorldCities,
  topCityPaths,
  cityPathsAbovePop,
  cityCounts,
  regionHubPaths,
  shadowedCityPaths,
} from "@/lib/db/seo";
import { cityPath, citySlug, REGION_HUB_MIN_CITIES, PRIMARY_CITY_MIN_POP } from "@/lib/seo/place-format";
import { SECONDARY_CITY_MIN_POP, MICRO_NICHE_MIN_POP, LOCALIZED_SECONDARY_MIN_POP, SHADOWED_TWIN_MIN_POP, citySecondaryIndexable } from "@/lib/seo/robots";
import { isPollenCoverage } from "@/lib/pollen-region";
import { surfCoveragePaths } from "@/lib/seo/surf-coverage";
import { allAirports, airportPath, isIndexableAirport, indexableAirportCountryCodes } from "@/lib/seo/airports";
import { countrySlugFromCode } from "@/lib/slug";
import { skiSlugs, beachSlugs, vacationSlugs } from "@/lib/seo/curated";
import { surfSpotSlugs } from "@/lib/seo/surf-spots";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";
import { sitemapComparePairs, sitemapCuratedComparePairs } from "@/lib/seo/compare-pairs";
import { liveEventSlugs } from "@/lib/seo/events";
import { eventContinentParams, eventCountryParams } from "@/lib/seo/event-region";
import { FORECAST_VARIANTS, VARIANT_MIN_POP } from "@/lib/seo/forecast-variant";
import { pathHreflang, localizedHreflang, SEO_LANGS } from "@/lib/seo/i18n-seo";
import { SITE_URL } from "@/lib/site";
import { sitemapReady } from "@/lib/seo/sitemap-gate";
import { isViewTranslated } from "@/lib/seo/view-seo";
import { hasClimateLocale } from "@/lib/seo/climate-change-i18n";
import { hasClimateCityLocale } from "@/lib/seo/climate-city-i18n";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { hasSevereLocale } from "@/lib/seo/severe-locales";
import { hasHistoryLocale } from "@/lib/seo/history-locales";
import { hasLongRangeLocale } from "@/lib/seo/longrange-locales";
import { hasAirportLocale } from "@/lib/seo/airport-locales";
import { hasFaqCityLocale } from "@/lib/seo/faq-city-locales";
import { hasCompareLocale } from "@/components/seo/CompareDetailView";
import { indexableNewsSlugsStrict } from "./news-ranking";
import { hasAirportHubLocale } from "./airport-hub-locales";
import { hasOutdoorHubLocale } from "./outdoor-hub-locales";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import { BUNDESLAND_SITEMAP_SLUGS, bundeslandLocalePredicate, isBundeslandNewsSlug } from "@/lib/seo/bundesland-news";
import { hasOutdoorLocale } from "@/lib/seo/outdoor-i18n";
import { hasBeachLocale } from "@/lib/seo/beach-i18n";
import { hasSkiLocale } from "@/lib/seo/ski-i18n";
import { hasBestTimeLocale } from "@/lib/seo/best-time-i18n";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { airHistoryLanguages } from "@/lib/seo/air-history-i18n";
import { floodLanguages, summitLanguages } from "@/lib/seo/i18n-seo-pages";
import { mountainSlugs } from "@/lib/seo/mountains";
import { continentParams, countryParams } from "@/lib/seo/mountains-region";
import { beachContinentParams, beachCountryParams } from "@/lib/seo/beach-region";
import { skiContinentParams, skiCountryParams } from "@/lib/seo/ski-region";
import { surfContinentParams, surfCountryParams } from "@/lib/seo/surf-region";
import { bestTimeContinentParams, bestTimeCountryParams } from "@/lib/seo/besttime-region";
import { riverPaths } from "@/lib/seo/flood-rivers";
import { countryCcFromSlug } from "@/lib/seo/country-slug";
import { langMatchesCountry } from "@/lib/seo/lang-country";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { isRetiredPath } from "@/lib/seo/retired-views";
import { SUPPRESSED_CATEGORIES, COMPARE_PICKS_SITEMAP_CAP, isNoindexPath } from "@/lib/seo/search-surface";
import {
  REPORTED_CATEGORY,
  REPORTED_CLIMATE,
  REPORTED_VARIANTS,
  reportedWithoutHome,
} from "@/lib/seo/sitemap-reported";

// Google caps a sitemap at 50 000 URLs AND 50 MB (uncompressed) per file. For the
// hreflang-heavy categories the BYTE ceiling binds first, and it binds far more widely than
// just `cities`: every URL that carries the full ~34-language <xhtml:link> cluster costs
// ~4 KB, so a full chunk's size is CHUNK × ~4 KB regardless of category. A live measurement
// (Aug 2026) found the whole global-coverage vertical family (air-quality, mountain-weather,
// forecast-confidence, uv-index, solar, …) AND compare / climate-change / airports / travel /
// variants / cities-0 all sitting at ~29–32 MB per file (57–63% of the ceiling) at CHUNK=8000
// — one added language would have tipped the heaviest over 50 MB and de-indexed a whole chunk
// of 8000 URLs at once. A chunk holds at most CHUNK such URLs, so CHUNK is the hard cap on
// per-file bytes: at 4000 the same heavy files are ~16 MB / 32%, durable headroom for added
// languages/fields. This is a GLOBAL split (not a per-category heavy-list) on purpose: the
// heavy set is more than half the multi-chunk categories and includes non-vertical ones a
// hand-maintained list would miss. Halving CHUNK only doubles the flat index (~180 → ~360
// files) — still 0.7% of the 50k-<sitemap> cap. Lower it further if the cluster grows; the
// warnIfNearLimit guard (sitemap-render) logs at 45 MB long before rejection.
export const CHUNK = 4000;

// How deep into the population ordering a city still counts as a TOP city. It gates the hreflang
// cluster below (a bounded cap: ~34 alternates × 4 KB is what makes a chunk heavy), and since
// 2026-08-29 it also decides — via CITY_DAILY_CHUNKS in lib/seo/lastmod — which `cities` chunks keep
// the daily <lastmod>. One number for one concept: a site that localises its top 10 000 cities and
// promises daily freshness for a different 10 000 is making two claims about two different sets and
// can defend neither. lastmod.guard.test.ts pins the two together.
export const TOP_CITY_LOCALIZED = 10_000;
/** Forecast variants in the sitemap only from this population on — see the variants block. */
export const VARIANT_SITEMAP_MIN_POP = 500_000;

/** The population a shadowed twin needs before its page can be indexable — the higher of the twin and primary floors. */
export function shadowedTwinSitemapMinPop(): number {
  return Math.max(SHADOWED_TWIN_MIN_POP, PRIMARY_CITY_MIN_POP);
}

const STATIC_ALL: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/weather-map", priority: 0.8 },
  { path: "/weather-map-forecast", priority: 0.8 },
  { path: "/travel-weather", priority: 0.7 },
  { path: "/professional-weather", priority: 0.7 },
  { path: "/weather-copilot", priority: 0.7 },
  { path: "/climate", priority: 0.6 },
  { path: "/climate-risk", priority: 0.6 },
  { path: "/weather-history", priority: 0.6 },
  { path: "/hourly-weather", priority: 0.6 },
  { path: "/aviation-weather", priority: 0.6 },
  { path: "/severe-weather", priority: 0.6 },
  { path: "/long-range-forecast", priority: 0.6 },
  { path: "/air-quality", priority: 0.7 },
  { path: "/pollen", priority: 0.7 },
  // Secondary-vertical HUB roots. Each renders a full indexable landing page (Hero/Intro/FAQ/JSON-LD)
  // with a self-canonical + hreflang cluster, but only their per-CITY detail pages were ever in the
  // sitemap — the hub itself was orphaned (discoverable only via internal links). This is the same
  // retrofit that /air-quality and /pollen already got above; extend it to the rest of the family.
  // Their per-URL hreflang is emitted by SECONDARY_HUB_VIEW / the weather-records rule in
  // sitemapHreflang, mirroring each page's own isViewTranslated gate exactly.
  { path: "/mountain-weather", priority: 0.6 },
  { path: "/rain-nowcast", priority: 0.6 },
  { path: "/solar-weather", priority: 0.6 },
  { path: "/heat-stress", priority: 0.6 },
  { path: "/farming-weather", priority: 0.6 },
  { path: "/surf-weather", priority: 0.6 },
  { path: "/wind-energy", priority: 0.6 },
  { path: "/fire-weather", priority: 0.6 },
  { path: "/uv-index", priority: 0.6 },
  { path: "/forecast-confidence", priority: 0.6 },
  { path: "/soaring-weather", priority: 0.6 },
  { path: "/weather-records", priority: 0.6 },
  { path: "/about", priority: 0.5 },
  { path: "/weather-countries", priority: 0.6 },
  { path: "/weather-cities", priority: 0.7 },
  { path: "/beach-weather", priority: 0.7 },
  { path: "/ski-weather", priority: 0.7 },
  { path: "/surf-spots", priority: 0.7 },
  { path: "/best-time-to-visit", priority: 0.7 },
  { path: "/flood-risk", priority: 0.6 },
  { path: "/river-weather", priority: 0.6 },
  { path: "/weather-compare", priority: 0.7 },
  // The news hub. It did not exist until 25.08.2026 — /weather-news answered 404 while ~384 topic
  // pages sat underneath it with no index above them and no inbound link from outside their own
  // cluster. Priority matches the other primary hubs. The topic pages themselves went 0.6 → 0.8 on
  // 2026-08-28 (see the news entry in the category table below), so the hub now sits BELOW its own
  // leaves — deliberately: the hub is a directory, the topics are the pages that answer a query.
  { path: "/weather-news", priority: 0.7 },
  // The airport directory. Like /weather-news it did not exist until the hub was built — ~8,600
  // detail pages were advertised with no index above them.
  { path: "/airport-weather", priority: 0.7 },
  // The outdoor family index — five worldwide activity rankings under one roof. Its per-city
  // pages were already linked; the hub above them was the 404.
  { path: "/outdoor-weather", priority: 0.6 },
  // The widget builder (17.09.2026). English only, so no hreflang cluster: hreflangCluster has no rule
  // for it and returns null, matching the page's own canonical-only <head>.
  { path: "/weather-widget", priority: 0.4 },
  { path: "/privacy", priority: 0.3 },
  { path: "/imprint", priority: 0.3 },
  { path: "/contact", priority: 0.3 },
];

/** STATIC minus the hubs of retired views (lib/seo/retired-views.ts). */
export const STATIC = STATIC_ALL.filter((s) => !isRetiredPath(s.path));

/**
 * A NAMED sitemap category. The sitemap is now segmented by category so Google
 * Search Console reports index coverage PER category (which page-type ranks, which
 * doesn't) instead of one opaque flat chunk stream. Each `build()` reuses the exact
 * same URL sources as before — only the GROUPING is new, so no URL changes.
 * `priority` maps the product's category priority (⭐) to the sitemaps.org 0–1 scale.
 */
export interface SitemapCategory {
  key: string;
  priority: number;
  build: () => string[];
}

/**
 * ── Lokalisierte Zwillinge als EIGENE <loc> — die Ausnahme von der Regel darunter ─────────────
 *
 * Die Regel dieser Datei steht bei `cachedLocalizable`: ein lokalisierter Zwilling ist ein
 * <xhtml:link>-Alternate auf EINEM Eintrag, keine zweite URL. Das ist der Grund, warum die
 * Sitemap 53.547 statt 1,8 Millionen Eintraege hat, und die Regel bleibt richtig.
 *
 * WAS SIE NICHT LEISTET: Bing zaehlt einen Alternate nicht als eingereicht. Im Bericht vom
 * 27.09.2026 waren von den 50 einsehbaren „Important pages missing in sitemaps" 22 genau das —
 * Seiten, die als <xhtml:link> in der Datei stehen und die Bing trotzdem vermisst. Sie sind
 * nicht erfunden: alle live geprueft, 200, self-canonical, `index`.
 *
 * Das ist keine Kleinigkeit, weil Bing hier die 27-fache Traffic-Quelle ist (2.300 Klicks gegen
 * Googles 84) und seine Nachfrage genau an diesen Zwillingen haengt: 長期天気予報 (1.300
 * Impressionen, CTR 3,7 %), 武汉天气 (1.200), 首尔天气 (757), 서울날씨 (590), dự báo thời tiết
 * (1.800). Und nebenbei ist die reziproke Form das, was die hreflang-Vorgabe eigentlich verlangt:
 * jede Sprachversion als eigene <url> mit vollstaendigem Cluster.
 *
 * ── Warum VIER Sprachen und nicht alle 34 ────────────────────────────────────────────────────
 *
 * Alle 34 waeren 1,8 Mio. URLs. Googlebot holt seit dem 01.09. rund 1.300 Seiten am Tag — das
 * waere ein Durchlauf in vier Jahren, und die Ausduennung vom 19.09. (266.540 → 53.705, siehe
 * search-surface.ts) waere damit nicht nur rueckgaengig gemacht, sondern ins Gegenteil verkehrt.
 *
 * ja, zh, ko, vi sind die vier Sprachen mit BELEGTER Nachfrage bei Bing, und sie decken 20 der
 * 22 gemeldeten Faelle ab. Die restlichen zwei (es, uk) bleiben Alternate — das ist die bewusst
 * in Kauf genommene Luecke, und sie ist der Preis dafuer, dass die Sitemap nicht explodiert.
 * Wer eine Sprache ergaenzt, ergaenzt ~31.500 URLs; das gehoert gemessen, nicht geraten.
 */
export const LOCALIZED_LOC_LANGS = ["ja", "zh", "ko", "vi"] as const;

/**
 * Die Basis-Kategorien, deren Zwillinge eine eigene <loc> bekommen — nach den Kategorien der
 * gemeldeten Faelle gewaehlt: weather (9 von 22), country (6), climate (3), mountains (2),
 * event-weather (1), best-time-to-visit (1, steckt in `travel`).
 *
 * Die uebrigen Kategorien bleiben draussen. Nicht aus Prinzip, sondern weil jede weitere den
 * Bestand um ihre Groesse mal vier vergroessert und keine von ihnen in Bings Meldung vorkommt.
 */
export const LOCALIZED_LOC_BASE: ReadonlySet<string> = new Set([
  "countries",
  "climate",
  "mountains",
  "events",
  "travel",
  "variants",
]);

/**
 * Wie weit die Stadtseiten mitgehen.
 *
 * `cities` ist DB-gestroemt und steht nicht in buildCategories, kommt hier also ueber
 * topCityPaths herein. 4.000 statt der 10.000 aus TOP_CITY_LOCALIZED: das ist der oberste
 * Staedte-Chunk (cities-0), also die Staedte, um die bei Bing ueberhaupt gesucht wird, und es
 * haelt den Zuwachs bei 16.000 statt 40.000 URLs.
 */
export const LOCALIZED_LOC_TOP_CITIES = 4_000;

const ACTIVITIES = ["hiking", "running", "cycling", "camping", "grilling"];
const MAP_LAYERS = ["rain", "wind", "clouds", "temperature", "lightning"];
// The live national news topics (keep in sync with NEWS_TOPICS in components/seo/WeatherNewsView.tsx)
// PLUS the per-Bundesland storm/heat rankings expected to clear the ≥5-city index gate (Berlin's
// city-state topics are intentionally omitted — see bundesland-news.ts).
export const NEWS_TOPICS = ["heatwave-europe", "cold-snap-europe", "storm-germany", "air-quality-europe", "sahara-dust-europe", "pollen-germany", "heavy-rain-europe", "snow-alps", "uv-index-europe", "tropical-nights-europe", "feels-like-europe", "mugginess-europe", ...BUNDESLAND_SITEMAP_SLUGS];

// Built once (the source arrays are large) and memoized — but for a BOUNDED time, not for the
// life of the process. The unbounded version was fine while every category was a pure function of
// the place store; it stopped being fine when the news category started asking whether each topic
// has produced a usable ranking, because that answer changes as the warmer walks the pages. A
// process that computed the categories on a cold cache would otherwise serve an empty news
// category until it restarted. Fifteen minutes: long enough that a crawl of all ~90 chunks shares
// one computation, short enough that a warmed topic is advertised within the same hour.
const CATEGORY_MEMO_MS = 15 * 60 * 1000;

// ... mit EINER Ausnahme: ein leeres News-Ergebnis darf keine fuenfzehn Minuten gelten.
//
// Genau dieser Fall trat am 28.08.2026 nach dem Deploy ein. Die frisch gestarteten Replicas
// berechneten die Kategorien, bevor der Warmer die ersten `lg:news-rank:*`-Zeiger geschrieben
// hatte — also mit null indexierbaren Themen — und hielten dieses Ergebnis fest. news-0.xml
// antwortete deshalb eine Viertelstunde lang mit 503 (dem Guard, der eine leere Sitemap gar
// nicht erst ausliefert), obwohl die Zeiger nach zwei Minuten da waren. Erst nach Ablauf des
// Memos erschienen alle 401 Themen.
//
// Kein Memo waere die falsche Antwort: ein Crawl geht ueber ~90 Chunks, und die News-Pruefung
// kostet einen Cache-Lookup je Thema. Deshalb ein KURZES Fenster — lang genug, dass eine
// Chunk-Serie nicht 401 Lookups pro Anfrage wiederholt, kurz genug, dass das Fehlerfenster nach
// einem Neustart Sekunden dauert statt einer Viertelstunde.
const EMPTY_NEWS_MEMO_MS = 30 * 1000;
let cachedCategories: Promise<SitemapCategory[]> | null = null;
let cachedCategoriesAt = 0;
// Ab wann `cachedCategories` als abgelaufen gilt — normalerweise CATEGORY_MEMO_MS, beim leeren
// News-Ergebnis das kurze Fenster.
let cachedCategoriesTtl = CATEGORY_MEMO_MS;

/** TEST ONLY: drop the category memo so a case can observe a changed input. */
export function __resetCategoryMemo(): void {
  cachedCategories = null;
  cachedCategoriesAt = 0;
  cachedCategoriesTtl = CATEGORY_MEMO_MS;
  // Die abgeleiteten localized-* Kategorien haengen an dieser Uhr — sonst ueberlebt ein Test
  // seine eigene Voraussetzung.
  cachedLocalized = null;
  cachedLocalizedFor = -1;
  // Und die Einzelmeldungen, aus demselben Grund: sie sind die Differenz gegen genau diese
  // beiden Ergebnisse.
  cachedReported = null;
}
// The subset of EN paths that have /<lang>/ variants — these entries carry hreflang
// <xhtml:link> alternates instead of being emitted as N separate localized URLs.
let cachedLocalizable: Set<string> | null = null;
// Cities whose LOCALIZED twins are indexable (pop >= LOCALIZED_SECONDARY_MIN_POP, not shadowed
// — cityDataRobotsLang). Below this floor the /<lang>/ twin of a secondary vertical answers
// `noindex, follow`, so its <xhtml:link> must not be advertised: see cityHreflang, which applies
// the identical gate on the page itself. Two shapes because the two URL families differ —
// `/weather/<country>/<city>` for the topCities-derived verticals, bare slugs for the editorial
// single-segment ones (/climate/<slug>, /climate-risk/<slug>, /best-time-to-visit/<slug>).
let cachedLocalizedTwinPaths: Set<string> | null = null;
let cachedLocalizedTwinSlugs: Set<string> | null = null;
// Die ZWEITE Haelfte desselben Tores, seit cityDataRobotsLang die Sprache vor Ort kennt
// (02.10.2026, lang-country.ts): passt die Sprache zum Land des Ortes, gilt nicht die
// 500k-Schranke, sondern die englische 50k-Schranke — der Zwilling ist dann indexierbar und sein
// <xhtml:link> gehoert beworben.
//
// Beide Mengen halten genau das fest, was man dafuer wissen muss und aus dem PFAD allein nicht
// ableiten kann: welche Orte die 50k-Schranke STRIKT bestehen. Es waere verlockend, sich die
// Mengen zu sparen und aus der blossen Anwesenheit im Sitemap auf „also ueber 50k" zu schliessen
// — aber nicht jede Vertikalenliste stammt aus `topCitiesStrict`, und eine Verwaltungssitz-Liste
// enthaelt Orte unter 50k, die `cityDataRobots` (ohne Sitz-Ausnahme) noindexiert. Genau so
// entstuende wieder das Ueberbewerben, gegen das cityHreflang geschrieben wurde.
let cachedSecondaryTwinPaths: Set<string> | null = null;
let cachedEditorialSlugCc: Map<string, string> | null = null;

// Memoize the PROMISE (the source arrays now stream from the Java-primary lib/db/seo), so the
// whole build/revalidation shares one computation.
function buildCategories(): Promise<SitemapCategory[]> {
  const now = Date.now();
  if (cachedCategories && now - cachedCategoriesAt < cachedCategoriesTtl) return cachedCategories;
  cachedCategoriesAt = now;
  cachedCategoriesTtl = CATEGORY_MEMO_MS;
  const pending = computeCategories();
  cachedCategories = pending;
  pending.then(
    (cats) => {
      // Eingebrochenes News-Ergebnis: nur kurz halten (siehe EMPTY_NEWS_MEMO_MS und newsIsCold).
      if (cachedCategories === pending && newsIsCold(cats)) cachedCategoriesTtl = EMPTY_NEWS_MEMO_MS;
    },
    // Ein abgelehntes Promise NICHT behalten: sonst antwortet jede Sitemap-Anfrage eine
    // Viertelstunde lang mit demselben Fehler, auch wenn die Ursache nach Sekunden weg ist.
    () => {
      if (cachedCategories === pending) {
        cachedCategories = null;
        cachedCategoriesAt = 0;
      }
    },
  );
  return pending;
}

/**
 * Ist die News-Kategorie EINGEBROCHEN — nicht bloss leer?
 *
 * Die Vorgaengerfassung hiess `newsIsEmpty` und pruefte `length === 0`. Sie entstand nach dem
 * Vorfall vom 28.08.2026, bei dem eine kalte Replica exakt NULL Themen berechnete, und fuer
 * diesen Fall war sie richtig.
 *
 * AM 10.10.2026 FUEHRTE news-0.xml DREI VON 411 THEMEN — und drei ist nicht null, also hielt das
 * volle Viertelstunden-Memo, und der Zustand ueberlebte mindestens viereinhalb Stunden. Dabei
 * antwortete /weather-news/storm-germany (Platz 5 der meistgeklickten Seiten der Domain) mit
 * 200, war indexierbar und trug 31 Tabellenzeilen — mehr Inhalt als ein Thema, das drinstand.
 *
 * Die Schwelle ist deshalb nicht mehr „leer", sondern „weit unter dem, was dieser Build selbst
 * als Themenbestand kennt". NEWS_TOPICS ist diese Zahl, und sie steht in derselben Datei — es
 * ist kein geschaetzter Grenzwert, sondern der Nenner, gegen den die Kategorie ohnehin gebaut
 * wird.
 *
 * EIN VIERTEL, nicht die Haelfte: die Themen werden einzeln warm, und nach einem Deploy ist ein
 * teilweise gefuellter Bestand ein normaler Zwischenstand, kein Defekt. Ein Viertel trennt
 * „waermt gerade auf" von „ist weggebrochen", ohne den normalen Verlauf als Stoerung zu lesen.
 */
const NEWS_COLD_FRACTION = 0.25;

/** Der Boden, unter dem die News-Kategorie als eingebrochen gilt. Exportiert, damit der Test
 *  ihn nicht nachrechnen muss — eine Zusage, die ihre eigene Schwelle schaetzt, prueft nichts. */
export const NEWS_COLD_FLOOR = Math.ceil(NEWS_TOPICS.length * NEWS_COLD_FRACTION);

function newsIsCold(cats: readonly SitemapCategory[]): boolean {
  const news = cats.find((c) => c.key === "news");
  if (!news) return true;
  return news.build().length < NEWS_COLD_FLOOR;
}

async function computeCategories(): Promise<SitemapCategory[]> {
  const localizable = new Set<string>();
  const countrySlugs = await allCountrySlugs();
  const countsByCountry = await cityCounts();

  // Countries (⭐⭐⭐⭐⭐) — localizable hubs.
  const countries: string[] = [];
  for (const s of countrySlugs) {
    countries.push(`/country/${s}`);
    localizable.add(`/country/${s}`);
  }

  // Best weather (⭐⭐⭐⭐⭐) — per-country ranking + records + global activity rankings.
  const bestWeather: string[] = [];
  for (const s of countrySlugs) {
    bestWeather.push(`/best-weather/${s}`);
    localizable.add(`/best-weather/${s}`);
    const cc = countryCcFromSlug(s);
    if (cc && (countsByCountry[cc] ?? 0) >= 5) bestWeather.push(`/weather-records/${s}`);
    // Per-country official warnings page — only EUMETNET/Meteoalarm members (one national feed).
    if (cc && cc in MA) bestWeather.push(`/severe-weather/${s}`);
  }
  for (const a of ACTIVITIES) bestWeather.push(`/best-weather-for-${a}`);

  // Top cities are localizable (bounded) — declared before the category builds use them.
  for (const p of await topCityPaths(TOP_CITY_LOCALIZED)) localizable.add(p);

  // Region hubs (/weather/<country>/<region>): full indexable landing pages (RegionHub) emitting the
  // complete pathHreflang cluster on-page, but they were in NO sitemap — the generator existed
  // (allRegionPaths) yet was never wired. regionHubPaths adds the page's exact index gate
  // (≥ REGION_HUB_MIN_CITIES places) AND excludes region slugs that collide with a city slug (those
  // URLs resolve to the city, so the region hub is unreachable + already in the city stream). Mark
  // localizable so sitemapHreflang emits the same pathHreflang cluster the page does.
  const regionHubs = await regionHubPaths(REGION_HUB_MIN_CITIES);
  for (const p of regionHubs) localizable.add(p);

  // Shadowed same-name twins, at the floor where their page is indexable (primaryCityRobots).
  // A twin's bare URL belongs to the bigger place, so this three-level path is the ONLY page it
  // has — and until now it was in no sitemap at all: the query existed but nothing called it.
  // Localizable, because the page renders in every language exactly like any other city page.
  // A twin's page indexes only above BOTH floors: primaryCityRobots admits it from
  // SHADOWED_TWIN_MIN_POP and then applies the ordinary PRIMARY_CITY_MIN_POP gate, which rose from
  // 2,000 to 20,000 in v1.25.67 while the twin floor stayed at 10,000. Live audit 17.09.2026: 12 of
  // 20 sampled shadowed-cities entries (Richmond TX, Dover NJ, Takahama …) answered noindex.
  const shadowedTwins = await shadowedCityPaths(shadowedTwinSitemapMinPop());
  for (const p of shadowedTwins) localizable.add(p);

  // Airports (⭐⭐⭐⭐⭐).
  const airports = allAirports().filter(isIndexableAirport).map(airportPath);
  // The directory tier above them: /airport-weather/country/<slug>, one page per country that
  // actually has an airport. Without it the ~8,600 detail URLs were sitemap-only for all but the
  // six per country the country hub lists.
  //
  // Seit dem 11.10.2026 nur noch die 139 von 238 Laendern, deren Seite indexierbar IST: ein Land
  // mit weniger als drei indexierbaren Flughaefen antwortet `noindex, follow`
  // (isIndexableAirportCountry — dieselbe Funktion, die das robots-Meta und das Anzeigen-Tor
  // setzt), und eine Sitemap darf nichts bewerben, was die Seite dann verweigert. Genau diese
  // Art Widerspruch ist der haeufigste Defekt dieser Datei (siehe sitemap-gate-parity.test.ts),
  // und der Waechter dagegen steht in airport-country-floor.test.ts: er vergleicht die Zeilen
  // dieser Kategorie gegen das robots-Feld, das airportCountryMetadata wirklich ausgibt.
  const airportCountries = indexableAirportCountryCodes()
    .map((cc) => countrySlugFromCode(cc))
    .filter(Boolean)
    .sort()
    .map((slug) => `/airport-weather/country/${slug}`);

  // ── The secondary floor, asked BOTH ways ────────────────────────────────────────────────────
  //
  // `SECONDARY_CITY_MIN_POP` is 50,000, but the store's default predicate reads
  // `population >= ? OR feature_code IN (PPLC, PPLA, PPLA2, PPLA3)`, so the number decided far less
  // than its name suggests. The list arrives population-descending, which makes the split readable
  // straight off the live corpus (measured 06.09.2026): the first ~12,200 entries are 50k+ cities
  // and the remaining ~44,700 are administrative seats, median population falling 15,429 → 8,452 →
  // 3,225 → 2,001 → 592 → 223, the last three chunks recorded at 0. The in-bundle gazetteer knows
  // 12,234 places at or above 50k worldwide, which is the same number from a different direction.
  //
  // The exemption is RIGHT where it was argued: a district capital carries the same full forecast
  // as any other town and someone who lives there searches for it, so /weather keeps it (that
  // family holds its own 2,000 floor at 98%). It was never argued for the SECOND page a place
  // gets. A wildfire-danger page, a hub-height-wind page and a UV page for a village of 300 are
  // template pages behind a forecast nobody reaches from search — ~402,400 URLs across the nine.
  //
  // So both predicates are asked, and which family gets which is the policy.
  // cap 100k: the loose eligible set is ~56.9k today. Admin seats sort LAST (pop 0), so a binding
  // cap would silently drop exactly them; 100k keeps the full set as the dataset grows.
  const topCities = await cityPathsAbovePop(SECONDARY_CITY_MIN_POP, 100_000);
  const topCitiesStrict = await cityPathsAbovePop(SECONDARY_CITY_MIN_POP, 100_000, true);
  // Micro-niche routes (soaring / forecast-confidence / air-quality-history) are gated far harder
  // than the other secondary routes — only genuine top cities (pop >= MICRO_NICHE_MIN_POP) — so the
  // sitemap mirrors their page-level microNicheRobots gate and crawl budget stays on the strong
  // pages instead of being spent on ~50k thin niche URLs each.
  //
  // STRICT is load-bearing, not decoration. Without it the query keeps the admin-seat exemption
  // (`population >= ? OR feature_code IN (PPLC, PPLA, …)`) and hands back all ~46k admin seats
  // regardless of population, while microNicheRobots — which has NO such exemption — noindexes
  // every one of them. Each of the three families shipped 47,280 URLs: 141,840 of the sitemap's
  // 326,806 entries, 43% of it, all noindex. Measured live 17.08.2026, 18/18 sampled.
  const topMicroCities = await cityPathsAbovePop(MICRO_NICHE_MIN_POP, 100_000, true);
  // STRICT again, and for the same reason: cityDataRobotsLang is a PURE population test with no
  // admin-seat exemption, so the non-strict query would hand back ~46k admin seats whose localized
  // twins are noindex — exactly the over-advertising this set exists to stop.
  cachedLocalizedTwinPaths = new Set(await cityPathsAbovePop(LOCALIZED_SECONDARY_MIN_POP, 100_000, true));
  // Dieselbe Quelle wie die Vertikalenlisten unten (STRIKT, also ohne Verwaltungssitze): wer hier
  // drinsteht, besteht die englische 50k-Schranke — und damit auch die Sprache-vor-Ort-Ausnahme.
  cachedSecondaryTwinPaths = new Set(topCitiesStrict);
  const airQuality = topCitiesStrict.map((p) => p.replace("/weather/", "/air-quality/")); // ⭐⭐⭐⭐
  // Solar / PV forecast per-city pages (⭐⭐⭐⭐). Worldwide coverage (forecast-model irradiance),
  // so the same substantial-city floor as air-quality applies.
  const solar = topCitiesStrict.map((p) => p.replace("/weather/", "/solar-weather/"));
  // Mountain / altitude weather (⭐⭐⭐⭐) — global coverage (freezing level + winds aloft), same
  // substantial-city floor as air-quality.
  const mountain = topCitiesStrict.map((p) => p.replace("/weather/", "/mountain-weather/"));
  // Per-summit pages for named peaks (⭐⭐⭐⭐⭐) — the curated global mountain dataset. The hub
  // plus one indexable page per summit; hreflang gated on SUMMIT_TRANSLATED (see sitemapHreflang).
  const summits = [
    "/mountains",
    ...mountainSlugs().map((s) => `/mountains/${s}`),
    ...continentParams().map((c) => `/mountains/continent/${c.continent}`),
    ...countryParams().map((c) => `/mountains/country/${c.country}`),
  ];
  // Further pro-Open-Meteo per-city views — global forecast coverage, same substantial-city floor.
  const nowcast = topCitiesStrict.map((p) => p.replace("/weather/", "/rain-nowcast/"));
  // soaring: micro-niche crawl-budget floor (top cities only) — see topMicroCities above.
  const soaring = topMicroCities.map((p) => p.replace("/weather/", "/soaring-weather/"));
  const heatstress = topCitiesStrict.map((p) => p.replace("/weather/", "/heat-stress/"));
  const farming = topCitiesStrict.map((p) => p.replace("/weather/", "/farming-weather/"));
  // Surf is coastal-only in practice: the page noindexes any inland cell (hasSurfData), and a
  // blind rewrite of every top-city path listed 56,912 URLs of which ~92% were noindex — measured
  // live 21.08.2026. Filter through the static coastal-proximity set (surf-coverage.ts) so the
  // list carries the cities we can positively place on a coast (~1,650, ~84% indexable). The rest
  // stay crawlable via the per-city link mesh + ISR; they just stop spending sitemap crawl budget.
  // Filtering the AUTHORITATIVE DB paths (never generating from the coastal set) means a slug the
  // coastal set spells differently can only cost an entry, never emit a URL that 404s.
  //
  // The ONE family still filtering the loose list, and deliberately: the coverage set's own
  // candidates were taken at `pop >= SECONDARY_CITY_MIN_POP`, so the admin-seat exemption cannot
  // admit anything through this intersection — switching to the strict list would change nothing
  // except where the store and the in-bundle gazetteer disagree about a place's population, and
  // there it would silently drop a coastal city for no gain.
  const surfCoastal = surfCoveragePaths();
  const surf = topCities.filter((p) => surfCoastal.has(p)).map((p) => p.replace("/weather/", "/surf-weather/"));
  // Wind-energy per-city pages (hub-height wind + capacity factor) — global forecast coverage.
  const windenergy = topCitiesStrict.map((p) => p.replace("/weather/", "/wind-energy/"));
  // Forecast-confidence per-city pages (ensemble spread) — micro-niche crawl-budget floor.
  const confidence = topMicroCities.map((p) => p.replace("/weather/", "/forecast-confidence/"));
  // Fire-weather per-city pages (derived wildfire-danger score) — global forecast coverage.
  const fire = topCitiesStrict.map((p) => p.replace("/weather/", "/fire-weather/"));
  // UV-index per-city pages (sun-safety) — global forecast coverage.
  const uv = topCitiesStrict.map((p) => p.replace("/weather/", "/uv-index/"));
  // Historical air-quality analysis (⭐⭐⭐⭐) — multi-year CAMS reanalysis. A micro-niche route:
  // gated to the top-city floor (topMicroCities) so its evergreen-but-thin-demand trend pages don't
  // spend crawl budget the live AQI corpus needs. Page-level microNicheRobots still noindex any
  // city whose reanalysis record is too thin (hasAirHistoryData). Own named sitemap so Search
  // Console tracks these trend pages separately from the live AQI pages.
  const airHistory = topMicroCities.map((p) => p.replace("/weather/", "/air-quality-history/")); // ⭐⭐⭐⭐
  // (flood-risk / river-weather per-city lists are built below from riverPaths — see editorialCities.)
  // The editorial climate/travel/pollen lists share the same secondary-city floor as their
  // page-level robots. Keep the filter explicit even though topWorldCities is population-sorted:
  // a sparse dataset or test fixture must never leak a sub-threshold URL into the sitemap.
  // The floor stays explicit (a sparse dataset must never leak a sub-threshold URL), but the rest
  // of the question — is this row's page allowed to be indexed? — is no longer re-implemented
  // here. citySecondaryIndexable IS the gate those pages run, and topWorldCities hands back whole
  // rows (feature_code included), so this list can simply ask it.
  //
  // What the hand-rolled `!c.shadowed && pop >= floor` version could not see: the district rule.
  // Bucharest's Sector 3 and Sector 6 clear 50k five times over and are not shadowed, so every
  // editorial vertical listed them — /pollen/romania/sector-3, /climate/sector-6,
  // /climate-risk/…, /flood-risk/…, /best-time-to-visit/… — and every one of those pages answers
  // noindex (verified live 06.09.2026, both sectors, all five verticals).
  // 2.000 → 4.000 (27.09.2026). Bing meldete /climate/townsville und /climate/lae als „missing in
  // sitemaps"; beide antworten live 200, self-canonical, `index` — sie fielen nur aus der Liste,
  // weil diese Zahl bei 2.000 stand. Townsville (~180k) liegt knapp innerhalb von 4.000, Lae
  // (~76k, Rang ~8.000) bleibt draussen: die Grenze wandert, sie verschwindet nicht.
  //
  // WARUM NICHT GLEICH 10.000, WAS BEIDE ERFASST HAETTE: die Zahl multipliziert sich. Sie speist
  // climate, climate-risk und best-time zugleich, und seit den localized-<lang>-Kategorien noch
  // einmal mal vier. 2.000 mehr sind so ~6.000 neue URLs plus ~16.000 lokalisierte; 8.000 mehr
  // waeren ~24.000 plus ~64.000 — fuer zwei gemeldete Seiten. Die Verdopplung ist das, was sich
  // mit „die 4.000 groessten Staedte der Welt" noch begruenden laesst; alles darueber waere eine
  // Zahl, die nur noch einen Bericht bedient.
  //
  // Der lange Schwanz bleibt ISR-erreichbar und indexierbar — er wird nur nicht beworben.
  const editorialCities = (await topWorldCities(4000)).filter((c) =>
    Number.isFinite(c.pop) && c.pop >= SECONDARY_CITY_MIN_POP && citySecondaryIndexable(c)
  );
  // Same localized floor, expressed in the slug shape the editorial verticals use. Derive the slug
  // exactly as the /climate + /climate-risk + /best-time loop below does (DB canonical slug first,
  // citySlug fallback), or a curated exonym — München → "munich" — would miss its own entry and
  // silently lose alternates it is entitled to.
  cachedLocalizedTwinSlugs = new Set(
    editorialCities
      .filter((c) => c.pop >= LOCALIZED_SECONDARY_MIN_POP)
      .map((c) => (c.slug && c.slug.length ? c.slug : citySlug(c))),
  );
  // Derselbe Slug, aber mit dem Laendercode: die einsegmentigen Vertikalen (/climate/<slug>)
  // tragen das Land nicht im Pfad, und ohne Land kann die Sprache-vor-Ort-Frage nicht gestellt
  // werden. `editorialCities` ist bereits auf >= 50k UND citySecondaryIndexable gefiltert, die
  // blosse Mitgliedschaft hier ist also zugleich der Nachweis der englischen Schranke.
  cachedEditorialSlugCc = new Map(
    editorialCities.map((c) => [c.slug && c.slug.length ? c.slug : citySlug(c), c.countryCode]),
  );
  const pollen = editorialCities
    .filter((c) => isPollenCoverage(c.lat, c.lon))
    .map((c) => cityPath(c).replace("/weather/", "/pollen/")); // ⭐⭐⭐⭐
  // Flood-risk + river-weather (⭐⭐⭐⭐) — GloFAS river discharge. Coverage is river-dependent, so
  // unlike the globally-covered air-quality/climate corpora these are NOT enumerated across all
  // 50k cities (that would flood the sitemap with noindex land-cell pages). The editorial top set
  // is used instead: large cities sit disproportionately on modelled rivers, so the coverage rate
  // is high, the list is bounded (~2k), and page-level robots (hasFloodData) still noindex any
  // city whose nearest cell is a dry land cell. The long tail is reachable via the per-city mesh
  // (RiverFlood cross-links 12 sibling cities) + on-demand ISR.
  // Curated named-river head-term routes (/flood-risk/germany/rhine …) are prepended — these are
  // the highest-value flood URLs and always carry real discharge (major rivers through cities).
  const floodRisk = [...riverPaths("flood-risk"), ...editorialCities.map((c) => cityPath(c).replace("/weather/", "/flood-risk/"))]; // ⭐⭐⭐⭐
  // river-weather per-city/named-river URLs are OMITTED from the sitemap on purpose: they now
  // cross-canonicalise to their /flood-risk twin (same GloFAS data), so listing them would point
  // Google at canonicalised-away duplicates. The /river-weather hub stays (STATIC_PATHS) and the
  // per-city pages remain crawlable via the RiverFlood cross-links + on-demand ISR.

  // Variants (internal, preserved): activity/faq/weather-history secondary pages + time-window
  // forecast variants (/weather/<city>/{tomorrow,weekend,14-days,hourly}).
  const variants: string[] = [];
  // STRICT, for the same reason as the forecast variants above: these four are the SECOND page a
  // place gets, not its first. An FAQ, a hiking-score, a 30-year history and a 45-day outlook for a
  // 300-person village are four more template pages behind a forecast nobody arrives at from
  // search — ~44,700 places per family below the 50k floor the admin-seat exemption waived,
  // ~178,800 URLs across the four. The village keeps its /weather page, and these four stay
  // reachable through it and on-demand ISR; they just stop spending sitemap crawl budget.
  for (const p of topCitiesStrict) {
    variants.push(p.replace("/weather/", "/outdoor-weather/"));
    variants.push(p.replace("/weather/", "/faq/"));
    variants.push(p.replace("/weather/", "/weather-history/"));
    variants.push(p.replace("/weather/", "/long-range-forecast/")); // per-city long-range leaves (bounded to top cities)
  }
  // Forecast variants only for cities with real search demand (≥ VARIANT_MIN_POP) —
  // gating the tail out of the sitemap mirrors the page-level noindex so the ~2M
  // near-duplicate variant URLs no longer bloat the index.
  //
  // STRICT, i.e. WITHOUT the admin-seat exemption — the same correction the micro-niche families
  // got, for the same reason and against a measurement.
  //
  // `VARIANT_MIN_POP` is 50,000, but the default predicate reads `population >= ? OR feature_code
  // IN (PPLC, PPLA, PPLA2, PPLA3)`, so the floor decided far less than its name suggests. The list
  // arrives population-descending, which makes the split readable straight off the corpus
  // (measured 06.09.2026 over the live sitemap): the first ~12,200 entries are 50k+ cities, and the
  // remaining ~44,700 are administrative seats whose median population falls 15,429 → 8,452 →
  // 3,225 → 2,001 → 592 → 223, with the last three chunks recorded at 0. Corroborated by the
  // in-bundle gazetteer, which knows 12,234 places at or above 50k worldwide.
  //
  // The exemption was argued for the PRIMARY forecast page — a district capital carries the same
  // full forecast as any other town, and someone who lives there searches for it. That argument
  // holds; /weather keeps the exemption and 98% of its entries clear its own 2,000 floor. What it
  // does not carry is a SEPARATE URL for "tomorrow", "weekend", "14-days" and "hourly" in a village
  // of 300, whose own city page already shows all four. Four near-duplicate URLs each, ~178,600 in
  // total, all indexable and all reachable anyway through the city page and on-demand ISR.
  // The SITEMAP lists forecast variants only for the largest cities. GSC 06.08.–14.09.2026: the
  // 96,488-URL `variants` category (with outdoor/faq/history/long-range) earned 658 impressions on
  // /tomorrow + /hourly across the whole property. The pages keep their own VARIANT_MIN_POP robots
  // gate and stay linked from every city page — listing 50k-town variants here added no discovery,
  // only a second, louder invitation to crawl them.
  const variantCities = await cityPathsAbovePop(VARIANT_SITEMAP_MIN_POP, 500_000, true);
  for (const p of variantCities) for (const v of FORECAST_VARIANTS) variants.push(`${p}/${v}`);
  // Die vier namentlich von Bing gemeldeten Varianten UNTER der Schranke (sitemap-reported.ts).
  // Sie stehen hier und nicht in einer eigenen Datei, weil die Schranke das einzige ist, was sie
  // von dieser Liste trennt — dieselbe Seitenart, dieselbe taegliche Frische, dieselben
  // lokalisierten Zwillinge. `uniq` unten faengt die Zeile ab, sobald die Schranke sie einholt.
  variants.push(...REPORTED_VARIANTS);

  // Weather maps (⭐⭐⭐), News (⭐⭐⭐), Events (⭐⭐⭐).
  const maps = MAP_LAYERS.map((m) => `/weather-maps/${m}`);
  // Country outlooks (⭐⭐⭐⭐) — /weather-map-forecast/<cc> carries its own title, H1 and
  // self-canonical, but shipped in NO sitemap and with no crawlable link anywhere on the site
  // (the country switcher is a client combobox), so all of them were unreachable. COUNTRY_CODES,
  // not the 248 country slugs: it is the set the map can actually draw, and the rest now 404.
  for (const cc of COUNTRY_CODES) {
    const p = `/weather-map-forecast/${cc.toLowerCase()}`;
    maps.push(p);
    localizable.add(p); // localized twins exist → hreflang alternates on ONE entry, not N URLs
  }
  // Advertise a topic only once its ranking has actually produced data — the SAME condition
  // weatherNewsMetadata uses to allow indexing. These two used to be independent: the list was
  // every topic that exists, and on 25.08.2026 that meant 384 URLs in the sitemap of which 376
  // served `noindex` ("Submitted URL marked noindex", 376x). See lib/seo/news-ranking.ts.
  // STRICT: antwortet der Ranglisten-Cache gar nicht, wird geworfen statt eine leere Liste
  // zurueckzugeben. Die Ablehnung loescht das Memo (siehe buildCategories) und die Route
  // beantwortet den Chunk mit 503 — fuer einen Crawler die ehrliche Auskunft „komm wieder".
  const news = (await indexableNewsSlugsStrict(NEWS_TOPICS)).map((t) => `/weather-news/${t}`);
  // Events: the hub AND every detail page now have a /<lang>/ twin for all 33 languages, with a
  // reciprocal hreflang cluster on the page. Declaring them localizable makes the sitemap say the
  // same thing — one <url> entry per event carrying its 34 alternates.
  const events = [
    "/event-weather",
    // liveEventSlugs, not every slug: a concluded one-time event 301s to its host hub or 404s,
    // and a sitemap must only advertise URLs that answer 200.
    ...liveEventSlugs().map((ev) => `/event-weather/${ev}`),
    ...eventContinentParams().map((c) => `/event-weather/continent/${c.continent}`),
    ...eventCountryParams().map((c) => `/event-weather/country/${c.country}`),
  ];
  for (const p of events) localizable.add(p);

  // Climate (⭐⭐⭐⭐⭐) + Travel (⭐⭐⭐⭐): ERA5-backed, top cities only; the long tail is
  // ISR-reachable. Travel also carries best-time-to-visit + curated ski/beach.
  const climate: string[] = [];
  const climateRisk: string[] = [];
  // Climate-CHANGE sub-pages (⭐⭐⭐⭐⭐) — the per-city CMIP6 projection dashboard + its three
  // deep pages. Own named sitemap so Search Console tracks these high-value projection pages
  // separately; page-level robots still gate any city whose projection can't be computed yet.
  const climateChange: string[] = [];
  const CLIMATE_CHANGE_SEGS = ["future", "temperature-change", "heat-risk", "rainfall-change"];
  const travel: string[] = [];
  const climSeen = new Set<string>();
  for (const c of editorialCities) {
    // Use the DB CANONICAL slug (curated exonym, e.g. München → "munich"), NOT slugify(name)
    // ("munchen"). Mirrors cityPath()/pollen/flood-risk so these editorial verticals (climate,
    // climate-risk, climate-change, best-time) list the exact URL the page canonicalises to,
    // instead of a self-canonical duplicate under the native-name slug (the DACH-city dup bug).
    const s = c.slug && c.slug.length ? c.slug : citySlug(c);
    if (climSeen.has(s)) continue;
    climSeen.add(s);
    climate.push(`/climate/${s}`);
    // Both /climate-risk/<city> and /climate/<city> now have per-city /<lang> twins; their hreflang
    // alternates are emitted on ONE entry via sitemapHreflang (climate-risk uniformly, /climate
    // gated on hasClimateCityLocale as its native copy lands).
    climateRisk.push(`/climate-risk/${s}`);
    localizable.add(`/climate-risk/${s}`);
    for (const seg of CLIMATE_CHANGE_SEGS) climateChange.push(`/climate/${s}/${seg}`);
    travel.push(`/best-time-to-visit/${s}`);
  }
  // Die zwei von Bing namentlich gemeldeten Klimaseiten unterhalb von `editorialCities`
  // (sitemap-reported.ts). Nur /climate/<ort> — gemeldet ist genau diese Seite, nicht die
  // climate-risk/climate-change/best-time-Geschwister, die derselbe Durchlauf oben mitzieht.
  climate.push(...REPORTED_CLIMATE);
  for (const s of skiSlugs()) travel.push(`/ski-weather/${s}`);
  for (const s of beachSlugs()) travel.push(`/beach-weather/${s}`);
  // Named surf breaks (curated entity vertical, EN-canonical for now → no hreflang cluster yet).
  for (const s of surfSpotSlugs()) travel.push(`/surf-spots/${s}`);
  // Regional beach sub-hubs (top beaches by continent / by country) — quality-gated.
  for (const c of beachContinentParams()) travel.push(`/beach-weather/continent/${c.continent}`);
  for (const c of beachCountryParams()) travel.push(`/beach-weather/country/${c.country}`);
  // Regional ski sub-hubs (top resorts by continent / by country) — quality-gated.
  for (const c of skiContinentParams()) travel.push(`/ski-weather/continent/${c.continent}`);
  for (const c of skiCountryParams()) travel.push(`/ski-weather/country/${c.country}`);
  // Regional surf sub-hubs (top breaks by continent / by country) — quality-gated, EN-canonical
  // for now (region copy authored EN; localized twins consolidate via hasSurfSpotLocale).
  for (const c of surfContinentParams()) travel.push(`/surf-spots/continent/${c.continent}`);
  for (const c of surfCountryParams()) travel.push(`/surf-spots/country/${c.country}`);
  // Regional best-time-to-visit sub-hubs (top destinations by continent / by country) — quality-gated.
  for (const c of await bestTimeContinentParams()) travel.push(`/best-time-to-visit/continent/${c.continent}`);
  for (const c of await bestTimeCountryParams()) travel.push(`/best-time-to-visit/country/${c.country}`);
  // Famous holiday islands/regions (bali, mallorca, sardinia, …) — best-time guides that
  // aren't a top-2000 city slug, so list them explicitly for discovery.
  for (const s of vacationSlugs()) travel.push(`/best-time-to-visit/${s}`);

  // Compare: page-level robots and sitemap share this same bounded quality corpus.
  const compare = (await sitemapComparePairs()).map((pair) => `/weather-compare/${pair}`);
  // Compare PICKS (⭐⭐⭐⭐⭐) — curated, audience-targeted comparisons: DE/UK/US home city
  // × holiday spot, world islands, most-searched destination metros. Own named sitemap so
  // Search Console tracks these high-intent pages separately from the generic compare pool.
  // EXCLUDE any pair already in the generic `compare` slice so no /compare URL is listed
  // in two sitemap files (no duplicate place mention).
  // sitemapCuratedComparePairs, not curatedComparePairs: the curated half was the one going in
  // WITHOUT the live-data filter the generic half has had all along, so every curated pair whose
  // city has no brief was advertised while its page answered noindex — all 97 pairs carrying
  // `schaan` (Liechtenstein), measured 06.09.2026.
  const compareSet = new Set(compare);
  const comparePicks = (await sitemapCuratedComparePairs())
    .map((pair) => `/weather-compare/${pair}`)
    .filter((u) => !compareSet.has(u));

  cachedLocalizable = localizable;
  // Dedupe every category's URL list ONCE — the underlying sources can produce the same
  // /weather/<c>/<slug> twice (same-named places), and Google must never see a place
  // listed twice. (Localized /<lang>/ variants are hreflang alternates on ONE <url>
  // entry, not separate URLs, so multilingual coverage is unaffected.)
  const uniq = (a: string[]): string[] => Array.from(new Set(a));
  // PRIORITY LADDER — whole tenths from 0.6 to 1.0, nothing in between.
  //
  // `priority` is a RELATIVE hint within this property, so its only real job is to keep the tiers
  // apart; the precision people reach for does not survive contact with a search engine. Reviewed
  // 2026-08-28: the table had grown a 0.85 and a 0.75, neither with a reason attached, and they
  // did nothing except invite the next unexplained rung. Snapped both onto the ladder.
  //
  //   1.0  the homepage
  //   0.9  primary places and directories — city pages, countries, airports, region hubs
  //   0.8  distinctive per-place verticals and the curated/live sets on top of them
  //   0.7  the broad vertical long tail
  //   0.6  the remainder
  //
  // When a value here changes, say WHY in a comment on its line. Every rung that carries one has
  // survived review; every rung that does not has been re-litigated at least once.
  const defs: Array<[string, number, string[]]> = [
    ["countries", 0.9, countries],
    // Region hubs are a structural tier ABOVE cities (they distribute link-equity + crawl
    // priority down to the cities in each admin1 region). They were under-prioritised at 0.7
    // (below city pages at 0.9) and sat un-crawled; lift to 0.9 so Google ranks them on par
    // with the country/city tiers they connect.
    ["region-hubs", 0.9, regionHubs],
    // Same priority as any other primary city page — it is one.
    ["shadowed-cities", 0.9, shadowedTwins],
    ["compare-picks", 0.9, comparePicks],
    ["airports", 0.9, [...airports, ...airportCountries]],
    ["climate", 0.9, climate],
    // 0.85 → 0.8 (2026-08-28): level with its sibling climate-change, and off the two-decimal
    // rung — see the ladder note at the head of this table.
    ["climate-risk", 0.8, climateRisk],
    ["climate-change", 0.8, climateChange],
    ["best-weather", 0.9, bestWeather],
    ["air-quality", 0.8, airQuality],
    ["solar", 0.8, solar],
    ["mountain-weather", 0.8, mountain],
    // 0.75 → 0.8 (2026-08-28), same rung as mountain-weather and off the two-decimal step.
    ["mountains", 0.8, summits],
    ["rain-nowcast", 0.7, nowcast],
    ["soaring-weather", 0.7, soaring],
    ["heat-stress", 0.7, heatstress],
    ["farming-weather", 0.7, farming],
    ["surf-weather", 0.7, surf],
    ["wind-energy", 0.7, windenergy],
    ["forecast-confidence", 0.7, confidence],
    ["fire-weather", 0.7, fire],
    ["uv-index", 0.7, uv],
    ["air-quality-history", 0.7, airHistory],
    ["pollen", 0.8, pollen],
    ["flood-risk", 0.6, floodRisk],
    ["travel", 0.8, travel],
    ["maps", 0.7, maps],
    ["variants", 0.7, variants],
    // 0.6 → 0.8 (2026-08-28), level with `pollen` and `travel`. Priority is relative WITHIN the
    // property, and 0.6 put the live event pages below every /uv-index and /wind-energy leaf — a
    // ranking of our own making that matched neither their editorial weight nor the fact that
    // the list is gated to topics with a live ranking (see indexableNewsSlugs).
    ["news", 0.8, news],
    ["events", 0.6, events],
    // 0.6 → 0.7 (2026-08-28). Same page type as compare-picks at 0.9, three rungs below it —
    // a gap nothing justified once v1.23.63 gated the generic pool on live data too. It stays
    // one rung under the curated set, which is what the curation is for.
    ["compare", 0.7, compare],
  ];
  // ── Die Ausgangssperre, an EINER Stelle (19.09.2026) ────────────────────────────────────
  //
  // Drei Siebe, und sie tun Verschiedenes:
  //
  //   1. Ganze Kategorien im Ruhestand (retired-views) — ihre Chunk-Dateien antworten dann 404,
  //      was Google sagt, dass es aufhoeren soll, sie zu holen.
  //   2. Kategorien, die nur NICHT MEHR BEWORBEN werden (search-surface). Ihre Seiten bleiben
  //      indexierbar und verlinkt; es geht allein um Crawl-Budget.
  //   3. Je Eintrag: `isNoindexPath`. Das ist die Regel, die die Vorgabe verlangt — keine URL mit
  //      noindex in einer Sitemap — und sie steht hier statt in jeder der 30 Kategorien einzeln.
  //      Ein Waechter prueft sie ueber den ganzen Bestand.
  //
  // Danach die Deckel: 2.000 kuratierte Vergleichspaare statt 24.024. Der Rest bleibt erreichbar.
  const built = defs
    .filter(([key]) => !isRetiredPath(`/${key}/`) && !SUPPRESSED_CATEGORIES.has(key))
    .map(([key, priority, arr]) => {
      let list = uniq(arr).filter((path) => !isNoindexPath(path));
      if (key === "compare-picks") list = list.slice(0, COMPARE_PICKS_SITEMAP_CAP);
      return { key, priority, build: () => list };
    })
    // Eine Kategorie, von der nichts uebrig bleibt, gehoert nicht in den Index: sonst steht eine
    // Datei darin, die 404 antwortet.
    .filter((c) => c.build().length > 0);
  return built;
}

/**
 * ── Die Einzelmeldungen als eigene Kategorie (sitemap-reported.ts) ────────────────────────────
 *
 * Erst hier, nach Basis UND lokalisierten Kategorien, weil die Zugehoerigkeit vom BESTAND
 * abhaengt und nicht von der Liste: aufgenommen wird nur, was nach allen Sieben in keiner
 * anderen Datei steht. Das gilt in beide Richtungen — waechst ein Deckel ueber eine dieser
 * Zeilen hinaus (LOCALIZED_LOC_TOP_CITIES ueber Pattaya, editorialCities ueber Lae), verschwindet
 * sie hier von selbst, und keine URL steht je in zwei Dateien. Umgekehrt bleibt die eine
 * namentlich gemeldete Zeile einer STILLGELEGTEN Kategorie eingereicht
 * (/fr/air-quality/china/beijing), weil die Unterdrueckung der Kategorie gilt, nicht ihr.
 *
 * Priority 0.7 fuer alle sechs: die Leiter ist RELATIV, und ein gemischter Satz — eine
 * Stadtseite (0.9), zwei Klima-Zwillinge (0.9), eine Luftguete-Seite (0.8), zwei Varianten
 * (0.7) — kann keine Stufe fuer sich beanspruchen. Die niedrigste ist die einzige, die keine
 * Zeile ueberschaetzt.
 */
function reportedCategories(listedElsewhere: ReadonlySet<string>): SitemapCategory[] {
  const reported = reportedWithoutHome(listedElsewhere).filter((path) => !isNoindexPath(path));
  return reported.length ? [{ key: REPORTED_CATEGORY, priority: 0.7, build: () => reported }] : [];
}

// Die lokalisierten Kategorien, memoisiert an DERSELBEN Uhr wie die Basis (cachedCategoriesAt):
// sie sind aus ihr abgeleitet, also waere ein eigener Ablauf eine zweite Wahrheit ueber denselben
// Bestand. Neu berechnet wird, sobald die Basis neu berechnet wurde.
let cachedLocalized: Promise<SitemapCategory[]> | null = null;
let cachedLocalizedFor = -1;
/** Die Einzelmeldungs-Kategorie — dieselbe Uhr, weil sie eine Differenz gegen die beiden ist. */
let cachedReported: SitemapCategory[] | null = null;

/**
 * Die `localized-<lang>-<basis>`-Kategorien: fuer jeden Eintrag der Basis-Kategorie, dessen
 * hreflang-Cluster die Sprache fuehrt, die `/<lang>`-Zwillings-URL als eigene <loc>.
 *
 * WARUM HIER UND NICHT IN computeCategories: die Zugehoerigkeit wird an `sitemapHreflang`
 * entschieden — der einen Stelle, die schon weiss, welche Sprache eine Seite wirklich fuehrt.
 * Diese Funktion ruft ueber localizedTwinsIndexable ihrerseits buildCategories auf; waere der
 * Aufruf INNERHALB von computeCategories, wartete der Lauf auf sein eigenes Ergebnis. Nach dem
 * Bau der Basis ist das Memo aufgeloest und der Aufruf harmlos.
 *
 * Damit gibt es keine zweite Gatterlogik: was die Seite nicht fuehrt, taucht hier nicht auf —
 * automatisch und ohne dass eine Sprachliste hier gepflegt werden muesste.
 */
async function localizedCategories(base: readonly SitemapCategory[]): Promise<SitemapCategory[]> {
  // Die Staedte kommen nicht aus `base` (DB-gestroemt), sondern direkt.
  const cityPaths = await topCityPaths(LOCALIZED_LOC_TOP_CITIES);
  const sources: Array<[string, number, string[]]> = [
    ["cities", 0.9, cityPaths.slice(0, LOCALIZED_LOC_TOP_CITIES)],
    ...base.filter((c) => LOCALIZED_LOC_BASE.has(c.key)).map((c) => [c.key, c.priority, c.build()] as [string, number, string[]]),
  ];

  const out: SitemapCategory[] = [];
  for (const [key, priority, rawPaths] of sources) {
    // DAS AUSGANGSGATTER ZUERST, und zwar am englischen Pfad. Die Route laesst `sitemapReady`
    // sonst erst ueber die fertige Liste laufen — dort steht dann aber schon /ja/weather/turkey/…,
    // und weder canonicalCountryPath noch wouldRedirect erkennen einen Pfad mit Sprachpraefix.
    // Ein umbenannter Ortsslug oder ein Laender-Alias wuerde also als lokalisierte URL beworben
    // und vom Proxy 301 beantwortet — genau die Sorte Eintrag, gegen die es das Gatter gibt.
    const paths = sitemapReady(rawPaths.map((p) => ({ path: p, priority }))).map((e) => e.path);
    // Den Cluster EINMAL je Pfad holen und fuer alle vier Sprachen auswerten.
    const clusters = await Promise.all(paths.map((p) => sitemapHreflang(p, SITE_URL)));
    for (const lang of LOCALIZED_LOC_LANGS) {
      const list: string[] = [];
      for (let i = 0; i < paths.length; i++) {
        // `cluster[lang]` ist der Beweis, dass die SEITE diese Sprache fuehrt. Fehlt sie (unter
        // dem lokalisierten Floor, oder die Uebersetzung ist noch nicht da), gibt es den
        // Zwilling nicht — und eine Sitemap, die ihn trotzdem naennte, waere genau der Fehler,
        // den sitemap-gate.ts beschreibt, nur in der anderen Richtung.
        if (clusters[i]?.[lang]) list.push(`/${lang}${paths[i]}`);
      }
      if (list.length) out.push({ key: `localized-${lang}-${key}`, priority, build: () => list });
    }
  }
  return out;
}

/** All NON-CITY named categories (everything except the DB-streamed /weather city bulk). */
export async function nonCityCategories(): Promise<SitemapCategory[]> {
  const base = await buildCategories();
  if (!cachedLocalized || cachedLocalizedFor !== cachedCategoriesAt) {
    cachedLocalizedFor = cachedCategoriesAt;
    cachedLocalized = localizedCategories(base);
    cachedReported = null;
  }
  const localized = await cachedLocalized;
  // An DERSELBEN Uhr memoisiert wie die lokalisierten Kategorien: die Liste ist eine Differenz
  // gegen beide, ihre Berechnung geht also ueber alle ~141.000 Eintraege und gehoert nicht in
  // jeden Aufruf (die Route fragt mehrfach je Anfrage).
  if (!cachedReported) {
    const all = [...base, ...localized];
    cachedReported = reportedCategories(new Set(all.flatMap((c) => c.build())));
  }
  return [...base, ...localized, ...cachedReported];
}

/** Chunk count for one named category (0 if the key is unknown). */
export async function categoryChunkCount(key: string): Promise<number> {
  const c = (await nonCityCategories()).find((cat) => cat.key === key);
  return c ? Math.max(1, Math.ceil(c.build().length / CHUNK)) : 0;
}

export async function localizableSet(): Promise<Set<string>> {
  await buildCategories();
  return cachedLocalizable!;
}

/**
 * Per-URL hreflang alternates for the sitemap — or null when the URL has no localized
 * /<lang>/ variants. Mirrors EXACTLY the <link rel="alternate" hreflang> each page emits,
 * so the sitemap's language cluster and the on-page signal never disagree:
 *  - the travel verticals (beach/ski/best-time DETAIL pages) gate on their OWN
 *    translated-locale set (localizedHreflang + hasXLocale), matching BeachView/SkiView/
 *    BestTimeView — a language that isn't translated yet (canonicals to EN) is NOT listed;
 *  - the vertical HUB roots (/beach, /ski, /best-time-to-visit) gate on hasHubLocale,
 *    matching *-hub.ts;
 *  - the uniformly-translated families already in the localizable set (country,
 *    best-weather/<country>, top cities) carry ALL SEO languages (pathHreflang).
 */
// The homepage + the static hubs that have a self-canonical /<lang><path> twin in EVERY SEO
// language and emit the COMPLETE pathHreflang cluster on-page (verified against the live HTML).
// These paths were falling through to `null` below, so the sitemap shipped the site's most
// authoritative URLs with NO hreflang annotation — exactly the pages where Google most needs the
// signal to serve a searcher their own language (e.g. show /de, not the English root, on de-DE).
// Mirror each page's on-page cluster EXACTLY (pathHreflang → en + x-default at the bare EN path,
// plus /<lang><path> for all SEO languages).
//   The bare /climate, /weather-history, /flood-risk, /river-weather hubs now belong here too: their
//   EN layout metadata uses the SAME localizedViewMetadata builder as the /<lang>/ twins, so the EN
//   page emits the full reciprocal on-page cluster and every SEO language is natively translated
//   (intro + FAQ, 33/33 → isViewTranslated true for all), i.e. the on-page cluster equals pathHreflang.
//   (Their per-city DETAIL pages are still handled by the rules inside sitemapHreflang, which gate on
//   each family's own translated-locale set — those rules only match paths WITH extra segments, so
//   they never intercept these bare hubs, which the exact-match check below resolves first.)
//   Likewise /air-quality and /pollen: their EN hub layout now uses localizedViewMetadata (33/33
//   translated) and both were ADDED to the STATIC list above, so the hub root is now emitted as a
//   sitemap <url> carrying this full cluster. The exact-match here wins over the "/air-quality/" and
//   "/pollen/" per-city GLOBAL_CITY_VERTICALS prefix rule below (bare hub has no trailing segment).
const LOCALIZED_STATIC_HUBS = new Set<string>([
  "/weather-map",
  "/weather-map-forecast",
  "/travel-weather",
  "/professional-weather",
  "/weather-copilot",
  "/climate",
  "/weather-history",
  "/flood-risk",
  "/river-weather",
  "/air-quality",
  "/pollen",
  "/hourly-weather",
  "/aviation-weather",
  "/severe-weather",
  "/long-range-forecast",
  "/weather-compare",
  "/weather-countries",
  "/weather-cities",
  "/climate-risk",
  "/about",
  "/privacy",
  "/imprint",
  "/contact",
]);

// Secondary per-city verticals with GLOBAL forecast coverage: every city listed in their sitemap
// is indexable and emits the full uniform pathHreflang cluster on-page (verified live: 33 /<lang>
// alternates each). Each has a localized /<lang> twin in every SEO language, yet these paths fell
// through sitemapHreflang() to null, so the entire secondary-vertical corpus shipped with NO
// hreflang — a German searcher landing on e.g. a rain-nowcast page saw the English URL, not /de.
// Mirror each page's on-page cluster exactly (uniform pathHreflang, all SEO languages).
//   surf-weather EARNED its place here on 21.08.2026: its sitemap list is now pre-filtered to the
//   coastal-proximity set (surf-coverage.ts), the same shape as pollen's isPollenCoverage filter,
//   so its entries are indexable and do emit the on-page cluster. Before that filter the list was
//   ~92% noindex and a blanket cluster would have over-advertised alternates those pages never
//   declare. The micro-niche families (soaring/forecast-confidence) are globally computable
//   (ensemble-derived), so every listed city is indexable — same as the global-coverage families.
const GLOBAL_CITY_VERTICALS = [
  "/surf-weather/",
  "/rain-nowcast/",
  "/air-quality/",
  "/solar-weather/",
  "/mountain-weather/",
  "/heat-stress/",
  "/farming-weather/",
  "/wind-energy/",
  "/fire-weather/",
  "/uv-index/",
  "/soaring-weather/",
  "/forecast-confidence/",
  "/pollen/",
];

// Secondary-vertical HUB roots → the view key each page passes to isViewTranslated(). The bare hub
// (no trailing segment) is NOT matched by the GLOBAL_CITY_VERTICALS per-city prefixes above (those
// require a trailing "/"), so it needs its own rule. Each hub's on-page <head> emits
// localizedHreflang(HUB_PATH, isViewTranslated("<key>")) — mirror that EXACTLY so the sitemap
// cluster equals the page's, growing language-by-language as each view's native copy lands.
// (weather-records is handled separately — its hub gates on hasWeatherRecordsLocale, not a view key.)
const SECONDARY_HUB_VIEW: Record<string, string> = {
  "/mountain-weather": "mountain",
  "/rain-nowcast": "nowcast",
  "/solar-weather": "solar",
  "/heat-stress": "heatstress",
  "/farming-weather": "farming",
  "/surf-weather": "surf",
  "/wind-energy": "windenergy",
  "/fire-weather": "fire",
  "/uv-index": "uv",
  "/forecast-confidence": "confidence",
  "/soaring-weather": "soaring",
};

// Per-city vertical prefixes whose LOCALIZED twin carries the 500k floor while the English page
// indexes from a lower one. The MICRO-NICHE families joined this list on 21.08.2026: they used to
// apply the same 300k floor to English and every /<lang>/ twin alike, which made their twins a
// LOWER bar than the 500k the far broader secondary verticals apply — the inconsistency behind a
// large share of the "Crawled - currently not indexed" bucket. microNicheRobots now takes the
// language, so the sitemap has to collapse their clusters at the same point the page does.
/** Die drei Micro-Niche-Praefixe aus der Liste unten — sie folgen microNicheGate, nicht
 *  cityDataRobotsLang, und bleiben deshalb von der Sprache-vor-Ort-Ausnahme ausgenommen. */
const MICRO_NICHE_PREFIXES = ["/soaring-weather/", "/forecast-confidence/", "/air-quality-history/"];

const LOCALIZED_FLOOR_CITY_VERTICALS = [
  "/soaring-weather/",
  "/forecast-confidence/",
  "/air-quality-history/",
  "/surf-weather/",
  "/rain-nowcast/",
  "/air-quality/",
  "/solar-weather/",
  "/mountain-weather/",
  "/heat-stress/",
  "/farming-weather/",
  "/wind-energy/",
  "/fire-weather/",
  "/uv-index/",
  "/pollen/",
  "/outdoor-weather/",
  "/faq/",
  "/weather-history/",
  "/long-range-forecast/",
];

// Die einsegmentigen redaktionellen Vertikalen mit derselben Schranke.
//
// `/best-time-to-visit/` STAND HIER BIS ZUM 10.10.2026 NICHT, und der Grund dafuer war richtig,
// seine Zahl nicht. Er lautete: die travel-Liste enthaelt neben den editorialCities auch die
// kuratierten vacationSlugs() (bali, santorini, …), die nie durch editorialCities laufen — ein
// Gatter auf eine Menge, die sie nicht beschreibt, zoege Seiten die Alternates ab, die sie sehr
// wohl emittieren. Dazu stand hier, die Ausnahme koste „~2k travel URLs".
//
// GEMESSEN AM 10.10.2026 gegen die Produktion: die vier Dateien localized-<lang>-travel-{0,1}
// fuehren je 4.117 best-time-Eintraege, zusammen 16.468 — nicht 2.000. Von 122 systematischen
// Stichproben unter /ja/best-time-to-visit/ antworteten 78 mit `noindex, follow`, also 63,9 %
// und rund 10.500 URLs, die die DATEI zum Crawl einlaedt und die SEITE zurueckweist. Das sind
// 7,4 % des gesamten Sitemap-Bestands (142.122 eindeutige URLs) und rund 15 % des
// noindex-Eimers der Search Console (70.151). Die Ausnahme war als kleine Unschaerfe gedacht
// und war der groesste Einzeldefekt dieser Datei.
//
// Aufgeloest wird sie NICHT dadurch, dass die kuratierten Ziele doch durch editorialCities
// laufen, sondern dadurch, dass die Frage fuer sie BEANTWORTET statt uebersprungen wird:
// resolveBestTime loest einen Alias ueber `asDest` mit `pop: Number.MAX_SAFE_INTEGER` auf, die
// Seite haelt ihn also in JEDER Sprache fuer indexierbar. Genau das sagt VACATION_BEST_TIME_SLUGS
// unten — kein Schaetzwert, sondern dieselbe Menge, die die Liste oben einspeist.
const LOCALIZED_FLOOR_SLUG_VERTICAL = /^\/(?:climate|climate-risk|best-time-to-visit)\/(?!continent\/|country\/)([^/]+)/;

/** Die kuratierten Urlaubsziele aus VACATION_ALIASES — exakt die Menge, die `vacationSlugs()`
 *  weiter oben in die travel-Liste schiebt, und exakt die, die `vacationAlias()` in
 *  `resolveBestTime` VOR jedem Ortsnachschlag aufloest. Fuer sie kennt die Seite keine
 *  Bevoelkerungsschranke (pop = MAX_SAFE_INTEGER), also darf die Datei ihnen auch keine
 *  auferlegen: ihr Cluster bleibt vollstaendig. */
const VACATION_BEST_TIME_SLUGS: ReadonlySet<string> = new Set(vacationSlugs());

/**
 * Are this URL's `/<lang>/` twins indexable? Mirrors cityDataRobotsLang for the families that
 * carry a localized population floor, and answers `true` for everything else (hubs, curated
 * entities, compare pairs, the primary /weather/ tree — none of which gate localized twins
 * differently from English).
 *
 * Without this the sitemap advertised alternates the PAGE refuses to declare: cityHreflang now
 * strips them on-page, so leaving the sitemap untouched would just move the contradiction from
 * "page vs. reality" to "sitemap vs. page" — and Google reads both.
 */
async function localizedTwinsIndexable(path: string): Promise<boolean> {
  const prefix = LOCALIZED_FLOOR_CITY_VERTICALS.find((v) => path.startsWith(v));
  if (prefix) {
    const rest = path.slice(prefix.length);
    // Exactly <country>/<city>: anything else under these prefixes is not a city page these
    // sets describe, so leave its cluster alone rather than guess.
    if (rest.split("/").length !== 2) return true;
    await buildCategories();
    return cachedLocalizedTwinPaths!.has(`/weather/${rest}`);
  }
  const m = LOCALIZED_FLOOR_SLUG_VERTICAL.exec(path);
  if (m) {
    // Das kuratierte Ziel zuerst, und NUR unter /best-time-to-visit/: `bali` steht weder in der
    // climate- noch in der climate-risk-Liste, und ein Ortsslug, der zufaellig denselben Namen
    // traegt, soll dort weiter an editorialCities gemessen werden.
    if (path.startsWith("/best-time-to-visit/") && VACATION_BEST_TIME_SLUGS.has(m[1])) return true;
    await buildCategories();
    return cachedLocalizedTwinSlugs!.has(m[1]);
  }
  return true;
}

/**
 * Ist der `/<lang>/`-Zwilling dieser URL in DIESER EINEN Sprache indexierbar?
 *
 * `localizedTwinsIndexable` beantwortet die Frage fuer alle Sprachen zugleich (500k-Schranke).
 * Seit dem 02.10.2026 reicht das nicht mehr: eine Stadt zwischen 50k und 500k ist in der Sprache
 * ihres eigenen Landes indexierbar und in den uebrigen 32 nicht. Diese Funktion ist das
 * Sitemap-Gegenstueck zu `cityHreflang` — beide muessen dieselbe Antwort geben, sonst widerspricht
 * die Datei der Seite, und Google liest beide.
 *
 * Die 500k-Antwort bleibt der erste Zweig: was ohnehin fuer alle Sprachen gilt, braucht keinen
 * Laendervergleich.
 */
async function localizedTwinIndexableForLang(path: string, lang: string): Promise<boolean> {
  if (await localizedTwinsIndexable(path)) return true;
  // Die MICRO-NICHE-Familie steht zwar in LOCALIZED_FLOOR_CITY_VERTICALS, hat die
  // Sprache-vor-Ort-Ausnahme aber ausdruecklich NICHT (microNicheGate, dort begruendet: die drei
  // Ansichten sind stillgelegt). Ohne diese Zeile wuerde die Sitemap fuer sie Alternates bewerben,
  // die die Seite als noindex beantwortet — genau der Widerspruch zwischen Datei und Seite, gegen
  // den localizedTwinsIndexable ueberhaupt geschrieben wurde.
  if (MICRO_NICHE_PREFIXES.some((v) => path.startsWith(v))) return false;
  const prefix = LOCALIZED_FLOOR_CITY_VERTICALS.find((v) => path.startsWith(v));
  if (prefix) {
    const rest = path.slice(prefix.length);
    const parts = rest.split("/");
    if (parts.length !== 2) return false;
    await buildCategories();
    // Die 50k-Schranke zuerst, der Laendervergleich danach: ein Ort, der die englische Schranke
    // nicht besteht, ist in KEINER Sprache indexierbar, auch nicht in seiner eigenen.
    if (!cachedSecondaryTwinPaths!.has(`/weather/${rest}`)) return false;
    return langMatchesCountry(lang, countryCcFromSlug(parts[0]));
  }
  const m = LOCALIZED_FLOOR_SLUG_VERTICAL.exec(path);
  if (m) {
    await buildCategories();
    const cc = cachedEditorialSlugCc!.get(m[1]);
    return cc ? langMatchesCountry(lang, cc) : false;
  }
  return false;
}

export async function sitemapHreflang(path: string, siteUrl: string): Promise<Record<string, string> | null> {
  const cluster = await hreflangCluster(path, siteUrl);
  // Der Floor wird am ENGLISCHEN Pfad entschieden, auch wenn hier ein /<lang>-Zwilling ankommt:
  // die Praefixe in LOCALIZED_FLOOR_* beschreiben /climate/…, nicht /ja/climate/…, und ohne das
  // Abstreifen truege der Zwilling einen vollen Cluster, waehrend sein Original auf en +
  // x-default zusammenfaellt. Zwei Antworten ueber dieselbe Seitengruppe — genau die Art
  // Widerspruch, die diese Datei sonst ueberall vermeidet.
  const m = /^\/([a-z]{2})(\/.*)$/.exec(path);
  const forFloor = m && (SEO_LANGS as readonly string[]).includes(m[1]) ? m[2] : path;
  if (!cluster || (await localizedTwinsIndexable(forFloor))) return cluster;
  // Unterhalb der 500k-Schranke faellt der Cluster NICHT mehr pauschal auf die englische
  // Selbstreferenz zusammen: seit dem 02.10.2026 ueberlebt die Sprache des eigenen Landes. Fuer
  // /rain-nowcast/germany/kassel bleiben damit en, x-default und de — denselben Satz emittiert
  // cityHreflang auf der Seite, Datei und <head> bleiben Zeichen fuer Zeichen einig.
  const gated: Record<string, string> = {};
  for (const [lang, href] of Object.entries(cluster)) {
    if (lang === "en" || lang === "x-default" || (await localizedTwinIndexableForLang(forFloor, lang))) gated[lang] = href;
  }
  return gated;
}

async function hreflangCluster(path: string, siteUrl: string): Promise<Record<string, string> | null> {
  // Ein bereits lokalisierter Pfad (/ja/weather/…): sein Cluster IST der seines englischen
  // Originals — dieselbe Seitengruppe, nur ein anderes Mitglied. Seit die localized-*-Kategorien
  // solche Pfade als eigene <loc> fuehren (siehe LOCALIZED_LOC_LANGS), kommen sie hier an; ohne
  // diese Zeile fiele jeder von ihnen bis zum `localizable`-Fallback durch und stuende ohne
  // Alternates in der Datei — also genau der Fehler, den die Aufnahme beheben soll.
  //
  // Die Vorgabe verlangt fuer reziproke Cluster ausdruecklich, dass JEDE Sprachversion denselben
  // vollstaendigen Satz fuehrt, sich selbst eingeschlossen. Genau das liefert die Delegation.
  {
    const m = /^\/([a-z]{2})(\/.*)$/.exec(path);
    if (m && (SEO_LANGS as readonly string[]).includes(m[1])) return hreflangCluster(m[2], siteUrl);
  }
  // Homepage: pass the EMPTY EN path (not "/"), so the alternates are `${siteUrl}` and
  // `${siteUrl}/<lang>` — matching the `/` route's on-page cluster exactly. pathHreflang("/")
  // would append a trailing slash (`${siteUrl}/de/`) and desync from the page.
  if (path === "/") return pathHreflang("", siteUrl);
  if (LOCALIZED_STATIC_HUBS.has(path)) return pathHreflang(path, siteUrl);
  // Secondary-vertical hub roots (/mountain-weather, /rain-nowcast, …): gate on the hub's OWN
  // isViewTranslated("<view>") set, mirroring each page's generateMetadata cluster exactly. Checked
  // here (exact match) before the GLOBAL_CITY_VERTICALS prefix rule, which only matches /<vertical>/<city>.
  {
    const hubView = SECONDARY_HUB_VIEW[path];
    if (hubView) return localizedHreflang(path, siteUrl, (l) => isViewTranslated(hubView, l));
  }
  // Per-country weather-records HUB root (distinct from the /weather-records/<country> leaves below):
  // its cluster is translated exactly where the leaves are (matches weatherRecordsHubMetadata).
  if (path === "/weather-records")
    return localizedHreflang(path, siteUrl, (l) => l !== "en" && hasWeatherRecordsLocale(l));
  // Per-city global-coverage verticals. Prefix-match — none of these prefixes collide with the
  // more-specific rules below (e.g. "/air-quality/" ≠ "/air-quality-history/", "/mountain-weather/"
  // ≠ "/mountains/"), so evaluating them first is safe and mirrors the uniform on-page cluster.
  if (GLOBAL_CITY_VERTICALS.some((v) => path.startsWith(v))) return pathHreflang(path, siteUrl);
  if (path === "/beach-weather" || path === "/ski-weather" || path === "/best-time-to-visit")
    return localizedHreflang(path, siteUrl, hasHubLocale);
  if (path.startsWith("/beach-weather/")) return localizedHreflang(path, siteUrl, hasBeachLocale);
  if (path.startsWith("/ski-weather/")) return localizedHreflang(path, siteUrl, hasSkiLocale);
  if (path.startsWith("/best-time-to-visit/"))
    return localizedHreflang(path, siteUrl, hasBestTimeLocale);
  // Climate-change sub-pages (/climate/<city>/{future,temperature-change,heat-risk,rainfall-change}):
  // gate on the translated-locale set so a language is listed only once its native dictionary lands
  // (matches the on-page localizedHreflang cluster). The bare /climate/<city> parent is handled by
  // the rule just below it.
  if (/^\/climate\/[^/]+\/(future|temperature-change|heat-risk|rainfall-change)$/.test(path))
    return localizedHreflang(path, siteUrl, hasClimateLocale);
  // Bare per-city climate page (/climate/<city>): gate on its OWN translated-locale set, so a
  // language is advertised only once its native copy lands (matches climateCityMetadata). Placed
  // after the change-sub-page rule so the 3-segment paths above match first.
  if (/^\/climate\/[^/]+$/.test(path)) return localizedHreflang(path, siteUrl, hasClimateCityLocale);
  // Per-country live weather-extremes ranking (/weather-records/<country>): gate on its OWN
  // translated-locale set so a language is advertised only once its native records.* copy lands
  // (matches weatherRecordsMetadata).
  if (/^\/weather-records\/[^/]+$/.test(path)) return localizedHreflang(path, siteUrl, hasWeatherRecordsLocale);
  // Per-country official warnings (/severe-weather/<country>): gate on hasSevereLocale so a language
  // is advertised only once its native severe.* chrome lands (matches countryWarningsMetadata).
  if (/^\/severe-weather\/[^/]+$/.test(path)) return localizedHreflang(path, siteUrl, hasSevereLocale);
  // Per-city weather-history (/weather-history/<country>/<city>): gate on hasHistoryLocale. Exclude
  // the /<date> leaves (those are noindex + never in the sitemap).
  if (/^\/weather-history\//.test(path) && !/\/\d{4}-\d{2}-\d{2}$/.test(path)) return localizedHreflang(path, siteUrl, hasHistoryLocale);
  // Per-city long-range forecast (/long-range-forecast/<country>/<city>): gate on hasLongRangeLocale.
  if (/^\/long-range-forecast\/[^/]/.test(path)) return localizedHreflang(path, siteUrl, hasLongRangeLocale);
  // Per-airport aviation page (/airport-weather/<iata>): gate on hasAirportLocale.
  if (/^\/airport-weather\/[^/]+$/.test(path)) return localizedHreflang(path, siteUrl, hasAirportLocale);
  // Per-city weather FAQ (/faq/<country>/<city>): gate on hasFaqCityLocale.
  if (/^\/faq\//.test(path)) return localizedHreflang(path, siteUrl, hasFaqCityLocale);
  // Per-pair weather-compare (/weather-compare/<a>-vs-<b>): the `cmp.*` copy ships in every
  // language, so the full cluster applies (localizedHreflang + hasCompareLocale). The bare
  // /weather-compare hub is handled by localizableSet below (no `-vs-`, so it won't match).
  if (/^\/weather-compare\/[^/]+-vs-[^/]+$/.test(path)) return localizedHreflang(path, siteUrl, hasCompareLocale);
  // Live weather-news topic pages (/weather-news/<topic>): gate on the translated-locale set so a
  // language is advertised only once its native news.* chrome/metadata lands (matches
  // weatherNewsMetadata).
  // The hub (/weather-news) — a native localized twin per news-locale, same gate as its topics.
  if (path === "/weather-news") return localizedHreflang(path, siteUrl, hasNewsLocale);
  // The airport directory hub gates on its OWN authored copy (airport-hub-locales), which is a
  // smaller set than the per-airport table — a language is advertised only once the hub itself
  // reads natively, not merely because the detail pages do.
  if (path === "/airport-weather" || path.startsWith("/airport-weather/country/")) {
    return localizedHreflang(path, siteUrl, hasAirportHubLocale);
  }
  // The outdoor hub gates on its OWN authored copy, which is a different set from the per-city
  // outdoor.* dictionary the sub-pages use.
  if (path === "/outdoor-weather") return localizedHreflang(path, siteUrl, hasOutdoorHubLocale);
  if (/^\/weather-news\/[^/]+$/.test(path)) {
    // Region topics advertise only the locales they author (German states: en+de; Dutch provinces:
    // en+nl+de); nationals the full news-locale cluster. Gate per-topic so the sitemap matches each
    // page's generateMetadata exactly.
    const topic = path.slice("/weather-news/".length);
    return isBundeslandNewsSlug(topic)
      ? localizedHreflang(path, siteUrl, bundeslandLocalePredicate(topic))
      : localizedHreflang(path, siteUrl, hasNewsLocale);
  }
  // Per-city outdoor activity scores (/outdoor-weather/<country>/<city>): gate on its OWN
  // translated-locale set so a language is advertised only once its native outdoor.* copy lands
  // (matches outdoorWeatherMetadata).
  if (path.startsWith("/outdoor-weather/")) return localizedHreflang(path, siteUrl, hasOutdoorLocale);
  // Air-quality-history gates on its OWN authored-translation set (AIR_HISTORY_TRANSLATED):
  // untranslated languages canonicalise back to English, so only English (+ x-default) and the
  // authored locales are advertised — mirroring exactly the page's generateMetadata cluster.
  if (path.startsWith("/air-quality-history/")) return airHistoryLanguages(path, siteUrl);
  // Flood-risk / river-weather gate on their OWN authored-translation set (FLOOD_TRANSLATED):
  // untranslated languages canonicalise back to English, so only English (+ x-default) and the
  // authored locales are advertised — mirroring each page's generateMetadata cluster exactly.
  if (path.startsWith("/flood-risk/") || path.startsWith("/river-weather/")) return floodLanguages(path, siteUrl);
  // Per-summit /mountains pages gate on SUMMIT_TRANSLATED (English + authored translations only),
  // mirroring each page's generateMetadata cluster exactly.
  if (path === "/mountains" || path.startsWith("/mountains/")) return summitLanguages(path, siteUrl);
  // Named surf breaks (hub + detail) gate on their OWN translated-locale set (hasSurfSpotLocale):
  // English (+ x-default) always, plus each language whose native surfspot.* copy has landed — so
  // the sitemap cluster matches each page's on-page hreflang exactly and grows as translations ship.
  if (path === "/surf-spots" || path.startsWith("/surf-spots/")) return localizedHreflang(path, siteUrl, hasSurfSpotLocale);
  // ── Die Zeitfenster-Varianten (/weather/<land>/<ort>/{tomorrow,weekend,14-days,hourly}) ──────
  //
  // Sie fielen bis zum 27.09.2026 durch bis auf die Zeile darunter, und `localizable` enthaelt nur
  // die NACKTEN Stadtpfade — also gab es fuer jede Variante `null`. Gemessen an der Live-Sitemap:
  // variants-0 3.992 URLs / 0 Alternate, variants-1 704 / 0, waehrend climate-0 bei 100 % steht.
  //
  // Die Seite sagt das Gegenteil: app/(en)/weather/[...slug]/page.tsx setzt fuer eine indexierbare
  // Variante `languages: pathHreflang(`${basePath}/${variant}`, SITE_URL)` — den VOLLEN Cluster,
  // mit dem Kommentar „all SEO languages carry variant copy, so no alternate 404s". Live
  // nachgemessen am 27.09.: /weather/france/paris/14-days UND /ja/weather/france/paris/14-days
  // liefern beide 35 <link rel=alternate>, beide self-canonical, beide `index`.
  //
  // Damit widersprach die Sitemap dem, was dieselbe Datei drei Zeilen weiter oben als ihren Zweck
  // angibt („Mirrors EXACTLY the <link rel=alternate hreflang> each page emits"). Betroffen waren
  // ~160.000 lokalisierte URLs — und zwar genau die Seitenart, die Bings Nachfrage bedient:
  // 長期天気予報 (Langzeitvorhersage, 1.300 Impressionen, CTR 3,7 %) und 東京 天気 2週間.
  //
  // Kein eigener Floor noetig: die Sitemap fuehrt Varianten erst ab VARIANT_SITEMAP_MIN_POP
  // (500.000), also oberhalb jedes lokalisierten Floors, und `sitemapHreflang` laesst den Cluster
  // darunter ohnehin auf en + x-default zusammenfallen. FORECAST_VARIANTS statt einer Literalliste,
  // damit eine fuenfte Variante nicht wieder still durchfaellt.
  if (FORECAST_VARIANTS.some((v) => path.endsWith(`/${v}`)) && /^\/weather\/[^/]+\/[^/]+\/[^/]+$/.test(path))
    return pathHreflang(path, siteUrl);
  return (await localizableSet()).has(path) ? pathHreflang(path, siteUrl) : null;
}

// Back-compat: the flat non-city list (all categories concatenated) + its chunk count.
// Kept so existing importers/tests keep working; the sitemap routes use the categories.
export async function nonCityPaths(): Promise<string[]> {
  return (await buildCategories()).flatMap((c) => c.build());
}

export async function nonCityChunkCount(): Promise<number> {
  return Math.max(1, Math.ceil((await nonCityPaths()).length / CHUNK));
}
