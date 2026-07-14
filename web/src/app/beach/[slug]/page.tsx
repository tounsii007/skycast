import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { beachSlugs } from "@/lib/seo/curated";
import { BeachView, beachMetadata } from "@/components/seo/BeachView";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return beachSlugs().slice(0, 40).map((slug) => ({ slug }));
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return beachMetadata(slug, "en");
}

export default async function BeachPage({ params }: Props) {
  const { slug } = await params;
  return <BeachView slug={slug} lang="en" />;
}
