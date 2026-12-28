// Last-known-good (stale-while-error) persistence — shared by the data hooks
// (lib/hooks.ts) AND the view components that fetch inline (Outlook, Pro). On a
// successful fetch a caller stores its payload here; on a later failure it serves
// this stale copy (with the original timestamp) instead of blanking to an error,
// so a rate-limited upstream degrades to "slightly old data". localStorage-backed,
// best-effort (never throws), 24h TTL. Keep payloads modest — it writes synchronously.
const LKG_PREFIX = "weathervio.lkg:";
const LKG_TTL_MS = 24 * 60 * 60 * 1000; // serve stale up to a day old

export function isLastKnownGoodTimestamp(value: unknown): value is number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return false;
  const age = Date.now() - value;
  return age >= -60_000 && age <= LKG_TTL_MS;
}

/** Read the last-known-good entry for `memKey`, or null when absent, expired, or
 *  unparseable (and when localStorage is unavailable — SSR / privacy mode). */
export function lkgGet<T>(memKey: string): { data: T; ts: number } | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(LKG_PREFIX + memKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { data: T; ts: number };
    if (!isLastKnownGoodTimestamp(parsed?.ts)) return null;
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

/**
 * Run a fetch with stale-while-error: on success, cache + return `{data, staleTs:null}`;
 * on failure, serve the last-known-good as `{data, staleTs:<original ts>}`; if there is
 * no cache, re-throw so the caller can show its error state. An AbortError (superseded /
 * unmounted request) is re-thrown verbatim and never falls back to stale data.
 * Shared by the inline-fetch views (Outlook, Pro) so they behave like the hooks.
 */
export async function fetchWithLkg<T>(memKey: string, run: () => Promise<T>): Promise<{ data: T; staleTs: number | null }> {
  try {
    const data = await run();
    lkgSet(memKey, data);
    return { data, staleTs: null };
  } catch (e) {
    if ((e as { name?: string } | null)?.name === "AbortError") throw e;
    const cached = lkgGet<T>(memKey);
    if (cached) return { data: cached.data, staleTs: cached.ts };
    throw e;
  }
}
