package com.weathervio.api.provider.freeweather;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

public final class WeatherData {
    private WeatherData() {}

    public record Location(double lat, double lon, String country, Integer elevation, String timezone) {
        public Location {
            if (!Double.isFinite(lat) || Math.abs(lat) > 90 || !Double.isFinite(lon) || Math.abs(lon) > 180
                    || (elevation != null && (elevation < -500 || elevation > 9000))) throw new IllegalArgumentException("weather_location");
            country = country == null ? "" : country.toUpperCase(Locale.ROOT);
            if (!country.isEmpty() && !country.matches("[A-Z]{2}")) throw new IllegalArgumentException("weather_country");
            if (timezone != null) ZoneId.of(timezone);
        }
        String latitude() { return coord(lat); }
        String longitude() { return coord(lon); }
        String coordinates() { return latitude() + "," + longitude(); }
        private static String coord(double value) {
            return BigDecimal.valueOf(value).setScale(4, RoundingMode.DOWN).stripTrailingZeros().toPlainString();
        }

        boolean nordic() {
            // Conservative subset within mainland southern Norway. All unclassified locations use 3 h.
            return country.equals("NO") && lat >= 59.0 && lat <= 61.0 && lon >= 8.0 && lon <= 12.0;
        }
    }

    /** A point reflects an actual sample or model timestamp and has no invented values. */
    public record Sample(@JsonFormat(shape = JsonFormat.Shape.STRING) Instant time, String type, Double temperatureC, Double feelsLikeC, String condition,
                         Boolean daytime, Double humidity, Double windMs, Double gustMs, Double windDegrees,
                         Double pressureHpa, Double precipitationMm, Integer precipitationIntervalSeconds,
                         Double visibilityKm, String stationId, Double stationDistanceM,
                         Double stationElevationM, @JsonFormat(shape = JsonFormat.Shape.STRING) Instant modelTime) {}
    public record Day(@JsonFormat(shape = JsonFormat.Shape.STRING) LocalDate date, Double minC, Double maxC,
                      Double precipitationMm, String condition) {}
    public record Forecast(String timezone, List<Sample> samples, List<Day> days) {}
    public record Attribution(String name, String url, String license, String licenseUrl, String changes) {}
    public record Result(Attribution source, @JsonFormat(shape = JsonFormat.Shape.STRING) Instant checkedAt,
                         @JsonFormat(shape = JsonFormat.Shape.STRING) Instant validUntil, boolean stale,
                         Sample current, Forecast forecast) {}
}
