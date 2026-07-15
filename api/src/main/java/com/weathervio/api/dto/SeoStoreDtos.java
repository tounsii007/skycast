package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * DTOs for the SEO history store (GSC/AdSense snapshots → trends). Grouped as nested records so
 * the ~half-dozen small shapes for {@code /api/v1/seo/*} live in one place. Mirror the Next.js
 * lib/seo/seo-store + gsc-client/adsense-client shapes 1:1.
 */
public final class SeoStoreDtos {
    private SeoStoreDtos() {}

    /** A GSC search row (per date+dim+key). */
    @Schema(description = "A GSC search-analytics row.")
    public record SearchRow(String key, int clicks, int impressions, double ctr, double position) {}

    /** A GSC sitemap-status row. */
    @Schema(description = "A GSC sitemap coverage row.")
    public record SitemapStatus(String sitemap, long submitted, long indexed, int warnings, int errors) {}

    /** An AdSense revenue row. */
    @Schema(description = "An AdSense revenue row.")
    public record AdsenseRow(String key, double earnings, long pageViews, long clicks) {}

    /** A page position (for ranking-mover / language rollups computed on the caller side). */
    @Schema(description = "A page position snapshot (page, impressions, position).")
    public record PagePosition(String page, int clicks, long impressions, double position) {}

    /** Ingest request bodies (date + dim + rows). */
    public record UpsertSearchBody(String date, String dim, List<SearchRow> rows) {}
    public record UpsertSitemapsBody(String date, List<SitemapStatus> rows) {}
    public record UpsertAdsenseBody(String date, String dim, List<AdsenseRow> rows) {}

    /** {count} wrapper for an ingest result. */
    public record Ingested(int count) {}

    /** {date} wrapper (nullable) for a latest/prev-date lookup. */
    public record DateValue(String date) {}
}
