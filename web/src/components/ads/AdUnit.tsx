"use client";

import { useEffect, useRef, useState } from "react";
import { useLocaleOptional } from "@/lib/i18n";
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
import { useAdsAllowed } from "@/lib/ads/AdsAllowedContext";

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
  const adsAllowed = useAdsAllowed();
  // Optional, not useLocale(): the 404 view renders outside the LocaleProvider, and an ad unit
  // there threw "useLocale must be used within LocaleProvider" (dev log, 12.09.2026). The label
  // falls back to English in that one place instead of taking the page down.
  const localeCode = useLocaleOptional()?.code ?? "en";
  const pushed = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  const live = shouldShowAds({ format, isPremium, adsAllowed }) && Boolean(slot);

  // LAZY-LOAD: only request the ad once its slot scrolls within ~600px of the viewport.
  // Raises the viewable-impression rate (AdSense rewards viewability with better fill/CPM →
  // higher RPM) and protects Core Web Vitals (off-screen ad fetches no longer compete with
  // the LCP). A display:none slot (responsive `hidden md:block` etc.) never intersects, so a
  // hidden unit never fires a wasted request. No IntersectionObserver → load immediately.
  useEffect(() => {
    if (!live) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") { setInView(true); return; }
    const io = new IntersectionObserver(
      (entries) => { for (const e of entries) if (e.isIntersecting) { setInView(true); io.disconnect(); break; } },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [live]);

  useEffect(() => {
    if (!live || !inView || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense not loaded / blocked by an ad-blocker — never break the page.
    }
  }, [live, inView]);

  // Premium → no ads, ever.
  if (isPremium || process.env.NEXT_PUBLIC_LOCAL_PREVIEW === "1") return null;

  // Thin long-tail page → render nothing at all (not even the dev placeholder),
  // so an ad-free page looks genuinely ad-free while building.
  if (!adsAllowed) return null;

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
    <AdFrame format={format} label={adLabel(localeCode)} className={className} visibilityClassName={visibilityClassName} containerRef={containerRef}>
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
  containerRef,
  children,
}: {
  format: AdFormat;
  label: string;
  className?: string;
  visibilityClassName?: string;
  placeholder?: boolean;
  containerRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
}) {
  const meta = AD_FORMAT[format];
  return (
    // KEINE LANDMARKE. Hier stand `<aside role="complementary" aria-label={label}>`, und jede
    // Seite setzt mehrere Einheiten: /mountains traegt AdInArticle, AdBanner und AdMobileBanner.
    // Weil die beiden Banner per `display:none` gegenlaeufig ein-/ausgeblendet werden, stehen zu
    // jeder Fensterbreite ZWEI davon im Barrierefreiheitsbaum (drei im DOM) — zwei Landmarken mit
    // demselben Namen „Anzeige", die beim Springen von Bereich zu Bereich nicht auseinanderzu-
    // halten sind. Dieselbe Entscheidung wie bei der Werte-Karte der Strandseite: ein Etikett,
    // das ein zweites Mal auftritt, ist schlechter als keins.
    //
    // Eindeutige Namen waeren die andere Loesung („Anzeige 1 von 3") und sind hier die falsche:
    // zu einer Anzeige SPRINGT niemand. Eine Landmarke ist ein Angebot zur Navigation, und dieses
    // Angebot hat keinen Wert — es verlaengert nur die Liste, in der die FAQ, der Ausblick und die
    // Nachbarorte stehen.
    //
    // Die KENNZEICHNUNG bleibt vollstaendig: das Wort steht sichtbar ueber dem Rahmen (unten) und
    // damit in der Leserichtung, es wird also weiterhin vorgelesen — nur einmal statt zweimal,
    // denn `aria-label` am `<aside>` hat denselben Text direkt davor noch einmal angesagt. Aus
    // `<aside>` wird ein `<div>`, weil ein nicht eingebettetes `<aside>` die Rolle
    // `complementary` SCHON OHNE Zutun traegt; `role` zu entfernen allein genuegt nicht.
    <div
      ref={containerRef}
      className={cn("ad-slot my-6", visibilityClassName ?? meta.visibilityClass, meta.maxWidthClass, className)}
    >
      <div className="mb-1 flex items-center justify-center">
        <span className="select-none text-[10px] font-medium uppercase tracking-[0.16em] text-ink-dim">{label}</span>
      </div>
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-[--color-border] bg-veil",
          meta.minHeightClass,
          placeholder && "border-dashed",
        )}
      >
        {children}
      </div>
    </div>
  );
}
