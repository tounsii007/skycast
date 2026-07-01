import type { MetadataRoute } from "next";

/**
 * Web App Manifest (App Router file convention — served at /manifest.webmanifest).
 * Makes Weathervio installable as a standalone PWA. Colors mirror the design system
 * in globals.css: --color-bg #060914 (dark slate) for the background, and the
 * brand cyan #4cc9ff for the theme color so the OS chrome picks up the brand.
 *
 * Icons are scalable SVGs of the brand sun-and-cloud mark: /pwa-icon.svg (the
 * rounded tile, `any`) and /icon-maskable.svg (full-bleed, glyph inside the OS
 * safe zone so adaptive masks never clip it). The app/icon.svg metadata file
 * covers the browser-tab favicon, app/apple-icon the iOS touch icon. The CSP
 * already allows manifest-src 'self'.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Weathervio — Weather Intelligence",
    short_name: "Weathervio",
    description:
      "A world-class weather intelligence platform: global radar, AI copilot, travel mode and professional forecasts.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    // Prefer the most immersive display the platform supports, degrading gracefully.
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#060914",
    theme_color: "#4cc9ff",
    categories: ["weather", "travel", "utilities"],
    // Stable identity + document language so the installed app reconciles to one
    // entry across visits rather than a new install per start_url variation.
    id: "/",
    lang: "en",
    dir: "ltr",
    icons: [
      { src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
    // Install-dialog previews (generated on the fly by /og/shot). Both form factors
    // are provided so Chrome/Android render the richer install UI on desktop + mobile.
    screenshots: [
      { src: "/og/shot?f=wide", sizes: "1280x720", type: "image/png", form_factor: "wide", label: "Weathervio — live forecast" },
      { src: "/og/shot", sizes: "720x1280", type: "image/png", form_factor: "narrow", label: "Weathervio — live forecast" },
    ],
    // Long-press / jump-list quick actions on the installed icon: deep-link
    // straight into the four primary views. Each reuses the launcher icon so the
    // OS shortcut menu renders a glyph rather than a blank tile.
    shortcuts: [
      {
        name: "Radar",
        short_name: "Radar",
        description: "Live global precipitation radar",
        url: "/map",
        icons: [{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      {
        name: "Travel",
        short_name: "Travel",
        description: "Weather along your trip and nearby getaways",
        url: "/travel",
        icons: [{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      {
        name: "Pro forecasts",
        short_name: "Pro",
        description: "Sector-grade forecasts: solar, aviation, marine, agriculture",
        url: "/pro",
        icons: [{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      {
        name: "AI Copilot",
        short_name: "Copilot",
        description: "Ask the AI weather copilot",
        url: "/copilot",
        icons: [{ src: "/pwa-icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
    ],
  };
}
