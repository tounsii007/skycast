import type { Metadata } from "next";
import { BestTimeView, bestTimeMetadata } from "@/components/seo/BestTimeView";

// Climate normals change slowly — long ISR. Pure on-demand (the climate brief is
// fetched via the live origin at request time, so it must not be SSG'd at build).
export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return bestTimeMetadata(slug, "en");
}

export default async function BestTimeToVisitPage({ params }: Props) {
  const { slug } = await params;
  return <BestTimeView segments={slug} lang="en" />;
}
