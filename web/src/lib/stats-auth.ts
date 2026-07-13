// Access gate for the operational stats dashboards (/api/stats, /api/views/stats) and
// the SEO / IndexNow admin endpoints. These expose internal telemetry / trigger crawler
// pushes, so they must not be world-readable. Fail-closed: without STATS_TOKEN the
// endpoints are INERT (404 — not even advertised); with it, callers must present
// `Authorization: Bearer <STATS_TOKEN>`.
import { timingSafeEqual } from "node:crypto";

/** Length-safe constant-time string compare (timingSafeEqual throws on unequal length,
 *  so guard first — the length itself is not the secret). Removes the token-comparison
 *  timing side-channel that a plain `!==` short-circuit would leak. */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function requireStatsToken(req: Request): Response | null {
  // Trimmed: a token pasted into .env often carries a trailing newline / spaces; without
  // trimming, the expected `Bearer <token>` would never match the client's clean header
  // and lock everyone out.
  const token = (process.env.STATS_TOKEN ?? "").trim();
  if (!token) return new Response("Not found", { status: 404 });
  if (!safeEqual(req.headers.get("authorization") ?? "", `Bearer ${token}`)) {
    return Response.json(
      { error: "unauthorized" },
      { status: 401, headers: { "cache-control": "no-store" } },
    );
  }
  return null;
}
