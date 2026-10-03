import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentHub, continentParams } from "@/lib/seo/mountains-region";
import { MountainRegionHub } from "@/components/seo/MountainRegionHub";
import { collectionLive } from "@/lib/seo/collection-live";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 1800;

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
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", "en", title, { kind: "summit" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function MountainsContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentHub(continent, "en");
  if (!data) notFound();
    const live = await collectionLive({
    entries: data.peaks.map((e) => ({ name: e.name, lat: e.lat, lon: e.lon, elevationM: e.summitM })),
    lang: "en", vertical: "mountain", region: data.regionName, seedKey: `mountain:continent:${continent}`,
  });
  return <MountainRegionHub lang="en" regionName={data.regionName} peaks={data.peaks} showCountry={data.showCountry} related={data.related} live={live.chips} liveValues={live.values} liveLabel={live.chipLabel} prose={live.prose} />;
}
