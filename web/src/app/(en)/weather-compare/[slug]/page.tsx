import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { SHOWCASE_PAIRS } from "@/lib/seo/compare-pairs";
import { compareDetailMetadata, CompareDetailView } from "@/components/seo/CompareDetailView";

export const revalidate = 1800;

// Prerender only the established showcase pairs at build (cheap). The bounded indexable set
// is indexable (robots in compareDetailMetadata) + listed in the sitemap, so Google crawls
// them and they render on-demand via ISR.
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return SHOWCASE_PAIRS.map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return compareDetailMetadata(slug, "en");
}

export default async function ComparePage({ params }: Props) {
  const { slug } = await params;
  return <CompareDetailView slug={slug} lang="en" />;
}
