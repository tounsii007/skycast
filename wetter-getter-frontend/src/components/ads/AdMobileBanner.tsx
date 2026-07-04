"use client";
import { AdUnit } from "./AdUnit";
import type { AdContext } from "@/lib/ads/shouldShowAds";

// Mobile inline banner. MOBILE ONLY (hidden from md up) and deliberately NOT sticky — it is
// placed INLINE between content sections so it never covers the bottom navigation. Use after
// the hero, after the hourly forecast, before the FAQ / footer. Height reserved to avoid CLS.
export function AdMobileBanner({ className, context }: { className?: string; context?: AdContext }) {
  return (
    <AdUnit
      slotKey="mobile"
      format="auto"
      responsive
      reserve="min-h-[80px] sm:min-h-[100px]"
      className={["block md:hidden", className].filter(Boolean).join(" ")}
      context={context}
    />
  );
}
