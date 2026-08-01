import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { continentBestTimeHub, bestTimeRegionMeta } from "@/lib/seo/besttime-region";
import { BestTimeRegionHub } from "@/components/seo/BestTimeRegionHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Best time to visit — not found" };
  const data = await continentBestTimeHub(continent, lang);
  if (!data) return { title: "Best time to visit — region not found" };
  const { title, description } = bestTimeRegionMeta(data, lang);
  const path = `/best-time-to-visit/continent/${continent}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedBestTimeContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const data = await continentBestTimeHub(continent, lang);
  if (!data) notFound();
  return <BestTimeRegionHub lang={lang} regionName={data.regionName} dests={data.dests} showCountry={data.showCountry} related={data.related} />;
}
