// Cookie / ad-consent store + Google Consent Mode v2 bridge. Client-only (guards on
// `window`). The banner (components/legal/CookieConsent) reads/writes this; the AdSense
// loader respects the stored choice via Consent Mode (defaults set in app/layout before
// the loader runs) and a non-personalized-ads fallback.
export type Consent = "all" | "essential";

const KEY = "weathervio-consent";

/** The stored choice, or null if the visitor hasn't chosen yet (→ show the banner). */
export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(KEY);
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

/** Push the choice into Google Consent Mode + the non-personalized-ads flag. */
export function applyConsentMode(c: Consent): void {
  if (typeof window === "undefined") return;
  const w = window as unknown as { dataLayer?: unknown[]; adsbygoogle?: { requestNonPersonalizedAds?: number } };
  w.dataLayer = w.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  const gtag = (...args: unknown[]) => w.dataLayer!.push(args);
  const g = c === "all" ? "granted" : "denied";
  gtag("consent", "update", {
    ad_storage: g,
    ad_user_data: g,
    ad_personalization: g,
    analytics_storage: "denied",
  });
  // Belt-and-braces for AdSense: when consent isn't "all", request non-personalized ads.
  if (c !== "all") {
    w.adsbygoogle = w.adsbygoogle || {};
    w.adsbygoogle.requestNonPersonalizedAds = 1;
  }
}

/** Persist the choice, update Consent Mode, and notify listeners (the banner hides). */
export function setConsent(c: Consent): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KEY, c);
  } catch {
    /* private mode / storage disabled — consent still applies for this page view */
  }
  applyConsentMode(c);
  window.dispatchEvent(new Event("weathervio-consent"));
}
