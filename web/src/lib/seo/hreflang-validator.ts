// hreflang + canonical graph validator. With up to 35 languages a single wrong helper
// choice silently breaks thousands of clusters, so this validates the STRUCTURE of a
// hreflang map (Record<hreflang, absoluteUrl>) against a per-page-type policy, plus canonical
// consistency and reciprocity. It is PURE (operates on the cluster maps the site already
// builds via pathHreflang / selfHreflang / localizedHreflang — i18n-seo.ts) so it runs in CI
// and can back the admin dashboard. Live production sampling (fetch → status/redirect) is a
// thin wrapper on top, kept out of this pure core.

import { SEO_LANGS } from "./i18n-seo";
import type { CanonicalPolicy } from "./intent-ownership";

export type HreflangPolicy = "fully-localized" | "english-only" | "regional-localized" | "non-indexable";

export type IssueSeverity = "error" | "warning";

export interface HreflangIssue {
  code: string;
  severity: IssueSeverity;
  message: string;
  source?: string;
  target?: string;
}

export interface ValidateOptions {
  /** The page's own canonical URL (must appear in the cluster and match the locale entry). */
  canonical: string;
  /** Absolute site origin, e.g. "https://weathervio.com" (no trailing slash). */
  siteUrl: string;
  policy: HreflangPolicy;
  /** True if the page is served noindex — such a page must not sit in an indexable cluster. */
  robotsNoindex?: boolean;
}

const isAbsolute = (u: string) => /^https?:\/\//i.test(u);
const hasQueryOrHash = (u: string) => /[?#]/.test(u);
const hasDoubleSlashPath = (u: string) => {
  const afterProto = u.replace(/^https?:\/\//i, "");
  const slash = afterProto.indexOf("/");
  return slash >= 0 && afterProto.slice(slash).includes("//");
};
const originOf = (u: string): string | null => {
  const m = /^(https?:\/\/[^/]+)/i.exec(u);
  return m ? m[1] : null;
};
const isTrailingSlash = (u: string) => {
  const path = u.replace(/^https?:\/\/[^/]+/i, "");
  return path.length > 1 && path.endsWith("/");
};

// hreflang key: "x-default" or a BCP47-ish lang / lang-REGION.
const isValidHreflangKey = (k: string) => k === "x-default" || /^[a-z]{2}(-[a-z]{2})?$/i.test(k);

/** Validate one hreflang cluster + its canonical against the page-type policy. Returns every
 *  issue found (empty = valid). Pure. */
export function validateCluster(cluster: Record<string, string> | null, opts: ValidateOptions): HreflangIssue[] {
  const issues: HreflangIssue[] = [];
  const add = (code: string, severity: IssueSeverity, message: string, target?: string) =>
    issues.push({ code, severity, message, source: opts.canonical, target });

  // Non-indexable pages must NOT advertise a localized cluster.
  if (opts.policy === "non-indexable" || opts.robotsNoindex) {
    if (cluster && Object.keys(cluster).some((k) => k !== "x-default" && k !== "en")) {
      add("NOINDEX_IN_CLUSTER", "error", "A noindex / non-indexable page advertises localized hreflang alternates.");
    }
    return issues;
  }

  if (!cluster || Object.keys(cluster).length === 0) {
    add("EMPTY_CLUSTER", "error", "Indexable page has no hreflang cluster.");
    return issues;
  }

  const keys = Object.keys(cluster);

  // Structural URL checks on every entry.
  for (const [key, url] of Object.entries(cluster)) {
    if (!isValidHreflangKey(key)) add("INVALID_KEY", "error", `Invalid hreflang key "${key}".`, url);
    if (!isAbsolute(url)) add("RELATIVE_URL", "error", `hreflang URL is not absolute: "${url}".`, url);
    else {
      if (!/^https:\/\//i.test(url)) add("NOT_HTTPS", "error", `hreflang URL is not https: "${url}".`, url);
      if (originOf(url) !== opts.siteUrl) add("WRONG_ORIGIN", "error", `hreflang URL origin ≠ ${opts.siteUrl}: "${url}".`, url);
      if (hasQueryOrHash(url)) add("URL_PARAMS", "error", `hreflang URL contains query/hash params: "${url}".`, url);
      if (hasDoubleSlashPath(url)) add("DOUBLE_SLASH", "warning", `hreflang URL has a double slash: "${url}".`, url);
    }
  }

  // x-default + en presence and equality (site convention: both → un-prefixed EN).
  if (!keys.includes("x-default")) add("MISSING_X_DEFAULT", "error", "Cluster is missing x-default.");
  if (!keys.includes("en")) add("MISSING_EN", "error", "Cluster is missing the en entry.");
  if (cluster["x-default"] && cluster.en && cluster["x-default"] !== cluster.en) {
    add("X_DEFAULT_NE_EN", "error", "x-default does not point at the English URL.", cluster["x-default"]);
  }

  // Canonical must be one of the advertised URLs (self-canonical inside the cluster).
  if (!Object.values(cluster).includes(opts.canonical)) {
    add("CANONICAL_NOT_IN_CLUSTER", "error", `Canonical "${opts.canonical}" is not advertised in its own hreflang cluster.`);
  }

  // Trailing-slash consistency across the cluster.
  const slashes = new Set(Object.values(cluster).map(isTrailingSlash));
  if (slashes.size > 1) add("TRAILING_SLASH_MIXED", "warning", "Mixed trailing-slash usage across the cluster.");

  // Policy-specific completeness.
  const localeKeys = keys.filter((k) => k !== "x-default" && k !== "en");
  if (opts.policy === "english-only") {
    if (localeKeys.length > 0)
      add("EXTRA_LOCALES_FOR_EN_ONLY", "error", `English-only page advertises ${localeKeys.length} locale alternate(s) that would not reciprocate.`);
  } else if (opts.policy === "fully-localized") {
    const missing = SEO_LANGS.filter((l) => !keys.includes(l));
    if (missing.length > 0)
      add("INCOMPLETE_LOCALES", "error", `Fully-localized page is missing ${missing.length} locale alternate(s): ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? "…" : ""}.`);
  } else if (opts.policy === "regional-localized") {
    if (localeKeys.length === 0)
      add("NO_LOCALES_FOR_REGIONAL", "warning", "Regional-localized page advertises no locale alternates (behaves as english-only).");
    const unknown = localeKeys.filter((l) => !(SEO_LANGS as readonly string[]).includes(l));
    if (unknown.length > 0) add("UNKNOWN_LOCALE", "error", `Cluster advertises unsupported locale(s): ${unknown.join(", ")}.`);
  }

  return issues;
}

/** Reciprocity: every advertised alternate, when ITS page's cluster is built, must contain
 *  the source URL and be structurally identical. `buildForUrl` returns the cluster the given
 *  URL's page would emit (the site builds identical maps for every page in a cluster, so any
 *  divergence = a misused helper). Returns issues for each non-reciprocal target. Pure. */
export function checkReciprocity(
  cluster: Record<string, string>,
  buildForUrl: (url: string) => Record<string, string> | null,
): HreflangIssue[] {
  const issues: HreflangIssue[] = [];
  const source = cluster.en ?? cluster["x-default"];
  for (const [key, url] of Object.entries(cluster)) {
    if (key === "x-default") continue;
    const back = buildForUrl(url);
    if (!back) {
      issues.push({ code: "TARGET_MISSING_CLUSTER", severity: "error", message: `Alternate ${url} emits no hreflang cluster.`, source, target: url });
      continue;
    }
    if (!Object.values(back).includes(source ?? "")) {
      issues.push({ code: "RECIPROCITY_MISSING", severity: "error", message: `Alternate ${url} does not link back to ${source}.`, source, target: url });
    }
  }
  return issues;
}

/** Map an intent-ownership canonical policy to the expected hreflang policy. */
export function expectedHreflangPolicy(canonical: CanonicalPolicy): HreflangPolicy {
  switch (canonical) {
    case "self":
      return "fully-localized";
    case "consolidate":
      return "regional-localized";
    case "noindex":
      return "non-indexable";
  }
}

/** Convenience: full audit of one route. */
export function auditRoute(
  cluster: Record<string, string> | null,
  opts: ValidateOptions,
  buildForUrl?: (url: string) => Record<string, string> | null,
): HreflangIssue[] {
  const issues = validateCluster(cluster, opts);
  if (cluster && buildForUrl && (opts.policy === "fully-localized" || opts.policy === "regional-localized")) {
    issues.push(...checkReciprocity(cluster, buildForUrl));
  }
  return issues;
}
