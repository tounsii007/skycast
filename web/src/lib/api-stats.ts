// ─────────────────────────────────────────────────────────────────────────────
// Per-endpoint API call counters — performant, high-volume safe.
//
// DESIGN (why this shape):
//   • Each API route is wrapped with `withApiCounter("<endpoint>", "<METHOD>", h)`.
//     The wrapper records ONE in-memory increment per call — O(1), no I/O on the
//     request path, so it adds ~nothing to latency even for the hottest routes
//     (e.g. /api/tiles serves map tiles at high QPS).
//   • Counts are kept as BigInt in memory (a JS number loses integer precision past
//     2^53 ≈ 9e15) and BIGINT in Postgres, so they never overflow.
//   • A batched background flush (every FLUSH_MS, or early once a bucket crosses
//     FLUSH_THRESHOLD) folds the in-memory deltas into the Java telemetry store with
//     an additive UPSERT. So N server instances each flush their own delta and the DB
//     row is the true global total — correct across horizontal scaling, no per-request
//     DB write.
//   • On a flush failure (backend blip) the snapshot is merged back into `pending`, so
//     no counts are lost; counting is always best-effort and NEVER throws into a request.
//
// JAVA-ONLY: writes/reads go exclusively through the Java backend (lib/api/stats →
// /api/v1/stats/*). The Next.js tier holds NO Postgres connection. SERVER-ONLY — never
// import from a "use client" module.
// ─────────────────────────────────────────────────────────────────────────────
import {
  recordApiStats,
  recordViewStats,
  getApiStats,
  getViewStats as getViewStatsApi,
  type ApiDeltaJson,
  type ViewDeltaJson,
} from "./api/stats";

type Delta = { calls: bigint; errs: bigint; totalMs: number; last: number };

/** key = `${endpoint}\t${method}` so GET and POST on the same path count separately. */
const pending = new Map<string, Delta>();
const SEP = "\t";

/** Frontend view hits — `view` is a normalized screen name (e.g. "weather", "map"). */
type ViewDelta = { hits: bigint; last: number };
const pendingViews = new Map<string, ViewDelta>();

const FLUSH_MS = 10_000; // background flush cadence
const FLUSH_THRESHOLD = BigInt(500); // flush early if any single bucket gets this hot between ticks

let flushTimer: ReturnType<typeof setInterval> | null = null;
let flushing = false;

function bucket(k: string): Delta {
  let d = pending.get(k);
  if (!d) {
    d = { calls: BigInt(0), errs: BigInt(0), totalMs: 0, last: 0 };
    pending.set(k, d);
  }
  return d;
}

function ensureTimer(): void {
  if (flushTimer) return;
  flushTimer = setInterval(() => void flush(), FLUSH_MS);
  // Don't keep the process alive solely for the flush timer; the HTTP server keeps
  // it alive while serving, and getStats() force-flushes before reading.
  flushTimer.unref?.();
}

/**
 * Record a single API call. Hot path — synchronous, allocation-light, never throws.
 * `ok=false` (status ≥ 500 or a thrown handler) increments the error counter.
 */
export function recordApiCall(endpoint: string, method: string, ok: boolean, ms: number): void {
  const d = bucket(endpoint + SEP + method);
  d.calls += BigInt(1);
  if (!ok) d.errs += BigInt(1);
  d.totalMs += ms;
  d.last = Date.now();
  ensureTimer();
  if (d.calls >= FLUSH_THRESHOLD) void flush();
}

/**
 * Record one frontend view hit (every page view, session-independent). Hot path —
 * synchronous, never throws. `view` is a normalized screen name.
 */
export function recordView(view: string): void {
  let d = pendingViews.get(view);
  if (!d) {
    d = { hits: BigInt(0), last: 0 };
    pendingViews.set(view, d);
  }
  d.hits += BigInt(1);
  d.last = Date.now();
  ensureTimer();
  if (d.hits >= FLUSH_THRESHOLD) void flush();
}

/** Merge a failed api snapshot back into `pending` (additive), so no counts are lost. */
function restoreApi(snapshot: Array<[string, Delta]>): void {
  for (const [k, d] of snapshot) {
    const cur = pending.get(k);
    if (cur) {
      cur.calls += d.calls;
      cur.errs += d.errs;
      cur.totalMs += d.totalMs;
      cur.last = Math.max(cur.last, d.last);
    } else {
      pending.set(k, d);
    }
  }
}

/** Merge a failed view snapshot back into `pendingViews` (additive). */
function restoreViews(snapshot: Array<[string, ViewDelta]>): void {
  for (const [view, d] of snapshot) {
    const cur = pendingViews.get(view);
    if (cur) {
      cur.hits += d.hits;
      cur.last = Math.max(cur.last, d.last);
    } else {
      pendingViews.set(view, d);
    }
  }
}

/**
 * Fold all in-memory deltas into the Java telemetry store with an additive UPSERT, then
 * clear them. Safe to call concurrently (guarded) and on demand. On failure the deltas are
 * restored so the next tick retries them — flushing is best-effort and never throws.
 */
export async function flush(): Promise<void> {
  if (flushing || (pending.size === 0 && pendingViews.size === 0)) return;
  flushing = true;
  // Snapshot then clear, so increments arriving mid-flush accumulate into a fresh map.
  const snapshot = [...pending.entries()];
  const viewSnapshot = [...pendingViews.entries()];
  pending.clear();
  pendingViews.clear();
  let apiOk = true;
  let viewOk = true;
  try {
    if (snapshot.length) {
      const rows: ApiDeltaJson[] = snapshot.map(([k, d]) => {
        const i = k.indexOf(SEP);
        return {
          endpoint: k.slice(0, i),
          method: k.slice(i + 1),
          calls: Number(d.calls),
          errs: Number(d.errs),
          totalMs: Math.round(d.totalMs),
          last: d.last,
        };
      });
      apiOk = await recordApiStats(rows);
    }
    if (viewSnapshot.length) {
      const rows: ViewDeltaJson[] = viewSnapshot.map(([view, d]) => ({ view, hits: Number(d.hits), last: d.last }));
      viewOk = await recordViewStats(rows);
    }
  } catch {
    apiOk = false;
    viewOk = false;
  } finally {
    // Backend unavailable — merge each unsent snapshot back so no counts are lost; retry next tick.
    if (!apiOk) restoreApi(snapshot);
    if (!viewOk) restoreViews(viewSnapshot);
    if (!apiOk || !viewOk) console.warn("[api-stats] flush deferred: telemetry backend unavailable");
    flushing = false;
  }
}

/**
 * Wrap a route handler so every invocation is counted (by endpoint + method).
 * Records the call AFTER the handler resolves, capturing status and duration; a
 * thrown handler is counted as an error and re-thrown unchanged.
 */
export function withApiCounter<A extends unknown[]>(
  endpoint: string,
  method: string,
  handler: (...args: A) => Promise<Response> | Response,
): (...args: A) => Promise<Response> {
  return async (...args: A): Promise<Response> => {
    const t0 = Date.now();
    try {
      const res = await handler(...args);
      recordApiCall(endpoint, method, res.status < 500, Date.now() - t0);
      return res;
    } catch (err) {
      recordApiCall(endpoint, method, false, Date.now() - t0);
      throw err;
    }
  };
}

export interface EndpointStat {
  endpoint: string;
  method: string;
  calls: string; // BIGINT as string — never lose precision for very high counts
  errors: string;
  errorRate: number; // 0..1
  avgMs: number;
  firstCalled: string | null;
  lastCalled: string | null;
}

/**
 * Full statistics, per endpoint+method, plus aggregate totals. Force-flushes pending
 * in-memory deltas first so the numbers are current to the moment of the call. Reads come
 * solely from the Java store; a backend outage throws (the route surfaces 503) — there is
 * no Postgres fallback.
 */
export async function getStats(): Promise<{
  generatedAt: string;
  totals: { calls: string; errors: string; endpoints: number };
  endpoints: EndpointStat[];
}> {
  await flush().catch(() => {});
  const j = await getApiStats();
  if (!j) throw new Error("telemetry backend unavailable");
  return j;
}

export interface ViewStat {
  view: string;
  hits: string; // BIGINT as string
  share: number; // 0..1 of all view hits
  firstSeen: string | null;
  lastSeen: string | null;
}

/**
 * Frontend view statistics — which screens are most visited (session-independent).
 * Force-flushes pending hits first so the numbers are current. Java-only; throws on outage.
 */
export async function getViewStats(): Promise<{
  generatedAt: string;
  totals: { hits: string; views: number };
  views: ViewStat[];
}> {
  await flush().catch(() => {});
  const j = await getViewStatsApi();
  if (!j) throw new Error("telemetry backend unavailable");
  return j;
}
