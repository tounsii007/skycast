import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countryEventHub, eventCountryParams, eventRegionMeta } from "@/lib/seo/event-region";
import { EventsHubView } from "@/components/seo/EventsHubView";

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
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function EventCountryPage({ params }: Props) {
  const { country } = await params;
  const data = countryEventHub(country, "en");
  if (!data) notFound();
  return <EventsHubView cards={data.cards} regionName={data.regionName} related={data.related} />;
}
