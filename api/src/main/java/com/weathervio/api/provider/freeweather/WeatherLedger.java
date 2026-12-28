package com.weathervio.api.provider.freeweather;

import com.weathervio.api.persistence.DatabaseMigrations;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.JdbcTransactionManager;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.support.TransactionTemplate;

import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Repository
public class WeatherLedger {
    private static final Instant UNTIL_REVIEWED = Instant.parse("9999-12-31T00:00:00Z");
    private final JdbcTemplate db;
    private final DatabaseMigrations migrations;
    private final TransactionTemplate transaction;

    public WeatherLedger(JdbcTemplate db, DatabaseMigrations migrations) {
        this.db = db;
        this.migrations = migrations;
        transaction = new TransactionTemplate(new JdbcTransactionManager(Objects.requireNonNull(db.getDataSource())));
        transaction.setTimeout(2);
    }

    record Reservation(UUID id, String reason, Instant next, List<Balance> balances) {
        boolean granted() { return id != null; }
    }
    record Balance(String window, long remaining, long limit, Instant reset) {}
    record Status(Instant asOf, String blockReason, Instant blockedUntil, boolean verificationCurrent,
                  List<Balance> windows) {}
    record Part(String name, String payload, Instant fetchedAt, Instant freshUntil, Instant purgeAt) {}
    record Lease(UUID owner, Instant now, Instant nextFetch, String lastModified) {}
    private record Account(Instant blockedUntil, String reason, int failures, int throttles, Instant probeUntil,
                           UUID probeOwner, Instant lastAttempt, Instant dispatchUntil, UUID dispatchOwner,
                           Instant nextDispatch) {}
    enum Outcome { OK, TRANSIENT, THROTTLED, REVIEW, QUOTA_EXHAUSTED, COST_MISMATCH, LOCATION }

    private static Timestamp timestamp(Instant value) { return value == null ? null : Timestamp.from(value); }
    private static Instant instant(java.sql.ResultSet row, int i) throws java.sql.SQLException {
        Timestamp value = row.getTimestamp(i);
        return value == null ? null : value.toInstant();
    }

    private <T> T atomic(java.util.function.Supplier<T> action) {
        migrations.ensureMigrated();
        return transaction.execute(status -> {
            db.execute("SET LOCAL lock_timeout = '350ms'");
            return action.get();
        });
    }

    Instant now() {
        return db.queryForObject("SELECT clock_timestamp()", (row, index) -> instant(row, 1));
    }

    private Account lockAccount(String key) {
        db.update("INSERT INTO controlled_weather_account (account) VALUES (?) ON CONFLICT DO NOTHING", key);
        return db.queryForObject("""
                SELECT blocked_until,reason,failures,throttles,probe_until,probe_owner,last_attempt,
                dispatch_until,dispatch_owner,next_dispatch
                FROM controlled_weather_account WHERE account=? FOR UPDATE
                """, (row, index) -> new Account(instant(row, 1), row.getString(2), row.getInt(3), row.getInt(4),
                instant(row, 5), row.getObject(6, UUID.class), instant(row, 7), instant(row, 8),
                row.getObject(9, UUID.class), instant(row, 10)), key);
    }

    static Instant periodStart(Instant now, WeatherProduct.Window window) {
        var date = now.atZone(ZoneOffset.UTC).toLocalDate();
        if (window == WeatherProduct.Window.MONTH) date = date.withDayOfMonth(1);
        return date.atStartOfDay(ZoneOffset.UTC).toInstant();
    }

    private static Instant nextReset(Instant start, WeatherProduct.Window window) {
        var date = start.atZone(ZoneOffset.UTC);
        return (window == WeatherProduct.Window.D ? date.plusDays(1) : date.plusMonths(1)).toInstant();
    }

    static boolean verified(WeatherAccessProperties.Approval approval, Instant now) {
        return approval.verifiedAt() != null && approval.verifiedUntil() != null && !approval.verifiedAt().isAfter(now)
                && approval.verifiedUntil().isAfter(now)
                && !approval.verifiedUntil().isAfter(approval.verifiedAt().plus(Duration.ofHours(24)))
                && periodStart(approval.verifiedAt(), WeatherProduct.Window.MONTH).equals(periodStart(now, WeatherProduct.Window.MONTH));
    }

    Status status(WeatherProduct product, List<WeatherProduct.Limit> limits, WeatherAccessProperties.Approval approval) {
        migrations.ensureMigrated();
        Instant at = now();
        var blocked = db.query("""
                SELECT reason,blocked_until FROM controlled_weather_account WHERE account=? AND blocked_until>?
                """, (row, index) -> new Object[]{row.getString(1), instant(row, 2)}, product.id, timestamp(at));
        var balances = new ArrayList<Balance>();
        for (var limit : limits) {
            var window = limit.window();
            if (window.rolling != null) {
                long used = count("""
                        SELECT coalesce(sum(units),0) FROM controlled_weather_attempt WHERE account=? AND attempted_at>?
                        """, product.id, timestamp(at.minus(window.rolling)));
                if (window == WeatherProduct.Window.R24) used += approval.externalUnits();
                balances.add(new Balance(window.name(), Math.max(0, limit.max() - used), limit.max(), null));
            } else {
                Instant start = periodStart(at, window);
                long used = count("""
                        SELECT coalesce(sum(units),0) FROM controlled_weather_bucket
                        WHERE account=? AND window_name=? AND period_start=?
                        """, product.id, window.name(), timestamp(start)) + approval.externalUnits();
                balances.add(new Balance(window.name(), Math.max(0, limit.max() - used), limit.max(), nextReset(start, window)));
            }
        }
        Object[] block = blocked.isEmpty() ? new Object[]{null, null} : blocked.getFirst();
        return new Status(at, (String) block[0], (Instant) block[1], verified(approval, at), List.copyOf(balances));
    }

    Reservation reserve(WeatherProduct product, List<WeatherProduct.Limit> limits, WeatherAccessProperties.Approval approval,
                        int cost, boolean main, boolean liveTest) {
        return atomic(() -> {
            String accountKey = product.id;
            Account state = lockAccount(accountKey);
            Instant now = now();
            if (!verified(approval, now)) {
                return denied("account_usage_unverified", null);
            }
            if (state.blockedUntil() != null && state.blockedUntil().isAfter(now)) return denied(state.reason(), state.blockedUntil());
            if (state.probeUntil() != null && state.probeUntil().isAfter(now)) return denied("probe_in_flight", state.probeUntil());
            Duration minimum = spacing(product);
            if (state.dispatchUntil() != null && state.dispatchUntil().isAfter(now)) return denied("dispatch_in_flight", state.dispatchUntil());
            if (state.nextDispatch() != null && state.nextDispatch().isAfter(now)) return denied("minimum_spacing", state.nextDispatch());
            if (state.lastAttempt() != null && state.lastAttempt().plus(minimum).isAfter(now)) {
                return denied("minimum_spacing", state.lastAttempt().plus(minimum));
            }
            if (liveTest && count("SELECT count(*) FROM controlled_weather_attempt WHERE account=? AND live_test", accountKey) >= 5) {
                return denied("live_test_limit", null);
            }
            var balances = new ArrayList<Balance>();
            String deniedReason = null;
            Instant blockedUntil = null;
            for (var budget : limits) {
                var window = budget.window();
                long used;
                Instant reset;
                if (window.rolling == null) {
                    Instant start = periodStart(now, window);
                    used = count("""
                            SELECT coalesce(sum(units),0) FROM controlled_weather_bucket
                            WHERE account=? AND window_name=? AND period_start=?
                            """, accountKey, window.name(), timestamp(start));
                    reset = nextReset(start, window);
                    // This is separately verified external usage, excluding this ledger's reservations.
                    // Without a per-day breakdown, charge the full supplied amount to the current day as well.
                    used += approval.externalUnits();
                } else {
                    Instant start = now.minus(window.rolling);
                    var events = db.query("""
                            SELECT attempted_at,units FROM controlled_weather_attempt
                            WHERE account=? AND attempted_at>? ORDER BY attempted_at
                            """, (row, index) -> new Charge(instant(row, 1), row.getInt(2)),
                            accountKey, timestamp(start));
                    used = events.stream().mapToLong(Charge::units).sum();
                    if (window == WeatherProduct.Window.R24) used += approval.externalUnits();
                    long untilFree = used + cost - budget.max();
                    reset = now;
                    for (Charge charge : events) {
                        if (untilFree <= 0) break;
                        reset = charge.at().plus(window.rolling);
                        untilFree -= charge.units();
                    }
                    if (untilFree > 0) reset = approval.verifiedUntil();
                }
                balances.add(new Balance(window.name(), Math.max(0, budget.max() - used), budget.max(), reset));
                if (used + cost > budget.max() || (!main && (used + cost) * 100 >= 85L * budget.max())) {
                    deniedReason = used + cost > budget.max() ? "quota_exhausted" : "optional_budget";
                    blockedUntil = blockedUntil == null || reset.isAfter(blockedUntil) ? reset : blockedUntil;
                }
            }
            if (deniedReason != null) return new Reservation(null, deniedReason, blockedUntil, List.copyOf(balances));
            UUID id = UUID.randomUUID();
            db.update("INSERT INTO controlled_weather_attempt VALUES (?,?,?,?,?)", id, accountKey, timestamp(now), cost, liveTest);
            for (var limit : limits) if (limit.window().rolling == null) {
                addBucket(accountKey, limit.window(), now, cost);
            }
            boolean probe = state.failures() >= 3;
            boolean exclusive = !minimum.isZero();
            db.update("""
                    UPDATE controlled_weather_account
                    SET last_attempt=?,probe_until=?,probe_owner=?,dispatch_until=?,dispatch_owner=?
                    WHERE account=?
                    """, timestamp(now), probe ? timestamp(now.plusSeconds(12)) : null, probe ? id : null,
                    exclusive ? timestamp(now.plusSeconds(6)) : null, exclusive ? id : null, accountKey);
            return new Reservation(id, "granted", now, balances.stream()
                    .map(b -> new Balance(b.window(), b.remaining() - cost, b.limit(), b.reset())).toList());
        });
    }

    private record Charge(Instant at, int units) {}

    private static Duration spacing(WeatherProduct product) {
        return switch (product) {
            case MET -> Duration.ofMillis(500);
            case WEATHERAPI, VISUAL_CROSSING, BRIGHT_SKY, NWS, GEOSPHERE -> Duration.ofSeconds(1);
            default -> Duration.ZERO;
        };
    }

    boolean canDispatch(WeatherProduct product, UUID permit) {
        if (spacing(product).isZero()) return count("""
                SELECT count(*) FROM controlled_weather_account
                WHERE account=? AND (blocked_until IS NULL OR blocked_until<=clock_timestamp())
                """, product.id) == 1;
        return count("""
                SELECT count(*) FROM controlled_weather_account
                WHERE account=? AND dispatch_owner=? AND dispatch_until>clock_timestamp()+interval '3 seconds'
                AND (blocked_until IS NULL OR blocked_until<=clock_timestamp())
                """, product.id, permit) == 1;
    }

    private long count(String sql, Object... args) {
        return Objects.requireNonNull(db.queryForObject(sql, Long.class, args));
    }

    private static Reservation denied(String reason, Instant next) {
        return new Reservation(null, reason, next, List.of());
    }

    private void addBucket(String key, WeatherProduct.Window window, Instant at, long units) {
        db.update("""
                INSERT INTO controlled_weather_bucket VALUES (?,?,?,?)
                ON CONFLICT (account,window_name,period_start) DO UPDATE
                SET units=controlled_weather_bucket.units+EXCLUDED.units
                """, key, window.name(), timestamp(periodStart(at, window)), units);
    }

    void complete(WeatherProduct product, UUID reservation, Outcome outcome, String retryAfter, int actualCost) {
        atomic(() -> {
            Account state = lockAccount(product.id);
            Instant now = now();
            Instant blocked = state.blockedUntil();
            int failures = state.failures();
            int throttles = state.throttles();
            String reason = state.reason();
            switch (outcome) {
                case REVIEW, COST_MISMATCH -> { blocked = UNTIL_REVIEWED; reason = outcome.name().toLowerCase(java.util.Locale.ROOT); }
                case QUOTA_EXHAUSTED -> {
                    Instant reset = nextReset(periodStart(now, WeatherProduct.Window.MONTH), WeatherProduct.Window.MONTH);
                    if (blocked == null || blocked.isBefore(reset)) { blocked = reset; reason = "provider_quota_exhausted"; }
                }
                case THROTTLED -> {
                    throttles = Math.min(7, throttles + 1);
                    long fallback = Math.min(3600, 60L << (throttles - 1));
                    Instant until = WeatherHttp.retryAfter(retryAfter, now, fallback).plusSeconds(java.util.concurrent.ThreadLocalRandom.current().nextLong(1, 16));
                    if (blocked == null || blocked.isBefore(until)) { blocked = until; reason = "provider_throttled"; }
                }
                case TRANSIENT -> {
                    failures = Math.min(20, failures + 1);
                    // NWS asks clients to wait at least one minute when its service is unavailable.
                    if (failures >= 3 || product == WeatherProduct.NWS) {
                        Instant until = WeatherHttp.retryAfter(retryAfter, now, 60);
                        if (until.isBefore(now.plusSeconds(60))) until = now.plusSeconds(60);
                        if (blocked == null || blocked.isBefore(until)) {
                            blocked = until;
                            reason = failures >= 3 ? "circuit_open" : "provider_unavailable";
                        }
                    }
                }
                case OK, LOCATION -> {
                    if ((blocked == null || !blocked.isAfter(now))
                            && (state.probeOwner() == null || reservation.equals(state.probeOwner()))) {
                        failures = 0;
                        throttles = 0;
                        blocked = null;
                        reason = null;
                    }
                }
            }
            if (actualCost > 1) {
                var at = db.queryForObject("SELECT attempted_at FROM controlled_weather_attempt WHERE id=?",
                        (row, index) -> instant(row, 1), reservation);
                int added = db.update("UPDATE controlled_weather_attempt SET units=? WHERE id=? AND units=1", actualCost, reservation);
                if (added == 1) addBucket(product.id, WeatherProduct.Window.MONTH, at, actualCost - 1L);
            }
            boolean ownedProbe = reservation.equals(state.probeOwner());
            boolean ownedDispatch = reservation.equals(state.dispatchOwner());
            db.update("""
                    UPDATE controlled_weather_account SET blocked_until=?,reason=?,failures=?,throttles=?,probe_until=?,probe_owner=?
                    , dispatch_until=?,dispatch_owner=?,next_dispatch=?
                    WHERE account=?
                    """, timestamp(blocked), reason, failures, throttles, ownedProbe ? null : timestamp(state.probeUntil()),
                    ownedProbe ? null : state.probeOwner(), ownedDispatch ? null : timestamp(state.dispatchUntil()),
                    ownedDispatch ? null : state.dispatchOwner(),
                    timestamp(ownedDispatch ? now.plus(spacing(product)) : state.nextDispatch()), product.id);
            return true;
        });
    }

    List<Part> read(String key) {
        migrations.ensureMigrated();
        return db.query("""
                SELECT part,payload,fetched_at,fresh_until,purge_at FROM controlled_weather_cache
                WHERE feed_key=? AND purge_at>clock_timestamp()
                """, (row, index) -> new Part(row.getString(1), row.getString(2), instant(row, 3), instant(row, 4), instant(row, 5)), key);
    }

    void invalidateRouting(String key, Instant fetchedAt) {
        db.update("DELETE FROM controlled_weather_cache WHERE feed_key=? AND part='routing' AND fetched_at=?",
                key, timestamp(fetchedAt));
    }

    Lease claim(String key) {
        return atomic(() -> {
            db.update("INSERT INTO controlled_weather_location (feed_key) VALUES (?) ON CONFLICT DO NOTHING", key);
            Lease lease = db.queryForObject("""
                    SELECT owner,lease_until,next_fetch,last_modified FROM controlled_weather_location WHERE feed_key=? FOR UPDATE
                    """, (row, index) -> {
                Instant now = now();
                Instant busyUntil = instant(row, 2);
                Instant nextFetch = instant(row, 3);
                if ((busyUntil != null && busyUntil.isAfter(now)) || (nextFetch != null && nextFetch.isAfter(now))) {
                    return new Lease(null, now, nextFetch, row.getString(4));
                }
                return new Lease(UUID.randomUUID(), now, nextFetch, row.getString(4));
            }, key);
            if (lease.owner() != null) db.update("""
                    UPDATE controlled_weather_location SET owner=?,lease_until=clock_timestamp()+interval '10 seconds'
                    WHERE feed_key=?
                    """, lease.owner(), key);
            return lease;
        });
    }

    void finish(String key, UUID owner, List<Part> parts, Instant nextFetch, String lastModified, boolean revalidated) {
        atomic(() -> {
            if (db.update("""
                    UPDATE controlled_weather_location SET owner=NULL,lease_until=NULL,
                    next_fetch=greatest(next_fetch,?),last_modified=coalesce(?,last_modified)
                    WHERE feed_key=? AND owner=? AND lease_until>clock_timestamp()
                    """, timestamp(nextFetch), lastModified, key, owner) == 0) return false;
            for (Part part : parts) {
                db.update("""
                        INSERT INTO controlled_weather_cache VALUES (?,?,?,?,?,?)
                        ON CONFLICT (feed_key,part) DO UPDATE SET payload=EXCLUDED.payload,fetched_at=EXCLUDED.fetched_at,
                        fresh_until=EXCLUDED.fresh_until,purge_at=EXCLUDED.purge_at
                        """, key, part.name(), part.payload(), timestamp(part.fetchedAt()), timestamp(part.freshUntil()), timestamp(part.purgeAt()));
            }
            if (revalidated && nextFetch != null) db.update("""
                    UPDATE controlled_weather_cache SET fresh_until=least(purge_at,greatest(fresh_until,?))
                    WHERE feed_key=? AND part='forecast' AND purge_at>clock_timestamp()
                    """, timestamp(nextFetch), key);
            return true;
        });
    }

    void holdMetRefresh(String key, UUID owner, Instant nextFetch) {
        atomic(() -> {
            if (db.update("""
                    UPDATE controlled_weather_location SET next_fetch=greatest(next_fetch,?)
                    WHERE feed_key=? AND owner=? AND lease_until>clock_timestamp()
                    """, timestamp(nextFetch), key, owner) != 1) throw new IllegalStateException("weather_lease_lost");
            return true;
        });
    }

    void purgeExpired() {
        migrations.ensureMigrated();
        db.update("""
                DELETE FROM controlled_weather_cache WHERE (feed_key,part) IN
                    (SELECT feed_key,part FROM controlled_weather_cache WHERE purge_at<=clock_timestamp() LIMIT 5000)
                """);
        db.update("""
                DELETE FROM controlled_weather_attempt WHERE id IN (SELECT id FROM controlled_weather_attempt
                WHERE NOT live_test AND attempted_at<clock_timestamp()-interval '32 days' LIMIT 5000)
                """);
        db.update("""
                DELETE FROM controlled_weather_location l WHERE feed_key IN
                    (SELECT feed_key FROM controlled_weather_location
                     WHERE coalesce(next_fetch,'-infinity')<clock_timestamp()-interval '32 days'
                       AND coalesce(lease_until,'-infinity')<clock_timestamp() LIMIT 5000)
                    AND coalesce(l.lease_until,'-infinity')<clock_timestamp()
                    AND coalesce(l.next_fetch,'-infinity')<clock_timestamp()-interval '32 days'
                    AND NOT EXISTS (SELECT 1 FROM controlled_weather_cache c WHERE c.feed_key=l.feed_key)
                """);
    }
}
