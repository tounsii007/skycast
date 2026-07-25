import type { Metadata } from "next";
import { climateChangeMetadata, renderClimateChange } from "@/components/seo/climate/render";

export const revalidate = 604800; // 7 days — the projection itself is cached for months in Redis

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return climateChangeMetadata("future", slug, "en");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return renderClimateChange("future", slug, "en");
}
