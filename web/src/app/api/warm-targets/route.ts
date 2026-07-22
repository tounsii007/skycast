// Slug inventory for the cache warmer (scripts/warm-cache.mjs) so it can pre-render the
// event / beach / ski verticals. Their slugs live in THIS Next app (events.ts + curated.ts),
// not in the Java places tier the warmer already queries for city slugs — so the warmer has
// no other way to enumerate them. Gated on the shared internal token when configured (the
// same token the warmer sends for /api/v1/places/top-world), so it isn't a public
// "dump every slug" endpoint. The lists are build-time constants → cheap to serialise.
import { EVENT_SLUGS } from "@/lib/seo/events";
import { beachSlugs, skiSlugs } from "@/lib/seo/curated";

export const dynamic = "force-dynamic"; // the token check reads a request header

const TOKEN = (process.env.SKYCAST_INTERNAL_API_TOKEN ?? "").trim();

export function GET(req: Request): Response {
  if (TOKEN && req.headers.get("x-skycast-internal-token") !== TOKEN) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: { "cache-control": "no-store" } });
  }
  return Response.json(
    { events: EVENT_SLUGS, beaches: beachSlugs(), ski: skiSlugs() },
    { headers: { "cache-control": "no-store" } },
  );
}
