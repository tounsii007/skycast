# City-district / village search coverage

Goal: every German **Stadtteil, Ortsteil, Umgebung and Dorf** is findable in search
(then extended Europe-wide). The `places` table is the source; this doc rebuilds full
coverage on a fresh DB.

## Sources & why two are needed
- **GeoNames** (`web/scripts/load-geonames-db.mjs`): base cities + villages. Its loader
  now keeps **PPLX** (city sections/Stadtteile) — previously excluded, which is why
  urban quarters (e.g. Wieseck) were missing.
- **OpenStreetMap** (`scripts/import-osm-country.mjs`): the fine tail GeoNames lacks
  entirely (Kleinlinden, Richtsberg, Frankfurt's Bahnhofsviertel/Nordend, thousands of
  Ortsteile). Overpass place nodes, tiled over a country bbox, inserted with
  `id = -(osm_id)` (negative → never collides with GeoNames ids), then ascii-backfilled
  and deduped against GeoNames by slug + ~3 km.

## Rebuild steps
1. Load GeoNames (includes PPLX now): `node web/scripts/load-geonames-db.mjs`
2. Search indexes (substring + accent-insensitive): `psql $DATABASE_URL -f scripts/search-indexes.sql`
3. OSM districts/villages per country:
   - `npm run districts:de`   (Germany — ~300k nodes, all 120 tiles; ~15 min)
   - `npm run districts:at` / `npm run districts:ch` (DACH)
   - other countries: `node scripts/import-osm-country.mjs <cc> <S> <W> <N> <E> 0.8`

Idempotent (`ON CONFLICT DO NOTHING`) — safe to re-run to fill gaps. Overpass rate-limits
under sustained load, so Europe-wide is an iterative, multi-run job.

## Coverage achieved (Germany)
~377k DE places (from ~77k). All 120 tiles imported, 0 errors. Spot-checks: Marburg
18/18 Ortsteile, Augsburg 7/7, Frankfurt/Berlin/Hamburg/München/Köln/Leipzig/Kiel
districts all present. 17k PPLX city districts.
