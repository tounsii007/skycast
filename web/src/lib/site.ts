/**
 * A configured value, or `undefined` when the variable is absent OR present-but-blank.
 *
 * `??` alone is not enough here and the difference is load-bearing. `NEXT_PUBLIC_*` is
 * substituted at BUILD time, and a Docker `ARG X=` / compose `${X:-}` sets the variable to the
 * EMPTY STRING rather than leaving it unset — so `process.env.NEXT_PUBLIC_SITE_URL ?? fallback`
 * would compile to `""` on every default build and take the whole site's absolute URLs
 * (canonical, hreflang, sitemap, JSON-LD @id) down with it. Blank means "not configured".
 */
function configured(raw: string | undefined): string | undefined {
  const v = (raw ?? "").trim();
  return v.length ? v : undefined;
}

/**
 * Canonical public origin for the deployed app — the single source of truth for
 * absolute URLs in metadata (metadataBase), the sitemap and robots. Overridable
 * per-deployment via NEXT_PUBLIC_SITE_URL; the fallback matches the origin the
 * copilot already advertises as its OpenRouter HTTP-Referer (copilot-providers),
 * so every absolute URL the app emits agrees on one host.
 *
 * No trailing slash — callers append paths (`${SITE_URL}/weather-map`).
 */
/**
 * Normalize a configured origin. In production an http:// public origin is a
 * misconfiguration, not a choice: canonical/hreflang/sitemap would advertise
 * http URLs that nginx 301s to https, splitting indexing signals (observed in
 * the search index for compare pages). Upgrade it instead of shipping it.
 * Localhost stays http so local previews keep working.
 */
export function normalizeSiteUrl(raw: string, nodeEnv: string | undefined): string {
  const trimmed = raw.trim().replace(/\/$/, "");
  if (nodeEnv !== "production") return trimmed;
  return trimmed.replace(/^http:\/\/(?!(?:localhost|127\.0\.0\.1)(?::|\/|$))/i, "https://");
}

export const SITE_URL = normalizeSiteUrl(
  configured(process.env.NEXT_PUBLIC_SITE_URL) ?? "https://weathervio.com",
  process.env.NODE_ENV,
);

/** The brand display name — single source so OG/JSON-LD casing can never drift. */
export const SITE_NAME = "Weathervio";

// ── Operator / legal details (imprint, privacy, contact) ─────────────────────
// Single source of truth for the legal pages. Override per deployment via env so
// the real, legally-required details can be set without code changes. The address
// is intentionally empty by default — set NEXT_PUBLIC_SITE_ADDRESS to a real postal
// address before going live (a German §5 DDG imprint legally requires one).
export const SITE_OPERATOR = configured(process.env.NEXT_PUBLIC_SITE_OPERATOR) ?? "Weathervio";
export const SITE_CONTACT_EMAIL = configured(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "contact@weathervio.com";
export const SITE_ADDRESS = configured(process.env.NEXT_PUBLIC_SITE_ADDRESS) ?? "";

/** Public brand profiles (X/Twitter, Facebook, LinkedIn, Wikidata, …) for the
 *  Organization `sameAs` — the strongest lever for a Google Knowledge Panel /
 *  entity match. Set NEXT_PUBLIC_SITE_SAMEAS to a comma-separated list of profile
 *  URLs; empty by default so NO invented profile is ever advertised. */
export const SITE_SAME_AS = (process.env.NEXT_PUBLIC_SITE_SAMEAS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => /^https?:\/\//.test(s));
