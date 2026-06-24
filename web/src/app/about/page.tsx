// About / methodology / data-sources — the E-E-A-T anchor for the whole SEO
// footprint: who runs SkyCast, which forecast models feed it, how often it
// updates, and how the scores are computed. Linked site-wide from the footer.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  title: "About SkyCast — Data Sources & Methodology",
  description:
    "How SkyCast works: the forecast models behind it (Open-Meteo, MET Norway, ERA5), how often the data updates, the coverage of 1.15M+ places in 30 languages, and how the activity and comfort scores are calculated.",
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: "About SkyCast — Data Sources & Methodology",
    description: "The forecast models, update cadence, coverage and scoring methodology behind SkyCast.",
    url: `${SITE_URL}/about`,
    siteName: "SkyCast",
    type: "website",
  },
};

const SOURCES: Array<{ name: string; url: string; role: string }> = [
  { name: "Open-Meteo", url: "https://open-meteo.com", role: "Primary forecast, air quality and pollen — an aggregate of national weather-service models (ICON, GFS, ECMWF, MET Norway, GEM)." },
  { name: "MET Norway (Yr)", url: "https://www.met.no", role: "Automatic fallback forecast when the primary upstream is throttled, so a location always resolves." },
  { name: "ERA5 reanalysis", url: "https://www.ecmwf.int/en/forecasts/dataset/ecmwf-reanalysis-v5", role: "10+ years of hourly history behind the climate averages, records and warming trends." },
  { name: "GeoNames", url: "https://www.geonames.org", role: "The gazetteer of 1.15M+ cities, towns and villages worldwide, with population and admin regions." },
];

function Card({ title, children, delay = 0 }: { title: string; children: React.ReactNode; delay?: number }) {
  return (
    <section className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: `${delay * 0.08}s` }}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: "About", url: "/about" }]),
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "@id": `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      name: "About SkyCast — Data Sources & Methodology",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">About</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">About SkyCast</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">
          SkyCast is an independent weather-intelligence platform covering 1.15&nbsp;million+ cities,
          towns, villages and airports worldwide, in 30 languages. Every forecast, air-quality
          reading, pollen level and climate average on the site comes from the open meteorological
          models listed below — there is no proprietary &ldquo;black box&rdquo; forecast.
        </p>
      </header>

      <Card title="Where the data comes from" delay={1}>
        <ul className="space-y-2">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-ink transition hover:underline">{s.name}</a>
              <span className="text-ink-soft"> — {s.role}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="How often it updates" delay={2}>
        <p>
          Live conditions and the hourly/16-day forecast refresh on a rolling 30-minute cycle; air
          quality and pollen refresh hourly. Climate averages are recomputed from the full ERA5
          history daily. Each page shows the time it was last updated.
        </p>
      </Card>

      <Card title="How the scores are calculated" delay={3}>
        <p>
          The comfort and activity scores (the 0–100 numbers on the outdoor, best-weather and compare
          pages) blend the variables that actually decide whether conditions are pleasant for a given
          activity — temperature versus the comfortable band, rain probability, wind, cloud cover and
          UV — each weighted for that activity. Air-quality and pollen levels follow the standard
          European AQI and pollen-count bands. They are guidance, not a substitute for an official
          warning from your national weather service.
        </p>
      </Card>

      <Card title="Coverage & languages" delay={4}>
        <p>
          Search any of 1.15&nbsp;million+ places for the live forecast, or explore{" "}
          <Link href="/maps/rain" className="text-ink transition hover:underline">interactive maps</Link>,{" "}
          <Link href="/best-weather-for-hiking" className="text-ink transition hover:underline">activity rankings</Link>,{" "}
          <Link href="/compare/london-vs-paris" className="text-ink transition hover:underline">city comparisons</Link> and{" "}
          <Link href="/best-time-to-visit/spain" className="text-ink transition hover:underline">travel guides</Link>. The
          interface and all forecast prose are available in 30 languages.
        </p>
      </Card>
    </div>
  );
}
