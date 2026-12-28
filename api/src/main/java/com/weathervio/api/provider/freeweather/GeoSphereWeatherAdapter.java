package com.weathervio.api.provider.freeweather;

import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

import static com.weathervio.api.provider.freeweather.WeatherData.*;
import static com.weathervio.api.provider.freeweather.WeatherLedger.Outcome.*;

/** Deterministic C-LAEF AlpeAdria model points on the one-kilometre grid. */
final class GeoSphereWeatherAdapter implements WeatherAdapter {
    static final String HOST = "dataset.api.hub.geosphere.at";
    static final String PATH = "/v1/timeseries/forecast/nwp-v2-1h-1km";
    private static final int MAX_POINTS = 61;

    @Override public WeatherProduct product() { return WeatherProduct.GEOSPHERE; }

    static boolean covers(Location location) {
        return "AT".equals(location.country()) && location.lat() >= 46 && location.lat() <= 49.1
                && location.lon() >= 9.4 && location.lon() <= 17.3;
    }

    @Override
    public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
        if (!covers(location)) {
            throw new IllegalArgumentException("weather_geosphere_region");
        }
        return new WeatherHttp.Query(HOST, PATH, Map.of("lat_lon", location.coordinates(),
                "parameters", "2t,2r,10u,10v,10fg,msl", "output_format", "geojson"), null);
    }

    @Override
    public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
        var features = body.path("features");
        var times = body.path("timestamps");
        var reference = instant(body.path("reference_time"));
        if (!"FeatureCollection".equals(body.path("type").asText()) || !features.isArray() || features.size() != 1
                || !times.isArray() || times.size() > MAX_POINTS || reference == null
                || reference.isBefore(now.minus(Duration.ofHours(12))) || reference.isAfter(now.plusSeconds(300))) {
            return new Mapped(null, null, 1);
        }
        var geometry = features.get(0).path("geometry");
        var coordinates = geometry.path("coordinates");
        if (!"Point".equals(geometry.path("type").asText()) || !coordinates.isArray() || coordinates.size() != 2
                || !coordinates.get(0).isNumber() || !coordinates.get(1).isNumber()
                || Math.abs(coordinates.get(0).asDouble() - location.lon()) > .03
                || Math.abs(coordinates.get(1).asDouble() - location.lat()) > .03) {
            return new Mapped(null, null, 1);
        }

        var fields = features.get(0).path("properties").path("parameters");
        var samples = new TreeMap<Instant, Sample>();
        var firstUsable = now.minusSeconds(3600);
        var lastUsable = reference.plus(Duration.ofHours(60));
        for (int i = 0; i < times.size(); i++) {
            var at = instant(times.get(i));
            var temperature = field(fields, "2t", "degree Celsius", i);
            if (at == null || at.isBefore(reference) || at.isBefore(firstUsable) || at.isAfter(lastUsable) || temperature == null) {
                continue;
            }
            var humidity = field(fields, "2r", "%", i);
            if (humidity != null && (humidity < 0 || humidity > 100)) humidity = null;
            var east = field(fields, "10u", "m s-1", i);
            var north = field(fields, "10v", "m s-1", i);
            var gust = field(fields, "10fg", "m s-1", i);
            var pressure = field(fields, "msl", "Pa", i);
            Double speed = east == null || north == null ? null : Math.hypot(east, north);
            Double direction = speed == null || speed == 0 ? null : (Math.toDegrees(Math.atan2(-east, -north)) + 360) % 360;
            samples.putIfAbsent(at, new Sample(at, "forecast", temperature, null, null, null, humidity,
                    speed, gust == null || gust < 0 ? null : gust, direction, pressure == null || pressure <= 0 ? null : pressure / 100,
                    null, null, null, null, null, null, reference));
        }
        var forecast = samples.isEmpty() ? null : new Forecast("Europe/Vienna", new ArrayList<>(samples.values()), List.of());
        return new Mapped(null, forecast, 1);
    }

    @Override
    public WeatherLedger.Outcome failure(WeatherHttp.Reply reply) {
        return switch (reply.status()) {
            case 401, 403 -> REVIEW;
            case 429 -> THROTTLED;
            case 400, 404 -> LOCATION;
            default -> TRANSIENT;
        };
    }

    private static Double field(JsonNode fields, String name, String unit, int index) {
        var parameter = fields.path(name);
        var value = parameter.path("data").path(index);
        return unit.equals(parameter.path("unit").asText()) && value.isNumber() && Double.isFinite(value.asDouble())
                ? value.asDouble() : null;
    }

    private static Instant instant(JsonNode node) {
        if (!node.isString()) return null;
        try { return OffsetDateTime.parse(node.asText()).toInstant(); }
        catch (java.time.DateTimeException invalid) { return null; }
    }
}
