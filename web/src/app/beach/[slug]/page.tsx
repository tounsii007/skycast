import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveBeach, beachSlugs, curatedSlug } from "@/lib/seo/curated";
import { getForecastDirect, getMarineDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { uvBand } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug } from "@/lib/seo/locations";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return beachSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const band = (v: number, lo: number, hi: number, f: number) => (v >= lo && v <= hi ? 100 : Math.max(0, 100 - (v < lo ? lo - v : v - hi) * f));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveBeach(slug);
  if (!r) return { title: "Beach weather — not found" };
  const title = `${r.name} Beach Weather — Water Temperature, UV & Waves`;
  const description = `Live beach weather for ${r.name}, ${r.country}: sea temperature, air temperature, UV index, wave height and conditions for a day at the beach.`;
  const canonical = `${SITE_URL}/beach/${curatedSlug(r.name)}`;
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BeachPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveBeach(slug);
  if (!r) notFound();

  const [fcRes, marRes] = await Promise.allSettled([getForecastDirect(r.lat, r.lon), getMarineDirect(r.lat, r.lon)]);
  const fc = fcRes.status === "fulfilled" ? fcRes.value : null;
  const marine = marRes.status === "fulfilled" ? marRes.value : null;

  if (!fc) {
    return (
      <div className="pb-6">
        <SetPagePlace name={r.name} countryCode={r.countryCode} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Beach Weather</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const c = fc.current;
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, "en");
  const uv = uvBand(c.uvIndex, "en");
  const water = marine?.waterTemp ?? null;

  // Beach score: warm air (24-32), warm water (22-28), clear sky, gentle waves.
  const airScore = band(c.temperature, 24, 32, 6);
  const waterScore = water != null ? band(water, 22, 28, 6) : airScore;
  const sunScore = Math.max(0, 100 - c.cloudCover);
  const waveScore = marine?.waveHeight != null ? Math.max(0, 100 - marine.waveHeight * 40) : 80;
  const score = Math.round(Math.max(0, Math.min(100, airScore * 0.3 + waterScore * 0.3 + sunScore * 0.25 + waveScore * 0.15)));
  const scoreColor = score >= 80 ? ACCENTS.good : score >= 60 ? ACCENTS.mod : score >= 40 ? ACCENTS.warn : ACCENTS.bad;

  const stats: Array<{ label: string; value: string; accent?: string }> = [
    { label: "Sea temperature", value: water != null ? `${round(water)}°C` : "—", accent: "#56b4e9" },
    { label: "Air temperature", value: `${round(c.temperature)}°C`, accent: ACCENTS.warn },
    { label: "UV index", value: `${round(c.uvIndex)} · ${uv.label}`, accent: uv.color },
    { label: "Waves", value: marine?.waveHeight != null ? `${marine.waveHeight.toFixed(1)} m${marine.wavePeriod != null ? ` · ${round(marine.wavePeriod)} s` : ""}` : "—" },
  ];

  const summary =
    `Beach weather for ${r.name}, ${r.country}: ` +
    (water != null ? `sea ${round(water)}°C, ` : "") +
    `air ${round(c.temperature)}°C, UV ${round(c.uvIndex)} (${uv.label.toLowerCase()})` +
    (marine?.waveHeight != null ? `, waves ${marine.waveHeight.toFixed(1)} m` : "") +
    `. Beach score ${score}/100 — ${cond.toLowerCase()}.`;

  const faqs = [
    { q: `What is the sea temperature at ${r.name}?`, a: water != null ? `The sea temperature at ${r.name} is currently ${round(water)}°C.` : `Sea-temperature data is not available for ${r.name} right now.` },
    { q: `Is it a good beach day at ${r.name}?`, a: summary },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(r.countryCode), url: `/country/${countrySlug(r.countryCode)}` },
      { name: `${r.name} beach weather`, url: `/beach/${slug}` },
    ]),
    geoPlaceLd({ type: "Beach", name: r.name, path: `/beach/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode }),
    webPageLd({ path: `/beach/${slug}`, name: `${r.name} Beach Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={r.name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Beach · {r.name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Beach Weather</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Beach conditions">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold tnum" style={{ background: `${scoreColor}1f`, color: scoreColor }}>{score}</span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">Beach score</div>
            <div className="text-lg font-semibold text-ink">{cond}</div>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{s.label}</dt>
              <dd className="tnum mt-1 text-base font-semibold" style={{ color: s.accent ?? undefined }}>{s.value}</dd>
            </div>
          ))}
        </dl>
        {water == null && <p className="mt-3 text-[11px] text-ink-dim">Sea-temperature and wave data cover coastal points; some spots have no marine grid.</p>}
      </section>
      <NearbyCityLink lat={r.lat} lon={r.lon} />
    <FaqList faqs={faqs} />
      <FreshnessNote lang="en" />
    </div>
  );
}
