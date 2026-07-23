// Localized event detail page — the /<lang>/ twin of /event-weather/<slug>.
//
// The event body already rendered in the app locale, but there was no localized URL: the title,
// description, breadcrumb and JSON-LD a search result shows were English for all 724 events in
// every market, and the per-event prose was resolved in the browser out of a map holding all 33
// languages. Both are fixed in lib/seo/event-page, which this route shares with the English one.
//
// No generateStaticParams on purpose: 724 events × 33 languages is far past what is sensible to
// prerender. These render on demand and are held by ISR, like the other localized detail routes.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { eventMetadata, EventPageBody } from "@/lib/seo/event-page";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return eventMetadata(slug, lang);
}

export default async function LocalizedEventWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  return <EventPageBody slug={slug} lang={lang} />;
}
