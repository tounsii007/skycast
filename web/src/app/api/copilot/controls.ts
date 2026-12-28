import { ConcurrencyLimiter, GlobalDailyCounter, GlobalRateLimiter, SlidingWindowLimiter } from "@/lib/rate-limit";
import { clearCooldowns } from "@/lib/copilot-providers";

// Abuse controls (see src/lib/rate-limit.ts). These are per-instance in-memory
// counters — fine for a single instance, but a multi-INSTANCE/serverless deploy
// needs a shared store (Redis/Upstash) instead, or the effective limits scale
// with the instance count. The per-IP limiter is the first denial-of-wallet
// control; the concurrency cap bounds total concurrent upstream tool loops.
//
// The per-IP limiter alone is BYPASSABLE: when not behind a trusted reverse
// proxy, X-Forwarded-For is client-controlled. We no longer trust it by default
// (S2: clientIp ignores XFF unless TRUSTED_PROXY is set, collapsing spoofed IPs
// into one bucket), and the same-origin gate no longer fully fails open — a
// cross-site BROWSER context can't bypass it via missing Origin/Referer (S4).
// The two GLOBAL caps below remain the backstops that XFF rotation and the
// (narrowed) origin fail-open CANNOT bypass, because they are not keyed by IP at
// all and are charged per upstream call. NOTE: in a multi-instance deploy these
// globals must also move to a shared store, and the DAILY cap is the absolute
// spend ceiling.
const RATE_LIMIT_MAX = 15; // requests ...
const RATE_LIMIT_WINDOW_MS = 60_000; // ... per 60s per client IP.
const MAX_CONCURRENT = 6; // simultaneous upstream tool loops, process-wide.
export const ipLimiter = new SlidingWindowLimiter(RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_MS);
export const concurrency = new ConcurrencyLimiter(MAX_CONCURRENT);

// GLOBAL caps across ALL clients combined (not keyed by IP), env-overridable.
// COPILOT_GLOBAL_RPM bounds total upstream LLM calls/minute; COPILOT_DAILY_MAX is
// the hard daily ceiling on billable upstream calls. Defaults are generous enough
// that normal traffic (and the test suite) stays well under them. These exist
// precisely because XFF rotation defeats the per-IP limiter and the origin gate
// fails open with no Origin/Referer — both of those paths still hit these caps.
//
// IMPORTANT (C1): these are accounted PER ACTUAL UPSTREAM PROVIDER CALL, not once
// per HTTP request. One request runs up to MAX_TURNS provider calls, so charging
// the caps once per request would understate real spend by up to ~MAX_TURNS×. We
// admission-check up front (peek) so an already-exhausted budget rejects before
// any work, then take() once per runProviderTurn — so the ceiling reflects real
// billable calls. DAILY_MAX is therefore the absolute ceiling on upstream CALLS
// (≈ requests × turns), the true denial-of-wallet spend cap.
export const GLOBAL_RPM = envInt("COPILOT_GLOBAL_RPM", 60); // upstream LLM calls / minute.
export const DAILY_MAX = envInt("COPILOT_DAILY_MAX", 2000); // upstream LLM calls / 24h (hard).
export const globalLimiter = new GlobalRateLimiter(GLOBAL_RPM, 60_000);
export const dailyCounter = new GlobalDailyCounter(DAILY_MAX);

/** Reads a positive integer env override, falling back to `dflt`. */
export function envInt(name: string, dflt: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : dflt;
}

// Exported only so tests can reset the per-instance limiter state between cases
// (module state would otherwise leak across the suite). Not part of the route.
export function __resetRateLimitForTests(): void {
  ipLimiter.reset();
  concurrency.reset();
  globalLimiter.reset();
  dailyCounter.reset();
  clearCooldowns();
}

