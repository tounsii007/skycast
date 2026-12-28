# WEATHERVIO shared source of truth

Language-neutral, app-neutral data that **both** WEATHERVIO codebases consume, so
the two can't silently drift apart:

- `mobile/` — Flutter app (this repo, the authoritative producer)
- `web/` — Next.js web app (this repository)

This is ADR-001 option **B-hardened**: keep both codebases, but pull the data
that has historically drifted into one source plus an automated **drift guard**
on each side, enforced by a **combined-CI** gate.

## What lives here

```
shared/i18n/
  conditions.json       # WeatherKind → UI label, 29 languages
  uv-bands.json         # { thresholds, labels: { <lang>: [5] } }   (UI)
  aqi-bands.json        # { thresholds, labels: { <lang>: [6] } }   (UI)
  copilot-phrases.json  # copilot prose templates, 29 languages × ~52 keys
  pollen-levels.json    # copilot pollen labels, 29 languages
  wmo-codes.json        # WMO code → { kind, label, short }
```

## Producer (mobile is the source)

Generated from the mobile app's own functions — never hand-edited — so it can't
disagree with mobile by construction. After intentionally changing a label /
phrase in mobile source, regenerate and commit:

```sh
flutter test --dart-define=WEATHERVIO_GEN=true test/gen_shared_i18n_test.dart
```

## Consumers + drift guards

| Side  | Guard | Enforces |
|-------|-------|----------|
| Mobile | `test/shared_i18n_drift_test.dart` (always on) | all 6 datasets, exactly |
| Web   | `web/src/test/shared-i18n-drift.test.ts` | conditions/uv/aqi/pollen exactly; **wmo → kind** (logic, not display copy); **phrases** minus a documented backlog |

Both guards **skip** when the canonical isn't present, so a missing canonical
never reddens CI (the mobile repo is not durable in every sandbox).

### Web phrase backlog

The web copilot prose lags some later mobile edits (mostly `a.location`, plus
`a.greeting` and a few `r.*` keys in ~15 languages), and the mobile-only `week`
feature (`a.week`/`a.weekDay`) was never ported. These are listed explicitly in
the web guard (`KNOWN_PHRASE_DRIFT` + `PHRASE_SKIP`) as the **reconcile backlog**:
the guard still fails on any *new* drift, and conforming a web value to the
canonical + deleting its entry is always allowed (never reddens).

> **Prime directive — keep CI green.** When extending a guard, reconcile the
> consumer to the canonical first (or record the gap as backlog); never land a
> guard that reddens an already-green CI.

## Combined CI

`scripts/check-shared-drift.mjs` regenerates the canonical from `mobile/`
and runs both applications' translation and logic-parity guards. It also checks
the generated product-state consumers. Run it from the monorepo root:

```sh
node scripts/check-shared-drift.mjs      # from the monorepo root
```

## Roadmap

1. **Burn down the web phrase backlog** — conform the listed web values to the
   canonical, deleting each from `KNOWN_PHRASE_DRIFT`; port the `week` feature to
   web's rule engine, then drop `PHRASE_SKIP`.
2. **Physical consumption** — have each app *load* the JSON instead of keeping a
   parallel copy (mobile via codegen, web via `import`). The guards already
   remove the drift *risk*; this removes the duplication.
3. **Extend further** — copilot intent keywords + the copilot's own lowercase
   condition/UV/AQI prose are the remaining shared surfaces.

## Product recovery states

`i18n/product-states.json` is maintained directly as the canonical dictionary for
warning coverage, retries, empty search results and other recovery states (34
languages). It is an exception to the mobile-producer model above. Generate the
web JSON and mobile Dart consumers with `node scripts/sync-product-states.mjs`;
`node scripts/sync-product-states.mjs --check` fails on drift. Use the repository's
French apostrophe and RTL digit/calendar policies when editing translations.
