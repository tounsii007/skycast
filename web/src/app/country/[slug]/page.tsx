import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug, allCountrySlugs } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { Country } from "@/components/seo/Country";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return (await allCountrySlugs()).slice(0, 60).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc) return { title: "Country weather — not found" };
  const country = countryName(cc);
  const path = `/country/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}${path}`;
  const title = ps("en", "country.metaTitle", { country });
  const description = ps("en", "country.metaDesc", { country });
  const images = ogCityImage(country, "", "en", title, { kind: "country", cc: cc });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function CountryWeatherPage({ params }: Props) {
  const { slug } = await params;
  const cc = await countryCodeForSlug(slug);
  if (!cc) notFound();
  return <Country countryCode={cc} lang="en" />;
}
