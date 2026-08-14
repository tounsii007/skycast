package com.weathervio.api.service;

import com.weathervio.api.dto.PlaceDto;
import com.weathervio.api.persistence.PlaceRepository;
import com.weathervio.api.persistence.PlaceRepository.RegionHubInfo;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/**
 * Unit tests for {@link SeoService#resolveCity} region-hub enrichment (feeds the city → region
 * breadcrumb). Pure Mockito over {@link PlaceRepository} — no DB. The SQL itself is covered by
 * {@code PlaceRepositoryIT#regionHubInfo*} (gated behind a loaded Postgres, SEO_IT_DB=1).
 */
@ExtendWith(MockitoExtension.class)
class SeoServiceTest {

    @Mock PlaceRepository places;
    @InjectMocks SeoService seo;

    /** A resolved place carrying the given admin1 region slug (or null for a region-less place). */
    private static PlaceDto city(String regionSlug) {
        return new PlaceDto("Serra", "BR", -20.13, -40.31, 500_000L, regionSlug, "serra", false,
                "America/Sao_Paulo", "PPL", null, null);
    }

    @Test
    void enrichesCountryCityResolveWithRegionHubInfo() {
        when(places.resolveCountryCity("brazil", "serra", null)).thenReturn(Optional.of(city("espirito-santo")));
        when(places.regionHubInfo("BR", "espirito-santo", 10)).thenReturn(new RegionHubInfo("Espírito Santo", true));

        PlaceDto out = seo.resolveCity(List.of("brazil", "serra")).orElseThrow();

        assertThat(out.region()).isEqualTo("espirito-santo");
        assertThat(out.regionName()).isEqualTo("Espírito Santo");
        assertThat(out.regionHubIndexable()).isTrue();
        verify(places).regionHubInfo("BR", "espirito-santo", 10);
    }

    @Test
    void enrichesThreeSegmentResolveToo() {
        when(places.resolveCountryCity("germany", "muhlhausen", "thuringia"))
                .thenReturn(Optional.of(city("thuringia")));
        when(places.regionHubInfo("BR", "thuringia", 10)).thenReturn(new RegionHubInfo("Thuringia", false));

        PlaceDto out = seo.resolveCity(List.of("germany", "thuringia", "muhlhausen")).orElseThrow();

        // Region present but hub NOT indexable (< 10 cities) → flag is false, so the front-end skips the link.
        assertThat(out.regionName()).isEqualTo("Thuringia");
        assertThat(out.regionHubIndexable()).isFalse();
    }

    @Test
    void doesNotEnrichBareSlugResolve() {
        when(places.resolveBareSlug("serra")).thenReturn(Optional.of(city("espirito-santo")));

        PlaceDto out = seo.resolveCity(List.of("serra")).orElseThrow();

        // 1-segment (suggestion strips / loose verticals) must stay lean — no region query at all.
        assertThat(out.regionName()).isNull();
        assertThat(out.regionHubIndexable()).isNull();
        verify(places, never()).regionHubInfo(anyString(), anyString(), anyInt());
    }

    @Test
    void skipsEnrichmentForRegionlessCity() {
        when(places.resolveCountryCity("monaco", "monaco", null)).thenReturn(Optional.of(city(null)));

        PlaceDto out = seo.resolveCity(List.of("monaco", "monaco")).orElseThrow();

        assertThat(out.regionName()).isNull();
        verify(places, never()).regionHubInfo(anyString(), anyString(), anyInt());
    }
}
