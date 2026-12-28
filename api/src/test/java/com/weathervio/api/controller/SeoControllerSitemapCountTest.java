package com.weathervio.api.controller;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.exception.GlobalExceptionHandler;
import com.weathervio.api.service.SeoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer slice for {@code /places/sitemap/count}. The response carries the floor it was computed
 * with, because the web tier refuses to list city chunks when that floor is below its own page index
 * floor (lib/db/seo.ts assertSitemapFloor). From 07.09. to 15.09.2026 an api that was never rebuilt
 * kept 2.000 against the pages' 20.000 and the sitemap advertised ~61.000 noindex URLs; nothing in
 * the response said so. {@code count} keeps its name, so a client reading only it is unaffected.
 */
@WebMvcTest(controllers = SeoController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "com\\.weathervio\\.api\\.(observability|config)\\..*"))
@Import(GlobalExceptionHandler.class)
class SeoControllerSitemapCountTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private SeoService seo;

    @Test
    void reportsTheCountAndTheFloorItWasComputedWith() throws Exception {
        given(seo.indexableCityPathCount()).willReturn(67_273L);
        given(seo.sitemapMinPop()).willReturn(SeoService.DEFAULT_SITEMAP_MIN_POP);

        mvc.perform(get(ApiPaths.API_V1 + "/places/sitemap/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.count").value(67_273))
                .andExpect(jsonPath("$.minPop").value(20_000));
    }

    @Test
    void reportsARaisedFloorAsIs() throws Exception {
        given(seo.indexableCityPathCount()).willReturn(40_000L);
        given(seo.sitemapMinPop()).willReturn(30_000L);

        mvc.perform(get(ApiPaths.API_V1 + "/places/sitemap/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.minPop").value(30_000));
    }
}
