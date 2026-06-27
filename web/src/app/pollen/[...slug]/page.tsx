import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose, countryName, cityPath, topCityParams } from "@/lib/seo/locations";
import { seoRobots } from "@/lib/seo/robots";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { Pollen } from "@/components/seo/Pollen";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) return { title: "Pollen forecast — location not found" };
  const country = countryName(r.city.countryCode);
  const title = ps("en", "pollen.metaTitle", { city: r.city.name });
  const description = ps("en", "pollen.metaDesc", { city: r.city.name, country });
  const path = cityPath(r.city).replace("/weather/", "/pollen/");
  const canonical = `${SITE_URL}${path}`;
  return {
    robots: seoRobots(r.city.pop),
    title,
    description,
    alternates: { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PollenPage({ params }: Props) {
  const { slug } = await params;
  const r = resolveCityLoose(slug);
  if (!r) notFound();
  return <Pollen city={r.city} lang="en" slug={slug} />;
}
