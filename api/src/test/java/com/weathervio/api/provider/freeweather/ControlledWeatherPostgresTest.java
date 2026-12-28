package com.weathervio.api.provider.freeweather;

import com.weathervio.api.persistence.DatabaseMigrations;
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

import java.sql.Timestamp;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static com.weathervio.api.provider.freeweather.ControlledWeatherTest.*;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@EnabledIfEnvironmentVariable(named = "WEATHER_FIXTURE_DB", matches = "1")
class ControlledWeatherPostgresTest {
    private HikariDataSource pool;
    private JdbcTemplate admin;
    private JdbcTemplate db;
    private String schema;
    private WeatherLedger first;
    private WeatherLedger second;
    private DatabaseMigrations migrations;

    @BeforeEach void setup() {
        String port = System.getenv().getOrDefault("WEATHER_FIXTURE_PORT", "35437");
        String database = System.getenv().getOrDefault("WEATHER_FIXTURE_DATABASE", "skycast");
        String url = "jdbc:postgresql://127.0.0.1:" + port + "/" + database;
        String user = System.getenv().getOrDefault("WEATHER_FIXTURE_USER", "skycast");
        String password = System.getenv().getOrDefault("WEATHER_FIXTURE_PASSWORD", "fixture-only");
        admin = new JdbcTemplate(new DriverManagerDataSource(url, user, password));
        schema = "weather_fixture_" + UUID.randomUUID().toString().replace("-", "");
        admin.execute("CREATE SCHEMA " + schema);
        var config = new HikariConfig();
        config.setJdbcUrl(url + "?currentSchema=" + schema);
        config.setUsername(user);
        config.setPassword(password);
        config.setMaximumPoolSize(16);
        config.setConnectionTimeout(1500);
        pool = new HikariDataSource(config);
        db = new JdbcTemplate(pool);
        migrations = new DatabaseMigrations(pool);
        migrations.ensureMigrated();
        first = new WeatherLedger(db, migrations);
        second = new WeatherLedger(new JdbcTemplate(pool), migrations);
    }

    @AfterEach void cleanup() {
        if (pool != null) pool.close();
        if (schema != null && schema.matches("weather_fixture_[a-f0-9]{32}")) admin.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
    }

    private WeatherAccessProperties.Approval approval(Instant now, long external, String secret) {
        return new WeatherAccessProperties.Approval(true, true, true, true, true,
                now.minusSeconds(30), now.plusSeconds(600), external, secret, null);
    }

    @Test void upgradesV3AndKeepsThePreviousMigrationSetCompatible(@TempDir Path previousMigrations) throws Exception {
        for (String file : List.of("V1__adopt_application_tables.sql", "V2__hourly_vitals_histogram.sql",
                "V3__controlled_weather.sql")) {
            try (var source = new ClassPathResource("db/migration/" + file).getInputStream()) {
                Files.copy(source, previousMigrations.resolve(file));
            }
        }
        String oldSchema = schema + "_previous";
        var old = Flyway.configure().dataSource(pool).schemas(oldSchema)
                .locations("filesystem:" + previousMigrations.toAbsolutePath()).load();
        try {
            old.migrate();
            db.update("INSERT INTO " + oldSchema + ".controlled_weather_location (feed_key) VALUES (?)", "fixture-feed");
            String insertPart = "INSERT INTO " + oldSchema + ".controlled_weather_cache"
                    + " (feed_key, part, payload, fetched_at, fresh_until, purge_at)"
                    + " VALUES (?, ?, ?, now(), now(), now() + interval '1 hour')";
            db.update(insertPart, "fixture-feed", "forecast", "{\"test\":true}");

            var candidate = Flyway.configure().dataSource(pool).schemas(oldSchema)
                    .locations("classpath:db/migration").load();
            assertThat(candidate.migrate().migrationsExecuted).isEqualTo(1);
            db.update(insertPart, "fixture-feed", "routing", "{}");
            assertThat(old.migrate().migrationsExecuted).isZero();
            assertThat(db.queryForObject("SELECT payload FROM " + oldSchema + ".controlled_weather_cache"
                    + " WHERE feed_key=? AND part='forecast'", String.class, "fixture-feed")).isEqualTo("{\"test\":true}");
        } finally {
            admin.execute("DROP SCHEMA IF EXISTS " + oldSchema + " CASCADE");
        }
    }

    @Test
    @EnabledIfEnvironmentVariable(named = "WEATHER_SOAK_TEST", matches = "1")
    void sustainedCacheTrafficSurvivesProcessRecreationAndRetainsSpentQuota() throws Exception {
        Instant now = first.now();
        var http = mock(WeatherHttp.class);
        var upstreamCalls = new AtomicInteger();
        var payload = JSON.readTree(freeResponse(now));
        when(http.get(any(), anyString(), isNull(), isNull())).thenAnswer(invocation -> {
            upstreamCalls.incrementAndGet();
            return new WeatherHttp.Reply(200, payload, null, null, null);
        });
        var product = WeatherProduct.WEATHERAPI;
        var one = service(first, http, product, now, 2899);
        assertThat(one.forecast(MARBURG, 5, true, false)).isNotNull();
        var latencies = new ArrayList<java.util.concurrent.Future<Long>>();
        long start = System.nanoTime();
        long deadline = start + Duration.ofSeconds(90).toNanos();
        try (var workers = Executors.newFixedThreadPool(8)) {
            do {
                var recreated = service(second, http, product, now, 2899);
                var calls = new ArrayList<Callable<Long>>();
                for (int i = 0; i < 12; i++) {
                    var replica = i % 2 == 0 ? one : recreated;
                    calls.add(() -> {
                        long requestStart = System.nanoTime();
                        assertThat(replica.forecast(MARBURG, 5, true, false)).isNotNull();
                        return System.nanoTime() - requestStart;
                    });
                }
                latencies.addAll(workers.invokeAll(calls));
                Thread.sleep(1000);
            } while (System.nanoTime() < deadline);
        }
        var coldCity = new WeatherData.Location(52.52, 13.405, "DE", null, "Europe/Berlin");
        assertThat(service(second, http, product, now, 2899).forecast(coldCity, 5, true, false)).isNull();
        assertThat(upstreamCalls).hasValue(1);
        assertThat(db.queryForObject("SELECT count(*) FROM controlled_weather_attempt", Long.class)).isEqualTo(1);
        System.out.printf("LOCAL WEATHER SOAK requests=%d p95_ms=%d provider_attempts=%d%n",
                latencies.size(), p95(latencies), upstreamCalls.get());
    }

    private ControlledWeatherService service(WeatherLedger ledger, WeatherHttp http, WeatherProduct product, Instant now, long external) {
        var config = new WeatherAccessProperties(true, false, Map.of(product.id, approval(now, external, "synthetic-only")), free());
        return new ControlledWeatherService(config, ledger, http, JSON, new SimpleMeterRegistry());
    }

    @Test void nwsGridDiscoveryAndGridForecastUseIndependentReservationsAcrossReplicas() throws Exception {
        Instant now = first.now();
        var http = mock(WeatherHttp.class);
        var approval = new WeatherAccessProperties.Approval(true, true, true, true, true,
                now.minusSeconds(30), now.plusSeconds(600), 0, null,
                "Weathervio fixture (https://weathervio.test/contact)");
        var config = new WeatherAccessProperties(true, false, Map.of(WeatherProduct.NWS.id, approval), free());
        var one = new ControlledWeatherService(config, first, http, JSON, new SimpleMeterRegistry());
        var two = new ControlledWeatherService(config, second, http, JSON, new SimpleMeterRegistry());
        var location = NwsWeatherAdapterTest.LOCATION;
        var secondLocation = new WeatherData.Location(39.7457, -97.0893, "US", null, null);
        var attempts = new ArrayList<String>();
        when(http.get(any(), isNull(), eq(approval.userAgent()), isNull())).thenAnswer(invocation -> {
            WeatherHttp.Query query = invocation.getArgument(0);
            attempts.add(query.path());
            String body = query.path().startsWith("/points/") ? NwsWeatherAdapterTest.POINTS : """
                    {"properties":{"periods":[{"startTime":"%s","endTime":"%s","temperature":42,"temperatureUnit":"F"}]}}
                    """.formatted(now, now.plusSeconds(3600));
            return new WeatherHttp.Reply(200, JSON.readTree(body), null, null, null);
        });
        assertThat(one.forecast(location, 5, false, true)).isNull();
        assertThat(attempts).isEmpty();
        assertThat(one.forecast(location, 5, false, false)).isNull();
        assertThat(attempts).containsExactly("/points/39.7456,-97.0892");
        Thread.sleep(1100);
        assertThat(two.forecast(location, 5, true, false).source().name()).isEqualTo("NOAA / National Weather Service");
        assertThat(one.forecast(location, 5, false, true).forecast().samples()).hasSize(1);
        Thread.sleep(1100);
        assertThat(one.forecast(secondLocation, 5, false, false)).isNull();
        assertThat(two.forecast(secondLocation, 5, false, true)).isNotNull();
        assertThat(attempts).containsExactly("/points/39.7456,-97.0892", "/gridpoints/TOP/31,80/forecast/hourly",
                "/points/39.7457,-97.0893");
        assertThat(db.queryForObject("SELECT count(*) FROM controlled_weather_attempt WHERE account='nws'", Long.class)).isEqualTo(3);
    }

    @Test void thirtyFourConcurrentConsumersUsingTwoServiceInstancesCauseOneAttempt() throws Exception {
        var http = mock(WeatherHttp.class);
        Instant now = first.now();
        var calls = new AtomicInteger();
        var fixture = com.sun.net.httpserver.HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 64);
        fixture.createContext("/v1/forecast.json", exchange -> {
            try (exchange) {
                calls.incrementAndGet();
                var body = freeResponse(now).getBytes(StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, body.length);
                exchange.getResponseBody().write(body);
            }
        });
        fixture.start();
        try (var workers = Executors.newFixedThreadPool(34); var client = HttpClient.newHttpClient()) {
            var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + fixture.getAddress().getPort() + "/v1/forecast.json"))
                    .timeout(Duration.ofSeconds(5)).build();
            Callable<WeatherHttp.Reply> fetch = () -> {
                var reply = client.send(request, HttpResponse.BodyHandlers.ofString());
                return new WeatherHttp.Reply(reply.statusCode(), JSON.readTree(reply.body()), null, null, null);
            };
            var control = new ArrayList<Callable<Long>>();
            for (int i = 0; i < 34; i++) control.add(() -> {
                long started = System.nanoTime();
                assertThat(fetch.call().status()).isEqualTo(200);
                return System.nanoTime() - started;
            });
            var bare = workers.invokeAll(control);
            long bareP95 = p95(bare);
            assertThat(calls.getAndSet(0)).isEqualTo(34);
            when(http.get(any(), anyString(), isNull(), isNull())).thenAnswer(invocation -> fetch.call());
            var one = service(first, http, WeatherProduct.WEATHERAPI, now, 0);
            var two = service(second, http, WeatherProduct.WEATHERAPI, now, 0);
            var results = new ArrayList<Callable<Long>>();
            for (int i = 0; i < 34; i++) {
                var replica = i % 2 == 0 ? one : two;
                results.add(() -> {
                    long started = System.nanoTime();
                    var result = replica.forecast(MARBURG, 5, true, false);
                    assertThat(result).isNotNull();
                    assertThat(result.source().name()).isEqualTo("WeatherAPI.com");
                    assertThat(result.forecast().days()).hasSize(3);
                    return System.nanoTime() - started;
                });
            }
            long controlledP95 = p95(workers.invokeAll(results));
            System.out.printf("LOCAL WEATHER FIXTURE control attempts=34 p95_ms=%d controlled attempts=%d p95_ms=%d%n",
                    bareP95, calls.get(), controlledP95);
        } finally {
            fixture.stop(0);
        }
        assertThat(calls).hasValue(1);
        assertThat(db.queryForObject("SELECT count(*) FROM controlled_weather_attempt", Long.class)).isEqualTo(1);
    }

    private long p95(List<java.util.concurrent.Future<Long>> values) throws Exception {
        var sorted = new ArrayList<Long>();
        for (var result : values) sorted.add(result.get());
        sorted.sort(Long::compareTo);
        return Duration.ofNanos(sorted.get((int) Math.ceil(sorted.size() * .95) - 1)).toMillis();
    }

    @Test void burstOfOneThousandAttemptsWithSevenRemainingStaysInsideQuota() throws Exception {
        var http = mock(WeatherHttp.class);
        Instant now = first.now();
        var calls = new AtomicInteger();
        when(http.get(any(), anyString(), isNull(), isNull())).thenAnswer(invocation -> {
            calls.incrementAndGet();
            return new WeatherHttp.Reply(503, null, null, null, null);
        });
        var one = service(first, http, WeatherProduct.OPENWEATHER, now, 27993);
        var two = service(second, http, WeatherProduct.OPENWEATHER, now, 27993);
        var work = new ArrayList<Callable<WeatherData.Result>>();
        for (int i = 0; i < 1000; i++) {
            var replica = i % 2 == 0 ? one : two;
            var location = new WeatherData.Location(50 + i / 10000.0, 8.77, "DE", null, "Europe/Berlin");
            work.add(() -> replica.forecast(location, 5, false, false));
        }
        try (var workers = Executors.newVirtualThreadPerTaskExecutor()) {
            for (var result : workers.invokeAll(work)) assertThat(result.get()).isNull();
        }
        assertThat(calls.get()).isBetween(1, 7);
        int reserved = db.queryForObject("SELECT count(*) FROM controlled_weather_attempt", Integer.class);
        assertThat(reserved).isBetween(calls.get(), 7);
        System.out.printf("LOCAL WEATHER SPIKE requests=1000 authorized=%d sent=%d%n", reserved, calls.get());
    }

    @Test void weatherApiWindowsAreAtomicAcrossReplicasAndMonthRollover() {
        var instant = new Instant[]{Instant.parse("2026-12-19T23:59:50Z")};
        var a = new WeatherLedger(db, migrations) { @Override Instant now() { return instant[0]; } };
        var b = new WeatherLedger(db, migrations) { @Override Instant now() { return instant[0]; } };
        var product = WeatherProduct.WEATHERAPI;
        var limits = product.limits(new WeatherAccessProperties(true, false, Map.of(), free()));
        for (var limit : limits) {
            db.update("TRUNCATE controlled_weather_account,controlled_weather_attempt,controlled_weather_bucket");
            db.update("INSERT INTO controlled_weather_account(account) VALUES ('weatherapi')");
            if (limit.window().rolling != null && limit.max() > 1) {
                db.update("INSERT INTO controlled_weather_attempt VALUES (?, 'weatherapi', ?, ?, false)", UUID.randomUUID(),
                        Timestamp.from(instant[0].minus(limit.window().rolling.dividedBy(2))), limit.max() - 1);
            } else if (limit.window().rolling == null) {
                db.update("INSERT INTO controlled_weather_bucket VALUES ('weatherapi', ?, ?, ?)",
                        limit.window().name(), Timestamp.from(WeatherLedger.periodStart(instant[0], limit.window())), limit.max() - 1);
            }
            var allowed = a.reserve(product, limits, approval(instant[0], 0, "old"), 1, true, false);
            assertThat(allowed.granted()).isTrue();
            a.complete(product, allowed.id(), WeatherLedger.Outcome.OK, null, 1);
            instant[0] = instant[0].plusSeconds(limit.window() == WeatherProduct.Window.S ? 0 : 1);
            var blocked = b.reserve(product, limits, approval(instant[0], 0, "rotated"), 1, true, false);
            assertThat(blocked.reason()).isEqualTo(limit.window() == WeatherProduct.Window.S ? "minimum_spacing" : "quota_exhausted");
        }
        instant[0] = Instant.parse("2026-12-20T12:00:00Z");
        assertThat(b.reserve(product, limits, approval(instant[0], 0, "rotated"), 1, true, false).reason()).isEqualTo("quota_exhausted");
        instant[0] = Instant.parse("2027-01-01T00:01:00Z");
        assertThat(b.reserve(product, limits, approval(instant[0], 0, "rotated"), 1, true, false).granted()).isTrue();
    }

    @Test void allConfiguredProductWindowsBlockOneUnitOverBudgetAndReopenAtTheirBoundary() {
        Instant start = Instant.parse("2026-12-13T21:00:00Z");
        var clock = new Instant[]{start};
        var replica = new WeatherLedger(db, migrations) { @Override Instant now() { return clock[0]; } };
        var config = new WeatherAccessProperties(false, false, Map.of(), free());

        for (var product : WeatherProduct.values()) {
            for (var limit : product.limits(config)) {
                String scenario = product.id + "/" + limit.window();
                db.update("TRUNCATE controlled_weather_account,controlled_weather_attempt,controlled_weather_bucket");
                db.update("INSERT INTO controlled_weather_account(account) VALUES (?)", product.id);
                clock[0] = start;
                var span = limit.window().rolling;
                if (limit.max() > 1 && span != null) {
                    db.update("INSERT INTO controlled_weather_attempt VALUES (?, ?, ?, ?, false)", UUID.randomUUID(),
                            product.id, Timestamp.from(start.minusMillis(100)), limit.max() - 1);
                } else if (limit.max() > 1) {
                    db.update("INSERT INTO controlled_weather_bucket VALUES (?, ?, ?, ?)", product.id,
                            limit.window().name(), Timestamp.from(WeatherLedger.periodStart(start, limit.window())), limit.max() - 1);
                }

                var allowed = replica.reserve(product, List.of(limit), approval(start, 0, null), 1, true, false);
                assertThat(allowed.granted()).as(scenario).isTrue();
                replica.complete(product, allowed.id(), WeatherLedger.Outcome.OK, null, 1);
                clock[0] = span == null || span.compareTo(Duration.ofSeconds(2)) >= 0 ? start.plusMillis(1100)
                        : limit.max() > 1 ? start.plusMillis(500) : start.plusMillis(100);
                var blocked = replica.reserve(product, List.of(limit), approval(start, 0, null), 1, true, false);
                assertThat(blocked.reason()).as(scenario).isIn("quota_exhausted", "minimum_spacing");
                assertThat(blocked.next()).as(scenario).isAfter(clock[0]);

                clock[0] = blocked.next();
                var refreshed = approval(clock[0].plusSeconds(30), 0, null);
                assertThat(replica.reserve(product, List.of(limit), refreshed, 1, true, false).granted())
                        .as(scenario).isTrue();
            }
        }
    }

    @Test void nwsUnavailablePausesAllReplicasAndHonorsLongerServerDelay() {
        Instant start = Instant.parse("2026-12-13T21:00:00Z");
        var clock = new Instant[]{start};
        var a = new WeatherLedger(db, migrations) { @Override Instant now() { return clock[0]; } };
        var b = new WeatherLedger(db, migrations) { @Override Instant now() { return clock[0]; } };
        var product = WeatherProduct.NWS;
        var profile = approval(start, 0, null);
        var firstAttempt = a.reserve(product, product.budgets, profile, 1, true, false);
        assertThat(firstAttempt.granted()).isTrue();
        a.complete(product, firstAttempt.id(), WeatherLedger.Outcome.TRANSIENT, "1", 1);
        clock[0] = start.plusSeconds(59);
        var blocked = b.reserve(product, product.budgets, profile, 1, true, false);
        assertThat(blocked.reason()).isEqualTo("provider_unavailable");
        assertThat(blocked.next()).isEqualTo(start.plusSeconds(60));

        clock[0] = blocked.next();
        var next = b.reserve(product, product.budgets, profile, 1, true, false);
        assertThat(next.granted()).isTrue();
        b.complete(product, next.id(), WeatherLedger.Outcome.TRANSIENT, "120", 1);
        assertThat(a.reserve(product, product.budgets, profile, 1, true, false).next()).isEqualTo(start.plusSeconds(180));
    }

    @Test void globalThrottleAndUnexpectedCostPersistAfterRestart() {
        Instant now = first.now();
        var vc = WeatherProduct.VISUAL_CROSSING;
        var profile = approval(now, 0, "synthetic");
        var accepted = first.reserve(vc, vc.budgets, profile, 1, true, false);
        assertThat(accepted.granted()).isTrue();
        first.complete(vc, accepted.id(), WeatherLedger.Outcome.COST_MISMATCH, null, 3);
        assertThat(second.reserve(vc, vc.budgets, profile, 1, true, false).reason()).isEqualTo("cost_mismatch");
        assertThat(db.queryForObject("SELECT units FROM controlled_weather_bucket WHERE account='visual-crossing'", Long.class)).isEqualTo(3);

        var wa = WeatherProduct.WEATHERAPI;
        var allowed = second.reserve(wa, wa.budgets, profile, 1, true, false);
        first.complete(wa, allowed.id(), WeatherLedger.Outcome.THROTTLED, "120", 1);
        var denied = new WeatherLedger(db, migrations).reserve(wa, wa.budgets, profile, 1, true, false);
        assertThat(denied.reason()).isEqualTo("provider_throttled");
        assertThat(denied.next()).isAfter(now.plusSeconds(120));
    }

    @Test void repeatedFailuresAllowOneProbeAndIntegrationReservationsNeverReset() {
        var clock = new Instant[]{Instant.parse("2026-12-19T12:00:00Z")};
        var a = new WeatherLedger(db, migrations) { @Override Instant now() { return clock[0]; } };
        var b = new WeatherLedger(db, migrations) { @Override Instant now() { return clock[0]; } };
        var openWeather = WeatherProduct.OPENWEATHER;
        var profile = approval(clock[0], 0, "fixture");
        for (int i = 0; i < 3; i++) {
            var reservation = a.reserve(openWeather, openWeather.budgets, profile, 1, true, false);
            assertThat(reservation.granted()).isTrue();
            a.complete(openWeather, reservation.id(), WeatherLedger.Outcome.TRANSIENT, null, 1);
        }
        assertThat(b.reserve(openWeather, openWeather.budgets, profile, 1, true, false).reason()).isEqualTo("circuit_open");
        clock[0] = clock[0].plusSeconds(61);
        assertThat(b.reserve(openWeather, openWeather.budgets, profile, 1, true, false).granted()).isTrue();
        assertThat(a.reserve(openWeather, openWeather.budgets, profile, 1, true, false).reason()).isEqualTo("probe_in_flight");

        var weatherApi = WeatherProduct.WEATHERAPI;
        for (int i = 0; i < 5; i++) {
            var reservation = a.reserve(weatherApi, weatherApi.budgets, profile, 1, true, true);
            assertThat(reservation.granted()).isTrue();
            b.complete(weatherApi, reservation.id(), WeatherLedger.Outcome.OK, null, 1);
            clock[0] = clock[0].plusSeconds(1);
        }
        clock[0] = Instant.parse("2027-01-01T00:01:00Z");
        assertThat(b.reserve(weatherApi, weatherApi.budgets, approval(clock[0], 0, "rotated"), 1, true, true).reason())
                .isEqualTo("live_test_limit");
    }

    @Test void metHoldSurvivesCacheDeletionAndASecondLedgerInstance() {
        var firstLease = first.claim("met-fixture-feed");
        var next = firstLease.now().plus(Duration.ofHours(3));
        first.holdMetRefresh("met-fixture-feed", firstLease.owner(), next);
        first.finish("met-fixture-feed", firstLease.owner(), List.of(), next, "Sun, 13 Dec 2026 12:00:00 GMT", false);
        var nextLease = second.claim("met-fixture-feed");
        assertThat(nextLease.owner()).isNull();
        assertThat(nextLease.nextFetch()).isEqualTo(next);
        assertThat(nextLease.lastModified()).isEqualTo("Sun, 13 Dec 2026 12:00:00 GMT");
        assertThat(second.read("met-fixture-feed")).isEmpty();
    }

    @Test void currentOnlyWritesNeverRenewForecastAndExpiredPayloadIsUnreadable() {
        var lease = first.claim("fixture-feed");
        Instant at = lease.now();
        var forecast = new WeatherLedger.Part("forecast", "{}", at, at.plusSeconds(21600), at.plusSeconds(86400));
        first.finish("fixture-feed", lease.owner(), List.of(forecast), null, null, false);
        var secondLease = second.claim("fixture-feed");
        var current = new WeatherLedger.Part("current", "{}", at, at.plusSeconds(3300), at.plusSeconds(3600));
        second.finish("fixture-feed", secondLease.owner(), List.of(current), null, null, false);
        assertThat(first.read("fixture-feed")).containsExactlyInAnyOrder(current, forecast);
        db.update("""
                UPDATE controlled_weather_cache SET fetched_at=clock_timestamp()-interval '25 hours',
                fresh_until=clock_timestamp()-interval '24 hours',purge_at=clock_timestamp()-interval '1 hour'
                WHERE feed_key='fixture-feed'
                """);
        assertThat(second.read("fixture-feed")).isEmpty();
        first.purgeExpired();
        assertThat(db.queryForObject("SELECT count(*) FROM controlled_weather_cache", Long.class)).isZero();
    }
}
