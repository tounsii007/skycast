package com.weathervio.api.service;

import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.provider.Consensus;
import com.weathervio.api.provider.ConsensusStrategy;
import com.weathervio.api.provider.ForecastProvider;
import com.weathervio.api.provider.ProviderForecast;
import com.weathervio.api.provider.ProviderReading;
import com.weathervio.api.provider.WeatherProvider;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CancellationException;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/**
 * Provider-agnostic forecast orchestrator. Pulls a normalized {@link ProviderForecast} from the
 * primary {@link ForecastProvider}, applies vendor-neutral enrichment (dew point, daylight hours),
 * and fuses a current-temperature {@link Consensus} across every {@link WeatherProvider} via a
 * pluggable {@link ConsensusStrategy}. Adding a third model is a new bean — no edits here.
 *
 * <p>The consensus readings are fetched concurrently with (and independently of) the primary
 * payload over virtual threads, so cold-cache latency is {@code max(provider RTTs)} rather than
 * their sum.
 */
@Service
public class ForecastService {

    private static final long COMPARISON_BUDGET_NANOS = Duration.ofSeconds(2).toNanos();

    private final ForecastProvider primary;
    private final List<WeatherProvider> weatherProviders;
    private final ConsensusStrategy consensus;

    public ForecastService(List<ForecastProvider> forecastProviders,
                           List<WeatherProvider> weatherProviders,
                           ConsensusStrategy consensus) {
        this.primary = forecastProviders.stream()
                .filter(ForecastProvider::primary)
                .findFirst()
                .orElseThrow(() -> new IllegalStateException("no primary ForecastProvider configured"));
        this.weatherProviders = weatherProviders;
        this.consensus = consensus;
    }

    public ForecastResponse forecast(double lat, double lon) {
        return forecast(lat, lon, null);
    }

    /**
     * Forecast whose hourly/daily labels and {@code timezone} are pinned to the caller's IANA zone
     * ({@code tz}, e.g. {@code "Europe/Berlin"}) so the clock and hourly strip stay DST-correct and
     * consistent even where the upstream's auto-detected zone would differ; a blank/null zone keeps
     * the upstream's auto detection.
     */
    public ForecastResponse forecast(double lat, double lon, String tz) {
        ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();
        long comparisonDeadline = System.nanoTime() + COMPARISON_BUDGET_NANOS;
        try {
            // Kick off every consensus reading concurrently, then fetch the primary payload on this
            // thread — the two upstream families run in parallel rather than back-to-back.
            List<Future<ProviderReading>> readingFutures = weatherProviders.stream()
                    .map(p -> pool.submit(reading(p, lat, lon)))
                    .toList();

            ProviderForecast pf = primary.fetch(lat, lon, tz);
            return map(pf, buildComparison(pf.current().temperature(), readingFutures, comparisonDeadline));
        } finally {
            pool.shutdownNow();
        }
    }

    private Callable<ProviderReading> reading(WeatherProvider p, double lat, double lon) {
        return () -> {
            Double t = p.currentTemperature(lat, lon);
            return t == null ? null : new ProviderReading(p.id(), t, p.weight());
        };
    }

    /**
     * Fuses the primary's temperature plus every successful consensus reading into a comparison
     * carrying both the strategy result and the contributing source ids. The wire shape
     * (openMeteoTemp/metNoTemp pair) is preserved for the web/Flutter clients; the consensus math
     * itself is delegated to the strategy.
     */
    private Comparison buildComparison(double primaryTemp, List<Future<ProviderReading>> readingFutures,
                                       long comparisonDeadline) {
        Map<String, Double> bySource = new java.util.LinkedHashMap<>();
        List<ProviderReading> readings = new ArrayList<>();
        readings.add(new ProviderReading(primary.id(), primaryTemp, 1.0));
        bySource.put(primary.id(), primaryTemp);

        for (Future<ProviderReading> f : readingFutures) {
            ProviderReading r = await(f, comparisonDeadline);
            if (r != null) {
                readings.add(r);
                bySource.put(r.sourceId(), r.tempC());
            }
        }

        Consensus c = consensus.combine(readings);
        Double secondary = bySource.get("MET Norway");
        var model = new ForecastResponse.ModelComparison(
                primaryTemp, secondary, c.consensusTemp(),
                "single-source".equals(c.agreement()) ? null : c.spreadC(), c.agreement());
        return new Comparison(model, c.sourceIds());
    }

    /** Internal carrier pairing the DTO comparison with the contributing source-id list. */
    private record Comparison(ForecastResponse.ModelComparison model, List<String> sources) {}

    private static ProviderReading await(Future<ProviderReading> f, long deadline) {
        try {
            return f.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return null;
        } catch (CancellationException | ExecutionException | TimeoutException e) {
            return null;
        }
    }

    /** Maps the normalized {@link ProviderForecast} into the public {@link ForecastResponse} DTO. */
    private ForecastResponse map(ProviderForecast pf, Comparison comparison) {
        ProviderForecast.Current pc = pf.current();
        var current = new ForecastResponse.Current(
                pc.time(), pc.temperature(), pc.apparentTemperature(), pc.weatherCode(), pc.isDay(),
                pc.windSpeed(), pc.windDirection(), pc.windGusts(), pc.humidity(), pc.pressure(),
                pc.precipitation(), pc.cloudCover(), pc.uvIndex(), pc.visibility(),
                dewPoint(pc.temperature(), pc.humidity()));

        List<ForecastResponse.Hour> hourly = pf.hourly().stream()
                .map(h -> new ForecastResponse.Hour(
                        h.time(), h.temperature(), h.apparentTemperature(), h.weatherCode(),
                        h.precipitationProbability(), h.precipitation(), h.isDay(), h.windSpeed(),
                        h.windGusts(), h.humidity(), h.pressure(), h.cloudCover(), h.uvIndex(),
                        h.visibility(), h.freezingLevel()))
                .toList();

        List<ForecastResponse.Day> daily = pf.daily().stream()
                .map(d -> new ForecastResponse.Day(
                        d.date(), d.weatherCode(), d.tempMax(), d.tempMin(), d.precipitationProbability(),
                        d.precipitationSum(), d.sunrise(), d.sunset(), d.uvIndexMax(), d.windSpeedMax(),
                        d.windGustsMax(), daylightHours(d.sunrise(), d.sunset()), d.sunshineHours(),
                        d.snowfallSum()))
                .toList();

        List<String> sources = new ArrayList<>(comparison.sources());
        return new ForecastResponse(
                pf.latitude(), pf.longitude(), pf.timezone(), current, hourly, daily,
                comparison.model(), sources);
    }

    /** Magnus-formula dew point (°C) from temperature and relative humidity. */
    static double dewPoint(double t, int rh) {
        if (rh <= 0) return t;
        double a = 17.625, b = 243.04;
        double alpha = Math.log(rh / 100.0) + (a * t) / (b + t);
        return Math.round((b * alpha) / (a - alpha) * 10) / 10.0;
    }

    static double daylightHours(String sunrise, String sunset) {
        try {
            var rise = LocalDateTime.parse(sunrise);
            var set = LocalDateTime.parse(sunset);
            return Math.round(Duration.between(rise, set).toMinutes() / 60.0 * 10) / 10.0;
        } catch (Exception e) {
            return 0;
        }
    }
}
