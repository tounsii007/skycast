// Deliberately NOT marked "use client": this module is pulled in through lib/open-meteo.ts,
// which server-only modules (lib/forecast-server.ts, lib/professional.ts, lib/travel.ts) also
// import. The `typeof window` guard in dedupeRequest is what makes it server-safe instead.

/**
 * In-flight request coalescing + a short result window, keyed by request identity.
 *
 * WHY: the dashboard composes many independent cards, and several of them legitimately need
 * the SAME upstream data. Each one owns its own effect and fetches for itself, so a single
 * homepage load issued the same request over and over. Measured on production
 * (weathervio.com, one cold load): 31 calls to /api/*, of which /api/air ran 7×,
 * /api/travel/nearby 6× and /api/briefs 6× — for only two distinct coordinates.
 * `CitySurroundings` and `NearbyCities` both call /api/travel/nearby; `geo-relocalize` and
 * `CommandSearch` both call /api/revgeo; several cards each read /api/air.
 *
 * Every one of those hits a rate-limited upstream (Open-Meteo), which is a direct contributor
 * to the 429s the app has to retry around. Deduping at the fetch layer fixes all of them at
 * once, without making the cards aware of each other or hoisting state into a shared parent.
 *
 * The window is deliberately SHORT (a few seconds): the goal is to collapse the burst of a
 * single page load, not to cache weather data. A later navigation refetches normally.
 */

/** How long a completed result stays reusable. Covers a page-load burst, nothing more. */
const RESULT_TTL_MS = 10_000;

interface Entry {
  promise: Promise<unknown>;
  /** Aborts the shared work — fired only once EVERY caller has dropped out (see `refs`). */
  controller: AbortController;
  /** Live callers still awaiting this entry. Drops to 0 → the shared request is cancelled. */
  refs: number;
  /** Set once the promise settles; until then the entry is "in flight" and always reused. */
  settledAt?: number;
  expiryTimer?: ReturnType<typeof setTimeout>;
}

const entries = new Map<string, Entry>();

/** The DOMException fetch raises on abort — callers' `name === "AbortError"` checks must keep working. */
function abortError(): DOMException {
  return new DOMException("Aborted", "AbortError");
}

/**
 * Give one caller its own view of a SHARED promise, with correct cancellation semantics.
 *
 * The underlying request must not carry any single caller's signal, or the first component to
 * unmount would abort work its siblings are still awaiting (React runs effect cleanups eagerly,
 * so that happens constantly). But it must not become uncancellable either: without reference
 * counting, a caller that aborts leaves the shared request running through its whole retry
 * ladder for nobody — which is exactly the wasted upstream traffic this module exists to remove.
 *
 * So: each caller holds a reference. Aborting rejects that caller immediately and releases its
 * reference; only when the LAST one leaves is the shared request actually aborted.
 */
function attach<T>(key: string, entry: Entry, signal?: AbortSignal): Promise<T> {
  const promise = entry.promise as Promise<T>;
  if (!signal) return promise;
  if (signal.aborted) {
    release(key, entry);
    return Promise.reject(abortError());
  }
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => {
      release(key, entry);
      reject(abortError());
    };
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (v) => {
        signal.removeEventListener("abort", onAbort);
        resolve(v);
      },
      (e) => {
        signal.removeEventListener("abort", onAbort);
        reject(e);
      },
    );
  });
}

/** Drop one caller's reference; cancel and evict the shared request when none remain. */
function release(key: string, entry: Entry): void {
  if (entry.settledAt !== undefined) return; // already finished — nothing to cancel
  entry.refs -= 1;
  if (entry.refs > 0) return;
  entry.controller.abort();
  if (entries.get(key) === entry) entries.delete(key);
}

/**
 * Run `work` once per `key`, sharing it with any concurrent or immediately-following caller.
 * `work` receives an AbortSignal that fires only when every caller has abandoned the request.
 *
 * A REJECTED result is evicted immediately rather than cached: a failure must not be pinned
 * onto every caller for the rest of the window, and the retry logic in the callers (and in
 * open-meteo's getJSON) has to stay able to actually retry.
 */
export function dedupeRequest<T>(
  key: string,
  work: (signal: AbortSignal) => Promise<T>,
  signal?: AbortSignal,
): Promise<T> {
  if (signal?.aborted) return Promise.reject(abortError());
  // HARD SERVER GUARD. This map lives at module scope, which in the browser means "per tab"
  // (exactly what we want) but on the server would mean "shared by every visitor of every
  // request" — one person's coordinates could then be served to the next. Server-side there
  // is no burst to collapse anyway (SSR fetches once), so we simply never dedupe there.
  // NOTE: the caller's own signal is still forwarded. Skipping dedupe must not also skip
  // cancellation — handing `work` a fresh signal here would silently make every server-side
  // request uncancellable.
  if (typeof window === "undefined") return work(signal ?? new AbortController().signal);

  const hit = entries.get(key);
  if (hit && (hit.settledAt === undefined || Date.now() - hit.settledAt < RESULT_TTL_MS)) {
    if (hit.settledAt === undefined) hit.refs += 1;
    return attach<T>(key, hit, signal);
  }
  if (hit?.expiryTimer !== undefined) clearTimeout(hit.expiryTimer);

  const controller = new AbortController();
  const entry: Entry = { promise: undefined as unknown as Promise<unknown>, controller, refs: 1 };
  entry.promise = work(controller.signal).then(
    (v) => {
      entry.settledAt = Date.now();
      if (entries.get(key) === entry) {
        entry.expiryTimer = setTimeout(() => {
          if (entries.get(key) === entry) entries.delete(key);
        }, RESULT_TTL_MS);
      }
      return v;
    },
    (e) => {
      if (entries.get(key) === entry) entries.delete(key); // never cache a failure
      throw e;
    },
  );
  // The shared promise always has an owner, even if every caller detaches via `attach`'s
  // rejection path — without this, a request nobody is awaiting surfaces as an unhandled
  // rejection and (under test) fails the run.
  entry.promise.catch(() => {});
  entries.set(key, entry);
  return attach<T>(key, entry, signal);
}

/**
 * Deduped `fetch` for same-origin API reads. `key` defaults to the URL; pass an explicit one
 * when the request identity includes more than the URL (e.g. a POST body).
 */
export function dedupedFetchJson<T>(
  url: string,
  init?: Omit<RequestInit, "signal"> & { key?: string },
  signal?: AbortSignal,
): Promise<T> {
  const { key, ...rest } = init ?? {};
  return dedupeRequest<T>(
    key ?? url,
    async (inner) => {
      const res = await fetch(url, { ...rest, signal: inner });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return (await res.json()) as T;
    },
    signal,
  );
}

/** Test seam / hard reset (e.g. on locale change, where cached bodies are language-specific). */
export function clearRequestDedupe(): void {
  for (const entry of entries.values()) clearTimeout(entry.expiryTimer);
  entries.clear();
}
