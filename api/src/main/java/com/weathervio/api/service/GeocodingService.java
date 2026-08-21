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

    /** Language the upstream should return place/region names in when the caller names none.
     *  Matches the geocoder's own default, so an unspecified lang behaves exactly as before. */
    private static final String DEFAULT_LANG = "en";

    /** Place search in the caller's language. The language reaches the upstream (and the cache key),
     *  because a row's REGION name — "Land Berlin" vs "Berlin", "Bayern" vs "Bavaria" — exists only
     *  in the upstream response; the client can localize the country from its ISO code but not this. */
    public List<GeoPlace> search(String query, String lang) {
        String language = (lang == null || lang.isBlank()) ? DEFAULT_LANG : lang;
        JsonNode root = client.geocode(query, language);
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
