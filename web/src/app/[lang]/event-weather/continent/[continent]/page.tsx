import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { continentEventHub, eventRegionMeta } from "@/lib/seo/event-region";
import { EventsHubView } from "@/components/seo/EventsHubView";

export const revalidate = 3600;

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
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedEventContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = continentEventHub(continent, lang as PageLang);
  if (!data) notFound();
  return <EventsHubView cards={data.cards} lang={lang} regionName={data.regionName} related={data.related} />;
}
