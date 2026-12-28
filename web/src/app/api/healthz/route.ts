// Liveness probe for the container HEALTHCHECK (see Dockerfile). Deliberately
// dependency-free — no Postgres, no upstream weather API — so it answers exactly one
// question: "is this Next server process up and serving?". DB/backend readiness is the
// backend tier's concern and is exercised by the routes that actually need them.
//
// This matters because BOTH weathervio tiers run this same image: the `frontend` tier
// has no DB, so a DB-touching healthcheck (the old /api/map/anchors target) logged a
// spurious error every 15s and would mask a real DB outage behind a graceful-degrade
// 200. A pure liveness probe is honest and silent.
//
// Kept OUT of the api-stats counters on purpose — it fires every 15s per container and
// would otherwise swamp the per-endpoint tallies.
export const dynamic = "force-dynamic"; // never cache a liveness probe

export function GET(): Response {
  const revision = process.env.WEATHERVIO_BUILD_REVISION;
  const headers = new Headers({ "cache-control": "no-store" });
  if (revision && /^[0-9a-f]{40}$/.test(revision)) headers.set("x-weathervio-revision", revision);
  return Response.json({ ok: true }, { headers });
}
