package com.weathervio.api.provider;

import java.util.List;

/**
 * Provider-neutral forecast: the normalized shape every {@link ForecastProvider} maps its own
 * upstream JSON into, so the service tier never sees a vendor's wire format. Decoupling this from
 * Open-Meteo's flat-array layout (or MET Norway's {@code /properties/timeseries}) is the seam that
 * lets a new source be added as one adapter with zero edits to {@code ForecastService}.
 *
 * <p>Carries only the raw observations; vendor-neutral derivations (dew point, daylight hours) and
 * cross-model consensus are applied by the orchestrating service, not the provider.
 */
public record ProviderForecast(
        double latitude,
        double longitude,
        String timezone,
        Current current,
        List<Hour> hourly,
        List<Day> daily
) {
    public record Current(
            String time,
            double temperature,
            double apparentTemperature,
            int weatherCode,
            boolean isDay,
            double windSpeed,
            double windDirection,
            double windGusts,
            int humidity,
            double pressure,
            double precipitation,
            int cloudCover,
            double uvIndex,
            double visibility
    ) {}

    public record Hour(
            String time,
            double temperature,
            double apparentTemperature,
            int weatherCode,
            Integer precipitationProbability,
            double precipitation,
            boolean isDay,
            double windSpeed,
            double windGusts,
            int humidity,
            double pressure,
            int cloudCover,
            double uvIndex,
            double visibility,
            double freezingLevel
    ) {}

    public record Day(
            String date,
            int weatherCode,
            double tempMax,
            double tempMin,
            Integer precipitationProbability,
            double precipitationSum,
            String sunrise,
            String sunset,
            double uvIndexMax,
            double windSpeedMax,
            double windGustsMax,
            double sunshineHours,
            double snowfallSum
    ) {}
}
