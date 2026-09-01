// Serves the IndexNow key verification file at /indexnow-key.txt. IndexNow requires the
// key to be retrievable at a URL on the same host; we advertise this fixed path via each
// submission's `keyLocation`, so the key never has to sit at the domain root as
// {key}.txt. Returns 404 until INDEXNOW_KEY is configured (no empty file is ever served).
//
// ── Why this route is rendered at REQUEST time and not prerendered ────────────────────────────
//
// It used to be `force-static` + `revalidate = 86400`, and that quietly made the key
// unconfigurable. INDEXNOW_KEY is a RUNTIME secret: it is never a Docker build arg, so during
// `next build` inside the image it is empty, the route prerenders the 404 branch, and the 404 is
// written into the image. Measured on the deployed frontend, 01.09.2026:
//
//   .next/server/app/indexnow-key.txt.body  →  "Not found"
//   .next/server/app/indexnow-key.txt.meta  →  {"status":404,…}
//
// Setting INDEXNOW_KEY in the container then changes nothing for up to 24 hours (until the ISR
// window expires), and the next deploy bakes the 404 again — so the site can look configured and
// still fail every verification. A search engine fetches this file once per submission batch;
// rendering it per request costs nothing, and the explicit `cache-control` below keeps the proxy
// serving it from cache anyway.
import { INDEXNOW_KEY, indexNowConfigured } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

export function GET(): Response {
  if (!indexNowConfigured()) return new Response("Not found", { status: 404 });
  return new Response(INDEXNOW_KEY, {
    status: 200,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
  });
}
