// Search-engine site-ownership verification tokens (Google Search Console + Bing
// Webmaster) for the root metadata. Read from env and TRIMMED — a token pasted into
// .env commonly carries a trailing newline / stray spaces, which would otherwise emit a
// broken <meta> value and fail verification. Empty/whitespace-only → omitted entirely
// (never emit a blank verification tag). Server-only metadata, so env access is real.
import type { Metadata } from "next";

function trimmedEnv(raw: string | undefined): string | undefined {
  const v = (raw ?? "").trim();
  return v.length ? v : undefined;
}

/** The `verification` block for Next's Metadata — only present keys for configured
 *  engines. Returns `{}` when nothing is set (Next then emits no verification tags). */
export function siteVerification(): NonNullable<Metadata["verification"]> {
  const google = trimmedEnv(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
  const bing = trimmedEnv(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);
  const out: NonNullable<Metadata["verification"]> = {};
  if (google) out.google = google;
  if (bing) out.other = { "msvalidate.01": bing };
  return out;
}
