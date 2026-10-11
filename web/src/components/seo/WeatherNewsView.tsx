import type { Metadata } from "next";
import { cache } from "react";
import { lastGoodJson, type Stamped } from "@/lib/seo/last-good";
import { NEWS_MIN_ROWS, NEWS_RANK_TTL_S, newsRankingKey } from "@/lib/seo/news-ranking";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityPath } from "@/lib/seo/place-format";
import { topCitiesOf, citiesInRegion } from "@/lib/db/seo";
import { getBriefsDirect } from "@/lib/forecast-server";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import {
  BUNDESLAND_METRIC,
  BUNDESLAND_SLUGS,
  BUNDESLAND_TOPICS,
  bundeslandCopy,
  bundeslandCountry,
  bundeslandHasLocale,
  bundeslandMetaTitleRaw,
  getBundeslandTopic,
  isBundeslandNewsSlug,
  nationalCounterpart,
  siblingBundesland,
  type BundeslandTopic,
} from "@/lib/seo/bundesland-news";
import { absoluteTitle, fullWidthTitle } from "@/lib/seo/title-clamp";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityWeatherPath } from "@/lib/slug";
import { dewPoint } from "@/lib/units";
import { trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { METRIC_CFG, type NewsMetric } from "@/lib/seo/news-metrics";
import { newsFaq } from "@/lib/seo/news-faq";
import { NewsRanking } from "@/app/(en)/weather-news/[slug]/NewsRanking";
import { NewsHeader } from "@/app/(en)/weather-news/[slug]/NewsHeader";
import { NewsDistribution } from "@/components/seo/NewsDistribution";
import { NewsScene } from "@/components/seo/NewsScene";
import { ALPS_RESORTS } from "@/lib/seo/news-city-pools";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdInArticle } from "@/components/ads";
import { localizedCity } from "@/lib/place-i18n";

const round = (n: number) => Math.round(n);

// Curated major European cities for the Europe-wide topics (heat / cold / air / dust / rain / uv).
// Independent of a DB lookup; each row still links to the city's forecast.
const EUROPE_CITIES: Array<{ name: string; lat: number; lon: number; cc: string }> = [
  { name: "Madrid", lat: 40.42, lon: -3.7, cc: "ES" }, { name: "Seville", lat: 37.39, lon: -5.99, cc: "ES" }, { name: "Rome", lat: 41.89, lon: 12.51, cc: "IT" },
  { name: "Athens", lat: 37.98, lon: 23.73, cc: "GR" }, { name: "Lisbon", lat: 38.72, lon: -9.14, cc: "PT" }, { name: "Paris", lat: 48.85, lon: 2.35, cc: "FR" },
  { name: "Berlin", lat: 52.52, lon: 13.4, cc: "DE" }, { name: "London", lat: 51.51, lon: -0.13, cc: "GB" }, { name: "Vienna", lat: 48.21, lon: 16.37, cc: "AT" },
  { name: "Naples", lat: 40.85, lon: 14.27, cc: "IT" }, { name: "Barcelona", lat: 41.39, lon: 2.17, cc: "ES" }, { name: "Marseille", lat: 43.3, lon: 5.37, cc: "FR" },
  { name: "Budapest", lat: 47.5, lon: 19.04, cc: "HU" }, { name: "Bucharest", lat: 44.43, lon: 26.1, cc: "RO" }, { name: "Belgrade", lat: 44.8, lon: 20.47, cc: "RS" },
  { name: "Milan", lat: 45.46, lon: 9.19, cc: "IT" }, { name: "Munich", lat: 48.14, lon: 11.58, cc: "DE" }, { name: "Hamburg", lat: 53.55, lon: 9.99, cc: "DE" },
  { name: "Warsaw", lat: 52.23, lon: 21.01, cc: "PL" }, { name: "Prague", lat: 50.08, lon: 14.44, cc: "CZ" }, { name: "Amsterdam", lat: 52.37, lon: 4.9, cc: "NL" },
  { name: "Brussels", lat: 50.85, lon: 4.35, cc: "BE" }, { name: "Zagreb", lat: 45.81, lon: 15.98, cc: "HR" }, { name: "Sofia", lat: 42.7, lon: 23.32, cc: "BG" },
  { name: "Lyon", lat: 45.76, lon: 4.84, cc: "FR" }, { name: "Valencia", lat: 39.47, lon: -0.38, cc: "ES" }, { name: "Porto", lat: 41.15, lon: -8.61, cc: "PT" },
  { name: "Thessaloniki", lat: 40.64, lon: 22.94, cc: "GR" }, { name: "Kraków", lat: 50.06, lon: 19.94, cc: "PL" }, { name: "Stockholm", lat: 59.33, lon: 18.07, cc: "SE" },
];

// Every planned news slug (the type). NEW topics ship one iteration at a time: a slug goes live by
// being added to NEWS_TOPICS below (which gates routing, prerender and the sitemap) once its copy is
// fully localized — a slug in the type/registry but not in NEWS_TOPICS 404s and is never advertised.
export type NewsTopic =
  | "weather"
  | "heatwave-europe"
  | "cold-snap-europe"
  | "storm-germany"
  | "air-quality-europe"
  | "sahara-dust-europe"
  | "pollen-germany"
  | "heavy-rain-europe"
  | "snow-alps"
  | "uv-index-europe"
  | "tropical-nights-europe"
  | "feels-like-europe"
  | "mugginess-europe";

// LIVE national topics (routed, prerendered, sitemapped). Order = display order in the "More news" cluster.
export const NEWS_TOPICS: NewsTopic[] = ["weather", "heatwave-europe", "cold-snap-europe", "storm-germany", "air-quality-europe", "sahara-dust-europe", "pollen-germany", "heavy-rain-europe", "snow-alps", "uv-index-europe", "tropical-nights-europe", "feels-like-europe", "mugginess-europe"];

// Every routable /weather-news slug — the national topics PLUS the per-Bundesland storm/heat
// rankings. Used by generateStaticParams in both the root and the /<lang> twin.
export const ALL_NEWS_SLUGS: string[] = [...NEWS_TOPICS, ...BUNDESLAND_SLUGS];

type Geo = "europe" | "germany" | "alps";
interface NewsDef {
  key: string; // ps() key prefix (metadata + chrome + "More news" label)
  metric: NewsMetric; // drives fetch source, ranking direction, colour, format
  geo: Geo; // which curated city pool to rank
}

// The data-backed national topics (everything except the generic "weather" hub). A topic's whole
// behaviour — what it fetches, how it sorts, how the value column reads — is this one row + METRIC_CFG.
export const NEWS_DEFS: Record<Exclude<NewsTopic, "weather">, NewsDef> = {
  "heatwave-europe": { key: "news.heat", metric: "heat", geo: "europe" },
  "cold-snap-europe": { key: "news.cold", metric: "cold", geo: "europe" },
  "storm-germany": { key: "news.storm", metric: "wind", geo: "germany" },
  "air-quality-europe": { key: "news.aqi", metric: "aqi", geo: "europe" },
  "sahara-dust-europe": { key: "news.dust", metric: "dust", geo: "europe" },
  "pollen-germany": { key: "news.pollen", metric: "pollen", geo: "germany" },
  "heavy-rain-europe": { key: "news.rain", metric: "rain", geo: "europe" },
  "snow-alps": { key: "news.snow", metric: "snow", geo: "alps" },
  "uv-index-europe": { key: "news.uv", metric: "uv", geo: "europe" },
  "tropical-nights-europe": { key: "news.night", metric: "warmNight", geo: "europe" },
  "feels-like-europe": { key: "news.feels", metric: "feels", geo: "europe" },
  "mugginess-europe": { key: "news.mug", metric: "mugginess", geo: "europe" },
};
export const TOPIC_KEY: Record<NewsTopic, string> = {
  weather: "news.weather",
  ...(Object.fromEntries(Object.entries(NEWS_DEFS).map(([s, d]) => [s, d.key])) as Record<Exclude<NewsTopic, "weather">, string>),
};

export function isNewsTopic(s: string): s is NewsTopic {
  return (NEWS_TOPICS as string[]).includes(s);
}

/** Any recognised /weather-news slug (national topic or per-Bundesland region topic). */
export function isAnyNewsSlug(s: string): boolean {
  return isNewsTopic(s) || isBundeslandNewsSlug(s);
}

export type NewsRow = { name: string; cc?: string; value: number; temp?: number; tempMax?: number; tempMin?: number; wind?: number; code?: number; href?: string };

/** The curated coordinate pool for a national topic's geography, each row carrying its forecast link. */
async function poolFor(geo: Geo): Promise<Array<{ name: string; lat: number; lon: number; href?: string; cc?: string }>> {
  if (geo === "germany") {
    const cities = await topCitiesOf("DE", 30);
    return cities.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, href: cityPath(c), cc: "DE" }));
  }
  const list = geo === "alps" ? ALPS_RESORTS : EUROPE_CITIES;
  return list.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, href: cityWeatherPath(c.name, c.cc), cc: c.cc }));
}

/**
 * Eine Rangliste, die „die 30 windigsten STAEDTE des Landes" verspricht, darf keine Stadtteile
 * und keinen Ort zweimal fuehren.
 *
 * GEMESSEN AM 11.10.2026 in der Hessen-Rangliste, drei Fehler unter dreissig Zeilen:
 *   Platz  4  Frankfurt am Main       Stadt
 *   Platz 15  Gallus                  STADTTEIL von Frankfurt
 *   Platz 22  Oberursel               Stadt
 *   Platz 25  Oberursel (Taunus)      DERSELBE Ort, zweite Schreibweise
 *   Platz 28  Biebrich                STADTTEIL von Wiesbaden
 *   Platz 30  Wiesbaden               Stadt
 *
 * ZWEI SIEBE, und beide sind eng gefasst:
 *
 *   PPLX ist der Merkmalscode fuer einen Stadtteil. Ihn hier zu streichen ist richtig, WEIL
 *   die Seite Staedte verspricht — und es ist ausdruecklich nicht die Regel, die
 *   district-slugs.test.ts fuer den INDEX verbietet. Dort waere ein pauschales PPLX-Tor
 *   schaedlich (Hollywood, Kreuzberg, Harlem, Neukoelln und Altona sind PPLX und werden
 *   gesucht); sie behalten ihre eigene Seite. Sie gehoeren nur nicht in eine Liste, die nach
 *   Staedten fragt, zumal ihre Stadt in derselben Liste steht und aus demselben Modellpunkt
 *   liest.
 *
 *   Die Entdoppelung greift am Namen OHNE Klammerzusatz („Oberursel (Taunus)" → „Oberursel")
 *   und behaelt die groessere Zeile. Zwei Datensaetze desselben Ortes sind in dieser Liste
 *   genau so falsch wie auf zwei URLs.
 *
 * MEHR HOLEN ALS ZEIGEN: gesiebt wird nach dem Abruf, also fragt der Aufruf 45 statt 30 — sonst
 * stuenden nach dem Sieb nur noch 27 Zeilen da, und die Ueberschrift verspraeche wieder etwas,
 * das die Tabelle nicht haelt.
 */
export const POOL_FETCH = 45;
export const POOL_SHOW = 30;

/** Name ohne Klammerzusatz und ohne Gross-/Kleinschreibung — der Schluessel der Entdoppelung. */
function poolKey(name: string): string {
  return name.replace(/\s*\([^)]*\)\s*$/, "").trim().toLocaleLowerCase();
}

export function sievePool<T extends { name: string; pop?: number; featureCode?: string }>(rows: T[]): T[] {
  const best = new Map<string, T>();
  for (const r of rows) {
    if (r.featureCode === "PPLX") continue;
    const k = poolKey(r.name);
    const prev = best.get(k);
    if (!prev || (r.pop ?? 0) > (prev.pop ?? 0)) best.set(k, r);
  }
  // Die Reihenfolge der Quelle bleibt erhalten (sie ist nach Einwohnern sortiert); `best`
  // haelt je Schluessel die groesste Zeile, und diese Schleife gibt sie in Quellreihenfolge aus.
  const seen = new Set<string>();
  const out: T[] = [];
  for (const r of rows) {
    const k = poolKey(r.name);
    if (seen.has(k) || best.get(k) !== r) continue;
    seen.add(k);
    out.push(r);
  }
  return out.slice(0, POOL_SHOW);
}

/** A Bundesland's cities: the English-named admin1 region, falling back to the German-named slug when
 *  the store keyed the state natively (so the ranking self-corrects without a code change). */
async function bundeslandCities(bl: BundeslandTopic): Promise<Awaited<ReturnType<typeof citiesInRegion>>> {
  const cc = bundeslandCountry(bl);
  // A country-level topic (e.g. Tunisia) ranks the whole country; `regionSlug` is then unused.
  if (bl.wholeCountry) return sievePool(await topCitiesOf(cc, POOL_FETCH));
  const primary = await citiesInRegion(cc, bl.regionSlug, POOL_FETCH);
  if (primary.length || !bl.regionSlugAlt) return sievePool(primary ?? []);
  return sievePool((await citiesInRegion(cc, bl.regionSlugAlt, POOL_FETCH)) ?? []);
}

/** Per-region/whole-country live ranking: the region's most-populous cities ranked by the topic's
 *  metric (BUNDESLAND_METRIC[kind]) via the shared metricRows() — storm→wind, aqi→US AQI, cold→coldest
 *  first, rain/snow/uv/pollen/… all handled centrally. Rows carry the value plus secondary columns. */
async function bundeslandRows(bl: BundeslandTopic): Promise<NewsRow[]> {
  const cities = await bundeslandCities(bl);
  const cc = bundeslandCountry(bl);
  const pool = cities.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, href: cityPath(c), cc }));
  try {
    return await metricRows(pool, BUNDESLAND_METRIC[bl.kind]);
  } catch {
    return [];
  }
}

/** Rank a coordinate pool by a metric: fetch the metric across the pool, attach display fields, drop
 *  empties and sort by the metric's direction. Shared by the national topics (curated geo pools) and
 *  the per-country/region topics (the region's cities). Non-brief metrics load their (single-point)
 *  helper lazily so the module graph — and the SSR unit test — stays lean. */
async function metricRows(pool: Array<{ name: string; lat: number; lon: number; href?: string; cc?: string }>, metric: NewsMetric): Promise<NewsRow[]> {
  if (!pool.length) return [];
  const pts = pool.map((c) => ({ lat: c.lat, lon: c.lon }));
  const at = (i: number, value: number, extra: Partial<NewsRow> = {}): NewsRow => ({ name: pool[i].name, cc: pool[i].cc, value, href: pool[i].href, ...extra });
  const wx = (b: { temperature: number; tempMax: number; tempMin: number; windSpeed: number; weatherCode: number }) => ({ temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, code: b.weatherCode });
  let rows: NewsRow[] = [];

  switch (metric) {
    case "heat":
    case "cold":
    case "wind":
    case "uv":
    case "warmNight":
    case "feels":
    case "mugginess":
    case "windChill":
    case "frost": {
      const briefs = await getBriefsDirect(pts);
      rows = pool
        .map((_, i) => {
          const b = briefs[i];
          if (!b) return null;
          const value =
            metric === "wind" ? b.windSpeed
            : metric === "uv" ? b.uvIndexMax
            : metric === "warmNight" || metric === "frost" ? b.tempMin
            : metric === "feels" || metric === "windChill" ? b.apparentTemperature
            : metric === "mugginess" ? dewPoint(b.temperature, b.humidity)
            : b.temperature;
          return at(i, value, wx(b));
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "aqi":
    case "pollen": {
      const { getAirBriefs } = await import("@/lib/forecast-server");
      const [air, briefs] = await Promise.all([getAirBriefs(pts), getBriefsDirect(pts).catch(() => [])]);
      rows = pool
        .map((_, i) => {
          const a = air[i];
          const value = metric === "aqi" ? a?.usAqi : a?.pollen;
          if (value == null) return null;
          const b = briefs[i];
          return at(i, value, b ? wx(b) : {});
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "dust": {
      const { getAirQualityDirect } = await import("@/lib/forecast-server");
      const [aq, briefs] = await Promise.all([
        Promise.all(pts.map((p) => getAirQualityDirect(p.lat, p.lon).catch(() => null))),
        getBriefsDirect(pts).catch(() => []),
      ]);
      rows = pool
        .map((_, i) => {
          const a = aq[i];
          // CAMS `dust` (desert-dust concentration) is truer to "Saharan dust" than total PM10.
          if (!a || a.dust == null || a.dust <= 0) return null;
          const b = briefs[i];
          return at(i, a.dust, b ? wx(b) : {});
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "rain": {
      const { getNowcastDirect } = await import("@/lib/nowcast-server");
      const nc = await Promise.all(pts.map((p) => getNowcastDirect(p.lat, p.lon).catch(() => null)));
      rows = pool
        .map((_, i) => {
          const n = nc[i];
          if (!n) return null;
          const value = n.maxPrecipMm ?? n.current.precipMm ?? 0;
          if (value <= 0) return null;
          return at(i, value, { temp: n.current.tempC ?? undefined, code: n.current.weatherCode ?? undefined });
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "snow": {
      const { getSnowDirect } = await import("@/lib/forecast-server");
      const sd = await Promise.all(pts.map((p) => getSnowDirect(p.lat, p.lon).catch(() => null)));
      rows = pool
        .map((_, i) => {
          const s = sd[i];
          if (!s) return null;
          const value = s.freshSnow7dCm ?? 0;
          if (value <= 0) return null;
          return at(i, value, { tempMax: s.tempMax, tempMin: s.tempMin, wind: s.windSpeed, code: s.weatherCode });
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "sea": {
      // Sea-surface temperature (warmest bathing water). Per-point marine grid; inland points have
      // no marine data (waterTemp null) and drop out, so the ranking is coastal cities only.
      const { getMarineDirect } = await import("@/lib/forecast-server");
      const [marine, briefs] = await Promise.all([
        Promise.all(pts.map((p) => getMarineDirect(p.lat, p.lon).catch(() => null))),
        getBriefsDirect(pts).catch(() => []),
      ]);
      rows = pool
        .map((_, i) => {
          const t = marine[i]?.waterTemp;
          if (t == null) return null;
          const b = briefs[i];
          return at(i, t, b ? wx(b) : {});
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "sun": {
      // Sunshine hours today (sunniest cities) from the solar helper's daily sunshine_duration.
      const { getSolarDirect } = await import("@/lib/forecast-server");
      const sd = await Promise.all(pts.map((p) => getSolarDirect(p.lat, p.lon).catch(() => null)));
      rows = pool
        .map((_, i) => {
          const secs = sd[i]?.days?.[0]?.sunshineSeconds;
          if (secs == null) return null;
          return at(i, secs / 3600, {});
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "fire":
    case "drought": {
      // Fire danger (headline score) OR dry spell (days since ≥1 mm rain) — both from the fire helper.
      const { getFireDirect } = await import("@/lib/fire-server");
      const fd = await Promise.all(pts.map((p) => getFireDirect(p.lat, p.lon).catch(() => null)));
      rows = pool
        .map((_, i) => {
          const f = fd[i];
          if (!f) return null;
          const value = metric === "fire" ? f.score : f.daysSinceRain;
          if (value == null) return null;
          return at(i, value, { temp: f.current.tempC ?? undefined, wind: f.current.windKmh ?? undefined });
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
    case "fog": {
      // Current visibility in metres (foggiest = lowest, ranked ascending via METRIC_CFG.fog.dir).
      const { getFogBriefs } = await import("@/lib/forecast-server");
      const [vis, briefs] = await Promise.all([getFogBriefs(pts), getBriefsDirect(pts).catch(() => [])]);
      rows = pool
        .map((_, i) => {
          const v = vis[i];
          if (v == null) return null;
          const b = briefs[i];
          return at(i, v, b ? wx(b) : {});
        })
        .filter((x): x is NewsRow => x !== null);
      break;
    }
  }

  const dir = METRIC_CFG[metric].dir;
  rows.sort((a, b) => (dir === "asc" ? a.value - b.value : b.value - a.value));
  return rows;
}

/** Build the live ranking for a national data-backed topic over its curated geo pool. */
async function buildRows(slug: Exclude<NewsTopic, "weather">): Promise<NewsRow[]> {
  const def = NEWS_DEFS[slug];
  return metricRows(await poolFor(def.geo), def.metric);
}


/**
 * The topic's ranking, with the timestamp of the run that produced it.
 *
 * `cache()` de-duplicates within one request, so generateMetadata and the render share a single
 * build; `lastGoodJson` de-duplicates across requests AND rides out an upstream failure by serving
 * the last usable ranking instead of an empty one.
 *
 * The second part is what mattered. These pages fetch their metric point-by-point, and under
 * concurrency the upstream sheds them: the same URL returned a full 30-city ranking when fetched
 * alone and an empty page when fetched alongside five others (measured 25.08.2026). Googlebot
 * crawls concurrently, so it saw the empty version, the index gate turned it `noindex`, and ISR
 * kept that answer for an hour. 376 of 384 news URLs were in that state, all of them listed in the
 * sitemap. Serving an hour-old ranking with an honest "as of" stamp is strictly better.
 */
export const newsRanking = cache(async (slug: string): Promise<Stamped<NewsRow[]>> => {
  const bl = getBundeslandTopic(slug);
  const produce = async (): Promise<NewsRow[]> => {
    if (bl) return bundeslandRows(bl);
    if (slug === "weather" || !isNewsTopic(slug)) return [];
    try {
      return await buildRows(slug as Exclude<NewsTopic, "weather">);
    } catch {
      return [];
    }
  };
  try {
    return await lastGoodJson(newsRankingKey(slug), NEWS_RANK_TTL_S, produce, (rows) => rows.length >= NEWS_MIN_ROWS);
  } catch {
    // Producer threw AND no last-good value exists — degrade to the empty state, which is what
    // the page rendered before any of this existed.
    return { at: new Date().toISOString(), value: [] };
  }
});

/** Can the topic's live ranking be built (≥ NEWS_MIN_ROWS cities with data)? Drives the
 *  thin-content gate so a data topic whose upstream is down is not indexed. */
async function newsDataAvailable(slug: string): Promise<boolean> {
  return (await newsRanking(slug)).value.length >= NEWS_MIN_ROWS;
}

/** Metadata for /weather-news/<topic> in `lang`. Indexable (data-backed topic with a live ranking)
 *  pages emit a gated hreflang cluster; an untranslated language canonicalises onto the English URL.
 *  Bundesland topics carry self-contained copy (en + de, Dutch provinces also nl) and their own
 *  per-topic hreflang gate; national topics route through ps(). "weather" is the only never-rankable
 *  topic; everything else is indexable once its live ranking clears the ≥5-city gate. */
export async function weatherNewsMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  if (!isAnyNewsSlug(slug)) return { title: "Weather news — not found" };
  const bl = getBundeslandTopic(slug);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const hasLocale = bl ? (l: string) => bundeslandHasLocale(bl, l) : hasNewsLocale;
  const title = bl ? bundeslandCopy(bl, lang).metaTitle : p(`${TOPIC_KEY[slug as NewsTopic]}.metaTitle`);
  const description = bl ? bundeslandCopy(bl, lang).metaDesc : p(`${TOPIC_KEY[slug as NewsTopic]}.metaDesc`);
  const ogLabel = bl ? bundeslandCopy(bl, lang).label : p("news.weather.label");
  const enPath = `/weather-news/${slug}`;
  const translated = lang !== "en" && hasLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(title, "", translated ? lang : "en", title, { eyebrow: ogLabel, kind: "news" });
  const rankable = slug !== "weather" && (SKIP_DETAIL_PRERENDER || (await newsDataAvailable(slug)));
  // Der <title> budgetiert sich selbst, statt die Marke zu schuetzen: `absoluteTitle` gibt der
  // uebersetzten Zeile die volle SERP-Breite und haengt " — Weathervio" nur an, wenn es DANACH
  // noch passt. Ohne `absolute` wuerde Next die Marke ein zweites Mal anhaengen.
  // Gemessen: 6.717 der 10.601 Ganzland-Titel verloren ihren Schwanz an den 49er-Boden; damit
  // behalten ihn 9.311. `bundeslandMetaTitleRaw`, weil `bundeslandCopy` schon geklammert hat.
  const roh = bl ? bundeslandMetaTitleRaw(bl, lang) : title;
  const seoTitle = absoluteTitle(roh);
  // Die Social-Felder bekommen KEINE Marke angehaengt — also auch nicht den Boden, der nur
  // fuer sie existiert. Das OG-BILD behaelt den geklammerten Titel: dort begrenzt die
  // Bildbreite, nicht die SERP-Zeile.
  const socialTitle = fullWidthTitle(roh);
  return {
    robots: rankable ? undefined : { index: false, follow: true },
    title: { absolute: seoTitle },
    description,
    alternates: rankable ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasLocale) } : { canonical },
    openGraph: { title: socialTitle, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "article", images },
    twitter: { card: "summary_large_image", title: socialTitle, description, images },
  };
}

export async function WeatherNewsView({ slug, lang }: { slug: string; lang: PageLang }) {
  if (!isAnyNewsSlug(slug)) notFound();
  const bl = getBundeslandTopic(slug);
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  // The English root keeps its client-localized hero (app language); the /<lang> twin forces the
  // hero + ranking into `lang` at SSR so crawlers see localized content.
  const heroLang = lang === "en" ? undefined : lang;

  // National data topic → its descriptor (fetch source + metric); Bundesland → wind|heat; else hub.
  const def = !bl && slug !== "weather" ? NEWS_DEFS[slug as Exclude<NewsTopic, "weather">] : null;
  const metric: NewsMetric | undefined = bl ? BUNDESLAND_METRIC[bl.kind] : def?.metric;
  // Which country's geometry the hero scene is built from. A whole-country or regional topic names
  // its own; the Europe-wide topics have no single one, so their pool's anchor stands in — Germany
  // for the German and Alpine pools, and for "europe" the continent's population centre of gravity,
  // which is close enough to Germany that the same anchor is honest.
  const sceneCountry = bl ? bundeslandCountry(bl) : "DE";
  const title = bl ? bundeslandCopy(bl, lang).metaTitle : p(`${TOPIC_KEY[slug as NewsTopic]}.metaTitle`);
  const ogLabel = bl ? bundeslandCopy(bl, lang).label : p("news.weather.label");

  // One source of truth for the ranking: the same call generateMetadata made, so the page and its
  // robots directive can never disagree about whether there is data.
  const rankedAt = bl || def ? await newsRanking(slug) : { at: new Date().toISOString(), value: [] as NewsRow[] };
  const ranked = rankedAt.value;
  let lead = bl ? bundeslandCopy(bl, lang).lead({}) : p(`${TOPIC_KEY[slug as NewsTopic]}.metaDesc`);
  // The winner's name goes through the exonym table like every other place name on the site.
  // Without this the prose around it was translated but the name inside it was not: the Italian
  // fog page opened with "Rome" instead of "Roma", and ja/bg printed "München" in Latin script
  // inside otherwise native sentences. The 658 lead templates interpolate whatever `city` holds,
  // so localizing HERE fixes all of them at once — and it is the same call ActivityRanking and the
  // city views already make.
  const topName = ranked[0] ? localizedCity(ranked[0].name, lang, ranked[0].cc) : "";
  if (ranked[0]) {
    lead = bl
      ? bundeslandCopy(bl, lang).lead({ city: topName, value: round(ranked[0].value), count: ranked.length })
      : def
        ? p(`${def.key}.lead`, { city: topName, value: round(ranked[0].value), count: ranked.length })
        : lead;
  }

  // FAQ, per METRIC rather than per page. The generic set below interpolates the topic into the
  // question but leaves all three answers byte-identical on every news URL — three quarters of the
  // page's prose, repeated site-wide. What genuinely differs between two of these pages is what is
  // being measured, so newsFaq() serves the answers for this page's metric and falls back to the
  // generic set for the hub (which ranks nothing) and for languages not yet translated.
  const topicLabel = bl ? bundeslandCopy(bl, lang).label : def ? p(`${def.key}.label`) : p("news.weather.label");
  const faqs = newsFaq(metric ?? null, lang, { topic: topicLabel }, (i) => ({
    q: p(`news.faqQ${i}`, { topic: topicLabel }),
    a: p(`news.faqA${i}`, { topic: topicLabel }),
  }));

  // The ranking's OWN production time, not the render time. With the last-known-good fallback a
  // page can legitimately serve an hour-old ranking, and both the visible "as of" line and
  // the structured data's `dateModified` have to say so rather than claim the numbers are from
  // this second.
  const nowIso = rankedAt.at;
  const topicImage = ogCityImage(title, "", heroLang ?? "en", title, { eyebrow: ogLabel, kind: "news" })[0].url;
  const ld = jsonLdScript([
    trailLd([{ name: p("news.crumbHome"), url: prefix || "/" }, { name: p("news.crumb"), url: `${prefix}/weather-news/${slug}` }]),
    // ── WAS DIESE SEITE IST, UND WAS SIE NICHT IST ───────────────────────────────────────
    //
    // Bis zum 12.10.2026 stand hier `NewsArticle`, und das war aus zwei Gruenden falsch.
    //
    // ERSTENS: `datePublished` war `CONTENT_EPOCH` — EINE Konstante fuer den ganzen Bestand.
    // Gemessen an vier Themen auf der Produktion (storm-bayern, heatwave-nrw, heatwave-europe,
    // uv-index-europe) trugen alle denselben Wert `2026-09-27T00:00:00.000Z`. Das sind 400
    // „Artikel", die im selben Augenblick erschienen sein sollen. Eine Veroeffentlichungszeit
    // hat diese Seite nicht, weil sie nichts veroeffentlicht: sie sortiert stuendlich neu.
    //
    // ZWEITENS, und das ist der eigentliche Punkt: die Seite ist keine Nachricht. Sie hat
    // keinen Autor, keinen Bericht und kein Ereignis — sie hat eine Rangliste von 30 Orten,
    // ein Verteilungsdiagramm und drei beantwortete Fragen. `NewsArticle` dafuer zu erklaeren
    // ist eine Behauptung ueber die Art des Inhalts, die der Inhalt nicht traegt.
    //
    // JETZT STEHT DA, WAS WIRKLICH DA IST: eine `CollectionPage`, deren Hauptsache eine
    // `ItemList` IST — und die Liste traegt die tatsaechlich gezeigten Orte in der tatsaechlich
    // gezeigten Reihenfolge. Das ist nicht weniger Strukturdatum, sondern mehr: der Wechsel
    // tauscht eine unbelegte Gattungsangabe gegen dreissig belegte Zeilen.
    //
    // `dateModified` bleibt und behaelt seine Bedeutung (die Produktionszeit der Rangliste,
    // nicht die Renderzeit — siehe oben). `datePublished` faellt ersatzlos weg: eine Zeit, die
    // es nicht gibt, ist durch keine andere Zahl zu ersetzen.
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: title,
      description: lead,
      url: `${SITE_URL}${prefix}/weather-news/${slug}`,
      dateModified: nowIso,
      image: [topicImage],
      inLanguage: bcp,
      isPartOf: { "@type": "WebSite", name: "Weathervio", url: SITE_URL },
      publisher: { "@type": "Organization", name: "Weathervio", logo: { "@type": "ImageObject", url: `${SITE_URL}/pwa-icon.svg` } },
      ...(ranked.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: ranked.length,
              itemListOrder:
                metric && METRIC_CFG[metric].dir === "asc"
                  ? "https://schema.org/ItemListOrderAscending"
                  : "https://schema.org/ItemListOrderDescending",
              itemListElement: ranked.map((r, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: localizedCity(r.name, lang, r.cc),
                ...(r.href ? { url: `${SITE_URL}${prefix}${r.href}` } : {}),
              })),
            },
          }
        : {}),
    },
    // Only on the indexable, data-backed state — a topic whose ranking is down is noindex, and a
    // FAQPage node on a noindex page is structured data nobody will ever read.
    ...(ranked.length > 0 ? [faqLd(faqs)] : []),
  ]);

  // Explainer prose (national data topics only — a Bundesland ranking carries no explainer copy).
  const explainTitle = def ? p(`${def.key}.explainTitle`) : "";
  const explainBody = def ? p(`${def.key}.explainBody`, { count: ranked.length }) : "";
  const hasExplainer = !!def && explainBody !== `${def.key}.explainBody` && explainTitle !== `${def.key}.explainTitle`;
  const values = ranked.map((r) => r.value);
  const moreLinks = buildMoreLinks(slug, bl, lang);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{p("news.crumbHome")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{p("news.crumb")}</span>
      </nav>

      {/* The hero sits on its own scene: the palette says what is ranked, the geometry where. Both
          are derived on the server from (metric, country), so the page a crawler reads is the page
          a reader sees, and two topics of the same country never look alike. */}
      <div className="relative isolate overflow-hidden rounded-3xl px-4 py-5 sm:px-6 sm:py-7">
        <NewsScene metric={metric} cc={sceneCountry} />
        <div className="relative">
          <NewsHeader
            topic={slug}
            lang={heroLang}
            lead={ranked[0] ? { city: topName, value: ranked[0].value, count: ranked.length } : {}}
            metric={metric}
            generatedAt={ranked.length ? Date.parse(nowIso) : undefined}
          />
        </div>
      </div>

      {metric && ranked.length >= 3 && (
        <NewsDistribution
          values={values}
          metric={metric}
          lang={heroLang ?? "en"}
          minLabel={METRIC_CFG[metric].fmt(Math.min(...values))}
          maxLabel={METRIC_CFG[metric].fmt(Math.max(...values))}
          title={p("news.dist.title")}
          caption={p("news.dist.caption", { count: ranked.length })}
        />
      )}

      {/* Every name in the table goes through the exonym table too, not just the winner in the lead:
          the German heatwave page listed "Seville" under "Sevilla" (15.09.2026). Done HERE on the
          server — NewsRanking is a client component, and importing localizedCity there would ship
          the whole exonym table to every news reader. The href keeps its canonical slug. */}
      {metric && ranked.length > 0 && (
        <NewsRanking rows={ranked.slice(0, 30).map((r) => ({ ...r, name: localizedCity(r.name, lang, r.cc) }))} metric={metric} lang={heroLang} />
      )}

      {hasExplainer && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{explainTitle}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{explainBody}</p>
        </section>
      )}

      {ranked.length > 0 && <FaqList faqs={faqs} lang={lang} />}

      {/* Only carry an ad on the indexable, data-backed ranking. The generic "weather"
          topic and any data-down topic render just the onward-links blocks and are
          noindex,follow — no ad on that thin/unindexed state. */}
      {ranked.length > 0 && <AdInArticle />}

      {/* Explore live weather — now rendered on EVERY topic (was data-down-fallback only), so a
          topic with a live ranking also carries a real onward-links block, not just sibling chips. */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("news.explore")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}/weather-maps/rain`} className="chip">{p("news.link.rainMap")}</Link>
          <Link href={`${prefix}/weather-maps/temperature`} className="chip">{p("news.link.tempMap")}</Link>
          <Link href={`${prefix}/best-weather-for-hiking`} className="chip">{p("news.link.bestRankings")}</Link>
        </div>
      </section>

      {/* Worldwide city forecasts — a dozen crawlable, localized links into strong city pages
          (each prefixed with the active /<lang>). Gives the news hub a geographic onward tier. */}
      <WorldViewStrip lang={lang} view="weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <section className="rounded-3xl glass p-5" aria-labelledby="weather-news-view-more">
        <h2 id="weather-news-view-more" className="text-sm font-semibold text-ink">{p("news.more")}</h2>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {moreLinks.map((l) => (
            <Link key={l.slug} href={`${l.en ? "" : prefix}/weather-news/${l.slug}`} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/** The "More weather news" onward links for `slug`, as {slug,label} in the render language.
 *  National-topic labels come from ps(); Bundesland labels from the Bundesland config. */
function buildMoreLinks(
  slug: string,
  bl: BundeslandTopic | undefined,
  lang: PageLang,
): Array<{ slug: string; label: string; en?: boolean }> {
  const p = (k: string) => ps(lang, k);
  const nationalLabel = (tp: NewsTopic) => p(`${TOPIC_KEY[tp]}.label`);
  // EIN VERWEIS, DEN DIE SEITE SOFORT WIEDER ABGIBT.
  //
  // 110 der 432 Bundesland-Themen tragen fuer 26 Sprachen gar keine eigene Fassung;
  // `bundeslandCopy` faellt dann auf das Englische zurueck. Das Sprachtor behandelt das richtig —
  // /ja/weather-news/heatwave-bayern kanonisiert auf die englische Adresse (an der Produktion
  // geprueft). Der Chip bewarb aber trotzdem die /ja/-Adresse, und zwar mit englischem Etikett:
  // eine japanische Seite verwies auf eine japanische URL, die sich selbst wieder abgibt, unter
  // dem Namen „Heatwave in Bavaria". Traegt das Thema in dieser Sprache nichts, zeigt der Verweis
  // jetzt dorthin, wo der Text steht — auf die englische Adresse. Etikett und Ziel sagen damit
  // dasselbe, und kein /<lang>/-Pfad wird beworben, den der Canonical gleich darauf verwirft.
  const blLink = (t: BundeslandTopic) => ({ slug: t.slug, label: bundeslandCopy(t, lang).label, en: !bundeslandHasLocale(t, lang) });
  const links: Array<{ slug: string; label: string; en?: boolean }> = [];
  if (bl) {
    // Region page → national counterpart (if any), same-country same-kind siblings, own metric twin.
    const nat = nationalCounterpart(bl);
    if (nat) links.push({ slug: nat, label: nationalLabel(nat as NewsTopic) });
    for (const s of siblingBundesland(bl)) links.push(blLink(s));
    const twin = getBundeslandTopic(`${bl.kind === "storm" ? "heatwave" : "storm"}-${bl.slug.replace(/^(storm|heatwave)-/, "")}`);
    if (twin) links.push(blLink(twin));
    return links;
  }
  // National topic → the other national topics, plus the matching-kind Bundesland pages (storm-germany
  // → the state storm rankings; heatwave-europe → the state heat rankings). "weather" gets nationals only.
  for (const tp of NEWS_TOPICS) if (tp !== slug) links.push({ slug: tp, label: nationalLabel(tp) });
  const kind = slug === "storm-germany" ? "storm" : slug === "heatwave-europe" ? "heat" : null;
  if (kind) {
    // Only the German regions roll up under the German/Europe national topics (Dutch provinces form
    // their own cluster, reached via the sitemap + their intra-province sibling links).
    for (const t of BUNDESLAND_TOPICS.filter((t) => t.kind === kind && bundeslandCountry(t) === "DE")) {
      links.push(blLink(t));
    }
  }
  return links;
}
