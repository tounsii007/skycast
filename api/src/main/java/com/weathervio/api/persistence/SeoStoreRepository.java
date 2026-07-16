package com.weathervio.api.persistence;

import com.weathervio.api.dto.SeoStoreDtos.AdsenseRow;
import com.weathervio.api.dto.SeoStoreDtos.PagePosition;
import com.weathervio.api.dto.SeoStoreDtos.SearchRow;
import com.weathervio.api.dto.SeoStoreDtos.SitemapStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * SEO HISTORY STORE — nightly GSC/AdSense snapshots turned into trends. Direct port of the Next.js
 * lib/seo/seo-store SQL: the three history tables (seo_gsc_search / seo_sitemap_status / seo_adsense)
 * are created lazily & idempotently, writes are batched upserts, and the reads return raw rows (the
 * caller keeps the pure mover/language/coverage rollups). Only the ingest route + ops dashboard use it.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class SeoStoreRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean schemaReady = false;

    private void ensureSchema() {
        if (schemaReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS seo_gsc_search (
              date DATE NOT NULL, dim TEXT NOT NULL, key TEXT NOT NULL,
              clicks INT NOT NULL DEFAULT 0, impressions INT NOT NULL DEFAULT 0,
              ctr DOUBLE PRECISION NOT NULL DEFAULT 0, position DOUBLE PRECISION NOT NULL DEFAULT 0,
              PRIMARY KEY (date, dim, key)
            )""");
        jdbc.execute("CREATE INDEX IF NOT EXISTS seo_gsc_search_dim_date ON seo_gsc_search (dim, date)");
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS seo_sitemap_status (
              date DATE NOT NULL, sitemap TEXT NOT NULL,
              submitted BIGINT NOT NULL DEFAULT 0, indexed BIGINT NOT NULL DEFAULT 0,
              warnings INT NOT NULL DEFAULT 0, errors INT NOT NULL DEFAULT 0,
              PRIMARY KEY (date, sitemap)
            )""");
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS seo_adsense (
              date DATE NOT NULL, dim TEXT NOT NULL, key TEXT NOT NULL,
              earnings NUMERIC(12,2) NOT NULL DEFAULT 0, page_views BIGINT NOT NULL DEFAULT 0,
              clicks BIGINT NOT NULL DEFAULT 0,
              PRIMARY KEY (date, dim, key)
            )""");
        schemaReady = true;
    }

    // ── Writes (ingest) — batched upserts ─────────────────────────────────────────
    public int upsertSearch(String date, String dim, List<SearchRow> rows) {
        ensureSchema();
        if (rows == null || rows.isEmpty()) return 0;
        jdbc.batchUpdate(
                "INSERT INTO seo_gsc_search (date, dim, key, clicks, impressions, ctr, position)"
                        + " VALUES (?::date, ?, ?, ?, ?, ?, ?)"
                        + " ON CONFLICT (date, dim, key) DO UPDATE SET clicks=EXCLUDED.clicks,"
                        + " impressions=EXCLUDED.impressions, ctr=EXCLUDED.ctr, position=EXCLUDED.position",
                rows.stream().map(r -> new Object[]{date, dim, r.key(), r.clicks(), r.impressions(), r.ctr(), r.position()}).toList());
        return rows.size();
    }

    public int upsertSitemaps(String date, List<SitemapStatus> rows) {
        ensureSchema();
        if (rows == null || rows.isEmpty()) return 0;
        jdbc.batchUpdate(
                "INSERT INTO seo_sitemap_status (date, sitemap, submitted, indexed, warnings, errors)"
                        + " VALUES (?::date, ?, ?, ?, ?, ?)"
                        + " ON CONFLICT (date, sitemap) DO UPDATE SET submitted=EXCLUDED.submitted,"
                        + " indexed=EXCLUDED.indexed, warnings=EXCLUDED.warnings, errors=EXCLUDED.errors",
                rows.stream().map(r -> new Object[]{date, r.sitemap(), r.submitted(), r.indexed(), r.warnings(), r.errors()}).toList());
        return rows.size();
    }

    public int upsertAdsense(String date, String dim, List<AdsenseRow> rows) {
        ensureSchema();
        if (rows == null || rows.isEmpty()) return 0;
        jdbc.batchUpdate(
                "INSERT INTO seo_adsense (date, dim, key, earnings, page_views, clicks)"
                        + " VALUES (?::date, ?, ?, ?, ?, ?)"
                        + " ON CONFLICT (date, dim, key) DO UPDATE SET earnings=EXCLUDED.earnings,"
                        + " page_views=EXCLUDED.page_views, clicks=EXCLUDED.clicks",
                rows.stream().map(r -> new Object[]{date, dim, r.key(), r.earnings(), r.pageViews(), r.clicks()}).toList());
        return rows.size();
    }

    // ── Reads (dashboard) ─────────────────────────────────────────────────────────
    private String scalarDate(String sql, Object... args) {
        List<String> r = jdbc.query(sql, (rs, i) -> rs.getString("d"), args);
        return r.isEmpty() ? null : r.get(0);
    }

    public String latestSearchDate(String dim) {
        ensureSchema();
        return scalarDate("SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_gsc_search WHERE dim = ?", dim);
    }

    public String prevSearchDate(String before, String dim) {
        ensureSchema();
        return scalarDate("SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_gsc_search WHERE dim = ? AND date < ?::date", dim, before);
    }

    private static final RowMapper<SearchRow> SEARCH = (rs, i) -> new SearchRow(
            rs.getString("key"), rs.getInt("clicks"), rs.getInt("impressions"), rs.getDouble("ctr"), rs.getDouble("position"));

    public List<SearchRow> topSearch(String dim, String date, int limit) {
        ensureSchema();
        return jdbc.query(
                "SELECT key, clicks, impressions, ctr, position FROM seo_gsc_search"
                        + " WHERE dim = ? AND date = ?::date ORDER BY impressions DESC LIMIT ?",
                SEARCH, dim, date, limit);
    }

    /** All page rows for a date (caller computes movers / language rollups). */
    public List<PagePosition> pageRows(String date) {
        ensureSchema();
        return jdbc.query(
                "SELECT key, clicks, impressions, position FROM seo_gsc_search WHERE dim = 'page' AND date = ?::date",
                (rs, i) -> new PagePosition(rs.getString("key"), rs.getInt("clicks"), rs.getLong("impressions"), rs.getDouble("position")),
                date);
    }

    public String latestSitemapDate() {
        ensureSchema();
        return scalarDate("SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_sitemap_status");
    }

    public List<SitemapStatus> sitemapStatus(String date) {
        ensureSchema();
        return jdbc.query(
                "SELECT sitemap, submitted, indexed, warnings, errors FROM seo_sitemap_status WHERE date = ?::date",
                (rs, i) -> new SitemapStatus(rs.getString("sitemap"), rs.getLong("submitted"), rs.getLong("indexed"),
                        rs.getInt("warnings"), rs.getInt("errors")),
                date);
    }

    public String latestAdsenseDate() {
        ensureSchema();
        return scalarDate("SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_adsense");
    }

    public List<AdsenseRow> revenueByDim(String dim, String date, int limit) {
        ensureSchema();
        return jdbc.query(
                "SELECT key, earnings, page_views, clicks FROM seo_adsense"
                        + " WHERE dim = ? AND date = ?::date ORDER BY earnings DESC LIMIT ?",
                (rs, i) -> new AdsenseRow(rs.getString("key"), rs.getDouble("earnings"), rs.getLong("page_views"), rs.getLong("clicks")),
                dim, date, limit);
    }
}
