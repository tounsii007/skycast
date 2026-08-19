import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { topCityParams } from "@/lib/db/seo";
import { LongRangeCityView, longRangeMetadata } from "@/components/seo/LongRangeCityView";

export const revalidate = 10800; // 3 h — the 16-day model refreshes a few times a day

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return longRangeMetadata(slug, "en");
}

export default async function LongRangePage({ params }: Props) {
  const { slug } = await params;
  return <LongRangeCityView segs={slug} lang="en" />;
}
