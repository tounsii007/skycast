package com.weathervio.api.persistence;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * DURABLE L2 cache for the immutable ERA5 archive (#3). The SEO climate / best-time / weather-history
 * pages request FIXED, long-past date ranges whose reanalysis values never change, yet the in-process
 * Caffeine L1 ({@code om-archive}) is bounded to ~200 entries and is WIPED on every api restart — so
 * across thousands of cities it thrashed, and every deploy triggered a cold-cache Open-Meteo re-fetch
 * storm (archive-api's easily-exhausted quota → 429s). Persisting the immutable bodies in Postgres
 * makes each (query) fetched from Open-Meteo AT MOST ONCE, ever, then served from the DB forever and
 * across replicas/restarts.
 *
 * <p>Resilient by design: read/write failures are swallowed and the caller falls back to the upstream,
 * so a DB blip degrades to today's behaviour rather than breaking the archive path. Table is created
 * lazily &amp; idempotently, exactly like the other api repositories, so a fresh DB needs no migration.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class ArchiveCacheRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tablesReady = false;

    /** Create the archive-cache table on first use (idempotent, memoized). */
    private void ensureTables() {
        if (tablesReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS om_archive_cache (
              query_hash TEXT        PRIMARY KEY,
              body       TEXT        NOT NULL,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )""");
        tablesReady = true;
    }

    /** L2 read: the stored immutable-ERA5 body for {@code hash}, or {@code null} on miss/DB error. */
    public String get(String hash) {
        try {
            ensureTables();
            List<String> rows = jdbc.queryForList(
                    "SELECT body FROM om_archive_cache WHERE query_hash = ?", String.class, hash);
            return rows.isEmpty() ? null : rows.get(0);
        } catch (DataAccessException e) {
            log.warn("archive-cache read failed (falling back to upstream): {}", e.getMessage());
            return null;
        }
    }

    /** L2 write: persist an immutable-ERA5 body. Idempotent (first writer wins); errors are swallowed. */
    public void put(String hash, String body) {
        try {
            ensureTables();
            jdbc.update(
                    "INSERT INTO om_archive_cache(query_hash, body) VALUES (?, ?) "
                            + "ON CONFLICT (query_hash) DO NOTHING",
                    hash, body);
        } catch (DataAccessException e) {
            log.warn("archive-cache write failed (ignored): {}", e.getMessage());
        }
    }
}
