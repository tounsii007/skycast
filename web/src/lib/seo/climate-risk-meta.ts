import "server-only";
import type { Metadata } from "next";
import type { City } from "@/lib/world-cities";
import { countryName, citySlug } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { SITE_URL } from "@/lib/site";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getClimateRiskCached } from "@/lib/seo/climate-risk-cached";
import { hasRiskData } from "@/lib/climate-projection";
import { crt, isCrTranslated, fillCr } from "@/lib/seo/climate-risk-i18n";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { clampTitle } from "./title-clamp";
import { clampMeta } from "./meta-description";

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
  const prefix = effLang === "en" || effLang === "en-US" ? "" : `/${effLang}`;
  const t = crt(effLang);
  const enCountry = countryName(city.countryCode);
  const country = localizedCountry(city.countryCode, effLang, enCountry);
  const slug = citySlug(city);
  const canonical = `${SITE_URL}${prefix}/climate-risk/${slug}`;
  const title = clampTitle(fillCr(t.metaTitle, { city: city.name, country }));
  // 246 characters live before this — Google shows ~160 and cuts the rest mid-word.
  const description = clampMeta(fillCr(t.metaDesc, { city: city.name, country }));

  const brief = await getClimateRiskCached(city.lat, city.lon);
  // Key the localized floor off the EFFECTIVE (rendered) language: a translated twin is a
  // distinct /<lang>/ page (localized 500k gate); an untranslated one renders English and
  // canonicalises back to the English URL, so it takes the English gate (no noindex+canonical
  // conflict — the canonical fold-back already keeps the partly-English twin out of the index).
  const robots = cityDataRobotsLang(city, hasRiskData(brief), effLang);
  const languages = cityHreflang(localizedHreflang(`/climate-risk/${slug}`, SITE_URL, isCrTranslated), city);
  const images = ogCityImage(city.name, enCountry, undefined, undefined, { kind: "climateRisk", cc: city.countryCode });

  return {
    title,
    description,
    robots,
    // Indexable (robots undefined) → self-canonical + reciprocal hreflang; gated → canonical only.
    alternates: robots ? { canonical } : { canonical, languages },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
