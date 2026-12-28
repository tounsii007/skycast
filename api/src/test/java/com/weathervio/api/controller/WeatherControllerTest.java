package com.weathervio.api.controller;

import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.dto.WeatherAlert;
import com.weathervio.api.exception.GlobalExceptionHandler;
import com.weathervio.api.exception.UpstreamException;
import com.weathervio.api.service.AirQualityService;
import com.weathervio.api.service.AlertService;
import com.weathervio.api.service.ForecastService;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Web-layer slice for {@link WeatherController}. {@code @WebMvcTest} stands up the real Spring MVC
 * stack (dispatcher, argument resolvers, {@code @Validated} bean-validation and the
 * {@link GlobalExceptionHandler} advice) but binds no socket — the services are mocked, so this is
 * hermetic and safe in a sandbox with a broken NIO loopback.
 *
 * <p>Asserts the full request → controller → JSON contract plus that the validation/exception
 * mappings are wired end-to-end through the dispatcher:
 * <ul>
 *   <li>valid coordinates → 200 with the expected JSON fields,</li>
 *   <li>out-of-range lat/lon (@DecimalMin/@DecimalMax) → 400,</li>
 *   <li>a missing required param → 400,</li>
 *   <li>a service throwing {@link UpstreamException} → 502,</li>
 *   <li>an open circuit breaker ({@link CallNotPermittedException}) → 503.</li>
 * </ul>
 *
 * <p>The {@code observability} servlet filters and the {@code config} {@code WebMvcConfigurer}
 * ({@code WebConfig}) live outside the slice's bean set on purpose: they are excluded so the slice
 * needs no {@code WeathervioProperties}/rate-limit wiring (none of which this controller exercises).
 */
@WebMvcTest(controllers = WeatherController.class,
        excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX,
                pattern = "com\\.weathervio\\.api\\.(observability|config)\\..*"))
@Import(GlobalExceptionHandler.class)
class WeatherControllerTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private ForecastService forecastService;
    @MockitoBean
    private AirQualityService airQualityService;
    @MockitoBean
    private AlertService alertService;

    private static ForecastResponse sampleForecast() {
        var current = new ForecastResponse.Current(
                "2026-06-14T12:00", 21.5, 22.0, 1, true,
                12.0, 180.0, 25.0, 60, 1013.0, 0.0, 30, 5.0, 24000.0, 13.4);
        var model = new ForecastResponse.ModelComparison(21.5, 21.2, 21.4, 0.3, "tight");
        return new ForecastResponse(
                52.52, 13.41, "Europe/Berlin", current,
                List.of(), List.of(), model, List.of("Open-Meteo", "MET Norway"));
    }

    // --- /forecast -----------------------------------------------------------------

    @Test
    void forecastValidRequestReturns200WithJson() throws Exception {
        given(forecastService.forecast(anyDouble(), anyDouble(), any())).willReturn(sampleForecast());

        mvc.perform(get("/api/v1/forecast").param("lat", "52.52").param("lon", "13.41"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.timezone").value("Europe/Berlin"))
                .andExpect(jsonPath("$.current.temperature").value(21.5))
                .andExpect(jsonPath("$.current.dewPoint").value(13.4))
                .andExpect(jsonPath("$.modelComparison.agreement").value("tight"))
                .andExpect(jsonPath("$.sources[0]").value("Open-Meteo"));
    }

    @Test
    void forecastLatitudeAboveMaxReturns400() throws Exception {
        mvc.perform(get("/api/v1/forecast").param("lat", "91").param("lon", "13.41"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void forecastLongitudeBelowMinReturns400() throws Exception {
        mvc.perform(get("/api/v1/forecast").param("lat", "52.52").param("lon", "-181"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void forecastMissingLonReturns400() throws Exception {
        mvc.perform(get("/api/v1/forecast").param("lat", "52.52"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void forecastNonNumericLatReturns400() throws Exception {
        mvc.perform(get("/api/v1/forecast").param("lat", "north").param("lon", "13.41"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void forecastUpstreamFailureMapsTo502() throws Exception {
        given(forecastService.forecast(anyDouble(), anyDouble(), any()))
                .willThrow(new UpstreamException("Open-Meteo returned no body"));

        mvc.perform(get("/api/v1/forecast").param("lat", "52.52").param("lon", "13.41"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502))
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Open-Meteo")));
    }

    @Test
    void forecastOpenCircuitBreakerMapsTo503() throws Exception {
        CircuitBreaker cb = CircuitBreaker.ofDefaults("open-meteo");
        cb.transitionToOpenState();
        given(forecastService.forecast(anyDouble(), anyDouble(), any()))
                .willThrow(CallNotPermittedException.createCallNotPermittedException(cb));

        mvc.perform(get("/api/v1/forecast").param("lat", "52.52").param("lon", "13.41"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value(503));
    }

    // --- /air-quality --------------------------------------------------------------

    @Test
    void airQualityValidRequestReturns200WithJson() throws Exception {
        var aq = new AirQuality("2026-06-13T10:00", 42.0, "Good", 8.0, 12.0, 30.0, 10.0, 4.0, 0.2, 1.0,
                Map.of("grass", 5.0), List.of(40.0, 42.0));
        given(airQualityService.airQuality(anyDouble(), anyDouble())).willReturn(aq);

        mvc.perform(get("/api/v1/air-quality").param("lat", "52.52").param("lon", "13.41"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.aqi").value(42.0))
                .andExpect(jsonPath("$.category").value("Good"))
                .andExpect(jsonPath("$.pollen.grass").value(5.0));
    }

    @Test
    void airQualityOutOfRangeLatReturns400() throws Exception {
        mvc.perform(get("/api/v1/air-quality").param("lat", "-90.5").param("lon", "13.41"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    // --- /alerts -------------------------------------------------------------------

    @Test
    void alertsValidRequestReturns200WithJsonArray() throws Exception {
        given(alertService.alerts(anyDouble(), anyDouble())).willReturn(List.of(
                new WeatherAlert("storm", "warning", "⛈️", "Thunderstorm Warning", "Storms within 12h.")));

        mvc.perform(get("/api/v1/alerts").param("lat", "52.52").param("lon", "13.41"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("storm"))
                .andExpect(jsonPath("$[0].severity").value("warning"))
                .andExpect(jsonPath("$[0].title").value("Thunderstorm Warning"));
    }

    @Test
    void alertsOutOfRangeLonReturns400() throws Exception {
        mvc.perform(get("/api/v1/alerts").param("lat", "52.52").param("lon", "200"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }
}
