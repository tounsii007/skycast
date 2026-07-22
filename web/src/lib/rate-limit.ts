// In-process abuse controls for expensive server routes.
//
// Designed for the public, unauthenticated /api/copilot route, which drives a
// server-side Claude tool loop billed to a server-only key — so unthrottled
// abuse is a denial-of-wallet risk. Independent controls:
//
//   - A per-IP sliding-window limiter (caps requests/min from one client). It
//     only keys on X-Forwarded-For / X-Real-IP when the caller declares a trusted
//     proxy (clientIp(req, trustProxy)); otherwise those spoofable headers are
//     ignored and all callers share one bucket (see clientIp).
//   - A global concurrent-in-flight cap (caps simultaneous upstream tool loops).
//   - A GLOBAL sliding-window limiter (caps total upstream CALLS/min across ALL
//     clients) and a GLOBAL hard daily counter (an absolute ceiling on billable
//     calls/day). These two are NOT keyed by IP, so X-Forwarded-For rotation —
//     which defeats only the per-IP limiter — cannot bypass them. The route
//     accounts them per ACTUAL upstream provider call (one request makes several),
//     using take() to spend and peek() to admission-check; the daily counter is
//     the absolute backstop on total spend.
//
// IMPORTANT: this state lives in module memory, so it only protects a SINGLE
// instance. On serverless or multi-instance deployments each instance keeps its
// own counters, so the effective limit is multiplied by the instance count. For
// real protection there, back these with a shared store (e.g. Redis / Upstash)
// keyed by IP, and a distributed semaphore for the global cap.

/** The client's per-IP bucket key.
 *
 * X-Forwarded-For / X-Real-IP are CLIENT-CONTROLLED unless a reverse proxy you
 * own overwrites them with the real client IP. So we only derive the key from
 * those headers when `trustProxy` is true (the caller sets it from an explicit
 * TRUSTED_PROXY env — see route.ts). When it is FALSE we deliberately collapse
 * every caller into ONE shared, non-spoofable bucket ("untrusted") instead of
 * trusting attacker-supplied headers: rotating XFF then cannot mint a fresh
 * per-IP bucket on each request, so the per-IP limiter degrades to a single
 * shared limit rather than being silently bypassed. (The GLOBAL caps in route.ts
 * are the real denial-of-wallet backstop in that untrusted case.)
 *
 * The first x-forwarded-for hop then x-real-ip mirrors src/app/api/location. */
/** Whether XFF / X-Real-IP may be trusted for per-IP keying, read from the standard
 *  envs. True only when a reverse proxy you control overwrites those headers with the
 *  real client IP (nginx does). Shared by the public rate-limited routes so they agree
 *  on when per-IP keying is meaningful vs. must collapse to a shared bucket. */
export function trustProxyFromEnv(): boolean {
  const truthy = (v?: string): boolean => {
    const s = (v ?? "").trim().toLowerCase();
    return s === "1" || s === "true" || s === "yes" || s === "on";
  };
  return truthy(process.env.WEATHERVIO_TRUSTED_PROXY) || truthy(process.env.TRUSTED_PROXY);
}

export function clientIp(req: Request, trustProxy: boolean): string {
  if (!trustProxy) return "untrusted"; // headers are spoofable → one shared bucket
  const xff = req.headers.get("x-forwarded-for");
  const ip =
    (xff ? xff.split(",")[0].trim() : "") || req.headers.get("x-real-ip") || "";
  return ip || "unknown";
}

interface Window {
  /** Timestamps (ms) of recent hits, oldest first, within the current window. */
  hits: number[];
}

/**
 * Per-key sliding-window rate limiter. `take(key)` records a hit and returns
 * whether the key is still within `limit` hits per `windowMs`. Old entries are
 * pruned lazily on access and periodically swept so memory can't grow without
 * bound from one-off IPs.
 */
export class SlidingWindowLimiter {
  private readonly windows = new Map<string, Window>();
  private lastSweep = 0;

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records a hit for `key`; returns true if it is allowed (within the limit). */
  take(key: string, now: number = Date.now()): boolean {
    this.maybeSweep(now);
    const cutoff = now - this.windowMs;
    let w = this.windows.get(key);
    if (!w) {
      w = { hits: [] };
      this.windows.set(key, w);
    }
    // Drop hits that have aged out of the window.
    if (w.hits.length && w.hits[0] <= cutoff) {
      w.hits = w.hits.filter((t) => t > cutoff);
    }
    if (w.hits.length >= this.limit) return false;
    w.hits.push(now);
    return true;
  }

  /** Clears all state. Used by tests to keep instances isolated. */
  reset(): void {
    this.windows.clear();
    this.lastSweep = 0;
  }

  /** Periodically evicts fully-expired keys so the map can't leak memory. */
  private maybeSweep(now: number): void {
    if (now - this.lastSweep < this.windowMs) return;
    this.lastSweep = now;
    const cutoff = now - this.windowMs;
    for (const [key, w] of this.windows) {
      if (!w.hits.length || w.hits[w.hits.length - 1] <= cutoff) {
        this.windows.delete(key);
      }
    }
  }
}

/**
 * A GLOBAL (not per-key) sliding-window rate limiter: one shared bucket for ALL
 * clients combined. Unlike SlidingWindowLimiter (keyed by IP), this caps total
 * requests/window regardless of who sends them, so it CANNOT be bypassed by
 * X-Forwarded-For rotation (which only defeats per-IP keying). `take()` records a
 * hit and returns whether the global bucket is still within `limit` per
 * `windowMs`. Reusable and configurable — construct with the desired cap.
 */
export class GlobalRateLimiter {
  private hits: number[] = [];

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records a hit; returns true if still within the global per-window cap. */
  take(now: number = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    // Drop hits that have aged out of the window (oldest are at the front).
    if (this.hits.length && this.hits[0] <= cutoff) {
      this.hits = this.hits.filter((t) => t > cutoff);
    }
    if (this.hits.length >= this.limit) return false;
    this.hits.push(now);
    return true;
  }

  /** Non-mutating admission check: true if the next `take()` WOULD be allowed.
   *  Lets a request be rejected up front (before any work) when the bucket is
   *  already full, while the actual accounting happens per upstream call. */
  peek(now: number = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const live = this.hits.length && this.hits[0] <= cutoff
      ? this.hits.filter((t) => t > cutoff).length
      : this.hits.length;
    return live < this.limit;
  }

  /** Clears all state. Used by tests to keep runs isolated. */
  reset(): void {
    this.hits = [];
  }
}

/**
 * A GLOBAL hard counter over a fixed calendar window (default: one UTC day): the
 * absolute backstop on total spend. Once `count` reaches `limit` within the
 * current window, every further `take()` returns false until the window rolls
 * over. Unlike a sliding limiter this does not decay — it is a ceiling on the
 * number of billable calls per window across ALL clients, so even if per-IP
 * keying is fully defeated (XFF rotation) and the same-origin gate fails open,
 * total spend is bounded. Reusable and configurable.
 */
export class GlobalDailyCounter {
  private count = 0;
  private windowStart = 0;

  constructor(
    private readonly limit: number,
    private readonly windowMs: number = 24 * 60 * 60 * 1000,
  ) {}

  /** Increments the counter; returns true if still under the hard window cap. */
  take(now: number = Date.now()): boolean {
    this.rollover(now);
    if (this.count >= this.limit) return false;
    this.count++;
    return true;
  }

  /** Non-mutating admission check: true if the next `take()` WOULD be allowed.
   *  Lets a request be refused up front once the day's budget is already spent,
   *  while the actual accounting happens per billable upstream call. */
  peek(now: number = Date.now()): boolean {
    this.rollover(now);
    return this.count < this.limit;
  }

  /** Resets the window if the current one has fully elapsed. */
  private rollover(now: number): void {
    if (now - this.windowStart >= this.windowMs) {
      this.windowStart = now;
      this.count = 0;
    }
  }

  /** Clears all state. Used by tests to keep runs isolated. */
  reset(): void {
    this.count = 0;
    this.windowStart = 0;
  }
}

/**
 * A simple global concurrency cap. `tryAcquire()` reserves a slot if one is free
 * and returns a release function (call it in a `finally`), or null if the cap is
 * already reached. Not a fair queue — callers over the cap should be rejected
 * (429/503), not made to wait, so a flood can't pile up upstream work.
 */
export class ConcurrencyLimiter {
  private inFlight = 0;
  constructor(private readonly max: number) {}

  tryAcquire(): (() => void) | null {
    if (this.inFlight >= this.max) return null;
    this.inFlight++;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.inFlight--;
    };
  }

  /** Resets the counter. Used by tests to keep instances isolated. */
  reset(): void {
    this.inFlight = 0;
  }
}
