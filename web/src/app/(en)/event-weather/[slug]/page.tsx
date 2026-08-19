// English x-default for an event. The implementation — metadata, JSON-LD, data fetching and the
// view — lives in lib/seo/event-page so this route and its 33 localized twins under
// app/(intl)/[lang]/event-weather/[slug] can never drift apart.
import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { EVENT_SLUGS } from "@/lib/seo/events";
import { eventMetadata, EventPageBody } from "@/lib/seo/event-page";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return EVENT_SLUGS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return eventMetadata(slug, "en");
}

export default async function EventWeatherPage({ params }: Props) {
  const { slug } = await params;
  return <EventPageBody slug={slug} lang="en" />;
}
