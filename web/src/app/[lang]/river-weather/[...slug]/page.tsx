import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace } from "@/lib/flood-rivers";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { RiverFlood } from "@/components/seo/RiverFlood";

export const revalidate = 3600;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "River weather — not found" };
  const city = resolveRiverPlace(slug) ?? (await resolveCityAny(slug));
  if (!city) return { title: "River weather — location not found" };
  const country = countryName(city.countryCode);
  const title = ps(lang, "river.metaTitle", { city: city.name });
  const description = ps(lang, "river.metaDesc", { city: city.name, country });
  const path = cityPath(city).replace("/weather/", "/river-weather/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFloodData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: pathHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title) },
  };
}

export default async function LocalizedRiverWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = resolveRiverPlace(slug) ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang={lang} slug={slug} variant="river" />;
}
