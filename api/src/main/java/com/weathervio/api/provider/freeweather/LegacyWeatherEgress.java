package com.weathervio.api.provider.freeweather;

import java.util.Locale;
import java.util.Set;

/** Legacy callers may use local stores, but weather data traffic goes through WeatherHttp. */
public final class LegacyWeatherEgress {
    private LegacyWeatherEgress() {}
    private static final Set<String> DOMAINS = Set.of(
            "open-meteo.com", "met.no", "openweathermap.org", "weatherapi.com", "visualcrossing.com", "brightsky.dev",
            "weatherunlocked.com", "tomorrow.io", "meteosource.com", "pirateweather.net", "weatherbit.io", "weatherstack.com",
            "weather.metoffice.gov.uk", "datahub.metoffice.gov.uk", "weatherkit.apple.com", "weather.googleapis.com",
            "weather.gov", "weather.gc.ca", "geosphere.at", "aemet.es", "fmi.fi", "hko.gov.hk", "weather.gov.hk",
            "noaa.gov", "opendata.dwd.de", "maps.dwd.de", "bom.gov.au", "meteoalarm.org", "wmo.int", "ecmwf.int",
            "alerts.metservice.com");

    public static boolean blocked(String host) {
        if (host == null) return true;
        String normalized = host.toLowerCase(Locale.ROOT).replaceFirst("\\.$", "");
        return DOMAINS.stream().anyMatch(domain -> normalized.equals(domain) || normalized.endsWith("." + domain));
    }
}
