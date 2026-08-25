import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AirportCountryView, airportCountryMetadata, airportCountryCodes, airportCountryFromSlug } from "@/components/seo/AirportHubView";

// The airport dataset is a bundled constant, so every one of these pages is fully static.
export const revalidate = 86400;

export function generateStaticParams(): Array<{ country: string }> {
  return airportCountryCodes().map((country) => ({ country }));
}

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!cc) return { title: "Airport weather — country not found" };
  return airportCountryMetadata("en", cc);
}

export default async function AirportCountryPage({ params }: Props) {
  const { country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!cc) notFound();
  return <AirportCountryView lang="en" cc={cc} />;
}
