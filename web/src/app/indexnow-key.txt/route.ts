// Serves the IndexNow key verification file at /indexnow-key.txt. IndexNow requires the
// key to be retrievable at a URL on the same host; we advertise this fixed path via each
// submission's `keyLocation`, so the key never has to sit at the domain root as
// {key}.txt. Returns 404 until INDEXNOW_KEY is configured (no empty file is ever served).
import { INDEXNOW_KEY, indexNowConfigured } from "@/lib/seo/indexnow";

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET(): Response {
  if (!indexNowConfigured()) return new Response("Not found", { status: 404 });
  return new Response(INDEXNOW_KEY, {
    status: 200,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
  });
}
