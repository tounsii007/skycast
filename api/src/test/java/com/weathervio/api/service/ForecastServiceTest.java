package com.weathervio.api.service;

import com.weathervio.api.dto.ForecastResponse;
import com.weathervio.api.provider.ForecastProvider;
import com.weathervio.api.provider.ProviderForecast;
import com.weathervio.api.provider.WeatherProvider;
import com.weathervio.api.provider.WeightedMeanConsensus;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

/** Orchestration + enrichment coverage with mocked providers — fully hermetic. */
class ForecastServiceTest {

    private static ProviderForecast sampleForecast(double omTemp) {
        var current = new ProviderForecast.Current(
                "2026-06-13T10:00", omTemp, omTemp - 1, 2, true, 12, 270, 22, 50, 1014, 0, 40, 3.0, 24000);
        var hour = new ProviderForecast.Hour(
                "2026-06-13T10:00", omTemp, omTemp - 1, 2, 5, 0.3, true, 12, 22, 65, 1014.2, 40, 3.0, 24000, 2800);
        var day = new ProviderForecast.Day(
                "2026-06-13", 2, 21, 12, 10, 0.0, "2026-06-13T06:00", "2026-06-13T18:00", 6.0, 18.0,
                31.0, 9.4, 0.0);
        return new ProviderForecast(37.77, -122.42, "UTC", current, List.of(hour), List.of(day));
    }

    private ForecastProvider primary(double temp) {
        ForecastProvider p = Mockito.mock(ForecastProvider.class);
        Mockito.when(p.id()).thenReturn("Open-Meteo");
        Mockito.when(p.primary()).thenReturn(true);
        // ForecastService calls the 3-arg fetch (tz-aware); stub that overload.
        Mockito.when(p.fetch(Mockito.anyDouble(), Mockito.anyDouble(), Mockito.any()))
                .thenReturn(sampleForecast(temp));
        return p;
    }

    private WeatherProvider metNo(Double temp) {
        WeatherProvider w = Mockito.mock(WeatherProvider.class);
        Mockito.when(w.id()).thenReturn("MET Norway");
        Mockito.when(w.weight()).thenReturn(1.0);
        Mockito.when(w.currentTemperature(Mockito.anyDouble(), Mockito.anyDouble())).thenReturn(temp);
        return w;
    }

    @Test
    void fusesTwoSourcesIntoConsensusPreservingWireShape() {
        ForecastProvider om = primary(20.0);
        WeatherProvider met = metNo(20.6);
        var svc = new ForecastService(List.of(om), List.of(met), new WeightedMeanConsensus());

        ForecastResponse r = svc.forecast(37.77, -122.42);

        assertThat(r.sources()).containsExactly("Open-Meteo", "MET Norway");
        ForecastResponse.ModelComparison mc = r.modelComparison();
        assertThat(mc.openMeteoTemp()).isEqualTo(20.0);
        assertThat(mc.metNoTemp()).isEqualTo(20.6);
        assertThat(mc.consensusTemp()).isEqualTo(20.3);
        assertThat(mc.deltaC()).isEqualTo(0.6);
        assertThat(mc.agreement()).isEqualTo("tight");
        // Enrichment is applied by the service, not the provider.
        assertThat(r.current().dewPoint()).isNotNull();
        assertThat(r.daily().get(0).daylightHours()).isEqualTo(12.0);
        // The full hourly/daily field union reaches the wire DTO untouched (both
        // frontends consume these as their PRIMARY source).
        assertThat(r.hourly().get(0).windGusts()).isEqualTo(22.0);
        assertThat(r.hourly().get(0).humidity()).isEqualTo(65);
        assertThat(r.hourly().get(0).precipitation()).isEqualTo(0.3);
        assertThat(r.hourly().get(0).freezingLevel()).isEqualTo(2800.0);
        assertThat(r.daily().get(0).windGustsMax()).isEqualTo(31.0);
        assertThat(r.daily().get(0).sunshineHours()).isEqualTo(9.4);
        assertThat(r.daily().get(0).snowfallSum()).isZero();
    }

    @Test
    void degradesToSingleSourceWhenSecondProviderHasNoReading() {
        ForecastProvider om = primary(20.0);
        WeatherProvider met = metNo(null); // MET unavailable
        var svc = new ForecastService(List.of(om), List.of(met), new WeightedMeanConsensus());

        ForecastResponse r = svc.forecast(37.77, -122.42);

        assertThat(r.sources()).containsExactly("Open-Meteo");
        assertThat(r.modelComparison().metNoTemp()).isNull();
        assertThat(r.modelComparison().deltaC()).isNull();
        assertThat(r.modelComparison().agreement()).isEqualTo("single-source");
        assertThat(r.modelComparison().consensusTemp()).isEqualTo(20.0);
    }

    @Test
    void returnsThePrimaryForecastWhenTheComparisonProviderStalls() throws InterruptedException {
        var release = new CountDownLatch(1);
        var interrupted = new CountDownLatch(1);
        WeatherProvider met = metNo(null);
        Mockito.when(met.currentTemperature(Mockito.anyDouble(), Mockito.anyDouble())).thenAnswer(call -> {
            try {
                release.await();
            } catch (InterruptedException e) {
                interrupted.countDown();
                Thread.currentThread().interrupt();
            }
            return 10.0;
        });
        var service = new ForecastService(List.of(primary(20.0)), List.of(met), new WeightedMeanConsensus());

        try {
            var forecast = assertTimeoutPreemptively(Duration.ofSeconds(5), () -> service.forecast(37.77, -122.42));
            assertThat(forecast.current().temperature()).isEqualTo(20.0);
            assertThat(forecast.modelComparison().metNoTemp()).isNull();
            assertThat(interrupted.await(2, TimeUnit.SECONDS)).isTrue();
        } finally {
            release.countDown();
        }
    }

    @Test
    void noPrimaryProviderIsAConfigError() {
        ForecastProvider notPrimary = Mockito.mock(ForecastProvider.class);
        Mockito.when(notPrimary.primary()).thenReturn(false);
        org.assertj.core.api.Assertions.assertThatThrownBy(() ->
                        new ForecastService(List.of(notPrimary), List.of(), new WeightedMeanConsensus()))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    void dewPointMatchesMagnusFormula() {
        assertThat(ForecastService.dewPoint(20, 50)).isCloseTo(9.3, within(0.2));
        assertThat(ForecastService.dewPoint(20, 0)).isEqualTo(20.0); // rh<=0 short-circuit
    }

    @Test
    void daylightHoursAndUnparseableFallback() {
        assertThat(ForecastService.daylightHours("2026-06-13T06:00", "2026-06-13T18:30")).isEqualTo(12.5);
        assertThat(ForecastService.daylightHours("nonsense", "alsobad")).isZero();
    }
}
