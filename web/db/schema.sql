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
