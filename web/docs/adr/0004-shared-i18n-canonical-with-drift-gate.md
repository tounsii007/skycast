# 0004 — Mobile-produced shared i18n canonical with a CI drift gate

- Status: accepted (backfilled; the monorepo README calls this ADR-001
  "option B-hardened" — this record is its written-down form for `web/`)
- Date: 2026-07-02

## Context

Web (Next.js) and mobile (Flutter) ship the same weather copilot and the same
condition/UV/AQI/pollen vocabulary in ~30 languages. Two hand-maintained copies
of that data drift silently — the worst failure mode is a *plausible* wrong
label in a language no maintainer reads.

## Decision

`shared/i18n/*.json` is the single canonical, **generated from the mobile app**
(the producer) via `flutter test --dart-define=SKYCAST_GEN=true`. Web is a pure
consumer. Two guards enforce it:

- `src/test/shared-i18n-drift.test.ts` (vitest) fails the web build when web
  data disagrees with the canonical.
- The monorepo CI `drift` job regenerates the canonical from mobile and fails
  if either side diverges.

## Consequences

- Localization and copilot logic cannot drift apart without CI turning red;
  translation review happens once and serves both apps.
- Web cannot hot-patch shared strings — fixes route through the producer, which
  is slower but is exactly the point.
- The gate makes the web-phrase reconciliation backlog explicit
  (`mobile/shared/README.md`) instead of letting it hide.
