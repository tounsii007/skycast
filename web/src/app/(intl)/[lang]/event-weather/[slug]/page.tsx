// Localized event detail page — the /<lang>/ twin of /event-weather/<slug>.
//
// The event body already rendered in the app locale, but there was no localized URL: the title,
// description, breadcrumb and JSON-LD a search result shows were English for all 724 events in
// every market, and the per-event prose was resolved in the browser out of a map holding all 33
// languages. Both are fixed in lib/seo/event-page, which this route shares with the English one.
//
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { eventMetadata, EventPageBody } from "@/lib/seo/event-page";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `event-page` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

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
