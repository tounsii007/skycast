import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { AirportCountryView, airportCountryMetadata, airportCountryFromSlug } from "@/components/seo/AirportHubView";

export const revalidate = 86400;

// No generateStaticParams: 238 countries x 33 languages is 7,854 pages whose content is a link
// list. They render on demand and are then held by ISR, which is the same trade the other
// localized directory twins make.

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) return {};
  return airportCountryMetadata(lang as PageLang, cc);
}

export default async function LocalizedAirportCountryPage({ params }: Props) {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) notFound();
  return <AirportCountryView lang={lang as PageLang} cc={cc} />;
}
