import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { getAirQualityDirect } from "@/lib/forecast-server";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { placeLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

const round = (n: number) => Math.round(n);

// Generic grains/m³ banding (Open-Meteo pollen) — good enough for a risk readout.
function pollenRisk(grains: number | undefined): { label: string; color: string; rank: number } {
  if (grains == null || grains <= 0) return { label: "None", color: "#5b6b8c", rank: 0 };
  if (grains < 10) return { label: "Low", color: ACCENTS.good, rank: 1 };
  if (grains < 30) return { label: "Moderate", color: ACCENTS.mod, rank: 2 };
  if (grains < 100) return { label: "High", color: ACCENTS.warn, rank: 3 };
  return { label: "Very high", color: ACCENTS.bad, rank: 4 };
}

const TYPES: Array<{ key: "grass" | "birch" | "mugwort" | "ragweed" | "olive" | "alder"; label: string }> = [
  { key: "grass", label: "Grass" },
  { key: "birch", label: "Birch" },
  { key: "mugwort", label: "Mugwort" },
  { key: "ragweed", label: "Ragweed" },
  { key: "olive", label: "Olive" },
  { key: "alder", label: "Alder" },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Pollen forecast — location not found | SKYCAST" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Pollen Forecast — Grass, Birch & Ragweed | SKYCAST`;
  const description = `Live pollen levels for ${r.city.name}, ${country}: grass, birch, mugwort, ragweed, olive and alder pollen, with allergy risk and advice.`;
  const canonical = `${SITE_URL}/pollen/${slug.join("/")}`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PollenPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);

  let air: Awaited<ReturnType<typeof getAirQualityDirect>> | null = null;
  try {
    air = await getAirQualityDirect(city.lat, city.lon);
  } catch {
    air = null;
  }

  const p = air?.pollen;
  const rows = TYPES.map((t) => ({ ...t, grains: p?.[t.key], risk: pollenRisk(p?.[t.key]) }));
  const hasData = rows.some((row) => row.grains != null);
  const worst = rows.reduce((a, b) => (b.risk.rank > a.risk.rank ? b : a), rows[0]);

  const advice = !hasData
    ? `Pollen data is not currently available for ${city.name}.`
    : worst.risk.rank <= 1
      ? `Pollen levels are low across the board — excellent conditions for allergy sufferers.`
      : worst.risk.rank === 2
        ? `${worst.label} pollen is moderate — sensitive people may notice mild symptoms.`
        : `${worst.label} pollen is ${worst.risk.label.toLowerCase()} — allergy sufferers should take precautions and consider antihistamines.`;

  const summary = `Pollen forecast for ${city.name}, ${country}. ${advice}`;

  const faqs = [
    { q: `What is the pollen count in ${city.name} today?`, a: summary },
    { q: `Is it a good day for allergy sufferers in ${city.name}?`, a: advice },
  ];
  const ld = jsonLdScript([placeLd(city), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Pollen</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Pollen Forecast for {city.name}, {country}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="rounded-3xl glass p-5" aria-label="Pollen levels">
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {rows.map((row) => (
            <div key={row.key} className="inset-surface rounded-2xl px-3 py-2.5">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{row.label}</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span className="size-2 shrink-0 rounded-full" style={{ background: row.risk.color }} aria-hidden="true" />
                <span className="text-sm font-medium text-ink">{row.risk.label}</span>
                {row.grains != null && <span className="tnum text-[11px] text-ink-dim">{round(row.grains)}/m³</span>}
              </dd>
            </div>
          ))}
        </dl>
        {!hasData && <p className="mt-3 text-[11px] text-ink-dim">Pollen coverage is strongest across Europe; some regions have no data.</p>}
      </section>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/air-quality/${slug.join("/")}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Air quality</Link>
        </div>
      </section>
    </div>
  );
}
