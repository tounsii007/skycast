import "server-only";
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { countryName } from "@/lib/seo/place-format";
import { viewPath, withLangPrefix } from "@/lib/seo/view-path";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getClimateRiskOutcomeCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { gateHasData } from "@/lib/seo/data-probe";
import { crt, isCrTranslated, fillCr } from "@/lib/seo/climate-risk-i18n";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { clampTitle } from "./title-clamp";
import { clampMeta } from "./meta-description";

/**
 * Robots for a place whose canonical URL we cannot name — see the twin note in
 * lib/seo/climate-change.ts. viewPath() answers null only when the resolved place carries no
 * publishable slug; naming no URL beats naming someone else's, and `follow` keeps the page a
 * normal crawlable page for the visitor already on it.
 */
const NO_URL_ROBOTS: Metadata["robots"] = { index: false, follow: true };

/**
 * Localized <head> for a per-city /climate-risk page (English route + every /<lang> twin).
 * A translated language self-canonicalises and carries a reciprocal hreflang cluster; an
 * untranslated one folds back to the English URL (so Google never indexes a partly-English
 * twin). The robots gate (population floor + data availability) is applied per city exactly
 * as the English page, so a thin/unavailable combination stays out of the index.
 */
export async function climateRiskCityMetadata(city: City, lang: string): Promise<Metadata> {
  const translated = isCrTranslated(lang);
  const effLang = translated ? lang : "en";
  const t = crt(effLang);
  const enCountry = countryName(city.countryCode);
  const country = localizedCountry(city.countryCode, effLang, enCountry);
  // THE path, from the RESOLVED place through the one shared rule (lib/seo/view-path), which takes
  // the store's CANONICAL slug — the curated exonym the sitemap lists. This was
  // `/climate-risk/${slugify(city.name)}`, so München declared /climate-risk/munchen canonical
  // while sitemap-source advertises /climate-risk/munich, and the 35-entry hreflang cluster below
  // is built from the same path — the wrong URL went out 35 times as a CRAWL instruction and once
  // as the canonical. withLangPrefix keeps the old prefix rule, "en"/"en-US" included.
  const enPath = viewPath("climate-risk", city);
  const canonical = enPath ? `${SITE_URL}${withLangPrefix(enPath, effLang)}` : null;
  // The store's own name, not the reader's. `city.name` is the canonical/endonym form, so the
  // <title> said "Rischio climatico di München" while the <h1> right under it said "Monaco di
  // Baviera" — the two disagree in every language whose exonym differs from the endonym, and
  // agree in German only by coincidence. climate-change.ts has localized this all along; this
  // file was the one that did not. The country argument is what keeps Munich apart from a
  // same-named place elsewhere (see place-i18n's EXONYM_CC).
  const cityLabel = localizedCity(city.name, effLang, city.countryCode);
  const title = clampTitle(fillCr(t.metaTitle, { city: cityLabel, country }, effLang), undefined, cityLabel);
  // 246 characters live before this — Google shows ~160 and cuts the rest mid-word.
  const description = clampMeta(fillCr(t.metaDesc, { city: cityLabel, country }, effLang));

  const { brief, upstreamOk } = await getClimateRiskOutcomeCached(city.lat, city.lon);
  // Key the localized floor off the EFFECTIVE (rendered) language: a translated twin is a
  // distinct /<lang>/ page (localized 500k gate); an untranslated one renders English and
  // canonicalises back to the English URL, so it takes the English gate (no noindex+canonical
  // conflict — the canonical fold-back already keeps the partly-English twin out of the index).
  // gateHasData is the whole fix for the frozen noindex: the DATA half of the gate may only fire
  // when the upstream actually answered. The reasoning, and the fifteen million-cities it was
  // measured on, live in lib/seo/data-probe.
  const robots = enPath ? cityDataRobotsLang(city, gateHasData(hasRiskData(brief), { upstreamOk }), effLang) : NO_URL_ROBOTS;
  const images = ogCityImage(city.name, enCountry, undefined, undefined, { kind: "climateRisk", cc: city.countryCode });
  // Indexable (robots undefined) → self-canonical + reciprocal hreflang; gated → canonical only;
  // no publishable slug → neither. Built INSIDE the branch that emits it: the 35-entry cluster was
  // assembled and filtered on every request and then dropped again on every gated city, which is
  // every city under the 500k localized floor — the overwhelming majority of this route's traffic.
  const alternates = enPath && canonical
    ? robots
      ? { canonical }
      : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, isCrTranslated), city) }
    : undefined;

  return {
    title,
    description,
    robots,
    alternates,
    openGraph: { title, description, ...(canonical ? { url: canonical } : {}), siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
