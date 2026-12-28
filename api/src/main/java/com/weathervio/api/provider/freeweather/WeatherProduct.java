package com.weathervio.api.provider.freeweather;

import java.time.Duration;
import java.util.List;

import static com.weathervio.api.provider.freeweather.WeatherProduct.Window.*;

/** Rate groups identify the billing owner across endpoints, keys and replicas. */
public enum WeatherProduct {
    MET("met", "MET Norway", "https://api.met.no/", "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/", null, 9,
            limits(S, 2, D, 100000)),
    OPENWEATHER("openweather", "OpenWeather", "https://openweathermap.org/", "ODbL", "https://opendatacommons.org/licenses/odbl/1-0/", null, 5,
            limits(M, 50, D, 28000, MONTH, 900000)),
    WEATHERAPI("weatherapi", "WeatherAPI.com", "https://www.weatherapi.com/", "WeatherAPI.com", "https://www.weatherapi.com/terms", null, 3,
            limits(S, 1, M, 30, H, 200, D, 2900, MONTH, 90000)),
    VISUAL_CROSSING("visual-crossing", "Visual Crossing", "https://www.visualcrossing.com/", "Visual Crossing", "https://www.visualcrossing.com/weather-data-editions", null, 15,
            limits(S, 1, R24, 850, MONTH, 26000)),
    BRIGHT_SKY("bright-sky", "Bright Sky / DWD", "https://brightsky.dev/", "DWD Open Data", "https://www.dwd.de/DE/service/copyright/copyright_node.html", "DE", 3,
            limits(S, 1, D, 2000, MONTH, 50000)),
    GOOGLE("google", "Google Weather", "https://developers.google.com/maps/documentation/weather", null, null, null, 10, limits(MONTH, 8000)),
    OPENWEATHER_ONE_CALL("openweather-one-call", "OpenWeather One Call", "https://openweathermap.org/api/one-call-3", null, null, null, 8, limits(D, 800)),
    OPEN_METEO("open-meteo", "Open-Meteo Free", "https://open-meteo.com/en/pricing", null, null, null, 7, limits(M, 450, H, 4000, D, 8000, MONTH, 240000)),
    WEATHER_UNLOCKED("weather-unlocked", "Weather Unlocked", "https://developer.weatherunlocked.com/documentation/localweather", null, null, null, 0, limits(M, 60, D, 20000)),
    TOMORROW("tomorrow", "Tomorrow.io", "https://docs.tomorrow.io/", null, null, null, 0, limits(S, 2, H, 20, D, 400)),
    METEOSOURCE("meteosource", "Meteosource", "https://www.meteosource.com/documentation", null, null, null, 0, limits(D, 320)),
    PIRATE("pirate", "Pirate Weather", "https://docs.pirateweather.net/", null, null, null, 0, limits(D, 250, MONTH, 8000)),
    WEATHERBIT("weatherbit", "Weatherbit", "https://www.weatherbit.io/pricing", null, null, null, 0, limits(S2, 1, D, 40)),
    WEATHERSTACK("weatherstack", "Weatherstack", "https://weatherstack.com/documentation", null, null, null, 0, limits(D, 2, MONTH, 80)),
    MET_OFFICE("met-office", "Met Office DataHub", "https://datahub.metoffice.gov.uk/", null, null, null, 0, limits(D, 280)),
    APPLE("apple", "Apple WeatherKit", "https://developer.apple.com/weatherkit/", null, null, null, 0, limits(D, 12000, MONTH, 400000)),
    DWD("dwd", "DWD MOSMIX", "https://opendata.dwd.de/weather/local_forecasts/mos/MOSMIX_L/", null, null, "DE", 0, limits(D, 12)),
    NOAA("noaa", "NOAA GFS", "https://www.nco.ncep.noaa.gov/pmb/products/gfs/", null, null, null, 0, limits(D, 12)),
    ECMWF("ecmwf", "ECMWF", "https://www.ecmwf.int/en/forecasts/datasets/open-data", null, null, null, 0, limits(D, 12)),
    NWS("nws", "NOAA / National Weather Service", "https://www.weather.gov/", "NWS data policy",
            "https://www.weather.gov/disclaimer", "US", 7, limits(S, 1, D, 2000)),
    MSC("msc", "MSC GeoMet", "https://eccc-msc.github.io/open-data/msc-geomet/readme_en/", null, null, "CA", 0, limits(S, 1, D, 500)),
    GEOSPHERE("geosphere", "GeoSphere Austria", "https://data.hub.geosphere.at/en/dataset/nwp-v2-1h-1km",
            "CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/", "AT", 3, limits(S, 1, H, 200, D, 500)),
    AEMET("aemet", "AEMET", "https://opendata.aemet.es/", null, null, "ES", 0, limits(S, 1, D, 500)),
    FMI("fmi", "FMI", "https://en.ilmatieteenlaitos.fi/open-data", null, null, "FI", 0, limits(S, 1, D, 500)),
    HKO("hko", "Hong Kong Observatory", "https://www.hko.gov.hk/en/abouthko/opendata_intro.htm",
            "HKO Open Data", "https://www.hko.gov.hk/en/appweb/noticeboard.htm", "HK", 9, limits(M30, 1, D, 24));

    public enum Window {
        S(Duration.ofSeconds(1)), S2(Duration.ofSeconds(2)), M(Duration.ofMinutes(1)),
        M30(Duration.ofMinutes(30)), H(Duration.ofHours(1)), R24(Duration.ofHours(24)),
        D(null), MONTH(null);
        final Duration rolling;
        Window(Duration rolling) { this.rolling = rolling; }
    }

    public record Limit(Window window, int max) {}
    final String id;
    final String name;
    final String url;
    final String license;
    final String licenseUrl;
    final String country;
    final int days;
    final List<Limit> budgets;

    WeatherProduct(String id, String name, String url, String license, String licenseUrl, String country, int days, List<Limit> budgets) {
        this.id = id;
        this.name = name;
        this.url = url;
        this.license = license;
        this.licenseUrl = licenseUrl;
        this.country = country;
        this.days = days;
        this.budgets = budgets;
    }

    boolean core() { return ordinal() <= BRIGHT_SKY.ordinal(); }

    List<Limit> limits(WeatherAccessProperties properties) {
        if (this != WEATHERAPI) return budgets;
        var w = properties.weatherapi();
        return limits(S, w.perSecond(), M, w.perMinute(), H, w.perHour(), D, w.perDay(), MONTH, w.perMonth());
    }

    private static List<Limit> limits(Object... entries) {
        var result = new java.util.ArrayList<Limit>();
        for (int i = 0; i < entries.length; i += 2) result.add(new Limit((Window) entries[i], (int) entries[i + 1]));
        return List.copyOf(result);
    }
}
