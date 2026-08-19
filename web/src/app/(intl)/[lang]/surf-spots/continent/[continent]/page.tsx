import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { isSeoLang, OG_LOCALE, localizedHreflang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";
import { continentSurfHub, surfRegionMeta } from "@/lib/seo/surf-region";
import { SurfRegionHub } from "@/components/seo/SurfRegionHub";
import { ogCityImage } from "@/lib/seo/og-url";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; continent: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) return { title: "Surf spots — not found" };
  const translated = hasSurfSpotLocale(lang);
  const metaLang: PageLang = translated ? (lang as PageLang) : "en";
  const data = continentSurfHub(continent, metaLang);
  if (!data) return { title: "Surf spots — region not found" };
  const { title, description } = surfRegionMeta(data, metaLang);
  const path = `/surf-spots/continent/${continent}`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${path}`;
  // Region hubs previously shipped NO og:image at all — an `openGraph` block without
  // `images` suppresses the root file-convention card too, so a share of e.g.
  // /beach-weather/country/spain previewed as a bare text link.
  const images = ogCityImage(data.regionName, "", lang, title, { kind: "surfspot" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(path, SITE_URL, hasSurfSpotLocale) },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, locale: OG_LOCALE[metaLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function LocalizedSurfContinentPage({ params }: Props) {
  const { lang, continent } = await params;
  if (!isSeoLang(lang)) notFound();
  const l: PageLang = hasSurfSpotLocale(lang) ? (lang as PageLang) : "en";
  const data = continentSurfHub(continent, l);
  if (!data) notFound();
  return <SurfRegionHub lang={l} regionName={data.regionName} spots={data.spots} showCountry={data.showCountry} related={data.related} />;
}
