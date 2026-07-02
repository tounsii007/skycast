# 0006 — Test pyramid: vitest owns logic, Playwright proves the app

- Status: accepted (backfilled for the vitest layer; extended 2026-07 by the
  E2E expansion decision)
- Date: 2026-07-02

## Context

The suite grew to 152 vitest files / ~1,800 tests with CI-enforced,
risk-weighted coverage floors (API routes 80/60/80/82; lib 68/58/48/70; global
40/34/30/40). E2E, by contrast, was a single 4-test smoke file — for an app
with ~56 route groups. The imbalance meant: mappers and routes were very well
covered, but nothing proved that real journeys (search → city page, map boot,
copilot ask, theme/units persistence) survive integration.

## Decision

- **vitest owns behaviour**: mappers, scoring, API routes, components — all
  with mocked I/O, fast enough to gate every commit, with the coverage floors
  above as the enforced contract.
- **Playwright owns proof, not behaviour**: E2E specs assert structural,
  locale-independent signals (URL, ARIA roles, `dir`, persisted storage), never
  copy — so 30-language UI changes don't break them.
- **E2E runs deterministic by default**: specs mock the same-origin `/api/*`
  seam (the app's own proxy layer, ADR-0002) with fixture payloads, so live
  Open-Meteo rate limits can't flake the suite. A journey that specifically
  tests the proxy layer may opt into live upstreams.
- E2E grows as: core journeys (search, city page, map, travel, copilot), a
  boot matrix across all major routes, i18n/RTL, theme + units persistence,
  and SEO essentials (robots, sitemap index, manifest, 404).

## Consequences

- E2E failures mean "the app is broken", not "the copy changed" — trustworthy
  red.
- Fixture payloads add a maintenance surface; they live in `e2e/fixtures/` and
  intentionally mirror the vitest fixtures' shapes.
- The dev-server boot dominates E2E wall-clock; specs stay parallel-safe and
  the suite stays minutes, not hours.
