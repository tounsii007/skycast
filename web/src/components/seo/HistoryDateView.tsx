import type { Metadata } from "next";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { getDayHistoryCached } from "@/lib/seo/history-day-server";
import { classifyHistoryDate } from "@/lib/history-day";
import { cityDataRobots } from "@/lib/seo/robots";
import { tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";

const round = (n: number) => Math.round(n);
const pretty = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortD = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });
const datePath = (city: City, date: string) => `${cityPath(city).replace("/weather/", "/weather-history/")}/${date}`;

/** Metadata for /weather-history/<city>/<date>. Indexable ONLY inside the recent window (and with
 *  data); older-but-valid dates and the ERA5-latency window are noindex,follow — the thin-content
 *  guard against an unbounded city×date index. */
export async function historyDateMetadata(city: City, date: string): Promise<Metadata> {
  const country = countryName(city.countryCode);
  const cls = classifyHistoryDate(date);
  const title = `Weather in ${city.name} on ${pretty(date)}`;
  const description = `The weather in ${city.name}, ${country} on ${pretty(date)}: the recorded high, low, rainfall and wind for that day, from ERA5 reanalysis.`;
  const canonical = `${SITE_URL}${datePath(city, date)}`;
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;
  // Indexable only when: inside the recent window, the day resolved, AND the city clears the
  // population/quality gate (cityDataRobots returns a noindex object otherwise).
  const indexable = cls.kind === "ok" && cls.indexable && !!day && !cityDataRobots(city, true);
  return {
    title,
    description,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: indexable ? { canonical, languages: selfHreflang(canonical, SITE_URL) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "article", images: ogCityImage(city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country) },
  };
}

export async function HistoryDateView({ city, date }: { city: City; date: string }) {
  const country = countryName(city.countryCode);
  const histPath = cityPath(city).replace("/weather/", "/weather-history/");
  const cls = classifyHistoryDate(date);
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;

  const crumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href="/" className="transition hover:text-ink">Home</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={histPath} className="transition hover:text-ink">History</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">{shortD(date)}</span>
    </nav>
  );

  // No data (too recent / archive gap / far past miss) → graceful, noindexed note pointing back.
  if (!day) {
    const note =
      cls.kind === "tooRecent"
        ? `That date is within the last few days — the reanalysis archive doesn't cover it yet. See the recent day-by-day recap on the ${city.name} weather history page.`
        : `The archived weather for ${city.name} on ${pretty(date)} isn't available right now. See the full ${city.name} weather history.`;
    return (
      <div className="space-y-4 pb-6">
        {crumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather in {city.name} on {pretty(date)}</h1>
        <p className="max-w-2xl text-sm text-ink-dim">{note}</p>
        <Link href={histPath} className="inset-surface inline-block rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{city.name} weather history &rarr;</Link>
      </div>
    );
  }

  const cond = day.code != null ? conditionLabel(weatherInfo(day.code).kind, "en") : null;
  const lead =
    `On ${pretty(date)}, ${city.name}, ${country} recorded a high of ${round(day.max)}°C and a low of ${round(day.min)}°C` +
    (cond ? ` with ${cond.toLowerCase()}` : "") +
    `. About ${round(day.precip)} mm of precipitation fell` +
    (Number.isFinite(day.wind) ? `, and winds reached up to ${round(day.wind)} km/h.` : ".");

  const stats: Array<{ label: string; value: string; accent: string }> = [
    { label: "High", value: `${round(day.max)}°C`, accent: ACCENTS.bad },
    { label: "Low", value: `${round(day.min)}°C`, accent: "#56b4e9" },
    { label: "Rainfall", value: `${round(day.precip)} mm`, accent: ACCENTS.mod },
    ...(Number.isFinite(day.wind) ? [{ label: "Max wind", value: `${round(day.wind)} km/h`, accent: ACCENTS.warn }] : []),
  ];

  const faqs = [
    { q: `What was the weather in ${city.name} on ${pretty(date)}?`, a: lead },
    { q: `How hot did it get in ${city.name} that day?`, a: `${city.name} reached a high of ${round(day.max)}°C and a low of ${round(day.min)}°C on ${pretty(date)}.` },
    { q: `Where can I see more weather history for ${city.name}?`, a: `The ${city.name} weather history page has the past 12 months month by month plus the last three weeks day by day; the climate page has 10-year averages and all-time records.` },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "History", url: histPath }, { name: shortD(date), url: datePath(city, date) }]),
    placeLd(city),
    webPageLd({ path: datePath(city, date), name: `Weather in ${city.name} on ${pretty(date)}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `${city.name} weather on ${pretty(date)} — recorded high, low, rainfall & wind`,
      description: lead,
      path: datePath(city, date),
      temporalCoverage: date,
      spatialPlace: `${city.name}, ${country}`,
      variables: ["Maximum temperature (°C)", "Minimum temperature (°C)", "Precipitation (mm)", "Maximum wind speed (km/h)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {crumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Weather in {city.name} on {pretty(date)}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </header>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label="Recorded conditions">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl glass p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{s.label}</div>
            <div className="tnum mt-1 text-2xl font-bold" style={{ color: s.accent }}>{s.value}</div>
          </div>
        ))}
      </section>

      {day.strip.length > 1 && (
        <section className="rounded-3xl glass p-5" aria-label="Surrounding days">
          <h2 className="text-sm font-semibold text-ink">The days around {shortD(date)}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[360px] text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-ink-dim">
                  <th className="pb-2 font-semibold">Day</th>
                  <th className="pb-2 text-right font-semibold">High</th>
                  <th className="pb-2 text-right font-semibold">Low</th>
                  <th className="pb-2 text-right font-semibold">Rain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {day.strip.map((s) => (
                  <tr key={s.date} className={s.date === date ? "font-semibold" : undefined}>
                    <td className="py-2 text-ink">{shortD(s.date)}{s.date === date ? " ·" : ""}</td>
                    <td className="tnum py-2 text-right" style={{ color: tempColor(s.max) }}>{round(s.max)}°C</td>
                    <td className="tnum py-2 text-right text-ink-soft">{round(s.min)}°C</td>
                    <td className="tnum py-2 text-right text-ink-soft">{round(s.precip)} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More weather history for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={histPath} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">Past 12 months &amp; recent weeks &rarr;</Link>
          <Link href={`/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate &amp; all-time records</Link>
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Current forecast</Link>
        </div>
      </section>
      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
