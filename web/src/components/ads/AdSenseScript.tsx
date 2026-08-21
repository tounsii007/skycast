import { ADSENSE_CLIENT_ID, adsenseScriptSrc } from "@/lib/ads/adConfig";

/**
 * The Google AdSense loader — emitted ONCE, globally, into <head>.
 *
 * Mounted in components/shell/RootDocument, which is the single <html> document behind BOTH
 * root layouts (app/(en) and app/(intl)/[lang]) and behind global-not-found — so this one tag
 * covers the entire public surface, English tree and all 33 localized trees alike.
 *
 * WHY A PLAIN <script> AND NOT next/script. AdSense's site verification (and its policy
 * review) fetches the page and looks for the literal snippet between <head> and </head>.
 * `next/script` cannot deliver that in the App Router: for BOTH `afterInteractive` and
 * `beforeInteractive` its app-dir branch returns `null` and only calls `ReactDOM.preload()` /
 * pushes onto `self.__next_s` (see next/dist/client/script.js). The served HTML therefore
 * contains a `<link rel="preload" as="script">` and no <script src> at all — the real tag is
 * appended to document.body from JS after hydration. A crawler that reads HTML without
 * executing our bundle never sees the snippet, which is exactly the state AdSense reports as
 * "Überprüfung erforderlich".
 *
 * A plain `<script async src>` gives the required tag instead, because React 19 HOISTS async
 * scripts: rendered anywhere in the tree it lands in <head> of the SSR HTML, and it is
 * deduplicated by `src`, so it stays a single loader even if this component were ever mounted
 * twice. `async` keeps it off the critical path exactly like the previous strategy did — it
 * never blocks parsing, first paint or interactivity.
 *
 * WHY IT IS NOT GATED ON ADS_ENABLED. The loader is what verifies the property and what
 * serves ads; ADS_ENABLED / AdsAllowedProvider / the per-format slot ids gate the individual
 * <ins> UNITS (see AdUnit + shouldShowAds). Google needs the snippet on every page while the
 * unit rollout is still off, so the only condition here is "a publisher id is configured" —
 * which, since adConfig defaults it, means production always ships it.
 *
 * Consent: the Google Consent Mode v2 defaults are set by an inline script in RootDocument
 * that runs during HTML parse, before this async script can execute — ad cookies stay denied
 * until the visitor consents. No client hooks here, so this stays a server component and
 * forces no client boundary on the root layout.
 */
export function AdSenseScript() {
  const src = adsenseScriptSrc();
  if (!ADSENSE_CLIENT_ID || !src) return null;
  return <script async src={src} crossOrigin="anonymous" />;
}
