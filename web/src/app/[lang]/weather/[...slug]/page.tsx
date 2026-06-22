import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityPath, countryName, cityPath } from "@/lib/seo/locations";
import { SITE_URL } from "@/lib/site";
import { seoDict, cityHreflang, isSeoLang } from "@/lib/seo/i18n-seo";
import { CityWeather } from "@/components/seo/CityWeather";

// Localized city pages /<lang>/weather/<country>/<city>. The [lang] segment is a
// dynamic root sibling of the static routes (weather, country, …), which win for
// their own first segment; [lang] only ever matches an unknown first segment, and
// the strict isSeoLang() gate 404s anything that is not a supported language.
export const revalidate = 1800;

// Pure ISR — no build-time fan-out across langs × cities; rendered on first hit.
export async function generateStaticParams(): Promise<{ lang: string; slug: string[] }[]> {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Weather — not found | SKYCAST" };
  const r = resolveCityPath(slug);
  if (!r) return { title: "Weather — location not found | SKYCAST" };
  const t = seoDict(lang);
  const country = countryName(r.city.countryCode);
  const title = t.metaTitle(r.city.name);
  const description = t.metaDesc(r.city.name, country);
  const path = cityPath(r.city);
  const canonical = `${SITE_URL}/${lang}${path}`;
  return {
    title,
    description,
    alternates: { canonical, languages: cityHreflang(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "SKYCAST", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function LocalizedCityWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = resolveCityPath(slug);
  if (!r) notFound();
  return <CityWeather city={r.city} lang={lang} />;
}
