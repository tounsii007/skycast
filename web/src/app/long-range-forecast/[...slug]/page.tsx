import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { resolveCityLoose, topCityParams } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import type { City } from "@/lib/world-cities";
import { cityDataRobots } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { getClimateCached } from "@/lib/seo/climate-cached";
import { buildLongRange } from "@/lib/long-range";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { tempColor } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 10800; // 3 h — the 16-day model refreshes a few times a day

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);
const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { day: "numeric", month: "short", timeZone: "UTC" });
const fmtDow = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });
const lrPath = (city: City) => cityPath(city).replace("/weather/", "/long-range-forecast/");

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

async function load(slug: string[]) {
  const city = (await resolveCityLoose(slug))?.city ?? (await resolveCityServer(slug));
  if (!city) return null;
  const year = new Date().getUTCFullYear();
  const [forecast, climate] = await Promise.all([getForecastCached(city.lat, city.lon), getClimateCached(city.lat, city.lon, year)]);
  return { city, lr: buildLongRange(forecast, climate) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await load(slug);
  if (!r) return { title: "Long-range forecast — location not found" };
  const { city, lr } = r;
  const country = countryName(city.countryCode);
  const title = `${city.name} Long-Range Weather Forecast — Next 6 Weeks`;
  const description = `Long-range weather outlook for ${city.name}, ${country}: a detailed 16-day forecast plus the typical conditions expected for weeks 3–6, from ERA5 climatology.`;
  const canonical = `${SITE_URL}${lrPath(city)}`;
  const robots = cityDataRobots(city, !!lr);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country) },
  };
}

export default async function LongRangePage({ params }: Props) {
  const { slug } = await params;
  const r = await load(slug);
  if (!r) notFound();
  const { city, lr } = r;
  const country = countryName(city.countryCode);
  const path = lrPath(city);

  if (!lr) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Long-range forecast", url: path }]),
      placeLd(city),
      webPageLd({ path, name: `${city.name} Long-Range Forecast`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Long-Range Weather Forecast</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">The long-range outlook is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const bars = lr.days.map((d) => ({ label: fmtDow(d.date), value: round(d.tempMax), color: tempColor(d.tempMax) }));
  const outlookMean = lr.outlook.length ? round(lr.outlook.reduce((a, w) => a + w.normalMeanC, 0) / lr.outlook.length) : null;
  const summary =
    `The 16-day forecast for ${city.name}, ${country} runs through ${fmtDate(lr.forecastTo)}. ` +
    (lr.outlook.length && outlookMean != null
      ? `Beyond that, into ${fmtDate(lr.outlookTo!)}, conditions typically average around ${outlookMean}°C for the season — shown below as a climatological outlook, not a day-by-day forecast.`
      : `A climatological outlook for the following weeks appears once seasonal normals are available.`);

  const faqs = [
    { q: `What is the long-range forecast for ${city.name}?`, a: summary },
    { q: `How far ahead is the ${city.name} forecast reliable?`, a: `Numerical models are genuinely predictive to about 14–16 days. This page shows that detailed forecast first; for weeks 3–6 it shows the CLIMATOLOGICAL normal (what's typical for the date) from ERA5 — a guide, not a precise forecast.` },
    ...(lr.outlook.length ? [{ q: `What weather is typical in ${city.name} over the next month?`, a: `Over the outlook weeks, ${city.name} typically averages about ${outlookMean}°C. See the per-week breakdown above for the seasonal norm and typical rainfall.` }] : []),
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Long-range forecast", url: path }]),
    placeLd(city),
    webPageLd({ path, name: `${city.name} Long-Range Forecast`, dateModified: new Date().toISOString(), inLanguage: "en" }),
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
        <span className="text-ink-soft">Long-range forecast</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Long-Range Weather Forecast — Next 6 Weeks</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="16-day forecast high temperature">
        <h2 className="text-sm font-semibold text-ink">16-day forecast — daily high</h2>
        <div className="mt-3"><AnimatedBars bars={bars} unit="°" height={72} /></div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label="16-day forecast detail">
        <h2 className="text-sm font-semibold text-ink">Day by day</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[440px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-ink-dim">
                <th className="pb-2 font-semibold">Day</th>
                <th className="pb-2 font-semibold">Conditions</th>
                <th className="pb-2 text-right font-semibold">High</th>
                <th className="pb-2 text-right font-semibold">Low</th>
                <th className="pb-2 text-right font-semibold">Rain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {lr.days.map((d) => (
                <tr key={d.date}>
                  <td className="py-2 text-ink">{fmtDow(d.date)} {fmtDate(d.date)}</td>
                  <td className="py-2 text-ink-soft">{conditionLabel(weatherInfo(d.code).kind, "en")}</td>
                  <td className="tnum py-2 text-right font-medium" style={{ color: tempColor(d.tempMax) }}>{round(d.tempMax)}°C</td>
                  <td className="tnum py-2 text-right text-ink-soft">{round(d.tempMin)}°C</td>
                  <td className="tnum py-2 text-right text-ink-soft">{d.precipProb}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdInArticle />

      {lr.outlook.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label="Weeks 3 to 6 climatological outlook">
          <h2 className="text-sm font-semibold text-ink">Weeks 3–6 outlook — typical for the season</h2>
          <p className="mt-1 max-w-3xl text-sm text-ink-soft">Beyond the reliable forecast horizon, this is the <b>climatological normal</b> for {city.name} — what the weather is typically like in that period (ERA5 1991–2020), not a day-by-day forecast.</p>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {lr.outlook.map((w) => (
              <div key={w.from} className="inset-surface rounded-2xl px-3 py-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{w.label}</dt>
                <dd className="tnum mt-1 text-lg font-semibold" style={{ color: tempColor(w.normalMeanC) }}>{round(w.normalMeanC)}°C</dd>
                <dd className="text-[10px] text-ink-dim">~{round(w.normalPrecipMm)} mm rain</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Current forecast</Link>
          <Link href={`/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate &amp; averages</Link>
          <Link href={cityPath(city).replace("/weather/", "/weather-history/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather history</Link>
        </div>
      </section>
      <FaqList faqs={faqs} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
