// Pure helpers for the per-place "is today's forecast accurate?" feedback signal — a
// lightweight 👍/👎 engagement signal per city page (the kind of interaction signal that
// feeds SEO query-intent). Kept pure so validation + aggregation is unit-tested apart
// from the DB/HTTP layer.

export type Verdict = "accurate" | "off";

/** Normalize a raw verdict to the canonical value, or null for junk. */
export function normalizeVerdict(raw: unknown): Verdict | null {
  const s = String(raw ?? "").toLowerCase().trim();
  if (s === "accurate" || s === "up" || s === "yes" || s === "1") return "accurate";
  if (s === "off" || s === "down" || s === "no" || s === "0" || s === "inaccurate") return "off";
  return null;
}

/** A place slug is a short lowercase kebab token — reject anything else. */
export function isValidSlug(slug: unknown): slug is string {
  return typeof slug === "string" && /^[a-z0-9-]{1,80}$/.test(slug);
}

/** An ISO-3166 alpha-2 country code (uppercased) or "". */
export function normalizeCc(raw: unknown): string {
  const s = String(raw ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(s) ? s : "";
}

/** Percentage of "accurate" votes, or null when there are none. */
export function accuracyPct(accurate: number, off: number): number | null {
  const total = accurate + off;
  if (total <= 0) return null;
  return Math.round((accurate / total) * 100);
}
