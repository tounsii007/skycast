// Last-known-good (stale-while-error) persistence — shared by the data hooks
// (lib/hooks.ts) AND the view components that fetch inline (Outlook, Pro). On a
// successful fetch a caller stores its payload here; on a later failure it serves
// this stale copy (with the original timestamp) instead of blanking to an error,
// so a rate-limited upstream degrades to "slightly old data". localStorage-backed,
// best-effort (never throws), 24h TTL. Keep payloads modest — it writes synchronously.
const LKG_PREFIX = "skycast.lkg:";
const LKG_TTL_MS = 24 * 60 * 60 * 1000; // serve stale up to a day old

/** Read the last-known-good entry for `memKey`, or null when absent, expired, or
 *  unparseable (and when localStorage is unavailable — SSR / privacy mode). */
export function lkgGet<T>(memKey: string): { data: T; ts: number } | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(LKG_PREFIX + memKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: T; ts: number };
    if (typeof parsed?.ts !== "number" || Date.now() - parsed.ts > LKG_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Persist `data` as the last-known-good for `memKey` (stamped with the current
 *  time). Best-effort: quota / serialization / no-localStorage failures are
 *  swallowed so a caching hiccup never breaks the fetch path. */
export function lkgSet<T>(memKey: string, data: T): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(LKG_PREFIX + memKey, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    /* quota / serialization — last-good is best-effort */
  }
}
