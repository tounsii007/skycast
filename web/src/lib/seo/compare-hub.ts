// <head> + JSON-LD for the /weather-compare HUB, shared by the bare route and its /<lang>/ twin.
// The cmp.* hub strings ship in all 33 languages, so the twin serves a native title with a
// self-canonical instead of the EN-consolidated one. Hub-only: the /weather-compare/<pair> detail
// pages stay EN-consolidated (their titles are dynamic and their canonical logic is untouched).
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { ALL_COMPARE_PAIRS, hubPairSlug } from "@/lib/seo/compare-showcase";

const PATH = "/weather-compare";

export function compareHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${PATH}`;
  const title = t("cmp.metaTitle");
  const description = t("cmp.metaDesc");
  const images = ogCityImage(t("cmp.crumb"), "", translated ? lang : "en", title, { kind: "compare" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function compareHubLd(lang: string): string {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  return jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("cmp.crumb"), url: `${prefix}${PATH}` }]),
    collectionPageLd({ path: `${prefix}${PATH}`, name: t("cmp.h1"), description: t("cmp.intro"), inLanguage: translated ? lang : "en" }),
    // The pair detail pages stay EN-consolidated, so their links are NOT prefixed here.
    itemListLd(t("cmp.popularTitle"), ALL_COMPARE_PAIRS.map((p) => ({ name: `${p.a} vs ${p.b}`, url: `${PATH}/${hubPairSlug(p)}` }))),
    faqLd([1, 2, 3].map((n) => ({ q: t(`cmp.faqQ${n}`), a: t(`cmp.faqA${n}`) }))),
  ]);
}
