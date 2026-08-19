import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { ALL_NEWS_SLUGS, WeatherNewsView, weatherNewsMetadata } from "@/components/seo/WeatherNewsView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return ALL_NEWS_SLUGS.map((slug) => ({ slug }));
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
