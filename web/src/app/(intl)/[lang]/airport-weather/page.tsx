import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { AirportHubView, airportHubMetadata } from "@/components/seo/AirportHubView";

export const revalidate = 86400;

export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return airportHubMetadata(isSeoLang(lang) ? (lang as PageLang) : "en");
}

export default async function LocalizedAirportHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <AirportHubView lang={lang as PageLang} />;
}
