# Architecture Decision Records — Weathervio web app

Short, numbered records of the architectural decisions that shape `web/`.
Each ADR captures the context at decision time, the decision itself, and the
consequences we accepted — so future changes argue against the *reasons*, not
against folklore.

- Format: [MADR-lite](https://adr.github.io/) — Context / Decision / Consequences.
- Numbering: `NNNN-slug.md`, monotonically increasing, never reused.
- Status: `accepted` unless marked otherwise; superseding ADRs link both ways.
- New decision? Copy `0000-template.md`, fill it in, land it with the change.

ADRs 0002–0006 are backfilled: the decisions were made (and proved out) in the
first ~800 commits before this directory existed; each backfilled record names
the commits/files that embody it.

## Index

| # | Title | Status |
|---|-------|--------|
| [0001](0001-record-architecture-decisions.md) | Record architecture decisions | accepted |
| [0002](0002-keyless-multi-provider-weather-data.md) | Keyless multi-provider weather data with a fallback chain | accepted |
| [0003](0003-seo-at-gazetteer-scale.md) | SEO at gazetteer scale: population-gated static pages + chunked sitemaps | accepted |
| [0004](0004-shared-i18n-canonical-with-drift-gate.md) | Mobile-produced shared i18n canonical with a CI drift gate | accepted |
| [0005](0005-css-variable-design-system-dark-first.md) | CSS-variable design system, dark-first with a light theme | accepted |
| [0006](0006-test-pyramid-vitest-owns-logic.md) | Test pyramid: vitest owns logic, Playwright proves the app | accepted |
| [0007](0007-java-sole-data-tier.md) | The Java `api` is the sole, mandatory data tier (node-postgres removed) | accepted |
| [0008](0008-weather-hero-and-location-images.md) | Der Wetter-Hero und die Ortsbilder | accepted |
