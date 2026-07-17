import type { Metadata } from "next";
import { cache } from "react";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug, citySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug, topCitiesOf, allCountrySlugs } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS, tint } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, countryLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 3600;

const N = 50;

export async function generateStaticParams(): Promise<{ country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return (await allCountrySlugs()).slice(0, 40).map((country) => ({ country }));
}

interface Props {
  params: Promise<{ country: string }>;
}

const round = (n: number) => Math.round(n);

type Scored = { name: string; slug: string; temp: number; wind: number; precip: number; code: number };

// Per-request-memoised ranking fetch (React cache) so generateMetadata and the page share
// ONE fetch: metadata reads it to decide indexability, the page reads it to render. The
// underlying getBriefsSparse is additionally Redis-cached per country (rank:<cc>) across
// requests + replicas, so this never adds an upstream call.
const getScored = cache(async (cc: string): Promise<Scored[]> => {
  const cities = await topCitiesOf(cc, N);
  try {
    // Gap-tolerant (see BestWeather): getBriefsDirect truncates to the leading contiguous run
    // under an Open-Meteo 429, collapsing the country record list to 2–3 cities; sparse fills ~all.
    const briefs = await cachedJson(`rank:${cc}:${N}`, RANK_BRIEFS_TTL, () =>
      getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon })), { metnoCap: cities.length }),
    );
    return cities
      .map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, slug: citySlug(c), temp: b.temperature, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode } : null;
      })
      .filter((x): x is Scored => x !== null);
  } catch {
    return [];
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc) return { title: "Weather records — country not found" };
  const country = countryName(cc);
  const title = `${country} Weather Extremes — Hottest & Coldest Cities`;
  const description = `Live weather extremes across ${country}: where it is hottest, coldest, windiest and wettest right now, ranked across its major cities.`;
  const canonical = `${SITE_URL}/weather-records/${countrySlug(cc)}`;
  const images = ogCityImage(country, "", "en", title);
  // Protect against thin indexing: if the live ranking is empty (transient Open-Meteo 429),
  // the page renders a bare "temporarily unavailable" shell — noindex,follow it so a blip
  // never lands a thin page in the index. Recovers to indexable on the next good ISR pass.
  const scored = await getScored(cc);
  return {
    title,
    description,
    robots: scored.length === 0 ? { index: false, follow: true } : undefined,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function WeatherRecordsPage({ params }: Props) {
  const { country: slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc) notFound();
  const country = countryName(cc);
  const scored = await getScored(cc);

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href="/" className="transition hover:text-ink">Home</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={`/country/${countrySlug(cc)}`} className="transition hover:text-ink">{country}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">Weather extremes</span>
    </nav>
  );

  if (scored.length === 0) {
    // Keep the page indexable + structurally described even if the live batch fails — the
    // country + page entities don't depend on the ranking data.
    const fbLd = jsonLdScript([
      trailLd([
        { name: "Home", url: "/" },
        { name: country, url: `/country/${countrySlug(cc)}` },
        { name: "Weather extremes", url: `/weather-records/${countrySlug(cc)}` },
      ]),
      countryLd(cc),
      webPageLd({ path: `/weather-records/${countrySlug(cc)}`, name: `Weather Extremes in ${country}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="space-y-4 pb-6">
        <SetPagePlace name={country} countryCode={cc} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather Extremes in {country}</h1>
        <p className="max-w-2xl text-sm text-ink-dim">Live data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const hottest = scored.reduce((a, b) => (b.temp > a.temp ? b : a));
  const coldest = scored.reduce((a, b) => (b.temp < a.temp ? b : a));
  const windiest = scored.reduce((a, b) => (b.wind > a.wind ? b : a));
  const wettest = scored.reduce((a, b) => (b.precip > a.precip ? b : a));
  const ranked = [...scored].sort((a, b) => b.temp - a.temp);

  const extremes: Array<{ label: string; city: string; value: string; accent: string }> = [
    { label: "Hottest", city: hottest.name, value: `${round(hottest.temp)}°C`, accent: ACCENTS.bad },
    { label: "Coldest", city: coldest.name, value: `${round(coldest.temp)}°C`, accent: "#56b4e9" },
    { label: "Windiest", city: windiest.name, value: `${round(windiest.wind)} km/h`, accent: ACCENTS.warn },
    { label: "Wettest", city: wettest.name, value: `${round(wettest.precip)}%`, accent: ACCENTS.mod },
  ];

  const summary = `Right now across ${country}, ${hottest.name} is the hottest city at ${round(hottest.temp)}°C and ${coldest.name} the coldest at ${round(coldest.temp)}°C — a ${round(hottest.temp - coldest.temp)}°C spread across ${scored.length} cities.`;
  // English FAQ — this is a self-canonical EN-only family, so English is the indexable surface.
  const faqs = [
    { q: `Which city in ${country} has the most extreme weather right now?`, a: `${summary} ${windiest.name} is the windiest at ${round(windiest.wind)} km/h and ${wettest.name} has the highest rain chance at ${round(wettest.precip)}%.` },
    { q: "How are these weather extremes measured?", a: `The hottest, coldest, windiest and wettest cities are picked live from the current conditions across ${country}'s major cities, computed from numerical weather models via Open-Meteo and MET Norway.` },
    { q: "How often do the records update?", a: "The ranking refreshes on the live forecast cadence — roughly hourly — so it always reflects the current situation across the country, not all-time historical records." },
    { q: `Where can I find all-time weather records for ${country}?`, a: `This page ranks the live extremes across ${country}'s cities right now. For all-time records — the hottest, coldest and wettest days ever recorded — open the climate page of any city below: each one lists its historical extremes drawn from decades of ERA5 reanalysis data.` },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "/" },
      { name: country, url: `/country/${countrySlug(cc)}` },
      { name: "Weather extremes", url: `/weather-records/${countrySlug(cc)}` },
    ]),
    itemListLd(`Weather extremes in ${country}`, ranked.map((r) => ({ name: r.name, url: `/weather/${countrySlug(cc)}/${r.slug}` })), "", "Descending"),
    countryLd(cc),
    webPageLd({ path: `/weather-records/${countrySlug(cc)}`, name: `Weather Extremes in ${country}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `${country} weather extremes — hottest, coldest, windiest & wettest cities`,
      description: `Live weather extremes across ${country}: the hottest, coldest, windiest and wettest cities right now, ranked across ${scored.length} major cities.`,
      path: `/weather-records/${countrySlug(cc)}`,
      spatialPlace: country,
      variables: ["Air temperature (°C)", "Wind speed (km/h)", "Precipitation probability (%)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={country} countryCode={cc} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather Extremes in {country} Right Now</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Current extremes">
        {extremes.map((e, i) => (
          <div key={e.label} className="animate-rise rounded-3xl glass p-4 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/10" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{e.label}</div>
            <div className="tnum mt-1 text-2xl font-bold" style={{ color: e.accent, textShadow: `0 0 16px ${tint(e.accent, 20)}` }}>{e.value}</div>
            <div className="truncate text-xs text-ink-soft">{e.city}</div>
          </div>
        ))}
      </section>

      {/* Mid-content ad — this content page shows 2 ads on small/medium. */}
      <AdInArticle />

      <section className="rounded-3xl glass p-5" aria-label="Temperature ranking">
        <h2 className="text-sm font-semibold text-ink">Cities by temperature</h2>
        <ol className="mt-3 divide-y divide-white/5">
          {ranked.slice(0, 20).map((r, i) => {
            const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
            return (
              <li key={r.name} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.025, 0.5)}s` }}>
                {/* Row links to the city's live forecast — the ranking was plain text before,
                    so these cities had no inbound HTML link from the records page (K12). */}
                <Link href={`/weather/${countrySlug(cc)}/${r.slug}`} className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-white/[0.035]">
                  <span className={`w-5 shrink-0 text-center text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{i + 1}</span>
                  <span className="flex-1 truncate text-ink group-hover:text-brand">{r.name}</span>
                  <span className="flex-1 truncate text-xs text-ink-dim">{conditionLabel(weatherInfo(r.code).kind, "en")}</span>
                  <span className="tnum w-12 text-right font-medium text-ink">{round(r.temp)}°C</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
      {/* All-time records intent: the ranking above is LIVE; route the "records" searcher to
          the per-city climate pages, which carry the actual all-time extremes (ERA5). */}
      <section className="rounded-3xl glass p-5" aria-label="All-time records by city">
        <h2 className="text-sm font-semibold text-ink">All-time records by city</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">The ranking above is live. For the hottest, coldest and wettest days ever recorded, open a city&rsquo;s climate page — each lists its historical extremes drawn from decades of ERA5 reanalysis.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ranked.slice(0, 12).map((r) => (
            <Link key={r.slug} href={`/climate/${r.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:ring-1 hover:ring-brand/30">{r.name}</Link>
          ))}
        </div>
      </section>
      {/* FAQ — crawlable Q&A matching the faqLd() above (K22 was missing). */}
      <FaqList faqs={faqs} lang="en" />
      {/* Pre-footer ad — after the live extremes ranking. */}
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
