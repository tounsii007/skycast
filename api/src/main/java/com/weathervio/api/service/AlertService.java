package com.weathervio.api.service;

import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.dto.WeatherAlert;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

/** Derives severe-weather alerts from the aggregated forecast + air quality. */
@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {

    private static final Map<String, Integer> RANK = Map.of("warning", 3, "watch", 2, "advisory", 1);

    private final ForecastService forecastService;
    private final AirQualityService airQualityService;

    public List<WeatherAlert> alerts(double lat, double lon) {
        // Forecast and air quality are independent — fetch them concurrently over virtual threads.
        // Forecast is mandatory (its failure intentionally fails the request via the global handler);
        // air quality is best-effort and degrades gracefully so an air-quality outage still yields
        // weather alerts.
        ForecastResponse f;
        AirQuality air = null;
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            Future<AirQuality> airFuture = pool.submit(() -> airQualityService.airQuality(lat, lon));
            f = forecastService.forecast(lat, lon);
            try {
                air = airFuture.get();
            } catch (Exception e) {
                log.warn("air quality unavailable for alerts {},{}: {}", lat, lon, rootMessage(e));
            }
        }

        List<WeatherAlert> out = new ArrayList<>();
        LocalDateTime now = parse(f.current().time());

        boolean stormSoon = now != null && f.hourly().stream().anyMatch(h -> {
            LocalDateTime t = parse(h.time());
            return t != null && !t.isBefore(now) && t.isBefore(now.plusHours(12))
                    && WeatherCodes.kind(h.weatherCode()) == WeatherCodes.Kind.THUNDER;
        });
        if (stormSoon) out.add(new WeatherAlert("storm", "warning", "⛈️", "Thunderstorm Warning",
                "Thunderstorms expected within 12 hours. Lightning and gusty winds possible — stay indoors when storms pass."));

        var today = f.daily().isEmpty() ? null : f.daily().get(0);
        if (today != null && today.precipitationSum() >= 25)
            out.add(new WeatherAlert("flood", "watch", "🌊", "Flood Watch",
                    "Heavy rainfall of %.0f mm expected today. Localized flooding possible.".formatted(today.precipitationSum())));

        double maxGust = Math.max(f.current().windGusts(), today != null ? today.windGustsMax() : 0);
        if (maxGust >= 60) out.add(new WeatherAlert("wind", maxGust >= 90 ? "warning" : "watch", "💨", "High Wind Advisory",
                "Gusts up to %.0f km/h. Secure loose objects and take care driving.".formatted(maxGust)));

        f.daily().stream().limit(3).filter(d -> d.tempMax() >= 35).findFirst().ifPresent(d ->
                out.add(new WeatherAlert("heat", d.tempMax() >= 40 ? "warning" : "watch", "🔥", "Heat Advisory",
                        "Highs near %.0f°C expected. Stay hydrated and avoid peak-sun exertion.".formatted(d.tempMax()))));

        f.daily().stream().limit(3).filter(d -> d.tempMin() <= -12).findFirst().ifPresent(d ->
                out.add(new WeatherAlert("cold", "watch", "🥶", "Extreme Cold Watch",
                        "Lows near %.0f°C. Risk of frostbite — limit time outdoors.".formatted(d.tempMin()))));

        if (f.current().uvIndex() >= 8) out.add(new WeatherAlert("uv", "advisory", "☀️", "Very High UV",
                "UV index of %.0f. Sunburn risk is high — use SPF 30+ and limit midday exposure.".formatted(f.current().uvIndex())));

        if (air != null && air.aqi() >= 150) out.add(new WeatherAlert("air", air.aqi() >= 200 ? "warning" : "advisory", "😷",
                "Air Quality Alert", "US AQI %.0f. Air is unhealthy — sensitive groups should stay indoors.".formatted(air.aqi())));

        out.sort(Comparator.comparingInt((WeatherAlert a) -> RANK.getOrDefault(a.severity(), 0)).reversed());
        return out;
    }

    private static LocalDateTime parse(String iso) {
        try {
            return iso == null ? null : LocalDateTime.parse(iso.length() > 16 ? iso.substring(0, 16) : iso);
        } catch (Exception e) {
            return null;
        }
    }

    /** Unwraps the ExecutionException from a future so the log shows the real upstream cause. */
    private static String rootMessage(Exception e) {
        Throwable cause = e.getCause() != null ? e.getCause() : e;
        return cause.getMessage();
    }
}
