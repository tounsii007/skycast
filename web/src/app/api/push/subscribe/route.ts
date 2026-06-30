// Register a browser for severe-weather push alerts. The client POSTs its
// PushSubscription (endpoint + p256dh/auth keys) plus the location + language it
// wants alerts for. Stored in Postgres (see src/lib/db/push.ts); the sender
// (/api/push/send) later iterates these. Node runtime (pg).
import { withApiCounter } from "@/lib/api-stats";
import { savePushSubscription } from "@/lib/db/push";

interface Body {
  subscription?: { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
  lat?: unknown;
  lon?: unknown;
  lang?: unknown;
  units?: unknown;
  name?: unknown;
  countryCode?: unknown;
}

async function __POST(req: Request): Promise<Response> {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  const sub = body.subscription;
  const endpoint = sub?.endpoint;
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (typeof endpoint !== "string" || !endpoint.startsWith("https://") || !p256dh || !auth) {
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
