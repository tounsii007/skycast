import { describe, it, expect, vi, beforeEach } from "vitest";
import { sitemapReady } from "@/lib/seo/sitemap-gate";

// How many `cities` chunks the place store claims to have. Mutable because two different answers
// are load-bearing here: 0 models "the store did not answer" (the 410 guard must not read that as
// "gone"), while the freshness tests need a real count so the index actually lists the chunks it
// is being compared against. vi.hoisted, because a vi.mock factory is lifted above every const.
const store = vi.hoisted(() => ({ cityChunks: 0 }));

// Same small fixtures as sitemap-source.test.ts — these tests are about what the ROUTE writes,
// not about the data source.
vi.mock("@/lib/db/seo", () => ({
  allCountrySlugs: async () => ["germany", "france"],
  cityCounts: async () => ({ DE: 100, FR: 100 }),
  topCityPaths: async (n: number) =>
    Array.from({ length: Math.min(n, 50) }, (_, i) => `/weather/germany/city${i}`),
  cityPathsAbovePop: async (_minPop: number, cap: number) =>
    Array.from({ length: Math.min(cap, 30) }, (_, i) => `/weather/germany/city${i}`),
  topWorldCities: async (n: number) =>
    Array.from({ length: Math.min(n, 30) }, (_, i) => ({
      name: `City${i}`, countryCode: "DE", lat: i, lon: i, pop: i === 0 ? 1_000 : 100_000 - i, slug: `city${i}`,
    })),
  primaryCityPerCountry: async () =>
    [{ name: "Berlin", countryCode: "DE", lat: 52, lon: 13, pop: 3_000_000, slug: "berlin" }],
  topCitiesOf: async (cc: string, n: number) =>
    Array.from({ length: Math.min(n, 20) }, (_, i) => ({
      name: `${cc}City${i}`, countryCode: cc, lat: i, lon: i, pop: 100_000 - i, slug: `${cc.toLowerCase()}-city${i}`,
    })),
  cityChunkBoundaries: async () => [],
  // Two rows, the same for every chunk: the freshness tests below need a chunk to actually carry
  // <lastmod>/<changefreq> elements, and an empty <urlset> carries neither. Which cities they are
  // is irrelevant — the chunk INDEX is what decides the stamp, not the contents.
  indexableCityPathsAfter: async () => ({ paths: ["/weather/germany/city0", "/weather/germany/city1"] }),
  // Default 0 = "the place store did not answer" — the exact condition the 410 guard must NOT
  // treat as "this chunk is gone". See the cities test below.
  cityChunkCountSafe: async () => store.cityChunks,
  // travel-destinations.ts (pulled in via the best-time region category) resolves place slugs
  // through this DB lookup; without it in the mock, building the non-city categories throws.
  looseCitySlug: async (c: { slug: string }) => c.slug,
  // "turkey" is the STORE's name for TR and the page canonicalises to "turkiye";
  // "hong-kong-sar-china" is HK's RETIRED canonical and the page canonicalises to "hong-kong".
  // They are here so the chunk route's re-keying is exercised
  // against the same shape the live store returns.
  regionHubPaths: async () => [
    "/weather/germany/bavaria",
    "/weather/france/normandy",
    "/weather/turkey/tokat-province",
  ],
  shadowedCityPaths: async () => ["/weather/germany/hesse/friedberg", "/weather/hong-kong-sar-china/tai-po"],
  // compare-pairs injects curated holiday destinations (Ibiza, Santorini, …) that sit below the
  // population scan, resolving each bare slug against the store first. It gained that dependency
  // after this mock was written, so every test here died at module load on the missing export.
  // null models "the curated slug is not in the store", keeping the compare categories
  // deterministic; the injection branch has its own coverage in compare-pairs.test.ts.
  resolveBareSlug: async () => null,
}));

import { GET } from "./route";
// The sitemap INDEX. It lives at another route, but its <lastmod> for a file and that file's own
// <lastmod> are one contract — "both call categorySitemapMeta", says the chunk route — and the
// db/seo mock it needs is the one already standing here.
import { GET as INDEX_GET } from "@/app/sitemap.xml/route";
import { COUNTRY_CODES } from "@/lib/country-geo";
import { CITY_DAILY_CHUNKS, CONTENT_EPOCH, categorySitemapMeta } from "@/lib/seo/lastmod";
import { __clearKvMem, cacheSet } from "@/lib/server/kv-cache";
import { LAST_GOOD_TTL_S } from "@/lib/seo/last-good";
import { newsRankingKey } from "@/lib/seo/news-ranking";
import { BUNDESLAND_SITEMAP_SLUGS } from "@/lib/seo/bundesland-news";
import { __resetCategoryMemo } from "@/lib/seo/sitemap-source";
import { liveGatedCollapse } from "@/lib/seo/sitemap-http";

const body = async (file: string) => {
  const res = await GET(new Request(`https://weathervio.com/sitemaps/${file}`), {
    params: Promise.resolve({ file }),
  });
  return { status: res.status, xml: await res.text() };
};

/** Run `fn` with the place store reporting `n` city chunks, then put the default back. */
const withCityChunks = async <T,>(n: number, fn: () => Promise<T>): Promise<T> => {
  const before = store.cityChunks;
  store.cityChunks = n;
  try {
    return await fn();
  } finally {
    store.cityChunks = before;
  }
};

describe("sitemap chunk route", () => {
  // A chunk past the end of a category used to be indistinguishable from a real one: the slice
  // returned [], urlset([]) rendered a valid empty <urlset>, and the route answered 200. Measured
  // live on 2026-08-22, Google was still fetching 32 such files — leftovers of categories that
  // shrank (air-quality-history 13 chunks -> 1, forecast-confidence 7 -> 1, soaring-weather 7 -> 1,
  // surf-weather 7 -> 1) — and an empty 200 never tells a crawler to stop asking.
  it("answers 410 for a chunk index past the end of a category", async () => {
    const { status } = await body("maps-7.xml");
    expect(status).toBe(410);
  });

  it("answers 410 for core beyond its single chunk", async () => {
    expect((await body("core-1.xml")).status).toBe(410);
    expect((await body("core-0.xml")).status).toBe(200);
  });

  // The store indexes ~30 countries under a different English name than the pages canonicalise to
  // ("turkey" vs "turkiye"). allCountrySlugs() has re-keyed the bare country list for a while, but
  // the PATH generators never did, so the sitemap advertised URLs the target page disavows —
  // measured live 2026-08-22 at 5% of region-hubs and 5% of wind-energy.
  it("re-keys a store country alias onto the canonical slug", async () => {
    const { xml } = await body("region-hubs-0.xml");
    expect(xml).toContain("<loc>https://weathervio.com/weather/turkiye/tokat-province</loc>");
    expect(xml).not.toContain("/weather/turkey/tokat-province");
  });

  // Die Zweitorte werden seit dem 19.09.2026 nicht mehr beworben (search-surface.ts), also gibt
  // es die Datei nicht mehr. Das Umschluesseln des Laender-Alias in einem VIERSEGMENTIGEN Pfad
  // bleibt trotzdem geprueft — an sitemapReady selbst, wo es entschieden wird, statt an einer
  // Datei, die es nicht mehr gibt. Sonst waere mit der Kategorie auch die Zusicherung weg.
  it("re-keys the alias in a 4-segment shadowed-city path too", async () => {
    const out = sitemapReady([{ path: "/weather/hong-kong-sar-china/tai-po", priority: 0.9 }]);
    expect(out.map((e) => e.path)).toEqual(["/weather/hong-kong/tai-po"]);
  });

  it("bewirbt die Zweitorte nicht mehr", async () => {
    const { status } = await body("shadowed-cities-0.xml");
    expect(status, "die Kategorie steht noch im Verzeichnis").toBe(404);
  });

  it("leaves countries that need no re-keying untouched", async () => {
    const { xml } = await body("region-hubs-0.xml");
    expect(xml).toContain("<loc>https://weathervio.com/weather/germany/bavaria</loc>");
    expect(xml).toContain("<loc>https://weathervio.com/weather/france/normandy</loc>");
  });

  it("still answers 404 for a category that never existed", async () => {
    expect((await body("not-a-category-0.xml")).status).toBe(404);
  });

  // The safety valve: cityChunkCountSafe answers 0 when the place store is unreachable. Without
  // the count > 0 guard a backend blip would turn all ~33 cities chunks into 410s and tell Google
  // to forget 128k URLs. A count of 0 means "we don't know", never "it is gone".
  it("does not 410 city chunks when the place store reports nothing", async () => {
    expect((await body("cities-5.xml")).status).toBe(200);
  });

  // The alternates were silently absent for every localized URL in every chunk: the writer
  // called the ASYNC sitemapHreflang without awaiting it, so it always saw a Promise —
  // truthy, and Object.entries(promise) is []. The XML looked well-formed, declared the
  // xhtml namespace, and carried not one <xhtml:link>. Pin the actual output.
  it("emits hreflang alternates for a localizable URL", async () => {
    const { status, xml } = await body("maps-0.xml");
    expect(status).toBe(200);
    const cc = COUNTRY_CODES[0].toLowerCase();
    expect(xml).toContain(`<loc>https://weathervio.com/weather-map-forecast/${cc}</loc>`);
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="de" href="https://weathervio.com/de/weather-map-forecast/${cc}"/>`,
    );
    expect(xml).toContain(
      `<xhtml:link rel="alternate" hreflang="x-default" href="https://weathervio.com/weather-map-forecast/${cc}"/>`,
    );
  });

  it("lists every renderable country outlook in the maps chunk", async () => {
    const { xml } = await body("maps-0.xml");
    for (const cc of COUNTRY_CODES) {
      expect(xml).toContain(`<loc>https://weathervio.com/weather-map-forecast/${cc.toLowerCase()}</loc>`);
    }
  });

  it("gibt der Zeitfenster-Variante denselben Cluster, den ihre Seite emittiert", async () => {
    // DIESE ZUSICHERUNG STAND BIS ZUM 27.09.2026 ANDERSHERUM, mit dieser Begruendung: „the
    // time-window forecast variants are EN-only — no hreflang rule matches them and the suffixed
    // path is not in the localizable set".
    //
    // Der erste Halbsatz war eine Behauptung ueber die Seite, der zweite eine Beobachtung ueber
    // den Code. Nur der zweite stimmte — und er beschrieb einen Fehler, kein Verhalten: dass
    // keine Regel traf, WAR der Bug. Der Test hat ihn festgeschrieben und damit die Live-Messung
    // ueberdauert, die ihn widerlegt: /weather/france/paris/14-days und sein /ja-Zwilling liefern
    // beide 35 <link rel=alternate>, denn app/(en)/weather/[...slug]/page.tsx setzt fuer jede
    // indexierbare Variante `languages: pathHreflang(basePath/variant, SITE_URL)` — den vollen
    // Cluster, ohne cityHreflang-Kollaps.
    //
    // Die Folge des Fehlers stand in Bings Bericht: variants-0 und variants-1 trugen zusammen
    // 4.696 URLs und 0 Alternates, also ~160.000 lokalisierte URLs, die in keiner Sitemap
    // vorkamen — darunter die Seitenart hinter Bings bestem Keyword (長期天気予報).
    //
    // Lehre fuers Lesen dieses Tests: eine Zusicherung, die ihre Begruendung aus dem Code zieht
    // statt aus dem gewuenschten Verhalten, bestaetigt nur sich selbst.
    const { xml } = await body("variants-0.xml");
    const urlBlock = (loc: string) => xml.split("<url>").find((b) => b.includes(`<loc>${loc}</loc>`)) ?? "";
    const variant = urlBlock("https://weathervio.com/weather/germany/city0/tomorrow");
    expect(variant, "die Variante muss im Chunk stehen").not.toBe("");
    expect(variant, "die Variante muss ihren Cluster tragen").toContain(
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://weathervio.com/weather/germany/city0/tomorrow"/>',
    );
    // Jeder Alternate zeigt auf die VARIANTE, nicht auf die nackte Stadtseite darunter.
    expect(variant).toContain(
      '<xhtml:link rel="alternate" hreflang="ja" href="https://weathervio.com/ja/weather/germany/city0/tomorrow"/>',
    );
    expect(variant).not.toContain('href="https://weathervio.com/ja/weather/germany/city0"/>');
    // /outdoor-weather stand hier als das lokalisierte Gegenbeispiel. Die Familie ist seit dem
    // 19.09.2026 im Ruhestand und steht in KEINER Sitemap mehr — die Gegenprobe braucht also
    // eine Seite, die noch beworben wird.
    expect(urlBlock("https://weathervio.com/outdoor-weather/germany/city0"), "eine stillgelegte Familie steht noch im Chunk").toBe("");
  });

  it("emits the secondary-vertical hub roots in core-0 with their hreflang cluster", async () => {
    const { status, xml } = await body("core-0.xml");
    expect(status).toBe(200);
    for (const hub of ["/rain-nowcast", "/surf-weather", "/uv-index", "/weather-records"]) {
      const block = xml.split("<url>").find((b) => b.includes(`<loc>https://weathervio.com${hub}</loc>`)) ?? "";
      expect(block, `${hub} hub must be present in core-0`).not.toBe("");
      // Always-present self-referencing x-default alternate proves the hreflang rule fired for the hub.
      expect(block, `${hub} must carry an x-default alternate`).toContain(
        `<xhtml:link rel="alternate" hreflang="x-default" href="https://weathervio.com${hub}"/>`,
      );
    }
  });

  it("404s an unknown category", async () => {
    expect((await body("not-a-category-0.xml")).status).toBe(404);
    expect((await body("garbage.xml")).status).toBe(404);
  });
});

// The <lastmod>/<changefreq> the route writes. Twelve tests stood here without one assertion about
// either, which is how the whole of v1.23.76 came to hang on an OPTIONAL argument nothing checked:
// categorySitemapMeta(category, now, chunk) reads `chunk` only for `cities`, and drop it and the
// call still compiles, still renders, still answers 200 — and every one of the ~33 city chunks
// goes back to claiming daily freshness for all 128 642 URLs. That claim is exactly what the
// change removed: measured over 13 days of nginx logs to 2026-08-29, Googlebot re-fetched villages
// (Sorochinsk 20×, Ovakışla 17×) while Shanghai, Berlin and Tokyo went untouched, because when
// every URL says it changed last night, none of them says anything.
describe("sitemap freshness", () => {
  const lastmodOf = (xml: string) => xml.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];

  it("stamps the top city chunks daily and the tail with the content epoch", async () => {
    await withCityChunks(CITY_DAILY_CHUNKS + 2, async () => {
      const head = await body("cities-0.xml");
      expect(head.status).toBe(200);
      expect(lastmodOf(head.xml)).toBe(categorySitemapMeta("cities", new Date(), 0).lastmod);
      expect(head.xml).toContain("<changefreq>daily</changefreq>");
      // Die Behauptung ist "der tägliche Stempel ist HEUTE" — also prüfen wir das direkt, statt
      // über den Umweg "er ist nicht die Epoche". Der Umweg hielt nur, solange die Epoche in der
      // Vergangenheit lag; am 05.09.2026 wurde sie auf denselben Tag gesetzt, und der Test fiel,
      // obwohl das Produkt richtig war. Diese Fassung hält an jedem Tag, auch am Tag des Sprungs.
      const todayUtc = new Date().toISOString().slice(0, 10);
      expect(lastmodOf(head.xml), "der tägliche Stempel muss das heutige Datum sein")
        .toBe(`${todayUtc}T00:00:00.000Z`);

      // One chunk past the daily band — the first that must NOT claim yesterday's change.
      const tail = await body(`cities-${CITY_DAILY_CHUNKS}.xml`);
      expect(tail.status).toBe(200);
      expect(lastmodOf(tail.xml)).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
      expect(tail.xml).toContain("<changefreq>weekly</changefreq>");
      expect(tail.xml).not.toContain("<changefreq>daily</changefreq>");
    });
  });

  it("keeps a structural category on its epoch whatever the chunk", async () => {
    // The chunk index is read for `cities` ONLY. If it ever leaks into another category's answer,
    // a file's freshness would depend on where it happens to sit in its own list.
    const { xml } = await body("countries-0.xml");
    expect(lastmodOf(xml)).toBe(`${CONTENT_EPOCH}T00:00:00.000Z`);
    expect(xml).toContain("<changefreq>monthly</changefreq>");
  });

  // THE cross-level assertion, and the one that fails if EITHER route stops forwarding the chunk:
  // the index promises a date for each child file, the child states its own, and a parent that
  // contradicts its children on every file is a signal Google drops wholesale. Both sides must
  // therefore ask the same question with the same chunk index — the index route parses it back out
  // of the file name for exactly that reason.
  it("the index advertises, per file, the same lastmod the chunk itself carries", async () => {
    await withCityChunks(CITY_DAILY_CHUNKS + 2, async () => {
      const index = await (await INDEX_GET(new Request("https://weathervio.com/sitemap.xml"))).text();
      const row = (file: string) =>
        index.match(new RegExp(`<loc>[^<]*/sitemaps/${file}\\.xml</loc><lastmod>([^<]+)</lastmod>`))?.[1];

      for (const chunk of [0, CITY_DAILY_CHUNKS, CITY_DAILY_CHUNKS + 1]) {
        const file = `cities-${chunk}`;
        expect(row(file), `${file} must be listed in the index`).toBeDefined();
        expect(row(file), `${file}: index and chunk disagree`).toBe(lastmodOf((await body(`${file}.xml`)).xml));
      }
      // And the two bands really are different, so the check above cannot pass by both being wrong
      // in the same direction.
      //
      // Gemessen an einem FESTEN Datum, nicht am heutigen. Der frühere Beweis verglich die beiden
      // Zeilen des Index miteinander — und der bricht an genau einem Tag: dem, an dem
      // CONTENT_EPOCH auf heute gesetzt wird (05.09.2026 geschehen). Dann tragen beide Bänder
      // dasselbe Datum, obwohl sie es nach verschiedenen Regeln bilden. Die Eigenschaft, um die es
      // geht, hängt nicht am Kalender, also darf der Beweis es auch nicht.
      const fixed = new Date("2026-07-14T12:00:00Z");
      expect(
        categorySitemapMeta("cities", fixed, 0).lastmod,
        "das tägliche Band und der Schwanz folgen derselben Regel",
      ).not.toBe(categorySitemapMeta("cities", fixed, CITY_DAILY_CHUNKS).lastmod);
    });
  });
});

/**
 * Der Einbruch ist derselbe Selbstbefund wie die Null.
 *
 * Gemessen am 05.10.2026, nach dem vierstuendigen Ausfall: `news-0.xml` bot GENAU EINE URL an
 * (`/weather-news/heatwave-australia`) gegen 382 am 30.08. — und die eine Seite trug selbst
 * `noindex`. Die Null haette der Deckel oben abgewiesen; die Eins ging als 200 durch, obwohl sie
 * die schlechtere Antwort ist: eine ausdrueckliche Zusage ueber genau eine nicht indexierbare
 * Adresse, also die Fehlerklasse "Submitted URL marked noindex", gegen die das Gatter gebaut wurde.
 *
 * Gefahren wird es hier durch die ECHTE Kette — Cache-Zeiger, Gatter, Kategorienbau, Route — und
 * nicht gegen eine nachgebildete Zahl. Genau daran scheiterte die Paritaetspruefung der Kategorien
 * (sitemap-gate-parity.test.ts sagt das selbst): sie BENENNT das Tor, sie MISST es nicht.
 */
describe("ein live-gegateter Chunk weist den Einbruch ab, nicht nur die Null", () => {
  // Zwanzig Themen genuegen; die Eigenschaft haengt am Verhaeltnis, nicht am Umfang.
  const SEEDED = BUNDESLAND_SITEMAP_SLUGS.slice(0, 20);

  /** Genau `slugs` haben einen last-good-Zeiger — das ist, was `indexableNewsSlugs` abfragt. */
  const seedNews = async (slugs: readonly string[]) => {
    __clearKvMem();
    __resetCategoryMemo();
    for (const slug of slugs) {
      await cacheSet(`lg:${newsRankingKey(slug)}`, { at: "2026-10-05T00:00:00.000Z", value: [1, 2, 3, 4, 5] }, LAST_GOOD_TTL_S);
    }
  };

  /** Dieselben Zeiger wie zuvor setzen, OHNE den Umfangs-Merker zu loeschen. */
  const reseedNews = async (slugs: readonly string[]) => {
    __resetCategoryMemo();
    for (const slug of SEEDED) await cacheSet(`lg:${newsRankingKey(slug)}`, null, 1);
    for (const slug of slugs) {
      await cacheSet(`lg:${newsRankingKey(slug)}`, { at: "2026-10-05T00:00:00.000Z", value: [1, 2, 3, 4, 5] }, LAST_GOOD_TTL_S);
    }
  };

  beforeEach(() => {
    __clearKvMem();
    __resetCategoryMemo();
  });

  it("bewirbt die Themen, solange ihre Zeiger stehen", async () => {
    await seedNews(SEEDED);
    const { status, xml } = await body("news-0.xml");
    expect(status).toBe(200);
    expect((xml.match(/<loc>/g) ?? []).length).toBe(SEEDED.length);
  });

  it("weist 1 von 20 ab, statt die eine URL als Zusage auszuliefern", async () => {
    await seedNews(SEEDED);
    expect((await body("news-0.xml")).status, "der gute Umfang muss zuerst bedient werden").toBe(200);

    await reseedNews(SEEDED.slice(0, 1));
    const collapsed = await body("news-0.xml");
    expect(collapsed.status).toBe(503);
    expect(collapsed.xml).toContain("collapsed from 20 to 1");
  });

  // Die Gegenprobe, ohne die der Waechter nur „weist ab" koennte: ein Gatter, das Themen kommen
  // und gehen sieht, darf nicht an jedem Atemzug ersticken.
  it("liefert einen Rueckgang innerhalb der Haelfte aus und zieht den Merker nach", async () => {
    await seedNews(SEEDED);
    expect((await body("news-0.xml")).status).toBe(200);

    await reseedNews(SEEDED.slice(0, 12));
    expect((await body("news-0.xml")).status, "12 von 20 ist kein Einbruch").toBe(200);

    // Und der Merker steht jetzt auf 12, nicht mehr auf 20: 5 ist gegen 12 ein Einbruch.
    await reseedNews(SEEDED.slice(0, 5));
    expect((await body("news-0.xml")).status).toBe(503);
  });

  it("kennt keine Familie, deren Mitgliedschaft aus dem Deploy kommt", async () => {
    expect(await liveGatedCollapse("maps", 0, 400)).toBeNull();
    // Und auch danach nicht — es wird fuer sie nichts gemerkt.
    expect(await liveGatedCollapse("maps", 0, 1)).toBeNull();
  });

  it("liefert ohne Merker aus, statt beim ersten Mal abzuweisen", async () => {
    expect(await liveGatedCollapse("news", 0, 1)).toBeNull();
  });

  // Ein leerer Cache ist auch die Antwort, die `cacheGet` auf einen FEHLER gibt (fail-open, siehe
  // kv-cache). Daraus "eingebrochen" zu folgern wuerde die Sitemap bei einem Redis-Schluckauf
  // abschalten — die Richtung des Versagens ist hier die ganze Aussage.
  it("faellt bei einem Cache-Fehler auf ausliefern, nicht auf abweisen", async () => {
    await seedNews(SEEDED);
    expect((await body("news-0.xml")).status).toBe(200);
    __clearKvMem(); // modelliert den Cache, der nichts mehr beantwortet
    __resetCategoryMemo();
    expect(await liveGatedCollapse("news", 0, 1)).toBeNull();
  });
});
