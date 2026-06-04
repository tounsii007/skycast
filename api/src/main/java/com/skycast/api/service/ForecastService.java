package com.skycast.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.client.MetNoClient;
import com.skycast.api.client.OpenMeteoClient;
import com.skycast.api.dto.ForecastResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import static com.skycast.api.service.JsonUtil.*;

/**
 * Fuses Open-Meteo (high-res model, full payload) with a MET Norway second
 * opinion into one enriched {@link ForecastResponse}: adds a derived dew point,
 * daylight hours, and a live cross-model agreement signal.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ForecastService {

    private final OpenMeteoClient openMeteo;
    private final MetNoClient metNo;

    public ForecastResponse forecast(double lat, double lon) {
        JsonNode root = openMeteo.forecast(lat, lon);
        JsonNode c = root.get("current");
        JsonNode h = root.get("hourly");
        JsonNode dy = root.get("daily");

        int nowIdx = nearestHourIndex(h.get("time"), s(c, "time"));
        double temp = d(c, "temperature_2m");
        int humidity = i(c, "relative_humidity_2m");

        var current = new ForecastResponse.Current(
                s(c, "time"),
                temp,
                d(c, "apparent_temperature"),
                i(c, "weather_code"),
                isDay(c, "is_day"),
                d(c, "wind_speed_10m"),
                d(c, "wind_direction_10m"),
                d(c, "wind_gusts_10m"),
                humidity,
                d(c, "pressure_msl"),
                d(c, "precipitation"),
                i(c, "cloud_cover"),
                atIndex(h.get("uv_index"), nowIdx),
                atIndex(h.get("visibility"), nowIdx),
                dewPoint(temp, humidity)
        );

        List<ForecastResponse.Hour> hourly = new ArrayList<>();
        JsonNode hTimes = h.get("time");
        for (int k = 0; k < hTimes.size(); k++) {
            hourly.add(new ForecastResponse.Hour(
                    strAt(hTimes, k),
                    atIndex(h.get("temperature_2m"), k),
                    intAt(h.get("weather_code"), k),
                    intAt(h.get("precipitation_probability"), k),
                    h.get("is_day").get(k).asInt() == 1,
                    atIndex(h.get("wind_speed_10m"), k),
                    atIndex(h.get("uv_index"), k)
            ));
        }

        List<ForecastResponse.Day> daily = new ArrayList<>();
        JsonNode dTimes = dy.get("time");
        for (int k = 0; k < dTimes.size(); k++) {
            String sunrise = strAt(dy.get("sunrise"), k);
            String sunset = strAt(dy.get("sunset"), k);
            daily.add(new ForecastResponse.Day(
                    strAt(dTimes, k),
                    intAt(dy.get("weather_code"), k),
                    atIndex(dy.get("temperature_2m_max"), k),
                    atIndex(dy.get("temperature_2m_min"), k),
                    intAt(dy.get("precipitation_probability_max"), k),
                    atIndex(dy.get("precipitation_sum"), k),
                    sunrise,
                    sunset,
                    atIndex(dy.get("uv_index_max"), k),
                    atIndex(dy.get("wind_speed_10m_max"), k),
                    daylightHours(sunrise, sunset)
            ));
        }

        var comparison = compareModels(lat, lon, temp);
        var sources = new ArrayList<>(List.of("Open-Meteo"));
        if (comparison.metNoTemp() != null) sources.add("MET Norway");

        return new ForecastResponse(
                d(root, "latitude"), d(root, "longitude"), s(root, "timezone"),
                current, hourly, daily, comparison, sources);
    }

    private ForecastResponse.ModelComparison compareModels(double lat, double lon, double omTemp) {
        Double metTemp = metNo.currentTemperature(lat, lon);
        if (metTemp == null) {
            return new ForecastResponse.ModelComparison(omTemp, null, omTemp, null, "single-source");
        }
        double delta = Math.abs(omTemp - metTemp);
        double consensus = Math.round((omTemp + metTemp) / 2 * 10) / 10.0;
        String agreement = delta < 1.0 ? "tight" : delta < 2.5 ? "moderate" : "diverging";
        return new ForecastResponse.ModelComparison(
                omTemp, metTemp, consensus, Math.round(delta * 10) / 10.0, agreement);
    }

    /** Magnus-formula dew point (°C) from temperature and relative humidity. */
    private static double dewPoint(double t, int rh) {
        if (rh <= 0) return t;
        double a = 17.625, b = 243.04;
        double alpha = Math.log(rh / 100.0) + (a * t) / (b + t);
        return Math.round((b * alpha) / (a - alpha) * 10) / 10.0;
    }

    private static double daylightHours(String sunrise, String sunset) {
        try {
            var rise = LocalDateTime.parse(sunrise);
            var set = LocalDateTime.parse(sunset);
            return Math.round(Duration.between(rise, set).toMinutes() / 60.0 * 10) / 10.0;
        } catch (Exception e) {
            return 0;
        }
    }

    private static int nearestHourIndex(JsonNode times, String target) {
        if (times == null || target == null) return 0;
        String t = target.length() >= 13 ? target.substring(0, 13) : target;
        for (int k = 0; k < times.size(); k++) {
            String v = times.get(k).asText();
            if (v.length() >= 13 && v.substring(0, 13).equals(t)) return k;
        }
        return 0;
    }
}
