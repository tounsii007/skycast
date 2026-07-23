import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { ogCityImage } from "@/lib/seo/og-url";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityLoose, topCityParams } from "@/lib/db/seo";
import { cityDataRobots } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { ACTIVITIES, ACTIVITY_META, activityScore, activityBand } from "@/lib/seo/activity-score";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { OutdoorBoard, type OutdoorItem } from "@/components/seo/OutdoorBoard";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

const BAND_LABEL: Record<string, string> = { excellent: "Excellent", good: "Good", fair: "Fair", poor: "Poor" };
const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 60 ? ACCENTS.mod : s >= 40 ? ACCENTS.warn : ACCENTS.bad);
// Daily cloud proxy from the WMO code (the daily payload carries no cloud-cover).
const cloudFromCode = (c: number) => (c <= 1 ? 10 : c === 2 ? 45 : c === 3 ? 85 : c < 48 ? 92 : c < 60 ? 70 : 85);

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose(slug);
  if (!r) return { title: "Outdoor weather — location not found" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Outdoor Weather Score — Hiking, Running, Cycling & BBQ`;
  const description = `Is it good weather to be outside in ${r.city.name}, ${country}? Live outdoor activity scores for hiking, running, cycling, camping and grilling, plus the best day this week.`;
  const path = cityPath(r.city).replace("/weather/", "/outdoor-weather/");
  const canonical = `${SITE_URL}${path}`;
  // Also noindex when the live forecast is unavailable (transient failure → thin fallback),
  // on top of the population gate. Shared per-request fetch, reused by the page below.
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobots(r.city, hasForecastData(fc));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(r.city.name, country, "en", `${r.city.name} outdoor weather score`, undefined, "Outdoor") },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country, "en", `${r.city.name} outdoor weather score`, undefined, "Outdoor") },
  };
}

export default async function OutdoorPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose(slug);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed + gated on this.
  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Outdoor", url: cityPath(city).replace("/weather/", "/outdoor-weather/") }]),
      placeLd(city),
      webPageLd({ path: cityPath(city).replace("/weather/", "/outdoor-weather/"), name: `Outdoor Weather in ${city.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Outdoor Weather in {city.name}, {country}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const c = fc.current;
  const today = fc.daily[0];
  const week = fc.daily.slice(0, 7);
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });

  const items: OutdoorItem[] = ACTIVITIES.map((a) => {
    const todayScore = activityScore(a, {
      temp: c.temperature,
      windSpeed: c.windSpeed,
      precipProb: today ? today.precipitationProbability : 0,
      cloudCover: c.cloudCover,
      weatherCode: c.weatherCode,
    });
    const days = week.map((d) => {
      const s = activityScore(a, { temp: d.tempMax, windSpeed: d.windSpeedMax, precipProb: d.precipitationProbability, cloudCover: cloudFromCode(d.weatherCode), weatherCode: d.weatherCode });
      return { label: fmtDay(d.date), score: s, color: scoreColor(s) };
    });
    const best = days.reduce((x, y) => (y.score > x.score ? y : x), days[0]);
    return {
      key: a,
      label: ACTIVITY_META[a].en,
      today: todayScore,
      color: scoreColor(todayScore),
      bandLabel: BAND_LABEL[activityBand(todayScore)],
      bestDayLabel: best ? best.label : "—",
      days,
    };
  });

  const top = [...items].sort((a, b) => b.today - a.today)[0];
  const summary =
    `Outdoor conditions in ${city.name}, ${country} right now. ${top.label} scores best today — ${top.today}/100 (${top.bandLabel.toLowerCase()}). ` +
    `Live scores for hiking, running, cycling, camping and grilling, each with the best day this week.`;

  const aqiHref = cityPath(city).replace("/weather/", "/air-quality/");
  const faqs = [
    { q: `What is the best outdoor activity in ${city.name} today?`, a: summary },
    { q: `Is it good weather for hiking in ${city.name}?`, a: `Hiking scores ${items[0].today}/100 in ${city.name} today (${items[0].bandLabel.toLowerCase()}).` },
  ];
  const ld = jsonLdScript([trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Outdoor", url: cityPath(city).replace("/weather/", "/outdoor-weather/") }]), placeLd(city), webPageLd({ path: cityPath(city).replace("/weather/", "/outdoor-weather/"), name: `Outdoor Weather in ${city.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Outdoor</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Outdoor Weather Score for {city.name}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <OutdoorBoard items={items} />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">Weather forecast</Link>
          <Link href={aqiHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">Air quality</Link>
        </div>
      </section>

      <p className="text-[11px] text-ink-dim">Scores blend the ideal temperature for each activity with rain probability, wind and cloud cover. 100 = perfect conditions.</p>
      <AdInArticle />
    <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <FreshnessNote lang="en" />
    </div>
  );
}
