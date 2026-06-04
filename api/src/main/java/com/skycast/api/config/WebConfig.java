package com.skycast.api.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Opens the API up to the SKYCAST web &amp; mobile front-ends. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${skycast.cors-origins}")
    private String corsOrigins;

    @Override
    public void addCorsMappings(@NonNull CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOriginPatterns(corsOrigins.split(","))
                .allowedMethods("GET", "OPTIONS")
                .maxAge(3600);
    }
}
