"use client";

// Polite, NON-blocking "please allow ads" notice — shown only when detection finds
// an ad blocker hiding our units. Deliberately NOT an anti-adblock wall: it never
// gates content, is one-tap dismissible, and snoozes for two weeks after a dismiss.
// Two named choices — "allow ads" (primary) and "not now" — instead of an "OK" that
// only closed: the ask is the point, and both outcomes read unambiguously.
// See lib/ads/adblock for the SEO/policy rationale and the CSP-safe detection.
//
// Gating (all must hold): ads configured (env + client id) · not premium · no consent
// dialog in the way (so two bottom cards never stack) · not snoozed.
// Client-only + mount-gated → no SSR/hydration mismatch, no CLS (fixed overlay).

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n";
import { ADS_ENABLED, ADSENSE_CLIENT_ID } from "@/lib/ads/adConfig";
import { onConsentUiSettled } from "@/lib/ads/cmp";
import { usePremium } from "@/lib/ads/usePremium";
import {
  detectAdBlock,
  adblockNoticeSnoozed,
  snoozeAdblockNotice,
  adblockStrings,
} from "@/lib/ads/adblock";

const BRAND = "Weathervio";

/** Die Kennung, auf die `aria-labelledby` des Kastens zeigt. Der Kasten steht genau einmal je
 *  Seite (ein Hinweis, kein Baustein), eine feste Kennung ist hier also eindeutig. */
const TITLE_ID = "adblock-notice-title";
// Give the afterInteractive AdSense loader time to run before the network signal is
// read, so a slow connection isn't mistaken for a blocker.
const DETECT_DELAY_MS = 3500;

export function AdblockNotice() {
  const { code } = useLocale();
  const isPremium = usePremium();
  const [open, setOpen] = useState(false);
  const [showHow, setShowHow] = useState(false);

  useEffect(() => {
    if (!ADS_ENABLED || !ADSENSE_CLIENT_ID || isPremium) return;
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

    // Don't stack over the consent dialog. That used to mean "wait for OUR banner's stored
    // choice"; the banner is gone, so ask the CMP that replaced it instead (lib/ads/cmp).
    // Settled = answered, or already-stored choice, or no CMP message in this region.
    const stopWaiting = onConsentUiSettled(schedule);

    return () => {
      alive = false;
      if (timer != null) window.clearTimeout(timer);
      stopWaiting();
    };
  }, [isPremium]);

  if (!open) return null;

  const t = adblockStrings(code, BRAND);
  const dismiss = () => {
    snoozeAdblockNotice();
    setOpen(false);
  };

  return (
    <div
      role="region"
      // Zeigt auf den Titel, statt ihn abzuschreiben: `aria-label={t.title}` stand hier, waehrend
      // der Absatz unten dasselbe `t.title` rendert — dieselbe Bauform wie in FaqList, und die ist
      // auf den Gipfelseiten zu einem Etikett „{days}-day outlook" geworden (v1.36.93). Das Ziel
      // ist ein <p>, kein <h2>: der Kasten ist eine Bitte am Seitenende, keine Gliederungsebene,
      // und `aria-labelledby` darf auf jedes Element zeigen.
      aria-labelledby={TITLE_ID}
      // Steht IM Fluss am Seitenende, nicht mehr als fester Streifen ueber dem Inhalt: auf dem
      // Telefon nahm der schwebende Kasten zusammen mit Kopfbereich und Wetterkarte einen
      // Grossteil des ersten Bildschirms weg, fuer eine Bitte, die keine Antwort erzwingt.
      // `pb-28` haelt den Abstand zur schwebenden unteren Navigation (~64 px), die es ab `md`
      // nicht mehr gibt — dort reicht `pb-6`.
      // KEIN eigener Breitendeckel hier: der Kasten darunter deckelt selbst bei `max-w-xl`, ein
      // zweiter aussen waere wirkungslos — und 768 px ist im Haus keine Textbreite
      // (src/test/prose-width.guard.test.ts, der den Klassennamen im Quelltext verbietet).
      className="mx-auto w-full px-4 pb-28 pt-4 md:pb-6"
    >
      {/* Tighter than the cookie card on purpose: little text, so the box stays compact
          (px-4/py-3.5 instead of p-4/p-5 — roughly a sixth less height). */}
      <div className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-[var(--color-bg-soft)] px-4 py-3.5 shadow-2xl ring-1 ring-black/40 sm:px-5 sm:py-4">
        <div className="flex items-start gap-3">
          <span aria-hidden className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
            {/* Heart icon — a warm ask, not a warning. */}
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
              <path d="M12 21s-6.7-4.35-9.33-8.02C.9 10.27 1.6 6.6 4.6 5.4c1.9-.76 3.9-.1 5.1 1.36L12 9l2.3-2.24c1.2-1.46 3.2-2.12 5.1-1.36 3 1.2 3.7 4.87 1.93 7.58C18.7 16.65 12 21 12 21z" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p id={TITLE_ID} className="text-sm font-semibold text-ink">{t.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{t.body}</p>
            {showHow && <p className="mt-2 text-xs leading-relaxed text-ink-soft">{t.howBody}</p>}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              {/* The ASK is the primary button — the old primary said "Got it", which pushed
                  people to close. Step 1 reveals the instructions, step 2 reloads. */}
              <button
                type="button"
                onClick={() => (showHow ? window.location.reload() : setShowHow(true))}
                aria-expanded={showHow}
                // Deeper violet so white text clears WCAG AA (white on the light dark-theme accent
                // #8b7bff is only 3.3:1); #6a4fe0 gives ~5.4:1 in both themes.
                className="rounded-xl bg-[#6a4fe0] px-4 py-1.5 text-xs font-semibold text-white shadow transition hover:opacity-90"
              >
                {showHow ? t.reload : t.allow}
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="rounded-xl border border-[--color-border] px-3 py-1.5 text-xs font-medium text-ink-soft transition hover:bg-veil hover:text-ink"
              >
                {t.later}
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label={t.close}
            className="-me-1 -mt-1 shrink-0 rounded-lg p-1.5 text-ink-dim transition hover:bg-veil hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
