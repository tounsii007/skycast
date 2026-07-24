// Shared SEO plumbing for the four per-city climate-CHANGE sub-pages
// (/climate/<city>/future | temperature-change | heat-risk | rainfall-change):
// metadata, canonical/hreflang, JSON-LD, the warming classifier and the wording
// reused by every page's title/description/lead. Kept English-only, exactly like
// the parent /climate/<city> page (SEO_NATIVE consolidation).
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { citySlug, countryName } from "@/lib/seo/place-format";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityDataRobots } from "@/lib/seo/robots";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { cityPath } from "@/lib/seo/place-format";
import type { ClimateProjection } from "@/lib/climate-projection";
import { FUTURE_PERIOD, BASELINE_PERIOD } from "@/lib/climate-projection";

export type SubSeg = "future" | "temperature-change" | "heat-risk" | "rainfall-change";

export interface SubPageDef {
  seg: SubSeg;
  nav: string; // short tab label
  title: (city: string) => string;
  desc: (city: string, country: string) => string;
}

/** The four sub-pages, in navigation order. `future` is the overview/hub for the set. */
export const CLIMATE_SUBPAGES: SubPageDef[] = [
  {
    seg: "future",
    nav: "Overview",
    title: (c) => `${c} Climate Change — 2050 Projections`,
    desc: (c, country) => `How the climate of ${c}, ${country} is projected to change by 2050: warming, hot days, tropical nights and rainfall shifts, from a 7-model CMIP6 ensemble against the 1991–2020 baseline.`,
  },
  {
    seg: "temperature-change",
    nav: "Temperature",
    title: (c) => `${c} Temperature Change to 2050 — How Much Warmer`,
    desc: (c, country) => `How much warmer ${c}, ${country} is projected to get by mid-century: the annual warming, the season it lands in, and the model range, from a 7-model climate ensemble.`,
  },
  {
    seg: "heat-risk",
    nav: "Heat risk",
    title: (c) => `${c} Future Heat Risk — Hot Days & Tropical Nights by 2050`,
    desc: (c, country) => `The projected rise in extreme heat for ${c}, ${country}: hot days above 30 °C, tropical nights and cooling demand by 2031–2050 versus 1991–2020, from a 7-model ensemble.`,
  },
  {
    seg: "rainfall-change",
    nav: "Rainfall",
    title: (c) => `${c} Rainfall Change to 2050 — Wetter or Drier?`,
    desc: (c, country) => `Whether ${c}, ${country} is projected to get wetter or drier by 2050: annual and seasonal rainfall, heavy-downpour days and the wettest-day trend, from a 7-model climate ensemble.`,
  },
];

export const subPageDef = (seg: SubSeg): SubPageDef => CLIMATE_SUBPAGES.find((s) => s.seg === seg)!;

/** A warming category for the headline delta — plain-language + a tone for colour. */
export function warmingCategory(deltaC: number): { label: string; tone: "cold" | "neutral" | "hot" } {
  if (deltaC < 0.5) return { label: "modest", tone: "neutral" };
  if (deltaC < 1.5) return { label: "moderate", tone: "hot" };
  if (deltaC < 2.5) return { label: "strong", tone: "hot" };
  return { label: "severe", tone: "hot" };
}

/** One-sentence factual summary used in descriptions + the page lead. */
export function projectionSummary(city: string, country: string, p: ClimateProjection): string {
  const w = warmingCategory(p.meanTemp.delta);
  const hot = p.hotDays.delta;
  const precip = p.annualPrecip.pctChange;
  const precipPhrase = precip == null || precip === 0 ? "little change in annual rainfall" : `${Math.abs(precip)}% ${precip > 0 ? "more" : "less"} annual rainfall`;
  return (
    `By ${FUTURE_PERIOD.label}, ${city}, ${country} is projected to warm by about ${p.meanTemp.delta > 0 ? "+" : ""}${p.meanTemp.delta.toFixed(1)} °C versus the ${BASELINE_PERIOD.label} baseline — ${w.label} warming — ` +
    `with ${hot > 0 ? "+" : ""}${Math.round(hot)} more hot days a year and ${precipPhrase}. Based on a ${p.models.length}-model climate ensemble.`
  );
}

/** Build the Next Metadata for a sub-page. Mirrors the parent climate page: canonical
 *  folds exonym/alias slugs; robots gate on data + city value; self-hreflang when indexable. */
export function projectionMetadata(seg: SubSeg, city: City, proj: ClimateProjection | null, hasData: boolean): Metadata {
  const def = subPageDef(seg);
  const country = countryName(city.countryCode);
  const title = def.title(city.name);
  const description = proj && hasData ? projectionSummary(city.name, country, proj) : def.desc(city.name, country);
  const canonical = `${SITE_URL}/climate/${citySlug(city)}/${seg}`;
  const robots = cityDataRobots(city, hasData);
  return {
    title,
    description,
    robots,
    alternates: robots ? { canonical } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "article", images: ogCityImage(city.name, country) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country) },
  };
}

/** The JSON-LD block for a sub-page: breadcrumb → place → WebPage → Dataset → FAQ. */
export function projectionLd(seg: SubSeg, city: City, description: string, faqs: Array<{ q: string; a: string }>, variables: string[]): string {
  const country = countryName(city.countryCode);
  const slug = citySlug(city);
  const path = `/climate/${slug}/${seg}`;
  const def = subPageDef(seg);
  return jsonLdScript([
    trailLd([
      { name: "Home", url: "/" },
      { name: city.name, url: cityPath(city) },
      { name: "Climate", url: `/climate/${slug}` },
      { name: def.nav, url: path },
    ]),
    placeLd(city),
    webPageLd({ path, name: def.title(city.name), description, dateModified: new Date().toISOString(), inLanguage: "en" }),
    datasetLd({
      name: `${city.name} climate-change projections (${BASELINE_PERIOD.label} → ${FUTURE_PERIOD.label})`,
      description: `Downscaled CMIP6 climate-model projections for ${city.name}, ${country}: ${variables.join(", ")}. Ensemble of high-resolution models, statistically downscaled to ~10 km, via Open-Meteo.`,
      path,
      temporalCoverage: `${BASELINE_PERIOD.startYear}/${FUTURE_PERIOD.endYear}`,
      spatialPlace: `${city.name}, ${country}`,
      variables,
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);
}
