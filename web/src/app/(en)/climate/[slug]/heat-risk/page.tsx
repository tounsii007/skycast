import type { Metadata } from "next";
import { climateChangeMetadata, renderClimateChange } from "@/components/seo/climate/render";

export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return climateChangeMetadata("heat-risk", slug, "en");
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return renderClimateChange("heat-risk", slug, "en");
}
