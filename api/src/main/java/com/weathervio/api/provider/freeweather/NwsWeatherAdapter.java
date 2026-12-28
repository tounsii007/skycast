package com.weathervio.api.provider.freeweather;

import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Map;
import java.util.TreeMap;

import static com.weathervio.api.provider.freeweather.WeatherData.*;
import static com.weathervio.api.provider.freeweather.WeatherLedger.Outcome.*;

/** NWS provides seven days of model points, without current observations on these routes. */
final class NwsWeatherAdapter implements WeatherAdapter {
    static final String HOST = "api.weather.gov";

    record Grid(String office, int x, int y, String timezone) {
        Grid {
            if (office == null || !office.matches("[A-Z]{3}") || x < 0 || x > 999 || y < 0 || y > 999) {
                throw new IllegalArgumentException("weather_nws_grid");
            }
            if (timezone != null) ZoneId.of(timezone);
        }

        String forecastPath() { return "/gridpoints/" + office + "/" + x + "," + y + "/forecast/hourly"; }
    }

    @Override public WeatherProduct product() { return WeatherProduct.NWS; }

    @Override
    public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
        if (!"US".equals(location.country())) throw new IllegalArgumentException("weather_nws_region");
        return new WeatherHttp.Query(HOST, "/points/" + location.coordinates(), Map.of(), null);
    }

    WeatherHttp.Query request(Grid grid) {
        return new WeatherHttp.Query(HOST, grid.forecastPath(), Map.of(), null);
    }

    Grid readGrid(JsonNode body) {
        var properties = body.path("properties");
        var x = properties.path("gridX");
        var y = properties.path("gridY");
        if (!x.isIntegralNumber() || !x.canConvertToInt() || !y.isIntegralNumber() || !y.canConvertToInt()) {
            throw new IllegalArgumentException("weather_nws_grid");
        }
        Grid grid = new Grid(text(properties.path("gridId")), x.asInt(), y.asInt(), text(properties.path("timeZone")));
        // Never follow a provider-supplied URL. Its forecast link must match the reconstructed route.
        if (!("https://" + HOST + grid.forecastPath()).equals(text(properties.path("forecastHourly")))) {
            throw new IllegalArgumentException("weather_nws_route");
        }
        return grid;
    }

    @Override
    public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
        return mapHourly(body, location.timezone(), now);
    }

    Mapped mapHourly(JsonNode body, String timezone, Instant now) {
        var properties = body.path("properties");
        var issuedAt = instant(properties.path("updateTime"));
        var points = new TreeMap<Instant, Sample>();
        for (var period : properties.path("periods")) {
            var start = instant(period.path("startTime"));
            var end = instant(period.path("endTime"));
            var temperature = temperature(period);
            if (start == null || end == null || !end.isAfter(start) || !end.isAfter(now)
                    || start.isAfter(now.plusSeconds(7 * 86400L)) || temperature == null) continue;
            var daytime = period.path("isDaytime");
            var humidity = quantity(period.path("relativeHumidity"), "wmoUnit:percent");
            points.putIfAbsent(start, new Sample(start, "forecast", temperature, null, null,
                    daytime.isBoolean() ? daytime.asBoolean() : null, humidity, wind(period.path("windSpeed")),
                    null, null, null, null, null, null, null, null, null, issuedAt));
            if (points.size() == 168) break;
        }
        var forecast = points.isEmpty() ? null : new Forecast(timezone, new ArrayList<>(points.values()), java.util.List.of());
        return new Mapped(null, forecast, 1);
    }

    @Override
    public WeatherLedger.Outcome failure(WeatherHttp.Reply reply) {
        return switch (reply.status()) {
            case 401, 403 -> REVIEW;
            case 429 -> THROTTLED;
            case 404 -> LOCATION;
            default -> TRANSIENT;
        };
    }

    private static Double temperature(JsonNode period) {
        var temperature = period.path("temperature");
        if (temperature.isNumber()) return celsius(temperature, text(period.path("temperatureUnit")));
        return celsius(temperature.path("value"), text(temperature.path("unitCode")));
    }

    private static Double celsius(JsonNode node, String unit) {
        if (!node.isNumber() || !Double.isFinite(node.asDouble()) || unit == null) return null;
        return switch (unit) {
            case "F", "wmoUnit:degF" -> (node.asDouble() - 32) * 5 / 9;
            case "C", "wmoUnit:degC" -> node.asDouble();
            default -> null;
        };
    }

    private static Double wind(JsonNode node) {
        String text = text(node);
        if (text == null || !text.matches("[0-9]{1,3} mph")) return null;
        return Integer.parseInt(text.substring(0, text.length() - 4)) * 0.44704;
    }

    private static Double quantity(JsonNode node, String unit) {
        var value = node.path("value");
        return unit.equals(text(node.path("unitCode"))) && value.isNumber() && Double.isFinite(value.asDouble())
                ? value.asDouble() : null;
    }

    private static String text(JsonNode node) {
        return node.isString() ? node.asText() : null;
    }

    private static Instant instant(JsonNode node) {
        if (!node.isString()) return null;
        try { return java.time.OffsetDateTime.parse(node.asText()).toInstant(); }
        catch (java.time.DateTimeException invalid) { return null; }
    }
}
