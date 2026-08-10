import type { Metadata } from "next";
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
  BUNDESLAND_SLUGS,
  BUNDESLAND_TOPICS,
  bundeslandCopy,
  bundeslandCountry,
  bundeslandHasLocale,
  getBundeslandTopic,
  isBundeslandNewsSlug,
  nationalCounterpart,
  siblingBundesland,
  type BundeslandTopic,
} from "@/lib/seo/bundesland-news";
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

// Every routable /weather-news slug — the national topics PLUS the per-Bundesland storm/heat
// rankings. Used by generateStaticParams in both the root and the /<lang> twin.
export const ALL_NEWS_SLUGS: string[] = [...NEWS_TOPICS, ...BUNDESLAND_SLUGS];

export function isNewsTopic(s: string): s is NewsTopic {
  return s === "weather" || s === "heatwave-europe" || s === "storm-germany";
}

/** Any recognised /weather-news slug (national topic or Bundesland topic). */
export function isAnyNewsSlug(s: string): boolean {
  return isNewsTopic(s) || isBundeslandNewsSlug(s);
}

/** Can the topic's live ranking be built (≥5 cities with data)? Drives the thin-content gate so a
 *  data topic whose upstream is down (only the "Explore" fallback renders) is not indexed. Reuses
 *  the SAME getBriefsDirect the render awaits (Next fetch memoization → shared, no extra round trip). */
/** A Bundesland's cities: the English-named admin1 region, falling back to the German-named slug when
 *  the store keyed the state natively (so the ranking self-corrects without a code change). */
async function bundeslandCities(bl: BundeslandTopic): Promise<Awaited<ReturnType<typeof citiesInRegion>>> {
  const cc = bundeslandCountry(bl);
  // Whole-country topic (e.g. Tunisia) → the country's most-populous cities, not one admin1 region.
  if (bl.wholeCountry) return topCitiesOf(cc, 30);
  const primary = await citiesInRegion(cc, bl.regionSlug, 30);
  if (primary.length || !bl.regionSlugAlt) return primary;
  return citiesInRegion(cc, bl.regionSlugAlt, 30);
}

async function newsDataAvailable(slug: string): Promise<boolean> {
  try {
    const bl = getBundeslandTopic(slug);
    const points = bl
      ? (await bundeslandCities(bl)).map((c) => ({ lat: c.lat, lon: c.lon }))
      : slug === "heatwave-europe"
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
  if (!isAnyNewsSlug(slug)) return { title: "Weather news — not found" };
  const bl = getBundeslandTopic(slug);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  // Bundesland topics carry self-contained copy (en + de, Dutch provinces also nl); national topics
  // route through ps(). The per-topic hreflang/translation gate differs accordingly: a region page
  // advertises exactly its authored locales + en + x-default, a national page the full news cluster.
  const hasLocale = bl ? (l: string) => bundeslandHasLocale(bl, l) : hasNewsLocale;
  const title = bl ? bundeslandCopy(bl, lang).metaTitle : p(`${TOPIC_KEY[slug as NewsTopic]}.metaTitle`);
  const description = bl ? bundeslandCopy(bl, lang).metaDesc : p(`${TOPIC_KEY[slug as NewsTopic]}.metaDesc`);
  const ogLabel = bl ? bundeslandCopy(bl, lang).label : p("news.weather.label");
  const enPath = `/weather-news/${slug}`;
  const translated = lang !== "en" && hasLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(title, "", (translated ? lang : "en"), title, undefined, ogLabel);
  // "weather" is the only never-rankable topic (generic hub, no live ranking). Bundesland + the two
  // national data topics are indexable once their live ranking clears the ≥5-city gate.
  const rankable = slug !== "weather" && (SKIP_DETAIL_PRERENDER || (await newsDataAvailable(slug)));
  return {
    robots: rankable ? undefined : { index: false, follow: true },
    title,
    description,
    alternates: rankable ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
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
  // A `storm` ranking sorts by wind; a `heat` ranking by temperature. Both the national storm-germany
  // and every Bundesland storm topic are wind-metric.
  const isWind = slug === "storm-germany" || bl?.kind === "storm";
  // Title + lead + OG label come from the Bundesland config for a state topic, else from ps().
  const title = bl ? bundeslandCopy(bl, lang).metaTitle : p(`${TOPIC_KEY[slug as NewsTopic]}.metaTitle`);
  const ogLabel = bl ? bundeslandCopy(bl, lang).label : p("news.weather.label");

  type Row = { name: string; temp: number; tempMax: number; tempMin: number; wind: number; code: number; href?: string };
  let ranked: Row[] = [];
  let lead = bl ? bundeslandCopy(bl, lang).lead({}) : p(`${TOPIC_KEY[slug as NewsTopic]}.metaDesc`);
  if (bl) {
    // Per-Bundesland ranking: the state's most-populous cities, sorted by the topic's metric.
    const cities = await bundeslandCities(bl);
    try {
      const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = cities.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, code: b.weatherCode, href: cityPath(c) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => (isWind ? b.wind - a.wind : b.temp - a.temp));
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = bundeslandCopy(bl, lang).lead({ city: ranked[0].name, value: isWind ? ranked[0].wind : ranked[0].temp, count: ranked.length });
  } else if (slug === "heatwave-europe") {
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
  const topicImage = ogCityImage(title, "", (heroLang ?? "en"), title, undefined, ogLabel)[0].url;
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

  // Onward links (the "More weather news" cluster). A Bundesland page links up to its national
  // counterpart, across to the same-kind sibling states, and over to its own other-metric twin; a
  // national data topic links down to the matching-kind Bundesland pages plus the other nationals.
  const moreLinks = buildMoreLinks(slug, bl, lang);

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

      {/* A lone topic with no national/sibling counterparts (e.g. the standalone Tunisia ranking)
          has no onward-news links — skip the section entirely rather than render an empty heading. */}
      {moreLinks.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={p("news.more")}>
          <h2 className="text-sm font-semibold text-ink">{p("news.more")}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {moreLinks.map((l) => (
              <Link key={l.slug} href={`${prefix}/weather-news/${l.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{l.label}</Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

/** The "More weather news" onward links for `slug`, as {slug,label} in the render language.
 *  National-topic labels come from ps(); Bundesland labels from the Bundesland config. */
function buildMoreLinks(
  slug: string,
  bl: BundeslandTopic | undefined,
  lang: PageLang,
): Array<{ slug: string; label: string }> {
  const p = (k: string) => ps(lang, k);
  const nationalLabel = (tp: NewsTopic) => p(`${TOPIC_KEY[tp]}.label`);
  const links: Array<{ slug: string; label: string }> = [];
  if (bl) {
    // Region page → national counterpart (if any), same-country same-kind siblings, own metric twin.
    const nat = nationalCounterpart(bl);
    if (nat) links.push({ slug: nat, label: nationalLabel(nat as NewsTopic) });
    for (const s of siblingBundesland(bl)) links.push({ slug: s.slug, label: bundeslandCopy(s, lang).label });
    const twin = getBundeslandTopic(`${bl.kind === "storm" ? "heatwave" : "storm"}-${bl.slug.replace(/^(storm|heatwave)-/, "")}`);
    if (twin) links.push({ slug: twin.slug, label: bundeslandCopy(twin, lang).label });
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
      links.push({ slug: t.slug, label: bundeslandCopy(t, lang).label });
    }
  }
  return links;
}
