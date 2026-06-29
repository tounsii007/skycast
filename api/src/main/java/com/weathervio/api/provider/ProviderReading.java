package com.weathervio.api.provider;

/** One source's current-temperature contribution to the consensus. */
public record ProviderReading(String sourceId, double tempC, double weight) {}
