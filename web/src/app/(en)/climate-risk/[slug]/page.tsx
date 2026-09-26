import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { climateRiskCityMetadata } from "@/lib/seo/climate-risk-meta";
import { placeSlug } from "@/lib/seo/view-path";
import { ClimateRiskProfile, ClimateRiskFallback } from "@/components/seo/ClimateRiskProfile";

export const revalidate = 86400;

/**
 * Ohne diesen Export ist das `revalidate` darueber Dekoration: eine Route hinter einem dynamischen
 * Segment ohne `generateStaticParams` rendert BEI JEDER ANFRAGE, landet nie im ISR-Cache und
 * bekommt weder ETag noch `x-nextjs-cache` — womit nginx auch keinen Validator hat, aus dem es
 * einen 304 machen koennte. Die Next-Doku dieser Version sagt es ausdruecklich: „You must return
 * an empty array from generateStaticParams ... in order to revalidate (ISR) paths at runtime."
 *
 * Das leere Array ist hier die RICHTIGE Antwort und nicht nur die bequeme: `docker build` reicht
 * kein WEATHERVIO_BACKEND_ORIGIN herein (eine Laufzeit-Variable, kein Build-Argument), also wuerde
 * ein Vorrendern zur Bauzeit eine LEERE Liste einbacken und sie das ganze Fenster ausliefern.
 * Gepruefte Ratsche fuer beide Baeume: app/static-params-pairing.test.ts.
 */
export function generateStaticParams(): { slug: string }[] {
  return [];
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // Deliberately resolveCityLooseAny, not the bare resolveCityLoose: the bare store lookup has NO
  // recovery chain, so it 404s on everything the other verticals recover — a country slug the store
  // spells differently, a curated travel destination, a reverse-geocoded admin name, and the retired
  // numeric dedup suffix. Measured 28.08.2026 after the v1.23.66 deploy:
  // /weather-history/denmark/avedore-5 and /uv-index/denmark/avedore-5 both answered 200 while
  // /climate/brondbyvester-2 and /climate/frederiksberg-4 stayed 404 — GSC lists exactly those two
  // shapes under "Nicht gefunden (404)". Same lesson as v1.20.37 (faq + outdoor-weather).
  const r = await resolveCityLooseAny([slug]);
  if (!r) return { title: "Climate risk — location not found" };
  return climateRiskCityMetadata(r.city, "en");
}

export default async function ClimateRiskCityPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolveCityLooseAny([slug]);
  if (!r) notFound();
  const brief = await getClimateRiskCached(r.city.lat, r.city.lon);
  // The RESOLVED place's canonical slug, not the requested one: `slug` answers on every alias the
  // 17.08. glyph migration left behind, and the profile spends this value on its /climate/<slug>
  // and /best-time-to-visit/<slug> links — so /climate-risk/munchen used to link two more alias
  // URLs onward. Falls back to the request segment only where the place has no publishable slug
  // (live-geocoded, no slug column), which is no worse than today.
  const canonicalSlug = placeSlug(r.city) ?? slug;
  if (!hasRiskData(brief)) return <ClimateRiskFallback city={r.city} slug={canonicalSlug} lang="en" />;
  return <ClimateRiskProfile city={r.city} slug={canonicalSlug} brief={brief} lang="en" />;
}
