import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityPath, resolveRegion, countryName, cityPath, topCityParams } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang } from "@/lib/seo/i18n-seo";
import { CityWeather } from "@/components/seo/CityWeather";
import { RegionHub } from "@/components/seo/RegionHub";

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
  if (r) {
    const t = seoDict("en");
    const country = countryName(r.city.countryCode);
    const title = t.metaTitle(r.city.name);
    const description = t.metaDesc(r.city.name, country);
    const path = cityPath(r.city);
    const canonical = `${SITE_URL}${path}`;
    return {
      title,
      description,
      alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  // /weather/<country>/<region> hub (no city of that slug).
  const reg = resolveRegion(slug);
  if (reg) {
    const country = countryName(reg.countryCode);
    const title = `${reg.regionName} Weather — Forecasts for Every City | SKYCAST`;
    const description = `Weather across ${reg.regionName}, ${country}: current conditions and the 16-day forecast for every city in the region.`;
    const canonical = `${SITE_URL}/weather/${reg.countrySlug}/${reg.regionSlug}`;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  return { title: "Weather — location not found | SKYCAST" };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityPath(slug);
  if (r) return <CityWeather city={r.city} lang="en" />;
  const reg = resolveRegion(slug);
  if (reg) return <RegionHub region={reg} lang="en" />;
  notFound();
}
