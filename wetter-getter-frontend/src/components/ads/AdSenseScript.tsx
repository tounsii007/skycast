import Script from "next/script";
import { adConfig, isProdRuntime } from "@/lib/ads/adConfig";

// Loads the Google AdSense library ONCE, globally. Mounted in the root layout. Renders
// nothing unless ads are enabled AND a client id is set AND we're in a real production
// build — the library must never load on localhost (AdSense policy / invalid traffic), and
// in dev the ad components show placeholders instead. `afterInteractive` keeps it off the
// critical path so it never hurts LCP/CLS. No "use client" needed: next/script + the
// inlined public env vars work from this server component.
export function AdSenseScript() {
  if (!adConfig.enabled || !adConfig.clientId || !isProdRuntime) return null;
  return (
    <Script
      id="adsbygoogle-init"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adConfig.clientId}`}
    />
  );
}
