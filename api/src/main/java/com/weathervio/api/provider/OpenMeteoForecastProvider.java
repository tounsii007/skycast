package com.weathervio.api.provider;

import tools.jackson.databind.JsonNode;
import com.weathervio.api.client.OpenMeteoClient;
import com.weathervio.api.exception.UpstreamException;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static com.weathervio.api.service.JsonUtil.*;

/**
 * Adapts Open-Meteo's flat-array JSON into the normalized {@link ProviderForecast}. This is the
 * only place that knows Open-Meteo field names like {@code "temperature_2m"} or {@code "sunrise"};
 * the previous inline mapping in {@code ForecastService} (and its duplication in
 * {@code ExploreService.brief}) is consolidated here behind the {@link ForecastProvider} seam.
 */
@Component
public class OpenMeteoForecastProvider implements ForecastProvider {

    private final OpenMeteoClient client;

    public OpenMeteoForecastProvider(OpenMeteoClient client) {
        this.client = client;
    }

    @Override
    public String id() {
        return "Open-Meteo";
    }

    @Override
    public boolean primary() {
        return true;
    }

    @Override
    public ProviderForecast fetch(double lat, double lon) {
        return fetch(lat, lon, null);
    }

    @Override
    public ProviderForecast fetch(double lat, double lon, String tz) {
        JsonNode root = client.forecast(lat, lon, tz);
        JsonNode c = root.get("current");
        JsonNode h = root.get("hourly");
        JsonNode dy = root.get("daily");

        // OpenMeteoClient.guardSections proves current/hourly/daily are present and non-null, but NOT
        // that each section carries its driving "time" array. A malformed-but-present section (e.g.
        // hourly with no "time") would NPE on the .size()/.get() below → generic 500. Require the two
        // arrays we iterate over so a partial payload degrades to a clean 502 like every other gap.
        JsonNode hTimes = requireArray(h.get("time"), "hourly.time", lat, lon);
        JsonNode dTimes = requireArray(dy.get("time"), "daily.time", lat, lon);

        int nowIdx = nearestHourIndex(hTimes, s(c, "time"));

        var current = new ProviderForecast.Current(
                s(c, "time"),
                d(c, "temperature_2m"),
                d(c, "apparent_temperature"),
                i(c, "weather_code"),
                isDay(c, "is_day"),
                d(c, "wind_speed_10m"),
                d(c, "wind_direction_10m"),
                d(c, "wind_gusts_10m"),
                i(c, "relative_humidity_2m"),
                d(c, "pressure_msl"),
                d(c, "precipitation"),
                i(c, "cloud_cover"),
                atIndex(h.get("uv_index"), nowIdx),
                atIndex(h.get("visibility"), nowIdx)
        );

        List<ProviderForecast.Hour> hourly = new ArrayList<>();
        for (int k = 0; k < hTimes.size(); k++) {
            hourly.add(new ProviderForecast.Hour(
                    strAt(hTimes, k),
                    atIndex(h.get("temperature_2m"), k),
                    atIndex(h.get("apparent_temperature"), k),
                    intAt(h.get("weather_code"), k),
                    probabilityAt(h.get("precipitation_probability"), k),
                    atIndex(h.get("precipitation"), k),
                    boolAt(h.get("is_day"), k),
                    atIndex(h.get("wind_speed_10m"), k),
                    atIndex(h.get("wind_gusts_10m"), k),
                    intAt(h.get("relative_humidity_2m"), k),
                    atIndex(h.get("pressure_msl"), k),
                    intAt(h.get("cloud_cover"), k),
                    atIndex(h.get("uv_index"), k),
                    atIndex(h.get("visibility"), k),
                    atIndex(h.get("freezing_level_height"), k)
            ));
        }

        List<ProviderForecast.Day> daily = new ArrayList<>();
        for (int k = 0; k < dTimes.size(); k++) {
            daily.add(new ProviderForecast.Day(
                    strAt(dTimes, k),
                    intAt(dy.get("weather_code"), k),
                    atIndex(dy.get("temperature_2m_max"), k),
                    atIndex(dy.get("temperature_2m_min"), k),
                    probabilityAt(dy.get("precipitation_probability_max"), k),
                    atIndex(dy.get("precipitation_sum"), k),
                    strAt(dy.get("sunrise"), k),
                    strAt(dy.get("sunset"), k),
                    atIndex(dy.get("uv_index_max"), k),
                    atIndex(dy.get("wind_speed_10m_max"), k),
                    atIndex(dy.get("wind_gusts_10m_max"), k),
                    // sunshine_duration arrives in seconds — normalize to hours so the
                    // provider-neutral shape (and both frontends) never see vendor units.
                    Math.round(atIndex(dy.get("sunshine_duration"), k) / 3600.0 * 10) / 10.0,
                    atIndex(dy.get("snowfall_sum"), k)
            ));
        }

        return new ProviderForecast(
                d(root, "latitude"), d(root, "longitude"), s(root, "timezone"),
                current, hourly, daily);
    }

    private static Integer probabilityAt(JsonNode values, int index) {
        JsonNode value = values == null ? null : values.get(index);
        if (value == null || !value.isNumber()) return null;
        double probability = value.asDouble();
        return probability >= 0 && probability <= 100 ? (int) Math.round(probability) : null;
    }

    /** Rejects a missing/null/non-array expected field as an {@link UpstreamException} (→ 502). */
    private static JsonNode requireArray(JsonNode node, String field, double lat, double lon) {
        if (node == null || !node.isArray()) {
            throw new UpstreamException(
                    "Open-Meteo forecast missing '" + field + "' array for " + lat + "," + lon);
        }
        return node;
    }
}
