import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { OG_LOCALE, localizedHreflang } from "@/lib/seo/i18n-seo";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";
import { continentSurfHub, surfContinentParams, surfRegionMeta } from "@/lib/seo/surf-region";
import { SurfRegionHub } from "@/components/seo/SurfRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ continent: string }>;
}

export function generateStaticParams(): Array<{ continent: string }> {
  return surfContinentParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { continent } = await params;
  const data = continentSurfHub(continent, "en");
  if (!data) return { title: "Surf spots — region not found" };
  const { title, description } = surfRegionMeta(data, "en");
  const path = `/surf-spots/continent/${continent}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(path, SITE_URL, hasSurfSpotLocale) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE.en, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SurfContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentSurfHub(continent, "en");
  if (!data) notFound();
  return <SurfRegionHub lang="en" regionName={data.regionName} spots={data.spots} showCountry={data.showCountry} related={data.related} />;
}
