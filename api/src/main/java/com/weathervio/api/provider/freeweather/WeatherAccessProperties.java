package com.weathervio.api.provider.freeweather;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Instant;
import java.util.Map;

@ConfigurationProperties("skycast.controlled-weather")
public record WeatherAccessProperties(boolean enabled, boolean cacheOnly, Map<String, Approval> sources, WeatherApi weatherapi) {
    public Approval approval(WeatherProduct product) {
        return sources == null ? null : sources.get(product.id);
    }

    public record Approval(boolean enabled, boolean licenseReviewed, boolean attributionReady,
                           boolean zeroCostVerified, boolean exclusiveAccount, Instant verifiedAt,
                           Instant verifiedUntil, long externalUnits, String secret, String userAgent) {
        @Override public String toString() { return "Weather approval [credentials redacted]"; }
    }

    public record WeatherApi(String baseUrl, int perSecond, int perMinute, int perHour, int perDay,
                             int perMonth, int days, int currentMinutes, int forecastHours,
                             String resetTimezone, boolean allowPaidFeatures, boolean allowOverage) {
        public boolean valid() {
            return "https://api.weatherapi.com/v1".equals(baseUrl) && "UTC".equals(resetTimezone)
                    && perSecond == 1 && perMinute > 0 && perMinute <= 30
                    && perHour > 0 && perHour <= 200 && perDay > 0 && perDay <= 2900
                    && perMonth > 0 && perMonth <= 90000 && days == 3
                    && currentMinutes > 0 && currentMinutes <= 55
                    && forecastHours > 0 && forecastHours <= 6 && !allowPaidFeatures && !allowOverage;
        }
    }
}
