import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveSki, skiSlugs, curatedSlug } from "@/lib/seo/curated";
import { getSnowDirect } from "@/lib/forecast-server";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { trailLd, faqLd, geoPlaceLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { countryName, countrySlug } from "@/lib/seo/locations";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return skiSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveSki(slug);
  if (!r) return { title: "Ski weather — resort not found" };
  const title = `${r.name} Snow Report & Ski Weather — Snow Depth & Fresh Snow`;
  const description = `Live ski weather for ${r.name}, ${r.country}: snow depth, fresh snowfall this week, temperature and conditions on the slopes.`;
  const canonical = `${SITE_URL}/ski/${curatedSlug(r.name)}`;
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SkiPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveSki(slug);
  if (!r) notFound();

  let snow: Awaited<ReturnType<typeof getSnowDirect>> | null = null;
  try {
    snow = await getSnowDirect(r.lat, r.lon);
  } catch {
    snow = null;
  }

  if (!snow) {
    return (
      <div className="pb-6">
        <SetPagePlace name={r.name} countryCode={r.countryCode} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Ski Weather</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live snow data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const cond = conditionLabel(weatherInfo(snow.weatherCode).kind, "en");
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en", { weekday: "short", timeZone: "UTC" });
  const snowBars = snow.days.map((d) => ({ label: fmtDay(d.date), value: d.snowfallCm, color: "#7cc5ff" }));

  const stats: Array<{ label: string; value: string; accent?: string }> = [
    { label: "Snow depth", value: snow.snowDepthCm != null ? `${snow.snowDepthCm} cm` : "—", accent: ACCENTS.good },
    { label: "Fresh snow (7 days)", value: `${snow.freshSnow7dCm} cm`, accent: "#7cc5ff" },
    { label: "Temperature", value: `${round(snow.tempMax)}°C` },
    { label: "Conditions", value: cond },
  ];

  const summary =
    `Ski weather for ${r.name}, ${r.country}: ` +
    (snow.snowDepthCm != null ? `${snow.snowDepthCm} cm of snow on the ground, ` : "") +
    `${snow.freshSnow7dCm} cm of fresh snow forecast over the next 7 days, with ${cond.toLowerCase()} and a high of ${round(snow.tempMax)}°C.`;

  const faqs = [
    { q: `How much snow is there at ${r.name}?`, a: summary },
    { q: `Is there fresh snow coming to ${r.name}?`, a: `${snow.freshSnow7dCm} cm of fresh snow is forecast for ${r.name} over the next 7 days.` },
  ];
  const ld = jsonLdScript([
    trailLd([
      { name: "Home", url: "" },
      { name: countryName(r.countryCode), url: `/country/${countrySlug(r.countryCode)}` },
      { name: `${r.name} ski weather`, url: `/ski/${slug}` },
    ]),
    geoPlaceLd({ type: "SkiResort", name: r.name, path: `/ski/${slug}`, lat: r.lat, lon: r.lon, countryCode: r.countryCode }),
    webPageLd({ path: `/ski/${slug}`, name: `${r.name} Ski Weather`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={r.name} countryCode={r.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Ski · {r.name}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{r.name} Snow Report &amp; Ski Weather</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Snow conditions">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="inset-surface rounded-2xl px-3 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{s.label}</dt>
              <dd className="tnum mt-1 text-lg font-semibold" style={{ color: s.accent ?? undefined }}>{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Fresh snow — next 7 days</h2>
        <div className="mt-3">
          <AnimatedBars bars={snowBars} unit=" cm" />
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">Lift status varies by operator and date — check the resort&rsquo;s own report for open lifts and pistes.</p>
      </section>
      <NearbyCityLink lat={r.lat} lon={r.lon} />
    <FaqList faqs={faqs} />
      <FreshnessNote lang="en" />
    </div>
  );
}
