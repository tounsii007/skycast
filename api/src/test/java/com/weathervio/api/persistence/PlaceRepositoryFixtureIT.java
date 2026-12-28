package com.weathervio.api.persistence;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.context.annotation.Import;
import static org.assertj.core.api.Assertions.assertThat;

/** CI loads schema.sql + places-fixture.sql into an isolated PostgreSQL service. */
@JdbcTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(PlaceRepository.class)
@EnabledIfEnvironmentVariable(named = "SEO_FIXTURE_DB", matches = "1")
class PlaceRepositoryFixtureIT {
    @Autowired PlaceRepository repo;

    @Test void resolvesAliasesAndDisambiguatesRegions() {
        assertThat(repo.resolveBareSlug("koln").orElseThrow().name()).isEqualTo("Köln");
        assertThat(repo.resolveCountryCity("germany", "munchen", null).orElseThrow().slug()).isEqualTo("munich");
        assertThat(repo.resolveCountryCity("germany", "berlin", null).orElseThrow().pop()).isEqualTo(3600000);
        assertThat(repo.resolveCountryCity("germany", "berlin", "bavaria").orElseThrow().pop()).isEqualTo(30);
        assertThat(repo.resolveBareSlug("definitely-not-a-real-place-xyz")).isEmpty();
    }

    @Test void sitemapPagingHasNoGapsDuplicatesOrShadowedHamlets() {
        var first = repo.indexableCityPathsAfter(null, 2, 2000);
        var second = repo.indexableCityPathsAfter(first.next(), 2, 2000);
        assertThat(first.paths()).containsExactly("/weather/germany/berlin", "/weather/france/paris");
        assertThat(second.paths()).containsExactly("/weather/germany/munich", "/weather/germany/cologne");
        assertThat(repo.indexableCityPathCount(2000)).isEqualTo(4);
        assertThat(repo.indexableCityPathsAfter(second.next(), 2, 2000).paths()).isEmpty();
    }
}
