package com.weathervio.api.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * Rich, aggregated forecast. The body is Open-Meteo's high-resolution model,
 * enriched with a {@link ModelComparison} against MET Norway so clients can show
 * cross-model agreement, plus the list of providers that contributed.
 */
@Schema(description = "Aggregated 15-day forecast fused from multiple weather models.")
public record ForecastResponse(
        double latitude,
        double longitude,
        String timezone,
        Current current,
        List<Hour> hourly,
        List<Day> daily,
        ModelComparison modelComparison,
        List<String> sources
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
            double visibility,
            double dewPoint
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
            double daylightHours,
            double sunshineHours,
            double snowfallSum
    ) {}

    /** Cross-model agreement between Open-Meteo and MET Norway for "now". */
    @Schema(description = "Live agreement between the Open-Meteo and MET Norway models.")
    public record ModelComparison(
            Double openMeteoTemp,
            Double metNoTemp,
            Double consensusTemp,
            Double deltaC,
            String agreement // "tight" | "moderate" | "diverging" | "single-source"
    ) {}
}
