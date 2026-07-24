import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { resolveCityLoose } from "@/lib/db/seo";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { climateRiskCityMetadata } from "@/lib/seo/climate-risk-meta";
import { ClimateRiskProfile, ClimateRiskFallback } from "@/components/seo/ClimateRiskProfile";

// Localized per-city twin: /<lang>/climate-risk/<city>. Renders the profile in the route language;
// translated languages self-canonicalise (reciprocal hreflang), untranslated ones fold to English.
export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  const r = await resolveCityLoose([slug]);
  if (!r) return { title: "Climate risk — location not found" };
  return climateRiskCityMetadata(r.city, lang);
}

export default async function LocalizedClimateRiskCityPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = await resolveCityLoose([slug]);
  if (!r) notFound();
  const brief = await getClimateRiskCached(r.city.lat, r.city.lon);
  if (!hasRiskData(brief)) return <ClimateRiskFallback city={r.city} slug={slug} lang={lang} />;
  return <ClimateRiskProfile city={r.city} slug={slug} brief={brief} lang={lang} />;
}
