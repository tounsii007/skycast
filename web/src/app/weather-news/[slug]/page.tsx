import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { NEWS_TOPICS, WeatherNewsView, weatherNewsMetadata } from "@/components/seo/WeatherNewsView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return NEWS_TOPICS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return weatherNewsMetadata(slug, "en");
}

export default async function NewsPage({ params }: Props) {
  const { slug } = await params;
  return <WeatherNewsView slug={slug} lang="en" />;
}
