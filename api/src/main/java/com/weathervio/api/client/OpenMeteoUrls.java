package com.weathervio.api.client;

import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/** Builds Open-Meteo free-tier or commercial-customer request URLs without logging the API key. */
public final class OpenMeteoUrls {

    private OpenMeteoUrls() {}

    /** Commercial plans use the same path on the corresponding {@code customer-*} host. */
    public static String endpoint(String base, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) return base;
        URI uri = URI.create(base);
        String host = uri.getHost();
        if (host == null || !host.endsWith(".open-meteo.com") || host.startsWith("customer-")) {
            return base;
        }
        try {
            return new URI(uri.getScheme(), uri.getUserInfo(), "customer-" + host, uri.getPort(),
                    uri.getPath(), uri.getQuery(), uri.getFragment()).toString();
        } catch (URISyntaxException e) {
            throw new IllegalArgumentException("invalid Open-Meteo endpoint", e);
        }
    }

    /** Adds the server-side commercial key to a complete URL or URI template. */
    public static String authenticate(String url, String apiKey) {
        if (apiKey == null || apiKey.isBlank()) return url;
        String separator = url.contains("?") ? "&" : "?";
        return url + separator + "apikey="
                + URLEncoder.encode(apiKey.trim(), StandardCharsets.UTF_8);
    }
}
