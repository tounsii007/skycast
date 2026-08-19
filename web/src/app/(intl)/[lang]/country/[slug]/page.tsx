import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug } from "@/lib/db/seo";
import { localizedCountry } from "@/lib/place-i18n";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { Country } from "@/components/seo/Country";

export const revalidate = 3600;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Country weather — not found" };
  const cc = await countryCodeForSlug(slug);
  if (!cc) return { title: "Country weather — not found" };
  const country = localizedCountry(cc, lang, countryName(cc));
  const path = `/country/${countrySlug(cc)}`;
  const canonical = `${SITE_URL}/${lang}${path}`;
  const title = ps(lang, "country.metaTitle", { country });
  const description = ps(lang, "country.metaDesc", { country });
  return {
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(country, "", lang, title, { kind: "country", cc: cc }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(country, "", lang, title, { kind: "country", cc: cc }) },
  };
}

export default async function LocalizedCountryPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const cc = await countryCodeForSlug(slug);
  if (!cc) notFound();
  return <Country countryCode={cc} lang={lang} />;
}
