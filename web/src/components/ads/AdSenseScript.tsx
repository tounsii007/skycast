import Script from "next/script";
import { ADS_ENABLED, adsenseScriptSrc } from "@/lib/ads/adConfig";

/**
 * Loads the Google AdSense loader ONCE, globally. Mounted in components/shell/RootDocument.
 *
 * - Renders nothing unless ads are enabled AND a publisher id is configured, so
 *   no third-party script ships until you're actually monetizing.
 * - `strategy="afterInteractive"` (AdSense's recommendation): loads after
 *   hydration, never blocking first paint / interactivity.
 * - A stable `id` guarantees Next dedupes it to a single tag even across
 *   client-side navigations — no duplicate loader, no double init.
 *
 * This component contains no client hooks, so it stays a server component and
 * doesn't force a client boundary on the root layout.
 */
export function AdSenseScript() {
  const src = adsenseScriptSrc();
  if (!ADS_ENABLED || !src) return null;
  return <Script id="google-adsense" src={src} strategy="afterInteractive" crossOrigin="anonymous" />;
}
