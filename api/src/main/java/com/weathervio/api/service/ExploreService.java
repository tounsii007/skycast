package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.client.OpenMeteoClient;
import com.weathervio.api.dto.ExploreCategory;
import com.weathervio.api.dto.RankedDestination;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.ToIntFunction;

import static com.weathervio.api.service.JsonUtil.*;

/** Ranks curated destinations by today's live weather, fanned out over virtual threads. */
@Slf4j
@Service
@RequiredArgsConstructor
public class ExploreService {

    record Destination(String name, String country, String cc, double lat, double lon, String blurb) {}

    /**
     * A category binds its destination list to its scorer in one place, so they cannot drift and a
     * new category is a single map entry rather than two parallel switch arms.
     */
    private record Category(List<Destination> destinations, ToIntFunction<RankedDestination> scorer) {}

    private static final List<Destination> CITIES = List.of(
            new Destination("Lisbon", "Portugal", "PT", 38.7223, -9.1393, null),
            new Destination("Barcelona", "Spain", "ES", 41.3874, 2.1686, null),
            new Destination("Rome", "Italy", "IT", 41.9028, 12.4964, null),
            new Destination("Athens", "Greece", "GR", 37.9838, 23.7275, null),
            new Destination("Dubai", "UAE", "AE", 25.2048, 55.2708, null),
            new Destination("Cape Town", "South Africa", "ZA", -33.9249, 18.4241, null),
            new Destination("Sydney", "Australia", "AU", -33.8688, 151.2093, null),
            new Destination("Tokyo", "Japan", "JP", 35.6762, 139.6503, null),
            new Destination("Singapore", "Singapore", "SG", 1.3521, 103.8198, null),
            new Destination("Marrakesh", "Morocco", "MA", 31.6295, -7.9811, null),
            new Destination("Los Angeles", "USA", "US", 34.0522, -118.2437, null),
            new Destination("Paris", "France", "FR", 48.8566, 2.3522, null));

    private static final List<Destination> BEACHES = List.of(
            new Destination("Maldives", "Maldives", "MV", 3.2028, 73.2207, "Turquoise atolls"),
            new Destination("Algarve", "Portugal", "PT", 37.0179, -7.9304, "Golden cliffs"),
            new Destination("Mykonos", "Greece", "GR", 37.4467, 25.3289, "Aegean blue"),
            new Destination("Maui", "USA", "US", 20.7984, -156.3319, "Pacific surf"),
            new Destination("Phuket", "Thailand", "TH", 7.8804, 98.3923, "Andaman coast"),
            new Destination("Tulum", "Mexico", "MX", 20.2114, -87.4654, "Caribbean sand"),
            new Destination("Gold Coast", "Australia", "AU", -28.0167, 153.4, "Surfers paradise"),
            new Destination("Zanzibar", "Tanzania", "TZ", -6.1659, 39.2026, "Spice island"));

    private static final List<Destination> SKI = List.of(
            new Destination("Zermatt", "Switzerland", "CH", 46.0207, 7.7491, "Matterhorn"),
            new Destination("Chamonix", "France", "FR", 45.9237, 6.8694, "Mont Blanc"),
            new Destination("St. Anton", "Austria", "AT", 47.13, 10.2641, "Arlberg powder"),
            new Destination("Aspen", "USA", "US", 39.1911, -106.8175, "Rocky Mountain"),
            new Destination("Whistler", "Canada", "CA", 50.1163, -122.9574, "Coast Mountains"),
            new Destination("Niseko", "Japan", "JP", 42.8048, 140.6874, "Hokkaido powder"),
            new Destination("Val Thorens", "France", "FR", 45.2976, 6.5807, "High altitude"),
            new Destination("Cortina", "Italy", "IT", 46.5405, 12.1357, "Dolomites"));

    private static final Map<ExploreCategory, Category> CATEGORIES = Map.of(
            ExploreCategory.CITIES, new Category(CITIES, ExploreService::comfortScore),
            ExploreCategory.BEACHES, new Category(BEACHES, ExploreService::beachScore),
            ExploreCategory.SKI, new Category(SKI, ExploreService::skiScore));

    private final OpenMeteoClient client;

    public List<RankedDestination> rank(ExploreCategory category) {
        Category cat = CATEGORIES.get(category == null ? ExploreCategory.CITIES : category);

        // Propagate the request's MDC (correlation id) into the virtual-thread tasks so the
        // per-destination upstream logs share the inbound request's correlation id.
        Map<String, String> mdc = MDC.getCopyOfContextMap();
        AtomicInteger failed = new AtomicInteger();

        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<RankedDestination> ranked = cat.destinations().stream()
                    .map(dest -> pool.submit(() -> brief(dest, mdc)))
                    .toList().stream()
                    .map(f -> {
                        try {
                            return f.get();
                        } catch (Exception e) {
                            failed.incrementAndGet();
                            log.warn("explore: a destination brief failed: {}", e.getMessage());
                            return null;
                        }
                    })
                    .filter(Objects::nonNull)
                    .map(r -> withScore(r, cat.scorer()))
                    .sorted(Comparator.comparingInt(RankedDestination::score).reversed())
                    .toList();
            if (failed.get() > 0) {
                log.warn("explore[{}]: {} of {} destinations failed", category, failed.get(), cat.destinations().size());
            }
            return ranked;
        }
    }

    private RankedDestination brief(Destination dest, Map<String, String> mdc) {
        if (mdc != null) MDC.setContextMap(mdc);
        try {
            JsonNode root = client.brief(GeoUtil.snap(dest.lat()), GeoUtil.snap(dest.lon()));
            JsonNode c = root.get("current");
            JsonNode dy = root.get("daily");
            return new RankedDestination(
                    dest.name(), dest.country(), dest.cc(), dest.lat(), dest.lon(),
                    d(c, "temperature_2m"),
                    atIndex(dy.get("temperature_2m_max"), 0),
                    atIndex(dy.get("temperature_2m_min"), 0),
                    i(c, "weather_code"),
                    isDay(c, "is_day"),
                    intAt(dy.get("precipitation_probability_max"), 0),
                    d(c, "wind_speed_10m"),
                    0, "", dest.blurb());
        } finally {
            MDC.clear();
        }
    }

    private static RankedDestination withScore(RankedDestination r, ToIntFunction<RankedDestination> scorer) {
        int s = scorer.applyAsInt(r);
        return new RankedDestination(r.name(), r.country(), r.countryCode(), r.lat(), r.lon(),
                r.temperature(), r.tempMax(), r.tempMin(), r.weatherCode(), r.isDay(),
                r.precipProbMax(), r.windSpeed(), s, scoreLabel(s), r.blurb());
    }

    static int comfortScore(RankedDestination b) {
        double s = 100;
        s -= Math.min(45, Math.abs(b.temperature() - 22) * 2.4);
        s -= b.precipProbMax() * 0.4;
        s += switch (WeatherCodes.kind(b.weatherCode())) {
            case THUNDER -> -30; case RAIN -> -18; case SNOW -> -16;
            case DRIZZLE, FOG -> -10; case CLEAR -> 6; default -> 0;
        };
        if (b.windSpeed() > 35) s -= 12;
        return clamp(s);
    }

    static int beachScore(RankedDestination b) {
        double s = 100;
        if (b.tempMax() < 22) s -= (22 - b.tempMax()) * 5;
        else if (b.tempMax() > 34) s -= (b.tempMax() - 34) * 3;
        s -= b.precipProbMax() * 0.5;
        s += switch (WeatherCodes.kind(b.weatherCode())) {
            case CLEAR -> 8; case RAIN, THUNDER -> -35; case CLOUDY -> -8; default -> 0;
        };
        if (b.windSpeed() > 30) s -= 12;
        return clamp(s);
    }

    static int skiScore(RankedDestination b) {
        double s = 60;
        if (b.tempMax() <= 0) s += 25;
        else if (b.tempMax() <= 3) s += 12;
        else if (b.tempMax() > 8) s -= (b.tempMax() - 8) * 6;
        s += switch (WeatherCodes.kind(b.weatherCode())) {
            case SNOW -> 25; case CLEAR, PARTLY -> 10; case RAIN, THUNDER -> -30; default -> 0;
        };
        if (b.windSpeed() > 45) s -= 15;
        return clamp(s);
    }

    static int clamp(double s) {
        return (int) Math.round(Math.clamp(s, 0, 100));
    }

    static String scoreLabel(int s) {
        if (s >= 80) return "Excellent";
        if (s >= 65) return "Great";
        if (s >= 50) return "Good";
        if (s >= 35) return "Fair";
        return "Poor";
    }
}
