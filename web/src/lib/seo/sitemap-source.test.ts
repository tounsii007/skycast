import { describe, it, expect, vi } from "vitest";
import { cacheSet, __clearKvMem } from "@/lib/server/kv-cache";
import { NEWS_MIN_ROWS, newsRankingKey } from "./news-ranking";
import { surfCoveragePaths } from "./surf-coverage";
import { SUPPRESSED_CATEGORIES, COMPARE_PICKS_SITEMAP_CAP, isNoindexPath } from "./search-surface";
import { airportCountryFromSlug, airportCountryMetadata } from "@/components/seo/AirportHubView";
import { indexableAirportCountryCodes } from "./airports";
import { countrySlugFromCode } from "@/lib/slug";

// sitemap-source now streams its category source arrays from the Java-primary lib/db/seo.
// Mock it with small fixtures: these tests verify the category/chunk MATHS + hreflang routing,
// not the data source. Every category comes out non-empty and deduped.
// The cities the per-city vertical cases below are written against. BIG clears the LOCALIZED
// floor (500k) — its /<lang>/ twins index, so the sitemap advertises them; SMALL sits between the
// English floor (50k) and the localized one — the English page indexes, every twin is
// `noindex, follow`, so no alternate may be advertised. Both are real shapes: "secu" is a
// Romanian village that the 50k-floor query returns via the admin-seat exemption.
const BIG_CITY_PATHS = [
  "/weather/romania/bucharest",
  "/weather/germany/berlin",
  "/weather/austria/innsbruck",
  "/weather/spain/seville",
  "/weather/france/lyon",
  "/weather/denmark/esbjerg",
  "/weather/greece/athens",
  "/weather/italy/rome",
  "/weather/germany/munich",
  "/weather/poland/warsaw",
];
const SMALL_CITY_PATHS = ["/weather/romania/secu"];

vi.mock("@/lib/db/seo", () => ({
  allCountrySlugs: async () => ["germany", "france"],
  cityCounts: async () => ({ DE: 100, FR: 100 }),
  topCityPaths: async (n: number) =>
    Array.from({ length: Math.min(n, 50) }, (_, i) => `/weather/germany/city${i}`),
  // Honour minPop: the 500k call (LOCALIZED_SECONDARY_MIN_POP) must return a STRICTLY smaller set
  // than the 50k one, or the localized-floor gate is untested — every path would look eligible.
  //
  // Und `strict` ebenfalls. Der Mock hat das dritte Argument bis zum 02.10.2026 verschluckt,
  // obwohl die Quelle an drei Stellen betont, dass es tragend ist („STRICT is load-bearing, not
  // decoration"): ohne Ausnahme liefert die Abfrage alle ~46k Verwaltungssitze unabhaengig von
  // ihrer Einwohnerzahl. Genau das beschreibt der Kopfkommentar oben fuer „secu" — ein
  // rumaenisches Dorf, das nur ueber die Sitz-Ausnahme in die 50k-Liste geraet. Solange der Mock
  // das nicht abbildet, sieht jede Pruefung, die auf STRIKT baut, eine Welt ohne Sitze und
  // bestaetigt sich selbst.
  cityPathsAbovePop: async (minPop: number, cap: number, strict?: boolean) => {
    const base = Array.from({ length: Math.min(cap, 30) }, (_, i) => `/weather/germany/city${i}`);
    if (minPop >= 500_000) return [...base, ...BIG_CITY_PATHS].slice(0, cap);
    // Nur die NICHT-strikte 50k-Abfrage traegt den Sitz mit.
    return strict
      ? [...base, ...BIG_CITY_PATHS].slice(0, cap)
      : [...base, ...BIG_CITY_PATHS, ...SMALL_CITY_PATHS].slice(0, cap);
  },
  // Three tiers, because the /climate + /climate-risk slug gate needs all three to be testable:
  // city0 is sub-threshold (1k → not in editorialCities at all, so no cluster); city1–14 clear the
  // localized floor (full cluster); city15+ sit between the two floors (English page indexes, twins
  // are noindex → en + x-default only).
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 30) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i, lon: i,
      pop: i === 0 ? 1_000 : i < 15 ? 1_000_000 - i : 100_000 - i,
      slug: `city${i}`,
    })),
  // compare-pairs (imported by sitemap-source for the compare categories) also reads these:
  primaryCityPerCountry: async () =>
    [{ name: "Berlin", countryCode: "DE", lat: 52, lon: 13, pop: 3_000_000, slug: "berlin" }],
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 20) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: i, lon: i, pop: 100_000 - i, slug: `${cc.toLowerCase()}-city${i}`,
    })),
  looseCitySlug: async (c: { slug: string }) => c.slug,
  regionHubPaths: async () => ["/weather/germany/bavaria", "/weather/france/normandy"],
  shadowedCityPaths: async () => ["/weather/germany/hesse/friedberg", "/weather/united-states/west-virginia/charleston"],
  // compare-pairs injects curated holiday destinations (Ibiza, Santorini, …) whose population sits
  // below the pop scan, resolving each bare slug against the store first. It gained that dependency
  // after this mock was written, so every test in this file died on "No resolveBareSlug export is
  // defined on the @/lib/db/seo mock" — 16 failures with one cause. Returning null models "the
  // curated slug is not in the store", which keeps the pairs deterministic here; the injection
  // branch itself is covered by compare-pairs.test.ts against its own fixtures.
  resolveBareSlug: async () => null,
}));

import {
  sitemapHreflang, categoryChunkCount, nonCityCategories, nonCityPaths, nonCityChunkCount, __resetCategoryMemo,
  LOCALIZED_LOC_LANGS,
  CHUNK, STATIC, NEWS_TOPICS, NEWS_COLD_FLOOR,
} from "./sitemap-source";
import {
  REPORTED_CATEGORY,
  REPORTED_CLIMATE,
  REPORTED_MISSING,
  REPORTED_NO_HOME,
  REPORTED_VARIANTS,
} from "./sitemap-reported";
import { sitemapReady } from "./sitemap-gate";
import { pathHreflang, localizedHreflang } from "./i18n-seo";
import { hasBeachLocale } from "./beach-i18n";
import { hasSkiLocale } from "./ski-i18n";
import { hasBestTimeLocale } from "./best-time-i18n";
import { hasHubLocale } from "./hub-i18n";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { getBundeslandTopic, bundeslandNativeLocales } from "./bundesland-news";

const URL = "https://weathervio.com";

describe("sitemapHreflang — routes each path to the RIGHT locale gate", () => {
  const cases: Array<[string, (l: string) => boolean]> = [
    ["/weather-widget", () => true],
    ["/beach-weather", hasHubLocale],
    ["/ski-weather", hasHubLocale],
    ["/best-time-to-visit", hasHubLocale],
    ["/beach-weather/malibu", hasBeachLocale],
    ["/ski-weather/zermatt", hasSkiLocale],
    ["/best-time-to-visit/bali", hasBestTimeLocale],
  ];

  it.each(cases)("%s uses the matching gate and self-references en/x-default", async (path, gate) => {
    const h = (await sitemapHreflang(path, URL))!;
    expect(h).not.toBeNull();
    expect(h["x-default"]).toBe(`${URL}${path}`);
    expect(h["en"]).toBe(`${URL}${path}`);
    for (const [lang, url] of Object.entries(h)) {
      if (lang === "x-default" || lang === "en") continue;
      expect(gate(lang), `${path} listed ${lang} but its gate rejects it`).toBe(true);
      expect(url).toBe(`${URL}/${lang}${path}`);
    }
  });

  it("distinguishes the hub root from its detail pages by locale set", async () => {
    const rootLangs = Object.keys((await sitemapHreflang("/beach-weather", URL))!).sort();
    const detailLangs = Object.keys((await sitemapHreflang("/beach-weather/malibu", URL))!).sort();
    expect(rootLangs).toContain("x-default");
    expect(detailLangs).toContain("x-default");
  });

  // ── Regression 27.09.2026: die Zeitfenster-Varianten trugen GAR KEINEN Cluster ───────────────
  //
  // Gemessen an der Live-Sitemap: variants-0 3.992 URLs / 0 Alternate, variants-1 704 / 0 — gegen
  // climate-0 mit 100 %. Ursache: keine Regel traf, und `localizable` kennt nur die NACKTEN
  // Stadtpfade, also gab es `null`.
  //
  // Die Seite sagt das Gegenteil (app/(en)/weather/[...slug]/page.tsx): fuer eine indexierbare
  // Variante `languages: pathHreflang(`${basePath}/${variant}`, SITE_URL)`, also der VOLLE Cluster.
  // Live gegengemessen: /weather/france/paris/14-days = 35 <link rel=alternate>.
  //
  // Der Test prueft die Gleichheit mit der NACKTEN Stadtseite, nicht eine Zahl: eine neue
  // SEO-Sprache soll hier nichts rot machen, ein wieder verlorener Cluster schon.
  describe("Zeitfenster-Varianten tragen denselben Cluster wie ihre Stadtseite", () => {
    const CITY = "/weather/france/paris";

    it.each(["tomorrow", "weekend", "14-days", "hourly"])("/%s", async (variant) => {
      const path = `${CITY}/${variant}`;
      const h = (await sitemapHreflang(path, URL))!;
      expect(h, `${variant} fiel wieder auf null durch`).not.toBeNull();
      // Der Anker ist pathHreflang — das ist WOERTLICH der Ausdruck, den die Route fuer eine
      // indexierbare Variante in `alternates.languages` schreibt. Damit prueft der Test die
      // Gleichheit von Seite und Sitemap und nicht eine Sprachzahl, die bei der naechsten
      // SEO-Sprache faellig waere.
      expect(h).toEqual(pathHreflang(path, URL));
      expect(h["x-default"]).toBe(`${URL}${path}`);
      expect(h["en"]).toBe(`${URL}${path}`);
      // Jeder Alternate zeigt auf die VARIANTE, nicht auf die nackte Stadt.
      for (const [lang, url] of Object.entries(h)) {
        if (lang === "x-default" || lang === "en") continue;
        expect(url).toBe(`${URL}/${lang}${path}`);
      }
    });

    it("greift nicht auf Pfade, die nur so aussehen", async () => {
      // Ein Ort, der „hourly" heisst, ist eine STADT (drei Segmente), keine Variante. Der
      // Varianten-Zweig verlangt VIER, also darf er hier nicht anschlagen — sonst bekaeme eine
      // Stadt ohne lokalisierte Zwillinge einen vollen Cluster angedichtet.
      const cityNamedLikeAVariant = await sitemapHreflang("/weather/united-states/hourly", URL);
      expect(cityNamedLikeAVariant).toBeNull();

      // Vier Segmente, aber das letzte ist keine Variante (Form eines gleichnamigen Zweitorts) →
      // ebenfalls nicht. Bewusst ein Pfad, den der Mock NICHT als shadowed city fuehrt: sonst
      // bekaeme er seinen Cluster legitim ueber localizableSet und der Test bewiese nichts ueber
      // den Varianten-Zweig.
      expect(await sitemapHreflang("/weather/germany/hesse/kein-zwilling-im-mock", URL)).toBeNull();

      // BEKANNTE GRENZE, hier festgehalten statt wegkonstruiert: ein ZWEITORT, der exakt
      // "tomorrow"/"weekend"/"14-days"/"hourly" hiesse, naehme den Zweig faelschlich. Das bleibt
      // folgenlos, weil "shadowed-cities" in SUPPRESSED_CATEGORIES steht und solche Pfade damit
      // ohnehin in keiner Sitemap landen. Faellt diese Unterdrueckung je weg, gehoert hier eine
      // echte Zugehoerigkeitspruefung hin — dann schlaegt diese Zusicherung an.
      expect(SUPPRESSED_CATEGORIES.has("shadowed-cities")).toBe(true);
    });
  });

  // Regression: the homepage and the fully-localized static hubs used to fall through to `null`,
  // so the sitemap shipped the site's most authoritative URLs with no hreflang — the one place
  // Google most needs it to serve a searcher their own-language result instead of the English root.
  it("homepage carries the full cluster at the BARE path (no trailing slash)", async () => {
    const h = (await sitemapHreflang("/", URL))!;
    expect(h).not.toBeNull();
    // en + x-default point at the bare origin, never `${URL}/` — matching the `/` route on-page.
    expect(h["x-default"]).toBe(URL);
    expect(h["en"]).toBe(URL);
    expect(h["de"]).toBe(`${URL}/de`);
    // Every SEO language present, none with a stray trailing slash.
    for (const [lang, url] of Object.entries(h)) {
      if (lang === "x-default" || lang === "en") continue;
      expect(url).toBe(`${URL}/${lang}`);
    }
  });

  it.each(["/weather-map", "/travel-weather", "/weather-countries", "/climate-risk", "/about", "/contact"])(
    "static hub %s carries the full pathHreflang cluster (was null before)",
    async (path) => {
      const h = (await sitemapHreflang(path, URL))!;
      expect(h).not.toBeNull();
      expect(h["x-default"]).toBe(`${URL}${path}`);
      expect(h["en"]).toBe(`${URL}${path}`);
      expect(h["de"]).toBe(`${URL}/de${path}`);
    },
  );

  // The /climate, /weather-history, /flood-risk, /river-weather hubs USED to stay null because their
  // EN page emitted no on-page hreflang. Their EN layout now uses the same localizedViewMetadata
  // builder as the /<lang>/ twins (33/33 languages natively translated), so the on-page cluster is
  // the full pathHreflang set — and the sitemap must now advertise the same reciprocal cluster.
  it.each(["/climate", "/weather-history", "/flood-risk", "/river-weather"])(
    "newly-reciprocal bare hub %s carries the full pathHreflang cluster (was null before)",
    async (path) => {
      const h = (await sitemapHreflang(path, URL))!;
      expect(h).not.toBeNull();
      expect(h["x-default"]).toBe(`${URL}${path}`);
      expect(h["en"]).toBe(`${URL}${path}`);
      expect(h["de"]).toBe(`${URL}/de${path}`);
      // Every SEO language present at /<lang><path> — matching the on-page localizedViewMetadata
      // cluster exactly (and NOT intercepted by the per-city /<family>/<…> rules below it).
      expect(h["ja"]).toBe(`${URL}/ja${path}`);
    },
  );

  // /air-quality and /pollen: fully-localized hub roots (33/33) whose EN layout now uses
  // localizedViewMetadata. They were absent from the sitemap entirely; now listed in STATIC and,
  // via LOCALIZED_STATIC_HUBS, carrying the full reciprocal cluster. The exact-match rule wins over
  // the "/air-quality/" & "/pollen/" per-city GLOBAL_CITY_VERTICALS prefix rule (bare hub, no segment).
  it.each(["/air-quality", "/pollen"])(
    "fully-localized hub root %s is in STATIC and carries the full pathHreflang cluster",
    async (path) => {
      expect(STATIC.map((s) => s.path)).toContain(path);
      const h = (await sitemapHreflang(path, URL))!;
      expect(h).not.toBeNull();
      expect(h["x-default"]).toBe(`${URL}${path}`);
      expect(h["en"]).toBe(`${URL}${path}`);
      expect(h["de"]).toBe(`${URL}/de${path}`);
      expect(h["ja"]).toBe(`${URL}/ja${path}`);
    },
  );

  // Guard the boundary: the bare /air-quality hub must NOT be captured by the /air-quality-history/
  // rule, and the per-city /air-quality/<…> form still resolves via the global-vertical prefix rule.
  it("bare /air-quality hub is distinct from its per-city and -history forms", async () => {
    const hub = (await sitemapHreflang("/air-quality", URL))!;
    expect(hub["x-default"]).toBe(`${URL}/air-quality`);
    const city = (await sitemapHreflang("/air-quality/romania/bucharest", URL))!;
    expect(city["x-default"]).toBe(`${URL}/air-quality/romania/bucharest`);
  });

  // Secondary per-city verticals with global coverage: each emits the full uniform cluster on-page
  // and has a localized twin, but shipped with null sitemap hreflang until now.
  it.each([
    "/air-quality/romania/bucharest",
    "/solar-weather/germany/berlin",
    "/mountain-weather/austria/innsbruck",
    "/heat-stress/spain/seville",
    "/farming-weather/france/lyon",
    "/wind-energy/denmark/esbjerg",
    "/fire-weather/greece/athens",
    "/uv-index/italy/rome",
    "/soaring-weather/germany/munich",
    "/forecast-confidence/poland/warsaw",
    "/pollen/romania/bucharest",
  ])("global-coverage vertical %s carries the full pathHreflang cluster", async (path) => {
    const h = (await sitemapHreflang(path, URL))!;
    expect(h).not.toBeNull();
    expect(h["x-default"]).toBe(`${URL}${path}`);
    expect(h["en"]).toBe(`${URL}${path}`);
    expect(h["de"]).toBe(`${URL}/de${path}`);
  });

  // The other side of the same rule. A city between the English floor (50k) and the localized one
  // (500k) has an indexable English page and 33 `noindex, follow` twins, so the sitemap must
  // advertise NO alternate — hreflang is a crawl instruction, and every alternate listed here is a
  // fetch Google spends to discover a page it will never index. Measured live 19.08.2026:
  // /air-quality/pakistan/bhawana shipped 35 alternates, 33 of them noindex.
  it.each([
    "/rain-nowcast/romania/secu",
    "/air-quality/romania/secu",
    "/uv-index/romania/secu",
    "/pollen/romania/secu",
    "/faq/romania/secu",
    "/outdoor-weather/romania/secu",
    "/weather-history/romania/secu",
    "/long-range-forecast/romania/secu",
  ])("%s below the localized floor advertises no /<lang>/ alternate", async (path) => {
    const h = (await sitemapHreflang(path, URL))!;
    expect(h).not.toBeNull();
    expect(Object.keys(h).sort()).toEqual(["en", "x-default"]);
    expect(h["en"]).toBe(`${URL}${path}`);
    expect(h["x-default"]).toBe(`${URL}${path}`);
  });

  // The micro-niche families USED to be excluded from the localized floor, because
  // microNicheRobots gated English and every twin at the same 300k. That made their twins a LOWER
  // bar than the 500k the far broader secondary verticals apply — the inconsistency behind a large
  // share of the "Crawled - currently not indexed" bucket. Since 21.08.2026 microNicheRobots takes
  // the language, so their clusters must collapse at the same point as everyone else's.
  it.each(["/soaring-weather/romania/secu", "/forecast-confidence/romania/secu", "/air-quality-history/romania/secu"])(
    "%s below the localized floor collapses to the English self-reference",
    async (path) => {
      const h = (await sitemapHreflang(path, URL))!;
      expect(Object.keys(h).sort()).toEqual(["en", "x-default"]);
    },
  );

  it.each(["/soaring-weather/germany/berlin", "/forecast-confidence/germany/berlin"])(
    "%s above the localized floor keeps its full cluster",
    async (path) => {
      const h = (await sitemapHreflang(path, URL))!;
      expect(h["de"]).toBe(`${URL}/de${path}`);
    },
  );

  // Sitemap and <head> must not disagree: cityHreflang applies the identical filter on the page.
  it("the localized floor collapses /climate + /climate-risk to English PLUS die Sprache vor Ort", async () => {
    // city20 sits between the two floors; city1 clears the localized one.
    //
    // SEIT 02.10.2026: die Fixture-Staedte tragen countryCode "DE", city20 ist also eine deutsche
    // Stadt von ~100k. Ihre DEUTSCHE Seite indexiert (Sprache vor Ort, 50k-Schranke), ihre
    // japanische nicht — der Cluster faellt daher auf en + x-default + de zusammen statt auf
    // en + x-default. Das ist die Korrektur, nicht ein Leck: cityHreflang filtert auf der Seite
    // identisch, Datei und <head> bleiben einig.
    expect(Object.keys((await sitemapHreflang("/climate/city20", URL))!).sort()).toEqual(["de", "en", "x-default"]);
    expect(Object.keys((await sitemapHreflang("/climate-risk/city20", URL))!).sort()).toEqual(["de", "en", "x-default"]);
    // Die fremde Sprache bleibt im selben Band draussen — der urspruengliche Zweck der Schranke.
    expect((await sitemapHreflang("/climate/city20", URL))!["ja"]).toBeUndefined();
    expect((await sitemapHreflang("/climate-risk/city20", URL))!["fr"]).toBeUndefined();
    expect((await sitemapHreflang("/climate/city1", URL))!["de"]).toBe(`${URL}/de/climate/city1`);
    expect((await sitemapHreflang("/climate-risk/city1", URL))!["de"]).toBe(`${URL}/de/climate-risk/city1`);
    // city0 never reaches the editorial floor at all, so it has no cluster to gate in the first
    // place — null, not a collapsed map. Guards against the gate inventing an entry.
    expect(await sitemapHreflang("/climate-risk/city0", URL)).toBeNull();
  });

  // ── /best-time-to-visit/ — dieselbe Schranke, seit 10.10.2026 ─────────────────────────────
  //
  // Die Vertikale war vom Floor-Gatter ausgenommen, weil ihre Liste neben den editorialCities
  // auch die kuratierten vacationSlugs() fuehrt. Gemessen gegen die Produktion kostete die
  // Ausnahme rund 10.500 URLs, die die Datei bewarb und die Seite mit `noindex, follow`
  // zurueckwies — nicht die „~2k", die der Kommentar dort veranschlagte. Diese beiden Faelle
  // sind die Haelften der Aufloesung, und KEINE darf ohne die andere stehen: ohne den ersten
  // bleibt der Defekt, ohne den zweiten verlieren Bali und Santorini Alternates, die ihre
  // Seite sehr wohl emittiert.
  it("der lokalisierte Floor gilt auch fuer /best-time-to-visit — aber NICHT fuer die kuratierten Ziele", async () => {
    // city20: redaktionelle Stadt zwischen den beiden Schranken (~100k, countryCode "DE").
    // Die deutsche Seite indexiert (Sprache vor Ort), jede fremde nicht.
    expect(Object.keys((await sitemapHreflang("/best-time-to-visit/city20", URL))!).sort())
      .toEqual(["de", "en", "x-default"]);
    expect((await sitemapHreflang("/best-time-to-visit/city20", URL))!["ja"]).toBeUndefined();
    expect((await sitemapHreflang("/best-time-to-visit/city20", URL))!["fr"]).toBeUndefined();
    // city1 raeumt die 500k-Schranke → voller Cluster, nichts faellt weg.
    expect((await sitemapHreflang("/best-time-to-visit/city1", URL))!["de"])
      .toBe(`${URL}/de/best-time-to-visit/city1`);

    // UND DIE GEGENPROBE. `bali` ist ein kuratiertes Ziel: resolveBestTime gibt ihm ueber
    // `asDest` pop = MAX_SAFE_INTEGER, die Seite kennt fuer es also keine Schranke. Sein Cluster
    // muss deshalb Zeichen fuer Zeichen der UNGEGATTERTE sein — nicht „ungefaehr voll", sondern
    // identisch mit dem, was localizedHreflang ohne jede Bevoelkerungsfrage liefert.
    for (const slug of ["bali", "santorini", "mallorca"]) {
      const path = `/best-time-to-visit/${slug}`;
      expect(await sitemapHreflang(path, URL), `${path} darf vom Floor nicht angefasst werden`)
        .toEqual(localizedHreflang(path, URL, hasBestTimeLocale));
    }
    // Die Unter-Hubs traegt die negative Vorschau aus dem Muster heraus — sie sind keine Orte
    // und haben keine Einwohnerzahl, an der man sie messen koennte.
    for (const path of ["/best-time-to-visit/continent/europe", "/best-time-to-visit/country/spain"]) {
      expect(await sitemapHreflang(path, URL), `${path} ist ein Hub, kein Ort`)
        .toEqual(localizedHreflang(path, URL, hasBestTimeLocale));
    }
  });

  // surf-weather used to be excluded from every hreflang family because its sitemap list was an
  // unfiltered rewrite of all top-city paths (~92% noindex live). The list is now pre-filtered to
  // the coastal-proximity set, so it joins the global-vertical rule — and the localized floor
  // applies to it exactly as it does to its siblings. The two halves of that contract:
  it("surf-weather per-city now carries the same cluster as its sibling verticals", async () => {
    const big = await sitemapHreflang("/surf-weather/germany/berlin", URL);
    expect(big!["de"]).toBe(`${URL}/de/surf-weather/germany/berlin`);
    expect(big!["en"]).toBe(`${URL}/surf-weather/germany/berlin`);
    // Between the English floor and the localized one: English only, like every other vertical.
    const small = await sitemapHreflang("/surf-weather/romania/secu", URL);
    expect(Object.keys(small!).sort()).toEqual(["en", "x-default"]);
  });

  // …and the reason that is safe: an inland city never reaches sitemapHreflang, because the
  // coastal filter removed it from the surf list upstream.
  it("the coastal filter keeps inland cities out of the surf list entirely", () => {
    const coastal = surfCoveragePaths();
    expect(coastal.has("/weather/austria/vienna")).toBe(false);
    expect(coastal.has("/weather/germany/passau")).toBe(false);
    expect(coastal.has("/weather/portugal/lisbon")).toBe(true);
    expect(coastal.has("/weather/australia/sydney")).toBe(true);
  });

  // Guard the prefix boundaries: the global-vertical rule must not swallow the more-specific
  // families that gate on their OWN translated-locale set (air-quality-history) or a different
  // vertical entirely (mountains vs mountain-weather).
  it("air-quality-history keeps its own authored-locale gate, not the global rule", async () => {
    const h = await sitemapHreflang("/air-quality-history/romania/bucharest", URL);
    // Its gate may return a subset or (in this fixture) a cluster, but x-default must self-reference
    // the air-quality-HISTORY path, proving the /air-quality/ prefix rule did not capture it.
    if (h) expect(h["x-default"]).toBe(`${URL}/air-quality-history/romania/bucharest`);
  });
});

// ── Die Flughafen-Laenderseiten: beworben nur, was auch indexiert (11.10.2026) ───────────────
//
// Die Kategorie „airports" fuehrt zwei Ebenen: die Flughafenseiten (isIndexableAirport, seit
// 16.09.2026) und das Verzeichnis darueber, /airport-weather/country/<slug>. Die zweite Ebene
// hatte nie ein Tor — bis der AdSense-Pruefcrawl vom 01.10.2026 auf 14 fast leeren Laenderseiten
// landete. Jetzt entscheidet isIndexableAirportCountry, und was diese Funktion sperrt, darf hier
// nicht mehr stehen. Gegen die GEBAUTEN Zeilen geprueft, nicht gegen die Quellfunktion: genau an
// dieser Naht entsteht der haeufigste Defekt dieser Datei (siehe sitemap-gate-parity.test.ts).
describe("airports — die Laenderebene widerspricht ihrer Seite nicht", () => {
  const countryRows = async () => {
    const cat = (await nonCityCategories()).find((c) => c.key === "airports");
    expect(cat, "die Kategorie airports wird nicht gebaut").toBeTruthy();
    return cat!.build().filter((p) => p.startsWith("/airport-weather/country/"));
  };

  it("fuehrt genau die 139 indexierbaren Laender", async () => {
    const rows = await countryRows();
    expect(rows.length).toBe(139);
    expect(new Set(rows).size, "doppelte Zeile").toBe(rows.length);
  });

  it("keine Zeile, deren Seite noindex sagt", async () => {
    for (const path of await countryRows()) {
      const cc = airportCountryFromSlug(path.split("/").pop()!);
      expect(cc, path).toBeTruthy();
      expect(airportCountryMetadata("en", cc!).robots, path).toBeUndefined();
    }
  });

  it("und keine indexierbare Laenderseite fehlt", async () => {
    const rows = new Set(await countryRows());
    for (const cc of indexableAirportCountryCodes()) {
      expect(rows.has(`/airport-weather/country/${countrySlugFromCode(cc)}`), cc).toBe(true);
    }
  });

  it("der Rest ist aus der Sitemap verschwunden, nicht aus dem Netz (aruba, singapore)", async () => {
    const rows = new Set(await countryRows());
    for (const slug of ["aruba", "antarctica", "singapore", "malta", "monaco"]) {
      expect(rows.has(`/airport-weather/country/${slug}`), slug).toBe(false);
      // Die Seite selbst bleibt aufloesbar — gesperrt ist der Index, nicht die URL.
      expect(airportCountryFromSlug(slug), slug).toBeTruthy();
    }
  });
});

describe("categoryChunkCount — chunk boundary maths", () => {
  it("returns 0 for an unknown category key", async () => {
    expect(await categoryChunkCount("does-not-exist")).toBe(0);
  });

  it("returns at least 1 chunk for every real category", async () => {
    for (const c of await nonCityCategories()) {
      expect(await categoryChunkCount(c.key)).toBeGreaterThanOrEqual(1);
    }
  });

  it("matches ceil(len / CHUNK) for each category (never splits wrong at a 25k boundary)", async () => {
    for (const c of await nonCityCategories()) {
      const len = c.build().length;
      expect(await categoryChunkCount(c.key)).toBe(Math.max(1, Math.ceil(len / CHUNK)));
    }
  });

  it("keeps every chunk within Google's 50k-URL cap", async () => {
    for (const c of await nonCityCategories()) {
      const perChunk = c.build().length / (await categoryChunkCount(c.key));
      expect(perChunk).toBeLessThanOrEqual(CHUNK);
    }
    expect(CHUNK).toBeLessThanOrEqual(50_000);
  });

  it("nonCityChunkCount equals ceil(total / CHUNK)", async () => {
    expect(await nonCityChunkCount()).toBe(Math.max(1, Math.ceil((await nonCityPaths()).length / CHUNK)));
  });
});

// ── Die localized-<lang>-<basis>-Familie (27.09.2026) ────────────────────────────────────────
//
// Bing zaehlt einen <xhtml:link>-Alternate nicht als eingereicht: 22 der 50 einsehbaren
// „Important pages missing in sitemaps" waren genau das. Diese Familie fuehrt die Zwillinge der
// vier Sprachen mit belegter Bing-Nachfrage als eigene <loc>.
//
// Was hier NICHT geprueft wird, weil es nicht geprueft werden kann: ob die Auswahl der vier
// Sprachen richtig ist. Das ist eine Produktentscheidung mit einem Preis (~31.500 URLs je
// Sprache), und sie steht bei LOCALIZED_LOC_LANGS begruendet.
describe("localized-<lang> Kategorien — eigene <loc> fuer die Zwillinge", () => {
  it("fuehrt nur die vier vorgesehenen Sprachen", async () => {
    const keys = (await nonCityCategories()).map((c) => c.key).filter((k) => k.startsWith("localized-"));
    expect(keys.length, "keine einzige localized-Kategorie gebaut").toBeGreaterThan(0);
    for (const k of keys) {
      const lang = /^localized-([a-z]{2})-/.exec(k)?.[1];
      expect(LOCALIZED_LOC_LANGS as readonly string[], `${k} fuehrt eine nicht vorgesehene Sprache`).toContain(lang);
    }
  });

  it("praefixt jeden Eintrag mit SEINER Sprache — und mit keiner anderen", async () => {
    for (const c of await nonCityCategories()) {
      const lang = /^localized-([a-z]{2})-/.exec(c.key)?.[1];
      if (!lang) continue;
      for (const p of c.build()) {
        expect(p.startsWith(`/${lang}/`), `${c.key} enthaelt ${p}`).toBe(true);
        // Kein doppeltes Praefix (/ja/ja/…) — der Fehler, den eine zweite Anwendung erzeugen wuerde.
        expect(p.startsWith(`/${lang}/${lang}/`), `${c.key} hat ${p} doppelt praefixt`).toBe(false);
      }
    }
  });

  it("nennt einen Zwilling nur, wenn die SEITE die Sprache fuehrt", async () => {
    // Die Zugehoerigkeit wird an sitemapHreflang entschieden, nicht an einer zweiten Sprachliste.
    // Also muss jeder gefuehrte Zwilling im Cluster seines englischen Originals stehen — sonst
    // bewerben wir eine Seite, die es in dieser Sprache nicht gibt.
    for (const c of await nonCityCategories()) {
      const lang = /^localized-([a-z]{2})-/.exec(c.key)?.[1];
      if (!lang) continue;
      for (const p of c.build().slice(0, 25)) {
        const en = p.slice(lang.length + 1);
        const cluster = await sitemapHreflang(en, URL);
        expect(cluster?.[lang], `${c.key}: ${en} fuehrt ${lang} gar nicht`).toBe(`${URL}${p}`);
      }
    }
  });

  it("gibt dem Zwilling denselben Cluster wie seinem Original", async () => {
    // Die Vorgabe verlangt fuer reziproke Cluster, dass JEDE Sprachversion denselben
    // vollstaendigen Satz fuehrt, sich selbst eingeschlossen.
    const en = "/weather/germany/city1";
    const enCluster = await sitemapHreflang(en, URL);
    if (!enCluster?.["ja"]) return; // im Mock nicht lokalisiert — dann ist hier nichts zu zeigen
    expect(await sitemapHreflang(`/ja${en}`, URL)).toEqual(enCluster);
  });

  it("laesst den Floor am ENGLISCHEN Pfad entscheiden", async () => {
    // city15+ liegt zwischen den beiden Floors: die englische Seite indexiert, die FREMDsprachigen
    // Zwillinge sind noindex. Der Cluster faellt deshalb auf en + x-default + die Sprache vor Ort
    // zusammen (city15 traegt countryCode "DE") — und zwar fuer den Zwilling genauso wie fuer das
    // Original, sonst widersprechen sich die beiden. DAS ist der eigentliche Gegenstand dieser
    // Pruefung: dass der `/ja/`-Pfad denselben Cluster bekommt wie sein englisches Original, statt
    // seinen eigenen zu erfinden.
    const en = "/climate/city15";
    const enCluster = await sitemapHreflang(en, URL);
    if (!enCluster) return;
    expect(Object.keys(enCluster).sort()).toEqual(["de", "en", "x-default"]);
    expect(enCluster["ja"]).toBeUndefined();
    expect(await sitemapHreflang(`/ja${en}`, URL)).toEqual(enCluster);
  });
});

describe("sitemapHreflang — localizable set branch (dataset)", () => {
  it("returns null for a path that has no localized variants", async () => {
    expect(await sitemapHreflang("/definitely-not-a-localized-path", URL)).toBeNull();
  });

  it("de-dupes: no category lists the same URL twice", async () => {
    for (const c of await nonCityCategories()) {
      const list = c.build();
      expect(new Set(list).size, `${c.key} has duplicate URLs`).toBe(list.length);
    }
  });

  it("never advertises the permanently noindex generic news shell", async () => {
    expect(await nonCityPaths()).not.toContain("/weather-news/weather");
  });

  it("advertises a news topic only once it has actually produced a ranking", async () => {
    // THE OLD CONTRACT WAS "every topic that exists, minus the ones expected to be thin". Measured
    // live on 25.08.2026 that shipped 384 URLs of which 376 served `noindex` — the static
    // inSitemap flag guessed at what the runtime index gate would decide, and guessed wrong for
    // 98% of them. The list is now derived from the same last-known-good ranking cache the page
    // consults, so the two cannot disagree.
    //
    // Nothing is cached in a fresh test process, which is the cold-cache case: the category is
    // EMPTY rather than full of promises the pages will not keep.
    __clearKvMem();
    __resetCategoryMemo();
    const cold = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
    expect(cold, "cold cache → advertise nothing").toEqual([]);

    // Once a topic has a usable ranking on record, it is advertised.
    const rows = Array.from({ length: NEWS_MIN_ROWS }, (_, i) => ({ name: `City ${i}`, value: 20 + i }));
    await cacheSet(`lg:${newsRankingKey("storm-hessen")}`, { at: "2026-08-25T00:00:00.000Z", value: rows }, 3600);
    __resetCategoryMemo();
    const warm = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
    expect(warm).toContain("/weather-news/storm-hessen");
    expect(warm, "a topic with no cached ranking stays out").not.toContain("/weather-news/heatwave-hessen");
    __clearKvMem();
    __resetCategoryMemo();
  });

  it("haelt ein LEERES News-Ergebnis nur kurz fest, ein volles die ganze Viertelstunde", async () => {
    // Der Fall vom 28.08.2026: nach dem Deploy berechneten die frischen Replicas die Kategorien,
    // bevor der Warmer den ersten `lg:news-rank:*`-Zeiger geschrieben hatte. Das leere Ergebnis
    // galt dann fuenfzehn Minuten, und news-0.xml antwortete so lange mit 503 — obwohl die Zeiger
    // nach zwei Minuten da waren.
    __clearKvMem();
    __resetCategoryMemo();
    const t0 = Date.UTC(2026, 7, 28, 12, 0, 0);
    const clock = vi.spyOn(Date, "now").mockReturnValue(t0);
    try {
      const kalt = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(kalt, "kalter Cache → nichts anbieten").toEqual([]);

      // Der Warmer schreibt den Zeiger, eine halbe Minute spaeter fragt der naechste Crawl an.
      const rows = Array.from({ length: NEWS_MIN_ROWS }, (_, i) => ({ name: `City ${i}`, value: 20 + i }));
      await cacheSet(`lg:${newsRankingKey("storm-hessen")}`, { at: "2026-08-28T00:00:00.000Z", value: rows }, 3600);
      clock.mockReturnValue(t0 + 31_000);
      const nachher = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(nachher, "nach dem kurzen Fenster neu gerechnet").toContain("/weather-news/storm-hessen");

      // SEIT 10.10.2026: ein EINZELNES Thema ist kein volles Ergebnis mehr, sondern ein
      // eingebrochenes — die Schwelle ist NEWS_COLD_FLOOR, nicht null. Erst genug Zeiger setzen,
      // damit der Bestand als warm gilt; vorher waere die Gegenprobe unten sinnlos, weil das
      // kurze Fenster noch griffe.
      for (const t of NEWS_TOPICS.slice(0, NEWS_COLD_FLOOR)) {
        await cacheSet(`lg:${newsRankingKey(t)}`, { at: "2026-08-28T00:00:00.000Z", value: rows }, 3600);
      }
      clock.mockReturnValue(t0 + 62_000);
      const warmJetzt = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(warmJetzt.length, "ueber dem Boden gilt der Bestand als warm").toBeGreaterThanOrEqual(NEWS_COLD_FLOOR);

      // Gegenprobe: das warme Ergebnis gilt wieder die volle Viertelstunde. Ein weiterer Zeiger,
      // 31 s spaeter gesetzt, darf NICHT sofort auftauchen — sonst rechnete jede einzelne
      // Chunk-Anfrage eines Crawls die Kategorien neu.
      const spaet = NEWS_TOPICS[NEWS_COLD_FLOOR + 1];
      await cacheSet(`lg:${newsRankingKey(spaet)}`, { at: "2026-08-28T00:00:00.000Z", value: rows }, 3600);
      clock.mockReturnValue(t0 + 93_000);
      const gemerkt = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(gemerkt, "warmes Ergebnis bleibt gemerkt").not.toContain(`/weather-news/${spaet}`);
    } finally {
      clock.mockRestore();
      __clearKvMem();
      __resetCategoryMemo();
    }
  });

  // ── DER FALL VOM 10.10.2026 ─────────────────────────────────────────────────────────────
  //
  // news-0.xml fuehrte DREI von 411 Themen. Drei ist nicht null, also griff der alte Waechter
  // (`newsIsEmpty`, `length === 0`) nicht, das volle Viertelstunden-Memo hielt, und der Zustand
  // ueberlebte mindestens viereinhalb Stunden. Gleichzeitig antwortete
  // /weather-news/storm-germany — Platz 5 der meistgeklickten Seiten der Domain — mit 200, war
  // indexierbar und trug 31 Tabellenzeilen, also MEHR Inhalt als ein Thema, das drinstand.
  //
  // Die Zusage ist deshalb nicht „leer wird kurz gehalten", sondern „eingebrochen wird kurz
  // gehalten". Ein Waechter, der nur die Null kennt, laesst den teureren Fall durch.
  it("haelt ein EINGEBROCHENES (nicht leeres) News-Ergebnis ebenfalls nur kurz fest", async () => {
    __clearKvMem();
    __resetCategoryMemo();
    const t0 = Date.UTC(2026, 9, 10, 12, 0, 0);
    const clock = vi.spyOn(Date, "now").mockReturnValue(t0);
    try {
      const rows = Array.from({ length: NEWS_MIN_ROWS }, (_, i) => ({ name: `City ${i}`, value: 20 + i }));
      // Drei Zeiger — nicht null, aber weit unter dem Boden.
      const drei = NEWS_TOPICS.slice(0, 3);
      expect(drei.length, "der Boden muss ueber drei liegen, sonst prueft dieser Test nichts")
        .toBeLessThan(NEWS_COLD_FLOOR);
      for (const t of drei) {
        await cacheSet(`lg:${newsRankingKey(t)}`, { at: "2026-10-10T00:00:00.000Z", value: rows }, 3600);
      }
      const eingebrochen = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(eingebrochen.length, "drei Themen sind drin").toBe(3);

      // Der Warmer holt auf. Nach dem KURZEN Fenster (30 s) muss das sichtbar sein — mit dem
      // alten `newsIsEmpty` haette hier eine Viertelstunde lang nichts Neues gestanden.
      for (const t of NEWS_TOPICS.slice(0, NEWS_COLD_FLOOR + 2)) {
        await cacheSet(`lg:${newsRankingKey(t)}`, { at: "2026-10-10T00:00:00.000Z", value: rows }, 3600);
      }
      clock.mockReturnValue(t0 + 31_000);
      const erholt = (await nonCityPaths()).filter((p) => p.startsWith("/weather-news/"));
      expect(erholt.length, "nach 31 s neu gerechnet, nicht erst nach 15 min")
        .toBeGreaterThan(3);
    } finally {
      clock.mockRestore();
      __clearKvMem();
      __resetCategoryMemo();
    }
  });

  it("gates a Bundesland news topic to en + de + x-default (not the full news cluster)", async () => {
    const alt = await sitemapHreflang("/weather-news/storm-hessen", URL);
    expect(Object.keys(alt ?? {}).sort()).toEqual(["de", "en", "x-default"]);
    // A national topic keeps the full multi-language cluster (many more than 3 alternates).
    const national = await sitemapHreflang("/weather-news/storm-germany", URL);
    expect(Object.keys(national ?? {}).length).toBeGreaterThan(3);
  });

  it("gates a Dutch-province news topic to en + nl + de + x-default", async () => {
    const alt = await sitemapHreflang("/weather-news/storm-noord-holland", URL);
    expect(Object.keys(alt ?? {}).sort()).toEqual(["de", "en", "nl", "x-default"]);
  });

  it("gates a US state to en + x-default and a Canadian province to en + fr + x-default", async () => {
    const us = await sitemapHreflang("/weather-news/storm-california", URL);
    expect(Object.keys(us ?? {}).sort()).toEqual(["en", "x-default"]);
    const ca = await sitemapHreflang("/weather-news/storm-ontario", URL);
    expect(Object.keys(ca ?? {}).sort()).toEqual(["en", "fr", "x-default"]);
  });

  it("advertises the whole-country Tunisia topic in every language it authors", async () => {
    // This used to assert exactly en + ar + fr + de: the topic authored only its primary tongues
    // inline. WHOLE_COUNTRY_EXTRA (native-translator output) now fills every remaining SEO
    // language, so all 34 get a real /<lang> twin — see the merge above BUNDESLAND_TOPICS. The
    // expectation is therefore derived from the topic itself rather than frozen as a list, so
    // adding or dropping a language moves both together instead of failing here.
    const topic = getBundeslandTopic("heatwave-tunisia")!;
    const expected = ["en", "x-default", ...bundeslandNativeLocales(topic)].sort();
    const tn = await sitemapHreflang("/weather-news/heatwave-tunisia", URL);
    expect(Object.keys(tn ?? {}).sort()).toEqual(expected);
    // The primary tongues that were authored inline must still be in there.
    for (const l of ["ar", "fr", "de"]) expect(Object.keys(tn ?? {})).toContain(l);
  });

  // The country outlooks were indexable, self-canonical and listed nowhere — the client-side
  // country picker was their only "link". A missing sitemap entry is invisible in every test
  // that only checks maths, so pin the URLs themselves.
  it("lists a country outlook per renderable country, with hreflang alternates", async () => {
    const paths = await nonCityPaths();
    for (const cc of COUNTRY_CODES) expect(paths).toContain(`/weather-map-forecast/${cc.toLowerCase()}`);
    // Localizable → ONE entry carrying xhtml:link alternates, not 35 separate URLs.
    const h = await sitemapHreflang(`/weather-map-forecast/${COUNTRY_CODES[0].toLowerCase()}`, URL);
    expect(h).not.toBeNull();
    expect(h!["x-default"]).toBe(`${URL}/weather-map-forecast/${COUNTRY_CODES[0].toLowerCase()}`);
  });

  it("keeps sub-threshold editorial cities out of secondary sitemaps", async () => {
    const paths = await nonCityPaths();
    expect(paths).not.toContain("/climate/city0");
    expect(paths).not.toContain("/pollen/germany/city0");
    expect(paths).not.toContain("/best-time-to-visit/city0");
    expect(paths).toContain("/climate/city1");
  });
});

describe("secondary-vertical hub roots — emitted + correctly localized + globally unique", () => {
  const HUBS = [
    "/rain-nowcast", "/solar-weather", "/heat-stress", "/farming-weather",
    "/surf-weather", "/fire-weather", "/uv-index", "/weather-records",
  ];
  // Retired views (lib/seo/retired-views.ts, 16.09.2026): hub noindex, out of the sitemap.
  const RETIRED_HUBS = ["/mountain-weather", "/wind-energy", "/forecast-confidence", "/soaring-weather"];

  it("every hub root is emitted in the STATIC (core) sitemap set", () => {
    const staticPaths = STATIC.map((s) => s.path);
    for (const h of HUBS) expect(staticPaths, `${h} hub is missing from the sitemap`).toContain(h);
  });

  it("no retired hub is emitted", () => {
    const staticPaths = STATIC.map((s) => s.path);
    for (const h of RETIRED_HUBS) expect(staticPaths, `${h} is retired`).not.toContain(h);
  });

  it("every hub root carries a self-referencing hreflang cluster mirroring its own gate", async () => {
    for (const h of HUBS) {
      const cluster = await sitemapHreflang(h, URL);
      expect(cluster, `${h} must carry a hreflang cluster (not null)`).not.toBeNull();
      // en + x-default self-reference the bare EN hub; every other alternate is /<lang><hub>.
      expect(cluster!["x-default"]).toBe(`${URL}${h}`);
      expect(cluster!["en"]).toBe(`${URL}${h}`);
      for (const [lang, url] of Object.entries(cluster!)) {
        if (lang === "x-default" || lang === "en") continue;
        expect(url, `${h} alternate ${lang} has an unexpected shape`).toBe(`${URL}/${lang}${h}`);
      }
    }
  });

  // The user requirement: NO URL may appear in more than one sitemap file. STATIC (served as the
  // `core` chunk) plus every non-city category must be globally unique — a hub added to STATIC must
  // not also be produced by some category's build(). (City URLs live in a disjoint /weather/ namespace.)
  it("no path appears in more than one sitemap file (core + all categories are globally unique)", async () => {
    const all = [...STATIC.map((s) => s.path), ...(await nonCityPaths())];
    const dupes = [...new Set(all.filter((p, i) => all.indexOf(p) !== i))];
    expect(dupes, `duplicate sitemap URLs across files: ${dupes.join(", ")}`).toEqual([]);
  });

  // The sitemap INDEX hardcodes a single `core-0` entry, so STATIC must always fit in ONE chunk —
  // otherwise a `core-1` overflow would be silently dropped from the index. Guard the invariant.
  it("STATIC fits in a single core chunk (index lists only core-0)", () => {
    expect(STATIC.length).toBeLessThanOrEqual(CHUNK);
  });
});

describe("region hubs — wired into the sitemap with the page's index gate + localized", () => {
  it("emits a region-hubs category with the paths from regionHubPaths", async () => {
    const region = (await nonCityCategories()).find((c) => c.key === "region-hubs");
    expect(region, "region-hubs category must exist").toBeTruthy();
    const paths = region!.build();
    expect(paths).toContain("/weather/germany/bavaria");
    expect(paths).toContain("/weather/france/normandy");
  });

  it("region-hub URLs carry the full pathHreflang cluster (self-canonical, all SEO langs)", async () => {
    const h = (await sitemapHreflang("/weather/germany/bavaria", URL))!;
    expect(h).not.toBeNull();
    // Mirrors the RegionHub page's on-page pathHreflang: en + x-default at the bare EN path, /<lang> for the rest.
    expect(h["x-default"]).toBe(`${URL}/weather/germany/bavaria`);
    expect(h["en"]).toBe(`${URL}/weather/germany/bavaria`);
    expect(h["de"]).toBe(`${URL}/de/weather/germany/bavaria`);
    expect(h["ja"]).toBe(`${URL}/ja/weather/germany/bavaria`);
  });

  it("region hubs are listed in nonCityPaths (and the global-uniqueness test guards against dupes)", async () => {
    expect(await nonCityPaths()).toContain("/weather/germany/bavaria");
  });
});

// ── Die Ausgangssperre (19.09.2026) ─────────────────────────────────────────────────────────
//
// Hier statt in search-surface.guard.test.ts, weil der echte Kategoriebau den Java-Ortsspeicher
// braucht — und der ist in dieser Datei schon nachgebildet. Eine zweite Nachbildung daneben
// waere eine zweite Gelegenheit, sie auseinanderlaufen zu lassen.
describe("die Sitemap bewirbt nichts, was noindex traegt", () => {
  it("traegt keinen einzigen Pfad, den isNoindexPath bejaht", async () => {
    __resetCategoryMemo();
    const cats = await nonCityCategories();
    expect(cats.length, "keine Kategorien — der Durchgang traegt nichts").toBeGreaterThan(5);
    const bad: string[] = [];
    let seen = 0;
    for (const c of cats) {
      for (const path of c.build()) {
        seen++;
        if (isNoindexPath(path)) bad.push(`${c.key}: ${path}`);
      }
    }
    expect(seen, "keine Pfade — der Durchgang traegt nichts").toBeGreaterThan(100);
    expect(bad.slice(0, 10).join(" | "), `${bad.length} noindex-Pfade`).toBe("");
  });

  it("bewirbt keine stillgelegte Kategorie mehr", async () => {
    __resetCategoryMemo();
    const keys = (await nonCityCategories()).map((c) => c.key);
    for (const k of SUPPRESSED_CATEGORIES) expect(keys, `${k} steht noch im Verzeichnis`).not.toContain(k);
    // Gegenprobe: ein leeres Verzeichnis waere der einfachste Weg, diesen Test zu bestehen.
    for (const k of ["countries", "best-weather", "climate", "travel"]) expect(keys, `${k} fehlt`).toContain(k);
  });

  it("haelt den Deckel der kuratierten Vergleichspaare ein", async () => {
    __resetCategoryMemo();
    // Die Nachbildung oben liefert zu wenige Staedte, als dass kuratierte Paare entstuenden —
    // die Kategorie faellt dann leer heraus, und das ist richtig so (eine leere Datei im Index
    // antwortet 404). Geprueft wird der Deckel also da, wo es welche gibt.
    const picks = (await nonCityCategories()).find((c) => c.key === "compare-picks");
    if (picks) expect(picks.build().length).toBeLessThanOrEqual(COMPARE_PICKS_SITEMAP_CAP);
    // Und unabhaengig von der Nachbildung: der Deckel selbst steht, wo die Vorgabe ihn setzte.
    expect(COMPARE_PICKS_SITEMAP_CAP).toBeLessThanOrEqual(2_000);
  });

  it("bewirbt die Varianten-Familien und die Klimawandel-Unterseiten nicht mehr", async () => {
    __resetCategoryMemo();
    const all = (await nonCityCategories()).flatMap((c) => c.build());
    for (const seg of ["/outdoor-weather/", "/faq/", "/weather-history/", "/long-range-forecast/"]) {
      expect(all.filter((p) => p.startsWith(seg)).length, `${seg} steht noch drin`).toBe(0);
    }
    expect(all.filter((p) => /^\/climate\/[^/]+\/(future|heat-risk|temperature-change|rainfall-change)$/.test(p)).length).toBe(0);
    // Gegenprobe: /climate/<ort> selbst ist noch da.
    expect(all.some((p) => /^\/climate\/[^/]+$/.test(p)), "/climate/<ort> ist mit weggefallen").toBe(true);
  });
});

// ── Die Einzelmeldungen der Suchkonsolen (03.10.2026) ────────────────────────────────────────
//
// Gegenstand ist nicht die LISTE — die ist von Hand gefuehrt und live geprueft, das kann kein
// Test nachholen. Gegenstand ist der MECHANISMUS: jede gemeldete Zeile steht hinterher in genau
// einer Datei, und sie steht dort nur, solange keine Regel sie schon traegt.
describe("Bings Einzelmeldungen landen genau einmal in der Sitemap", () => {
  it("jede gemeldete URL steht in genau EINER Kategorie", async () => {
    __resetCategoryMemo();
    const all = (await nonCityCategories()).flatMap((c) => c.build());
    for (const p of REPORTED_MISSING) {
      expect(all.filter((q) => q === p).length, `${p} steht ${all.filter((q) => q === p).length}x drin`).toBe(1);
    }
  });

  it("die mit eigener Heimat stehen DORT, nicht in der Sammeldatei", async () => {
    __resetCategoryMemo();
    const cats = await nonCityCategories();
    const climate = cats.find((c) => c.key === "climate")!.build();
    const variants = cats.find((c) => c.key === "variants")!.build();
    for (const p of REPORTED_CLIMATE) expect(climate, `${p} fehlt in climate`).toContain(p);
    for (const p of REPORTED_VARIANTS) expect(variants, `${p} fehlt in variants`).toContain(p);
    const reported = cats.find((c) => c.key === REPORTED_CATEGORY)?.build() ?? [];
    for (const p of [...REPORTED_CLIMATE, ...REPORTED_VARIANTS]) {
      expect(reported, `${p} ist doppelt untergebracht`).not.toContain(p);
    }
  });

  it("die heimatlosen stehen in der eigenen Datei — und tragen ihren Sprachpraefix", async () => {
    __resetCategoryMemo();
    const reported = (await nonCityCategories()).find((c) => c.key === REPORTED_CATEGORY)!.build();
    expect(reported.sort()).toEqual([...REPORTED_NO_HOME].sort());
    // Die fuenf lokalisierten Zwillinge sind der Grund dieser Datei: ein Alternate zaehlt Bing
    // nicht als eingereicht. Als <loc> steht er damit genau hier.
    expect(reported.filter((p) => /^\/(?:ja|es|uk|fr)\//.test(p)).length).toBe(5);
  });

  it("weicht, sobald eine Regel die Zeile selbst traegt — keine URL in zwei Dateien", async () => {
    __resetCategoryMemo();
    const cats = await nonCityCategories();
    const others = new Set(cats.filter((c) => c.key !== REPORTED_CATEGORY).flatMap((c) => c.build()));
    const reported = cats.find((c) => c.key === REPORTED_CATEGORY)!.build();
    const both = reported.filter((p) => others.has(p));
    expect(both, `doppelt gefuehrt: ${both.join(", ")}`).toEqual([]);
  });

  it("die Sammeldatei traegt NUR Gemeldetes (kein Platz fuer Beifang)", async () => {
    __resetCategoryMemo();
    const reported = (await nonCityCategories()).find((c) => c.key === REPORTED_CATEGORY)!.build();
    const fremd = reported.filter((p) => !REPORTED_MISSING.includes(p));
    expect(fremd, `ungemeldete Pfade in der Sammeldatei: ${fremd.join(", ")}`).toEqual([]);
  });

  it("jede gemeldete Zeile ueberlebt das Ausgangsgatter (kein noindex, kein Umzug)", async () => {
    for (const p of REPORTED_MISSING) {
      expect(isNoindexPath(p), `${p} traegt noindex`).toBe(false);
      expect(sitemapReady([{ path: p, priority: 0.7 }]), `${p} wuerde umgezogen oder verworfen`).toEqual([
        { path: p, priority: 0.7 },
      ]);
    }
  });
});
