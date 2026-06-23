/**
 * Canonical public origin for the deployed app — the single source of truth for
 * absolute URLs in metadata (metadataBase), the sitemap and robots. Overridable
 * per-deployment via NEXT_PUBLIC_SITE_URL; the fallback matches the origin the
 * copilot already advertises as its OpenRouter HTTP-Referer (copilot-providers),
 * so every absolute URL the app emits agrees on one host.
 *
 * No trailing slash — callers append paths (`${SITE_URL}/map`).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://skycast.app"
).replace(/\/$/, "");

/** The brand display name — single source so OG/JSON-LD casing can never drift. */
export const SITE_NAME = "SkyCast";
