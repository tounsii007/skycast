import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { resolveMountain, highestMountains } from "@/lib/seo/mountains";
import { summitMetadata } from "@/lib/seo/summit-meta";
import { MountainPage } from "@/components/seo/MountainPage";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  // Prerender the highest / most-searched peaks; the rest render on-demand (ISR).
  return highestMountains(30).map((mt) => ({ slug: mt.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const mt = resolveMountain(slug);
  if (!mt) return { title: "Mountain weather — summit not found" };
  return summitMetadata(mt, "en");
}

export default async function SummitPage({ params }: Props) {
  const { slug } = await params;
  const mt = resolveMountain(slug);
  if (!mt) notFound();
  return <MountainPage mountain={mt} lang="en" />;
}
