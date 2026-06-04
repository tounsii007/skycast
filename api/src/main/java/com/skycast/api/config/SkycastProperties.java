package com.skycast.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Strongly-typed binding of the {@code skycast.*} configuration tree. */
@ConfigurationProperties(prefix = "skycast")
public record SkycastProperties(
        String userAgent,
        String corsOrigins,
        Upstream upstream
) {
    public record Upstream(
            String forecast,
            String geocoding,
            String airQuality,
            String marine,
            String flood,
            String metNo,
            String rainviewer
    ) {}
}
