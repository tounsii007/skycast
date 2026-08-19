import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countrySlug } from "@/lib/seo/place-format";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hasSevereLocale } from "@/lib/seo/severe-locales";
import { CountryWarningsView, countryWarningsMetadata } from "@/components/seo/CountryWarningsView";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ lang: string; country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  const langs = SEO_LANGS.filter((l) => hasSevereLocale(l));
  const countries = Object.keys(MA).map((cc) => countrySlug(cc));
  return langs.flatMap((lang) => countries.map((country) => ({ lang, country })));
}

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) return {};
  return countryWarningsMetadata(country, lang as PageLang);
}

export default async function LocalizedCountryWarningsPage({ params }: Props) {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via countryWarningsMetadata), mirroring the weather-records / climate-city twins.
  const l: PageLang = hasSevereLocale(lang) ? (lang as PageLang) : "en";
  return <CountryWarningsView slug={country} lang={l} />;
}
