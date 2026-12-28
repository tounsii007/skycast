package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.config.StandardErrorResponses;
import com.weathervio.api.dto.PushSubscriptionDto;
import com.weathervio.api.persistence.AppStateRepository;
import com.weathervio.api.persistence.VitalHistogram;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;

/**
 * App-STATE write/read API — the Java home of the Next.js app-state Postgres access: Core-Web-Vitals
 * RUM ({@code /vitals}), per-place forecast-accuracy feedback ({@code /feedback}) and Web-Push
 * subscriptions ({@code /push/*}). The Next.js routes call these (with a node-postgres fallback), so
 * the SSR tier no longer writes Postgres directly. These are INTERNAL server-to-server endpoints
 * (the RateLimitFilter exempts them for direct internal peers).
 */
@RestController
@RequestMapping(ApiPaths.API_V1)
@RequiredArgsConstructor
@Validated
@StandardErrorResponses
@Tag(name = "App state", description = "CWV RUM, place feedback, Web-Push subscriptions")
public class AppStateController {

    private final AppStateRepository store;

    private static final Set<String> METRICS = Set.of("CLS", "LCP", "INP", "FCP", "TTFB", "FID");
    private static final Set<String> RATINGS = Set.of("good", "needs-improvement", "poor");

    // ── Core Web Vitals ──────────────────────────────────────────────────────────
    @PostMapping("/vitals")
    @Operation(summary = "Record one CWV field sample (fire-and-forget aggregate)")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void vitals(@RequestBody VitalBody b) {
        // Best-effort + validated exactly like the Next.js beacon: a bad payload is a silent no-op.
        String metric = b.name() == null ? "" : b.name().toUpperCase();
        String rating = b.rating() == null ? "" : b.rating();
        Double value = b.value();
        if (METRICS.contains(metric) && RATINGS.contains(rating) && value != null && VitalHistogram.valid(metric, value)) {
            store.recordVital(metric, rating, value, b.routeFamily(), b.deviceClass());
        }
    }

    @GetMapping("/vitals/summary")
    @Operation(summary = "Anonymous hourly histogram summary; p75 is an upper bucket bound")
    public List<AppStateRepository.VitalSummary> vitalSummary(
            @RequestParam(defaultValue = "7") @Min(1) @Max(30) int days) {
        return store.vitalSummary(days);
    }

    // ── Per-place feedback ───────────────────────────────────────────────────────
    @PostMapping("/feedback")
    @Operation(summary = "Record a 👍/👎 forecast-accuracy vote for a place")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recordFeedback(@RequestBody FeedbackBody b) {
        String slug = b.slug() == null ? "" : b.slug();
        if (!slug.isBlank()) {
            store.recordFeedback(slug, b.countryCode() == null ? "" : b.countryCode(),
                    "accurate".equals(b.verdict()) ? "accurate" : "off");
        }
    }

    @GetMapping("/feedback")
    @Operation(summary = "Read the {accurate, off} vote counts for a place")
    public FeedbackCounts getFeedback(
            @RequestParam @NotBlank @Size(max = 120) String slug,
            @RequestParam(defaultValue = "") @Size(max = 2) String country) {
        long[] c = store.getFeedback(slug, country);
        return new FeedbackCounts(c[0], c[1]);
    }

    // ── Web-Push subscriptions ───────────────────────────────────────────────────
    @PostMapping("/push/subscribe")
    @Operation(summary = "Upsert a Web-Push subscription")
    public ResponseEntity<Void> subscribe(@Valid @RequestBody PushSubscriptionDto sub) {
        return store.savePush(sub) ? ResponseEntity.noContent().build() : ResponseEntity.status(HttpStatus.CONFLICT).build();
    }

    @PostMapping("/push/unsubscribe")
    @Operation(summary = "Remove a Web-Push subscription for matching credentials")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unsubscribe(@Valid @RequestBody PushCredentials credentials) {
        store.deletePush(credentials.endpoint(), credentials.p256dh(), credentials.auth());
    }

    @GetMapping("/push/subscriptions")
    @Operation(summary = "All Web-Push subscriptions (the sender iterates these)")
    public List<PushSubscriptionDto> subscriptions() {
        return store.allPush();
    }

    public record PushCredentials(@NotBlank @Size(max = 512) String endpoint,
                                  @NotBlank @Size(max = 256) String p256dh,
                                  @NotBlank @Size(max = 256) String auth) {}
    public record PushStatus(AppStateRepository.PushLocation location) {}

    @PostMapping("/push/status")
    @Operation(summary = "Read the subscribed location for matching browser push credentials")
    public PushStatus pushStatus(@Valid @RequestBody PushCredentials credentials) {
        return new PushStatus(store.pushLocation(credentials.endpoint(), credentials.p256dh(), credentials.auth()));
    }

    @DeleteMapping("/push/mark-sent")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearSent(@RequestParam @NotBlank @Size(max = 512) String endpoint,
                          @RequestParam @NotBlank @Size(max = 200) String previousAlert) {
        store.clearPushAlert(endpoint, previousAlert);
    }

    @PostMapping("/push/mark-sent")
    @Operation(summary = "Record the alert just pushed to an endpoint (dedupe standing warnings)")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markSent(
            @RequestParam @NotBlank @Size(max = 512) String endpoint,
            @RequestParam @NotBlank @Size(max = 200) @Pattern(regexp = "[\\w:./+-]{1,200}") String alertId) {
        store.markPushSent(endpoint, alertId);
    }

    /** CWV beacon body. */
    public record VitalBody(String name, String rating, Double value, String routeFamily, String deviceClass) {}

    /** Feedback vote body. */
    public record FeedbackBody(String slug, String countryCode, String verdict) {}

    /** Feedback read response. */
    public record FeedbackCounts(long accurate, long off) {}
}
