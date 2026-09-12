"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/site";

/**
 * Tasteful "Add to home screen" (PWA install) prompt — a retention lever: an installed
 * weather app gets opened far more often than a bookmark, which lifts return visits (and so
 * pageviews). Uses the standard `beforeinstallprompt` (Android / desktop Chrome+Edge); iOS
 * Safari doesn't fire it, so iOS simply never sees this (no nag). Shows ONCE, never again
 * once installed or dismissed (localStorage), and sits above the mobile bottom nav.
 */
const DISMISS_KEY = "weathervio.install.dismissed";
const VISITS_KEY = "weathervio.visits";
const SESSION_KEY = "weathervio.visit-counted";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallPrompt() {
  const { t } = useLocale();
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  // Engagement gate: the FIRST visit already juggles the cookie banner + the geolocation
  // prompt, so a third "install me" bar on top reads as first-run clutter. Hold the prompt
  // until the visitor has settled — from the SECOND visit on, and a few seconds in.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Already installed (standalone display mode / iOS standalone) → never show.
    const nav = navigator as Navigator & { standalone?: boolean };
    const standalone = window.matchMedia?.("(display-mode: standalone)").matches || nav.standalone === true;
    if (standalone) return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {
      /* storage blocked — fine, just show */
    }
    // Count VISITS (browser sessions), not page loads; surface only from the 2nd visit on so the
    // first run stays calm. It counted every full page load, so the second page of the very first
    // session already raised the banner (live, 12.09.2026: the bar covered the bottom of the page
    // on the second view of a first visit). A sessionStorage flag makes one session one visit.
    let visits = 2;
    try {
      visits = parseInt(localStorage.getItem(VISITS_KEY) || "0", 10) || 0;
      if (sessionStorage.getItem(SESSION_KEY) !== "1") {
        sessionStorage.setItem(SESSION_KEY, "1");
        visits += 1;
        localStorage.setItem(VISITS_KEY, String(visits));
      }
    } catch {
      /* storage blocked — treat as a returning visitor so the prompt can still appear */
      visits = 2;
    }
    const onBip = (e: Event) => {
      e.preventDefault(); // keep the browser's mini-infobar; we render our own UI
      setEvt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBip);
    // Reveal only after the visitor has settled (never simultaneous with first-paint prompts).
    const timer = visits >= 2 ? window.setTimeout(() => setReady(true), 12_000) : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!evt || !ready) return null;

  const remember = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
  };
  const dismiss = () => {
    setEvt(null);
    remember();
  };
  const install = async () => {
    setEvt(null);
    remember();
    try {
      await evt.prompt();
      await evt.userChoice;
    } catch {
      /* user cancelled / unsupported — nothing to do */
    }
  };

  return (
    <div
      className="fixed inset-x-3 bottom-20 z-50 mx-auto max-w-md rounded-2xl glass-strong p-3 shadow-2xl ring-1 ring-white/10 md:bottom-4"
      role="dialog"
      aria-label={SITE_NAME}
    >
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/15 text-brand">
          <Download className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{SITE_NAME}</p>
          <p className="line-clamp-2 text-xs text-ink-soft">{t("install.body")}</p>
        </div>
        <button
          type="button"
          onClick={install}
          className="shrink-0 rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-on-brand transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          {t("install.cta")}
        </button>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t("act.close") || "Close"}
          className="shrink-0 rounded-full p-1.5 text-ink-dim transition hover:bg-veil hover:text-ink"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
