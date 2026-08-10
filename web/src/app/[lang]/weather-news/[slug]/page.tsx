import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import { NEWS_TOPICS, WeatherNewsView, weatherNewsMetadata } from "@/components/seo/WeatherNewsView";
import { BUNDESLAND_SLUGS, hasBundeslandNewsLocale, isBundeslandNewsSlug } from "@/lib/seo/bundesland-news";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ lang: string; slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  // Only the translated languages get prerendered twins; untranslated langs still resolve at
  // request time (rendering the EN body, canonicalised onto the EN URL) but aren't in the sitemap.
  // National topics ship native copy in the full news-locale set; the Bundesland topics only in de.
  const nationals = SEO_LANGS.filter((l) => hasNewsLocale(l)).flatMap((lang) => NEWS_TOPICS.map((slug) => ({ lang, slug })));
  const bundeslaender = SEO_LANGS.filter((l) => hasBundeslandNewsLocale(l)).flatMap((lang) => BUNDESLAND_SLUGS.map((slug) => ({ lang, slug })));
  return [...nationals, ...bundeslaender];
}

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return weatherNewsMetadata(slug, lang as PageLang);
}

export default async function LocalizedNewsPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via weatherNewsMetadata), mirroring the weather-records / climate-city twins. Bundesland
  // topics only ship de natively (so es/fr/… render fully English), nationals the full news set.
  const native = isBundeslandNewsSlug(slug) ? hasBundeslandNewsLocale(lang) : hasNewsLocale(lang);
  const l: PageLang = native ? (lang as PageLang) : "en";
  return <WeatherNewsView slug={slug} lang={l} />;
}
