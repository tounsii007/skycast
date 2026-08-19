import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug } from "@/lib/db/seo";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { BestWeather } from "@/components/seo/BestWeather";

export const revalidate = 3600;

interface Props {
  params: Promise<{ lang: string; region: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, region } = await params;
  if (!isSeoLang(lang)) return { title: "Best weather — not found" };
  const cc = await countryCodeForSlug(region);
  if (!cc) return { title: "Best weather — region not found" };
  const country = countryName(cc);
  const path = `/best-weather/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  const title = ps(lang, "best.metaTitle", { country });
  const description = ps(lang, "best.metaDesc", { country });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(country, "", lang, title, { kind: "best", cc: cc }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(country, "", lang, title, { kind: "best", cc: cc }) },
  };
}

export default async function LocalizedBestWeatherPage({ params }: Props) {
  const { lang, region } = await params;
  if (!isSeoLang(lang)) notFound();
  const cc = await countryCodeForSlug(region);
  if (!cc) notFound();
  return <BestWeather countryCode={cc} lang={lang} />;
}
