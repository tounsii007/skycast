import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { countryHub } from "@/lib/seo/mountains-region";
import { MountainRegionHub } from "@/components/seo/MountainRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) return { title: "Mountains — not found" };
  const data = countryHub(country, lang);
  if (!data) return { title: "Mountains — country not found" };
  const title = ps(lang, "summit.regionMetaTitle", { region: data.regionName });
  const description = ps(lang, "summit.regionMetaDesc", { region: data.regionName, count: data.peaks.length });
  const path = `/mountains/country/${country}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedMountainsCountryPage({ params }: Props) {
  const { lang, country } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = countryHub(country, lang);
  if (!data) notFound();
  return <MountainRegionHub lang={lang} regionName={data.regionName} peaks={data.peaks} showCountry={data.showCountry} related={data.related} />;
}
