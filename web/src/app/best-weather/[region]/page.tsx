import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryCodeFromSlug, countryName, countrySlug, topCitiesOf, cityPath, allCountrySlugs } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherScore, scoreLabel } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { countryBreadcrumbLd, itemListLd, jsonLdScript } from "@/lib/seo/jsonld";

export const revalidate = 3600;

const N = 24;

export async function generateStaticParams(): Promise<{ region: string }[]> {
  return allCountrySlugs().slice(0, 40).map((region) => ({ region }));
}

interface Props {
  params: Promise<{ region: string }>;
}

const round = (n: number) => Math.round(n);

function scoreColor(s: number): string {
  return s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region } = await params;
  const cc = countryCodeFromSlug(region);
  if (!cc) return { title: "Best weather — region not found | SKYCAST" };
  const country = countryName(cc);
  const title = `Best Weather in ${country} Right Now — Live City Ranking | SKYCAST`;
  const description = `Where is the weather best in ${country} today? A live ranking of its cities by temperature, sunshine and rain, updated hourly.`;
  const canonical = `${SITE_URL}/best-weather/${countrySlug(cc)}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BestWeatherPage({ params }: Props) {
  const { region } = await params;
  const cc = countryCodeFromSlug(region);
  if (!cc) notFound();
  const country = countryName(cc);
  const cities = topCitiesOf(cc, N);

  let ranked: Array<{ city: (typeof cities)[number]; tempMax: number; code: number; score: number }> = [];
  try {
    const briefs = await getBriefsDirect(cities.map((c) => ({ lat: c.lat, lon: c.lon })));
    ranked = cities
      .map((city, i) => {
        const b = briefs[i];
        return b ? { city, tempMax: b.tempMax, code: b.weatherCode, score: weatherScore(b) } : null;
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)
      .sort((a, b) => b.score - a.score);
  } catch {
    ranked = [];
  }

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href="/" className="transition hover:text-ink">Home</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={`/country/${countrySlug(cc)}`} className="transition hover:text-ink">{country}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">Best weather</span>
    </nav>
  );

  if (!ranked.length) {
    return (
      <div className="space-y-4 pb-6">
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Weather in {country} Right Now</h1>
        <p className="max-w-2xl text-sm text-ink-dim">The live ranking is temporarily unavailable. Browse cities in {country}:</p>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <Link key={c.name} href={cityPath(c)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{c.name}</Link>
          ))}
        </div>
      </div>
    );
  }

  const best = ranked[0];
  const bestCond = conditionLabel(weatherInfo(best.code).kind, "en");
  const summary =
    `Right now the best weather in ${country} is in ${best.city.name} — ${round(best.tempMax)}°C, ` +
    `${bestCond.toLowerCase()} (score ${best.score}/100). A live ranking of ${ranked.length} cities, updated hourly.`;

  const ld = jsonLdScript([
    countryBreadcrumbLd(cc),
    itemListLd(`Best weather in ${country}`, ranked.map((r) => ({ name: r.city.name, url: cityPath(r.city) }))),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Weather in {country} Right Now</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <ol className="space-y-2">
        {ranked.map((r, i) => {
          const cond = conditionLabel(weatherInfo(r.code).kind, "en");
          const col = scoreColor(r.score);
          return (
            <li key={`${r.city.name}-${r.city.lat}`}>
              <Link href={cityPath(r.city)} className="group flex items-center gap-3 rounded-2xl glass px-4 py-3 transition hover:bg-white/5">
                <span className="w-6 shrink-0 text-center text-sm font-semibold text-ink-dim">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-ink">{r.city.name}</div>
                  <div className="truncate text-xs text-ink-dim">{cond} · {round(r.tempMax)}°C</div>
                </div>
                <div className="flex w-28 shrink-0 items-center gap-2" aria-hidden="true">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full" style={{ width: `${r.score}%`, background: col }} />
                  </span>
                </div>
                <span className="w-14 shrink-0 text-right text-sm font-semibold tnum" style={{ color: col }}>
                  {r.score}
                  <span className="ml-0.5 text-[10px] font-normal text-ink-dim">/100</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="text-[11px] text-ink-dim">Score blends comfortable temperature (peak ≈24°C), low rain probability and clear skies. {scoreLabel(best.score)} conditions lead today.</p>
    </div>
  );
}
