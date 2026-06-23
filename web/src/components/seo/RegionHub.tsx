// Region (admin1) hub page — /weather/<country>/<region> (e.g. /weather/germany/
// hesse). Lists the region's cities; rendered by the city route when the 2nd path
// segment is a region rather than a city. Server component, ISR-cached.
import Link from "next/link";
import { countryName, cityPath, citiesInRegion, type ResolvedRegion } from "@/lib/seo/locations";
import { getForecastDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { countryBreadcrumbLd, itemListLd, jsonLdScript } from "@/lib/seo/jsonld";

const round = (n: number) => Math.round(n);

export async function RegionHub({ region }: { region: ResolvedRegion }) {
  const country = countryName(region.countryCode);
  const cities = citiesInRegion(region.countryCode, region.regionSlug, 80);
  const largest = cities[0];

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
    `Weather forecasts for ${cities.length} ${cities.length === 1 ? "city" : "cities"} across ${region.regionName}, ${country}. ` +
    (snapshot && largest ? `In ${largest.name} it is currently ${snapshot.temp}°C and ${snapshot.cond.toLowerCase()}. ` : "") +
    `Browse current conditions and the 16-day forecast for any city below.`;

  const ld = jsonLdScript([
    countryBreadcrumbLd(region.countryCode),
    itemListLd(`Cities in ${region.regionName}`, cities.map((c) => ({ name: c.name, url: cityPath(c) }))),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/country/${region.countrySlug}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{region.regionName}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather in {region.regionName}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Cities">
        <h2 className="text-sm font-semibold text-ink">Cities in {region.regionName}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <Link key={`${c.name}-${c.lat}-${c.lon}`} href={cityPath(c)} className="inset-surface rounded-xl px-3 py-2 text-sm text-ink-soft transition hover:text-ink">
              {c.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
