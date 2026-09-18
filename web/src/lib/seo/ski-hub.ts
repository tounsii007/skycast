// Server-side data + <head> + JSON-LD for the /ski index hub. Kept OUT of the client
// bundle: it resolves the curated resort list (via travel-data, ~187 KB) and the JSON-LD
// (via jsonld.ts, which pulls the big locations dataset) here on the server, then hands the
// client view only a lightweight ResortSeed[] to localize. Shared by the bare + /<lang>/ routes.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { skiSlugs, resolveSki, curatedSlug, type Destination } from "@/lib/seo/curated";
import { localizedCity } from "@/lib/place-i18n";
import { localizedSkiName } from "@/lib/seo/ski-names-l10n";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, collectionPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import type { ResortSeed } from "@/components/seo/SkiHubView";

/** The curated ski resorts as English-name seeds — the client view localizes name+country. */
export function skiResortSeeds(): ResortSeed[] {
  return skiSlugs()
    .map((s) => resolveSki(s))
    .filter((r): r is Destination => r != null)
    .map((r) => ({ cc: r.countryCode, name: r.name, country: r.country, slug: curatedSlug(r.name), lat: r.lat, lon: r.lon }));
}

/** Localized <head> for the /ski index hub (shared by the bare + /<lang>/ routes). */
export function skiHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const enPath = "/ski-weather";
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const title = t("ski.metaTitle");
  const description = t("ski.metaDesc");
  const images = ogCityImage(t("ski.crumb"), "", translated ? lang : "en", title, { kind: "ski" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Server-rendered JSON-LD (Breadcrumb + ItemList + WebPage) in the route language. */
export function skiHubLd(lang: string): string {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  // The same name the visible list (SkiHubView) and the resort page's own H1 carry: the ski table
  // first. localizedCity alone left 535 of the 546 ItemList names Latin in the Arabic JSON-LD.
  const allItems = skiResortSeeds().map((r) => ({ name: localizedSkiName(r.slug, localizedCity(r.name, lang, r.cc), lang as PageLang), url: `${prefix}/ski-weather/${r.slug}` }));
  return jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("ski.crumb"), url: `${prefix}/ski-weather` }]),
    itemListLd(t("ski.h1"), allItems),
    collectionPageLd({ path: `${prefix}/ski-weather`, name: t("ski.h1"), description: t("ski.intro"), inLanguage: translated ? BCP47[lang as PageLang] : "en" }),
    faqLd([1, 2, 3].map((n) => ({ q: t(`ski.faqQ${n}`), a: t(`ski.faqA${n}`) }))),
  ]);
}
