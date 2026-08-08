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
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { NewsRanking } from "@/app/weather-news/[slug]/NewsRanking";
import { NewsHeader } from "@/app/weather-news/[slug]/NewsHeader";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdInArticle } from "@/components/ads";

const round = (n: number) => Math.round(n);

// Curated major European cities for the heatwave topic (independent of a DB lookup; each row still
// links to the city's forecast).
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

export type NewsTopic = "weather" | "heatwave-europe" | "storm-germany";
export const NEWS_TOPICS: NewsTopic[] = ["weather", "heatwave-europe", "storm-germany"];
// Topic → ps() key prefix (shared by metadata, chrome and the "More news" labels).
const TOPIC_KEY: Record<NewsTopic, string> = { weather: "news.weather", "heatwave-europe": "news.heat", "storm-germany": "news.storm" };

export function isNewsTopic(s: string): s is NewsTopic {
  return s === "weather" || s === "heatwave-europe" || s === "storm-germany";
}

/** Can the topic's live ranking be built (≥5 cities with data)? Drives the thin-content gate so a
 *  data topic whose upstream is down (only the "Explore" fallback renders) is not indexed. Reuses
 *  the SAME getBriefsDirect the render awaits (Next fetch memoization → shared, no extra round trip). */
async function newsDataAvailable(slug: NewsTopic): Promise<boolean> {
  try {
    const points =
      slug === "heatwave-europe"
        ? EUROPE_CITIES.map((c) => ({ lat: c.lat, lon: c.lon }))
        : slug === "storm-germany"
          ? (await topCitiesOf("DE", 30)).map((c) => ({ lat: c.lat, lon: c.lon }))
          : [];
    if (!points.length) return false;
    return (await getBriefsDirect(points)).filter(Boolean).length >= 5;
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
  const images = ogCityImage(title, "", (translated ? lang : "en"), title, undefined, p("news.weather.label"));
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

  type Row = { name: string; temp: number; tempMax: number; tempMin: number; wind: number; code: number; href?: string };
  let ranked: Row[] = [];
  let lead = p(`${TOPIC_KEY[slug]}.metaDesc`);
  if (slug === "heatwave-europe") {
    try {
      const briefs = await getBriefsDirect(EUROPE_CITIES.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = EUROPE_CITIES.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, code: b.weatherCode, href: cityWeatherPath(c.name, c.cc) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.temp - a.temp);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = p("news.heat.lead", { city: ranked[0].name, value: round(ranked[0].temp), count: ranked.length });
  } else if (slug === "storm-germany") {
    const cities = await topCitiesOf("DE", 30);
    try {
      const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = cities.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, code: b.weatherCode, href: cityPath(c) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.wind - a.wind);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = p("news.storm.lead", { city: ranked[0].name, value: round(ranked[0].wind), count: ranked.length });
  }

  const nowIso = new Date().toISOString();
  const publishedIso = `${CONTENT_EPOCH}T00:00:00.000Z`;
  const topicImage = ogCityImage(title, "", (heroLang ?? "en"), title, undefined, p("news.weather.label"))[0].url;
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
  const isWind = slug === "storm-germany";

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{p("news.crumbHome")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{p("news.crumb")}</span>
      </nav>

      <NewsHeader topic={slug} lang={heroLang} lead={ranked[0] ? { city: ranked[0].name, value: isWind ? ranked[0].wind : ranked[0].temp, count: ranked.length } : {}} />

      {ranked.length > 0 && <NewsRanking rows={ranked.slice(0, 30)} metric={isWind ? "wind" : "heat"} lang={heroLang} />}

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
