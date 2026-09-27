-- SkyCast places database — schema for the worldwide GeoNames dataset (~5M places).
-- Applied (idempotently) by scripts/load-geonames-db.mjs and by the Postgres
-- container's init. Denormalised on purpose: country_code + region_slug live on
-- `places` so the hot read paths (map bbox, URL resolution) never join 5M rows.

-- Countries (ISO-3166). Reference table for display names + country hubs.
CREATE TABLE IF NOT EXISTS countries (
  code          TEXT PRIMARY KEY,            -- ISO-3166 alpha-2 ('DE')
  iso3          TEXT,                        -- alpha-3 ('DEU')
  name          TEXT NOT NULL,               -- English name ('Germany')
  slug          TEXT NOT NULL UNIQUE,        -- URL slug ('germany')
  capital       TEXT,
  continent     TEXT,                        -- 'EU','AS',...
  population    BIGINT,
  area_km2      DOUBLE PRECISION,
  currency_code TEXT,
  languages     TEXT,                        -- comma-separated locale codes
  phone         TEXT
);

-- Regions = GeoNames admin1 (Bundesland / state / province). Reference table for
-- region hubs + 3-level URL disambiguation.
CREATE TABLE IF NOT EXISTS regions (
  code          TEXT PRIMARY KEY,            -- GeoNames admin1 code ('DE.05')
  country_code  TEXT NOT NULL,               -- 'DE'
  name          TEXT NOT NULL,               -- 'Hesse'
  slug          TEXT NOT NULL,               -- 'hesse'
  UNIQUE (country_code, slug)
);

-- Places = every settlement (Stadt / Ort). The 5M-row hot table.
CREATE TABLE IF NOT EXISTS places (
  id            BIGINT PRIMARY KEY,          -- GeoNames id (stable, dedupes sources)
  name          TEXT NOT NULL,               -- display name (Stadt / Ort)
  ascii_name    TEXT,                        -- ASCII fold (search / fallback)
  slug          TEXT NOT NULL,               -- slugified name (URL segment)
  country_code  TEXT NOT NULL,               -- 'DE' (denormalised)
  admin1_code   TEXT,                        -- 'DE.05' (-> regions.code)
  region_slug   TEXT,                        -- 'hesse' (denormalised for URL build)
  admin2_code   TEXT,                        -- county / Kreis / district
  feature_code  TEXT,                        -- 'PPL','PPLC','PPLA',...
  latitude      DOUBLE PRECISION NOT NULL,
  longitude     DOUBLE PRECISION NOT NULL,
  population    BIGINT NOT NULL DEFAULT 0,
  elevation     INTEGER,                     -- metres (NULL if unknown)
  timezone      TEXT,
  -- TRUE only for a non-most-populous same-name place in its country (a "shadow") —
  -- it gets a region-qualified 3-level URL. The default (false) owns the clean
  -- 2-level URL, so resolution is correct without touching the millions of unique
  -- slugs. Set by the loader after each load (only the small shadow minority).
  is_shadowed   BOOLEAN NOT NULL DEFAULT false
);

-- Exonyms / alternate-language names (Nizza -> Nice). country-scoped.
CREATE TABLE IF NOT EXISTS place_aliases (
  alias_slug    TEXT NOT NULL,               -- 'nizza'
  country_code  TEXT NOT NULL,               -- 'FR'
  place_id      BIGINT NOT NULL,             -- -> places.id
  PRIMARY KEY (country_code, alias_slug, place_id)
);

-- Indexes for the app's access patterns.
CREATE INDEX IF NOT EXISTS places_lat_lon        ON places (latitude, longitude);        -- map bbox window
CREATE INDEX IF NOT EXISTS places_pop            ON places (population DESC);             -- ranking / top-N
CREATE INDEX IF NOT EXISTS places_country_slug   ON places (country_code, slug);          -- resolveCityPath
CREATE INDEX IF NOT EXISTS places_slug           ON places (slug);                        -- resolveCityLoose (bare slug)
CREATE INDEX IF NOT EXISTS places_country_region ON places (country_code, region_slug);   -- region hub
CREATE INDEX IF NOT EXISTS places_country_slug_pop ON places (country_code, slug, population DESC); -- resolveCityPath + is_primary pass
CREATE INDEX IF NOT EXISTS places_cc_pop          ON places (country_code, population DESC); -- allCountriesDetailed: top-1 place per country (LATERAL LIMIT 1)
-- Partial index = exactly the INDEXABLE sitemap set (primary, non-shadowed, pop>=1),
-- ordered for KEYSET pagination (population DESC, id). Makes the indexable count and
-- each deep sitemap chunk O(limit) instead of O(offset)/seq-scan (see lib/db/seo.ts).
CREATE INDEX IF NOT EXISTS places_indexable ON places (population DESC, id) WHERE (NOT is_shadowed AND population >= 1);

-- An ADMINISTRATIVE SEAT is indexable by status, not by size: GeoNames records no population at
-- all for 12,048 district capitals, so the population-only rule above kept every one of them out
-- of the index and out of the sitemap. These two indexes make that rule affordable.
-- ACHTUNG BEIM AENDERN DER CODELISTE: `IF NOT EXISTS` vergleicht nur den NAMEN, nie das
-- Praedikat. Ein neuer Code hier bleibt auf einer bestehenden Datenbank also wirkungslos, und
-- schlimmer: die Abfrage in PlaceRepository (ADMIN_SEATS) fragt dann nach mehr Codes, als der
-- Teilindex abdeckt, womit der Planer ihn verwirft — der Sitemap-Zaehler faellt von 0,16 s auf
-- 3,6 s zurueck und lief damit schon einmal in nginx' Timeout. Eine laufende Datenbank braucht
--   DROP INDEX places_admin_seat;  DROP INDEX places_sitemap_dedup;
-- und danach diese Datei erneut. 27.09.2026 um 'PPLG' erweitert (Regierungssitz; neun Zeilen
-- weltweit, Begruendung an ADMIN_SEAT_CODES in web/src/lib/seo/place-format.ts).
CREATE INDEX IF NOT EXISTS places_admin_seat ON places (population DESC, id)
  WHERE NOT is_shadowed AND feature_code IN ('PPLC','PPLA','PPLA2','PPLA3','PPLG');

-- The sitemap count/keyset/boundaries filter by eligibility and then anti-join on
-- (country_code, slug, id) to keep one row per group. Nothing indexed that combination, so each
-- pass sorted ~130k rows: a cold count took 3.6 s and the first request after a cache flush ran
-- into nginx's timeout. With this index it is 0.16 s. NOTE the 2000 literal is
-- PRIMARY_CITY_MIN_POP — a partial index cannot take a parameter, so raising that floor means
-- rebuilding this index.
CREATE INDEX IF NOT EXISTS places_sitemap_dedup ON places (country_code, slug, id)
  WHERE NOT is_shadowed AND (population >= 2000 OR feature_code IN ('PPLC','PPLA','PPLA2','PPLA3','PPLG'));
CREATE INDEX IF NOT EXISTS regions_country       ON regions (country_code);
CREATE INDEX IF NOT EXISTS aliases_lookup        ON place_aliases (country_code, alias_slug);

-- Per-country map label anchors (population-weighted centroids). Materialised so
-- every app instance reads the ~200-row summary instantly instead of aggregating
-- millions of rows on each cold start. The loader REFRESHes it after a data load.
CREATE MATERIALIZED VIEW IF NOT EXISTS country_anchors AS
  SELECT country_code AS cc,
         SUM(latitude * population)  / NULLIF(SUM(population), 0) AS lat,
         SUM(longitude * population) / NULLIF(SUM(population), 0) AS lon,
         SUM(population) AS pop
    FROM places
   GROUP BY country_code
  HAVING SUM(population) > 400000;

-- Coverage summary per (continent, country): how many places are loaded, how many
-- are indexable (population >= 1) and how many distinct regions they span. Materialised
-- so a coverage check / admin view reads a ~250-row rollup instead of GROUP BY-ing the
-- 5M-row places table. The loader REFRESHes it after each data load. This is the table
-- that answers "are all places present, by country / region / continent?" instantly.
CREATE MATERIALIZED VIEW IF NOT EXISTS place_coverage AS
  SELECT COALESCE(c.continent, '??')              AS continent,
         p.country_code                           AS country_code,
         COALESCE(c.name, p.country_code)          AS country_name,
         count(*)                                  AS places,
         count(*) FILTER (WHERE p.population >= 1) AS indexable,
         count(DISTINCT p.region_slug)
           FILTER (WHERE p.region_slug IS NOT NULL AND p.region_slug <> '') AS regions
    FROM places p
    LEFT JOIN countries c ON c.code = p.country_code
   GROUP BY c.continent, p.country_code, c.name;
-- One row per country → a UNIQUE index enables REFRESH ... CONCURRENTLY later if needed.
CREATE UNIQUE INDEX IF NOT EXISTS place_coverage_pk       ON place_coverage (country_code);
CREATE INDEX        IF NOT EXISTS place_coverage_continent ON place_coverage (continent);

-- ─────────────────────────────────────────────────────────────────────────────
-- Per-endpoint API call counters (see src/lib/api-stats.ts). High-volume safe:
-- BIGINT counts (up to ~9.2e18), additive UPSERT from each server instance's batched
-- in-memory deltas → the row is the true global total across horizontally-scaled
-- instances. The app also creates this lazily (CREATE TABLE IF NOT EXISTS) on first
-- flush, so this block is just the canonical definition for fresh installs.
CREATE TABLE IF NOT EXISTS api_stats (
  endpoint     TEXT        NOT NULL,
  method       TEXT        NOT NULL,
  call_count   BIGINT      NOT NULL DEFAULT 0,
  err_count    BIGINT      NOT NULL DEFAULT 0,
  total_ms     BIGINT      NOT NULL DEFAULT 0,
  first_called TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_called  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (endpoint, method)
);

-- Frontend view-hit counters (see src/lib/api-stats.ts + src/app/api/views). One row
-- per normalized screen name ("weather", "map", "travel", "home", …); the client
-- beacons POST /api/views on every view load. BIGINT, additive UPSERT, lazily created.
CREATE TABLE IF NOT EXISTS view_stats (
  view       TEXT        PRIMARY KEY,
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Per-PAGE hit counters (aggregated, anonymous — no IP, no per-visit rows). `path` is the
-- canonical, locale-stripped, query-free page path (e.g. /weather/germany/berlin); `category`
-- is its first segment for dashboard rollups. Bounded by the page count (~232k). See
-- src/lib/api-stats.ts + src/app/api/views. Also created lazily by the Java StatsRepository.
CREATE TABLE IF NOT EXISTS page_stats (
  path       TEXT        PRIMARY KEY,
  category   TEXT        NOT NULL DEFAULT '',
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS page_stats_cat_idx ON page_stats (category);

-- Per-DIMENSION hit counters (country/lang/device/engine/source × low-cardinality bucket).
-- Global breakdowns only (no path×dim explosion) — a few hundred rows total. Anonymous.
CREATE TABLE IF NOT EXISTS dim_stats (
  dim        TEXT        NOT NULL,
  value      TEXT        NOT NULL,
  hit_count  BIGINT      NOT NULL DEFAULT 0,
  first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (dim, value)
);
