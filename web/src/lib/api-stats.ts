// ─────────────────────────────────────────────────────────────────────────────
// Per-endpoint API call counters — performant, high-volume safe.
//
// DESIGN (why this shape):
//   • Each API route is wrapped with `withApiCounter("<endpoint>", "<METHOD>", h)`.
//     The wrapper records ONE in-memory increment per call — O(1), no I/O on the
//     request path, so it adds ~nothing to latency even for the hottest routes
//     (e.g. /api/tiles serves map tiles at high QPS).
//   • Counts are kept as BigInt in memory and BIGINT in Postgres, so they never
//     overflow (a JS number loses integer precision past 2^53 ≈ 9e15; BigInt/BIGINT
//     go to 9.2e18 — effectively unbounded for call counters).
//   • A batched background flush (every FLUSH_MS, or early once a bucket crosses
//     FLUSH_THRESHOLD) folds the in-memory deltas into Postgres with an additive
//     UPSERT. So N server instances each flush their own delta and the DB row is the
//     true global total — correct across horizontal scaling, no per-request DB write.
//   • On a flush failure (DB blip) the snapshot is merged back into `pending`, so no
//     counts are lost; counting is always best-effort and NEVER throws into a request.
//
// SERVER-ONLY: imports the pg pool. Never import from a "use client" module.
// ─────────────────────────────────────────────────────────────────────────────
import { query } from "./db/pool";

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
let tableReady = false;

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

async function ensureTable(): Promise<void> {
  if (tableReady) return;
  await query(`
    CREATE TABLE IF NOT EXISTS api_stats (
      endpoint     TEXT        NOT NULL,
      method       TEXT        NOT NULL,
      call_count   BIGINT      NOT NULL DEFAULT 0,
      err_count    BIGINT      NOT NULL DEFAULT 0,
      total_ms     BIGINT      NOT NULL DEFAULT 0,
      first_called TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_called  TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (endpoint, method)
    )
  `);
  await query(`
    CREATE TABLE IF NOT EXISTS view_stats (
      view       TEXT        PRIMARY KEY,
      hit_count  BIGINT      NOT NULL DEFAULT 0,
      first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  tableReady = true;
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

/**
 * Fold all in-memory deltas into Postgres with an additive UPSERT, then clear them.
 * Safe to call concurrently (guarded) and on demand. On error, deltas are restored.
 */
export async function flush(): Promise<void> {
  if (flushing || (pending.size === 0 && pendingViews.size === 0)) return;
  flushing = true;
  // Snapshot then clear, so increments arriving mid-flush accumulate into a fresh map.
  const snapshot = [...pending.entries()];
  const viewSnapshot = [...pendingViews.entries()];
  pending.clear();
  pendingViews.clear();
  try {
    await ensureTable();
    for (const [k, d] of snapshot) {
      const i = k.indexOf(SEP);
      const endpoint = k.slice(0, i);
      const method = k.slice(i + 1);
      await query(
        `INSERT INTO api_stats (endpoint, method, call_count, err_count, total_ms, last_called)
           VALUES ($1, $2, $3, $4, $5, to_timestamp($6 / 1000.0))
         ON CONFLICT (endpoint, method) DO UPDATE SET
           call_count  = api_stats.call_count + EXCLUDED.call_count,
           err_count   = api_stats.err_count  + EXCLUDED.err_count,
           total_ms    = api_stats.total_ms   + EXCLUDED.total_ms,
           last_called = GREATEST(api_stats.last_called, EXCLUDED.last_called)`,
        [endpoint, method, d.calls.toString(), d.errs.toString(), Math.round(d.totalMs), d.last],
      );
    }
    for (const [view, d] of viewSnapshot) {
      await query(
        `INSERT INTO view_stats (view, hit_count, last_seen)
           VALUES ($1, $2, to_timestamp($3 / 1000.0))
         ON CONFLICT (view) DO UPDATE SET
           hit_count = view_stats.hit_count + EXCLUDED.hit_count,
           last_seen = GREATEST(view_stats.last_seen, EXCLUDED.last_seen)`,
        [view, d.hits.toString(), d.last],
      );
    }
  } catch (e) {
    // DB unavailable — merge both snapshots back so no counts are lost; retry next tick.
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
    for (const [view, d] of viewSnapshot) {
      const cur = pendingViews.get(view);
      if (cur) {
        cur.hits += d.hits;
        cur.last = Math.max(cur.last, d.last);
      } else {
        pendingViews.set(view, d);
      }
    }
    console.warn(`[api-stats] flush deferred: ${(e as Error).message}`);
  } finally {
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

interface DbRow {
  endpoint: string;
  method: string;
  call_count: string;
  err_count: string;
  total_ms: string;
  first_called: Date | string | null;
  last_called: Date | string | null;
}

/**
 * Full statistics, per endpoint+method, plus aggregate totals. Force-flushes pending
 * in-memory deltas first so the numbers are current to the moment of the call.
 */
export async function getStats(): Promise<{
  generatedAt: string;
  totals: { calls: string; errors: string; endpoints: number };
  endpoints: EndpointStat[];
}> {
  await flush().catch(() => {});
  await ensureTable().catch(() => {});
  const rows = await query<DbRow>(
    `SELECT endpoint, method, call_count, err_count, total_ms, first_called, last_called
       FROM api_stats
      ORDER BY call_count DESC, endpoint ASC`,
  );

  let totalCalls = BigInt(0);
  let totalErrors = BigInt(0);
  const endpoints: EndpointStat[] = rows.map((r) => {
    const calls = BigInt(r.call_count);
    const errors = BigInt(r.err_count);
    const totalMs = BigInt(r.total_ms);
    totalCalls += calls;
    totalErrors += errors;
    const asIso = (v: Date | string | null) => (v == null ? null : new Date(v).toISOString());
    return {
      endpoint: r.endpoint,
      method: r.method,
      calls: calls.toString(),
      errors: errors.toString(),
      errorRate: calls > BigInt(0) ? Number(errors) / Number(calls) : 0,
      avgMs: calls > BigInt(0) ? Math.round(Number(totalMs) / Number(calls)) : 0,
      firstCalled: asIso(r.first_called),
      lastCalled: asIso(r.last_called),
    };
  });

  return {
    generatedAt: new Date().toISOString(),
    totals: { calls: totalCalls.toString(), errors: totalErrors.toString(), endpoints: endpoints.length },
    endpoints,
  };
}

export interface ViewStat {
  view: string;
  hits: string; // BIGINT as string
  share: number; // 0..1 of all view hits
  firstSeen: string | null;
  lastSeen: string | null;
}

interface ViewRow {
  view: string;
  hit_count: string;
  first_seen: Date | string | null;
  last_seen: Date | string | null;
}

/**
 * Frontend view statistics — which screens are most visited (session-independent).
 * Force-flushes pending hits first so the numbers are current.
 */
export async function getViewStats(): Promise<{
  generatedAt: string;
  totals: { hits: string; views: number };
  views: ViewStat[];
}> {
  await flush().catch(() => {});
  await ensureTable().catch(() => {});
  const rows = await query<ViewRow>(
    `SELECT view, hit_count, first_seen, last_seen FROM view_stats ORDER BY hit_count DESC, view ASC`,
  );
  let total = BigInt(0);
  for (const r of rows) total += BigInt(r.hit_count);
  const asIso = (v: Date | string | null) => (v == null ? null : new Date(v).toISOString());
  const views: ViewStat[] = rows.map((r) => {
    const hits = BigInt(r.hit_count);
    return {
      view: r.view,
      hits: hits.toString(),
      share: total > BigInt(0) ? Number(hits) / Number(total) : 0,
      firstSeen: asIso(r.first_seen),
      lastSeen: asIso(r.last_seen),
    };
  });
  return {
    generatedAt: new Date().toISOString(),
    totals: { hits: total.toString(), views: views.length },
    views,
  };
}
