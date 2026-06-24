// About / methodology / data-sources — the E-E-A-T anchor for the whole SEO
// footprint: who runs SkyCast, which forecast models feed it, how often it
// updates, and how the scores are computed. Linked site-wide from the footer.
import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { jsonLdScript, trailLd } from "@/lib/seo/jsonld";

export const metadata: Metadata = {
  title: "About SkyCast — How It Works & Methodology",
  description:
    "How SkyCast works: the forecasting approach behind it, how often the data updates, the coverage of 1.15M+ places in 30 languages, and how the activity and comfort scores are calculated.",
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: "About SkyCast — How It Works & Methodology",
    description: "The forecasting approach, update cadence, coverage and scoring methodology behind SkyCast.",
    url: `${SITE_URL}/about`,
    siteName: "SkyCast",
    type: "website",
  },
};

// What powers the forecasts — described by what it DOES, without naming third-party providers.
const SOURCES: Array<{ name: string; role: string }> = [
  { name: "Leading global models", role: "Live conditions and the 16-day outlook blend the foremost national and international weather-service models into a single best-estimate forecast — no proprietary “black box”." },
  { name: "Resilient by design", role: "If the primary data stream is busy, the forecast automatically falls back to an independent second source, so every location always resolves." },
  { name: "Decades of history", role: "Climate averages, records and warming trends are computed from more than ten years of hourly reanalysis data." },
  { name: "A worldwide gazetteer", role: "1.15M+ cities, towns, villages and airports, each with its population and administrative region for precise, unambiguous search." },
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
          towns, villages and airports worldwide, in 30 languages. Every forecast, air-quality reading,
          pollen level and climate average is drawn from the world&rsquo;s leading open meteorological
          science — transparent and well-tested, never a proprietary &ldquo;black box&rdquo;.
        </p>
      </header>

      <Card title="What powers the forecasts" delay={1}>
        <ul className="space-y-2">
          {SOURCES.map((s) => (
            <li key={s.name}>
              <span className="font-medium text-ink">{s.name}</span>
              <span className="text-ink-soft"> — {s.role}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="How often it updates" delay={2}>
        <p>
          Live conditions and the hourly/16-day forecast refresh on a rolling 30-minute cycle; air
          quality and pollen refresh hourly. Climate averages are recomputed from the full multi-decade
          reanalysis history daily. Each page shows the time it was last updated.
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
