package com.weathervio.api.provider.freeweather;

import jakarta.annotation.PreDestroy;
import org.apache.hc.client5.http.classic.methods.HttpGet;
import org.apache.hc.client5.http.config.ConnectionConfig;
import org.apache.hc.client5.http.config.RequestConfig;
import org.apache.hc.client5.http.impl.classic.CloseableHttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClients;
import org.apache.hc.client5.http.impl.io.PoolingHttpClientConnectionManagerBuilder;
import org.apache.hc.core5.util.Timeout;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

@Component
public class WeatherHttp {
    static final String PATH_SECRET = ":path";
    private static final int MAX_BYTES = 768 * 1024;
    private final ObjectMapper json;
    private final CloseableHttpClient client;
    private final java.util.concurrent.ScheduledThreadPoolExecutor deadlines = new java.util.concurrent.ScheduledThreadPoolExecutor(
            1, Thread.ofPlatform().daemon().name("weather-http-deadlines").factory());

    public WeatherHttp(ObjectMapper json) {
        this.json = json;
        deadlines.setRemoveOnCancelPolicy(true);
        var pool = PoolingHttpClientConnectionManagerBuilder.create()
                .setMaxConnTotal(12).setMaxConnPerRoute(4)
                .setDefaultConnectionConfig(ConnectionConfig.custom()
                        .setConnectTimeout(Timeout.ofMilliseconds(750)).setSocketTimeout(Timeout.ofSeconds(2)).build())
                .build();
        client = HttpClients.custom().setConnectionManager(pool).disableAutomaticRetries()
                .disableRedirectHandling().disableCookieManagement()
                .setDefaultRequestConfig(RequestConfig.custom()
                        .setConnectionRequestTimeout(Timeout.ofMilliseconds(250))
                        .setResponseTimeout(Timeout.ofSeconds(2)).build()).build();
    }

    record Query(String host, String path, Map<String, String> parameters, String keyField) {
        @Override public String toString() { return "Weather request [" + host + "]"; }
    }
    record Reply(int status, JsonNode body, String expires, String modified, String retryAfter) {}

    Reply get(Query query, String secret, String agent, String lastModified) throws IOException {
        // The adapter catalog constructs paths; this check prevents a different origin, userinfo,
        // query injection via a path, and unexpected product routes at the transport boundary.
        if (!allowed(query.host(), query.path()) || query.parameters().keySet().stream().anyMatch(k -> !k.matches("[A-Za-z_]+"))) {
            throw new IOException("weather_target_disallowed");
        }
        String path = query.path();
        if (PATH_SECRET.equals(query.keyField())) {
            if (secret == null || !secret.matches("[A-Za-z0-9_-]{1,128}")) throw new IOException("invalid_provider_secret");
            path = path.replace("{secret}", secret);
        }
        StringBuilder url = new StringBuilder("https://").append(query.host()).append(path);
        for (var field : query.parameters().entrySet()) add(url, field.getKey(), field.getValue());
        if (query.keyField() != null && !PATH_SECRET.equals(query.keyField())) {
            if (secret == null || secret.isBlank()) throw new IOException("missing_provider_secret");
            add(url, query.keyField(), secret);
        }
        try {
            var request = new HttpGet(URI.create(url.toString()));
            request.setHeader("Accept", NwsWeatherAdapter.HOST.equals(query.host()) ? "application/geo+json" : "application/json");
            request.setHeader("User-Agent", agent == null || agent.isBlank() ? "Weathervio" : agent);
            if (lastModified != null) request.setHeader("If-Modified-Since", lastModified);
            var deadline = deadlines.schedule(request::cancel, 2300, java.util.concurrent.TimeUnit.MILLISECONDS);
            try {
                return client.execute(request, response -> {
                var entity = response.getEntity();
                JsonNode body = null;
                int status = response.getCode();
                if (entity != null && (status == 200 || (status >= 400 && status < 500 && status != 429
                        && query.host().equals("api.weatherapi.com")))) {
                    try (var stream = entity.getContent()) {
                        byte[] bytes = stream.readNBytes(MAX_BYTES + 1);
                        if (bytes.length > MAX_BYTES) throw new IOException("weather_response_too_large");
                        if (bytes.length > 0) {
                            try { body = json.readTree(bytes); }
                            catch (RuntimeException invalid) {
                                if (response.getCode() < 400) throw new IOException("weather_invalid_json");
                            }
                        }
                    } catch (IOException bodyFailure) {
                        if (status == 200) throw bodyFailure;
                    }
                }
                return new Reply(status, body, header(response, "Expires"),
                        header(response, "Last-Modified"), header(response, "Retry-After"));
                });
            } finally {
                deadline.cancel(false);
            }
        } catch (IOException | RuntimeException failure) {
            // HTTP and JSON exceptions may contain a request target, a credential, or a provider body.
            throw new IOException("weather_transport_failed");
        }
    }

    static boolean allowed(String host, String path) {
        return switch (host) {
            case "api.weatherapi.com" -> path.equals("/v1/forecast.json") || path.equals("/v1/current.json");
            case "api.met.no" -> path.equals("/weatherapi/locationforecast/2.0/compact");
            case "api.openweathermap.org" -> path.equals("/data/2.5/forecast") || path.equals("/data/2.5/weather");
            case "weather.visualcrossing.com" -> path.matches("/VisualCrossingWebServices/rest/services/timeline/-?[0-9.]+,-?[0-9.]+");
            case "api.brightsky.dev" -> path.equals("/weather") || path.equals("/current_weather");
            case "data.weather.gov.hk" -> path.equals("/weatherAPI/opendata/weather.php");
            case GeoSphereWeatherAdapter.HOST -> path.equals(GeoSphereWeatherAdapter.PATH);
            case NwsWeatherAdapter.HOST -> path.matches("/points/-?[0-9]{1,3}(?:\\.[0-9]{1,4})?,-?[0-9]{1,3}(?:\\.[0-9]{1,4})?")
                    || path.matches("/gridpoints/[A-Z]{3}/[0-9]{1,3},[0-9]{1,3}/forecast/hourly");
            case "api.open-meteo.com" -> path.equals("/v1/forecast");
            case "api.tomorrow.io" -> path.equals("/v4/weather/forecast");
            case "api.weatherbit.io" -> path.equals("/v2.0/forecast/daily");
            case "api.pirateweather.net" -> path.matches("/forecast/\\{secret}/-?[0-9.]+,-?[0-9.]+");
            default -> false;
        };
    }

    private static void add(StringBuilder url, String key, String value) {
        url.append(url.indexOf("?") < 0 ? '?' : '&').append(key).append('=')
                .append(URLEncoder.encode(value, StandardCharsets.UTF_8));
    }

    private static String header(org.apache.hc.core5.http.HttpResponse response, String name) {
        var value = response.getFirstHeader(name);
        return value == null ? null : value.getValue();
    }

    static Instant httpDate(String value) {
        if (value == null) return null;
        try { return ZonedDateTime.parse(value, DateTimeFormatter.RFC_1123_DATE_TIME).toInstant(); }
        catch (RuntimeException invalid) { return null; }
    }

    static Instant retryAfter(String value, Instant now, long fallbackSeconds) {
        if (value != null && value.matches("[0-9]+")) {
            try { return now.plusSeconds(Long.parseLong(value)); }
            catch (RuntimeException overflow) { return Instant.parse("9999-12-30T00:00:00Z"); }
        }
        Instant date = httpDate(value);
        return date != null && date.isAfter(now) ? date : now.plusSeconds(fallbackSeconds);
    }

    @PreDestroy
    void close() throws IOException {
        deadlines.shutdownNow();
        client.close();
    }
}
