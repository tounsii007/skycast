package com.weathervio.api.config;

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
    public OpenAPI weathervioOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Weathervio API")
                .version("1.0.0")
                .description("""
                        Weather-intelligence aggregation backend for the Weathervio web & mobile apps.

                        Fuses multiple keyless providers into one rich surface:
                        • **Open-Meteo** — 15-day forecast, air quality + pollen
                        • **MET Norway** — a second forecast model for cross-model consensus
                        • **RainViewer** — live precipitation radar & satellite frames

                        Upstream responses are cached per data type (Caffeine, geocoding hours vs
                        radar minutes) and every endpoint is CORS-enabled. Errors return a consistent
                        JSON body; pass `X-Correlation-Id` to thread a request through the logs.""")
                .contact(new Contact().name("Weathervio").url("https://weathervio.com"))
                .license(new License().name("MIT")));
    }
}
