import type { Metadata } from "next";
import { permanentRedirect } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { ALL_NEWS_SLUGS, WeatherNewsView, weatherNewsMetadata } from "@/components/seo/WeatherNewsView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return ALL_NEWS_SLUGS.filter((slug) => slug !== HUB_SLUG).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

// The "weather" pseudo-topic WAS the hub: it ranks nothing (rankable excludes it by name, so it
// was permanently noindex) and its copy — news.weather.metaTitle/metaDesc/label — reads as a hub
// in all 34 languages. /weather-news now IS that hub, so this slug is a permanent redirect to it
// rather than a second, un-indexable copy of the same page.
const HUB_SLUG = "weather";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (slug === HUB_SLUG) return {};
  return weatherNewsMetadata(slug, "en");
}

export default async function NewsPage({ params }: Props) {
  const { slug } = await params;
  if (slug === HUB_SLUG) permanentRedirect("/weather-news");
  return <WeatherNewsView slug={slug} lang="en" />;
}
