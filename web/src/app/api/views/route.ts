// Frontend view-hit collector. The client beacons here on every view load (any
// session), so we can learn which screens are most visited. Fire-and-forget:
// returns 204 and records one in-memory increment (folded into view_stats by the
// batched flush in lib/api-stats) — no per-hit DB write on the request path.
//
// Accepts either JSON `{ "view": "weather" }` or a bare string body (navigator
// .sendBeacon sends text); the view name is normalized + length-capped so untrusted
// clients can't blow up the table's cardinality.
import { recordView, withApiCounter } from "@/lib/api-stats";

export const dynamic = "force-dynamic";

function normalizeView(raw: unknown): string | null {
  let v = typeof raw === "string" ? raw : "";
  v = v.trim().toLowerCase();
  if (v.startsWith("/")) v = v.slice(1);
  // keep only safe url-ish chars; collapse the rest
  v = v.replace(/[^a-z0-9/_-]+/g, "").replace(/\/+/g, "/").replace(/^\/|\/$/g, "");
  if (!v) return null;
  return v.slice(0, 64);
}

async function handlePost(req: Request): Promise<Response> {
  let view: string | null = null;
  try {
    const text = await req.text();
    if (text) {
      try {
        const body = JSON.parse(text);
        view = normalizeView(typeof body === "string" ? body : body?.view);
      } catch {
        view = normalizeView(text); // bare-string beacon
      }
    }
  } catch {
    /* ignore unreadable body */
  }
  if (!view) return new Response(null, { status: 204 }); // nothing valid to record
  recordView(view);
  return new Response(null, { status: 204 });
}

export const POST = withApiCounter("views", "POST", handlePost);
