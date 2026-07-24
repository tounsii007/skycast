import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { resolveCityLoose } from "@/lib/db/seo";
import { getClimateCached } from "@/lib/seo/climate-cached";
import { hasClimateData } from "@/lib/seo/climate-quality";
import type { ClimateRecord } from "@/lib/climate";
import { tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { cityDataRobots } from "@/lib/seo/robots";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const MONTHS_SHORT = Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(2001, m, 1)).toLocaleDateString("en", { month: "short", timeZone: "UTC" }));
const MONTHS_LONG = Array.from({ length: 12 }, (_, m) => new Date(Date.UTC(2001, m, 1)).toLocaleDateString("en", { month: "long", timeZone: "UTC" }));
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Climate — location not found" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Climate — Monthly Averages, Records & Trends`;
  const description = `The climate of ${r.city.name}, ${country}: month-by-month temperature and rainfall averages, all-time records and the warming trend, from 10 years of ERA5 reanalysis.`;
  const canonical = `${SITE_URL}/climate/${citySlug(r.city)}`; // canonical slug folds exonym/alias inputs onto one URL
  const clim = await getClimateCached(r.city.lat, r.city.lon, new Date().getUTCFullYear());
  const robots = cityDataRobots(r.city, hasClimateData(clim));
  return {
    title,
    description,
    // ERA5-backed deep tier: apply the shared 50,000 secondary-city floor and require a
    // complete climate record so only substantive city/data combinations remain indexable.
    robots,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(r.city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country) },
  };
}

export default async function ClimateCityPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);

  const year = new Date().getUTCFullYear();
  const clim = await getClimateCached(city.lat, city.lon, year);

  // No ERA5 data (e.g. the climate upstream is briefly unreachable) → render a useful
  // fallback that links onward, NOT a 404 (which a transient failure should never cause).
  if (!clim || !hasClimateData(clim)) {
    // Even without ERA5 data, emit the structural LD (place + page + breadcrumb) so the
    // page is never SEO-empty during a transient upstream rate-limit.
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Climate", url: `/climate/${citySlug(city)}` }]),
      placeLd(city),
      webPageLd({ path: `/climate/${citySlug(city)}`, name: `${city.name} Climate`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="space-y-5 pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">Climate</span>
        </nav>
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Climate of {city.name}, {country}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">The climate averages for {city.name} are being prepared — meanwhile, explore the live forecast and travel guide.</p>
        </header>
        <div className="flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best time to visit</Link>
        </div>
      </div>
    );
  }

  const temps = clim.monthlyTempNormal;
  const valid = temps.map((t, m) => ({ t, m })).filter((x): x is { t: number; m: number } => x.t != null);
  const warmest = valid.reduce((a, b) => (b.t > a.t ? b : a), valid[0]);
  const coolest = valid.reduce((a, b) => (b.t < a.t ? b : a), valid[0]);
  const bars = temps.map((t, m) => ({ label: MONTHS_SHORT[m], value: t != null ? round(t) : 0, color: t != null ? tempColor(t) : "#5b6b8c" }));

  const anomaly = clim.annualAnomaly;
  const anomalyText = Number.isFinite(anomaly)
    ? `${year} has been running ${Math.abs(anomaly).toFixed(1)}°C ${anomaly >= 0 ? "above" : "below"} the ${clim.baseline} average`
    : "";
  const summary =
    `The climate of ${city.name}, ${country}: the warmest month is ${MONTHS_LONG[warmest.m]} (avg ${round(warmest.t)}°C) and the coolest is ${MONTHS_LONG[coolest.m]} (avg ${round(coolest.t)}°C). ` +
    (anomalyText ? `${anomalyText}. ` : "") +
    `Monthly averages and all-time records below are computed from ${clim.baseline} ERA5 reanalysis.`;

  const records: Array<{ label: string; rec: ClimateRecord | null; unit: string; accent: string }> = [
    { label: "Hottest day", rec: clim.warmest, unit: "°C", accent: ACCENTS.bad },
    { label: "Coldest day", rec: clim.coldest, unit: "°C", accent: "#56b4e9" },
    { label: "Wettest day", rec: clim.wettest, unit: " mm", accent: ACCENTS.mod },
    { label: "Warmest night", rec: clim.warmestNight, unit: "°C", accent: ACCENTS.warn },
  ];

  // WeatherSpark-style depth from data we already compute: threshold-day counts + the
  // long-term warming trend (both previously unused on the page).
  const td = clim.thresholdNormal;
  const dayStats = [
    { label: "Hot days", sub: "max ≥ 30°C", n: td.hot },
    { label: "Summer days", sub: "max ≥ 25°C", n: td.summer },
    { label: "Frost nights", sub: "min < 0°C", n: td.frost },
    { label: "Tropical nights", sub: "min ≥ 20°C", n: td.tropicalNights },
    { label: "Ice days", sub: "max < 0°C", n: td.ice },
  ].filter((d) => d.n >= 1);
  const trend = clim.trend;

  const faqs = [
    { q: `What is the climate like in ${city.name}?`, a: summary },
    { q: `What is the hottest month in ${city.name}?`, a: `The warmest month in ${city.name} is ${MONTHS_LONG[warmest.m]}, with an average temperature of ${round(warmest.t)}°C.` },
    ...(td.hot >= 1 ? [{ q: `How many hot days does ${city.name} get?`, a: `${city.name} averages about ${Math.round(td.hot)} hot days a year — days when the temperature reaches 30°C or more — over the ${clim.baseline} baseline.` }] : []),
    ...(trend ? [{ q: `Is ${city.name} getting warmer?`, a: `Yes — since ${trend.firstYear}, the annual mean temperature in ${city.name} has risen by about ${trend.slopePerDecade.toFixed(2)}°C per decade, roughly ${trend.totalChange.toFixed(1)}°C in total, according to ERA5 reanalysis.` }] : []),
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Climate", url: `/climate/${citySlug(city)}` }]),
    placeLd(city),
    webPageLd({ path: `/climate/${citySlug(city)}`, name: `${city.name} Climate`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    // The monthly climate normals ARE a structured dataset → Dataset schema makes
    // the page eligible for Google Dataset Search.
    datasetLd({
      name: `${city.name} climate normals — monthly temperature & precipitation`,
      description: `Monthly average temperature and precipitation for ${city.name}, ${countryName(city.countryCode)}, derived from the last 10 years of ERA5 reanalysis climate data.`,
      path: `/climate/${citySlug(city)}`,
      temporalCoverage: "P10Y",
      spatialPlace: `${city.name}, ${countryName(city.countryCode)}`,
      variables: ["Average air temperature (°C)", "Monthly precipitation (mm)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Climate</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Climate of {city.name}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Average monthly temperature</h2>
        <div className="mt-3">
          <AnimatedBars bars={bars} unit="°" height={72} />
        </div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="Climate records">
        <h2 className="text-sm font-semibold text-ink">Records (last 10 years)</h2>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {records.map(({ label, rec, unit, accent }) => (
            <div key={label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{label}</dt>
              {rec ? (
                <>
                  <dd className="tnum mt-1 text-lg font-semibold" style={{ color: accent }}>{round(rec.value)}{unit}</dd>
                  <dd className="text-[10px] text-ink-dim">{fmtDate(rec.date)}</dd>
                </>
              ) : (
                <dd className="mt-1 text-sm text-ink-dim">—</dd>
              )}
            </div>
          ))}
        </dl>
      </section>

      {dayStats.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label="A typical year">
          <h2 className="text-sm font-semibold text-ink">A typical year in {city.name}</h2>
          <p className="mt-1 max-w-3xl text-sm text-ink-soft">How many days each year, averaged over the {clim.baseline} baseline, cross the temperature thresholds meteorologists watch:</p>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {dayStats.map((d) => (
              <div key={d.label} className="inset-surface rounded-2xl p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{d.label}</dt>
                <dd className="tnum mt-0.5 text-xl font-bold text-ink">{Math.round(d.n)}<span className="ml-1 text-xs font-normal text-ink-dim">/yr</span></dd>
                <dd className="text-[11px] text-ink-soft">{d.sub}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {trend && (
        <section className="rounded-3xl glass p-5" aria-label="Warming trend">
          <h2 className="text-sm font-semibold text-ink">Long-term warming trend</h2>
          <p className="mt-1 max-w-3xl text-sm text-ink-soft">
            Since {trend.firstYear}, the annual mean temperature in {city.name} has changed by about {trend.slopePerDecade >= 0 ? "+" : ""}{trend.slopePerDecade.toFixed(2)}°C per decade — roughly {trend.totalChange >= 0 ? "+" : ""}{trend.totalChange.toFixed(1)}°C across the {trend.lastYear - trend.firstYear} years to {trend.lastYear}, based on ERA5 reanalysis.
          </p>
          <Link href={`/climate/${citySlug(city)}/future`} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-ink ring-1 ring-white/15 transition hover:bg-white/15">
            See how {city.name}&rsquo;s climate is projected to change by 2050 →
          </Link>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label="How this is calculated">
        <h2 className="text-sm font-semibold text-ink">How these figures are calculated</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">
          Monthly normals are averaged over the {clim.baseline} baseline following WMO practice; the all-time records span the last 10 years; the threshold-day counts use the standard ETCCDI definitions (a &ldquo;hot day&rdquo; is a daily maximum of 30&#8201;°C or more). Every figure is derived from ERA5 reanalysis via Open-Meteo — a consistent, gap-free record that blends observations with a physical model for any location on Earth.
        </p>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/climate/${citySlug(city)}/future`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate change by 2050</Link>
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/best-time-to-visit/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Best time to visit</Link>
        </div>
      </section>
      <AdInArticle />
    <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <Link href="/about" className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">Climate averages from 10 years of ERA5 reanalysis · updated daily · Data: Open-Meteo / ECMWF ERA5.</Link>
    </div>
  );
}
