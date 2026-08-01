import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentSkiHub, skiContinentParams, skiRegionMeta } from "@/lib/seo/ski-region";
import { SkiRegionHub } from "@/components/seo/SkiRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ continent: string }>;
}

export function generateStaticParams(): Array<{ continent: string }> {
  return skiContinentParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { continent } = await params;
  const data = continentSkiHub(continent, "en");
  if (!data) return { title: "Ski resorts — region not found" };
  const { title, description } = skiRegionMeta(data, "en");
  const path = `/ski-weather/continent/${continent}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function SkiContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentSkiHub(continent, "en");
  if (!data) notFound();
  return <SkiRegionHub lang="en" regionName={data.regionName} resorts={data.resorts} showCountry={data.showCountry} related={data.related} />;
}
