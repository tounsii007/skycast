// Register a browser for severe-weather push alerts. The client POSTs its
// PushSubscription (endpoint + p256dh/auth keys) plus the location + language it
// wants alerts for. Stored in Postgres (see src/lib/db/push.ts); the sender
// (/api/push/send) later iterates these. Node runtime (pg).
import { withApiCounter } from "@/lib/api-stats";
import { savePushSubscription } from "@/lib/db/push";
import { readBodyCapped } from "@/lib/http-body";
import { SlidingWindowLimiter, clientIp, trustProxyFromEnv } from "@/lib/rate-limit";

interface Body {
  subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  lat?: unknown;
  lon?: unknown;
  lang?: unknown;
  units?: unknown;
  name?: unknown;
  countryCode?: unknown;
}

const MAX_BODY_BYTES = 8 * 1024;
// Per-IP registration cap so a single client can't flood the push_subscriptions table.
// Effective only with a trusted proxy (real client IP); nginx caps per real IP otherwise.
const ipLimiter = new SlidingWindowLimiter(20, 60_000);

/** Only accept endpoints on a known browser push service. Without this, an outsider
 *  could register `endpoint: "https://attacker.example/collect"` and the token-gated
 *  /api/push/send cron would later POST web-push payloads to that arbitrary URL —
 *  turning our sender into an outbound-request seed (CWE-918-adjacent). */
function isPushEndpoint(u: string): boolean {
  let host: string;
  try {
    const url = new URL(u);
    if (url.protocol !== "https:") return false;
    host = url.host.toLowerCase();
  } catch {
    return false;
  }
  return (
    host === "fcm.googleapis.com" ||
    host === "android.googleapis.com" ||
    host.endsWith(".push.services.mozilla.com") ||
    host.endsWith(".notify.windows.com") ||
    host.endsWith(".push.apple.com") ||
    host.endsWith(".push.microsoft.com")
  );
}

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

  let body: Body;
  try {
    body = JSON.parse(raw) as Body;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  const sub = body.subscription;
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (typeof endpoint !== "string" || !isPushEndpoint(endpoint) || !p256dh || !auth) {
    return Response.json({ ok: false, error: "invalid_subscription" }, { status: 400 });
  }

  const lat = Number(body.lat);
  const lon = Number(body.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ ok: false, error: "invalid_location" }, { status: 400 });
  }

  const ok = await savePushSubscription({
    endpoint,
    p256dh,
    auth,
    lat,
    lon,
    lang: typeof body.lang === "string" ? body.lang.slice(0, 5) : "en",
    units: body.units === "imperial" ? "imperial" : "metric",
    name: typeof body.name === "string" ? body.name.slice(0, 120) : "",
    countryCode: typeof body.countryCode === "string" ? body.countryCode.slice(0, 2) : "",
  });

  // 503 (not 500) when the store is unavailable: the request was well-formed; the
  // server just can't persist it right now. The client treats this as "try later".
  return Response.json({ ok }, { status: ok ? 200 : 503 });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const POST = withApiCounter("push/subscribe", "POST", __POST);
