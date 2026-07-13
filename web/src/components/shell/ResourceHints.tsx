// Early connection hints for the third-party origins the app actually talks to.
// Emitted ONLY when ads are enabled — with ads off (or on a consent-denied, ad-free
// session) the AdSense/GPT hosts are never contacted, so hinting them would waste a
// DNS lookup / socket. Fonts are self-hosted (next/font) and weather/tiles are
// same-origin, so nothing else needs a hint. React hoists these <link>s into <head>.
import { ADS_ENABLED } from "@/lib/ads/adConfig";

export function ResourceHints() {
  if (!ADS_ENABLED) return null;
  return (
    <>
      {/* The AdSense loader script host — preconnect (TLS warm) since it loads on
          every ad-enabled page shortly after interactive. crossOrigin matches the
          script tag's anonymous fetch so the warmed socket is reused. */}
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
