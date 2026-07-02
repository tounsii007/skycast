import type { Metadata } from "next";
import { countryMetadata, CountryRoute } from "@/lib/country-shared";

export const revalidate = 86400;
export const dynamicParams = true;

export function generateMetadata({ params }: { params: Promise<{ locale: string; country: string }> }): Promise<Metadata> {
  return countryMetadata(params);
}

export default function Page(props: { params: Promise<{ locale: string; country: string }> }) {
  return <CountryRoute {...props} />;
}
