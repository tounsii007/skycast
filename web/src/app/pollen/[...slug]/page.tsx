import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityIndexRobots } from "@/lib/seo/robots";
import { isPollenCoverage } from "@/lib/pollen-region";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { Pollen } from "@/components/seo/Pollen";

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
  if (!city) return { title: "Pollen forecast — location not found" };
  const country = countryName(city.countryCode);
  const title = ps("en", "pollen.metaTitle", { city: city.name });
  const description = ps("en", "pollen.metaDesc", { city: city.name, country });
  const path = cityPath(city).replace("/weather/", "/pollen/");
  const canonical = `${SITE_URL}${path}`;
  // Pollen is CAMS-Europe-only: outside the domain (e.g. the Canary Islands) Open-Meteo returns
  // all-null, so the page is thin "no data" content — noindex it rather than let it compete.
  // (An earlier version also probed the live fetch to noindex the transient "unavailable"
  // fallback, but the AQI/pollen fetch does not share its result between generateMetadata and
  // the render in this Next fork, so a full page could be wrongly noindexed — reverted to the
  // stable coverage + population gate; the transient fallback self-heals on the next ISR pass.)
  return {
    robots: isPollenCoverage(city.lat, city.lon) ? cityIndexRobots(city) : { index: false, follow: true },
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title) },
  };
}

export default async function PollenPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <Pollen city={city} lang="en" slug={slug} />;
}
