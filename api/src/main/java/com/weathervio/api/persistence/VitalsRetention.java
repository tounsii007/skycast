package com.weathervio.api.persistence;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Thirty-day reports plus one day of slack; historic global counters remain intact. */
@Component
@EnableScheduling
@RequiredArgsConstructor
@Slf4j
public class VitalsRetention {
    private final JdbcTemplate jdbc;
    private final DatabaseMigrations migrations;

    @Scheduled(initialDelay = 60000, fixedDelay = 3600000)
    public void prune() {
        if (!migrations.isReady()) return;
        try {
            jdbc.update("DELETE FROM web_vitals_hourly WHERE hour < now() - interval '31 days'");
        } catch (org.springframework.dao.DataAccessException e) {
            log.warn("Hourly vitals retention deferred: {}", e.getMessage());
        }
    }
}
