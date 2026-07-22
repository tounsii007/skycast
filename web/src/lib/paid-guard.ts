import "server-only";
import { SlidingWindowLimiter, GlobalRateLimiter, GlobalDailyCounter, clientIp } from "./rate-limit";
import { distributedBudget } from "./copilot-distributed-budget";

// Shared abuse controls for the PUBLIC, unauthenticated routes that proxy a PAID
// upstream — the batched/single Open-Meteo weather proxies (/api/briefs,
// /api/air-briefs, /api/brief, /api/pro). When OPEN_METEO_API_KEY is set those
// fetches hit the commercial `customer-*` host with `&apikey=` (see _upstream.ts),
// so an unthrottled flood of cache-missing (random) coordinates is a denial-of-wallet
// risk — exactly the surface /api/copilot already defends. This factors the same
// controls out so the weather proxies inherit them, with their OWN budget namespace
// (Open-Meteo spend is separate from the LLM spend copilot meters).
//
// Design (mirrors copilot, tuned so it never self-DoSes normal traffic):
//   • Same-origin gate — a browser Origin/Referer must match this host; a cross-site
//     browser context that omits them (but carries Sec-Fetch-Site) is still rejected.
//     Genuine server-to-server / SSR callers (no Origin, no Sec-Fetch) are allowed.
//   • Per-IP sliding window — always on. Real per-client keying only when a trusted
//     proxy is declared (WEATHERVIO_TRUSTED_PROXY); otherwise every caller collapses
//     into ONE shared bucket (spoofable XFF can't mint fresh buckets), so the limit
//     degrades to a coarse global burst cap rather than being bypassed.
//   • Global per-minute + hard daily ceilings — OPT-IN (0 = off) so a high-traffic
//     deploy isn't throttled by default; set them when running the paid key to bound
//     total spend. These are NOT keyed by IP, so XFF rotation can't bypass them, and
//     a REDIS_URL-backed shared counter (namespace "om") holds them across instances.
//
// Charged per REQUEST; each request fans out to at most MAX_COORDS upstream
// coordinates (400 for /api/briefs, 100 for /api/air-briefs, 1 for the GET routes),
// so a requests/day ceiling bounds coordinate spend to ceiling × MAX_COORDS.
//
// Like rate-limit.ts this state lives in module memory (per instance); the daily
// ceiling's cross-instance backstop is the Redis budget above.

function isTruthyEnv(v: string | undefined): boolean {
  if (!v) return false;
  const s = v.trim().toLowerCase();
  return s === "1" || s === "true" || s === "yes" || s === "on";
}

function envInt(name: string, dflt: number): number {
  const raw = process.env[name];
  if (raw == null || raw.trim() === "") return dflt;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : dflt;
}

// Trust XFF/X-Real-IP for per-IP keying only when a reverse proxy we own overwrites
// them (nginx does). Reuse copilot's TRUSTED_PROXY if a data-specific one isn't set.
const TRUST_PROXY =
  isTruthyEnv(process.env.WEATHERVIO_DATA_TRUSTED_PROXY) ||
  isTruthyEnv(process.env.WEATHERVIO_TRUSTED_PROXY) ||
  isTruthyEnv(process.env.TRUSTED_PROXY);

const IP_RPM = envInt("WEATHERVIO_DATA_IP_RPM", 120); // requests / minute / client IP (always on)
const GLOBAL_RPM = envInt("WEATHERVIO_DATA_RPM", 0); // requests / minute, ALL clients (0 = off)
const DAILY_MAX = envInt("WEATHERVIO_DATA_DAILY_MAX", 0); // requests / 24h, hard ceiling (0 = off)

const ipLimiter = new SlidingWindowLimiter(IP_RPM, 60_000);
const globalLimiter = GLOBAL_RPM > 0 ? new GlobalRateLimiter(GLOBAL_RPM, 60_000) : null;
const dailyCounter = DAILY_MAX > 0 ? new GlobalDailyCounter(DAILY_MAX) : null;

const jsonError = (msg: string, status: number): Response =>
  new Response(JSON.stringify({ error: msg }), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

/** Same-origin defense-in-depth (mirrors /api/copilot's sameOriginOk). A browser
 * Origin/Referer must match this request's host; a request with no Origin/Referer
 * but a cross-site Sec-Fetch-Site (unforgeable browser metadata) is rejected, while
 * genuine server-to-server / SSR callers (no browser metadata at all) are allowed. */
function sameOriginOk(req: Request): boolean {
  const stated = req.headers.get("origin") || req.headers.get("referer");
  if (!stated) {
    const sfs = req.headers.get("sec-fetch-site");
    if (sfs && sfs !== "same-origin" && sfs !== "same-site") return false;
    return true;
  }
  const self = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  let statedHost: string;
  try {
    statedHost = new URL(stated).host;
  } catch {
    return false;
  }
  return !!self && statedHost === self;
}

/**
 * Admission gate for a paid weather-proxy request. Returns a Response to REJECT the
 * request (403 forbidden_origin / 429 rate_limited / 503 daily_cap), or null to
 * proceed. Cheap and side-effect-light: call it before doing any upstream work.
 * Never throws — the distributed budget fails open on any Redis error.
 */
export async function guardPaidRoute(req: Request): Promise<Response | null> {
  // 1. Same-origin gate (defense-in-depth).
  if (!sameOriginOk(req)) return jsonError("forbidden_origin", 403);

  // 2. Per-IP burst cap — only when a trusted proxy gives us a REAL per-client key.
  //    Without one, clientIp() collapses everyone into a single shared bucket, which
  //    for these per-page-load routes (WorldAirStrip / Sidebar fire them on load)
  //    would throttle all visitors together (self-DoS). In that untrusted case we skip
  //    the app-level per-IP cap and let nginx throttle on the real client IP instead.
  const ip = clientIp(req, TRUST_PROXY);
  if (ip !== "untrusted" && !ipLimiter.take(ip)) return jsonError("rate_limited", 429);

  // 3/4. Opt-in global ceilings (XFF-rotation-proof). Off unless the operator sets
  //      the caps — recommended when OPEN_METEO_API_KEY (paid host) is configured.
  if (globalLimiter && !globalLimiter.take()) return jsonError("rate_limited", 429);
  if (dailyCounter && !dailyCounter.take()) return jsonError("daily_cap", 503);

  // 5. Cross-instance backstop (only when a ceiling is configured AND REDIS_URL is
  //    set — otherwise a no-op). Namespace "om" keeps this separate from copilot's
  //    LLM budget. Fail-open on any Redis error.
  if (GLOBAL_RPM > 0 || DAILY_MAX > 0) {
    const dist = await distributedBudget(
      GLOBAL_RPM > 0 ? GLOBAL_RPM : Number.MAX_SAFE_INTEGER,
      DAILY_MAX > 0 ? DAILY_MAX : Number.MAX_SAFE_INTEGER,
      "om",
    );
    if (dist === "minute") return jsonError("rate_limited", 429);
    if (dist === "daily") return jsonError("daily_cap", 503);
  }

  return null;
}

/**
 * Stream a request body with a hard byte cap, returning the text or null if the cap
 * is exceeded. Closes the content-length-only gap: a chunked request omits
 * Content-Length, so a header check alone (`Number.isFinite(declaredLen)`) is skipped
 * and an unbounded body would otherwise stream into memory. Mirrors copilot's
 * readBodyCapped. Combine with an up-front content-length reject for a fast path.
 */
export async function readBodyCapped(req: Request, maxBytes: number): Promise<string | null> {
  const stream = req.body;
  if (!stream) {
    const t = await req.text();
    return new TextEncoder().encode(t).byteLength > maxBytes ? null : t;
  }
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        try {
          await reader.cancel();
        } catch {}
        return null;
      }
      chunks.push(value);
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {}
  }
  const dec = new TextDecoder();
  let out = "";
  for (const c of chunks) out += dec.decode(c, { stream: true });
  return out + dec.decode();
}

/** Test helper — reset the per-instance limiter state between cases. */
export function __resetPaidGuardForTests(): void {
  ipLimiter.reset();
  globalLimiter?.reset();
  dailyCounter?.reset();
}
