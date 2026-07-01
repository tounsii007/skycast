-- Substring city search (findable by any part of a long/compound name, e.g.
-- "am main" → Frankfurt am Main, "an der lahn" → Marburg an der Lahn).
-- GIN trigram indexes make the leading-wildcard %…% fast on the ~5M-row places table.
-- Run once per database (idempotent). See src/lib/db.ts → searchPlaces().
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS places_name_trgm  ON places USING gin (lower(name) gin_trgm_ops);
CREATE INDEX IF NOT EXISTS places_ascii_trgm ON places USING gin (lower(ascii_name) gin_trgm_ops);
