import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { hasAirQualityData } from "@/lib/seo/data-quality";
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
import { AirQuality } from "@/components/seo/AirQuality";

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
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Air quality — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city layer in front of it, from the per-view probe: ``<city> air quality today` returned 193 continuations and `air pollution` 141, while the shipped title led on "AQI" and named no country.`
  // Returns undefined for every other place and every other language, so nothing else moves.
  // See lib/seo/capital-city-copy (capitalViewTitle).
  const title = gbViewTitle("air", cityTitle, "en", city)
    ?? usViewTitle("air", cityTitle, "en", city)
    ?? auViewTitle("air", cityTitle, "en", city)
    // Egypt, Libya, Mauritania and Western Sahara. The shared template below says "AQI, PM2.5 &
    // Pollen", and in this market `AQI` and `PM2.5` appear in 0 of 20 autocomplete lists while
    // the pollen page itself is noindex south of 30 degrees North. Even the British head phrase
    // is wrong here: `air quality index` is 1 of 20 against 19 of 20 in Britain. See
    // lib/seo/nafrica-en-city-copy (naViewTitle).
    ?? naViewTitle("air", cityTitle, "en", city)
    ?? capitalViewTitle("air", cityTitle, "en", city) ?? ps("en", "aqi.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("air", "en", city, ps("en", "aqi.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/air-quality/");
  const canonical = `${SITE_URL}${path}`;
  const ext = await getAirExtCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasAirQualityData(ext));
  // Require a meaningful AQI payload, not merely a successful request or a non-null object.
  // The same validator protects the rendered fallback, so metadata and body agree.
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "aqi", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "aqi", cc: city.countryCode }) },
  };
}

export default async function AirQualityPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <AirQuality city={city} lang="en" slug={slug} />;
}
