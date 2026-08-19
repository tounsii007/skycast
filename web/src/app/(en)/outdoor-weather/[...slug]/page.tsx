import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { topCityParams } from "@/lib/db/seo";
import { OutdoorWeatherView, outdoorWeatherMetadata } from "@/components/seo/OutdoorWeatherView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return outdoorWeatherMetadata(slug, "en");
}

export default async function OutdoorPage({ params }: Props) {
  const { slug } = await params;
  return <OutdoorWeatherView slug={slug} lang="en" />;
}
