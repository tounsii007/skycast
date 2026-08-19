import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countryEventHub, eventCountryParams, eventRegionMeta } from "@/lib/seo/event-region";
import { EventsHubView } from "@/components/seo/EventsHubView";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 3600;

interface Props {
  params: Promise<{ country: string }>;
}

export function generateStaticParams(): Array<{ country: string }> {
  return eventCountryParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const data = countryEventHub(country, "en");
  if (!data) return { title: "Events — country not found" };
  const { title, description } = eventRegionMeta(data, "en");
  const path = `/event-weather/country/${country}`;
  const canonical = `${SITE_URL}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", "en", title, { kind: "event" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function EventCountryPage({ params }: Props) {
  const { country } = await params;
  const data = countryEventHub(country, "en");
  if (!data) notFound();
  return <EventsHubView cards={data.cards} regionName={data.regionName} related={data.related} />;
}
