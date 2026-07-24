import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { climateRiskCityMetadata } from "@/lib/seo/climate-risk-meta";
import { ClimateRiskProfile, ClimateRiskFallback } from "@/components/seo/ClimateRiskProfile";

export const revalidate = 86400;

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Climate risk — location not found" };
  return climateRiskCityMetadata(r.city, "en");
}

export default async function ClimateRiskCityPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const brief = await getClimateRiskCached(r.city.lat, r.city.lon);
  if (!hasRiskData(brief)) return <ClimateRiskFallback city={r.city} slug={slug} lang="en" />;
  return <ClimateRiskProfile city={r.city} slug={slug} brief={brief} lang="en" />;
}
