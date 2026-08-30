import {
  AHREFS_ANALYTICS_KEY,
  AHREFS_ANALYTICS_ORIGIN,
  AHREFS_ANALYTICS_SRC,
} from "@/lib/ahrefs-analytics";

/**
 * The Ahrefs Web Analytics tag — emitted ONCE, globally, into <head>.
 *
 * Mounted in components/shell/RootDocument, the single <html> document behind BOTH root layouts
 * (app/(en) and app/(intl)/[lang]) and behind global-not-found, so this one tag covers the whole
 * public surface: the English tree and all 33 localized trees alike.
 *
 * WHY A PLAIN <script> AND NOT next/script — the same reason AdSenseScript gives, and it matters
 * here for the same practical reason. In the App Router, next/script's app-dir branch returns
 * `null` for both `afterInteractive` and `beforeInteractive`: the served HTML gets a
 * `<link rel="preload" as="script">` and no `<script src>` at all, the real tag being appended
 * from JS after hydration. Ahrefs' "Installation überprüfen" fetches the page and looks for the
 * snippet in the HTML, so that shape reports as not installed. A plain `<script async src>` is
 * what React 19 HOISTS into <head> of the SSR HTML, deduplicated by `src`.
 *
 * `async` keeps it off the critical path: it never blocks parsing, first paint or interactivity,
 * which is the condition for adding any third-party tag to a site whose Core Web Vitals are a
 * ranking input. The payload is a ~2 KB script from one origin that is warmed by the dns-prefetch
 * below rather than a preconnect — the tag is measurement, not content, so it does not deserve a
 * held-open socket ahead of the page's own resources.
 *
 * NO CONSENT GATE: cookieless tag, see the note in lib/ahrefs-analytics.ts for the decision and
 * for what would have to change it.
 *
 * Server component (no hooks, no client state), so it forces no client boundary on the root
 * layout and costs zero bytes of JS bundle.
 */
export function AhrefsAnalytics() {
  if (!AHREFS_ANALYTICS_KEY) return null;
  return (
    <>
      {/* Cheap warm-up for the one origin this tag talks to. dns-prefetch rather than
          preconnect on purpose — see the note above. React hoists this into <head>. */}
      <link rel="dns-prefetch" href={AHREFS_ANALYTICS_ORIGIN} />
      <script async src={AHREFS_ANALYTICS_SRC} data-key={AHREFS_ANALYTICS_KEY} />
    </>
  );
}
