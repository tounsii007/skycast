import { adConfig } from "./adConfig";

// Single decision point for whether an ad MAY occupy a given position. Keep all policy here
// so placement stays declarative in the views. This is the POLICY gate (enabled? premium?
// page/position allowed?); AdUnit additionally decides real-ad-vs-dev-placeholder from the
// env/slot state (see canServeRealAd). Deliberately conservative + easy to extend.

export type AdViewport = "mobile" | "tablet" | "desktop";

export type AdPageType =
  | "overview" | "city-weather" | "compare" | "maps" | "country" | "travel"
  | "air" | "pollen" | "climate" | "forecast" | "trends" | "aviation"
  | "severe" | "best-weather" | "country-list" | "generic";

export interface AdContext {
  pageType?: AdPageType;
  /** Optional hint. Prefer CSS (responsive classes) for show/hide to avoid hydration issues. */
  viewport?: AdViewport;
  /** Free-form marker like "after-hourly", "before-footer" — for future per-position rules. */
  position?: string;
  /** Pass true to suppress ads for a paying user (see isPremiumUser for the global default). */
  isPremium?: boolean;
}

// Pages where ads are never shown (kept empty for now; e.g. add "severe" if warnings should
// stay ad-free entirely — currently we only avoid placing ads BETWEEN warning cards).
const DENIED_PAGES = new Set<AdPageType>([]);

// Position markers that must never carry an ad, regardless of page (safety-critical areas).
const DENIED_POSITIONS = new Set<string>([
  "hero", "over-map", "in-map", "over-nav", "over-bottom-nav", "between-warnings",
]);

/**
 * Whether an ad may render for this context. Real vs. placeholder rendering is resolved by
 * AdUnit. Order of checks mirrors the requested logic: enabled → premium → page → position.
 */
export function shouldShowAds(ctx: AdContext = {}): boolean {
  if (!adConfig.enabled) return false;                     // ENV master switch off
  if (ctx.isPremium || isPremiumUser()) return false;      // paying users: no ads
  if (ctx.pageType && DENIED_PAGES.has(ctx.pageType)) return false;
  if (ctx.position && DENIED_POSITIONS.has(ctx.position)) return false;
  return true;
}

/**
 * Global premium check. No auth/subscription system exists yet, so this returns false today.
 * When one is added, wire it here (or pass ctx.isPremium at the call site) — a single change
 * then hides ads for every paying user everywhere.
 *
 *   e.g.  return getCurrentUser()?.subscription === "premium";
 */
export function isPremiumUser(): boolean {
  return false;
}
