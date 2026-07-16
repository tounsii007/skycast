# 0007 — The Java `api` is the sole, mandatory data tier (node-postgres removed)

- Status: accepted
- Date: 2026-07-15
- Supersedes the "app boots without Postgres" consequence of
  [0003](0003-seo-at-gazetteer-scale.md).

## Context

Earlier iterations moved every SQL query, external-provider call and app-state
write into the Java Spring-Boot backend (`api`, package `com.weathervio.api`),
but kept a node-postgres path in Next.js as a graceful fallback: each data
function tried the Java client first and, if the backend was unset/unreachable,
queried Postgres directly (`lib/db/pool`). That left two data tiers to reason
about, a `pg` connection pool and `POSTGRES_*` credentials in the SSR
containers, and a handful of surfaces (telemetry counters `api_stats`/`view_stats`,
the SEO inventory country breakdown) that never had a Java path at all.

The product owner's directive: **remove the Next.js fallback entirely, route
every request through the Java backend, and treat the `api` container as an
always-present prerequisite for serving any view.**

## Decision

- **Java is the SOLE data path.** `lib/db/seo`, `lib/db/places`, `lib/db/feedback`,
  `lib/db/push`, `lib/seo/seo-store`, `lib/seo/inventory`, `lib/api-stats` and the
  `/api/vitals` route call the Java `api` (`/api/v1/*`) and nothing else. The
  node-postgres modules (`lib/db/pool`, `lib/db/env`, the dead `lib/db/resolve`)
  are deleted and the `pg` / `pg-copy-streams` dependencies removed.
- **Two gaps closed in Java.** New endpoints back the previously DB-only surfaces:
  `/api/v1/stats/{api,view}` (telemetry counters, additive-upsert on a buffered
  flush) and `/api/v1/places/{country-coverage,primary-cities}` (SEO inventory).
- **The `api` container is mandatory.** In compose the SSR tiers (`backend`,
  `frontend`) drop their `POSTGRES_*` env + the `internal` network and
  `depends_on: api (service_healthy)`. Only the `api` (and the legacy
  `wetter-getter` frontend) reach Postgres, over the `internal` network.
- **Failure is degrade, not fallback.** Best-effort clients still return
  `null`/`[]` on a backend blip, so list reads degrade to empty and resolutions to
  not-found — but they never reach a database, because Next.js has none.

## Consequences

- One data tier to operate, secure and reason about; no `pg` pool, credentials or
  connection limits in the SSR containers.
- The `api` is a hard runtime dependency: if it is down, DB-backed views degrade
  (empty/not-found) rather than silently serving stale local-DB data. This is the
  intended trade — the container is expected to always be present.
- A full build-time SSG pass (`generateStaticParams`, sitemap) now needs the `api`
  reachable; the `SKIP_DETAIL_PRERENDER` gate still lets an offline build produce
  an ISR-only image (detail params deferred to runtime).
- Table creation stays lazy on the Java side (`CREATE TABLE IF NOT EXISTS`), so a
  fresh database needs no migration step.
