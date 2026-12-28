import "server-only";
import Redis from "ioredis";

// Cross-INSTANCE spend backstop for the copilot's global LLM caps. The in-process
// GlobalRateLimiter / GlobalDailyCounter enforce the per-minute + daily ceilings PER
// container; in a horizontally-scaled deploy that lets the true ceiling drift to
// cap × instanceCount. When REDIS_URL is set this adds a SHARED per-minute + per-day
// counter so the global caps hold across all instances. It is a no-op (returns "ok")
// when REDIS_URL is unset — single-instance deploys keep their exact prior behaviour.
//
// Semantics: this admission-counts ONCE per request (the in-process limiter still
// accounts per upstream call for precise per-instance spend). A per-request global
// ceiling is the right shape for the cross-instance backstop and keeps Redis traffic
// to two INCRs per request. Fail-OPEN on any Redis error — availability beats
// strictness for a rate limiter, and the in-memory caps remain underneath.

let client: Redis | null | undefined;

function getClient(): Redis | null {
  if (client !== undefined) return client;
  const url = (process.env.REDIS_URL ?? "").trim();
  if (!url) {
    client = null;
    return null;
  }
  try {
    const c = new Redis(url, {
      protocol: 2,
      // Let a command wait for the (fast, local) connection to come up instead of being
      // rejected mid-connect; a genuinely dead Redis still fails within connectTimeout →
      // caught below → fail-open. maxRetriesPerRequest:1 keeps that failure fast.
      maxRetriesPerRequest: 1,
      enableOfflineQueue: true,
      connectTimeout: 1500,
      commandTimeout: 2000,
      lazyConnect: false,
    });
    c.on("error", () => {
      /* swallow — a Redis blip must never crash the copilot route (fail-open below) */
    });
    client = c;
  } catch {
    client = null;
  }
  return client;
}

export type BudgetResult = "ok" | "minute" | "daily";

/**
 * Increment the shared per-minute + per-day counters and compare to the caps.
 * @param rpm      global upstream requests allowed per minute across all instances
 * @param dailyMax hard daily ceiling across all instances
 * @param keyPrefix Redis key namespace, so independent budgets don't collide. Defaults
 *   to "cp" (copilot's LLM budget); the paid Open-Meteo data proxies pass "om" so their
 *   spend ceiling is counted separately from the LLM ceiling.
 * Returns "minute"/"daily" when the respective cap is exceeded, else "ok".
 * Returns "ok" (no-op) when REDIS_URL is unset or on any Redis error (fail-open).
 */
export async function distributedBudget(rpm: number, dailyMax: number, keyPrefix = "cp"): Promise<BudgetResult> {
  const r = getClient();
  if (!r) return "ok";
  try {
    const now = Date.now();
    const minKey = `${keyPrefix}:rpm:${Math.floor(now / 60_000)}`;
    const dayKey = `${keyPrefix}:day:${Math.floor(now / 86_400_000)}`;
    const [minCount, dayCount] = await Promise.all([
      r.incr(minKey).then(async (v) => {
        if (v === 1) await r.expire(minKey, 120);
        return v;
      }),
      r.incr(dayKey).then(async (v) => {
        if (v === 1) await r.expire(dayKey, 172_800);
        return v;
      }),
    ]);
    if (dayCount > dailyMax) return "daily";
    if (minCount > rpm) return "minute";
    return "ok";
  } catch {
    return "ok";
  }
}

/** Test/teardown helper — close the shared client so a test process can exit. */
export async function __closeDistributedBudget(): Promise<void> {
  if (client) {
    await client.quit().catch(() => {});
  }
  client = undefined;
}
