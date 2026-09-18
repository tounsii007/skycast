import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countryBeachHub, beachCountryParams, beachRegionMeta } from "@/lib/seo/beach-region";
import { BeachRegionHub } from "@/components/seo/BeachRegionHub";
import { collectionLive } from "@/lib/seo/collection-live";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 1800;

interface Props {
  params: Promise<{ country: string }>;
}

export function generateStaticParams(): Array<{ country: string }> {
  return beachCountryParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const data = countryBeachHub(country, "en");
  if (!data) return { title: "Beaches — country not found" };
  const { title, description } = beachRegionMeta(data, "en");
  const path = `/beach-weather/country/${country}`;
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

export default async function BeachCountryPage({ params }: Props) {
  const { country } = await params;
  const data = countryBeachHub(country, "en");
  if (!data) notFound();
    const live = await collectionLive({
    entries: data.beaches.map((b) => ({ name: b.name, lat: b.lat, lon: b.lon })),
    lang: "en", vertical: "beach", region: data.regionName, seedKey: `beach:country:${country}`,
  });
  return <BeachRegionHub lang="en" regionName={data.regionName} beaches={data.beaches} showCountry={data.showCountry} related={data.related} latSpan={data.latSpan} live={live.chips} liveLabel={live.chipLabel} prose={live.prose} />;
}
