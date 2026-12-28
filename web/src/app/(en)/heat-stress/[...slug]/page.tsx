import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getHeatStressCached } from "@/lib/seo/heatstress-cached";
import { hasHeatStressData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
import { naViewTitle } from "@/lib/seo/nafrica-en-city-copy";
import { HeatStress } from "@/components/seo/HeatStress";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Heat Stress — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city branch in front of it, from the per-view probe: `feels like` and `humidity` both 12 of 12 — and "humidity BY MONTH" is the first
  // continuation — while the head term "heat stress" drew 3 of 12 and drifted to heat stroke
  // and occupational safety, which is the wrong audience.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = gbViewTitle("heat", cityTitle, "en", city)
    ?? usViewTitle("heat", cityTitle, "en", city)
    ?? auViewTitle("heat", cityTitle, "en", city)
    // North Africa in English. `heat stress` and `wet bulb` — both in the shared template — are
    // 0 of 20 lists; `humidity` is 9 of 20 at rank 1. The monthly form is asked for and is NOT
    // promised, because this component has no monthly series. See lib/seo/nafrica-en-city-copy.
    ?? naViewTitle("heat", cityTitle, "en", city)
    ?? capitalViewTitle("heat", cityTitle, "en", city) ?? ps("en", "heatstress.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("heat", "en", city, ps("en", "heatstress.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/heat-stress/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getHeatStressCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasHeatStressData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "heatstress", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "heatstress", cc: city.countryCode }) },
  };
}

export default async function HeatStressPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <HeatStress city={city} lang="en" slug={slug} />;
}
