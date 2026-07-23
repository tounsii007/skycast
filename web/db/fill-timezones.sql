-- Fill places.timezone for every row that has none.
--
-- WHY: a place without an IANA zone falls through to the MET Norway fallback's
-- longitude-derived `Etc/GMT±N`, which cannot express a half-hour zone (Newfoundland is
-- UTC-2:30) and has no DST rules — so its displayed local clock is wrong by up to 1.5 h.
-- 99.7% of the gaps are OSM-sourced rows (id < 0); GeoNames rows almost always carry a zone.
--
-- STRATEGY, most-certain first. Every step only touches rows that are STILL empty, so the
-- script is idempotent and safe to re-run after a data reload.
--   1. Countries with exactly ONE zone in the reference data  → exact, no guessing.
--   2. Same 1°x1° grid cell within the same country           → geographic, handles the
--      overseas territories that make FR/ES/GB "multi-zone" (Canaries, Guadeloupe, …).
--   3. Nearest neighbouring grid cell (±2°) within the country → fills sparse cells.
--   4. Country's most common zone                              → last resort.
--
-- Grid aggregation (rather than a per-row nearest-neighbour) keeps this to a handful of
-- set-based statements instead of ~2.2M lateral lookups.
--
-- Run:  docker compose exec -T postgres psql -U skycast -d skycast -f - < web/db/fill-timezones.sql

\set ON_ERROR_STOP on
\timing on

BEGIN;

-- Audit + undo trail: which rows were empty before this ran, and which step filled them.
-- Without it, a backfilled (derived) zone is indistinguishable from an authoritative
-- GeoNames one afterwards. Kept permanently — it is small (ids only) and makes both a
-- rollback and a later "re-derive with better data" pass possible.
CREATE TABLE IF NOT EXISTS places_tz_backfill (
  id       bigint PRIMARY KEY,
  step     text        NOT NULL,
  filled   text        NOT NULL,
  filled_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO places_tz_backfill (id, step, filled)
SELECT id, 'pending', ''
FROM places
WHERE (timezone IS NULL OR timezone = '')
ON CONFLICT (id) DO NOTHING;

-- Reference: every row that already has a trustworthy zone.
CREATE TEMP TABLE tz_ref ON COMMIT DROP AS
SELECT country_code, latitude, longitude, timezone
FROM places
WHERE timezone IS NOT NULL AND timezone <> '';

-- ── 1. Single-zone countries — exact ────────────────────────────────────────────────────
WITH one AS (
  SELECT country_code, min(timezone) AS tz
  FROM tz_ref
  GROUP BY country_code
  HAVING count(DISTINCT timezone) = 1
)
UPDATE places p
SET timezone = one.tz
FROM one
WHERE p.country_code = one.country_code
  AND (p.timezone IS NULL OR p.timezone = '');

UPDATE places_tz_backfill b SET step = 'step1_single_zone_country', filled = p.timezone
FROM places p WHERE p.id = b.id AND b.step = 'pending' AND p.timezone IS NOT NULL AND p.timezone <> '';

-- ── 2. Same 1° cell, same country ───────────────────────────────────────────────────────
CREATE TEMP TABLE tz_grid ON COMMIT DROP AS
SELECT country_code,
       floor(latitude)::int  AS glat,
       floor(longitude)::int AS glon,
       mode() WITHIN GROUP (ORDER BY timezone) AS tz
FROM tz_ref
GROUP BY 1, 2, 3;

CREATE INDEX tz_grid_lookup ON tz_grid (country_code, glat, glon);
ANALYZE tz_grid;

UPDATE places p
SET timezone = g.tz
FROM tz_grid g
WHERE (p.timezone IS NULL OR p.timezone = '')
  AND p.country_code = g.country_code
  AND floor(p.latitude)::int  = g.glat
  AND floor(p.longitude)::int = g.glon;

UPDATE places_tz_backfill b SET step = 'step2_same_grid_cell', filled = p.timezone
FROM places p WHERE p.id = b.id AND b.step = 'pending' AND p.timezone IS NOT NULL AND p.timezone <> '';

-- ── 3. Nearest cell within ±2°, same country ────────────────────────────────────────────
UPDATE places p
SET timezone = n.tz
FROM (
  SELECT q.id,
         (SELECT g.tz
            FROM tz_grid g
           WHERE g.country_code = q.country_code
             AND g.glat BETWEEN floor(q.latitude)::int  - 2 AND floor(q.latitude)::int  + 2
             AND g.glon BETWEEN floor(q.longitude)::int - 2 AND floor(q.longitude)::int + 2
           ORDER BY (g.glat + 0.5 - q.latitude) ^ 2 + (g.glon + 0.5 - q.longitude) ^ 2
           LIMIT 1) AS tz
    FROM places q
   WHERE q.timezone IS NULL OR q.timezone = ''
) n
WHERE p.id = n.id AND n.tz IS NOT NULL;

UPDATE places_tz_backfill b SET step = 'step3_nearest_cell', filled = p.timezone
FROM places p WHERE p.id = b.id AND b.step = 'pending' AND p.timezone IS NOT NULL AND p.timezone <> '';

-- ── 4. Country majority — last resort ───────────────────────────────────────────────────
WITH majority AS (
  SELECT country_code, mode() WITHIN GROUP (ORDER BY timezone) AS tz
  FROM tz_ref
  GROUP BY country_code
)
UPDATE places p
SET timezone = m.tz
FROM majority m
WHERE p.country_code = m.country_code
  AND (p.timezone IS NULL OR p.timezone = '');

UPDATE places_tz_backfill b SET step = 'step4_country_majority', filled = p.timezone
FROM places p WHERE p.id = b.id AND b.step = 'pending' AND p.timezone IS NOT NULL AND p.timezone <> '';

COMMIT;

-- Result
SELECT count(*) FILTER (WHERE timezone IS NULL OR timezone = '') AS ohne_tz,
       count(*) FILTER (WHERE timezone LIKE 'Etc/%')             AS etc_gmt,
       count(*)                                                   AS gesamt
FROM places;
