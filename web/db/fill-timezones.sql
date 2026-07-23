-- Fill places.timezone for every row that has none.
--
-- WHY: a place without an IANA zone falls through to the MET Norway fallback's
-- longitude-derived `Etc/GMT±N`, which cannot express a half-hour zone (Newfoundland is
-- UTC-2:30) and has no DST rules — so its displayed local clock is wrong by up to 1.5 h.
-- On the first run 2,243,743 of 7,392,043 rows were affected; 99.7% of them OSM-sourced
-- (id < 0), since GeoNames rows almost always carry a zone.
--
-- STRATEGY, most-certain first. Every stage only considers rows still unassigned, so the
-- script is idempotent and safe to re-run after a data reload.
--   1. Countries with exactly ONE zone in the reference data  → exact, no guessing.
--   2. Same 1°x1° grid cell within the same country           → geographic. This is what
--      makes overseas territories come out right: a country-wide majority would put the
--      Canaries on Europe/Madrid and the Azores/Madeira on Europe/Lisbon.
--   3. Nearest neighbouring grid cell (±2°) within the country → fills sparse cells.
--   4. Country's most common zone                              → last resort (never fired
--      on the first run — nothing was filled by the crude guess).
--
-- WHY TWO PHASES: `places` carries ~20 indexes (4 of them trigram) that must be maintained
-- for every updated row, which is what makes the write expensive — the first version of this
-- script spent 41 minutes in ONE transaction, with no visible progress, no way to interrupt
-- it, and a large WAL/bloat footprint. So the assignment is computed once into a small work
-- table (a plain PK, cheap to fill), and only then written back to `places` in COMMITTED
-- BATCHES. Progress is printed, the run can be stopped at any point, and re-running simply
-- continues with whatever is still unassigned.
--
-- Readers are never blocked (MVCC), so the app stays fully responsive throughout.
--
-- Run:  docker compose exec -T postgres psql -U skycast -d skycast -f - < web/db/fill-timezones.sql
--       (batch size: adjust the SET skycast.tz_batch below; default 25000)

\set ON_ERROR_STOP on
\timing off

-- Batch size for phase 2, as a custom GUC so the PL/pgSQL loop below can read it.
SET skycast.tz_batch = 25000;

-- ── Audit + undo trail ──────────────────────────────────────────────────────────────────
-- Which rows were derived, by which stage, and to what. Without this a derived zone is
-- indistinguishable from an authoritative GeoNames one afterwards; with it the pass can be
-- rolled back or re-derived later from better data.
CREATE TABLE IF NOT EXISTS places_tz_backfill (
  id        bigint PRIMARY KEY,
  step      text        NOT NULL,
  filled    text        NOT NULL,
  filled_at timestamptz NOT NULL DEFAULT now()
);

-- ── Phase 1: compute the assignment (no writes to `places` yet) ─────────────────────────
DROP TABLE IF EXISTS tz_ref, tz_grid, tz_work;

CREATE UNLOGGED TABLE tz_ref AS
SELECT country_code, latitude, longitude, timezone
FROM places
WHERE timezone IS NOT NULL AND timezone <> '';

CREATE UNLOGGED TABLE tz_grid AS
SELECT country_code,
       floor(latitude)::int  AS glat,
       floor(longitude)::int AS glon,
       mode() WITHIN GROUP (ORDER BY timezone) AS tz
FROM tz_ref
GROUP BY 1, 2, 3;
CREATE INDEX tz_grid_lookup ON tz_grid (country_code, glat, glon);

CREATE UNLOGGED TABLE tz_work (
  id   bigint PRIMARY KEY,
  tz   text NOT NULL,
  step text NOT NULL
);

-- 1. Single-zone countries — exact.
INSERT INTO tz_work (id, tz, step)
SELECT p.id, one.tz, 'step1_single_zone_country'
FROM places p
JOIN (
  SELECT country_code, min(timezone) AS tz
  FROM tz_ref GROUP BY country_code HAVING count(DISTINCT timezone) = 1
) one ON one.country_code = p.country_code
WHERE p.timezone IS NULL OR p.timezone = '';

-- 2. Same 1° cell, same country.
INSERT INTO tz_work (id, tz, step)
SELECT p.id, g.tz, 'step2_same_grid_cell'
FROM places p
JOIN tz_grid g
  ON g.country_code = p.country_code
 AND g.glat = floor(p.latitude)::int
 AND g.glon = floor(p.longitude)::int
WHERE (p.timezone IS NULL OR p.timezone = '')
  AND NOT EXISTS (SELECT 1 FROM tz_work w WHERE w.id = p.id);

-- 3. Nearest cell within ±2°, same country. Only the small leftover reaches this lateral.
INSERT INTO tz_work (id, tz, step)
SELECT p.id, n.tz, 'step3_nearest_cell'
FROM places p
CROSS JOIN LATERAL (
  SELECT g.tz
    FROM tz_grid g
   WHERE g.country_code = p.country_code
     AND g.glat BETWEEN floor(p.latitude)::int  - 2 AND floor(p.latitude)::int  + 2
     AND g.glon BETWEEN floor(p.longitude)::int - 2 AND floor(p.longitude)::int + 2
   ORDER BY (g.glat + 0.5 - p.latitude) ^ 2 + (g.glon + 0.5 - p.longitude) ^ 2
   LIMIT 1
) n
WHERE (p.timezone IS NULL OR p.timezone = '')
  AND NOT EXISTS (SELECT 1 FROM tz_work w WHERE w.id = p.id);

-- 4. Country majority — last resort.
INSERT INTO tz_work (id, tz, step)
SELECT p.id, m.tz, 'step4_country_majority'
FROM places p
JOIN (
  SELECT country_code, mode() WITHIN GROUP (ORDER BY timezone) AS tz
  FROM tz_ref GROUP BY country_code
) m ON m.country_code = p.country_code
WHERE (p.timezone IS NULL OR p.timezone = '')
  AND NOT EXISTS (SELECT 1 FROM tz_work w WHERE w.id = p.id);

SELECT step, count(*) AS zeilen FROM tz_work GROUP BY step ORDER BY 1;

-- ── Phase 2: write back in COMMITTED batches ────────────────────────────────────────────
-- A DO block can commit mid-loop (PL/pgSQL transaction control), so each batch is durable
-- and visible immediately. Interrupting the run leaves the already-written batches in place;
-- re-running the script recomputes only what is still empty.
DO $$
DECLARE
  batch_size int := current_setting('skycast.tz_batch', true)::int;
  moved      int;
  total      int := 0;
  target     int;
BEGIN
  IF batch_size IS NULL OR batch_size <= 0 THEN batch_size := 25000; END IF;
  SELECT count(*) INTO target FROM tz_work;
  RAISE NOTICE 'writing % rows in batches of %', target, batch_size;

  LOOP
    WITH chunk AS (
      SELECT w.id, w.tz, w.step
      FROM tz_work w
      JOIN places p ON p.id = w.id
      WHERE p.timezone IS NULL OR p.timezone = ''
      LIMIT batch_size
    ), upd AS (
      UPDATE places p
      SET timezone = c.tz
      FROM chunk c
      WHERE p.id = c.id
      RETURNING p.id, c.tz, c.step
    )
    INSERT INTO places_tz_backfill (id, step, filled)
    SELECT u.id, u.step, u.tz FROM upd u
    ON CONFLICT (id) DO UPDATE SET step = EXCLUDED.step, filled = EXCLUDED.filled, filled_at = now();

    GET DIAGNOSTICS moved = ROW_COUNT;
    EXIT WHEN moved = 0;

    total := total + moved;
    COMMIT;  -- durable + visible before the next batch
    RAISE NOTICE '  % / % rows', total, target;
  END LOOP;

  RAISE NOTICE 'done — % rows filled', total;
END $$;

DROP TABLE IF EXISTS tz_ref, tz_grid, tz_work;

-- ── Result ──────────────────────────────────────────────────────────────────────────────
SELECT count(*) FILTER (WHERE timezone IS NULL OR timezone = '') AS ohne_tz,
       count(*) FILTER (WHERE timezone LIKE 'Etc/%')             AS etc_gmt,
       count(*)                                                   AS gesamt
FROM places;
