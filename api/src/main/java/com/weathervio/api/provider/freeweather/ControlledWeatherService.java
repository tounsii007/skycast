package com.weathervio.api.provider.freeweather;

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.dao.CannotAcquireLockException;
import org.springframework.stereotype.Service;
import tools.jackson.databind.ObjectMapper;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Semaphore;
import java.util.concurrent.ThreadLocalRandom;

import static com.weathervio.api.provider.freeweather.WeatherData.*;
import static com.weathervio.api.provider.freeweather.WeatherLedger.Outcome.*;

@Service
public class ControlledWeatherService {
    private static final Duration DAY = Duration.ofDays(1);
    private final WeatherAccessProperties properties;
    private final WeatherLedger ledger;
    private final WeatherHttp http;
    private final ObjectMapper json;
    private final MeterRegistry metrics;
    private final Semaphore networkSlots = new Semaphore(8);
    private final Map<WeatherProduct, WeatherAdapter> adapters = WeatherAdapters.core();

    public ControlledWeatherService(WeatherAccessProperties properties, WeatherLedger ledger, WeatherHttp http,
                                    ObjectMapper json, MeterRegistry metrics) {
        this.properties = properties;
        this.ledger = ledger;
        this.http = http;
        this.json = json;
        this.metrics = metrics;
    }

    public Result forecast(Location location, int days, boolean needCurrent, boolean cacheOnly) {
        return route(location, days, needCurrent, cacheOnly, false);
    }

    Result route(Location location, int days, boolean needCurrent, boolean cacheOnly, boolean liveTest) {
        if (days < 1 || days > 15) throw new IllegalArgumentException("weather_days");
        if (!properties.enabled() || (liveTest && properties.cacheOnly())) return null;
        boolean cacheReadOnly = cacheOnly || properties.cacheOnly();
        long deadline = System.nanoTime() + Duration.ofSeconds(5).toNanos();
        int attempts = 0;
        Result stale = null;
        for (WeatherProduct product : order(days, location.country())) {
            if (liveTest && product != WeatherProduct.WEATHERAPI) continue;
            if (product == WeatherProduct.GEOSPHERE && !GeoSphereWeatherAdapter.covers(location)) continue;
            var approval = properties.approval(product);
            String disabled = gate(product, approval);
            if (disabled != null) {
                count(product, disabled);
                continue;
            }
            try {
                Instant now = ledger.now();
                if (properties.cacheOnly() && !WeatherLedger.verified(approval, now)) continue;
                String locationKey = key(product, location);
                var nws = adapters.get(product) instanceof NwsWeatherAdapter adapter ? adapter : null;
                var routing = nws == null ? null : ledger.read(locationKey).stream()
                        .filter(part -> part.name().equals("routing")).findFirst().orElse(null);
                var grid = routing == null ? null : json.readValue(routing.payload(), NwsWeatherAdapter.Grid.class);
                boolean discoverGrid = nws != null && grid == null;
                String zone = location.timezone() != null ? location.timezone() : grid == null ? null : grid.timezone();
                String key = grid == null ? locationKey : hash("v1:nws:" + grid.forecastPath() + ":" + zone);
                var previous = read(key, product, now, needCurrent, properties.cacheOnly() ? approval.verifiedUntil() : null);
                if (previous != null && previous.stale() && stale == null) stale = previous;
                boolean currentMissing = needCurrent && (previous == null || previous.current() == null);
                if (previous != null && !previous.stale() && (!currentMissing || !supportsCurrent(product))) {
                    count(product, "cache_hit");
                    return previous;
                }
                if (cacheReadOnly || attempts >= (liveTest ? 1 : 2)
                        || deadline - System.nanoTime() < Duration.ofMillis(2400).toNanos()) {
                    if (previous != null && !previous.stale()) return previous;
                    continue;
                }
                WeatherLedger.Lease lease;
                try {
                    lease = ledger.claim(key);
                } catch (CannotAcquireLockException contention) {
                    count(product, "coalesced");
                    return previous != null ? previous : waitForCache(key, product, needCurrent, deadline);
                }
                if (lease.owner() == null) {
                    count(product, "coalesced");
                    // A planned refresh is not a waiter. A cold concurrent fetch gets a short
                    // bounded wait and must not trigger a fallback storm behind the primary.
                    if (lease.nextFetch() != null && lease.nextFetch().isAfter(lease.now())) {
                        if (previous != null && !previous.stale()) return previous;
                        continue;
                    }
                    return previous != null ? previous : waitForCache(key, product, needCurrent, deadline);
                }
                Instant nextFetch = null;
                String lastModified = null;
                boolean revalidated = false;
                var parts = new ArrayList<WeatherLedger.Part>();
                try {
                    previous = read(key, product, lease.now(), needCurrent, null);
                    boolean currentOnly = previous != null && !previous.stale() && needCurrent
                            && previous.current() == null && supportsCurrent(product);
                    if (previous != null && !previous.stale() && !currentOnly) return previous;
                    if (deadline - System.nanoTime() < Duration.ofMillis(2400).toNanos()) {
                        if (previous != null && !previous.stale()) return previous;
                        continue;
                    }
                    if (!networkSlots.tryAcquire()) return previous != null ? previous : stale;
                    try {
                        WeatherLedger.Reservation permit = ledger.reserve(product, product.limits(properties),
                                approval, 1, true, liveTest);
                        balances(product, permit);
                        if (!permit.granted()) {
                            count(product, permit.reason());
                            if (previous != null && !previous.stale()) return previous;
                            continue;
                        }
                        metrics.counter("weathervio.weather.reserved_units", "product", product.id).increment();
                        if (product == WeatherProduct.MET) {
                            nextFetch = metNext(location, permit.next(), null, false);
                            ledger.holdMetRefresh(key, lease.owner(), nextFetch);
                        }
                        if (deadline - System.nanoTime() < Duration.ofMillis(2300).toNanos()
                                || !ledger.canDispatch(product, permit.id())) {
                            count(product, "dispatch_expired");
                            continue;
                        }
                        attempts++;
                        count(product, "attempt");
                        if (attempts == 2) count(product, "fallback");
                        long started = System.nanoTime();
                        try {
                            WeatherAdapter adapter = adapters.get(product);
                            var request = grid == null ? adapter.request(location, permit.next(), currentOnly) : nws.request(grid);
                            var reply = http.get(request, approval.secret(),
                                    approval.userAgent(), product == WeatherProduct.MET && previous != null ? lease.lastModified() : null);
                            count(product, "http_" + reply.status());
                            if (product == WeatherProduct.MET) {
                                nextFetch = metNext(location, permit.next(), reply.expires(), reply.status() == 200 || reply.status() == 304);
                                if (WeatherHttp.httpDate(reply.modified()) != null) lastModified = reply.modified();
                            }
                            if (reply.status() == 304 && product == WeatherProduct.MET) {
                                revalidated = true;
                                ledger.complete(product, permit.id(), OK, null, 1);
                            } else if (reply.status() == 200 && reply.body() != null && discoverGrid) {
                                var resolved = nws.readGrid(reply.body());
                                Instant expires = permit.next().plus(DAY);
                                parts.add(new WeatherLedger.Part("routing", json.writeValueAsString(resolved),
                                        permit.next(), expires, expires));
                                ledger.complete(product, permit.id(), OK, null, 1);
                                count(product, "grid_resolved");
                            } else if (reply.status() == 200 && reply.body() != null && !reply.body().has("error")) {
                                var data = grid == null ? adapter.map(reply.body(), location, permit.next(), currentOnly)
                                        : nws.mapHourly(reply.body(), zone, permit.next());
                                if (data.units() != 1) {
                                    ledger.complete(product, permit.id(), COST_MISMATCH, null, data.units());
                                    if (data.units() > 1) metrics.counter("weathervio.weather.reserved_units",
                                            "product", product.id).increment(data.units() - 1);
                                    count(product, "unexpected_cost");
                                    continue;
                                }
                                if (data.forecast() == null && data.current() == null) {
                                    ledger.complete(product, permit.id(), TRANSIENT, null, 1);
                                    continue;
                                }
                                Instant freshUntil = product == WeatherProduct.NWS
                                        ? WeatherHttp.httpDate(reply.expires()) : null;
                                if (freshUntil != null) {
                                    freshUntil = max(permit.next(), min(freshUntil, permit.next().plus(Duration.ofHours(2))));
                                }
                                parts.addAll(cacheParts(product, permit.next(), data, freshUntil == null ? nextFetch : freshUntil));
                                ledger.complete(product, permit.id(), OK, null, 1);
                            } else {
                                var outcome = adapter.failure(reply);
                                ledger.complete(product, permit.id(), outcome, reply.retryAfter(), 1);
                                // Location-only failure is a non-transferable short negative cache.
                                if (outcome == LOCATION && nextFetch == null) nextFetch = lease.now().plusSeconds(120);
                                if (outcome == LOCATION && routing != null) ledger.invalidateRouting(locationKey, routing.fetchedAt());
                            }
                        } catch (java.io.IOException | RuntimeException error) {
                            ledger.complete(product, permit.id(), TRANSIENT, null, 1);
                            count(product, "transport_or_payload_error");
                        } finally {
                            metrics.timer("weathervio.weather.upstream", "product", product.id)
                                    .record(Duration.ofNanos(System.nanoTime() - started));
                        }
                    } finally {
                        networkSlots.release();
                    }
                } finally {
                    ledger.finish(key, lease.owner(), parts, nextFetch, lastModified, revalidated);
                }
                var result = read(key, product, ledger.now(), needCurrent, null);
                if (result != null && !result.stale()) return result;
                if (stale == null) stale = result;
            } catch (RuntimeException error) {
                // A failed ledger/cache operation is never authorization to try another HTTP client.
                count(product, "store_unavailable");
                return stale;
            }
        }
        return stale;
    }

    String gate(WeatherProduct product, WeatherAccessProperties.Approval approval) {
        if (!adapters.containsKey(product) || approval == null || !approval.enabled()) return "disabled";
        if (!approval.licenseReviewed() || !approval.attributionReady() || !approval.zeroCostVerified()) return "approval_required";
        if (!approval.exclusiveAccount() || approval.externalUnits() < 0 || approval.externalUnits() > 1_000_000) return "account_usage_unverified";
        if (product == WeatherProduct.GEOSPHERE && approval.externalUnits() != 0) return "account_usage_unverified";
        if (product == WeatherProduct.WEATHERAPI && (properties.weatherapi() == null || !properties.weatherapi().valid())) return "invalid_free_profile";
        if ((product == WeatherProduct.MET || product == WeatherProduct.NWS) && !validAgent(approval.userAgent())) return "identification_required";
        if (product != WeatherProduct.MET && product != WeatherProduct.BRIGHT_SKY && product != WeatherProduct.HKO && product != WeatherProduct.NWS
                && product != WeatherProduct.GEOSPHERE
                && (approval.secret() == null || approval.secret().isBlank())) return "credential_missing";
        return null;
    }

    private static boolean validAgent(String agent) {
        return agent != null && agent.length() <= 240 && agent.indexOf('\r') < 0 && agent.indexOf('\n') < 0
                && agent.toLowerCase(java.util.Locale.ROOT).contains("weathervio")
                && agent.matches(".*(?:https://[a-zA-Z0-9][a-zA-Z0-9.-]+/[^\\s)]+|[a-zA-Z0-9._+%-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}).*")
                && !agent.matches("(?i).*(?:example\\.(?:com|org|net)|invalid|localhost).*");
    }

    static List<WeatherProduct> order(int days, String country) {
        var result = new ArrayList<WeatherProduct>();
        if (days >= 10) result.add(WeatherProduct.VISUAL_CROSSING);
        result.add(WeatherProduct.MET);
        if ("DE".equals(country)) result.add(WeatherProduct.BRIGHT_SKY);
        if ("HK".equals(country)) result.add(WeatherProduct.HKO);
        if ("US".equals(country)) result.add(WeatherProduct.NWS);
        if ("AT".equals(country)) result.add(WeatherProduct.GEOSPHERE);
        result.add(WeatherProduct.OPENWEATHER);
        result.add(WeatherProduct.WEATHERAPI);
        if (days < 10) result.add(WeatherProduct.VISUAL_CROSSING);
        return result;
    }

    private static boolean supportsCurrent(WeatherProduct source) {
        return source == WeatherProduct.WEATHERAPI || source == WeatherProduct.OPENWEATHER || source == WeatherProduct.BRIGHT_SKY;
    }

    static Instant metNext(Location location, Instant sent, String expires, boolean healthy) {
        Instant earliest = sent.plus(Duration.ofMinutes(location.nordic() ? 30 : healthy ? 360 : 180));
        Instant server = WeatherHttp.httpDate(expires);
        if (server != null && server.isAfter(earliest)) earliest = server;
        return earliest.plusSeconds(ThreadLocalRandom.current().nextLong(1, 120));
    }

    List<WeatherLedger.Part> cacheParts(WeatherProduct product, Instant now, WeatherAdapter.Mapped data, Instant nextFetch) {
        var parts = new ArrayList<WeatherLedger.Part>();
        if (data.current() != null) {
            Instant measured = data.current().time();
            Duration ttl = Duration.ofMinutes(product == WeatherProduct.WEATHERAPI ? properties.weatherapi().currentMinutes() : 25);
            Instant purge = now.plus(Duration.ofHours(1));
            if (measured != null && measured.plus(Duration.ofHours(1)).isBefore(purge)) purge = measured.plus(Duration.ofHours(1));
            if (purge.isAfter(now) && measured != null && !measured.isAfter(now.plusSeconds(300))) {
                parts.add(new WeatherLedger.Part("current", json.writeValueAsString(data.current()), now, min(now.plus(ttl), purge), purge));
            }
        }
        if (data.forecast() != null) {
            Duration ttl = Duration.ofHours(product == WeatherProduct.WEATHERAPI ? properties.weatherapi().forecastHours() : 2);
            Instant purge = now.plus(DAY);
            Instant fresh = nextFetch == null ? now.plus(ttl) : nextFetch;
            parts.add(new WeatherLedger.Part("forecast", json.writeValueAsString(data.forecast()), now, min(fresh, purge), purge));
        }
        return parts;
    }

    private static Instant min(Instant a, Instant b) { return a.isBefore(b) ? a : b; }
    private static Instant max(Instant a, Instant b) { return a.isAfter(b) ? a : b; }

    private Result read(String key, WeatherProduct product, Instant now, boolean currentRequired, Instant validThrough) {
        var parts = ledger.read(key);
        var forecast = parts.stream().filter(p -> p.name().equals("forecast") && p.purgeAt().isAfter(now)).findFirst().orElse(null);
        if (forecast == null) return null;
        var current = parts.stream().filter(p -> p.name().equals("current")
                && (currentRequired ? p.freshUntil() : p.purgeAt()).isAfter(now)).findFirst().orElse(null);
        var model = json.readValue(forecast.payload(), Forecast.class);
        metrics.summary("weathervio.weather.data_age.seconds", "product", product.id)
                .record(Math.max(0, Duration.between(forecast.fetchedAt(), now).toSeconds()));
        Instant expiry = current == null ? forecast.purgeAt() : min(current.purgeAt(), forecast.purgeAt());
        if (validThrough != null) expiry = min(expiry, validThrough);
        return new Result(new Attribution(product.name, product.url, product.license, product.licenseUrl,
                "Units normalized; missing values omitted"), forecast.fetchedAt(), expiry,
                !forecast.freshUntil().isAfter(now), current == null ? null : json.readValue(current.payload(), Sample.class), model);
    }

    private Result waitForCache(String key, WeatherProduct product, boolean current, long deadline) {
        long until = Math.min(deadline, System.nanoTime() + Duration.ofMillis(2650).toNanos());
        long interval = 50;
        while (System.nanoTime() < until) {
            long remainingMs = Duration.ofNanos(Math.max(0, until - System.nanoTime())).toMillis();
            if (remainingMs == 0) break;
            try { Thread.sleep(Math.min(remainingMs, interval + ThreadLocalRandom.current().nextLong(35))); }
            catch (InterruptedException stopped) { Thread.currentThread().interrupt(); return null; }
            Result result = read(key, product, ledger.now(), current, null);
            if (result != null) return result;
            interval = Math.min(240, interval * 2);
        }
        return null;
    }

    private void balances(WeatherProduct product, WeatherLedger.Reservation decision) {
        for (var balance : decision.balances()) {
            long used = (balance.limit() - balance.remaining()) * 100;
            String level = used >= 95 * balance.limit() ? "95" : used >= 85 * balance.limit() ? "85"
                    : used >= 70 * balance.limit() ? "70" : "normal";
            if (!level.equals("normal")) metrics.counter("weathervio.weather.budget_pressure", "product", product.id,
                    "window", balance.window(), "threshold", level).increment();
        }
    }

    record ProductStatus(String product, String gate, WeatherLedger.Status budget) {}

    List<ProductStatus> status() {
        var result = new ArrayList<ProductStatus>();
        for (var product : WeatherProduct.values()) {
            var approval = properties.approval(product);
            String unavailable = properties.enabled() ? gate(product, approval) : "global_disabled";
            if (unavailable != null) {
                result.add(new ProductStatus(product.id, unavailable, null));
                continue;
            }
            try {
                String mode = properties.cacheOnly() ? "cache_only" : "configured";
                result.add(new ProductStatus(product.id, mode, ledger.status(product, product.limits(properties), approval)));
            } catch (RuntimeException unavailableStore) {
                result.add(new ProductStatus(product.id, "store_unavailable", null));
            }
        }
        return List.copyOf(result);
    }

    @org.springframework.scheduling.annotation.Scheduled(initialDelay = 60000, fixedDelay = 60000)
    void purgeExpired() {
        try { ledger.purgeExpired(); }
        catch (RuntimeException unavailable) { metrics.counter("weathervio.weather.cleanup_failed").increment(); }
    }

    private void count(WeatherProduct product, String result) {
        metrics.counter("weathervio.weather.requests", "product", product.id, "result", result).increment();
    }

    private static String key(WeatherProduct product, Location loc) {
        String identity = product == WeatherProduct.HKO ? "v1:hko:territory"
                : product == WeatherProduct.NWS ? "v1:nws:point:" + loc.coordinates()
                : "v1:" + product.id + ":" + loc.coordinates() + ":" + loc.elevation() + ":" + loc.timezone() + ":" + loc.country();
        return hash(identity);
    }

    private static String hash(String identity) {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(identity.getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException unavailable) { throw new IllegalStateException(unavailable); }
    }
}
