# SKYCAST / Weathervio

Monorepo for the Weathervio weather product: Next.js web app, Flutter mobile app and Spring Boot data tier.

The canonical development source is `web/`. The improvements previously isolated
in `local-app/` have been reconciled into it; `local-app/` remains a historical
sample-preview copy. Do not deploy that copy or use its version as the current
release. The November 29 iteration evidence is recorded in
`web/releases/optimization-2026-11-29.json` and `auswertung/optimization-2026-11-29/`.

| Directory | Purpose |
| --- | --- |
| `web/` | Active Next.js 16 / React 19 application |
| `mobile/` | Active Flutter application for Android and iOS |
| `api/` | Spring Boot 4.2 backend, JDK 25 build and runtime, Java 23 bytecode |
| `shared/` | Shared translations and behavioural fixtures |
| `deploy/` | Docker/NGINX operations, verified backups and deployment checks |
| `wetter-getter-frontend/` | Inactive legacy application; not part of the default deployment |

## Develop

The web app uses Node.js 26.14.0 LTS (see `.nvmrc`) and npm 12.2.3.

```sh
npm install --global npm@12.2.3
cd web
npm ci
npm run dev
```

To regenerate either Next.js lockfile with npm 12.2.3, run
`npm install --ignore-scripts --strict-peer-deps` from its app directory.
The [npm lockfile-only bug](https://github.com/npm/cli/issues/9800) affects
Tailwind's bundled WASM dependency.

Both apps scope ESLint peer overrides to the three plug-ins bundled by
`eslint-config-next@16.5.0` whose declared ranges lag its ESLint 10 support.
CI checks strict installs and runs lint for both apps.

For the explicitly labelled, loopback-only sample preview, use
`npm run preview:local` in `web/`, then open `http://localhost:3005/de`.
These generated readings are for UI review; the live data check below must run
against the actual deployed service. `npm run check:release` checks the four
application version fields, and `node --test scripts/data-health.test.mjs`
checks the probe's failure classifications without external requests.

```sh
cd mobile
flutter pub get
flutter run
```

```sh
cd api
mvn spring-boot:run
```

Web server-to-server calls use `WEATHERVIO_BACKEND_ORIGIN` and
`SKYCAST_INTERNAL_API_TOKEN`. The optional browser API override is
`NEXT_PUBLIC_WEATHERVIO_API`; never put the internal token in a public variable.
See `.env.example` and [deployment instructions](DEPLOYMENT.md).
Basic weather views have provider fallbacks; persisted places, analytics and other
data-tier features require the API and PostgreSQL.

## Validate

```sh
cd web
npm run lint
npm test
npm run build
npm run e2e
```

```sh
cd mobile
flutter analyze
flutter test
```

```sh
cd api
mvn -B -ntp clean verify
```

From the repository root:

```sh
node scripts/check-shared-drift.mjs
python deploy/backup.test.py
```

`npm run build` explicitly uses the supported Webpack compiler. The local
Turbopack production build stalled during compilation; development continues
to use Turbopack.

`.github/workflows/ci.yml` enforces lint, coverage, builds, Chromium/WebKit checks,
mobile analysis/tests/signing protection, dependency/configuration scans, and
shared-data agreement. A disposable PostgreSQL job tests place resolution,
versioned schema upgrades, the Java-to-Next production data chain and a real
backup/restore round trip. Local tests that require this fixture are gated by
`SEO_FIXTURE_DB=1`; do not point them at a production database.

## Shared data

Most `shared/i18n/*.json` files are generated from mobile:

```sh
cd mobile
flutter test --dart-define=WEATHERVIO_GEN=true test/gen_shared_i18n_test.dart
```

Product recovery/status text instead has its canonical source in
`shared/i18n/product-states.json`. After editing it, run
`node scripts/sync-product-states.mjs` from the root; `--check` verifies both generated
consumers. See [shared data documentation](shared/README.md).

## Reliability and operation

The server forecast shares one ten-second budget across providers, body reads and
retries (`SSR_FORECAST_BUDGET_MS`, clamped to 1–20 seconds). Per-attempt fallback
settings cannot extend that total deadline.

Application tables are adopted by additive Flyway migrations under
`api/src/main/resources/db/migration/`. Docker enables migration at API startup;
local runs migrate on first use so the API can start without PostgreSQL.
Historical GeoNames imports remain managed by `web/db/` and the loading scripts.

See [backup and restore operation](DEPLOYMENT.md#verified-backups-and-restore-drills)
and the [API documentation](api/README.md) for migrations and anonymous performance
histograms. Production rollout and offsite credentials are separate operational
steps; changing source files does not deploy them.

Optional server-side air readings and city briefs have a separate 1.5-second
deadline (`SSR_OPTIONAL_WEATHER_BUDGET_MS`, clamped to 250–5000 ms), including
cancellation of retries and provider workers. Their deadline is separate from the
main forecast's provider budget.
Last-good air/model responses retain their original check time and are displayed
as stale; unavailable measurements never imply an all-clear.

The read-only data readiness probe checks response bodies as well as HTTP status:

```sh
cd web
npm run smoke:data -- --base=https://weathervio.com
```

It exits with status 1 for failed, invalid or stale data. It does not change server
configuration or deploy a fix. See the deployment notes for investigating failures.
Local implementation versions and validation evidence for the November production
review are recorded in `web/releases/iterations-2026-11-23.json`.
