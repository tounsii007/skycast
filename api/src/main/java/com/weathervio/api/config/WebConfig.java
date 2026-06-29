package com.weathervio.api.config;

import com.weathervio.api.ApiPaths;
import com.weathervio.api.dto.ExploreCategory;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.convert.converter.Converter;
import org.springframework.format.FormatterRegistry;
import org.springframework.lang.NonNull;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

/** Opens the API up to the Weathervio web &amp; mobile front-ends and registers query-param binders. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final WeathervioProperties props;

    public WebConfig(WeathervioProperties props) {
        this.props = props;
    }

    @Override
    public void addCorsMappings(@NonNull CorsRegistry registry) {
        // Single source of truth: the typed properties record, not a second @Value binding.
        // Trim entries so " https://a, https://b" doesn't yield a bogus leading-space origin.
        // The default (application.yml) is the real Weathervio front-end origins, not "*", so the browser
        // grant is scoped to known callers; allowedOriginPatterns still permits a wildcard subdomain
        // pattern (e.g. https://*.weathervio.com) if an operator configures one. Credentials are left
        // disabled — a read-only public weather API needs no cookie/Authorization echo.
        String[] origins = Arrays.stream(props.corsOrigins().split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .toArray(String[]::new);
        registry.addMapping(ApiPaths.API_V1 + "/**")
                .allowedOriginPatterns(origins)
                .allowedMethods("GET", "OPTIONS")
                .allowCredentials(false)
                .maxAge(3600);
    }

    /**
     * Binds the {@code /explore?category=} query string to {@link ExploreCategory} case-insensitively.
     * An unknown value fails binding → {@code MethodArgumentTypeMismatchException} → clean 400 (via
     * {@code GlobalExceptionHandler}) instead of silently defaulting to cities.
     */
    @Override
    public void addFormatters(@NonNull FormatterRegistry registry) {
        registry.addConverter(new Converter<String, ExploreCategory>() {
            @Override
            public ExploreCategory convert(@NonNull String source) {
                return ExploreCategory.from(source);
            }
        });
    }
}
