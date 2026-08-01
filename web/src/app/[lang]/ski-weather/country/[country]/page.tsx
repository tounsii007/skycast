import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countrySkiHub, skiRegionMeta } from "@/lib/seo/ski-region";
import { SkiRegionHub } from "@/components/seo/SkiRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) return { title: "Ski resorts — not found" };
  const data = countrySkiHub(country, lang);
  if (!data) return { title: "Ski resorts — country not found" };
  const { title, description } = skiRegionMeta(data, lang);
  const path = `/ski-weather/country/${country}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedSkiCountryPage({ params }: Props) {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = countrySkiHub(country, lang);
  if (!data) notFound();
  return <SkiRegionHub lang={lang} regionName={data.regionName} resorts={data.resorts} showCountry={data.showCountry} related={data.related} />;
}
