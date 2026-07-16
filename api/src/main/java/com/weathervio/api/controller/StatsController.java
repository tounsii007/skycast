package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.StatsDtos.ApiStatsResponse;
import com.weathervio.api.dto.StatsDtos.RecordApiBody;
import com.weathervio.api.dto.StatsDtos.RecordViewBody;
import com.weathervio.api.dto.StatsDtos.Recorded;
import com.weathervio.api.dto.StatsDtos.ViewStatsResponse;
import com.weathervio.api.persistence.StatsRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * TELEMETRY API — the Java home of the Next.js {@code lib/api-stats} Postgres access: per-endpoint
 * API counters ({@code api_stats}) and frontend view hits ({@code view_stats}). Writes are batched
 * flushes (the SSR tier keeps an in-memory buffer and folds its delta here on a cadence); reads are
 * the ops-dashboard rollups. INTERNAL server-to-server surface (RateLimitFilter exempts {@code
 * /stats} for direct internal peers), so the hot request path never touches the DB.
 */
@RestController
@RequestMapping(ApiPaths.API_V1 + "/stats")
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "Telemetry", description = "API call counters + frontend view hits")
public class StatsController {

    private final StatsRepository store;

    // ── Ingest (buffered flush → additive upsert) ─────────────────────────────────
    @PostMapping("/api")
    @Operation(summary = "Fold a flush batch of endpoint deltas into the counters")
    public Recorded recordApi(@RequestBody RecordApiBody b) {
        return new Recorded(store.recordApi(b.rows()));
    }

    @PostMapping("/view")
    @Operation(summary = "Fold a flush batch of view deltas into the counters")
    public Recorded recordView(@RequestBody RecordViewBody b) {
        return new Recorded(store.recordView(b.rows()));
    }

    // ── Reads (dashboard) ─────────────────────────────────────────────────────────
    @GetMapping("/api")
    @Operation(summary = "Per-endpoint API statistics + aggregate totals")
    public ApiStatsResponse apiStats() {
        return store.apiStats();
    }

    @GetMapping("/view")
    @Operation(summary = "Per-view hit statistics + totals")
    public ViewStatsResponse viewStats() {
        return store.viewStats();
    }
}
