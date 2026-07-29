import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentHub, continentParams } from "@/lib/seo/mountains-region";
import { MountainRegionHub } from "@/components/seo/MountainRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ continent: string }>;
}

export function generateStaticParams(): Array<{ continent: string }> {
  return continentParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { continent } = await params;
  const data = continentHub(continent, "en");
  if (!data) return { title: "Mountains — region not found" };
  const title = ps("en", "summit.regionMetaTitle", { region: data.regionName });
  const description = ps("en", "summit.regionMetaDesc", { region: data.regionName, count: data.peaks.length });
  const path = `/mountains/continent/${continent}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function MountainsContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentHub(continent, "en");
  if (!data) notFound();
  return <MountainRegionHub lang="en" regionName={data.regionName} peaks={data.peaks} showCountry={data.showCountry} related={data.related} />;
}
