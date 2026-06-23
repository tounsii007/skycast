import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { topCitiesOf, cityPath } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript } from "@/lib/seo/jsonld";

export const revalidate = 3600;

const round = (n: number) => Math.round(n);

// Major European cities for the heatwave topic (curated coords keep it independent
// of a country lookup).
const EUROPE_CITIES: Array<{ name: string; lat: number; lon: number }> = [
  { name: "Madrid", lat: 40.42, lon: -3.7 }, { name: "Seville", lat: 37.39, lon: -5.99 }, { name: "Rome", lat: 41.89, lon: 12.51 },
  { name: "Athens", lat: 37.98, lon: 23.73 }, { name: "Lisbon", lat: 38.72, lon: -9.14 }, { name: "Paris", lat: 48.85, lon: 2.35 },
  { name: "Berlin", lat: 52.52, lon: 13.4 }, { name: "London", lat: 51.51, lon: -0.13 }, { name: "Vienna", lat: 48.21, lon: 16.37 },
  { name: "Naples", lat: 40.85, lon: 14.27 }, { name: "Barcelona", lat: 41.39, lon: 2.17 }, { name: "Marseille", lat: 43.3, lon: 5.37 },
  { name: "Budapest", lat: 47.5, lon: 19.04 }, { name: "Bucharest", lat: 44.43, lon: 26.1 }, { name: "Belgrade", lat: 44.8, lon: 20.47 },
];

type Topic = "weather" | "heatwave-europe" | "storm-germany";
const TOPICS: Record<Topic, { title: string; desc: string }> = {
  weather: { title: "Weather News & Live Conditions", desc: "The latest live weather across the world — current extremes, rankings and interactive maps from SKYCAST." },
  "heatwave-europe": { title: "Heatwave in Europe — Live Temperatures", desc: "Tracking the current heat across Europe: the hottest cities right now, live and updated hourly." },
  "storm-germany": { title: "Storms in Germany — Live Wind & Rain", desc: "Tracking stormy weather across Germany: the windiest and wettest cities right now, live and updated hourly." },
};

function isTopic(s: string): s is Topic {
  return s === "weather" || s === "heatwave-europe" || s === "storm-germany";
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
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
  const canonical = `${SITE_URL}/news/${slug}`;
  return {
    title,
    description: t.desc,
    alternates: { canonical },
    openGraph: { title, description: t.desc, url: canonical, siteName: "SKYCAST", type: "article" },
    twitter: { card: "summary_large_image", title, description: t.desc },
  };
}

export default async function NewsPage({ params }: Props) {
  const { slug } = await params;
  if (!isTopic(slug)) notFound();
  const meta = TOPICS[slug];

  // Live data for the two tracked topics.
  let ranked: Array<{ name: string; temp: number; wind: number; precip: number; code: number; href?: string }> = [];
  let lead = meta.desc;
  if (slug === "heatwave-europe") {
    try {
      const briefs = await getBriefsDirect(EUROPE_CITIES.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = EUROPE_CITIES.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.temp - a.temp);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = `Europe's hottest major city right now is ${ranked[0].name} at ${round(ranked[0].temp)}°C. Here is the live heat ranking across ${ranked.length} European cities, updated hourly.`;
  } else if (slug === "storm-germany") {
    const cities = topCitiesOf("DE", 40);
    try {
      const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
      ranked = cities.map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, temp: b.temperature, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode, href: cityPath(c) } : null;
      }).filter((x): x is NonNullable<typeof x> => x !== null).sort((a, b) => b.wind - a.wind);
    } catch {
      ranked = [];
    }
    if (ranked[0]) lead = `The windiest German city right now is ${ranked[0].name} at ${round(ranked[0].wind)} km/h. Here is the live wind & rain ranking across ${ranked.length} German cities, updated hourly.`;
  }

  const nowIso = new Date().toISOString(); // live page; refreshed each ISR revalidation
  const ld = jsonLdScript([
    {
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: meta.title,
      description: lead,
      url: `${SITE_URL}/news/${slug}`,
      datePublished: nowIso,
      dateModified: nowIso,
      image: [`${SITE_URL}/opengraph-image`],
      author: { "@type": "Organization", name: "SkyCast", url: SITE_URL },
      publisher: { "@type": "Organization", name: "SkyCast", logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` } },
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

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{meta.title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </header>

      {ranked.length > 0 ? (
        <section className="rounded-3xl glass p-5" aria-label="Live ranking">
          <h2 className="text-sm font-semibold text-ink">{isWind ? "Windiest cities right now" : "Hottest cities right now"}</h2>
          <ol className="mt-3 divide-y divide-white/5">
            {ranked.slice(0, 15).map((r, i) => {
              const headline = isWind ? `${round(r.wind)} km/h` : `${round(r.temp)}°C`;
              return (
                <li key={r.name} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="w-5 shrink-0 text-center text-xs text-ink-dim">{i + 1}</span>
                  <span className="flex-1 truncate text-ink">{r.href ? <Link href={r.href} className="transition hover:underline">{r.name}</Link> : r.name}</span>
                  <span className="flex-1 truncate text-xs text-ink-dim">{conditionLabel(weatherInfo(r.code).kind, "en")}</span>
                  <span className="tnum w-16 text-right font-semibold" style={{ color: i === 0 ? (isWind ? ACCENTS.warn : ACCENTS.bad) : undefined }}>{headline}</span>
                </li>
              );
            })}
          </ol>
        </section>
      ) : (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">Explore live weather</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/maps/rain" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Rain map</Link>
            <Link href="/maps/temperature" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Temperature map</Link>
            <Link href="/best-weather-for-hiking" className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best weather rankings</Link>
          </div>
        </section>
      )}
    </div>
  );
}
