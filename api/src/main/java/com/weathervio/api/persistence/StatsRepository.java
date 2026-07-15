package com.weathervio.api.persistence;

import com.weathervio.api.dto.StatsDtos.ApiDelta;
import com.weathervio.api.dto.StatsDtos.ApiStatsResponse;
import com.weathervio.api.dto.StatsDtos.ApiTotals;
import com.weathervio.api.dto.StatsDtos.EndpointStat;
import com.weathervio.api.dto.StatsDtos.ViewDelta;
import com.weathervio.api.dto.StatsDtos.ViewStat;
import com.weathervio.api.dto.StatsDtos.ViewStatsResponse;
import com.weathervio.api.dto.StatsDtos.ViewTotals;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.math.BigInteger;
import java.time.Instant;
import java.util.List;

/**
 * TELEMETRY persistence — per-endpoint API counters ({@code api_stats}) and frontend view hits
 * ({@code view_stats}). Direct port of the Next.js {@code lib/api-stats} SQL: additive UPSERT on
 * flush (each server instance folds its own delta, so the DB row is the true global total across
 * horizontal scaling), reads roll the raw rows up to totals + derived rates. Tables are created
 * lazily & idempotently, exactly like the Next.js side, so a fresh DB needs no migration.
 *
 * <p>Counts are BIGINT (to 9.2e18 — effectively unbounded for call counters) and are surfaced as
 * decimal STRINGS on the read side so JSON never rounds them (a JS number is exact only to 2^53).
 * Timestamps are formatted to ISO-8601 UTC in SQL so the wire shape matches JS {@code toISOString()}.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class StatsRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tablesReady = false;

    /** Create the two telemetry tables on first use (idempotent, memoized). */
    private void ensureTables() {
        if (tablesReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS api_stats (
              endpoint     TEXT        NOT NULL,
              method       TEXT        NOT NULL,
              call_count   BIGINT      NOT NULL DEFAULT 0,
              err_count    BIGINT      NOT NULL DEFAULT 0,
              total_ms     BIGINT      NOT NULL DEFAULT 0,
              first_called TIMESTAMPTZ NOT NULL DEFAULT now(),
              last_called  TIMESTAMPTZ NOT NULL DEFAULT now(),
              PRIMARY KEY (endpoint, method)
            )""");
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS view_stats (
              view       TEXT        PRIMARY KEY,
              hit_count  BIGINT      NOT NULL DEFAULT 0,
              first_seen TIMESTAMPTZ NOT NULL DEFAULT now(),
              last_seen  TIMESTAMPTZ NOT NULL DEFAULT now()
            )""");
        tablesReady = true;
    }

    // ── Ingest (batched flush) — additive upsert ──────────────────────────────────
    /** Fold a flush batch of endpoint deltas into {@code api_stats}. Returns the row count folded. */
    public int recordApi(List<ApiDelta> rows) {
        ensureTables();
        if (rows == null || rows.isEmpty()) return 0;
        jdbc.batchUpdate(
                "INSERT INTO api_stats (endpoint, method, call_count, err_count, total_ms, last_called)"
                        + " VALUES (?, ?, ?, ?, ?, to_timestamp(? / 1000.0))"
                        + " ON CONFLICT (endpoint, method) DO UPDATE SET"
                        + "   call_count  = api_stats.call_count + EXCLUDED.call_count,"
                        + "   err_count   = api_stats.err_count  + EXCLUDED.err_count,"
                        + "   total_ms    = api_stats.total_ms   + EXCLUDED.total_ms,"
                        + "   last_called = GREATEST(api_stats.last_called, EXCLUDED.last_called)",
                rows.stream()
                        .map(d -> new Object[]{d.endpoint(), d.method(), d.calls(), d.errs(), d.totalMs(), d.last()})
                        .toList());
        return rows.size();
    }

    /** Fold a flush batch of view deltas into {@code view_stats}. Returns the row count folded. */
    public int recordView(List<ViewDelta> rows) {
        ensureTables();
        if (rows == null || rows.isEmpty()) return 0;
        jdbc.batchUpdate(
                "INSERT INTO view_stats (view, hit_count, last_seen)"
                        + " VALUES (?, ?, to_timestamp(? / 1000.0))"
                        + " ON CONFLICT (view) DO UPDATE SET"
                        + "   hit_count = view_stats.hit_count + EXCLUDED.hit_count,"
                        + "   last_seen = GREATEST(view_stats.last_seen, EXCLUDED.last_seen)",
                rows.stream().map(d -> new Object[]{d.view(), d.hits(), d.last()}).toList());
        return rows.size();
    }

    // ── Reads (dashboard) — raw rows rolled up to totals + derived rates ───────────
    private static final String ISO = "YYYY-MM-DD\"T\"HH24:MI:SS.MS\"Z\"";

    private static final RowMapper<EndpointStat> ENDPOINT = (rs, i) -> {
        long calls = rs.getLong("call_count");
        long errors = rs.getLong("err_count");
        long totalMs = rs.getLong("total_ms");
        return new EndpointStat(
                rs.getString("endpoint"), rs.getString("method"),
                Long.toString(calls), Long.toString(errors),
                calls > 0 ? (double) errors / (double) calls : 0.0,
                calls > 0 ? (int) Math.round((double) totalMs / (double) calls) : 0,
                rs.getString("first_called"), rs.getString("last_called"));
    };

    /** Full per-endpoint stats + aggregate totals, ordered by call volume. */
    public ApiStatsResponse apiStats() {
        ensureTables();
        List<EndpointStat> rows = jdbc.query(
                "SELECT endpoint, method, call_count, err_count, total_ms,"
                        + " to_char(first_called AT TIME ZONE 'UTC', '" + ISO + "') AS first_called,"
                        + " to_char(last_called  AT TIME ZONE 'UTC', '" + ISO + "') AS last_called"
                        + " FROM api_stats ORDER BY call_count DESC, endpoint ASC",
                ENDPOINT);
        BigInteger totalCalls = BigInteger.ZERO;
        BigInteger totalErrors = BigInteger.ZERO;
        for (EndpointStat r : rows) {
            totalCalls = totalCalls.add(new BigInteger(r.calls()));
            totalErrors = totalErrors.add(new BigInteger(r.errors()));
        }
        return new ApiStatsResponse(
                Instant.now().toString(),
                new ApiTotals(totalCalls.toString(), totalErrors.toString(), rows.size()),
                rows);
    }

    /** Full per-view stats + totals, ordered by hit volume. {@code share} is each view's fraction. */
    public ViewStatsResponse viewStats() {
        ensureTables();
        record Raw(String view, long hits, String firstSeen, String lastSeen) {}
        List<Raw> raw = jdbc.query(
                "SELECT view, hit_count,"
                        + " to_char(first_seen AT TIME ZONE 'UTC', '" + ISO + "') AS first_seen,"
                        + " to_char(last_seen  AT TIME ZONE 'UTC', '" + ISO + "') AS last_seen"
                        + " FROM view_stats ORDER BY hit_count DESC, view ASC",
                (rs, i) -> new Raw(rs.getString("view"), rs.getLong("hit_count"),
                        rs.getString("first_seen"), rs.getString("last_seen")));
        BigInteger total = BigInteger.ZERO;
        for (Raw r : raw) total = total.add(BigInteger.valueOf(r.hits()));
        double totalD = total.doubleValue();
        List<ViewStat> views = raw.stream()
                .map(r -> new ViewStat(r.view(), Long.toString(r.hits()),
                        totalD > 0 ? r.hits() / totalD : 0.0, r.firstSeen(), r.lastSeen()))
                .toList();
        return new ViewStatsResponse(
                Instant.now().toString(),
                new ViewTotals(total.toString(), views.size()),
                views);
    }
}
