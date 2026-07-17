import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { seoRobots } from "@/lib/seo/robots";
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
  // all-null, so the page is thin "no data" content. ALSO noindex when the live fetch is
  // unavailable (transient upstream failure → thin fallback). Shared per-request fetch, so
  // the component reuses this result (no extra upstream call).
  const ext = await getAirExtCached(city.lat, city.lon);
  const indexable = isPollenCoverage(city.lat, city.lon) && ext != null;
  return {
    robots: indexable ? seoRobots(city.pop) : { index: false, follow: true },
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
