import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countrySlug } from "@/lib/seo/place-format";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { CountryWarningsView, countryWarningsMetadata } from "@/components/seo/CountryWarningsView";

export const revalidate = 1800; // warnings are time-sensitive — refresh every 30 min

interface Props {
  params: Promise<{ country: string }>;
}

export async function generateStaticParams(): Promise<{ country: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return Object.keys(MA).map((cc) => ({ country: countrySlug(cc) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country } = await params;
  return countryWarningsMetadata(country, "en");
}

export default async function CountryWarningsPage({ params }: Props) {
  const { country } = await params;
  return <CountryWarningsView slug={country} lang="en" />;
}
