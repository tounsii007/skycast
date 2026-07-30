import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { topAirportParams } from "@/lib/seo/airports";
import { AirportWeatherView, airportWeatherMetadata } from "@/components/seo/AirportWeatherView";

export const revalidate = 1800;

export async function generateStaticParams(): Promise<{ iata: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return topAirportParams(30);
}

interface Props {
  params: Promise<{ iata: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { iata } = await params;
  return airportWeatherMetadata(iata, "en");
}

export default async function AirportWeatherPage({ params }: Props) {
  const { iata } = await params;
  return <AirportWeatherView iata={iata} lang="en" />;
}
