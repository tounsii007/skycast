import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { topCityParams } from "@/lib/db/seo";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hasOutdoorLocale } from "@/lib/seo/outdoor-i18n";
import { OutdoorWeatherView, outdoorWeatherMetadata } from "@/components/seo/OutdoorWeatherView";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ lang: string; slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  const cities = await topCityParams(24);
  // Only the translated languages get prerendered twins; untranslated langs still resolve at
  // request time (rendering the EN body, canonicalised onto the EN URL) but aren't in the sitemap.
  const langs = SEO_LANGS.filter((l) => hasOutdoorLocale(l));
  return langs.flatMap((lang) => cities.map(({ slug }) => ({ lang, slug })));
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return outdoorWeatherMetadata(slug, lang as PageLang);
}

export default async function LocalizedOutdoorPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via outdoorWeatherMetadata), mirroring the weather-records / climate-city twins.
  const l: PageLang = hasOutdoorLocale(lang) ? (lang as PageLang) : "en";
  return <OutdoorWeatherView slug={slug} lang={l} />;
}
