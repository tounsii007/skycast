import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasAirportLocale } from "@/lib/seo/airport-locales";
import { AirportWeatherView, airportWeatherMetadata } from "@/components/seo/AirportWeatherView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; iata: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, iata } = await params;
  if (!isSeoLang(lang)) return {};
  return airportWeatherMetadata(iata, lang as PageLang);
}

export default async function LocalizedAirportWeatherPage({ params }: Props) {
  const { lang, iata } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (canonicalises to
  // English via airportWeatherMetadata), mirroring the history / long-range twins.
  const l: PageLang = hasAirportLocale(lang) ? (lang as PageLang) : "en";
  return <AirportWeatherView iata={iata} lang={l} />;
}
