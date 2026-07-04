"use client";

// Footer control to reopen the consent banner (granular view). Uses the global hook exposed
// by ConsentBanner; no-op until that has mounted. Lets users change/withdraw consent anytime.
export function CookieSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.wgOpenConsent?.()}
      className="text-ink-muted underline-offset-2 transition hover:text-ink hover:underline"
    >
      {label}
    </button>
  );
}
