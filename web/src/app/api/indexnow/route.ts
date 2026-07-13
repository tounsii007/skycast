// IndexNow submit endpoint (token-gated). Lets an ops cron push freshly (re)generated
// URLs to IndexNow so Bing/Yandex crawl them immediately instead of waiting for the next
// sitemap pull:
//
//   curl -XPOST -H "Authorization: Bearer $STATS_TOKEN" \
//        -H "Content-Type: application/json" \
//        -d '{"urls":["https://weathervio.com/weather/germany/berlin"]}' \
//        "https://weathervio.com/api/indexnow"
//
// Body: { urls: string[] } (absolute, same-host, ≤10k). Gated by STATS_TOKEN,
// force-dynamic (never cached).
import { requireStatsToken } from "@/lib/stats-auth";
import { submitIndexNow, indexNowConfigured } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "cache-control": "no-store" };

export async function POST(req: Request): Promise<Response> {
  const denied = requireStatsToken(req);
  if (denied) return denied;

  if (!indexNowConfigured()) {
    return Response.json({ error: "INDEXNOW_KEY unset" }, { status: 503, headers: NO_STORE });
  }

  let urls: unknown;
  try {
    ({ urls } = (await req.json()) as { urls?: unknown });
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
