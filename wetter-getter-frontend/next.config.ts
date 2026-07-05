import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Traced standalone server for the Docker runtime image (see Dockerfile);
  // `next dev` is unaffected.
  output: "standalone",
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "flagcdn.com" },
      { protocol: "https", hostname: "commons.wikimedia.org" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
    ],
  },
  async redirects() {
    return [
      // 308 permanent: consolidates the root's link equity onto the German home.
      { source: "/", destination: "/de", permanent: true },
    ];
  },
  // Baseline security headers (app-level; the nginx vhost may set more). Deliberately
  // NO blanket X-Frame-Options here — the embed widget route MUST stay framable (the
  // natural-backlink motor); framing is governed per-route via CSP frame-ancestors below.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), payment=()" },
          // CSP shipped REPORT-ONLY first: it does NOT block anything (zero risk to
          // AdSense/Consent revenue) but surfaces violations so the allow-list can be
          // verified in prod, then flipped to the enforcing `Content-Security-Policy`
          // header. AdSense/GPT domains are pre-allowed; main app is non-framable
          // (frame-ancestors 'self'); the widget route relaxes this (see its own entry).
          { key: "Content-Security-Policy-Report-Only", value: CSP_MAIN },
        ],
      },
      {
        // The embeddable widget must be framable by ANY third-party site (backlink motor).
        source: "/:locale/widget",
        headers: [
          { key: "Content-Security-Policy-Report-Only", value: CSP_WIDGET },
        ],
      },
      // NB: CDN caching for the DB-heavy /suche SSR (to blunt ?q= floods) belongs at the
      // nginx/CDN layer — Next manages Cache-Control for pages itself and ignores a
      // next.config override here. See deploy/nginx.conf: add a tighter limit_req zone +
      // `proxy_cache`/`s-maxage` for /:locale/suche and /api/search|/api/revgeo.
    ];
  },
};

// AdSense/GPT-compatible policy. `https:`/`data:` on img keeps map tiles + ad creatives
// working; script/frame/connect allow the Google ad + Consent-Mode stack.
const CSP_MAIN = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.googleapis.com https://*.gstatic.com https://*.doubleclick.net https://adservice.google.com",
  "frame-src 'self' https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com",
  "connect-src 'self' https://*.google-analytics.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com",
].join("; ");

// Same policy but framable anywhere — for the embed widget only.
const CSP_WIDGET = CSP_MAIN.replace("frame-ancestors 'self'", "frame-ancestors *");

export default nextConfig;
