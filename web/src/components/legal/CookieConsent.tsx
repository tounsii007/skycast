"use client";

// GDPR cookie / ad-consent banner. Shows once until the visitor chooses; the choice
// drives Google Consent Mode v2 (see lib/ads/consent + the default in components/shell/RootDocument) so
// personalised ads run only with consent, non-personalised otherwise. Localized via
// legalT (English fallback). Modern glass card pinned bottom, clear of the mobile nav.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "@/lib/i18n";
import { localePath } from "@/lib/seo-url";
import { legalT } from "@/lib/legal-i18n";
import { getConsent, setConsent } from "@/lib/ads/consent";

export function CookieConsent() {
  const { code } = useLocale();
  const tt = (k: string) => legalT(code, k);
  // Start hidden so SSR and the first client render agree (no hydration mismatch);
  // reveal after mount only if no choice has been stored yet.
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (getConsent() === null) setOpen(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!open) return null;

  const choose = (c: "all" | "essential") => {
    setConsent(c);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={tt("cookie.title")}
      // Sits ABOVE the floating mobile bottom-nav (which is fixed at bottom-3, ~64px
      // tall, lg:hidden); on lg+ the nav is a sidebar so the banner drops to bottom-3.
      className="animate-rise fixed inset-x-0 bottom-[6.5rem] z-[60] px-3 lg:bottom-3"
    >
      {/* SOLID, fully opaque background — a consent banner must never let the page
          behind it show through. --color-panel is only ~70% opaque, so use the solid
          app surface (--color-bg-soft) + a hairline ring for definition. */}
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-[var(--color-bg-soft)] p-4 shadow-2xl ring-1 ring-black/40 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">{tt("cookie.title")}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">
              {tt("cookie.msg")}{" "}
              <Link href={localePath("/privacy", code)} className="text-accent underline-offset-2 hover:underline">
                {tt("cookie.learnMore")}
              </Link>
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => choose("essential")}
              className="rounded-xl border border-[--color-border] px-4 py-2 text-xs font-medium text-ink-soft transition hover:text-ink hover:bg-veil"
            >
              {tt("cookie.reject")}
            </button>
            <button
              type="button"
              onClick={() => choose("all")}
              // Fixed deeper violet (not the theme `--color-accent`, which is a light #8b7bff in dark
              // mode): white on #8b7bff is only 3.3:1 (fails AA), while white on #6a4fe0 is ~5.4:1 in
              // BOTH themes. Dark text isn't a universal fix either (it fails on the light-theme accent).
              className="rounded-xl bg-[#6a4fe0] px-4 py-2 text-xs font-semibold text-white shadow transition hover:opacity-90"
            >
              {tt("cookie.accept")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
