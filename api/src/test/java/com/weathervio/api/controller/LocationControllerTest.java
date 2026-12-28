package com.weathervio.api.controller;

import com.weathervio.api.dto.GeoPlace;
import com.weathervio.api.exception.GlobalExceptionHandler;
import com.weathervio.api.exception.UpstreamException;
import com.weathervio.api.service.GeocodingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.then;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer slice for {@link LocationController}. Verifies the {@code /geocode} contract and that
 * the {@code @NotBlank}/{@code @Size}/{@code @Pattern} whitelist on {@code q} is enforced by the
 * dispatcher and mapped to a clean 400 by {@link GlobalExceptionHandler}. No socket is bound.
 */
@WebMvcTest(controllers = LocationController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "com\\.weathervio\\.api\\.(observability|config)\\..*"))
@Import(GlobalExceptionHandler.class)
class LocationControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private GeocodingService geocodingService;

    private static GeoPlace berlin() {
        return new GeoPlace(2950159L, "Berlin", 52.52437, 13.41053,
                "Germany", "DE", "Land Berlin", "Europe/Berlin", 3426354L, "PPLC");
    }

    @Test
    void geocodeValidQueryReturns200WithJsonArray() throws Exception {
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of(berlin()));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Berlin"))
                .andExpect(jsonPath("$[0].country").value("Germany"))
                .andExpect(jsonPath("$[0].countryCode").value("DE"))
                .andExpect(jsonPath("$[0].latitude").value(52.52437))
                .andExpect(jsonPath("$[0].timezone").value("Europe/Berlin"));
    }

    @Test
    void geocodeAllowsLettersSpacesAndPunctuation() throws Exception {
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of());

        // "São Paulo, D'Avila-Town." exercises the unicode letters, space, comma, apostrophe,
        // hyphen and dot the @Pattern whitelist permits — must NOT be rejected.
        mvc.perform(get("/api/v1/geocode").param("q", "São Paulo, D'Avila-Town."))
                .andExpect(status().isOk());
    }

    @Test
    void geocodeBlankQueryReturns400() throws Exception {
        mvc.perform(get("/api/v1/geocode").param("q", "   "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void geocodeMissingQueryReturns400() throws Exception {
        mvc.perform(get("/api/v1/geocode"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void geocodeDisallowedCharactersReturns400() throws Exception {
        // Digits and the '<' character are outside the @Pattern whitelist → 400 (also blunts injection).
        mvc.perform(get("/api/v1/geocode").param("q", "Berlin<script>1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void geocodeOversizedQueryReturns400() throws Exception {
        String tooLong = "a".repeat(65); // @Size(max = 64)
        mvc.perform(get("/api/v1/geocode").param("q", tooLong))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void geocodeForwardsTheRequestedLanguage() throws Exception {
        // The REGION of a row ("Land Berlin" vs "Berlin") exists only in the upstream response, so
        // the language has to travel all the way down. Hardcoding "en" here is what made the German
        // UI show "Free Hanseatic City of Bremen" and "Georgia, Vereinigte Staaten" in production.
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of(berlin()));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin").param("lang", "de"))
                .andExpect(status().isOk());

        then(geocodingService).should().search(eq("Berlin"), eq("de"), eq(10));
    }

    @Test
    void geocodeDefaultsToEnglishWhenNoLanguageIsGiven() throws Exception {
        // An older caller that omits lang must keep the previous behaviour exactly.
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of(berlin()));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin"))
                .andExpect(status().isOk());

        then(geocodingService).should().search(eq("Berlin"), eq("en"), eq(10));
    }

    @Test
    void geocodeRejectsAMalformedLanguage() throws Exception {
        // Arbitrary text must never reach the upstream query string.
        mvc.perform(get("/api/v1/geocode").param("q", "Berlin").param("lang", "de&count=999"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void geocodeUpstreamFailureMapsTo502() throws Exception {
        given(geocodingService.search(anyString(), anyString(), anyInt()))
                .willThrow(new UpstreamException("geocoder returned no body"));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502));
    }

    @Test
    void geocodeForwardsTheRequestedCount() throws Exception {
        // Das Trefferfenster ist seit dem 31.08.2026 ein Parameter. Ohne ihn kamen genau zehn
        // Zeilen in der Reihenfolge des Geokodierers zurueck - und auf die Eingabe "Marb" stand
        // Marburg dort auf Rang 25, war also gar nicht in der Antwort. Das Frontend fragt
        // deshalb ein groesseres Fenster an und sortiert selbst.
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of(berlin()));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin").param("count", "40"))
                .andExpect(status().isOk());

        then(geocodingService).should().search("Berlin", "en", 40);
    }

    @Test
    void geocodeDefaultsToTenResults() throws Exception {
        // Ein aelterer Aufrufer, der kein count schickt, bekommt unveraendert zehn Zeilen.
        given(geocodingService.search(anyString(), anyString(), anyInt())).willReturn(List.of(berlin()));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin"))
                .andExpect(status().isOk());

        then(geocodingService).should().search("Berlin", "en", 10);
    }

    @Test
    void geocodeRejectsAnOutOfRangeCount() throws Exception {
        mvc.perform(get("/api/v1/geocode").param("q", "Berlin").param("count", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));

        mvc.perform(get("/api/v1/geocode").param("q", "Berlin").param("count", "101"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
