package com.weathervio.api.persistence;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * DURABLE L2 cache for IMMUTABLE Open-Meteo responses (#3, extended). Some upstreams return data
 * that never changes for a given query: the ERA5 archive for a finished date range, the CMIP6 climate
 * projections (fixed per model release), and the historical GloFAS river discharge. The in-process
 * Caffeine L1 caches are bounded and WIPED on every api restart, so across thousands of cities they
 * thrash and each deploy triggers a cold-cache re-fetch storm on the easily-throttled upstreams.
 *
 * <p>Persisting the immutable bodies in Postgres, keyed by ({@code source}, {@code query_hash}), makes
 * each such query fetched from Open-Meteo AT MOST ONCE, ever, then served from the DB forever and
 * across replicas/restarts. Resilient by design: read/write failures are swallowed and the caller
 * falls back to the upstream, so a DB blip degrades to the L1-only behaviour rather than breaking the
 * data path. The table is created lazily &amp; idempotently, so a fresh DB needs no migration.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class UpstreamCacheRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tablesReady = false;

    /** Create the immutable-cache table on first use (idempotent, memoized). */
    private void ensureTables() {
        if (tablesReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS om_immutable_cache (
              source     TEXT        NOT NULL,
              query_hash TEXT        NOT NULL,
              body       TEXT        NOT NULL,
              created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
              PRIMARY KEY (source, query_hash)
            )""");
        tablesReady = true;
    }

    /** L2 read: the stored immutable body for ({@code source}, {@code hash}), or {@code null} on miss/DB error. */
    public String get(String source, String hash) {
        try {
            ensureTables();
            List<String> rows = jdbc.queryForList(
                    "SELECT body FROM om_immutable_cache WHERE source = ? AND query_hash = ?",
                    String.class, source, hash);
            return rows.isEmpty() ? null : rows.get(0);
        } catch (DataAccessException e) {
            log.warn("upstream-cache read failed (falling back to upstream): {}", e.getMessage());
            return null;
        }
    }

    /** L2 write: persist an immutable body. Idempotent (first writer wins); errors are swallowed. */
    public void put(String source, String hash, String body) {
        try {
            ensureTables();
            jdbc.update(
                    "INSERT INTO om_immutable_cache(source, query_hash, body) VALUES (?, ?, ?) "
                            + "ON CONFLICT (source, query_hash) DO NOTHING",
                    source, hash, body);
        } catch (DataAccessException e) {
            log.warn("upstream-cache write failed (ignored): {}", e.getMessage());
        }
    }
}
