// Early connection hints for the third-party origins the app actually talks to.
// Gated on the SAME condition as the AdSense loader (a configured publisher id — see
// components/ads/AdSenseScript), not on ADS_ENABLED: ADS_ENABLED gates the ad UNITS,
// while the loader ships on every page for verification and policy review, and a hint
// is only worth emitting when the connection it warms is actually made. Fonts are
// self-hosted (next/font) and weather/tiles are same-origin, so nothing else needs a
// hint. React hoists these <link>s into <head>.
import { ADSENSE_CLIENT_ID } from "@/lib/ads/adConfig";

export function ResourceHints() {
  if (!ADSENSE_CLIENT_ID) return null;
  return (
    <>
      {/* The AdSense loader script host — preconnect (TLS warm) since the loader is
          requested on every page. crossOrigin matches the script tag's anonymous
          fetch so the warmed socket is actually reused. */}
      <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
      {/* Ad fill + measurement hosts — cheaper dns-prefetch (contacted only if an ad
          actually renders / gtag fires), so no socket is held open speculatively. */}
      <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
      <link rel="dns-prefetch" href="https://tpc.googlesyndication.com" />
      <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      <link rel="dns-prefetch" href="https://www.google-analytics.com" />
    </>
  );
}
