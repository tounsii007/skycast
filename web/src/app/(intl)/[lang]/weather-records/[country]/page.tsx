import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { allCountrySlugs } from "@/lib/db/seo";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { WeatherRecordsView, weatherRecordsMetadata } from "@/components/seo/WeatherRecordsView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ lang: string; country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  const countries = (await allCountrySlugs()).slice(0, 40);
  // Only the translated languages get prerendered twins; untranslated langs still resolve at
  // request time (rendering the EN body, canonicalised onto the EN URL) but aren't in the sitemap.
  const langs = SEO_LANGS.filter((l) => hasWeatherRecordsLocale(l));
  return langs.flatMap((lang) => countries.map((country) => ({ lang, country })));
}

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) return {};
  return weatherRecordsMetadata(country, lang as PageLang);
}

export default async function LocalizedWeatherRecordsPage({ params }: Props) {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via weatherRecordsMetadata), mirroring the climate-city / surf-spot twins.
  const l: PageLang = hasWeatherRecordsLocale(lang) ? (lang as PageLang) : "en";
  return <WeatherRecordsView slug={country} lang={l} />;
}
