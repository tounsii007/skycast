/**
 * Canonical public origin for the deployed app — the single source of truth for
 * absolute URLs in metadata (metadataBase), the sitemap and robots. Overridable
 * per-deployment via NEXT_PUBLIC_SITE_URL; the fallback matches the origin the
 * copilot already advertises as its OpenRouter HTTP-Referer (copilot-providers),
 * so every absolute URL the app emits agrees on one host.
 *
 * No trailing slash — callers append paths (`${SITE_URL}/weather-map`).
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://weathervio.com"
).replace(/\/$/, "");

/** The brand display name — single source so OG/JSON-LD casing can never drift. */
export const SITE_NAME = "Weathervio";

// ── Operator / legal details (imprint, privacy, contact) ─────────────────────
// Single source of truth for the legal pages. Override per deployment via env so
// the real, legally-required details can be set without code changes. The address
// is intentionally empty by default — set NEXT_PUBLIC_SITE_ADDRESS to a real postal
// address before going live (a German §5 TMG imprint legally requires one).
export const SITE_OPERATOR = process.env.NEXT_PUBLIC_SITE_OPERATOR ?? "Weathervio";
export const SITE_CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "abderrahmen.ridha@gmail.com";
export const SITE_ADDRESS = process.env.NEXT_PUBLIC_SITE_ADDRESS ?? "";

/** Public brand profiles (X/Twitter, Facebook, LinkedIn, Wikidata, …) for the
 *  Organization `sameAs` — the strongest lever for a Google Knowledge Panel /
 *  entity match. Set NEXT_PUBLIC_SITE_SAMEAS to a comma-separated list of profile
 *  URLs; empty by default so NO invented profile is ever advertised. */
export const SITE_SAME_AS = (process.env.NEXT_PUBLIC_SITE_SAMEAS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter((s) => /^https?:\/\//.test(s));
