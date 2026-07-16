package com.weathervio.api.persistence;

import com.weathervio.api.dto.CountryAnchorDto;
import com.weathervio.api.dto.PlaceDto;
import com.weathervio.api.dto.PushSubscriptionDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.jdbc.JdbcTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Integration test for the app-state (vitals/feedback/push) + map repos against the REAL Postgres.
 * Gated on SEO_IT_DB=1 (no-op in the default/Docker build). Uses a unique slug/endpoint so it is
 * idempotent and leaves no lingering test rows in the shared aggregates.
 */
@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({AppStateRepository.class, PlaceRepository.class})
@EnabledIfEnvironmentVariable(named = "SEO_IT_DB", matches = "1")
// No per-test rollback: the lazy CREATE TABLE IF NOT EXISTS must PERSIST (else the memoized
// tablesReady flag lies for later tests). Tests use unique slugs/endpoints + clean up after.
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class AppStateRepositoryIT {

    @Autowired
    AppStateRepository store;

    @Autowired
    PlaceRepository places;

    @Test
    void vitalsRecordDoesNotThrow() {
        store.recordVital("LCP", "good", 1234.5); // idempotent aggregate; just prove the upsert path
    }

    @Test
    void feedbackAccumulates() {
        String slug = "it-feedback-" + System.nanoTime();
        long[] before = store.getFeedback(slug, "DE");
        assertThat(before).containsExactly(0, 0);
        store.recordFeedback(slug, "DE", "accurate");
        store.recordFeedback(slug, "DE", "accurate");
        store.recordFeedback(slug, "DE", "off");
        long[] after = store.getFeedback(slug, "DE");
        assertThat(after).containsExactly(2, 1);
    }

    @Test
    void pushCrudRoundTrips() {
        String ep = "https://push.example/it-" + System.nanoTime();
        store.savePush(new PushSubscriptionDto(ep, "p256", "auth", 48.1, 11.5, "de", "metric", "München", "DE", null, null));
        assertThat(store.allPush()).anyMatch(s -> s.endpoint().equals(ep) && s.countryCode().equals("DE"));
        store.markPushSent(ep, "alert-1");
        assertThat(store.allPush()).anyMatch(s -> s.endpoint().equals(ep) && "alert-1".equals(s.lastAlert()));
        store.deletePush(ep);
        assertThat(store.allPush()).noneMatch(s -> s.endpoint().equals(ep));
    }

    @Test
    void placesInViewReturnsCitiesInBbox() {
        // A bbox around central Europe, floor 0 → returns the most-populous places first.
        List<PlaceDto> inView = places.placesInView(45, 55, 5, 20, 0, 10);
        assertThat(inView).isNotEmpty();
        assertThat(inView).isSortedAccordingTo((a, b) -> Long.compare(b.pop(), a.pop()));
    }

    @Test
    void countryAnchorsLoadWithoutError() {
        List<CountryAnchorDto> anchors = places.countryAnchors();
        assertThat(anchors).isNotNull(); // materialized view may be empty on a fresh load, but must not error
    }
}
