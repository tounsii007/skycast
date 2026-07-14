// Core Web Vitals segmentation dimensions. The existing WebVitals reporter sends a metric to
// gtag; this builds the DIMENSION set to slice those metrics by (route family, locale, device,
// ads, consent, cache, provider, hydration…) so regressions can be localized to a surface.
// Privacy is enforced HERE: no PII, no precise coordinates, no user ids — a guard drops/flags
// anything that looks like it. Pure module.

export interface VitalsContext {
  routeFamily?: string;
  locale?: string;
  /** COARSE only — ISO country code, never coordinates. */
  country?: string;
  deviceClass?: "mobile" | "tablet" | "desktop";
  connectionType?: string; // effectiveType: "4g" | "3g" | …
  adsEnabled?: boolean;
  consentState?: "granted" | "denied" | "unknown";
  cacheStatus?: "HIT" | "MISS" | "unknown";
  dataProvider?: string; // "open-meteo" | "metno"
  navigationType?: string; // "navigate" | "reload" | "back_forward"
  mapLoaded?: boolean;
  hydrationMode?: string;
}

export type VitalsDimensions = Record<string, string | number | boolean>;

// Keys we must never emit (identifiers) + value patterns that look like PII / precise geo.
const FORBIDDEN_KEYS = /(^|_)(id|uid|user|email|name|lat|lon|lng|latitude|longitude|coord|ip)($|_)/i;
// Normalize camelCase → snake so "userId"/"latValue" are caught by the boundary-anchored test.
const isForbiddenKey = (k: string) => FORBIDDEN_KEYS.test(k.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase());
const looksLikeEmail = (v: string) => /@/.test(v) && /\.[a-z]{2,}/i.test(v);
const looksLikePreciseCoord = (v: string) => /-?\d{1,3}\.\d{3,}/.test(v); // 3+ decimals → precise geo

/** Whether a value would leak PII / precise location if reported. */
export function isUnsafeValue(v: unknown): boolean {
  if (typeof v !== "string") return false;
  return looksLikeEmail(v) || looksLikePreciseCoord(v);
}

/** Derive a coarse route family from a pathname for segmentation (broader than the SEO page
 *  types — includes home, hubs, legal). Locale prefix is stripped. */
export function routeFamilyFromPath(pathname: string): string {
  const seg = pathname.replace(/^\/[a-z]{2}(-[a-z]{2})?(?=\/|$)/i, "").split("/").filter(Boolean)[0];
  return seg ?? "home";
}

/** Build the sanitized dimension set. Drops undefined values, drops any forbidden key, and
 *  drops (does not throw on) any value that looks like PII/precise geo. */
export function buildVitalsDimensions(ctx: VitalsContext): VitalsDimensions {
  const out: VitalsDimensions = {};
  for (const [k, v] of Object.entries(ctx)) {
    if (v === undefined || v === null) continue;
    if (isForbiddenKey(k)) continue; // never emit identifier-ish keys
    if (isUnsafeValue(v)) continue; // never emit PII / precise coords
    out[k] = v as string | number | boolean;
  }
  return out;
}

/** CI/self-check: which dimensions (if any) violate the privacy rules. Empty = safe. */
export function auditVitalsDimensions(dims: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const [k, v] of Object.entries(dims)) {
    if (isForbiddenKey(k)) problems.push(`forbidden key: ${k}`);
    if (isUnsafeValue(v)) problems.push(`unsafe value at ${k}`);
  }
  return problems;
}
