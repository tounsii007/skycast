import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cityPath } from "@/lib/seo/place-format";
import { topCitiesOf } from "@/lib/db/seo";
import { getBriefsDirect } from "@/lib/forecast-server";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityWeatherPath } from "@/lib/slug";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";
import { trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { NewsRanking } from "./NewsRanking";
import { NewsHeader } from "./NewsHeader";
import { AdInArticle } from "@/components/ads";

export const revalidate = 3600;

const round = (n: number) => Math.round(n);

// Major European cities for the heatwave topic (curated coords + country code keep it
// independent of a DB lookup while still letting each row link to the city's forecast).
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

type Topic = "weather" | "heatwave-europe" | "storm-germany";
const TOPICS: Record<Topic, { title: string; desc: string }> = {
  weather: { title: "Weather News — Live Conditions & Global Extremes", desc: "The latest live weather across the world — current extremes, rankings and interactive maps from Weathervio." },
  "heatwave-europe": { title: "Heatwave in Europe — Live Temperatures", desc: "Tracking the current heat across Europe: the hottest cities right now, live and updated hourly." },
  "storm-germany": { title: "Storms in Germany — Live Wind & Rain", desc: "Tracking stormy weather across Germany: the windiest and wettest cities right now, live and updated hourly." },
};

function isTopic(s: string): s is Topic {
  return s === "weather" || s === "heatwave-europe" || s === "storm-germany";
}

/** Can the topic's live ranking be built (≥1 city with data)? Drives the metadata thin-content
 *  gate so a data topic whose upstream is down (renders only the thin "Explore" fallback) is not
 *  indexed. Reuses the SAME getBriefsDirect the render awaits (Next fetch memoization → shared,
 *  no extra round trip). Non-data "weather" topic is gated separately (always noindex). */
async function newsDataAvailable(slug: Topic): Promise<boolean> {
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

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return Object.keys(TOPICS).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isTopic(slug)) return { title: "Weather news — not found" };
  const t = TOPICS[slug];
  const title = `${t.title}`;
  const canonical = `${SITE_URL}/weather-news/${slug}`;
  // Topic-specific OG card (was the generic site image) — eyebrow marks it as news.
  const images = ogCityImage(t.title, "", "en", t.title, undefined, "Weather News");
  // The generic "weather" topic never has a live ranking (always noindex). The two data-backed
  // topics stay indexable ONLY while their ranking is buildable — if the upstream is down they
  // render just the thin "Explore" fallback, so noindex,follow them until data returns
  // (self-heals on the next revalidation). Skipped during the constrained build (getBriefsDirect
  // returns [] there; no topic prerenders then anyway).
  const rankable = slug !== "weather" && (SKIP_DETAIL_PRERENDER || (await newsDataAvailable(slug)));
  return {
    robots: rankable ? undefined : { index: false, follow: true },
    title,
    description: t.desc,
    alternates: rankable ? { canonical, languages: selfHreflang(canonical, SITE_URL) } : { canonical },
    openGraph: { title, description: t.desc, url: canonical, siteName: "Weathervio", type: "article", images },
    twitter: { card: "summary_large_image", title, description: t.desc, images },
  };
}

export default async function NewsPage({ params }: Props) {
  const { slug } = await params;
  if (!isTopic(slug)) notFound();
  const meta = TOPICS[slug];

  // Live data for the two tracked topics.
  let ranked: Array<{ name: string; temp: number; tempMax: number; tempMin: number; wind: number; precip: number; code: number; href?: string }> = [];
  let lead = meta.desc;
  if (slug === "heatwave-europe") {
    try {
      const briefs = await getBriefsDirect(EUROPE_CITIES.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = EUROPE_CITIES.map((c, i) => {
        const b = briefs[i];
        // Link each heat-ranking row to the city's live forecast (was plain text → no
        // inbound HTML link from the topic page).
        return b ? { name: c.name, temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode, href: cityWeatherPath(c.name, c.cc) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.temp - a.temp);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = `Europe's hottest major city right now is ${ranked[0].name} at ${round(ranked[0].temp)}°C. Here is the live heat ranking across ${ranked.length} European cities, updated hourly.`;
  } else if (slug === "storm-germany") {
    const cities = await topCitiesOf("DE", 30);
    try {
      const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = cities.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, tempMax: b.tempMax, tempMin: b.tempMin, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode, href: cityPath(c) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.wind - a.wind);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = `The windiest German city right now is ${ranked[0].name} at ${round(ranked[0].wind)} km/h. Here is the live wind & rain ranking across ${ranked.length} German cities, updated hourly.`;
  }

  const nowIso = new Date().toISOString(); // live page; refreshed each ISR revalidation
  // Stable datePublished (the topic's editorial launch) so the article isn't re-"published"
  // on every ISR revalidation; dateModified tracks the live refresh.
  const publishedIso = `${CONTENT_EPOCH}T00:00:00.000Z`;
  const topicImage = ogCityImage(meta.title, "", "en", meta.title, undefined, "Weather News")[0].url;
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: "News", url: `/weather-news/${slug}` }]),
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: meta.title,
      description: lead,
      url: `${SITE_URL}/weather-news/${slug}`,
      datePublished: publishedIso,
      dateModified: nowIso,
      image: [topicImage],
      author: { "@type": "Organization", name: "Weathervio", url: SITE_URL },
      publisher: { "@type": "Organization", name: "Weathervio", logo: { "@type": "ImageObject", url: `${SITE_URL}/pwa-icon.svg` } },
    },
  ]);
  const isWind = slug === "storm-germany";

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">News</span>
      </nav>

      <NewsHeader topic={slug} lead={ranked[0] ? { city: ranked[0].name, value: isWind ? ranked[0].wind : ranked[0].temp, count: ranked.length } : {}} />

      {ranked.length > 0 ? (
        <NewsRanking rows={ranked.slice(0, 30)} metric={isWind ? "wind" : "heat"} />
      ) : (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">Explore live weather</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/weather-maps/rain" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Rain map</Link>
            <Link href="/weather-maps/temperature" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Temperature map</Link>
            <Link href="/best-weather-for-hiking" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best weather rankings</Link>
          </div>
        </section>
      )}

      {/* Single native in-article unit after the live ranking, before the topic interlinks. */}
      <AdInArticle />

      {/* Interlink the three news topics so none is orphaned. */}
      <section className="rounded-3xl glass p-5" aria-label="More news">
        <h2 className="text-sm font-semibold text-ink">More weather news</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(TOPICS) as Topic[]).filter((tp) => tp !== slug).map((tp) => (
            <Link key={tp} href={`/weather-news/${tp}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{TOPICS[tp].title}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
