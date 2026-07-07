// Access gate for the internal SEO dashboard/ingest (/api/seo/*). These expose SEO
// telemetry, so they must not be world-readable. Fail-closed: without STATS_TOKEN the
// endpoints are INERT (404 — not even advertised); with it, callers must present
// `Authorization: Bearer <STATS_TOKEN>`. Mirrors the web/ app's gate so both apps share
// one convention (each deployment sets its own token).
export function requireStatsToken(req: Request): Response | null {
  const token = process.env.STATS_TOKEN ?? "";
  if (!token) return new Response("Not found", { status: 404 });
  if ((req.headers.get("authorization") ?? "") !== `Bearer ${token}`) {
    return Response.json(
      { error: "unauthorized" },
      { status: 401, headers: { "cache-control": "no-store" } },
    );
  }
  return null;
}
