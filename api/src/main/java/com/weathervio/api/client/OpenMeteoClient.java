package com.weathervio.api.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.weathervio.api.config.WeathervioProperties;
import com.weathervio.api.exception.UpstreamException;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Thin, cached client over the Open-Meteo family of keyless endpoints. Returns the raw Jackson
 * tree; the JSON → domain mapping lives in {@code OpenMeteoForecastProvider} so the upstream wire
 * format is contained to the provider layer. Field lists are typed arrays (single source of truth)
 * rather than hand-maintained magic strings.
 */
@Slf4j
@Component
public class OpenMeteoClient {

    /** Requested {@code current} variables — kept in sync with the readers in OpenMeteoForecastProvider. */
    static final String[] CURRENT_VARS = {
            "temperature_2m", "relative_humidity_2m", "apparent_temperature", "is_day", "precipitation",
            "weather_code", "cloud_cover", "pressure_msl", "wind_speed_10m", "wind_direction_10m", "wind_gusts_10m"
    };
    static final String[] HOURLY_VARS = {
            "temperature_2m", "apparent_temperature", "weather_code", "precipitation_probability", "precipitation",
            "is_day", "wind_speed_10m", "wind_gusts_10m", "relative_humidity_2m", "pressure_msl", "cloud_cover",
            "uv_index", "visibility", "freezing_level_height"
    };
    static final String[] DAILY_VARS = {
            "weather_code", "temperature_2m_max", "temperature_2m_min", "sunrise", "sunset", "uv_index_max",
            "precipitation_probability_max", "precipitation_sum", "wind_speed_10m_max", "wind_gusts_10m_max",
            "sunshine_duration", "snowfall_sum"
    };
    static final String[] BRIEF_CURRENT_VARS = {
            "temperature_2m", "apparent_temperature", "weather_code", "is_day", "wind_speed_10m", "relative_humidity_2m"
    };
    static final String[] BRIEF_DAILY_VARS = {
            "uv_index_max", "precipitation_probability_max", "temperature_2m_max", "temperature_2m_min"
    };
    static final String[] AIR_VARS = {
            "us_aqi", "pm2_5", "pm10", "ozone", "nitrogen_dioxide", "sulphur_dioxide", "carbon_monoxide", "dust",
            "alder_pollen", "birch_pollen", "grass_pollen", "mugwort_pollen", "olive_pollen", "ragweed_pollen"
    };

    private static final String CURRENT = String.join(",", CURRENT_VARS);
    private static final String HOURLY = String.join(",", HOURLY_VARS);
    private static final String DAILY = String.join(",", DAILY_VARS);
    private static final String BRIEF_CURRENT = String.join(",", BRIEF_CURRENT_VARS);
    private static final String BRIEF_DAILY = String.join(",", BRIEF_DAILY_VARS);
    private static final String AIR = String.join(",", AIR_VARS);

    private final RestClient http;
    private final WeathervioProperties props;
    private final String apiKey;

    public OpenMeteoClient(RestClient.Builder builder, WeathervioProperties props) {
        this.props = props;
        this.apiKey = props.upstream().apiKey();
        this.http = builder.build();
    }

    /**
     * Geocodes a free-text place query. A <em>hit</em> (one or more results) is effectively immutable
     * — a city never moves — so it lives in the long-TTL {@code om-geocode} cache. A <em>miss</em>
     * (an empty {@code results} list, e.g. a typo) is cached briefly in the separate short-TTL
     * {@code om-geocode-empty} cache: that absorbs a client retry-storming the same bad query without
     * pinning the negative result for 24h, so a corrected spelling (or a place newly indexed upstream)
     * is picked up quickly. The two {@code unless} guards are mutually exclusive, so each call lands
     * in exactly one cache; a lookup checks both and returns the first that has the key.
     *
     * <p>{@code lang} selects the language the upstream returns place and region names in. It used
     * to be hardcoded to {@code en}, which is why the German UI showed "Free Hanseatic City of
     * Bremen" and "Georgia, Vereinigte Staaten" in production: the country is localized client-side
     * from its ISO code, the REGION is not — it can only come from upstream. It is part of the cache
     * key, so a German and an English lookup for the same place never alias.
     *
     * <p>{@code count} ist seit dem 31.08.2026 ein Parameter und Teil des Cache-Schluessels. Er
     * war auf 10 festverdrahtet, und das war zu wenig: der Geokodierer ordnet nach eigenem Mass,
     * und auf die Eingabe „Marb“ stand Marburg dort auf Rang 25 - die Zeile kam also gar nicht
     * erst an, und keine Sortierung im Frontend konnte sie zurueckholen. Das Frontend fragt
     * jetzt ein groesseres Fenster an und sortiert selbst (web/src/lib/geo-rank.ts).
     */
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    @Caching(cacheable = {
            @Cacheable(cacheNames = "om-geocode", key = "#query.toLowerCase() + '|' + #lang + '|' + #count",
                    unless = "#result == null || !#result.path('results').isArray() || #result.path('results').isEmpty()"),
            @Cacheable(cacheNames = "om-geocode-empty", key = "#query.toLowerCase() + '|' + #lang + '|' + #count",
                    unless = "#result == null || (#result.path('results').isArray() && !#result.path('results').isEmpty())")
    })
    public JsonNode geocode(String query, String lang, int count) {
        String url = OpenMeteoUrls.authenticate(
                OpenMeteoUrls.endpoint(props.upstream().geocoding(), apiKey)
                        + "?name={q}&count={count}&language={lang}&format=json", apiKey);
        JsonNode root = http.get()
                .uri(url, query, count, lang)
                .retrieve()
                .body(JsonNode.class);
        return guardErrorFlag(root, "geocode " + query);
    }

    /**
     * Forecast pinned to an explicit IANA zone when {@code tz} looks like one (contains a '/', e.g.
     * {@code "Europe/Berlin"}); otherwise Open-Meteo's {@code timezone=auto}. Passing the zone as a
     * URI-template variable lets the RestClient encode the '/' exactly once (pre-encoding here would
     * double-encode). The zone is part of the cache key so an auto-detected and a pinned response for
     * the same coordinate never alias — in practice a coordinate maps to a single zone, so this only
     * splits the rare "no tz supplied" (alerts) vs "tz supplied" (client) populations.
     *
     * <p>No {@code unless} on {@code @Cacheable}: guardSections throws on a null/incomplete body, so
     * no result can reach the cache (the CacheManager also has allowNullValues=false).
     */
    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    @Cacheable(cacheNames = "om-forecast", key = "#lat + ',' + #lon + ',' + (#tz == null ? '' : #tz)")
    public JsonNode forecast(double lat, double lon, String tz) {
        String zone = (tz != null && tz.contains("/")) ? tz : "auto";
        String url = OpenMeteoUrls.endpoint(props.upstream().forecast(), apiKey)
                + "?latitude={lat}&longitude={lon}"
                + "&current=" + CURRENT
                + "&hourly=" + HOURLY
                + "&daily=" + DAILY
                + "&timezone={tz}&forecast_days=15";
        url = OpenMeteoUrls.authenticate(url, apiKey);
        JsonNode root = http.get().uri(url, lat, lon, zone).retrieve().body(JsonNode.class);
        return guardSections(root, "forecast", lat, lon, "current", "hourly", "daily");
    }

    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    // See forecast(): guardSections precludes a null result, so the unless guard was dead code.
    @Cacheable(cacheNames = "om-brief", key = "#lat + ',' + #lon")
    public JsonNode brief(double lat, double lon) {
        String url = OpenMeteoUrls.endpoint(props.upstream().forecast(), apiKey)
                + "?latitude={lat}&longitude={lon}"
                + "&current=" + BRIEF_CURRENT
                + "&daily=" + BRIEF_DAILY
                + "&timezone=auto&forecast_days=1";
        url = OpenMeteoUrls.authenticate(url, apiKey);
        JsonNode root = http.get().uri(url, lat, lon).retrieve().body(JsonNode.class);
        return guardSections(root, "brief", lat, lon, "current", "daily");
    }

    @Retry(name = "upstream")
    @CircuitBreaker(name = "open-meteo")
    // See forecast(): guardSections precludes a null result, so the unless guard was dead code.
    @Cacheable(cacheNames = "om-air", key = "#lat + ',' + #lon")
    public JsonNode airQuality(double lat, double lon) {
        String url = OpenMeteoUrls.endpoint(props.upstream().airQuality(), apiKey)
                + "?latitude={lat}&longitude={lon}&current=" + AIR
                + "&hourly=us_aqi&forecast_days=2&timezone=auto";
        url = OpenMeteoUrls.authenticate(url, apiKey);
        JsonNode root = http.get().uri(url, lat, lon).retrieve().body(JsonNode.class);
        return guardSections(root, "air-quality", lat, lon, "current");
    }

    /**
     * Open-Meteo can return HTTP 200 with {@code {"error":true,"reason":...}} or an empty body.
     * Reject a null root or an error payload before callers dereference it (else they NPE → 500).
     */
    private static JsonNode guardErrorFlag(JsonNode root, String what) {
        if (root == null) {
            throw new UpstreamException("Open-Meteo returned no body for " + what);
        }
        if (root.path("error").asBoolean(false)) {
            throw new UpstreamException("Open-Meteo: " + root.path("reason").asText("upstream error"));
        }
        return root;
    }

    /** As {@link #guardErrorFlag} plus a check that every required top-level section is present and non-null. */
    private static JsonNode guardSections(JsonNode root, String what, double lat, double lon, String... required) {
        guardErrorFlag(root, what + " " + lat + "," + lon);
        for (String section : required) {
            if (!root.hasNonNull(section)) {
                throw new UpstreamException(
                        "Open-Meteo response missing '" + section + "' section for " + what + " " + lat + "," + lon);
            }
        }
        return root;
    }
}
