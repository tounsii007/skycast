import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityPath, countryName, cityPath, topCityParams } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { seoDict, cityHreflang } from "@/lib/seo/i18n-seo";
import { CityWeather } from "@/components/seo/CityWeather";

// ISR: each city page is generated on first request and re-validated every 30 min.
export const revalidate = 1800;

// Pre-render the busiest cities at build (SSG); the long tail (~234 k) is generated
// on-demand and cached (dynamicParams defaults to true).
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return topCityParams(50);
}

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityPath(slug);
  if (!r) return { title: "Weather — location not found | SKYCAST" };
  const t = seoDict("en");
  const country = countryName(r.city.countryCode);
  const title = t.metaTitle(r.city.name);
  const description = t.metaDesc(r.city.name, country);
  const path = cityPath(r.city);
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: cityHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityPath(slug);
  if (!r) notFound();
  return <CityWeather city={r.city} lang="en" />;
}
