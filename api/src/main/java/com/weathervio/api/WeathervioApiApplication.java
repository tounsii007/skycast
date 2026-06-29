package com.weathervio.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cache.annotation.EnableCaching;

/**
 * Weathervio API — a single weather-intelligence backend shared by the SKYCAST
 * web and mobile apps. It fuses several keyless upstream providers
 * (Open-Meteo, MET Norway, RainViewer) into one rich, cached, CORS-friendly
 * REST surface, documented live at {@code /swagger-ui.html}.
 */
@SpringBootApplication
@EnableCaching
@ConfigurationPropertiesScan
public class WeathervioApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(WeathervioApiApplication.class, args);
    }
}
