package com.weathervio.api.persistence;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.core.io.ClassPathResource;
import java.util.UUID;
import static org.assertj.core.api.Assertions.*;

/** Isolated schemas in the disposable CI database, never the live public schema. */
@EnabledIfEnvironmentVariable(named = "SEO_FIXTURE_DB", matches = "1")
class DatabaseMigrationsFixtureIT {
    private JdbcTemplate admin;
    private JdbcTemplate jdbc;
    private DatabaseMigrations migrations;
    private String schema;

    @BeforeEach void setup() {
        String url = "jdbc:postgresql://" + System.getenv().getOrDefault("POSTGRES_HOST", "localhost") + ":"
                + System.getenv().getOrDefault("POSTGRES_PORT", "5432") + "/"
                + System.getenv().getOrDefault("POSTGRES_DB", "skycast");
        String user = System.getenv().getOrDefault("POSTGRES_USER", "skycast");
        String password = System.getenv().getOrDefault("POSTGRES_PASSWORD", "fixture-only");
        admin = new JdbcTemplate(new DriverManagerDataSource(url, user, password));
        schema = "migration_fixture_" + UUID.randomUUID().toString().replace("-", "");
        admin.execute("CREATE SCHEMA " + schema);
        var ds = new DriverManagerDataSource(url + "?currentSchema=" + schema, user, password);
        jdbc = new JdbcTemplate(ds);
        migrations = new DatabaseMigrations(ds);
    }

    @AfterEach void cleanup() {
        if (schema != null && schema.matches("migration_fixture_[a-f0-9]{32}")) admin.execute("DROP SCHEMA " + schema + " CASCADE");
    }

    @Test void migratesEmptySchemaAndAggregatesTheDistribution() {
        migrations.ensureMigrated();
        migrations.ensureMigrated();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM flyway_schema_history WHERE success AND version IN ('1','2')", Integer.class)).isEqualTo(2);
        var store = new AppStateRepository(jdbc, migrations);
        for (double value : new double[]{100, 200, 300, 4000}) store.recordVital("LCP", "good", value, "weather", "mobile");
        store.recordVital("LCP", "poor", 9000, "weather", "desktop");
        var mobile = store.vitalSummary(7).stream().filter(v -> v.deviceClass().equals("mobile")).findFirst().orElseThrow();
        assertThat(mobile.sampleCount()).isEqualTo(4);
        assertThat(mobile.p75UpperBound()).isEqualTo(300);
        assertThat(mobile.average()).isEqualTo(1150);
        jdbc.update("UPDATE web_vitals_hourly SET hour = now() - interval '40 days'");
        assertThat(store.vitalSummary(7)).isEmpty();
        store.recordVital("LCP", "good", 100, "weather", "mobile");
        new VitalsRetention(jdbc, migrations).prune();
        assertThat(jdbc.queryForObject("SELECT count(*) FROM web_vitals_hourly", Integer.class)).isEqualTo(1);
        assertThat(jdbc.queryForObject("SELECT sum(sample_count) FROM web_vitals", Long.class)).isEqualTo(6);
    }

    @Test void adoptsExistingDataAndRefusesAnEditedMigration() {
        new ResourceDatabasePopulator(new ClassPathResource("db/migration/V1__adopt_application_tables.sql"))
                .execute(jdbc.getDataSource());
        jdbc.execute("ALTER TABLE location_hero_images DROP COLUMN title, DROP COLUMN rules_version");
        jdbc.update("INSERT INTO web_vitals(metric,rating,sample_count,value_sum) VALUES ('CLS','good',2,0.1)");
        migrations.ensureMigrated();
        assertThat(jdbc.queryForObject("SELECT sample_count FROM web_vitals WHERE metric='CLS'", Long.class)).isEqualTo(2);
        assertThat(jdbc.queryForList("SELECT title, rules_version FROM location_hero_images")).isEmpty();
        jdbc.update("UPDATE flyway_schema_history SET checksum=1 WHERE version='1'");
        assertThatThrownBy(() -> new DatabaseMigrations(jdbc.getDataSource()).ensureMigrated())
                .isInstanceOf(org.flywaydb.core.api.FlywayException.class);
    }
}
