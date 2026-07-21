import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { ogCityImage } from "@/lib/seo/og-url";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { resolveCityLoose, topCityParams } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getHistoryCached } from "@/lib/seo/air-cached";
import { hasHistoryData } from "@/lib/seo/data-quality";
import { historyTrends } from "@/lib/history";
import { tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "narrow", timeZone: "UTC" });

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // resolveCityLoose (Java) MISSES Intl-vs-Java country-slug mismatches (congo-kinshasa,
  // turkiye, …); resolveCityServer recovers them deterministically so the history page
  // resolves for the same places the weather page does (no 404 mismatch).
  const city = (await resolveCityLoose(slug))?.city ?? (await resolveCityServer(slug));
  if (!city) return { title: "Weather history — location not found" };
  const country = countryName(city.countryCode);
  const title = `${city.name} Weather History — Past 3 Weeks`;
  const description = `Recent weather history for ${city.name}, ${country}: daily highs and lows, total rainfall and the warmest, coldest and wettest days of the last three weeks.`;
  const path = cityPath(city).replace("/weather/", "/weather-history/");
  const canonical = `${SITE_URL}${path}`;
  // Also noindex when the recent history is unavailable/empty (transient failure → thin
  // fallback), on top of the population gate. Shared per-request fetch, reused by the page.
  const h = await getHistoryCached(city.lat, city.lon, 21);
  const hasHistory = hasHistoryData(h);
  const robots = cityDataRobots(city, hasHistory);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country) },
  };
}

export default async function HistoryPage({ params }: Props) {
  const { slug } = await params;
  const city = (await resolveCityLoose(slug))?.city ?? (await resolveCityServer(slug));
  if (!city) notFound();
  const country = countryName(city.countryCode);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed + gated on this.
  const h = await getHistoryCached(city.lat, city.lon, 21);

  if (!h || !hasHistoryData(h)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "History", url: cityPath(city).replace("/weather/", "/weather-history/") }]),
      placeLd(city),
      webPageLd({ path: cityPath(city).replace("/weather/", "/weather-history/"), name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather History</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Recent history is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const t = historyTrends(h);
  const bars = h.days.map((d) => ({ label: fmtDay(d.date), value: round(d.tempMax), color: tempColor(d.tempMax) }));
  const trendWord = t.tempChange >= 0.5 ? "warming" : t.tempChange <= -0.5 ? "cooling" : "steady";

  const summary =
    `Over the last ${h.days.length} days in ${city.name}, ${country} the average temperature was ${round(t.meanTemp)}°C with ${round(t.totalPrecip)} mm of rain. ` +
    `The trend has been ${trendWord}. ` +
    (t.warmest ? `The warmest day reached ${round(t.warmest.tempMax)}°C (${fmtDate(t.warmest.date)})` : "") +
    (t.coldest ? ` and the coldest dropped to ${round(t.coldest.tempMin)}°C (${fmtDate(t.coldest.date)}).` : ".");

  const records: Array<{ label: string; value: string; date: string; accent: string }> = [
    ...(t.warmest ? [{ label: "Warmest day", value: `${round(t.warmest.tempMax)}°C`, date: fmtDate(t.warmest.date), accent: ACCENTS.bad }] : []),
    ...(t.coldest ? [{ label: "Coldest day", value: `${round(t.coldest.tempMin)}°C`, date: fmtDate(t.coldest.date), accent: "#56b4e9" }] : []),
    ...(t.wettest ? [{ label: "Wettest day", value: `${round(t.wettest.precipitationSum)} mm`, date: fmtDate(t.wettest.date), accent: ACCENTS.mod }] : []),
    ...(t.windiest ? [{ label: "Windiest day", value: `${round(t.windiest.windMax)} km/h`, date: fmtDate(t.windiest.date), accent: ACCENTS.warn }] : []),
  ];

  const faqs = [
    { q: `What has the weather been like in ${city.name} recently?`, a: summary },
    { q: `How much has it rained in ${city.name} in the last 3 weeks?`, a: `${city.name} has had ${round(t.totalPrecip)} mm of rain over the last ${h.days.length} days.` },
    { q: `Where can I find long-term or all-time weather history for ${city.name}?`, a: `This page covers the last three weeks day by day. For the long-term picture — month-by-month averages and the hottest, coldest and wettest days on record over decades — see the climate page for ${city.name}, built from ERA5 reanalysis.` },
  ];
  const historyPath = cityPath(city).replace("/weather/", "/weather-history/");
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "History", url: historyPath }]),
    placeLd(city),
    webPageLd({ path: historyPath, name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    // The daily history IS a structured dataset (like the climate page) — model it as one
    // so it's eligible for Google Dataset Search. temporalCoverage = the covered window.
    datasetLd({
      name: `${city.name} recent weather history — daily highs, lows & rainfall`,
      description: summary,
      path: historyPath,
      temporalCoverage: `P${h.days.length}D`,
      spatialPlace: `${city.name}, ${country}`,
      variables: ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Daily maximum wind speed (km/h)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">History</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather History — Past 3 Weeks</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Daily high temperature</h2>
        <div className="mt-3">
          <AnimatedBars bars={bars} unit="°" height={72} />
        </div>
      </section>

      {records.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label="Period records">
          <h2 className="text-sm font-semibold text-ink">Notable days</h2>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {records.map((rec) => (
              <div key={rec.label} className="inset-surface rounded-2xl px-3 py-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{rec.label}</dt>
                <dd className="tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                <dd className="text-[10px] text-ink-dim">{rec.date}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">This page covers the last three weeks. For month-by-month averages and all-time records over decades, open the climate page.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">Climate &amp; all-time records &rarr;</Link>
        </div>
      </section>
      <AdInArticle />
    <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
