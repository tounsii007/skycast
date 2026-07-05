"use client";

// Polite, NON-blocking "please allow ads" notice — shown only when detection finds
// an ad blocker hiding our units. Deliberately NOT an anti-adblock wall: it never
// gates content, is one-tap dismissible, and snoozes for two weeks after a dismiss.
// See lib/ads/adblock for the SEO/policy rationale and the CSP-safe detection.
//
// Gating (all must hold): ads enabled + client id + production · not premium · the
// visitor has already answered the consent banner (so two cards never stack) · not
// snoozed. Client-only + mount-gated → no SSR/hydration mismatch and no layout shift.

import { useEffect, useState } from "react";
import { Heart, X } from "lucide-react";
import { adConfig, isProdRuntime } from "@/lib/ads/adConfig";
import { isPremiumUser } from "@/lib/ads/shouldShowAds";
import { readConsent } from "@/lib/consent/consent";
import {
  detectAdBlock,
  adblockNoticeSnoozed,
  snoozeAdblockNotice,
  adblockStrings,
} from "@/lib/ads/adblock";
import { cn } from "@/lib/utils";

const BRAND = "WetterGetter";
// Give the afterInteractive AdSense loader time to run before the network signal is
// read, so a slow connection isn't mistaken for a blocker.
const DETECT_DELAY_MS = 3500;

export function AdblockNotice({ locale }: { locale: string }) {
  const [open, setOpen] = useState(false);
  const [showHow, setShowHow] = useState(false);

  useEffect(() => {
    // Mirror canServeRealAd's live conditions (minus slot): if a real ad could never
    // load here (dev, disabled, no client id) there's nothing to be blocked.
    if (!adConfig.enabled || !adConfig.clientId || !isProdRuntime) return;
    if (isPremiumUser()) return;
    if (adblockNoticeSnoozed()) return;

    let alive = true;
    let timer: number | undefined;
    const schedule = () => {
      if (timer != null) return;
      timer = window.setTimeout(() => {
        detectAdBlock().then((blocked) => {
          if (alive && blocked) setOpen(true);
        });
      }, DETECT_DELAY_MS);
    };

    // Don't stack over the consent banner: wait until a choice exists. If the visitor
    // hasn't chosen yet, start once they do (writeConsent fires this event).
    const onConsent = () => {
      if (readConsent()) {
        schedule();
        window.removeEventListener("wg-consent", onConsent);
      }
    };
    if (readConsent()) schedule();
    else window.addEventListener("wg-consent", onConsent);

    return () => {
      alive = false;
      if (timer != null) window.clearTimeout(timer);
      window.removeEventListener("wg-consent", onConsent);
    };
  }, []);

  if (!open) return null;

  const t = adblockStrings(locale, BRAND);
  const dismiss = () => {
    snoozeAdblockNotice();
    setOpen(false);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-999 p-3 sm:p-4" role="dialog" aria-modal="false" aria-label={t.title}>
      <div className="mx-auto max-w-2xl rounded-2xl border border-white/12 bg-base-900/90 p-4 shadow-glass backdrop-blur-xl sm:p-5">
        <div className="flex items-start gap-3">
          <span aria-hidden className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-linear-to-br from-primary to-cyan text-white shadow-glow">
            <Heart className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-ink">{t.title}</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">{t.body}</p>
            {showHow && <p className="mt-2 text-[13px] leading-relaxed text-ink-faint">{t.howBody}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                onClick={dismiss}
                className="grow rounded-xl bg-linear-to-br from-primary to-cyan px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:brightness-110 sm:grow-0"
              >
                {t.dismiss}
              </button>
              <button
                onClick={() => setShowHow((v) => !v)}
                aria-expanded={showHow}
                className={cn(
                  "rounded-xl border border-white/12 bg-white/4 px-4 py-2.5 text-sm font-medium text-ink-muted transition hover:bg-white/8 hover:text-ink sm:grow-0",
                  "grow",
                )}
              >
                {t.how}
              </button>
            </div>
          </div>
          <button
            onClick={dismiss}
            aria-label={t.dismiss}
            className="-mr-1 -mt-1 shrink-0 rounded-lg p-1.5 text-ink-faint transition hover:bg-white/8 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
