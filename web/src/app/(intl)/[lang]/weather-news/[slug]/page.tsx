import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { isSeoLang, SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";
import { hasNewsLocale } from "@/lib/seo/news-topics-i18n";
import { NEWS_TOPICS, WeatherNewsView, weatherNewsMetadata } from "@/components/seo/WeatherNewsView";
import { BUNDESLAND_TOPICS, bundeslandHasLocale, bundeslandNativeLocales, getBundeslandTopic } from "@/lib/seo/bundesland-news";

// The "weather" pseudo-topic WAS the hub: it ranks nothing (rankable excludes it by name, so it
// was permanently noindex) and its copy — news.weather.metaTitle/metaDesc/label — reads as a hub
// in all 34 languages. /weather-news now IS that hub, so this slug is a permanent redirect to it
// rather than a second, un-indexable copy of the same page.
const HUB_SLUG = "weather";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ lang: string; slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  // Only the translated languages get prerendered twins; untranslated langs still resolve at
  // request time (rendering the EN body, canonicalised onto the EN URL) but aren't in the sitemap.
  // National topics ship the full news-locale set; each region topic only the locales it authors
  // (German states: de; Dutch provinces: nl + de).
  const nationals = SEO_LANGS.filter((l) => hasNewsLocale(l)).flatMap((lang) => NEWS_TOPICS.filter((slug) => slug !== HUB_SLUG).map((slug) => ({ lang, slug })));
  const regions = BUNDESLAND_TOPICS.flatMap((t) =>
    bundeslandNativeLocales(t).filter((l) => isSeoLang(l)).map((lang) => ({ lang, slug: t.slug })),
  );
  return [...nationals, ...regions];
}

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang) || slug === HUB_SLUG) return {};
  return weatherNewsMetadata(slug, lang as PageLang);
}

export default async function LocalizedNewsPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  if (slug === HUB_SLUG) permanentRedirect(`/${lang}/weather-news`);
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via weatherNewsMetadata), mirroring the weather-records / climate-city twins. A region
  // topic renders natively only in the locales it authors (else fully English), nationals the full set.
  const blt = getBundeslandTopic(slug);
  const native = blt ? bundeslandHasLocale(blt, lang) : hasNewsLocale(lang);
  const l: PageLang = native ? (lang as PageLang) : "en";
  return <WeatherNewsView slug={slug} lang={l} />;
}
