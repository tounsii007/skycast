package com.weathervio.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.client.OpenMeteoClient;
import com.weathervio.api.dto.GeoPlace;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

import static com.weathervio.api.service.JsonUtil.*;

@Service
@RequiredArgsConstructor
public class GeocodingService {

    private final OpenMeteoClient client;

    public List<GeoPlace> search(String query) {
        JsonNode root = client.geocode(query);
        List<GeoPlace> out = new ArrayList<>();
        JsonNode results = root == null ? null : root.get("results");
        if (results == null) return out;
        for (JsonNode r : results) {
            out.add(new GeoPlace(
                    r.path("id").asLong(),
                    s(r, "name"),
                    d(r, "latitude"),
                    d(r, "longitude"),
                    s(r, "country"),
                    s(r, "country_code"),
                    s(r, "admin1"),
                    s(r, "timezone"),
                    r.has("population") ? r.get("population").asLong() : null,
                    s(r, "feature_code")
            ));
        }
        return out;
    }
}
