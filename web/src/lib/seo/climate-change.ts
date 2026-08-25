// Shared SEO plumbing for the four per-city climate-change sub-pages
// (/[lang]/climate/<city>/{future,temperature-change,heat-risk,rainfall-change}):
// metadata, canonical/hreflang, JSON-LD, and the language-neutral classifiers
// (warming magnitude, heat exposure) that return DICTIONARY KEYS so the visible
// label is localised by the caller. The pages exist as a bare-English canonical
// plus one /<lang>/ twin per translated language (localizedHreflang cluster).
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { citySlug, countryName, cityPath } from "@/lib/seo/place-format";
import { localizedHreflang, selfHreflang, BCP47 } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { trailLd, placeLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { BASELINE_PERIOD, FUTURE_PERIOD } from "@/lib/climate-change-projection";
import { getClimateDict, hasClimateLocale, fmt } from "@/lib/seo/climate-change-i18n";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { clampTitle } from "./title-clamp";
import { clampMeta } from "./meta-description";

export type SubSeg = "future" | "temperature-change" | "heat-risk" | "rainfall-change";

/** The four sub-pages, in navigation order. `future` is the overview/hub for the set. */
export const CLIMATE_SUBPAGES: Array<{ seg: SubSeg }> = [
  { seg: "future" },
  { seg: "temperature-change" },
  { seg: "heat-risk" },
  { seg: "rainfall-change" },
];

/** Warming magnitude → a dictionary key (label localised by the caller) + a colour tone. */
export function warmingCategory(deltaC: number): { key: "modest" | "moderate" | "strong" | "severe"; tone: "cold" | "neutral" | "hot" } {
  if (deltaC < 0.5) return { key: "modest", tone: "neutral" };
  if (deltaC < 1.5) return { key: "moderate", tone: "hot" };
  if (deltaC < 2.5) return { key: "strong", tone: "hot" };
  return { key: "severe", tone: "hot" };
}

/** Heat-exposure class → a dictionary key (label + note localised by the caller). */
export function heatClassKey(hotDaysFuture: number, tropicalNightsFuture: number): "low" | "moderate" | "high" | "veryHigh" {
  const score = hotDaysFuture + tropicalNightsFuture * 1.5;
  if (score < 10) return "low";
  if (score < 30) return "moderate";
  if (score < 70) return "high";
  return "veryHigh";
}

/** Site-relative EN path for a sub-page (the hreflang x-default + canonical base). */
export const subPathEn = (seg: SubSeg, slug: string): string => `/climate/${slug}/${seg}`;
/** Language-prefixed path (en → bare). */
export const subPath = (seg: SubSeg, slug: string, lang: string): string => (lang === "en" ? "" : `/${lang}`) + subPathEn(seg, slug);

/** Localised <title> — the visible H1 doubles as the SEO title (fully translated). */
function pageTitle(seg: SubSeg, city: City, lang: string): string {
  const d = getClimateDict(lang);
  const page = seg === "future" ? d.future : seg === "temperature-change" ? d.temperature : seg === "heat-risk" ? d.heatRisk : d.rainfall;
  // Raw store name inside otherwise localized copy — "Ashgabat未来的高温风险". This title feeds
  // the <title>, the OG card, the WebPage node AND the Dataset name, so it was the single point
  // where the untranslated name reached all four.
  return fmt(page.h1, { city: localizedCity(city.name, lang) });
}

/**
 * Next Metadata for a sub-page in a given language. Canonical is self (the page's own
 * /<lang>/ URL); the hreflang cluster (localizedHreflang) lists the bare-EN x-default +
 * every TRANSLATED language, so it is reciprocal and never advertises an untranslated
 * twin. Robots gate on city value + data availability, exactly like the parent climate page.
 * `lead` (the projection-filled summary) becomes the meta description when available.
 */
export function projectionMetadata(seg: SubSeg, city: City, hasData: boolean, lang: string, lead?: string): Metadata {
  const slug = citySlug(city);
  const title = clampTitle(pageTitle(seg, city, lang));
  // The lead is a full body paragraph, so it routinely overran the snippet — measured live at
  // 241 characters on /climate/<city>/heat-risk and 234 on …/future. clampMeta cuts at a word
  // boundary; Google cuts mid-word.
  const desc = clampMeta((hasData && lead) || `${title} — ${countryName(city.countryCode)}.`);
  const canonical = `${SITE_URL}${subPath(seg, slug, lang)}`;
  const enPath = subPathEn(seg, slug);
  const robots = cityDataRobotsLang(city, hasData, lang);
  const languages = robots ? undefined : cityHreflang(localizedHreflang(enPath, SITE_URL, hasClimateLocale), city);
  const ogLocale = BCP47[lang as keyof typeof BCP47]?.replace("-", "_");
  return {
    title,
    description: desc,
    robots,
    alternates: languages ? { canonical, languages } : { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description: desc, url: canonical, siteName: "Weathervio", type: "article", ...(ogLocale ? { locale: ogLocale } : {}), images: ogCityImage(city.name, countryName(city.countryCode), undefined, undefined, { kind: "climate", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description: desc, images: ogCityImage(city.name, countryName(city.countryCode), undefined, undefined, { kind: "climate", cc: city.countryCode }) },
  };
}

/** JSON-LD for a sub-page: breadcrumb → place → WebPage → Dataset → FAQ, localised + lang-pathed. */
export function projectionLd(seg: SubSeg, city: City, h1: string, description: string, faqs: Array<{ q: string; a: string }>, variables: string[], lang: string): string {
  const country = countryName(city.countryCode);
  const slug = citySlug(city);
  const path = subPath(seg, slug, lang);
  const p = lang === "en" ? "" : `/${lang}`;
  const d = getClimateDict(lang);
  const navFor = (s: SubSeg) => (s === "future" ? d.nav.overview : s === "temperature-change" ? d.nav.temperature : s === "heat-risk" ? d.nav.heatRisk : d.nav.rainfall);
  return jsonLdScript([
    trailLd([
      { name: d.nav.home, url: `${p}/` },
      { name: localizedCity(city.name, lang), url: `${p}${cityPath(city)}` },
      { name: d.nav.climate, url: `${p}/climate/${slug}` },
      { name: navFor(seg), url: path },
    ]),
    placeLd(city),
    webPageLd({ path, name: h1, description, dateModified: new Date().toISOString(), inLanguage: lang }),
    datasetLd({
      // h1 and description reach this function ALREADY localized (the caller builds them from
      // the climate dictionary) — the node was re-stating both in English right next to them.
      name: pageTitle(seg, city, lang),
      description,
      path,
      temporalCoverage: `${BASELINE_PERIOD.startYear}/${FUTURE_PERIOD.endYear}`,
      spatialPlace: `${localizedCity(city.name, lang)}, ${localizedCountry(city.countryCode, lang, country)}`,
      variables: dsVars(lang, variables),
      dateModified: new Date().toISOString(),
      inLanguage: lang,
    }),
    faqLd(faqs),
  ]);
}
