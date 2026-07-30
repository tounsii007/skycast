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
import { getYearHistoryCached } from "@/lib/seo/history-year-server";
import { isIsoDate } from "@/lib/history-day";
import { HistoryDateView, historyDateMetadata } from "@/components/seo/HistoryDateView";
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
const fmtDateY = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "narrow", timeZone: "UTC" });

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

/** Split a trailing ISO date off the slug: /weather-history/<city…>/<YYYY-MM-DD>. */
function splitDate(slug: string[]): { citySegs: string[]; date: string | null } {
  const last = slug[slug.length - 1];
  return slug.length >= 2 && isIsoDate(last) ? { citySegs: slug.slice(0, -1), date: last } : { citySegs: slug, date: null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { citySegs, date } = splitDate(slug);
  // resolveCityLoose (Java) MISSES Intl-vs-Java country-slug mismatches (congo-kinshasa,
  // turkiye, …); resolveCityServer recovers them deterministically so the history page
  // resolves for the same places the weather page does (no 404 mismatch).
  const city = (await resolveCityLoose(citySegs))?.city ?? (await resolveCityServer(citySegs));
  if (!city) return { title: "Weather history — location not found" };
  if (date) return historyDateMetadata(city, date); // date-specific page
  const country = countryName(city.countryCode);
  const title = `${city.name} Weather History — Past 12 Months & Records`;
  const description = `Historical weather for ${city.name}, ${country}: month-by-month average highs, lows and rainfall over the past year, the warmest, coldest and wettest days on record, plus a day-by-day recap of the last three weeks.`;
  const path = cityPath(city).replace("/weather/", "/weather-history/");
  const canonical = `${SITE_URL}${path}`;
  // Index when EITHER the fresh recent window OR the past-year archive resolves (on top of the
  // population gate). Both fetches are shared per-request (React cache) with the page.
  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const hasData = hasHistoryData(h) || !!year;
  const robots = cityDataRobots(city, hasData);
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
  const { citySegs, date } = splitDate(slug);
  const city = (await resolveCityLoose(citySegs))?.city ?? (await resolveCityServer(citySegs));
  if (!city) notFound();
  if (date) return <HistoryDateView city={city} date={date} />; // date-specific page
  const country = countryName(city.countryCode);

  // Shared per-request fetches (see air-cached / history-year-server) — generateMetadata gated on these.
  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const hasRecent = !!h && hasHistoryData(h);
  const historyPath = cityPath(city).replace("/weather/", "/weather-history/");

  if (!hasRecent && !year) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "History", url: historyPath }]),
      placeLd(city),
      webPageLd({ path: historyPath, name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather History</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Weather history is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  // ── Past 12 months (ERA5 actuals) ──
  const monthBars = year
    ? year.months.map((m) => ({ label: m.label.split(" ")[0], value: round(m.avgMax), color: tempColor(m.avgMax) }))
    : [];
  const yearRecords: Array<{ label: string; value: string; date: string; iso: string; accent: string }> = year
    ? [
        ...(year.warmest ? [{ label: "Hottest day", value: `${round(year.warmest.value)}°C`, date: fmtDateY(year.warmest.date), iso: year.warmest.date, accent: ACCENTS.bad }] : []),
        ...(year.coldest ? [{ label: "Coldest day", value: `${round(year.coldest.value)}°C`, date: fmtDateY(year.coldest.date), iso: year.coldest.date, accent: "#56b4e9" }] : []),
        ...(year.wettest ? [{ label: "Wettest day", value: `${round(year.wettest.value)} mm`, date: fmtDateY(year.wettest.date), iso: year.wettest.date, accent: ACCENTS.mod }] : []),
      ]
    : [];
  const yearSummary = year
    ? `Over the past 12 months in ${city.name}, ${country}, daily highs averaged ${round(year.avgMax)}°C and lows ${round(year.avgMin)}°C, with about ${round(year.totalPrecip)} mm of rain in total` +
      (year.warmest ? `. The hottest day reached ${round(year.warmest.value)}°C (${fmtDateY(year.warmest.date)})` : "") +
      (year.coldest ? ` and the coldest fell to ${round(year.coldest.value)}°C (${fmtDateY(year.coldest.date)}).` : ".")
    : "";

  // ── Recent 3 weeks (fresh forecast past_days) ──
  const t = hasRecent ? historyTrends(h!) : null;
  const recentBars = hasRecent ? h!.days.map((d) => ({ label: fmtDay(d.date), value: round(d.tempMax), color: tempColor(d.tempMax) })) : [];
  const trendWord = t ? (t.tempChange >= 0.5 ? "warming" : t.tempChange <= -0.5 ? "cooling" : "steady") : "steady";
  const recentSummary = t
    ? `In the last ${h!.days.length} days the average temperature was ${round(t.meanTemp)}°C with ${round(t.totalPrecip)} mm of rain, and the trend has been ${trendWord}.`
    : "";
  const recentRecords: Array<{ label: string; value: string; date: string; accent: string }> = t
    ? [
        ...(t.warmest ? [{ label: "Warmest day", value: `${round(t.warmest.tempMax)}°C`, date: fmtDate(t.warmest.date), accent: ACCENTS.bad }] : []),
        ...(t.coldest ? [{ label: "Coldest day", value: `${round(t.coldest.tempMin)}°C`, date: fmtDate(t.coldest.date), accent: "#56b4e9" }] : []),
        ...(t.wettest ? [{ label: "Wettest day", value: `${round(t.wettest.precipitationSum)} mm`, date: fmtDate(t.wettest.date), accent: ACCENTS.mod }] : []),
        ...(t.windiest ? [{ label: "Windiest day", value: `${round(t.windiest.windMax)} km/h`, date: fmtDate(t.windiest.date), accent: ACCENTS.warn }] : []),
      ]
    : [];

  const headline = year ? yearSummary : recentSummary;

  const faqs = [
    { q: `What has the weather been like in ${city.name} over the past year?`, a: year ? yearSummary : recentSummary },
    ...(hasRecent ? [{ q: `What has the weather been like in ${city.name} recently?`, a: recentSummary }] : []),
    ...(year ? [{ q: `What were the temperature extremes in ${city.name} this year?`, a: `${year.warmest ? `The hottest day hit ${round(year.warmest.value)}°C on ${fmtDateY(year.warmest.date)}` : ""}${year.coldest ? `, and the coldest dropped to ${round(year.coldest.value)}°C on ${fmtDateY(year.coldest.date)}` : ""}. Over the year the wettest single day brought ${year.wettest ? round(year.wettest.value) : 0} mm of rain.` }] : []),
    { q: `Where can I find the long-term climate averages for ${city.name}?`, a: `This page shows what the weather ACTUALLY was — month by month over the past year and day by day over the last three weeks. For the long-term picture — 10-year monthly normals and all-time records — see the climate page for ${city.name}, built from ERA5 reanalysis.` },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "History", url: historyPath }]),
    placeLd(city),
    webPageLd({ path: historyPath, name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `${city.name} weather history — monthly & daily highs, lows and rainfall`,
      description: headline,
      path: historyPath,
      temporalCoverage: year ? "P1Y" : `P${h!.days.length}D`,
      spatialPlace: `${city.name}, ${country}`,
      variables: ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Monthly mean temperature (°C)"],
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
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather History — Past 12 Months</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{headline}</p>
      </header>

      {year && (
        <>
          <section className="rounded-3xl glass p-5" aria-label="Monthly average high temperature">
            <h2 className="text-sm font-semibold text-ink">Average high by month — past 12 months</h2>
            <div className="mt-3">
              <AnimatedBars bars={monthBars} unit="°" height={72} />
            </div>
          </section>

          <section className="rounded-3xl glass p-5" aria-label="Month-by-month history">
            <h2 className="text-sm font-semibold text-ink">Month by month in {city.name}</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-ink-dim">
                    <th className="pb-2 font-semibold">Month</th>
                    <th className="pb-2 text-right font-semibold">Avg high</th>
                    <th className="pb-2 text-right font-semibold">Avg low</th>
                    <th className="pb-2 text-right font-semibold">Rainfall</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {year.months.map((m) => (
                    <tr key={m.ym}>
                      <td className="py-2 text-ink">{m.label}</td>
                      <td className="tnum py-2 text-right font-medium" style={{ color: tempColor(m.avgMax) }}>{round(m.avgMax)}°C</td>
                      <td className="tnum py-2 text-right text-ink-soft">{round(m.avgMin)}°C</td>
                      <td className="tnum py-2 text-right text-ink-soft">{round(m.totalPrecip)} mm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {yearRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label="Records over the past year">
              <h2 className="text-sm font-semibold text-ink">Extremes of the past year</h2>
              <p className="mt-1 text-xs text-ink-dim">Open a record day for its full recap.</p>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {yearRecords.map((rec) => (
                  <Link key={rec.label} href={`${historyPath}/${rec.iso}`} className="inset-surface group rounded-2xl px-3 py-3 transition hover:ring-1 hover:ring-brand/30">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{rec.label}</dt>
                    <dd className="tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="text-[10px] text-ink-dim group-hover:text-brand">{rec.date} &rarr;</dd>
                  </Link>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <AdInArticle />

      {hasRecent && (
        <>
          <section className="rounded-3xl glass p-5" aria-label="Recent daily high temperature">
            <h2 className="text-sm font-semibold text-ink">Last 3 weeks — daily high</h2>
            {recentSummary && <p className="mt-1 max-w-3xl text-sm text-ink-soft">{recentSummary}</p>}
            <div className="mt-3">
              <AnimatedBars bars={recentBars} unit="°" height={72} />
            </div>
          </section>

          {recentRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label="Notable days in the last three weeks">
              <h2 className="text-sm font-semibold text-ink">Notable days (last 3 weeks)</h2>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {recentRecords.map((rec) => (
                  <div key={rec.label} className="inset-surface rounded-2xl px-3 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{rec.label}</dt>
                    <dd className="tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="text-[10px] text-ink-dim">{rec.date}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">This page shows the weather that actually happened. For long-term month-by-month averages and all-time records over decades, open the climate page.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">Climate &amp; all-time records &rarr;</Link>
        </div>
      </section>
      <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
