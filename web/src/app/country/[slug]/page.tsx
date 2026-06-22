import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryCodeFromSlug, countryName, countrySlug, topCitiesOf, cityPath, allCountrySlugs } from "@/lib/seo/locations";
import { getForecastDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { countryBreadcrumbLd, countryLd, jsonLdScript } from "@/lib/seo/jsonld";

export const revalidate = 3600;

// SSG a set of major-country hubs; the rest render on-demand (ISR).
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return allCountrySlugs().slice(0, 60).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cc = countryCodeFromSlug(slug);
  if (!cc) return { title: "Country weather — not found | SKYCAST" };
  const country = countryName(cc);
  const title = `${country} Weather — Forecasts for Every City | SKYCAST`;
  const description = `Weather across ${country}: current conditions and the 16-day forecast for every major city, plus air quality and pollen. Find your city's weather.`;
  const canonical = `${SITE_URL}/country/${countrySlug(cc)}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CountryWeatherPage({ params }: Props) {
  const { slug } = await params;
  const cc = countryCodeFromSlug(slug);
  if (!cc) notFound();
  const country = countryName(cc);
  const cities = topCitiesOf(cc, 60);
  const largest = cities[0];

  // A single headline snapshot from the largest city (one upstream call).
  let snapshot: { temp: number; cond: string } | null = null;
  if (largest) {
    try {
      const fc = await getForecastDirect(largest.lat, largest.lon);
      snapshot = { temp: round(fc.current.temperature), cond: conditionLabel(weatherInfo(fc.current.weatherCode).kind, "en") };
    } catch {
      snapshot = null;
    }
  }

  const summary =
    `Weather forecasts for ${cities.length} ${cities.length === 1 ? "city" : "cities"} across ${country}. ` +
    (snapshot && largest ? `In ${largest.name} it is currently ${snapshot.temp}°C and ${snapshot.cond.toLowerCase()}. ` : "") +
    `Browse current conditions, the hourly and 16-day forecast, air quality and pollen for any city below.`;

  const ld = jsonLdScript([countryBreadcrumbLd(cc), countryLd(cc)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{country}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather in {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Explore {country}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/best-weather/${countrySlug(cc)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best weather right now →</Link>
        </div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="Cities">
        <h2 className="text-sm font-semibold text-ink">Cities in {country}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <Link
              key={`${c.name}-${c.lat}-${c.lon}`}
              href={cityPath(c)}
              className="inset-surface rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:text-ink"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
