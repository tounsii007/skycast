package com.weathervio.api.provider.freeweather;

import tools.jackson.databind.JsonNode;

import java.time.Instant;

/** Capabilities, fixed transport and normalized output share the same product identity. */
public interface WeatherAdapter {
    WeatherProduct product();
    WeatherHttp.Query request(WeatherData.Location location, Instant now, boolean currentOnly);
    Mapped map(JsonNode body, WeatherData.Location location, Instant now, boolean currentOnly);
    WeatherLedger.Outcome failure(WeatherHttp.Reply reply);

    record Mapped(WeatherData.Sample current, WeatherData.Forecast forecast, int units) {}
}
