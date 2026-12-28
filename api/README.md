# Weathervio API

Spring Boot 4.2 weather aggregation and persistence backend. Build and run with
JDK 25; the compiler emits release-23 bytecode. HTTP port: `8080`; base path:
`/api/v1`. API documentation: `/swagger-ui.html`.

```sh
mvn spring-boot:run
mvn -B -ntp clean verify
```

The headless aggregation profile is available with
`mvn spring-boot:run -Dspring-boot.run.profiles=smoke`.

Web server calls use `WEATHERVIO_BACKEND_ORIGIN` and an internal
`SKYCAST_INTERNAL_API_TOKEN`. The optional public browser override is
`NEXT_PUBLIC_WEATHERVIO_API`. Forecast fallbacks support limited development
without the backend; persisted places, analytics and subscriptions need PostgreSQL.
Open-Meteo supports an optional server-side commercial key; MET Norway is the
forecast fallback. Radar is served through the web provider proxies.

## Database upgrades

Flyway owns the application tables in `src/main/resources/db/migration/`:

- V1 adopts existing tables without deleting rows and adds the historic hero columns.
- V2 adds the hourly performance histogram while preserving legacy global counters.

Existing non-empty schemas are baselined at version **0**, so V1 still runs.
Applied SQL is immutable: add V3 and later files for subsequent changes. Checksum
mismatches stop migration; automatic repair and clean are disabled. Take a verified
backup before rollout. Rolling back code does not roll back schema: use additive,
backwards-compatible changes and a forward correction for migration defects.

Docker sets `SKYCAST_DB_MIGRATE_ON_STARTUP=true`, making migration part of API
startup before the frontend dependency becomes healthy. Local default is `false`:
repositories share a synchronized lazy migrator, and failed connections are retried
on the next use. The separate cache pool uses the same migration gate. The external
GeoNames/place schema and imports remain under `web/db/`; V1 does not replace them.

The PostgreSQL CI fixture runs `PlaceRepositoryFixtureIT` and
`DatabaseMigrationsFixtureIT`, including empty-schema creation, legacy-data adoption,
repeat application, checksum rejection and histogram aggregation.

## Anonymous performance reports

`POST /api/v1/vitals` accepts metric, rating, value, a known page family and a
coarse device class. The web beacon sends no URL, search query, city, visitor ID or IP.
Measurements outside the supported ranges are discarded. Old clients remain
compatible with `other` / `unknown` dimensions.

`GET /api/v1/vitals/summary?days=7` requires the internal token header, like all
app-state endpoints. `days` is bounded to 1–30. Each metric/page-family/device result
contains sample count, mean and **p75UpperBound**: the upper edge of the histogram
bucket containing the 75th percentile, not an exact percentile. Times use
milliseconds; CLS remains unitless. Hourly cells older than 31 days are pruned each
hour after migration is ready. Historical `web_vitals` global counters are preserved.

```sh
curl --fail -H "X-Skycast-Internal-Token: $SKYCAST_INTERNAL_API_TOKEN" \
  "http://localhost:8080/api/v1/vitals/summary?days=7"
```

CI runs the API coverage gate with `mvn -B -ntp clean verify`.
