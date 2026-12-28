package com.weathervio.api.persistence;

import org.flywaydb.core.Flyway;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;

/** One checked schema for all repositories; a missing DB remains retryable on next use. */
@Component
public class DatabaseMigrations {
    private final DataSource dataSource;
    private volatile boolean ready;
    @Value("${skycast.database.migrate-on-startup:false}")
    private boolean migrateOnStartup;

    public DatabaseMigrations(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public boolean isReady() { return ready; }

    @PostConstruct
    public void initialize() {
        if (migrateOnStartup) ensureMigrated();
    }

    public synchronized void ensureMigrated() {
        if (ready) return;
        // Baseline at zero allows V1's additive adoption of existing production tables.
        // Flyway serializes concurrent replicas and records checksums. Never repair or
        // clean automatically: an incompatible or edited migration must stop the query.
        Flyway.configure().dataSource(dataSource)
                .baselineOnMigrate(true).baselineVersion("0")
                .locations("classpath:db/migration").cleanDisabled(true)
                .load().migrate();
        ready = true;
    }
}
