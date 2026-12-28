import { readBodyCapped } from "@/lib/http-body";
import { clientIp, trustProxyFromEnv, type SlidingWindowLimiter } from "@/lib/rate-limit";

interface Body {
  subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } };
  lat?: unknown;
  lon?: unknown;
  lang?: unknown;
  units?: unknown;
  name?: unknown;
  countryCode?: unknown;
}

const MAX_BODY_BYTES = 8 * 1024;

/** Limit outbound delivery to known HTTPS browser push services. */
function isPushEndpoint(endpoint: string): boolean {
  try {
    const { protocol, host } = new URL(endpoint);
    return protocol === "https:" && (
      host === "fcm.googleapis.com" ||
      host === "android.googleapis.com" ||
      host.endsWith(".push.services.mozilla.com") ||
      host.endsWith(".notify.windows.com") ||
      host.endsWith(".push.apple.com") ||
      host.endsWith(".push.microsoft.com")
    );
  } catch {
    return false;
  }
}

export async function readPushSubscription(req: Request, limiter: SlidingWindowLimiter) {
  const ip = clientIp(req, trustProxyFromEnv());
  if (ip !== "untrusted" && !limiter.take(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) {
    return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });
  }
  const raw = await readBodyCapped(req, MAX_BODY_BYTES);
  if (raw === null) return Response.json({ ok: false, error: "payload_too_large" }, { status: 413 });

  let body: Body | null;
  try {
    body = JSON.parse(raw) as Body | null;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }
  const { endpoint, keys } = body.subscription ?? {};
  const { p256dh, auth } = keys ?? {};
  if (typeof endpoint !== "string" || endpoint.length > 512 || !isPushEndpoint(endpoint) ||
      typeof p256dh !== "string" || !p256dh.trim() || p256dh.length > 256 ||
      typeof auth !== "string" || !auth.trim() || auth.length > 256) {
    return Response.json({ ok: false, error: "invalid_subscription" }, { status: 400 });
  }
  return { body, credentials: { endpoint, p256dh, auth } };
}
