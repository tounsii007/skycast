package com.weathervio.api.persistence;

import java.util.Set;

/** Fixed upper bounds: percentile estimates are bucket bounds, not exact percentiles. */
public final class VitalHistogram {
    private VitalHistogram() {}
    private static final double[] TIME = {0, 100, 200, 300, 500, 800, 1000, 1500, 2000, 2500, 3000, 4000, 5000, 8000, 10000, 20000, 30000, 60000, 120000};
    private static final double[] CLS = {0, .01, .025, .05, .075, .1, .15, .2, .25, .5, 1, 2, 5, 10};
    private static final Set<String> FAMILIES = Set.of(
            "home", "weather", "weather-map", "weather-map-forecast", "weather-copilot",
            "travel-weather", "rain-nowcast", "hourly-weather", "long-range-forecast",
            "professional-weather", "weather-history", "climate", "severe-weather",
            "air-quality", "pollen", "heat-stress", "uv-index", "flood-risk", "mountains",
            "beach-weather", "ski-weather", "best-time-to-visit", "event-weather",
            "weather-countries", "weather-compare", "weather-cities", "weather-news", "search",
            "forecast-confidence", "solar-weather", "farming-weather", "wind-energy",
            "climate-risk", "airport-weather", "aviation-weather", "soaring-weather",
            "fire-weather", "outdoor-weather", "surf-weather", "surf-spots", "about", "contact",
            "privacy", "imprint", "other");

    public static String family(String value) { return value != null && FAMILIES.contains(value) ? value : "other"; }
    public static String device(String value) {
        return value != null && Set.of("mobile", "tablet", "desktop").contains(value) ? value : "unknown";
    }
    public static boolean valid(String metric, double value) {
        return Double.isFinite(value) && value >= 0 && value <= ("CLS".equals(metric) ? 10 : 120000);
    }
    public static double bucket(String metric, double value) {
        if (!valid(metric, value)) throw new IllegalArgumentException("Invalid vital value");
        for (double bound : "CLS".equals(metric) ? CLS : TIME) if (value <= bound) return bound;
        throw new IllegalArgumentException("Unbounded vital value");
    }
}
