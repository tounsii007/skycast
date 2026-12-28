package com.weathervio.api.provider.freeweather;

import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.context.properties.bind.PropertySourcesPlaceholdersResolver;
import org.springframework.boot.context.properties.source.ConfigurationPropertySources;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.MutablePropertySources;
import org.springframework.core.io.ClassPathResource;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class WeatherAccessBindingTest {
    private WeatherAccessProperties bind(Map<String, Object> variables) throws Exception {
        var source = new MutablePropertySources();
        source.addFirst(new MapPropertySource("explicit-fixture-environment", variables));
        new YamlPropertySourceLoader().load("application", new ClassPathResource("application.yml")).forEach(source::addLast);
        return new Binder(ConfigurationPropertySources.from(source), new PropertySourcesPlaceholdersResolver(source))
                .bind("skycast.controlled-weather", WeatherAccessProperties.class).get();
    }

    @Test void defaultsBindAndKeyAloneDoesNotActivateAnAdapter() throws Exception {
        var p = bind(Map.of("WEATHERAPI_API_KEY", "synthetic-binding-only"));
        assertThat(p.enabled()).isFalse();
        assertThat(p.cacheOnly()).isFalse();
        assertThat(bind(Map.of("WEATHER_PROVIDERS_CACHE_ONLY", "true")).cacheOnly()).isTrue();
        assertThat(p.weatherapi()).isEqualTo(ControlledWeatherTest.free());
        assertThat(p.approval(WeatherProduct.WEATHERAPI).enabled()).isFalse();
        assertThat(p.approval(WeatherProduct.WEATHERAPI).secret()).isEqualTo("synthetic-binding-only");
        assertThat(p.approval(WeatherProduct.HKO).externalUnits()).isEqualTo(-1);
        assertThat(p.approval(WeatherProduct.NWS).enabled()).isFalse();
        assertThat(p.approval(WeatherProduct.NWS).userAgent()).isBlank();
        assertThat(p.approval(WeatherProduct.GEOSPHERE).enabled()).isFalse();
        assertThat(p.approval(WeatherProduct.GEOSPHERE).externalUnits()).isEqualTo(-1);
    }

    @Test void higherLimitsWrongHostAndPaidFlagsInvalidateTheFreeProfile() throws Exception {
        for (var entry : Map.of("WEATHERAPI_MAX_REQUESTS_PER_MONTH", "90001",
                "WEATHERAPI_MAX_REQUESTS_PER_SECOND", "2", "WEATHERAPI_FORECAST_DAYS", "4",
                "WEATHERAPI_BASE_URL", "https://example.test/v1",
                "WEATHERAPI_MONTHLY_RESET_TIMEZONE", "Europe/Berlin",
                "WEATHERAPI_ALLOW_OVERAGE", "true", "WEATHERAPI_ALLOW_PAID_FEATURES", "true").entrySet()) {
            var p = bind(Map.of(entry.getKey(), entry.getValue()));
            assertThat(p.weatherapi().valid()).as(entry.getKey()).isFalse();
        }
    }
}
