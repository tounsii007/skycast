package com.weathervio.api.controller;

import com.weathervio.api.dto.ExploreCategory;
import com.weathervio.api.dto.RadarData;
import com.weathervio.api.dto.RankedDestination;
import com.weathervio.api.exception.GlobalExceptionHandler;
import com.weathervio.api.exception.UpstreamException;
import com.weathervio.api.service.ExploreService;
import com.weathervio.api.service.RadarService;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.core.convert.converter.Converter;
import org.springframework.format.FormatterRegistry;
import org.springframework.lang.NonNull;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer slice for {@link DiscoveryController}. Covers the {@code /radar} and {@code /explore}
 * contracts, the case-insensitive {@code ExploreCategory} query binding, the bad-category → 400
 * mapping (driven by the same {@code String -> ExploreCategory} converter production registers in
 * {@code WebConfig}) and the upstream/breaker error mappings. No socket is bound.
 */
@WebMvcTest(controllers = DiscoveryController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "com\\.weathervio\\.api\\.(observability|config)\\..*"))
@Import({GlobalExceptionHandler.class, DiscoveryControllerTest.ExploreCategoryConverterConfig.class})
class DiscoveryControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockBean
    private RadarService radarService;
    @MockBean
    private ExploreService exploreService;

    /**
     * Mirrors {@code WebConfig.addFormatters}: registers the lenient {@code String -> ExploreCategory}
     * converter so {@code ?category=Beaches} binds and an unknown value throws
     * {@code MethodArgumentTypeMismatchException} → 400 — exactly as in production. Imported instead of
     * the full {@code WebConfig} so the slice needs no {@code WeathervioProperties}/CORS wiring.
     *
     * <p>{@code @TestConfiguration} (not {@code @Configuration}) so this nested class is NOT
     * auto-detected as the slice's primary configuration — it only applies because it is
     * explicitly {@code @Import}ed, leaving the {@code @WebMvcTest} controller registration intact.
     */
    @TestConfiguration
    static class ExploreCategoryConverterConfig implements WebMvcConfigurer {
        @Override
        public void addFormatters(@NonNull FormatterRegistry registry) {
            registry.addConverter(new Converter<String, ExploreCategory>() {
                @Override
                public ExploreCategory convert(@NonNull String source) {
                    return ExploreCategory.from(source);
                }
            });
        }
    }

    private static RadarData sampleRadar() {
        var frame = new RadarData.Frame(1718366400L, "/v2/radar/1718366400",
                false, "https://tilecache.rainviewer.com/v2/radar/1718366400/256/{z}/{x}/{y}/2/1_1.png");
        return new RadarData("https://tilecache.rainviewer.com", List.of(frame), List.of());
    }

    private static RankedDestination lisbon() {
        return new RankedDestination("Lisbon", "Portugal", "PT", 38.7223, -9.1393,
                24.0, 26.0, 18.0, 1, true, 5, 10.0, 88, "Excellent", null);
    }

    // --- /radar --------------------------------------------------------------------

    @Test
    void radarReturns200WithJson() throws Exception {
        given(radarService.radar()).willReturn(sampleRadar());

        mvc.perform(get("/api/v1/radar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.host").value("https://tilecache.rainviewer.com"))
                .andExpect(jsonPath("$.radar[0].nowcast").value(false))
                .andExpect(jsonPath("$.radar[0].tileUrlTemplate").exists());
    }

    @Test
    void radarUpstreamFailureMapsTo502() throws Exception {
        given(radarService.radar()).willThrow(new UpstreamException("RainViewer returned no body"));

        mvc.perform(get("/api/v1/radar"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502));
    }

    @Test
    void radarOpenCircuitBreakerMapsTo503() throws Exception {
        CircuitBreaker cb = CircuitBreaker.ofDefaults("rainviewer");
        cb.transitionToOpenState();
        given(radarService.radar())
                .willThrow(CallNotPermittedException.createCallNotPermittedException(cb));

        mvc.perform(get("/api/v1/radar"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503));
    }

    // --- /explore ------------------------------------------------------------------

    @Test
    void exploreDefaultCategoryReturns200WithJsonArray() throws Exception {
        given(exploreService.rank(any())).willReturn(List.of(lisbon()));

        mvc.perform(get("/api/v1/explore"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Lisbon"))
                .andExpect(jsonPath("$[0].score").value(88))
                .andExpect(jsonPath("$[0].scoreLabel").value("Excellent"));
    }

    @Test
    void exploreCategoryBindsCaseInsensitively() throws Exception {
        given(exploreService.rank(ExploreCategory.BEACHES)).willReturn(List.of());

        mvc.perform(get("/api/v1/explore").param("category", "Beaches"))
                .andExpect(status().isOk());
    }

    @Test
    void exploreUnknownCategoryReturns400() throws Exception {
        mvc.perform(get("/api/v1/explore").param("category", "volcanoes"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
