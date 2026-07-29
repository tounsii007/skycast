import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { allCountrySlugs } from "@/lib/db/seo";
import { WeatherRecordsView, weatherRecordsMetadata } from "@/components/seo/WeatherRecordsView";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<{ country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return (await allCountrySlugs()).slice(0, 40).map((country) => ({ country }));
}

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return weatherRecordsMetadata(country, "en");
}

export default async function WeatherRecordsPage({ params }: Props) {
  const { country } = await params;
  return <WeatherRecordsView slug={country} lang="en" />;
}
