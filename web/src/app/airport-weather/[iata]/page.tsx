import type { Metadata } from "next";
import { tint } from "@/lib/colors";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { airportByIata, airportPath, nearbyAirports, topAirportParams } from "@/lib/seo/airports";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { getForecastCached } from "@/lib/seo/air-cached";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { estimateCeilingFt, flightCategory, categoryColor } from "@/lib/flugwetter";
import { dewPoint, compass } from "@/lib/units";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { AirportPlanes } from "@/components/seo/AirportPlanes";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { airportLd, airportBreadcrumbLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ iata: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return topAirportParams(30);
}

interface Props {
  params: Promise<{ iata: string }>;
}

const round = (n: number) => Math.round(n);

const CAT_DESC: Record<string, string> = {
  VFR: "good (visual flight rules)",
  MVFR: "marginal (marginal VFR)",
  IFR: "poor (instrument flight rules)",
  LIFR: "very poor (low IFR)",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { iata } = await params;
  const a = airportByIata(iata.replace(/-airport$/i, "")); // accept /airport/lhr-airport too
  if (!a) return { title: "Airport weather — not found" };
  const country = countryName(a.countryCode);
  const title = `${a.name} Airport (${a.iata}) Weather & Flight Category`;
  const description = `Live weather at ${a.name} Airport (${a.iata}), ${country}: visibility, wind, cloud ceiling, pressure and the current flight category (VFR/MVFR/IFR/LIFR).`;
  const canonical = `${SITE_URL}${airportPath(a)}`;
  // Dynamic per-airport OG card (was a bare text card) — the eyebrow marks it as the
  // aviation/flight-category surface so the social preview matches the page.
  const images = ogCityImage(`${a.name} (${a.iata})`, country, "en", `${a.name} Airport weather & flight category`, undefined, "Aviation");
  // Thin-indexing guard: the airport family has no population gate, and if the live forecast
  // is unavailable the page renders a bare H1 + "unavailable" line — noindex,follow it so a
  // transient upstream failure never indexes a thin page. Shared per-request fetch (the page
  // below reuses this result, no extra upstream call).
  const fc = await getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon));
  const hasData = hasForecastData(fc);
  return {
    title,
    description,
    robots: hasData ? undefined : { index: false, follow: true },
    alternates: hasData ? { canonical, languages: selfHreflang(canonical, SITE_URL) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function AirportWeatherPage({ params }: Props) {
  const { iata } = await params;
  const a = airportByIata(iata.replace(/-airport$/i, "")); // accept /airport/lhr-airport too
  if (!a) notFound();
  const country = countryName(a.countryCode);
  const near = nearbyAirports(a.lat, a.lon, 6, a.iata);
  const nearCity = await nearestCityToCoord(a.lat, a.lon); // onward link into the city tree
  const ld = jsonLdScript([airportBreadcrumbLd(a), airportLd(a)]);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed this and
  // noindexed the page if null; no second upstream call here.
  const fc = await getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon));

  if (!fc || !hasForecastData(fc)) {
    return (
      <div className="pb-6">
        <SetPagePlace name={`${a.name} (${a.iata})`} countryCode={a.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {a.name} Airport ({a.iata}) Weather
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live conditions are temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const c = fc.current;
  const dew = dewPoint(c.temperature, c.humidity);
  const ceilingFt = estimateCeilingFt(c.temperature, dew, c.cloudCover);
  const visSm = c.visibility > 0 ? c.visibility / 1609.34 : 10;
  const cat = flightCategory(ceilingFt, visSm);
  const catColor = categoryColor(cat);
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, "en");
  const visKm = c.visibility > 0 ? round(c.visibility / 1000) : null;

  const summary =
    `Current conditions at ${a.name} Airport (${a.iata}), ${country}: ${round(c.temperature)}°C, ${cond.toLowerCase()}, ` +
    `wind ${round(c.windSpeed)} km/h ${compass(c.windDirection)}` +
    (visKm != null ? `, visibility ${visKm} km` : "") +
    `. Flight conditions are ${CAT_DESC[cat]}.`;

  const facts: Array<[string, string]> = [
    ["Visibility", visKm != null ? `${visKm} km` : "—"],
    ["Ceiling", Number.isFinite(ceilingFt) ? `${round(ceilingFt)} ft` : "Unlimited"],
    ["Wind", `${round(c.windSpeed)} km/h ${compass(c.windDirection)}`],
    ["Gusts", c.windGusts > c.windSpeed ? `${round(c.windGusts)} km/h` : "—"],
    ["Cloud cover", `${round(c.cloudCover)}%`],
    ["Temperature", `${round(c.temperature)}°C`],
    ["Dew point", `${round(dew)}°C`],
    ["Pressure", `${round(c.pressure)} hPa`],
  ];

  // FAQ — rendered visibly below AND emitted as FAQPage JSON-LD (Google requires the
  // answers to be present on the page). Plus WebPage(dateModified) for E-E-A-T freshness.
  const faqs = [
    { q: `What is the current flight category at ${a.name} Airport (${a.iata})?`, a: `Conditions are currently ${cat} — ${CAT_DESC[cat]}, estimated from model visibility, cloud ceiling, wind and cloud cover (not an official METAR/TAF).` },
    { q: `What is the weather at ${a.name} Airport right now?`, a: summary },
    { q: `Where is ${a.name} Airport located?`, a: `${a.name} Airport (${a.iata}) is in ${country}${nearCity ? `, near ${nearCity.name}` : ""}.` },
    { q: "What is the difference between a METAR and a TAF?", a: "A METAR is the current observed weather report at an airport, updated about hourly; a TAF is the airport's official forecast for roughly the next 24–30 hours. Both are issued by aviation authorities — this page shows a model-based estimate for planning, so always read the official METAR and TAF before flight." },
  ];
  const updatedIso = new Date().toISOString(); // ISR render/revalidation time
  const ldFull = jsonLdScript([
    airportBreadcrumbLd(a),
    airportLd(a),
    webPageLd({ path: airportPath(a), name: `${a.name} Airport (${a.iata}) Weather`, dateModified: updatedIso, inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={`${a.name} (${a.iata})`} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldFull }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`/country/${countrySlug(a.countryCode)}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{a.iata}</span>
      </nav>

      <header className="relative min-h-[7.5rem]">
        <AirportPlanes accent={categoryColor(cat)} />
        <div className="relative z-10">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {a.name} Airport ({a.iata}) Weather
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
        </div>
      </header>

      {/* Airport pages skew to high-intent travellers (flights/trips) → one top banner. */}
      <AdBanner />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5" aria-label="Flight conditions">
        <div className="flex items-center gap-4">
          <span
            className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold tracking-tight"
            style={{ background: `${tint(catColor, 12)}`, color: catColor }}
          >
            {cat}
          </span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">Flight category</div>
            <div className="text-lg font-semibold text-ink">{cat}</div>
            <div className="text-sm text-ink-dim">Conditions {CAT_DESC[cat]}</div>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {facts.map(([k, v], i) => (
            <div key={k} className="inset-surface animate-rise rounded-2xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.05]" style={{ animationDelay: `${i * 0.05}s` }}>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
              <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11px] text-ink-dim">
          Flight category is estimated from model temperature, dew point, cloud cover and visibility — not an official METAR/TAF.
        </p>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="Nearby airports">
        <h2 className="text-sm font-semibold text-ink">Nearby Airports</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {near.map((n) => (
            <Link
              key={n.iata}
              href={airportPath(n)}
              className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30"
            >
              {n.name} ({n.iata})
            </Link>
          ))}
        </div>
      </section>

      {/* Onward edge into the city weather tree (so the airport family isn't a leaf). */}
      {nearCity && (
        <section className="rounded-3xl glass p-5" aria-label="Nearby city weather">
          <h2 className="text-sm font-semibold text-ink">Weather near {a.name} Airport</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={cityPath(nearCity)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{nearCity.name} weather</Link>
            <Link href={`/country/${countrySlug(a.countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">All {country} cities</Link>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label="FAQ">
        <h2 className="text-sm font-semibold text-ink">FAQ</h2>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <FreshnessNote lang="en" />
    </div>
  );
}
