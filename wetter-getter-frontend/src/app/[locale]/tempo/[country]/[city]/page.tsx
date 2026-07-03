import type { Metadata } from "next";
import { cityMetadata, CityRoute, cityStaticParams } from "@/lib/city-shared";

export const revalidate = 900;
export const dynamicParams = true;

export function generateStaticParams() {
  return cityStaticParams("pt");
}

export function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string; country: string; city: string }>; searchParams: Promise<Record<string, string>> }): Promise<Metadata> {
  return cityMetadata(params, searchParams);
}

export default function Page(props: { params: Promise<{ locale: string; country: string; city: string }>; searchParams: Promise<Record<string, string>> }) {
  return <CityRoute {...props} />;
}
