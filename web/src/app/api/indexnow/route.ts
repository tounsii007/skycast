// IndexNow submit endpoint (token-gated), for AD-HOC pushes of freshly (re)generated URLs so
// Bing/Yandex crawl them immediately instead of waiting for the next sitemap pull.
//
// The DAILY push is NOT this route: deploy/indexnow-push.py (root cron on the VPS) walks the
// sitemap chunks and submits straight to api.indexnow.org with the container's key, with a daily
// limit and a state DB. This route stays inert (404) until STATS_TOKEN is set — it is unset in
// production as of 13.09.2026. Manual use once it is:
//
//   curl -XPOST -H "Authorization: Bearer $STATS_TOKEN" \
//        -H "Content-Type: application/json" \
//        -d '{"urls":["https://weathervio.com/weather/germany/berlin"]}' \
//        "https://weathervio.com/api/indexnow"
//
// Body: { urls: string[] } (absolute, same-host, ≤10k). Gated by STATS_TOKEN,
// force-dynamic (never cached).
import { requireStatsToken } from "@/lib/stats-auth";
import { readBodyCapped } from "@/lib/http-body";
import { submitIndexNow, indexNowConfigured } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "cache-control": "no-store" };
const MAX_BODY_BYTES = 1024 * 1024;

function payloadTooLarge(): Response {
  return Response.json({ error: "payload_too_large" }, { status: 413, headers: NO_STORE });
}

export async function POST(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;

  if (!indexNowConfigured()) {
    return Response.json({ error: "INDEXNOW_KEY unset" }, { status: 503, headers: NO_STORE });
  }

  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return payloadTooLarge();
  let urls: unknown;
  try {
    const raw = await readBodyCapped(req, MAX_BODY_BYTES);
    if (raw === null) return payloadTooLarge();
    ({ urls } = JSON.parse(raw) as { urls?: unknown });
  } catch {
    return Response.json({ error: "invalid JSON body" }, { status: 400, headers: NO_STORE });
  }
  if (!Array.isArray(urls) || urls.some((u) => typeof u !== "string")) {
    return Response.json({ error: "body must be { urls: string[] }" }, { status: 400, headers: NO_STORE });
  }

  try {
    const result = await submitIndexNow(urls as string[]);
    return Response.json(result, { status: result.ok ? 200 : 502, headers: NO_STORE });
  } catch (e) {
    console.error("[indexnow] submit failed:", e);
    return Response.json({ error: "submit failed" }, { status: 502, headers: NO_STORE });
  }
}
