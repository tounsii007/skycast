// Pure helpers for the per-place "is today's forecast accurate?" feedback signal.
// A lightweight user-generated engagement signal (👍/👎) per city page — the kind of
// interaction signal Google reads for query intent (see the SEO analysis). Kept pure so
// the validation + aggregation is unit-tested independently of the DB/HTTP layer.

export type Verdict = "accurate" | "off";

/** Normalize a raw verdict from the beacon body to the canonical value, or null when it
 *  isn't a recognized vote (so the endpoint can reject junk without throwing). */
export function normalizeVerdict(raw: unknown): Verdict | null {
  const s = String(raw ?? "").toLowerCase().trim();
  if (s === "accurate" || s === "up" || s === "yes" || s === "1") return "accurate";
  if (s === "off" || s === "down" || s === "no" || s === "0" || s === "inaccurate") return "off";
  return null;
}

/** A place slug is a short lowercase kebab token — reject anything else so a vote can't
 *  be smuggled against an arbitrary key. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && /^[a-z0-9-]{1,80}$/.test(slug);
}

/** An ISO-3166 alpha-2 country code (uppercased), or "" — we store it for per-country
 *  rollups but never require it. */
export function normalizeCc(raw: unknown): string {
  const s = String(raw ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(s) ? s : "";
}

/** Percentage of "accurate" votes, or null when there are no votes yet (so the UI can
 *  hide the score rather than show a meaningless 0%). */
export function accuracyPct(accurate: number, off: number): number | null {
  const total = accurate + off;
  if (total <= 0) return null;
  return Math.round((accurate / total) * 100);
}

export const MIN_FEEDBACK_PERCENT_VOTES = 20;

/** Display counts for small samples without suggesting a reliable percentage. */
export function feedbackSummary(accurate: unknown, off: unknown) {
  if (typeof accurate !== "number" || typeof off !== "number" ||
      !Number.isSafeInteger(accurate) || !Number.isSafeInteger(off) || accurate < 0 || off < 0) return null;
  const total = accurate + off;
  if (!Number.isSafeInteger(total) || total === 0) return null;
  return { accurate, off, total, pct: total >= MIN_FEEDBACK_PERCENT_VOTES ? accuracyPct(accurate, off) : null };
}
