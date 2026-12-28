// Register a browser for severe-weather push alerts. The client POSTs its
// PushSubscription (endpoint + p256dh/auth keys) plus the location + language it
// wants alerts for. Stored in Postgres (see src/lib/db/push.ts); the sender
// (/api/push/send) later iterates these. Node runtime (pg).
import { withApiCounter } from "@/lib/api-stats";
import { savePushSubscription } from "@/lib/db/push";
import { readPushLocationApi } from "@/lib/api/appstate";
import { SlidingWindowLimiter } from "@/lib/rate-limit";
import { readPushSubscription } from "../_subscription";

const ipLimiter = new SlidingWindowLimiter(20, 60_000);

function coordinate(value: unknown): number {
  return typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
}

async function __POST(req: Request): Promise<Response> {
  const input = await readPushSubscription(req, ipLimiter);
  if (input instanceof Response) return input;
  const { body, credentials } = input;
  const lat = coordinate(body.lat);
  const lon = coordinate(body.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return Response.json({ ok: false, error: "invalid_location" }, { status: 400 });
  }

  const location = {
    lat,
    lon,
    name: typeof body.name === "string" ? body.name.slice(0, 120) : "",
    countryCode: typeof body.countryCode === "string" ? body.countryCode.slice(0, 2).toUpperCase() : "",
  };
  const result = await savePushSubscription({
    ...credentials,
    ...location,
    lang: typeof body.lang === "string" ? body.lang.slice(0, 5) : "en",
    units: body.units === "imperial" ? "imperial" : "metric",
  });

  if (result === "saved") return Response.json({ ok: true, location });
  if (result === "conflict") return Response.json({ ok: false, error: "subscription_conflict" }, { status: 409 });
  return Response.json({ ok: false, error: "push_unavailable" }, { status: 503 });
}

async function __PUT(req: Request): Promise<Response> {
  const input = await readPushSubscription(req, ipLimiter);
  if (input instanceof Response) return input;
  const status = await readPushLocationApi(input.credentials);
  return Response.json(status ?? { error: "push_unavailable" }, {
    status: status === null ? 503 : 200,
    headers: { "cache-control": "no-store" },
  });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const POST = withApiCounter("push/subscribe", "POST", __POST);
export const PUT = withApiCounter("push/subscribe", "PUT", __PUT);
