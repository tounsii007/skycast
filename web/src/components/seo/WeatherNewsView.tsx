import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityPath } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { getBriefsDirect } from "@/lib/forecast-server";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityWeatherPath } from "@/lib/slug";
import { dewPoint } from "@/lib/units";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { METRIC_CFG, type NewsMetric } from "@/lib/seo/news-metrics";
import { NewsRanking } from "@/app/weather-news/[slug]/NewsRanking";
import { NewsHeader } from "@/app/weather-news/[slug]/NewsHeader";
import { NewsDistribution } from "@/components/seo/NewsDistribution";
import { ALPS_RESORTS } from "@/lib/seo/news-city-pools";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdInArticle } from "@/components/ads";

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

// LIVE topics (routed, prerendered, sitemapped). Order = display order in the "More news" cluster.
export const NEWS_TOPICS: NewsTopic[] = ["weather", "heatwave-europe", "cold-snap-europe", "storm-germany", "air-quality-europe", "sahara-dust-europe", "pollen-germany", "heavy-rain-europe", "snow-alps", "uv-index-europe", "tropical-nights-europe", "feels-like-europe", "mugginess-europe"];

type Geo = "europe" | "germany" | "alps";
interface NewsDef {
  key: string; // ps() key prefix (metadata + chrome + "More news" label)
  metric: NewsMetric; // drives fetch source, ranking direction, colour, format
  geo: Geo; // which curated city pool to rank
}

// The data-backed topics (everything except the generic "weather" hub). A topic's whole behaviour —
// what it fetches, how it sorts, how the value column reads — is this one row plus its METRIC_CFG.
const NEWS_DEFS: Record<Exclude<NewsTopic, "weather">, NewsDef> = {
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
const TOPIC_KEY: Record<NewsTopic, string> = {
  weather: "news.weather",
  ...(Object.fromEntries(Object.entries(NEWS_DEFS).map(([s, d]) => [s, d.key])) as Record<Exclude<NewsTopic, "weather">, string>),
};

export function isNewsTopic(s: string): s is NewsTopic {
  return (NEWS_TOPICS as string[]).includes(s);
}

export type NewsRow = { name: string; value: number; temp?: number; tempMax?: number; tempMin?: number; wind?: number; code?: number; href?: string };

/** The curated coordinate pool for a topic's geography, each row carrying its forecast link. */
async function poolFor(geo: Geo): Promise<Array<{ name: string; lat: number; lon: number; href?: string }>> {
  if (geo === "germany") {
    const cities = await topCitiesOf("DE", 30);
    return cities.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, href: cityPath(c) }));
  }
  const list = geo === "alps" ? ALPS_RESORTS : EUROPE_CITIES;
  return list.map((c) => ({ name: c.name, lat: c.lat, lon: c.lon, href: cityWeatherPath(c.name, c.cc) }));
}

/** Build the live ranking for a data-backed topic: fetch the metric across the geo's city pool,
 *  attach display fields, drop empties and sort by the metric's direction. Non-brief metrics load
 *  their (single-point) helper lazily so the module graph — and the SSR unit test — stays lean. */
async function buildRows(slug: Exclude<NewsTopic, "weather">): Promise<NewsRow[]> {
  const def = NEWS_DEFS[slug];
  const pool = await poolFor(def.geo);
  if (!pool.length) return [];
  const pts = pool.map((c) => ({ lat: c.lat, lon: c.lon }));
  const at = (i: number, value: number, extra: Partial<NewsRow> = {}): NewsRow => ({ name: pool[i].name, value, href: pool[i].href, ...extra });
  const wx = (b: { temperature: number; tempMax: number; tempMin: number; windSpeed: number; weatherCode: number }) => ({ temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, code: b.weatherCode });
  let rows: NewsRow[] = [];

  switch (def.metric) {
    case "heat":
    case "cold":
    case "wind":
    case "uv":
    case "warmNight":
    case "feels":
    case "mugginess": {
      const briefs = await getBriefsDirect(pts);
      rows = pool
        .map((_, i) => {
          const b = briefs[i];
          if (!b) return null;
          const value =
            def.metric === "wind" ? b.windSpeed
            : def.metric === "uv" ? b.uvIndexMax
            : def.metric === "warmNight" ? b.tempMin
            : def.metric === "feels" ? b.apparentTemperature
            : def.metric === "mugginess" ? dewPoint(b.temperature, b.humidity)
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
          const value = def.metric === "aqi" ? a?.usAqi : a?.pollen;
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
  }

  const dir = METRIC_CFG[def.metric].dir;
  rows.sort((a, b) => (dir === "asc" ? a.value - b.value : b.value - a.value));
  return rows;
}

/** Can the topic's live ranking be built (≥5 cities with data)? Drives the thin-content gate so a
 *  data topic whose upstream is down (only the "Explore" fallback renders) is not indexed. Reuses
 *  the SAME fetch the render awaits (Next fetch memoization → shared, no extra round trip). */
async function newsDataAvailable(slug: Exclude<NewsTopic, "weather">): Promise<boolean> {
  try {
    return (await buildRows(slug)).length >= 5;
  } catch {
    return false;
  }
}

/** Metadata for /weather-news/<topic> in `lang`. Indexable (data-backed topic with a live ranking)
 *  pages emit a gated hreflang cluster; an untranslated language canonicalises onto the English URL.
 *  The generic "weather" topic (no live ranking) and a data-down topic are noindex,follow. */
export async function weatherNewsMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  if (!isNewsTopic(slug)) return { title: "Weather news — not found" };
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const title = p(`${TOPIC_KEY[slug]}.metaTitle`);
  const description = p(`${TOPIC_KEY[slug]}.metaDesc`);
  const enPath = `/weather-news/${slug}`;
  const translated = lang !== "en" && hasNewsLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(title, "", translated ? lang : "en", title, undefined, p("news.weather.label"));
  const rankable = slug !== "weather" && (SKIP_DETAIL_PRERENDER || (await newsDataAvailable(slug)));
  return {
    robots: rankable ? undefined : { index: false, follow: true },
    title,
    description,
    alternates: rankable ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasNewsLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function WeatherNewsView({ slug, lang }: { slug: string; lang: PageLang }) {
  if (!isNewsTopic(slug)) notFound();
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  // The English root keeps its client-localized hero (app language); the /<lang> twin forces the
  // hero + ranking into `lang` at SSR so crawlers see localized content.
  const heroLang = lang === "en" ? undefined : lang;
  const title = p(`${TOPIC_KEY[slug]}.metaTitle`);

  const def = slug === "weather" ? null : NEWS_DEFS[slug];
  const metric = def?.metric;
  let ranked: NewsRow[] = [];
  let lead = p(`${TOPIC_KEY[slug]}.metaDesc`);
  if (def) {
    try {
      ranked = await buildRows(slug as Exclude<NewsTopic, "weather">);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = p(`${def.key}.lead`, { city: ranked[0].name, value: round(ranked[0].value), count: ranked.length });
  }

  const nowIso = new Date().toISOString();
  const publishedIso = `${CONTENT_EPOCH}T00:00:00.000Z`;
  const topicImage = ogCityImage(title, "", heroLang ?? "en", title, undefined, p("news.weather.label"))[0].url;
  const ld = jsonLdScript([
    trailLd([{ name: p("news.crumbHome"), url: prefix || "/" }, { name: p("news.crumb"), url: `${prefix}/weather-news/${slug}` }]),
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: title,
      description: lead,
      url: `${SITE_URL}${prefix}/weather-news/${slug}`,
      datePublished: publishedIso,
      dateModified: nowIso,
      image: [topicImage],
      inLanguage: bcp,
      author: { "@type": "Organization", name: "Weathervio", url: SITE_URL },
      publisher: { "@type": "Organization", name: "Weathervio", logo: { "@type": "ImageObject", url: `${SITE_URL}/pwa-icon.svg` } },
    },
  ]);

  const explainTitle = def ? p(`${def.key}.explainTitle`) : "";
  const explainBody = def ? p(`${def.key}.explainBody`, { count: ranked.length }) : "";
  const hasExplainer = !!def && explainBody !== `${def.key}.explainBody` && explainTitle !== `${def.key}.explainTitle`;
  const values = ranked.map((r) => r.value);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{p("news.crumbHome")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{p("news.crumb")}</span>
      </nav>

      <NewsHeader topic={slug} lang={heroLang} lead={ranked[0] ? { city: ranked[0].name, value: ranked[0].value, count: ranked.length } : {}} />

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

      {metric && ranked.length > 0 && <NewsRanking rows={ranked.slice(0, 30)} metric={metric} lang={heroLang} />}

      {hasExplainer && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{explainTitle}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-soft">{explainBody}</p>
        </section>
      )}

      {/* Only carry an ad on the indexable, data-backed ranking. The generic "weather"
          topic and any data-down topic render just the onward-links blocks and are
          noindex,follow — no ad on that thin/unindexed state. */}
      {ranked.length > 0 && <AdInArticle />}

      {/* Explore live weather — now rendered on EVERY topic (was data-down-fallback only), so a
          topic with a live ranking also carries a real onward-links block, not just sibling chips. */}
      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("news.explore")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}/weather-maps/rain`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{p("news.link.rainMap")}</Link>
          <Link href={`${prefix}/weather-maps/temperature`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{p("news.link.tempMap")}</Link>
          <Link href={`${prefix}/best-weather-for-hiking`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{p("news.link.bestRankings")}</Link>
        </div>
      </section>

      {/* Worldwide city forecasts — a dozen crawlable, localized links into strong city pages
          (each prefixed with the active /<lang>). Gives the news hub a geographic onward tier. */}
      <WorldViewStrip lang={lang} view="weather" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <section className="rounded-3xl glass p-5" aria-label={p("news.more")}>
        <h2 className="text-sm font-semibold text-ink">{p("news.more")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {NEWS_TOPICS.filter((tp) => tp !== slug).map((tp) => (
            <Link key={tp} href={`${prefix}/weather-news/${tp}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{p(`${TOPIC_KEY[tp]}.label`)}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
