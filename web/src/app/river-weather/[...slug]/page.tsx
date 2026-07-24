import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace, riverParams } from "@/lib/flood-rivers";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { RiverFlood } from "@/components/seo/RiverFlood";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return [...riverParams(), ...(await topCityParams(24))];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = resolveRiverPlace(slug) ?? (await resolveCityAny(slug));
  if (!city) return { title: "River weather — location not found" };
  const country = countryName(city.countryCode);
  const title = ps("en", "river.metaTitle", { city: city.name });
  const description = ps("en", "river.metaDesc", { city: city.name, country });
  const path = cityPath(city).replace("/weather/", "/river-weather/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFloodData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title) },
  };
}

export default async function RiverWeatherPage({ params }: Props) {
  const { slug } = await params;
  const city = resolveRiverPlace(slug) ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang="en" slug={slug} variant="river" />;
}
