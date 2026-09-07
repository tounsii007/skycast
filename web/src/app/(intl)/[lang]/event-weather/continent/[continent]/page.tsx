import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { continentEventHub, eventRegionMeta } from "@/lib/seo/event-region";
import { EventsHubView } from "@/components/seo/EventsHubView";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 3600;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: this page reads only BUNDLED data, so a build-time render would be
// correct — but its parameter space is lang x `[continent]`, and prerendering that is
// not worth it when ISR fills each URL on first request and caches it from then on.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Events — not found" };
  const data = continentEventHub(continent, lang as PageLang);
  if (!data) return { title: "Events — region not found" };
  const { title, description } = eventRegionMeta(data, lang as PageLang);
  const path = `/event-weather/continent/${continent}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", lang, title, { kind: "event" });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function LocalizedEventContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = continentEventHub(continent, lang as PageLang);
  if (!data) notFound();
  return <EventsHubView cards={data.cards} lang={lang} regionName={data.regionName} related={data.related} />;
}
