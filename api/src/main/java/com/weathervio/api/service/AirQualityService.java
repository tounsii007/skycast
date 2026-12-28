package com.weathervio.api.service;

import tools.jackson.databind.JsonNode;
import com.weathervio.api.client.OpenMeteoClient;
import com.weathervio.api.dto.AirQuality;
import com.weathervio.api.exception.UpstreamException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import static com.weathervio.api.service.JsonUtil.*;

@Service
@RequiredArgsConstructor
public class AirQualityService {

    private static final String[] POLLEN = {
            "alder_pollen", "birch_pollen", "grass_pollen", "mugwort_pollen", "olive_pollen", "ragweed_pollen"
    };

    private final OpenMeteoClient client;

    public AirQuality airQuality(double lat, double lon) {
        JsonNode root = client.airQuality(lat, lon);
        JsonNode c = root != null ? root.get("current") : null;
        JsonNode reading = c != null ? c.get("us_aqi") : null;
        double aqi = reading != null && reading.isNumber() ? reading.doubleValue() : Double.NaN;
        if (!Double.isFinite(aqi) || aqi < 0) throw new UpstreamException("Air quality provider returned no AQI");

        Map<String, Double> pollen = new LinkedHashMap<>();
        for (String p : POLLEN) {
            JsonNode n = c.get(p);
            if (n != null && !n.isNull()) pollen.put(p.replace("_pollen", ""), n.asDouble());
        }

        List<Double> forecast = new ArrayList<>();
        JsonNode hourly = root.path("hourly").get("us_aqi");
        if (hourly != null) {
            for (int k = 0; k < Math.min(24, hourly.size()); k++) forecast.add(hourly.get(k).asDouble());
        }

        return new AirQuality(
                s(c, "time"), aqi, category(aqi),
                d(c, "pm2_5"), d(c, "pm10"), d(c, "ozone"),
                d(c, "nitrogen_dioxide"), d(c, "sulphur_dioxide"), d(c, "carbon_monoxide"), d(c, "dust"),
                pollen, forecast);
    }

    static String category(double aqi) {
        if (aqi <= 50) return "Good";
        if (aqi <= 100) return "Moderate";
        if (aqi <= 150) return "Unhealthy (sensitive)";
        if (aqi <= 200) return "Unhealthy";
        if (aqi <= 300) return "Very unhealthy";
        return "Hazardous";
    }
}
