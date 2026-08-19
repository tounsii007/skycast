import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { surfSpotSlugs, resolveSurfSpot } from "@/lib/seo/surf-spots";
import { SurfSpotView, surfSpotMetadata } from "@/components/seo/SurfSpotView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  // Prerender a first batch; the rest render on-demand (ISR) and are all in the sitemap.
  return surfSpotSlugs().slice(0, 40).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return surfSpotMetadata(slug, "en");
}

export default async function SurfSpotPage({ params }: Props) {
  const { slug } = await params;
  if (!resolveSurfSpot(slug)) notFound();
  return <SurfSpotView slug={slug} lang="en" />;
}
