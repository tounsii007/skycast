// Server-side data + <head> + JSON-LD for the /best-time-to-visit index hub. Keeps the
// server-only worldDestinations (pulls the locations dataset) + the JSON-LD out of the client
// bundle: hands the client view English-name seeds to localize. Mirrors ski-hub / beach-hub.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { worldDestinations, type Dest } from "@/lib/seo/travel-destinations";
import { localizedCity } from "@/lib/place-i18n";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { localizedHreflang, OG_LOCALE, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { trailLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";

/** The popular travel destinations as ENGLISH-name seeds — client localizes each name. */
export async function bestTimeSeeds(): Promise<Dest[]> {
  return (await worldDestinations("en")).slice(0, 96);
}

/** Localized <head> for the /best-time-to-visit index hub. */
export function bestTimeHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const enPath = "/best-time-to-visit";
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const title = t("bt.metaTitle");
  const description = t("bt.metaDesc");
  const images = ogCityImage(t("bt.crumb"), "", translated ? lang : "en", title, { kind: "besttime" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Server-rendered JSON-LD (Breadcrumb + ItemList + WebPage) in the route language. */
export async function bestTimeHubLd(lang: string): Promise<string> {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  const allItems = (await bestTimeSeeds()).map((d) => ({ name: localizedCity(d.name, lang, d.cc), url: `${prefix}/best-time-to-visit/${d.slug}` }));
  return jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("bt.crumb"), url: `${prefix}/best-time-to-visit` }]),
    itemListLd(t("bt.h1"), allItems),
    webPageLd({ path: `${prefix}/best-time-to-visit`, name: t("bt.h1"), description: t("bt.metaDesc"), inLanguage: translated ? BCP47[lang as PageLang] : "en" }),
    // Must stay in step with the FAQ the view RENDERS — FAQ structured data that describes
    // questions the page does not show is a rich-result violation, not a bonus.
    faqLd([1, 2, 3, 4, 5].map((n) => ({ q: t(`bt.faqQ${n}`), a: t(`bt.faqA${n}`) }))),
  ]);
}
