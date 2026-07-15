package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.SeoStoreDtos.AdsenseRow;
import com.weathervio.api.dto.SeoStoreDtos.DateValue;
import com.weathervio.api.dto.SeoStoreDtos.Ingested;
import com.weathervio.api.dto.SeoStoreDtos.PagePosition;
import com.weathervio.api.dto.SeoStoreDtos.SearchRow;
import com.weathervio.api.dto.SeoStoreDtos.SitemapStatus;
import com.weathervio.api.dto.SeoStoreDtos.UpsertAdsenseBody;
import com.weathervio.api.dto.SeoStoreDtos.UpsertSearchBody;
import com.weathervio.api.dto.SeoStoreDtos.UpsertSitemapsBody;
import com.weathervio.api.persistence.SeoStoreRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * SEO history store API — the Java home of the Next.js lib/seo/seo-store Postgres access (nightly
 * GSC/AdSense snapshots → trends). Writes = batched upserts (the ingest cron); reads = raw rows
 * (the ops dashboard keeps the mover/language/coverage rollups). INTERNAL server-to-server surface
 * (RateLimitFilter exempts /seo for direct internal peers).
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/seo")
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "SEO store", description = "GSC/AdSense history snapshots + trend reads")
public class SeoStoreController {

    private final SeoStoreRepository store;

    // A YYYY-MM-DD date param; TEXT dims/keys are bounded by @Size.
    private static final String DATE = "\\d{4}-\\d{2}-\\d{2}";
    private static final String DIM = "[a-z]{1,20}";

    // ── Ingest (writes) ──────────────────────────────────────────────────────────
    @PostMapping("/search")
    @Operation(summary = "Upsert GSC search rows for a date+dim")
    public Ingested upsertSearch(@RequestBody UpsertSearchBody b) {
        return new Ingested(store.upsertSearch(b.date(), b.dim(), b.rows()));
    }

    @PostMapping("/sitemaps")
    @Operation(summary = "Upsert GSC sitemap-status rows for a date")
    public Ingested upsertSitemaps(@RequestBody UpsertSitemapsBody b) {
        return new Ingested(store.upsertSitemaps(b.date(), b.rows()));
    }

    @PostMapping("/adsense")
    @Operation(summary = "Upsert AdSense rows for a date+dim")
    public Ingested upsertAdsense(@RequestBody UpsertAdsenseBody b) {
        return new Ingested(store.upsertAdsense(b.date(), b.dim(), b.rows()));
    }

    // ── Reads ────────────────────────────────────────────────────────────────────
    @GetMapping("/search/latest-date")
    @Operation(summary = "Most recent ingested search date for a dimension")
    public DateValue latestSearchDate(@RequestParam(defaultValue = "page") @Pattern(regexp = DIM) String dim) {
        return new DateValue(store.latestSearchDate(dim));
    }

    @GetMapping("/search/prev-date")
    @Operation(summary = "Ingested search date immediately before `before`")
    public DateValue prevSearchDate(
            @RequestParam @Pattern(regexp = DATE) String before,
            @RequestParam(defaultValue = "page") @Pattern(regexp = DIM) String dim) {
        return new DateValue(store.prevSearchDate(before, dim));
    }

    @GetMapping("/search/top")
    @Operation(summary = "Top search rows of a dimension by impressions on a date")
    public List<SearchRow> topSearch(
            @RequestParam @Pattern(regexp = DIM) String dim,
            @RequestParam @Pattern(regexp = DATE) String date,
            @RequestParam(defaultValue = "25") @Min(1) @Max(1000) int limit) {
        return store.topSearch(dim, date, limit);
    }

    @GetMapping("/search/pages")
    @Operation(summary = "All page rows for a date (mover/language rollups computed by the caller)")
    public List<PagePosition> pageRows(@RequestParam @Pattern(regexp = DATE) String date) {
        return store.pageRows(date);
    }

    @GetMapping("/sitemap/latest-date")
    @Operation(summary = "Most recent sitemap-status date")
    public DateValue latestSitemapDate() {
        return new DateValue(store.latestSitemapDate());
    }

    @GetMapping("/sitemap/status")
    @Operation(summary = "All sitemap-status rows for a date")
    public List<SitemapStatus> sitemapStatus(@RequestParam @Pattern(regexp = DATE) String date) {
        return store.sitemapStatus(date);
    }

    @GetMapping("/adsense/latest-date")
    @Operation(summary = "Most recent AdSense date")
    public DateValue latestAdsenseDate() {
        return new DateValue(store.latestAdsenseDate());
    }

    @GetMapping("/adsense/revenue")
    @Operation(summary = "Top AdSense revenue rows of a dimension on a date")
    public List<AdsenseRow> revenue(
            @RequestParam @Size(max = 20) String dim,
            @RequestParam @Pattern(regexp = DATE) String date,
            @RequestParam(defaultValue = "25") @Min(1) @Max(1000) int limit) {
        return store.revenueByDim(dim, date, limit);
    }
}
