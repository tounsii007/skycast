import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { seoRobots } from "@/lib/seo/robots";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { AirQuality } from "@/components/seo/AirQuality";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Air quality — not found" };
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Air quality — location not found" };
  const country = countryName(r.city.countryCode);
  const title = ps(lang, "aqi.metaTitle", { city: r.city.name });
  const description = ps(lang, "aqi.metaDesc", { city: r.city.name, country });
  const path = cityPath(r.city).replace("/weather/", "/air-quality/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    robots: seoRobots(r.city.pop),
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedAirQualityPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  return <AirQuality city={r.city} lang={lang} slug={slug} />;
}
