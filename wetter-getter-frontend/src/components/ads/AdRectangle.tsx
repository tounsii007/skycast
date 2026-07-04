"use client";
import { AdUnit } from "./AdUnit";
import type { AdContext } from "@/lib/ads/shouldShowAds";

// Medium rectangle (300×250-ish, responsive). For free grid cells — e.g. a spare column on
// the desktop dashboard, or between card rows. Capped width so it never stretches oddly in
// a wide slot; height reserved at 250 to avoid CLS. Hide on small screens at the placement
// (`className="hidden lg:block"`) where there isn't room.
export function AdRectangle({ className, context }: { className?: string; context?: AdContext }) {
  return (
    <AdUnit
      slotKey="rectangle"
      format="rectangle"
      responsive
      reserve="min-h-[250px]"
      boxClassName="max-w-[336px]"
      className={className}
      context={context}
    />
  );
}
