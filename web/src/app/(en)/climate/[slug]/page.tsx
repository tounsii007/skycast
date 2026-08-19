import type { Metadata } from "next";
import { ClimateCityView, climateCityMetadata } from "@/components/seo/ClimateCityView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return climateCityMetadata(slug, "en");
}

export default async function ClimateCityPage({ params }: Props) {
  const { slug } = await params;
  return <ClimateCityView slug={slug} lang="en" />;
}
