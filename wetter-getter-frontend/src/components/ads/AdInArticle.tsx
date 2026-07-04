"use client";
import { AdUnit } from "./AdUnit";
import type { AdContext } from "@/lib/ads/shouldShowAds";

// Native in-article unit (fluid). For SEO/text pages — city/country weather, comparisons,
// best-travel-time, explainers, FAQ areas. Renders as a calm, native-style block that reads
// like part of the content rather than a hard ad box. Height reserved at 120 to avoid CLS.
export function AdInArticle({ className, context }: { className?: string; context?: AdContext }) {
  return (
    <AdUnit
      slotKey="inArticle"
      format="fluid"
      layout="in-article"
      responsive={false}
      reserve="min-h-[120px]"
      className={className}
      context={context}
    />
  );
}
