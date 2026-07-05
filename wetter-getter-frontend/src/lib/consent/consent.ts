// Client-side consent state for Google Consent Mode v2. The banner (ConsentBanner) writes a
// choice here and pushes the matching `gtag('consent','update', …)` signals; the pre-hydration
// bootstrap (ConsentMode) reads the SAME storage to apply a returning visitor's choice before
// any ad/analytics tag loads. Two categories map onto the v2 signals:
//   analytics → analytics_storage
//   marketing → ad_storage + ad_user_data + ad_personalization
// Necessary/first-party (functionality, security) is always granted.
//
// NOTE: This is Consent-Mode plumbing + a first-party banner. For fully TCF-compliant
// PERSONALISED AdSense in the EEA, enable a Google-certified CMP (AdSense → Privacy & messaging
// → GDPR message, which is free) or a certified third-party CMP; both drive these same signals.

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
  ts: number;   // when chosen (epoch ms)
  v: number;    // schema version — bump to re-ask everyone
}

export const CONSENT_KEY = "wg-consent";
export const CONSENT_VERSION = 1;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function readConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw) as ConsentChoice;
    if (!c || c.v !== CONSENT_VERSION) return null; // outdated schema → re-ask
    return c;
  } catch {
    return null;
  }
}

export function writeConsent(analytics: boolean, marketing: boolean): ConsentChoice {
  const c: ConsentChoice = { analytics, marketing, ts: Date.now(), v: CONSENT_VERSION };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(c)); } catch { /* private mode */ }
  // Notify same-tab listeners a choice now exists (the adblock notice waits for this
  // so it never stacks over the consent banner). No-op where there's no window.
  try { window.dispatchEvent(new Event("wg-consent")); } catch { /* SSR */ }
  return c;
}

/** Push the Consent Mode v2 update for a choice. Safe if gtag isn't ready yet (queued). */
export function applyConsent(analytics: boolean, marketing: boolean): void {
  if (typeof window === "undefined") return;
  const g = (v: boolean) => (v ? "granted" : "denied");
  window.dataLayer = window.dataLayer || [];
  const gtag = window.gtag || function () { window.dataLayer!.push(arguments); };
  window.gtag = gtag;
  gtag("consent", "update", {
    ad_storage: g(marketing),
    ad_user_data: g(marketing),
    ad_personalization: g(marketing),
    analytics_storage: g(analytics),
  });
  gtag("set", "ads_data_redaction", !marketing); // redact ad identifiers while denied
}
