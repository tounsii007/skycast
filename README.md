# SKYCAST

Monorepo for the SKYCAST weather product — one repository, one CI.

```
skycast/
├── web/        Next.js 16 / React 19 web app
├── mobile/     Flutter (iOS + Android) app
├── api/        Spring Boot weather-aggregation backend (optional; apps fall back to public APIs)
├── shared/     Single source of truth shared by both apps
│   └── i18n/   conditions · uv/aqi bands · copilot phrases · pollen · wmo→kind
├── scripts/    check-shared-drift.mjs (combined drift gate)
└── .github/workflows/ci.yml   the single CI pipeline
```

Both apps consume the same weather LLM-copilot design and the same `shared/i18n`
canonical, so localization + logic can't silently drift apart (ADR-001,
option *B-hardened*). Drift guards on each side + a combined CI gate enforce it.

## Develop

```sh
# Web
cd web && npm install && npm run dev

# Mobile
cd mobile && flutter pub get && flutter run

# API (optional backend; the apps fall back to public APIs without it)
cd api && mvn spring-boot:run
```

## Test

```sh
cd web    && npm test && npm run build
cd mobile && flutter test
node scripts/check-shared-drift.mjs      # mobile ⇄ web shared-data agreement
```

## Shared source of truth

`shared/i18n/*.json` is **generated from the mobile app** (the producer) and
consumed by both:

```sh
cd mobile && flutter test --dart-define=SKYCAST_GEN=true test/gen_shared_i18n_test.dart
```

See `mobile/shared/README.md` for the producer/consumer/guard model and the
current web-phrase reconciliation backlog.

## CI

A single GitHub Actions workflow (`.github/workflows/ci.yml`) runs four jobs:
**mobile** (`flutter analyze` + `flutter test`), **web** (`npm ci` + `vitest` +
`next build`), **api** (`mvn -B clean package` — the Spring Boot backend), and
**drift** (regenerates the canonical from mobile and verifies both apps agree).
A divergence on either side fails the build.
