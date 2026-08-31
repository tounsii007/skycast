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

    /** Trefferzahl, wenn der Aufrufer keine nennt - der bisherige, festverdrahtete Wert. */
    private static final int DEFAULT_COUNT = 10;
    /** Obergrenze des Geokodierers. Mehr anzufragen liefert nicht mehr Zeilen. */
    private static final int MAX_COUNT = 100;

    /** Place search in the caller's language. The language reaches the upstream (and the cache key),
     *  because a row's REGION name — "Land Berlin" vs "Berlin", "Bayern" vs "Bavaria" — exists only
     *  in the upstream response; the client can localize the country from its ISO code but not this. */
    public List<GeoPlace> search(String query, String lang) {
        return search(query, lang, DEFAULT_COUNT);
    }

    /** Wie {@link #search(String, String)}, aber mit einem groesseren Trefferfenster. Das Frontend
     *  sortiert die Zeilen anschliessend selbst nach Trefferguete und Naehe (web/src/lib/geo-rank.ts)
     *  und schneidet zurueck - dafuer braucht es mehr Kandidaten, als es am Ende zeigt. */
    public List<GeoPlace> search(String query, String lang, int count) {
        String language = (lang == null || lang.isBlank()) ? DEFAULT_LANG : lang;
        int n = Math.max(1, Math.min(MAX_COUNT, count));
        JsonNode root = client.geocode(query, language, n);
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
