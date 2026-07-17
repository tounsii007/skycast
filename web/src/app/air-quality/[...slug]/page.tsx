import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { seoRobots } from "@/lib/seo/robots";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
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
  const title = ps("en", "aqi.metaTitle", { city: city.name });
  const description = ps("en", "aqi.metaDesc", { city: city.name, country });
  const path = cityPath(city).replace("/weather/", "/air-quality/");
  const canonical = `${SITE_URL}${path}`;
  // Thin-indexing guard: if the live AQI fetch is unavailable (transient upstream failure),
  // the page renders a bare H1 + "unavailable" line — noindex it (in addition to the
  // population gate) so a blip never indexes a thin page. Shared per-request fetch, so the
  // component below reuses this result (no extra upstream call).
  const ext = await getAirExtCached(city.lat, city.lon);
  return {
    robots: seoRobots(city.pop) ?? (ext ? undefined : { index: false, follow: true }),
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title) },
  };
}

export default async function AirQualityPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <AirQuality city={city} lang="en" slug={slug} />;
}
