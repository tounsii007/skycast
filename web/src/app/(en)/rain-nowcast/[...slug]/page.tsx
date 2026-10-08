import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getNowcastCached } from "@/lib/seo/nowcast-cached";
import { hasNowcastData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { nowcastRadarProvider, nowcastTitle } from "@/lib/seo/nowcast-title";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
import { RainNowcast } from "@/components/seo/RainNowcast";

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
  if (!city) return { title: "Rain Nowcast — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // "Rain Radar" wording only where the page really shows a radar (nowcast-title.ts).
  const hasRadar = nowcastRadarProvider(city) != null;
  // And the capital/world-city layer in front of it, from the per-view probe: `"rain radar" is right (182 lists) and `live` is its first continuation (103); only the country was missing. Gated on hasRadar, like the German branch: a place with no radar must keep the title that says so.`
  // Returns undefined for every other place and every other language, so nothing else moves.
  // See lib/seo/capital-city-copy (capitalViewTitle).
  const title = (hasRadar ? auViewTitle("nowcast", cityTitle, "en", city)
    ?? capitalViewTitle("nowcast", cityTitle, "en", city) : undefined)
    ?? nowcastTitle("en", "metaTitle", hasRadar, { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("rain", "en", city, nowcastTitle("en", "metaDesc", hasRadar, { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/rain-nowcast/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getNowcastCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasNowcastData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "nowcast", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "nowcast", cc: city.countryCode }) },
  };
}

export default async function RainNowcastPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <RainNowcast city={city} lang="en" slug={slug} />;
}
