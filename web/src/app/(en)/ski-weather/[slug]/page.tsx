import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { skiSlugs } from "@/lib/seo/curated";
import { SkiView, skiMetadata } from "@/components/seo/SkiView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return skiSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return skiMetadata(slug, "en");
}

export default async function SkiPage({ params }: Props) {
  const { slug } = await params;
  return <SkiView slug={slug} lang="en" />;
}
