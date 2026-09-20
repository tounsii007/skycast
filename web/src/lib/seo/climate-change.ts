// Shared SEO plumbing for the four per-city climate-change sub-pages
// (/[lang]/climate/<city>/{future,temperature-change,heat-risk,rainfall-change}):
// metadata, canonical/hreflang, JSON-LD, and the language-neutral classifiers
// (warming magnitude, heat exposure) that return DICTIONARY KEYS so the visible
// label is localised by the caller. The pages exist as a bare-English canonical
// plus one /<lang>/ twin per translated language (localizedHreflang cluster).
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { SITE_URL } from "@/lib/site";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { viewPath, withLangPrefix } from "@/lib/seo/view-path";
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
import { placeLabels } from "@/lib/seo/ld-place-labels";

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

/**
 * Robots for a place whose canonical URL we cannot name.
 *
 * The path builder answers null when the resolved place carries no publishable slug — the shape
 * that put `https://weathervio.com/climate/`, the HUB, into /climate/369490429's canonical tag on
 * 29.08.2026, because slugify("桂城街道") is the empty string. Every candidate canonical in that
 * situation names SOMEONE ELSE's page, so the page names none and drops out of the index instead;
 * `follow` keeps it a normal, crawlable page for the visitor who is already on it. Not a 404: the
 * place is real, its data is real, and the resolver found it — only its URL is unstateable.
 *
 * Unreachable on stored data (all 7,391,669 place rows carry a slug matching ^[a-z0-9][a-z0-9-]*$,
 * counted 29.08.2026) — this is the guard for a LIVE-GEOCODED place, which carries whatever the
 * geocoder returned and no slug column at all.
 */
const NO_URL_ROBOTS: Metadata["robots"] = { index: false, follow: true };

/** Localised <title> — the visible H1 doubles as the SEO title (fully translated). */
function pageTitle(seg: SubSeg, city: City, lang: string): string {
  const d = getClimateDict(lang);
  const page = seg === "future" ? d.future : seg === "temperature-change" ? d.temperature : seg === "heat-risk" ? d.heatRisk : d.rainfall;
  // Raw store name inside otherwise localized copy — "Ashgabat未来的高温风险". This title feeds
  // the <title>, the OG card, the WebPage node AND the Dataset name, so it was the single point
  // where the untranslated name reached all four.
  return fmt(page.h1, { city: localizedCity(city.name, lang, city.countryCode) }, lang);
}

/**
 * Next Metadata for a sub-page in a given language. Canonical is self (the page's own
 * /<lang>/ URL); the hreflang cluster (localizedHreflang) lists the bare-EN x-default +
 * every TRANSLATED language, so it is reciprocal and never advertises an untranslated
 * twin. Robots gate on city value + data availability, exactly like the parent climate page.
 * `lead` (the projection-filled summary) becomes the meta description when available.
 */
export function projectionMetadata(
  seg: SubSeg,
  city: City,
  hasData: boolean,
  lang: string,
  lead?: string,
  /**
   * What the ROBOTS gate should treat as "has data". Separate from `hasData` because the two ask
   * different questions: the copy needs real numbers to write a lead, while the gate must not call
   * a page thin when the fetch merely failed — see lib/seo/data-probe. Defaults to `hasData`, so
   * a caller that has no probe keeps the old behaviour exactly.
   */
  indexHasData: boolean = hasData,
): Metadata {
  const enCountry = countryName(city.countryCode);
  const title = clampTitle(pageTitle(seg, city, lang));
  // The lead is a full body paragraph, so it routinely overran the snippet — measured live at
  // 241 characters on /climate/<city>/heat-risk and 234 on …/future. clampMeta cuts at a word
  // boundary; Google cuts mid-word.
  const desc = clampMeta((hasData && lead) || `${title} — ${enCountry}.`);
  // THE path, from the RESOLVED place through the one shared rule (lib/seo/view-path), which takes
  // the store's CANONICAL slug — the curated exonym the sitemap lists (München → "munich").
  // This was `/climate/${slugify(city.name)}/${seg}`, so all four sub-pages of every exonym city
  // canonicalised onto "munchen"/"nurnberg" URLs that appear in no sitemap — and since the hreflang
  // cluster is built from the SAME path, each page repeated that wrong URL 35 times as a crawl
  // instruction rather than once as a canonical.
  const enPath = viewPath("climate", city, seg);
  const canonical = enPath ? `${SITE_URL}${withLangPrefix(enPath, lang)}` : null;
  const robots = enPath ? cityDataRobotsLang(city, indexHasData, lang) : NO_URL_ROBOTS;
  const languages = robots || !enPath ? undefined : cityHreflang(localizedHreflang(enPath, SITE_URL, hasClimateLocale), city);
  const ogLocale = BCP47[lang as keyof typeof BCP47]?.replace("-", "_");
  // One card per request: the identical call sat in both openGraph and twitter.
  const images = ogCityImage(city.name, enCountry, undefined, undefined, { kind: "climate", cc: city.countryCode });
  return {
    title,
    description: desc,
    robots,
    // No canonical at all rather than one that names the hub — see NO_URL_ROBOTS.
    alternates: canonical ? (languages ? { canonical, languages } : { canonical, languages: selfHreflang(canonical, SITE_URL) }) : undefined,
    openGraph: { title, description: desc, ...(canonical ? { url: canonical } : {}), siteName: "Weathervio", type: "article", ...(ogLocale ? { locale: ogLocale } : {}), images },
    twitter: { card: "summary_large_image", title, description: desc, images },
  };
}

/** JSON-LD for a sub-page: breadcrumb → place → WebPage → Dataset → FAQ, localised + lang-pathed. */
export function projectionLd(seg: SubSeg, city: City, h1: string, description: string, faqs: Array<{ q: string; a: string }>, variables: string[], lang: string): string {
  const country = countryName(city.countryCode);
  const d = getClimateDict(lang);
  // The SAME rule as the canonical, so the trail's leaf and the page's canonical are one URL. They
  // were not: crumb 2 is cityPath(), which already preferred the store slug (/weather/germany/
  // munich), while crumb 3 and the leaf came from slugify(name) (/climate/munchen) — two identities
  // for one place inside one BreadcrumbList, the same shape measured on /de/uv-index/turkey/elmal.
  // Both are null together (`seg` is a constant, always-safe segment), so one guard covers them:
  // with no publishable slug a breadcrumb / WebPage / Dataset node would have to name the /climate
  // HUB, which is worse than shipping no node. Place + FAQ carry no path, so they still go out.
  const enClimate = viewPath("climate", city);
  const enPath = viewPath("climate", city, seg);
  if (!enClimate || !enPath) return jsonLdScript([placeLd(city, "", placeLabels(city, lang)), faqLd(faqs)]);
  const path = withLangPrefix(enPath, lang);
  const p = lang === "en" ? "" : `/${lang}`;
  // One stamp for the whole document — webPageLd and datasetLd each minted their own, so the two
  // nodes of a single page could disagree by a millisecond.
  const dateModified = new Date().toISOString();
  const navFor = (s: SubSeg) => (s === "future" ? d.nav.overview : s === "temperature-change" ? d.nav.temperature : s === "heat-risk" ? d.nav.heatRisk : d.nav.rainfall);
  return jsonLdScript([
    trailLd([
      { name: d.nav.home, url: `${p}/` },
      { name: localizedCity(city.name, lang, city.countryCode), url: `${p}${cityPath(city)}` },
      { name: d.nav.climate, url: withLangPrefix(enClimate, lang) },
      { name: navFor(seg), url: path },
    ]),
    placeLd(city, "", placeLabels(city, lang)),
    webPageLd({ path, name: h1, description, dateModified, inLanguage: lang }),
    datasetLd({
      // h1 and description reach this function ALREADY localized (the caller builds them from
      // the climate dictionary) — the node was re-stating both in English right next to them.
      name: pageTitle(seg, city, lang),
      description,
      path,
      temporalCoverage: `${BASELINE_PERIOD.startYear}/${FUTURE_PERIOD.endYear}`,
      spatialPlace: `${localizedCity(city.name, lang, city.countryCode)}, ${localizedCountry(city.countryCode, lang, country)}`,
      variables: dsVars(lang, variables),
      dateModified,
      inLanguage: lang,
    }),
    faqLd(faqs),
  ]);
}
