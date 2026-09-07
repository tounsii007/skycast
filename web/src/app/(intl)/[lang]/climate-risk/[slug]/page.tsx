import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { climateRiskCityMetadata } from "@/lib/seo/climate-risk-meta";
import { placeSlug } from "@/lib/seo/view-path";
import { ClimateRiskProfile, ClimateRiskFallback } from "@/components/seo/ClimateRiskProfile";

// Localized per-city twin: /<lang>/climate-risk/<city>. Renders the profile in the route language;
// translated languages self-canonicalise (reciprocal hreflang), untranslated ones fold to English.
export const revalidate = 86400;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `resolve-city-server` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  // Deliberately resolveCityLooseAny, not the bare resolveCityLoose: the bare store lookup has NO
  // recovery chain, so it 404s on everything the other verticals recover — a country slug the store
  // spells differently, a curated travel destination, a reverse-geocoded admin name, and the retired
  // numeric dedup suffix. Measured 28.08.2026 after the v1.23.66 deploy:
  // /weather-history/denmark/avedore-5 and /uv-index/denmark/avedore-5 both answered 200 while
  // /climate/brondbyvester-2 and /climate/frederiksberg-4 stayed 404 — GSC lists exactly those two
  // shapes under "Nicht gefunden (404)". Same lesson as v1.20.37 (faq + outdoor-weather).
  const r = await resolveCityLooseAny([slug]);
  if (!r) return { title: "Climate risk — location not found" };
  return climateRiskCityMetadata(r.city, lang);
}

export default async function LocalizedClimateRiskCityPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const r = await resolveCityLooseAny([slug]);
  if (!r) notFound();
  const brief = await getClimateRiskCached(r.city.lat, r.city.lon);
  // The RESOLVED place's canonical slug, not the requested one — see the English twin: the profile
  // spends this on its onward /climate/<slug> and /best-time-to-visit/<slug> links, so an alias
  // request used to seed two more alias URLs. Request segment only where there is no store slug.
  const canonicalSlug = placeSlug(r.city) ?? slug;
  if (!hasRiskData(brief)) return <ClimateRiskFallback city={r.city} slug={canonicalSlug} lang={lang} />;
  return <ClimateRiskProfile city={r.city} slug={canonicalSlug} brief={brief} lang={lang} />;
}
