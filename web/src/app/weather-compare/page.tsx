import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { ALL_COMPARE_PAIRS } from "@/lib/seo/compare-showcase";
import { CompareHubView } from "@/components/seo/CompareHubView";

export const revalidate = 86400;

// EN metadata (x-default). The visible hub content is client-localized to the app
// language (see CompareHubView); the bare /compare page is the single indexable hub.
export function generateMetadata(): Metadata {
  const t = hubStrings("en");
  const title = t("cmp.metaTitle");
  const description = t("cmp.metaDesc");
  const canonical = `${SITE_URL}/weather-compare`;
  const images = ogCityImage(t("cmp.crumb"), "", "en", title);
  return {
    title,
    description,
    // Client-localized, EN-consolidated hub → x-default+en self-cluster (matches /countries,
    // /about); a bare /compare is the single indexable hub, so no /<lang>/compare alternates.
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default function CompareHubPage() {
  const t = hubStrings("en");
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: "/" }, { name: t("cmp.crumb"), url: "/weather-compare" }]),
    collectionPageLd({ path: "/weather-compare", name: t("cmp.h1"), description: t("cmp.intro"), inLanguage: "en" }),
    itemListLd(t("cmp.popularTitle"), ALL_COMPARE_PAIRS.map((p) => ({ name: `${p.a} vs ${p.b}`, url: `/weather-compare/${p.slug}` }))),
    faqLd([
      { q: t("cmp.faqQ1"), a: t("cmp.faqA1") },
      { q: t("cmp.faqQ2"), a: t("cmp.faqA2") },
      { q: t("cmp.faqQ3"), a: t("cmp.faqA3") },
    ]),
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CompareHubView />
    </>
  );
}
