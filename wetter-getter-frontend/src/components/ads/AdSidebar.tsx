"use client";
import { AdUnit } from "./AdUnit";
import type { AdContext } from "@/lib/ads/shouldShowAds";

// Tall sidebar unit (300×600). DESKTOP ONLY — hidden below lg by default so it never eats
// mobile/tablet space. For the right rail of the dashboard, map/grid pages, travel ranking,
// country lists, comparison pages. Height reserved at 600 to avoid CLS.
export function AdSidebar({ className, context }: { className?: string; context?: AdContext }) {
  return (
    <AdUnit
      slotKey="sidebar"
      format="vertical"
      responsive
      reserve="min-h-[600px]"
      boxClassName="max-w-[336px]"
      className={cnHiddenBelowLg(className)}
      context={context}
    />
  );
}

// Sidebar ads only make sense on desktop; fold the visibility into the component so call
// sites can't forget it (extra classes still compose).
function cnHiddenBelowLg(extra?: string): string {
  return ["hidden lg:block", extra].filter(Boolean).join(" ");
}
