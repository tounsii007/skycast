import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getSolarCached } from "@/lib/seo/solar-cached";
import { hasSolarData } from "@/lib/seo/data-quality";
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
import { SolarWeather } from "@/components/seo/SolarWeather";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Solar forecast — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city branch in front of it, from the per-view probe: `<city> sunshine hours` came back for 12 of 12 capitals ("lisbon sunshine hours per year"),
  // while "irradiance" drew 2 of 12 and "solar forecast" 2 of 12.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = gbViewTitle("solar", cityTitle, "en", city)
    ?? usViewTitle("solar", cityTitle, "en", city)
    ?? auViewTitle("solar", cityTitle, "en", city)
    ?? capitalViewTitle("solar", cityTitle, "en", city) ?? ps("en", "solar.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("solar", "en", city, ps("en", "solar.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/solar-weather/");
  const canonical = `${SITE_URL}${path}`;
  // Shared per-request fetch (see solar-cached): the same probe the render uses, so a
  // transient thin fallback is noindexed and metadata/body agree.
  const solar = await getSolarCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasSolarData(solar));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "solar", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "solar", cc: city.countryCode }) },
  };
}

export default async function SolarWeatherPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <SolarWeather city={city} lang="en" slug={slug} />;
}
