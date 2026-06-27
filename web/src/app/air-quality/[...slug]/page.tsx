import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath, topCityParams } from "@/lib/seo/locations";
import { seoRobots } from "@/lib/seo/robots";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { AirQuality } from "@/components/seo/AirQuality";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Air quality — location not found" };
  const country = countryName(r.city.countryCode);
  const title = ps("en", "aqi.metaTitle", { city: r.city.name });
  const description = ps("en", "aqi.metaDesc", { city: r.city.name, country });
  const path = cityPath(r.city).replace("/weather/", "/air-quality/");
  const canonical = `${SITE_URL}${path}`;
  return {
    robots: seoRobots(r.city.pop),
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AirQualityPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  return <AirQuality city={r.city} lang="en" slug={slug} />;
}
