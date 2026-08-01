import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countryBestTimeHub, bestTimeCountryParams, bestTimeRegionMeta } from "@/lib/seo/besttime-region";
import { BestTimeRegionHub } from "@/components/seo/BestTimeRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateStaticParams(): Promise<Array<{ country: string }>> {
  return bestTimeCountryParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const data = await countryBestTimeHub(country, "en");
  if (!data) return { title: "Best time to visit — country not found" };
  const { title, description } = bestTimeRegionMeta(data, "en");
  const path = `/best-time-to-visit/country/${country}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function BestTimeCountryPage({ params }: Props) {
  const { country } = await params;
  const data = await countryBestTimeHub(country, "en");
  if (!data) notFound();
  return <BestTimeRegionHub lang="en" regionName={data.regionName} dests={data.dests} showCountry={data.showCountry} related={data.related} />;
}
