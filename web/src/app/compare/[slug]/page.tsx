import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { getBriefsDirect } from "@/lib/forecast-server";
import { weatherScore, scoreLabel } from "@/lib/seo/weather-score";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import type { City } from "@/lib/world-cities";
import type { CurrentBrief } from "@/lib/open-meteo";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";

export const revalidate = 1800;

const PAIRS = ["london-vs-paris", "new-york-city-vs-los-angeles", "tokyo-vs-singapore", "dubai-vs-doha", "barcelona-vs-rome"];
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return PAIRS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);

function parsePair(slug: string): [City, City] | null {
  const parts = slug.split("-vs-");
  if (parts.length !== 2) return null;
  const a = resolveCityLoose([parts[0]]);
  const b = resolveCityLoose([parts[1]]);
  if (!a || !b) return null;
  return [a.city, b.city];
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
    // The pair space is combinatorial/unbounded; only the curated showcase pairs are
    // indexable (the rest are noindex,follow — reachable + crawlable, not a doorway).
    robots: PAIRS.includes(slug) ? undefined : { index: false, follow: true },
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SkyCast", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

type Better = "a" | "b" | "tie" | "none";
interface Row {
  label: string;
  a: string;
  b: string;
  better: Better;
}

function buildRows(ba: CurrentBrief, bb: CurrentBrief): Row[] {
  const cmp = (x: number, y: number, dir: 1 | -1): Better => {
    if (Math.abs(x - y) < 0.5) return "tie";
    return (x - y) * dir > 0 ? "a" : "b";
  };
  const t = (n: number) => `${round(n)}°C`;
  return [
    { label: "Temperature", a: t(ba.temperature), b: t(bb.temperature), better: "none" },
    { label: "Feels like", a: t(ba.apparentTemperature), b: t(bb.apparentTemperature), better: "none" },
    { label: "High / Low", a: `${t(ba.tempMax)} / ${t(ba.tempMin)}`, b: `${t(bb.tempMax)} / ${t(bb.tempMin)}`, better: "none" },
    { label: "Condition", a: conditionLabel(weatherInfo(ba.weatherCode).kind, "en"), b: conditionLabel(weatherInfo(bb.weatherCode).kind, "en"), better: "none" },
    { label: "Rain chance", a: `${round(ba.precipProbMax)}%`, b: `${round(bb.precipProbMax)}%`, better: cmp(ba.precipProbMax, bb.precipProbMax, -1) },
    { label: "Wind", a: `${round(ba.windSpeed)} km/h`, b: `${round(bb.windSpeed)} km/h`, better: cmp(ba.windSpeed, bb.windSpeed, -1) },
    { label: "Humidity", a: `${round(ba.humidity)}%`, b: `${round(bb.humidity)}%`, better: "none" },
    { label: "UV index", a: `${round(ba.uvIndexMax)}`, b: `${round(bb.uvIndexMax)}`, better: "none" },
  ];
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  const pair = parsePair(slug);
  if (!pair) notFound();
  const [a, b] = pair;

  let briefs: CurrentBrief[] = [];
  try {
    briefs = await getBriefsDirect([
      { lat: a.lat, lon: a.lon },
      { lat: b.lat, lon: b.lon },
    ]);
  } catch {
    briefs = [];
  }
  const [ba, bb] = briefs;

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href="/" className="transition hover:text-ink">Home</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">{a.name} vs {b.name}</span>
    </nav>
  );

  if (!ba || !bb) {
    return (
      <div className="space-y-4 pb-6">
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{a.name} vs {b.name} Weather</h1>
        <p className="max-w-2xl text-sm text-ink-dim">The live comparison is temporarily unavailable. View each city:</p>
        <div className="flex gap-2">
          <Link href={cityPath(a)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{a.name}</Link>
          <Link href={cityPath(b)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{b.name}</Link>
        </div>
      </div>
    );
  }

  const sa = weatherScore(ba);
  const sb = weatherScore(bb);
  const winner = Math.abs(sa - sb) < 4 ? null : sa > sb ? a : b;
  const rows = buildRows(ba, bb);

  const verdict = winner
    ? `${winner.name} has the better weather right now (score ${Math.max(sa, sb)}/100 vs ${Math.min(sa, sb)}/100) — ${scoreLabel(Math.max(sa, sb)).toLowerCase()} conditions.`
    : `${a.name} and ${b.name} are nearly tied today (${sa}/100 vs ${sb}/100).`;
  const summary = `Comparing the weather in ${a.name}, ${countryName(a.countryCode)} and ${b.name}, ${countryName(b.countryCode)} right now. ${verdict}`;

  const faqs = [
    { q: `Is the weather better in ${a.name} or ${b.name}?`, a: verdict },
    { q: `What is the temperature in ${a.name} vs ${b.name}?`, a: `${a.name}: ${round(ba.temperature)}°C. ${b.name}: ${round(bb.temperature)}°C.` },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "/" }, { name: `${a.name} vs ${b.name}`, url: `/compare/${slug}` }]),
    faqLd(faqs),
  ]);

  const head = (city: City, score: number, isWinner: boolean) => (
    <div className={`flex-1 rounded-2xl p-4 text-center ${isWinner ? "ring-1 ring-white/20" : ""}`} style={{ background: isWinner ? `${scoreColorOf(score)}14` : undefined }}>
      <Link href={cityPath(city)} className="text-sm font-semibold text-ink transition hover:underline">{city.name}</Link>
      <div className="text-[11px] text-ink-dim">{countryName(city.countryCode)}</div>
      <div className="mt-1 text-2xl font-bold tnum" style={{ color: scoreColorOf(score) }}>{score}<span className="text-xs font-normal text-ink-dim">/100</span></div>
    </div>
  );

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{a.name} vs {b.name} Weather</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <div className="flex items-stretch gap-3 rounded-3xl glass p-3">
        {head(a, sa, winner === a)}
        <div className="grid shrink-0 place-items-center px-1 text-xs font-semibold text-ink-dim">vs</div>
        {head(b, sb, winner === b)}
      </div>

      <section className="overflow-hidden rounded-3xl glass" aria-label="Comparison">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-[10px] uppercase tracking-wide text-ink-dim">
              <th className="px-4 py-2 font-semibold">Metric</th>
              <th className="px-4 py-2 text-right font-semibold">{a.name}</th>
              <th className="px-4 py-2 text-right font-semibold">{b.name}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-white/5 last:border-0">
                <td className="px-4 py-2.5 text-ink-dim">{r.label}</td>
                <td className={`px-4 py-2.5 text-right tnum ${r.better === "a" ? "font-semibold text-ink" : "text-ink-soft"}`} style={r.better === "a" ? { color: ACCENTS.good } : undefined}>{r.a}</td>
                <td className={`px-4 py-2.5 text-right tnum ${r.better === "b" ? "font-semibold text-ink" : "text-ink-soft"}`} style={r.better === "b" ? { color: ACCENTS.good } : undefined}>{r.b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="text-[11px] text-ink-dim">Green marks the more favourable value (less rain, lighter wind). The score blends comfortable temperature, low rain chance and clear skies.</p>
    <FaqList faqs={faqs} />
    </div>
  );
}

function scoreColorOf(s: number): string {
  return s >= 80 ? ACCENTS.good : s >= 65 ? ACCENTS.mod : s >= 50 ? ACCENTS.warn : ACCENTS.bad;
}
