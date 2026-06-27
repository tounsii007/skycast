import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath } from "@/lib/seo/locations";
import { seoRobots } from "@/lib/seo/robots";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { Pollen } from "@/components/seo/Pollen";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Pollen — not found" };
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Pollen forecast — location not found" };
  const country = countryName(r.city.countryCode);
  const title = ps(lang, "pollen.metaTitle", { city: r.city.name });
  const description = ps(lang, "pollen.metaDesc", { city: r.city.name, country });
  const path = cityPath(r.city).replace("/weather/", "/pollen/");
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

export default async function LocalizedPollenPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  return <Pollen city={r.city} lang={lang} slug={slug} />;
}
