import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { compareHubMetadata, compareHubLd } from "@/lib/seo/compare-hub";
import { CompareHubView } from "@/components/seo/CompareHubView";
import { ViewHubLive } from "@/components/seo/ViewHubLive";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// REAL PARAMS, unlike the homepage: this hub renders from BUNDLED data only — no place-store
// read — so the build-time render (where WEATHERVIO_BACKEND_ORIGIN is unset) IS the runtime one.
// Same call as /<lang>/outdoor-weather and /<lang>/weather-news.
export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

// Localized twin of the /weather-compare HUB (bare route only — hub-only native). The cmp.* hub
// strings ship in all 33 languages. The /weather-compare/<pair> detail pages stay EN-consolidated.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return compareHubMetadata(lang);
}

export default async function LocalizedCompareHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const seed = hasHubLocale(lang) ? lang : "en";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: compareHubLd(seed) }} />
      <CompareHubView lang={seed} />
      <ViewHubLive view="compare" lang={seed} />
    </>
  );
}
