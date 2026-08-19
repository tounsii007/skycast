// The site-wide <head> defaults, factored out of the root layout.
//
// There are TWO root layouts now (app/(en)/layout.tsx and app/(intl)/[lang]/layout.tsx —
// see components/shell/RootDocument for why), and Next resolves `metadata`/`viewport`
// per ROOT: a value exported from one root is invisible to the other. Keeping the objects
// here means the English tree and the localized tree can never drift on the title
// template, the crawl directives or the theme colour — each root just re-exports these.
import type { Metadata, Viewport } from "next";
import { SITE_URL } from "@/lib/site";
import { LANGUAGE_CLAIM } from "@/lib/seo/i18n-seo";
import { siteVerification } from "@/lib/seo/site-verification";
import { APP_VERSION } from "@/lib/version";

export const ROOT_METADATA: Metadata = {
  // Resolves all relative metadata URLs (OG/Twitter images, canonical) against
  // the canonical origin so social/SEO tags emit absolute URLs in every env.
  metadataBase: new URL(SITE_URL),
  // NO default canonical here on purpose. The homepage sets its own (app/(en)/page.tsx), and
  // every SEO route + app view sets its own too. A layout-level `canonical: "/"` was a
  // duplicate-content TRAP: any route that forgot its override would silently canonicalize to
  // the homepage. Without a default, such a route simply emits no canonical tag → Google
  // self-canonicalizes to the real URL (the safe fallback) instead of collapsing onto "/".
  // Per-page titles (where set) render as "<Page> — Weathervio"; the home/default
  // keeps the full marketing title.
  title: {
    default: "Weathervio — Weather Intelligence",
    template: "%s — Weathervio",
  },
  description:
    "A world-class weather intelligence platform: global radar, AI copilot, travel mode and professional forecasts.",
  applicationName: "Weathervio",
  // Site-wide crawl directives. Indexable pages leave `robots` unset and inherit
  // these; the population-gated pages override with { index:false } (seoRobots).
  // max-image-preview:large unlocks the big image thumbnail in Google results
  // (pairs with the per-city OG cards), and max-snippet:-1 / max-video-preview:-1
  // lift the text/video snippet caps so SERP snippets aren't truncated.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  // app/manifest.ts, app/favicon.ico, app/apple-icon.png and app/opengraph-image
  // are auto-linked by Next's file conventions — no manual <link> wiring needed.
  // They stay at the app/ ROOT (outside both route groups) so BOTH roots inherit them.
  // Here we only set the accompanying text so link previews carry a proper
  // title/description and the large-image card type.
  openGraph: {
    type: "website",
    siteName: "Weathervio",
    title: "Weathervio — Weather Intelligence",
    description:
      `Global radar, an AI weather copilot, travel mode and professional-grade forecasts in ${LANGUAGE_CLAIM}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: "Weathervio — Weather Intelligence",
    description:
      `Global radar, an AI weather copilot, travel mode and professional-grade forecasts in ${LANGUAGE_CLAIM}.`,
  },
  appleWebApp: {
    capable: true,
    title: "Weathervio",
    // Translucent bar lets the dark app extend under the iOS status bar when
    // launched standalone from the home screen.
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  // Search-engine site ownership (GSC + Bing) — trimmed + env-gated so no empty or
  // whitespace-broken tag is ever emitted. See lib/seo/site-verification.
  verification: siteVerification(),
  // Single-source app version (lib/version.ts) emitted server-side as
  // <meta name="version" content="x.y.z"> for diagnostics/cache-busting.
  other: { version: APP_VERSION },
};

export const ROOT_VIEWPORT: Viewport = {
  // Browser chrome matches the app shell (--color-bg) in BOTH themes — the app
  // supports light mode, so a single dark value mis-tinted the chrome for light
  // users. Values mirror globals.css :root vs html[data-theme="light"].
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#060914" },
    { media: "(prefers-color-scheme: light)", color: "#eef3fb" },
  ],
  width: "device-width",
  initialScale: 1,
  // Allow the standalone PWA to fill the notched safe areas.
  viewportFit: "cover",
};
