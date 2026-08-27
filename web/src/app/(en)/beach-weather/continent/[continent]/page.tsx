import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentBeachHub, beachContinentParams, beachRegionMeta } from "@/lib/seo/beach-region";
import { BeachRegionHub } from "@/components/seo/BeachRegionHub";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 86400;

interface Props {
  params: Promise<{ continent: string }>;
}

export function generateStaticParams(): Array<{ continent: string }> {
  return beachContinentParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { continent } = await params;
  const data = continentBeachHub(continent, "en");
  if (!data) return { title: "Beaches — region not found" };
  const { title, description } = beachRegionMeta(data, "en");
  const path = `/beach-weather/continent/${continent}`;
  const canonical = `${SITE_URL}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", "en", title, { kind: "beach" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BeachContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentBeachHub(continent, "en");
  if (!data) notFound();
  return <BeachRegionHub lang="en" regionName={data.regionName} beaches={data.beaches} showCountry={data.showCountry} related={data.related} latSpan={data.latSpan} />;
}
