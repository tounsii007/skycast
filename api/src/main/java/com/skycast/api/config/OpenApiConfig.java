package com.skycast.api.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Branding + metadata for the live Swagger UI. */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI skycastOpenApi() {
        return new OpenAPI().info(new Info()
                .title("SKYCAST API")
                .version("1.0.0")
                .description("""
                        Weather-intelligence aggregation backend for the SKYCAST web & mobile apps.

                        Fuses multiple keyless providers into one rich surface:
                        • **Open-Meteo** — 15-day forecast, air quality + pollen, marine, flood, solar/wind
                        • **MET Norway** — a second forecast model for cross-model consensus
                        • **RainViewer** — live precipitation radar & satellite frames

                        Every endpoint is cached (Caffeine, 5-min TTL) and CORS-enabled.""")
                .contact(new Contact().name("SKYCAST").url("https://skycast.app"))
                .license(new License().name("MIT")));
    }
}
