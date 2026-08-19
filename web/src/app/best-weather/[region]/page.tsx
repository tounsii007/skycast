import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug, allCountrySlugs } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { BestWeather } from "@/components/seo/BestWeather";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ region: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return (await allCountrySlugs()).slice(0, 40).map((region) => ({ region }));
}

interface Props {
  params: Promise<{ region: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region } = await params;
  const cc = await countryCodeForSlug(region);
  if (!cc) return { title: "Best weather — region not found" };
  const country = countryName(cc);
  const path = `/best-weather/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}${path}`;
  const title = ps("en", "best.metaTitle", { country });
  const description = ps("en", "best.metaDesc", { country });
  const images = ogCityImage(country, "", "en", title, { kind: "best", cc: cc });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function BestWeatherPage({ params }: Props) {
  const { region } = await params;
  const cc = await countryCodeForSlug(region);
  if (!cc) notFound();
  return <BestWeather countryCode={cc} lang="en" />;
}
