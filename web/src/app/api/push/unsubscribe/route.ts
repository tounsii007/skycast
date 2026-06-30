// Opt a browser out of severe-weather push alerts: delete its subscription row.
// Called when the user toggles alerts off (after PushSubscription.unsubscribe()).
import { withApiCounter } from "@/lib/api-stats";
import { deletePushSubscription } from "@/lib/db/push";

async function __POST(req: Request): Promise<Response> {
  let endpoint: unknown;
  try {
    endpoint = ((await req.json()) as { endpoint?: unknown }).endpoint;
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
