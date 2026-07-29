import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentEventHub, eventContinentParams, eventRegionMeta } from "@/lib/seo/event-region";
import { EventsHubView } from "@/components/seo/EventsHubView";

export const revalidate = 3600;

interface Props {
  params: Promise<{ continent: string }>;
}

export function generateStaticParams(): Array<{ continent: string }> {
  return eventContinentParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { continent } = await params;
  const data = continentEventHub(continent, "en");
  if (!data) return { title: "Events — region not found" };
  const { title, description } = eventRegionMeta(data, "en");
  const path = `/event-weather/continent/${continent}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function EventContinentPage({ params }: Props) {
  const { continent } = await params;
  const data = continentEventHub(continent, "en");
  if (!data) notFound();
  return <EventsHubView cards={data.cards} regionName={data.regionName} related={data.related} />;
}
