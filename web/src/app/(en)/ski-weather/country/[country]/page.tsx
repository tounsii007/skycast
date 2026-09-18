import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countrySkiHub, skiCountryParams, skiRegionMeta } from "@/lib/seo/ski-region";
import { SkiRegionHub } from "@/components/seo/SkiRegionHub";
import { collectionLive } from "@/lib/seo/collection-live";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 1800;

interface Props {
  params: Promise<{ country: string }>;
}

export function generateStaticParams(): Array<{ country: string }> {
  return skiCountryParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const data = countrySkiHub(country, "en");
  if (!data) return { title: "Ski resorts — country not found" };
  const { title, description } = skiRegionMeta(data, "en");
  const path = `/ski-weather/country/${country}`;
  const canonical = `${SITE_URL}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", "en", title, { kind: "ski" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function SkiCountryPage({ params }: Props) {
  const { country } = await params;
  const data = countrySkiHub(country, "en");
  if (!data) notFound();
    const live = await collectionLive({
    entries: data.resorts.map((e) => ({ name: e.name, lat: e.lat, lon: e.lon })),
    lang: "en", vertical: "ski", region: data.regionName, seedKey: `ski:country:${country}`,
  });
  return <SkiRegionHub lang="en" regionName={data.regionName} resorts={data.resorts} showCountry={data.showCountry} related={data.related} latSpan={data.latSpan} live={live.chips} liveLabel={live.chipLabel} prose={live.prose} />;
}
