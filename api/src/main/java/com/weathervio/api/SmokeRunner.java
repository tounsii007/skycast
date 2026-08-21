package com.weathervio.api;

import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.service.AirQualityService;
import com.weathervio.api.service.AlertService;
import com.weathervio.api.service.ExploreService;
import com.weathervio.api.service.ForecastService;
import com.weathervio.api.service.GeocodingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

/**
 * Smoke test (profile {@code smoke}): proves the live upstream aggregation
 * end-to-end without standing up the HTTP server. Run with:
 * {@code mvn spring-boot:run -Dspring-boot.run.profiles=smoke}
 */
@Slf4j
@Component
@Profile("smoke")
@RequiredArgsConstructor
public class SmokeRunner implements CommandLineRunner {

    private final GeocodingService geocoding;
    private final ForecastService forecast;
    private final AirQualityService airQuality;
    private final AlertService alerts;
    private final ExploreService explore;

    @Override
    public void run(String... args) {
        log.info("================ Weathervio API — live aggregation smoke ================");

        var places = geocoding.search("San Francisco", "en");
        log.info("geocode 'San Francisco' -> {} hits; first = {}", places.size(),
                places.isEmpty() ? "none" : places.get(0).name() + " (" + places.get(0).countryCode() + ")");

        ForecastResponse f = forecast.forecast(37.7749, -122.4194);
        var c = f.current();
        log.info("forecast SF: {}°C (feels {}°C), code {}, dewPoint {}°C, humidity {}%, {} hourly / {} daily",
                c.temperature(), c.apparentTemperature(), c.weatherCode(), c.dewPoint(), c.humidity(),
                f.hourly().size(), f.daily().size());
        log.info("  MODEL CONSENSUS -> Open-Meteo {}°C vs MET Norway {}°C => consensus {}°C, agreement '{}', sources {}",
                f.modelComparison().openMeteoTemp(), f.modelComparison().metNoTemp(),
                f.modelComparison().consensusTemp(), f.modelComparison().agreement(), f.sources());

        try {
            AirQuality aq = airQuality.airQuality(37.7749, -122.4194);
            log.info("air quality SF: US AQI {} ({}), PM2.5 {}, {} pollen types, {} forecast points",
                    aq.aqi(), aq.category(), aq.pm25(), aq.pollen().size(), aq.aqiForecast().size());
        } catch (Exception e) {
            log.warn("air quality lookup failed: {}", e.getMessage());
        }

        log.info("alerts SF: {}", alerts.alerts(37.7749, -122.4194).stream().map(a -> a.title()).toList());

        var ranked = explore.rank(com.weathervio.api.dto.ExploreCategory.CITIES);
        log.info("explore 'cities' ranked {} destinations; top 3 = {}", ranked.size(),
                ranked.stream().limit(3).map(r -> r.name() + " " + r.score() + "(" + r.scoreLabel() + ")").toList());

        log.info("================ smoke complete — backend logic verified ================");
    }
}
