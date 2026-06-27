import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resolvePlaceLoose } from "@/lib/seo/locations";
import { getClimateBrief } from "@/lib/climate-server";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ACCENTS } from "@/lib/colors";
import { trailLd, geoPlaceLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { seoRobots } from "@/lib/seo/robots";
import { NearbyCityLink } from "@/components/seo/NearbyCityLink";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { SetPagePlace } from "@/components/seo/SetPagePlace";

// Climate normals change slowly — long ISR. Pure on-demand (the climate brief is
// fetched via the live origin at request time, so it must not be SSG'd at build).
export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

const round = (n: number) => Math.round(n);
const monthName = (m: number, style: "long" | "short") => new Date(Date.UTC(2001, m, 1)).toLocaleDateString("en", { month: style, timeZone: "UTC" });
const MONTHS_LONG = Array.from({ length: 12 }, (_, m) => monthName(m, "long"));
const MONTHS_SHORT = Array.from({ length: 12 }, (_, m) => monthName(m, "short"));

function listMonths(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = resolvePlaceLoose(slug);
  if (!p) return { title: "Best time to visit — not found" };
  const title = `Best Time to Visit ${p.name} — Month-by-Month Weather`;
  const description = `When is the best time to visit ${p.name}? A month-by-month guide to temperature and rainfall, with the ideal months to travel based on 10 years of climate data.`;
  const canonical = `${SITE_URL}/best-time-to-visit/${p.slug}`; // canonical slug folds exonym/alias inputs onto one URL
  return {
    title,
    description,
    // Cities resolve with their population; countries pass (pop=MAX). noindex the
    // small-town long tail so only substantive destinations carry an indexable guide.
    robots: seoRobots(p.pop),
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BestTimeToVisitPage({ params }: Props) {
  const { slug } = await params;
  const p = resolvePlaceLoose(slug);
  if (!p) notFound();

  const year = new Date().getUTCFullYear();
  let clim: Awaited<ReturnType<typeof getClimateBrief>> | null = null;
  try {
    clim = await getClimateBrief(SITE_URL, p.lat, p.lon, year);
  } catch {
    clim = null;
  }

  // No ERA5 data (climate upstream briefly unreachable) → render a useful fallback that
  // links onward, NOT a 404 (a transient failure should never produce a 404).
  if (!clim) {
    // Even without ERA5 data, emit the structural LD (place + page + breadcrumb) so the
    // page is never SEO-empty during a transient upstream rate-limit.
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "" }, { name: `Best time to visit ${p.name}`, url: `/best-time-to-visit/${p.slug}` }]),
      geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode }),
      webPageLd({ path: `/best-time-to-visit/${p.slug}`, name: `Best Time to Visit ${p.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="space-y-5 pb-6">
        <SetPagePlace name={p.name} countryCode={p.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">Best time to visit · {p.name}</span>
        </nav>
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Time to Visit {p.name}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">The travel-timing guide for {p.name} is being prepared — meanwhile, explore the live weather.</p>
        </header>
        <div className="flex flex-wrap gap-2">
          <Link href={`/climate/${p.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate &amp; averages</Link>
        </div>
      </div>
    );
  }

  const temps = clim.monthlyTempNormal;
  const precs = clim.monthlyPrecipNormal;
  const validP = precs.filter((x): x is number => x != null).sort((a, b) => a - b);
  const medP = validP.length ? validP[Math.floor(validP.length / 2)] : 0;
  // "Good to visit": comfortable temperature + rainfall no worse than ~the place's
  // own median month (relative, so the unit doesn't matter).
  const good = temps.map((t, m) => t != null && t >= 15 && t <= 29 && (precs[m] == null || (precs[m] as number) <= medP * 1.25));
  const bestMonths = good.map((g, m) => (g ? m : -1)).filter((m) => m >= 0);
  const bestNames = bestMonths.map((m) => MONTHS_LONG[m]);
  const avgBest = bestMonths.length ? Math.round(bestMonths.reduce((s, m) => s + (temps[m] ?? 0), 0) / bestMonths.length) : null;

  const bars = temps.map((t, m) => ({ label: MONTHS_SHORT[m], value: t != null ? Math.max(0, round(t)) : 0, color: good[m] ? ACCENTS.good : "#5b6b8c" }));

  const summary = bestNames.length
    ? `The best time to visit ${p.name} is ${listMonths(bestNames)}, when average temperatures sit around ${avgBest}°C with comfortable, drier conditions. The month-by-month breakdown below is based on the last 10 years of climate data.`
    : `A month-by-month temperature and rainfall guide for ${p.name}, based on the last 10 years of climate data.`;

  const faqs = [
    { q: `When is the best time to visit ${p.name}?`, a: summary },
    { q: `What is the weather like in ${p.name} year-round?`, a: `Average monthly temperatures in ${p.name} range from ${round(Math.min(...temps.filter((t): t is number => t != null)))}°C to ${round(Math.max(...temps.filter((t): t is number => t != null)))}°C across the year.` },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: "Home", url: "" }, { name: `Best time to visit ${p.name}`, url: `/best-time-to-visit/${p.slug}` }]),
    geoPlaceLd({ type: "City", name: p.name, path: `/best-time-to-visit/${p.slug}`, lat: p.lat, lon: p.lon, countryCode: p.countryCode }),
    webPageLd({ path: `/best-time-to-visit/${p.slug}`, name: `Best Time to Visit ${p.name}`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    faqLd(faqs),
  ]);

  return (
    <div className="space-y-5 pb-6">
      <SetPagePlace name={p.name} countryCode={p.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">Best time to visit · {p.name}</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Best Time to Visit {p.name}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      {bestNames.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {bestNames.map((n, i) => (
            <span key={n} className="animate-rise rounded-full px-3 py-1.5 text-xs font-semibold" style={{ background: `${ACCENTS.good}1f`, color: ACCENTS.good, boxShadow: `0 0 12px ${ACCENTS.good}22`, animationDelay: `${i * 0.05}s` }}>{n}</span>
          ))}
        </div>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">Average monthly temperature</h2>
        <div className="mt-3">
          <AnimatedBars bars={bars} unit="°" height={72} />
        </div>
        <p className="mt-3 text-[11px] text-ink-dim">Green months are the most comfortable to visit (mild temperatures and lower rainfall). Based on the {clim.baseline} climate normals.</p>
      </section>
      <NearbyCityLink lat={p.lat} lon={p.lon} countryCode={p.countryCode} />
      <AdInArticle />
    <FaqList faqs={faqs} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <Link href="/about" className="block px-1 text-[11px] text-ink-dim transition hover:text-ink-soft">Travel-timing guidance from 10 years of climate normals · Data: Open-Meteo / ECMWF ERA5.</Link>
    </div>
  );
}
