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
 * additive-aggregate + upsert semantics. Tables are created lazily & idempotently (CREATE TABLE
 * IF NOT EXISTS), exactly like the Next.js side, so a fresh DB needs no migration.
 */
@Repository
@RequiredArgsConstructor
@Slf4j
public class AppStateRepository {

    private final JdbcTemplate jdbc;

    private volatile boolean tablesReady = false;

    /** Create the three app-state tables on first use (idempotent, memoized). */
    private void ensureTables() {
        if (tablesReady) return;
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS web_vitals (
              metric       TEXT             NOT NULL,
              rating       TEXT             NOT NULL,
              sample_count BIGINT           NOT NULL DEFAULT 0,
              value_sum    DOUBLE PRECISION NOT NULL DEFAULT 0,
              last_seen    TIMESTAMPTZ      NOT NULL DEFAULT now(),
              PRIMARY KEY (metric, rating)
            )""");
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS place_feedback (
              slug           TEXT        NOT NULL,
              country_code   TEXT        NOT NULL DEFAULT '',
              accurate_count BIGINT      NOT NULL DEFAULT 0,
              off_count      BIGINT      NOT NULL DEFAULT 0,
              last_vote      TIMESTAMPTZ NOT NULL DEFAULT now(),
              PRIMARY KEY (slug, country_code)
            )""");
        jdbc.execute("""
            CREATE TABLE IF NOT EXISTS push_subscriptions (
              endpoint      TEXT PRIMARY KEY,
              p256dh        TEXT NOT NULL,
              auth          TEXT NOT NULL,
              lat           DOUBLE PRECISION NOT NULL,
              lon           DOUBLE PRECISION NOT NULL,
              lang          TEXT NOT NULL DEFAULT 'en',
              units         TEXT NOT NULL DEFAULT 'metric',
              name          TEXT NOT NULL DEFAULT '',
              country_code  TEXT NOT NULL DEFAULT '',
              last_alert    TEXT,
              last_sent_at  TIMESTAMPTZ,
              created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
            )""");
        tablesReady = true;
    }

    // ── Core Web Vitals (RUM) ────────────────────────────────────────────────────
    /** Upsert one CWV sample into the per-(metric,rating) additive aggregate. */
    public void recordVital(String metric, String rating, double value) {
        ensureTables();
        jdbc.update(
                "INSERT INTO web_vitals (metric, rating, sample_count, value_sum, last_seen)"
                        + " VALUES (?, ?, 1, ?, now())"
                        + " ON CONFLICT (metric, rating) DO UPDATE SET"
                        + "   sample_count = web_vitals.sample_count + 1,"
                        + "   value_sum    = web_vitals.value_sum + EXCLUDED.value_sum,"
                        + "   last_seen    = now()",
                metric, rating, value);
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

    /** Upsert a subscription (re-subscribing the same endpoint updates its place/lang). */
    public void savePush(PushSubscriptionDto s) {
        ensureTables();
        jdbc.update(
                "INSERT INTO push_subscriptions (endpoint, p256dh, auth, lat, lon, lang, units, name, country_code)"
                        + " VALUES (?,?,?,?,?,?,?,?,?)"
                        + " ON CONFLICT (endpoint) DO UPDATE SET"
                        + "   p256dh=EXCLUDED.p256dh, auth=EXCLUDED.auth, lat=EXCLUDED.lat, lon=EXCLUDED.lon,"
                        + "   lang=EXCLUDED.lang, units=EXCLUDED.units, name=EXCLUDED.name, country_code=EXCLUDED.country_code",
                s.endpoint(), s.p256dh(), s.auth(), s.lat(), s.lon(),
                s.lang() == null ? "en" : s.lang(), s.units() == null ? "metric" : s.units(),
                s.name() == null ? "" : s.name(), s.countryCode() == null ? "" : s.countryCode());
    }

    /** Remove a subscription (opt-out, or a 404/410 endpoint at send time). */
    public void deletePush(String endpoint) {
        ensureTables();
        jdbc.update("DELETE FROM push_subscriptions WHERE endpoint = ?", endpoint);
    }

    /** All subscriptions (the sender iterates these). */
    public List<PushSubscriptionDto> allPush() {
        ensureTables();
        return jdbc.query(
                "SELECT endpoint, p256dh, auth, lat, lon, lang, units, name, country_code, last_alert, last_sent_at"
                        + " FROM push_subscriptions",
                PUSH);
    }

    /** Record the alert just pushed to an endpoint (dedupe a standing warning). */
    public void markPushSent(String endpoint, String alertId) {
        jdbc.update("UPDATE push_subscriptions SET last_alert = ?, last_sent_at = now() WHERE endpoint = ?",
                alertId, endpoint);
    }
}
