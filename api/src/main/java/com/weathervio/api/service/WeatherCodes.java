package com.weathervio.api.service;

import java.util.Set;

/** WMO weather-code classification shared by scoring & alert logic. */
final class WeatherCodes {
    private WeatherCodes() {}

    enum Kind { CLEAR, PARTLY, CLOUDY, FOG, DRIZZLE, RAIN, SNOW, THUNDER }

    private static final Set<Integer> RAIN = Set.of(61, 63, 65, 66, 67, 80, 81, 82);
    private static final Set<Integer> DRIZZLE = Set.of(51, 53, 55, 56, 57);
    private static final Set<Integer> SNOW = Set.of(71, 73, 75, 77, 85, 86);
    private static final Set<Integer> THUNDER = Set.of(95, 96, 99);
    private static final Set<Integer> FOG = Set.of(45, 48);

    static Kind kind(int code) {
        if (code == 0 || code == 1) return Kind.CLEAR;
        if (code == 2) return Kind.PARTLY;
        if (code == 3) return Kind.CLOUDY;
        if (FOG.contains(code)) return Kind.FOG;
        if (DRIZZLE.contains(code)) return Kind.DRIZZLE;
        if (RAIN.contains(code)) return Kind.RAIN;
        if (SNOW.contains(code)) return Kind.SNOW;
        if (THUNDER.contains(code)) return Kind.THUNDER;
        return Kind.CLOUDY;
    }

    static String shortLabel(int code) {
        return switch (kind(code)) {
            case CLEAR -> "Clear";
            case PARTLY -> "Partly cloudy";
            case CLOUDY -> "Cloudy";
            case FOG -> "Fog";
            case DRIZZLE -> "Drizzle";
            case RAIN -> "Rain";
            case SNOW -> "Snow";
            case THUNDER -> "Thunderstorm";
        };
    }
}
