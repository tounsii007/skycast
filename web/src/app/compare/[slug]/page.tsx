import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherScore } from "@/lib/seo/weather-score";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { EXTRA } from "@/lib/i18n-extra";
import { CompareView, type CompareSide } from "@/components/seo/CompareView";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

export const revalidate = 1800;

const PAIRS = ["london-vs-paris", "new-york-city-vs-los-angeles", "tokyo-vs-singapore", "dubai-vs-doha", "barcelona-vs-rome"];
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return PAIRS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const EN = EXTRA["en"];
const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// A compare token is either a legacy single city slug ("london") or a
// country-scoped "<countrySlug>_<citySlug>" ("germany_marburg") — the latter
// disambiguates same-name cities (Marburg DE vs Marburg AU) by resolving the
// city WITHIN its country instead of picking the most populous namesake.
function tokenToCity(token: string): City | null {
  const segs = token.includes("_") ? token.split("_").filter(Boolean) : [token];
  return resolveCityLoose(segs)?.city ?? null;
}

function parsePair(slug: string): [City, City] | null {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  const a = tokenToCity(parts[0]);
  const b = tokenToCity(parts[1]);
  if (!a || !b) return null;
  return [a, b];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pair = parsePair(slug);
  if (!pair) return { title: "Compare weather — not found" };
  const [a, b] = pair;
  const title = `${a.name} vs ${b.name} Weather — Side-by-Side Comparison`;
  const description = `Compare the weather in ${a.name} and ${b.name} right now: temperature, feels-like, wind, humidity, UV and rain — see which has the better conditions today.`;
  const canonical = `${SITE_URL}/compare/${slug}`;
  return {
    title,
    description,
    robots: PAIRS.includes(slug) ? undefined : { index: false, follow: true },
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SkyCast", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const pair = parsePair(slug);
  if (!pair) notFound();
  const [a, b] = pair;

  let briefs: Awaited<ReturnType<typeof getBriefsDirect>> = [];
  try {
    briefs = await getBriefsDirect([{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }]);
  } catch {
    briefs = [];
  }
  const [ba, bb] = briefs;

  if (!ba || !bb) {
    return (
      <div className="space-y-4 pb-6">
        <SetPagePlace name={a.name} countryCode={a.countryCode} />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">{a.name} vs {b.name}</span>
        </nav>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{a.name} vs {b.name} Weather</h1>
        <p className="max-w-2xl text-sm text-ink-dim">{EN["cmp.unavailable"]}</p>
        <div className="flex gap-2">
          <Link href={cityPath(a)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{a.name}</Link>
          <Link href={cityPath(b)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{b.name}</Link>
        </div>
      </div>
    );
  }

  const sa = weatherScore(ba);
  const sb = weatherScore(bb);
  const mkSide = (city: City, brief: typeof ba, score: number): CompareSide => ({
    name: city.name, countryCode: city.countryCode, country: countryName(city.countryCode), path: cityPath(city),
    temp: brief.temperature, apparent: brief.apparentTemperature, tempMax: brief.tempMax, tempMin: brief.tempMin,
    code: brief.weatherCode, precip: brief.precipProbMax, wind: brief.windSpeed, humidity: brief.humidity, uv: brief.uvIndexMax, score,
  });

  // English FAQ for the JSON-LD (matches what a default-'en' crawler renders).
  const winner = Math.abs(sa - sb) < 4 ? null : sa > sb ? a : b;
  const enVerdict = winner
    ? interp(EN["cmp.verdict"], { winner: winner.name, sw: String(Math.max(sa, sb)), sl: String(Math.min(sa, sb)) })
    : interp(EN["cmp.tie"], { a: a.name, b: b.name, sa: String(sa), sb: String(sb) });
  const faqs = [
    { q: interp(EN["cmp.faqQ1"], { a: a.name, b: b.name }), a: enVerdict },
    { q: interp(EN["cmp.faqQ2"], { a: a.name, b: b.name }), a: interp(EN["cmp.faqA2"], { a: a.name, b: b.name, ta: `${round(ba.temperature)}°C`, tb: `${round(bb.temperature)}°C` }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: `${a.name} vs ${b.name}`, url: `/compare/${slug}` }]),
    faqLd(faqs),
  ]);

  return (
    <>
      <SetPagePlace name={a.name} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CompareView a={mkSide(a, ba, sa)} b={mkSide(b, bb, sb)} />
    </>
  );
}
