import "server-only";
// Shared, hardened wrapper for SERVER-SIDE upstream weather fetches on the SSR/ISR render
// path (the /weather, /best-time-to-visit, /climate … pages that call forecast-server +
// climate-server). Three defences, all learned from the production latency audit:
//
//   1. TIGHT WALL-CLOCK TIMEOUT — the audit found ~30 s stalls (Open-Meteo free-tier 429s +
//      slow multi-decade ERA5 pulls) that blocked the Next process to the point that even a
//      static /robots.txt timed out and nginx returned 504. Capping a single call at ~4.5 s
//      (archive pulls at ~6 s) turns a stall into a fast fallback (MET Norway / graceful null)
//      long before nginx's read timeout, so one slow upstream can never wedge the tier.
//
//   2. PER-PROCESS CONCURRENCY LIMIT — Java and Postgres scaled cleanly under load; the Next
//      tier was the bottleneck. An unbounded burst of parallel upstream fetches (each holding a
//      socket and later parsing a large JSON body on the single main thread) is what saturated
//      the container. A bounded semaphore lets excess callers queue; a caller whose queue-wait
//      would blow its own deadline fails fast → fallback (backpressure, not a pile-up).
//
//   3. CIRCUIT BREAKER — when an upstream endpoint is failing (429/5xx/timeout) repeatedly,
//      keep short-circuiting new calls to that endpoint for a brief cooldown instead of making
//      every request pay the full timeout. This collapses a rate-limit storm from N×timeout of
//      blocked renders into instant fallbacks, which is exactly what prevents the saturation.
//
// Best-effort by design: callers already degrade on any failure (forecast → MET Norway; climate
// → partial/null → the page's "unavailable" fallback). This wrapper only makes failure FAST and
// BOUNDED; it never changes the success shape (returns the raw Response for the caller to map).
import { withDeadline } from "@/lib/server/deadline";

const clampInt = (raw: string | undefined, dflt: number, lo: number, hi: number): number => {
  const s = (raw ?? "").trim();
  if (s === "") return dflt; // NB: Number("") is 0, not NaN — an unset env must fall back to dflt.
  const n = Number(s);
  return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : dflt;
};

/** Wall-clock budget for a single interactive upstream call (forecast/air/geocode). */
export const SSR_UPSTREAM_TIMEOUT_MS = clampInt(process.env.SSR_UPSTREAM_TIMEOUT_MS, 4500, 1000, 30000);
/** Longer budget for the heavier ERA5 archive/climatology pulls (multi-decade JSON). */
export const SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS = clampInt(process.env.SSR_UPSTREAM_ARCHIVE_TIMEOUT_MS, 6000, 1000, 30000);
/**
 * Budget fuer einen Abruf, der die EINZIGE Quelle seiner Seite ist — kein zweiter Anbieter,
 * keine Wiederholung dahinter. Der enge interaktive Deckel von 4,5 s ist fuer einen Live-Aufruf
 * richtig; hier ist er die falsche Sparsamkeit, denn was er einspart, bezahlt der ISR-Eintrag:
 * ein Abbruch schreibt `noindex` samt Titel-Seite fuer die vollen 30 Minuten des Fensters.
 * Dieselbe Abwaegung hat der MET-Norway-Zweig in forecast-server.ts laengst getroffen
 * (METNO_SSR_TIMEOUT_MS = 8 s, mit derselben Begruendung im Kommentar).
 *
 * Das Gegengewicht bleibt unveraendert: die Frist deckt WARTESCHLANGE UND ABRUF, der Semaphor
 * (SSR_UPSTREAM_MAX_CONCURRENCY) bleibt gleich breit, und der Schalter oeffnet nach wie vor
 * nach fuenf Fehlschlaegen. Ein langsamer Vorlauf haelt also nicht mehr Verbindungen als
 * vorher — die einzelnen warten nur laenger, bevor sie aufgeben.
 */
export const SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS = clampInt(process.env.SSR_UPSTREAM_SOLE_SOURCE_TIMEOUT_MS, 8000, 1000, 30000);
/** Max concurrent in-flight upstream fetches PER PROCESS. */
export const SSR_UPSTREAM_MAX_CONCURRENCY = clampInt(process.env.SSR_UPSTREAM_MAX_CONCURRENCY, 12, 1, 256);
/** Consecutive failures to an endpoint before its breaker opens. */
const BREAKER_FAILS = clampInt(process.env.SSR_UPSTREAM_BREAKER_FAILS, 5, 1, 100);
/** How long a tripped breaker stays open (short — half-opens automatically after). */
const BREAKER_OPEN_MS = clampInt(process.env.SSR_UPSTREAM_BREAKER_COOLDOWN_MS, 10_000, 1000, 120_000);

// Injectable clock so the breaker window is unit-testable without real time.
let _now: () => number = () => Date.now();
/** TEST ONLY: override the clock (null → real time). */
export function __setUpstreamClock(fn: (() => number) | null): void {
  _now = fn ?? (() => Date.now());
}

/** Thrown when a call is refused BEFORE hitting the network — breaker open or the
 *  bounded queue wait exceeded the deadline. Callers treat it like any fetch failure. */
export class UpstreamUnavailableError extends Error {
  constructor(public readonly endpoint: string, public readonly reason: "circuit_open" | "queue_timeout") {
    super(`upstream unavailable (${reason}): ${endpoint}`);
    this.name = "UpstreamUnavailableError";
  }
}

/* ── bounded concurrency (semaphore with abortable waiters) ─────────────────── */
let active = 0;
const waiters: Array<() => void> = [];

function acquire(signal: AbortSignal): Promise<void> {
  if (active < SSR_UPSTREAM_MAX_CONCURRENCY) {
    active++;
    return Promise.resolve();
  }
  return new Promise<void>((resolve, reject) => {
    const grant = () => {
      signal.removeEventListener("abort", onAbort);
      resolve(); // permit transferred from the releaser — `active` already counts it
    };
    const onAbort = () => {
      const i = waiters.indexOf(grant);
      if (i >= 0) waiters.splice(i, 1);
      reject(new DOMException("aborted", "AbortError"));
    };
    waiters.push(grant);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function release(): void {
  const next = waiters.shift();
  if (next) next(); // hand the permit straight to the next waiter (active unchanged)
  else active = Math.max(0, active - 1);
}

/* ── per-endpoint circuit breaker ───────────────────────────────────────────── */
const breaker = new Map<string, { fails: number; openUntil: number }>();

/** Coarse endpoint key: host + the last meaningful path segment (forecast / archive /
 *  air-quality / geocoding / met-no …) so a failing archive doesn't trip forecast too. */
function endpointKey(url: string): string {
  try {
    const u = new URL(url);
    const segs = u.pathname.split("/").filter(Boolean);
    return `${u.host}/${segs[segs.length - 1] ?? ""}`;
  } catch {
    return url.slice(0, 80);
  }
}

function breakerOpen(key: string): boolean {
  const b = breaker.get(key);
  return !!b && b.openUntil > _now();
}
function recordFailure(key: string): void {
  const b = breaker.get(key) ?? { fails: 0, openUntil: 0 };
  b.fails++;
  if (b.fails >= BREAKER_FAILS) {
    b.openUntil = _now() + BREAKER_OPEN_MS;
    b.fails = 0; // reset the counter; the open window now gates traffic
  }
  breaker.set(key, b);
}
function recordSuccess(key: string): void {
  const b = breaker.get(key);
  if (b) {
    b.fails = 0;
    b.openUntil = 0;
  }
}

/** TEST ONLY: reset breaker + semaphore state between cases. */
export function __resetUpstreamState(): void {
  breaker.clear();
  waiters.length = 0;
  active = 0;
}

/** Local AbortSignal.any with a tiny fallback (matches _upstream.anySignal). */
function anySignal(signals: AbortSignal[]): AbortSignal {
  const anyFn = (AbortSignal as unknown as { any?: (s: AbortSignal[]) => AbortSignal }).any;
  if (typeof anyFn === "function") return anyFn(signals);
  const ctrl = new AbortController();
  for (const s of signals) {
    if (s.aborted) { ctrl.abort(s.reason); break; }
    s.addEventListener("abort", () => { if (!ctrl.signal.aborted) ctrl.abort(s.reason); }, { once: true });
  }
  return ctrl.signal;
}

export interface SsrFetchOpts {
  /** Next ISR revalidate seconds (passed straight to fetch's `next` cache option). */
  revalidate?: number;
  /** Override the wall-clock timeout (defaults to SSR_UPSTREAM_TIMEOUT_MS). */
  timeoutMs?: number;
  /** Caller signal (e.g. request cancellation), composed with the timeout. */
  signal?: AbortSignal;
  /** Accept header (default application/json). */
  accept?: string;
  /** Extra request headers (e.g. MET Norway's required user-agent), merged over accept. */
  headers?: Record<string, string>;
  /** Own breaker bucket for an OPTIONAL pull that shares its endpoint with a required one — the
   *  best-time travel normals and the climate brief both end in /archive, so without this a run of
   *  failed travel pulls would open the breaker the page's temperatures and rainfall depend on. */
  breakerKey?: string;
}

/**
 * Fetch a server-side upstream URL with a hard timeout, bounded concurrency and a circuit
 * breaker. Returns the raw Response (which MAY be non-ok — the caller maps it exactly as
 * before). Throws on timeout, network error, or a refusal (breaker open / queue timeout) so
 * the caller's existing try/catch degrades to its fallback. ISR caching is preserved via
 * `revalidate`; a cache HIT still counts against concurrency only for the brief resolve.
 *
 * KORREKTUR 08.10.2026 — das Signal war keine Wanduhr. Hier stand: „The deadline covers the
 * WHOLE operation (queue wait + fetch)". Das traf fuer die Warteschlange zu und fuer das Netz,
 * aber nicht fuer den Aufruf: sobald `revalidate` gesetzt ist, ist `fetch` Nexts Ersatz, und der
 * wartet ZUERST auf `incrementalCache.lock` und `incrementalCache.get` — beides ohne Kenntnis des
 * Signals — und stellt die Anfrage erst danach (Zeilen 721/722 gegen 652 in
 * `next/dist/server/lib/patch-fetch.js`). `timeoutMs` deckelte also die Netzzeit, waehrend der
 * Aufruf insgesamt unbegrenzt war. Jetzt laeuft eine echte Frist gegen den ganzen Aufruf; die
 * Begruendung im Lang steht in lib/server/deadline.ts.
 */
export async function ssrFetch(url: string, opts: SsrFetchOpts = {}): Promise<Response> {
  const key = opts.breakerKey ? `${endpointKey(url)}#${opts.breakerKey}` : endpointKey(url);
  if (breakerOpen(key)) throw new UpstreamUnavailableError(key, "circuit_open");

  const timeoutMs = opts.timeoutMs ?? SSR_UPSTREAM_TIMEOUT_MS;
  const startedAt = Date.now();
  const deadline = AbortSignal.timeout(timeoutMs);
  const signal = opts.signal ? anySignal([opts.signal, deadline]) : deadline;

  // The deadline covers the WHOLE operation (queue wait + fetch), so a long backlog makes a
  // caller fail fast instead of blocking — that is the backpressure that prevents saturation.
  try {
    await acquire(signal);
  } catch {
    if (signal.aborted) throw new UpstreamUnavailableError(key, "queue_timeout");
    throw new UpstreamUnavailableError(key, "queue_timeout");
  }

  try {
    // `withDeadline` statt nur `signal`: was danach noch an Restbudget da ist, gilt fuer den
    // GANZEN Aufruf — auch fuer die Cache-Arbeit, die Nexts Ersatz-`fetch` vor der Anfrage
    // verrichtet. Mindestens 1 ms, damit ein erschoepftes Budget nicht in einen 0-ms-Timer faellt.
    const res = await withDeadline(
      fetch(url, {
        signal,
        ...(opts.revalidate != null ? { next: { revalidate: opts.revalidate } } : {}),
        headers: { accept: opts.accept ?? "application/json", ...opts.headers },
      }),
      Math.max(1, timeoutMs - (Date.now() - startedAt)),
      key,
    );
    if (res.status === 429 || res.status >= 500) recordFailure(key);
    else recordSuccess(key);
    return res;
  } catch (e) {
    recordFailure(key);
    throw e;
  } finally {
    // Laeuft jetzt AUCH dann, wenn die Frist zuschlug und das `fetch` noch haengt — sonst waere
    // der Semaphor-Platz fuer die Lebensdauer des aufgegebenen Abrufs verloren, und zwoelf
    // davon legen jeden weiteren Abruf des Prozesses in die Warteschlange.
    release();
  }
}
