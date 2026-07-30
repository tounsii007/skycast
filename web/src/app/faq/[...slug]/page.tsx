import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { topCityParams } from "@/lib/db/seo";
import { FaqCityView, faqCityMetadata } from "@/components/seo/FaqCityView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return faqCityMetadata(slug, "en");
}

export default async function FaqPage({ params }: Props) {
  const { slug } = await params;
  return <FaqCityView slug={slug} lang="en" />;
}
