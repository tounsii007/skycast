import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityLoose, topCityParams } from "@/lib/db/seo";
import { cityDataRobots } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { generateCityFaqs } from "@/lib/seo/faq-gen";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqAccordion } from "@/components/seo/FaqAccordion";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdInArticle, AdMobileBanner } from "@/components/ads";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose(slug);
  if (!r) return { title: "Weather FAQ — location not found" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Weather FAQ — Your Questions Answered`;
  const description = `Common weather questions for ${r.city.name}, ${country}, answered from the live forecast: today's weather, will it rain, what to wear, the UV index and forecast accuracy.`;
  const path = cityPath(r.city).replace("/weather/", "/faq/");
  const canonical = `${SITE_URL}${path}`;
  // Dynamic per-city OG card (was a bare text card), eyebrow "FAQ".
  const images = ogCityImage(r.city.name, country, "en", `${r.city.name} weather — frequently asked questions`, undefined, "FAQ");
  // Also noindex when the live forecast is unavailable (transient failure → thin fallback),
  // on top of the population gate. Shared per-request fetch, reused by the page below.
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobots(r.city, hasForecastData(fc));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function FaqPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose(slug);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed + gated on this.
  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "FAQ", url: cityPath(city).replace("/weather/", "/faq/") }]),
      placeLd(city),
      webPageLd({ path: cityPath(city).replace("/weather/", "/faq/"), name: `${city.name} Weather FAQ`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather FAQ</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">Live data is temporarily unavailable. Please refresh in a moment.</p>
      </div>
    );
  }

  const faqs = generateCityFaqs(city.name, country, fc);
  const ld = jsonLdScript([trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "FAQ", url: cityPath(city).replace("/weather/", "/faq/") }]), placeLd(city), webPageLd({ path: cityPath(city).replace("/weather/", "/faq/"), name: `${city.name} Weather FAQ`, dateModified: new Date().toISOString(), inLanguage: "en" }), faqLd(faqs)]);

  return (
    <div className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href="/" className="transition hover:text-ink">Home</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">FAQ</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{city.name} Weather — Frequently Asked Questions</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">Live answers to the most common weather questions for {city.name}, {country} — updated from the current forecast.</p>
      </header>

      <FaqAccordion items={faqs} />

      {/* Phones only. A Q&A page is a short scroll, so it stays at ONE unit on tablet/desktop —
          but nearly three quarters of the traffic is mobile, and there the accordion pushes the
          in-article unit at the foot of the page well below the fold. This one sits directly
          after the answers, giving 2 units on mobile against 1 on wider screens. */}
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">More for {city.name}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">Weather forecast</Link>
          <Link href={cityPath(city).replace("/weather/", "/outdoor-weather/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">Outdoor score</Link>
        </div>
      </section>

      {/* Native in-article unit at the very end — no banner on the Q&A page, just one
          discreet native ad after the answers + related links. */}
      <AdInArticle />
      <FreshnessNote lang="en" />
    </div>
  );
}
