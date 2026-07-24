import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { resolveCityLoose } from "@/lib/db/seo";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, jsonLdScript } from "@/lib/seo/jsonld";
import { cityDataRobots } from "@/lib/seo/robots";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { ClimateRiskProfile } from "@/components/seo/ClimateRiskProfile";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Climate risk — location not found" };
  const country = countryName(r.city.countryCode);
  const title = `${r.city.name} Climate Risk to 2050 — Heat, Drought & Rainfall Outlook`;
  const description = `How the climate of ${r.city.name}, ${country} is projected to change by 2050: heat and tropical-night trends, drought and heavy-rain risk, cooling and heating demand, growing season and soil moisture — from downscaled CMIP6 climate models.`;
  const canonical = `${SITE_URL}/climate-risk/${citySlug(r.city)}`;
  const brief = await getClimateRiskCached(r.city.lat, r.city.lon);
  const robots = cityDataRobots(r.city, hasRiskData(brief));
  return {
    title,
    description,
    robots,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(r.city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country) },
  };
}

export default async function ClimateRiskCityPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const { city } = r;
  const country = countryName(city.countryCode);
  const brief = await getClimateRiskCached(city.lat, city.lon);

  // No projection data (climate API briefly unreachable) → useful onward-linking fallback,
  // NOT a 404 (a transient upstream failure must never 404 an otherwise-valid city).
  if (!hasRiskData(brief)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: "Home", url: "/" }, { name: city.name, url: cityPath(city) }, { name: "Climate risk", url: `/climate-risk/${citySlug(city)}` }]),
      placeLd(city),
      webPageLd({ path: `/climate-risk/${citySlug(city)}`, name: `${city.name} climate risk`, dateModified: new Date().toISOString(), inLanguage: "en" }),
    ]);
    return (
      <div className="space-y-5 pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-ink">Home</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <Link href={cityPath(city)} className="transition hover:text-ink">{city.name}</Link>
          <span className="mx-1.5 opacity-40">/</span>
          <span className="text-ink-soft">Climate risk</span>
        </nav>
        <header>
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Climate risk profile — {city.name}, {country}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-soft">The 2050 climate projection for {city.name} is being prepared — meanwhile, explore the live forecast and long-term climate averages.</p>
        </header>
        <div className="flex flex-wrap gap-2">
          <Link href={cityPath(city)} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Weather forecast</Link>
          <Link href={`/climate/${slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">Climate averages</Link>
        </div>
      </div>
    );
  }

  return <ClimateRiskProfile city={city} slug={slug} brief={brief} />;
}
