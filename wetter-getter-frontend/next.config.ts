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
          // ENFORCING CSP (AdSense/GPT domains pre-allowed). Framing is NOT governed here
          // (no frame-ancestors) — that would add a 2nd CSP header to the widget route and
          // intersect to 'self', breaking the embed. Clickjacking is handled at the nginx
          // edge instead: X-Frame-Options DENY everywhere EXCEPT /<locale>/widget (verified).
          { key: "Content-Security-Policy", value: CSP_MAIN },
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
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.google.com https://*.googleapis.com https://*.gstatic.com https://*.doubleclick.net https://adservice.google.com",
  "frame-src 'self' https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com",
  "connect-src 'self' https://*.google-analytics.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://pagead2.googlesyndication.com",
].join("; ");

export default nextConfig;
