"use client";
import { useEffect, useRef } from "react";
import { adConfig, canServeRealAd, isProdRuntime, type AdSlotKey } from "@/lib/ads/adConfig";
import { shouldShowAds, type AdContext } from "@/lib/ads/shouldShowAds";
import { cn } from "@/lib/utils";

// Shared base for every ad format. Not exported from the barrel — the named components
// (AdBanner, AdRectangle, …) wrap it so call sites stay declarative. Responsibilities:
//  • decide render mode: real ad / dev placeholder / nothing (policy + env + slot state)
//  • reserve height so ads never cause layout shift (CLS)
//  • wrap the unit in a calm, card-styled container with a German "Anzeige" label ABOVE
//    the ad area (never overlapping it — AdSense policy)
//  • push exactly once per <ins>, SSR-safe, no double push under React StrictMode

declare global {
  // eslint-disable-next-line no-var
  interface Window { adsbygoogle?: Record<string, unknown>[] }
}

export interface AdUnitProps {
  slotKey: AdSlotKey;
  /** AdSense data-ad-format (auto | horizontal | vertical | rectangle | fluid). */
  format?: string;
  /** AdSense data-ad-layout (e.g. "in-article" for fluid native units). */
  layout?: string;
  /** data-full-width-responsive. */
  responsive?: boolean;
  /** Tailwind min-height classes reserving space to prevent CLS. */
  reserve: string;
  /** Ad disclosure label (kept above the ad, never overlapping). */
  label?: string;
  /** Outer classes — the place to add responsive visibility (e.g. "hidden md:block"). */
  className?: string;
  /** Optional max-width so rectangles/sidebars don't stretch full-width in wide slots. */
  boxClassName?: string;
  context?: AdContext;
}

export function AdUnit({
  slotKey, format = "auto", layout, responsive = true, reserve,
  label = "Anzeige", className, boxClassName, context,
}: AdUnitProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const pushed = useRef(false);

  const allowed = shouldShowAds(context);   // policy gate (enabled + premium + page/position)
  const real = allowed && canServeRealAd(slotKey);
  const placeholder = allowed && !real && !isProdRuntime; // dev-only visual stand-in

  useEffect(() => {
    if (!real || pushed.current) return;
    const el = insRef.current;
    if (!el || el.getAttribute("data-adsbygoogle-status")) { pushed.current = true; return; }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch { /* adsbygoogle not ready / blocked → leave the reserved space empty */ }
  }, [real]);

  if (!real && !placeholder) return null; // disabled, premium, denied position, or prod-unconfigured

  return (
    <aside className={cn("my-4 w-full", className)} aria-label={label}>
      <div className={cn(
        "mx-auto rounded-2xl border border-white/10 bg-white/[0.02] px-2 pb-2 pt-1 dark:bg-white/[0.02]",
        boxClassName,
      )}>
        <div className="mb-1 text-center text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint/70">
          {label}
        </div>
        <div className={cn("relative w-full overflow-hidden", reserve)}>
          {real ? (
            <ins
              ref={insRef}
              className="adsbygoogle"
              style={{ display: "block", width: "100%" }}
              data-ad-client={adConfig.clientId}
              data-ad-slot={adConfig.slots[slotKey]}
              data-ad-format={format}
              {...(layout ? { "data-ad-layout": layout } : {})}
              data-full-width-responsive={responsive ? "true" : "false"}
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[11px] text-ink-faint/60">
              {label} · {slotKey} · Platzhalter
            </span>
          )}
        </div>
      </div>
    </aside>
  );
}
