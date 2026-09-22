import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { SkiHubView } from "@/components/seo/SkiHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";
import { skiHubMetadata, skiHubLd, skiResortSeeds } from "@/lib/seo/ski-hub";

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

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return skiHubMetadata(lang);
}

export default async function LocalizedSkiHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const seed = hasHubLocale(lang) ? lang : "en";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: skiHubLd(seed) }} />
      <SkiHubView lang={seed} resorts={skiResortSeeds()} live={<CollectionHubLive vertical="ski" lang={lang} prefix={`/${lang}`} entries={hubEntries("ski", lang)} />} />
    </>
  );
}
