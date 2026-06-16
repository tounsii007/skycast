import type { MetadataRoute } from "next";

/**
 * Web App Manifest (App Router file convention — served at /manifest.webmanifest).
 * Makes SkyCast installable as a standalone PWA. Colors mirror the design system
 * in globals.css: --color-bg #060914 (dark slate) for the background, and the
 * brand cyan #4cc9ff for the theme color so the OS chrome picks up the brand.
 *
 * Icons are real raster files in /public (generated from the brand cloud-sun
 * mark): a plain 192/512 pair for launchers + tab, and a 512 `maskable` variant
 * whose glyph sits inside the OS safe zone so adaptive masks never clip it. The
 * existing favicon.ico covers the `any` size. The CSP already allows
 * manifest-src 'self'.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SkyCast — Weather Intelligence",
    short_name: "SkyCast",
    description:
      "A world-class weather intelligence platform: global radar, AI copilot, travel mode and professional forecasts.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#060914",
    theme_color: "#4cc9ff",
    categories: ["weather", "travel", "utilities"],
    icons: [
      { src: "/favicon.ico", sizes: "any", type: "image/x-icon" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
