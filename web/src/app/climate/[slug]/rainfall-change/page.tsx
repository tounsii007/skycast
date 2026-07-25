import type { Metadata } from "next";
import { climateChangeMetadata, renderClimateChange } from "@/components/seo/climate/render";

export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return climateChangeMetadata("rainfall-change", slug, "en");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return renderClimateChange("rainfall-change", slug, "en");
}
