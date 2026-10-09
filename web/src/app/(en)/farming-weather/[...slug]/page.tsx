import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFarmingCached } from "@/lib/seo/farming-cached";
import { hasFarmingData } from "@/lib/seo/data-quality";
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
import { FarmingWeather } from "@/components/seo/FarmingWeather";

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
  if (!city) return { title: "Farming Weather — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city branch in front of it, from the per-view probe: this one gains ONLY THE COUNTRY, deliberately. Three separate probes — `farming weather`,
  // `soil temperature`, `frost dates` — came back 1 to 2 of 12, so there is no better phrase to
  // lead on and inventing one would be a keyword list, not a title.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = gbViewTitle("farming", cityTitle, "en", city)
    ?? usViewTitle("farming", cityTitle, "en", city)
    ?? auViewTitle("farming", cityTitle, "en", city)
    ?? capitalViewTitle("farming", cityTitle, "en", city) ?? ps("en", "farming.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("farming", "en", city, ps("en", "farming.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/farming-weather/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getFarmingCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFarmingData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "farming", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "farming", cc: city.countryCode }) },
  };
}

export default async function FarmingWeatherPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <FarmingWeather city={city} lang="en" slug={slug} />;
}
