package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * DTOs for the telemetry store (per-endpoint API counters + frontend view hits) — the Java home of
 * the Next.js {@code lib/api-stats} Postgres access. Counts are BIGINT and are carried as decimal
 * STRINGS on the read side so a very high counter never loses integer precision through JSON (a JS
 * number is exact only to 2^53). Ingest deltas are per-flush increments (always small) so they ride
 * as plain {@code long}. Mirrors the {@code api_stats}/{@code view_stats} shapes 1:1.
 */
public final class StatsDtos {
    private StatsDtos() {}

    // ── Ingest (Next.js buffered flush → additive upsert) ─────────────────────────
    /** One endpoint+method delta since the last flush ({@code last} = epoch millis of the last hit). */
    public record ApiDelta(String endpoint, String method, long calls, long errs, long totalMs, long last) {}

    /** One view delta since the last flush ({@code last} = epoch millis of the last hit). */
    public record ViewDelta(String view, long hits, long last) {}

    /** One PAGE delta — {@code path} is the canonical, locale-stripped, query-free page path
     *  (e.g. {@code /weather/germany/berlin}); {@code category} is its first segment for rollups. */
    public record PageDelta(String path, String category, long hits, long last) {}

    /** One DIMENSION delta — {@code dim} is the facet (country|lang|device|engine|source),
     *  {@code value} a low-cardinality bucket (e.g. {@code DE}, {@code mobile}, {@code google}). */
    public record DimDelta(String dim, String value, long hits, long last) {}

    /** Batched flush bodies. */
    public record RecordApiBody(List<ApiDelta> rows) {}
    public record RecordViewBody(List<ViewDelta> rows) {}
    public record RecordPageBody(List<PageDelta> rows) {}
    public record RecordDimBody(List<DimDelta> rows) {}

    /** {count} wrapper for a flush result (rows folded in). */
    public record Recorded(int count) {}

    // ── Reads (ops dashboard) ─────────────────────────────────────────────────────
    /** Per endpoint+method stats. {@code calls}/{@code errors} are BIGINT-as-string. */
    @Schema(description = "Per-endpoint API call statistics.")
    public record EndpointStat(String endpoint, String method, String calls, String errors,
                               double errorRate, int avgMs, String firstCalled, String lastCalled) {}

    public record ApiTotals(String calls, String errors, int endpoints) {}
    public record ApiStatsResponse(String generatedAt, ApiTotals totals, List<EndpointStat> endpoints) {}

    /** Per-view hit stats. {@code hits} is BIGINT-as-string; {@code share} is 0..1 of all hits. */
    @Schema(description = "Per-view hit statistics.")
    public record ViewStat(String view, String hits, double share, String firstSeen, String lastSeen) {}

    public record ViewTotals(String hits, int views) {}
    public record ViewStatsResponse(String generatedAt, ViewTotals totals, List<ViewStat> views) {}

    /** Per-PAGE hit stats (top pages by volume). {@code hits} is BIGINT-as-string. */
    @Schema(description = "Per-page hit statistics (top pages).")
    public record PageStat(String path, String category, String hits, double share,
                           String firstSeen, String lastSeen) {}

    public record PageTotals(String hits, int pages) {}
    public record PageStatsResponse(String generatedAt, PageTotals totals, List<PageStat> pages) {}

    /** Per-CATEGORY rollup (first path segment). */
    @Schema(description = "Per-category hit rollup.")
    public record CategoryStat(String category, String hits, double share, int pages) {}

    public record CategoryStatsResponse(String generatedAt, PageTotals totals, List<CategoryStat> categories) {}

    /** One dimension bucket's hit count (e.g. {@code country=DE → 12345}). */
    @Schema(description = "Per-dimension hit statistics (country/lang/device/engine/source).")
    public record DimStat(String dim, String value, String hits, double share, String lastSeen) {}

    public record DimStatsResponse(String generatedAt, List<DimStat> dims) {}
}
