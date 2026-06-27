import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryCodeFromSlug, countryName, countrySlug, allCountrySlugs } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { Country } from "@/components/seo/Country";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return allCountrySlugs().slice(0, 60).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cc = countryCodeFromSlug(slug);
  if (!cc) return { title: "Country weather — not found" };
  const country = countryName(cc);
  const path = `/country/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}${path}`;
  return {
    title: ps("en", "country.metaTitle", { country }),
    description: ps("en", "country.metaDesc", { country }),
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title: ps("en", "country.metaTitle", { country }), description: ps("en", "country.metaDesc", { country }), url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title: ps("en", "country.metaTitle", { country }), description: ps("en", "country.metaDesc", { country }) },
  };
}

export default async function CountryWeatherPage({ params }: Props) {
  const { slug } = await params;
  const cc = countryCodeFromSlug(slug);
  if (!cc) notFound();
  return <Country countryCode={cc} lang="en" />;
}
