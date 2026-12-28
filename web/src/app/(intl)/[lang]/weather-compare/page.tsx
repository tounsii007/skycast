import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { compareHubMetadata, compareHubLd } from "@/lib/seo/compare-hub";
import { CompareHubView } from "@/components/seo/CompareHubView";
import { CompareHubFeatured } from "@/components/seo/CompareHubFeatured";
import { ViewHubLive } from "@/components/seo/ViewHubLive";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// REAL PARAMS, unlike the homepage. Der Hub selbst rendert aus GEBUENDELTEN Daten; die beiden
// Bausteine, die den Ortsspeicher lesen — `ViewHubLive` und (seit 04.10.2026) der vorgefuehrte
// Live-Vergleich — fallen beim Bauen, wo WEATHERVIO_BACKEND_ORIGIN nicht gesetzt ist, still auf
// ihre Reserve bzw. auf NICHTS zurueck und fuellen sich beim ersten Revalidieren (1.800 s).
// Darauf verlassen darf sich die Seite also nicht, und sie tut es auch nicht: keiner der beiden
// traegt eine Ueberschrift oder einen Rahmen, der ohne sie leer stehen bliebe.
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
      <CompareHubView lang={seed} featured={<CompareHubFeatured lang={seed} />} />
      <ViewHubLive view="compare" lang={seed} />
    </>
  );
}
