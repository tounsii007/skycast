import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { SHOWCASE_PAIRS } from "@/lib/seo/compare-pairs";
import { compareDetailMetadata, CompareDetailView } from "@/components/seo/CompareDetailView";

// 600s, not 1800: a transient briefs failure renders the unavailable placeholder
// (noindex via compareDetailMetadata), and a shorter window bounds how long that
// placeholder — or stale live values — can be served before ISR retries.
export const revalidate = 600;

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
