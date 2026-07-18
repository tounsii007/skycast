import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { isSeoLang, SEO_LANGS } from "@/lib/seo/i18n-seo";
import { MAP_LAYERS, hasMapsLocale } from "@/lib/seo/maps-i18n";
import { MapLayerView, mapLayerMetadata, isMapLayer } from "@/components/seo/MapLayerView";

export const revalidate = 86400;

export async function generateStaticParams(): Promise<{ lang: string; layer: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  const out: { lang: string; layer: string }[] = [];
  for (const lang of SEO_LANGS) for (const layer of MAP_LAYERS) out.push({ lang, layer });
  return out;
}

interface Props {
  params: Promise<{ lang: string; layer: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, layer } = await params;
  if (!isSeoLang(lang)) return {};
  return mapLayerMetadata(layer, lang);
}

export default async function LocalizedMapLayerPage({ params }: Props) {
  const { lang, layer } = await params;
  if (!isSeoLang(lang) || !isMapLayer(layer)) notFound();
  // Untranslated language → render the EN copy (canonical already points to EN),
  // so a foreign prefix never shows a half-translated page.
  const l = hasMapsLocale(lang) ? lang : "en";
  return <MapLayerView layer={layer} lang={l} />;
}
