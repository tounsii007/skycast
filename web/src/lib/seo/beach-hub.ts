// Server-side data + <head> + JSON-LD for the /beach index hub. Kept OUT of the client
// bundle: resolves the curated beach list (via travel-data) and the JSON-LD (via jsonld.ts,
// which pulls the big locations dataset) here on the server, then hands the client view only a
// lightweight PlaceSeed[] to localize. Mirrors ski-hub.ts. Shared by the bare + /<lang>/ routes.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { beachSlugs, resolveBeach, curatedSlug, type Destination } from "@/lib/seo/curated";
import { localizedCity } from "@/lib/place-i18n";
import { localizedBeachName } from "@/lib/seo/beach-names-l10n";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, collectionPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import type { PlaceSeed } from "@/components/seo/BeachHubView";

/** The curated beaches/islands as English-name seeds — the client view localizes name+country.
 *  Order is preserved (curated most-popular-first per country) so the client keeps it. */
export function beachSeeds(): PlaceSeed[] {
  return beachSlugs()
    .map((s) => resolveBeach(s))
    .filter((b): b is Destination => b != null)
    .map((b) => ({ cc: b.countryCode, name: b.name, country: b.country, slug: curatedSlug(b.name), lat: b.lat, lon: b.lon }));
}

/** Localized <head> for the /beach index hub (shared by the bare + /<lang>/ routes). */
export function beachHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const enPath = "/beach-weather";
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const title = t("beach.metaTitle");
  const description = t("beach.metaDesc");
  const images = ogCityImage(t("beach.crumb"), "", translated ? lang : "en", title, { kind: "beach" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Server-rendered JSON-LD (Breadcrumb + ItemList + WebPage) in the route language. */
export function beachHubLd(lang: string): string {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  // The same name the visible list (BeachHubView) and the beach page's own H1 carry: the beach table
  // first. localizedCity alone left 2,302 of the 2,405 ItemList names Latin in the Arabic JSON-LD.
  const allItems = beachSeeds().map((b) => ({ name: localizedBeachName(b.slug, localizedCity(b.name, lang, b.cc), lang as PageLang), url: `${prefix}/beach-weather/${b.slug}` }));
  return jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("beach.crumb"), url: `${prefix}/beach-weather` }]),
    itemListLd(t("beach.h1"), allItems),
    collectionPageLd({ path: `${prefix}/beach-weather`, name: t("beach.h1"), description: t("beach.intro"), inLanguage: translated ? BCP47[lang as PageLang] : "en" }),
    faqLd([1, 2, 3].map((n) => ({ q: t(`beach.faqQ${n}`), a: t(`beach.faqA${n}`) }))),
  ]);
}
