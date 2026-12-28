import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFireCached } from "@/lib/seo/fire-cached";
import { hasFireData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auFireMetaBase, auViewTitle } from "@/lib/seo/au-city-copy";
import { FireWeather } from "@/components/seo/FireWeather";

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
  if (!city) return { title: "Fire weather — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city branch in front of it, from the per-view probe: `<city> wildfire` 11 of 12 ("lisbon wildfire map") against `<city> fire weather` 4 of 12.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = usViewTitle("fire", cityTitle, "en", city)
    ?? auViewTitle("fire", cityTitle, "en", city)
    ?? capitalViewTitle("fire", cityTitle, "en", city) ?? ps("en", "fire.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  // The Australian base replaces the shared one here, and only here: the shared English string
  // opens "Wildfire-danger weather for …", and `wildfire` is the one word on this page that the
  // Australian probe says drifts (3 of 20 lists against 19 for `bushfire map`, and the bare word
  // returns American places, a restaurant and a shoe brand). Undefined for every other place, so
  // nothing outside Australia moves. See lib/seo/au-city-copy (auFireMetaBase).
  const description = cityVerticalDescription("fire", "en", city,
    auFireMetaBase(city.name, "en", city) ?? ps("en", "fire.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/fire-weather/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getFireCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFireData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "fire", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "fire", cc: city.countryCode }) },
  };
}

export default async function FireWeatherPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <FireWeather city={city} lang="en" slug={slug} />;
}
