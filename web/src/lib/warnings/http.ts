// Shared server-side fetch + short-TTL cache for the OFFICIAL warning sources. Every
// upstream feed here is keyless and reached SERVER-SIDE (the feeds lack CORS headers);
// responses are cached briefly to be polite (most advertise a ~5-min cadence) and to
// dedupe across users sharing a country/coordinate. Callers pass an already-bounded
// AbortSignal (the route composes timeout + client-disconnect), so this layer adds no
// timeout of its own.

/** Descriptive User-Agent — DWD / JMA / ECCC / WMO ToS ask automated clients to
 *  identify themselves (some hosts throttle empty/default agents). */
import { extData } from "@/app/api/_upstream";

export const UA = "weathervio-suite (open-source weather app)";

const DEFAULT_TTL = 300_000; // 5 min
const MAX_ENTRIES = 1000; // bound the cache (coordinate-keyed URLs can accumulate)
const store = new Map<string, { at: number; val: string }>();

interface GetOpts {
  ttlMs?: number;
  signal?: AbortSignal;
  accept?: string;
  /** Extra request headers (merged over UA/Accept). */
  headers?: Record<string, string>;
  /** Redirect policy. Defaults to fetch's "follow"; pass "error" for URLs derived from
   *  untrusted feed content (CAP-link deref) so a same-host link can't 30x-redirect to
   *  an internal host and defeat the host allowlist (second-order SSRF). */
  redirect?: RequestRedirect;
}

/** GET `url` as text with a per-URL TTL cache. Throws on non-ok / network error
 *  (callers catch and degrade to []). Only successful bodies are cached. */
export async function cachedText(url: string, opts: GetOpts = {}): Promise<string> {
  const ttl = opts.ttlMs ?? DEFAULT_TTL;
  const hit = store.get(url);
  if (hit && Date.now() - hit.at < ttl) return hit.val;

  // PRIMARY via Java: route the keyless warning feed through the backend's allow-listed
  // /ext/data passthrough when configured, so the Next server never calls the national
  // authority directly. Cache key stays the ORIGINAL url (stable regardless of BACKEND).
  const res = await fetch(extData(url), {
    signal: opts.signal ?? AbortSignal.timeout(8000),
    ...(opts.redirect ? { redirect: opts.redirect } : {}),
    headers: {
      "User-Agent": UA,
      ...(opts.accept ? { Accept: opts.accept } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  const val = await res.text();

  if (store.size >= MAX_ENTRIES) {
    // Cheap eviction: drop the oldest ~10% so the map stays bounded.
    const cutoff = Math.floor(MAX_ENTRIES * 0.1);
    let n = 0;
    for (const k of store.keys()) {
      store.delete(k);
      if (++n >= cutoff) break;
    }
  }
  store.set(url, { at: Date.now(), val });
  return val;
}

/** GET `url` and JSON.parse it (cached as text). Throws on non-ok / bad JSON. */
export async function cachedJson<T>(url: string, opts: GetOpts = {}): Promise<T> {
  return JSON.parse(await cachedText(url, { accept: "application/json", ...opts })) as T;
}

/** Test-only: clear the module cache between cases. */
export function __clearWarnCache(): void {
  store.clear();
}
