"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import {
  ADS_ENABLED,
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOTS,
  AD_FORMAT,
  adLabel,
  type AdFormat,
} from "@/lib/ads/adConfig";
import { shouldShowAds } from "@/lib/ads/shouldShowAds";
import { usePremium } from "@/lib/ads/usePremium";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

const IS_DEV = process.env.NODE_ENV !== "production";

/** Props shared by every public ad component. */
export interface AdUnitProps {
  /** Extra classes on the outer wrapper — appended AFTER the format default,
   *  so callers can tune spacing or override the responsive visibility. */
  className?: string;
  /** Replace the format's default responsive visibility (rare). */
  visibilityClassName?: string;
}

interface Props extends AdUnitProps {
  format: AdFormat;
}

/**
 * The shared ad workhorse behind AdBanner / AdRectangle / AdSidebar /
 * AdMobileBanner / AdInArticle. Handles: env + premium + slot gating, a single
 * (StrictMode-safe) `adsbygoogle.push`, an anti-CLS reserved-height frame, the
 * localized "Advertisement" label, and a labelled dev placeholder when ads are
 * not configured. Renders the SAME tree on server and client → no hydration
 * mismatch (the push happens only in a client effect).
 */
export function AdUnit({ format, className, visibilityClassName }: Props) {
  const meta = AD_FORMAT[format];
  const slot = ADSENSE_SLOTS[meta.slotKey];
  const isPremium = usePremium();
  const { code: localeCode } = useLocale();
  const pushed = useRef(false);

  const live = shouldShowAds({ format, isPremium }) && Boolean(slot);

  useEffect(() => {
    if (!live || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense not loaded / blocked by an ad-blocker — never break the page.
    }
  }, [live]);

  // Premium → no ads, ever.
  if (isPremium) return null;

  // Not live → dev placeholder (so the layout is visible while building),
  // nothing at all in production.
  if (!live) {
    if (!IS_DEV) return null;
    return (
      <AdFrame format={format} label={adLabel(localeCode)} className={className} visibilityClassName={visibilityClassName} placeholder>
        <div className="grid h-full w-full place-items-center px-3 text-center">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-dim">
            {format} · {ADS_ENABLED ? (slot ? "kein Client-ID" : "Slot fehlt") : "ADS_ENABLED=false"}
          </span>
        </div>
      </AdFrame>
    );
  }

  // Live ad.
  return (
    <AdFrame format={format} label={adLabel(localeCode)} className={className} visibilityClassName={visibilityClassName}>
      <ins
        className="adsbygoogle"
        style={meta.fixed ? { display: "inline-block", width: meta.fixed.width, height: meta.fixed.height } : { display: "block" }}
        data-ad-client={ADSENSE_CLIENT_ID}
        data-ad-slot={slot}
        {...(meta.layout ? { "data-ad-layout": meta.layout } : {})}
        {...(meta.fixed ? {} : { "data-ad-format": meta.adFormat, "data-full-width-responsive": String(meta.fullWidthResponsive) })}
        {...(IS_DEV ? { "data-adtest": "on" } : {})}
      />
    </AdFrame>
  );
}

/**
 * The styled, premium-looking ad container: soft rounded panel (matching app
 * cards), discreet background, a small uppercase label, generous vertical
 * spacing, and a RESERVED min-height so the ad never causes layout shift.
 */
function AdFrame({
  format,
  label,
  className,
  visibilityClassName,
  placeholder,
  children,
}: {
  format: AdFormat;
  label: string;
  className?: string;
  visibilityClassName?: string;
  placeholder?: boolean;
  children: React.ReactNode;
}) {
  const meta = AD_FORMAT[format];
  return (
    <aside
      role="complementary"
      aria-label={label}
      className={cn("ad-slot my-6", visibilityClassName ?? meta.visibilityClass, meta.maxWidthClass, className)}
    >
      <div className="mb-1 flex items-center justify-center">
        <span className="select-none text-[10px] font-medium uppercase tracking-[0.16em] text-ink-dim/80">{label}</span>
      </div>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-[--color-border] bg-white/[0.02]",
          meta.minHeightClass,
          placeholder && "border-dashed",
        )}
      >
        {children}
      </div>
    </aside>
  );
}
