"use client";
import { AdUnit } from "./AdUnit";
import type { AdContext } from "@/lib/ads/shouldShowAds";

// Wide, responsive banner (leaderboard). Sits BETWEEN large content sections — e.g. after
// the hourly forecast, after the 15-day forecast, before the footer. Full-width and
// height-reserved (90 desktop / 100 tablet / 80 mobile) to avoid CLS. On mobile prefer
// AdMobileBanner: add `className="hidden md:block"` at the placement when desired.
export function AdBanner({ className, context }: { className?: string; context?: AdContext }) {
  return (
    <AdUnit
      slotKey="banner"
      format="auto"
      responsive
      reserve="min-h-[80px] md:min-h-[100px] lg:min-h-[90px]"
      className={className}
      context={context}
    />
  );
}
