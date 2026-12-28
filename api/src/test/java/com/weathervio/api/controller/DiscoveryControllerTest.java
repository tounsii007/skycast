package com.weathervio.api.controller;

import com.weathervio.api.dto.ExploreCategory;
import com.weathervio.api.dto.RankedDestination;
import com.weathervio.api.exception.GlobalExceptionHandler;
import com.weathervio.api.service.ExploreService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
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
 * Web-layer slice for {@link DiscoveryController}. Covers the {@code /explore}
 * contract, the case-insensitive {@code ExploreCategory} query binding, the bad-category → 400
 * mapping (driven by the same {@code String -> ExploreCategory} converter production registers in
 * {@code WebConfig}). No socket is bound.
 */
@WebMvcTest(controllers = DiscoveryController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "com\\.weathervio\\.api\\.(observability|config)\\..*"))
@Import({GlobalExceptionHandler.class, DiscoveryControllerTest.ExploreCategoryConverterConfig.class})
class DiscoveryControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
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

    private static RankedDestination lisbon() {
        return new RankedDestination("Lisbon", "Portugal", "PT", 38.7223, -9.1393,
                24.0, 26.0, 18.0, 1, true, 5, 10.0, 88, "Excellent", null);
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
