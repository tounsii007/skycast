# 0002 — Keyless multi-provider weather data with a fallback chain

- Status: accepted (backfilled)
- Date: 2026-07-02 (decision embodied since the first data-layer commits)

## Context

Weather APIs are the app's single hardest runtime dependency. Options were a
paid keyed provider (quality + quota, but a billing/ops dependency and a secret
to manage per environment), or free open-data providers (Open-Meteo, MET
Norway) with rate limits and occasional outages. The app must also run in dev
and CI with zero configuration.

## Decision

All weather data comes from keyless open providers behind **same-origin
`/api/*` proxy routes** (`src/app/api/_upstream.ts`):

1. **Open-Meteo** is primary (forecast, air quality, marine, archive, ensemble).
2. **MET Norway** is the forecast fallback on Open-Meteo 5xx/timeout, sharing
   one ~12s deadline across both legs.
3. Upstream **429s propagate** with `retry-after` and start a provider
   cooldown; the client backs off instead of hammering.
4. Optional escalations, never requirements: `OPEN_METEO_API_KEY` rewrites to
   the customer hosts; `WEATHERVIO_BACKEND_ORIGIN` routes everything through
   the Spring Boot aggregator.

## Consequences

- `git clone && npm run dev` works with no secrets; CI and contributors need
  nothing provisioned.
- Same-origin proxying keeps CSP tight, hides nothing (no keys to hide), and
  gives one place for caching (`revalidate`), deadlines, and the
  `x-forecast-source` observability header.
- We accept open-data rate limits as a real failure mode; the mitigation is the
  fallback chain + cache TTLs (15 min forecast), not a quota contract.
- E2E tests must not depend on live upstreams (429s make them flaky) — they
  mock the same-origin `/api/*` seam instead (see ADR-0006).
