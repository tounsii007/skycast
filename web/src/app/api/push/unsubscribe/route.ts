// Opt a browser out of severe-weather push alerts: delete its subscription row.
// Called when the user toggles alerts off (after PushSubscription.unsubscribe()).
import { withApiCounter } from "@/lib/api-stats";
import { deletePushSubscription } from "@/lib/db/push";
import { readBodyCapped } from "@/lib/http-body";
import { SlidingWindowLimiter, clientIp, trustProxyFromEnv } from "@/lib/rate-limit";

const MAX_BODY_BYTES = 8 * 1024;
// Per-IP cap so the unauthenticated delete-by-endpoint can't be used for mass-delete /
// enumeration attempts (endpoints carry a per-browser secret, so guessing is already
// impractical; this brakes brute attempts). Effective with a trusted proxy; nginx
// caps per real IP otherwise.
const ipLimiter = new SlidingWindowLimiter(20, 60_000);

async function __POST(req: Request): Promise<Response> {
  const ip = clientIp(req, trustProxyFromEnv());
  if (ip !== "untrusted" && !ipLimiter.take(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const declaredLen = Number(req.headers.get("content-length"));
  if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) {
    return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });
  }
  const raw = await readBodyCapped(req, MAX_BODY_BYTES);
  if (raw === null) return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });

  let endpoint: unknown;
  try {
    endpoint = (JSON.parse(raw) as { endpoint?: unknown }).endpoint;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  if (typeof endpoint !== "string" || !endpoint) {
    return Response.json({ ok: false, error: "missing_endpoint" }, { status: 400 });
  }
  const ok = await deletePushSubscription(endpoint);
  return Response.json({ ok });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const POST = withApiCounter("push/unsubscribe", "POST", __POST);
