import { withApiCounter } from "@/lib/api-stats";
import { deletePushSubscription } from "@/lib/db/push";
import { SlidingWindowLimiter } from "@/lib/rate-limit";
import { readPushSubscription } from "../_subscription";

const ipLimiter = new SlidingWindowLimiter(20, 60_000);

async function handle(req: Request): Promise<Response> {
  const input = await readPushSubscription(req, ipLimiter);
  if (input instanceof Response) return input;

  const ok = await deletePushSubscription(input.credentials);
  return ok ? Response.json({ ok }) : Response.json({ ok, error: "push_unavailable" }, { status: 503 });
}

export const POST = withApiCounter("push/unsubscribe", "POST", handle);
