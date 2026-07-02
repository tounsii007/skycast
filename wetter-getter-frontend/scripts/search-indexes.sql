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

-- (The plain lower()-prefix indexes places_lname_prefix / places_lascii_prefix already
--  exist and serve the 1–2 char query path where trigram can't help.)

-- 3) Parent-city lookup ("Wieseck · Gießen"): tiny partial index over prominent places
--    only, so the per-result nearest-city LATERAL stays microseconds.
CREATE INDEX IF NOT EXISTS places_parent_lookup
  ON places (country_code, latitude, longitude)
  WHERE population >= 15000 AND feature_code <> 'PPLX';
