import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentBeachHub, beachRegionMeta } from "@/lib/seo/beach-region";
import { BeachRegionHub } from "@/components/seo/BeachRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Beaches — not found" };
  const data = continentBeachHub(continent, lang);
  if (!data) return { title: "Beaches — region not found" };
  const { title, description } = beachRegionMeta(data, lang);
  const path = `/beach-weather/continent/${continent}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedBeachContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = continentBeachHub(continent, lang);
  if (!data) notFound();
  return <BeachRegionHub lang={lang} regionName={data.regionName} beaches={data.beaches} showCountry={data.showCountry} related={data.related} />;
}
