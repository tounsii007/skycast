package com.weathervio.api.persistence;

import com.weathervio.api.dto.PushSubscriptionDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * App-STATE persistence (Core-Web-Vitals RUM, per-place forecast-accuracy feedback, Web-Push
 * subscriptions). Direct port of the Next.js lib/db (vitals route / feedback / push) SQL — same
 * additive-aggregate + upsert semantics. Schema upgrades are checked by the shared Flyway migration gate before the first query.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class AppStateRepository {

    private final JdbcTemplate jdbc;
    private final DatabaseMigrations migrations;

    /** Validate/apply shared migrations before persistence access. */
    private void ensureTables() {
        migrations.ensureMigrated();
    }

    // ── Core Web Vitals (RUM) ────────────────────────────────────────────────────
    /** Upsert one CWV sample into the per-(metric,rating) additive aggregate. */
    public void recordVital(String metric, String rating, double value) {
        recordVital(metric, rating, value, "other", "unknown");
    }

    public void recordVital(String metric, String rating, double value, String routeFamily, String deviceClass) {
        if (!VitalHistogram.valid(metric, value)) return;
        ensureTables();
        jdbc.update(
                "INSERT INTO web_vitals (metric, rating, sample_count, value_sum, last_seen)"
                        + " VALUES (?, ?, 1, ?, now())"
                        + " ON CONFLICT (metric, rating) DO UPDATE SET"
                        + "   sample_count = web_vitals.sample_count + 1,"
                        + "   value_sum    = web_vitals.value_sum + EXCLUDED.value_sum,"
                        + "   last_seen    = now()",
                metric, rating, value);
        jdbc.update("""
                INSERT INTO web_vitals_hourly (hour, metric, rating, route_family, device_class, bucket, sample_count, value_sum)
                VALUES (date_trunc('hour', now()), ?, ?, ?, ?, ?, 1, ?)
                ON CONFLICT (hour, metric, rating, route_family, device_class, bucket) DO UPDATE SET
                  sample_count = web_vitals_hourly.sample_count + 1,
                  value_sum = web_vitals_hourly.value_sum + EXCLUDED.value_sum
                """, metric, rating, VitalHistogram.family(routeFamily), VitalHistogram.device(deviceClass),
                VitalHistogram.bucket(metric, value), value);
    }

    public record VitalSummary(String metric, String routeFamily, String deviceClass,
                               long sampleCount, double average, double p75UpperBound) {}

    public List<VitalSummary> vitalSummary(int days) {
        ensureTables();
        return jdbc.query("""
                WITH buckets AS (
                  SELECT metric, route_family, device_class, bucket,
                         SUM(sample_count) AS n, SUM(value_sum) AS value_sum
                  FROM web_vitals_hourly
                  WHERE hour >= date_trunc('hour', now()) - (? * interval '1 day')
                  GROUP BY metric, route_family, device_class, bucket
                ), distribution AS (
                  SELECT *, SUM(n) OVER (PARTITION BY metric, route_family, device_class ORDER BY bucket) AS cumulative,
                         SUM(n) OVER (PARTITION BY metric, route_family, device_class) AS total
                  FROM buckets
                )
                SELECT metric, route_family, device_class, SUM(n) AS samples,
                       SUM(value_sum) / SUM(n) AS average,
                       MIN(bucket) FILTER (WHERE cumulative >= total * 0.75) AS p75
                FROM distribution GROUP BY metric, route_family, device_class
                ORDER BY metric, route_family, device_class
                """, (rs, _) -> new VitalSummary(rs.getString("metric"), rs.getString("route_family"),
                rs.getString("device_class"), rs.getLong("samples"), rs.getDouble("average"), rs.getDouble("p75")),
                Math.max(1, Math.min(30, days)));
    }

    // ── Per-place forecast-accuracy feedback ─────────────────────────────────────
    /** Record a 👍/👎 vote (verdict "accurate" → accurate_count, else off_count). */
    public void recordFeedback(String slug, String cc, String verdict) {
        ensureTables();
        String col = "accurate".equals(verdict) ? "accurate_count" : "off_count";
        jdbc.update(
                "INSERT INTO place_feedback (slug, country_code, " + col + ", last_vote)"
                        + " VALUES (?, ?, 1, now())"
                        + " ON CONFLICT (slug, country_code) DO UPDATE SET"
                        + "   " + col + " = place_feedback." + col + " + 1, last_vote = now()",
                slug, cc);
    }

    /** Read the {accurate, off} counts for a place (zeros when none). */
    public long[] getFeedback(String slug, String cc) {
        ensureTables();
        List<long[]> rows = jdbc.query(
                "SELECT accurate_count, off_count FROM place_feedback WHERE slug = ? AND country_code = ?",
                (rs, i) -> new long[]{rs.getLong("accurate_count"), rs.getLong("off_count")},
                slug, cc);
        return rows.isEmpty() ? new long[]{0, 0} : rows.get(0);
    }

    // ── Web-Push subscriptions ───────────────────────────────────────────────────
    private static final RowMapper<PushSubscriptionDto> PUSH = (rs, i) -> new PushSubscriptionDto(
            rs.getString("endpoint"), rs.getString("p256dh"), rs.getString("auth"),
            rs.getDouble("lat"), rs.getDouble("lon"), rs.getString("lang"), rs.getString("units"),
            rs.getString("name"), rs.getString("country_code"),
            rs.getString("last_alert"), rs.getString("last_sent_at"));

    /** Insert a new subscription or update a location after matching both stored keys. */
    public boolean savePush(PushSubscriptionDto s) {
        ensureTables();
        return jdbc.update(
                "INSERT INTO push_subscriptions (endpoint, p256dh, auth, lat, lon, lang, units, name, country_code)"
                        + " VALUES (?,?,?,?,?,?,?,?,?)"
                        + " ON CONFLICT (endpoint) DO UPDATE SET"
                        + "   lat=EXCLUDED.lat, lon=EXCLUDED.lon,"
                        + "   lang=EXCLUDED.lang, units=EXCLUDED.units, name=EXCLUDED.name, country_code=EXCLUDED.country_code,"
                        + "   last_alert=CASE WHEN (push_subscriptions.lat, push_subscriptions.lon, push_subscriptions.country_code)"
                        + "     IS DISTINCT FROM (EXCLUDED.lat, EXCLUDED.lon, EXCLUDED.country_code) THEN NULL ELSE push_subscriptions.last_alert END"
                        + " WHERE push_subscriptions.p256dh = EXCLUDED.p256dh AND push_subscriptions.auth = EXCLUDED.auth",
                s.endpoint(), s.p256dh(), s.auth(), s.lat(), s.lon(),
                s.lang() == null ? "en" : s.lang(), s.units() == null ? "metric" : s.units(),
                s.name() == null ? "" : s.name(), s.countryCode() == null ? "" : s.countryCode()) == 1;
    }

    /** Remove a subscription (opt-out, or a 404/410 endpoint at send time). */
    public void deletePush(String endpoint, String p256dh, String auth) {
        ensureTables();
        jdbc.update("DELETE FROM push_subscriptions WHERE endpoint = ? AND p256dh = ? AND auth = ?", endpoint, p256dh, auth);
    }

    /** All subscriptions (the sender iterates these). */
    public List<PushSubscriptionDto> allPush() {
        ensureTables();
        return jdbc.query(
                "SELECT endpoint, p256dh, auth, lat, lon, lang, units, name, country_code, last_alert, last_sent_at"
                        + " FROM push_subscriptions",
                PUSH);
    }

    public record PushLocation(double lat, double lon, String name, String countryCode) {}

    public PushLocation pushLocation(String endpoint, String p256dh, String auth) {
        ensureTables();
        return jdbc.query(
                "SELECT lat, lon, name, country_code FROM push_subscriptions WHERE endpoint = ? AND p256dh = ? AND auth = ?",
                (rs, i) -> new PushLocation(rs.getDouble("lat"), rs.getDouble("lon"), rs.getString("name"), rs.getString("country_code")),
                endpoint, p256dh, auth).stream().findFirst().orElse(null);
    }

    public void clearPushAlert(String endpoint, String previousAlert) {
        jdbc.update("UPDATE push_subscriptions SET last_alert = NULL WHERE endpoint = ? AND last_alert = ?", endpoint, previousAlert);
    }

    /** Record the alert just pushed to an endpoint (dedupe a standing warning). */
    public void markPushSent(String endpoint, String alertId) {
        jdbc.update("UPDATE push_subscriptions SET last_alert = ?, last_sent_at = now() WHERE endpoint = ?",
                alertId, endpoint);
    }
}
