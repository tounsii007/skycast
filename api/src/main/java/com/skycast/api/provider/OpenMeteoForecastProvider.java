package com.skycast.api.provider;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.client.OpenMeteoClient;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

import static com.skycast.api.service.JsonUtil.*;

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
        JsonNode root = client.forecast(lat, lon);
        JsonNode c = root.get("current");
        JsonNode h = root.get("hourly");
        JsonNode dy = root.get("daily");

        int nowIdx = nearestHourIndex(h.get("time"), s(c, "time"));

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
        JsonNode hTimes = h.get("time");
        for (int k = 0; k < hTimes.size(); k++) {
            hourly.add(new ProviderForecast.Hour(
                    strAt(hTimes, k),
                    atIndex(h.get("temperature_2m"), k),
                    intAt(h.get("weather_code"), k),
                    intAt(h.get("precipitation_probability"), k),
                    boolAt(h.get("is_day"), k),
                    atIndex(h.get("wind_speed_10m"), k),
                    atIndex(h.get("uv_index"), k)
            ));
        }

        List<ProviderForecast.Day> daily = new ArrayList<>();
        JsonNode dTimes = dy.get("time");
        for (int k = 0; k < dTimes.size(); k++) {
            daily.add(new ProviderForecast.Day(
                    strAt(dTimes, k),
                    intAt(dy.get("weather_code"), k),
                    atIndex(dy.get("temperature_2m_max"), k),
                    atIndex(dy.get("temperature_2m_min"), k),
                    intAt(dy.get("precipitation_probability_max"), k),
                    atIndex(dy.get("precipitation_sum"), k),
                    strAt(dy.get("sunrise"), k),
                    strAt(dy.get("sunset"), k),
                    atIndex(dy.get("uv_index_max"), k),
                    atIndex(dy.get("wind_speed_10m_max"), k)
            ));
        }

        return new ProviderForecast(
                d(root, "latitude"), d(root, "longitude"), s(root, "timezone"),
                current, hourly, daily);
    }
}
