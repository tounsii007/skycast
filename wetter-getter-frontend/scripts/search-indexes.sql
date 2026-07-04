-- City search indexes for src/lib/db.ts → searchPlaces(). Run once per database
-- (idempotent). All keep the search fast on the ~5M-row places table.

-- 1) Substring search — find a city by any part of a long/compound name
--    ("am main" → Frankfurt am Main, "an der lahn" → Marburg an der Lahn).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 2) Accent/umlaut-insensitive search — "munchen"/"koln"/"luneburg" find their cities.
--    f_unaccent must be IMMUTABLE to be indexable, so wrap the 2-arg unaccent with an
--    explicit dictionary.
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE OR REPLACE FUNCTION f_unaccent(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
  AS $$ SELECT public.unaccent('public.unaccent'::regdictionary, $1) $$;

-- GIN trigram indexes over the folded name/ascii_name (used by the ≥3-char query path).
CREATE INDEX IF NOT EXISTS places_name_unaccent_trgm
  ON places USING gin (f_unaccent(lower(name)) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS places_ascii_unaccent_trgm
  ON places USING gin (f_unaccent(lower(ascii_name)) gin_trgm_ops);

-- Btree PREFIX indexes over the folded name/ascii_name. A leading-wildcard %so% can use no
-- index, so a lone 2–3 char token now searches an ANCHORED prefix (so%) instead — served by
-- these text_pattern_ops btrees. This is the fix for the slow "so"/"dia"/"Li" autocomplete
-- (was a ~0.8–1.2 s scan of all pop≥floor rows; now milliseconds). See buildPlaceSearchSql.
CREATE INDEX IF NOT EXISTS places_name_unaccent_prefix
  ON places (f_unaccent(lower(name)) text_pattern_ops);
CREATE INDEX IF NOT EXISTS places_ascii_unaccent_prefix
  ON places (f_unaccent(lower(ascii_name)) text_pattern_ops);

-- 3) Parent-city lookup ("Wieseck · Gießen"): tiny partial index over prominent places
--    only, so the per-result nearest-city LATERAL stays microseconds.
CREATE INDEX IF NOT EXISTS places_parent_lookup
  ON places (country_code, latitude, longitude)
  WHERE population >= 15000 AND feature_code <> 'PPLX';

-- 4) Reverse geocoding ("detect my location" → nearest real town, db.ts → reverseGeocode).
--    The tiered bbox lookup (pop ≥ 3000, then ≥ 200) previously BitmapAnd-ed the full
--    places_pop + places_lat_lon indexes (~30 ms); these small partial indexes serve each
--    tier with a direct range scan (~1.5 ms → /api/revgeo answers in ~15 ms end-to-end).
CREATE INDEX IF NOT EXISTS places_revgeo_town
  ON places (latitude, longitude) WHERE population >= 3000;
CREATE INDEX IF NOT EXISTS places_revgeo_village
  ON places (latitude, longitude) WHERE population >= 200;

-- 5) Persistent hero-image cache (seo-city.ts → cachedWikiImage). Resolving a town's
--    Wikipedia/Wikidata photo is a long sequential API chain and the dominant cost of a COLD
--    city-page render; caching the URL here makes it a one-time global cost. url = NULL is a
--    negative cache ("no photo exists"). The app also CREATE-IF-NOT-EXISTS-es this lazily.
CREATE TABLE IF NOT EXISTS place_images (
  key         text PRIMARY KEY,
  url         text,
  resolved_at timestamptz NOT NULL DEFAULT now()
);
