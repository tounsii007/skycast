import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEO_LANGS, isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { SurfSpotsHubView, surfSpotsHubMetadata } from "@/components/seo/SurfSpotsHubView";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";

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
  return surfSpotsHubMetadata(lang as PageLang);
}

export default async function LocalizedSurfSpotsHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <>
      <SurfSpotsHubView lang={lang as PageLang} live={<CollectionHubLive vertical="surf" lang={lang} prefix={`/${lang}`} entries={hubEntries("surf", lang)} />} />
    </>
  );
}
