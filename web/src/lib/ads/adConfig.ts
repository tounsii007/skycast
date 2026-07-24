/**
 * Central Google AdSense configuration — the SINGLE source of truth for the
 * whole ad layer. Every value is fed by `NEXT_PUBLIC_*` env vars; NO real id is
 * ever hardcoded. Pure module (no React, no "use client") so it can be imported
 * from both server and client components.
 *
 * IMPORTANT — Next.js only inlines `process.env.NEXT_PUBLIC_*` into the CLIENT
 * bundle when it is referenced as a STATIC literal. A dynamic lookup
 * (`process.env[name]`) is NOT replaced and resolves to `undefined` in the
 * browser. That is why every variable below is read by its literal name.
 */

const clean = (v: string | undefined): string => (v ?? "").trim();

// The env vars are namespaced with WEATHERVIO so they never collide with — and are always
// distinguishable from — the WetterGetter frontend's own AdSense config (which uses
// NEXT_PUBLIC_WETTERGETTER_ADSENSE_*). Both apps are built and deployed from the same repo/host,
// so a shared unprefixed name would silently serve one publisher's slots on the other's site.
// Matches the existing WEATHERVIO_ convention (NEXT_PUBLIC_WEATHERVIO_API, WEATHERVIO_SITE_URL, …).

/** Master on/off switch. Ads render ONLY when this is exactly "true". */
export const ADS_ENABLED = clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED) === "true";

/** Publisher id, e.g. "ca-pub-1234567890123456". Empty until configured. */
export const ADSENSE_CLIENT_ID = clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_CLIENT_ID);

/** Per-format ad-unit slot ids (each a ~10-digit string from the AdSense UI). */
export const ADSENSE_SLOTS = {
  banner: clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_BANNER),
  rectangle: clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_RECTANGLE),
  sidebar: clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_SIDEBAR),
  mobile: clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_MOBILE),
  inArticle: clean(process.env.NEXT_PUBLIC_WEATHERVIO_ADSENSE_SLOT_IN_ARTICLE),
} as const;

export type AdSlotKey = keyof typeof ADSENSE_SLOTS;
export type AdFormat = "banner" | "rectangle" | "sidebar" | "mobile" | "in-article";
export type AdViewport = "mobile" | "tablet" | "desktop";

/** Page families — consumed by shouldShowAds()'s allow-list (refined in iter 2). */
export type AdPageType =
  | "overview"
  | "city-weather"
  | "compare"
  | "map"
  | "country"
  | "travel"
  | "air-quality"
  | "pollen"
  | "climate"
  | "flugwetter"
  | "severe"
  | "longrange"
  | "history"
  | "best-weather"
  | "seo-list"
  | "other";

/**
 * Per-format presentation contract.
 * - `minHeightClass` RESERVES vertical space so a late-filling ad never shifts
 *   the layout (Core Web Vitals / CLS = 0).
 * - `visibilityClass` is the DEFAULT responsive behaviour required by the
 *   placement rules; a component's `className` is appended and can override it.
 * - `fixed` forces a static size (sidebar); otherwise the unit is responsive.
 */
export interface AdFormatMeta {
  slotKey: AdSlotKey;
  /** AdSense `data-ad-format`. */
  adFormat: string;
  /** AdSense `data-full-width-responsive`. */
  fullWidthResponsive: boolean;
  /** AdSense `data-ad-layout` (fluid / in-article units). */
  layout?: string;
  /** Static size in px (skips responsive attrs). */
  fixed?: { width: number; height: number };
  /** Reserved-height utility class (anti-CLS). */
  minHeightClass: string;
  /** Default responsive visibility utility classes. */
  visibilityClass: string;
  /** Max-width wrapper so wide units don't sprawl on huge screens. */
  maxWidthClass?: string;
}

export const AD_FORMAT: Record<AdFormat, AdFormatMeta> = {
  // Wide leaderboard. Hidden on mobile (use AdMobileBanner there).
  banner: {
    slotKey: "banner",
    adFormat: "auto",
    fullWidthResponsive: true,
    minHeightClass: "min-h-[90px]",
    visibilityClass: "hidden sm:block",
    maxWidthClass: "mx-auto w-full max-w-[970px]",
  },
  // Medium rectangle for free grid space. Tablet + desktop by default.
  rectangle: {
    slotKey: "rectangle",
    adFormat: "auto",
    fullWidthResponsive: true,
    minHeightClass: "min-h-[250px]",
    visibilityClass: "hidden md:block",
    maxWidthClass: "mx-auto w-full max-w-[336px]",
  },
  // Tall desktop sidebar (fixed 300×600). Desktop only.
  sidebar: {
    slotKey: "sidebar",
    adFormat: "auto",
    fullWidthResponsive: false,
    fixed: { width: 300, height: 600 },
    minHeightClass: "min-h-[600px]",
    visibilityClass: "hidden lg:block",
    maxWidthClass: "w-[300px]",
  },
  // Inline mobile banner. Mobile only, NEVER sticky (Bottom-Nav stays free).
  mobile: {
    slotKey: "mobile",
    adFormat: "auto",
    fullWidthResponsive: true,
    minHeightClass: "min-h-[100px]",
    visibilityClass: "block sm:hidden",
    maxWidthClass: "mx-auto w-full max-w-[480px]",
  },
  // Native-style in-article unit for text/SEO pages. All viewports.
  "in-article": {
    slotKey: "inArticle",
    adFormat: "fluid",
    fullWidthResponsive: false,
    layout: "in-article",
    minHeightClass: "min-h-[120px]",
    visibilityClass: "block",
    maxWidthClass: "mx-auto w-full max-w-[720px]",
  },
};

/**
 * Localized "Advertisement" label (AdSense policy requires ad areas be clearly
 * labelled). Kept self-contained here — deliberately NOT in the global i18n
 * EXTRA table, so it never participates in the 30-locale coverage hard-gate.
 * Falls back to English for any locale not listed.
 */
const AD_LABELS: Record<string, string> = {
  en: "Advertisement",
  de: "Anzeige",
  fr: "Publicité",
  es: "Publicidad",
  it: "Pubblicità",
  pt: "Publicidade",
  nl: "Advertentie",
  pl: "Reklama",
  ru: "Реклама",
  uk: "Реклама",
  tr: "Reklam",
  ar: "إعلان",
  fa: "تبلیغات",
  he: "פרסומת",
  zh: "广告",
  ja: "広告",
  ko: "광고",
  hi: "विज्ञापन",
  id: "Iklan",
  th: "โฆษณา",
  vi: "Quảng cáo",
  cs: "Reklama",
  sv: "Annons",
  da: "Annonce",
  fi: "Mainos",
  nb: "Annonse",
  no: "Annonse",
  el: "Διαφήμιση",
  ro: "Publicitate",
  hu: "Hirdetés",
  bg: "Реклама",
};

/** Localized ad label for the given locale code (base language, fallback EN). */
export function adLabel(locale?: string): string {
  const base = (locale || "en").toLowerCase().split("-")[0];
  return AD_LABELS[base] ?? AD_LABELS.en;
}

/** The AdSense loader URL for the configured publisher (empty id → empty). */
export function adsenseScriptSrc(): string {
  return ADSENSE_CLIENT_ID
    ? `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`
    : "";
}
