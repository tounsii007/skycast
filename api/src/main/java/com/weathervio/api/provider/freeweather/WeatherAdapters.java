package com.weathervio.api.provider.freeweather;

import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static com.weathervio.api.provider.freeweather.WeatherData.*;
import static com.weathervio.api.provider.freeweather.WeatherLedger.Outcome.*;

/** Stateless adapters. Product coverage is decided before a request is authorized. */
final class WeatherAdapters {
    private WeatherAdapters() {}

    static Map<WeatherProduct, WeatherAdapter> core() {
        return Map.of(
                WeatherProduct.WEATHERAPI, new WeatherApi(),
                WeatherProduct.MET, new Met(),
                WeatherProduct.OPENWEATHER, new OpenWeather(),
                WeatherProduct.VISUAL_CROSSING, new VisualCrossing(),
                WeatherProduct.BRIGHT_SKY, new BrightSky(),
                WeatherProduct.HKO, new Hko(),
                WeatherProduct.NWS, new NwsWeatherAdapter(),
                WeatherProduct.GEOSPHERE, new GeoSphereWeatherAdapter());
    }

    /** These profiles have a documented wire format, but no commercial release approval. */
    static Map<WeatherProduct, WeatherAdapter> restricted() {
        return Map.of(WeatherProduct.OPEN_METEO, new OpenMeteoFree(),
                WeatherProduct.TOMORROW, new Tomorrow(), WeatherProduct.WEATHERBIT, new Weatherbit(),
                WeatherProduct.PIRATE, new Pirate(), WeatherProduct.OPENWEATHER_ONE_CALL, new OneCall(),
                WeatherProduct.GOOGLE, new GoogleDaily(), WeatherProduct.WEATHER_UNLOCKED, new WeatherUnlocked());
    }

    static final class GoogleDaily extends Adapter {
        GoogleDaily() { super(WeatherProduct.GOOGLE); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("weather.googleapis.com", "/v1/forecast/days:lookup",
                    Map.of("location.latitude", location.latitude(), "location.longitude", location.longitude(),
                            "days", "3", "pageSize", "3"), "key");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var days = new ArrayList<Day>();
            for (var row : body.path("forecastDays")) {
                var civil = row.path("displayDate");
                var year = integer(civil, "year");
                var month = integer(civil, "month");
                var day = integer(civil, "day");
                if (year == null || month == null || day == null || days.size() == 3) continue;
                LocalDate at;
                try { at = LocalDate.of(year, month, day); }
                catch (java.time.DateTimeException invalid) { continue; }
                var low = celsius(row.path("minTemperature"));
                var high = celsius(row.path("maxTemperature"));
                if (low == null && high == null) continue;
                String condition = text(row.path("daytimeForecast").path("weatherCondition"), "type");
                if (condition == null) condition = text(row.path("fullDayForecast").path("weatherCondition"), "type");
                days.add(new Day(at, low, high, null, condition));
            }
            return new Mapped(null, forecast(zone(text(body.path("timeZone"), "id"), location), List.of(), days), 1);
        }
        private static Double celsius(JsonNode node) {
            return "CELSIUS".equals(text(node, "unit")) ? value(node, "degrees") : null;
        }
    }

    static final class WeatherUnlocked extends Adapter {
        private static final java.time.format.DateTimeFormatter DATE = java.time.format.DateTimeFormatter
                .ofPattern("dd/MM/uuuu", java.util.Locale.ROOT).withResolverStyle(java.time.format.ResolverStyle.STRICT);

        WeatherUnlocked() { super(WeatherProduct.WEATHER_UNLOCKED); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            throw new IllegalStateException("weather_unlocked_https_unverified");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var days = new ArrayList<Day>();
            var samples = new ArrayList<Sample>();
            for (var row : body.path("Days")) {
                LocalDate at = providerDate(text(row, "date"));
                if (at == null || days.size() >= 7) continue;
                var low = value(row, "temp_min_c");
                var high = value(row, "temp_max_c");
                if (low != null || high != null) days.add(new Day(at, low, high, value(row, "precip_total_mm"), null));
                for (var point : row.path("Timeframes")) {
                    if (samples.size() >= 56) break;
                    LocalDate utcDate = providerDate(text(point, "utcdate"));
                    Integer utcTime = integer(point, "utctime");
                    Double temperature = value(point, "temp_c");
                    if (utcDate == null || utcTime == null || utcTime < 0 || utcTime > 2359 || utcTime % 100 >= 60
                            || temperature == null) continue;
                    var timestamp = utcDate.atTime(utcTime / 100, utcTime % 100).toInstant(ZoneOffset.UTC);
                    samples.add(new Sample(timestamp, "forecast", temperature, value(point, "feelslike_c"),
                            code(point, "wx_code"), null, value(point, "humid_pct"), value(point, "windspd_ms"),
                            value(point, "windgst_ms"), value(point, "winddir_deg"), value(point, "slp_mb"),
                            null, null, value(point, "vis_km"), null, null, null, null));
                }
            }
            return new Mapped(null, forecast(location.timezone(), samples, days), 1);
        }
        private static LocalDate providerDate(String value) {
            if (value == null) return null;
            try { return LocalDate.parse(value, DATE); }
            catch (java.time.format.DateTimeParseException invalid) { return null; }
        }
    }

    static final class Pirate extends Adapter {
        Pirate() { super(WeatherProduct.PIRATE); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("api.pirateweather.net", "/forecast/{secret}/" + location.coordinates(),
                    Map.of("units", "si", "exclude", "minutely,alerts,flags"), WeatherHttp.PATH_SECRET);
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            String timezone = zone(text(body, "timezone"), location);
            var days = new ArrayList<Day>();
            if (timezone != null) {
                for (var row : body.path("daily").path("data")) {
                    Instant at = epoch(row, "time");
                    if (at == null || days.size() == 8) continue;
                    days.add(new Day(at.atZone(ZoneId.of(timezone)).toLocalDate(), value(row, "temperatureMin"),
                            value(row, "temperatureMax"), null, text(row, "icon")));
                }
            }
            var samples = new ArrayList<Sample>();
            for (var row : body.path("hourly").path("data")) {
                var sample = piratePoint(row, false);
                if (sample != null && samples.size() < 96) samples.add(sample);
            }
            return new Mapped(piratePoint(body.path("currently"), true), forecast(timezone, samples, days), 1);
        }
        private static Sample piratePoint(JsonNode node, boolean current) {
            var at = epoch(node, "time");
            Double temp = value(node, "temperature");
            if (at == null || temp == null) return null;
            return new Sample(at, current ? "provider_current" : "forecast", temp,
                    value(node, "apparentTemperature"), text(node, "icon"), null, null, value(node, "windSpeed"),
                    value(node, "windGust"), value(node, "windBearing"), value(node, "pressure"), null,
                    null, value(node, "visibility"), null, null, null, null);
        }
    }

    static final class OneCall extends Adapter {
        OneCall() { super(WeatherProduct.OPENWEATHER_ONE_CALL); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            var query = new HashMap<>(coordinates(location));
            query.put("exclude", "minutely,alerts");
            query.put("units", "metric");
            return new WeatherHttp.Query("api.openweathermap.org", "/data/3.0/onecall", query, "appid");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            String timezone = zone(text(body, "timezone"), location);
            var days = new ArrayList<Day>();
            if (timezone != null) {
                for (var row : body.path("daily")) {
                    Instant at = epoch(row, "dt");
                    if (at == null || days.size() == 8) continue;
                    days.add(new Day(at.atZone(ZoneId.of(timezone)).toLocalDate(), value(row.path("temp"), "min"),
                            value(row.path("temp"), "max"), null, code(row.path("weather").path(0), "id")));
                }
            }
            var samples = new ArrayList<Sample>();
            for (var row : body.path("hourly")) {
                var sample = oneCallPoint(row, false);
                if (sample != null && samples.size() < 48) samples.add(sample);
            }
            return new Mapped(oneCallPoint(body.path("current"), true), forecast(timezone, samples, days), 1);
        }
        private static Sample oneCallPoint(JsonNode node, boolean current) {
            var at = epoch(node, "dt");
            var temp = value(node, "temp");
            if (at == null || temp == null) return null;
            return new Sample(at, current ? "provider_current" : "forecast", temp, value(node, "feels_like"),
                    code(node.path("weather").path(0), "id"), null, value(node, "humidity"), value(node, "wind_speed"),
                    value(node, "wind_gust"), value(node, "wind_deg"), value(node, "pressure"), null,
                    null, divide(value(node, "visibility"), 1000), null, null, null, null);
        }
    }

    static final class OpenMeteoFree extends Adapter {
        OpenMeteoFree() { super(WeatherProduct.OPEN_METEO); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("api.open-meteo.com", "/v1/forecast",
                    Map.of("latitude", location.latitude(), "longitude", location.longitude(), "timezone", "auto",
                            "daily", "temperature_2m_min,temperature_2m_max,weather_code", "forecast_days", "3"), null);
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var daily = body.path("daily");
            var days = new ArrayList<Day>();
            for (int i = 0; i < Math.min(3, daily.path("time").size()); i++) {
                var at = daily.path("time").path(i);
                var day = at.isString() ? date(at.asText()) : null;
                var code = daily.path("weather_code").path(i);
                if (day != null) days.add(new Day(day, numeric(daily.path("temperature_2m_min").path(i)),
                        numeric(daily.path("temperature_2m_max").path(i)), null,
                        code.isIntegralNumber() ? code.asText() : null));
            }
            return new Mapped(null, forecast(zone(text(body, "timezone"), location), List.of(), days), 1);
        }
    }

    static final class Tomorrow extends Adapter {
        Tomorrow() { super(WeatherProduct.TOMORROW); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("api.tomorrow.io", "/v4/weather/forecast",
                    Map.of("location", location.coordinates(), "timesteps", "1h", "units", "metric"), "apikey");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var samples = new ArrayList<Sample>();
            for (var row : body.path("timelines").path("hourly")) {
                Instant at = instant(text(row, "time"));
                var data = row.path("values");
                var temp = value(data, "temperature");
                if (at == null || temp == null || samples.size() >= 120) continue;
                samples.add(new Sample(at, "forecast", temp, value(data, "temperatureApparent"),
                        code(data, "weatherCode"), null, value(data, "humidity"), value(data, "windSpeed"),
                        value(data, "windGust"), value(data, "windDirection"), value(data, "pressureSeaLevel"),
                        null, null, value(data, "visibility"), null, null, null, null));
            }
            return new Mapped(null, forecast(zone(null, location), samples, List.of()), 1);
        }
    }

    static final class Weatherbit extends Adapter {
        Weatherbit() { super(WeatherProduct.WEATHERBIT); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            var query = new HashMap<>(coordinates(location));
            query.put("days", "3");
            query.put("units", "M");
            return new WeatherHttp.Query("api.weatherbit.io", "/v2.0/forecast/daily", query, "key");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var days = new ArrayList<Day>();
            for (var row : body.path("data")) {
                var day = date(text(row, "valid_date"));
                if (day == null || days.size() == 3) continue;
                days.add(new Day(day, value(row, "min_temp"), value(row, "max_temp"),
                        value(row, "precip"), code(row.path("weather"), "code")));
            }
            return new Mapped(null, forecast(zone(text(body, "timezone"), location), List.of(), days), 1);
        }
    }

    private abstract static class Adapter implements WeatherAdapter {
        private final WeatherProduct product;
        Adapter(WeatherProduct product) { this.product = product; }
        public WeatherProduct product() { return product; }
        public WeatherLedger.Outcome failure(WeatherHttp.Reply reply) {
            return switch (reply.status()) {
                case 401, 403 -> REVIEW;
                case 429 -> THROTTLED;
                case 400, 404, 422 -> LOCATION;
                default -> TRANSIENT;
            };
        }
    }

    static final class WeatherApi extends Adapter {
        WeatherApi() { super(WeatherProduct.WEATHERAPI); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("api.weatherapi.com", currentOnly ? "/v1/current.json" : "/v1/forecast.json",
                    currentOnly ? Map.of("q", location.coordinates(), "aqi", "no")
                            : Map.of("q", location.coordinates(), "days", "3", "aqi", "no", "alerts", "no"), "key");
        }

        @Override public WeatherLedger.Outcome failure(WeatherHttp.Reply reply) {
            if (reply.status() == 429) return THROTTLED;
            Integer code = reply.body() == null ? null : integer(reply.body().path("error"), "code");
            if (code != null) {
                switch (code) {
                    case 1002, 2006, 2008, 2009 -> { return REVIEW; }
                    case 2007 -> { return QUOTA_EXHAUSTED; }
                    case 1006 -> { return LOCATION; }
                    default -> { }
                }
            }
            return super.failure(reply);
        }

        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var current = weatherApiPoint(body.path("current"), true);
            if (currentOnly) return new Mapped(current, null, 1);
            var list = new ArrayList<Sample>();
            var days = new ArrayList<Day>();
            for (var entry : body.path("forecast").path("forecastday")) {
                if (days.size() >= 3) break;
                LocalDate date = date(text(entry, "date"));
                if (date == null) continue;
                JsonNode day = entry.path("day");
                days.add(new Day(date, value(day, "mintemp_c"), value(day, "maxtemp_c"),
                        value(day, "totalprecip_mm"), code(day.path("condition"), "code")));
                for (var hour : entry.path("hour")) {
                    Sample sample = weatherApiPoint(hour, false);
                    if (sample != null && list.size() < 96) list.add(sample);
                }
            }
            return new Mapped(current, forecast(zone(text(body.path("location"), "tz_id"), location), list, days), 1);
        }

        private static Sample weatherApiPoint(JsonNode node, boolean current) {
            Instant at = epoch(node, current ? "last_updated_epoch" : "time_epoch");
            if (at == null || value(node, "temp_c") == null) return null;
            return new Sample(at, current ? "provider_current" : "forecast", value(node, "temp_c"),
                    value(node, "feelslike_c"), code(node.path("condition"), "code"), boolInt(node, "is_day"),
                    value(node, "humidity"), kph(node, "wind_kph"), kph(node, "gust_kph"), value(node, "wind_degree"),
                    value(node, "pressure_mb"), value(node, "precip_mm"), current ? null : 3600, value(node, "vis_km"),
                    null, null, null, null);
        }
    }

    static final class Hko extends Adapter {
        Hko() { super(WeatherProduct.HKO); }
        public WeatherHttp.Query request(Location location, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("data.weather.gov.hk", "/weatherAPI/opendata/weather.php",
                    Map.of("dataType", "fnd", "lang", "en"), null);
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var days = new ArrayList<Day>();
            for (var entry : body.path("weatherForecast")) {
                var rawDate = text(entry, "forecastDate");
                if (rawDate == null || !rawDate.matches("[0-9]{8}") || days.size() == 9) continue;
                var day = date(rawDate.substring(0, 4) + "-" + rawDate.substring(4, 6) + "-" + rawDate.substring(6));
                if (day == null) continue;
                var low = entry.path("forecastMintemp");
                var high = entry.path("forecastMaxtemp");
                days.add(new Day(day, "C".equals(text(low, "unit")) ? value(low, "value") : null,
                        "C".equals(text(high, "unit")) ? value(high, "value") : null, null, code(entry, "ForecastIcon")));
            }
            return new Mapped(null, forecast("Asia/Hong_Kong", List.of(), days), 1);
        }
    }

    static final class Met extends Adapter {
        Met() { super(WeatherProduct.MET); }
        public WeatherHttp.Query request(Location loc, Instant now, boolean currentOnly) {
            var query = new HashMap<>(coordinates(loc));
            if (loc.elevation() != null) query.put("altitude", loc.elevation().toString());
            return new WeatherHttp.Query("api.met.no", "/weatherapi/locationforecast/2.0/compact", query, null);
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            var properties = body.path("properties");
            Instant modelTime = instant(text(properties.path("meta"), "updated_at"));
            var list = new ArrayList<Sample>();
            for (var row : properties.path("timeseries")) {
                Instant at = instant(text(row, "time"));
                if (at == null || list.size() >= 240) continue;
                var data = row.path("data");
                var details = data.path("instant").path("details");
                if (value(details, "air_temperature") == null) continue;
                var next = data.path("next_1_hours");
                String symbol = text(next.path("summary"), "symbol_code");
                list.add(new Sample(at, "forecast", value(details, "air_temperature"), null, symbol,
                        symbol == null || !(symbol.endsWith("_day") || symbol.endsWith("_night")) ? null : symbol.endsWith("_day"),
                        value(details, "relative_humidity"), value(details, "wind_speed"), value(details, "wind_speed_of_gust"),
                        value(details, "wind_from_direction"), value(details, "air_pressure_at_sea_level"),
                        value(next.path("details"), "precipitation_amount"), 3600, null,
                        null, null, null, modelTime));
            }
            return new Mapped(null, forecast(zone(null, location), list, List.of()), 1);
        }
    }

    static final class OpenWeather extends Adapter {
        OpenWeather() { super(WeatherProduct.OPENWEATHER); }
        public WeatherHttp.Query request(Location loc, Instant now, boolean currentOnly) {
            var query = new HashMap<>(coordinates(loc));
            query.put("units", "metric");
            return new WeatherHttp.Query("api.openweathermap.org", currentOnly ? "/data/2.5/weather" : "/data/2.5/forecast", query, "appid");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            if (currentOnly) return new Mapped(openWeatherPoint(body, true), null, 1);
            var list = new ArrayList<Sample>();
            for (var row : body.path("list")) {
                var point = openWeatherPoint(row, false);
                if (point != null && list.size() < 40) list.add(point);
            }
            return new Mapped(null, forecast(zone(null, location), list, List.of()), 1);
        }

        private static Sample openWeatherPoint(JsonNode row, boolean current) {
            Instant at = epoch(row, "dt");
            var main = row.path("main");
            if (at == null || value(main, "temp") == null) return null;
            var condition = row.path("weather").path(0);
            var wind = row.path("wind");
            var rain = value(row.path("rain"), current ? "1h" : "3h");
            var icon = text(condition, "icon");
            return new Sample(at, current ? "provider_current" : "forecast", value(main, "temp"),
                    value(main, "feels_like"), code(condition, "id"), icon == null ? null : icon.endsWith("d"),
                    value(main, "humidity"), value(wind, "speed"), value(wind, "gust"), value(wind, "deg"),
                    value(main, "pressure"), rain, rain == null ? null : current ? 3600 : 10800,
                    divide(value(row, "visibility"), 1000), null, null, null, null);
        }
    }

    static final class VisualCrossing extends Adapter {
        VisualCrossing() { super(WeatherProduct.VISUAL_CROSSING); }
        public WeatherHttp.Query request(Location loc, Instant now, boolean currentOnly) {
            return new WeatherHttp.Query("weather.visualcrossing.com",
                    "/VisualCrossingWebServices/rest/services/timeline/" + loc.coordinates(),
                    Map.of("unitGroup", "metric", "include", "days,hours", "contentType", "json"), "key");
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            Integer cost = integer(body, "queryCost");
            if (cost == null || cost != 1) return new Mapped(null, null, cost != null && cost > 1 ? cost : -1);
            var samples = new ArrayList<Sample>();
            var days = new ArrayList<Day>();
            for (var day : body.path("days")) {
                LocalDate date = date(text(day, "datetime"));
                if (date == null || days.size() == 15) continue;
                days.add(new Day(date, value(day, "tempmin"), value(day, "tempmax"), value(day, "precip"), text(day, "icon")));
                for (var hour : day.path("hours")) {
                    Instant at = epoch(hour, "datetimeEpoch");
                    if (at != null && value(hour, "temp") != null && samples.size() < 360) samples.add(new Sample(
                            at, "forecast", value(hour, "temp"), value(hour, "feelslike"), text(hour, "icon"), null,
                            value(hour, "humidity"), kph(hour, "windspeed"), kph(hour, "windgust"), value(hour, "winddir"),
                            value(hour, "pressure"), value(hour, "precip"), 3600, value(hour, "visibility"),
                            null, null, null, null));
                }
            }
            return new Mapped(null, forecast(zone(text(body, "timezone"), location), samples, days), cost);
        }
    }

    static final class BrightSky extends Adapter {
        BrightSky() { super(WeatherProduct.BRIGHT_SKY); }
        public WeatherHttp.Query request(Location loc, Instant now, boolean currentOnly) {
            var query = new HashMap<>(coordinates(loc));
            query.put("max_dist", "15000");
            if (!currentOnly) {
                var start = now.atZone(ZoneOffset.UTC).toLocalDate();
                query.put("date", start.toString());
                query.put("last_date", start.plusDays(2).toString());
                query.put("tz", "UTC");
            }
            return new WeatherHttp.Query("api.brightsky.dev", currentOnly ? "/current_weather" : "/weather", query, null);
        }
        public Mapped map(JsonNode body, Location location, Instant now, boolean currentOnly) {
            Map<String, JsonNode> stations = new HashMap<>();
            for (var source : body.path("sources")) {
                String id = code(source, "id");
                if (id != null && stations.size() < 500) stations.put(id, source);
            }
            if (currentOnly) return new Mapped(brightPoint(body.path("weather"), stations, true), null, 1);
            var samples = new ArrayList<Sample>();
            for (var row : body.path("weather")) {
                Sample point = brightPoint(row, stations, false);
                if (point != null && samples.size() < 80) samples.add(point);
            }
            return new Mapped(null, forecast(zone(null, location), samples, List.of()), 1);
        }

        private static Sample brightPoint(JsonNode row, Map<String, JsonNode> stations, boolean current) {
            Instant at = instant(text(row, "timestamp"));
            String id = code(row, "source_id");
            JsonNode station = id == null ? null : stations.get(id);
            if (at == null || value(row, "temperature") == null || station == null) return null;
            String sourceType = text(station, "observation_type");
            if (!current && !"forecast".equals(sourceType)) return null;
            if (current && !"synop".equals(sourceType) && !"current".equals(sourceType)) return null;
            var fallback = row.path("fallback_source_ids");
            if (fallback.isObject() && !fallback.isEmpty()) {
                var primary = (tools.jackson.databind.node.ObjectNode) row.deepCopy();
                for (var field : fallback.properties()) {
                    if (!field.getValue().equals(row.path("source_id"))) primary.remove(field.getKey());
                }
                // Bright Sky can fill gaps from another station or from a model.
                // Keep only values that can be attributed to the primary source.
                if (value(primary, "temperature") == null) return null;
                row = primary;
            }
            return new Sample(at, current ? "observation" : "forecast", value(row, "temperature"), null, text(row, "icon"), null,
                    value(row, "relative_humidity"), kph(row, current ? "wind_speed_60" : "wind_speed"),
                    kph(row, current ? "wind_gust_speed_60" : "wind_gust_speed"), value(row, current ? "wind_direction_60" : "wind_direction"),
                    value(row, "pressure_msl"), value(row, current ? "precipitation_60" : "precipitation"), 3600,
                    divide(value(row, "visibility"), 1000), text(station, "dwd_station_id"), value(station, "distance"),
                    value(station, "height"), null);
        }
    }

    private static Forecast forecast(String tz, List<Sample> samples, List<Day> days) {
        return samples.isEmpty() && days.isEmpty() ? null : new Forecast(tz, List.copyOf(samples), List.copyOf(days));
    }
    private static Map<String, String> coordinates(Location loc) {
        return Map.of("lat", loc.latitude(), "lon", loc.longitude());
    }
    private static String zone(String reported, Location location) {
        if (location.timezone() != null) return location.timezone();
        if (reported == null) return null;
        try { return ZoneId.of(reported).getId(); } catch (RuntimeException invalid) { return null; }
    }
    private static Instant instant(String s) {
        if (s == null) return null;
        try { return java.time.OffsetDateTime.parse(s).toInstant(); } catch (RuntimeException invalid) { return null; }
    }
    private static LocalDate date(String s) {
        if (s == null) return null;
        try { return LocalDate.parse(s); } catch (RuntimeException invalid) { return null; }
    }
    private static Instant epoch(JsonNode node, String key) {
        var value = node.path(key);
        if (!value.isIntegralNumber()) return null;
        try { return Instant.ofEpochSecond(value.asLong()); } catch (RuntimeException invalid) { return null; }
    }
    private static Integer integer(JsonNode node, String key) {
        var value = node.path(key);
        return value.isIntegralNumber() && value.canConvertToInt() ? value.asInt() : null;
    }
    private static Boolean boolInt(JsonNode node, String key) {
        Integer i = integer(node, key);
        return i == null || (i != 1 && i != 0) ? null : i == 1;
    }
    private static Double value(JsonNode node, String key) {
        return numeric(node.path(key));
    }
    private static Double numeric(JsonNode value) {
        return value.isNumber() && Double.isFinite(value.asDouble()) ? value.asDouble() : null;
    }
    private static Double kph(JsonNode node, String key) { return divide(value(node, key), 3.6); }
    private static Double divide(Double number, double divisor) { return number == null ? null : number / divisor; }
    private static String text(JsonNode node, String key) {
        JsonNode value = node.path(key);
        return value.isString() && value.asText().length() <= 150 ? value.asText() : null;
    }
    private static String code(JsonNode node, String key) {
        Integer numeric = integer(node, key);
        return numeric == null ? text(node, key) : numeric.toString();
    }
}
