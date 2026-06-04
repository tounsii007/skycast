package com.skycast.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.skycast.api.config.SkycastProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/** Thin, cached client over the Open-Meteo family of keyless endpoints. */
@Slf4j
@Component
public class OpenMeteoClient {

    private static final String CURRENT =
            "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation," +
            "weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m";
    private static final String HOURLY =
            "temperature_2m,weather_code,precipitation_probability,is_day,wind_speed_10m,uv_index,visibility";
    private static final String DAILY =
            "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max," +
            "precipitation_probability_max,precipitation_sum,wind_speed_10m_max";

    private final RestClient http;
    private final SkycastProperties props;

    public OpenMeteoClient(RestClient.Builder builder, SkycastProperties props) {
        this.props = props;
        this.http = builder.build();
    }

    @Cacheable(cacheNames = "om-geocode", key = "#query.toLowerCase()")
    public JsonNode geocode(String query) {
        return http.get()
                .uri(props.upstream().geocoding() + "?name={q}&count=10&language=en&format=json", query)
                .retrieve()
                .body(JsonNode.class);
    }

    @Cacheable(cacheNames = "om-forecast", key = "#lat + ',' + #lon")
    public JsonNode forecast(double lat, double lon) {
        String url = props.upstream().forecast()
                + "?latitude={lat}&longitude={lon}"
                + "&current=" + CURRENT
                + "&hourly=" + HOURLY
                + "&daily=" + DAILY
                + "&timezone=auto&forecast_days=15";
        return http.get().uri(url, lat, lon).retrieve().body(JsonNode.class);
    }

    @Cacheable(cacheNames = "om-brief", key = "#lat + ',' + #lon")
    public JsonNode brief(double lat, double lon) {
        String url = props.upstream().forecast()
                + "?latitude={lat}&longitude={lon}"
                + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m"
                + "&daily=uv_index_max,precipitation_probability_max,temperature_2m_max,temperature_2m_min"
                + "&timezone=auto&forecast_days=1";
        return http.get().uri(url, lat, lon).retrieve().body(JsonNode.class);
    }

    @Cacheable(cacheNames = "om-air", key = "#lat + ',' + #lon")
    public JsonNode airQuality(double lat, double lon) {
        String vars = "us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide,dust," +
                "alder_pollen,birch_pollen,grass_pollen,mugwort_pollen,olive_pollen,ragweed_pollen";
        String url = props.upstream().airQuality()
                + "?latitude={lat}&longitude={lon}&current=" + vars
                + "&hourly=us_aqi&forecast_days=2&timezone=auto";
        return http.get().uri(url, lat, lon).retrieve().body(JsonNode.class);
    }
}
