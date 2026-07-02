# City-district / village search coverage

Goal: every German **Stadtteil, Ortsteil, Umgebung and Dorf** is findable in search
(then extended Europe-wide). The `places` table is the source; this doc rebuilds full
coverage on a fresh DB.

## Sources & why several are needed
- **GeoNames** (`web/scripts/load-geonames-db.mjs`): base cities + villages. Its loader
  now keeps **PPLX** (city sections/Stadtteile) — previously excluded, which is why
  urban quarters (e.g. Wieseck) were missing.
- **OSM place nodes + AREAS** (`scripts/import-osm-country.mjs`): the fine tail GeoNames
  lacks entirely (Kleinlinden, Richtsberg, Bahnhofsviertel, thousands of Ortsteile).
  Queries `nwr` (nodes, ways, relations with a place tag; areas get their centroid via
  `out center`), tiled over a country bbox. Ids are negative with per-type offsets
  (node = `-id`, way = `-1e12-id`, relation = `-2e12-id`) so nothing collides. Rows are
  ascii-backfilled (`f_unaccent`) and deduped vs GeoNames AND vs lower-priority OSM rows
  (node beats way beats relation) by slug + ~3 km.
- **OSM admin boundaries** (`scripts/import-osm-admin.mjs`): Stadtbezirke/Ortsteile that
  exist only as `boundary=administrative` `admin_level=9|10` relations (no place tag),
  stored as PPLX. Same id space — a relation already imported via its place tag simply
  hits ON CONFLICT.

## Rebuild steps
1. Load GeoNames (includes PPLX now): `node web/scripts/load-geonames-db.mjs`
2. Search indexes (substring + accent-insensitive + parent lookup):
   `psql $DATABASE_URL -f scripts/search-indexes.sql`
3. OSM districts/villages per country:
   - `npm run districts:de`        (Germany, nwr pass — ~380k rows over 120 tiles)
   - `npm run districts:de-admin`  (Germany, admin_level 9/10 boundary relations)
   - `npm run districts:at` / `npm run districts:ch` (DACH)
   - other countries: `node scripts/import-osm-country.mjs <cc> <S> <W> <N> <E> 0.8`
4. Verify: `node scripts/verify-districts.mjs` — checks known Ortsteile of 28 cities
   across every German region; exits 1 on any miss (regression gate).

Idempotent (`ON CONFLICT DO NOTHING`) — safe to re-run to fill gaps. Overpass rate-limits
under sustained load, so Europe-wide is an iterative, multi-run job.

## Europe rollout
- `npm run districts:europe` — resumable queue over 38 European countries
  (`import-osm-europe.mjs`, progress in `scripts/.europe-state.json`; re-run continues
  where it stopped, `--only CC,CC` for specific countries, `--reset` to start over).
- `npm run districts:fix-cc` — country bboxes overlap neighbours, so border places can
  carry the wrong country code; this reassigns every OSM row to the country of its
  nearest GeoNames row. **Run once after the queue finishes** (and any time single
  countries were imported).

## Worldwide
- `npm run districts:world-pplx <allCountries.txt>` — streams the GeoNames planet dump
  and additively imports every PPLX city district worldwide (+165k; Shibuya, Maadi, …).
- `npm run districts:metros` — OSM districts for 47 world metros (NYC…Tokyo) on a
  separate Overpass mirror (`OVERPASS_URL`, default kumi.systems), resumable via
  `.metros-state.json`; runs safely alongside the Europe queue.

## Related search features
- Districts carry their **parent city** ("Wieseck · Gießen") — nearest prominent place
  (pop ≥ 15k, non-PPLX) via the `places_parent_lookup` partial index; shown in search
  results and the overview hero, threaded through geolocation (`&parent=`).
- Search dedups by (name, country, parent), so same-named places in different cities all
  stay visible ("Wehrda · Marburg an der Lahn" and "Wehrda · Hünfeld").

## Coverage achieved (Germany)
430k+ DE places (from ~77k). Node pass + area pass, all 120 tiles each, 0 errors.
`verify-districts.mjs`: **157/157 (100 %)** across 28 cities (Berlin…Passau, Marburg
18/18 Ortsteile). 17k+ PPLX city districts.
