import {
  ADS_ENABLED,
  ADSENSE_CLIENT_ID,
  ADSENSE_SLOTS,
  AD_FORMAT,
  type AdFormat,
  type AdPageType,
  type AdViewport,
} from "./adConfig";

export interface AdGate {
  /** Which ad format is being considered (gates on its slot id). */
  format?: AdFormat;
  /** Page family — for the per-view allow-list. */
  pageType?: AdPageType;
  /** Current viewport bucket — for viewport-specific suppression. */
  viewport?: AdViewport;
  /** Semantic slot position, e.g. "after-hourly", "before-footer". */
  position?: string;
  /** Premium users never see ads. Defaults to false. */
  isPremium?: boolean;
  /**
   * Page-level monetizability (see AdsAllowedContext). A THIN long-tail page
   * (below the index/value gate) passes `false` so no ad renders on it, even
   * when ads are globally enabled — the "monetize only what we index" rule.
   * Defaults to allowed (undefined → not thin).
   */
  adsAllowed?: boolean;
}

/**
 * The SINGLE decision point for whether an ad may render. Conservative: any
 * failing check returns false (fail-closed). Env + premium + slot gating is
 * live now; the page/position allow-list is permissive by default and gets the
 * real per-view matrix in iteration 2 (when ads are actually placed).
 *
 *   shouldShowAds({ pageType: "city-weather", viewport: "desktop", position: "after-hourly" })
 */
export function shouldShowAds(gate: AdGate = {}): boolean {
  // 1. Premium users: never (forward-compatible — see usePremium()).
  if (gate.isPremium) return false;

  // 1b. Thin long-tail pages opt out of ads entirely (AdSense low-value-content
  //     policy). Only an EXPLICIT false suppresses — undefined stays allowed.
  if (gate.adsAllowed === false) return false;

  // 2. Master switch (NEXT_PUBLIC_WEATHERVIO_ADS_ENABLED).
  if (!ADS_ENABLED) return false;

  // 3. Publisher id must be configured.
  if (!ADSENSE_CLIENT_ID) return false;

  // 4. If a format is named, its slot id must exist.
  if (gate.format) {
    const slot = ADSENSE_SLOTS[AD_FORMAT[gate.format].slotKey];
    if (!slot) return false;
  }

  // 5. Page-type allow-list (none blocked yet; iteration 2 may restrict).
  if (gate.pageType && BLOCKED_PAGE_TYPES.has(gate.pageType)) return false;

  // 6. Position allow-list (none blocked yet).
  if (gate.position && BLOCKED_POSITIONS.has(gate.position)) return false;

  return true;
}

/** Page families where ads are globally suppressed. Empty for now. */
const BLOCKED_PAGE_TYPES = new Set<AdPageType>([]);

/** Named positions where ads are globally suppressed. Empty for now. */
const BLOCKED_POSITIONS = new Set<string>([]);

/**
 * Whether a given format is fully CONFIGURED (ignores premium/position) — used by
 * the components to decide between a live ad and the dev placeholder.
 */
export function isAdFormatConfigured(format: AdFormat): boolean {
  return ADS_ENABLED && Boolean(ADSENSE_CLIENT_ID) && Boolean(ADSENSE_SLOTS[AD_FORMAT[format].slotKey]);
}
