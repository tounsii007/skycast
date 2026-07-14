import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { MAP_LAYERS } from "@/lib/seo/maps-i18n";
import { MapLayerView, mapLayerMetadata, isMapLayer } from "@/components/seo/MapLayerView";

export const revalidate = 86400;

export async function generateStaticParams(): Promise<{ layer: string }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return MAP_LAYERS.map((layer) => ({ layer }));
}

interface Props {
  params: Promise<{ layer: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { layer } = await params;
  return mapLayerMetadata(layer, "en");
}

export default async function MapLayerPage({ params }: Props) {
  const { layer } = await params;
  if (!isMapLayer(layer)) notFound();
  return <MapLayerView layer={layer} lang="en" />;
}
